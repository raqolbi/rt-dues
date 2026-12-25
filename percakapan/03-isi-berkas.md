# Apa isi berkas itu?

Percakapan: nomor 2.

## Permintaan

> Sekarang saya ingin mengerti sedikit apa yang ada di dalam file itu. Jangan ubah apa pun.
>
> Tolong ceritakan isinya dengan bahasa sehari-hari: ada bagian apa saja, dan untuk apa. Lalu tunjukkan tepat baris mana yang menghitung sisa kas, dan jelaskan baris itu kata demi kata.

## Jawaban

Tidak ada yang saya ubah. File itu berisi teks biasa, 752 baris, yang dibaca browser dari atas ke bawah.

| Baris | Isinya | Ibaratnya |
|---|---|---|
| 8–106 | Warna, ukuran huruf, dan letak kotak | Cat dan tata ruang |
| 108–234 | Tulisan, tombol, dan kotak isian di layar | Formulir kosong |
| 236–750 | Perintah yang bekerja saat Anda mengklik sesuatu | Petugas yang mengisi dan menghitung |
[...]
Catatan pembayaran Anda tidak ada di file ini. Catatan itu disimpan browser, jadi file ini seperti kalkulatornya, bukan bukunya.

**Baris yang menghitung sisa kas: baris 292**
  return d.kasAwal + jumlah(Object.values(d.bayar)) - jumlah(d.keluar);
- `return`: "jawabannya adalah".
- `d`: singkatan dari data, yaitu seluruh catatan Anda. Titik sesudahnya berarti "ambil bagian yang bernama".
- `d.kasAwal`: sisa kas awal yang Anda isi saat pertama membuka aplikasi.
- `jumlah( )`: jumlahkan uang dari semua catatan di dalam kurung.
- `Object.values( )`: ambil isi setiap catatan, tanpa label rumah dan bulannya.
Jadi bunyinya: **sisa kas = kas awal + semua iuran masuk - semua pengeluaran**. Dengan angka Desember Anda: 1.250.000 + 1.800.000 - 950.000 = 2.100.000.
**Kalau ingin melihatnya sendiri:** tekan Ctrl+U [...] Untuk langsung ke barisnya, tekan Ctrl+F dan ketik `return d.kasAwal`.
