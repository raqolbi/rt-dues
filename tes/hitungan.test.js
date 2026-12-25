"use strict";
/* Tanpa internet dan tanpa Firebase: npm run tes-hitungan */
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const { h, contoh, keKarangan, kosongkan } = require("./bantu.js");

for (const c of contoh.jalankanTes()) {
  test(c.nama, () => { for (const b of c.baris) assert.equal(b.hasil, b.seharusnya, b.apa); });
}

test("Contoh-contoh lama sama persis dengan iuran-rt.html, selain nama bloknya", () => {
  const html = fs.readFileSync(path.join(__dirname, "../iuran-rt.html"), "utf8");
  const skrip = html.slice(html.indexOf('"use strict";'), html.indexOf("/* ---------- Tampilan"));
  const lama = JSON.parse(vm.runInNewContext("(() => {" + skrip + "; return JSON.stringify(jalankanTes()); })()", {}));
  const baru = JSON.parse(JSON.stringify(h.jalankanTes()));
  assert.equal(lama.length, 5);
  assert.deepEqual(baru.slice(0, lama.length), JSON.parse(keKarangan(JSON.stringify(lama))));
});

test("Ringkasan sekretaris tidak membawa nomor rumah, tanggal bayar, atau cara bayar", () => {
  const d = h.catatanDesember();
  h.tandaiKosong(d, "C7", "2027-01");
  h.terima(d, ["A3"], "2027-01", 3, "2027-01-10");
  d.keluar.push({ id: "9", tanggal: "2027-01-12", untuk: "Kembalikan iuran C7", jumlah: 50000 });
  const r = h.buatRingkasan(d, "2027-01");
  assert.deepEqual(r.bulan.map(b => Object.keys(b)), Array(2).fill(["bulan", "masuk", "sudahBayar", "ditagih", "keluar", "sisa"]));
  assert.deepEqual(r.bulan[1].keluar, [{ tanggal: "2027-01-12", untuk: "Kembalikan iuran (nomor rumah)", jumlah: 50000 }]);
  assert.doesNotMatch(JSON.stringify(r), /\b[A-D]([1-9]|10)\b/);
  assert.equal(r.bulan[0].sudahBayar, 37);
});

test("Nomor rumah di keterangan pengeluaran ditutup, tulisan lain tidak", () => {
  for (const t of ["C7", "c7", "blok C no. 7", "C-10", "B 3", "D nomor 4", "A03"]) assert.match(h.tanpaNomorRumah("uang " + t), /\(nomor rumah\)$/, t);
  for (const t of ["Sampah", "Lampu jalan 2 titik", "Beli 5 sapu", "Kabel C25", "Rapat RT 03"]) assert.equal(h.tanpaNomorRumah(t), t);
});

test("Versi coba tidak memakai kunci penyimpanan iuran-rt.html", () => {
  for (const f of fs.readdirSync(path.join(__dirname, "../aplikasi-online")).filter(f => f.endsWith(".js"))) {
    const isi = fs.readFileSync(path.join(__dirname, "../aplikasi-online", f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    assert.ok(!isi.includes("iuran-rt-catatan"), f);
  }
});

test("Nomor rumah tetap ditutup kalau ditulis dengan cara lain", () => {
  for (const t of ["blok C rumah 7", "rumah 7 blok C", "No 7 Blok C", "blokC7", "rumahA3", "C tujuh", "C7 dan 8", "C7,8", "C7, C8 dan D10", "A3-A5", "A1 s/d 4",
    "blok C nomer 7", "C no: 7", "C:7", "C_7", "C–7", "C#7", "C 007", "7 dan 8 blok C", "nomor 7 C", "rumah tujuh blok C"]) {
    assert.match(h.tanpaNomorRumah("Talangan " + t), /^Talangan (blok|rumah)?\s?\(nomor rumah\)$/i, t);
  }
  for (const t of ["Ronda 1 s/d 4 Januari", "MCB 10A", "Cat 5 kaleng", "Sapu x 2", "Bayar 2 tukang", "Kabel 3 x 2.5", "Konsumsi rapat tanggal 7", "Dana sosial dua keluarga"]) {
    assert.equal(h.tanpaNomorRumah(t), t);
  }
});
test("Yang mungkin nomor rumah ditunjukkan dulu ke bendahara", () => {
  for (const t of ["C7", "7C", "C tujuh", "rumah tujuh", "Blok C", "Lampu 2 titik", "No tujuh"]) assert.ok(h.mungkinNomorRumah(t), t);
  for (const t of ["Sampah", "Lampu jalan", "Nota warung", "Uang kebersihan"]) assert.ok(!h.mungkinNomorRumah(t), t);
});
test("Laporan WhatsApp juga menutup nomor rumah di keterangan pengeluaran", () => {
  const d = h.catatanDesember();
  d.keluar.push({ id: "9", tanggal: "2026-12-20", untuk: "Talangan iuran A3", jumlah: 50000 });
  const laporan = h.buatLaporan(d, "2026-12");
  assert.match(laporan, /talangan iuran \(nomor rumah\) 50\.000/);
  assert.doesNotMatch(laporan, /\b[A-D]([1-9]|10)\b/);
});
test("File yang dipasang di internet tidak memuat nomor rumah", () => {
  const folder = path.join(__dirname, "../aplikasi-online");
  for (const f of fs.readdirSync(folder).filter(f => /\.(js|html|css)$/.test(f))) {
    assert.doesNotMatch(fs.readFileSync(path.join(folder, f), "utf8"), /\b[A-D]([1-9]|10)\b/, f);
  }
});
test("Blok karangan tidak bisa bercampur dengan catatan sungguhan", () => {
  const d = h.catatanBaru("2026-12", 0);
  h.terima(d, ["P3"], "2026-12", 1, "2026-12-10");
  assert.throws(() => h.periksa(d));
});
test("Pengosongan catatan percobaan diulang hanya kalau terganggu", async () => {
  const tiruan = (gagal, pesan) => ({ kali: 0, async clearFirestore() { if (++this.kali <= gagal) throw new Error(pesan); } });
  const terganggu = tiruan(2, '{"error":{"message":"call already cancelled"}}'), lain = tiruan(1, "ECONNREFUSED"), terus = tiruan(99, "call already cancelled");
  await kosongkan(terganggu, { jeda: 1 });
  assert.equal(terganggu.kali, 3);
  await assert.rejects(kosongkan(lain, { jeda: 1 }), /ECONNREFUSED/);
  assert.equal(lain.kali, 1);
  await assert.rejects(kosongkan(terus, { kali: 4, jeda: 1 }), /already cancelled/);
  assert.equal(terus.kali, 4);
});
