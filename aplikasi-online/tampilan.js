"use strict";
/* Layar aplikasi. Semua simpan-menyimpan lewat ubah(), yang memakai simpan-coba.js atau simpan-online.js. */
const $ = id => document.getElementById(id);
const COBA = location.protocol === "file:";

let simpan = null;
let keadaan = { tahap: "memuat", peran: "", email: "", isi: null, versi: 0, waktu: null, tersambung: true, akses: [], bendahara: [], pesan: "" };
let data = null;      // catatan lengkap, hanya untuk bendahara dan ketua RT
let ringkasan = null; // untuk layar Kas ketua RT dan sekretaris
let rusak = "";
let sibuk = false;
const bendahara = () => keadaan.peran === "bendahara";
/* Tanggal tidak pernah di masa depan, jadi ringkasan sampai bulan ini sudah memuat semuanya. */
const ringkas = d => buatRingkasan(d, [bulanDari(hariIni()), d.mulai].sort()[1]);

function terimaKeadaan(baru) {
  /* Kabar yang lebih lama dari yang baru saja disimpan tidak boleh memundurkan layar. */
  if (baru.tahap === "siap" && keadaan.tahap === "siap" && baru.peran === keadaan.peran && baru.versi < keadaan.versi) {
    baru = { ...baru, isi: keadaan.isi, versi: keadaan.versi, waktu: keadaan.waktu };
  }
  const gantiPeran = baru.peran !== keadaan.peran, gantiAkun = keadaan.email !== "" && baru.email !== keadaan.email;
  keadaan = { pesan: "", ...baru };
  if (gantiPeran) {
    dipilih.clear();
    /* Sisa tampilan peran sebelumnya tidak boleh tertinggal di halaman, juga yang tersembunyi. */
    for (const id of ["denah", "belumDaftar", "belumJudul", "keluarDaftar", "ringkasanIsi", "ringkasanKeluar", "kosongDaftar", "aksesDaftar", "bayarDipilih", "bayarKabar", "kas", "saranUntuk", "dialogJudul", "dialogIsi", "pesan", "ingatBendaharaTeks"]) $(id).replaceChildren();
    $("teksLaporan").value = "";
    layar = bendahara() ? "iuran" : "ringkasan";
    bulanIuran = bulanKas = bulanDari(hariIni());
    if ($("dialog").open) $("dialog").close("");
  }
  bacaIsi();
  gambar();
  /* Sesudah keluar atau berganti akun, halamannya dibuka dari awal, supaya tidak ada sisa di perangkat yang dipakai bergantian. */
  if (gantiAkun) location.reload();
}
function bacaIsi() {
  data = ringkasan = null;
  rusak = "";
  if (keadaan.tahap !== "siap" || keadaan.isi === null) return;
  try {
    if (keadaan.peran === "sekretaris") ringkasan = JSON.parse(keadaan.isi);
    else { data = periksa(JSON.parse(keadaan.isi)); ringkasan = ringkas(data); }
  } catch {
    data = ringkasan = null;
    rusak = bendahara() ? "Catatan yang tersimpan rusak. Pulihkan dari file cadangan terakhir."
      : "Catatan yang tersimpan rusak. Beri tahu bendahara.";
  }
}

/* Mengerjakan sesuatu yang perlu internet. Menghasilkan "" kalau berhasil, atau alasannya kalau tidak. */
async function kerjakan(apa) {
  if (sibuk) return "Masih menyimpan yang tadi. Tunggu sebentar.";
  sibuk = true;
  const fokus = document.activeElement;
  const jamTunggu = setTimeout(() => pesan("Menyimpan...", true), 300);
  $("isi").inert = $("menu").inert = true;
  try {
    await apa();
    pesan("");
    return "";
  } catch (e) {
    pesan("");
    if (e instanceof Tolak || e instanceof GagalSimpan) return e.message;
    console.error(e);
    return "BELUM tersimpan. Ada yang salah di aplikasinya: " + e.message;
  } finally {
    clearTimeout(jamTunggu);
    sibuk = false;
    $("isi").inert = $("menu").inert = false;
    if (fokus && fokus.isConnected) fokus.focus({ preventScroll: true });
  }
}
/* caraUbah menerima catatan TERBARU dari penyimpanan, bukan yang ada di layar. Kalau isinya sudah tidak
   cocok dengan yang dilihat bendahara, caraUbah melempar Tolak. */
function ubah(caraUbah, { hitungPerubahan = true } = {}) {
  return simpanSemua(isi => {
    if (isi === null) throw new Tolak("Catatannya belum ada. Muat ulang halaman ini.");
    const d = periksa(JSON.parse(isi));
    caraUbah(d);
    if (hitungPerubahan) d.berubah = (d.berubah || 0) + 1;
    return d;
  });
}
function simpanSemua(buat) {
  return kerjakan(async () => {
    const hasil = await simpan.tulis(isi => {
      const d = buat(isi);
      return { isi: JSON.stringify(d), ringkasan: JSON.stringify(ringkas(d)) };
    });
    if (hasil.versi >= keadaan.versi) {
      keadaan = { ...keadaan, isi: hasil.isi, versi: hasil.versi, waktu: Date.now() };
      bacaIsi();
    }
    gambar();
  });
}
/* Untuk tindakan tanpa tempat pesan salah sendiri. */
async function ubahLaluKabari(caraUbah, berhasil) {
  const salah = await ubah(caraUbah);
  pesan(salah || berhasil, !!salah);
}
const SUDAH_BERUBAH = "Belum disimpan, karena catatannya baru saja berubah dari perangkat lain. Periksa lagi, lalu ulangi.";

/* ---------- Tampilan ---------- */
let layar = "iuran";
let bulanIuran = bulanDari(hariIni());
let bulanKas = bulanIuran;
let dipilih = new Set();
let hariTerakhir = hariIni();

function unsur(tag, isi, sifat = {}) {
  const e = document.createElement(tag);
  if (isi !== undefined) e.textContent = isi;
  for (const [k, v] of Object.entries(sifat)) e.setAttribute(k, v);
  return e;
}
let jamPesan;
function pesan(teks, lama) {
  $("pesan").textContent = teks;
  clearTimeout(jamPesan);
  jamPesan = setTimeout(() => { $("pesan").textContent = ""; }, lama ? 25000 : 7000);
}
function tanya(judul, isi, ya, tidak, bahaya) {
  $("dialogJudul").textContent = judul;
  $("dialogIsi").textContent = isi;
  $("dialogYa").textContent = ya;
  $("dialogTidak").textContent = tidak;
  $("dialogYa").className = "tombol " + (bahaya ? "hapus" : "utama");
  return new Promise(selesai => {
    const dlg = $("dialog");
    dlg.returnValue = "";
    $("dialogYa").onclick = () => dlg.close("ya");
    $("dialogTidak").onclick = () => dlg.close("");
    dlg.onclose = () => selesai(dlg.returnValue === "ya");
    dlg.showModal();
    $("dialogTidak").focus();
  });
}
function isiPilihan(select, bulan, nilai) {
  select.replaceChildren(...bulan.map(b => unsur("option", namaBulan(b), { value: b })));
  select.value = nilai;
}

