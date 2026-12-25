"use strict";
/* Tanpa internet dan tanpa Firebase: npm run tes-hitungan */
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const h = require("../aplikasi-online/hitungan.js");

for (const contoh of h.jalankanTes()) {
  test(contoh.nama, () => { for (const b of contoh.baris) assert.equal(b.hasil, b.seharusnya, b.apa); });
}

test("Contoh-contoh lama sama persis dengan iuran-rt.html", () => {
  const html = fs.readFileSync(path.join(__dirname, "../iuran-rt.html"), "utf8");
  const skrip = html.slice(html.indexOf('"use strict";'), html.indexOf("/* ---------- Tampilan"));
  const lama = JSON.parse(vm.runInNewContext("(() => {" + skrip + "; return JSON.stringify(jalankanTes()); })()", {}));
  const baru = JSON.parse(JSON.stringify(h.jalankanTes()));
  assert.equal(lama.length, 5);
  assert.deepEqual(baru.slice(0, lama.length), lama);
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
