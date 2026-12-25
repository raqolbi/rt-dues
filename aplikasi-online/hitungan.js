"use strict";
/* Hitungan aplikasi online. Isinya sama dengan hitungan di iuran-rt.html, ditambah ringkasan untuk sekretaris.
   Tidak menyentuh layar atau penyimpanan, supaya bisa dites sendiri. */

const BLOK = ["A", "B", "C", "D"];
const NOMOR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
/* File ini bisa dibaca siapa saja di internet, jadi contoh dan tesnya memakai blok yang tidak ada di RT ini. */
const BLOK_CONTOH = ["P", "Q", "R", "S"];
const [RUMAH, RUMAH_CONTOH] = [BLOK, BLOK_CONTOH].map(blok => blok.flatMap(b => NOMOR.map(n => b + n)));
const blokDari = d => d.contoh ? BLOK_CONTOH : BLOK;
const rumahDari = d => d.contoh ? RUMAH_CONTOH : RUMAH;
const NAMA_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const NAMA_HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

/* ---------- Tanggal dan uang ---------- */
const dua = n => String(n).padStart(2, "0");
const rapi = n => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
const rupiah = n => (n < 0 ? "-" : "") + "Rp" + rapi(Math.abs(n));
function hariIni() {
  const d = new Date();
  return d.getFullYear() + "-" + dua(d.getMonth() + 1) + "-" + dua(d.getDate());
}
const bulanDari = tanggal => tanggal.slice(0, 7);
function geser(bulan, n) {
  const [t, b] = bulan.split("-").map(Number);
  const i = t * 12 + (b - 1) + n;
  return Math.floor(i / 12) + "-" + dua(i % 12 + 1);
}
const namaBulan = b => NAMA_BULAN[Number(b.slice(5)) - 1] + " " + b.slice(0, 4);
/* "Desember 2026, Januari, Februari 2027": tahun ditulis sekali di bulan terakhirnya. */
const ejaDeret = bulan => bulan.map((b, i) =>
  bulan[i + 1] && bulan[i + 1].slice(0, 4) === b.slice(0, 4) ? NAMA_BULAN[Number(b.slice(5)) - 1] : namaBulan(b)).join(", ");
const ejaTanggal = t => Number(t.slice(8)) + " " + namaBulan(bulanDari(t));
const ejaSingkat = t => Number(t.slice(8)) + " " + NAMA_BULAN[Number(t.slice(5, 7)) - 1].slice(0, 3);
function ejaHari(t) {
  const [y, m, d] = t.split("-").map(Number);
  return NAMA_HARI[new Date(y, m - 1, d).getDay()] + ", " + ejaTanggal(t);
}
function hariPenghabisan(t) {
  const [y, m, d] = t.split("-").map(Number);
  return new Date(y, m - 1, d + 1).getMonth() !== m - 1;
}
function deretBulan(dari, sampai) {
  const hasil = [];
  for (let b = dari; b <= sampai; b = geser(b, 1)) hasil.push(b);
  return hasil;
}
/* Kosong menghasilkan null. Tulisan yang tidak pasti artinya (150rb, 1,5 juta) menghasilkan NaN
   supaya ditolak, bukan ditebak. */
function bacaUang(teks) {
  const isi = teks.trim();
  if (isi === "") return null;
  const angka = isi.replace(/^rp\.?\s*/i, "").replace(/,(-|00)$/, "");
  if (!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(angka)) return NaN;
  const n = Number(angka.replace(/\./g, ""));
  return n < 1e12 ? n : NaN;
}
const UANG_TIDAK_JELAS = "Jumlah uangnya tidak terbaca. Tulis lengkap dengan angka saja, misalnya 150.000, bukan 150rb.";

/* ---------- Hitungan ----------
   Kas dihitung dari tanggal uang diterima atau keluar, bukan dari bulan iurannya.
   Uang bertanggal sebelum bulan mulai sudah termasuk di sisa kas awal. */
const daftarBayar = d => Object.entries(d.bayar).map(([k, v]) => {
  const [rumah, bulan] = k.split("|");
  return { rumah, bulan, ...v };
}).sort((a, b) => rumahDari(d).indexOf(a.rumah) - rumahDari(d).indexOf(b.rumah));
function sisaKas(d, sampaiBulan) {
  const ikut = x => bulanDari(x.tanggal) >= d.mulai && bulanDari(x.tanggal) <= sampaiBulan;
  const jumlah = daftar => daftar.filter(ikut).reduce((s, x) => s + x.jumlah, 0);
  return d.kasAwal + jumlah(Object.values(d.bayar)) - jumlah(d.keluar);
}
/* d.kosong berisi { rumah, dari, sampai }. sampai = bulan terakhir yang kosong, null kalau masih kosong. */
const kosongPada = (d, rumah, bulan) =>
  d.kosong.some(k => k.rumah === rumah && k.dari <= bulan && (k.sampai === null || bulan <= k.sampai));
