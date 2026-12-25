"use strict";
/* Menguji simpan-online.js yang asli, dengan pustaka Firebase yang sama versinya dengan aplikasi,
   terhadap tiruan Firebase di komputer ini. Dijalankan lewat: npm test */
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), net = require("node:net"), path = require("node:path");
const firebase = require("firebase/compat/app");
require("firebase/compat/auth");
require("firebase/compat/firestore");
require("../aplikasi-online/simpan-umum.js");
const { bukaOnline } = require("../aplikasi-online/simpan-online.js");
const h = require("../aplikasi-online/hitungan.js");
const { initializeTestEnvironment } = require("@firebase/rules-unit-testing");
const fb = firebase.default || firebase;

const PROYEK = "demo-iuran-rt";
const BENDAHARA = "kas.rt@gmail.com", KETUA = "ketua@gmail.com", SEKRETARIS = "sekretaris@gmail.com";
let env, nomor = 0;
const semua = [];

/* Kabel internet yang bisa diputus. "jawabanHilang": permintaan sampai ke sana, tetapi jawabannya tidak kembali. */
async function kabel() {
  const k = { keadaan: "tersambung", soket: new Set() };
  const server = net.createServer(hp => {
    if (k.keadaan === "putus") { hp.destroy(); return; }
    const sana = net.connect(8080, "127.0.0.1");
    for (const [s, lain] of [[hp, sana], [sana, hp]]) {
      k.soket.add(s);
      s.on("error", () => {}).on("close", () => { k.soket.delete(s); lain.destroy(); });
    }
    hp.on("data", x => sana.write(x));
    sana.on("data", x => { if (k.keadaan !== "jawabanHilang") hp.write(x); });
  });
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  k.port = server.address().port;
  k.ubah = keadaan => { k.keadaan = keadaan; if (keadaan !== "jawabanHilang") for (const s of k.soket) s.destroy(); };
  k.tutup = () => { k.ubah("putus"); server.close(); };
  return k;
}

/* Satu perangkat: aplikasi Firebase sendiri, masuk sendiri. */
async function perangkat(email, pilihan, port = 8080) {
  const app = fb.initializeApp({ apiKey: "tes", projectId: PROYEK }, "hp" + ++nomor);
  app.auth().useEmulator("http://127.0.0.1:9099", { disableWarnings: true });
  app.firestore().useEmulator("127.0.0.1", port);
  const p = { app, k: { tahap: "memuat" }, riwayat: [] };
  p.simpan = bukaOnline(fb, app, k => { p.k = k; p.riwayat.push(k); }, pilihan);
  p.sampai = async (syarat, apa) => {
    for (let i = 0; i < 600; i++) { if (syarat(p.k)) return p.k; await new Promise(r => setTimeout(r, 50)); }
    assert.fail("Tidak pernah terjadi: " + apa + ". Keadaan terakhir: " + JSON.stringify(p.k));
  };
  semua.push(p);
  await p.sampai(k => k.tahap === "masuk", "layar masuk");
  await app.auth().signInWithCredential(fb.auth.GoogleAuthProvider.credential(
    JSON.stringify({ sub: email.toLowerCase(), email, email_verified: true })));
  return p;
}
const jadi = d => ({ isi: JSON.stringify(d), ringkasan: JSON.stringify(h.buatRingkasan(d, "2026-12")) });
const bayar = rumah => isi => { const d = JSON.parse(isi); h.terima(d, [rumah], "2026-12", 1, "2026-12-20"); return jadi(d); };

test.before(async () => {
  env = await initializeTestEnvironment({
    projectId: PROYEK,
    firestore: { host: "127.0.0.1", port: 8080, rules: fs.readFileSync(path.join(__dirname, "../izin-penyimpanan.rules"), "utf8") }
  });
});
test.beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async x => {
    const db = x.firestore();
    for (const [e, peran] of [[BENDAHARA, "bendahara"], [KETUA, "ketua"], [SEKRETARIS, "sekretaris"]]) await db.doc("akses/" + e).set({ peran });
  });
});
test.afterEach(async () => {
  for (const p of semua.splice(0)) { p.simpan.tutup(); await p.app.delete(); }
});
test.after(() => env.cleanup());

