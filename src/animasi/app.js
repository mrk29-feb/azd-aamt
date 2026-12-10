/* 🎬 Studio Animasi Kos Tanggal Tua · YouTube Shorts 9:16 (siap 16:9).
   Alur: Kitab seri → Cari ide (5 ide, AI di luar) → Episode bernomor → Skenario (JSON) → rakit otomatis
   (gumaman + narator TTS + efek suara + suasana + musik) → Editor → Ekspor MP4 → Paket unggah.
   Berdasarkan Little Finds Studio (studio-animasi), dipindah ke dasbor ini. */
import { gumam, sfx, suasana, jenisSuasana, waktuBaca, SFX, GUMAM } from './suara.js';

const $ = i => document.getElementById(i), cv = $('cv'), g = cv.getContext('2d');
const el = (tag, props, par) => { const e = Object.assign(document.createElement(tag), props); par?.append(e); return e; };
const btn = (text, fn, par, cls = '') => el('button', { textContent: text, onclick: fn, className: cls }, par || $('props'));
const slug = x => String(x || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const tgl = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const salin = async (t, info) => { try { await navigator.clipboard.writeText(t); if (info) info.textContent = 'Tersalin.'; else alert('Tersalin'); } catch { prompt('Salin teks ini:', t); } };
const msg = t => { $('msg').textContent = t; };
const ASET_TM = 'https://raw.githubusercontent.com/littlefindsbylia/taman-main/main/aset/';

/* ======================= penyimpanan ======================= */
const db = await new Promise((ok, no) => { const q = indexedDB.open('kos-animasi', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const idb = (k, v) => new Promise((ok, no) => { const s = db.transaction('p', v !== undefined ? 'readwrite' : 'readonly').objectStore('p'), q = v !== undefined ? s.put(v, k) : s.get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });

/* ======================= universe ======================= */
const WHO = { pak_rt: 'Pak RT', dodo: 'Dodo', tata: 'Tata', pipit: 'Pipit', bu_tagih: 'Bu Tagih', pak_irit: 'Pak Irit', bu_sigap: 'Bu Sigap', mbah_kapan: 'Mbah Kapan', figuran: 'Warga', bu_warung: 'Penjual warung', kurir: 'Kurir', teman: 'Teman Dodo' };
const UTAMA = ['pak_rt', 'dodo', 'tata', 'pipit', 'bu_tagih', 'pak_irit', 'bu_sigap', 'mbah_kapan'];
const DESC = {
  pak_rt: 'kucing oranye gemuk berwajah judes, penjaga Kos Tanggal Tua', dodo: 'pemuda anak kos, rambut hitam acak-acakan, hoodie kuning, celana panjang, sandal',
  tata: 'perempuan muda berkerudung hijau, kacamata bulat, kemeja krem, celana panjang', pipit: 'anak perempuan, rambut dikuncir dua, kaus cerah, adik Dodo',
  bu_tagih: 'ibu kos, rambut dengan rol pink, daster, membawa buku tagihan', pak_irit: 'bapak berkumis tebal, ayah Dodo, kemeja sederhana, sarung',
  bu_sigap: 'ibu berceleme, ibu Dodo, rambut digelung', mbah_kapan: 'nenek Dodo, rambut putih disanggul, kebaya, kacamata kecil',
  figuran: 'warga biasa berpakaian sederhana', bu_warung: 'ibu penjual warung dengan celemek', kurir: 'kurir paket berjaket dan helm', teman: 'teman kuliah Dodo, pemuda berkaus'
};
const WARNA = { pak_rt: '#E8913B', dodo: '#F2C230', tata: '#5BAE6A', pipit: '#E87FA8', bu_tagih: '#C98AC2', pak_irit: '#7A8FA8', bu_sigap: '#D9A066', mbah_kapan: '#B8A88E', figuran: '#8FA3B8', bu_warung: '#C97F5B', kurir: '#4A7FC1', teman: '#6FB3B0' };
const TINGGI = { pak_rt: .36, pipit: .72, mbah_kapan: .9 };
const BG = {
  kamar_kos: ['kamar kos sempit: kasur busa, meja belajar, gantungan baju, jendela kecil', '#efe0c4', '#a98560'], lorong_kos: ['lorong kos dengan deretan pintu bernomor dan sandal di depan pintu', '#e7dccb', '#9b8b74'],
  teras_kos: ['teras Kos Tanggal Tua siang hari, papan nama kos, jemuran', '#cfe6f2', '#b8a68c'], dapur_kos: ['dapur bersama kos: kompor dua tungku, rak piring, kulkas kecil', '#d7ebe2', '#b9946e'],
  warung: ['warung kelontong dengan etalase dan rentengan kopi sachet', '#f3d3a4', '#8d6e55'], rumah_pipit: ['ruang tamu rumah keluarga Pipit di kampung, kursi kayu, foto keluarga', '#f6e2b8', '#b9825a'],
  jalan_kampung: ['jalan kampung dengan pohon dan pagar bambu, siang hari', '#bfe3f5', '#9aa07a'], malam_kos: ['teras kos malam hari dengan lampu bohlam', '#28304f', '#5b5566']
};
const POSE = { berdiri: 'berdiri santai menghadap depan', menunjuk: 'menunjuk ke samping dengan satu tangan', kaget: 'kaget dengan kedua tangan terangkat', duduk: 'duduk di kursi pendek menghadap depan', jalan: 'berjalan, satu kaki melangkah' };
const AKSI = ['diam', 'masuk_kiri', 'masuk_kanan', 'lompat', 'getar'], EMO = ['netral', 'senang', 'sedih', 'marah', 'kaget'], KAM = ['lebar', 'dekat'];
const PILAR = ['tanggal tua & hemat', 'kehidupan kos', 'keluarga kampung (Pipit & Mbah Kapan)', 'kerja & kuliah', 'momen musiman'];
const VOICES = ['F1', 'F2', 'F3', 'F4', 'F5', 'M1', 'M2', 'M3', 'M4', 'M5'];

/* ======================= aset & pengaturan ======================= */
const A = (await idb('aset')) || { chars: {}, bg: {}, music: [], logo: null };
A.chars ||= {}; A.bg ||= {}; A.music ||= [];
const SET = Object.assign({ wm2: true, narator: 'M2', musik: 0, volMusik: .18, lynk: 'https://lynk.id/kap29', akun: '@littlefindsbylia', aspek: '9:16' }, (await idb('set')) || {});
const KITAB = (await idb('kitab')) || kitabAwal();
let EPS = (await idb('eps')) || [], IDE = (await idb('ide')) || [];
const simpanAset = () => idb('aset', A), simpanSet = () => idb('set', SET), simpanKitab = () => idb('kitab', KITAB), simpanEps = () => idb('eps', EPS);

function kitabAwal() {
  return {
    umum: 'Serial komedi animasi pendek tentang kehidupan anak kos di Kos Tanggal Tua dan keluarga Dodo di kampung. Humor: konyol, hangat, dekat dengan keseharian (tanggal tua, hemat, kuliah, kerja, keluarga). Aman ditonton semua umur; penonton utama keluarga dan dewasa muda. Setiap episode berdiri sendiri dan selalu ditutup pesan baik dari Pak RT.',
    tokoh: {
      pak_rt: { sifat: 'kucing penjaga kos, judes tapi diam-diam peduli, suka mengintip', gag: 'selalu muncul tepat saat ada yang berbuat konyol, menatap datar ke kamera', bicara: 'tidak bicara; hanya meong dan gestur; pikirannya kadang muncul sebagai balon dalam kurung', hubungan: 'penjaga semua penghuni kos' },
      dodo: { sifat: 'anak kos, panik-an, banyak akal tapi sering salah langkah', gag: 'teriak "Waduh!" dan rencana hematnya selalu gagal', bicara: 'santai, gaul, cepat', hubungan: 'anak Pak Irit & Bu Sigap, kakak Pipit, teman kos Tata' },
      tata: { sifat: 'teman kos yang rapi, logis, pandai berhitung', gag: 'menghitung semua hal sampai ke recehan', bicara: 'tenang, sedikit sarkas', hubungan: 'teman kos Dodo, sering menyelamatkan Dodo' },
      pipit: { sifat: 'anak kecil polos dan kepo', gag: 'pertanyaan polosnya menohok orang dewasa', bicara: 'pendek, penuh tanya', hubungan: 'adik Dodo, cucu Mbah Kapan' },
      bu_tagih: { sifat: 'ibu kos tegas, hafal semua tanggal jatuh tempo', gag: 'muncul tiba-tiba dengan buku tagihan di saat paling salah', bicara: 'tegas, pakai "Nak"', hubungan: 'pemilik Kos Tanggal Tua' },
      pak_irit: { sifat: 'ayah Dodo, super hemat', gag: 'selalu menawar dan punya cara hemat yang aneh', bicara: 'pelan, penuh petuah', hubungan: 'suami Bu Sigap' },
      bu_sigap: { sifat: 'ibu Dodo, cekatan, serba bisa', gag: 'menyelesaikan masalah sebelum orang lain sadar ada masalah', bicara: 'cepat dan sigap', hubungan: 'istri Pak Irit' },
      mbah_kapan: { sifat: 'nenek Dodo, penyayang tapi suka bertanya', gag: 'selalu bertanya "Kapan?" (kapan lulus, kapan nikah, kapan pulang)', bicara: 'lembut, mengulang pertanyaan', hubungan: 'nenek Dodo dan Pipit' }
    },
    pagar: 'Tanpa body shaming, SARA, politik, tragedi atau berita duka, mengolok profesi, adegan berbahaya yang bisa ditiru anak, kata kasar, serta lagu/meme/cuplikan berhak cipta.'
  };
}

/* gambar: potret Taman Main untuk tokoh yang belum punya pose, dan logo watermark */
const potret = {};
await Promise.all(UTAMA.map(id => new Promise(ok => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => { potret[id] = i; ok(); }; i.onerror = ok; i.src = ASET_TM + 'warga/' + id + '.webp'; })));
async function logoBitmap() { if (A.logo) return createImageBitmap(A.logo); return potret.pak_rt ? createImageBitmap(potret.pak_rt) : null; }
let LOGO = await logoBitmap();

/* boneka pengganti: badan sederhana + potret Taman Main, dipakai sampai pose asli diunggah */
async function boneka(id, pose) {
  const kucing = id === 'pak_rt', c = el('canvas', { width: 300, height: kucing ? 300 : 700 }), x = c.getContext('2d'), w = WARNA[id] || '#8FA3B8';
  const o = (col, a, b, ww, h, r) => { x.fillStyle = col; x.beginPath(); x.roundRect(a, b, ww, h, r); x.fill(); };
  if (kucing) { o(w, 50, 150, 200, 140, 70); o(w, 220, 120, 26, 110, 13); }
  else {
    const duduk = pose === 'duduk';
    o(w, 70, 220, 160, duduk ? 220 : 290, 60);
    if (pose === 'kaget') { o(w, 20, 120, 40, 150, 20); o(w, 240, 120, 40, 150, 20); }
    else if (pose === 'menunjuk') { o(w, 30, 260, 40, 170, 20); o(w, 225, 240, 70, 38, 19); }
    else { o(w, 30, 250, 40, 180, 20); o(w, 230, 250, 40, 180, 20); }
    const kaki = '#4b3a44';
    if (duduk) { o(kaki, 80, 430, 140, 50, 20); o(kaki, 80, 470, 45, 120, 20); o(kaki, 175, 470, 45, 120, 20); }
    else if (pose === 'jalan') { x.save(); x.translate(120, 500); x.rotate(.25); o(kaki, -25, 0, 50, 190, 20); x.restore(); x.save(); x.translate(180, 500); x.rotate(-.25); o(kaki, -25, 0, 50, 190, 20); x.restore(); }
    else { o(kaki, 85, 500, 55, 195, 20); o(kaki, 160, 500, 55, 195, 20); }
  }
  const p = potret[id];
  if (p) { x.save(); x.beginPath(); x.arc(150, kucing ? 105 : 120, kucing ? 95 : 110, 0, 7); x.clip(); x.drawImage(p, kucing ? 55 : 40, kucing ? 10 : 10, kucing ? 190 : 220, kucing ? 190 : 220); x.restore(); }
  else { x.fillStyle = '#F7D9B8'; x.beginPath(); x.arc(150, 120, 100, 0, 7); x.fill(); x.fillStyle = '#3a222e'; x.font = 'bold 90px system-ui'; x.textAlign = 'center'; x.fillText((WHO[id] || '?')[0], 150, 150); }
  return new Promise(ok => c.toBlob(ok, 'image/png'));
}
const dataPose = (id, pose) => { const c = A.chars[id] || {}, ps = c.pose || {}; return ps[pose] || ps.berdiri || null; };
async function gambarPose(id, pose) { const d = dataPose(id, pose); return d ? { blob: d.blob, mark: d } : { blob: await boneka(id, pose), mark: null }; }

/* ======================= editor (dari Little Finds Studio) ======================= */
const fresh = () => ({ name: 'Adegan', note: '', aspect: SET.aspek, dur: 6, trans: 'fade', cam: { keys: [{ t: 0, x: 50, y: 50, s: 1, r: 0, o: 1, e: 'inout' }] }, layers: [], tracks: [], ov: {} });
let P = fresh(), S = { scenes: [P], i: 0, ep: null }, sel = P.cam, T = 0, playing = false;
const bmp = new Map(), env = new Map(), buf = document.createElement('canvas');
const wrap = d => { const w = d && d.scenes ? d : { scenes: [fresh()], i: 0, ep: null }; w.scenes.forEach(c => { c.ov ||= {}; c.trans ??= 'potong'; }); return w; };
let timer, backedUp = false;
const save = () => { clearTimeout(timer); timer = setTimeout(async () => { if (!backedUp) { const o = await idb('now'); if (o) await idb('prev', o); backedUp = true; } await idb('now', S); msg('Tersimpan'); }, 400); };
const ease = { linear: u => u, in: u => u * u, out: u => u * (2 - u), inout: u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2, hold: () => 0 };
function at(o, t) { const k = o.keys; let i = k.findLastIndex(a => a.t <= t); if (i < 0) return k[0]; const a = k[i], b = k[i + 1]; if (!b) return a; const u = ease[a.e]((t - a.t) / (b.t - a.t)), r = {}; for (const n of ['x', 'y', 's', 'r', 'o']) r[n] = a[n] + (b[n] - a[n]) * u; return r; }
async function load() {
  const ac = new AudioContext();
  for (const c of S.scenes) {
    for (const l of c.layers) if (l.blob && !bmp.has(l.blob)) bmp.set(l.blob, await createImageBitmap(l.blob));
    for (const a of c.tracks) {
      if (!a.blob) continue;
      if (!a.len || (a.kind !== 'dialog' && !env.has(a.blob) && a.kind === 'narator')) { try { a.len ||= (await ac.decodeAudioData(await a.blob.arrayBuffer())).duration; } catch { a.len ||= 1; } }
      if (!['dialog', 'narator'].includes(a.kind) || env.has(a.blob)) continue;
      try { const au = await ac.decodeAudioData(await a.blob.arrayBuffer()), d = au.getChannelData(0), n = au.sampleRate / 50 | 0, v = []; for (let i = 0; i < d.length; i += n) { let q = 0; for (let j = i; j < i + n && j < d.length; j++) q += d[j] * d[j]; v.push(Math.sqrt(q / n)); } env.set(a.blob, v); } catch { }
    }
  }
  ac.close();
}
const amp = (t, who) => Math.min(1, Math.max(0, ...P.tracks.filter(a => a.kind === 'dialog' && (!who || a.who === who)).map(a => (env.get(a.blob)?.[Math.floor((t - a.start) * 50)] || 0) * 5)));
const line = (t, who) => P.tracks.find(a => a.kind === 'dialog' && (!who || a.who === who) && t >= a.start && t < a.start + (a.len || 0));
function face(l, t, w, h) {
  const f = l.mark; if (!f || !f.m) return;
  const at_ = p => [(p[0] - .5) * w, (p[1] - 1) * h], k = h / 1220, oval = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a * k, b * k, 0, 0, 7); g.fill(); };
  if ((t + l.keys[0].x / 13) % 3.6 < .13) for (const e of f.e) { const [x, y] = at_(e); oval(x, y, 27, 32, f.skin); oval(x, y + 6, 22, 4, '#3b2230'); }
  const a = line(t, l.who) ? amp(t, l.who) : 0, [mx, my] = at_(f.m); if (a > .08) { oval(mx, my, 46, 20, f.skin); oval(mx, my, 22, 7 + a * 20, '#5a1f2c'); }
}
function place(l, t, W, H) { const p = P.layers.find(x => x.id === l.parent), k = at(l, t); if (p) { place(p, t, W, H); g.translate(k.x, k.y); } else g.translate(k.x / 100 * W, k.y / 100 * H); g.rotate(k.r * Math.PI / 180); g.scale(k.s, k.s); }
const ukuran = () => (P.aspect === '16:9' ? [1280, 720] : [720, 1280]);
const bungkus = (t, maks) => { const out = []; let b = ''; for (const w of String(t).split(/\s+/)) { const c = b ? b + ' ' + w : w; if (g.measureText(c).width > maks && b) { out.push(b); b = w; } else b = c; } if (b) out.push(b); return out; };
function balon(x, y, teks, ekor, pikir) {
  g.font = '34px "Patrick Hand", system-ui'; const br = bungkus(teks, 360), w = Math.max(...br.map(b => g.measureText(b).width)) + 44, h = br.length * 40 + 28;
  const [W] = ukuran(), bx = Math.max(W * .05, Math.min(x - w / 2, W * .8 - w)), by = y - h;
  g.save(); g.fillStyle = '#fff'; g.strokeStyle = '#2E1F28'; g.lineWidth = 4;
  g.beginPath(); g.roundRect(bx, by, w, h, 26); g.fill(); g.stroke();
  if (ekor) { const ex = Math.max(bx + 24, Math.min(x, bx + w - 24)); g.beginPath(); if (pikir) { g.arc(ex, by + h + 14, 7, 0, 7); g.arc(ex + 8, by + h + 30, 4, 0, 7); g.fill(); g.stroke(); } else { g.moveTo(ex - 14, by + h - 2); g.lineTo(ex, by + h + 22); g.lineTo(ex + 14, by + h - 2); g.closePath(); g.fill(); g.stroke(); g.fillRect(ex - 13, by + h - 6, 26, 6); } }
  g.fillStyle = '#2E1F28'; g.textAlign = 'center'; g.textBaseline = 'middle'; br.forEach((b, i) => g.fillText(b, bx + w / 2, by + 34 + i * 40)); g.restore();
}
function judulBesar(teks, y, ukuranH, isi) {
  const [W] = ukuran(); g.save(); g.font = `${ukuranH}px "Lilita One", system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const br = bungkus(teks, W - 110); br.forEach((b, i) => { const yy = y + (i - (br.length - 1) / 2) * ukuranH * 1.15; g.lineWidth = ukuranH * .22; g.strokeStyle = '#2E1F28'; g.strokeText(b, W / 2, yy); g.fillStyle = isi || '#FFE066'; g.fillText(b, W / 2, yy); }); g.restore();
}
function watermark(skala, x, y, alpha) {
  const [, H] = ukuran(), h = H * .045 * skala; g.save(); g.globalAlpha = alpha;
  if (LOGO) { g.save(); g.beginPath(); g.arc(x + h / 2, y + h / 2, h / 2, 0, 7); g.clip(); g.drawImage(LOGO, x, y, h, h); g.restore(); g.lineWidth = 3 * skala; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x + h / 2, y + h / 2, h / 2, 0, 7); g.stroke(); }
  g.font = `${h * .62}px "Lilita One", system-ui`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round'; g.lineWidth = h * .14; g.strokeStyle = 'rgba(46,31,40,.8)'; g.strokeText(SET.akun, x + h * 1.18, y + h / 2); g.fillStyle = '#fff'; g.fillText(SET.akun, x + h * 1.18, y + h / 2);
  g.restore();
}
const POS2 = [[.62, .46], [.05, .56], [.4, .34], [.58, .62], [.08, .4]];
function paint(t) {
  const [W, H] = ukuran(), q = +$('q').value; if (cv.width !== W * q || cv.height !== H * q) { cv.width = W * q; cv.height = H * q; }
  g.setTransform(q, 0, 0, q, 0, 0); g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); const c = at(P.cam, t);
  for (const l of P.layers) {
    const im = bmp.get(l.blob); if (!im) continue; g.save(); g.translate(W / 2, H / 2); g.scale(c.s, c.s); g.rotate(c.r * Math.PI / 180); g.translate(-c.x / 100 * W, -c.y / 100 * H);
    place(l, t, W, H); g.globalAlpha = at(l, t).o; let w = im.width, h = im.height; if (l.kind === 'bg') { const f = Math.max(W / w, H / h); w *= f; h *= f; }
    if (l.who) g.scale(1, 1 + .008 * Math.sin(t * 3 + l.keys[0].x) + (line(t, l.who) ? amp(t, l.who) * (l.mark ? .012 : .03) : 0));
    g.drawImage(im, -l.px * w, -l.py * h, w, h); if (l.mark && g.globalAlpha) face(l, t, w, h); g.restore();
  }
  g.setTransform(q, 0, 0, q, 0, 0); g.globalAlpha = 1;
  // balon dialog
  for (const a of P.tracks) if (a.kind === 'dialog' && a.text && t >= a.start && t < a.start + a.len) {
    const ly = P.layers.find(l => l.who === a.who && !l.parent);
    let x = W / 2, y = H * .5;
    if (ly && c.s < 1.05) { const k = at(ly, t), im = bmp.get(ly.blob); x = k.x / 100 * W; y = k.y / 100 * H - (im ? im.height * k.s : 400) - 18; }
    else if (c.s >= 1.05) y = H * .27;
    y = Math.max(H * (c.s >= 1.05 ? .24 : .3), Math.min(y, H * .62));
    balon(x, y, a.text, true, a.who === 'pak_rt' || /^\(.*\)$/.test(a.text.trim()));
  }
  // narator
  for (const a of P.tracks) if (a.kind === 'narator' && a.text && t >= a.start && t < a.start + a.len && !P.ov.penutup) {
    g.save(); g.font = 'italic 32px "Patrick Hand", system-ui'; const br = bungkus(a.text, W - 160), h = br.length * 38 + 24, y0 = H * .66;
    g.fillStyle = 'rgba(30,18,26,.72)'; g.beginPath(); g.roundRect(60, y0, W - 120, h, 16); g.fill(); g.fillStyle = '#FFF6D0'; g.textAlign = 'center'; g.textBaseline = 'middle';
    br.forEach((b, i) => g.fillText(b, W / 2, y0 + 30 + i * 38)); g.restore();
  }
  // hook, kartu judul, penutup
  if (P.ov.hook && t < 1.8) { g.save(); g.globalAlpha = Math.min(1, (1.8 - t) / .25); g.fillStyle = 'rgba(30,18,26,.45)'; g.fillRect(0, 0, W, H); g.restore(); g.save(); g.globalAlpha = Math.min(1, (1.8 - t) / .25); judulBesar(P.ov.hook, H * .42, 72); g.restore(); }
  if (P.ov.kartu && t >= 1.8 && t < 3.1) {
    const p = Math.min(1, (t - 1.8) / .2, (3.1 - t) / .2); g.save(); g.globalAlpha = p; g.font = '30px "Lilita One", system-ui'; const tx = P.ov.kartu, w = Math.min(W - 80, g.measureText(tx).width + 50);
    g.fillStyle = '#FFE066'; g.strokeStyle = '#2E1F28'; g.lineWidth = 4; g.beginPath(); g.roundRect(W / 2 - w / 2, H * .17, w, 56, 28); g.fill(); g.stroke(); g.fillStyle = '#2E1F28'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tx, W / 2, H * .17 + 29); g.restore();
  }
  if (P.ov.penutup) {
    g.save(); g.fillStyle = 'rgba(255,246,228,.94)'; g.beginPath(); g.roundRect(50, H * .2, W - 100, H * .3, 30); g.fill(); g.strokeStyle = '#2E1F28'; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#C0612B'; g.font = '40px "Lilita One", system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Pesan Pak RT 🐾', W / 2, H * .2 + 52);
    g.fillStyle = '#2E1F28'; g.font = '38px "Patrick Hand", system-ui'; bungkus(P.ov.penutup, W - 180).slice(0, 4).forEach((b, i) => g.fillText(b, W / 2, H * .2 + 115 + i * 46));
    if (t > 1) { g.font = '34px "Lilita One", system-ui'; g.fillStyle = '#489496'; g.fillText('Subscribe biar nggak ketinggalan! 🔔', W / 2, H * .2 + H * .3 - 40); }
    g.restore();
  }
  // watermark utama (kiri atas, di luar zona tombol Shorts) + tanda kedua samar yang berpindah tiap adegan
  watermark(1, W * .05, H * (P.aspect === '16:9' ? .05 : .085), .88);
  if (SET.wm2 && !P.ov.penutup) { const [px, py] = POS2[(P.idx || 0) % POS2.length]; watermark(.72, W * px, H * py, .26); }
  const next = S.scenes[S.i + 1], f = Math.max(0, P.trans === 'fade' ? 1 - t / .4 : 0, !next ? 1 - (P.dur - t) / .4 : 0); if (f > 0) { g.globalAlpha = Math.min(1, f); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); } g.globalAlpha = 1;
}
function draw(t) { const prev = S.scenes[S.i - 1]; if (P.trans !== 'larut' || !prev || t >= .5) return paint(t); const cur = P, i = S.i; P = prev; S.i = i - 1; paint(prev.dur); buf.width = cv.width; buf.height = cv.height; buf.getContext('2d').drawImage(cv, 0, 0); P = cur; S.i = i; paint(t); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1 - t / .5; g.drawImage(buf, 0, 0); g.globalAlpha = 1; }
function seek(t) { T = t; $('head').style.width = `calc((100% - 96px) * ${t / P.dur})`; $('time').value = t; $('tv').textContent = t.toFixed(2) + ' s'; draw(t); }
function field(label, val, set, opts) { const L = el('label', { textContent: label }, $('props')), i = el(opts ? 'select' : 'input', {}, L); if (opts) opts.forEach(([v, n]) => el('option', { value: v, textContent: n }, i)); else { i.type = typeof val === 'number' ? 'number' : 'text'; i.step = 'any'; } i.value = val; i.onchange = () => { set(typeof val === 'number' ? +i.value : i.value); save(); ui(); }; }
function key() { const t = Math.round(T * 100) / 100; let k = sel.keys.find(a => Math.abs(a.t - t) < .02); if (!k) { k = { ...at(sel, t), t, e: sel.keys.findLast(a => a.t <= t)?.e || 'inout' }; sel.keys.push(k); sel.keys.sort((a, b) => a.t - b.t); } return k; }
function timeline() {
  const box = $('tl'); box.textContent = ''; const pct = t => Math.min(100, t / P.dur * 100) + '%';
  const row = name => { const r = el('div', { className: 'row' }, box); el('span', { textContent: name }, r); return el('div', { className: 'lane' }, r); };
  const time = (e, lane) => { const b = lane.getBoundingClientRect(); return Math.round(Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)) * P.dur * 10) / 10; };
  const drag = (mark, lane, move, done) => mark.onpointerdown = e => { e.stopPropagation(); mark.setPointerCapture(e.pointerId); let t; mark.onpointermove = v => { t = time(v, lane); mark.style.left = pct(t); }; mark.onpointerup = () => { mark.onpointermove = mark.onpointerup = null; if (t !== undefined) { move(t); save(); } done(t); ui(); }; };
  for (const o of [P.cam, ...P.layers]) { const lane = row(o === P.cam ? 'Kamera' : o.name); lane.onpointerdown = e => { sel = o; seek(time(e, lane)); ui(); }; for (const k of o.keys) { const m = el('i', {}, lane); m.style.left = pct(k.t); drag(m, lane, t => { if (!o.keys.some(x => x !== k && x.t === t)) { k.t = t; o.keys.sort((a, b) => a.t - b.t); } }, t => { sel = o; seek(t ?? k.t); }); } }
  for (const a of P.tracks) { const lane = row(a.kind + (a.who ? ' ' + (WHO[a.who] || a.who) : '') + (a.nama ? ' ' + a.nama : '')), m = el('i', { title: a.text || '' }, lane); m.style.left = pct(a.start); m.style.width = pct(a.len || 1); drag(m, lane, t => a.start = t, () => { }); }
}
function ui() {
  timeline(); $('dur').value = P.dur; $('time').max = P.dur; $('trans').value = P.trans; bar();
  $('layers').textContent = ''; [P.cam, ...P.layers].forEach(l => btn(l === P.cam ? 'Kamera' : l.name, () => { sel = l; ui(); }, $('layers'), 'l' + (l === sel ? ' on' : '')));
  $('tracks').textContent = ''; P.tracks.forEach(a => { const L = el('label', { textContent: (a.kind === 'dialog' ? '💬 ' + (WHO[a.who] || '') : a.kind === 'narator' ? '🎙️ narator' : a.kind === 'sfx' ? '🔊 ' + a.nama : '🌿 suasana') + ' (s)' }, $('tracks')); el('input', { type: 'number', value: a.start, step: .1, min: 0, onchange: e => { a.start = Math.max(0, +e.target.value); save(); } }, L); btn('✕', () => { P.tracks.splice(P.tracks.indexOf(a), 1); save(); ui(); }, L); });
  $('props').textContent = ''; if (P.note) el('p', { textContent: 'Catatan: ' + P.note }, $('props'));
  const k = at(sel, T), cam = sel === P.cam;
  if (!cam) { field('Nama', sel.name, v => sel.name = v); field('Jenis', sel.kind, v => sel.kind = v, [['char', 'Karakter'], ['bg', 'Background']]); field('Pivot X (0..1)', sel.px, v => sel.px = v); field('Pivot Y (0..1)', sel.py, v => sel.py = v); }
  el('p', { textContent: 'Keyframe pada ' + T.toFixed(2) + ' s' }, $('props'));
  for (const [n, l] of [['x', 'X (%)'], ['y', 'Y (%)'], ['s', cam ? 'Zoom' : 'Skala'], ['r', 'Rotasi'], ...(cam ? [] : [['o', 'Opasitas']])]) field(l, +k[n].toFixed(3), v => key()[n] = v);
  field('Easing', sel.keys.findLast(a => a.t <= T)?.e || 'inout', v => key().e = v, [['linear', 'Linear'], ['in', 'Ease in'], ['out', 'Ease out'], ['inout', 'Ease in out'], ['hold', 'Tahan']]);
  sel.keys.forEach(a => btn(a.t + ' s', () => { seek(a.t); ui(); }));
  btn('Hapus keyframe ini', () => { if (sel.keys.length > 1) sel.keys = sel.keys.filter(a => Math.abs(a.t - T) >= .02); save(); ui(); });
  if (!cam) { const move = d => { const i = P.layers.indexOf(sel), j = i + d; if (P.layers[j]) { [P.layers[i], P.layers[j]] = [P.layers[j], sel]; save(); ui(); } }; btn('Ke belakang', () => move(-1)); btn('Ke depan', () => move(1)); btn('Hapus layer', () => { P.layers.splice(P.layers.indexOf(sel), 1); sel = P.cam; save(); ui(); }); }
  // teks dialog bisa disunting langsung
  const dlg = P.tracks.filter(a => a.kind === 'dialog' || a.kind === 'narator');
  if (dlg.length) { el('p', { innerHTML: '<b>Teks adegan</b>' }, $('props')); dlg.forEach(a => { const L = el('label', { textContent: a.kind === 'narator' ? 'Narator' : WHO[a.who] }, $('props')), i = el('input', { value: a.text }, L); i.style.width = '160px'; i.onchange = () => { a.text = i.value; save(); draw(T); }; }); }
  durasiInfo(); draw(T);
}
$('img').onchange = async e => { for (const f of e.target.files) { const im = await createImageBitmap(f); bmp.set(f, im); P.layers.push(sel = { id: crypto.randomUUID(), name: f.name, kind: 'char', blob: f, parent: '', px: .5, py: .5, keys: [{ t: 0, x: 50, y: 50, s: Math.min(1, 500 / im.height), r: 0, o: 1, e: 'inout' }] }); } e.target.value = ''; save(); ui(); };
$('tambahSfx').onchange = async e => { const n = e.target.value; if (!n) return; e.target.value = ''; const b = await sfx(n); P.tracks.push({ kind: 'sfx', nama: n, blob: b, start: T }); await load(); save(); ui(); };
$('dur').onchange = e => { P.dur = Math.min(60, Math.max(1, +e.target.value)); save(); seek(Math.min(T, P.dur)); ui(); };
$('trans').onchange = e => { P.trans = e.target.value; save(); ui(); };
$('time').oninput = e => seek(+e.target.value); $('time').onchange = ui; $('q').onchange = () => draw(T);
let sounds = [], all = false, musikAudio = null;
const stop = () => { playing = false; sounds.forEach(s => { clearTimeout(s.w); s.a.pause(); URL.revokeObjectURL(s.a.src); }); sounds = []; if (musikAudio && !all) { musikAudio.pause(); musikAudio = null; } $('play').textContent = 'Putar'; ui(); };
$('play').onclick = () => {
  if (playing) { all = false; if (musikAudio) { musikAudio.pause(); musikAudio = null; } return stop(); } playing = true; $('play').textContent = 'Berhenti'; const from = T >= P.dur ? 0 : T, t0 = performance.now();
  sounds = P.tracks.filter(t => t.blob).map(t => { const a = new Audio(URL.createObjectURL(t.blob)), d = t.start - from, go = () => a.play().catch(() => { }); a.volume = VOL[t.kind] || 1; if (d < 0) { a.currentTime = -d; go(); } return { a, w: d >= 0 ? setTimeout(go, d * 1000) : 0 }; });
  const step = now => { if (!playing) return; const t = from + Math.max(0, now - t0) / 1000; seek(Math.min(t, P.dur)); if (t < P.dur) return requestAnimationFrame(step); const more = all && S.i < S.scenes.length - 1; stop(); if (more) { go(S.i + 1); seek(0); ui(); $('play').onclick(); } else { all = false; if (musikAudio) { musikAudio.pause(); musikAudio = null; } } };
  requestAnimationFrame(step);
};
$('all').onclick = () => { if (playing) { all = false; return stop(); } all = true; go(0); seek(0); ui(); const m = A.music[SET.musik]; if (m) { musikAudio = new Audio(URL.createObjectURL(m.blob)); musikAudio.volume = SET.volMusik; musikAudio.loop = true; musikAudio.play().catch(() => { }); } $('play').onclick(); };
const VOL = { dialog: .55, narator: 1, sfx: .6, suasana: .14 };
function go(i) { S.i = i; P = S.scenes[i]; sel = P.cam; T = 0; }
const show = async i => { all = false; if (playing) stop(); go(i); await load(); save(); seek(0); ui(); };
function bar() {
  const b = $('scenes'); b.textContent = ''; S.scenes.forEach((c, i) => btn(`${i + 1}. ${c.name} (${c.dur}s)`, () => show(i), b, i === S.i ? 'on' : ''));
  btn('+ Adegan', () => { S.scenes.splice(S.i + 1, 0, { ...fresh(), aspect: P.aspect }); S.scenes.forEach((c, j) => c.idx = j); show(S.i + 1); }, b);
  btn('Duplikat', () => { S.scenes.splice(S.i + 1, 0, structuredClone(P)); show(S.i + 1); }, b);
  for (const [t, d] of [['◀', -1], ['▶', 1]]) btn(t, () => { const i = S.i, j = i + d; if (S.scenes[j]) { [S.scenes[i], S.scenes[j]] = [S.scenes[j], P]; show(j); } }, b);
  btn('Hapus adegan', () => { if (S.scenes.length > 1 && confirm('Hapus adegan ini?')) { S.scenes.splice(S.i, 1); show(Math.max(0, S.i - 1)); } }, b);
}
$('undo').onclick = async () => { const p = await idb('prev'); if (p) { S = wrap(p); go(0); await load(); save(); seek(0); ui(); } else alert('Belum ada versi sebelumnya'); };
const totalDur = () => S.scenes.reduce((n, c) => n + c.dur, 0);
function durasiInfo() {
  const d = totalDur(), b = $('durasi'); if (!b) return;
  const panjang = S.scenes.map((c, i) => [c.dur, i]).sort((a, c) => c[0] - a[0])[0];
  b.className = d > 59 ? 'merah' : d > 50 ? 'kuning' : 'hijau';
  b.textContent = `Total ${d.toFixed(1)} detik` + (d > 59 ? ` · lebih dari 59 detik! Pangkas, mis. adegan ${panjang[1] + 1} (${panjang[0]} dtk).` : d > 50 ? ` · mendekati batas; target 30–45 detik.` : ' · aman untuk Shorts');
}

/* ======================= TTS narator (Supertonic, di peramban) ======================= */
let tts, H; const styles = {};
async function speak(text, voice) {
  if (window.__ujiTTS) return window.__ujiTTS(text);
  const base = 'https://huggingface.co/Supertone/supertonic-3/resolve/main/';
  if (!tts) { H = await import('./stt.js'); tts = (await H.loadTextToSpeech(base + 'onnx', { executionProviders: ['wasm'] }, (n, i, all) => msg(`Mengunduh suara narator ${i}/${all}`))).textToSpeech; }
  styles[voice] ||= await H.loadVoiceStyle([base + `voice_styles/${voice}.json`]); const r = await tts.call(text, 'id', styles[voice], 8, 1.05), n = r.duration[0];
  return { len: n, blob: new Blob([H.writeWavFile(r.wav.slice(0, Math.floor(tts.sampleRate * n)), tts.sampleRate)], { type: 'audio/wav' }) };
}

/* ======================= Kitab seri ======================= */
function kitabUI() {
  const w = $('kitabIsi'); w.textContent = '';
  const area = (label, val, set, rows = 2) => { const L = el('label', { className: 'blok' }, w); el('b', { textContent: label }, L); const t = el('textarea', { rows, value: val }, L); t.onchange = () => { set(t.value.trim()); simpanKitab(); }; };
  area('Gambaran serial & nada humor', KITAB.umum, v => KITAB.umum = v, 3);
  area('Pagar humor (selalu disertakan ke AI)', KITAB.pagar, v => KITAB.pagar = v, 2);
  UTAMA.forEach(id => {
    const k = KITAB.tokoh[id] ||= { sifat: '', gag: '', bicara: '', hubungan: '' }, box = el('div', { className: 'kartu' }, w);
    el('h4', { textContent: WHO[id] }, box);
    [['sifat', 'Sifat & kebiasaan'], ['gag', 'Lelucon berulang'], ['bicara', 'Cara bicara'], ['hubungan', 'Hubungan']].forEach(([f, n]) => { const L = el('label', { className: 'blok' }, box); el('span', { textContent: n }, L); const i = el('input', { value: k[f] || '' }, L); i.onchange = () => { k[f] = i.value.trim(); simpanKitab(); }; });
    const L = el('label', {}, box); el('span', { textContent: 'Coba gumaman ' }, L); btn('▶', async () => { const b = await gumam(id, 'halo apa kabar semuanya hari ini', 'netral', 1.8); new Audio(URL.createObjectURL(b)).play(); }, L);
  });
}
const teksKitab = () => KITAB.umum + '\n\nTOKOH UTAMA (pakai id):\n' + UTAMA.map(id => { const k = KITAB.tokoh[id] || {}; return `- ${id} = ${WHO[id]}: ${DESC[id]}. Sifat: ${k.sifat}. Lelucon berulang: ${k.gag}. Cara bicara: ${k.bicara}. Hubungan: ${k.hubungan}.`; }).join('\n') +
  '\nFIGURAN UMUM (boleh dipakai untuk peran sampingan): figuran = warga, bu_warung = penjual warung, kurir = kurir paket, teman = teman kuliah Dodo.\nPAGAR: ' + KITAB.pagar;

/* ======================= penjaga variasi ======================= */
function cekVariasi() {
  const akhir = EPS.slice(-10), w = [];
  const latar3 = EPS.slice(-3).map(e => (e.latar || [])[0]).filter(Boolean); if (latar3.length === 3 && new Set(latar3).size === 1) w.push(`3 episode terakhir di latar yang sama (${latar3[0]}).`);
  const duo = EPS.slice(-3).map(e => (e.pemeran || []).slice(0, 2).sort().join('+')).filter(Boolean); if (duo.length === 3 && new Set(duo).size === 1) w.push(`3 episode terakhir dengan pasangan pemeran yang sama (${duo[0]}).`);
  const pil = {}; akhir.forEach(e => { if (e.pilar) pil[e.pilar] = (pil[e.pilar] || 0) + 1; }); Object.entries(pil).forEach(([p, n]) => { if (n >= 5) w.push(`Pilar "${p}" dipakai ${n} dari 10 episode terakhir.`); });
  const hitung = {}; akhir.forEach(e => (e.pemeran || []).forEach(p => hitung[p] = (hitung[p] || 0) + 1));
  const jarang = UTAMA.filter(id => !hitung[id]); const sering = Object.entries(hitung).filter(([, n]) => n >= 7).map(([p]) => WHO[p] || p);
  return { peringatan: w, jarang, sering };
}

/* ======================= Cari ide ======================= */
$('btnIde').onclick = () => {
  const sumber = $('ideSumber').value, v = cekVariasi(), lalu = EPS.slice(-40).map(e => `Eps ${e.no}: ${e.judul} (${e.premis || e.konflik || ''})`);
  const sumberTeks = sumber === 'tren' ? 'Cari 3–5 hal yang sedang ramai dibicarakan di Indonesia minggu ini (media sosial, berita ringan, kebiasaan baru). Sebutkan tren dan alasan/sumbernya di setiap ide. Pakai tren sebagai SITUASI cerita, bukan menyalin konten orang.'
    : sumber === 'momen' ? `Gunakan momen berikut: ${$('ideMomen').value || 'momen terdekat di kalender Indonesia'}.` : 'Ide bebas dari keseharian.';
  const teks = `Kamu penulis komedi untuk serial animasi YouTube Shorts "Kos Tanggal Tua" (30–45 detik per episode, tiap episode berdiri sendiri).

KITAB SERI
${teksKitab()}

LATAR TERSEDIA (pakai id): ${Object.entries(BG).map(([k, v]) => k + ' = ' + v[0]).join('; ')}.
SUMBER IDE: ${sumberTeks}
PILAR KONTEN (panduan, boleh di luar ini): ${PILAR.join('; ')}.${$('ideCatatan').value.trim() ? '\nCATATAN DARI SAYA: ' + $('ideCatatan').value.trim() : ''}

ATURAN
- Lucu dan konyol, tetapi selalu ada pesan baik yang terasa lewat cerita, tidak menggurui.
- Satu lelucon utama per episode: hook kuat di 2 detik pertama, konflik naik, punchline di akhir.
- Tokoh bergumam; dialog tampil sebagai balon singkat (8–12 kata). Pak RT tidak bicara.
- Aman ditonton semua umur; penonton keluarga dan dewasa muda.
${lalu.length ? '- JANGAN mengulang atau mirip premis episode berikut:\n' + lalu.map(x => '  ' + x).join('\n') : ''}
${v.sering.length ? `- Kurangi tokoh yang terlalu sering muncul: ${v.sering.join(', ')}.` : ''}${v.jarang.length ? `\n- Beri kesempatan tokoh yang jarang muncul: ${v.jarang.map(x => WHO[x]).join(', ')}.` : ''}

Beri 5 ide yang MATANG dan berbeda satu sama lain. Jawab HANYA JSON:
{"ide":[{"judul":"","hook":"kejadian atau kalimat di 2 detik pertama","konflik":"","punchline":"","pesan":"pesan baik dalam satu kalimat","pemeran":["id"],"latar":["id"],"pilar":"","tren":"nama tren atau -","alasan_tren":"","durasi":40}]}`;
  salin(teks, $('ideInfo'));
};
$('btnTempelIde').onclick = async () => {
  const raw = $('ideJson').value; let d; try { d = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)); } catch { $('ideInfo').textContent = 'Jawaban bukan JSON yang valid.'; return; }
  const list = (d.ide || []).filter(x => x && x.judul); if (!list.length) { $('ideInfo').textContent = 'Tidak ada ide di jawaban.'; return; }
  list.forEach(x => { x.pemeran = [x.pemeran].flat().filter(Boolean).map(slug).filter(id => WHO[id]); x.latar = [x.latar].flat().filter(Boolean).map(slug).filter(id => BG[id]); x.id = crypto.randomUUID(); });
  IDE = list.concat(IDE).slice(0, 40); await idb('ide', IDE); $('ideJson').value = ''; $('ideInfo').textContent = list.length + ' ide masuk bank ide.'; ideUI();
};
function ideUI() {
  const w = $('bankIde'); w.textContent = ''; const v = cekVariasi();
  $('variasi').innerHTML = v.peringatan.length ? '⚠ ' + v.peringatan.join(' ') : (EPS.length ? '✓ Variasi episode terjaga.' : '');
  IDE.forEach(x => {
    const k = el('div', { className: 'kartu' }, w);
    k.innerHTML = `<h4>${esc(x.judul)}</h4><div><b>Hook:</b> ${esc(x.hook)}</div><div><b>Konflik:</b> ${esc(x.konflik)}</div><div><b>Punchline:</b> ${esc(x.punchline)}</div><div><b>Pesan:</b> ${esc(x.pesan)}</div>
      <div class="ket">${(x.pemeran || []).map(p => WHO[p]).join(', ')} · ${(x.latar || []).join(', ')} · ${esc(x.pilar || '')}${x.tren && x.tren !== '-' ? ' · tren: ' + esc(x.tren) + (x.alasan_tren ? ' (' + esc(x.alasan_tren) + ')' : '') : ''}</div>`;
    const b = el('div', { className: 'bar' }, k);
    btn('🎬 Jadikan episode', async () => {
      const no = (EPS.reduce((m, e) => Math.max(m, e.no), 0) || 0) + 1;
      EPS.push({ no, judul: x.judul, hook: x.hook, konflik: x.konflik, punchline: x.punchline, pesan: x.pesan, premis: x.konflik, pemeran: x.pemeran, latar: x.latar, pilar: x.pilar, tren: x.tren, status: 'ide', tanggal: tgl() });
      IDE = IDE.filter(y => y !== x); await idb('ide', IDE); await simpanEps(); pilihEp = no; ideUI(); epUI(); tab('studio');
    }, b);
    btn('Hapus', async () => { IDE = IDE.filter(y => y !== x); await idb('ide', IDE); ideUI(); }, b);
  });
  if (!IDE.length) el('p', { className: 'ket', textContent: 'Bank ide kosong. Salin perintah, tempel di Gemini/ChatGPT, lalu tempel jawabannya di atas.' }, w);
}
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ======================= Episode & skenario ======================= */
let pilihEp = S.ep;
function epUI() {
  const sel_ = $('epPilih'); sel_.textContent = '';
  [...EPS].reverse().forEach(e => el('option', { value: e.no, textContent: `Eps ${String(e.no).padStart(3, '0')} · ${e.judul} · ${e.status}` }, sel_));
  if (pilihEp) sel_.value = pilihEp; else if (EPS.length) pilihEp = +sel_.value;
  const e = EPS.find(x => x.no === pilihEp);
  $('epDetail').innerHTML = e ? `<b>Hook:</b> ${esc(e.hook)}<br><b>Konflik:</b> ${esc(e.konflik)}<br><b>Punchline:</b> ${esc(e.punchline)}<br><b>Pesan Pak RT:</b> ${esc(e.pesan)}<br><span class="ket">${(e.pemeran || []).map(p => WHO[p]).join(', ')} · ${(e.latar || []).join(', ')}</span>` : '<span class="ket">Belum ada episode. Buka tab 💡 Ide.</span>';
}
$('epPilih').onchange = e => { pilihEp = +e.target.value; epUI(); };
const rule = f => f === 'shorts' ? { min: 3, max: 6, p: 3 } : { min: 6, max: 16, p: 4 };
$('btnSkenario').onclick = () => {
  const e = EPS.find(x => x.no === pilihEp); if (!e) return alert('Pilih episode dulu (dari tab Ide).');
  const f = SET.aspek === '16:9' ? 'youtube' : 'shorts', r = rule(f);
  const teks = `Tulis skenario animasi ${f === 'shorts' ? 'YouTube Shorts (target 30–45 detik, maksimal 55 detik)' : 'YouTube 16:9 (3–6 menit)'} untuk serial "Kos Tanggal Tua" Eps ${e.no}.

IDE
Judul: ${e.judul}
Hook: ${e.hook}
Konflik: ${e.konflik}
Punchline: ${e.punchline}
Pesan baik: ${e.pesan}
Pemeran utama: ${(e.pemeran || []).join(', ')}; latar: ${(e.latar || []).join(', ')}

KITAB SERI
${teksKitab()}

ATURAN WAJIB
- ${r.min} sampai ${r.max} adegan; tiap adegan 1 sampai ${r.p} pemain dan 1 sampai 4 dialog.
- Tokoh BERGUMAM; teks dialog tampil sebagai balon, maksimal 70 karakter (8–12 kata), bahasa santai sehari-hari.
- Pak RT tidak bicara: dialognya hanya "Meong!" atau pikiran singkat dalam kurung, mis. "(hmm...)".
- "narator" opsional, maksimal 1 baris per adegan dan 90 karakter; dibacakan suara narator.
- Adegan pertama = hook yang langsung memancing penasaran; adegan terakhir = punchline.
- id dialog harus ada di pemain adegan itu, atau "narator".
- latar: ${Object.keys(BG).join('|')}. pose: ${Object.keys(POSE).join('|')}. aksi: ${AKSI.join('|')}. emosi: ${EMO.join('|')}. kamera: ${KAM.join('|')}. sfx (opsional): ${SFX.join('|')}.
- pesan_penutup: satu kalimat pesan baik gaya Pak RT, maksimal 90 karakter, tidak menggurui.
- ${KITAB.pagar}

Jawab HANYA JSON:
{"judul":"","hook":"teks besar 2 detik pertama (maks 6 kata)","adegan":[{"latar":"kamar_kos","kamera":"lebar","pemain":[{"id":"dodo","pose":"berdiri","aksi":"diam"}],"dialog":[{"id":"dodo","emosi":"kaget","teks":""}],"narator":"","sfx":[]}],"pesan_penutup":"","deskripsi":"1–2 kalimat untuk YouTube","tag":["",""]}`;
  salin(teks, $('msgSk'));
  e.status = e.status === 'ide' ? 'skenario' : e.status; simpanEps(); epUI();
};
function check(f) {
  const raw = $('json').value, r = rule(f), err = [], warn = []; let d;
  try { d = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)); } catch { return { err: ['Jawaban bukan JSON yang valid'], warn }; }
  const AD = d.adegan; if (!Array.isArray(AD) || AD.length < r.min || AD.length > r.max) return { err: [`Jumlah adegan harus ${r.min} sampai ${r.max}`], warn };
  AD.forEach((a, i) => {
    const bad = m => err.push(`Adegan ${i + 1}: ${m}`), p = a?.pemain || [], q = a?.dialog || [], ids = p.map(x => slug(x.id));
    if (a.latar) a.latar = slug(a.latar); if (!BG[a.latar]) bad('latar tidak dikenal: ' + a.latar); if (!KAM.includes(a?.kamera)) a.kamera = 'lebar';
    if (!p.length || p.length > r.p || new Set(ids).size < ids.length) bad('jumlah atau id pemain salah');
    p.forEach(x => { x.id = slug(x.id); if (!WHO[x.id]) bad('pemain tidak dikenal: ' + x.id); if (!POSE[x.pose]) x.pose = 'berdiri'; if (!AKSI.includes(x.aksi)) x.aksi = 'diam'; });
    if (!q.length || q.length > 4) bad('dialog harus 1 sampai 4');
    q.forEach(x => { x.id = x.id === 'narator' ? 'narator' : slug(x.id); if (x.id !== 'narator' && !ids.includes(x.id)) bad('pembicara tidak ada di adegan: ' + x.id); if (!x.teks) bad('teks kosong'); else if (x.teks.length > 110) bad('teks lebih dari 110 karakter'); else if (x.teks.length > 70) warn.push(`Adegan ${i + 1}: teks ${x.teks.length} karakter (saran ≤ 70)`); if (!EMO.includes(x.emosi)) x.emosi = 'netral'; });
    a.sfx = [a.sfx].flat().filter(s => SFX.includes(s));
    if (a.narator && a.narator.length > 120) warn.push(`Adegan ${i + 1}: narator terlalu panjang`);
  });
  return { d, err, warn };
}
async function build(d, f, ep) {
  const shorts = f === 'shorts', [W, H] = shorts ? [720, 1280] : [1280, 720], made = [], K = (x, y, o = {}) => ({ t: 0, x, y, s: 1, r: 0, o: 1, e: 'inout', ...o });
  const yKaki = shorts ? 86 : 94, tinggiDasar = shorts ? .5 : .62;
  const pasangTokoh = async (c, id, pose, x, aksi) => {
    const { blob, mark } = await gambarPose(id, pose), bm = await createImageBitmap(blob), sc = H * tinggiDasar * (TINGGI[id] || 1) / bm.height, base = K(x, yKaki, { s: sc });
    let keys = [base];
    if (aksi.startsWith('masuk')) { const from = aksi === 'masuk_kiri' ? -25 : 125; keys = Array.from({ length: 9 }, (_, n) => ({ ...base, t: n * .12, x: from + (x - from) * n / 8, y: yKaki - (n % 2) * 1.5, e: 'linear' })); }
    if (aksi === 'lompat') keys = [base, { ...base, t: .35, y: yKaki - 10, e: 'out' }, { ...base, t: .7, e: 'in' }];
    if (aksi === 'getar') keys = Array.from({ length: 11 }, (_, n) => ({ ...base, t: n * .07, x: x + (n % 2 ? 1 : 0), e: 'linear' }));
    c.layers.push({ id: crypto.randomUUID(), name: WHO[id], kind: 'char', blob, parent: '', px: .5, py: 1, who: id, mark, keys });
  };
  const bgBlob = async latar => A.bg[latar]?.blob || await scenery(latar, W, H);
  for (const [i, a] of d.adegan.entries()) {
    const c = { ...fresh(), name: 'Adegan ' + (i + 1), aspect: shorts ? '9:16' : '16:9', trans: i ? 'larut' : 'potong', idx: i, ov: {} };
    c.layers.push({ id: crypto.randomUUID(), name: a.latar, kind: 'bg', blob: await bgBlob(a.latar), parent: '', px: .5, py: .5, keys: [K(50, 50)] });
    const n = a.pemain.length, xs = {}; a.pemain.forEach((p, j) => xs[p.id] = shorts ? 10 + 70 * (j + 1) / (n + 1) : 100 * (j + 1) / (n + 1));
    for (const p of a.pemain) await pasangTokoh(c, p.id, p.pose, xs[p.id], p.aksi);
    let t = i === 0 ? 2.0 : .35;
    if (i === 0) { c.ov.hook = d.hook || ep.hook; c.ov.kartu = `Kos Tanggal Tua · Eps ${ep.no}: ${d.judul || ep.judul}`; c.tracks.push({ kind: 'sfx', nama: 'ding', blob: await sfx('ding'), start: 1.8, len: .8 }); }
    if (a.pemain.some(p => p.aksi.startsWith('masuk'))) { c.tracks.push({ kind: 'sfx', nama: 'whoosh', blob: await sfx('whoosh'), start: .05, len: .45 }); t = Math.max(t, 1.2); }
    if (a.pemain.some(p => p.aksi === 'lompat')) c.tracks.push({ kind: 'sfx', nama: 'boing', blob: await sfx('boing'), start: .1, len: .6 });
    if (a.narator) { msg(`Adegan ${i + 1}: membuat suara narator`); const v = await speak(a.narator, SET.narator); c.tracks.push({ kind: 'narator', ...v, start: t, text: a.narator }); t += v.len + .25; }
    for (const [k, q] of a.dialog.entries()) {
      if (q.id === 'narator') { msg(`Adegan ${i + 1}: narator`); const v = await speak(q.teks, SET.narator); c.tracks.push({ kind: 'narator', ...v, start: t, text: q.teks }); t += v.len + .25; continue; }
      msg(`Adegan ${i + 1}: gumaman ${k + 1}`); const len = waktuBaca(q.teks);
      c.tracks.push({ kind: 'dialog', blob: await gumam(q.id, q.teks, q.emosi, Math.min(len, 2.6)), len, start: t, text: q.teks, who: q.id, mood: q.emosi }); t += len + .2;
    }
    const lastStart = c.tracks.filter(x => x.kind === 'dialog').slice(-1)[0]?.start ?? t - 1;
    for (const s of a.sfx) c.tracks.push({ kind: 'sfx', nama: s, blob: await sfx(s), start: Math.max(0, i === d.adegan.length - 1 ? lastStart + .3 : lastStart), len: 1 });
    c.dur = Math.max(2.5, Math.ceil((t + .35) * 10) / 10);
    c.tracks.push({ kind: 'suasana', nama: jenisSuasana(a.latar), blob: await suasana(jenisSuasana(a.latar), c.dur), start: 0, len: c.dur });
    if (a.kamera === 'dekat') { for (const q of c.tracks.filter(x => x.kind === 'dialog')) { if (!xs[q.who]) continue; const z = shorts ? 1.25 : 1.45, lim = v => Math.min(100 - 50 / z, Math.max(50 / z, v)); c.cam.keys.push({ ...K(lim(xs[q.who]), lim(yKaki - 28), { s: z, e: 'hold' }), t: q.start }); } c.cam.keys[0].e = 'hold'; }
    else c.cam.keys.push({ ...K(50, 50, { s: 1.04 }), t: c.dur });
    made.push(c);
  }
  // penutup: Pak RT + pesan baik dibacakan narator
  const pesan = d.pesan_penutup || ep.pesan || 'Hidup hemat boleh, saling peduli jangan sampai lupa.';
  const c = { ...fresh(), name: 'Penutup Pak RT', aspect: shorts ? '9:16' : '16:9', trans: 'larut', idx: made.length, ov: { penutup: pesan } };
  const latarAkhir = d.adegan[d.adegan.length - 1].latar;
  c.layers.push({ id: crypto.randomUUID(), name: latarAkhir, kind: 'bg', blob: await bgBlob(latarAkhir), parent: '', px: .5, py: .5, keys: [K(50, 50)] });
  await pasangTokoh(c, 'pak_rt', 'berdiri', 48, 'diam');
  c.tracks.push({ kind: 'dialog', blob: await gumam('pak_rt', 'meong meong', 'senang', 1), len: 1, start: .1, text: 'Meong!', who: 'pak_rt', mood: 'senang' });
  msg('Penutup: suara narator'); const v = await speak(pesan, SET.narator); c.tracks.push({ kind: 'narator', ...v, start: 1.1, text: pesan });
  c.tracks.push({ kind: 'sfx', nama: 'tada', blob: await sfx('tada'), start: .05, len: 1.3 });
  c.dur = Math.ceil((1.1 + v.len + 1.6) * 10) / 10; made.push(c);
  return made;
}
async function scenery(name, W, H) {
  const c = el('canvas', { width: W, height: H }), x = c.getContext('2d'), [, a, b] = BG[name] || ['', '#ddd', '#999'], R = (col, px, py, w, h) => { x.fillStyle = col; x.fillRect(px * W, py * H, w * W, h * H); };
  R(a, 0, 0, 1, 1); R(b, 0, .74, 1, .26); R('#0002', 0, .74, 1, .012);
  if (/kamar|dapur|rumah|warung|lorong/.test(name)) { R('#7a4e3a', .07, .14, .22, .26); R('#bfe3f5', .085, .155, .19, .23); }
  if (name === 'kamar_kos') { R('#7b9acc', .55, .58, .45, .16); R('#fff', .57, .53, .12, .06); }
  if (name === 'lorong_kos') for (let i = 0; i < 3; i++) { R('#8a5a44', .38 + i * .22, .3, .14, .44); R('#f2d46a', .43 + i * .22, .33, .04, .03); }
  if (name === 'dapur_kos') { R('#8a5a44', .55, .52, .45, .22); R('#eee', .55, .5, .45, .025); R('#555', .66, .45, .12, .05); }
  if (name === 'warung') { for (let i = 0; i < 10; i++) R(i % 2 ? '#fff' : '#d9483b', i / 10, 0, .1, .1); R('#8a5a44', .55, .56, .45, .18); for (let i = 0; i < 5; i++) R('#e8a33d', .58 + i * .08, .49, .04, .07); }
  if (name === 'rumah_pipit') { R('#c8553d', .52, .54, .42, .2); R('#a9432f', .52, .46, .42, .09); }
  if (/teras|jalan/.test(name)) { R('#e9c9a0', .58, .35, .34, .39); R('#a34a38', .55, .27, .4, .09); R('#6b4331', .7, .52, .09, .22); R('#4f8a4b', .06, .42, .18, .2); }
  if (name === 'malam_kos') { R('#e9c9a0', .58, .35, .34, .39); R('#0a0f2a88', 0, 0, 1, 1); R('#fbe9a6', .7, .3, .03, .03); }
  return new Promise(ok => c.toBlob(ok, 'image/png'));
}
$('make').onclick = async () => {
  const f = SET.aspek === '16:9' ? 'youtube' : 'shorts', { d, err, warn } = check(f), ep = EPS.find(x => x.no === pilihEp);
  if (!ep) return alert('Pilih episode dulu.');
  if (err.length) { const fix = 'Perbaiki JSON sebelumnya, kirim HANYA JSON utuh. Masalah: ' + err.join('; '); $('info').textContent = err.join('\n') + '\n\nKirim ke AI:\n' + fix; msg('Skenario belum lolos'); return; }
  if (playing) stop(); document.body.inert = true;
  try {
    const made = await build(d, f, ep); await idb('prev', S); backedUp = true; S = { scenes: made, i: 0, ep: ep.no }; go(0); await load(); save(); seek(0); ui();
    Object.assign(ep, { status: 'dirakit', judulAkhir: d.judul || ep.judul, deskripsi: d.deskripsi || '', tag: [d.tag].flat().filter(Boolean), pesan: d.pesan_penutup || ep.pesan, latar: [...new Set(d.adegan.map(a => a.latar))], pemeran: [...new Set(d.adegan.flatMap(a => a.pemain.map(p => p.id)))] });
    await simpanEps(); epUI();
    const total = totalDur(), kosong = [...new Set(d.adegan.flatMap(a => a.pemain.map(p => p.id)))].filter(id => !A.chars[id]?.pose);
    $('info').textContent = `Eps ${ep.no}: ${d.judul || ep.judul}\nDurasi: ${total.toFixed(1)} detik${total > 59 ? ' (LEBIH dari 59 detik: pangkas di Editor)' : total > 50 ? ' (mendekati batas)' : ''}` + (warn.length ? '\n\nCatatan:\n' + warn.join('\n') : '') + (kosong.length ? `\n\nBelum punya pose asli (memakai boneka pengganti): ${kosong.map(x => WHO[x]).join(', ')}` : '');
    msg('Rakit selesai. Periksa di Editor, lalu Ekspor.'); tab('edit');
  } catch (e) { console.error(e); msg('Gagal: ' + (e.message || e)); } finally { document.body.inert = false; }
};

/* ======================= Pustaka aset ======================= */
async function clean(file) {
  const im = await createImageBitmap(file), k = Math.min(1, 1000 / im.height), c = el('canvas', { width: Math.round(im.width * k), height: Math.round(im.height * k) }), x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height);
  const W = c.width, H = c.height, d = x.getImageData(0, 0, W, H), p = d.data, st = []; for (let i = 0; i < W; i++) st.push(i, (H - 1) * W + i); for (let j = 0; j < H; j++) st.push(j * W, j * W + W - 1);
  while (st.length) { const i = st.pop(), o = i * 4; if (!p[o + 3] || Math.min(p[o], p[o + 1], p[o + 2]) < 233) continue; p[o + 3] = 0; if (i % W) st.push(i - 1); if (i % W < W - 1) st.push(i + 1); if (i >= W) st.push(i - W); if (i < W * (H - 1)) st.push(i + W); }
  let a = W, b = H, r = 0, t = 0; for (let i = 0; i < W * H; i++) if (p[i * 4 + 3]) { const px = i % W, py = i / W | 0; a = Math.min(a, px); r = Math.max(r, px); b = Math.min(b, py); t = Math.max(t, py); }
  x.putImageData(d, 0, 0); const o = el('canvas', { width: r - a + 1, height: t - b + 1 }); o.getContext('2d').drawImage(c, -a, -b); return o;
}
function mark(c) {
  return new Promise(ok => {
    const v = $('markcv'), x = v.getContext('2d'), pts = [], names = ['mata kiri', 'mata kanan', 'mulut']; v.width = c.width; v.height = c.height; x.drawImage(c, 0, 0); $('markinfo').textContent = 'Klik ' + names[0] + ' (atau Lewati bila tidak perlu kedip/mulut)'; $('mark').showModal();
    $('markSkip').onclick = () => { $('mark').close(); ok({}); };
    v.onclick = e => { const b = v.getBoundingClientRect(), q = [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; pts.push(q); if (pts.length < 3) return $('markinfo').textContent = 'Klik ' + names[pts.length]; const s = c.getContext('2d').getImageData(Math.min(c.width - 1, q[0] * c.width + c.height * .035), q[1] * c.height, 1, 1).data; $('mark').close(); ok({ e: [pts[0], pts[1]], m: q, skin: `rgb(${s[0]},${s[1]},${s[2]})` }); };
  });
}
const blobOf = c => new Promise(ok => c.toBlob(ok, 'image/png'));
function asetUI() {
  const box = $('cards'); box.textContent = '';
  const card = (title, src) => { const d = el('div', { className: 'kartu aset' }, box); el('b', { textContent: title }, d); if (src) { const i = el('img', { src }, d); i.style.cssText = 'display:block;height:110px;max-width:100%;margin:6px auto;object-fit:contain'; } return d; };
  const file = (d, label, fn) => { const L = el('label', { className: 'unggah', textContent: label }, d), i = el('input', { type: 'file', accept: 'image/*', onchange: () => i.files[0] && fn(i.files[0]) }, L); };
  for (const id of Object.keys(WHO)) {
    const c = A.chars[id] ||= {}, ps = c.pose ||= {}, ada = Object.keys(ps).length, d = card(`${WHO[id]} · ${ada}/${Object.keys(POSE).length} pose`, ps.berdiri ? URL.createObjectURL(ps.berdiri.blob) : potret[id]?.src);
    const lookIn = el('input', { value: c.look || DESC[id], title: 'Tampilan tokoh untuk prompt' }, d); lookIn.onchange = () => { c.look = lookIn.value; simpanAset(); };
    for (const [p, ket] of Object.entries(POSE)) {
      const r = el('div', { className: 'poseBaris' }, d); el('span', { textContent: (ps[p] ? '✓ ' : '○ ') + p }, r);
      btn('Prompt', () => salin(`Berdasarkan gambar line up terlampir, gambar HANYA satu karakter: ${WHO[id]}, ${c.look || DESC[id]}. Pose: ${ket}. Seluruh badan dari kepala sampai kaki${id === 'pak_rt' ? ' (kucing)' : ''}, mulut tertutup, mata terbuka, latar putih polos, tanpa bayangan lantai, tanpa teks. Gaya sama persis dengan line up: kartun 2D, garis tebal cokelat tua, warna datar, proporsi dan warna pakaian sama.`), r);
      file(r, 'Unggah', async f => { const pic = await clean(f), pt = await mark(pic); ps[p] = { ...pt, blob: await blobOf(pic) }; await simpanAset(); asetUI(); });
      if (ps[p]) btn('✕', async () => { delete ps[p]; await simpanAset(); asetUI(); }, r);
    }
  }
  for (const k of Object.keys(BG)) {
    const a = A.bg[k] ||= {}, d = card('Latar: ' + k, a.blob && URL.createObjectURL(a.blob));
    el('div', { className: 'ket', textContent: BG[k][0] }, d);
    btn('Prompt', () => salin(`Latar belakang kartun 2D, rasio ${SET.aspek === '16:9' ? '16:9' : '9:16 (vertikal)'}, gaya sama dengan gambar line up terlampir: ${a.look || BG[k][0]}. Tanpa orang, tanpa hewan, tanpa teks. Sepertiga bawah berupa lantai lapang. Perabot utama di sisi kiri dan kanan, bagian tengah lega.`), d);
    file(d, 'Unggah', async f => { a.blob = f; await simpanAset(); asetUI(); });
  }
  // musik & logo
  const m = $('musikDaftar'); m.textContent = '';
  A.music.forEach((x, i) => { const L = el('div', {}, m); el('span', { textContent: (i === SET.musik ? '● ' : '○ ') + x.name + ' ' }, L); btn('Pakai', () => { SET.musik = i; simpanSet(); asetUI(); }, L); btn('▶', () => new Audio(URL.createObjectURL(x.blob)).play(), L); btn('✕', async () => { A.music.splice(i, 1); await simpanAset(); asetUI(); }, L); });
  $('logoPrev').src = A.logo ? URL.createObjectURL(A.logo) : (potret.pak_rt?.src || '');
}
$('music').onchange = async e => { const f = e.target.files[0]; if (!f) return; A.music.push({ name: f.name, blob: f }); SET.musik = A.music.length - 1; await simpanAset(); await simpanSet(); e.target.value = ''; asetUI(); };
$('logoFile').onchange = async e => { A.logo = e.target.files[0] || null; await simpanAset(); LOGO = await logoBitmap(); asetUI(); draw(T); };
$('logoReset').onclick = async () => { A.logo = null; await simpanAset(); LOGO = await logoBitmap(); asetUI(); draw(T); };

/* ======================= Ekspor MP4 ======================= */
async function campurAudio(list, durasi) {
  const sr = 44100, ac = new OfflineAudioContext(2, Math.ceil(sr * durasi), sr), tmp = new AudioContext();
  const dek = async b => { try { return await tmp.decodeAudioData(await b.arrayBuffer()); } catch { return null; } };
  const naratorWaktu = [];
  let off = 0;
  for (const i of list) {
    const c = S.scenes[i];
    for (const a of c.tracks) {
      if (!a.blob || a.start >= c.dur) continue; const b = await dek(a.blob); if (!b) continue;
      const s = ac.createBufferSource(), gn = ac.createGain(); s.buffer = b; gn.gain.value = VOL[a.kind] ?? 1; s.connect(gn).connect(ac.destination);
      const mulai = off + a.start, sisa = c.dur - a.start; s.start(mulai, 0, Math.min(b.duration, sisa));
      if (a.kind === 'narator') naratorWaktu.push([mulai, mulai + Math.min(b.duration, sisa)]);
    }
    off += c.dur;
  }
  const m = A.music[SET.musik];
  if (m) { const b = await dek(m.blob); if (b) { const s = ac.createBufferSource(), gn = ac.createGain(); s.buffer = b; s.loop = true; gn.gain.setValueAtTime(SET.volMusik, 0); naratorWaktu.forEach(([a, z]) => { gn.gain.setValueAtTime(SET.volMusik, Math.max(0, a - .2)); gn.gain.linearRampToValueAtTime(SET.volMusik * .35, a); gn.gain.setValueAtTime(SET.volMusik * .35, z); gn.gain.linearRampToValueAtTime(SET.volMusik, z + .3); }); gn.gain.setValueAtTime(SET.volMusik, Math.max(0, durasi - 1)); gn.gain.linearRampToValueAtTime(0, durasi); s.connect(gn).connect(ac.destination); s.start(0); } }
  tmp.close(); return ac.startRendering();
}
async function render(list) {
  if (playing) stop(); const back = S.i, fps = 30, durasi = list.reduce((n, i) => n + S.scenes[i].dur, 0);
  if (durasi > 59 && P.aspect === '9:16' && !confirm(`Durasi ${durasi.toFixed(1)} detik, lebih dari 59 detik. Tetap ekspor?`)) return;
  document.body.inert = true;
  try {
    await load(); msg('Mencampur audio…'); const audio = await campurAudio(list, durasi);
    go(list[0]); draw(0); const W = cv.width, Hh = cv.height;
    let vcfg = null; if (window.VideoEncoder && window.Mp4Muxer) for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028', 'avc1.640032']) { try { const c = { codec, width: W, height: Hh, bitrate: 6e6, framerate: fps }; if ((await VideoEncoder.isConfigSupported(c)).supported) { vcfg = c; break; } } catch { } }
    let acfg = null; if (vcfg && window.AudioEncoder) { try { const c = { codec: 'mp4a.40.2', sampleRate: 44100, numberOfChannels: 2, bitrate: 128000 }; if ((await AudioEncoder.isConfigSupported(c)).supported) acfg = c; } catch { } }
    let blob, ext = 'mp4';
    if (vcfg && acfg) {
      const mux = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: W, height: Hh, frameRate: fps }, audio: { codec: 'aac', numberOfChannels: 2, sampleRate: 44100 }, fastStart: 'in-memory' });
      let galat = null; const ve = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: e => galat = e }); ve.configure({ ...vcfg, avc: { format: 'avc' } });
      const ae = new AudioEncoder({ output: (c, m) => mux.addAudioChunk(c, m), error: e => galat = e }); ae.configure(acfg);
      const L = audio.getChannelData(0), R = audio.getChannelData(1), N = 1024;
      for (let i = 0; i < audio.length; i += N) { const n = Math.min(N, audio.length - i), data = new Float32Array(n * 2); data.set(L.subarray(i, i + n), 0); data.set(R.subarray(i, i + n), n); const ad = new AudioData({ format: 'f32-planar', sampleRate: 44100, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / 44100 * 1e6), data }); ae.encode(ad); ad.close(); }
      let f = 0;
      for (const i of list) { go(i); const n = Math.round(P.dur * fps); for (let k = 0; k < n; k++, f++) { if (galat) throw galat; draw(k / fps); const vf = new VideoFrame(cv, { timestamp: Math.round(f * 1e6 / fps), duration: Math.round(1e6 / fps) }); ve.encode(vf, { keyFrame: f % 60 === 0 }); vf.close(); if (f % 15 === 0) { msg(`Merender ${Math.round(f / (durasi * fps) * 100)}%`); await new Promise(r => setTimeout(r, 0)); } } }
      await ve.flush(); await ae.flush(); mux.finalize(); blob = new Blob([mux.target.buffer], { type: 'video/mp4' });
    } else {
      // cadangan: rekam waktu nyata (MediaRecorder)
      msg('Peramban tidak mendukung ekspor cepat; merekam waktu nyata…');
      const ac = new AudioContext(), dest = ac.createMediaStreamDestination(), src = ac.createBufferSource(); src.buffer = audio; src.connect(dest);
      const stream = new MediaStream([...cv.captureStream(fps).getVideoTracks(), ...dest.stream.getAudioTracks()]);
      const tipe = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) || '';
      const rec = new MediaRecorder(stream, { mimeType: tipe, videoBitsPerSecond: 6e6 }), pot = []; rec.ondataavailable = e => e.data.size && pot.push(e.data); const henti = new Promise(r => rec.onstop = r);
      rec.start(); src.start(); const t0 = performance.now(); let off = 0, idx = 0;
      await new Promise(res => { const step = () => { const t = (performance.now() - t0) / 1000; if (t >= durasi) return res(); while (idx < list.length - 1 && t >= off + S.scenes[list[idx]].dur) { off += S.scenes[list[idx]].dur; idx++; } go(list[idx]); draw(t - off); msg(`Merekam ${Math.round(t / durasi * 100)}%`); requestAnimationFrame(step); }; step(); });
      rec.stop(); await henti; ac.close(); ext = tipe.includes('mp4') ? 'mp4' : 'webm'; blob = new Blob(pot, { type: tipe || 'video/webm' });
    }
    const ep = EPS.find(x => x.no === S.ep);
    down(blob, `kos-tanggal-tua_eps${String(S.ep || 0).padStart(3, '0')}_${P.aspect.replace(':', 'x')}.${ext}`);
    if (ep) { ep.status = 'diekspor'; await simpanEps(); epUI(); }
    msg(ext === 'mp4' ? 'MP4 selesai.' : 'Selesai (WebM). Ubah ke MP4 bila YouTube menolak.');
  } catch (e) { console.error(e); msg('Ekspor gagal: ' + (e.message || e)); }
  finally { document.body.inert = false; go(back); seek(0); ui(); }
}
$('mp4').onclick = () => render(S.scenes.map((c, i) => i)); $('one').onclick = () => render([S.i]);
function down(blob, name) { const a = el('a', { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }

/* ======================= Paket unggah ======================= */
function paketUI() {
  const ep = EPS.find(x => x.no === S.ep) || EPS.find(x => x.no === pilihEp), w = $('paketIsi');
  if (!ep) { w.innerHTML = '<p class="ket">Rakit satu episode dulu.</p>'; return; }
  const judul = (ep.judulAkhir || ep.judul), no = String(ep.no).padStart(3, '0');
  const tag = ['#KosTanggalTua', '#shorts', '#komedi', '#animasi', '#kartunindonesia'].concat((ep.tag || []).map(t => '#' + String(t).replace(/^#/, '').replace(/\s+/g, ''))).slice(0, 12);
  const lynk = $('paketLynk').value || SET.lynk, produk = $('paketProduk').value.trim();
  const teks = {
    'Judul': `${judul} 😆 | Kos Tanggal Tua Eps ${ep.no} #shorts`.slice(0, 100),
    'Deskripsi': `${ep.deskripsi || ep.konflik || ''}\n\nPesan Pak RT: ${ep.pesan || ''}\n\nKos Tanggal Tua: komedi pendek tentang anak kos, tanggal tua, dan keluarga di kampung. Episode baru tiap minggu!\n${produk ? `\n🛍️ ${produk}: ${lynk}` : `\n🛍️ Komik, worksheet, dan permainan dari dunia Kos Tanggal Tua: ${lynk}`}\n\n${tag.join(' ')}`,
    'Komentar sematan': `Siapa yang pernah kayak gini? 🙋 Tulis pengalamanmu di bawah!${produk ? `\n\n${produk} ada di sini 👉 ${lynk}` : `\n\nProduk Kos Tanggal Tua ada di sini 👉 ${lynk}`}`,
    'Tagar': tag.join(' ')
  };
  w.innerHTML = '';
  Object.entries(teks).forEach(([k, v]) => { const d = el('div', { className: 'kartu' }, w); const h = el('div', { className: 'bar' }, d); el('b', { textContent: k }, h); const ta = el('textarea', { rows: k === 'Deskripsi' ? 8 : 3, value: v }, d); btn('📋 Salin', () => salin(ta.value), h); });
  const d = el('div', { className: 'kartu' }, w); el('b', { textContent: 'Setelan unggah' }, d);
  el('ul', { innerHTML: '<li>Penonton: <b>Tidak, ini tidak dibuat untuk anak-anak</b> (sasaran keluarga & dewasa muda).</li><li>Unggah sebagai Shorts (9:16, di bawah 60 detik).</li><li>Sematkan komentar di atas setelah video terbit.</li><li>Sampul: pilih bingkai dari tombol di bawah (atau bingkai hook).</li>' }, d);
  btn('Unduh bingkai sampul (PNG)', async () => { const b = S.i; go(0); draw(.7); const bl = await new Promise(r => cv.toBlob(r, 'image/png')); down(bl, `sampul_eps${no}.png`); go(b); draw(T); }, d);
  btn('Tandai sudah terbit', async () => { ep.status = 'terbit'; ep.terbit = tgl(); await simpanEps(); epUI(); paketUI(); }, d);
}
$('paketLynk').onchange = e => { SET.lynk = e.target.value.trim() || SET.lynk; simpanSet(); paketUI(); };
$('paketProduk').onchange = paketUI;

