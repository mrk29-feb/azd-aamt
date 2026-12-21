/* 📚 Studio Episode · komik episodik ala Detective Conan untuk carousel foto (IG, FB, TikTok mode foto).
   Seri → Volume (satu genre) → Episode (12 slide, tuntas). Alur: ide (3 pilihan) → naskah JSON terkunci & diperiksa
   → prompt gambar per halaman tanpa teks → unggah → balon ditempel dasbor → ekspor JPG + caption → kompilasi volume PDF.
   Tanpa AI di dalam dasbor: semua prompt disalin ke Gemini / ChatGPT. Data di IndexedDB "kos-episode" (ikut Cadangan semua). */
import { VERSI, W, H, HAL_AI, PERAN, TATA, GENRE, kitabKtt, kitabBebas, CTA_KTT, CTA_BEBAS, TEMA } from './data.js?v=3';
import { promptIde, promptNaskah, promptPerbaikan, promptPembukaGambar, promptHalaman, promptEditor, acuanTokoh, tokohEpisode, genreDari } from './prompt.js?v=3';
import { promptRisetViral, periksaRiset, viralSegar, undiKombinasi, momenMendatang, selisihHari } from './riset.js?v=2';
import { bacaJson, periksaIde, periksaNaskah, hitungKata } from './validasi.js?v=2';
import { bangunItem, gambarHalaman, kenaItem, ukur, itemBaru, totalSlide, lebarPas, minUk, tataHalaman, pasGambar, bacaPeta, cariTempatLain, warnaKhas } from './render.js?v=5';
import { CONTOH_NASKAH } from './contoh.js?v=2';
import { tabFlipbook, dorongVolume, adaTokenFlipbook } from './flipbook.js?v=3';

const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const slug = x => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const tgl = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const nn = n => String(n).padStart(2, '0');
let msgT; const msg = t => { $('msg').textContent = t; clearTimeout(msgT); msgT = setTimeout(() => $('msg').textContent = '', 4000); };
const salin = async (t, info) => { try { await navigator.clipboard.writeText(t); msg('Tersalin ✓'); if (info) { info.textContent = 'Tersalin ✓ Tempel di Gemini atau ChatGPT.'; } } catch { prompt('Salin teks ini:', t); } };
const unduh = (blob, nama) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); };

