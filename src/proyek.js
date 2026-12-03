/* Proyek: simpan otomatis di browser (IndexedDB), simpan/buka file .komik.json. */
window.KTT = window.KTT || {};

KTT.proyekBaru = () => ({ versi: 1, skrip: '', gambar: {}, tanda: {}, geser: {}, produk: {} });

KTT.db = (function () {
  let janji = null;
  const buka = () => janji || (janji = new Promise((ok, gagal) => {
    const r = indexedDB.open('kos-tanggal-tua', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => gagal(r.error);
  }));
  return {
    async ambil(k) {
      const db = await buka();
      return new Promise((ok, gagal) => { const t = db.transaction('kv').objectStore('kv').get(k); t.onsuccess = () => ok(t.result); t.onerror = () => gagal(t.error); });
    },
    async simpan(k, v) {
      const db = await buka();
      return new Promise((ok, gagal) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => ok(); t.onerror = () => gagal(t.error); });
    }
  };
})();

KTT.simpanOtomatis = (function () {
  let timer = null;
  return function (proyek) {
    clearTimeout(timer);
    timer = setTimeout(() => { KTT.db.simpan('proyek-aktif', proyek).catch(() => {}); }, 500);
  };
})();

KTT.muatOtomatis = async function () {
  try { return (await KTT.db.ambil('proyek-aktif')) || null; } catch (e) { return null; }
};

KTT.unduhProyek = function (proyek, judul) {
  const blob = new Blob([JSON.stringify(proyek)], { type: 'application/json' });
  KTT.unduh(blob, `${KTT.slug(judul)}_${KTT.tanggal()}.komik.json`);
};

KTT.bukaProyek = async function (file) {
  const teks = await file.text();
  const p = JSON.parse(teks);
  if (typeof p.skrip !== 'string') throw new Error('File bukan proyek Kos Tanggal Tua.');
  return Object.assign(KTT.proyekBaru(), p);
};
