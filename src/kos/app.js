/* Studio Kos v1.1 · satu naskah → Shorts 2D bergerak + teks semua platform + komik. Tanpa AI di dalam dasbor. */
import { FORMAT, NADA_LAMA, NADA_BARU, VERSI, kitabBawaan, PALET, ATURAN_WARNA, SUARA_GEMINI, WAJAH, KIT_KUCING, BANK_KERESAHAN, KRITERIA_IDE, KRITERIA_PAKET, NILAI_MIN, MUSIK, SFX, CONTOH_JUDUL, KODE_GAME, usulKode } from './data.js?v=14';
import { idb, hapus, hapusAwalan, bmp, lupakan, semuaKunci } from './simpan.js';
import * as AS from './aset.js?v=14';
import { promptIde, promptJuriIde, promptNaskah, promptPerbaikan, promptJuriPaket, promptRevisi, promptSesuaikanNarator, gabungSesuaian, ambilJson, ambilPaket, kandidatJson, PROMPT_KIRIM_ULANG, promptJuriPenonton, promptCocokInti, promptRevisiPenonton, teksTontonan } from './prompt.js?v=14';
import { periksaPaket, periksaIde, periksaNilaiIde, periksaNilaiPaket, perkiraanDurasi, aturLaju, pelajariLaju, ambilLaju, periksaPenonton, periksaCocok, nilaiPenonton } from './validasi.js?v=14';
import { susunBlok, susunPerAdegan, kartuBlok, blokAIStudio, cekPotong, dekode, gabungMono, normalkan, amplop, potongOtomatis, cariJeda, keWav, SR, barisRata, rencanaRapat, terapkanRapat } from './audio.js?v=14';
import * as SEL from './selaras.js?v=14';
import * as TTS from './tts.js?v=3';
import { siapkanProduksi, gambarBingkai, campurAudio, renderMp4, rekamWebm, UKURAN, KUALITAS, pilihSisipanOtomatis, tinggiRelatif, MEREK_BAWAAN, DUR_PENUTUP } from './produksi.js?v=14';
import * as SAMPUL from './sampul.js?v=14';
import { siapkanTokoh, gambarTokoh, hitungPose, tinggiRig } from './tokoh.js?v=14';
import { PLATFORM, PLATFORM_PANJANG, JENIS_PROMO, pilihPromo, bolehPromo, teksPlatform } from './kirim.js?v=14';
import { kirimKeStudioEpisode, ideKomik } from './komik.js';
import { eksporStudio, imporStudio } from './cadangan.js';
import { promptRisetViral, periksaRiset, viralSegar } from '../episode/riset.js?v=2';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function el(tag, props = {}, parent) { const e = document.createElement(tag); for (const k in props) { if (k === 'style' && typeof props[k] === 'string') e.style.cssText = props[k]; else if (k in e) e[k] = props[k]; else e.setAttribute(k, props[k]); } if (parent) parent.appendChild(e); return e; }
const btn = (teks, fn, parent, cls = '') => el('button', { textContent: teks, onclick: fn, className: cls }, parent);
const msg = t => { $('msg').textContent = t; clearTimeout(msg.t); msg.t = setTimeout(() => $('msg').textContent = '', 6000); };
async function salin(t) { try { await navigator.clipboard.writeText(t); msg('Tersalin ✓'); } catch { const ta = el('textarea', { value: t }, document.body); ta.select(); document.execCommand('copy'); ta.remove(); msg('Tersalin ✓'); } }
const unduh = (blob, nama) => { const a = el('a', { href: URL.createObjectURL(blob), download: nama }, document.body); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 3000); };
const slug = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const tgl = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const skorKelas = v => v >= NILAI_MIN ? 'b' : v >= 6 ? 's' : 'r';
$('versi').textContent = 'v' + VERSI;

/* ======================= status ======================= */
let KITAB = await idb('kitab');
if (!KITAB) { KITAB = kitabBawaan(); await idb('kitab', KITAB); }
else { const b = kitabBawaan(); for (const k of ['tokoh', 'lokasi', 'benda']) for (const id in b[k]) if (!KITAB[k][id]) KITAB[k][id] = b[k][id]; if (!KITAB.palet) KITAB.palet = b.palet; }
// v1.1.7: Mbak Laundry memakai kaki dari gambar asli (rok/celemek), kecuali Bapak sudah mengaturnya sendiri
// v1.2: nada bawaan lama ("twist") diganti nada baru, kecuali Bapak sudah menulis nada sendiri
if (KITAB.nada === NADA_LAMA) { KITAB.nada = NADA_BARU; KITAB.dunia = String(KITAB.dunia || '').replace('lalu dibuka dengan twist yang manusiawi', 'lalu dijawab dengan alasan sederhana yang manusiawi'); await idb('kitab', KITAB); }
if (!KITAB.migrasi117) { const ml = KITAB.tokoh.mbak_laundry; if (ml && ml.pakaian === 'celana' && !ml.pakaianDiatur) ml.pakaian = 'rok'; KITAB.migrasi117 = true; await idb('kitab', KITAB); }
let ASET = (await idb('aset')) || {};
let EPS = (await idb('eps')) || [];
let SET = Object.assign({ volMusik: 0.16, volSfx: 0.7, namaKanal: 'Kos Tanggal Tua', tautanGame: 'https://kos.littlefindsbylia.my.id', tautanKomik: 'https://kos.littlefindsbylia.my.id/komik', produk: '', ukuran: '9:16', fps: 30, akun: '@littlefindsbylia', wmSamar: true, wmY: MEREK_BAWAAN.y, wmAlfa: MEREK_BAWAAN.alfa, kartuTutup: true, akunTutup: '', ajakanTutup: 'IKUTI / SUBSCRIBE', subTutup: 'biar nggak ketinggalan cerita warga berikutnya' }, (await idb('set')) || {});
let VIRAL = (await idb('viral')) || [];
let LOG = (await idb('kirim')) || [];
const AKTIF_ID = await idb('aktif');
let EP = EPS.find(e => e.id === AKTIF_ID) || EPS[EPS.length - 1] || null;
const simpan = {
  kitab: () => idb('kitab', KITAB), aset: () => idb('aset', ASET), eps: () => idb('eps', EPS), set: () => idb('set', SET),
  viral: () => idb('viral', VIRAL), log: () => idb('kirim', LOG), aktif: () => idb('aktif', EP?.id || null)
};
let tunda; const simpanNanti = fn => { clearTimeout(tunda); tunda = setTimeout(fn, 500); };
/* format episode (Shorts 9:16 atau video panjang 16:9) dan laju bicara yang dipelajari dari suara asli */
const formatEp = () => EP?.format === 'panjang' ? 'panjang' : 'shorts';
const F_ = () => FORMAT[formatEp()];
const ukuranEp = () => EP?.ukuran || F_().ukuran;
function hitungLaju() { aturLaju(pelajariLaju(EPS.filter(e => e.audio?.potong && e.paket).map(e => ({ paket: e.paket, potong: e.audio.potong, dur: e.audio.dur })))); }
hitungLaju();
const detik = v => (Math.round(v * 10) / 10).toLocaleString('id-ID');
function pilihFormatUI(w, ulang) {
  const fb = el('div', { className: 'bar' }, w); el('b', { textContent: 'Format:' }, fb);
  Object.values(FORMAT).forEach(F => {
    const c = el('span', { className: 'chip' + (formatEp() === F.id ? ' on' : ''), textContent: `${F.ikon} ${F.nama} · ${F.durTeks}` }, fb);
    c.onclick = async () => {
      if (formatEp() === F.id) return;
      if (EP.paket && !confirm(`Ganti format episode ini jadi ${F.nama}?\n\nNaskah dan suara tidak berubah. Yang ikut berganti: ukuran video, target durasi, prompt juri, dan teks unggah.`)) return;
      EP.format = F.id; EP.ukuran = null; SET.formatTerakhir = F.id; PROD = null; await simpan.eps(); await simpan.set(); epBar(); ulang();
    };
  });
  return fb;
}

