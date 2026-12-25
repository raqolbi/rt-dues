# Daftar setahun untuk ketua RT

Percakapan: nomor 3.

## Permintaan

> Hasilnya cocok, saya sudah mencobanya. Untuk dua pertanyaanmu:
> 1. Benar, penghuni baru tidak menanggung tunggakan yang lama.
> 2. Tunggakan lama memakai iuran waktu itu, bukan iuran baru.
>
> Permintaan baru: setiap akhir tahun ketua RT minta daftarnya dalam bentuk Excel. Satu lembar untuk iuran setahun (baris rumah, kolom bulan, isinya tanggal bayar), dan satu lembar untuk semua uang masuk dan keluar berurutan tanggal dengan sisa kasnya. Bisakah aplikasinya membuat file itu?
>
> Kalau untuk nomor 2 kamu butuh keterangan dari saya, tanyakan dulu.

## Jawaban

Bisa, dan sudah saya buat. Tetapi ada satu hal yang perlu Ibu putuskan sebelum mengirim filenya.

**File ini memperlihatkan siapa yang belum membayar.** Di lembar iuran, kotak yang tidak berisi tanggal berarti belum membayar. Padahal aturan Ibu: nomor rumah yang belum membayar tidak boleh keluar dari layar Ibu. Apakah ketua RT boleh melihatnya? Kalau boleh, saya tulis sebagai pengecualian di CLAUDE.md. Kalau tidak, bentuk lembarnya perlu diubah. Sementara ini ada peringatan "jangan ke grup" di layar dan di filenya.

Isi filenya:
- **Lembar iuran:** baris rumah, kolom bulan, isinya tanggal bayar. C7 dan D4 ditulis "rumah kosong" sejak bulan yang Ibu tandai.
- **Lembar kas:** semua uang masuk dan keluar berurutan tanggal, dengan sisa kasnya. Pembayaran tiga bulan sekaligus menjadi satu baris.
Filenya terbaca baik di LibreOffice, program yang mirip Excel. Di Excel sendiri belum saya coba, jadi mintalah ketua RT membukanya sekali sebelum benar-benar diperlukan.

## Tunggakan memakai iuran waktu itu
- Contoh: iuran menjadi 60.000 mulai Maret, dan A3 belum membayar sejak Desember. Di bulan Maret ia membayar 3 x 50.000 + 60.000 = Rp210.000.
- Yang membayar sebelum kenaikan diisi tetap lunas.
Satu pertanyaan: **apakah iuran pernah bukan 50.000 sebelum Ibu memakai aplikasi ini?**

## Tes dan titik aman
- Tesnya sekarang 5 contoh dan 23 pemeriksaan, semuanya cocok. Dua contoh baru saya susun sendiri: iuran naik dan daftar setahun. Tolong periksa angkanya di CLAUDE.md.
- Titik-aman-6 sebelum mengubah, titik-aman-7 untuk hasilnya.