const ditagih = (d, bulan) => rumahDari(d).filter(r => d.bayar[r + "|" + bulan] || !kosongPada(d, r, bulan));
const belumBayar = (d, bulan) => ditagih(d, bulan).filter(r => !d.bayar[r + "|" + bulan]);

/* Uang selalu mengisi bulan yang paling lama belum dibayar, lalu maju. Bulan yang sudah dibayar dilewati.
   Tidak pernah menyeberangi masa kosong, karena penghuninya bisa berbeda.
   Bulan sebelum d.mulai hanya bisa dicatat satu per satu, karena tunggakannya ada di buku tulis. */
function rencanaBayar(d, rumah, bulan, lama) {
  const isi = [], dilewati = [];
  if (bulan < d.mulai) return { rumah, isi: [bulan], dilewati, galat: "" };
  let b = bulan;
  while (b > d.mulai && !kosongPada(d, rumah, geser(b, -1))) b = geser(b, -1);
  for (; isi.length < lama; b = geser(b, 1)) {
    if (kosongPada(d, rumah, b)) {
      return { rumah, isi, dilewati, galat: rumah + " kosong mulai " + namaBulan(b) + ", jadi paling banyak bisa membayar " + isi.length + " bulan." };
    }
    if (!d.bayar[rumah + "|" + b]) isi.push(b);
    else if (isi.length) dilewati.push(b);
  }
  return { rumah, isi, dilewati: dilewati.filter(x => x < isi.at(-1)), galat: "" };
}
/* d.iuran = iuran yang terbaru. d.iuranLama berisi { sampai, jumlah } untuk iuran sebelumnya, urut bulan. */
const iuranBulan = (d, bulan) => (d.iuranLama.find(x => bulan <= x.sampai) || { jumlah: d.iuran }).jumlah;
/* dari = null berarti sejak awal. */
const daftarIuran = d => [...d.iuranLama, { jumlah: d.iuran }].map((x, i) =>
  ({ dari: i ? geser(d.iuranLama[i - 1].sampai, 1) : null, jumlah: x.jumlah }));
function simpanDaftarIuran(d, daftar) {
  const urut = daftar.slice().sort((a, b) => (a.dari || "").localeCompare(b.dari || ""));
  d.iuran = urut.at(-1).jumlah;
  d.iuranLama = urut.slice(0, -1).map((x, i) => ({ sampai: geser(urut[i + 1].dari, -1), jumlah: x.jumlah }));
}
const gantiIuran = (d, dari, jumlah) => simpanDaftarIuran(d, [...daftarIuran(d).filter(x => x.dari !== dari), { dari, jumlah }]);

/* grup menandai bulan-bulan yang dibayar dengan satu kali terima uang, supaya dihapusnya juga bersama. */
function catatBayar(d, rencana, tanggal, cara) {
  for (const { rumah, isi } of rencana) {
    const grup = isi.length > 1 ? { grup: rumah + "|" + isi[0] + "|" + Date.now().toString(36) } : {};
    for (const b of isi) d.bayar[rumah + "|" + b] = { tanggal, cara, jumlah: iuranBulan(d, b), ...grup };
  }
}
function satuPembayaran(d, kunci) {
  const { grup } = d.bayar[kunci];
  return grup ? Object.keys(d.bayar).filter(k => d.bayar[k].grup === grup).sort() : [kunci];
}
/* Menghasilkan alasan penolakan, atau "" kalau berhasil. */
function tandaiKosong(d, rumah, dari) {
  const punya = d.kosong.filter(k => k.rumah === rumah);
  if (punya.some(k => k.sampai === null || k.sampai >= dari)) return rumah + " sudah ditandai kosong di bulan itu atau sesudahnya. Lihat daftar di atas.";
  const lunas = Object.keys(d.bayar).filter(k => k.startsWith(rumah + "|")).map(k => k.split("|")[1]).filter(b => b >= dari).sort();
  if (lunas.length) {
    return rumah + " sudah membayar iuran " + ejaDeret(lunas) + ". Uangnya tetap di kas, jadi pilih kosong mulai " +
      namaBulan(geser(lunas.at(-1), 1)) + ". Kalau catatan pembayarannya yang salah, hapus dulu di layar Iuran.";
  }
  d.kosong.push({ rumah, dari, sampai: null });
  return "";
}
const keluarBulan = (d, bulan) => d.keluar.filter(k => bulanDari(k.tanggal) === bulan)
  .sort((a, b) => a.tanggal.localeCompare(b.tanggal));

/* Laporan ini untuk grup, jadi rumah yang belum membayar atau menunggak tidak disebut,
   dan nomor rumah di keterangan pengeluaran ditutup. */