const TAMPIL = { memuat: "memuat", masuk: "masuk", ditolak: "ditolak", galat: "galat" };
function gambar() {
  const siap = keadaan.tahap === "siap", ada = siap && !rusak && !!ringkasan;
  const tampil = TAMPIL[keadaan.tahap] || (rusak ? "rusak" : ada ? layar : bendahara() ? "mulai" : "belumada");
  for (const s of document.querySelectorAll("main > section")) s.hidden = s.id !== "layar-" + tampil;
  $("kasKepala").hidden = !ada;
  $("menu").hidden = !ada || keadaan.peran === "sekretaris";
  $("ingat").hidden = $("ingatBendahara").hidden = true;
  $("keFormBayar").hidden = true;
  gambarSiapa(siap);
  $("ditolakEmail").textContent = keadaan.email;
  $("galatTeks").textContent = keadaan.pesan;
  $("rusakTeks").textContent = rusak;
  $("rusakPulihkan").hidden = !bendahara();
  if (!ada) return;

  for (const t of $("menu").children) {
    t.hidden = !t.dataset.untuk.split(" ").includes(keadaan.peran);
    if (t.dataset.layar === layar) t.setAttribute("aria-current", "page"); else t.removeAttribute("aria-current");
  }
  const kas = ringkasan.bulan.at(-1).sisa;
  $("kas").textContent = rupiah(kas);
  $("kas").classList.toggle("minus", kas < 0);
  if (!bendahara()) {
    gambarRingkasan();
    if (data) {
      const terjauh = Object.keys(data.bayar).map(k => k.split("|")[1]).concat(bulanDari(hariIni())).sort().at(-1);
      if (bulanIuran < data.mulai) bulanIuran = data.mulai;
      if (bulanIuran > terjauh) bulanIuran = terjauh;
      gambarBulan("iuran", deretBulan(data.mulai, terjauh), bulanIuran);
      gambarIuran();
    }
    return;
  }

  const today = hariIni(), bulanKini = bulanDari(today);
  for (const id of ["bayarTanggal", "keluarTanggal"]) {
    $(id).max = today;
    if (!$(id).value || (hariTerakhir !== today && $(id).value === hariTerakhir)) $(id).value = today;
  }
  hariTerakhir = today;

  if (bulanKas < data.mulai) bulanKas = data.mulai;
  if (bulanKas > bulanKini) bulanKas = bulanKini;
  const terjauh = Object.keys(data.bayar).map(k => k.split("|")[1]).concat(geser(bulanKini, 12)).sort().at(-1);
  gambarBulan("iuran", deretBulan(geser(data.mulai, -12), terjauh), bulanIuran);
  gambarBulan("keluar", deretBulan(data.mulai, bulanKini), bulanKas);
  gambarBulan("laporan", deretBulan(data.mulai, bulanKini), bulanKas);

  gambarIuran();
  gambarKeluar();
  gambarAkses();
  gambarKosong(bulanKini);
  gambarDaftarIuran(bulanKini);
  gambarTahun(today);
  $("teksLaporan").value = buatLaporan(data, bulanKas);
  $("laporanCatatan").textContent = bulanKas === bulanKini && !hariPenghabisan(today)
    ? "Bulan " + namaBulan(bulanKas) + " belum selesai. Laporan ini berisi catatan sampai hari ini."
    : "";
  gambarCadangan(today);
}

function gambarSiapa(siap) {
  const waktu = keadaan.waktu ? new Date(keadaan.waktu) : null;
  const jam = waktu ? "Terakhir dicatat " + waktu.getDate() + " " + NAMA_BULAN[waktu.getMonth()] + " " + waktu.getFullYear() +
    ", pukul " + dua(waktu.getHours()) + "." + dua(waktu.getMinutes()) : "";
  $("siapaTeks").textContent = !siap ? "" : [PERAN[keadaan.peran], keadaan.email, jam].filter(Boolean).join(" · ");
  $("keluarAkun").hidden = COBA;
  $("siapa").hidden = !siap;
  $("ingatPutusTeks").textContent = "Tidak tersambung ke internet. Isi layar ini mungkin bukan yang terbaru." +
    (bendahara() ? " Mencatat belum bisa, tulis dulu di tempat lain." : "");
  $("memuatTeks").textContent = keadaan.tersambung ? "Sebentar, sedang menghubungi internet." : "Belum tersambung ke internet. Kalau internetnya sudah ada, catatan terbuka sendiri.";
  aturPutus();
}
/* Sesaat sesudah dibuka memang belum tersambung, jadi peringatannya ditunggu tiga detik. */
let jamPutus = null;
function aturPutus() {
  if (keadaan.tahap !== "siap" || keadaan.tersambung) {
    clearTimeout(jamPutus);
    jamPutus = null;
    $("ingatPutus").hidden = true;
  } else if (jamPutus === null) {
    jamPutus = setTimeout(() => { $("ingatPutus").hidden = false; }, COBA ? 0 : 3000);
  }
}

/* Layar Kas untuk ketua RT dan sekretaris. Hanya memakai ringkasan, tanpa nomor rumah. */
function gambarRingkasan() {
  const semua = ringkasan.bulan.map(b => b.bulan);
  if (!semua.includes(bulanKas)) bulanKas = semua.at(-1);
  gambarBulan("ringkasan", semua, bulanKas);
  const b = ringkasan.bulan.find(x => x.bulan === bulanKas), nama = namaBulan(bulanKas);
  const keluar = b.keluar.reduce((s, k) => s + k.jumlah, 0);
  $("ringkasanJudul").textContent = "Kas RT " + nama;
  $("ringkasanIsi").replaceChildren(...[
    ["Uang masuk", rupiah(b.masuk)],
    ["Uang keluar", rupiah(keluar)],
    ["Sudah membayar iuran " + nama, b.sudahBayar + " dari " + b.ditagih + " rumah"],
    [bulanKas === bulanDari(hariIni()) ? "Sisa kas sampai hari ini" : "Sisa kas akhir " + nama, rupiah(b.sisa), "akhir"]
  ].flatMap(([apa, nilai, kelas = ""]) => [unsur("dt", apa, { class: kelas }), unsur("dd", nilai, { class: kelas })]));
  if (!b.keluar.length) {
    $("ringkasanKeluar").replaceChildren(unsur("p", "Tidak ada pengeluaran yang dicatat di " + nama + "."));
    return;
  }
  const tabel = unsur("table"), kepala = unsur("tr");
  kepala.append(unsur("th", "Tanggal"), unsur("th", "Untuk"), unsur("th", "Jumlah", { class: "uang" }));
  tabel.append(kepala, ...b.keluar.map(k => {
    const tr = unsur("tr");
    tr.append(unsur("td", ejaTanggal(k.tanggal)), unsur("td", k.untuk), unsur("td", rupiah(k.jumlah), { class: "uang" }));
    return tr;
  }));
  $("ringkasanKeluar").replaceChildren(unsur("h3", "Uang keluar"), tabel);
}

