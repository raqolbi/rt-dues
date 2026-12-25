"use strict";
/* Menguji izin-penyimpanan.rules langsung, seolah-olah seseorang tidak memakai aplikasinya. Dijalankan lewat: npm test */
const test = require("node:test");
const fs = require("node:fs"), path = require("node:path");
const { initializeTestEnvironment, assertSucceeds: boleh, assertFails: ditolak } = require("@firebase/rules-unit-testing");
const { doc, getDoc, getDocs, setDoc, deleteDoc, updateDoc, collection, writeBatch, serverTimestamp, Timestamp } = require("firebase/firestore");

let env;
const BENDAHARA = "kas.rt@gmail.com", KETUA = "ketua@gmail.com", SEKRETARIS = "sekretaris@gmail.com", ORANG_LAIN = "lain@gmail.com";
const akun = (email, ubah = {}) => env.authenticatedContext(email.replace(/\W/g, "-"),
  { email, email_verified: true, firebase: { sign_in_provider: "google.com" }, ...ubah }).firestore();
const catatan = (versi, ubah = {}) => ({ isi: "{\"catatan\":" + versi + "}", versi, waktu: serverTimestamp(), kode: "k" + versi, ...ubah });
const ringkasan = (versi, ubah = {}) => ({ isi: "{\"ringkasan\":" + versi + "}", versi, waktu: serverTimestamp(), ...ubah });
function berdua(db, c, r) {
  const b = writeBatch(db);
  b.set(doc(db, "catatan/utama"), c);
  b.set(doc(db, "ringkasan/utama"), r);
  return b.commit();
}

test.before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-iuran-rt-izin",
    firestore: { host: "127.0.0.1", port: 8080, rules: fs.readFileSync(path.join(__dirname, "../izin-penyimpanan.rules"), "utf8") }
  });
});
test.after(() => env.cleanup());
test.beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async x => {
    const db = x.firestore();
    await setDoc(doc(db, "akses", BENDAHARA), { peran: "bendahara" });
    await setDoc(doc(db, "akses", KETUA), { peran: "ketua" });
    await setDoc(doc(db, "akses", SEKRETARIS), { peran: "sekretaris" });
    await setDoc(doc(db, "catatan/utama"), { isi: "{}", versi: 5, waktu: Timestamp.now(), kode: "k5" });
    await setDoc(doc(db, "ringkasan/utama"), { isi: "{}", versi: 5, waktu: Timestamp.now() });
  });
});