function buatLaporan(d, bulan) {
  const total = daftar => daftar.reduce((s, x) => s + x.jumlah, 0);
  const semua = daftarBayar(d);
  const masuk = semua.filter(p => bulanDari(p.tanggal) === bulan);
  const ini = masuk.filter(p => p.bulan === bulan);
  const lain = masuk.filter(p => p.bulan !== bulan);
  const lebihAwal = semua.filter(p => p.bulan === bulan && bulanDari(p.tanggal) < bulan);
  const ketMasuk = [ini.length + " dari " + ditagih(d, bulan).length + " rumah"];
  if (lebihAwal.length) ketMasuk.push(lebihAwal.length + " rumah sudah membayar lebih awal");
  if (lain.length) ketMasuk.push("iuran bulan lain " + rapi(total(lain)));

  const keluar = keluarBulan(d, bulan);
  const perJenis = new Map();
  for (const k of keluar) {
    const nama = tanpaNomorRumah(k.untuk, d.contoh).replace(/^\p{Lu}(?!\p{Lu})/u, h => h.toLowerCase());
    perJenis.set(nama, (perJenis.get(nama) || 0) + k.jumlah);
  }
  const ketKeluar = [...perJenis].map(([nama, jumlah]) => nama + " " + rapi(jumlah)).join(", ");
  return [
    "Kas RT " + namaBulan(bulan),
    "Masuk: " + rupiah(total(masuk)) + " (" + ketMasuk.join(", ") + ")",
    "Keluar: " + rupiah(total(keluar)) + (ketKeluar ? " (" + ketKeluar + ")" : ""),
    "Sisa kas: " + rupiah(sisaKas(d, bulan)),
    "Terima kasih, Bapak dan Ibu."
  ].join("\n");
}

/* ---------- Daftar setahun ----------
   Isi setiap bulan: tanggal uang diterima, "rumah kosong", "buku tulis" (sebelum aplikasi dipakai),
   atau "" kalau belum ada pembayaran yang dicatat. */
function iuranSetahun(d, tahun) {
  const bulan = deretBulan(tahun + "-01", tahun + "-12");
  return rumahDari(d).map(rumah => ({
    rumah,
    isi: bulan.map(b => {
      const p = d.bayar[rumah + "|" + b];
      return p ? p.tanggal : kosongPada(d, rumah, b) ? "rumah kosong" : b < d.mulai ? "buku tulis" : "";
    })
  }));
}
/* Pembayaran beberapa bulan sekaligus menjadi satu baris, karena uangnya satu kali terima. */
function bukuKas(d, tahun) {
  const dari = [tahun + "-01", d.mulai].sort()[1], sampai = tahun + "-12";
  const masuk = Object.keys(d.bayar).map(k => satuPembayaran(d, k)).filter((kunci, i, semua) => semua.findIndex(x => x[0] === kunci[0]) === i)
    .map(kunci => {
      const p = d.bayar[kunci[0]], rumah = kunci[0].split("|")[0];
      return { tanggal: p.tanggal, urut: rumahDari(d).indexOf(rumah), untuk: "Iuran " + rumah + ": " + ejaDeret(kunci.map(k => k.split("|")[1])),
        cara: p.cara, masuk: kunci.reduce((s, k) => s + d.bayar[k].jumlah, 0), keluar: 0 };
    });
  const keluar = d.keluar.map(k => ({ tanggal: k.tanggal, urut: RUMAH.length, untuk: k.untuk, cara: "", masuk: 0, keluar: k.jumlah }));
  const awal = sisaKas(d, geser(dari, -1));
  let sisa = awal;
  const baris = [...masuk, ...keluar].filter(x => bulanDari(x.tanggal) >= dari && bulanDari(x.tanggal) <= sampai)
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal) || a.urut - b.urut)
    .map(x => ({ ...x, sisa: sisa += x.masuk - x.keluar }));
  const jumlah = apa => baris.reduce((s, x) => s + x[apa], 0);
  return { namaAwal: "Sisa kas akhir " + namaBulan(geser(dari, -1)), awal, baris, masuk: jumlah("masuk"), keluar: jumlah("keluar"), akhir: sisa };
}

/* ---------- File Excel ----------
   Berkas .xlsx adalah zip berisi XML. Ditulis langsung di sini supaya tidak butuh program tambahan. */
