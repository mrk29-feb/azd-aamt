/* Cadangan semua dasbor: Studio Komik, Pabrik Lembar, Pabrik Main, Studio Animasi, dan Studio Episode dalam satu ZIP.
   Menyimpan seluruh penyimpanan peramban situs ini (localStorage + IndexedDB) lalu memulihkannya di perangkat lain.
   Versi 2: gambar, audio, dan data angka (hasil analisis wajah/kedalaman, berkas kado) disimpan sebagai berkas
   terpisah di dalam ZIP, apa adanya. Versi 1 mengubah data angka menjadi objek biasa sehingga rusak saat dipulihkan. */
(function () {
  'use strict';
  const VERSI = 2;
  const tgl = () => new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const mb = n => (n / 1048576).toFixed(n < 10485760 ? 1 : 0) + ' MB';
  const LARIK = { Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array };
  if (typeof BigInt64Array !== 'undefined') { LARIK.BigInt64Array = BigInt64Array; LARIK.BigUint64Array = BigUint64Array; }

  // nilai IndexedDB bisa berisi Blob, ArrayBuffer, larik angka, atau tanggal: simpan sebagai berkas terpisah / penanda
  async function rapikan(v, berkas) {
    const taruh = b => { const jalur = 'b/' + berkas.length; berkas.push([jalur, b]); return jalur; };
    if (v instanceof Blob) return { __berkas: taruh(v), tipe: v.type };
    if (v instanceof ArrayBuffer) return { __ab: taruh(new Blob([v])) };
    if (ArrayBuffer.isView(v) && !(v instanceof DataView)) {
      const jenis = v.constructor && v.constructor.name;
      if (LARIK[jenis]) return { __larik: jenis, berkas: taruh(new Blob([v.buffer.slice(v.byteOffset, v.byteOffset + v.byteLength)])) };
    }
    if (v instanceof Date) return { __tgl: v.toISOString() };
    if (Array.isArray(v)) { const out = []; for (const x of v) out.push(await rapikan(x, berkas)); return out; }
    if (v && typeof v === 'object' && (v.constructor === Object || Object.getPrototypeOf(v) === null)) { const o = {}; for (const k in v) o[k] = await rapikan(v[k], berkas); return o; }
    return v;
  }
  async function pulihkanNilai(v, zip) {
    if (v && typeof v === 'object') {
      const ambil = async jalur => { const f = zip.file(jalur); if (!f) throw new Error('Berkas ' + jalur + ' hilang dari ZIP cadangan.'); return f.async('arraybuffer'); };
      if (typeof v.__berkas === 'string') return new Blob([await ambil(v.__berkas)], { type: v.tipe || '' });
      if (typeof v.__larik === 'string' && LARIK[v.__larik]) return new LARIK[v.__larik](await ambil(v.berkas));
      if (typeof v.__ab === 'string' && v.__ab.startsWith('b/')) return ambil(v.__ab);
      if (typeof v.__tgl === 'string') return new Date(v.__tgl);
      // format versi 1 (data URL di dalam JSON)
      if (v.__blob) return await (await fetch(v.__blob)).blob();
      if (v.__ab) return await (await (await fetch(v.__ab)).blob()).arrayBuffer();
      if (Array.isArray(v)) { const out = []; for (const x of v) out.push(await pulihkanNilai(x, zip)); return out; }
      const o = {}; for (const k in v) o[k] = await pulihkanNilai(v[k], zip); return o;
    }
    return v;
  }
  // Cadangan versi 1 merusak data angka. Data itu tidak dipulihkan: hasil analisis dihitung ulang otomatis,
  // draf kado yang belum terkirim perlu dibuat ulang.
  const rusakDiV1 = (db, kunci) => db === 'kotak-kado' || db === 'publisher_kado' || (db === 'kos-animasi' && /^(gerak|pemeran|pemeranAcuan)_/.test(String(kunci)));

  const buka = (nama, versi, saatBaru) => new Promise((ok, gagal) => {
    const r = versi ? indexedDB.open(nama, versi) : indexedDB.open(nama);
    r.onupgradeneeded = e => saatBaru && saatBaru(r.result, e); r.onsuccess = () => ok(r.result); r.onerror = () => gagal(r.error);
  });
  async function daftarDb() {
    if (indexedDB.databases) { try { return (await indexedDB.databases()).filter(d => d.name); } catch (e) {} }
    return ['kos-tanggal-tua', 'kos-tanggal-tua-lembar', 'kos-animasi', 'kos-episode', 'pabrik_cerita', 'kotak-kado', 'studio-kos'].map(name => ({ name }));
  }
  async function kumpulkan() {
    const ls = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^rahasia_/.test(k)) continue; ls[k] = localStorage.getItem(k); }
    const dbs = [], berkas = [];
    for (const d of await daftarDb()) {
      let db; try { db = await buka(d.name); } catch (e) { continue; }
      const toko = [];
      for (const nama of Array.from(db.objectStoreNames)) {
        const tx = db.transaction(nama, 'readonly'), st = tx.objectStore(nama);
        const isi = await new Promise(ok => { const out = []; const c = st.openCursor(); c.onsuccess = () => { const cur = c.result; if (cur) { out.push([cur.primaryKey, cur.value]); cur.continue(); } else ok(out); }; c.onerror = () => ok(out); });
        const rapi = []; for (const [k, v] of isi) rapi.push([k, await rapikan(v, berkas)]);
        toko.push({ nama, keyPath: st.keyPath, autoIncrement: st.autoIncrement, isi: rapi });
      }
      dbs.push({ nama: d.name, versi: db.version, toko }); db.close();
    }
    return { data: { versi: VERSI, dibuat: new Date().toISOString(), asal: location.origin + location.pathname.replace(/[^/]*$/, ''), localStorage: ls, indexedDB: dbs }, berkas };
  }
  async function unduh() {
    const { data, berkas } = await kumpulkan();
    const total = berkas.reduce((a, [, b]) => a + b.size, 0);
    let json; try { json = JSON.stringify(data); } catch (e) { throw new Error('data teks terlalu besar untuk satu berkas (' + e.message + ').'); }
    const zip = new JSZip();
    zip.file('cadangan-semua.json', json, { compression: 'DEFLATE' });
    for (const [jalur, b] of berkas) zip.file(jalur, b, { compression: 'STORE' }); // gambar/audio sudah padat
    let blob;
    try { blob = await zip.generateAsync({ type: 'blob' }); }
    catch (e) { throw new Error(`cadangan terlalu besar untuk dibuat di peramban ini (gambar dan audio sekitar ${mb(total)}). Tutup tab lain lalu coba lagi. Bila tetap gagal, kabari Claude. (${e.message})`); }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'cadangan-semua-dasbor-' + tgl() + '.zip'; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    return blob.size;
  }
  async function pulihkan(file) {
    const zip = await JSZip.loadAsync(file), f = zip.file('cadangan-semua.json');
    if (!f) throw new Error('Bukan berkas cadangan semua dasbor.');
    const data = JSON.parse(await f.async('string'));
    const lama = !(data.versi >= 2); let n = 0, dilewati = 0;
    for (const k in data.localStorage) { localStorage.setItem(k, data.localStorage[k]); n++; }
    for (const d of data.indexedDB || []) {
      const db = await buka(d.nama, d.versi, (dbBaru) => {
        d.toko.forEach(t => { if (!dbBaru.objectStoreNames.contains(t.nama)) dbBaru.createObjectStore(t.nama, t.keyPath ? { keyPath: t.keyPath, autoIncrement: t.autoIncrement } : { autoIncrement: t.autoIncrement }); });
      }).catch(() => buka(d.nama));
      for (const t of d.toko) {
        if (!db.objectStoreNames.contains(t.nama)) continue;
        const nilai = [];
        for (const [k, v] of t.isi) { if (lama && rusakDiV1(d.nama, k)) { dilewati++; continue; } nilai.push([k, await pulihkanNilai(v, zip)]); }
        await new Promise(ok => { const tx = db.transaction(t.nama, 'readwrite'), st = tx.objectStore(t.nama);
          nilai.forEach(([k, v]) => { try { st.keyPath ? st.put(v) : st.put(v, k); n++; } catch (e) {} }); tx.oncomplete = ok; tx.onerror = ok; });
      }
      db.close();
    }
    return { n, dilewati, lama };
  }
  window.CadanganSemua = { unduh, pulihkan, _uji: { rapikan, pulihkanNilai, rusakDiV1, kumpulkan } };

  // tombol di kepala setiap dasbor
  function pasangTombol() {
    const h = document.querySelector('header') || document.querySelector('nav'); if (!h || document.getElementById('btnCadanganSemua')) return;
    const gaya = 'background:rgba(255,255,255,.18);color:inherit;border:1px solid rgba(255,255,255,.45);border-radius:10px;padding:5px 10px;font:inherit;font-size:13px;cursor:pointer;margin-left:6px';
    const b1 = document.createElement('button'); b1.id = 'btnCadanganSemua'; b1.textContent = '💾 Cadangan semua'; b1.title = 'Unduh cadangan Studio Komik, Pabrik Lembar, Pabrik Main, Studio Animasi, Studio Episode, dan Studio Kos dalam satu ZIP'; b1.style.cssText = gaya;
    b1.onclick = async () => {
      b1.disabled = true; b1.textContent = '⏳ Menyiapkan…';
      try { const ukuran = await unduh(); b1.textContent = '✅ ' + mb(ukuran); setTimeout(() => { b1.textContent = '💾 Cadangan semua'; }, 4000); }
      catch (e) { alert('Cadangan gagal: ' + e.message); b1.textContent = '💾 Cadangan semua'; }
      b1.disabled = false;
    };
    const lbl = document.createElement('label'); lbl.textContent = '♻️ Pulihkan semua'; lbl.title = 'Pulihkan dari ZIP cadangan semua dasbor'; lbl.style.cssText = gaya;
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.zip'; inp.hidden = true; lbl.appendChild(inp);
    inp.onchange = async () => {
      const f = inp.files[0]; inp.value = ''; if (!f) return;
      if (!confirm('Pulihkan semua data dari cadangan ini? Data dengan nama yang sama di peramban ini akan ditimpa.')) return;
      try {
        const r = await pulihkan(f);
        alert(r.n + ' data dipulihkan.' + (r.dilewati ? `\n\nIni cadangan format lama. ${r.dilewati} data analisis gambar dan draf kado yang belum terkirim tidak dipulihkan karena rusak di format lama. Analisis gambar dihitung ulang otomatis; draf kado perlu dibuat ulang.` : '') + '\n\nHalaman akan dimuat ulang.');
        location.reload();
      } catch (e) { alert('Gagal memulihkan: ' + e.message); }
    };
    h.appendChild(b1); h.appendChild(lbl);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pasangTombol); else pasangTombol();
})();