function gambarAkses() {
  $("aksesCoba").hidden = !COBA;
  const lebih = keadaan.bendahara.length > 1;
  $("ingatBendahara").hidden = !lebih;
  $("ingatBendaharaTeks").textContent = lebih ? "Ada " + keadaan.bendahara.length + " akun bendahara: " + keadaan.bendahara.join(", ") +
    ". Seharusnya hanya satu. Semuanya bisa melihat dan mengubah catatan. Lihat LANGKAH-ONLINE.md, bagian F, \"Kalau ada lebih dari satu bendahara\"." : "";
  const barisBendahara = keadaan.bendahara.map(email => {
    const kotak = unsur("div", undefined, { class: "barisKosong" });
    kotak.append(unsur("p", PERAN.bendahara + ": " + email + (email === keadaan.email ? " (akun yang sedang dipakai)" : ""), { class: lebih && email !== keadaan.email ? "minus" : "" }));
    return kotak;
  });
  $("aksesDaftar").replaceChildren(...barisBendahara, ...["ketua", "sekretaris"].flatMap(peran => {
    const daftar = keadaan.akses.filter(a => a.peran === peran);
    if (!daftar.length) {
      const kotak = unsur("div", undefined, { class: "barisKosong" });
      kotak.append(unsur("p", PERAN[peran] + ": belum ada"));
      return [kotak];
    }
    return daftar.map(({ email }) => {
      const kotak = unsur("div", undefined, { class: "barisKosong baris" });
      const cabut = unsur("button", "Cabut akses", { type: "button", class: "tombol kecil hapus", "aria-label": "Cabut akses " + email });
      cabut.onclick = async () => {
        if (!await tanya("Cabut akses " + PERAN[peran] + "?", email + " tidak bisa melihat catatan lagi.", "Cabut akses", "Batal", true)) return;
        const salah = await kerjakan(() => simpan.cabutAkses(email));
        pesan(salah || "Akses " + email + " sudah dicabut.", !!salah);
      };
      kotak.append(unsur("p", PERAN[peran] + ": " + email), cabut);
      return kotak;
    });
  }));
}

function gambarBulan(nama, bulan, nilai) {
  const w = document.querySelector("[data-pilih-bulan=" + nama + "]");
  if (!w.firstChild) {
    const pindah = b => {
      if (nama === "iuran") { bulanIuran = b; dipilih.clear(); $("bayarLama").value = "1"; $("bayarGalat").textContent = ""; } else bulanKas = b;
      gambar();
    };
    const mundur = unsur("button", "Sebelumnya", { type: "button", class: "tombol" });
    const maju = unsur("button", "Berikutnya", { type: "button", class: "tombol" });
    const s = unsur("select", undefined, { "aria-label": "Bulan" });
    s.onchange = () => pindah(s.value);
    mundur.onclick = () => pindah(geser(s.value, -1));
    maju.onclick = () => pindah(geser(s.value, 1));
    w.append(mundur, s, maju);
  }
  const [mundur, s, maju] = w.children;
  isiPilihan(s, bulan, nilai);
  mundur.disabled = nilai === bulan[0];
  maju.disabled = nilai === bulan.at(-1);
}

function gambarIuran() {
  const nama = namaBulan(bulanIuran), lihatSaja = !bendahara();
  const belum = belumBayar(data, bulanIuran);
  $("iuranKetua").hidden = !lihatSaja;
  $("iuranPetunjuk").hidden = $("formBayar").hidden = lihatSaja;
  for (const r of dipilih) if (!belum.includes(r)) dipilih.delete(r);
  if (bulanIuran < data.mulai) {
    $("belumJudul").textContent = "Iuran " + nama + ", sebelum aplikasi ini dipakai";
    $("belumDaftar").textContent = "Siapa yang belum membayar bulan ini ada di buku tulis. Di sini cukup catat tunggakan yang baru dibayar.";
  } else if (belum.length) {
    $("belumJudul").textContent = belum.length + " rumah belum membayar iuran " + nama;
    $("belumDaftar").textContent = belum.length === ditagih(data, bulanIuran).length ? "Belum ada pembayaran yang dicatat untuk bulan ini." : belum.join(", ");
  } else {
    $("belumJudul").textContent = (rumahDari(data).some(r => kosongPada(data, r, bulanIuran)) ? "Semua rumah yang ditagih" : "Semua rumah") + " sudah membayar iuran " + nama;
    $("belumDaftar").textContent = "";
  }

  const fokus = document.activeElement && document.activeElement.dataset.rumah;
  $("denah").replaceChildren(...blokDari(data).map(bl => {
    const baris = unsur("div", undefined, { class: "blok", role: "group", "aria-label": "Blok " + bl });
    for (const n of NOMOR) {
      const r = bl + n, p = data.bayar[r + "|" + bulanIuran];
      const kosong = !p && kosongPada(data, r, bulanIuran);
      const t = unsur(lihatSaja ? "div" : "button", undefined, { class: "rumah" + (p ? " lunas" : kosong ? " kosong" : "") });
      const pilih = dipilih.has(r);
      if (!lihatSaja) {
        t.type = "button";
        t.dataset.rumah = r;
        if (kosong) t.disabled = true; else if (!p) t.setAttribute("aria-pressed", pilih);
      }
      t.append(unsur("b", r), unsur("small", p ? ejaSingkat(p.tanggal) + ", " + p.cara : kosong ? "kosong" : pilih ? "dipilih" : "belum"));
      baris.append(t);
    }
    return baris;
  }));
  if (lihatSaja) return;
  if (fokus) document.querySelector("[data-rumah=" + fokus + "]").focus({ preventScroll: true });
  gambarFormBayar();
}

const rencanaDipilih = () => rumahDari(data).filter(r => dipilih.has(r)).map(r => rencanaBayar(data, r, bulanIuran, Number($("bayarLama").value)));
/* Rumah yang membayar untuk bulan-bulan yang sama ditulis dalam satu baris. */
function perBulanSama(rencana) {
  const hasil = new Map();
  for (const { rumah, isi } of rencana) {
    const beda = new Set(isi.map(b => iuranBulan(data, b))).size > 1;
    const bulan = beda ? isi.map(b => namaBulan(b) + " " + rupiah(iuranBulan(data, b))).join(", ") : ejaDeret(isi), g = hasil.get(bulan) || { bulan, beda, rumah: [], jumlah: 0 };
    g.rumah.push(rumah);
    g.jumlah += isi.reduce((s, b) => s + iuranBulan(data, b), 0);
    hasil.set(bulan, g);
  }
  return [...hasil.values()];
}
/* Di HP, formulirnya ada di bawah denah. Tombol ini muncul selama formulirnya belum terlihat. */
let formTerlihat = false;
new IntersectionObserver(([x]) => { formTerlihat = x.isIntersecting; aturTombolForm(); }).observe($("formBayar"));
function aturTombolForm() {
  $("keFormBayar").textContent = (dipilih.size > 4 ? dipilih.size + " rumah" : [...dipilih].join(", ")) + " dipilih, lanjut ke pembayaran";
  $("keFormBayar").hidden = !dipilih.size || formTerlihat || layar !== "iuran" || !bendahara() || keadaan.tahap !== "siap";
}
$("keFormBayar").onclick = () => $("formBayar").scrollIntoView({ block: "start" });

