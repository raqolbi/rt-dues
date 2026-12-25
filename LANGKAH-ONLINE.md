# Langkah membuat kas RT online

Kerjakan berurutan. Bagian A bisa sekarang. Bagian B sampai F nanti, kalau Ibu sudah siap.
Sampai bagian E selesai, tetap mencatat di iuran-rt.html seperti biasa.

Halaman Firebase berbahasa Inggris, jadi nama tombolnya ditulis dalam tanda kutip. Letak tombolnya kadang diubah Google. Kalau tidak ketemu, foto layarnya dan tanyakan ke saya.

## A. Coba dulu di laptop
Tidak perlu internet atau akun. Isinya contoh Desember, bukan catatan asli.

1. Buka folder aplikasi-online, lalu klik dua kali index.html. Di atasnya ada garis kuning "Versi coba".
2. Di garis kuning, pilih "Lihat sebagai" Bendahara, Ketua RT, lalu Sekretaris. Periksa apakah yang terlihat sudah sesuai keinginan Ibu.
3. Buka index.html sekali lagi, sehingga ada dua jendela. Jendela pertama sebagai Bendahara, jendela kedua sebagai Ketua RT. Catat satu pembayaran di jendela pertama, lalu lihat jendela kedua berubah sendiri.
4. Centang "Pura-pura internet putus", lalu coba mencatat. Aplikasi harus mengatakan BELUM tersimpan.

## B. Yang Ibu buat sendiri, satu kali
Semuanya gratis. Kalau ada halaman yang meminta kartu atau menawarkan "Upgrade" atau "Blaze", jangan diteruskan.

1. Akun Google khusus kas RT
   - Buka accounts.google.com, lalu buat akun baru. Jangan memakai akun pribadi, supaya mudah diserahkan kalau bendahara berganti.
   - Di myaccount.google.com, bagian keamanan, nyalakan Verifikasi 2 Langkah.
   - Simpan kata sandinya di tempat aman. Jangan pernah menuliskannya ke saya atau di folder ini.
2. Proyek Firebase
   - Buka console.firebase.google.com dengan akun kas RT itu.
   - Buat proyek baru, misalnya bernama kas-rt. Google Analytics dan Gemini tidak perlu dinyalakan.
3. Tempat catatan
   - Di menu kiri: "Databases & Storage", lalu "Firestore", lalu "Create database".
   - Kalau ditanya edisi, pilih "Standard".
   - Lokasi: pilih asia-southeast2 (Jakarta). Ini tidak bisa diganti lagi sesudahnya.
   - Mode: pilih "production mode". Jangan "test mode", karena itu membuka catatan untuk semua orang.
4. Cara masuk
   - Di menu kiri: "Security", lalu "Authentication", lalu tab "Sign-in method".
   - Nyalakan "Google" saja, lalu "Save". Kalau diminta email dukungan, pilih alamat akun kas RT.
5. Mendaftarkan diri sebagai bendahara
   - Kembali ke "Firestore". Klik "Add collection" (di sebagian layar tertulis "Start collection").
   - Nama collection: akses
   - Document ID: alamat email akun kas RT, huruf kecil semua.
   - Field: peran. Type: string. Value: bendahara
   - Klik "Save". Periksa ejaannya. Kalau salah satu huruf saja, aplikasinya akan menolak.

## C. Memasang aplikasinya, bersama saya
1. Pasang program Firebase di laptop: buka https://firebase.tools/bin/win/instant/latest, lalu buka file yang terunduh.
2. Buka sesi baru di folder ini, lalu kirim pesan ini:

   Baca CLAUDE.md dan LANGKAH-ONLINE.md. Bagian B sudah selesai. Bantu saya mengerjakan bagian C, lalu berhenti sebelum catatan asli dipindah.

3. Nanti ada jendela Google yang meminta Ibu masuk. Pakai akun kas RT.
4. Hasilnya sebuah alamat, kira-kira seperti https://kas-rt.web.app.

