"use strict";
/* Dipakai oleh kedua tempat penyimpanan: simpan-coba.js (versi coba di laptop) dan simpan-online.js (Firebase).

   Keduanya memberi tahu layar lewat beritahu(keadaan):
     tahap      "memuat", "masuk" (belum masuk), "ditolak" (akun tidak punya akses), "siap", atau "galat"
     peran      "bendahara", "ketua", "sekretaris"
     isi        teks JSON: catatan lengkap, atau ringkasan untuk sekretaris. null = belum ada catatan
     akses, bendahara   siapa saja yang terdaftar. Hanya diisi untuk bendahara
     versi      naik satu setiap kali disimpan
     tersambung false = isinya mungkin bukan yang terbaru */

/* Ditolak oleh aplikasi sendiri, misalnya karena catatannya sudah berubah. Pasti tidak tersimpan. */
class Tolak extends Error {}

/* pasti = false berarti permintaan simpan sudah dikirim tetapi jawabannya tidak datang. */
class GagalSimpan extends Error {
  constructor(pesan, pasti = true) { super(pesan); this.pasti = pasti; }
}
const TIDAK_TERSIMPAN = "BELUM tersimpan, karena tidak tersambung ke internet. Coba lagi kalau internetnya sudah ada.";
const BELUM_PASTI = "BELUM PASTI tersimpan, karena internet putus di tengah jalan. Tunggu tersambung lagi, lalu lihat dulu apakah catatannya sudah masuk sebelum mencatat ulang.";

const PERAN = { bendahara: "Bendahara", ketua: "Ketua RT", sekretaris: "Sekretaris" };

if (typeof module !== "undefined") Object.assign(globalThis, { Tolak, GagalSimpan, TIDAK_TERSIMPAN, BELUM_PASTI, PERAN });
