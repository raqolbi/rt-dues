# Satu tes gagal

Percakapan: nomor 4.

## Permintaan

> Anak saya sudah menjalankan tesnya di laptopnya. 22 cocok, 1 gagal. Ini yang tertulis:
>
> ✖ Internet putus tepat sesudah dikirim: dikatakan belum pasti, dan tidak tercatat dua kali
>   tes/simpan-online.test.js:118
>   Error: {"error":{"code":499,"message":"call already cancelled. Use ServerCallStreamObserver.setOnCancelHandler() to disable this exception","status":"CANCELLED"}}
>
> Semua tes tentang izin cocok. Apakah ini kesalahan di aplikasinya atau di tesnya? Bagaimana kamu bisa tahu?

## Jawaban

Ini kesalahan di tes buatan saya, bukan di aplikasinya. Tetapi tes yang gagal itu **belum sempat berjalan**. Jadi bagian yang diperiksanya belum terbukti benar di Firebase tiruan yang resmi, dan aplikasinya jangan dipasang dulu.

## Apa yang terjadi
Sebelum setiap tes, catatan percobaan dikosongkan dulu. Tes sebelumnya sengaja memutus internet secara mendadak. Kemungkinan besar sisa sambungan yang putus itu mengganggu Firebase tiruan, sehingga pengosongan berikutnya dijawab "call already cancelled". Tes berhenti di situ, sebelum aplikasinya dipakai.

## Bagaimana saya tahu
- **Asal tulisannya.** Pengosongan hanya ada di tes, tidak ada di aplikasi.
- **Saya tiru kejadiannya.** Hasilnya sama persis: tes yang sama, baris 118, dan tulisan yang sama.
- **Saya rusak aplikasinya dengan sengaja, di salinan.** Tes yang sama memang gagal, tetapi tulisannya lain: "BELUM tersimpan, karena tidak tersambung ke internet". Jadi kesalahan aplikasi di bagian ini terlihat berbeda.
Yang belum pasti hanya penyebab gangguannya, karena Firebase tiruan yang resmi tidak bisa saya jalankan di sini.

[Perintah untuk menjalankan tes itu sendirian.] Kalau angkanya sangat kecil, tesnya lagi-lagi belum berjalan. Kalau ribuan, tesnya sudah berjalan dan aplikasinya perlu saya periksa.

## Boleh saya perbaiki tesnya?
Belum ada yang saya ubah di folder Ibu. Usul saya: **hanya pengosongannya** yang diulang, paling banyak 10 kali. Isi pemeriksaannya tetap sama. [...] Kalau setuju, balas "perbaiki tesnya".