Untuk asisten yang mengerjakan:
- Jangan memasang apa pun sebelum `npm install` lalu `npm test` lulus semua, di komputer yang punya Node.js 24.12 ke atas dan Java 21 ke atas. Tes itu memeriksa izin-penyimpanan.rules. Pada 25 Desember 2026 tes izin ini belum pernah dijalankan dengan emulator Firebase yang asli.
- `firebase login`, `firebase projects:list`, `firebase apps:create WEB "Iuran RT" --project ID`, `firebase apps:sdkconfig WEB --project ID`.
- Isi `PENGATURAN_FIREBASE` di aplikasi-online/pengaturan-firebase.js dengan apiKey, authDomain, projectId, dan appId.
- `firebase deploy --only firestore:rules,hosting --project ID`. Pastikan yang terpasang di halaman Firestore, tab "Rules", sama dengan izin-penyimpanan.rules.
- Tetap di paket gratis (Spark).

## D. Periksa sebelum memakai catatan asli
Pakai angka karangan dulu.

1. Buka alamatnya di laptop, lalu masuk dengan akun kas RT. Isi sisa kas 1.250.000 dan catat satu pembayaran.
2. Di "Cadangan dan pengaturan", bagian "Siapa yang bisa melihat", masukkan alamat email ketua RT dan sekretaris.
3. Minta ketua RT membuka alamatnya di HP. Ia harus melihat kas dan daftar rumah, tanpa tombol untuk mencatat.
4. Minta sekretaris membukanya. Tidak boleh ada nomor rumah sama sekali.
5. Buka dengan akun Google lain, misalnya milik keluarga. Harus muncul "Akun ini tidak punya akses".
6. Buka di HP Ibu dengan akun kas RT. Catat satu pembayaran, lalu lihat apakah laptop ikut berubah.
7. Di HP Ibu, nyalakan mode pesawat, lalu coba mencatat. Harus muncul "BELUM tersimpan".

Kalau ada satu saja yang tidak sesuai, jangan dilanjutkan. Beri tahu saya.

## E. Hari pindah
Pilih hari yang tenang, misalnya sesudah laporan bulanan dikirim.

1. Buka iuran-rt.html. Tulis di kertas sisa kasnya dan rumah yang belum membayar.
2. Klik Simpan cadangan. Salin filenya juga ke flashdisk.
3. Buka aplikasi online di laptop. Di "Cadangan dan pengaturan", klik Pulihkan dari cadangan, lalu pilih file tadi. Angka karangan dari bagian D akan diganti.
4. Cocokkan dengan kertas: sisa kas dan rumah yang belum membayar harus sama persis. Klik juga Jalankan tes, semuanya harus cocok.
5. Kalau cocok, mulai sekarang mencatat HANYA di aplikasi online. Jangan mencatat lagi di iuran-rt.html, tetapi jangan dihapus.
6. Kalau tidak cocok, tetap pakai iuran-rt.html dan beri tahu saya. Tidak ada yang hilang.

## F. Sesudah dipakai

Setiap bulan:
- Simpan cadangan dari laptop, lalu salin ke flashdisk. Paket gratis tidak punya cadangan otomatis.
- Lihat "Siapa yang bisa melihat". Harus hanya ketua RT dan sekretaris yang sekarang.

Kalau internet putus di jalan:
- "BELUM tersimpan": pasti belum masuk. Tulis dulu di tempat lain, catat lagi nanti.
- "BELUM PASTI": tunggu internet kembali, lihat apakah rumahnya sudah hijau, baru putuskan.

Kalau HP ketua RT atau sekretaris hilang, atau pengurusnya berganti:
- Di "Siapa yang bisa melihat", klik Cabut akses. Berlaku saat itu juga.

Kalau HP Ibu hilang, kerjakan segera dari laptop:
1. Di console.firebase.google.com, buka "Firestore", lalu akses, lalu alamat akun kas RT. Ubah peran dari bendahara menjadi terkunci. HP itu tidak bisa membuka atau mencatat lagi, dan laptop Ibu ikut terkunci sementara.
2. Di myaccount.google.com, bagian keamanan, "Perangkat Anda", keluarkan HP yang hilang. Ganti juga kata sandinya.
3. Di "Authentication", tab "Users", hapus baris akun kas RT. Catatannya tidak ikut terhapus.
4. Tunggu satu jam, supaya izin masuk yang lama habis. Lalu ubah peran kembali menjadi bendahara, dan masuk lagi di laptop.

Kalau bendahara berganti:
- Simpan cadangan, serahkan akun Google kas RT, lalu bendahara baru mengganti kata sandi dan nomor Verifikasi 2 Langkah.

Kalau ingin kembali ke versi laptop:
- Simpan cadangan dari aplikasi online, lalu pulihkan di iuran-rt.html. File cadangannya sama.