/* ======================= tab ======================= */
const TAB = ['kitab', 'aset', 'ide', 'naskah', 'produksi', 'kirim', 'komik', 'cadangan'];
let tabAktif = location.hash.slice(1) || (EP ? 'ide' : 'kitab');
function bukaTab(t) {
  if (!TAB.includes(t)) t = 'kitab'; tabAktif = t; history.replaceState(null, '', '#' + t);
  document.querySelectorAll('nav button[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  TAB.forEach(x => $(x).style.display = x === t ? '' : 'none');
  ({ kitab: kitabUI, aset: asetUI, ide: ideUI, naskah: naskahUI, produksi: produksiUI, kirim: kirimUI, komik: komikUI, cadangan: cadanganUI })[t]();
}
document.querySelectorAll('nav button[data-tab]').forEach(b => b.onclick = () => bukaTab(b.dataset.tab));

function epBar() {
  const s = $('epPilih'); s.textContent = '';
  if (!EPS.length) el('option', { textContent: '(belum ada episode)', value: '' }, s);
  EPS.forEach(e => el('option', { value: e.id, textContent: `E${String(e.no).padStart(2, '0')} · ${e.paket?.judul || e.ideDipilih?.judul || 'tanpa judul'}`, selected: e === EP }, s));
  const st = EP ? [FORMAT[formatEp()].ikon, EP.ideDipilih ? '💡' : '', EP.paket ? '📝' : '', EP.nilai ? `⭐${EP.nilai.rata}` : '', EP.audio?.potong ? '🎙️' : '', EP.video ? '🎬' : '', EP.komik ? '📚' : ''].filter(Boolean).join(' ') : '';
  $('epStatus').textContent = st + (EP?.label?.sumber_ide ? ` · ${EP.label.sumber_ide}` : '');
}
$('epPilih').onchange = async () => { EP = EPS.find(e => e.id === $('epPilih').value) || null; SUARA = null; PROD = null; TURUNAN = null; await simpan.aktif(); epBar(); bukaTab(tabAktif); };
$('epBaru').onclick = async () => {
  const no = Math.max(0, ...EPS.map(e => e.no)) + 1;
  EP = { id: uid('k'), no, dibuat: tgl(), format: SET.formatTerakhir === 'panjang' ? 'panjang' : 'shorts', sumber: 'keresahan', masukan: '', catatan: '', ide: [], nilaiIde: [], ideDipilih: null, uji3: false, paket: null, periksa: null, nilai: null, label: null, audio: null, kirim: {} };
  EPS.push(EP); await simpan.eps(); await simpan.aktif(); SUARA = null; PROD = null; epBar(); bukaTab('ide'); msg(`Episode ${no} dibuat. Pilih format dulu: Shorts atau video panjang.`);
};
$('epHapus').onclick = async () => {
  if (!EP || !confirm(`Hapus episode ${EP.no} beserta suara dan potongan rendernya?`)) return;
  await hapusAwalan(`au__${EP.id}__`); await hapusAwalan(`tts__${EP.id}__`); await hapusAwalan(`seg__${EP.id}__`);
  EPS = EPS.filter(e => e !== EP); EP = EPS[EPS.length - 1] || null; await simpan.eps(); await simpan.aktif(); epBar(); bukaTab(tabAktif);
};
function perluEp(w) { if (EP) return false; w.innerHTML = '<p class="ket">Buat episode dulu lewat tombol <b>+ Episode baru</b> di atas.</p>'; return true; }

/* ======================= 📖 KITAB ======================= */
function kitabUI() {
  const w = $('kitab'); w.textContent = '';
  el('h2', { textContent: '📖 Kitab dunia' }, w);
  el('p', { className: 'ket', textContent: 'Selalu ikut ke prompt ide dan naskah. Perubahan tersimpan otomatis.' }, w);
  const teks = (lbl, k, rows = 2) => { const l = el('label', { className: 'blok' }, w); l.append(lbl); const t = el('textarea', { rows, value: KITAB[k] || '' }, l); t.oninput = () => { KITAB[k] = t.value; simpanNanti(simpan.kitab); }; };
  teks('Dunia', 'dunia', 3); teks('Gang dan lingkungan', 'gang'); teks('Nada', 'nada'); teks('Pagar (yang dilarang)', 'pagar'); teks('Kata terlarang (pisahkan koma)', 'kata_terlarang', 1);
  el('h3', { textContent: 'Tokoh dan suara terkunci' }, w);
  el('p', { className: 'ket', innerHTML: 'Nama suara diisi ke AI Studio apa adanya. Narator = <b>Pak RT</b> (Achird). Slot <b>tamu</b> dipakai untuk tokoh sekali tampil: aktifkan, isi tampilan, lalu buat asetnya di Pustaka aset.' }, w);
  const g = el('div', { className: 'grid2' }, w);
  for (const [id, t] of Object.entries(KITAB.tokoh)) {
    const k = el('div', { className: 'kartu' }, g), h = el('div', { className: 'bar' }, k);
    const cb = el('input', { type: 'checkbox', checked: t.aktif !== false }, h); cb.onchange = () => { t.aktif = cb.checked; simpan.kitab(); };
    const nm = el('input', { value: t.nama, style: 'font-weight:600;width:140px' }, h); nm.oninput = () => { t.nama = nm.value; simpanNanti(simpan.kitab); };
    el('span', { className: 'ket', textContent: `id "${id}" · ${t.peran}${t.jenis === 'kucing' ? ' · kucing' : ''}` }, h);
    const sv = el('select', {}, h); Object.entries(SUARA_GEMINI).forEach(([n, d]) => el('option', { value: n, textContent: `🎙️ ${n} (${d})`, selected: n === t.suara }, sv)); sv.onchange = () => { t.suara = sv.value; simpan.kitab(); };
    const f = (lbl, get, set, rows = 1) => { const l = el('label', { className: 'blok ket' }, k); l.append(lbl); const ta = el('textarea', { rows, value: get() }, l); ta.oninput = () => { set(ta.value); simpanNanti(simpan.kitab); }; };
    f('Tampilan', () => t.tampilan, v => t.tampilan = v, 2);
    f('Ingin', () => t.watak.ingin, v => t.watak.ingin = v); f('Cela', () => t.watak.cela, v => t.watak.cela = v); f('Sisi lembut', () => t.watak.lembut, v => t.watak.lembut = v);
    f('Gaya bicara (masuk ke arahan suara)', () => t.gaya_bicara, v => t.gaya_bicara = v);
    if (t.jenis !== 'kucing') { const b = el('div', { className: 'bar ket' }, k); b.append('Bawahan: '); const s = el('select', {}, b); [['celana', 'celana (kaki vektor)'], ['rok', 'rok/daster/sarung (badan sampai mata kaki)']].forEach(([v, n]) => el('option', { value: v, textContent: n, selected: t.pakaian === v }, s)); s.onchange = () => { t.pakaian = s.value; simpan.kitab(); };
      const lt = el('label', {}, b); const ct = el('input', { type: 'checkbox', checked: !!t.tali }, lt); lt.append(' tali hoodie bergoyang'); ct.onchange = () => { t.tali = ct.checked; simpan.kitab(); }; }
  }
  el('h3', { textContent: 'Lokasi' }, w);
  daftarEdit(w, KITAB.lokasi, 'isi', 'lokasi baru (id tanpa spasi)');
  el('h3', { textContent: 'Benda sisipan' }, w);
  daftarEdit(w, KITAB.benda, 'isi', 'benda baru (id tanpa spasi)');
  el('h3', { textContent: 'Volume (tema payung)' }, w);
  KITAB.volume.forEach(v => { const b = el('div', { className: 'bar' }, w); const r = el('input', { type: 'radio', name: 'volAktif', checked: !!v.aktif }, b); r.onchange = () => { KITAB.volume.forEach(x => x.aktif = x === v); simpan.kitab(); };
    el('b', { textContent: 'Vol.' + v.no }, b); const j = el('input', { value: v.judul, style: 'width:200px' }, b); j.oninput = () => { v.judul = j.value; simpanNanti(simpan.kitab); }; const i = el('input', { value: v.isi, style: 'flex:1' }, b); i.oninput = () => { v.isi = i.value; simpanNanti(simpan.kitab); }; });
  btn('+ Volume', () => { KITAB.volume.push({ id: uid('v'), no: KITAB.volume.length + 1, judul: '', isi: '' }); simpan.kitab(); kitabUI(); }, w, 'kecil');
  el('h3', { textContent: 'Kitab warna' }, w);
  el('p', { className: 'ket', textContent: ATURAN_WARNA + ' Urutan: langit, latar utama, bayangan, aksen cahaya, warna tokoh yang menonjol.' }, w);
  Object.entries(PALET).forEach(([k, p]) => { const d = el('div', { className: 'palet' }, w); el('b', { textContent: p.nama, style: 'width:70px' }, d); p.w.forEach(c => el('span', { style: `background:${c}`, title: c }, d)); el('span', { className: 'ket', textContent: p.rasa, style: 'width:auto;border:0' }, d); });
  el('p', { className: 'ket', textContent: KITAB.warga }, w);
}
function daftarEdit(w, obj, kunci, ph) {
  const t = el('table', { className: 't' }, w);
  for (const [id, x] of Object.entries(obj)) {
    const r = el('tr', {}, t); el('td', { textContent: id, style: 'width:140px;font-weight:600' }, r);
    if ('nama' in x) { const n = el('input', { value: x.nama, style: 'width:160px' }, el('td', {}, r)); n.oninput = () => { x.nama = n.value; simpanNanti(simpan.kitab); }; }
    const i = el('input', { value: x[kunci], style: 'width:100%' }, el('td', {}, r)); i.oninput = () => { x[kunci] = i.value; simpanNanti(simpan.kitab); };
    btn('✕', () => { if (confirm(`Hapus ${id}?`)) { delete obj[id]; simpan.kitab(); kitabUI(); } }, el('td', {}, r), 'kecil');
  }
  const b = el('div', { className: 'bar' }, w), inp = el('input', { placeholder: ph }, b);
  btn('+ Tambah', () => { const id = slug(inp.value).replace(/-/g, '_'); if (!id || obj[id]) return; obj[id] = { nama: inp.value, isi: '' }; simpan.kitab(); kitabUI(); }, b, 'kecil');
}

/* ======================= 🧩 PUSTAKA ASET ======================= */
const URL_THUMB = new Map();
async function thumb(slot) { const a = ASET[slot]; if (!a) return ''; const k = a.k + '|' + a.waktu + (a.w || ''); if (URL_THUMB.has(k)) return URL_THUMB.get(k); const b = await idb(a.k); if (!b) return ''; const u = URL.createObjectURL(b); URL_THUMB.set(k, u); return u; }
let antrean = {}; // gelombang id -> [File]
async function asetUI() {
  const w = $('aset'); w.textContent = '';
  el('h2', { textContent: '🧩 Pustaka aset' }, w);
  const semua = AS.semuaSlot(KITAB), punya = semua.filter(s => AS.ada(ASET, s.slot)).length;
  el('p', { className: 'ket', innerHTML: `${punya} dari ${semua.length} gambar ada. Buat per <b>gelombang</b> (maks 10 gambar, satu percakapan Gemini): salin prompt, unduh semua hasil apa adanya, lalu seret <b>sekaligus</b> ke kotak gelombangnya. Nama diberi otomatis sesuai urutan; kalau urutannya tertukar, geser gambar ke kotak yang benar sebelum menyimpan. Latar hijau dihapus dan posisi kepala dicek otomatis.` }, w);
  const bar = el('div', { className: 'bar' }, w);
  btn('⭐ Muat aset awal (Dodo, Pak RT, 8 latar lama)', muatAsetAwal, bar);
  btn('⬇️ Unduh ZIP aset bernama', async () => { msg('Menyusun ZIP…'); const r = await AS.zipAset(ASET, KITAB); unduh(r.blob, `aset-kos-tanggal-tua-${tgl()}.zip`); msg(`${r.n} aset diunduh.`); }, bar);
  const li = el('label', { className: 'chip', textContent: '⬆️ Impor ZIP aset' }, bar), fi = el('input', { type: 'file', accept: '.zip', hidden: true }, li);
  fi.onchange = async () => { const f = fi.files[0]; fi.value = ''; if (!f) return; const n = await AS.imporZipAset(f, ASET, KITAB, k => msg(`${k} aset…`)); await simpan.aset(); await simpan.kitab(); msg(`${n} aset diimpor.`); asetUI(); };
  // gelombang
  el('h3', { textContent: 'Gelombang yang perlu dibuat' }, w);
  const gel = AS.gelombang(KITAB, ASET);
  for (const g of gel) {
    if (g.selesai) continue;
    const k = el('div', { className: 'kartu' }, w), h = el('div', { className: 'bar' }, k);
    el('b', { textContent: g.judul }, h); el('span', { className: 'ket', textContent: `${g.slot.length} gambar` }, h);
    btn('📋 Salin prompt gelombang', () => salin(g.prompt), h, 'utama');
    const pr = el('details', {}, k); el('summary', { className: 'ket', textContent: 'Lihat prompt' }, pr); el('pre', { className: 'salin', textContent: g.prompt }, pr);
    const zona = el('div', { className: 'zona', innerHTML: `Seret ${g.slot.length} gambar ke sini sekaligus, atau <u>klik untuk memilih</u>` }, k), fin = el('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true }, k);
    zona.onclick = () => fin.click(); fin.onchange = () => { antrean[g.id] = AS.urutkanBerkas(fin.files).slice(0, g.slot.length); fin.value = ''; asetUI(); };
    zona.ondragover = e => { e.preventDefault(); zona.classList.add('atas'); }; zona.ondragleave = () => zona.classList.remove('atas');
    zona.ondrop = e => { e.preventDefault(); antrean[g.id] = AS.urutkanBerkas(e.dataTransfer.files).slice(0, g.slot.length); asetUI(); };
    const q = antrean[g.id];
    if (q && q.length) {
      el('p', { className: 'ket', textContent: `${q.length} gambar siap. Cek nama di bawah tiap gambar, geser untuk menukar, lalu simpan.` }, k);
      const kisi = el('div', { className: 'kisi' }, k); let dari = -1;
      g.slot.forEach((s, i) => {
        const f = q[i], d = el('div', { className: 'slot ' + (f ? 'ada' : 'kosong'), draggable: !!f }, kisi), gb = el('div', { className: 'gb' }, d);
        if (f) el('img', { src: URL.createObjectURL(f) }, gb);
        el('div', { className: 'nm', textContent: `${i + 1}. ${AS.namaBerkasSlot(s, KITAB).split('/').pop()}` }, d);
        d.ondragstart = () => { dari = i; }; d.ondragover = e => { e.preventDefault(); d.classList.add('seret'); }; d.ondragleave = () => d.classList.remove('seret');
        d.ondrop = e => { e.preventDefault(); if (dari >= 0 && dari !== i) { [q[dari], q[i]] = [q[i], q[dari]]; asetUI(); } };
      });
      const b = el('div', { className: 'bar' }, k);
      btn('💾 Simpan gelombang', async () => {
        const ut = g.slot.map((s, i) => [s, q[i]]).filter(([, f]) => f);
        // pose utama dulu supaya wajah lain disamakan dengannya
        ut.sort((a, b) => (/:(pose|duduk)$/.test(b[0].slot) ? 1 : 0) - (/:(pose|duduk)$/.test(a[0].slot) ? 1 : 0));
        let n = 0; for (const [s0, f] of ut) { const s = AS.semuaSlot(KITAB).find(x => x.slot === s0.slot) || s0; msg(`Memproses ${++n}/${ut.length}…`); await AS.simpanSlot(ASET, KITAB, s, await AS.bacaBerkas(f)); }
        await simpan.aset(); await simpan.kitab(); delete antrean[g.id]; PROD = null; msg(`${n} gambar tersimpan.`); asetUI();
      }, b, 'utama');
      btn('Batal', () => { delete antrean[g.id]; asetUI(); }, b);
    }
  }
  if (gel.every(g => g.selesai)) el('p', { className: 'ok', textContent: 'Semua aset lengkap ✓' }, w);
  // isi pustaka
  el('h3', { textContent: 'Tokoh' }, w);
  for (const [id, t] of Object.entries(KITAB.tokoh)) {
    if (t.aktif === false) continue;
    const kit = AS.kitLengkap(ASET, id, t), k = el('div', { className: 'kartu' }, w), h = el('div', { className: 'bar' }, k);
    el('b', { textContent: t.nama }, h); el('span', { className: kit.kurang.length ? 'kuning' : 'ok', textContent: kit.kurang.length ? `kurang: ${kit.kurang.join(', ')}` : 'lengkap ✓' }, h);
    const utama = t.jenis === 'kucing' ? 'duduk' : 'pose';
    if (t.jenis !== 'kucing') {
      const lb = el('label', { className: 'ket' }, h); lb.append('Bawahan '); const sb2 = el('select', {}, lb);
      [['celana', 'celana (kaki digambar ulang, lutut menekuk)'], ['rok', 'rok'], ['daster', 'daster / gaun'], ['sarung', 'sarung']].forEach(([v, n]) => el('option', { value: v, textContent: n, selected: (t.pakaian || 'celana') === v }, sb2));
      sb2.onchange = async () => { t.pakaian = sb2.value; t.pakaianDiatur = true; await simpan.kitab(); PROD = null; msg('Tersimpan. Rok, daster, dan sarung memakai kaki dari gambar asli.'); };
      const lt = el('label', { className: 'ket' }, h); lt.append('Tinggi '); const st2 = el('select', {}, lt);
      const rel = tinggiRelatif(t); [[1, 'dewasa'], [0.88, 'remaja'], [0.76, 'anak']].forEach(([v, n]) => el('option', { value: v, textContent: n, selected: Math.abs(rel - v) < 0.01 }, st2));
      st2.onchange = async () => { t.tinggi = +st2.value; await simpan.kitab(); PROD = null; msg('Tinggi tokoh tersimpan.'); };
    }
    if (AS.ada(ASET, `t:${id}:${utama}`) && t.jenis !== 'kucing') btn('🦴 Atur sendi', () => editorSendi(id), h, 'kecil');
    if (AS.ada(ASET, `t:${id}:${utama}`)) btn('▶ Lihat gerak', () => lihatGerak(id, k), h, 'kecil');
    const kisi = el('div', { className: 'kisi' }, k);
    for (const s of AS.slotTokoh(id, t)) await kotakSlot(kisi, s);
  }
  el('h3', { textContent: 'Lokasi (16:9, siang dan malam)' }, w);
  const kl = el('div', { className: 'kisi' }, w);
  for (const s of AS.semuaSlot(KITAB).filter(x => x.jenis === 'lokasi')) await kotakSlot(kl, s, 'lokasi');
  const tegak = AS.latarTegak(ASET, KITAB);
  if (tegak.length) {
    const kp = el('div', { className: 'kartu' }, w); el('h4', { textContent: `↔️ Perlebar latar tegak ke 16:9 (${tegak.length} gambar)` }, kp);
    el('p', { className: 'ket', innerHTML: 'Latar ini masih tegak. Di video lebar studio otomatis memotong bagian tengahnya lalu memperbesarnya, jadi tetap bisa dipakai. Untuk hasil tajam, minta Gemini memperluas gambar yang sama ke kiri dan kanan: <b>unduh gambar lama</b>, buka percakapan Gemini baru, lampirkan gambarnya, tempel <b>prompt</b>, lalu unggah hasilnya lewat tombol <b>ganti</b> di kotak latar yang sama di atas. Studio langsung memakai versi lebar, juga untuk Shorts.' }, kp);
    const tp = el('table', { className: 't' }, kp);
    for (const sl of tegak) {
      const [, id, wk] = sl.split(':'), r = el('tr', {}, tp); el('td', { textContent: `${KITAB.lokasi[id]?.nama || id} · ${wk}` }, r);
      const td = el('td', {}, r);
      btn('⬇️ Unduh gambar lama', async () => { const bl = await idb(ASET[sl].k); if (bl) unduh(bl, `latar-${id}-${wk}-tegak.${(bl.type || '').includes('png') ? 'png' : 'jpg'}`); }, td, 'kecil');
      btn('📋 Salin prompt perlebar', () => salin(AS.promptPerlebar(sl, KITAB)), td, 'kecil');
    }
  }
  el('h3', { textContent: 'Benda sisipan' }, w);
  const kb = el('div', { className: 'kisi' }, w);
  for (const s of AS.semuaSlot(KITAB).filter(x => x.jenis === 'benda')) await kotakSlot(kb, s);
}
async function kotakSlot(kisi, s, kelas = '') {
  const a = ASET[s.slot], cek = a?.cek, st = !a ? 'kosong' : cek && cek.status !== 'hijau' ? 'kuning' : 'ada';
  const d = el('div', { className: `slot ${st} ${kelas}`, title: s.isi || '' }, kisi), gb = el('div', { className: 'gb' }, d);
  if (a) el('img', { src: await thumb(s.slot) }, gb); else el('span', { className: 'ket', textContent: s.bagian === 'biasa' ? '= pose A' : 'belum ada' }, gb);
  const nama = s.jenis === 'tokoh' ? s.bagian : s.jenis === 'lokasi' ? `${KITAB.lokasi[s.lokasi]?.nama} · ${s.waktu}` : KITAB.benda[s.benda]?.nama;
  el('div', { className: 'nm', textContent: nama }, d);
  if (cek) el('div', { className: 'ket', textContent: cek.status === 'hijau' ? 'kepala pas ✓' : cek.status === 'kuning' ? `kepala digeser ${Math.round(cek.geser * 1000) / 10}%` : 'wajah tidak cocok, buat ulang' }, d);
  if (a && a.w && s.jenis === 'lokasi' && a.w < a.h) el('div', { className: 'ket', textContent: 'versi lama tegak' }, d);
  const b = el('div', { className: 'bar', style: 'justify-content:center;margin:2px 0' }, d), li = el('label', { className: 'chip', textContent: a ? 'ganti' : 'unggah' }, b), fi = el('input', { type: 'file', accept: 'image/*', hidden: true }, li);
  fi.onchange = async () => { const f = fi.files[0]; if (!f) return; await AS.simpanSlot(ASET, KITAB, s, await AS.bacaBerkas(f)); await simpan.aset(); await simpan.kitab(); PROD = null; asetUI(); };
  if (a && s.jenis === 'lokasi') btn('↕ lantai', () => editorLantai(s.slot), b, 'kecil');
  if (a) btn('✕', async () => { if (!confirm('Hapus gambar ini?')) return; await hapus(a.k); lupakan(a.k); delete ASET[s.slot]; await simpan.aset(); PROD = null; asetUI(); }, b, 'kecil');
}
/* garis lantai latar: tempat telapak semua tokoh berpijak */
async function editorLantai(slot) {
  const a = ASET[slot]; if (!a) return; const [, id, wk] = slot.split(':');
  const w = $('aset'); w.textContent = ''; el('h2', { textContent: `↕ Garis lantai · ${KITAB.lokasi[id]?.nama || id} (${wk})` }, w);
  el('p', { className: 'ket', textContent: 'Geser garis kuning ke tempat kaki tokoh seharusnya berpijak: di lantai atau jalan yang terbuka, bukan di atas meja, lis, atau etalase. Semua tokoh di lokasi ini berdiri di garis itu, dan latar digeser atau diperbesar sedikit supaya garisnya pas di bawah layar.' }, w);
  const box = el('div', { style: 'position:relative;display:inline-block;max-width:100%' }, w), img = el('img', { src: await thumb(slot), style: 'max-height:70vh;max-width:100%;display:block;border-radius:8px' }, box);
  const garis = el('div', { style: 'position:absolute;left:0;right:0;height:0;border-top:4px solid #FFD166;box-shadow:0 0 0 1px #2E1C24;pointer-events:none' }, box);
  const kaki = el('div', { textContent: '👟 👟', style: 'position:absolute;left:50%;transform:translate(-50%,-100%);font-size:28px;pointer-events:none' }, box);
  let f = +a.lantai || (a.h > a.w ? 0.78 : 0.84);
  const tempat = () => { garis.style.top = (f * 100) + '%'; kaki.style.top = (f * 100) + '%'; nilai.textContent = Math.round(f * 100) + '% dari atas'; };
  const b = el('div', { className: 'bar' }, w), r = el('input', { type: 'range', min: 0.4, max: 0.98, step: 0.005, value: f, style: 'flex:1' }, b), nilai = el('span', { className: 'ket' }, b);
  r.oninput = () => { f = +r.value; tempat(); };
  box.onpointerdown = e => { const g = img.getBoundingClientRect(); const ubah = ev => { f = Math.max(0.4, Math.min(0.98, (ev.clientY - g.top) / g.height)); r.value = f; tempat(); }; ubah(e); box.onpointermove = ev => ev.buttons && ubah(ev); };
  tempat();
  const b2 = el('div', { className: 'bar' }, w);
  btn('💾 Simpan garis lantai', async () => { a.lantai = Math.round(f * 1000) / 1000; await simpan.aset(); PROD = null; msg('Garis lantai tersimpan.'); asetUI(); }, b2, 'utama');
  btn('Pakai bawaan', async () => { delete a.lantai; await simpan.aset(); PROD = null; asetUI(); }, b2);
  btn('Kembali', asetUI, b2);
}
async function muatAsetAwal() {
  const daftar = [
    ['t:dodo:pose', 'dodo-pose.jpg'], ['t:dodo:setengah', 'dodo-setengah.jpg'], ['t:dodo:lebar', 'dodo-lebar.jpg'], ['t:dodo:merem', 'dodo-merem.jpg'], ['t:dodo:kaget', 'dodo-kaget.jpg'],
    ['t:pak_rt:duduk', 'pakrt-santai.jpg'], ['t:pak_rt:santai', 'pakrt-santai.jpg'], ['t:pak_rt:sinis', 'pakrt-sinis.jpg'], ['t:pak_rt:kaget', 'pakrt-kaget.jpg'],
    ...['gerbang', 'teras', 'kamar', 'dapur', 'kamarmandi', 'jemuran', 'warung', 'minimarket'].map(l => [`l:${l}:${l === 'gerbang' ? 'malam' : 'siang'}`, `latar-${l}.jpg`])
  ];
  const ada = daftar.filter(([s]) => ASET[s]);
  if (ada.length && !confirm(`${ada.length} slot sudah berisi gambar. Lewati slot yang sudah ada?`)) return;
  let n = 0;
  for (const [slot, f] of daftar) {
    if (ASET[slot]) continue;
    const s = AS.semuaSlot(KITAB).find(x => x.slot === slot); if (!s) continue;
    msg(`Memuat ${++n}…`);
    const r = await fetch('contoh/kos/' + f); if (!r.ok) continue;
    await AS.simpanSlot(ASET, KITAB, s, await createImageBitmap(await r.blob()));
  }
  await simpan.aset(); await simpan.kitab(); PROD = null; msg(`${n} aset awal dimuat. Latar lama berbentuk tegak 9:16: tetap bisa dipakai, tapi kamera tidak bisa bergeser jauh. Buat versi 16:9 lewat gelombang lokasi.`); asetUI();
}
async function editorSendi(id) {
  const t = KITAB.tokoh[id], a = ASET[`t:${id}:pose`]; if (!a || !t.rig) return;
  const w = $('aset'); w.textContent = '';
  el('h2', { textContent: `🦴 Sendi ${t.nama}` }, w);
  el('p', { className: 'ket', textContent: 'Geser titik merah ke sendi yang benar di gambar pose A. Leher = batas dagu dan leher (kepala dipotong di garis ini). Pergelangan = ujung lengan sebelum telapak tangan. Mata kaki = di atas sepatu.' }, w);
  const box = el('div', { className: 'sendi' }, w), img = el('img', { src: await thumb(`t:${id}:pose`) }, box);
  await new Promise(r => img.complete ? r() : img.onload = r);
  const sk = () => img.clientWidth / a.w;
  for (const [k, nama] of Object.entries(AS.NAMA_SENDI)) {
    const p = t.rig[k]; if (!p) continue;
    const titik = el('i', {}, box); el('b', { textContent: nama }, titik);
    const tempat = () => { titik.style.left = p[0] * sk() + 'px'; titik.style.top = p[1] * sk() + 'px'; }; tempat();
    titik.onpointerdown = e => { e.preventDefault(); titik.setPointerCapture(e.pointerId); titik.onpointermove = ev => { const r = img.getBoundingClientRect(); p[0] = Math.max(0, Math.min(a.w, (ev.clientX - r.left) / sk())); p[1] = Math.max(0, Math.min(a.h, (ev.clientY - r.top) / sk())); tempat(); }; titik.onpointerup = () => { titik.onpointermove = null; }; };
  }
  const b = el('div', { className: 'bar' }, w);
  btn('💾 Simpan sendi', async () => { t.rig.manual = true; delete t.rig.otomatis; await simpan.kitab(); PROD = null; msg('Sendi tersimpan.'); asetUI(); }, b, 'utama');
  btn('↺ Hitung ulang otomatis', async () => { const c = await AS.kanvasDari(a.k); t.rig = AS.rangkaOtomatis(c, t.jenis); await simpan.kitab(); editorSendi(id); }, b);
  btn('Kembali', asetUI, b);
}
let animGerak = null;
async function lihatGerak(id, wadah) {
  if (animGerak) { cancelAnimationFrame(animGerak.raf); animGerak.cv.remove(); animGerak = null; }
  const R = await siapkanTokoh(id, KITAB.tokoh[id], ASET); if (!R) return msg('Paket tokoh belum cukup (perlu pose A dan sendi).');
  const cv = el('canvas', { width: 540, height: 760, style: 'display:block;margin:8px auto;background:#BFE7FF;border-radius:10px;max-width:100%' }, wadah), c = cv.getContext('2d');
  const t0 = performance.now(), wajahUrut = ['biasa', 'setengah', 'lebar', 'setengah', 'biasa', 'kaget', 'curiga', 'senang', 'merem'];
  const langkah = () => {
    if (!cv.isConnected) { animGerak = null; return; }
    const t = (performance.now() - t0) / 1000, siklus = t % 12; c.fillStyle = '#BFE7FF'; c.fillRect(0, 0, 540, 760); c.fillStyle = '#8ED1B0'; c.fillRect(0, 640, 540, 120);
    const tinggi = 560, skala = tinggi / tinggiRig(R); let x = 270, jalan = 0, fase = 0, aksi = 'diam', wajah = 'biasa';
    if (siklus < 4) { const S = tinggi * 0.11 * 2, v = S / 1.15, d = v * siklus; x = 270 - 220 + (d % 440); jalan = 1; fase = d / S; }
    else if (siklus < 8) { aksi = 'bicara'; wajah = wajahUrut[Math.floor(siklus * 6) % 4]; }
    else { aksi = siklus < 10 ? 'tunjuk' : 'angkat_tangan'; wajah = wajahUrut[5 + Math.floor((siklus - 8) / 1) % 4]; }
    const P = hitungPose(R, { aksi, t, arah: 1, jalan, fase, bicara: aksi === 'bicara' ? 0.6 : 0 });
    gambarTokoh(c, R, P, { x, y: 690, skala, wajah: R.jenis === 'kucing' ? (siklus < 4 ? 'santai' : wajah === 'kaget' ? 'kaget' : 'sinis') : wajah, goyangRambut: Math.sin(t * 7) * R.h * 0.004 * jalan, tali: Math.sin(t * 6) * 0.3 * jalan, arah: 1, jalan, t });
    c.fillStyle = '#1B2A4A'; c.font = '20px system-ui'; c.fillText(siklus < 4 ? (R.rok ? 'bergeser (rok tidak terbelah)' : 'melangkah') : siklus < 8 ? 'bicara (mulut 3 bentuk, tangan diam)' : siklus < 10 ? 'menunjuk setinggi dada' : 'kaget, dua tangan terbuka', 16, 30);
    animGerak.raf = requestAnimationFrame(langkah);
  };
  animGerak = { cv, raf: 0 }; langkah();
}

/* ======================= 💡 IDE ======================= */
function ideUI() {
  const w = $('ide'); w.textContent = ''; el('h2', { textContent: '💡 Ide episode' }, w); if (perluEp(w)) return;
  pilihFormatUI(w, ideUI); el('p', { className: 'ket', textContent: formatEp() === 'panjang' ? 'Video panjang 16:9: ide, naskah, dan juri disetel untuk 4–8 menit dengan beberapa bab; teks unggah YouTube memuat daftar bab.' : 'Shorts 9:16: ide, naskah, dan juri disetel untuk 90–150 detik (batas Shorts 3 menit).' }, w);
  const pilihan = el('div', { className: 'bar' }, w); el('b', { textContent: 'Sumber ide:' }, pilihan);
  [['keresahan', '😩 Keresahan sehari-hari (utama)'], ['tren', '🔥 Tren viral'], ['tema', '📚 Tema volume']].forEach(([v, n]) => { const c = el('span', { className: 'chip' + (EP.sumber === v ? ' on' : ''), textContent: n }, pilihan); c.onclick = async () => { EP.sumber = v; await simpan.eps(); ideUI(); }; });
  const k = el('div', { className: 'kartu' }, w);
  if (EP.sumber === 'keresahan') {
    el('p', { className: 'ket', textContent: 'Ketik keresahan sendiri atau klik salah satu contoh. Kosongkan bila AI boleh memilih.' }, k);
    const bk = el('div', {}, k); BANK_KERESAHAN.forEach(x => { const c = el('span', { className: 'chip', textContent: x }, bk); c.onclick = () => { inp.value = x; EP.masukan = x; simpan.eps(); }; });
  } else if (EP.sumber === 'tren') {
    el('p', { className: 'ket', innerHTML: 'Riset tren lewat Gemini atau ChatGPT yang bisa mencari web. Topik tanpa sumber atau lebih dari 14 hari ditolak. Ide tren wajib punya <b>jembatan perilaku</b> dan harus tetap jalan tanpa trennya.' }, k);
    const b = el('div', { className: 'bar' }, k); btn('Salin prompt riset viral', () => salin(promptRisetViral({ seri: { nama: 'Kos Tanggal Tua (Shorts animasi)' } })), b);
    const ta = el('textarea', { rows: 3, placeholder: 'Tempel jawaban riset viral (JSON)' }, k), b2 = el('div', { className: 'bar' }, k);
    btn('Masukkan topik', async () => { try { const r = periksaRiset(ambilJson(ta.value)); VIRAL = r.terima.concat(VIRAL).slice(0, 40); await simpan.viral(); msg(`${r.terima.length} topik masuk, ${r.tolak.length} ditolak.`); ideUI(); } catch (e) { msg(e.message); } }, b2);
    const segar = viralSegar(VIRAL); EP.viralDipilih = EP.viralDipilih || [];
    segar.forEach(v => { const c = el('span', { className: 'chip' + (EP.viralDipilih.includes(v.id) ? ' on' : ''), textContent: `${v.judul} (${v.tanggal})`, title: v.ringkas }, k); c.onclick = async () => { EP.viralDipilih = EP.viralDipilih.includes(v.id) ? EP.viralDipilih.filter(x => x !== v.id) : EP.viralDipilih.concat(v.id); await simpan.eps(); ideUI(); }; });
    if (!segar.length) el('p', { className: 'ket', textContent: 'Belum ada topik segar. Atau ketik trennya sendiri di kotak bawah.' }, k);
  } else {
    const v = KITAB.volume.find(x => x.aktif) || KITAB.volume[0]; el('p', { innerHTML: `Tema aktif: <b>Vol.${v.no} "${esc(v.judul)}"</b>, ${esc(v.isi)}. Ganti di 📖 Kitab.` }, k);
  }
  const inp = el('input', { value: EP.masukan || '', placeholder: 'keresahan / tren / sudut tema (opsional)', style: 'width:100%;box-sizing:border-box' }, k); inp.oninput = () => { EP.masukan = inp.value; simpanNanti(simpan.eps); };
  const cat = el('input', { value: EP.catatan || '', placeholder: 'catatan untuk AI (opsional)', style: 'width:100%;box-sizing:border-box;margin-top:6px' }, k); cat.oninput = () => { EP.catatan = cat.value; simpanNanti(simpan.eps); };
  const arsip = EPS.filter(e => e !== EP && e.paket).map(e => `${e.paket.judul} (jawaban: ${e.paket.inti?.ternyata || (e.paket.twist || []).slice(-1)[0] || ''})`);
  const b = el('div', { className: 'bar' }, w);
  btn('1. Salin prompt ide (ChatGPT)', () => salin(promptIde({ kitab: KITAB, sumber: EP.sumber, masukan: EP.masukan, viral: VIRAL.filter(v => (EP.viralDipilih || []).includes(v.id)), arsip, catatan: EP.catatan, format: formatEp() })), b, 'utama');
  const ta = el('textarea', { rows: 4, placeholder: '2. Tempel jawaban ide dari ChatGPT' }, w), b2 = el('div', { className: 'bar' }, w);
  btn('Masukkan ide', async () => { try { EP.ide = periksaIde(ambilJson(ta.value)); EP.nilaiIde = []; await simpan.eps(); ideUI(); } catch (e) { msg(e.message); } }, b2);
  if (EP.ide.length) {
    const b3 = el('div', { className: 'bar' }, w);
    btn('3. Salin prompt juri ide (Gemini)', () => salin(promptJuriIde({ ideList: EP.ide, format: formatEp() })), b3, 'utama');
    const tj = el('textarea', { rows: 3, placeholder: '4. Tempel jawaban nilai dari Gemini' }, w), b4 = el('div', { className: 'bar' }, w);
    btn('Masukkan nilai', async () => { try { EP.nilaiIde = periksaNilaiIde(ambilJson(tj.value), EP.ide.length, formatEp()); await simpan.eps(); ideUI(); } catch (e) { msg(e.message); } }, b4);
    EP.ide.forEach((x, i) => {
      const n = EP.nilaiIde.find(v => v.no === i + 1), kk = el('div', { className: 'kartu', style: EP.ideDipilih === x || EP.ideDipilih?.judul === x.judul ? 'border-color:#FFD166;background:#FFFBEA' : '' }, w);
      const h = el('div', { className: 'bar' }, kk); el('b', { textContent: `${i + 1}. ${x.judul}` }, h);
      if (n) el('span', { className: 'skor ' + skorKelas(n.min), textContent: `min ${n.min} · rata ${n.rata}` }, h);
      if (x.tolak) el('span', { className: 'err', textContent: 'ditolak' }, h);
      el('div', { className: 'ket', innerHTML: `${x.ternyata ? `<b>Janggal:</b> ${esc(x.kejanggalan)}<br><b>Semua mengira:</b> ${esc(x.semua_mengira)}<br><b>Ternyata:</b> ${esc(x.ternyata)}<br><b>Oh iya:</b> ${esc(x.oh_iya)}<br><b>Dua kalimat:</b> ${esc(x.cerita_dua_kalimat || '')}` : `${esc(x.pertanyaan)}<br>Beat: ${esc((x.beat || []).join(' → '))}<br>Twist: ${esc((x.twist || []).join(' → '))}`}<br>Frame pertama: "<b>${esc(x.teks_frame_pertama)}</b>" · Penutup: ${esc(x.pertanyaan_penutup)}${x.tren ? `<br>Tren: ${esc(x.tren)} · jembatan: ${esc(x.jembatan_perilaku)}` : ''}${x.catatan?.length ? `<br><span class="kuning">${esc(x.catatan.join('; '))}</span>` : ''}` }, kk);
      if (n) el('div', { className: 'ket', innerHTML: Object.keys({ ...KRITERIA_IDE, ...n.kriteria }).map(k2 => `${k2} <span class="skor ${skorKelas(+n.kriteria[k2])}">${n.kriteria[k2] ?? '-'}</span>`).join(' ') + (n.kata_penonton ? `<br><b>Kata penonton:</b> “${esc(n.kata_penonton)}”` : '') + (n.perbaikan ? `<br>Perbaikan: ${esc(n.perbaikan)}` : '') }, kk);
      btn(EP.ideDipilih?.judul === x.judul ? '✓ Terpilih' : 'Pilih ide ini', async () => { if (x.tolak && !confirm('Ide ini ditolak pemeriksa. Tetap pilih?')) return; if (n && !n.lolos && !confirm(`Nilai minimal ${n.min} (< ${NILAI_MIN}). Tetap pilih?`)) return; EP.ideDipilih = x; EP.uji3 = false; await simpan.eps(); epBar(); ideUI(); }, el('div', { className: 'bar' }, kk), 'kecil');
    });
  }
  if (EP.ideDipilih) {
    const u = el('div', { className: 'uji3', style: 'margin-top:12px' }, w);
    el('div', { textContent: 'GERBANG TERAKHIR · UJI 3 DETIK', style: 'font-size:12px;letter-spacing:.1em;color:#9fb3cc' }, u);
    el('div', { className: 'f', textContent: String(EP.ideDipilih.teks_frame_pertama || '').toUpperCase() }, u);
    el('div', { className: 'j', textContent: EP.ideDipilih.judul }, u);
    const l = el('label', { style: 'display:block;margin-top:10px' }, u), cb = el('input', { type: 'checkbox', checked: !!EP.uji3 }, l);
    l.append(' Dalam 3 detik saya langsung tahu apa yang janggal dan ingin tahu jawabannya.');
    cb.onchange = async () => { EP.uji3 = cb.checked; await simpan.eps(); ideUI(); };
    if (EP.uji3) btn('Lanjut ke 📝 Naskah →', () => bukaTab('naskah'), el('div', { className: 'bar', style: 'justify-content:center' }, u), 'utama');
  }
}

/* ======================= 📝 NASKAH & SUARA ======================= */
let SUARA = null; // { epId, data, env, awal, dur }
function naskahUI() {
  const w = $('naskah'); w.textContent = ''; el('h2', { textContent: '📝 Naskah & suara' }, w); if (perluEp(w)) return;
  pilihFormatUI(w, naskahUI);
  if (!EP.ideDipilih) { el('p', { className: 'ket', textContent: 'Pilih ide dulu di tab 💡 Ide.' }, w); }
  else el('div', { className: 'kartu', innerHTML: `<b>Ide:</b> ${esc(EP.ideDipilih.judul)}<br><span class="ket">${esc(EP.ideDipilih.pertanyaan)}</span>${EP.uji3 ? '' : '<br><span class="kuning">Uji 3 detik belum dicentang.</span>'}` }, w);
  const b = el('div', { className: 'bar' }, w);
  btn('1. Salin prompt naskah (ChatGPT)', () => { if (!EP.ideDipilih) return msg('Pilih ide dulu.'); salin(promptNaskah({ kitab: KITAB, aset: ASET, ide: EP.ideDipilih, catatan: EP.catatan, format: formatEp() })); }, b, 'utama');
  el('span', { className: 'ket', textContent: 'Prompt memuat Kitab, daftar aset yang sudah ada (naskah hanya boleh memakai itu), aturan suara, dan format paket JSON.' }, b);
  const ta = el('textarea', { rows: 6, placeholder: '2. Tempel paket JSON dari ChatGPT' }, w), b2 = el('div', { className: 'bar' }, w);
  btn('Periksa & simpan paket', async () => {
    let p; try { p = ambilPaket(ta.value); } catch (e) { EP.periksa = { tidakTerbaca: e.message, merah: [e.message], kuning: [], biru: [], kurang: [] }; await simpan.eps(); naskahUI(); return msg('Paket tidak terbaca.'); }
    const hasil = periksaPaket(p, KITAB, ASET, formatEp()); EP.periksa = hasil;
    if (!hasil.merah.length) {
      const lamaJson = JSON.stringify(EP.paket?.adegan || null), baruJson = JSON.stringify(p.adegan);
      if (EP.paket && lamaJson !== baruJson && EP.audio) { if (!confirm('Paket baru mengubah adegan. Potongan suara lama akan direset. Lanjut?')) return; EP.audio = null; EP.tts = []; SUARA = null; await hapusAwalan(`au__${EP.id}__`); await hapusAwalan(`tts__${EP.id}__`); }
      for (const tb of p.label?.tamu_baru || []) if (KITAB.tokoh[tb.id]) { Object.assign(KITAB.tokoh[tb.id], { nama: tb.nama || KITAB.tokoh[tb.id].nama, tampilan: tb.tampilan || KITAB.tokoh[tb.id].tampilan, aktif: true }); await simpan.kitab(); }
      EP.paket = p; EP.label = { sumber_ide: p.label?.sumber_ide, tamu: p.label?.tamu || [], lokasi: [...new Set(p.adegan.map(a => a.lokasi))], tema: p.label?.tema_volume || '' }; EP.nilai = null; EP.penonton = null; EP.cocokInti = null; EP.cekManusia = false; PROD = null;
    }
    await simpan.eps(); epBar(); naskahUI();
  }, b2, 'utama');
  const h = EP.periksa;
  if (h) {
    const k = el('div', { className: 'kartu' }, w);
    if (h.tidakTerbaca) { // v1.3.2: jawaban tidak berisi paket; jangan tampilkan daftar kolom kosong
      el('h4', { textContent: '❌ Paket tidak terbaca' }, k); el('div', { className: 'pesan m', textContent: h.tidakTerbaca }, k);
      btn('Salin permintaan kirim ulang (ChatGPT)', () => salin(PROMPT_KIRIM_ULANG), el('div', { className: 'bar' }, k), 'utama');
    } else {
    el('h4', { textContent: h.merah.length ? '❌ Paket ditolak' : '✅ Paket diterima' }, k);
    h.merah.forEach(x => el('div', { className: 'pesan m', textContent: x }, k)); h.kuning.forEach(x => el('div', { className: 'pesan k', textContent: x }, k)); h.biru.forEach(x => el('div', { className: 'pesan b', textContent: x }, k));
    if (h.kurang.length) { el('div', { className: 'pesan m', innerHTML: `<b>Aset belum ada (buat sebelum produksi):</b> ${esc(h.kurang.join(', '))}. Buka 🧩 Pustaka aset.` }, k); }
    if (h.merah.length) btn('Salin prompt perbaikan (ChatGPT)', () => salin(promptPerbaikan(h.merah.concat(h.kuning.filter(x => /kata|tanpa arahan/.test(x))))), el('div', { className: 'bar' }, k), 'utama');
    }
  }
  if (!EP.paket) return;
  const p = EP.paket;
  el('h3', { textContent: `Paket: ${p.judul}` }, w);
  el('p', { className: 'ket', textContent: `${p.adegan.length} adegan · perkiraan ${Math.round(perkiraanDurasi(p))} detik${EP.audio?.dur ? ` · suara asli ${detik(EP.audio.dur)} detik` : ''} · target ${F_().target[0]}–${F_().target[1]} detik · palet ${(p.palet || []).join(' + ')} · sumber ${p.label?.sumber_ide || '-'}` }, w);
  { const L = ambilLaju(); if (L.n) el('p', { className: 'ket', textContent: `Perkiraan memakai kecepatan bicara asli dari ${L.n} episode bersuara: ${Object.entries(L.per).map(([id, v]) => `${KITAB.tokoh[id]?.nama || id} ${detik(v)} kata/detik`).join(', ') || detik(L.umum) + ' kata/detik'}, jeda antar adegan ${detik(L.jedaAdegan)} detik.` }, w); }
  if (p.inti) el('div', { className: 'kartu', innerHTML: `<b>Inti cerita</b><br>Janggal: ${esc(p.inti.kejanggalan)}<br>Semua mengira: ${esc(p.inti.semua_mengira)}<br>Ternyata: <b>${esc(p.inti.ternyata)}</b><br>Oh iya: ${esc(p.inti.oh_iya)}` }, w);
  juriPenontonUI(w, p);
  if (EP.nilai) { // nilai juri lama (sebelum v1.2) tetap ditampilkan
    const n = EP.nilai; el('div', { className: 'ket', innerHTML: `Nilai juri kritikus lama: min ${n.min} · rata ${n.rata}` }, w);
  }
  // ringkasan adegan
  const det = el('details', {}, w); el('summary', { textContent: 'Lihat adegan' }, det);
  const t = el('table', { className: 't' }, det);
  p.adegan.forEach((a, i) => { const r = el('tr', {}, t); el('td', { innerHTML: `<b>${i + 1}</b> ${esc(a.beat || '')}<br><span class="ket">${esc(KITAB.lokasi[a.lokasi]?.nama || a.lokasi)} · ${a.waktu} · ${a.palet || ''}${a.suasana ? ' · ' + a.suasana : ''}</span>` }, r); el('td', { innerHTML: (a.tokoh || []).map(x => `${esc(KITAB.tokoh[x.id]?.nama || x.id)} <span class="ket">(${x.aksi || 'diam'}, ${x.ekspresi || ''})</span>`).join('<br>') }, r); el('td', { innerHTML: (a.baris || []).map(x => `<b>${esc(KITAB.tokoh[x.oleh]?.nama || x.oleh)}</b> <span class="ket">[${esc(x.gaya)}]</span> ${esc(x.teks)}`).join('<br>') }, r); });
  sesuaikanUI(w);
  suaraUI(w);
}
/* 👥 juri penonton: tiga penonton menonton sekali, lalu cek inti, lalu Bapak membaca tiga cerita ulang */
function juriPenontonUI(w, p) {
  const k = el('div', { className: 'kartu' }, w); el('h4', { textContent: '👥 Uji tiga penonton (Gemini)' }, k);
  el('p', { className: 'ket', textContent: 'Gemini memerankan tiga penonton yang menggulir sekali tanpa tahu maksud penulis: Raka (anak kos), Sinta (pekerja di angkot), Bu Rina (ibu muda). Mereka hanya melihat judul, teks layar, tokoh, dan ucapan. Naskah lolos bila minimal dua dari tiga penonton menangkap inti cerita (dicek di langkah 5) sekaligus merasakan momen "oh iya". Baris yang membingungkan tidak menggagalkan, tapi tampil sebagai saran perbaikan.' }, k);
  btn('3. Salin prompt uji penonton (Gemini)', () => salin(promptJuriPenonton({ paket: p, kitab: KITAB, format: formatEp() })), el('div', { className: 'bar' }, k), 'utama');
  const t1 = el('textarea', { rows: 3, placeholder: '4. Tempel jawaban tiga penonton dari Gemini' }, k);
  btn('Masukkan jawaban penonton', async () => { try { EP.penonton = periksaPenonton(ambilJson(t1.value), teksTontonan(p, KITAB).jumlahBaris); EP.cocokInti = null; EP.cekManusia = false; await simpan.eps(); naskahUI(); } catch (e) { msg(e.message); } }, el('div', { className: 'bar' }, k));
  if (!EP.penonton) return;
  const h = EP.penonton, nl = nilaiPenonton(h, EP.cocokInti);
  const tt = teksTontonan(p, KITAB).teks.split('\n'), baris = no => tt.find(x => x.startsWith(no + '. ')) || '';
  h.penonton.forEach(x => {
    const d = el('div', { style: 'margin:8px 0;padding:8px 10px;border:1px solid #e3e9f2;border-radius:8px;background:#fff' }, k);
    const c = EP.cocokInti?.cocok?.find(q => q.nama === x.nama);
    el('div', { innerHTML: `<b>${esc(x.nama)}</b> ${x.pergi_di_baris ? `<span class="err">pergi di baris ${x.pergi_di_baris}</span>` : '<span class="ok">menonton sampai habis</span>'} · ${x.oh_iya ? '<span class="ok">merasa "oh iya"</span>' : '<span class="kuning">tidak ada momen "oh iya"</span>'}${c ? ` · ${c.cocok ? '<span class="ok">jawaban sampai</span>' : `<span class="err">salah tangkap: ${esc(c.alasan)}</span>`}` : ''}` }, d);
    el('div', { innerHTML: `<i>“${esc(x.cerita_ulang)}”</i>` }, d);
    if (x.baris_bingung.length) el('div', { className: 'ket', innerHTML: x.baris_bingung.map(b => `<span class="err">Bingung di baris ${b.no}</span>: ${esc(b.kenapa)}<br><span class="ket">${esc(baris(b.no))}</span>`).join('<br>') }, d);
    el('div', { className: 'ket', innerHTML: `Momen: ${esc(x.momen || '-')} · Komentar: “${esc(x.komentar || '-')}”` }, d);
  });
  if (!EP.cocokInti) {
    el('p', { className: 'ket', textContent: 'Langkah berikut di percakapan Gemini yang sama: cek apakah cerita ulang mereka cocok dengan inti yang dimaksud.' }, k);
    btn('5. Salin prompt cek inti (Gemini)', () => salin(promptCocokInti({ paket: p, hasil: h })), el('div', { className: 'bar' }, k), 'utama');
    const t2 = el('textarea', { rows: 2, placeholder: '6. Tempel jawaban cek inti' }, k);
    btn('Masukkan cek inti', async () => { try { EP.cocokInti = periksaCocok(ambilJson(t2.value)); await simpan.eps(); naskahUI(); } catch (e) { msg(e.message); } }, el('div', { className: 'bar' }, k));
  }
  el('div', { className: 'pesan ' + (nl.lolos ? 'b' : nl.tungguCocok ? 'k' : 'm'), innerHTML: nl.lolos ? `<b>Lolos uji penonton.</b> ${nl.tangkap} dari 3 penonton menangkap inti dan merasakan "oh iya".` : nl.tungguCocok ? 'Tinggal cek inti (langkah 5).' : `<b>Belum lolos:</b> ${esc(nl.alasan.join('; '))}.` }, k);
  if (nl.saran.length) el('div', { className: 'pesan k', innerHTML: `<b>Saran (tidak wajib):</b> ${esc(nl.saran.join('; '))}. Baris bingung ditandai merah di atas.` }, k);
  if (nl.alasan.length || nl.saran.length) btn(nl.lolos ? 'Salin prompt perbaikan dari saran penonton (opsional, ChatGPT)' : 'Salin prompt perbaikan dari penonton (ChatGPT)', () => salin(promptRevisiPenonton({ hasil: h, cocok: EP.cocokInti, paket: p, kitab: KITAB })), el('div', { className: 'bar' }, k), nl.lolos ? '' : 'utama');
  // cek terakhir oleh Bapak
  const kb = el('div', { className: 'uji3', style: 'margin-top:10px' }, k);
  el('div', { textContent: 'CEK TERAKHIR · BAPAK SEBAGAI PENONTON', style: 'font-size:12px;letter-spacing:.1em;color:#9fb3cc' }, kb);
  el('div', { style: 'margin:6px 0', innerHTML: `Yang dimaksud: <b>${esc(p.inti?.cerita_dua_kalimat || p.inti?.ternyata || p.pertanyaan || '')}</b>` }, kb);
  const l = el('label', { style: 'display:block;margin-top:6px' }, kb), cb = el('input', { type: 'checkbox', checked: !!EP.cekManusia }, l);
  l.append(nl.lolos ? ' Saya sudah membaca tiga cerita ulang di atas, dan itu memang cerita yang saya maksud. Naskah boleh lanjut ke suara.' : ' Belum lolos, tapi saya sudah membaca cerita ulangnya dan memutuskan tetap lanjut ke suara.');
  cb.onchange = async () => { EP.cekManusia = cb.checked; await simpan.eps(); naskahUI(); };
}
/* 🔁 penyesuaian suara: paket lama → narator dominan, cerita sama. Naskah dan suara lama dicadangkan. */
function porsiNarator(p) { const nar = KITAB.narator; let a = 0, b = 0; (p.adegan || []).forEach(x => (x.baris || []).forEach(y => { const n = String(y.teks || '').split(/\s+/).filter(Boolean).length; b += n; if (y.oleh === nar) a += n; })); return b ? a / b : 1; }
async function salinBlob(dariAwal, keAwal) { for (const k of await semuaKunci()) if (String(k).startsWith(dariAwal)) await idb(keAwal + String(k).slice(dariAwal.length), await idb(k)); }
function sesuaikanUI(w) {
  const p = EP.paket, porsi = porsiNarator(p), lain = [...new Set(p.adegan.flatMap(a => (a.baris || []).map(b => b.oleh)))].filter(x => x !== KITAB.narator);
  const k = el('details', { className: 'kartu', open: porsi < 0.75 || lain.length > 1 }, w);
  el('summary', { innerHTML: `<b>🔁 Penyesuaian suara: jadikan narator dominan</b> <span class="ket">(sekarang narator ${Math.round(porsi * 100)}% kata, ${lain.length} suara lain)</span>` }, k);
  el('p', { className: 'ket', textContent: 'Untuk naskah lama atau yang terlalu banyak dialog. AI menulis ulang ucapan saja: Pak RT bercerita 80–90%, maksimal 1 suara lain, cerita, hook, punchline, dan jumlah adegan tetap. Naskah dan suara lama dicadangkan dan bisa dikembalikan. Setelah diterapkan, suara harus dibuat ulang.' }, k);
  btn('1. Salin prompt penyesuaian (ChatGPT)', () => salin(promptSesuaikanNarator({ paket: p, kitab: KITAB })), el('div', { className: 'bar' }, k), 'utama');
  const ta = el('textarea', { rows: 4, placeholder: '2. Tempel jawaban ChatGPT (blok JSON). Kalau ChatGPT memberi file unduhan, pakai tombol "Buka file jawaban".' }, k), b = el('div', { className: 'bar' }, k), info = el('div', {}, k);
  // v1.3: jawaban boleh dari file (ChatGPT kadang memberi file .json/.txt untuk jawaban panjang)
  const lf = el('label', { className: 'chip' }, b); lf.append('📂 Buka file jawaban'); const fi = el('input', { type: 'file', accept: '.json,.txt,application/json,text/plain', hidden: true }, lf);
  fi.onchange = async () => { const f = fi.files[0]; if (!f) return; try { ta.value = await f.text(); msg(`File "${f.name}" dimuat. Klik Periksa & terapkan.`); } catch (e) { msg('File tidak terbaca: ' + (e.message || e)); } fi.value = ''; };
  btn('Periksa & terapkan', async () => { try {
    let baru; info.textContent = '';
    try { let utuh = null; try { utuh = ambilPaket(ta.value); } catch (e0) { } baru = utuh && utuh.adegan.some(a => a.lokasi) ? utuh : gabungSesuaian(p, kandidatJson(ta.value).filter(x => x && (Array.isArray(x.adegan) || Array.isArray(x))).slice(-1)[0] ?? ambilJson(ta.value)); }
    catch (e) { el('div', { className: 'pesan m', textContent: e.message }, info); return msg(e.message); }
    const h = periksaPaket(baru, KITAB, ASET, formatEp());
    // v1.3: penyesuaian hanya mengubah ucapan. Masalah yang sudah ada di naskah lama (judul, label, ketukan, aturan yang
    // lebih baru dari naskahnya) tidak boleh menghalangi; hanya masalah baru dari ucapan hasil penyesuaian yang ditolak.
    const lamaMerah = new Set(periksaPaket(p, KITAB, ASET, formatEp()).merah);
    const bawaan = h.merah.filter(x => lamaMerah.has(x) || x.startsWith('Perkiraan durasi'));
    h.merah = h.merah.filter(x => !bawaan.includes(x)); bawaan.forEach(x => h.kuning.unshift(`Sudah ada sejak naskah lama (tidak menghalangi): ${x}`));
    if ((baru.adegan || []).length !== p.adegan.length) h.merah.unshift(`Jumlah adegan berubah (${p.adegan.length} → ${(baru.adegan || []).length}).`);
    const ubahLokasi = p.adegan.filter((a, i) => baru.adegan?.[i] && (a.lokasi !== baru.adegan[i].lokasi || JSON.stringify((a.tokoh || []).map(t => t.id)) !== JSON.stringify((baru.adegan[i].tokoh || []).map(t => t.id)))).length;
    if (ubahLokasi) h.kuning.unshift(`${ubahLokasi} adegan berubah lokasi atau tokohnya; seharusnya hanya ucapan yang berubah.`);
    h.merah.forEach(x => el('div', { className: 'pesan m', textContent: x }, info)); h.kuning.slice(0, 6).forEach(x => el('div', { className: 'pesan k', textContent: x }, info));
    if (h.merah.length) return btn('Salin prompt perbaikan', () => salin(promptPerbaikan(h.merah)), el('div', { className: 'bar' }, info));
    if (!confirm(`Terapkan? Narator jadi ${Math.round(porsiNarator(baru) * 100)}%. Naskah dan suara lama dicadangkan, lalu suara episode ini perlu dibuat ulang.`)) return;
    const cap = Date.now().toString(36);
    await salinBlob(`tts__${EP.id}__`, `bak__${cap}__tts__${EP.id}__`); await salinBlob(`au__${EP.id}__`, `bak__${cap}__au__${EP.id}__`);
    EP.cadangan = (EP.cadangan || []).concat({ cap, tgl: tgl(), paket: p, audio: EP.audio || null, tts: EP.tts || [], nilai: EP.nilai || null, periksa: EP.periksa || null });
    await hapusAwalan(`tts__${EP.id}__`); await hapusAwalan(`au__${EP.id}__`); await hapusAwalan(`seg__${EP.id}__`);
    EP.paket = baru; EP.periksa = h; EP.nilai = null; EP.penonton = null; EP.cocokInti = null; EP.cekManusia = false; EP.audio = null; EP.tts = []; SUARA = null; PROD = null;
    await simpan.eps(); epBar(); msg('Naskah disesuaikan. Buat suara ulang di bawah.'); naskahUI();
  } catch (e) { console.error(e); info.textContent = ''; el('div', { className: 'pesan m', textContent: `Penyesuaian gagal: ${e.message || e}. Naskah dan suara lama tetap ada (cadangan di bawah bila sempat dibuat). Kirim tangkapan layar pesan ini kalau terulang.` }, info); } }, b, 'utama');
  (EP.cadangan || []).slice().reverse().forEach(c => {
    const r = el('div', { className: 'bar ket' }, k); r.append(`Cadangan ${c.tgl}: "${c.paket.judul}" (narator ${Math.round(porsiNarator(c.paket) * 100)}%)`);
    btn('Kembalikan naskah dan suara ini', async () => {
      if (!confirm('Kembalikan naskah dan suara cadangan ini? Naskah sekarang ikut dicadangkan dulu.')) return;
      const cap = Date.now().toString(36);
      await salinBlob(`tts__${EP.id}__`, `bak__${cap}__tts__${EP.id}__`); await salinBlob(`au__${EP.id}__`, `bak__${cap}__au__${EP.id}__`);
      const kini = { cap, tgl: tgl(), paket: EP.paket, audio: EP.audio || null, tts: EP.tts || [], nilai: EP.nilai || null, periksa: EP.periksa || null };
      await hapusAwalan(`tts__${EP.id}__`); await hapusAwalan(`au__${EP.id}__`); await hapusAwalan(`seg__${EP.id}__`);
      await salinBlob(`bak__${c.cap}__tts__${EP.id}__`, `tts__${EP.id}__`); await salinBlob(`bak__${c.cap}__au__${EP.id}__`, `au__${EP.id}__`);
      Object.assign(EP, { paket: c.paket, audio: c.audio, tts: c.tts, nilai: c.nilai, periksa: c.periksa }); EP.cadangan = EP.cadangan.filter(x => x !== c).concat(kini);
      SUARA = null; PROD = null; await simpan.eps(); epBar(); msg('Naskah dan suara cadangan dikembalikan.'); naskahUI();
    }, r, 'kecil');
  });
}
/* mode suara: 'api' (Gemini TTS dari dasbor) atau 'manual' (salin ke AI Studio, unggah WAV). Data lama tetap terbaca. */
const modeSuara = () => EP.audio?.mode || (EP.audio?.potong ? 'manual' : 'api');
const susunMode = mode => mode === 'manual' ? susunBlok(EP.paket) : susunPerAdegan(EP.paket);
const kunciBlob = (mode, i) => mode === 'manual' ? `au__${EP.id}__${i}` : `tts__${EP.id}__${i}`;
function suaraUI(w) {
  const p = EP.paket, sa = susunPerAdegan(p);
  el('h3', { textContent: '🎙️ Suara' }, w);
  if (p.inti && !EP.cekManusia && !EP.audio) { el('div', { className: 'pesan k', textContent: 'Suara dibuka setelah naskah lolos uji tiga penonton dan Bapak mencentang cek terakhir di atas. Ini supaya jatah suara tidak terpakai untuk naskah yang membingungkan.' }, w); return; }
  // --- jalur API ---
  const ka = el('div', { className: 'kartu' }, w); el('h4', { textContent: 'Buat suara langsung dari studio (Gemini)' }, ka);
  const kunci = TTS.ambilKunci();
  if (!kunci) {
    el('p', { className: 'ket', innerHTML: 'Sekali saja: buka <b>aistudio.google.com</b> → <b>Get API key</b> → <b>Create API key</b>, salin kuncinya, tempel di bawah. Kunci hanya tersimpan di browser ini, tidak ikut cadangan, tidak dikirim ke mana pun selain ke Google saat membuat suara.' }, ka);
    const b = el('div', { className: 'bar' }, ka), inp = el('input', { type: 'password', placeholder: 'tempel kunci API (AIza…)', style: 'flex:1;min-width:260px', autocomplete: 'off' }, b);
    btn('Simpan kunci', () => { if (inp.value.trim().length < 20) return msg('Kunci terlalu pendek, cek lagi.'); TTS.simpanKunci(inp.value); naskahUI(); }, b, 'utama');
  } else {
    const b = el('div', { className: 'bar' }, ka); el('span', { innerHTML: `Kunci: <code>${esc(TTS.samarkan(kunci))}</code>` }, b);
    btn('Hapus kunci dari browser ini', () => { if (confirm('Hapus kunci API dari browser ini?')) { TTS.hapusKunci(); naskahUI(); } }, b, 'kecil bahaya');
    const lm = el('label', { className: 'ket' }, b); lm.append('Model '); const im = el('input', { value: TTS.ambilModel(), style: 'width:200px' }, lm); im.onchange = () => TTS.simpanModel(im.value);
  }
  el('p', { className: 'ket', textContent: `Naskah dipecah per adegan (${sa.blok.length} potongan, maksimal 2 suara per potongan). Nama suara, arahan gaya tiap baris, dan jeda 1,5 detik antar adegan diatur otomatis, lalu semua digabung jadi satu suara episode.` }, ka);
  EP.tts = EP.tts || [];
  const tabel = el('table', { className: 't' }, ka), status = el('div', { className: 'bar' }, ka), info = el('span', { className: 'ket' }, status);
  const nama = id => KITAB.tokoh[id]?.nama || id;
  const isiTabel = async () => {
    tabel.textContent = ''; const model = TTS.ambilModel();
    for (let i = 0; i < sa.blok.length; i++) {
      const bl = sa.blok[i], r = el('tr', {}, tabel), sidik = await TTS.sidikBlok(bl, sa, KITAB, p, model), ada = await idb(kunciBlob('api', i)), cocok = ada && EP.tts[i]?.sidik === sidik;
      el('td', { textContent: `${i + 1}` }, r); el('td', { textContent: `adegan ${bl.adegan + 1}` }, r);
      el('td', { textContent: bl.penutur.map(id => `${nama(id)} (${KITAB.tokoh[id]?.suara})`).join(' + ') }, r);
      el('td', { textContent: sa.baris[bl.baris[0]].teks.slice(0, 60) + (bl.baris.length > 1 ? ` … (${bl.baris.length} baris)` : '') }, r);
      el('td', { innerHTML: cocok ? '<span class="ok">✓ siap</span>' : ada ? '<span class="kuning">naskah berubah</span>' : '<span class="ket">belum</span>' }, r);
      const td = el('td', {}, r); btn(ada ? '↻ Buat ulang' : 'Buat', () => buatSuara([i], true), td, 'kecil');
      if (ada) btn('▶', async () => { const au = new Audio(URL.createObjectURL(ada)); au.play(); }, td, 'kecil');
    }
  };
  const buatSuara = async (daftar, paksa = false) => {
    if (!TTS.ambilKunci()) return msg('Isi kunci API dulu.');
    const model = TTS.ambilModel(); document.body.style.cursor = 'progress';
    try {
      for (const i of daftar) {
        const bl = sa.blok[i], sidik = await TTS.sidikBlok(bl, sa, KITAB, p, model);
        if (!paksa && EP.tts[i]?.sidik === sidik && await idb(kunciBlob('api', i))) continue;
        info.textContent = `Membuat potongan ${i + 1} dari ${sa.blok.length}…`;
        const blob = await TTS.buatSuaraBlok(bl, sa, KITAB, p, { model, kabar: t => info.textContent = `Potongan ${i + 1}: ${t}` });
        await idb(kunciBlob('api', i), blob); EP.tts[i] = { sidik, tgl: tgl() }; await simpan.eps(); await isiTabel();
      }
      info.textContent = 'Menggabungkan dan memotong…';
      await prosesSuara('api');
    } catch (e) { console.error(e); info.innerHTML = `<span class="err">${esc(e.message || e)}</span> Potongan yang sudah jadi tetap tersimpan; klik Buat suara lagi untuk melanjutkan.`; }
    finally { document.body.style.cursor = ''; }
  };
  btn('🎙️ Buat suara', () => buatSuara(sa.blok.map((_, i) => i)), status, 'utama'); status.appendChild(info);
  isiTabel();
  el('p', { className: 'ket', textContent: `Mode suara episode ini: ${modeSuara() === 'api' ? 'Gemini dari studio' : 'manual (WAV dari AI Studio)'}.` }, w);
  if (EP.audio?.potong) btn('✂️ Potong ulang suara (pakai suara yang sudah ada)', () => prosesSuara(modeSuara()).catch(() => { }), el('div', { className: 'bar' }, w));
  // --- jalur manual (cadangan saat jatah API habis) ---
  const det = el('details', {}, w); el('summary', { textContent: 'Cara manual di AI Studio: satu kali generate, satu file WAV (dipakai saat jatah API habis)' }, det);
  const sb = susunBlok(p);
  el('p', { className: 'ket', innerHTML: `Buka <b>aistudio.google.com</b> → <b>Generate speech</b> (Playground). Di <b>Run settings</b> pasang suara di bawah. Lalu untuk tiap kotak di bawah: klik <b>+ Add speech block</b>, pilih Speaker sesuai label, salin <b>Style</b> ke kolom Style, salin <b>Teks</b> ke kotak teks. Urutkan dari atas ke bawah. Tanda <code>&lt;long pause&gt;</code> di akhir adegan biarkan ikut tersalin (itu jeda antar adegan). Terakhir Run dan unduh satu WAV.` }, det);
  sb.blok.forEach((_, bi) => {
    const ab = blokAIStudio(p, KITAB, sb, bi), d = el('div', { className: 'blokSuara' }, det);
    el('b', { textContent: `${sb.blok.length > 1 ? `File WAV ${bi + 1} dari ${sb.blok.length} · ` : ''}${ab.jumlah} speech block` }, d);
    const tb = el('div', { className: 'bar' }, d); ab.penutur.forEach(q => el('span', { className: 'chip', innerHTML: `${q.label} = <b>${esc(q.suara)}</b> (${esc(q.nama)})` }, tb));
    let no = 0;
    ab.adegan.forEach(ad => {
      el('div', { innerHTML: `<b>Adegan ${ad.no + 1}</b> <span class="ket">· ${esc(ad.lokasi)} · suasana ${esc(ad.suasana)}</span>`, style: 'margin:10px 0 2px;padding-top:6px;border-top:1px solid #dbe3ee' }, d);
      ad.blok.forEach(q => {
        no++; const kk = el('div', { style: 'margin:4px 0 6px 10px;padding:6px 8px;background:#fff;border:1px solid #e3e9f2;border-radius:8px' }, d);
        const h = el('div', { className: 'bar', style: 'margin:0 0 4px' }, kk); el('b', { textContent: `${no}. ${q.label} · ${q.nama}` }, h);
        if (q.style) { btn('📋 Style', () => salin(q.style), h, 'kecil'); el('span', { className: 'ket', textContent: q.style }, h); }
        const b2 = el('div', { className: 'bar', style: 'margin:0' }, kk); btn('📋 Teks', () => salin(q.teks), b2, 'kecil'); el('span', { textContent: q.teks, style: 'flex:1' }, b2);
      });
    });
    const b3 = el('div', { className: 'bar' }, d), lbl = el('label', {}, b3); lbl.append('File WAV: '); const fi = el('input', { type: 'file', accept: 'audio/*' }, lbl);
    const inf = el('span', { className: 'ket' }, b3); idb(kunciBlob('manual', bi)).then(x => inf.textContent = x ? '✓ tersimpan' : 'belum ada');
    fi.onchange = async () => { const f = fi.files[0]; if (!f) return; await idb(kunciBlob('manual', bi), f); inf.textContent = '✓ tersimpan'; };
  });
  btn('✂️ Proses suara manual', () => prosesSuara('manual').catch(() => { }), el('div', { className: 'bar' }, det), 'utama');
  if (EP.audio?.potong) editorPotong(w, susunMode(modeSuara()));
}
async function muatSuara(sb) {
  const mode = sb.mode === 'api' ? 'api' : 'manual';
  if (SUARA && SUARA.epId === EP.id && SUARA.mode === mode) return SUARA;
  const bufs = [];
  for (let i = 0; i < sb.blok.length; i++) { const b = await idb(kunciBlob(mode, i)); if (!b) throw new Error(mode === 'api' ? `Potongan suara ${i + 1} belum dibuat. Klik 🎙️ Buat suara.` : `File WAV blok ${i + 1} belum diunggah.`); bufs.push(await dekode(b)); }
  const g = gabungMono(bufs, mode === 'api' ? sb.jeda : 0.25); const gain = normalkan(g.data);
  const env = amplop(g.data), urut = Array.from(env).sort((a, b) => a - b);
  SUARA = { epId: EP.id, mode, data: g.data, env, awal: g.awal, dur: g.dur, durBlok: bufs.map(b => b.duration), gain, p95: urut[Math.floor(urut.length * 0.95)] || 0.3 };
  return SUARA;
}
async function prosesSuara(mode) {
  try {
    msg('Memproses suara…'); SUARA = null; const sb = susunMode(mode), S = await muatSuara(sb);
    const potong = potongOtomatis(S.env, sb, S.awal, S.durBlok);
    EP.audio = { mode, potong, dur: S.dur, awal: S.awal, durBlok: S.durBlok, blok: sb.blok.length }; PROD = null; TURUNAN = null; hitungLaju();
    await simpan.eps(); epBar(); msg('Suara jadi dan terpotong otomatis. Cek garis potong di bawah.'); naskahUI();
  } catch (e) { console.error(e); msg(e.message); throw e; }
  if (EP.paket?.inti) await selaraskanSuara().catch(() => { }); // episode baru: teks langsung diselaraskan dengan suara
}
/* 🎯 awal tiap baris dari kata yang benar-benar terdengar (Whisper di browser), lalu ditempel ke jeda terdekat */
let SELARAS_JALAN = false;
async function selaraskanSuara(kabar = t => { msg(t); const el2 = $('infoSelaras'); if (el2) el2.textContent = t; }) {
  if (SELARAS_JALAN || !EP.audio?.potong) return; SELARAS_JALAN = true; const epId = EP.id;
  try {
    const sb = susunMode(EP.audio.mode || modeSuara()), S = await muatSuara(sb);
    kabar('Menyiapkan pengenal suara…');
    const asr = await SEL.siapkanPengenal(kabar), perBlok = [];
    for (let bi = 0; bi < sb.blok.length; bi++) {
      const t0 = S.awal[bi], d = S.durBlok[bi], a = Math.round(t0 * SR), seg = S.data.subarray(a, Math.min(S.data.length, a + Math.round(d * SR)));
      kabar(`Mendengarkan suara adegan ${bi + 1} dari ${sb.blok.length}…`);
      const kata = await SEL.kenali(asr, SEL.ke16k(seg, SR)), idx = sb.blok[bi].baris;
      perBlok.push({ idx, t0, h: SEL.cocokkan(kata, idx.map(i => sb.baris[i].teks)), jeda: cariJeda(S.env, t0, t0 + d, 100, 0.08) });
    }
    if (EP.id !== epId) return;
    const r = SEL.terapkan(EP.audio.potong, perBlok), kuning = r.yakin.filter(x => !x).length;
    EP.audio.potong = r.potong; EP.audio.selaras = { yakin: r.yakin, tgl: tgl() }; PROD = null; TURUNAN = null; hitungLaju();
    await simpan.eps(); kabar(kuning ? `Teks sudah diselaraskan dengan suara. ${kuning} baris berlatar kuning perlu dicek dengan ▶ (atau mode ketuk).` : 'Teks sudah diselaraskan dengan suara di semua baris.');
    if (location.hash.includes('naskah')) naskahUI();
  } catch (e) { console.error(e); kabar(`Penyelarasan belum bisa jalan (${e.message || e}). Potongan lama tetap dipakai; coba lagi saat internet stabil, atau pakai mode ketuk.`); }
  finally { SELARAS_JALAN = false; }
}
function editorPotong(w, sb) {
  const k = el('div', { className: 'kartu' }, w); el('h4', { textContent: '✂️ Garis potong per baris' }, k);
  el('p', { className: 'ket', textContent: 'Garis oranye = awal adegan, garis hijau = awal baris. Baris berlatar kuning durasinya tidak cocok dengan panjang teksnya: dengarkan dengan ▶, lalu geser garisnya (tarik di gambar gelombang, atau tombol −0,1 / +0,1 detik).' }, k);
  const ctl = el('div', { className: 'bar' }, k), geser = el('input', { type: 'range', min: 0, max: Math.max(1, EP.audio.dur - 20), step: 0.1, value: 0, style: 'flex:1' }, ctl), lbl = el('span', { className: 'ket' }, ctl);
  const cv = el('canvas', { width: 1060, height: 140, style: 'width:100%;background:#0D1526;border-radius:8px;touch-action:none' }, k), c = cv.getContext('2d');
  const ks = el('div', { className: 'bar' }, k);
  btn('🎯 Selaraskan teks dengan suara', () => selaraskanSuara(), ks, 'utama');
  el('span', { className: 'ket', id: 'infoSelaras', textContent: EP.audio.selaras ? `Diselaraskan ${EP.audio.selaras.tgl}.` : 'Studio mendengarkan suara di laptop ini dan mencocokkan kata dengan naskah, lalu menaruh awal tiap baris tepat di awal kalimatnya. Sekali unduh ±75 MB, setelah itu tersimpan di browser. Suara tidak dikirim ke mana pun.' }, ks);
  const tabel = el('table', { className: 't' }, k), JEND = 20;
  let S = null;
  const gambar = () => {
    const t0 = +geser.value, W = cv.width, H = cv.height; lbl.textContent = `${t0.toFixed(1)}–${(t0 + JEND).toFixed(1)} s`;
    c.fillStyle = '#0D1526'; c.fillRect(0, 0, W, H);
    if (S) { c.fillStyle = '#4CC9F0'; for (let x = 0; x < W; x++) { const k2 = Math.floor((t0 + x / W * JEND) * 100), v = S.env[k2] || 0; const hh = Math.min(1, v / (S.p95 * 1.3)) * H * 0.45; c.fillRect(x, H / 2 - hh, 1, hh * 2); } }
    EP.audio.potong.forEach(([a, b], i) => {
      const xa = (a - t0) / JEND * W, xb = (b - t0) / JEND * W, ganti = i === 0 || sb.baris[i].a !== sb.baris[i - 1].a;
      c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(xa, 0, xb - xa, H);
      c.fillStyle = ganti ? '#FFB703' : '#06D6A0'; c.fillRect(xa - 1, 0, 3, H); c.fillStyle = '#fff'; c.font = '12px system-ui'; c.fillText(String(i + 1), xa + 4, 14);
    });
  };
  geser.oninput = gambar;
  let tarik = -1;
  cv.onpointerdown = e => { const r = cv.getBoundingClientRect(), t = +geser.value + (e.clientX - r.left) / r.width * JEND; let best = -1, bd = 0.4; EP.audio.potong.forEach(([a], i) => { if (i && Math.abs(a - t) < bd) { bd = Math.abs(a - t); best = i; } }); tarik = best; if (best > 0) cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (tarik < 1) return; const r = cv.getBoundingClientRect(), t = +geser.value + (e.clientX - r.left) / r.width * JEND, P = EP.audio.potong; const lo = P[tarik - 1][0] + 0.2, hi = P[tarik][1] - 0.2; const v = Math.max(lo, Math.min(hi, t)); P[tarik][0] = v; P[tarik - 1][1] = Math.min(P[tarik - 1][1], v - 0.03); if (P[tarik - 1][1] < v - 1.6) P[tarik - 1][1] = v - 0.05; gambar(); };
  cv.onpointerup = async () => { if (tarik > 0) { if (EP.audio.selaras) EP.audio.selaras.yakin[tarik] = true; PROD = null; await simpan.eps(); isiTabel(); } tarik = -1; };
  let ac = null;
  const putar = async (a, b) => { if (!S) return; ac?.close(); ac = new AudioContext(); const buf = ac.createBuffer(1, S.data.length, SR); buf.copyToChannel(S.data, 0); const s = ac.createBufferSource(); s.buffer = buf; s.connect(ac.destination); s.start(0, a, b - a); };
  const isiTabel = () => {
    tabel.textContent = ''; const cek = cekPotong(sb, EP.audio.potong), P = EP.audio.potong, yk = EP.audio.selaras?.yakin;
    if (yk) cek.forEach((c2, i) => { if (yk[i] === true) c2.aneh = false; else if (yk[i] === false) { c2.aneh = true; c2.selaras = true; } });
    const kepala = el('tr', {}, tabel); ['#', 'adegan', 'penutur', 'mulai', '', 'teks'].forEach(x => el('th', { textContent: x }, kepala));
    sb.baris.forEach((x, i) => {
      const [a, b] = P[i], r = el('tr', { style: cek[i].aneh ? 'background:#FFF3CD' : '' }, tabel);
      el('td', { textContent: `${i + 1}` }, r); el('td', { textContent: `${x.a + 1}` }, r); el('td', { textContent: KITAB.tokoh[x.oleh]?.nama || x.oleh }, r);
      el('td', { textContent: `${a.toFixed(1)} s`, title: `${a.toFixed(2)}–${b.toFixed(2)}` }, r);
      const td = el('td', { style: 'white-space:nowrap' }, r);
      btn('▶', () => { geser.value = Math.max(0, a - 3); gambar(); putar(a, b); }, td, 'kecil');
      if (i > 0) { const dorong = async d => { const lo = P[i - 1][0] + 0.2, hi = P[i][1] - 0.2, v = Math.max(lo, Math.min(hi, P[i][0] + d)); P[i][0] = v; P[i - 1][1] = Math.min(Math.max(P[i - 1][1], v - 0.05), v - 0.02); if (EP.audio.selaras) EP.audio.selaras.yakin[i] = true; PROD = null; await simpan.eps(); isiTabel(); gambar(); }; btn('−0,1', () => dorong(-0.1), td, 'kecil'); btn('+0,1', () => dorong(0.1), td, 'kecil'); }
      el('td', { innerHTML: esc(x.teks) + (cek[i].aneh ? ` <span class="kuning">· ${cek[i].selaras ? 'awal kalimat tidak terdengar jelas oleh pengenal suara' : `durasi tidak cocok dengan panjang teks (${Math.round(cek[i].rasio * 100)}%)`}, cek dengan ▶</span>` : '') }, r);
    });
  };
  // 👆 ketuk saat kalimat mulai
  const kt = el('div', { className: 'kartu', style: 'background:#f7fbff' }, k); el('h4', { textContent: '👆 Ketuk saat kalimat mulai' }, kt);
  el('p', { className: 'ket', textContent: 'Cara tercepat membetulkan potongan: pilih adegan, klik Mulai, lalu ketuk tombol besar (atau tekan Spasi) setiap kali kalimat baru TERDENGAR. Waktu tiap baris langsung terisi. Ulangi per adegan bila perlu.' }, kt);
  const kb = el('div', { className: 'bar' }, kt), pilA = el('select', {}, kb);
  el('option', { value: -1, textContent: 'Semua adegan' }, pilA); [...new Set(sb.baris.map(x => x.a))].forEach(a => el('option', { value: a, textContent: `Adegan ${a + 1}` }, pilA));
  const bMulai = btn('▶ Mulai', () => mulaiKetuk(), kb, 'utama'), bKetuk = btn('👆 KETUK', () => ketuk(), kb), bHenti = btn('■ Selesai', () => hentiKetuk(true), kb);
  bKetuk.style.cssText = 'font-size:20px;padding:10px 26px;font-weight:700'; bKetuk.disabled = true; bHenti.disabled = true;
  const lk = el('div', { className: 'ket', style: 'margin-top:6px;font-size:14px' }, kt);
  let K = null; const LATENSI = 0.12;
  const mulaiKetuk = () => {
    if (!S) return msg('Suara belum termuat.');
    const a = +pilA.value, daftar = sb.baris.map((x, i) => i).filter(i => a < 0 || sb.baris[i].a === a); if (!daftar.length) return;
    const t0 = Math.max(0, EP.audio.potong[daftar[0]][0] - 1.0), ac2 = new AudioContext(), buf = ac2.createBuffer(1, S.data.length, SR); buf.copyToChannel(S.data, 0);
    const src = ac2.createBufferSource(); src.buffer = buf; src.connect(ac2.destination); src.start(0, t0);
    K = { ac: ac2, src, t0, mulai: ac2.currentTime, daftar, ke: 0 }; bKetuk.disabled = false; bHenti.disabled = false; bMulai.disabled = true; tampil(); document.activeElement?.blur?.();
  };
  const sekarang = () => K.t0 + (K.ac.currentTime - K.mulai);
  const tampil = () => { if (!K) return; const i = K.daftar[K.ke]; lk.innerHTML = i == null ? '<b>Selesai.</b> Klik ■ Selesai untuk menyimpan.' : `Ketuk saat terdengar baris <b>${i + 1}</b>: “${esc(sb.baris[i].teks.slice(0, 80))}”`; };
  const ketuk = () => {
    bKetuk.blur(); if (!K) return; const i = K.daftar[K.ke]; if (i == null) return;
    const P = EP.audio.potong, t = Math.max(0, sekarang() - LATENSI);
    P[i][0] = t; if (i > 0) P[i - 1][1] = Math.max(P[i - 1][0] + 0.2, t - 0.05); if (P[i][1] < t + 0.3) P[i][1] = t + 0.3; if (EP.audio.selaras) EP.audio.selaras.yakin[i] = true;
    K.ke++; tampil(); gambar();
  };
  const hentiKetuk = async simpanKah => {
    if (!K) return; try { K.src.stop(); K.ac.close(); } catch { } K = null; bKetuk.disabled = true; bHenti.disabled = true; bMulai.disabled = false; lk.textContent = '';
    if (simpanKah) { PROD = null; await simpan.eps(); isiTabel(); gambar(); msg('Waktu baris tersimpan.'); }
  };
  const tombolSpasi = e => { if (K && e.code === 'Space') { e.preventDefault(); ketuk(); } if (!kt.isConnected) document.removeEventListener('keydown', tombolSpasi); };
  document.addEventListener('keydown', tombolSpasi);
  isiTabel(); gambar();
  muatSuara(sb).then(s => { S = s; gambar(); }).catch(e => msg(e.message));
}

/* ======================= 🎬 PRODUKSI ======================= */
let PROD = null, putarStatus = null, TURUNAN = null;
async function produksiUI() {
  const w = $('produksi'); w.textContent = ''; el('h2', { textContent: '🎬 Produksi video' }, w); if (perluEp(w)) return;
  if (!EP.paket) { el('p', { className: 'ket', textContent: 'Simpan paket naskah dulu di tab 📝.' }, w); return; }
  pilihFormatUI(w, produksiUI);
  const h = periksaPaket(EP.paket, KITAB, ASET, formatEp());
  if (h.kurang.length) el('div', { className: 'pesan m', innerHTML: `<b>Aset belum ada:</b> ${esc(h.kurang.join(', '))}. Video tetap bisa dipratinjau dengan pengganti, tapi lengkapi dulu sebelum render final.` }, w);
  if (!EP.audio?.potong) el('div', { className: 'pesan k', textContent: 'Suara belum diproses: pratinjau memakai waktu perkiraan tanpa suara.' }, w);
  durasiUI(w);
  tampilanUI(w);
  const b = el('div', { className: 'bar' }, w);
  const uk = el('select', {}, b); el('option', { value: '9:16', textContent: 'Tegak 9:16 · 1080×1920 (Shorts, Reels, TikTok)', selected: ukuranEp() === '9:16' }, uk); el('option', { value: '16:9', textContent: 'Lebar 16:9 · 1920×1080 (YouTube biasa)', selected: ukuranEp() === '16:9' }, uk);
  uk.onchange = async () => { EP.ukuran = uk.value; PROD = null; await simpan.eps(); produksiUI(); };
  btn('Siapkan pratinjau', siapkanPratinjau, b, 'utama');
  el('div', { id: 'peringatanDur' }, w);
  const lebar = ukuranEp() === '16:9';
  if (lebar && AS.latarTegak(ASET, KITAB).some(k => (EP.paket.adegan || []).some(a => k.startsWith(`l:${a.lokasi}:`)))) el('div', { className: 'pesan b', textContent: 'Sebagian latar episode ini masih tegak. Di video lebar studio memotong bagian tengahnya lalu memperbesarnya, jadi gambarnya sedikit lebih lembut. Versi lebar bisa dibuat di 🧩 Pustaka aset → Perlebar latar tegak; begitu diunggah, studio langsung memakainya.' }, w);
  const cv = el('canvas', { id: 'cv', width: lebar ? 768 : 432, height: lebar ? 432 : 768, style: lebar ? 'max-width:100%' : '' }, w);
  const kontrol = el('div', { className: 'bar' }, w);
  const bp = btn('▶ Putar', () => putarPratinjau(bp), kontrol); const sl = el('input', { type: 'range', id: 'waktu', min: 0, step: 0.01, value: 0, style: 'flex:1' }, kontrol); const tv = el('span', { className: 'ket', id: 'tv' }, kontrol);
  sl.oninput = () => { hentikan(bp); gambarPratinjau(+sl.value); };
  const ek = el('div', { className: 'kartu' }, w); el('h4', { textContent: 'Render final' }, ek);
  el('p', { className: 'ket', textContent: 'Video dirender utuh dalam satu kali jalan (kira-kira 1–2 kali durasi videonya). Biarkan tab ini tetap terbuka dan di depan selama render. Paling andal di Chrome/Edge laptop. Waktu teks, mulut, dan suara di pratinjau sama persis dengan hasil render; pratinjau hanya bisa melewatkan bingkai kalau laptop sibuk.' }, ek);
  const bq = el('div', { className: 'bar' }, ek), lq = el('label', {}, bq); lq.append('Ukuran file: ');
  const sq = el('select', {}, lq); Object.entries(KUALITAS).forEach(([k2, q]) => el('option', { value: k2, textContent: `${q.nama} · ${q.ket}`, selected: (SET.kualitas || 'hemat') === k2 }, sq));
  sq.onchange = () => { SET.kualitas = sq.value; simpan.set(); };
  if (EP.sampul?.awal) el('span', { className: 'chip', textContent: `🖼️ Sampul ${SAMPUL.VARIAN[EP.sampul.varian || 0]} di 0,5 detik pertama` }, bq);
  penutupUI(ek);
  const be = el('div', { className: 'bar' }, ek), pr = el('div', { className: 'progres' }, be), pri = el('i', {}, pr), info = el('span', { className: 'ket' }, be);
  let batal = false;
  btn('🎞️ Render MP4', async () => {
    try {
      if (!PROD) await siapkanPratinjau(); if (h.kurang.length && !confirm('Masih ada aset yang belum ada. Tetap render?')) return;
      batal = false; document.body.style.cursor = 'progress';
      const kual = SET.kualitas || 'hemat', skq = KUALITAS[kual]?.skala || 1;
      let sampulAwal = null; if (EP.sampul?.awal) { info.textContent = 'Menyiapkan sampul…'; sampulAwal = await buatSampulKanvas(Math.round(PROD.W * skq / 2) * 2, Math.round(PROD.H * skq / 2) * 2, EP.sampul.varian || 0); }
      const r = await renderMp4(PROD, { epId: EP.id, ukuran: ukuranEp(), fps: SET.fps, setelan: SET, kualitas: kual, sampul: sampulAwal, batal: () => batal, kabar: k => { if (k.siapkanSuara) info.textContent = 'Menyiapkan suara dan musik…'; else { pri.style.width = Math.round(k.persen * 100) + '%'; info.textContent = `Adegan ${k.ai + 1} · ${Math.round(k.persen * 100)}%`; } } });
      let blob, ext = 'mp4';
      if (r.gagalCodec) { if (!confirm('Browser ini tidak bisa membuat MP4 cepat. Rekam waktu nyata (WebM, sepanjang durasi video)?')) return; const x = await rekamWebm(PROD, { setelan: SET, kabar: k => { pri.style.width = Math.round(k.persen * 100) + '%'; } }); blob = x.blob; ext = x.ext; }
      else { blob = r.blob; info.textContent = `Selesai${r.tanpaSuara ? ' (tanpa suara: browser tidak mendukung AAC)' : ''}.`; }
      if (!r.gagalCodec) info.textContent += ` Ukuran file ${(blob.size / 1048576).toFixed(0)} MB (${r.W}×${r.H}).`;
      unduh(blob, `KTT-E${String(EP.no).padStart(2, '0')}-${slug(EP.paket.judul)}${PROD.W > PROD.H ? '-16x9' : ''}${kual === '720' ? '-720p' : ''}.${ext}`);
      EP.video = tgl(); await simpan.eps(); epBar();
    } catch (e) { console.error(e); info.textContent = 'Gagal: ' + (e.message || e); }
    finally { document.body.style.cursor = ''; }
  }, be, 'utama');
  btn('Batalkan', () => { batal = true; }, be);
  sampulUI(w);
  // musik & efek
  const km = el('div', { className: 'kartu' }, w); el('h4', { textContent: '🎵 Musik dan efek (bebas royalti)' }, km);
  el('p', { className: 'ket', textContent: 'Unduh dari YouTube Audio Library (filter "Attribution not required"). Satu file per suasana musik; efek dipanggil dari kolom sfx naskah. Musik otomatis turun saat ada ucapan.' }, km);
  const g = el('div', { className: 'grid3' }, km);
  for (const [awal, daftar] of [['mus__', MUSIK], ['sfx__', SFX]]) for (const nama of daftar) {
    const d = el('div', { className: 'bar' }, g), lb = el('label', { className: 'chip', textContent: `${awal === 'mus__' ? '🎵' : '🔊'} ${nama}` }, d), fi = el('input', { type: 'file', accept: 'audio/*', hidden: true }, lb), st = el('span', { className: 'ket' }, d);
    idb(awal + nama).then(x => st.textContent = x ? '✓' : '—');
    fi.onchange = async () => { const f = fi.files[0]; if (!f) return; await idb(awal + nama, f); st.textContent = '✓'; };
  }
  const vb = el('div', { className: 'bar' }, km);
  [['volMusik', 'Volume musik', 0, 1, 0.02], ['volSfx', 'Volume efek', 0, 1.5, 0.05]].forEach(([k, n, a, z, s]) => { const l = el('label', {}, vb); l.append(n + ' '); const i = el('input', { type: 'number', min: a, max: z, step: s, value: SET[k], style: 'width:70px' }, l); i.onchange = () => { SET[k] = +i.value; simpan.set(); }; });
  if (PROD) { sl.max = PROD.rencana.dur; gambarPratinjau(+sl.value || 0.6); }
}
/* 🎮 kartu penutup + kode game episode ini (v1.3) */
function penutupUI(k) {
  const d = el('div', { className: 'blokSuara', style: 'margin:8px 0' }, k);
  const b1 = el('div', { className: 'bar' }, d), l1 = el('label', {}, b1), c1 = el('input', { type: 'checkbox', checked: SET.kartuTutup !== false }, l1);
  l1.append(` Kartu penutup ${DUR_PENUTUP} detik di akhir video (ajakan ikuti + kode game, teks dan efek saja, tanpa suara baru)`);
  c1.onchange = async () => { SET.kartuTutup = c1.checked; await simpan.set(); PROD = null; produksiUI(); };
  if (SET.kartuTutup === false) return;
  if (EP.kodeGame === undefined) { const u = usulKode(EP.paket?.judul); if (u) EP.kodeGame = u; }
  const b2 = el('div', { className: 'bar' }, d), l2 = el('label', {}, b2); l2.append('🎮 Kode game episode ini ');
  const dl = el('datalist', { id: 'daftarKodeGame' }, d); KODE_GAME.forEach(x => el('option', { value: x.kode, textContent: `${x.short} → ${x.emas}` }, dl));
  const ik = el('input', { value: EP.kodeGame || '', placeholder: 'mis. PARKIR', style: 'width:150px;text-transform:uppercase' }, l2); ik.setAttribute('list', 'daftarKodeGame');
  const info = el('span', { className: 'ket' }, b2);
  const tulisInfo = () => { const v = ik.value.trim().toUpperCase(), x = KODE_GAME.find(q => q.kode === v); info.innerHTML = !v ? 'Kosong = kartu penutup hanya berisi ajakan ikuti.' : x ? `<span class="ok">✓ dikenali game</span>: Kartu Emas "${esc(x.emas)}" + kartu warga ${esc(x.warga)}` : '<span class="err">Kode ini belum ada di daftar game. Pemain akan mendapat pesan "kode tidak dikenal".</span>'; };
  ik.oninput = tulisInfo; ik.onchange = async () => { EP.kodeGame = ik.value.trim().toUpperCase(); await simpan.eps(); PROD = null; tulisInfo(); };
  tulisInfo();
  const b3 = el('div', { className: 'bar' }, d);
  [['ajakanTutup', 'Ajakan', 'IKUTI / SUBSCRIBE', 170], ['akunTutup', 'Nama akun di kartu', SET.akun || '@littlefindsbylia', 170], ['subTutup', 'Kalimat kecil', '', 300]].forEach(([k2, n, ph, w2]) => { const l = el('label', {}, b3); l.append(n + ' '); const i = el('input', { value: SET[k2] || '', placeholder: ph, style: `width:${w2}px` }, l); i.onchange = async () => { SET[k2] = i.value.trim(); await simpan.set(); PROD = null; }; });
  el('p', { className: 'ket', textContent: `Tulis kode yang sama di komentar sematan (tab ⬆️ Kirim sudah memuatnya otomatis). Daftar kode: ${KODE_GAME.map(x => x.kode).join(', ')}.` }, d);
}
/* suara untuk produksi: suara asli, atau hasil rapatkan / lewati adegan (dihitung ulang dari suara asli, tidak merusak) */
const rapatAktif = () => !!(EP.rapat && (EP.rapat.jeda || EP.rapat.cepat > 1 || (EP.rapat.lewati || []).length));
async function suaraProduksi() {
  if (!EP.audio?.potong) return null;
  const S = await muatSuara(susunMode(modeSuara()));
  if (!rapatAktif()) return { data: S.data, env: S.env, potong: EP.audio.potong, dur: S.dur, paket: EP.paket, p95: S.p95 };
  const kunci = EP.id + JSON.stringify(EP.rapat) + S.dur + JSON.stringify(EP.audio.potong);
  if (TURUNAN?.kunci === kunci) return TURUNAN;
  const rr = rencanaRapat({ env: S.env, dur: S.dur, potong: EP.audio.potong, baris: barisRata(EP.paket), opsi: EP.rapat });
  const data = terapkanRapat(S.data, rr), env = amplop(data), urut = Array.from(env).sort((a, b) => a - b), lew = new Set(EP.rapat.lewati || []);
  TURUNAN = { kunci, data, env, potong: rr.potong, dur: data.length / SR, p95: urut[Math.floor(urut.length * 0.95)] || 0.3, paket: { ...EP.paket, adegan: EP.paket.adegan.filter((_, i) => !lew.has(i)) } };
  return TURUNAN;
}
/* 🎨 tampilan: sisipan benda (maks 2 otomatis, bisa dipilih per adegan) dan kecerahan per episode */
const sisipanOtomatis = () => pilihSisipanOtomatis(EP.paket.adegan, b => !!ASET[`b:${b}`]);
const sisipanTerpilih = () => Array.isArray(EP.sisipanPilih) ? EP.sisipanPilih : sisipanOtomatis();
/* logo watermark: unggahan Bapak, atau wajah Pak RT dari gambar sprite narator */
let LOGO_MEREK = null;
async function logoMerek() {
  if (LOGO_MEREK) return LOGO_MEREK.c;
  let c = null;
  const unggah = await idb('merek_logo'), bulat = (im, sx, sy, sw) => { const k = document.createElement('canvas'); k.width = k.height = 256; k.getContext('2d').drawImage(im, sx, sy, sw, sw, 0, 0, 256, 256); return k; };
  if (unggah) { try { const im = await createImageBitmap(unggah), sw = Math.min(im.width, im.height); c = bulat(im, (im.width - sw) / 2, (im.height - sw) / 2, sw); } catch { } }
  if (!c) {
    const nar = KITAB.narator, a = ['santai', 'duduk', 'sinis'].map(f => ASET[`t:${nar}:${f}`]).find(Boolean);
    if (a) { const im = await bmp(a.k); if (im) {
      const t = document.createElement('canvas'); t.width = im.width; t.height = im.height; const x = t.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, t.width, t.height).data;
      let at = t.height, bw = 0, x0 = t.width, x1 = 0; for (let y = 0; y < t.height; y += 2) for (let xx = 0; xx < t.width; xx += 2) if (d[(y * t.width + xx) * 4 + 3] > 100) { if (y < at) at = y; if (y > bw) bw = y; }
      const tg = bw - at, yK = at + tg * 0.36; for (let xx = 0; xx < t.width; xx += 2) if (d[(Math.round(yK) * t.width + xx) * 4 + 3] > 100) { x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); }
      const sw = Math.max(20, Math.min(tg * 0.62, (x1 - x0) * 1.15 || tg * 0.5)), cx = x0 < x1 ? (x0 + x1) / 2 : t.width / 2;
      c = bulat(t, cx - sw / 2, Math.max(0, at - sw * 0.04), sw);
    } }
  }
  LOGO_MEREK = { c }; return c;
}
function merekUI(k) {
  const d = el('details', { style: 'margin-top:8px' }, k); el('summary', { innerHTML: `<b>🏷️ Watermark</b> <span class="ket">${esc(SET.akun || '(tanpa tulisan)')}${SET.wmSamar !== false ? ' · tanda samar nyala' : ''}</span>` }, d);
  el('p', { className: 'ket', textContent: 'Sama seperti Studio Animasi: logo bulat dan nama akun di kiri atas sepanjang video (memudar saat kotak komentar muncul di akhir), ditambah tanda samar kecil yang pindah tempat tiap adegan supaya video susah diunggah ulang orang lain. Sampul tidak diberi watermark. Berlaku untuk semua episode.' }, d);
  const b = el('div', { className: 'bar' }, d), la = el('label', {}, b); la.append('Tulisan akun '); const ia = el('input', { value: SET.akun ?? '@littlefindsbylia', style: 'width:180px' }, la);
  ia.onchange = async () => { SET.akun = ia.value.trim(); await simpan.set(); PROD = null; msg('Watermark tersimpan. Siapkan pratinjau lagi untuk melihatnya.'); };
  const ls = el('label', {}, b), cs = el('input', { type: 'checkbox', checked: SET.wmSamar !== false }, ls); ls.append(' Tanda samar pindah tiap adegan');
  cs.onchange = async () => { SET.wmSamar = cs.checked; await simpan.set(); PROD = null; };
  const bp = el('div', { className: 'bar' }, d);
  [['wmY', 'Jarak dari atas (% tinggi video)', 1, 12, 0.5, MEREK_BAWAAN.y], ['wmAlfa', 'Kepekatan (0,15 tembus pandang – 1 pekat)', 0.15, 1, 0.05, MEREK_BAWAAN.alfa]].forEach(([k2, n, a, z, st, bawa]) => { const l = el('label', {}, bp); l.append(n + ' '); const i = el('input', { type: 'number', min: a, max: z, step: st, value: SET[k2] ?? bawa, style: 'width:70px' }, l); i.onchange = async () => { SET[k2] = Math.min(z, Math.max(a, +i.value || bawa)); await simpan.set(); PROD = null; msg('Watermark tersimpan. Siapkan pratinjau lagi untuk melihatnya.'); }; });
  el('p', { className: 'ket', textContent: 'Teks judul di detik pertama otomatis diletakkan di bawah watermark, jadi tidak pernah tertutup.' }, d);
  const b2 = el('div', { className: 'bar' }, d), pv = el('canvas', { width: 64, height: 64, style: 'width:42px;height:42px;border-radius:50%;background:#FFE8C2' }, b2);
  logoMerek().then(c => { if (c) pv.getContext('2d').drawImage(c, 0, 0, 64, 64); });
  const lf = el('label', { className: 'chip' }, b2); lf.append('Ganti logo'); const fi = el('input', { type: 'file', accept: 'image/*', hidden: true }, lf);
  fi.onchange = async () => { const f = fi.files[0]; if (!f) return; await idb('merek_logo', f); LOGO_MEREK = null; PROD = null; tampilkanUlang(); };
  btn('Pakai wajah Pak RT', async () => { await hapus('merek_logo'); LOGO_MEREK = null; PROD = null; tampilkanUlang(); }, b2, 'kecil');
  const tampilkanUlang = () => { pv.getContext('2d').clearRect(0, 0, 64, 64); logoMerek().then(c => { if (c) pv.getContext('2d').drawImage(c, 0, 0, 64, 64); }); msg('Logo watermark diganti. Siapkan pratinjau lagi untuk melihatnya.'); };
}
function tampilanUI(w) {
  const k = el('div', { className: 'kartu' }, w); el('h4', { textContent: '🎨 Tampilan' }, k);
  const bt = el('div', { className: 'bar' }, k), lt = el('label', {}, bt); lt.append('Kecerahan ');
  const r = el('input', { type: 'range', min: 0.8, max: 1.3, step: 0.05, value: EP.terang || 1, style: 'width:180px' }, lt), vt = el('span', { className: 'ket', textContent: `${Math.round((EP.terang || 1) * 100)}%` }, bt);
  r.oninput = () => { vt.textContent = `${Math.round(+r.value * 100)}%`; }; r.onchange = async () => { EP.terang = +r.value; if (PROD) { PROD.terang = EP.terang; gambarPratinjau(+$('waktu').value || 0.6); } await simpan.eps(); };
  el('span', { className: 'ket', textContent: 'Latar tampil apa adanya. Efek gelap hanya muncul di adegan yang naskahnya meminta suasana "gelap".' }, bt);
  merekUI(k);
  const ada = EP.paket.adegan.map((a, i) => ({ a, i })).filter(x => (x.a.sisipan || []).length);
  if (!ada.length) return;
  const pilih = new Set(sisipanTerpilih());
  el('p', { className: 'ket', innerHTML: `<b>Sisipan benda</b> (gambar dekat benda, 1,3 detik): studio memilih paling banyak 2 di momen petunjuk atau kejutan. Centang atau hapus centang untuk mengubah.${Array.isArray(EP.sisipanPilih) ? ' ' : ''}` }, k);
  const bs = el('div', { className: 'bar' }, k);
  ada.forEach(({ a, i }) => {
    const l = el('label', { className: 'chip' }, bs), cb = el('input', { type: 'checkbox', checked: pilih.has(i) }, l), bd = a.sisipan[0];
    l.append(` Adegan ${i + 1}: ${KITAB.benda[bd]?.nama || bd}${ASET[`b:${bd}`] ? '' : ' (gambar belum ada)'}`);
    cb.onchange = async () => { const s2 = new Set(sisipanTerpilih()); cb.checked ? s2.add(i) : s2.delete(i); EP.sisipanPilih = [...s2].sort((x, y) => x - y); PROD = null; await simpan.eps(); };
  });
  if (Array.isArray(EP.sisipanPilih)) btn('Kembali ke pilihan otomatis', async () => { delete EP.sisipanPilih; PROD = null; await simpan.eps(); produksiUI(); }, bs, 'kecil');
}
/* ⏱️ rapatkan suara dan lewati adegan */
function durasiUI(w) {
  if (!EP.audio?.potong) return;
  const R = EP.rapat || (EP.rapat = { jeda: false, cepat: 1, lewati: [] }); R.lewati = R.lewati || [];
  const F = F_(), k = el('div', { className: 'kartu' }, w); el('h4', { textContent: '⏱️ Durasi video (memakai suara yang sudah ada, tanpa membuat suara baru)' }, k);
  const info = el('div', { innerHTML: 'Menghitung…' }, k);
  const b1 = el('div', { className: 'bar' }, k), l1 = el('label', {}, b1), c1 = el('input', { type: 'checkbox', checked: !!R.jeda }, l1);
  l1.append(' Rapatkan jeda (jeda lebih dari 0,5 detik di dalam adegan jadi 0,45 detik, antar adegan jadi 0,8 detik)');
  const l2 = el('label', {}, b1); l2.append('Kecepatan '); const c2 = el('select', {}, l2);
  [[1, '1× (asli)'], [1.05, '1,05×'], [1.1, '1,1× (nada tetap)']].forEach(([v, n]) => el('option', { value: v, textContent: n, selected: (R.cepat || 1) === v }, c2));
  const det = el('details', { open: R.lewati.length > 0 }, k); el('summary', { textContent: `Lewati adegan${R.lewati.length ? ` (${R.lewati.length} dilewati)` : ''}` }, det);
  el('p', { className: 'ket', textContent: 'Adegan yang dilewati dibuang beserta suara dan teksnya; naskah dan suara asli tetap tersimpan, jadi bisa dinyalakan lagi kapan saja. Hati-hati dengan adegan di tengah cerita: petunjuk atau alasan twist bisa ikut hilang. Dengarkan dulu dengan ▶.' }, det);
  const tb = el('table', { className: 't' }, det);
  const br = barisRata(EP.paket), awalA = new Map(); br.forEach((x, i) => { if (!awalA.has(x.a)) awalA.set(x.a, i); });
  const urutA = [...awalA.keys()], rentang = ai => { const k2 = urutA.indexOf(ai); return [EP.audio.potong[awalA.get(ai)][0], k2 < urutA.length - 1 ? EP.audio.potong[awalA.get(urutA[k2 + 1])][0] : EP.audio.dur]; };
  let pemutar = null;
  EP.paket.adegan.forEach((a, ai) => {
    if (!awalA.has(ai)) return; const [t0, t1] = rentang(ai), r = el('tr', {}, tb);
    const cb = el('input', { type: 'checkbox', checked: R.lewati.includes(ai) }, el('td', {}, r));
    el('td', { innerHTML: `<b>Adegan ${ai + 1}</b> <span class="ket">${esc(a.beat || '')} · ${esc(KITAB.lokasi[a.lokasi]?.nama || a.lokasi)} · ${detik(t1 - t0)} dtk</span>` }, r);
    el('td', { textContent: br[awalA.get(ai)].teks.slice(0, 70) }, r);
    btn('▶', async () => { try { pemutar?.stop(); const S = await muatSuara(susunMode(modeSuara())), ac = new AudioContext(), bf = ac.createBuffer(1, S.data.length, SR); bf.copyToChannel(S.data, 0); const src = ac.createBufferSource(); src.buffer = bf; src.connect(ac.destination); src.start(0, t0, t1 - t0); pemutar = src; } catch (e) { msg(e.message); } }, el('td', {}, r), 'kecil');
    cb.onchange = () => { R.lewati = cb.checked ? [...new Set(R.lewati.concat(ai))].sort((x, y) => x - y) : R.lewati.filter(x => x !== ai); ubah(); };
  });
  const hitung = async () => {
    try {
      const S = await muatSuara(susunMode(modeSuara())), rr = rencanaRapat({ env: S.env, dur: S.dur, potong: EP.audio.potong, baris: br, opsi: R }), hasil = rr.dur + 1.2;
      const batas = F.batas, kelas = batas && hasil > batas ? 'err' : hasil > F.target[1] ? 'kuning' : 'ok';
      info.innerHTML = `Suara asli <b>${detik(S.dur)} detik</b> → video <b class="${kelas}">± ${detik(hasil)} detik</b> · target ${F.nama} ${F.target[0]}–${F.target[1]} detik${batas ? `, batas ${batas} detik` : ''}.${batas && hasil > batas ? ' Masih lewat batas Shorts: nyalakan kecepatan 1,1× atau lewati 1–2 adegan.' : ''}`;
    } catch (e) { info.textContent = e.message; }
  };
  const ubah = async () => { R.jeda = c1.checked; R.cepat = +c2.value; PROD = null; TURUNAN = null; await simpan.eps(); det.querySelector('summary').textContent = `Lewati adegan${R.lewati.length ? ` (${R.lewati.length} dilewati)` : ''}`; hitung(); };
  c1.onchange = ubah; c2.onchange = ubah; hitung();
}
/* kartu penutup 3 detik (v1.3): ajakan ikuti + kode game episode ini. Kode dibaca dari EP.kodeGame. */
const hostTautan = u => String(u || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
const kodeEp = () => String(EP?.kodeGame ?? '').trim().toUpperCase();
function dataPenutup() {
  if (SET.kartuTutup === false) return null;
  return { ajakan: SET.ajakanTutup || 'IKUTI / SUBSCRIBE', akun: (SET.akunTutup || SET.akun || '').trim(), sub: SET.subTutup ?? '', kode: kodeEp(), game: 'Ketik di game "Bertahan Sampai Gajian"', tautan: kodeEp() ? hostTautan(SET.tautanGame) : '' };
}
async function siapkanPratinjau() {
  msg('Menyiapkan aset…');
  try { await document.fonts.load('96px "Lilita One"'); await document.fonts.load('48px "Patrick Hand"'); } catch { }
  if (rapatAktif()) msg('Merapatkan suara…');
  const audio = await suaraProduksi();
  const paketProd = audio?.paket || EP.paket, pilihS = new Set(sisipanTerpilih());
  PROD = await siapkanProduksi({ paket: paketProd, kitab: KITAB, ASET, audio, ukuran: ukuranEp(), sisipan: paketProd.adegan.map(a => pilihS.has(EP.paket.adegan.indexOf(a))), terang: EP.terang || 1, merek: { akun: SET.akun ?? '@littlefindsbylia', samar: SET.wmSamar !== false, logo: await logoMerek(), y: +SET.wmY || MEREK_BAWAAN.y, alfa: +SET.wmAlfa || MEREK_BAWAAN.alfa }, tutup: dataPenutup() });
  PROD.envP95 = audio?.p95 || 0.3; PROD.kunciAset = JSON.stringify(Object.values(ASET).map(a => a.k + a.waktu)).length + ':' + Object.keys(ASET).length;
  // waktu bab untuk deskripsi YouTube video panjang
  const bab = PROD.paket.adegan.map((a, i) => a.bab ? { t: PROD.rencana.adegan[i].a, judul: String(a.bab) } : null).filter(Boolean);
  if (JSON.stringify(bab) !== JSON.stringify(EP.waktuBab || [])) { EP.waktuBab = bab; await simpan.eps(); }
  const pd = $('peringatanDur'); if (pd) { pd.textContent = ''; if (PROD.H > PROD.W && PROD.rencana.dur > 180) el('div', { className: 'pesan m', textContent: `Video ${detik(PROD.rencana.dur)} detik: lebih dari 3 menit, YouTube tidak menganggapnya Shorts. Rapatkan suara atau lewati adegan di kotak Durasi video, atau pilih format video panjang.` }, pd); }
  const sl = $('waktu'); if (sl) { sl.max = PROD.rencana.dur; gambarPratinjau(0.6); }
  msg(`Pratinjau siap · ${PROD.rencana.dur.toFixed(1)} detik.`);
}
/* 🖼️ sampul: tiga variasi dari aset Pustaka (wajah besar, benda petunjuk, teks 3–5 kata dengan kata kunci kuning) */
let BAHAN_SAMPUL = null;
async function bahanSampul() {
  const kunci = EP.id + JSON.stringify(EP.paket.judul) + JSON.stringify(EP.sisipanPilih || null);
  if (BAHAN_SAMPUL?.kunci !== kunci) { try { await document.fonts.load('96px "Lilita One"'); } catch { } BAHAN_SAMPUL = { kunci, b: await SAMPUL.siapkanBahan({ paket: EP.paket, kitab: KITAB, ASET, sisipanPilih: EP.sisipanPilih }) }; }
  return BAHAN_SAMPUL.b;
}
function opsiSampul() { const t = SAMPUL.teksSampul(EP.paket), sp = EP.sampul || {}; return { teks: sp.teks || t.teks, kunci: sp.kunci ?? t.kunci, episode: sp.lencana === false ? '' : `EP ${EP.no}` }; }
async function buatSampulKanvas(W, H, varian) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; SAMPUL.gambarSampul(c.getContext('2d'), W, H, await bahanSampul(), { varian, ...opsiSampul() }); return c;
}
function sampulUI(w) {
  const k = el('div', { className: 'kartu' }, w); el('h4', { textContent: '🖼️ Sampul (thumbnail)' }, k);
  const lebar = ukuranEp() === '16:9', [SW, SH] = lebar ? [1280, 720] : [1080, 1920];
  el('p', { className: 'ket', textContent: `Tiga variasi ${SW}×${SH}: wajah tokoh utama dengan ekspresi kuat, benda petunjuk, dan teks besar dengan satu kata kunci kuning. Teks bisa diubah. ${lebar ? 'Untuk video panjang, unggah sampul ini di YouTube sebagai thumbnail.' : 'Untuk Shorts, YouTube di HP biasanya hanya membolehkan memilih gambar dari dalam video, jadi centang "pakai di 0,5 detik pertama" lalu pilih bingkai itu saat mengunggah.'}` }, k);
  const o = opsiSampul(), f = el('div', { className: 'bar' }, k);
  const lt = el('label', { style: 'flex:1' }, f); lt.append('Teks: '); const it = el('input', { value: o.teks, style: 'width:70%' }, lt);
  const lk = el('label', {}, f); lk.append('Kata kuning: '); const ik = el('input', { value: o.kunci, style: 'width:120px' }, lk);
  const ll = el('label', {}, f), cl = el('input', { type: 'checkbox', checked: EP.sampul?.lencana !== false }, ll); ll.append(` Lencana EP ${EP.no}`);
  const grid = el('div', { style: `display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:8px` }, k), info = el('div', { className: 'ket' }, k);
  const simpanOpsi = async () => { EP.sampul = Object.assign(EP.sampul || {}, { teks: it.value.trim(), kunci: ik.value.trim(), lencana: cl.checked }); await simpan.eps(); };
  const gambarSemua = async () => {
    grid.textContent = ''; info.textContent = 'Menyiapkan sampul…';
    try {
      for (let v = 0; v < 3; v++) {
        const c = await buatSampulKanvas(SW, SH, v), d = el('div', { style: 'text-align:center' }, grid);
        c.style.cssText = 'width:100%;border-radius:8px;border:3px solid ' + ((EP.sampul?.varian || 0) === v && EP.sampul?.awal ? '#06D6A0' : '#dbe3ee'); d.appendChild(c);
        el('div', { className: 'ket', textContent: SAMPUL.VARIAN[v] }, d);
        const b = el('div', { className: 'bar', style: 'justify-content:center' }, d);
        btn('⬇ Unduh', () => c.toBlob(b2 => unduh(b2, `KTT-E${String(EP.no).padStart(2, '0')}-sampul-${v + 1}.png`), 'image/png'), b, 'kecil');
        const la = el('label', { className: 'ket' }, b), ra = el('input', { type: 'checkbox', checked: !!EP.sampul?.awal && (EP.sampul?.varian || 0) === v }, la); la.append(' pakai di 0,5 detik pertama');
        ra.onchange = async () => { await simpanOpsi(); EP.sampul.awal = ra.checked; EP.sampul.varian = v; await simpan.eps(); produksiUI(); };
      }
      const bh = await bahanSampul();
      info.textContent = `Tokoh utama: ${KITAB.tokoh[bh.utama]?.nama || '—'}${bh.R1 ? '' : ' (gambar belum ada)'} · benda: ${bh.bendaId ? (KITAB.benda[bh.bendaId]?.nama || bh.bendaId) : 'tidak ada gambar benda petunjuk'}${EP.sampul?.awal ? ' · sampul terpilih ikut di awal video' : ''}.`;
    } catch (e) { console.error(e); info.textContent = 'Gagal membuat sampul: ' + (e.message || e); }
  };
  btn('Buat ulang sampul dengan teks ini', async () => { await simpanOpsi(); gambarSemua(); }, el('div', { className: 'bar' }, k), 'utama');
  gambarSemua();
}
function gambarPratinjau(t) {
  const cv = $('cv'); if (!cv || !PROD) return; const c = cv.getContext('2d');
  c.setTransform(cv.width / PROD.W, 0, 0, cv.height / PROD.H, 0, 0); gambarBingkai(c, PROD, t, { skala: cv.width / PROD.W }); c.setTransform(1, 0, 0, 1, 0, 0);
  const tv = $('tv'); if (tv) tv.textContent = `${t.toFixed(1)} / ${PROD.rencana.dur.toFixed(1)} s`;
}
function hentikan(bp) { if (putarStatus) { cancelAnimationFrame(putarStatus.raf); putarStatus.src?.stop(); putarStatus.ac?.close(); putarStatus = null; } if (bp) bp.textContent = '▶ Putar'; }
async function putarPratinjau(bp) {
  if (putarStatus) return hentikan(bp);
  if (!PROD) await siapkanPratinjau();
  const sl = $('waktu'), mulai = +sl.value >= PROD.rencana.dur - 0.1 ? 0 : +sl.value;
  bp.textContent = '⏸ Jeda';
  const ac = new AudioContext(); let src = null;
  try { const buf = await campurAudio(PROD, SET); src = ac.createBufferSource(); src.buffer = buf; src.connect(ac.destination); src.start(0, mulai); } catch (e) { console.warn(e); }
  const t0 = ac.currentTime; putarStatus = { ac, src, raf: 0 };
  const langkah = () => { if (!putarStatus) return; const t = mulai + (ac.currentTime - t0); if (t >= PROD.rencana.dur) { hentikan(bp); return; } sl.value = t; gambarPratinjau(t); putarStatus.raf = requestAnimationFrame(langkah); };
  langkah();
}

