/* Cadangan semua dasbor: Studio Komik, Pabrik Lembar, dan Pabrik Main dalam satu ZIP.
   Menyimpan seluruh penyimpanan peramban situs ini (localStorage + IndexedDB) lalu memulihkannya di perangkat lain. */
(function () {
  'use strict';
  const VERSI = 1;
  const tgl = () => new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const keDataUrl = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
  // nilai IndexedDB bisa berisi Blob/ArrayBuffer: ubah jadi teks agar bisa disimpan sebagai JSON
  async function rapikan(v) {
    if (v instanceof Blob) return { __blob: await keDataUrl(v), tipe: v.type };
    if (v instanceof ArrayBuffer) return { __ab: await keDataUrl(new Blob([v])) };
    if (Array.isArray(v)) return Promise.all(v.map(rapikan));
    if (v && typeof v === 'object' && v.constructor === Object) { const o = {}; for (const k in v) o[k] = await rapikan(v[k]); return o; }
    return v;
  }
  async function pulihkanNilai(v) {
    if (v && typeof v === 'object') {
      if (v.__blob) return await (await fetch(v.__blob)).blob();
      if (v.__ab) return await (await (await fetch(v.__ab)).blob()).arrayBuffer();
      if (Array.isArray(v)) return Promise.all(v.map(pulihkanNilai));
      const o = {}; for (const k in v) o[k] = await pulihkanNilai(v[k]); return o;
    }
    return v;
  }
  const buka = (nama, versi, saatBaru) => new Promise((ok, gagal) => {
    const r = versi ? indexedDB.open(nama, versi) : indexedDB.open(nama);
    r.onupgradeneeded = e => saatBaru && saatBaru(r.result, e); r.onsuccess = () => ok(r.result); r.onerror = () => gagal(r.error);
  });
  async function daftarDb() {
    if (indexedDB.databases) { try { return (await indexedDB.databases()).filter(d => d.name); } catch (e) {} }
    return [{ name: 'kos-tanggal-tua' }, { name: 'kos-tanggal-tua-lembar' }, { name: 'kos-animasi' }];
  }
  async function kumpulkan() {
    const ls = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^rahasia_/.test(k)) continue; ls[k] = localStorage.getItem(k); }
    const dbs = [];
    for (const d of await daftarDb()) {
      let db; try { db = await buka(d.name); } catch (e) { continue; }
      const toko = [];
      for (const nama of Array.from(db.objectStoreNames)) {
        const tx = db.transaction(nama, 'readonly'), st = tx.objectStore(nama);
        const isi = await new Promise(ok => { const out = []; const c = st.openCursor(); c.onsuccess = () => { const cur = c.result; if (cur) { out.push([cur.primaryKey, cur.value]); cur.continue(); } else ok(out); }; c.onerror = () => ok(out); });
        const rapi = []; for (const [k, v] of isi) rapi.push([k, await rapikan(v)]);
        toko.push({ nama, keyPath: st.keyPath, autoIncrement: st.autoIncrement, isi: rapi });
      }
      dbs.push({ nama: d.name, versi: db.version, toko }); db.close();
    }
    return { versi: VERSI, dibuat: new Date().toISOString(), asal: location.origin + location.pathname.replace(/[^/]*$/, ''), localStorage: ls, indexedDB: dbs };
  }
  async function unduh() {
    const data = await kumpulkan();
    const zip = new JSZip(); zip.file('cadangan-semua.json', JSON.stringify(data));
    const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'cadangan-semua-dasbor-' + tgl() + '.zip'; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  async function pulihkan(file) {
    const zip = await JSZip.loadAsync(file), f = zip.file('cadangan-semua.json');
    if (!f) throw new Error('Bukan berkas cadangan semua dasbor.');
    const data = JSON.parse(await f.async('string'));
    for (const k in data.localStorage) localStorage.setItem(k, data.localStorage[k]);
    for (const d of data.indexedDB || []) {
      const db = await buka(d.nama, d.versi, (dbBaru) => {
        d.toko.forEach(t => { if (!dbBaru.objectStoreNames.contains(t.nama)) dbBaru.createObjectStore(t.nama, t.keyPath ? { keyPath: t.keyPath, autoIncrement: t.autoIncrement } : { autoIncrement: t.autoIncrement }); });
      }).catch(() => buka(d.nama));
      for (const t of d.toko) {
        if (!db.objectStoreNames.contains(t.nama)) continue;
        const nilai = []; for (const [k, v] of t.isi) nilai.push([k, await pulihkanNilai(v)]);
        await new Promise(ok => { const tx = db.transaction(t.nama, 'readwrite'), st = tx.objectStore(t.nama);
          nilai.forEach(([k, v]) => { try { st.keyPath ? st.put(v) : st.put(v, k); } catch (e) {} }); tx.oncomplete = ok; tx.onerror = ok; });
      }
      db.close();
    }
    return Object.keys(data.localStorage).length + data.indexedDB.reduce((a, d) => a + d.toko.reduce((b, t) => b + t.isi.length, 0), 0);
  }
  window.CadanganSemua = { unduh, pulihkan };

  // tombol di kepala setiap dasbor
  function pasangTombol() {
    const h = document.querySelector('header'); if (!h || document.getElementById('btnCadanganSemua')) return;
    const gaya = 'background:rgba(255,255,255,.18);color:inherit;border:1px solid rgba(255,255,255,.45);border-radius:10px;padding:5px 10px;font:inherit;font-size:13px;cursor:pointer;margin-left:6px';
    const b1 = document.createElement('button'); b1.id = 'btnCadanganSemua'; b1.textContent = '💾 Cadangan semua'; b1.title = 'Unduh cadangan Studio Komik, Pabrik Lembar, dan Pabrik Main dalam satu ZIP'; b1.style.cssText = gaya;
    b1.onclick = async () => { b1.disabled = true; b1.textContent = '⏳ Menyiapkan…'; try { await unduh(); } catch (e) { alert('Cadangan gagal: ' + e.message); } b1.disabled = false; b1.textContent = '💾 Cadangan semua'; };
    const lbl = document.createElement('label'); lbl.textContent = '♻️ Pulihkan semua'; lbl.title = 'Pulihkan dari ZIP cadangan semua dasbor'; lbl.style.cssText = gaya;
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.zip'; inp.hidden = true; lbl.appendChild(inp);
    inp.onchange = async () => {
      const f = inp.files[0]; inp.value = ''; if (!f) return;
      if (!confirm('Pulihkan semua data dari cadangan ini? Data dengan nama yang sama di peramban ini akan ditimpa.')) return;
      try { const n = await pulihkan(f); alert(n + ' data dipulihkan. Halaman akan dimuat ulang.'); location.reload(); } catch (e) { alert('Gagal memulihkan: ' + e.message); }
    };
    h.appendChild(b1); h.appendChild(lbl);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pasangTombol); else pasangTombol();
})();