/* ======================= pengaturan & tab ======================= */
$('setNarator').value = SET.narator; $('setNarator').onchange = e => { SET.narator = e.target.value; simpanSet(); };
$('setWm2').checked = SET.wm2; $('setWm2').onchange = e => { SET.wm2 = e.target.checked; simpanSet(); draw(T); };
$('setAspek').value = SET.aspek; $('setAspek').onchange = e => { SET.aspek = e.target.value; simpanSet(); };
$('setVol').value = SET.volMusik; $('setVol').onchange = e => { SET.volMusik = +e.target.value; simpanSet(); };
$('btnUjiNarator').onclick = async () => { msg('Menyiapkan suara narator (unduhan pertama bisa lama)…'); try { const v = await speak('Halo, selamat datang di Kos Tanggal Tua.', SET.narator); new Audio(URL.createObjectURL(v.blob)).play(); msg(''); } catch (e) { msg('Gagal: ' + e.message); } };
function tab(n) {
  document.querySelectorAll('nav [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === n));
  ['ide', 'studio', 'kitab', 'aset', 'paket'].forEach(id => $(id).style.display = n === id ? '' : 'none');
  for (const e of [document.querySelector('header'), $('scenes'), document.querySelector('main')]) e.style.display = n === 'edit' ? '' : 'none';
  if (n === 'edit') { ui(); } if (n === 'aset') asetUI(); if (n === 'kitab') kitabUI(); if (n === 'paket') paketUI(); if (n === 'ide') ideUI(); if (n === 'studio') epUI();
}
document.querySelectorAll('nav [data-tab]').forEach(b => b.onclick = () => tab(b.dataset.tab));
$('paketLynk').value = SET.lynk;
S = wrap(await idb('now')); go(Math.min(S.i || 0, S.scenes.length - 1)); pilihEp = S.ep || (EPS.length ? EPS[EPS.length - 1].no : null);
await load(); seek(0); tab(EPS.length ? 'studio' : 'ide');