/* ======================= penyimpanan ======================= */
const db = await new Promise((ok, no) => { const q = indexedDB.open('kos-episode', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const idb = (k, v) => new Promise((ok, no) => { const st = db.transaction('p', v !== undefined ? 'readwrite' : 'readonly').objectStore('p'), q = v !== undefined ? st.put(v, k) : st.get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const idbHapus = k => new Promise(ok => { const q = db.transaction('p', 'readwrite').objectStore('p').delete(k); q.onsuccess = q.onerror = () => ok(); });

function seriKtt() {
  return { id: uid('s'), nama: 'Kos Tanggal Tua', mode: 'ktt', akun: '@littlefindsbylia', bahasa: 'Indonesia sehari-hari anak kos, santai, tidak baku', font: 'patrick', tampilNomor: true,
    tema: { ...TEMA.ktt }, cta: JSON.parse(JSON.stringify(CTA_KTT)), hashtag: '#kostanggaltua #komikindonesia #anakkos #ceritapakrt', kitab: kitabKtt(), lineup: false,
    volume: [{ id: uid('v'), no: 1, judul: 'Kasus-Kasus Tanggal Tua', genre: 'misteri', deskripsi: '' }] };
}
function seriBebas() {
  return { id: uid('s'), nama: 'Seri baru', mode: 'bebas', akun: '', bahasa: 'Indonesia sehari-hari, santai, tidak baku', font: 'patrick', tampilNomor: true,
    tema: { ...TEMA.bebas }, cta: JSON.parse(JSON.stringify(CTA_BEBAS)), hashtag: '#komikindonesia', kitab: kitabBebas(), lineup: false,
    volume: [{ id: uid('v'), no: 1, judul: '', genre: 'komedi', deskripsi: '' }] };
}
let SERI = (await idb('seri')) || [];
if (!SERI.length) { SERI = [seriKtt()]; await idb('seri', SERI); }
const AKTIF = (await idb('aktif')) || {};
let SR = SERI.find(s => s.id === AKTIF.seri) || SERI[0];
let EPS = (await idb('eps__' + SR.id)) || [];
let EP = EPS.find(e => e.id === AKTIF.ep) || EPS[EPS.length - 1] || null;
const simpanSeri = () => idb('seri', SERI);
const simpanEps = () => idb('eps__' + SR.id, EPS);
const simpanAktif = () => idb('aktif', { seri: SR.id, ep: EP?.id || null });
let tundaT; const simpanNanti = (fn = () => { simpanSeri(); simpanEps(); }) => { clearTimeout(tundaT); tundaT = setTimeout(fn, 400); };
const kImg = (ep, no) => `img__${ep.id}__${no}`, kAcuan = id => `acuan__${SR.id}__${id}`, kLineup = () => `lineup__${SR.id}`;

/* gambar: cache ImageBitmap per kunci */
const CACHE = new Map();
async function ambilGambar(k) {
  if (CACHE.has(k)) return CACHE.get(k);
  const b = await idb(k); const bmp = b ? await createImageBitmap(b) : null; CACHE.set(k, bmp); return bmp;
}
async function simpanGambar(k, file, maks = 1700) {
  const bmp = await createImageBitmap(file); let blob = file;
  const s = Math.min(1, maks / Math.max(bmp.width, bmp.height));
  if (s < 1 || !/jpe?g/i.test(file.type)) {
    const c = new OffscreenCanvas(Math.round(bmp.width * s), Math.round(bmp.height * s)); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    blob = await c.convertToBlob({ type: 'image/jpeg', quality: 0.92 });
  }
  await idb(k, blob); CACHE.delete(k); return blob;
}
const urlBlob = new Map();
async function urlGambar(k) { const b = await idb(k); if (!b) return ''; if (urlBlob.has(k)) URL.revokeObjectURL(urlBlob.get(k)); const u = URL.createObjectURL(b); urlBlob.set(k, u); return u; }

/* font harus siap sebelum menggambar */
await Promise.all(['400 40px "Patrick Hand"', '400 40px "Lilita One"', '800 40px "Nunito"'].map(f => document.fonts.load(f).catch(() => {})));
const KANVAS_UKUR = Object.assign(document.createElement('canvas'), { width: 10, height: 10 }).getContext('2d');

let hasilPeriksa = null, draf = null;

/* ======================= bilah atas ======================= */
const genreVol = ep => (SR.volume.find(v => v.id === ep?.volId) || {}).genre || 'komedi';
const arsip = ep => EPS.filter(e => e.naskah && e.id !== ep?.id).sort((a, b) => a.no - b.no).map(e => ({ no: e.no, judul: e.naskah.judul, genre: genreVol(e), ringkasan: e.naskah.ringkasan, jawaban: e.naskah.solusi?.jawaban }));
const STATUS = { ide: 'cari ide', naskah: 'naskah', gambar: 'gambar', rakit: 'rakit', terbit: 'terbit ✓' };
function statusEp(e) {
  if (!e) return '';
  if (e.terbit) return 'terbit';
  if (!e.naskah) return 'ide';
  const ada = Object.keys(e.adaGambar || {}).filter(k => e.adaGambar[k]).length;
  return ada < HAL_AI ? 'gambar' : 'rakit';
}
function isiBar() {
  $('seriPilih').innerHTML = SERI.map(s => `<option value="${s.id}"${s.id === SR.id ? ' selected' : ''}>${esc(s.nama)}${s.mode === 'ktt' ? ' (KTT)' : ''}</option>`).join('');
  const urut = [...EPS].sort((a, b) => a.no - b.no);
  $('epPilih').innerHTML = urut.length ? urut.map(e => `<option value="${e.id}"${e.id === EP?.id ? ' selected' : ''}>Ep ${nn(e.no)} · ${esc(e.naskah?.judul || e.ideDipilih?.judul || 'belum berjudul')} · Vol ${(SR.volume.find(v => v.id === e.volId) || {}).no || '?'}</option>`).join('') : '<option value="">(belum ada episode)</option>';
  $('btnEpHapus').style.display = EP ? '' : 'none';
  $('epStatus').textContent = EP ? `Status: ${STATUS[statusEp(EP)]}` : '';
}
$('seriPilih').onchange = async () => { hasilPeriksa = null; SR = SERI.find(s => s.id === $('seriPilih').value) || SERI[0]; EPS = (await idb('eps__' + SR.id)) || []; EP = EPS[EPS.length - 1] || null; await simpanAktif(); segar(); };
$('epPilih').onchange = async () => { hasilPeriksa = null; EP = EPS.find(e => e.id === $('epPilih').value) || null; await simpanAktif(); segar(); };
$('btnEpBaru').onclick = () => episodeBaru();
$('btnEpHapus').onclick = async () => {
  if (!EP || !confirm(`Hapus Episode ${EP.no}${EP.naskah ? ' "' + EP.naskah.judul + '"' : ''} beserta gambarnya? Tidak bisa dibatalkan.`)) return;
  for (let no = 1; no <= HAL_AI; no++) { await idbHapus(kImg(EP, no)); CACHE.delete(kImg(EP, no)); }
  for (const h of EP.flipbook?.halaman || []) if (h.kunci) await idbHapus(h.kunci);
  EPS = EPS.filter(e => e !== EP); EP = EPS[EPS.length - 1] || null; hasilPeriksa = null; await simpanEps(); await simpanAktif(); segar();
};
async function episodeBaru(volId) {
  const vol = SR.volume.find(v => v.id === volId) || SR.volume.find(v => v.id === EP?.volId) || SR.volume[SR.volume.length - 1];
  const no = Math.max(0, ...EPS.map(e => e.no)) + 1;
  EP = { id: uid('e'), no, volId: vol.id, dibuat: tgl(), latar: {}, isu: '', catatan: '', ide: [], ideDipilih: null, naskah: null, items: {}, fit: {}, adaGambar: {}, manual: {}, versiTata: 3, kombo: [], momen: '' };
  EPS.push(EP); hasilPeriksa = null; await simpanEps(); await simpanAktif(); bukaTab('ide'); segar(); msg(`Episode ${no} dibuat.`);
}

/* ======================= tab ======================= */
const TAB = ['seri', 'ide', 'naskah', 'gambar', 'rakit', 'ekspor', 'volume'];
let tabAktif = localStorage.getItem('episode_tab') || 'seri';
function bukaTab(t) { tabAktif = t; localStorage.setItem('episode_tab', t); TAB.forEach(x => { $(x).style.display = x === t ? '' : 'none'; }); document.querySelectorAll('nav button[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); segarTab(); }
document.querySelectorAll('nav button[data-tab]').forEach(b => b.onclick = () => bukaTab(b.dataset.tab));
function segar() { isiBar(); segarTab(); }
function segarTab() {
  ({ seri: tSeri, ide: tIde, naskah: tNaskah, gambar: tGambar, rakit: tRakit, ekspor: tEkspor, volume: tVolume })[tabAktif]();
}
const butuhEp = (wadah, teks = 'Buat episode dulu.') => {
  if (EP) return false;
  wadah.innerHTML = `<div class="kartu"><p>${teks}</p><button class="utama" id="btnBaruKosong">＋ Episode baru</button></div>`;
  $('btnBaruKosong').onclick = () => episodeBaru(); return true;
};

/* pengikat kolom ke objek: data-b="jalur.dalam" */
const ambilJalur = (o, j) => j.split('.').reduce((a, k) => a?.[k], o);
const taruhJalur = (o, j, v) => { const k = j.split('.'); const akhir = k.pop(); const t = k.reduce((a, x) => (a[x] ??= {}), o); t[akhir] = v; };
function ikat(akar, obj, saatUbah) {
  akar.querySelectorAll('[data-b]').forEach(e => {
    const j = e.dataset.b, v = ambilJalur(obj, j);
    if (e.type === 'checkbox') e.checked = v !== false && !!v; else e.value = Array.isArray(v) ? v.join('\n') : (v ?? '');
    e.addEventListener(e.type === 'checkbox' || e.tagName === 'SELECT' ? 'change' : 'input', () => {
      let nilai = e.type === 'checkbox' ? e.checked : e.value;
      if (e.dataset.larik !== undefined) nilai = e.value.split('\n').map(x => x.trim()).filter(Boolean);
      taruhJalur(obj, j, nilai); saatUbah ? saatUbah(j) : simpanNanti();
    });
  });
}

/* ======================= 📖 Seri ======================= */
function tSeri() {
  const w = $('seriIsi'), k = SR.kitab;
  const opsiGenre = g => Object.entries(GENRE).map(([id, x]) => `<option value="${id}"${id === g ? ' selected' : ''}>${x.ikon} ${x.nama}</option>`).join('');
  w.innerHTML = `
  <div class="kartu"><h4>Seri</h4>
    <div class="bar">${SERI.map(s => `<span class="chip ${s.id === SR.id ? 'ok' : ''}">${esc(s.nama)} · ${s.mode === 'ktt' ? 'Kos Tanggal Tua' : 'Bebas'}</span>`).join('')}</div>
    <div class="bar"><button id="sKtt">＋ Seri Kos Tanggal Tua</button><button id="sBebas">＋ Seri Bebas (tokoh dan dunia sendiri)</button><button id="sHapus" class="bahaya">Hapus seri ini</button></div>
    <p class="ket">Mode Bebas untuk seri lain, misalnya komik 6 sahabat Bapak: isi sendiri tokoh, gaya, dan dunianya. Latar episode tetap bebas di mana saja.</p></div>
  <div class="kartu"><h4>Pengaturan seri</h4>
    <div class="grid3"><label class="blok">Nama seri<input data-b="nama"></label><label class="blok">Akun di tiap slide<input data-b="akun" placeholder="@akun"></label>
      <label class="blok">Huruf balon<select data-b="font"><option value="patrick">Patrick Hand (tulisan tangan)</option><option value="nunito">Nunito tebal (bersih)</option></select></label></div>
    <label class="blok">Bahasa dialog<input data-b="bahasa"></label>
    <div class="bar"><label><input type="checkbox" data-b="tampilNomor"> Tampilkan nomor slide dan akun di pojok bawah</label></div>
    <label class="blok">Tagar dasar (ikut di setiap caption)<input data-b="hashtag"></label>
    <div class="kartu" style="background:#FFFDF8"><label><input type="checkbox" data-b="cta.aktif"> <b>Slide 12 ajakan</b></label> <span class="ket">(mati = carousel 11 slide)</span>
      <label class="blok">Judul slide ajakan<input data-b="cta.judul"></label>
      <label class="blok">Baris ajakan (satu per baris; baris pertama jadi tombol, baris kedua kuning)<textarea data-b="cta.baris" data-larik rows="3"></textarea></label>
      <p class="ket">Teaser episode berikutnya diambil dari naskah tiap episode dan bisa diubah di Rakit.</p></div></div>
  <div class="kartu"><h4>Volume <span class="ket">(satu volume = satu genre; episode tidak bersambung)</span></h4>
    ${SR.volume.map((v, i) => `<div class="grid4" data-vol="${v.id}" style="align-items:end;margin-bottom:6px">
      <label class="blok">Volume<input type="number" min="1" data-v="no" value="${v.no}"></label>
      <label class="blok">Judul volume<input data-v="judul" value="${esc(v.judul)}"></label>
      <label class="blok">Genre<select data-v="genre">${opsiGenre(v.genre)}</select></label>
      <div class="bar"><span class="ket">${EPS.filter(e => e.volId === v.id).length} episode</span>${SR.volume.length > 1 ? `<button class="kecil bahaya" data-hapusvol="${v.id}">Hapus</button>` : ''}</div></div>`).join('')}
    <button id="volBaru">＋ Volume baru</button></div>
  <div class="kartu"><h4>Kitab seri <span class="ket">(ikut otomatis di setiap prompt ide, naskah, dan gambar)</span></h4>
    <label class="blok">Premis dunia seri<textarea data-k="premis" rows="3"></textarea></label>
    <div class="grid2"><label class="blok">Nada cerita<textarea data-k="nada" rows="2"></textarea></label><label class="blok">Dunia tetap (latar bawaan)<textarea data-k="latar_tetap" rows="2"></textarea></label></div>
    <label class="blok">Gaya gambar (dikunci di prompt Gemini)<textarea data-k="gaya_visual" rows="3"></textarea></label>
    <div class="grid2"><label class="blok">Larangan isi cerita<textarea data-k="pagar" rows="2"></textarea></label><label class="blok">Kata terlarang di dialog (pisahkan koma; dicek otomatis)<textarea data-k="kata_terlarang" rows="2"></textarea></label></div>
    <div class="bar"><b>Gambar line up semua tokoh</b><img id="lineupPrev" class="acuan" style="display:none"><label class="tombol"><input type="file" accept="image/*" id="lineupFile"></label><span class="ket">Dilampirkan ke Gemini di awal tiap episode. Disimpan di browser ini.</span></div>
    <h3>Tokoh</h3><p class="ket">"Tampilan" adalah kunci visual: tulis ciri fisik dan pakaian yang tidak boleh berubah. Matikan "aktif" untuk tokoh yang tidak dipakai di seri ini. Unggah gambar acuan per tokoh (wajah jelas) bila ada.</p>
    <div id="daftarTokoh"></div><button id="tokohBaru">＋ Tokoh</button></div>`;
  ikat(w, SR, () => { simpanNanti(); isiBar(); });
  w.querySelectorAll('[data-k]').forEach(e => { e.value = k[e.dataset.k] || ''; e.oninput = () => { k[e.dataset.k] = e.value; simpanNanti(); }; });
  $('sKtt').onclick = async () => { const s = seriKtt(); SERI.push(s); await simpanSeri(); SR = s; EPS = []; EP = null; await simpanAktif(); segar(); };
  $('sBebas').onclick = async () => { const s = seriBebas(); SERI.push(s); await simpanSeri(); SR = s; EPS = []; EP = null; await simpanAktif(); segar(); msg('Seri Bebas dibuat. Isi nama, Kitab, dan tokohnya.'); };
  $('sHapus').onclick = async () => {
    if (SERI.length < 2) return alert('Minimal harus ada satu seri.');
    if (!confirm(`Hapus seri "${SR.nama}" beserta ${EPS.length} episode dan gambarnya? Tidak bisa dibatalkan.`)) return;
    for (const e of EPS) { for (let no = 1; no <= HAL_AI; no++) await idbHapus(kImg(e, no)); for (const h of e.flipbook?.halaman || []) if (h.kunci) await idbHapus(h.kunci); }
    await idbHapus('eps__' + SR.id); SERI = SERI.filter(s => s.id !== SR.id); await simpanSeri(); SR = SERI[0]; EPS = (await idb('eps__' + SR.id)) || []; EP = EPS[EPS.length - 1] || null; await simpanAktif(); segar();
  };
  w.querySelectorAll('[data-vol]').forEach(r => {
    const v = SR.volume.find(x => x.id === r.dataset.vol);
    r.querySelectorAll('[data-v]').forEach(e => e.onchange = e.oninput = () => { v[e.dataset.v] = e.dataset.v === 'no' ? +e.value || 1 : e.value; simpanNanti(); isiBar(); });
  });
  w.querySelectorAll('[data-hapusvol]').forEach(b => b.onclick = async () => {
    const id = b.dataset.hapusvol; if (EPS.some(e => e.volId === id)) return alert('Volume ini masih berisi episode. Pindahkan atau hapus episodenya dulu.');
    SR.volume = SR.volume.filter(v => v.id !== id); await simpanSeri(); tSeri();
  });
  $('volBaru').onclick = async () => { SR.volume.push({ id: uid('v'), no: Math.max(0, ...SR.volume.map(v => v.no)) + 1, judul: '', genre: 'komedi', deskripsi: '' }); await simpanSeri(); tSeri(); };
  (async () => { const u = await urlGambar(kLineup()); if (u) { $('lineupPrev').src = u; $('lineupPrev').style.display = ''; } })();
  $('lineupFile').onchange = async e => { const f = e.target.files[0]; if (!f) return; await simpanGambar(kLineup(), f, 2000); SR.lineup = true; await simpanSeri(); tSeri(); };
  const dt = $('daftarTokoh');
  dt.innerHTML = Object.entries(k.tokoh).map(([id, t]) => `<div class="tokoh" data-t="${id}">
    <div class="kepala"><img class="acuan" data-acuan style="display:none"><b>${esc(t.nama)}</b> <code>${id}</code>
      <label><input type="checkbox" data-f="aktif"> aktif</label><label><input type="checkbox" data-f="bicara"> bisa bicara</label>
      <label class="ket">Gambar acuan <input type="file" accept="image/*" data-file style="max-width:190px"></label>
      <button class="kecil bahaya" data-hapus>Hapus</button></div>
    <div class="grid3"><label class="blok">Nama<input data-f="nama"></label><label class="blok">Peran<select data-f="peran"><option value="utama">utama</option><option value="pendukung">pendukung</option><option value="tamu">tamu</option></select></label><label class="blok">Hubungan<input data-f="hubungan"></label></div>
    <label class="blok">Tampilan (kunci visual)<textarea data-f="tampilan" rows="2"></textarea></label>
    <div class="grid3"><label class="blok">Sifat<textarea data-f="sifat" rows="2"></textarea></label><label class="blok">Gaya bicara<textarea data-f="gaya_bicara" rows="2"></textarea></label><label class="blok">Kebiasaan khas<textarea data-f="kebiasaan" rows="2"></textarea></label></div></div>`).join('');
  dt.querySelectorAll('[data-t]').forEach(async kartu => {
    const id = kartu.dataset.t, t = k.tokoh[id];
    kartu.querySelectorAll('[data-f]').forEach(e => {
      const f = e.dataset.f; if (e.type === 'checkbox') e.checked = t[f] !== false; else e.value = t[f] || '';
      e.addEventListener(e.type === 'checkbox' || e.tagName === 'SELECT' ? 'change' : 'input', () => { t[f] = e.type === 'checkbox' ? e.checked : e.value; simpanNanti(); });
    });
    kartu.querySelector('[data-hapus]').onclick = async () => {
      if (EPS.some(e => tokohEpisode(SR, e.naskah).includes(id))) { if (!confirm(`${t.nama} dipakai di episode yang sudah ada. Lebih aman matikan "aktif". Tetap hapus?`)) return; }
      else if (!confirm(`Hapus tokoh ${t.nama}?`)) return;
      delete k.tokoh[id]; await idbHapus(kAcuan(id)); await simpanSeri(); tSeri();
    };
    kartu.querySelector('[data-file]').onchange = async e => { const f = e.target.files[0]; if (!f) return; await simpanGambar(kAcuan(id), f, 1200); t.acuan = true; await simpanSeri(); tSeri(); };
    const u = await urlGambar(kAcuan(id)); if (u) { const im = kartu.querySelector('[data-acuan]'); im.src = u; im.style.display = ''; }
  });
  $('tokohBaru').onclick = async () => {
    const nama = prompt('Nama tokoh baru:'); if (!nama) return;
    let id = slug(nama).replace(/-/g, '_') || 'tokoh'; while (k.tokoh[id]) id += '_2';
    k.tokoh[id] = { nama, peran: 'pendukung', tampilan: '', sifat: '', gaya_bicara: '', kebiasaan: '', hubungan: '', bicara: true, aktif: true };
    await simpanSeri(); tSeri();
  };
}

/* ======================= 💡 Ide ======================= */
function tIde() {
  const w = $('ideIsi'); if (butuhEp(w, 'Belum ada episode di seri ini. Buat episode pertama untuk mulai mencari ide.')) return;
  const g = GENRE[genreVol(EP)];
  w.innerHTML = `
  <div class="kartu"><div class="grid3">
    <label class="blok">Volume (genre)<select id="ideVol">${SR.volume.map(v => `<option value="${v.id}"${v.id === EP.volId ? ' selected' : ''}>Vol ${v.no} · ${GENRE[v.genre]?.ikon || ''} ${GENRE[v.genre]?.nama || v.genre}${v.judul ? ' · ' + esc(v.judul) : ''}</option>`).join('')}</select></label>
    <label class="blok">Nomor episode<input type="number" min="1" data-b="no"></label>
    <div class="ket" style="align-self:end">${g.ikon} ${esc(g.ciri)}</div></div></div>
  <div class="kartu"><h4>Latar episode <span class="ket">(boleh kosong = dunia tetap seri; boleh di kota lain, luar negeri, atau landmark mana saja)</span></h4>
    <div class="grid4"><label class="blok">Tempat spesifik<input data-b="latar.lokasi" placeholder="mis. kafe rooftop, stasiun, pasar malam"></label><label class="blok">Landmark<input data-b="latar.landmark" placeholder="mis. Jembatan Mahakam, Shibuya Crossing"></label>
      <label class="blok">Kota<input data-b="latar.kota"></label><label class="blok">Negara<input data-b="latar.negara"></label></div>
    <div class="grid3"><label class="blok">Waktu<input data-b="latar.waktu" placeholder="mis. tengah malam, subuh, akhir bulan"></label><label class="blok">Cuaca<input data-b="latar.cuaca" placeholder="mis. hujan deras, salju tipis"></label><label class="blok">Suasana<input data-b="latar.suasana" placeholder="mis. ramai turis, sepi mencekam"></label></div>
    <label class="blok">Detail khas yang wajib tampil<input data-b="latar.detail" placeholder="mis. lampion merah, mesin minuman, perahu ketinting"></label></div>
  <div class="kartu"><h4>Isu viral <span class="ket">(opsional; diolah jadi parodi aman, tanpa menyerang orang sungguhan atau memakai tragedi)</span></h4>
    <input data-b="isu" style="width:100%;box-sizing:border-box" placeholder="tempel topik yang lagi ramai, mis. tren 'beli satu dapat jodoh' di toko oranye">
    <label class="blok">Catatan untuk AI (opsional)<input data-b="catatan" placeholder="mis. tonjolkan Bu Tagih, jangan di dapur lagi"></label></div>
  <div class="kartu"><h4>📅 Momen 2 minggu ke depan</h4><div id="momenIsi" class="bar"></div>
    <label class="blok">Momen untuk episode ini (opsional)<input data-b="momen" placeholder="mis. Gajian tanggal 25 (2026-12-25)"></label></div>
  <div class="kartu"><h4>🔥 Riset viral <span class="ket">(Gemini atau ChatGPT mencari di internet; topik tanpa sumber atau lebih dari 14 hari ditolak)</span></h4>
    <div class="bar"><button id="btnPRiset">Salin prompt riset viral</button><span id="infoRiset" class="ket">Tempel di Gemini atau ChatGPT yang bisa mencari web.</span></div>
    <textarea id="jsonRiset" rows="3" placeholder="Tempel jawaban riset (blok kode JSON) di sini"></textarea>
    <div class="bar"><button id="btnMasukRiset">Simpan topik</button><span id="infoRiset2" class="ket"></span></div>
    <div id="daftarViral"></div></div>
  <div class="kartu"><h4>🎲 Kombinasi wajib untuk 3 ide <span class="ket">(topik viral × latar × jenis kejutan × tokoh fokus, tidak sama dengan 5 episode terakhir)</span></h4>
    <div id="komboIsi"></div><button id="btnUndi">🎲 Undi ulang kombinasi</button></div>
  <div class="bar"><button class="utama" id="btnPIde">1. Salin prompt 3 ide</button><span id="infoIde" class="ket"></span></div>
  <textarea id="jsonIde" rows="5" placeholder="2. Tempel jawaban AI di sini (blok kode JSON, dengan atau tanpa tanda \`\`\`)"></textarea>
  <div class="bar"><button id="btnMasukIde">Masukkan ide</button><span id="infoIde2" class="ket"></span></div>
  <div id="kartuIde" class="grid3"></div>`;
  ikat(w, EP, j => { if (j === 'no') { EP.no = +EP.no || 1; isiBar(); } simpanNanti(); });
  $('ideVol').onchange = () => { EP.volId = $('ideVol').value; simpanEps(); segar(); };
  $('btnPIde').onclick = () => {
    if (EPS.some(e => e !== EP && e.no === EP.no)) return alert(`Nomor episode ${EP.no} sudah dipakai. Ganti nomornya dulu.`);
    if (!(EP.kombo || []).length) undi();
    salin(promptIde({ seri: SR, ep: EP, arsip: arsip(EP) }), $('infoIde'));
  };
  // momen
  const mm = momenMendatang(tgl());
  $('momenIsi').innerHTML = mm.length ? mm.map((m, i) => `<button class="kecil" data-momen="${i}">${esc(m.nama)} · ${m.tanggal}${m.lagi ? ` (${m.lagi} hari lagi)` : ' (hari ini)'}</button>`).join('') : '<span class="ket">Tidak ada momen besar dalam 2 minggu.</span>';
  $('momenIsi').querySelectorAll('[data-momen]').forEach(b => b.onclick = () => { const m = mm[+b.dataset.momen]; EP.momen = `${m.nama} (${m.tanggal})`; w.querySelector('[data-b="momen"]').value = EP.momen; simpanEps(); });
  // riset viral
  $('btnPRiset').onclick = () => salin(promptRisetViral({ seri: SR, tanggal: tgl() }), $('infoRiset'));
  $('btnMasukRiset').onclick = async () => {
    try {
      const r = periksaRiset(bacaJson($('jsonRiset').value), tgl());
      SR.viral ||= []; const ada = new Set(SR.viral.map(v => v.judul.toLowerCase()));
      r.terima.forEach(v => { if (!ada.has(v.judul.toLowerCase())) SR.viral.unshift(v); });
      SR.viral = SR.viral.filter(v => selisihHari(v.tanggal, tgl()) <= 60).slice(0, 80);
      await simpanSeri(); $('jsonRiset').value = '';
      $('infoRiset2').innerHTML = `${r.terima.length} topik disimpan.${r.tolak.length ? ` <span style="color:#9C1C1C">Ditolak ${r.tolak.length}: ${esc(r.tolak.join(' · '))}</span>` : ''}`;
      undi(); gambarViral();
    } catch (e) { $('infoRiset2').innerHTML = `<span style="color:#9C1C1C">${esc(e.message)}</span>`; }
  };
  $('btnUndi').onclick = () => undi();
  gambarViral(); gambarKombo();
  $('btnMasukIde').onclick = () => {
    try {
      const r = periksaIde(bacaJson($('jsonIde').value), SR);
      EP.ide = r.ide; simpanEps(); $('jsonIde').value = '';
      $('infoIde2').textContent = r.masalah.length ? r.masalah.map(m => (m.lokasi ? m.lokasi + ': ' : '') + m.pesan).join(' · ') : `${r.ide.length} ide masuk. Pilih satu.`;
      gambarIde();
    } catch (e) { $('infoIde2').innerHTML = `<span style="color:#9C1C1C">${esc(e.message)}</span>`; }
  };
  gambarIde();
}
function undi() { EP.kombo = undiKombinasi({ seri: SR, eps: EPS, ep: EP, viral: SR.viral || [], tanggal: tgl() }); simpanEps(); gambarKombo(); }
function gambarViral() {
  const w = $('daftarViral'); if (!w) return;
  const semua = SR.viral || [], segar = new Set(viralSegar(semua, tgl()));
  w.innerHTML = semua.length ? semua.map((v, i) => `<div class="halRingkas" style="${segar.has(v) ? '' : 'opacity:.5'}"><b>${esc(v.judul)}</b> <span class="ket">${esc(v.platform)} · ${v.tanggal} · ${segar.has(v) ? selisihHari(v.tanggal, tgl()) + ' hari lalu' : 'basi, tidak diundi'}</span> <button class="kecil bahaya" data-hv="${i}">✕</button><br>${esc(v.ringkas)}${v.sudut_cerita ? `<br><span class="ket">Sudut cerita: ${esc(v.sudut_cerita)}</span>` : ''}<br><a class="ket" href="${esc(v.sumber)}" target="_blank" rel="noopener noreferrer">sumber</a></div>`).join('') : '<p class="ket">Belum ada topik. Tanpa riset, kombinasi memakai keseharian yang relatable.</p>';
  w.querySelectorAll('[data-hv]').forEach(b => b.onclick = async () => { SR.viral.splice(+b.dataset.hv, 1); await simpanSeri(); gambarViral(); });
}
function gambarKombo() {
  const w = $('komboIsi'); if (!w) return;
  w.innerHTML = (EP.kombo || []).length ? `<div class="grid3">${EP.kombo.map(k => `<div class="ide${EP.komboDipilih?.huruf === k.huruf && EP.ideDipilih ? ' pilih' : ''}"><h4>Kombinasi ${k.huruf}</h4><p><b>Viral:</b> ${k.viral ? esc(k.viral) : '<span class="ket">keseharian</span>'}</p><p><b>Latar:</b> ${esc(k.latar)}</p><p><b>Kejutan:</b> ${esc(k.kejutan)}</p><p><b>Tokoh fokus:</b> ${esc(SR.kitab.tokoh[k.tokoh]?.nama || k.tokoh)}</p></div>`).join('')}</div>` : '<p class="ket">Belum diundi. Kombinasi diundi otomatis saat menyalin prompt ide.</p>';
}
function gambarIde() {
  const w = $('kartuIde'); if (!w) return;
  w.innerHTML = (EP.ide || []).map((x, i) => {
    const pilih = EP.ideDipilih && EP.ideDipilih.judul === x.judul;
    return `<div class="ide${pilih ? ' pilih' : ''}"><h4>${i + 1}. ${esc(x.judul)}</h4>
      <p class="hook">❓ ${esc(x.hook_sampul)}</p><p>${esc(x.logline)}</p>
      <p><b>Kilas depan:</b> ${esc(x.kilas_depan)}</p><p><b>Lokasi:</b> ${esc(x.lokasi)}</p>
      <p><b>Tokoh:</b> ${x.tokoh.map(id => esc(SR.kitab.tokoh[id]?.nama || id)).join(', ')}${x.figuran.length ? ' + ' + x.figuran.map(f => esc(f.nama)).join(', ') : ''}</p>
      ${x.kaitan_viral ? `<p><b>Viral:</b> ${esc(x.kaitan_viral)}</p>` : ''}
      <details><summary class="ket">Twist (bocoran)</summary><p>${esc(x.twist)}</p>${x.petunjuk.length ? `<p><b>Petunjuk:</b> ${x.petunjuk.map(esc).join(' · ')}</p>` : ''}</details>
      <p class="ket">${esc(x.kenapa_betah)}</p>
      <button class="${pilih ? '' : 'utama'}" data-pilih="${i}">${pilih ? '✓ Terpilih' : 'Pilih ide ini'}</button></div>`;
  }).join('');
  w.querySelectorAll('[data-pilih]').forEach(b => b.onclick = async () => {
    const x = EP.ide[+b.dataset.pilih];
    if (EP.naskah && !confirm('Episode ini sudah punya naskah. Ganti ide akan menghapus naskah dan tata balon (gambar tetap). Lanjut?')) return;
    if (EP.naskah) { EP.naskah = null; EP.items = {}; }
    EP.ideDipilih = x; EP.komboDipilih = (EP.kombo || []).find(k => k.huruf === String(x.kombinasi || '').trim().toUpperCase()) || (EP.kombo || [])[+b.dataset.pilih] || null; await simpanEps(); isiBar(); gambarIde(); msg('Ide dipilih. Lanjut ke 📝 Naskah.');
  });
}

/* ======================= 📝 Naskah ======================= */
function tNaskah() {
  const w = $('naskahIsi'); if (butuhEp(w)) return;
  const ide = EP.ideDipilih, g = GENRE[genreVol(EP)];
  w.innerHTML = `
  <div class="kartu">${ide ? `<b>Ide terpilih:</b> ${esc(ide.judul)} <span class="ket">· ${g.ikon} ${g.nama}</span><br><span class="ket">❓ ${esc(ide.hook_sampul)}</span>` : '<b>Belum ada ide terpilih.</b> <span class="ket">Pilih ide di 💡 Ide, atau muat contoh naskah untuk mencoba alur rakit.</span>'}</div>
  <div class="bar"><button class="utama" id="btnPNaskah"${ide ? '' : ' disabled'}>1. Salin prompt naskah</button><span id="infoN" class="ket">Tempel di percakapan AI yang sama dengan tahap ide.</span></div>
  <div class="bar"><button class="utama" id="btnPEditor"${ide || EP.naskah ? '' : ' disabled'}>2. Salin prompt editor kejam</button><span id="infoEd" class="ket">Kirim setelah AI selesai menulis naskah. AI menilai naskahnya dengan 8 kriteria dan menulis ulang halaman yang nilainya di bawah 8.</span></div>
  <textarea id="jsonNaskah" rows="7" placeholder="3. Tempel jawaban AI setelah editor kejam (blok kode JSON, dengan atau tanpa tanda \`\`\`)"></textarea>
  <div class="bar"><button class="utama" id="btnPeriksa">4. Periksa naskah</button>${!EP.naskah ? '<button id="btnContoh">Muat contoh naskah (misteri KTT)</button>' : '<button id="btnEditJson">Ubah naskah tersimpan (JSON)</button>'}</div>
  <div id="hasilN"></div><div id="naskahSimpan"></div>`;
  $('btnPNaskah').onclick = () => salin(promptNaskah({ seri: SR, ep: EP, arsip: arsip(EP) }), $('infoN'));
  $('btnPEditor').onclick = () => salin(promptEditor({ ep: EP }), $('infoEd'));
  $('btnPeriksa').onclick = () => periksa($('jsonNaskah').value);
  if ($('btnContoh')) $('btnContoh').onclick = () => {
    if (SR.mode !== 'ktt') return alert('Contoh naskah memakai tokoh Kos Tanggal Tua. Pilih seri Kos Tanggal Tua dulu.');
    const c = JSON.parse(JSON.stringify(CONTOH_NASKAH)); c.nomor = EP.no; c.genre = genreVol(EP); $('jsonNaskah').value = JSON.stringify(c, null, 1); periksa($('jsonNaskah').value);
  };
  if ($('btnEditJson')) $('btnEditJson').onclick = () => { $('jsonNaskah').value = JSON.stringify(EP.naskah, null, 1); $('jsonNaskah').focus(); };
  gambarHasil(); gambarNaskahSimpan();
}
function periksa(raw) {
  try { draf = bacaJson(raw); } catch (e) { hasilPeriksa = { gagal: e.message }; draf = null; gambarHasil(); return; }
  hasilPeriksa = periksaNaskah(draf, { seri: SR, ep: EP, arsip: arsip(EP), genre: genreVol(EP) }); gambarHasil();
}
function gambarHasil() {
  const w = $('hasilN'); if (!w) return;
  if (!hasilPeriksa) { w.innerHTML = ''; return; }
  if (hasilPeriksa.gagal) { w.innerHTML = `<div class="kartu" style="background:#FBE5E1">${esc(hasilPeriksa.gagal)}</div>`; return; }
  const m = hasilPeriksa.masalah, err = m.filter(x => x.tingkat === 'error'), per = m.filter(x => x.tingkat === 'peringatan');
  w.innerHTML = `<div class="kartu"><h4>${err.length ? `❌ ${err.length} masalah wajib diperbaiki` : '✅ Lolos pemeriksaan'}${per.length ? ` · ${per.length} saran` : ''}</h4>
    <ul class="masalah">${m.map(x => `<li class="${x.tingkat}">${x.lokasi ? `<b>${esc(x.lokasi)}:</b> ` : ''}${esc(x.pesan)}</li>`).join('')}</ul>
    <h4>Uji daya pikat</h4><ul class="uji">${hasilPeriksa.uji.map(u => `<li>${u.ok ? '✅' : '⚠️'} ${esc(u.teks)}</li>`).join('')}</ul>
    <p class="ket">${hasilPeriksa.statistik.panel} panel · ${hasilPeriksa.statistik.kata} kata dialog · ${hasilPeriksa.statistik.shot} jenis shot</p>
    <div class="bar">${err.length || per.length ? `<button class="utama" id="btnPerbaiki">Salin prompt perbaikan</button><label><input type="checkbox" id="ikutSaran"${err.length ? '' : ' checked'}> sertakan saran kuning</label>` : ''}
      ${err.length ? '<span class="ket">Tempel prompt perbaikan di percakapan AI yang sama, lalu periksa ulang jawabannya.</span>' : `<button class="utama" id="btnSimpanN">✓ Simpan naskah ini</button>`}</div></div>`;
  if ($('btnPerbaiki')) $('btnPerbaiki').onclick = () => salin(promptPerbaikan(m.filter(x => x.tingkat === 'error' || ($('ikutSaran').checked && x.tingkat === 'peringatan')), EP));
  if ($('btnSimpanN')) $('btnSimpanN').onclick = async () => {
    if (EP.naskah && Object.keys(EP.items || {}).length && !confirm('Naskah baru akan membangun ulang semua balon. Gambar yang sudah diunggah tetap. Lanjut?')) return;
    EP.naskah = draf; EP.items = {}; EP.manual = {}; EP.versiTata = 3; EP.teaser = undefined; EP.caption = undefined; EP.komentar = undefined;
    if (!EP.ideDipilih) EP.ideDipilih = { judul: draf.judul, hook_sampul: draf.hook_sampul };
    await simpanEps(); hasilPeriksa = null; $('jsonNaskah').value = ''; isiBar(); tNaskah(); msg('Naskah tersimpan. Lanjut ke 🖼️ Gambar.');
  };
}
function gambarNaskahSimpan() {
  const w = $('naskahSimpan'), n = EP.naskah; if (!w || !n) return;
  const nama = id => SR.kitab.tokoh[id]?.nama || (n.figuran || []).find(f => f.id === id)?.nama || id;
  w.innerHTML = `<div class="kartu"><h4>Naskah tersimpan: ${esc(n.judul)}</h4><p class="ket">❓ ${esc(n.hook_sampul)} · ${esc(n.ringkasan)}</p>
    ${n.halaman.map(h => `<div class="halRingkas"><b>Hal ${h.no} · ${PERAN[h.no].nama}</b>${h.no > 1 ? ` <span class="ket">${TATA[tataHalaman(h)].nama}</span>` : ''}<br>
      ${h.no === 1 ? esc(h.gambar) : (h.panel || []).map((p, i) => `<span class="ket">P${i + 1} ${esc(p.shot)}:</span> ${esc(p.aksi)}${(p.dialog || []).map(d => `<br>&nbsp;&nbsp;<b>${esc(nama(d.oleh))}</b>${d.jenis !== 'bicara' ? ` (${d.jenis})` : ''}: ${esc(d.teks)}`).join('')}`).join('<br>')}
      ${h.hook_akhir ? `<br><span class="ket">↪ ${esc(h.hook_akhir)}</span>` : ''}</div>`).join('')}
    ${n.alur ? `<p class="ket"><b>Tujuan:</b> ${esc(n.alur.tujuan)} · <b>Tenggat:</b> ${esc(n.alur.tenggat)} · <b>Pembalikan:</b> ${esc(n.alur.pembalikan?.isi)} · <b>Solusi palsu:</b> ${esc(n.alur.solusi_palsu?.isi)}</p>` : ''}
    ${n.penilaian?.kriteria ? `<p class="ket"><b>Nilai editor kejam:</b> ${Object.entries(n.penilaian.kriteria).map(([k, v]) => `${esc(k)} ${esc(v)}`).join(' · ')}</p>` : ''}
    ${n.solusi?.jawaban ? `<details><summary class="ket">Jawaban / twist</summary><p>${esc(n.solusi.jawaban)}</p></details>` : ''}</div>`;
}

/* ======================= 🖼️ Gambar ======================= */
async function tGambar() {
  const w = $('gambarIsi'); if (butuhEp(w)) return;
  if (!EP.naskah) { w.innerHTML = '<div class="kartu">Simpan naskah dulu di 📝 Naskah. Prompt gambar dibangun dari naskah.</div>'; return; }
  const acuan = acuanTokoh(SR, EP.naskah);
  w.innerHTML = `
  <div class="kartu"><ol style="margin:0;padding-left:20px;line-height:1.7">
    <li>Buka <b>percakapan baru</b> di Gemini khusus episode ini.</li>
    <li>Lampirkan gambar acuan di bawah, lalu kirim <b>prompt pembuka</b>. Tunggu Gemini membalas "Siap".</li>
    <li>Kirim prompt halaman satu per satu (1 sampai ${HAL_AI}). Bila tokoh berubah wajah atau ada tulisan, minta ulang: "Ulangi halaman ini, tokoh sama persis dengan acuan, tanpa tulisan apa pun."</li>
    <li>Unggah tiap hasil ke barisnya, atau seret semua sekaligus ke kotak di bawah (nama berkas berisi angka halaman, mis. <code>03.png</code>, otomatis cocok).</li></ol>
    <div class="bar" id="lampiran"><b>Lampirkan:</b></div>
    <div class="bar"><button class="utama" id="btnPembuka">Salin prompt pembuka</button><span id="infoG" class="ket"></span></div></div>
  <div class="zona" id="zonaG">Seret banyak gambar ke sini, atau klik untuk memilih<input type="file" id="fileG" accept="image/*" multiple hidden></div>
  <div id="barisG"></div>`;
  const lamp = $('lampiran');
  if (SR.lineup) { const u = await urlGambar(kLineup()); lamp.insertAdjacentHTML('beforeend', `<a href="${u}" download="lineup-${slug(SR.nama)}.jpg" title="Unduh"><img class="acuan" src="${u}"></a><span class="ket">line up</span>`); }
  for (const id of acuan) { const u = SR.kitab.tokoh[id].acuan ? await urlGambar(kAcuan(id)) : ''; lamp.insertAdjacentHTML('beforeend', u ? `<a href="${u}" download="acuan-${id}.jpg" title="Unduh"><img class="acuan" src="${u}"></a><span class="ket">${esc(SR.kitab.tokoh[id].nama)}</span>` : `<span class="chip kurang">${esc(SR.kitab.tokoh[id].nama)}: acuan belum diunggah</span>`); }
  if (!SR.lineup && !acuan.some(id => SR.kitab.tokoh[id].acuan)) lamp.insertAdjacentHTML('beforeend', '<span class="ket">Belum ada gambar acuan di 📖 Seri. Tanpa acuan, wajah tokoh mudah berubah antarhalaman.</span>');
  $('btnPembuka').onclick = () => salin(promptPembukaGambar({ seri: SR, ep: EP }), $('infoG'));
  const zona = $('zonaG'), inp = $('fileG');
  zona.onclick = () => inp.click(); inp.onchange = () => terimaBanyak([...inp.files]);
  zona.ondragover = e => { e.preventDefault(); zona.classList.add('aktif'); }; zona.ondragleave = () => zona.classList.remove('aktif');
  zona.ondrop = e => { e.preventDefault(); zona.classList.remove('aktif'); terimaBanyak([...e.dataTransfer.files].filter(f => f.type.startsWith('image/'))); };
  const rb = $('barisG');
  for (let no = 1; no <= HAL_AI; no++) {
    const u = EP.adaGambar?.[no] ? await urlGambar(kImg(EP, no)) : '';
    const d = document.createElement('div'); d.className = 'barisGbr';
    const h = EP.naskah.halaman.find(x => +x.no === no);
    d.innerHTML = `${u ? `<img src="${u}">` : '<div class="kosong">belum ada</div>'}<div><b>Halaman ${no}</b> · ${PERAN[no].nama}${no > 1 ? ` <span class="ket">(${TATA[tataHalaman(h)].nama})</span>` : ''}
      <div class="bar"><button class="kecil utama" data-p>Salin prompt hal ${no}</button><label class="kecil">Unggah <input type="file" accept="image/*" data-f style="max-width:180px"></label>
      <label class="ket">Pas <select data-fit><option value="penuh">penuh (potong tepi)</option><option value="utuh">utuh (tanpa potong)</option></select></label>${u ? '<button class="kecil bahaya" data-h>Hapus</button>' : ''}</div></div>`;
    d.querySelector('[data-p]').onclick = () => salin(promptHalaman({ seri: SR, ep: EP, no }));
    d.querySelector('[data-f]').onchange = async e => { const f = e.target.files[0]; if (f) { await pasangGambar(no, f); tGambar(); } };
    const fit = d.querySelector('[data-fit]'); fit.value = EP.fit?.[no] || 'penuh'; fit.onchange = () => { (EP.fit ||= {})[no] = fit.value; if (!EP.manual?.[no] && EP.items) delete EP.items[no]; simpanEps(); };
    if (u) d.querySelector('[data-h]').onclick = async () => { await idbHapus(kImg(EP, no)); CACHE.delete(kImg(EP, no)); lupakanPeta(no); EP.adaGambar[no] = false; await simpanEps(); isiBar(); tGambar(); };
    rb.appendChild(d);
  }
}
async function pasangGambar(no, f) { await simpanGambar(kImg(EP, no), f); lupakanPeta(no); (EP.adaGambar ||= {})[no] = true; if (!EP.manual?.[no] && EP.items) { delete EP.items[no]; if (no === 1) delete EP.items[12]; } await simpanEps(); isiBar(); }
async function terimaBanyak(files) {
  if (!files.length) return;
  files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  const pakai = new Set(), tanpa = [];
  for (const f of files) { const m = /(\d{1,2})(?!.*\d)/.exec(f.name.replace(/\.[^.]+$/, '')); const no = m ? +m[1] : 0; if (no >= 1 && no <= HAL_AI && !pakai.has(no)) { pakai.add(no); await pasangGambar(no, f); } else tanpa.push(f); }
  for (const f of tanpa) { let no = 1; while (no <= HAL_AI && (pakai.has(no) || EP.adaGambar?.[no])) no++; if (no > HAL_AI) break; pakai.add(no); await pasangGambar(no, f); }
  msg(`${pakai.size} gambar dipasang.`); tGambar();
}

/* ======================= 💬 Rakit ======================= */
const totalEp = () => totalSlide(SR);
/* v1.1: tata balon membaca gambar halaman (area kosong, wajah, garis panel) */
const PETA = new Map(), GALAT = new Map();
async function petaUntuk(no) {
  if (no > HAL_AI || !EP.adaGambar?.[no]) return null;
  const k = kImg(EP, no) + '|' + (EP.fit?.[no] || 'penuh'); if (PETA.has(k)) return PETA.get(k);
  const img = await ambilGambar(kImg(EP, no)); if (!img) return null;
  const c = new OffscreenCanvas(W, H), ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); pasGambar(ctx, img, EP.fit?.[no] || 'penuh');
  const h = EP.naskah?.halaman?.find(x => +x.no === +no);
  const ids = new Set([...(h?.tokoh || []).map(t => t.id), ...(h?.panel || []).flatMap(p => (p.tokoh || []).map(t => t.id))].map(String));
  const p = bacaPeta(ctx.getImageData(0, 0, W, H), warnaKhas(SR, [...ids])); PETA.set(k, p); return p;
}
const lupakanPeta = no => { for (const k of [...PETA.keys()]) if (k.startsWith(kImg(EP, no) + '|')) PETA.delete(k); };
async function pastikanItem(no) {
  EP.items ||= {};
  if (!EP.items[no]) {
    // satu halaman gagal tidak boleh menghentikan halaman lain: coba tanpa baca gambar, lalu tanpa balon
    let items;
    try { items = bangunItem(KANVAS_UKUR, { seri: SR, ep: EP, no, peta: await petaUntuk(no), lindung: EP.lindung?.[no] || [] }); }
    catch (e) { console.error('Tata otomatis halaman', no, e); try { items = bangunItem(KANVAS_UKUR, { seri: SR, ep: EP, no, lindung: EP.lindung?.[no] || [] }); } catch (e2) { console.error(e2); items = []; GALAT.set(no, e2.message); } }
    EP.items[no] = items; simpanNanti();
  }
  return EP.items[no];
}
const gambarUntuk = async no => (no === 12 ? (EP.adaGambar?.[1] ? ambilGambar(kImg(EP, 1)) : null) : (EP.adaGambar?.[no] ? ambilGambar(kImg(EP, no)) : null));
async function renderKe(ctx, no, opsi = {}) { const items = await pastikanItem(no); gambarHalaman(ctx, { seri: SR, ep: EP, no, gambar: await gambarUntuk(no), items, total: totalEp(), ...opsi }); }
function cekRakit() {
  const out = [];
  for (let no = 1; no <= HAL_AI; no++) if (!EP.adaGambar?.[no]) out.push(`Halaman ${no} belum ada gambar.`);
  for (let no = 1; no <= totalEp(); no++) (EP.items?.[no] || []).forEach(it => { if (['bicara', 'teriak', 'bisik', 'pikir'].includes(it.jenis) && (it.uk || 40) < minUk(SR)) out.push(`Halaman ${no}: balon "${it.teks.slice(0, 24)}…" hurufnya terlalu kecil untuk HP.`); });
  return out;
}
let VERSI_LIHAT = 'carousel';
async function tRakit() {
  const w = $('rakitIsi'); if (butuhEp(w)) return;
  if (!EP.naskah) { w.innerHTML = '<div class="kartu">Simpan naskah dulu di 📝 Naskah.</div>'; return; }
  const cek = cekRakit();
  w.innerHTML = `<p class="ket">Balon, keterangan, SFX, judul sampul, dan ajakan ditempel otomatis dari naskah. Klik slide untuk menggeser balon, memindah ujung ekor ke mulut tokoh, atau mengubah teks.</p>
    ${cek.length ? `<div class="kartu" style="background:#FCF1DC">${cek.map(esc).join('<br>')}</div>` : ''}
    ${(EP.versiTata || 0) < 3 && Object.keys(EP.items || {}).length ? '<div class="kartu" style="background:#EEF4F4">Balon episode ini masih memakai tata versi lama. Tekan <b>Atur ulang otomatis semua</b> supaya balon membaca gambar: mencari area kosong, menghindari wajah, dan tidak bertumpuk.</div>' : ''}
    <div class="bar"><button id="btnBangunUlang" class="utama">Atur ulang otomatis semua (baca gambar)</button><span class="ket">Slide yang sudah digeser manual ikut diatur ulang.</span>
      <label style="margin-left:auto">Lihat versi <select id="rakitVersi"><option value="carousel">carousel (dengan ajakan)</option><option value="bersih">bersih (flipbook, PDF)</option></select></label></div><div class="gridSlide" id="gridS"></div>`;
  $('rakitVersi').value = VERSI_LIHAT; $('rakitVersi').onchange = () => { VERSI_LIHAT = $('rakitVersi').value; tRakit(); };
  $('btnBangunUlang').onclick = () => { if (Object.keys(EP.manual || {}).length && !confirm('Geseran manual di episode ini akan diganti tata otomatis. Lanjut?')) return; EP.items = {}; EP.manual = {}; EP.versiTata = 3; simpanEps(); tRakit(); };
  const g = $('gridS'); GALAT.clear();
  const kartu = [];
  for (let no = 1; no <= totalEp(); no++) {
    const d = document.createElement('div'); d.className = 'slide';
    d.innerHTML = `<canvas width="${W}" height="${H}"></canvas><div class="k"><span>${no}. ${PERAN[no].nama}</span><span data-st>${no === 12 ? '' : EP.adaGambar?.[no] ? '🖼️' : '⬜'}</span></div>`;
    g.appendChild(d); const c = d.querySelector('canvas'); c.onclick = () => bukaEditor(no); kartu.push([no, c, d]);
  }
  for (const [no, c, d] of kartu) {
    if (VERSI_LIHAT === 'bersih' && no > HAL_AI) { d.remove(); continue; }
    try { await renderKe(c.getContext('2d'), no, { untukEkspor: true, bersih: VERSI_LIHAT === 'bersih' }); }
    catch (e) {
      console.error('Slide', no, e);
      const x = c.getContext('2d'); x.fillStyle = '#FBE5E1'; x.fillRect(0, 0, W, H); x.fillStyle = '#9C1C1C'; x.font = '800 44px "Nunito", sans-serif'; x.textAlign = 'center';
      x.fillText(`Slide ${no} gagal digambar`, W / 2, H / 2 - 30); x.font = '600 30px "Nunito", sans-serif'; x.fillText(String(e.message || e).slice(0, 60), W / 2, H / 2 + 30);
      d.querySelector('[data-st]').textContent = '⚠️';
    }
    if (GALAT.has(no)) d.querySelector('[data-st]').textContent = '⚠️ balon';
  }
}

/* editor */
const ED = { no: 1, pilih: null, seret: null };
async function bukaEditor(no) { ED.no = no; ED.pilih = null; $('editor').showModal(); try { await gambarEd(); } catch (e) { console.error(e); msg('Slide ' + no + ' gagal digambar: ' + e.message); } alatEd(); }
let rafEd = 0;
async function gambarEd() { const c = $('kanvasEd'); ED.gbr = await gambarUntuk(ED.no); const items = await pastikanItem(ED.no); gambarHalaman(c.getContext('2d'), { seri: SR, ep: EP, no: ED.no, gambar: ED.gbr, items, total: totalEp(), pilih: ED.pilih, lindung: lindungEd() }); }
const lindungEd = () => [...(EP.lindung?.[ED.no] || []), ...(ED.kotakBaru ? [ED.kotakBaru] : [])];
const gambarEdCepat = () => { cancelAnimationFrame(rafEd); rafEd = requestAnimationFrame(() => gambarHalaman($('kanvasEd').getContext('2d'), { seri: SR, ep: EP, no: ED.no, gambar: ED.gbr, items: EP.items[ED.no], total: totalEp(), pilih: ED.pilih, lindung: lindungEd() })); };
const titikKanvas = e => { const r = $('kanvasEd').getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
const kv = $('kanvasEd');
kv.onpointerdown = e => {
  const p = titikKanvas(e), items = EP.items[ED.no] || [];
  if (ED.mode === 'tandai') { ED.kotakBaru = { x: p.x, y: p.y, w: 0, h: 0, x0: p.x, y0: p.y }; kv.setPointerCapture(e.pointerId); return; }
  const hit = kenaItem(KANVAS_UKUR, items, SR, p.x, p.y, ED.pilih, Math.max(34, 24 * W / kv.getBoundingClientRect().width)); // pegangan lebih besar di layar HP
  if (!hit) { ED.pilih = null; gambarEdCepat(); alatEd(); return; }
  ED.pilih = hit.item.id; ED.seret = { bagian: hit.bagian, dx: p.x - hit.item.x, dy: p.y - hit.item.y, item: hit.item };
  kv.setPointerCapture(e.pointerId); gambarEdCepat(); alatEd();
};
kv.onpointermove = e => {
  if (ED.kotakBaru) { const p = titikKanvas(e), k = ED.kotakBaru; k.x = Math.min(k.x0, p.x); k.y = Math.min(k.y0, p.y); k.w = Math.abs(p.x - k.x0); k.h = Math.abs(p.y - k.y0); gambarEdCepat(); return; }
  const s = ED.seret; if (!s) return; const p = titikKanvas(e), it = s.item;
  if (s.bagian === 'ekor') it.ekor = { x: Math.max(0, Math.min(W, p.x)), y: Math.max(0, Math.min(H, p.y)) };
  else if (s.bagian === 'lebar') it.w = Math.max(90, Math.min(W - it.x, p.x - it.x));
  else { const h = ukur(KANVAS_UKUR, it, SR).h; it.x = Math.max(-it.w * 0.3, Math.min(W - it.w * 0.7, p.x - s.dx)); it.y = Math.max(-h * 0.3, Math.min(H - h * 0.7, p.y - s.dy)); }
  gambarEdCepat();
};
kv.onpointerup = kv.onpointercancel = () => {
  if (ED.kotakBaru) { const k = ED.kotakBaru; ED.kotakBaru = null; if (k.w > 30 && k.h > 30) { ((EP.lindung ||= {})[ED.no] ||= []).push({ x: Math.round(k.x), y: Math.round(k.y), w: Math.round(k.w), h: Math.round(k.h) }); simpanEps(); } gambarEdCepat(); alatEd(); return; }
  if (ED.seret) { ED.seret = null; tandaiManual(); simpanNanti(simpanEps); if (ED.pilih) alatEd(); } };
function tandaiManual() { (EP.manual ||= {})[ED.no] = true; }
function ubahEd() { tandaiManual(); simpanNanti(simpanEps); gambarEdCepat(); }
document.addEventListener('keydown', e => {
  if (!$('editor').open || !ED.pilih || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
  const it = (EP.items[ED.no] || []).find(x => x.id === ED.pilih); if (!it) return;
  const langkah = e.shiftKey ? 10 : 2;
  if (e.key === 'Delete' || e.key === 'Backspace') { EP.items[ED.no] = EP.items[ED.no].filter(x => x !== it); ED.pilih = null; }
  else if (e.key.startsWith('Arrow')) { it.x += e.key === 'ArrowLeft' ? -langkah : e.key === 'ArrowRight' ? langkah : 0; it.y += e.key === 'ArrowUp' ? -langkah : e.key === 'ArrowDown' ? langkah : 0; }
  else return;
  e.preventDefault(); ubahEd(); alatEd();
});
const NAMA_JENIS = { bicara: 'Balon bicara', teriak: 'Balon teriak', bisik: 'Balon bisik', pikir: 'Balon pikiran', keterangan: 'Keterangan', sfx: 'SFX', judul: 'Judul', hook: 'Kotak hook', label: 'Label', banner: 'Banner', teks: 'Teks' };
function alatEd() {
  const a = $('edAlat'), items = EP.items[ED.no] || [], it = items.find(x => x.id === ED.pilih);
  a.innerHTML = `<div class="bar" style="justify-content:space-between"><h3>Slide ${ED.no} · ${PERAN[ED.no].nama}</h3><button id="edTutup">Selesai ✕</button></div>
    <div class="bar"><button class="kecil" id="edPrev"${ED.no <= 1 ? ' disabled' : ''}>◀ Sebelumnya</button><button class="kecil" id="edNext"${ED.no >= totalEp() ? ' disabled' : ''}>Berikutnya ▶</button></div>
    <div class="bar"><b>Mode</b><button class="kecil${ED.mode !== 'tandai' ? ' utama' : ''}" id="edModeGeser">✋ Geser balon</button><button class="kecil${ED.mode === 'tandai' ? ' utama' : ''}" id="edModeTandai">🛡️ Tandai area penting</button></div>
    ${ED.mode === 'tandai' ? `<p class="ket">Tarik kotak di atas wajah atau benda penting. Balon otomatis tidak akan menutupinya. ${(EP.lindung?.[ED.no] || []).length} area ditandai di slide ini.</p>
      <div class="bar"><button class="kecil utama" id="edAturTanda">Atur ulang balon menghindari tanda</button><button class="kecil bahaya" id="edHapusTanda"${(EP.lindung?.[ED.no] || []).length ? '' : ' disabled'}>Hapus semua tanda</button></div>`
      : '<p class="ket">Geser untuk memindah. Bulatan biru = ujung ekor (taruh di dekat mulut tokoh). Batang biru di kanan = lebar balon. Tombol panah menggeser halus, Delete menghapus.</p>'}
    <div class="daftarItem">${items.map(x => `<div data-i="${x.id}" class="${x.id === ED.pilih ? 'on' : ''}">${NAMA_JENIS[x.jenis] || x.jenis}: ${esc(x.teks)}</div>`).join('') || '<div class="ket">Belum ada teks di slide ini.</div>'}</div>
    ${it ? `<div class="kartu"><label class="blok">Teks<textarea id="edTeks" rows="3">${esc(it.teks)}</textarea></label>
      <span id="edKata" class="ket"></span>
      <div class="grid2"><label class="blok">Jenis<select id="edJenis">${Object.entries(NAMA_JENIS).map(([k, v]) => `<option value="${k}"${k === it.jenis ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
        <label class="blok">Ukuran huruf <span id="edUkV">${it.uk || 40}</span><input type="range" id="edUk" min="22" max="140" value="${it.uk || 40}"></label></div>
      <label class="blok">Lebar <input type="range" id="edW" min="90" max="${W}" value="${Math.round(it.w)}"></label>
      ${it.jenis === 'sfx' ? `<label class="blok">Miring <input type="range" id="edRot" min="-30" max="30" value="${it.rot ?? -8}"></label>` : ''}
      <div class="bar"><button class="kecil utama" id="edLain">🔀 Cari tempat lain</button><button class="kecil" id="edKecil">A−</button><button class="kecil" id="edBesar">A＋</button>
        <label class="ket"><input type="checkbox" id="edSosmed"> hanya di versi carousel</label></div>
      <div class="bar"><button class="kecil" id="edEkor">${it.ekor ? 'Hapus ekor' : 'Tambah ekor'}</button><button class="kecil" id="edLebarPas">Lebar pas teks</button><button class="kecil" id="edDup">Gandakan</button><button class="kecil bahaya" id="edHapus">Hapus</button></div></div>` : ''}
    <div class="bar">${['bicara', 'teriak', 'pikir', 'keterangan', 'sfx', 'banner', 'teks'].map(j => `<button class="kecil" data-tambah="${j}">＋ ${NAMA_JENIS[j]}</button>`).join('')}</div>
    ${ED.no <= HAL_AI ? `<label class="ket">Gambar <select id="edFit"><option value="penuh">penuh (potong tepi)</option><option value="utuh">utuh</option></select></label>` : ''}
    <button id="edReset">Atur ulang slide ini dari naskah (menghindari area bertanda)</button>`;
  $('edTutup').onclick = () => { $('editor').close(); simpanEps(); if (tabAktif === 'rakit') tRakit(); };
  $('edPrev').onclick = async () => { ED.no--; ED.pilih = null; await gambarEd(); alatEd(); };
  $('edNext').onclick = async () => { ED.no++; ED.pilih = null; await gambarEd(); alatEd(); };
  a.querySelectorAll('[data-i]').forEach(d => d.onclick = () => { ED.pilih = d.dataset.i; gambarEdCepat(); alatEd(); });
  a.querySelectorAll('[data-tambah]').forEach(b => b.onclick = () => { const x = itemBaru(b.dataset.tambah, SR, 340, 300); x.w = lebarPas(KANVAS_UKUR, x, SR, 520); EP.items[ED.no].push(x); ED.pilih = x.id; ubahEd(); alatEd(); });
  if ($('edFit')) { $('edFit').value = EP.fit?.[ED.no] || 'penuh'; $('edFit').onchange = async () => { (EP.fit ||= {})[ED.no] = $('edFit').value; if (!EP.manual?.[ED.no]) { delete EP.items[ED.no]; await pastikanItem(ED.no); } simpanEps(); gambarEdCepat(); }; }
  $('edReset').onclick = async () => { if (!confirm('Ubahan di slide ini hilang dan diganti tata otomatis yang membaca gambar. Lanjut?')) return; delete EP.items[ED.no]; if (EP.manual) delete EP.manual[ED.no]; await pastikanItem(ED.no); ED.pilih = null; simpanEps(); gambarEdCepat(); alatEd(); };
  $('edModeGeser').onclick = () => { ED.mode = 'geser'; alatEd(); };
  $('edModeTandai').onclick = () => { ED.mode = 'tandai'; ED.pilih = null; gambarEdCepat(); alatEd(); };
  if ($('edAturTanda')) $('edAturTanda').onclick = async () => { if (EP.manual?.[ED.no] && !confirm('Geseran manual di slide ini diganti tata otomatis yang menghindari area bertanda. Lanjut?')) return; delete EP.items[ED.no]; if (EP.manual) delete EP.manual[ED.no]; await pastikanItem(ED.no); ED.mode = 'geser'; simpanEps(); gambarEdCepat(); alatEd(); };
  if ($('edHapusTanda')) $('edHapusTanda').onclick = () => { if (EP.lindung) delete EP.lindung[ED.no]; simpanEps(); gambarEdCepat(); alatEd(); };
  if (!it) return;
  ED.ke ||= {};
  $('edLain').onclick = async () => {
    ED.ke[it.id] = (ED.ke[it.id] || 0) + 1;
    const ok = cariTempatLain(KANVAS_UKUR, { seri: SR, ep: EP, no: ED.no, items: EP.items[ED.no], it, peta: await petaUntuk(ED.no), lindung: EP.lindung?.[ED.no] || [], ke: ED.ke[it.id] % 6 });
    if (!ok) msg('Tidak ada tempat kosong lain di panel ini. Coba kecilkan huruf atau lebar balon.');
    ubahEd();
  };
  $('edKecil').onclick = () => { it.uk = Math.max(minUk(SR), (it.uk || 40) - 2); ubahEd(); alatEd(); };
  $('edBesar').onclick = () => { it.uk = Math.min(140, (it.uk || 40) + 2); ubahEd(); alatEd(); };
  $('edSosmed').checked = it.sosmed ?? it.jenis === 'banner';
  $('edSosmed').onchange = () => { it.sosmed = $('edSosmed').checked; ubahEd(); };
  const kata = () => { const k = hitungKata(it.teks); $('edKata').textContent = ['bicara', 'teriak', 'bisik', 'pikir'].includes(it.jenis) ? `${k} kata${k > 10 ? ' · lebih dari 10 kata, sulit dibaca di HP' : ''}${(it.uk || 40) < minUk(SR) ? ' · huruf terlalu kecil untuk HP' : ''}` : ''; };
  kata();
  $('edTeks').oninput = () => { it.teks = $('edTeks').value; kata(); ubahEd(); a.querySelector(`[data-i="${it.id}"]`).textContent = `${NAMA_JENIS[it.jenis]}: ${it.teks}`; };
  $('edJenis').onchange = () => { it.jenis = $('edJenis').value; if (['bicara', 'teriak', 'bisik', 'pikir'].includes(it.jenis) && !it.ekor) it.ekor = { x: it.x + it.w / 2, y: it.y + 220 }; if (!['bicara', 'teriak', 'bisik', 'pikir'].includes(it.jenis)) it.ekor = null; ubahEd(); alatEd(); };
  $('edUk').oninput = () => { it.uk = +$('edUk').value; $('edUkV').textContent = it.uk; kata(); ubahEd(); };
  $('edW').oninput = () => { it.w = +$('edW').value; ubahEd(); };
  if ($('edRot')) $('edRot').oninput = () => { it.rot = +$('edRot').value; ubahEd(); };
  $('edEkor').onclick = () => { it.ekor = it.ekor ? null : { x: it.x + it.w / 2, y: it.y + ukur(KANVAS_UKUR, it, SR).h + 120 }; ubahEd(); alatEd(); };
  $('edLebarPas').onclick = () => { it.w = lebarPas(KANVAS_UKUR, it, SR, Math.min(700, W - it.x - 10)); ubahEd(); alatEd(); };
  $('edDup').onclick = () => { const x = JSON.parse(JSON.stringify(it)); x.id = uid('i'); x.x += 30; x.y += 30; if (x.ekor) { x.ekor.x += 30; x.ekor.y += 30; } EP.items[ED.no].push(x); ED.pilih = x.id; ubahEd(); alatEd(); };
  $('edHapus').onclick = () => { EP.items[ED.no] = EP.items[ED.no].filter(x => x !== it); ED.pilih = null; ubahEd(); alatEd(); };
}

/* ======================= ⬆️ Ekspor ======================= */
function captionAwal() {
  const n = EP.naskah, tag = [...new Set([...(n.hashtag || []), ...String(SR.hashtag || '').split(/\s+/).filter(x => x.startsWith('#'))])];
  const ajak = n.halaman.find(h => +h.no === 10)?.ajak_komentar;
  return `${n.judul} | Episode ${EP.no}\n\n${n.caption || n.hook_sampul}\n\nGeser sampai slide terakhir 👉${ajak ? `\n${ajak}` : ''}\n\n${tag.join(' ')}`;
}
async function slideBlob(no, opsi = {}) {
  const c = new OffscreenCanvas(W, H); const ctx = c.getContext('2d');
  await renderKe(ctx, no, { untukEkspor: true, ...opsi });
  return c.convertToBlob({ type: 'image/jpeg', quality: 0.92 });
}
function tEkspor() {
  const w = $('eksporIsi'); if (butuhEp(w)) return;
  if (!EP.naskah) { w.innerHTML = '<div class="kartu">Simpan naskah dulu di 📝 Naskah.</div>'; return; }
  EP.caption ??= captionAwal(); EP.komentar ??= EP.naskah.komentar_sematan || '';
  const cek = cekRakit(), nama = `ep${nn(EP.no)}-${slug(EP.naskah.judul)}`;
  w.innerHTML = `<div class="kartu"><b>${totalEp()} slide · 1080×1350 (4:5)</b> <span class="ket">IG dan FB carousel, TikTok mode foto. Unggah berurutan dari 01.</span>
    ${cek.length ? `<p style="color:#7a3d00">${cek.map(esc).join('<br>')}</p>` : '<p class="ket">✅ Semua halaman punya gambar.</p>'}</div>
    <label class="blok">Caption<textarea data-b="caption" rows="8"></textarea></label><div class="bar"><button class="kecil" id="capSalin">Salin caption</button><button class="kecil" id="capUlang">Buat ulang dari naskah</button></div>
    <label class="blok">Komentar yang disematkan<input data-b="komentar"></label>
    <div class="bar"><button class="utama" id="btnZip">Unduh ZIP carousel (dengan ajakan)</button><button id="btnZipBersih">Unduh ZIP bersih (tanpa ajakan)</button><button id="btnShare">Bagikan ke aplikasi (HP)</button><div class="progres"><i id="barE"></i></div><span id="infoE" class="ket"></span></div>
    <p class="ket">Versi carousel memuat banner ajakan komentar, nomor slide, dan slide ${totalEp() > HAL_AI ? '12 ajakan' : 'ajakan (sedang mati)'} untuk Instagram, Facebook, dan TikTok. Versi bersih hanya halaman komik 1–${HAL_AI} tanpa ajakan dan nomor slide, cocok untuk flipbook, PDF volume, dan unggahan lain. Flipbook dan PDF volume selalu memakai versi bersih.</p>
    <div class="kartu"><label><input type="checkbox" id="sudahTerbit"> Sudah diunggah</label> <input type="date" id="tglTerbit"> <span class="ket">Episode bertanda terbit tetap dipakai sebagai arsip supaya cerita berikutnya tidak mengulang.</span></div>
    <div id="flipbookIsi"></div>`;
  ikat(w, EP, () => simpanNanti(simpanEps));
  $('capSalin').onclick = () => salin(EP.caption);
  $('capUlang').onclick = () => { EP.caption = captionAwal(); simpanEps(); tEkspor(); };
  $('sudahTerbit').checked = !!EP.terbit; $('tglTerbit').value = EP.terbit || tgl();
  $('sudahTerbit').onchange = $('tglTerbit').onchange = () => { EP.terbit = $('sudahTerbit').checked ? $('tglTerbit').value || tgl() : ''; simpanEps(); isiBar(); };
  tabFlipbook($('flipbookIsi'), { sr: () => SR, ep: () => EP, eps: () => EPS, totalEp, slideBlob, idb, idbHapus, simpanGambar, urlGambar, simpanEps,
    genreNama: g => GENRE[g]?.nama || '', tgl, msg });
  const semua = async (bersih = false) => { const n = bersih ? HAL_AI : totalEp(), out = []; for (let no = 1; no <= n; no++) { $('barE').style.width = (no / n * 100) + '%'; out.push(await slideBlob(no, { bersih })); } return out; };
  $('btnZipBersih').onclick = async () => {
    $('btnZipBersih').disabled = true; $('infoE').textContent = 'Menyiapkan versi bersih…';
    try {
      const b = await semua(true), zip = new JSZip(), dir = zip.folder(nama + '-bersih');
      b.forEach((x, i) => dir.file(`${nn(i + 1)}.jpg`, x));
      unduh(await zip.generateAsync({ type: 'blob' }), nama + '-bersih.zip'); $('infoE').textContent = 'Selesai ✓';
    } catch (e) { $('infoE').textContent = 'Gagal: ' + e.message; }
    $('btnZipBersih').disabled = false;
  };
  $('btnZip').onclick = async () => {
    $('btnZip').disabled = true; $('infoE').textContent = 'Menyiapkan…';
    try {
      const b = await semua(), zip = new JSZip(), dir = zip.folder(nama);
      b.forEach((x, i) => dir.file(`${nn(i + 1)}.jpg`, x));
      dir.file('caption.txt', `${EP.caption}\n\n---\nKomentar sematan:\n${EP.komentar || ''}\n`);
      dir.file('naskah.json', JSON.stringify(EP.naskah, null, 1));
      unduh(await zip.generateAsync({ type: 'blob' }), nama + '.zip'); $('infoE').textContent = 'Selesai ✓';
    } catch (e) { $('infoE').textContent = 'Gagal: ' + e.message; }
    $('btnZip').disabled = false;
  };
  $('btnShare').onclick = async () => {
    try {
      const files = (await semua()).map((x, i) => new File([x], `${nama}-${nn(i + 1)}.jpg`, { type: 'image/jpeg' }));
      if (!navigator.canShare || !navigator.canShare({ files })) { $('infoE').textContent = 'Browser ini tidak bisa membagikan banyak gambar. Pakai Unduh ZIP.'; return; }
      try { await navigator.clipboard.writeText(EP.caption); } catch (e) {}
      await navigator.share({ files, text: EP.caption }); $('infoE').textContent = 'Caption juga sudah tersalin, tinggal tempel.';
    } catch (e) { if (e.name !== 'AbortError') $('infoE').textContent = 'Gagal membagikan: ' + e.message; }
  };
}

/* ======================= 📕 Volume ======================= */
function tVolume() {
  const w = $('volumeIsi');
  const pilihV = localStorage.getItem('episode_vol') || EP?.volId || SR.volume[0].id, vol = SR.volume.find(v => v.id === pilihV) || SR.volume[0];
  const eps = EPS.filter(e => e.volId === vol.id && e.naskah).sort((a, b) => a.no - b.no);
  w.innerHTML = `<div class="bar"><label>Volume <select id="vPilih">${SR.volume.map(v => `<option value="${v.id}"${v.id === vol.id ? ' selected' : ''}>Vol ${v.no} · ${GENRE[v.genre]?.nama || v.genre}${v.judul ? ' · ' + esc(v.judul) : ''}</option>`).join('')}</select></label></div>
    ${eps.length ? `<div class="kartu">${eps.map(e => `<label style="display:block"><input type="checkbox" data-e="${e.id}" checked> Episode ${nn(e.no)} · ${esc(e.naskah.judul)} <span class="ket">${Object.values(e.adaGambar || {}).filter(Boolean).length}/${HAL_AI} gambar</span></label>`).join('')}</div>` : '<div class="kartu">Belum ada episode bernaskah di volume ini.</div>'}
    <div class="bar"><label><input type="checkbox" id="vCta"> Sertakan slide ajakan tiap episode</label></div>
    <div class="bar"><button class="utama" id="vPdf"${eps.length ? '' : ' disabled'}>Unduh PDF volume</button><button id="vSampul"${eps.length ? '' : ' disabled'}>Unduh sampul volume (JPG 1600×2000)</button><div class="progres"><i id="barV"></i></div><span id="infoV" class="ket"></span></div>
    <p class="ket">PDF berisi sampul volume, daftar isi, lalu halaman tiap episode (ukuran halaman 4:5). Proses naskahnya di LARAYA sebelum dijual di lynk.id atau Google Play Books. Sampul volume memakai gambar sampul episode pertama yang dicentang.</p>
    ${SR.mode === 'ktt' ? `<div class="kartu" id="vRak"><h4>📚 Sampul volume di rak Kasus Kos</h4>
      <p class="ket">Pembaca melihat rak berisi sampul volume, lalu mengetuk sampul untuk masuk ke daftar episodenya. Unggah sampul yang sudah Bapak punya (tegak, 3:4 atau 4:5). Kalau tidak diunggah, rak memakai sampul episode pertama.</p>
      <div class="grid2" style="align-items:start">
        <div><img id="vRakPrev" alt="" style="width:150px;aspect-ratio:3/4;object-fit:cover;border-radius:6px 12px 12px 6px;display:none;box-shadow:0 6px 16px rgba(0,0,0,.25)">
          <div class="bar"><label class="tombol">🖼️ Sampul volume <input type="file" accept="image/*" id="vRakFile"></label><button class="kecil bahaya" id="vRakHapus" style="display:none">Hapus</button></div></div>
        <div><label class="blok">Judul volume<input id="vRakJudul" value="${esc(vol.judul)}"></label>
          <p class="ket">Genre: ${esc(GENRE[vol.genre]?.nama || vol.genre || '-')} (ubah di tab Seri)</p>
          <label class="blok">Deskripsi singkat untuk pembaca<textarea id="vRakDesk" rows="3" placeholder="Misalnya: Pak RT dan Tata membongkar kasus-kasus kecil yang bikin geger kos di tanggal tua.">${esc(vol.deskripsi || '')}</textarea></label></div></div>
      <div class="bar"><button class="utama" id="vRakKirim"${adaTokenFlipbook() ? '' : ' disabled'}>📤 Dorong sampul volume</button><span id="vRakInfo" class="ket">${adaTokenFlipbook() ? '' : 'Pasang token GitHub dulu di tab Ekspor → Kirim ke flipbook.'}</span></div></div>` : ''}`;
  $('vPilih').onchange = () => { localStorage.setItem('episode_vol', $('vPilih').value); tVolume(); };
  if (SR.mode === 'ktt') {
    const kSampul = 'sampulvol__' + vol.id;
    const pratinjau = async () => { const u = await urlGambar(kSampul); $('vRakPrev').style.display = u ? '' : 'none'; $('vRakHapus').style.display = u ? '' : 'none'; if (u) $('vRakPrev').src = u; };
    pratinjau();
    $('vRakFile').onchange = async e => { const f = e.target.files[0]; if (!f) return; await simpanGambar(kSampul, f, 1600); e.target.value = ''; pratinjau(); $('vRakInfo').textContent = 'Sampul tersimpan di browser ini. Tekan Dorong untuk menampilkannya di rak.'; };
    $('vRakHapus').onclick = async () => { if (!confirm('Hapus sampul volume dari browser ini? Rak di situs tidak berubah sampai Bapak mendorong lagi.')) return; await idbHapus(kSampul); pratinjau(); };
    $('vRakJudul').oninput = () => { vol.judul = $('vRakJudul').value; simpanSeri(); };
    $('vRakDesk').oninput = () => { vol.deskripsi = $('vRakDesk').value; simpanSeri(); };
    $('vRakKirim').onclick = async () => {
      $('vRakKirim').disabled = true;
      try {
        const blob = await idb(kSampul);
        const r = await dorongVolume({ no: vol.no, judul: vol.judul, genre: GENRE[vol.genre]?.nama || '', deskripsi: vol.deskripsi }, blob || null, t => { $('vRakInfo').textContent = t; });
        $('vRakInfo').innerHTML = `✓ Terkirim${blob ? '' : ' (tanpa gambar, rak memakai sampul episode pertama)'}. Tayang dalam 1–2 menit di <a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url)}</a>${r.adaEpisode ? '' : '. Volume ini baru muncul di rak setelah ada episode yang dikirim ke flipbook.'}`;
      } catch (er) { $('vRakInfo').textContent = 'Gagal: ' + er.message; }
      $('vRakKirim').disabled = false;
    };
  }
  const dipilih = () => eps.filter(e => w.querySelector(`[data-e="${e.id}"]`)?.checked);
  $('vSampul').onclick = async () => { const d = dipilih(); if (!d.length) return; const c = await sampulVolume(vol, d, 1600, 2000); unduh(await c.convertToBlob({ type: 'image/jpeg', quality: 0.92 }), `sampul-vol${vol.no}-${slug(SR.nama)}.jpg`); };
  $('vPdf').onclick = async () => {
    const d = dipilih(); if (!d.length) return; $('vPdf').disabled = true;
    const simpanEp = EP;
    try {
      const pdf = new jspdf.jsPDF({ unit: 'pt', format: [432, 540], orientation: 'portrait', compress: true });
      const tambah = async c => { const u = await blobKeDataUrl(await c.convertToBlob({ type: 'image/jpeg', quality: 0.9 })); pdf.addImage(u, 'JPEG', 0, 0, 432, 540); };
      await tambah(await sampulVolume(vol, d, 1080, 1350));
      const n = $('vCta').checked ? totalSlide(SR) : HAL_AI;
      const daftar = []; let hal = 3; d.forEach(e => { daftar.push({ e, hal }); hal += n; });
      pdf.addPage(); await tambah(daftarIsi(vol, daftar));
      let k = 0, total = d.length * n;
      for (const e of d) {
        EP = e;
        for (let no = 1; no <= n; no++) { pdf.addPage(); const c = new OffscreenCanvas(W, H); await renderKe(c.getContext('2d'), no, { untukEkspor: true, total: n, bersih: true }); await tambah(c); $('barV').style.width = (++k / total * 100) + '%'; }
      }
      EP = simpanEp; await simpanEps();
      unduh(pdf.output('blob'), `volume-${vol.no}-${slug(SR.nama)}.pdf`); $('infoV').textContent = 'Selesai ✓';
    } catch (er) { EP = simpanEp; $('infoV').textContent = 'Gagal: ' + er.message; }
    $('vPdf').disabled = false;
  };
}
const blobKeDataUrl = b => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });
async function sampulVolume(vol, eps, cw, ch) {
  const c = new OffscreenCanvas(cw, ch), ctx = c.getContext('2d'), sk = cw / W;
  ctx.fillStyle = SR.tema?.gelap || '#2E1F28'; ctx.fillRect(0, 0, cw, ch);
  const e0 = eps[0], img = e0.adaGambar?.[1] ? await ambilGambar(kImg(e0, 1)) : null;
  if (img) { ctx.save(); ctx.scale(sk, sk * (ch / cw) / (H / W)); pasGambar(ctx, img, 'penuh'); ctx.restore(); }
  const gr = ctx.createLinearGradient(0, ch * 0.45, 0, ch); gr.addColorStop(0, 'rgba(15,8,12,0)'); gr.addColorStop(1, 'rgba(15,8,12,.92)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, cw, ch);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  const teks = (t, y, uk, warna, font, garis) => { ctx.font = `${font} ${uk * sk}px ${font === '400' ? '"Lilita One", sans-serif' : '"Nunito", sans-serif'}`; if (garis) { ctx.lineWidth = garis * sk; ctx.strokeStyle = '#1E1418'; ctx.strokeText(t, cw / 2, y); } ctx.fillStyle = warna; ctx.fillText(t, cw / 2, y); };
  teks(SR.nama.toUpperCase(), 110 * sk, 44, '#FFFFFF', '800', 10);
  const g = GENRE[vol.genre]; teks(`VOLUME ${vol.no}`, ch - 420 * sk, 88, '#FFE066', '400', 14);
  ctx.font = `400 ${92 * sk}px "Lilita One", sans-serif`;
  const judul = vol.judul || g?.nama || ''; const kata = judul.split(' '); const baris = []; let b = '';
  kata.forEach(k => { const coba = b ? b + ' ' + k : k; if (ctx.measureText(coba).width > cw * 0.88 && b) { baris.push(b); b = k; } else b = coba; }); if (b) baris.push(b);
  baris.slice(0, 3).forEach((t, i) => teks(t, ch - (300 - i * 100) * sk, 92, '#FFFFFF', '400', 16));
  teks(`${g?.nama || ''} · ${eps.length} episode`.toUpperCase(), ch - 50 * sk, 34, '#F3E6DA', '800', 0);
  return c;
}
function daftarIsi(vol, daftar) {
  const c = new OffscreenCanvas(W, H), ctx = c.getContext('2d');
  ctx.fillStyle = '#FFF8EE'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#2E1F28'; ctx.textAlign = 'center'; ctx.font = '400 84px "Lilita One", sans-serif'; ctx.fillText('Daftar Isi', W / 2, 170);
  ctx.font = '800 32px "Nunito", sans-serif'; ctx.fillStyle = '#7A6A72'; ctx.fillText(`${SR.nama} · Volume ${vol.no}${vol.judul ? ' · ' + vol.judul : ''}`, W / 2, 230);
  let y = 340; ctx.textAlign = 'left';
  daftar.forEach(({ e, hal }) => {
    ctx.fillStyle = '#E9A137'; ctx.font = '400 40px "Lilita One", sans-serif'; ctx.fillText(`Ep ${nn(e.no)}`, 90, y);
    ctx.fillStyle = '#2E1F28'; ctx.font = '800 36px "Nunito", sans-serif';
    let j = e.naskah.judul; while (ctx.measureText(j).width > 640 && j.length > 4) j = j.slice(0, -2); if (j !== e.naskah.judul) j += '…';
    ctx.fillText(j, 250, y); ctx.textAlign = 'right'; ctx.fillText(String(hal), W - 90, y); ctx.textAlign = 'left';
    y += 78; if (y > H - 80) y = H - 80;
  });
  return c;
}

/* ======================= mulai ======================= */
isiBar(); bukaTab(TAB.includes(tabAktif) ? tabAktif : 'seri');
console.info('Studio Episode', VERSI);
window.__episode = { SR: () => SR, EP: () => EP, VERSI };