test("Membaca: bendahara dan ketua RT melihat catatan lengkap", async () => {
  for (const e of [BENDAHARA, KETUA]) {
    await boleh(getDoc(doc(akun(e), "catatan/utama")));
    await boleh(getDoc(doc(akun(e), "ringkasan/utama")));
  }
});
test("Membaca: sekretaris hanya mendapat ringkasan", async () => {
  await boleh(getDoc(doc(akun(SEKRETARIS), "ringkasan/utama")));
  await ditolak(getDoc(doc(akun(SEKRETARIS), "catatan/utama")));
  await ditolak(getDocs(collection(akun(SEKRETARIS), "catatan")));
});
test("Membaca: orang lain dan yang belum masuk ditolak di semua tempat", async () => {
  for (const db of [akun(ORANG_LAIN), env.unauthenticatedContext().firestore()]) {
    for (const t of ["catatan/utama", "ringkasan/utama", "akses/" + KETUA, "lainnya/apa"]) await ditolak(getDoc(doc(db, t)));
    for (const t of ["catatan", "ringkasan", "akses"]) await ditolak(getDocs(collection(db, t)));
  }
});
test("Masuk: email yang belum dipastikan Google, atau bukan lewat Google, ditolak", async () => {
  await ditolak(getDoc(doc(akun(KETUA, { email_verified: false }), "catatan/utama")));
  await ditolak(getDoc(doc(akun(KETUA, { firebase: { sign_in_provider: "password" } }), "catatan/utama")));
});
test("Masuk: huruf besar di alamat email tidak menjadi masalah", async () => {
  await boleh(getDoc(doc(akun("Ketua@Gmail.com"), "catatan/utama")));
  await boleh(getDoc(doc(akun("Ketua@Gmail.com"), "akses/" + KETUA)));
});
test("Menulis: bendahara menyimpan catatan dan ringkasan bersama", async () => {
  await boleh(berdua(akun(BENDAHARA), catatan(6), ringkasan(6)));
});
test("Menulis: catatan pertama harus versi 1", async () => {
  await env.withSecurityRulesDisabled(async x => {
    await deleteDoc(doc(x.firestore(), "catatan/utama"));
    await deleteDoc(doc(x.firestore(), "ringkasan/utama"));
  });
  await ditolak(berdua(akun(BENDAHARA), catatan(2), ringkasan(2)));
  await boleh(berdua(akun(BENDAHARA), catatan(1), ringkasan(1)));
});
test("Menulis: selain bendahara ditolak", async () => {
  for (const db of [akun(KETUA), akun(SEKRETARIS), akun(ORANG_LAIN), env.unauthenticatedContext().firestore()]) {
    await ditolak(berdua(db, catatan(6), ringkasan(6)));
    await ditolak(setDoc(doc(db, "ringkasan/utama"), ringkasan(5)));
  }
});
test("Menulis: catatan tanpa ringkasan, atau sebaliknya, ditolak", async () => {
  const db = akun(BENDAHARA);
  await ditolak(setDoc(doc(db, "catatan/utama"), catatan(6)));
  await ditolak(setDoc(doc(db, "ringkasan/utama"), ringkasan(6)));
  await ditolak(berdua(db, catatan(6), ringkasan(7)));
});
test("Menulis: simpanan dari perangkat yang ketinggalan ditolak", async () => {
  const db = akun(BENDAHARA);
  for (const v of [4, 5, 7]) await ditolak(berdua(db, catatan(v), ringkasan(v)));
});
test("Menulis: isi yang bentuknya salah ditolak", async () => {
  const db = akun(BENDAHARA);
  await ditolak(berdua(db, catatan(6, { isi: { a: 1 } }), ringkasan(6)));
  await ditolak(berdua(db, catatan(6, { lebih: 1 }), ringkasan(6)));
  await ditolak(berdua(db, catatan(6, { waktu: Timestamp.fromMillis(0) }), ringkasan(6)));
  await ditolak(berdua(db, catatan(6), ringkasan(6, { lebih: 1 })));
});
test("Menghapus catatan ditolak, juga untuk bendahara", async () => {
  for (const t of ["catatan/utama", "ringkasan/utama"]) await ditolak(deleteDoc(doc(akun(BENDAHARA), t)));
});
test("Akses: setiap orang hanya bisa membaca barisnya sendiri, bendahara semuanya", async () => {
  await boleh(getDoc(doc(akun(KETUA), "akses", KETUA)));
  await boleh(getDoc(doc(akun(ORANG_LAIN), "akses", ORANG_LAIN)));
  await ditolak(getDoc(doc(akun(KETUA), "akses", SEKRETARIS)));
  await ditolak(getDocs(collection(akun(KETUA), "akses")));
  await boleh(getDocs(collection(akun(BENDAHARA), "akses")));
  await boleh(getDoc(doc(akun(BENDAHARA), "akses", "baru@gmail.com")));
});
test("Akses: bendahara mengganti dan mencabut ketua RT dan sekretaris", async () => {
  const db = akun(BENDAHARA), b = writeBatch(db);
  b.delete(doc(db, "akses", KETUA));
  b.set(doc(db, "akses/ketua.baru@gmail.com"), { peran: "ketua" });
  await boleh(b.commit());
  await ditolak(getDoc(doc(akun(KETUA), "catatan/utama")));
  await boleh(getDoc(doc(akun("ketua.baru@gmail.com"), "catatan/utama")));
  await boleh(deleteDoc(doc(db, "akses", SEKRETARIS)));
  await ditolak(getDoc(doc(akun(SEKRETARIS), "ringkasan/utama")));
});
test("Akses: tidak ada yang bisa mengangkat dirinya atau orang lain menjadi bendahara", async () => {
  for (const e of [KETUA, SEKRETARIS, ORANG_LAIN]) {
    await ditolak(setDoc(doc(akun(e), "akses", e), { peran: "bendahara" }));
    await ditolak(setDoc(doc(akun(e), "akses", e), { peran: "ketua" }));
    await ditolak(deleteDoc(doc(akun(e), "akses", BENDAHARA)));
  }
  const db = akun(BENDAHARA);
  await ditolak(setDoc(doc(db, "akses", ORANG_LAIN), { peran: "bendahara" }));
  await ditolak(updateDoc(doc(db, "akses", KETUA), { peran: "bendahara" }));
});
test("Akses: baris bendahara tidak bisa diubah atau dihapus dari aplikasi", async () => {
  const db = akun(BENDAHARA);
  await ditolak(deleteDoc(doc(db, "akses", BENDAHARA)));
  await ditolak(setDoc(doc(db, "akses", BENDAHARA), { peran: "ketua" }));
});
test("Akses: peran yang tidak dikenal dan alamat dengan huruf besar ditolak", async () => {
  const db = akun(BENDAHARA);
  await ditolak(setDoc(doc(db, "akses", ORANG_LAIN), { peran: "warga" }));
  await ditolak(setDoc(doc(db, "akses", ORANG_LAIN), { peran: "ketua", lebih: 1 }));
  await ditolak(setDoc(doc(db, "akses/Lain@gmail.com"), { peran: "ketua" }));
});
