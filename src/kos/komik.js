/* Studio Kos · adaptor komik: beat komik dari paket yang sama menjadi episode baru di Studio Episode (seri Kos Tanggal Tua).
   Studio Episode lalu meneruskan seperti biasa: Naskah (prompt memakai ide ini) → Gambar → Rakit → Kirim ke flipbook. */
const s = v => String(v ?? '').trim();
const idEp = { pak_rt: 'pak_rt', dodo: 'dodo', tata: 'tata', bu_tagih: 'bu_tagih', pak_irit: 'pak_irit', mbah_kapan: 'mbah_kapan', pipit: 'pipit', bu_sigap: 'bu_sigap' };
const uid = p => p + Math.random().toString(36).slice(2, 9);

function bukaDb() {
  return new Promise((ok, no) => { const q = indexedDB.open('kos-episode', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
}
const ambil = (db, k) => new Promise((ok, no) => { const q = db.transaction('p').objectStore('p').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const taruh = (db, k, v) => new Promise((ok, no) => { const q = db.transaction('p', 'readwrite').objectStore('p').put(v, k); q.onsuccess = () => ok(); q.onerror = () => no(q.error); });

export function ideKomik(p, kitab) {
  const k = p.komik || {}, tokoh = [...new Set((p.adegan || []).flatMap(a => (a.tokoh || []).map(t => t.id)))];
  const figuran = tokoh.filter(id => !idEp[id]).map(id => ({ id, nama: kitab.tokoh[id]?.nama || id, tampilan: kitab.tokoh[id]?.tampilan || '' })).slice(0, 2);
  return {
    judul: s(k.judul || p.judul), logline: s(k.logline || p.pertanyaan), hook_sampul: s(k.hook_sampul || p.judul),
    kilas_depan: s((k.beat || []).find(b => +b.hal === 2)?.isi), konflik: s(p.pertanyaan),
    tokoh: tokoh.filter(id => idEp[id]), figuran, lokasi: [...new Set((p.adegan || []).map(a => kitab.lokasi[a.lokasi]?.nama || a.lokasi))].join(', '),
    kaitan_viral: s(p.label?.tren), twist: s(k.jawaban || k.twist || p.inti?.ternyata || (p.twist || []).join(' → ')),
    petunjuk: (k.beat || []).filter(b => +b.hal >= 4 && +b.hal <= 9).map(b => s(b.isi)).slice(0, 3), kenapa_betah: 'Kejanggalan dari judul baru terjawab di halaman 11.'
  };
}
export function catatanKomik(p) {
  const k = p.komik || {};
  return `Diadaptasi dari video Shorts Studio Kos "${s(p.judul)}". Tempo komik: kejanggalan di sampul, petunjuk dari benda sehari-hari, warga ikut menebak, jawaban sederhana yang manusiawi (momen "oh iya"), penutup hangat, pertanyaan ke pembaca.
Beat per halaman: ${(k.beat || []).map(b => `hal ${b.hal}: ${s(b.isi)}`).join(' | ')}
Pertanyaan penutup: ${s(k.pertanyaan_penutup || p.pertanyaan_penutup)}`;
}
/* tulis ke IndexedDB Studio Episode */
export async function kirimKeStudioEpisode(p, kitab) {
  const db = await bukaDb(), seri = (await ambil(db, 'seri')) || [];
  const sr = seri.find(x => x.mode === 'ktt'); if (!sr) { db.close(); throw new Error('Buka Studio Episode sekali dulu supaya seri Kos Tanggal Tua dibuat, lalu ulangi.'); }
  const eps = (await ambil(db, 'eps__' + sr.id)) || [], vol = sr.volume[sr.volume.length - 1];
  const no = Math.max(0, ...eps.map(e => e.no)) + 1, tgl = new Date().toISOString().slice(0, 10);
  const ep = { id: uid('e'), no, volId: vol.id, dibuat: tgl, latar: {}, isu: s(p.label?.tren), catatan: catatanKomik(p), ide: [], ideDipilih: ideKomik(p, kitab), naskah: null, items: {}, fit: {}, adaGambar: {}, manual: {}, versiTata: 3, kombo: [], momen: '', dariStudioKos: { judul: s(p.judul), tgl } };
  eps.push(ep); await taruh(db, 'eps__' + sr.id, eps); await taruh(db, 'aktif', { seri: sr.id, ep: ep.id }); db.close();
  return { no, seri: sr.nama };
}
