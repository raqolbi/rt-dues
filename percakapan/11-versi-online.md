# Versi online

Percakapan: nomor 4.

## Permintaan

> Setuju semua. Saya sudah memberi tahu warga lewat grup dan tidak ada yang keberatan.
>
> Tulis dulu perubahan aturannya di CLAUDE.md, lalu kerjakan aplikasinya. Akun Google dan tempatnya di internet belum saya buat. Jadi buatlah dulu supaya bisa dicoba di laptop tanpa itu, dan tulis langkah-langkah untuk saya di file terpisah untuk nanti.
>
> Versi yang di laptop (iuran-rt.html) jangan diubah. Saya masih memakainya.

## Jawaban

Aplikasinya sudah jadi dan bisa Ibu coba sekarang di laptop, tanpa internet dan tanpa akun. **Tetapi belum boleh dipasang di internet**, karena satu pemeriksaan penting belum bisa saya jalankan (lihat di bawah). iuran-rt.html tidak berubah.

| | Melihat | Mencatat |
|---|---|---|
| **Bendahara** | Semuanya | Ya, dari laptop dan HP |
| **Ketua RT** | Kas, pengeluaran, dan rumah yang sudah atau belum membayar | Tidak |
| **Sekretaris** | Kas, pengeluaran, dan berapa rumah yang sudah membayar | Tidak |
- **Sekretaris:** nomor rumah tidak dikirim ke HP-nya. Kalau Ibu menulis "Kembalikan iuran C7" di pengeluaran, ia melihat "(nomor rumah)". Nama orang tidak ikut ditutup, jadi jangan menulis nama di situ.
- **Laptop dan HP dipakai bersamaan:** catatannya tidak saling menimpa.
[Cara mencoba: aplikasi-online/index.html, "Lihat sebagai", "Pura-pura internet putus"]

**Belum:**
- **Penjaga izin di Firebase**, yaitu yang menolak orang luar dan membatasi sekretaris. Alat uji resminya tidak bisa diunduh di tempat saya bekerja. Saya baru memeriksa logikanya dengan alat buatan sendiri, dan itu belum cukup.
- **Masuk dengan akun Google sungguhan, dan pemakaian di HP sungguhan.**
Tes izinnya sudah saya siapkan untuk dijalankan di komputer lain: `npm install` satu kali, lalu `npm test`. Kalau ada satu saja yang gagal, jangan dipasang dulu.
Langkah untuk Ibu ada di **LANGKAH-ONLINE.md**. Titik aman sebelum: titik-aman-8, hasilnya titik-aman-9.
