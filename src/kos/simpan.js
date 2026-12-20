/* Studio Kos · penyimpanan IndexedDB "studio-kos" (satu toko kunci-nilai "p"). Ikut 💾 Cadangan semua dan cadangan Studio Kos. */
const db = await new Promise((ok, no) => {
  const q = indexedDB.open('studio-kos', 1);
  q.onupgradeneeded = () => q.result.createObjectStore('p');
  q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error);
});
export const idb = (k, v) => new Promise((ok, no) => {
  const st = db.transaction('p', v !== undefined ? 'readwrite' : 'readonly').objectStore('p');
  const q = v !== undefined ? st.put(v, k) : st.get(k);
  q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error);
});
export const hapus = k => new Promise(ok => { const q = db.transaction('p', 'readwrite').objectStore('p').delete(k); q.onsuccess = q.onerror = () => ok(); });
export const semuaKunci = () => new Promise(ok => { const q = db.transaction('p', 'readonly').objectStore('p').getAllKeys(); q.onsuccess = () => ok(q.result || []); q.onerror = () => ok([]); });
export async function hapusAwalan(awal) { for (const k of await semuaKunci()) if (String(k).startsWith(awal)) await hapus(k); }

/* gambar aset: Blob -> ImageBitmap, disimpan sementara */
const CACHE = new Map();
export async function bmp(k) {
  if (!k) return null;
  if (CACHE.has(k)) return CACHE.get(k);
  const b = await idb(k); const im = b ? await createImageBitmap(b).catch(() => null) : null;
  CACHE.set(k, im); return im;
}
export const lupakan = k => { if (k) CACHE.delete(k); else CACHE.clear(); };