const GAYA = { biasa: 0, judul: 1, redup: 2, kepala: 3, sel: 4, tanggal: 5, uang: 6, tebal: 7, uangTebal: 8, selRedup: 9, kepalaKanan: 10 };
const GAYA_XML = `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="1"><numFmt numFmtId="164" formatCode="[$-421]d\\ mmm\\ yyyy"/></numFmts>
<fonts count="5"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="15"/><name val="Calibri"/></font><font><sz val="11"/><color rgb="FF50645E"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF175C43"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEDF2F0"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>${["left", "right", "top", "bottom"].map(x => `<${x} style="thin"><color rgb="FFB4C4BE"/></${x}>`).join("")}<diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="11">${[[0, 0, 0, 0], [0, 1, 0, 0], [0, 2, 0, 0], [0, 3, 2, 1], [0, 0, 0, 1], [164, 0, 0, 1], [3, 0, 0, 1], [0, 4, 3, 1], [3, 4, 3, 1], [0, 2, 3, 1], [0, 3, 2, 1, "right"]]
  .map(([n, f, i, b, rata = n === 164 ? "left" : "general"]) => `<xf numFmtId="${n}" fontId="${f}" fillId="${i}" borderId="${b}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" horizontal="${rata}"/></xf>`).join("")}</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
const aman = teks => String(teks).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "").replace(/[&<>"]/g, h => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[h]);
const hariExcel = t => { const [y, m, d] = t.split("-").map(Number); return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 864e5); };
/* Isi sel: [nilai, gaya]. Teks selalu ditulis sebagai teks, jadi tidak pernah dibaca Excel sebagai rumus. */
function lembarXml({ lebar, kepala, mendatar, baris }) {
  const sel = (isi, x, y) => {
    if (!isi) return "";
    const [nilai, gaya] = isi, alamat = "r=\"" + String.fromCharCode(65 + x) + (y + 1) + "\" s=\"" + GAYA[gaya] + "\"";
    if (nilai === "") return `<c ${alamat}/>`;
    if (gaya === "tanggal") return `<c ${alamat}><v>${hariExcel(nilai)}</v></c>`;
    if (typeof nilai === "number") return `<c ${alamat}><v>${nilai}</v></c>`;
    return `<c ${alamat} t="inlineStr"><is><t xml:space="preserve">${aman(nilai)}</t></is></c>`;
  };
  return `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