function gambarFormBayar() {
  aturTombolForm();
  $("bayarJudul").textContent = bulanIuran < data.mulai ? "Catat pembayaran iuran " + namaBulan(bulanIuran) : "Catat pembayaran iuran";
  $("bayarLama").disabled = bulanIuran < data.mulai;
  const rencana = rencanaDipilih(), jadi = rencana.filter(x => !x.galat), kelompok = perBulanSama(jadi);
  const baris = kelompok.map(g => g.rumah.join(", ") + ": " + g.bulan + ", " + (g.rumah.length > 1 ? g.rumah.length + " rumah, " : "") + (g.beda ? "jumlah " : "") + rupiah(g.jumlah));
  if (kelompok.length > 1) baris.push("Jumlah semuanya: " + rupiah(kelompok.reduce((s, g) => s + g.jumlah, 0)));
  $("bayarDipilih").textContent = rencana.length ? baris.join("\n") : "Belum ada rumah yang dipilih.";
  $("bayarKabar").textContent = rencana.flatMap(x => {
    if (x.galat) return [x.galat];
    const kabar = [];
    if (x.isi[0] < bulanIuran) {
      kabar.push(x.rumah + " belum membayar " + namaBulan(x.isi[0]) + ", jadi uangnya dihitung mulai dari bulan itu." +
        (x.isi.includes(bulanIuran) ? "" : " " + namaBulan(bulanIuran) + " tetap belum dibayar."));
    }
    if (x.dilewati.length) kabar.push(x.rumah + " sudah membayar " + ejaDeret(x.dilewati) + ", jadi bulan itu dilewati.");
    return kabar;
  }).join("\n");
  const t = $("bayarTanggal").value;
  $("bayarEja").textContent = !t ? "" : ejaHari(t) + (bulanDari(t) < data.mulai
    ? ". Uang ini tidak menambah kas lagi, karena sudah termasuk di sisa kas akhir " + namaBulan(geser(data.mulai, -1)) + "."
    : "");
}

function gambarEjaKeluar() {
  const t = $("keluarTanggal").value;
  $("keluarEja").textContent = t ? ejaHari(t) : "";
}

function gambarKeluar() {
  gambarEjaKeluar();
  const saran = new Map(["Sampah", "Lampu jalan", ...data.keluar.map(k => k.untuk)].map(s => [s.toLowerCase(), s]));
  $("saranUntuk").replaceChildren(...[...saran.values()].map(s => unsur("option", undefined, { value: s })));
  const daftar = keluarBulan(data, bulanKas);
  if (!daftar.length) {
    $("keluarDaftar").replaceChildren(unsur("p", "Belum ada pengeluaran yang dicatat di " + namaBulan(bulanKas) + ".", { style: "margin-top:16px" }));
    return;
  }
  const tabel = unsur("table"), kepala = unsur("tr");
  kepala.append(unsur("th", "Tanggal"), unsur("th", "Untuk"), unsur("th", "Jumlah", { class: "uang" }), unsur("td"));
  const thead = unsur("thead"), tbody = unsur("tbody"), tfoot = unsur("tfoot");
  thead.append(kepala);
  for (const k of daftar) {
    const tr = unsur("tr"), aksi = unsur("td", undefined, { class: "uang" });
    const hapus = unsur("button", "Hapus", { type: "button", class: "tombol kecil hapus", "aria-label": "Hapus " + k.untuk });
    hapus.onclick = () => hapusKeluar(k);
    aksi.append(hapus);
    tr.append(unsur("td", ejaTanggal(k.tanggal)), unsur("td", k.untuk), unsur("td", rupiah(k.jumlah), { class: "uang" }), aksi);
    tbody.append(tr);
  }
  const jumlah = unsur("tr");
  jumlah.append(unsur("td", "Jumlah", { colspan: 2 }), unsur("td", rupiah(daftar.reduce((s, k) => s + k.jumlah, 0)), { class: "uang" }), unsur("td"));
  tfoot.append(jumlah);
  tabel.append(thead, tbody, tfoot);
  $("keluarDaftar").replaceChildren(tabel);
}

const isiPilihanKosong = (select, teks, pilihan) =>
  select.replaceChildren(unsur("option", teks, { value: "" }), ...pilihan.map(([nilai, isi]) => unsur("option", isi, { value: nilai })));
function gambarKosong(bulanKini) {
  const nama = b => [b, namaBulan(b)];
  const daftar = data.kosong.slice().sort((a, b) => rumahDari(data).indexOf(a.rumah) - rumahDari(data).indexOf(b.rumah) || a.dari.localeCompare(b.dari));
  const sama = k => x => x.rumah === k.rumah && x.dari === k.dari;
  $("kosongDaftar").replaceChildren(...daftar.map(k => {
    const kotak = unsur("div", undefined, { class: "barisKosong" }), aksi = unsur("div", undefined, { class: "baris" });
    const masa = k.sampai === null ? "kosong mulai " + namaBulan(k.dari)
      : k.sampai === k.dari ? "kosong " + namaBulan(k.dari) : "kosong " + namaBulan(k.dari) + " sampai " + namaBulan(k.sampai);
    kotak.append(unsur("h3", k.rumah + ", " + masa), aksi);
    if (k.sampai === null) {
      const label = unsur("label", undefined, { class: "isian" }), pilih = unsur("select");
      isiPilihanKosong(pilih, "Pilih bulan", deretBulan(geser(k.dari, 1), geser([bulanKini, k.dari].sort()[1], 12)).map(nama));
      label.append(unsur("span", "Ditagih lagi mulai bulan"), pilih);
      const simpan = unsur("button", "Sudah ditempati", { type: "button", class: "tombol", "aria-label": k.rumah + " sudah ditempati" });
      simpan.onclick = () => {
        const mulai = pilih.value;
        if (!mulai) { pesan("Pilih dulu mulai bulan apa " + k.rumah + " ditagih lagi."); pilih.focus(); return; }
        ubahLaluKabari(d => {
          const tanda = d.kosong.filter(sama(k)).filter(x => x.sampai === null);
          if (!tanda.length) throw new Tolak(SUDAH_BERUBAH);
          tanda[0].sampai = geser(mulai, -1);
        }, k.rumah + " ditagih lagi mulai " + namaBulan(mulai) + ".");
      };
      aksi.append(label, simpan);
    }
    const hapus = unsur("button", "Hapus tanda ini", { type: "button", class: "tombol hapus", "aria-label": "Hapus tanda kosong " + k.rumah });
    hapus.onclick = async () => {
      if (!await tanya("Hapus tanda kosong " + k.rumah + "?", k.rumah + ", " + masa + ".\nPakai ini hanya kalau tandanya salah. Bulan-bulan itu akan ditagih lagi.", "Hapus", "Batal", true)) return;
      ubahLaluKabari(d => { d.kosong = d.kosong.filter(x => !sama(k)(x)); }, "Tanda kosong " + k.rumah + " dihapus.");
    };
    aksi.append(hapus);
    return kotak;
  }));
  const rumah = $("kosongRumah").value, dari = $("kosongDari").value;
  isiPilihanKosong($("kosongRumah"), "Pilih rumah", rumahDari(data).filter(r => !data.kosong.some(k => k.rumah === r && k.sampai === null)).map(r => [r, r]));
  isiPilihanKosong($("kosongDari"), "Pilih bulan", deretBulan(data.mulai, geser(bulanKini, 12)).map(nama));
  $("kosongRumah").value = rumah;
  $("kosongDari").value = dari;
  for (const s of [$("kosongRumah"), $("kosongDari")]) if (s.selectedIndex < 0) s.value = "";
}

