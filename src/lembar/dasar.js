/* Pabrik Lembar: dasar bersama (acak ber-seed, kertas, teks dua bahasa, primitif gambar dalam milimeter). */
window.KTT = window.KTT || {};
const L = (KTT.L = KTT.L || {});

/* ---------- acak ber-seed ---------- */
L.rng = function (seed) {
  let a = (typeof seed === 'number' ? seed : L.hashSeed(String(seed))) >>> 0;
  const r = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.int = (min, max) => min + Math.floor(r() * (max - min + 1));
  r.pilih = arr => arr[Math.floor(r() * arr.length)];
  r.kocok = arr => { const b = arr.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  return r;
};
L.hashSeed = function (s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};
L.seedBaru = () => Math.floor(Math.random() * 1e9);

/* ---------- kertas ---------- */
L.kertas = {
  a4: { nama: 'A4', w: 210, h: 297 },
  letter: { nama: 'US Letter', w: 215.9, h: 279.4 }
};

/* ---------- warna & font ---------- */
L.warna = {
  garis: '#3A222E', tinta: '#2E1F28', kertas: '#FFFFFF', krem: '#FFF4E2', kuning: '#FFE066',
  aksen: '#489496', pipit: '#C5D359', rt: '#FE9B48', abu: '#B9AFA6', abuMuda: '#ECE6DF', jejak: '#E8455A'
};
L.font = { judul: '"Lilita One", sans-serif', isi: '"Patrick Hand", sans-serif' };

/* ---------- teks dua bahasa ----------
   t(kunci, bahasa) mengembalikan string; untuk 'dwi' mengembalikan {id, en} agar penggambar bisa menulis dua baris. */
L.teks = {
  lini_anak: { id: 'Lembar Main Pipit', en: 'Pipit & Friends Activity Sheets' },
  lini_dewasa: { id: 'Survive Tanggal Tua', en: 'Broke Till Payday' },
  toko: { id: 'little finds by Lia', en: 'little finds by Lia' },
  nama: { id: 'Nama', en: 'Name' },
  tanggal: { id: 'Tanggal', en: 'Date' },
  halaman: { id: 'Halaman', en: 'Page' },
  kunci: { id: 'Kunci dari Pak RT', en: "Pak RT's Answer Key" },
  kunci_sub: { id: 'Jawaban untuk dicocokkan bersama anak.', en: 'Answers to check together.' },
  petunjuk: { id: 'Petunjuk untuk orang tua', en: 'Notes for grown-ups' },
  misi: { id: 'Misi', en: 'Mission' },
  hari: { id: 'Hari', en: 'Day' },
  mulai: { id: 'MULAI', en: 'START' },
  selesai: { id: 'SELESAI', en: 'FINISH' },
  sampel: { id: 'SAMPEL GRATIS', en: 'FREE SAMPLE' },
  sertifikat: { id: 'Sertifikat', en: 'Certificate' },
  disetujui: { id: 'DISETUJUI PAK RT', en: 'APPROVED BY PAK RT' },
  diberikan: { id: 'Diberikan kepada', en: 'Awarded to' },
  bebas: { id: 'BEBAS', en: 'FREE' },
  isi_paket: { id: 'Isi paket', en: "What's inside" },
  lembar: { id: 'lembar', en: 'pages' }
};
L.t = function (kunci, bahasa) {
  const e = L.teks[kunci];
  if (!e) return kunci;
  if (bahasa === 'dwi') return { id: e.id, en: e.en };
  return e[bahasa] || e.id;
};
// teks bebas dua bahasa {id, en} -> string atau {id,en}
L.tb = function (obj, bahasa) {
  if (typeof obj === 'string') return obj;
  if (bahasa === 'dwi') return { id: obj.id, en: obj.en || obj.id };
  return obj[bahasa] || obj.id;
};
L.datar = function (v, pemisah) { return typeof v === 'string' ? v : `${v.id}${pemisah || ' / '}${v.en}`; };

/* ---------- primitif gambar (satuan mm) ---------- */
L.siapkanKanvas = function (kertas, pxPerMm) {
  const c = document.createElement('canvas');
  c.width = Math.round(kertas.w * pxPerMm); c.height = Math.round(kertas.h * pxPerMm);
  const ctx = c.getContext('2d');
  ctx.scale(pxPerMm, pxPerMm);
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, kertas.w, kertas.h);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  return { c, ctx };
};

L.fontPx = (ukuranMm, jenis) => `${ukuranMm}px ${jenis === 'judul' ? L.font.judul : L.font.isi}`;

L.bungkus = function (ctx, teks, lebar) {
  const kata = String(teks).split(/\s+/);
  const baris = []; let b = '';
  for (const k of kata) {
    const coba = b ? b + ' ' + k : k;
    if (ctx.measureText(coba).width > lebar && b) { baris.push(b); b = k; } else b = coba;
  }
  if (b) baris.push(b);
  return baris;
};