<sheetViews><sheetView workbookViewId="0"><pane xSplit="1" ySplit="${kepala}" topLeftCell="B${kepala + 1}" activePane="bottomRight" state="frozen"/></sheetView></sheetViews>
<cols>${lebar.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols>
<sheetData>${baris.map((b, y) => `<row r="${y + 1}">${b.map((isi, x) => sel(isi, x, y)).join("")}</row>`).join("")}</sheetData>
<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/>
<pageSetup paperSize="9" orientation="${mendatar ? "landscape" : "portrait"}" fitToWidth="1" fitToHeight="0"/></worksheet>`;
}
const TABEL_CRC = Array.from({ length: 256 }, (_, n) => { for (let i = 0; i < 8; i++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function zip(berkas) {
  const potongan = [], daftar = [];
  let letak = 0;
  for (const [nama, teks] of berkas) {
    const n = new TextEncoder().encode(nama), isi = new TextEncoder().encode(teks);
    let crc = 0xffffffff;
    for (const x of isi) crc = TABEL_CRC[(crc ^ x) & 255] ^ (crc >>> 8);
    crc = (crc ^ 0xffffffff) >>> 0;
    const kepala = (tanda, panjang) => { const v = new DataView(new ArrayBuffer(panjang)); v.setUint32(0, tanda, true); return v; };
    const umum = (v, i) => { // versi 2.0, tanpa kompresi, tanggal 1 Januari 1980
      v.setUint16(i, 20, true); v.setUint16(i + 8, 0x21, true); v.setUint32(i + 10, crc, true);
      v.setUint32(i + 14, isi.length, true); v.setUint32(i + 18, isi.length, true); v.setUint16(i + 22, n.length, true);
    };
    const lokal = kepala(0x04034b50, 30), pusat = kepala(0x02014b50, 46);
    umum(lokal, 4);
    pusat.setUint16(4, 20, true);
    umum(pusat, 6);
    pusat.setUint32(42, letak, true);
    potongan.push(lokal, n, isi);
    daftar.push(pusat, n);
    letak += 30 + n.length + isi.length;
  }
  const akhir = new DataView(new ArrayBuffer(22));
  akhir.setUint32(0, 0x06054b50, true);
  akhir.setUint16(8, berkas.length, true);
  akhir.setUint16(10, berkas.length, true);
  akhir.setUint32(12, daftar.reduce((s, x) => s + x.byteLength, 0), true);
  akhir.setUint32(16, letak, true);
  return new Blob([...potongan, ...daftar, akhir], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
function buatExcel(d, tahun, today) {
  const kas = bukuKas(d, tahun), nol = n => [n || "", "uang"];
  const sampai = [today, tahun + "-12-31"].sort()[0];
  const judul = teks => [[teks, "judul"]], ket = teks => [[teks, "redup"]];
  const sebagian = d.mulai > tahun + "-01";
  const iuran = {
    nama: "Iuran " + tahun, lebar: [9, ...Array(12).fill(13)], kepala: 5, mendatar: true,
    baris: [
      judul("Iuran RT tahun " + tahun), ket("Untuk ketua RT. Jangan dikirim ke grup, karena terlihat rumah yang belum membayar."),
      ket("Isinya tanggal uang diterima, dicatat sampai " + ejaTanggal(today) + ". Kotak tanpa isi: belum ada pembayaran yang dicatat." +
        (sebagian ? " \"buku tulis\": sebelum " + namaBulan(d.mulai) + " catatannya di buku tulis." : "")), [],
      ["Rumah", ...NAMA_BULAN].map(x => [x, "kepala"]),
      ...iuranSetahun(d, tahun).map(({ rumah, isi }) => [[rumah, "tebal"], ...isi.map(x => [x, tanggalSah(x) ? "tanggal" : x ? "selRedup" : "sel"])])
    ]
  };
  const uang = {
    nama: "Kas " + tahun, lebar: [14, 52, 11, 15, 15, 16], kepala: 5, mendatar: false,
    baris: [
      judul("Uang masuk dan keluar tahun " + tahun), ket("Untuk ketua RT. Berurutan tanggal, sampai " + ejaTanggal(sampai) + ". Jumlah dalam rupiah."),
      ket(sebagian ? "Uang sebelum " + namaBulan(d.mulai) + " ada di buku tulis dan sudah termasuk di sisa kas baris pertama." : ""), [],
      ["Tanggal", "Keterangan", "Cara", "Masuk", "Keluar", "Sisa kas"].map((x, i) => [x, i < 3 ? "kepala" : "kepalaKanan"]),
      [["", "sel"], [kas.namaAwal, "sel"], ["", "sel"], nol(0), nol(0), [kas.awal, "uang"]],
      ...kas.baris.map(x => [[x.tanggal, "tanggal"], [x.untuk, "sel"], [x.cara, "sel"], nol(x.masuk), nol(x.keluar), [x.sisa, "uang"]]),
      [["", "tebal"], ["Jumlah", "tebal"], ["", "tebal"], [kas.masuk, "uangTebal"], [kas.keluar, "uangTebal"], [kas.akhir, "uangTebal"]]
    ]
  };
  const lembar = [iuran, uang], awalan = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", S = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  const P = "http://schemas.openxmlformats.org/package/2006/", J = "application/vnd.openxmlformats-officedocument.spreadsheetml.";
  return zip([
    ["[Content_Types].xml", `<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${J}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${J}styles+xml"/>${lembar.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${J}worksheet+xml"/>`).join("")}</Types>`],
    ["_rels/.rels", `<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml", `<workbook xmlns="${S}" xmlns:r="${R}"><sheets>${lembar.map((l, i) => `<sheet name="${l.nama}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets><definedNames>${lembar.map((l, i) => `<definedName name="_xlnm.Print_Titles" localSheetId="${i}">'${l.nama}'!$${l.kepala}:$${l.kepala}</definedName>`).join("")}</definedNames></workbook>`],
    ["xl/_rels/workbook.xml.rels", `<Relationships xmlns="${P}relationships">${lembar.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${lembar.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ["xl/styles.xml", GAYA_XML],
    ...lembar.map((l, i) => ["xl/worksheets/sheet" + (i + 1) + ".xml", lembarXml(l)])
  ].map(([nama, isi]) => [nama, awalan + isi]));
}

/* ---------- Ringkasan untuk sekretaris ----------
   Hanya ini yang dikirim ke HP sekretaris. Nomor rumah tidak boleh masuk ke sini, juga kalau
   tertulis di keterangan pengeluaran. Yang ditutup adalah huruf blok bersama nomornya, dalam urutan apa pun.
   Tulisan yang tidak pasti (misalnya "MCB 10A") dibiarkan, karena bendahara ditanya dulu sebelum menyimpan. */
const [polaNomorRumah, polaNomorContoh] = ["[A-D]", "[A-DP-S]"].map(blok => {
  const angka = String.raw`(?:0*(?:10|[1-9])(?!\d|\.\d{3})|(?:satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh)(?!\p{L}))`;
  const sela = String.raw`(?:[\s.,:;/#_()–—-]|blok|rumah|rmh|nomor|nomer|nmr|no)*`;
  const sambung = String.raw`\s*(?:[,;&+/–—-]|dan|atau|serta|sampai|s/d|s\.d\.?)\s*`;
  const sebutan = String.raw`(?:rumah|rmh|nomor|nomer|nmr|no)[\s.:]*`;
  const deret = `${angka}(?:${sambung}${angka})*`, akhir = String.raw`(?![\p{L}\d])`;
  return [
    // "rumah 7 blok P", "7 dan 8 blok P", "no 7 P"
    String.raw`(?<![\p{L}\d])(?:${sebutan})*${deret}[\s.,/-]*(?:di\s+)?blok[\s.]*${blok}${akhir}`,
    String.raw`(?<![\p{L}\d])(?:${sebutan})+${deret}[\s.,/-]*${blok}${akhir}`,
    // "P7", "blokP7", "P no. 7", "P tujuh", "P7 dan 8"
    String.raw`(?:(?<![\p{L}\d]|s[/.])|(?<=(?<!\p{L})(?:blok|rumah|rmh)))${blok}${sela}${angka}(?:${sambung}(?:${blok}${sela})?${angka})*`
  ].map(pola => new RegExp(pola, "giu"));
});
const tanpaNomorRumah = (teks, contoh = false) =>
  (contoh ? polaNomorContoh : polaNomorRumah).reduce((t, pola) => t.replace(pola, "(nomor rumah)"), teks);
/* Penutup di atas tidak mungkin mengenali semuanya, jadi tulisan seperti ini ditunjukkan dulu ke bendahara. */
const mungkinNomorRumah = (teks, contoh = false) =>
  /\d|rumah|rmh|blok|(?<!\p{L})(?:nomor|nomer|nmr|no)(?!\p{L})/iu.test(teks) || tanpaNomorRumah(teks, contoh) !== teks;
function buatRingkasan(d, sampaiBulan) {
  const jumlah = daftar => daftar.reduce((s, x) => s + x.jumlah, 0);
  return {
    bulan: deretBulan(d.mulai, sampaiBulan).map(bulan => ({
      bulan,
      masuk: jumlah(Object.values(d.bayar).filter(p => bulanDari(p.tanggal) === bulan)),
      sudahBayar: ditagih(d, bulan).length - belumBayar(d, bulan).length,
      ditagih: ditagih(d, bulan).length,
      keluar: keluarBulan(d, bulan).map(({ tanggal, untuk, jumlah }) => ({ tanggal, untuk: tanpaNomorRumah(untuk, d.contoh), jumlah })),
      sisa: sisaKas(d, bulan)
    }))
  };
}

/* ---------- Tes ----------
   Contoh dari CLAUDE.md. Uang dan bulannya sama, tetapi rumahnya diganti blok karangan dengan persetujuan
   bendahara, supaya nomor rumah tidak terbaca orang luar. Jangan menulis nomor rumah sungguhan di file ini.
   Dijalankan setiap aplikasi dibuka, dengan catatan karangan di memori dan
   fungsi hitungan yang sama dengan yang dipakai layar. Angka "seharusnya" mengikuti CLAUDE.md:
   kalau tidak cocok, perbaiki hitungannya, bukan angkanya. */
const catatanBaru = (mulai, kasAwal) =>
  ({ aplikasi: "iuran-rt", versi: 1, mulai, kasAwal, iuran: 50000, bayar: {}, keluar: [], kosong: [], iuranLama: [], berubah: 0, cadangan: null });
const catatanContoh = (mulai, kasAwal) => ({ ...catatanBaru(mulai, kasAwal), contoh: true });
const terima = (d, rumah, bulan, lama, tanggal) => {
  const rencana = rumah.map(r => rencanaBayar(d, r, bulan, lama));
  catatBayar(d, rencana, tanggal, "tunai");
  return rencana;
};
function catatanDesember() {
  const d = catatanContoh("2026-12", 1250000);
  terima(d, RUMAH_CONTOH.filter(r => !["P3", "Q7", "R2", "S10"].includes(r)), "2026-12", 1, "2026-12-10");
  d.keluar.push({ id: "1", tanggal: "2026-12-15", untuk: "Sampah", jumlah: 800000 },
    { id: "2", tanggal: "2026-12-16", untuk: "Lampu jalan", jumlah: 150000 });
  return d;
}
const LAPORAN_DESEMBER = `Kas RT Desember 2026
Masuk: Rp1.800.000 (36 dari 40 rumah)
Keluar: Rp950.000 (sampah 800.000, lampu jalan 150.000)
Sisa kas: Rp2.100.000
Terima kasih, Bapak dan Ibu.`;
const barisMasuk = (d, bulan) => buatLaporan(d, bulan).split("\n")[1];
const CONTOH = [
  ["Contoh Desember: 36 dari 40 rumah membayar", () => {
    const d = catatanDesember();
    return [
      ["Sisa kas akhir Desember", rupiah(sisaKas(d, "2026-12")), "Rp2.100.000"],
      ["Belum membayar, hanya di layar", belumBayar(d, "2026-12").join(", "), "P3, Q7, R2, S10"],
      ["Laporan WhatsApp, tanpa nomor rumah", buatLaporan(d, "2026-12"), LAPORAN_DESEMBER]
    ];
  }],
  ["Contoh Januari: R7 dan S4 kosong, P5 membayar tiga bulan", () => {
    const d = catatanContoh("2027-01", 2100000);
    for (const r of ["R7", "S4"]) tandaiKosong(d, r, "2027-01");
    const lain = RUMAH_CONTOH.filter(r => !["P5", "R7", "S4"].includes(r));
    const [p5] = terima(d, ["P5"], "2027-01", 3, "2027-01-10");
    terima(d, lain, "2027-01", 1, "2027-01-10");
    const belumJanuari = belumBayar(d, "2027-01").length;
    terima(d, lain, "2027-02", 1, "2027-02-10");
    return [
      ["Rp150.000 dari P5 untuk bulan", ejaDeret(p5.isi), "Januari, Februari, Maret 2027"],
      ["Yang belum membayar Januari", belumJanuari + " rumah", "0 rumah"],
      ["Laporan Januari", barisMasuk(d, "2027-01"), "Masuk: Rp2.000.000 (38 dari 38 rumah, iuran bulan lain 100.000)"],
      ["Sisa kas akhir Januari", rupiah(sisaKas(d, "2027-01")), "Rp4.100.000"],
      ["Laporan Februari", barisMasuk(d, "2027-02"), "Masuk: Rp1.850.000 (37 dari 38 rumah, 1 rumah sudah membayar lebih awal)"],
      ["Sisa kas akhir Februari", rupiah(sisaKas(d, "2027-02")), "Rp5.950.000"]
    ];
  }],
  ["Contoh P3: belum membayar Desember, lalu memberi uang di bulan Januari", () => {
    const d = catatanDesember(), sedikit = catatanDesember();
    for (const r of ["R7", "S4"]) tandaiKosong(d, r, "2027-01");
    const [p3] = terima(d, ["P3"], "2027-01", 3, "2027-01-10");
    const [satu] = terima(sedikit, ["P3"], "2027-01", 1, "2027-01-10");
    return [
      ["Kalau memberi Rp150.000, untuk bulan", ejaDeret(p3.isi), "Desember 2026, Januari, Februari 2027"],
      ["Kalau memberi Rp50.000, untuk bulan", ejaDeret(satu.isi), "Desember 2026"],
      ["Masih belum membayar Desember", belumBayar(d, "2026-12").join(", "), "Q7, R2, S10"],
      ["Sisa kas akhir Januari, dengan Rp150.000", rupiah(sisaKas(d, "2027-01")), "Rp2.250.000"],
      ["Laporan Desember tidak berubah", buatLaporan(d, "2026-12"), LAPORAN_DESEMBER]
    ];
  }],
  ["Contoh iuran naik menjadi 60.000 mulai Maret 2027", () => {
    const d = catatanDesember(), jumlah = x => rupiah(x.isi.reduce((s, b) => s + d.bayar[x.rumah + "|" + b].jumlah, 0));
    terima(d, ["P5"], "2027-01", 3, "2027-01-10");
    gantiIuran(d, "2027-03", 60000);
    const [p3] = terima(d, ["P3"], "2027-03", 4, "2027-03-10");
    const [q7] = terima(d, ["Q7"], "2027-03", 1, "2027-03-10");
    return [
      ["P5 membayar tiga bulan sebelum iuran naik, Maret tetap lunas", belumBayar(d, "2027-03").includes("P5") ? "belum" : "lunas", "lunas"],
      ["Q7 melunasi tunggakan Desember di bulan Maret", ejaDeret(q7.isi) + ", " + jumlah(q7), "Desember 2026, Rp50.000"],
      ["P3 melunasi Desember sampai Maret", ejaDeret(p3.isi) + ", " + jumlah(p3), "Desember 2026, Januari, Februari, Maret 2027, Rp210.000"]
    ];
  }],
  ["Contoh daftar setahun untuk ketua RT", () => {
    const d = catatanDesember();
    for (const r of ["R7", "S4"]) tandaiKosong(d, r, "2027-01");
    terima(d, ["P3"], "2027-01", 3, "2027-01-10");
    d.keluar.push({ id: "3", tanggal: "2027-01-09", untuk: "Sampah", jumlah: 800000 });
    const isi = (tahun, rumah, n) => iuranSetahun(d, tahun).find(x => x.rumah === rumah).isi.slice(0, n).map(x => x || "-").join(", ");
    const lama = bukuKas(d, 2026), baru = bukuKas(d, 2027);
    return [
      ["Sisa kas di baris terakhir 2026", rupiah(lama.akhir), "Rp2.100.000"],
      ["Sisa kas di baris pertama 2027", baru.namaAwal + ": " + rupiah(baru.awal), "Sisa kas akhir Desember 2026: Rp2.100.000"],
      ["Baris uang 2027, berurutan tanggal", baru.baris.map(x => x.tanggal + " " + x.untuk + " " + rupiah(x.masuk - x.keluar) + ", sisa " + rupiah(x.sisa)).join("\n"),
        "2027-01-09 Sampah -Rp800.000, sisa Rp1.300.000\n2027-01-10 Iuran P3: Desember 2026, Januari, Februari 2027 Rp150.000, sisa Rp1.450.000"],
      ["P3, Januari sampai Maret 2027", isi(2027, "P3", 3), "2027-01-10, 2027-01-10, -"],
      ["R7, Januari 2027", isi(2027, "R7", 1), "rumah kosong"],
      ["P1, Januari 2026", isi(2026, "P1", 1), "buku tulis"]
    ];
  }],
  ["Contoh yang dilihat sekretaris", () => {
    const r = buatRingkasan(catatanDesember(), "2026-12"), b = r.bulan[0];
    return [
      ["Sisa kas", rupiah(b.sisa), "Rp2.100.000"],
      ["Uang masuk", rupiah(b.masuk), "Rp1.800.000"],
      ["Pengeluaran", b.keluar.map(k => k.untuk + " " + rupiah(k.jumlah)).join(", "), "Sampah Rp800.000, Lampu jalan Rp150.000"],
      ["Sudah membayar", b.sudahBayar + " dari " + b.ditagih + " rumah", "36 dari 40 rumah"],
      ["Nomor rumah yang ikut terkirim", (JSON.stringify(r).match(/\b[A-DP-S]([1-9]|10)\b/g) || []).join(", ") || "tidak ada", "tidak ada"]
    ];
  }]
];
function jalankanTes() {
  return CONTOH.map(([nama, hitung]) => {
    let baris;
    try { baris = hitung(); }
    catch (e) { baris = [["Tes berhenti di tengah jalan", String(e), "selesai"]]; }
    return { nama, baris: baris.map(([apa, hasil, seharusnya]) => ({ apa, hasil, seharusnya, cocok: hasil === seharusnya })) };
  });
}

/* ---------- Pemeriksaan isi catatan ---------- */
const tanggalSah = t => {
  if (typeof t !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(t)) return false;
  const [y, m, d] = t.split("-").map(Number), x = new Date(y, m - 1, d);
  return x.getFullYear() === y && x.getMonth() === m - 1 && x.getDate() === d;
};
const bulanSah = b => typeof b === "string" && tanggalSah(b + "-01");
const uangSah = n => Number.isSafeInteger(n) && n >= 0;
function periksa(d) {
  const objek = x => x && typeof x === "object" && !Array.isArray(x);
  const sah = objek(d) && d.aplikasi === "iuran-rt" && d.versi === 1 && (d.contoh === undefined || d.contoh === true) &&
    bulanSah(d.mulai) && uangSah(d.kasAwal) && uangSah(d.iuran) && d.iuran > 0 &&
    objek(d.bayar) && Array.isArray(d.keluar) &&
    Object.entries(d.bayar).every(([k, v]) => {
      const [r, b, lebih] = k.split("|");
      return rumahDari(d).includes(r) && bulanSah(b) && lebih === undefined && objek(v) &&
        tanggalSah(v.tanggal) && uangSah(v.jumlah) && ["tunai", "transfer"].includes(v.cara) &&
        (v.grup === undefined || typeof v.grup === "string");
    }) &&
    (d.iuranLama === undefined || Array.isArray(d.iuranLama) && d.iuranLama.every((x, i, semua) => objek(x) && bulanSah(x.sampai) &&
      uangSah(x.jumlah) && x.jumlah > 0 && (!i || semua[i - 1].sampai < x.sampai))) &&
    (d.kosong === undefined || Array.isArray(d.kosong) && d.kosong.every(k => objek(k) && rumahDari(d).includes(k.rumah) &&
      bulanSah(k.dari) && (k.sampai === null || bulanSah(k.sampai) && k.sampai >= k.dari))) &&
    d.keluar.every(k => objek(k) && typeof k.id === "string" && tanggalSah(k.tanggal) && uangSah(k.jumlah) && typeof k.untuk === "string");
  if (!sah) throw new Error("isi catatan tidak lengkap");
  /* Catatan dan cadangan lama belum punya dua daftar ini. */
  d.kosong ||= [];
  d.iuranLama ||= [];
  return d;
}
/* Dipakai oleh tes di folder tes. Di browser, baris ini tidak berpengaruh. */
if (typeof module !== "undefined") {
  module.exports = { RUMAH, CONTOH, jalankanTes, catatanBaru, catatanDesember, terima, rencanaBayar, catatBayar, tandaiKosong, gantiIuran, buatRingkasan, tanpaNomorRumah, mungkinNomorRumah, buatLaporan, sisaKas, belumBayar, periksa };
}