/* ======================= ⬆️ KIRIM ======================= */
function kirimUI() {
  const w = $('kirim'); w.textContent = ''; el('h2', { textContent: '⬆️ Kirim ke semua platform' }, w); if (perluEp(w)) return;
  if (!EP.paket) { el('p', { className: 'ket', textContent: 'Simpan paket naskah dulu.' }, w); return; }
  el('p', { className: 'ket', innerHTML: 'Kuota promosi dihitung otomatis dari unggahan sebelumnya: <b>produk digital hanya di IG, maksimal 1 dari 5</b>; <b>game/komik maksimal 1 dari 3</b> di tiap platform; selebihnya cerita murni dengan ajakan ke YouTube. Tandai sudah diunggah supaya kuota terhitung.' }, w);
  EP.kirim = EP.kirim || {};
  const panjang = formatEp() === 'panjang';
  if (panjang) el('p', { className: 'pesan b', textContent: EP.waktuBab?.length >= 3 ? 'Video panjang: deskripsi YouTube memuat daftar bab dengan waktunya. Instagram Reels paling panjang 3 menit, jadi unggah cuplikan atau potongan bab pertama di sana.' : 'Video panjang: daftar bab di deskripsi YouTube muncul setelah pratinjau disiapkan di 🎬 Produksi (butuh minimal 3 bab). Instagram Reels paling panjang 3 menit, jadi unggah cuplikan di sana.' }, w);
  for (const [pf, nama] of Object.entries(panjang ? PLATFORM_PANJANG : PLATFORM)) {
    const st = EP.kirim[pf] || (EP.kirim[pf] = { mau: 'otomatis' }), log = LOG.filter(x => x.ep !== EP.id);
    const promo = st.diunggah ? st.promo : pilihPromo(log, pf, st.mau, SET);
    const k = el('div', { className: 'kartu' }, w), h = el('div', { className: 'bar' }, k); el('b', { textContent: nama }, h);
    const s = el('select', { disabled: !!st.diunggah }, h); [['otomatis', 'Ajakan otomatis'], ...Object.entries(JENIS_PROMO)].forEach(([v, n]) => el('option', { value: v, textContent: n + (v !== 'otomatis' && v !== 'cerita' && !bolehPromo(log, pf, v) ? ' (kuota habis)' : ''), selected: st.mau === v }, s));
    s.onchange = async () => { st.mau = s.value; await simpan.eps(); kirimUI(); };
    el('span', { className: 'ket', textContent: `dipakai: ${JENIS_PROMO[promo]}` }, h);
    const teks = teksPlatform(EP.paket, pf, promo, SET, { format: formatEp(), bab: EP.waktuBab, kode: String(EP.kodeGame || usulKode(EP.paket?.judul) || '').trim().toUpperCase() });
    for (const [lbl, v] of Object.entries(teks)) { const bb = el('div', { className: 'bar' }, k); el('b', { textContent: lbl }, bb); btn('📋 Salin', () => salin(v), bb, 'kecil'); el('pre', { className: 'salin', textContent: v }, k); }
    const bt = el('div', { className: 'bar' }, k);
    btn(st.diunggah ? `✓ Diunggah ${st.diunggah}` : 'Tandai sudah diunggah', async () => {
      if (st.diunggah) { if (!confirm('Batalkan tanda unggah?')) return; LOG = LOG.filter(x => !(x.ep === EP.id && x.platform === pf)); delete st.diunggah; }
      else { st.diunggah = tgl(); st.promo = promo; LOG.push({ ep: EP.id, platform: pf, promo, waktu: new Date().toISOString() }); }
      await simpan.log(); await simpan.eps(); kirimUI();
    }, bt, st.diunggah ? '' : 'utama');
  }
  const ks = el('div', { className: 'kartu' }, w); el('h4', { textContent: 'Setelan ajakan' }, ks);
  [['namaKanal', 'Nama kanal YouTube'], ['tautanGame', 'Tautan game'], ['tautanKomik', 'Tautan komik']].forEach(([k2, n]) => { const l = el('label', { className: 'blok' }, ks); l.append(n); const i = el('input', { value: SET[k2] || '' }, l); i.onchange = () => { SET[k2] = i.value; simpan.set(); }; });
  const l = el('label', { className: 'blok' }, ks); l.append('Produk digital untuk IG (baris pertama dipakai di caption)'); const ta = el('textarea', { rows: 2, value: SET.produk || '' }, l); ta.onchange = () => { SET.produk = ta.value; simpan.set(); };
  el('p', { className: 'ket', textContent: 'Tautan tidak ditulis di caption (Reels dan Shorts tidak bisa diklik): ajakan selalu ke "link di profil". Pastikan tautan ada di profil tiap platform.' }, ks);
}

