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

L.fontPx = (ukuranMm, jenis, gaya) => `${gaya ? gaya + ' ' : ''}${jenis === 'judul' && L.font.beratJudul ? L.font.beratJudul + ' ' : ''}${ukuranMm}px ${jenis === 'judul' ? L.font.judul : jenis === 'arab' ? '"Amiri", serif' : L.font.isi}`;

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
  const o = Object.assign({ ukuran: 5, jenis: 'isi', warna: L.warna.tinta, lebar: 1000, rata: 'left', jarak: 1.25, ukuranEn: null, gaya: '' }, opsi || {});
  const blok = typeof teks === 'string' ? [{ t: teks, u: o.ukuran, w: o.warna }] :
    [{ t: teks.id, u: o.ukuran, w: o.warna }, { t: teks.en, u: o.ukuranEn || o.ukuran * 0.8, w: (L.profilAktif && L.profilAktif.abuTeks) || '#7A6A72' }];
  ctx.save();
  ctx.textAlign = o.rata; ctx.textBaseline = 'top';
  let yy = y;
  for (const b of blok) {
    ctx.font = L.fontPx(b.u, o.jenis, o.gaya);
    ctx.fillStyle = b.w;
    for (const baris of L.bungkus(ctx, b.t, o.lebar)) { ctx.fillText(baris, x, yy); yy += b.u * o.jarak; }
  }
  ctx.restore();
  return yy - y;
};

