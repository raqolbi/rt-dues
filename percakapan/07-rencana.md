# Rencana dulu

Percakapan: nomor 3, baru.

## Permintaan

> Baca dulu CLAUDE.md.
>
> Mulai Januari 2027 ada dua hal baru di RT saya:
>
> 1. Beberapa rumah ingin membayar tiga bulan sekaligus, misalnya A5 membayar 150.000 untuk Januari, Februari, dan Maret. Sekarang saya harus mencatatnya tiga kali.
> 2. C7 dan D4 kosong. Rumah kosong tidak ditagih, sampai ada yang menempati lagi.
>
> Jangan ubah apa pun dulu. Buat rencananya: apa yang akan berubah di layar saya, apa yang berubah pada hitungannya, dan apa yang bisa salah. Kalau ada aturan yang belum saya sebutkan, tanyakan.

## Jawaban

Belum ada yang saya ubah. Saya sudah membaca CLAUDE.md dan aplikasinya, lalu mencoba aplikasi yang sekarang dengan catatan karangan untuk Desember sampai Februari. Contoh Desember masih cocok: sisa kas Rp2.100.000.

## Yang berubah di layar
- Di formulir pembayaran ada pilihan baru, "Untuk berapa bulan". Isi awalnya 1, dan kembali ke 1 setiap selesai menyimpan.
- Untuk A5: buka Januari 2027, klik A5, pilih 3 bulan. Sebelum disimpan, layar menulis "A5: Januari, Februari, Maret 2027, Rp150.000".
- Kalau salah catat, klik A5 di salah satu bulan itu. Ketiga bulannya dihapus bersama, karena uangnya satu kali terima.
- C7 dan D4 menjadi abu-abu dengan tulisan "kosong". Keduanya tidak bisa dipilih dan tidak masuk daftar yang belum membayar.
- Bagian baru, "Rumah kosong": rumahnya dan sejak bulan apa kosong, dan mulai bulan apa ditagih lagi.

## Yang berubah pada hitungannya
- **Rumah yang ditagih:** mulai Januari 38 rumah. Desember tetap 40, jadi laporan lama tidak berubah.
- **Kas:** cara menghitungnya tetap. Rp150.000 dari A5 yang diterima Januari seluruhnya masuk kas Januari.
- Januari: Rp2.000.000 (38 dari **38** rumah, iuran bulan lain 100.000)
- Februari, kalau 37 rumah lainnya membayar: Rp1.850.000 (37 dari **38** rumah, 1 rumah sudah membayar lebih awal)

## Yang bisa salah, dan cara mencegahnya
- **Kas Januari terlihat besar.** Sebagian uangnya untuk Februari dan Maret [...] Itu bukan salah hitung.
- **Ada bulan yang sudah dibayar.** Aplikasi menolak menyimpan dan menyebut bulannya, supaya uangnya tidak tercatat dua kali.
- **Rumah ditandai kosong padahal bulan itu sudah dibayar.** Aplikasi berhenti dan memberi tahu Ibu.
- **Cadangan lama dipulihkan.** Tanda rumah kosong belum ada di sana, jadi harus diisi lagi.
- **Catatan Ibu hilang.** Titik aman di git hanya menyimpan aplikasinya. [...] klik "Simpan cadangan" dulu sebelum saya mulai.

## Yang perlu Ibu putuskan
1. **Rumah yang masih menunggak membayar Rp150.000.** Misalnya A3, yang belum membayar Desember. Uangnya untuk Desember sampai Februari, atau Januari sampai Maret? Usul saya: aplikasi memberi tahu ada tunggakan, lalu Ibu yang memilih.
2. **Jumlah bulannya.** Hanya tiga bulan, atau boleh juga 2, 6, sampai 12? Usul saya: 1 sampai 12.
3. **Iuran naik di tengah jalan.** Kalau iuran naik mulai Maret, apakah A5 tetap lunas atau harus menambah kekurangannya? Usul saya: tetap lunas, sama seperti aturan aplikasi sekarang.
4. **Rumah menjadi kosong padahal sudah membayar di muka.** Uangnya dikembalikan atau tetap di kas? Usul saya: tetap di kas. Kalau dikembalikan, Ibu mencatatnya sebagai pengeluaran.
