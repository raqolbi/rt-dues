"use strict";
/* Dipakai oleh tes di folder ini. Tidak ikut dipasang di internet. */
const h = require("../aplikasi-online/hitungan.js");

/* Contoh di hitungan.js memakai blok karangan, karena file itu bisa dibaca siapa saja. CLAUDE.md dan iuran-rt.html
   memakai blok A sampai D. Pasangannya hanya ditulis di sini. */
const BLOK = { A: "P", B: "Q", C: "R", D: "S" }, BALIK = Object.fromEntries(Object.entries(BLOK).map(x => x.reverse()));
const keKarangan = teks => teks.replace(/\b([A-D])([1-9]|10)\b/g, (_, b, n) => BLOK[b] + n);
/* Contoh Desember dengan blok A sampai D, seperti catatan yang sungguhan. */
function catatanDesember() {
  const d = JSON.parse(JSON.stringify(h.catatanDesember()).replace(/"([P-S])(\d+\|)/g, (_, b, n) => '"' + BALIK[b] + n));
  delete d.contoh;
  return h.periksa(d);
}

/* Kalau tes sebelumnya memutus sambungan, tiruan Firestore kadang menjawab "call already cancelled" saat catatan
   percobaannya dikosongkan. Hanya pengosongan itu yang diulang. Kesalahan lain tetap menggagalkan tes. */
async function kosongkan(env, { kali = 10, jeda = 300 } = {}) {
  for (let i = 1; ; i++) {
    try { return await env.clearFirestore(); }
    catch (e) {
      if (i >= kali || !/call already cancelled/i.test(String(e && e.message) + String(e && e.cause))) throw e;
      await new Promise(r => setTimeout(r, jeda));
    }
  }
}

module.exports = { h: { ...h, catatanDesember }, contoh: h, keKarangan, kosongkan };
