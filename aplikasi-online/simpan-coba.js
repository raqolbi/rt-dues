"use strict";
/* Versi coba: dipakai kalau aplikasi dibuka langsung dari laptop, tanpa internet.
   Kuncinya HARUS berbeda dari kunci iuran-rt.html ("iuran-rt-catatan"). Semua file yang dibuka dari laptop
   berbagi satu tempat penyimpanan browser, jadi kunci yang sama akan menimpa catatan asli. */
function bukaCoba(beritahu) {
  const KUNCI = "iuran-rt-coba", KUNCI_PERAN = "iuran-rt-coba-peran";
  let putus = false;
  const baca = () => JSON.parse(localStorage.getItem(KUNCI));
  const tulisSemua = s => localStorage.setItem(KUNCI, JSON.stringify(s));
  const peranKini = () => { const p = sessionStorage.getItem(KUNCI_PERAN); return Object.hasOwn(PERAN, p) ? p : "bendahara"; };

  function kabari() {
    let s;
    try {
      s = baca();
      if (!s) { isiContoh(); return; }
    } catch {
      beritahu({ tahap: "galat", pesan: "Browser ini tidak bisa menyimpan catatan coba. Buka dengan Microsoft Edge atau Google Chrome, bukan jendela penyamaran." });
      return;
    }
    const peran = peranKini();
    beritahu({
      tahap: "siap", peran, email: "", versi: s.versi, waktu: s.waktu, tersambung: !putus,
      isi: peran === "sekretaris" ? s.ringkasan : s.catatan,
      akses: peran === "bendahara" ? s.akses : [], bendahara: peran === "bendahara" ? ["kas.contoh@gmail.com"] : []
    });
  }
  function isiContoh() {
    const d = catatanDesember(), lama = baca();
    tulisSemua({
      versi: (lama ? lama.versi : 0) + 1, waktu: Date.now(), catatan: JSON.stringify(d),
      ringkasan: JSON.stringify(buatRingkasan(d, [bulanDari(hariIni()), d.mulai].sort()[1])),
      akses: [{ email: "ketua.contoh@gmail.com", peran: "ketua" }, { email: "sekretaris.contoh@gmail.com", peran: "sekretaris" }]
    });
    kabari();
  }
  const perluInternet = () => { if (putus) throw new GagalSimpan(TIDAK_TERSIMPAN); };
  window.addEventListener("storage", e => { if (e.key === KUNCI || e.key === null) kabari(); });
  kabari();

  return {
    async tulis(hitung) {
      perluInternet();
      const s = baca(), baru = hitung(s.catatan);
      const jadi = { ...s, versi: s.versi + 1, waktu: Date.now(), catatan: baru.isi, ringkasan: baru.ringkasan };
      try { tulisSemua(jadi); }
      catch { throw new GagalSimpan("BELUM tersimpan. Penyimpanan browser penuh atau dikunci."); }
      kabari();
      return { isi: baru.isi, versi: jadi.versi };
    },
    async gantiAkses(peran, email) {
      perluInternet();
      const s = baca();
      s.akses = [...s.akses.filter(a => a.peran !== peran && a.email !== email), { email, peran }];
      tulisSemua(s);
      kabari();
    },
    async cabutAkses(email) {
      perluInternet();
      const s = baca();
      s.akses = s.akses.filter(a => a.email !== email);
      tulisSemua(s);
      kabari();
    },
    /* Hanya ada di versi coba. */
    peranKini,
    gantiPeran(peran) { sessionStorage.setItem(KUNCI_PERAN, peran); kabari(); },
    putuskan(ya) { putus = ya; kabari(); },
    isiContoh
  };
}