L.ukurTeks = function (ctx, teks, opsi) {
  const o = Object.assign({ ukuran: 5, jenis: 'isi', lebar: 1000, jarak: 1.25, ukuranEn: null, gaya: '' }, opsi || {});
  const blok = typeof teks === 'string' ? [{ t: teks, u: o.ukuran }] : [{ t: teks.id, u: o.ukuran }, { t: teks.en, u: o.ukuranEn || o.ukuran * 0.8 }];
  ctx.save();
  let h = 0, w = 0;
  for (const b of blok) {
    ctx.font = L.fontPx(b.u, o.jenis, o.gaya);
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

/* ---------- palet warna ---------- */
(function () {
  const L = KTT.L;
  L.warnaAsal = Object.assign({}, L.warna, { sorot1: '#FFF1B8', sorot2: '#E3F2DA', sorot3: '#FBE3E4', muda: '#FBF7F1' });
  L.paletSiap = {
    krem: { nama: 'Krem Klasik', latar: '#FFF4E2', aksen: '#489496', kuning: '#FFE066', sorot1: '#FFF1B8', sorot2: '#E3F2DA', sorot3: '#FBE3E4', muda: '#FBF7F1' },
    mint: { nama: 'Mint Segar', latar: '#E9F7F0', aksen: '#2F8A6E', kuning: '#FFD86B', sorot1: '#FFF0B3', sorot2: '#D4F0E3', sorot3: '#FDE2D6', muda: '#F4FBF7' },
    langit: { nama: 'Langit Biru', latar: '#E8F3FC', aksen: '#2F6FB0', kuning: '#FFD45C', sorot1: '#FFF1B8', sorot2: '#D6E9FA', sorot3: '#E7E1FA', muda: '#F4F9FE' },
    persik: { nama: 'Persik', latar: '#FFEDE3', aksen: '#C0583A', kuning: '#FFD166', sorot1: '#FFE9B0', sorot2: '#FFDCCB', sorot3: '#E6F1D8', muda: '#FFF7F2' },
    lavender: { nama: 'Lavender', latar: '#F1ECFB', aksen: '#6E55B0', kuning: '#FFD86B', sorot1: '#FFF1B8', sorot2: '#E4DCF7', sorot3: '#DDF0EA', muda: '#F8F5FD' },
    ramadan: { nama: 'Hijau Ramadan', latar: '#EAF4EC', aksen: '#1F7A54', kuning: '#F2C94C', sorot1: '#FBEFC2', sorot2: '#D7EEDD', sorot3: '#F3E3C6', muda: '#F5FAF6' },
    merahputih: { nama: 'Merah Putih (17-an)', latar: '#FFF1F1', aksen: '#C8323A', kuning: '#FFD45C', sorot1: '#FFE9A8', sorot2: '#FFDADA', sorot3: '#EDEDED', muda: '#FFF8F8' },
    hariibu: { nama: 'Merah Muda Hari Ibu', latar: '#FFEAF1', aksen: '#B83D72', kuning: '#FFD166', sorot1: '#FFF0B8', sorot2: '#FFD9E6', sorot3: '#E8E0FA', muda: '#FFF6F9' },
    hemat: { nama: 'Hemat tinta (hitam-putih)', latar: '#FFFFFF', aksen: '#4A4A4A', kuning: '#FFFFFF', sorot1: '#F2F2F2', sorot2: '#F6F6F6', sorot3: '#EDEDED', muda: '#FAFAFA', abu: true }
  };

  const keHsl = hex => {
    const n = parseInt(hex.replace('#', ''), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
    if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
    return [h, s * 100, l * 100];
  };
  const keHex = (h, s, l) => {
    h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
    const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
    return '#' + [f(0), f(8), f(4)].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
  };
  const luminan = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0); };
  const kontras = (a, b) => { const x = luminan(a), y = luminan(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

  // satu warna utama -> palet serasi; aksen dijaga cukup kontras dengan teks putih
  L.paletDariWarna = function (hex) {
    const [h, s0] = keHsl(hex), s = Math.max(35, Math.min(70, s0));
    let aksenL = 42, aksen = keHex(h, s, aksenL);
    while (kontras(aksen, '#FFFFFF') < 4.5 && aksenL > 18) { aksenL -= 3; aksen = keHex(h, s, aksenL); }
    const h2 = h + 35, h3 = h - 40;
    return { nama: 'Warna bebas', latar: keHex(h, Math.min(s, 60), 94), aksen, kuning: keHex(45, 95, 68), sorot1: keHex(h2, 85, 88), sorot2: keHex(h, 55, 90), sorot3: keHex(h3, 55, 91), muda: keHex(h, 40, 97) };
  };

  L.ambilPalet = function (paket) {
    const p = paket.palet || { id: 'krem' };
    if (p.id === 'bebas') return L.paletDariWarna(p.warna || '#489496');
    return L.paletSiap[p.id] || L.paletSiap.krem;
  };
  L.terapkanPalet = function (paket) {
    L.kosakataAktif = !!(paket.kosakata && paket.bahasa === 'en');
    const p = L.ambilPalet(paket);
    Object.assign(L.warna, L.warnaAsal, { krem: p.latar, aksen: p.aksen, kuning: p.kuning, sorot1: p.sorot1, sorot2: p.sorot2, sorot3: p.sorot3, muda: p.muda });
    if (L.terapkanProfil) L.terapkanProfil(paket);
    return p;
  };

  /* ---------- pelindung: teks mikro samar di seluruh halaman ---------- */
  L.teksMikro = function (ctx, K) {
    if (!KTT.merek || !KTT.merek.teksMikro) return;
    const t = `${L.byLia && L.byLia() ? 'byLia' : KTT.merek.toko} · ${KTT.merek.akun} · ${KTT.kredit(true)} · `;
    ctx.save();
    ctx.globalAlpha = 0.055; ctx.fillStyle = '#3A222E';
    ctx.font = L.fontPx(1.5, 'isi'); ctx.textBaseline = 'top';
    ctx.translate(K.w / 2, K.h / 2); ctx.rotate(-0.35); ctx.translate(-K.w, -K.h);
    const baris = t.repeat(Math.ceil((K.w * 2.2) / Math.max(1, ctx.measureText(t).width)) + 1);
    for (let y = 0, i = 0; y < K.h * 2; y += 6, i++) ctx.fillText(baris, -((i * 17) % 60), y);
    ctx.restore();
  };
})();
