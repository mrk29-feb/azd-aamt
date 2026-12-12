/* Pabrik Cerita · avatar tokoh untuk Rumah Cerita, diambil dari Pustaka ilustrasi Pabrik Lembar.
   Pustaka tersimpan di browser ini (IndexedDB "kos-tanggal-tua-lembar"); di sini kita hanya membaca, memilih pose per suasana,
   lalu menyiapkan file cerita/tokoh/<pose>.webp dan cerita/tokoh.json untuk didorong ke Taman Main. */
(function (root) {
  'use strict';
  // tokoh cerita → tokoh di pustaka (si kecil memakai anak_perempuan / anak_laki)
  const TOKOH = [
    ['hero_perempuan', 'Si kecil (perempuan)', 'anak_perempuan'], ['hero_laki', 'Si kecil (laki-laki)', 'anak_laki'],
    ['pak_rt', 'Pak RT', 'pak_rt'], ['pipit', 'Pipit', 'pipit'], ['dodo', 'Dodo', 'dodo'], ['tata', 'Tata', 'tata'],
    ['bu_sigap', 'Bu Sigap', 'bu_sigap'], ['mbah_kapan', 'Mbah Kapan', 'mbah_kapan'], ['pak_irit', 'Pak Irit', 'pak_irit'], ['bu_tagih', 'Bu Tagih', 'bu_tagih']
  ];
  const SUASANA = [['biasa', 'Biasa'], ['senang', 'Senang'], ['pikir', 'Berpikir atau bertanya'], ['kaget', 'Kaget'], ['bingung', 'Bingung']];
  // kata di ID pose → suasana (urutan = prioritas)
  const KATA = {
    biasa: ['biasa', 'melambai', 'senyum', 'menghakimi', 'menjelaskan', 'kertas', 'membaca', 'jempol'],
    senang: ['senang', 'menang', 'tertawa', 'tepuk', 'jempol', 'main', 'melambai', 'sertifikat'],
    pikir: ['pikir', 'berpikir', 'mencari', 'catatan', 'catat', 'hitung', 'membaca', 'menulis', 'mengintip', 'kalkulator'],
    kaget: ['kaget'],
    bingung: ['bingung']
  };

  function bacaPustaka() {
    return new Promise(ok => {
      let r; try { r = indexedDB.open('kos-tanggal-tua-lembar', 1); } catch (e) { return ok({}); }
      r.onupgradeneeded = () => { try { r.result.createObjectStore('kv'); } catch (e) {} };
      r.onerror = () => ok({});
      r.onsuccess = () => {
        try {
          const t = r.result.transaction('kv', 'readonly').objectStore('kv').get('pustaka');
          t.onsuccess = () => ok(t.result || {}); t.onerror = () => ok({});
        } catch (e) { ok({}); }
      };
    });
  }
  // semua pose pustaka (termasuk tokoh tambahan) untuk satu tokoh, beserta status ada gambar
  function pose(pustakaId, data) {
    const daftar = ((root.KTT && root.KTT.pustakaLembar) || []).filter(e => e.jenis === 'tokoh' && e.tokoh === pustakaId);
    return daftar.map(e => ({ id: e.id, ada: typeof data[e.id] === 'string' }));
  }
  function otomatis(semuaPose) {
    const ada = semuaPose.filter(p => p.ada).map(p => p.id), out = {};
    if (!ada.length) return out;
    SUASANA.forEach(([s]) => {
      const kena = KATA[s].map(k => ada.find(id => id.split('_').slice(1).includes(k) || id.endsWith('_' + k))).find(Boolean);
      if (kena) out[s] = kena;
    });
    if (!out.biasa) out.biasa = ada[0];
    return out;
  }
  // pilihan tersimpan (S.tokohPose) digabung dengan pilihan otomatis
  function peta(data, simpanan) {
    const out = {};
    TOKOH.forEach(([id, , pid]) => {
      const ps = pose(pid, data), auto = otomatis(ps), pilih = Object.assign({}, auto);
      Object.entries((simpanan || {})[id] || {}).forEach(([s, v]) => { if (v === '') delete pilih[s]; else if (ps.some(p => p.id === v && p.ada)) pilih[s] = v; });
      if (Object.keys(pilih).length) out[id] = pilih;
    });
    return out;
  }
  // potong ruang kosong transparan supaya tokoh tampil besar; hasil kanvas dengan sisi terpanjang maksimal `sisi`
  async function potong(sumber, sisi) {
    const img = typeof sumber === 'string' ? await new Promise((ok, gagal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = gagal; i.src = sumber; }) : sumber;
    const c0 = document.createElement('canvas'); c0.width = img.naturalWidth || img.width; c0.height = img.naturalHeight || img.height; const x0 = c0.getContext('2d', { willReadFrequently: true }); x0.drawImage(img, 0, 0);
    const d = x0.getImageData(0, 0, c0.width, c0.height).data; let a = c0.width, b = c0.height, e = 0, f = 0;
    for (let y = 0; y < c0.height; y += 2) for (let x = 0; x < c0.width; x += 2) if (d[(y * c0.width + x) * 4 + 3] > 20) { if (x < a) a = x; if (y < b) b = y; if (x > e) e = x; if (y > f) f = y; }
    if (e <= a || f <= b) { a = 0; b = 0; e = c0.width; f = c0.height; }
    const pad = 6, w = e - a + pad * 2, h = f - b + pad * 2, sk = Math.min(1, (sisi || 99999) / Math.max(w, h));
    const c = document.createElement('canvas'); c.width = Math.round(w * sk); c.height = Math.round(h * sk);
    c.getContext('2d').drawImage(c0, a - pad, b - pad, w, h, 0, 0, c.width, c.height);
    return c;
  }
  async function keWebp(dataUrl, sisi) {
    const c = await potong(dataUrl, sisi);
    const blob = await new Promise(ok => c.toBlob(ok, 'image/webp', 0.86));
    return new Uint8Array(await blob.arrayBuffer());
  }
  // file untuk didorong: cerita/tokoh/<pose>.webp + cerita/tokoh.json
  async function siapkanFile(data, simpanan, lapor) {
    const p = peta(data, simpanan), file = {}, dipakai = new Set();
    Object.values(p).forEach(m => Object.values(m).forEach(v => dipakai.add(v)));
    let i = 0;
    for (const id of dipakai) { i++; if (lapor) lapor('Menyiapkan gambar tokoh ' + i + '/' + dipakai.size + ': ' + id); file['cerita/tokoh/' + id + '.webp'] = await keWebp(data[id], 640); }
    file['cerita/tokoh.json'] = JSON.stringify({ v: Date.now(), tokoh: p }, null, 1);
    return { file, peta: p, jumlah: dipakai.size };
  }
  root.TokohCerita = { TOKOH, SUASANA, bacaPustaka, pose, otomatis, peta, siapkanFile, potong };
})(window);