function gambarDaftarIuran(bulanKini) {
  const daftar = daftarIuran(data);
  $("iuranDaftar").replaceChildren(...daftar.map((x, i) => {
    const kotak = unsur("div", undefined, { class: "barisKosong baris" }), lanjut = daftar[i + 1];
    kotak.append(unsur("p", rupiah(x.jumlah) + (x.dari ? " mulai " + namaBulan(x.dari) : daftar.length > 1 ? " sejak awal" : " untuk semua bulan") +
      (lanjut ? " sampai " + namaBulan(geser(lanjut.dari, -1)) : "")));
    if (x.dari) {
      const hapus = unsur("button", "Hapus", { type: "button", class: "tombol kecil hapus", "aria-label": "Hapus iuran mulai " + namaBulan(x.dari) });
      hapus.onclick = async () => {
        if (!await tanya("Hapus iuran " + rupiah(x.jumlah) + "?", "Mulai " + namaBulan(x.dari) + ", iurannya kembali " + rupiah(daftar[i - 1].jumlah) + ". Pembayaran yang sudah dicatat tidak ikut berubah.", "Hapus", "Batal", true)) return;
        ubahLaluKabari(d => simpanDaftarIuran(d, daftarIuran(d).filter(y => y.dari !== x.dari)), "Iuran mulai " + namaBulan(x.dari) + " dihapus.");
      };
      kotak.append(hapus);
    }
    return kotak;
  }));
  const dari = $("iuranDari").value;
  isiPilihanKosong($("iuranDari"), "Pilih bulan", [["awal", "Sejak awal"], ...deretBulan(geser(data.mulai, -12), geser(bulanKini, 12)).map(b => [b, namaBulan(b)])]);
  $("iuranDari").value = dari;
  if ($("iuranDari").selectedIndex < 0) $("iuranDari").value = "";
}

/* Sampai pertengahan tahun, yang biasanya diminta adalah daftar tahun lalu. */
function gambarTahun(today) {
  const kini = Number(today.slice(0, 4)), awal = Number(data.mulai.slice(0, 4)), s = $("excelTahun"), nilai = s.value;
  s.replaceChildren(...Array.from({ length: kini - awal + 1 }, (_, i) => unsur("option", awal + i, { value: awal + i })));
  s.value = nilai || Math.max(awal, today.slice(5) < "07" ? kini - 1 : kini);
  if (s.selectedIndex < 0) s.value = kini;
}

function gambarTes(hasil) {
  const semua = hasil.flatMap(h => h.baris), gagal = semua.filter(b => !b.cocok).length;
  $("tesHasil").replaceChildren(
    unsur("h3", gagal ? gagal + " dari " + semua.length + " pemeriksaan TIDAK COCOK. Jangan mencatat dulu, minta diperbaiki."
      : "Semua cocok: " + hasil.length + " contoh, " + semua.length + " pemeriksaan.", { class: gagal ? "minus" : "", style: "margin-top:12px" }),
    ...hasil.map(h => {
      const tabel = unsur("table", undefined, { class: "hasilTes" }), kepala = unsur("tr");
      kepala.append(unsur("th", "Diperiksa"), unsur("th", "Hasil"));
      tabel.append(unsur("caption", h.nama, { style: "text-align:left;font-weight:600;padding:8px 0" }), kepala, ...h.baris.map(b => {
        const tr = unsur("tr", undefined, { class: b.cocok ? "" : "gagal" });
        tr.append(unsur("td", b.apa), unsur("td", b.cocok ? b.hasil + "\nCocok" : "TIDAK COCOK\nHasil: " + b.hasil + "\nSeharusnya: " + b.seharusnya));
        return tr;
      }));
      return tabel;
    }));
  $("ingatTes").hidden = !gagal;
}

function gambarCadangan(today) {
  const c = data.cadangan;
  $("cadanganPenjelasan").textContent = COBA
    ? "Di versi coba, file cadangannya bernama COBA. Jangan dipakai untuk catatan asli."
    : "Catatan tersimpan di internet, tetapi tidak ada salinan otomatisnya. Simpan cadangan di laptop paling sedikit sebulan sekali, dan salin juga ke flashdisk. Isinya nomor rumah dan pembayarannya, jadi jangan dikirim ke orang lain.";
  $("cadanganTerakhir").textContent = c
    ? "Cadangan terakhir: " + ejaTanggal(c) + (data.berubah ? ". Ada catatan yang berubah sesudah itu." : ".")
    : "Belum pernah menyimpan cadangan.";
  const [y, m, d] = (c || today).split("-").map(Number);
  const [y2, m2, d2] = today.split("-").map(Number);
  const umur = Math.round((new Date(y2, m2 - 1, d2) - new Date(y, m - 1, d)) / 864e5);
  $("ingat").hidden = layar === "atur" || !data.berubah || !(c ? umur >= 30 : true);
  $("ingatTeks").textContent = c ? "Cadangan terakhir sudah " + umur + " hari yang lalu." : "Catatan ini belum punya cadangan.";
}

/* ---------- Tindakan ---------- */
$("menu").onclick = e => {
  const t = e.target.closest("[data-layar]");
  if (!t) return;
  layar = t.dataset.layar;
  if (layar === "atur") isiFormAtur();
  gambar();
};
$("masuk").onclick = async () => {
  $("masukGalat").textContent = "";
  $("masuk").disabled = true;
  $("masukGalat").textContent = await simpan.masuk();
  $("masuk").disabled = false;
};
$("ditolakKeluar").onclick = () => simpan.keluar();
$("keluarAkun").onclick = async () => {
  if (await tanya("Keluar dari aplikasi?", "Untuk membukanya lagi, masuk dengan akun Google yang sama. Catatannya tidak hilang.", "Keluar", "Batal")) simpan.keluar();
};
$("muatUlang").onclick = () => location.reload();

$("denah").onclick = async e => {
  const t = e.target.closest("[data-rumah]");
  if (!t || !bendahara()) return;
  const r = t.dataset.rumah, bulan = bulanIuran, kunci = r + "|" + bulan, p = data.bayar[kunci];
  if (!p) {
    if (dipilih.has(r)) dipilih.delete(r); else dipilih.add(r);
    $("bayarGalat").textContent = "";
    gambarIuran();
    return;
  }
  const bersama = satuPembayaran(data, kunci), bulannya = ejaDeret(bersama.map(k => k.split("|")[1]));
  const terlihat = Object.fromEntries(bersama.map(k => [k, JSON.stringify(data.bayar[k])]));
  const hapus = await tanya("Rumah " + r + ", iuran " + bulannya,
    rupiah(bersama.reduce((s, k) => s + data.bayar[k].jumlah, 0)) + ", diterima " + ejaTanggal(p.tanggal) + ", " + p.cara + ".\n" +
    (bersama.length > 1 ? "Uangnya satu kali terima, jadi " + bersama.length + " bulan itu dihapus bersama. " : "") + "Kalau salah, hapus catatan ini lalu catat lagi.",
    "Hapus catatan ini", "Tutup", true);
  if (!hapus) return;
  ubahLaluKabari(d => {
    if (bersama.some(k => JSON.stringify(d.bayar[k]) !== terlihat[k])) throw new Tolak(SUDAH_BERUBAH);
    for (const k of bersama) delete d.bayar[k];
  }, "Pembayaran " + r + " untuk " + bulannya + " dihapus.");
};

