"use strict";
/* Penyimpanan di Firebase. Yang menentukan siapa boleh apa adalah izin-penyimpanan.rules, bukan file ini.

   catatan/utama     catatan lengkap. Dibaca bendahara dan ketua RT.
   ringkasan/utama   tanpa nomor rumah. Dibaca juga oleh sekretaris. Selalu disimpan bersama catatan/utama.
   akses/{email}     { peran }

   Catatan tidak disimpan di dalam HP: Firestore di sini hanya memakai ingatan sementara. */
function bukaOnline(firebase, app, beritahu, { batasWaktu = 20000 } = {}) {
  const auth = app.auth(), db = app.firestore();
  const catatan = db.doc("catatan/utama"), ringkasan = db.doc("ringkasan/utama"), akses = db.collection("akses");
  const KOSONG = { tahap: "memuat", peran: "", email: "", isi: null, versi: 0, waktu: null, tersambung: true, akses: [], bendahara: [], pesan: "" };
  let keadaan = KOSONG;
  let berhentiAkses = [], berhentiData = [], peranDibuka = null;

  const kabari = ubah => { keadaan = { ...keadaan, ...ubah }; beritahu(keadaan); };
  const hentikan = daftar => { for (const f of daftar.splice(0)) f(); };
  const dariInternet = snap => !snap.metadata.fromCache;

  function tutupData() { hentikan(berhentiData); peranDibuka = null; }
  function galatData(e) {
    tutupData();
    kabari({ tahap: "galat", isi: null, akses: [], bendahara: [], pesan: "Catatan tidak bisa dibuka (" + e.code + "). Muat ulang halaman ini." });
  }
  function bukaData(peran) {
    peranDibuka = peran;
    berhentiData.push((peran === "sekretaris" ? ringkasan : catatan).onSnapshot({ includeMetadataChanges: true }, snap => {
      /* Tanpa internet, Firestore menjawab "tidak ada". Itu bukan berarti catatannya kosong. */
      if (!snap.exists && !dariInternet(snap)) { kabari({ tersambung: false }); return; }
      const d = snap.exists ? snap.data() : { isi: null, versi: 0, waktu: null };
      kabari({ tahap: "siap", isi: d.isi, versi: d.versi, waktu: d.waktu ? d.waktu.toMillis() : null, tersambung: dariInternet(snap) });
    }, galatData));
    if (peran === "bendahara") {
      berhentiData.push(akses.onSnapshot(snap => {
        const semua = snap.docs.map(x => ({ email: x.id, peran: x.data().peran }));
        kabari({ akses: semua.filter(a => a.peran !== "bendahara"), bendahara: semua.filter(a => a.peran === "bendahara").map(a => a.email) });
      }, galatData));
    }
  }

  auth.onAuthStateChanged(user => {
    hentikan(berhentiAkses);
    tutupData();
    if (!user) { kabari({ ...KOSONG, tahap: "masuk" }); return; }
    const email = (user.email || "").toLowerCase();
    kabari({ ...KOSONG, email });
    const ditolak = () => { tutupData(); kabari({ ...KOSONG, tahap: "ditolak", email }); };
    berhentiAkses.push(akses.doc(email).onSnapshot({ includeMetadataChanges: true }, snap => {
      if (!dariInternet(snap)) { kabari({ tersambung: false }); return; }
      const peran = snap.exists ? snap.data().peran : null;
      if (!Object.hasOwn(PERAN, peran)) { ditolak(); return; }
      if (peran === peranDibuka) return;
      tutupData();
      kabari({ ...KOSONG, email, peran });
      bukaData(peran);
    }, e => { if (e.code === "permission-denied") ditolak(); else galatData(e); }));
  });

  /* Transaksi hanya berhasil kalau tersambung, dan membaca isi terbaru sebelum menulis. Jadi tidak ada catatan
     yang mengantre diam-diam di HP, dan laptop dan HP tidak saling menimpa. */
  async function jalankan(kerja) {
    let dikirim = false, batal = false, jam;
    const sekali = () => db.runTransaction(async t => {
      const hasil = await kerja(t);
      if (batal) throw new GagalSimpan(TIDAK_TERSIMPAN);
      dikirim = true;
      return hasil;
    });
    const habisWaktu = new Promise((_, tolak) => {
      jam = setTimeout(() => {
        batal = true;
        tolak(dikirim ? new GagalSimpan(BELUM_PASTI, false) : new GagalSimpan(TIDAK_TERSIMPAN));
      }, batasWaktu);
    });
    /* Kalau perangkat lain menyimpan tepat di sela-sela, izinnya bisa menolak nomor versi yang sudah terpakai.
       Dicoba sekali lagi dengan isi terbaru. */
    const kerjakan = async () => {
      try { return await sekali(); }
      catch (e) {
        if (e.code !== "permission-denied" || batal) throw e;
        return await sekali();
      }
    };
    try { return await Promise.race([kerjakan(), habisWaktu]); }
    catch (e) {
      if (e instanceof Tolak || e instanceof GagalSimpan) throw e;
      if (e.code === "permission-denied") throw new GagalSimpan("BELUM tersimpan. Akun ini tidak diizinkan mengubah catatan.");
      if (e.code === "resource-exhausted") throw new GagalSimpan("BELUM tersimpan. Jatah gratis penyimpanannya habis untuk sementara.");
      if (["aborted", "failed-precondition"].includes(e.code)) throw new GagalSimpan("BELUM tersimpan, karena ada perangkat lain yang sedang menyimpan. Coba lagi.");
      if (!e.code || e.code === "invalid-argument") throw new GagalSimpan("BELUM tersimpan. Ada yang salah di aplikasinya: " + e.message);
      throw dikirim ? new GagalSimpan(BELUM_PASTI, false) : new GagalSimpan(TIDAK_TERSIMPAN);
    } finally { clearTimeout(jam); }
  }

  return {
    tulis(hitung) {
      /* Firestore boleh mengulang transaksi. Kalau ternyata yang pertama sudah masuk, kodenya sudah ada di sana. */
      const kode = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      return jalankan(async t => {
        const snap = await t.get(catatan), lama = snap.exists ? snap.data() : { isi: null, versi: 0, kode: "" };
        if (lama.kode === kode) return { isi: lama.isi, versi: lama.versi };
        const baru = hitung(lama.isi);
        const versi = lama.versi + 1, waktu = firebase.firestore.FieldValue.serverTimestamp();
        t.set(catatan, { isi: baru.isi, versi, waktu, kode });
        t.set(ringkasan, { isi: baru.ringkasan, versi, waktu });
        return { isi: baru.isi, versi };
      });
    },
    gantiAkses(peran, email) {
      const lama = keadaan.akses.filter(a => a.peran === peran && a.email !== email);
      return jalankan(async t => {
        await t.get(akses.doc(email));
        for (const a of lama) t.delete(akses.doc(a.email));
        t.set(akses.doc(email), { peran });
      });
    },
    cabutAkses(email) {
      return jalankan(async t => { if ((await t.get(akses.doc(email))).exists) t.delete(akses.doc(email)); });
    },
    async masuk() {
      const google = new firebase.auth.GoogleAuthProvider();
      google.setCustomParameters({ prompt: "select_account" });
      try { await auth.signInWithPopup(google); return ""; }
      catch (e) {
        if (["auth/popup-closed-by-user", "auth/cancelled-popup-request"].includes(e.code)) return "";
        if (e.code === "auth/popup-blocked") return "Jendela masuk Google diblokir oleh browser. Izinkan pop-up untuk alamat ini, lalu coba lagi.";
        if (e.code === "auth/network-request-failed") return "Tidak tersambung ke internet. Coba lagi.";
        return "Belum bisa masuk (" + (e.code || e.message) + "). Kalau dibuka dari dalam aplikasi lain, buka alamat ini di Chrome atau Safari.";
      }
    },
    keluar: () => auth.signOut(),
    tutup() { hentikan(berhentiAkses); tutupData(); }
  };
}

if (typeof module !== "undefined") module.exports = { bukaOnline };
