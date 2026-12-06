/* Pustaka ilustrasi: impor gambar tokoh dan lembar ikon, hapus latar putih, potong ikon, simpan di browser. */
window.KTT = window.KTT || {};
(function () {
  const L = KTT.L;
  const DB = 'kos-tanggal-tua-lembar', STORE = 'kv', KUNCI = 'pustaka';
  const buka = () => new Promise((ok, gagal) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => ok(r.result); r.onerror = () => gagal(r.error);
  });
  const simpanKv = async (k, v) => { const db = await buka(); return new Promise((ok, gagal) => { const tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).put(v, k); tx.oncomplete = ok; tx.onerror = () => gagal(tx.error); }); };
  const ambilKv = async k => { const db = await buka(); return new Promise((ok, gagal) => { const tx = db.transaction(STORE, 'readonly'); const r = tx.objectStore(STORE).get(k); r.onsuccess = () => ok(r.result); r.onerror = () => gagal(r.error); }); };
  L.simpanKv = simpanKv; L.ambilKv = ambilKv;

  const data = {};   // id -> dataURL (tokoh) atau [dataURL x12] (ikon)
  const cache = {};  // id atau id#i -> Image

  const muat = url => new Promise((ok, gagal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = gagal; i.src = url; });

  L.pustaka = {
    daftar: () => KTT.pustakaLembar,
    ada: id => !!data[id],
    ambil: id => cache[id] || null,
    jumlahAda: () => KTT.pustakaLembar.filter(e => data[e.id]).length,
    async muatSemua() {
      const tersimpan = (await ambilKv(KUNCI)) || {};
      Object.assign(data, tersimpan);
      for (const [id, v] of Object.entries(data)) await this._cache(id, v);
    },
    async _cache(id, v) {
      if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) cache[`${id}#${i}`] = v[i] ? await muat(v[i]) : null; }
      else cache[id] = await muat(v);
    },
    async hapus(id) {
      delete data[id];
      Object.keys(cache).forEach(k => { if (k === id || k.startsWith(id + '#')) delete cache[k]; });
      await simpanKv(KUNCI, data);
    },
    // file -> cocokkan nama dengan ID pustaka
    cocokkan(nama) {
      const dasar = nama.toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9_]/g, '_');
      return KTT.pustakaLembar.find(e => dasar === e.id || dasar.startsWith(e.id + '_') || dasar.endsWith('_' + e.id) || dasar.includes(e.id)) || null;
    },
    async impor(file, idPaksa) {
      const e = idPaksa ? KTT.pustakaLembar.find(x => x.id === idPaksa) : this.cocokkan(file.name);
      if (!e) return { ok: false, pesan: `${file.name}: nama file tidak cocok dengan ID pustaka mana pun.` };
      const url = await new Promise((ok, gagal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = gagal; r.readAsDataURL(file); });
      const img = await muat(url);
      if (e.jenis === 'ilustrasi' || e.jenis === 'sampul') {
        // ilustrasi byLia & sampul novel: dipakai apa adanya (tanpa hapus latar)
        data[e.id] = perkecil(img, 1600, 'image/jpeg');
      } else if (e.jenis === 'tokoh') {
        const hasil = await muat(KTT.prosesProduk(img, null, true));
        data[e.id] = perkecil(hasil, 900);
      } else {
        const bersih = await muat(KTT.prosesProduk(img, null, true));
        const ikon = potongIkon(bersih, 4, 3);
        data[e.id] = ikon;
      }
      await this._cache(e.id, data[e.id]);
      await simpanKv(KUNCI, data);
      const kosong = Array.isArray(data[e.id]) ? data[e.id].filter(x => !x).length : 0;
      return { ok: true, id: e.id, pesan: kosong ? `${e.id}: ${12 - kosong} dari 12 ikon terbaca. Periksa jarak antar ikon.` : `${e.id}: tersimpan.` };
    },
    async cadangan() {
      const zip = new JSZip();
      zip.file('pustaka.json', JSON.stringify(data));
      if (KTT.tokohTambahan) zip.file('tokoh.json', JSON.stringify(KTT.tokohTambahan.daftar()));
      return zip.generateAsync({ type: 'blob' });
    },
    async pulihkan(file) {
      const zip = await JSZip.loadAsync(file);
      const ft = zip.file('tokoh.json');
      if (ft && KTT.tokohTambahan) {
        const lama = KTT.tokohTambahan.daftar(), baru = JSON.parse(await ft.async('string'));
        KTT.tokohTambahan.simpanSemua(lama.filter(t => !baru.some(b => b.id === t.id)).concat(baru));
      }
      const isi = JSON.parse(await zip.file('pustaka.json').async('string'));
      Object.assign(data, isi);
      for (const [id, v] of Object.entries(isi)) await this._cache(id, v);
      await simpanKv(KUNCI, data);
      return Object.keys(isi).length;
    }
  };

  function perkecil(img, maks, jenis) {
    const s = Math.min(1, maks / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return jenis === 'image/jpeg' ? c.toDataURL('image/jpeg', 0.9) : c.toDataURL('image/png');
  }

  // potong lembar ikon menjadi kolom x baris memakai celah kosong; cadangan: bagi rata
  function potongIkon(img, kolom, baris) {
    const w = img.width, h = img.height;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const a = g.getImageData(0, 0, w, h).data;
    const kol = new Uint32Array(w), bar = new Uint32Array(h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[(y * w + x) * 4 + 3] > 24) { kol[x]++; bar[y]++; }
    const potong = (proj, n, panjang) => {
      // cari celah (run nol) di bagian dalam, pilih n-1 terlebar
      const celah = []; let mulai = -1;
      for (let i = 0; i < panjang; i++) {
        const kosong = proj[i] <= 1;
        if (kosong && mulai < 0) mulai = i;
        if ((!kosong || i === panjang - 1) && mulai >= 0) { const akhir = kosong ? i : i - 1; if (mulai > 0 && akhir < panjang - 1) celah.push({ m: mulai, a: akhir, w: akhir - mulai + 1 }); mulai = -1; }
      }
      celah.sort((p, q) => q.w - p.w);
      let pilih = celah.slice(0, n - 1).map(c => (c.m + c.a) / 2).sort((p, q) => p - q);
      const rata = Array.from({ length: n - 1 }, (_, i) => (panjang * (i + 1)) / n);
      // tolak bila jumlah kurang atau letaknya jauh dari pembagian rata
      if (pilih.length < n - 1 || pilih.some((v, i) => Math.abs(v - rata[i]) > panjang / n * 0.45)) pilih = rata;
      return [0, ...pilih, panjang];
    };
    const xs = potong(kol, kolom, w), ys = potong(bar, baris, h);
    const hasil = [];
    for (let r = 0; r < baris; r++) for (let k = 0; k < kolom; k++) {
      const x0 = Math.floor(xs[k]), x1 = Math.ceil(xs[k + 1]), y0 = Math.floor(ys[r]), y1 = Math.ceil(ys[r + 1]);
      let bx0 = x1, by0 = y1, bx1 = -1, by1 = -1;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (a[(y * w + x) * 4 + 3] > 24) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
      if (bx1 < 0 || (bx1 - bx0) < 8 || (by1 - by0) < 8) { hasil.push(null); continue; }
      const t = document.createElement('canvas');
      const pw = bx1 - bx0 + 1, ph = by1 - by0 + 1, s = Math.min(1, 360 / Math.max(pw, ph));
      t.width = Math.round(pw * s); t.height = Math.round(ph * s);
      t.getContext('2d').drawImage(c, bx0, by0, pw, ph, 0, 0, t.width, t.height);
      hasil.push(t.toDataURL('image/png'));
    }
    return hasil;
  }
  L._potongIkon = potongIkon;
})();