test("Bendahara membuat catatan, ketua RT dan sekretaris langsung melihat bagiannya", async () => {
  const b = await perangkat(BENDAHARA), kt = await perangkat("Ketua@Gmail.com"), s = await perangkat(SEKRETARIS);
  assert.equal((await b.sampai(k => k.tahap === "siap", "siap")).isi, null);
  assert.equal(b.k.peran, "bendahara");
  await b.simpan.tulis(isi => { assert.equal(isi, null); return jadi(h.catatanDesember()); });
  const isiKetua = JSON.parse((await kt.sampai(k => k.isi, "catatan di HP ketua")).isi);
  assert.deepEqual(h.belumBayar(isiKetua, "2026-12"), ["A3", "B7", "C2", "D10"]);
  await s.sampai(k => k.isi, "ringkasan di HP sekretaris");
  assert.equal(JSON.parse(s.k.isi).bulan[0].sisa, 2100000);
  for (const k of s.riwayat) assert.doesNotMatch(k.isi || "", /[A-D]([1-9]|10)\|/);
  await assert.rejects(kt.simpan.tulis(bayar("A3")), /tidak diizinkan/);
  await assert.rejects(s.simpan.tulis(bayar("A3")), GagalSimpan);
});
test("Laptop dan HP menyimpan bersamaan, tidak ada yang hilang", async () => {
  const laptop = await perangkat(BENDAHARA), hp = await perangkat(BENDAHARA);
  await laptop.simpan.tulis(() => jadi(h.catatanDesember()));
  await hp.sampai(k => k.isi, "catatan di HP");
  for (const [x, y] of [["A3", "B7"], ["C2", "D10"]]) await Promise.all([laptop.simpan.tulis(bayar(x)), hp.simpan.tulis(bayar(y))]);
  const d = JSON.parse((await hp.sampai(k => k.versi === 5, "versi 5")).isi);
  assert.deepEqual(h.belumBayar(d, "2026-12"), []);
  assert.equal(h.sisaKas(d, "2026-12"), 2300000);
});
test("Yang ditolak aplikasi tidak mengubah apa pun", async () => {
  const b = await perangkat(BENDAHARA);
  await b.simpan.tulis(() => jadi(h.catatanDesember()));
  await assert.rejects(b.simpan.tulis(() => { throw new Tolak("sudah berubah"); }), /sudah berubah/);
  assert.equal((await b.app.firestore().doc("catatan/utama").get()).data().versi, 1);
});
test("Internet putus: tidak dianggap tersimpan, dan tidak menyusul diam-diam", async () => {
  const internet = await kabel(), b = await perangkat(BENDAHARA, { batasWaktu: 4000 }, internet.port), laptop = await perangkat(BENDAHARA);
  try {
    await laptop.simpan.tulis(() => jadi(h.catatanDesember()));
    await b.sampai(k => k.isi, "catatan di HP");
    internet.ubah("putus");
    await assert.rejects(b.simpan.tulis(bayar("A3")), e => e instanceof GagalSimpan && e.pasti && e.message === TIDAK_TERSIMPAN);
    internet.ubah("tersambung");
    await new Promise(r => setTimeout(r, 6000));
    assert.equal(laptop.k.versi, 1);
  } finally { internet.tutup(); }
});
test("Internet putus tepat sesudah dikirim: dikatakan belum pasti, dan tidak tercatat dua kali", async () => {
  const internet = await kabel(), b = await perangkat(BENDAHARA, { batasWaktu: 4000 }, internet.port), laptop = await perangkat(BENDAHARA);
  try {
    await laptop.simpan.tulis(() => jadi(h.catatanDesember()));
    await b.sampai(k => k.isi, "catatan di HP");
    await assert.rejects(b.simpan.tulis(isi => { internet.ubah("jawabanHilang"); return bayar("A3")(isi); }),
      e => e instanceof GagalSimpan && !e.pasti && e.message === BELUM_PASTI);
    internet.ubah("tersambung");
    await laptop.sampai(k => k.versi === 2, "ternyata sudah tersimpan");
    await b.sampai(k => k.versi === 2, "HP melihat yang sudah tersimpan");
    await new Promise(r => setTimeout(r, 6000));
    assert.equal(laptop.k.versi, 2);
    assert.equal(h.sisaKas(JSON.parse(b.k.isi), "2026-12"), 2150000);
  } finally { internet.tutup(); }
});
test("Akun lain ditolak, dan akses yang dicabut langsung menutup layar", async () => {
  const b = await perangkat(BENDAHARA), kt = await perangkat(KETUA), lain = await perangkat("lain@gmail.com");
  await lain.sampai(k => k.tahap === "ditolak", "akun lain ditolak");
  await b.simpan.tulis(() => jadi(h.catatanDesember()));
  await kt.sampai(k => k.isi, "catatan di HP ketua");
  await b.sampai(k => k.akses.length === 2, "daftar akses");
  await b.simpan.gantiAkses("ketua", "lain@gmail.com");
  assert.equal((await kt.sampai(k => k.tahap === "ditolak", "ketua lama ditolak")).isi, null);
  await lain.sampai(k => k.isi, "ketua baru melihat catatan");
  await b.simpan.cabutAkses(SEKRETARIS);
  await b.sampai(k => k.akses.length === 1 && k.akses[0].email === "lain@gmail.com", "daftar akses terbaru");
});