$("bayarLama").replaceChildren(...deretBulan("2000-01", "2000-12").map((_, i) => unsur("option", i + 1 + " bulan", { value: i + 1 })));
$("bayarLama").onchange = () => { $("bayarGalat").textContent = ""; gambarFormBayar(); };
$("bayarTanggal").oninput = gambarFormBayar;
$("keluarTanggal").oninput = gambarEjaKeluar;

$("formBayar").onsubmit = async e => {
  e.preventDefault();
  const tanggal = $("bayarTanggal").value;
  const cara = (document.querySelector("[name=cara]:checked") || {}).value;
  const salah = !dipilih.size ? "Klik dulu rumah yang membayar."
    : !tanggalSah(tanggal) ? "Isi tanggal uang diterima dengan lengkap."
    : tanggal > hariIni() ? "Tanggalnya belum terjadi. Periksa tanggal uang diterima."
    : !cara ? "Pilih tunai atau transfer."
    : rencanaDipilih().map(x => x.galat).filter(Boolean).join(" ");
  $("bayarGalat").textContent = salah;
  if (salah) return;
  /* Yang disimpan harus persis yang tertulis di layar, walaupun catatan berubah dari perangkat lain.
     Ini juga yang mencegah satu pembayaran tercatat dua kali kalau simpanan pertama ternyata sudah masuk. */
  const pilihan = [...dipilih], bulan = bulanIuran, lama = Number($("bayarLama").value);
  const susun = d => rumahDari(d).filter(r => pilihan.includes(r)).map(r => rencanaBayar(d, r, bulan, lama));
  const lengkap = (d, rencana) => JSON.stringify(rencana.map(x => [x, x.isi.map(b => iuranBulan(d, b))]));
  const rencana = susun(data), terlihat = lengkap(data, rencana), kabar = perBulanSama(rencana);
  const gagal = await ubah(d => {
    if (pilihan.some(r => d.bayar[r + "|" + bulan]) || lengkap(d, susun(d)) !== terlihat) throw new Tolak(SUDAH_BERUBAH);
    catatBayar(d, rencana, tanggal, cara);
  });
  if (gagal) {
    /* Pilihannya dikosongkan, supaya rumahnya tidak tersimpan lagi untuk bulan berikutnya tanpa dilihat dulu. */
    if (gagal === BELUM_PASTI) { dipilih.clear(); gambarIuran(); }
    $("bayarGalat").textContent = gagal;
    return;
  }
  $("bayarGalat").textContent = "";
  dipilih.clear();
  $("bayarLama").value = "1";
  gambarIuran();
  pesan("Tersimpan: " + kabar.map(g => (g.rumah.length > 5 ? g.rumah.length + " rumah" : g.rumah.join(", ")) + " membayar iuran " + g.bulan).join("; ") + ".");
};

/* Orang sering menulis 150 untuk maksud 150.000, jadi jumlah di bawah Rp1.000 ditanyakan dulu. */
async function jumlahBenar(nama, n) {
  return n === 0 || n >= 1000 || tanya("Jumlahnya di bawah Rp1.000",
    nama + " tertulis " + rupiah(n) + ". Apakah memang " + rupiah(n) + ", bukan " + rupiah(n * 1000) + "?",
    "Ya, memang " + rupiah(n), "Periksa lagi");
}

let idKeluar = "";
$("formKeluar").onsubmit = async e => {
  e.preventDefault();
  const tanggal = $("keluarTanggal").value;
  const untuk = $("keluarUntuk").value.trim().replace(/\s+/g, " ");
  const jumlah = bacaUang($("keluarJumlah").value);
  const salah = !tanggalSah(tanggal) ? "Isi tanggal uang keluar dengan lengkap."
    : tanggal > hariIni() ? "Tanggalnya belum terjadi. Periksa tanggal uang keluar."
    : bulanDari(tanggal) < data.mulai ? "Pengeluaran sebelum " + namaBulan(data.mulai) + " sudah termasuk di sisa kas awal, jadi tidak perlu dicatat."
    : !untuk ? "Tulis uangnya untuk apa, misalnya Sampah."
    : Number.isNaN(jumlah) ? UANG_TIDAK_JELAS
    : !jumlah ? "Isi jumlahnya, misalnya 150.000." : "";
  $("keluarGalat").textContent = salah;
  if (salah) return;
  if (!await jumlahBenar(untuk, jumlah)) return;
  if (mungkinNomorRumah(untuk, data.contoh) && !await tanya("Ini yang akan dibaca orang lain",
    "Di layar sekretaris dan laporan WhatsApp tertulis:\n" + tanpaNomorRumah(untuk, data.contoh) +
    "\n\nKalau di situ masih terlihat nama atau nomor rumah, pilih Ubah dulu. Di catatan Ibu tetap tertulis \"" + untuk + "\".", "Ya, simpan", "Ubah dulu")) return;
  const kas = sisaKas(data, bulanDari(hariIni()));
  if (jumlah > kas && !await tanya("Lebih besar dari sisa kas",
    untuk + " " + rupiah(jumlah) + ", padahal sisa kas " + rupiah(kas) + ". Apakah jumlahnya sudah benar?", "Ya, simpan", "Periksa lagi")) return;
  /* Nomornya tetap sama selama isiannya belum berhasil disimpan, supaya simpanan yang "belum pasti" tidak tercatat dua kali. */
  idKeluar ||= Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const id = idKeluar;
  const gagal = await ubah(d => {
    const ada = d.keluar.find(k => k.id === id);
    if (!ada) { d.keluar.push({ id, tanggal, untuk, jumlah }); return; }
    if (ada.tanggal !== tanggal || ada.untuk !== untuk || ada.jumlah !== jumlah) {
      throw new Tolak("Yang tadi ternyata sudah tersimpan: " + ada.untuk + " " + rupiah(ada.jumlah) + ", " + ejaTanggal(ada.tanggal) + ". Kalau itu salah, hapus dulu di daftar bawah.");
    }
  });
  $("keluarGalat").textContent = gagal;
  if (gagal) {
    if (data.keluar.some(k => k.id === id)) idKeluar = "";
    return;
  }
  idKeluar = "";
  $("keluarUntuk").value = $("keluarJumlah").value = "";
  bulanKas = bulanDari(tanggal);
  gambar();
  pesan("Tersimpan: " + untuk + " " + rupiah(jumlah) + ".");
};

async function hapusKeluar(k) {
  if (!await tanya("Hapus pengeluaran ini?", k.untuk + " " + rupiah(k.jumlah) + ", " + ejaTanggal(k.tanggal) + ".", "Hapus", "Batal", true)) return;
  ubahLaluKabari(d => { d.keluar = d.keluar.filter(x => x.id !== k.id); }, "Pengeluaran " + k.untuk + " dihapus.");
}

$("salin").onclick = async () => {
  const kotak = $("teksLaporan");
  let berhasil = false;
  try { await navigator.clipboard.writeText(kotak.value); berhasil = true; }
  catch { kotak.focus(); kotak.select(); berhasil = document.execCommand("copy"); }
  pesan(berhasil ? (matchMedia("(pointer: coarse)").matches ? "Laporan disalin. Buka grup WhatsApp, tekan lama kotak pesan, lalu pilih Tempel."
    : "Laporan disalin. Buka grup WhatsApp di laptop, klik kotak pesan, lalu tekan Ctrl+V.")
    : "Laporan belum tersalin. Klik kotak laporan, tekan Ctrl+A lalu Ctrl+C.", true);
};