/* ======================= 📚 KOMIK ======================= */
function komikUI() {
  const w = $('komik'); w.textContent = ''; el('h2', { textContent: '📚 Komik dari naskah yang sama' }, w); if (perluEp(w)) return;
  if (!EP.paket) { el('p', { className: 'ket', textContent: 'Simpan paket naskah dulu.' }, w); return; }
  el('p', { className: 'ket', textContent: 'Komik terbit tiap 2 hari, jadi tidak semua video perlu jadi komik: pilih episode terkuat. Tombol di bawah membuat episode baru di Studio Episode (seri Kos Tanggal Tua) dengan ide dan beat dari paket ini. Lanjutkan di sana: Naskah → Gambar → Rakit → Kirim ke flipbook.' }, w);
  const k = EP.paket.komik || {}, i = ideKomik(EP.paket, KITAB), d = el('div', { className: 'kartu' }, w);
  el('div', { innerHTML: `<b>${esc(i.judul)}</b><br><span class="ket">${esc(i.logline)}</span><br>Hook sampul: ${esc(i.hook_sampul)}<br>Twist: ${esc(i.twist)}` }, d);
  const t = el('table', { className: 't' }, d); (k.beat || []).forEach(b => { const r = el('tr', {}, t); el('td', { textContent: 'hal ' + b.hal, style: 'width:60px' }, r); el('td', { textContent: b.isi }, r); });
  if (EP.nilai) el('p', { className: 'ket', textContent: `Nilai juri video: rata ${EP.nilai.rata}, min ${EP.nilai.min}.` }, d);
  const b = el('div', { className: 'bar' }, w);
  btn(EP.komik ? `✓ Sudah jadi episode komik ${EP.komik.no} · kirim lagi` : 'Kirim ke Studio Episode', async () => {
    try { const r = await kirimKeStudioEpisode(EP.paket, KITAB); EP.komik = { no: r.no, tgl: tgl() }; await simpan.eps(); epBar(); msg(`Episode komik ${r.no} dibuat di ${r.seri}.`); komikUI(); } catch (e) { msg(e.message); }
  }, b, 'utama');
  el('a', { href: 'episode.html#naskah', textContent: 'Buka Studio Episode →', style: 'margin-left:8px' }, b);
}

