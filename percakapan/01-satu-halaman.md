# Satu halaman

Percakapan: nomor 2.

## Permintaan

> Tolong buatkan aplikasi untuk mencatat iuran RT saya.
>
> Saya bendahara RT. Ada 40 rumah, blok A sampai D, masing-masing nomor 1 sampai 10. Setiap rumah membayar 50.000 sebulan. Sekarang saya mencatatnya di buku tulis.
>
> Harus bisa:
> 1. Mencatat pembayaran: rumah mana, untuk bulan apa, tanggal berapa, tunai atau transfer.
> 2. Melihat rumah mana yang belum membayar bulan ini.
> 3. Mencatat pengeluaran kas, misalnya sampah dan lampu jalan.
> 4. Melihat sisa kas.
> 5. Membuat laporan sebulan yang bisa saya tempel di grup WhatsApp.
>
> Tidak perlu: dibuka dari HP lain, akun, atau internet. Cukup di laptop saya.
>
> Contoh yang sudah saya hitung sendiri di buku:
> - Sisa kas akhir November 1.250.000.
> - Desember ada 36 rumah yang membayar, jadi masuk 1.800.000.
> - Keluar 800.000 untuk sampah dan 150.000 untuk lampu jalan.
> - Sisa kas akhir Desember 2.100.000.
> - Yang belum membayar: A3, B7, C2, D10.
>
> Saya tidak bisa memprogram. Tolong pakai bahasa Indonesia, juga di layarnya, dan jelaskan bagaimana saya membukanya.

## Jawaban

Aplikasinya sudah jadi: satu file bernama `iuran-rt.html`. Tidak ada yang perlu dipasang, dan mencatat tidak butuh internet.

Saya mencobanya di Google Chrome dengan contoh dari buku Anda. Hasilnya sama: sisa kas akhir Desember Rp2.100.000, dan yang belum membayar A3, B7, C2, D10. Saya belum mencobanya di laptop Windows seperti milik Anda.
[...cara membuka, cara memakai...]
**Supaya catatan tidak hilang**
- Catatan tersimpan di dalam browser, bukan di file aplikasinya. Selalu buka dengan browser yang sama, jangan pakai mode penyamaran, dan jangan memindahkan file atau menghapus data browser sebelum membuat cadangan.
- Klik **Simpan cadangan** setiap selesai mencatat. Filenya masuk ke folder Downloads (Unduhan). Salin juga ke flashdisk.

**Dua hal tentang hitungannya**
- Uang masuk kas menurut tanggal diterima. Kalau A3 membayar iuran Desember pada 3 Januari, A3 tercatat lunas untuk Desember, tetapi uangnya masuk kas Januari.
- Sebelum hari terakhir bulan itu, laporan menulis "Sisa kas sampai [tanggal hari ini]". Mulai hari terakhir, tulisannya menjadi "Sisa kas akhir Desember 2026".

Saya menambahkan pengaturan besar iuran, supaya bisa Anda ubah sendiri kalau naik. Pembayaran lama tidak ikut berubah.

Untuk bulan pertama, tetap catat juga di buku tulis dan cocokkan hasilnya di akhir bulan.