/* Mengetik 800000 langsung tampil 800.000. Kalau ada huruf atau tanda lain, tulisannya dibiarkan
   terlihat apa adanya, lalu diperiksa saat disimpan. */
document.addEventListener("input", e => {
  const el = e.target;
  if (!el.matches("[data-uang]") || !/^[\d.]*$/.test(el.value)) return;
  const digitKanan = el.value.slice(el.selectionStart).replace(/\D/g, "").length;
  el.value = rapi(el.value.replace(/\D/g, "").replace(/^0+(?=\d)/, ""));
  let i = el.value.length;
  for (let sisa = digitKanan; sisa > 0 && i > 0; i--) if (/\d/.test(el.value[i - 1])) sisa--;
  el.setSelectionRange(i, i);
});

const labelKas = b => "Sisa kas akhir " + namaBulan(geser(b, -1)) + " (rupiah)";
$("mulaiBulan").onchange = () => { $("mulaiLabelKas").textContent = labelKas($("mulaiBulan").value); };
$("aturBulan").onchange = () => { $("aturLabelKas").textContent = labelKas($("aturBulan").value); };

$("formMulai").onsubmit = async e => {
  e.preventDefault();
  const kasAwal = bacaUang($("mulaiKas").value);
  if (Number.isNaN(kasAwal)) { $("mulaiGalat").textContent = UANG_TIDAK_JELAS; return; }
  if (kasAwal === null) { $("mulaiGalat").textContent = "Isi sisa kasnya. Kalau kas kosong, isi 0."; return; }
  $("mulaiGalat").textContent = "";
  if (!await jumlahBenar("Sisa kas awal", kasAwal)) return;
  const mulai = $("mulaiBulan").value;
  const gagal = await simpanSemua(isi => {
    if (isi !== null) throw new Tolak("Catatannya sudah ada. Muat ulang halaman ini.");
    return catatanBaru(mulai, kasAwal);
  });
  $("mulaiGalat").textContent = gagal;
  if (gagal) return;
  bulanIuran = bulanKas = data.mulai;
  gambar();
};

$("formKosong").onsubmit = async e => {
  e.preventDefault();
  const rumah = $("kosongRumah").value, dari = $("kosongDari").value;
  const salah = !rumah ? "Pilih rumah yang kosong." : !dari ? "Pilih mulai bulan apa rumahnya kosong."
    : await ubah(d => { const alasan = tandaiKosong(d, rumah, dari); if (alasan) throw new Tolak(alasan); });
  $("kosongGalat").textContent = salah;
  if (salah) return;
  $("kosongRumah").value = "";
  pesan(rumah + " kosong mulai " + namaBulan(dari) + ", jadi tidak ditagih.");
};

function isiFormAtur() {
  const kini = bulanDari(hariIni());
  const awal = [geser(kini, -24), data.mulai].sort()[0];
  isiPilihan($("aturBulan"), deretBulan(awal, kini), data.mulai);
  $("aturLabelKas").textContent = labelKas(data.mulai);
  $("aturKas").value = rapi(data.kasAwal);
  $("aturGalat").textContent = "";
}
$("formAtur").onsubmit = async e => {
  e.preventDefault();
  const kasAwal = bacaUang($("aturKas").value), mulai = $("aturBulan").value;
  const salah = Number.isNaN(kasAwal) ? UANG_TIDAK_JELAS : kasAwal === null ? "Isi sisa kasnya. Kalau kas kosong, isi 0." : "";
  $("aturGalat").textContent = salah;
  if (salah) return;
  if (kasAwal !== data.kasAwal && !await jumlahBenar("Sisa kas awal", kasAwal)) return;
  const gagal = await ubah(d => { Object.assign(d, { kasAwal, mulai }); });
  $("aturGalat").textContent = gagal;
  if (!gagal) pesan("Pengaturan disimpan. Sisa kas sekarang " + $("kas").textContent + ".");
};

$("formIuran").onsubmit = async e => {
  e.preventDefault();
  const jumlah = bacaUang($("iuranJumlah").value), pilihan = $("iuranDari").value;
  const salah = Number.isNaN(jumlah) ? UANG_TIDAK_JELAS : !jumlah ? "Isi iuran barunya, misalnya 60.000." : !pilihan ? "Pilih iuran itu berlaku mulai bulan apa." : "";
  $("iuranGalat").textContent = salah;
  if (salah || !await jumlahBenar("Iuran per rumah", jumlah)) return;
  const gagal = await ubah(d => gantiIuran(d, pilihan === "awal" ? null : pilihan, jumlah));
  $("iuranGalat").textContent = gagal;
  if (gagal) return;
  $("iuranJumlah").value = $("iuranDari").value = "";
  pesan("Tersimpan: iuran " + rupiah(jumlah) + (pilihan === "awal" ? " sejak awal." : " mulai " + namaBulan(pilihan) + "."));
};

