/* Studio Kos · cadangan khusus Studio Kos: semua proyek, paket, aset, audio, musik, dan potongan render dalam ZIP.
   Bila isinya besar, dipecah menjadi beberapa ZIP (tiap bagian bisa dipulihkan sendiri, urutan bebas). */
import { idb, semuaKunci, lupakan } from './simpan.js';
const BATAS = 380 * 1048576; // per bagian
const tgl = () => new Date().toISOString().slice(0, 10).replace(/-/g, '');
const unduh = (b, nama) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nama; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); };

async function rapikan(v, berkas) {
  if (v instanceof Blob) { const j = 'b/' + berkas.length; berkas.push([j, v]); return { __berkas: j, tipe: v.type }; }
  if (v instanceof ArrayBuffer) { const j = 'b/' + berkas.length; berkas.push([j, new Blob([v])]); return { __ab: j }; }
  if (ArrayBuffer.isView(v)) { const j = 'b/' + berkas.length; berkas.push([j, new Blob([v.buffer.slice(v.byteOffset, v.byteOffset + v.byteLength)])]); return { __larik: v.constructor.name, berkas: j }; }
  if (Array.isArray(v)) { const o = []; for (const x of v) o.push(await rapikan(x, berkas)); return o; }
  if (v && typeof v === 'object') { const o = {}; for (const k in v) o[k] = await rapikan(v[k], berkas); return o; }
  return v;
}
async function pulihkan(v, zip) {
  if (Array.isArray(v)) { const o = []; for (const x of v) o.push(await pulihkan(x, zip)); return o; }
  if (v && typeof v === 'object') {
    const f = j => { const x = zip.file(j); if (!x) throw new Error('Berkas ' + j + ' hilang.'); return x.async('arraybuffer'); };
    if (v.__berkas) return new Blob([await f(v.__berkas)], { type: v.tipe || '' });
    if (v.__ab) return await f(v.__ab);
    if (v.__larik) { const T = globalThis[v.__larik] || Uint8Array; return new T(await f(v.berkas)); }
    const o = {}; for (const k in v) o[k] = await pulihkan(v[k], zip); return o;
  }
  return v;
}
const ukuran = v => v instanceof Blob ? v.size : v instanceof ArrayBuffer ? v.byteLength : ArrayBuffer.isView(v) ? v.byteLength : Array.isArray(v) ? v.reduce((a, x) => a + ukuran(x), 0) : v && typeof v === 'object' ? Object.values(v).reduce((a, x) => a + ukuran(x), 200) : 64;

export async function eksporStudio({ tanpaRender = true, kabar = () => { } } = {}) {
  const kunci = (await semuaKunci()).filter(k => !(tanpaRender && String(k).startsWith('seg__')));
  const bagian = [[]]; let isi = 0;
  for (const k of kunci) { const v = await idb(k), u = ukuran(v); if (isi + u > BATAS && bagian[bagian.length - 1].length) { bagian.push([]); isi = 0; } bagian[bagian.length - 1].push(k); isi += u; }
  const nama = [];
  for (let i = 0; i < bagian.length; i++) {
    const zip = new JSZip(), berkas = [], data = [];
    for (const k of bagian[i]) data.push([k, await rapikan(await idb(k), berkas)]);
    zip.file('studio-kos.json', JSON.stringify({ format: 'cadangan-studio-kos', versi: 1, bagian: i + 1, dari: bagian.length, dibuat: new Date().toISOString(), data }));
    for (const [j, b] of berkas) zip.file(j, b, { compression: 'STORE' });
    kabar(`Menyusun bagian ${i + 1} dari ${bagian.length}…`);
    const blob = await zip.generateAsync({ type: 'blob' }), n = `studio-kos-${tgl()}${bagian.length > 1 ? `-bagian${i + 1}dari${bagian.length}` : ''}.zip`;
    unduh(blob, n); nama.push(n);
  }
  return nama;
}
export async function imporStudio(files, kabar = () => { }) {
  let n = 0;
  for (const f of files) {
    const zip = await JSZip.loadAsync(f), j = zip.file('studio-kos.json'); if (!j) throw new Error(`${f.name} bukan cadangan Studio Kos.`);
    const d = JSON.parse(await j.async('string'));
    for (const [k, v] of d.data) { await idb(k, await pulihkan(v, zip)); n++; if (n % 20 === 0) kabar(`${n} data…`); }
  }
  lupakan();
  return n;
}
