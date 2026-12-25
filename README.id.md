# Iuran RT

Aplikasi yang mencatat iuran bulanan sebuah RT: 40 rumah, 50.000 rupiah sebulan, dan seorang bendahara yang tadinya menulis semuanya di buku tulis. ([English](README.md))

**Kodenya ditulis AI.** Claude yang menulisnya, dari permintaan seseorang yang tidak bisa memprogram. Repo ini bagian dari seri *Membuat Aplikasi dengan AI* di [raqolbi.my.id](https://raqolbi.my.id/id/notes/series/ai-app/), yang menampilkan permintaannya, jawabannya, dan semua yang salah pada percobaan pertama. Bendahara, rumah, dan jumlah uangnya karangan.

## Isinya

| | |
| --- | --- |
| `iuran-rt.html` | aplikasi untuk satu laptop. Klik dua kali. Tidak ada yang perlu dipasang |
| `aplikasi-online/` | versi untuk tiga orang, dengan Firebase. Tanpa proyek Firebase ia berjalan sebagai versi coba |
| `izin-penyimpanan.rules` | siapa boleh membaca dan menulis apa. Inilah penjaga yang sebenarnya |
| `CLAUDE.md` | aturan dari bendaharanya, yang dibaca Claude Code di awal setiap percakapan |
| `LANGKAH-ONLINE.md` | memasangnya di internet, hari pindah, dan serah terima ke bendahara berikutnya |
| `percakapan/` | permintaannya kata demi kata, dan jawabannya yang dipendekkan |
| `tes/` | tesnya |

Setiap bagian seri yang mengubah sesuatu punya tag, `part-03` sampai `part-19`.

## Tes

`npm install`, lalu `npm test`. Perlu Node.js 24.12 ke atas dan Java 21 ke atas, karena izinnya diuji dengan emulator resmi Firebase. GitHub menjalankannya pada setiap push.

## Sebelum dipakai untuk uang sungguhan

Sudah diuji dengan angka karangan, di Chromium, dan dengan emulator Firebase. Belum pernah dipasang di proyek Firebase sungguhan. Selama beberapa bulan pertama tetaplah mencatat juga di buku, dan buatlah cadangan.

## Lisensi

MIT