function unduh(blob, nama) {
  const url = URL.createObjectURL(blob);
  const a = unsur("a", undefined, { href: url, download: nama });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
$("formExcel").onsubmit = async e => {
  e.preventDefault();
  const tahun = Number($("excelTahun").value), today = hariIni(), nama = (COBA ? "COBA-" : "") + "daftar-iuran-" + tahun + "-untuk-ketua-rt.xlsx";
  const belumSelesai = today < tahun + "-12-31" ? "Tahun " + tahun + " belum selesai, jadi isinya sampai hari ini.\n" : "";
  const bukuTulis = data.mulai > tahun + "-01" ? "Bulan sebelum " + namaBulan(data.mulai) + " tidak ada di aplikasi. Di file ditulis \"buku tulis\".\n" : "";
  if (!await tanya("Buat file Excel tahun " + tahun + "?", belumSelesai + bukuTulis +
    "Di file ini terlihat rumah mana yang belum membayar. Kirim hanya ke ketua RT, jangan ke grup.", "Buat file", "Batal") || !data) return;
  unduh(buatExcel(data, tahun, today), nama);
  pesan("File " + nama + " disimpan di folder Downloads (Unduhan). Sisa kas di baris terakhirnya " + rupiah(bukuKas(data, tahun).akhir) + ".", true);
};

const namaCadangan = apa => (COBA ? "COBA-" : "") + "cadangan-iuran-rt-" + apa + ".json";
const fileCadangan = d => new Blob([JSON.stringify(COBA ? { ...d, coba: true } : d, null, 1)], { type: "application/json" });
async function cadangkan() {
  if (!data) return;
  const today = hariIni(), d = { ...data, cadangan: today, berubah: 0 }, isi = keadaan.isi, tersambung = keadaan.tersambung;
  unduh(fileCadangan(d), namaCadangan(today));
  const nama = "File " + namaCadangan(today) + " disimpan di folder Downloads (Unduhan)." + (tersambung ? "" : " Isinya mungkin belum yang terbaru, karena internet putus.");
  /* Kalau catatannya sempat berubah, file ini bukan yang terbaru, jadi hitungan perubahannya tidak dinolkan. */
  const sama = JSON.stringify(periksa(JSON.parse(isi)));
  const salah = await ubah(x => {
    if (JSON.stringify(x) === sama) x.berubah = 0;
    x.cadangan = today;
  }, { hitungPerubahan: false });
  pesan(nama + (salah ? " Tanggal cadangannya belum tercatat." : ""), true);
}
$("fileCadangan").onchange = async () => {
  const file = $("fileCadangan").files[0];
  $("fileCadangan").value = "";
  if (!file || !bendahara()) return;
  let baru;
  try { baru = periksa(JSON.parse(await file.text())); }
  catch { pesan("File itu bukan cadangan Iuran RT, atau isinya rusak. Catatan sekarang tidak berubah.", true); return; }
  if ((baru.coba || baru.contoh) && !COBA) { pesan("File itu dari versi coba, bukan catatan asli. Catatan sekarang tidak berubah.", true); return; }
  delete baru.coba;
  const lama = data, terlihat = keadaan.isi;
  const ringkasSebaris = d => Object.keys(d.bayar).length + " pembayaran, " + d.keluar.length + " pengeluaran, " + d.kosong.filter(k => k.sampai === null).length + " rumah kosong, sisa kas " + rupiah(sisaKas(d, bulanDari(hariIni())));
  const isi = "Isi cadangan: " + ringkasSebaris(baru) + "." + (lama ? "\nCatatan sekarang: " + ringkasSebaris(lama) +
    ".\nCatatan sekarang akan diganti seluruhnya oleh isi cadangan. Salinan catatan sekarang disimpan dulu di folder Downloads (Unduhan)." : "");
  if (!await tanya("Pulihkan dari cadangan ini?", isi, "Pulihkan", "Batal", !!lama)) return;
  if (lama) unduh(fileCadangan(lama), namaCadangan("sebelum-dipulihkan-" + hariIni()));
  const salah = await simpanSemua(kini => {
    if (kini !== terlihat) throw new Tolak(SUDAH_BERUBAH);
    return baru;
  });
  if (salah) { pesan(salah, true); return; }
  dipilih.clear();
  layar = "iuran";
  bulanIuran = bulanKas = [bulanDari(hariIni()), data.mulai].sort()[1];
  gambar();
  pesan("Catatan dipulihkan dari cadangan. Sisa kas sekarang " + $("kas").textContent + ".", true);
};
$("formAkses").onsubmit = async e => {
  e.preventDefault();
  const peran = $("aksesPeran").value, email = $("aksesEmail").value.trim().toLowerCase();
  const lama = keadaan.akses.filter(a => a.peran === peran && a.email !== email).map(a => a.email).join(", ");
  const lain = keadaan.akses.find(a => a.email === email && a.peran !== peran);
  const salah = !peran ? "Pilih dulu: ketua RT atau sekretaris."
    : !/^[^\s@\/]+@[^\s@\/]+\.[a-z]{2,}$/.test(email) ? "Tulis alamat emailnya dengan lengkap, misalnya nama@gmail.com."
    : email === keadaan.email ? "Itu akun bendahara sendiri."
    : keadaan.bendahara.includes(email) ? "Alamat itu terdaftar sebagai bendahara. Lihat LANGKAH-ONLINE.md, bagian F."
    : lain ? "Alamat itu sudah terdaftar sebagai " + PERAN[lain.peran] + ". Cabut dulu aksesnya." : "";
  $("aksesGalat").textContent = salah;
  if (salah) return;
  if (!await tanya("Beri akses ke " + email + "?", "Sebagai " + PERAN[peran] + ", pemilik akun ini bisa melihat " +
    (peran === "ketua" ? "kas dan rumah mana yang belum membayar." : "kas, tanpa nomor rumah.") +
    (lama ? "\n" + lama + " tidak bisa melihat lagi, karena digantikan." : "") + "\nPeriksa ejaannya huruf demi huruf.", "Beri akses", "Periksa lagi")) return;
  const gagal = await kerjakan(() => simpan.gantiAkses(peran, email));
  $("aksesGalat").textContent = gagal;
  if (gagal) return;
  $("aksesPeran").value = $("aksesEmail").value = "";
  pesan(email + " sekarang bisa melihat sebagai " + PERAN[peran] + ".");
};
document.addEventListener("click", e => {
  if (e.target.closest("[data-cadangkan]")) cadangkan();
  if (e.target.closest("[data-pulihkan]")) $("fileCadangan").click();
  if (e.target.closest("[data-tes]")) {
    if (data) { layar = "atur"; isiFormAtur(); gambar(); }
    gambarTes(jalankanTes());
    $("bagianTes").scrollIntoView();
  }
});

document.addEventListener("visibilitychange", () => { if (!document.hidden && hariTerakhir !== hariIni()) { bacaIsi(); gambar(); } });

const kini = bulanDari(hariIni());
isiPilihan($("mulaiBulan"), deretBulan(geser(kini, -24), kini), kini);
$("mulaiLabelKas").textContent = labelKas(kini);
$("ingatTes").hidden = jalankanTes().every(h => h.baris.every(b => b.cocok));

/* ---------- Mulai ---------- */
const FIREBASE = "firebase-13.5.1/firebase-";
const muatSkrip = src => new Promise((selesai, gagal) => {
  const s = unsur("script", undefined, { src });
  s.onload = selesai;
  s.onerror = () => gagal(new Error(src));
  document.head.append(s);
});
async function mulai() {
  if (COBA) {
    simpan = bukaCoba(terimaKeadaan);
    $("batangCoba").hidden = false;
    $("cobaPeran").replaceChildren(...Object.entries(PERAN).map(([nilai, nama]) => unsur("option", nama, { value: nilai })));
    $("cobaPeran").value = simpan.peranKini();
    $("cobaPutus").checked = false;
    $("cobaPeran").onchange = () => simpan.gantiPeran($("cobaPeran").value);
    $("cobaPutus").onchange = () => simpan.putuskan($("cobaPutus").checked);
    $("cobaUlang").onclick = async () => {
      if (!await tanya("Ulangi dari contoh Desember?", "Semua yang dicatat di versi coba ini diganti dengan contoh Desember. Catatan asli di iuran-rt.html tidak tersentuh.", "Ulangi", "Batal")) return;
      simpan.isiContoh();
      dipilih.clear();
      bulanIuran = bulanKas = "2026-12";
      gambar();
      pesan("Contoh Desember sudah dipasang lagi.");
    };
    return;
  }
  if (!PENGATURAN_FIREBASE) {
    terimaKeadaan({ ...keadaan, tahap: "galat", pesan: "Tempat penyimpanannya di internet belum dihubungkan. Lihat LANGKAH-ONLINE.md, bagian C." });
    return;
  }
  gambar();
  try { for (const bagian of ["app", "auth", "firestore"]) await muatSkrip(FIREBASE + bagian + "-compat.js"); }
  catch {
    terimaKeadaan({ ...keadaan, tahap: "galat", pesan: "Tidak tersambung ke internet, jadi aplikasinya belum lengkap. Sambungkan dulu, lalu muat ulang." });
    return;
  }
  simpan = bukaOnline(firebase, firebase.initializeApp(PENGATURAN_FIREBASE), terimaKeadaan);
}
mulai();