/* ======================= 🗂️ CADANGAN ======================= */
function cadanganUI() {
  const w = $('cadangan'); w.textContent = ''; el('h2', { textContent: '🗂️ Cadangan Studio Kos' }, w);
  el('p', { className: 'ket', textContent: 'Satu file ZIP berisi semua proyek, paket episode, pustaka aset, audio, musik, dan setelan. Buka di komputer lain lewat Impor, lalu semuanya muncul seperti semula. Bila besar, ZIP dipecah otomatis jadi beberapa bagian: impor semua bagiannya sekaligus. Data browser bisa hilang, jadi unduh cadangan setiap selesai membuat aset atau episode.' }, w);
  const b = el('div', { className: 'bar' }, w), lr = el('label', {}, b), cr = el('input', { type: 'checkbox' }, lr); lr.append(' ikutkan potongan render (lebih besar)');
  btn('⬇️ Ekspor cadangan Studio Kos', async () => { try { const n = await eksporStudio({ tanpaRender: !cr.checked, kabar: msg }); msg(`${n.length} file cadangan diunduh.`); } catch (e) { msg('Gagal: ' + e.message); } }, b, 'utama');
  const li = el('label', { className: 'chip', textContent: '⬆️ Impor cadangan (boleh beberapa bagian)' }, b), fi = el('input', { type: 'file', accept: '.zip', multiple: true, hidden: true }, li);
  fi.onchange = async () => { const fs = [...fi.files]; fi.value = ''; if (!fs.length || !confirm('Impor cadangan? Data dengan nama sama di browser ini ditimpa.')) return; try { const n = await imporStudio(fs, msg); alert(n + ' data dipulihkan. Halaman dimuat ulang.'); location.reload(); } catch (e) { msg('Gagal: ' + e.message); } };
  el('p', { className: 'ket', innerHTML: 'Tombol <b>💾 Cadangan semua</b> di bilah atas tetap ada untuk mencadangkan semua dashboard sekaligus (Studio Kos ikut di dalamnya).' }, w);
}

/* ======================= mulai ======================= */
epBar(); bukaTab(tabAktif);