// teks (string atau {id,en}) dalam kotak; mengembalikan tinggi terpakai
L.tulis = function (ctx, teks, x, y, opsi) {
  const o = Object.assign({ ukuran: 5, jenis: 'isi', warna: L.warna.tinta, lebar: 1000, rata: 'left', jarak: 1.25, ukuranEn: null }, opsi || {});
  const blok = typeof teks === 'string' ? [{ t: teks, u: o.ukuran, w: o.warna }] :
    [{ t: teks.id, u: o.ukuran, w: o.warna }, { t: teks.en, u: o.ukuranEn || o.ukuran * 0.8, w: '#7A6A72' }];
  ctx.save();
  ctx.textAlign = o.rata; ctx.textBaseline = 'top';
  let yy = y;
  for (const b of blok) {
    ctx.font = L.fontPx(b.u, o.jenis);
    ctx.fillStyle = b.w;
    for (const baris of L.bungkus(ctx, b.t, o.lebar)) { ctx.fillText(baris, x, yy); yy += b.u * o.jarak; }
  }
  ctx.restore();
  return yy - y;
};

L.ukurTeks = function (ctx, teks, opsi) {
  const o = Object.assign({ ukuran: 5, jenis: 'isi', lebar: 1000, jarak: 1.25, ukuranEn: null }, opsi || {});
  const blok = typeof teks === 'string' ? [{ t: teks, u: o.ukuran }] : [{ t: teks.id, u: o.ukuran }, { t: teks.en, u: o.ukuranEn || o.ukuran * 0.8 }];
  ctx.save();
  let h = 0, w = 0;
  for (const b of blok) {
    ctx.font = L.fontPx(b.u, o.jenis);
    const baris = L.bungkus(ctx, b.t, o.lebar);
    baris.forEach(x => { w = Math.max(w, ctx.measureText(x).width); });
    h += baris.length * b.u * o.jarak;
  }
  ctx.restore();
  return { w, h };
};

L.kotakBulat = function (ctx, x, y, w, h, r, isi, garis, tebal) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (isi) { ctx.fillStyle = isi; ctx.fill(); }
  if (garis) { ctx.strokeStyle = garis; ctx.lineWidth = tebal || 0.6; ctx.stroke(); }
};

// balon bicara dengan ekor ke titik (tx, ty)
L.balon = function (ctx, x, y, w, h, tx, ty) {
  const r = Math.min(6, h / 2);
  ctx.save();
  ctx.lineWidth = 0.7; ctx.strokeStyle = L.warna.garis; ctx.fillStyle = '#FFFFFF';
  // ekor
  const bx = Math.max(x + r + 2, Math.min(x + w - r - 2, tx));
  const by = ty > y + h ? y + h : (ty < y ? y : null);
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.stroke();
  if (by !== null) {
    ctx.beginPath(); ctx.moveTo(bx - 3, by); ctx.lineTo(tx, ty); ctx.lineTo(bx + 3, by); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx - 2.6, by); ctx.lineTo(bx + 2.6, by); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 0.9; ctx.stroke();
  } else {
    // ekor ke samping kiri
    const sy = Math.max(y + r, Math.min(y + h - r, ty));
    ctx.beginPath(); ctx.moveTo(x, sy - 3); ctx.lineTo(tx, ty); ctx.lineTo(x, sy + 3); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, sy - 2.6); ctx.lineTo(x, sy + 2.6); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 0.9; ctx.stroke();
  }
  ctx.restore();
};

// gambar dari pustaka, pas di kotak; mengembalikan true bila ada
L.gambarPustaka = function (ctx, id, x, y, w, h, rata) {
  const img = L.pustaka && L.pustaka.ambil(id);
  if (!img) return false;
  const s = Math.min(w / img.width, h / img.height);
  const gw = img.width * s, gh = img.height * s;
  const gx = rata === 'kiri' ? x : rata === 'kanan' ? x + w - gw : x + (w - gw) / 2;
  ctx.drawImage(img, gx, y + (h - gh), gw, gh);
  return true;
};

// stempel bundar "DISETUJUI PAK RT" (vektor, tanpa gambar)
L.stempel = function (ctx, cx, cy, r, bahasa, sudut) {
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(sudut === undefined ? -0.18 : sudut);
  ctx.strokeStyle = '#C8414B'; ctx.fillStyle = '#C8414B'; ctx.globalAlpha = 0.85;
  ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = r * 0.03; ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2); ctx.stroke();
  const teks = L.datar(L.t('disetujui', bahasa === 'dwi' ? 'id' : bahasa), '');
  ctx.font = L.fontPx(r * 0.22, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const kata = teks.split(' ');
  const atas = kata.length > 2 ? kata[0] : kata.slice(0, 1).join(' '), bawah = kata.slice(1).join(' ');
  ctx.fillText(atas, 0, -r * 0.18); ctx.fillText(bawah, 0, r * 0.18);
  // kaki kucing kecil
  ctx.beginPath(); ctx.arc(0, r * 0.55, r * 0.09, 0, Math.PI * 2); ctx.fill();
  [-1, 0, 1].forEach(i => { ctx.beginPath(); ctx.arc(i * r * 0.1, r * 0.42, r * 0.04, 0, Math.PI * 2); ctx.fill(); });
  ctx.restore();
};

L.kilau = function (ctx, x, y, r) {
  ctx.save(); ctx.beginPath();
  for (let i = 0; i < 8; i++) { const t = Math.PI * i / 4 - Math.PI / 2, rr = i % 2 ? r * 0.35 : r; i ? ctx.lineTo(x + Math.cos(t) * rr, y + Math.sin(t) * rr) : ctx.moveTo(x + Math.cos(t) * rr, y + Math.sin(t) * rr); }
  ctx.closePath(); ctx.fillStyle = L.warna.kuning; ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.4; ctx.fill(); ctx.stroke(); ctx.restore();
};
