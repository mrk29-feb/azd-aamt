/* Pabrik Reseller: dasar bersama (gaya Montessori lembut, teks tiga bahasa, ikon garis buatan kode, bentuk, bingkai halaman).
   Lini umum tanpa tokoh dan cerita Kos Tanggal Tua. Semua satuan dalam milimeter. Butuh src/lembar/dasar.js (KTT.L.rng, KTT.L.kertas). */
window.KTT = window.KTT || {};
(function () {
  'use strict';
  const L = KTT.L;
  const R = (KTT.R = KTT.R || {});

  R.rng = s => L.rng(s);
  R.kertas = L.kertas;

  /* ---------- warna ---------- */
  R.tema = {
    sage: { nama: 'Sage', utama: '#7E9C78', tua: '#4E6A4A', muda: '#E6EEE2', lembut: '#F5F8F3', aksen2: '#D9A67E' },
    terakota: { nama: 'Terakota', utama: '#C77D5D', tua: '#94503A', muda: '#F5E2D8', lembut: '#FBF4EF', aksen2: '#8FA98A' },
    mustard: { nama: 'Mustard', utama: '#C4A04E', tua: '#80641F', muda: '#F2E8CF', lembut: '#FBF8EE', aksen2: '#7F9DB3' },
    biru: { nama: 'Biru debu', utama: '#7E9CB3', tua: '#4B6880', muda: '#E2EAF1', lembut: '#F3F6F9', aksen2: '#D5A27A' },
    mawar: { nama: 'Mawar debu', utama: '#C08A8F', tua: '#8C5A60', muda: '#F3E3E4', lembut: '#FBF5F5', aksen2: '#8FA98A' }
  };
  /* ---------- palet edisi: empat warna pokok (Belajar di Rumah, Siap Sekolah, Asah Otak, Paket Lengkap) ----------
     Palet 0 memakai R.tema di atas; palet lain diturunkan dari warna pokok. */
  const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  R.campur = (a, b, p) => { const x = hexRgb(a), y = hexRgb(b); return '#' + x.map((v, i) => Math.round(v * (1 - p) + y[i] * p).toString(16).padStart(2, '0')).join('').toUpperCase(); };
  R.temaDari = (utama, aksen2) => ({ nama: utama, utama, tua: R.campur(utama, '#1D2226', 0.42), kuat: R.campur(utama, '#1D2226', 0.1), muda: R.campur(utama, '#FFFFFF', 0.78), lembut: R.campur(utama, '#FFFFFF', 0.91), aksen2: aksen2 || '#E8B84A' });
  Object.values(R.tema).forEach(x => { x.kuat = R.campur(x.utama, '#1D2226', 0.12); });
  R.palet = [
    { nama: 'Montessori', w: null },
    { nama: 'Pantai', w: ['#2E8C99', '#E8735A', '#CF9A33', '#3F74B5'] },
    { nama: 'Kebun', w: ['#4E9A5B', '#D99A1F', '#D9573F', '#4589C4'] },
    { nama: 'Permen', w: ['#DB6494', '#8769C6', '#2F9F95', '#E88136'] },
    { nama: 'Senja', w: ['#E06C36', '#B5487B', '#4F5BA6', '#CB932A'] },
    { nama: 'Laut', w: ['#2F5D9B', '#2A979B', '#E46C56', '#4F9A61'] },
    { nama: 'Hutan', w: ['#3F7D58', '#A8683C', '#C28C28', '#5B7FA6'] },
    { nama: 'Beri', w: ['#A63D6F', '#5E5AA8', '#3A898F', '#D46F45'] },
    { nama: 'Lemon', w: ['#C08F0E', '#4B9864', '#DE633B', '#3D82C0'] },
    { nama: 'Lavender', w: ['#7D6CC0', '#C46697', '#4A8FB3', '#5F9A65'] },
    { nama: 'Retro', w: ['#C4532D', '#2F7F79', '#CC8D26', '#7A5C9E'] },
    { nama: 'Langit', w: ['#3B7FC2', '#E87A37', '#4F9A58', '#C25686'] }
  ];
  R.gayaBingkai = ['Pita', 'Garis tepi', 'Sudut', 'Ombak'];
  R.gayaSampul = ['Sorot', 'Miring', 'Pita besar', 'Blok warna'];
  const posisiPaket = { rumah: 0, sekolah: 1, otak: 2, kombo: 3 };
  R.temaEdisi = function (palet, kunci, paletSendiri) {
    if (paletSendiri) { const w = paletSendiri[(palet || 0) % paletSendiri.length]; return R.temaDari(w[0], w[1]); }
    const p = R.palet[(palet || 0) % R.palet.length], i = posisiPaket[kunci];
    if (!p.w) return R.tema[{ rumah: 'sage', sekolah: 'terakota', otak: 'mustard', kombo: 'biru' }[kunci] || 'mawar'];
    return R.temaDari(p.w[i == null ? 0 : i], p.w[((i == null ? 0 : i) + 1) % 4]);
  };
  R.warna = {
    m: '#E48C70', k: '#F2CF7E', h: '#95B98B', b: '#88AFCE', lb: '#D8E8F3', c: '#B88A62', o: '#F1A764',
    u: '#AB97CA', p: '#F2B2BF', a: '#CBD0D4', w: '#FFFFFF', g: '#4A4E58', kr: '#F8EBCB', hm: '#5F8F5A'
  };
  R.tinta = '#2E3236';
  R.abu = '#80868C';
  R.garisWarna = '#3B4045';
  R.merahKunci = '#D1495B';
  // nama warna untuk aktivitas warna (dipakai busy book, pra-SD)
  R.namaWarna = [
    { k: 'm', id: 'merah', en: 'red', hex: '#E0604B' }, { k: 'k', id: 'kuning', en: 'yellow', hex: '#F2C744' },
    { k: 'b', id: 'biru', en: 'blue', hex: '#4F8FCB' }, { k: 'h', id: 'hijau', en: 'green', hex: '#5FAE6A' },
    { k: 'o', id: 'oranye', en: 'orange', hex: '#F08C3A' }, { k: 'u', id: 'ungu', en: 'purple', hex: '#8F6BBE' },
    { k: 'p', id: 'merah muda', en: 'pink', hex: '#EE8FB0' }, { k: 'c', id: 'cokelat', en: 'brown', hex: '#9A6A44' }
  ];

  /* ---------- huruf ---------- */
  R.keluarga = '"Nunito", "Nunito Fallback", system-ui, sans-serif';
  R.font = (uk, berat) => `${berat || 600} ${uk}px ${R.keluarga}`;
  R.siapFont = async function () {
    if (!document.fonts || !document.fonts.load) return;
    await Promise.all(['400', '600', '700', '800', '900'].map(b => document.fonts.load(`${b} 20px "Nunito"`, 'AaBb12'))).catch(() => {});
  };

  /* ---------- teks tiga bahasa ----------
     v bisa string atau {id, en}. bhs: 'id' | 'en' | 'dwi'. */
  R.tb = function (v, bhs) {
    if (v == null) return '';
    if (typeof v === 'string' || typeof v === 'number') return String(v);
    if (bhs === 'dwi') return { id: v.id, en: v.en || v.id };
    return v[bhs] != null ? v[bhs] : v.id;
  };
  R.datar = function (v, bhs, pemisah) {
    const t = R.tb(v, bhs);
    return typeof t === 'string' ? t : (t.id === t.en ? t.id : `${t.id}${pemisah || ' / '}${t.en}`);
  };
  R.bungkus = function (ctx, teks, lebar) {
    const out = [];
    String(teks).split('\n').forEach(par => {
      const kata = par.split(/\s+/); let b = '';
      for (const k of kata) { const c = b ? b + ' ' + k : k; if (ctx.measureText(c).width > lebar && b) { out.push(b); b = k; } else b = c; }
      out.push(b);
    });
    return out;
  };
  // menulis teks (string atau {id,en}); mengembalikan tinggi terpakai
  R.tulis = function (ctx, v, x, y, opsi) {
    const o = Object.assign({ uk: 4.5, berat: 600, warna: R.tinta, lebar: 1000, rata: 'left', jarak: 1.28, ukEn: null, warnaEn: null, maksBaris: 0 }, opsi || {});
    const blok = typeof v === 'object' && v ? [{ t: v.id, u: o.uk, w: o.warna, b: o.berat }, { t: v.en, u: o.ukEn || o.uk * 0.8, w: o.warnaEn || R.abu, b: Math.min(o.berat, 600) }] : [{ t: v == null ? '' : v, u: o.uk, w: o.warna, b: o.berat }];
    ctx.save(); ctx.textAlign = o.rata; ctx.textBaseline = 'top';
    let yy = y;
    for (const b of blok) {
      ctx.font = R.font(b.u, b.b); ctx.fillStyle = b.w;
      let baris = R.bungkus(ctx, b.t, o.lebar);
      if (o.maksBaris) baris = baris.slice(0, o.maksBaris);
      for (const br of baris) { ctx.fillText(br, x, yy); yy += b.u * o.jarak; }
    }
    ctx.restore();
    return yy - y;
  };
  R.ukur = function (ctx, v, opsi) {
    const o = Object.assign({ uk: 4.5, berat: 600, lebar: 1000, jarak: 1.28, ukEn: null }, opsi || {});
    const blok = typeof v === 'object' && v ? [{ t: v.id, u: o.uk, b: o.berat }, { t: v.en, u: o.ukEn || o.uk * 0.8, b: Math.min(o.berat, 600) }] : [{ t: v == null ? '' : v, u: o.uk, b: o.berat }];
    ctx.save(); let h = 0, w = 0;
    for (const b of blok) { ctx.font = R.font(b.u, b.b); const br = R.bungkus(ctx, b.t, o.lebar); br.forEach(s => { w = Math.max(w, ctx.measureText(s).width); }); h += br.length * b.u * o.jarak; }
    ctx.restore(); return { w, h };
  };
  // ukuran huruf terbesar (<= uk) agar teks satu baris muat di lebar
  R.pas = function (ctx, teks, lebar, uk, berat) {
    ctx.save(); let u = uk;
    for (; u > 1.5; u -= 0.25) { ctx.font = R.font(u, berat); if (ctx.measureText(String(teks)).width <= lebar) break; }
    ctx.restore(); return u;
  };
  // teks satu baris di tengah titik
  R.tengah = function (ctx, teks, cx, cy, uk, berat, warna) {
    ctx.save(); ctx.font = R.font(uk, berat || 700); ctx.fillStyle = warna || R.tinta; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(teks), cx, cy); ctx.restore();
  };
  // label kata di bawah gambar: dwi = dua baris
  R.label = function (ctx, v, bhs, cx, y, lebar, uk, warna) {
    const t = R.tb(v, bhs);
    if (typeof t === 'string') { const u = R.pas(ctx, t, lebar, uk, 700); R.tengah(ctx, t, cx, y + u * 0.6, u, 700, warna); return u * 1.2; }
    const u1 = R.pas(ctx, t.id, lebar, uk, 700), u2 = R.pas(ctx, t.en, lebar, uk * 0.75, 600);
    R.tengah(ctx, t.id, cx, y + u1 * 0.6, u1, 700, warna); R.tengah(ctx, t.en, cx, y + u1 * 1.2 + u2 * 0.6, u2, 600, R.abu);
    return u1 * 1.2 + u2 * 1.2;
  };

  /* ---------- kanvas ---------- */
  R.kanvas = function (w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  R.siapkan = function (K, pxPerMm, latar) {
    const c = R.kanvas(K.w * pxPerMm, K.h * pxPerMm), ctx = c.getContext('2d');
    ctx.scale(pxPerMm, pxPerMm); ctx.fillStyle = latar || '#FFFFFF'; ctx.fillRect(0, 0, K.w, K.h);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    return { c, ctx };
  };

  /* ---------- primitif ---------- */
  R.kotak = function (ctx, x, y, w, h, r, isi, garis, tebal, putus) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r || 0, w / 2, h / 2)));
    if (isi) { ctx.fillStyle = isi; ctx.fill(); }
    if (garis) { ctx.strokeStyle = garis; ctx.lineWidth = tebal || 0.4; if (putus) ctx.setLineDash(putus); ctx.stroke(); }
    ctx.restore();
  };
  R.bulat = function (ctx, cx, cy, r, isi, garis, tebal, putus) {
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, Math.max(0.1, r), 0, Math.PI * 2);
    if (isi) { ctx.fillStyle = isi; ctx.fill(); }
    if (garis) { ctx.strokeStyle = garis; ctx.lineWidth = tebal || 0.4; if (putus) ctx.setLineDash(putus); ctx.stroke(); }
    ctx.restore();
  };
  R.garis = function (ctx, x1, y1, x2, y2, warna, tebal, putus) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = warna || R.garisWarna; ctx.lineWidth = tebal || 0.4;
    if (putus) ctx.setLineDash(putus); ctx.stroke(); ctx.restore();
  };
  // gunting kecil penanda garis potong
  R.gunting = function (ctx, x, y, s, warna) {
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = warna || R.abu; ctx.lineWidth = s * 0.09;
    ctx.beginPath(); ctx.arc(-s * 0.32, -s * 0.22, s * 0.16, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(-s * 0.32, s * 0.22, s * 0.16, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.18, -s * 0.14); ctx.lineTo(s * 0.45, s * 0.16); ctx.moveTo(-s * 0.18, s * 0.14); ctx.lineTo(s * 0.45, -s * 0.16); ctx.stroke();
    ctx.restore();
  };
  // kotak potong (garis putus + gunting)
  R.potong = function (ctx, x, y, w, h, r, gunting) {
    R.kotak(ctx, x, y, w, h, r || 0, null, '#9AA0A6', 0.3, [1.6, 1.2]);
    if (gunting) R.gunting(ctx, x + 2.5, y, 3.2);
  };
  R.centang = function (ctx, x, y, s, warna) { R.kotak(ctx, x, y, s, s, s * 0.22, '#FFFFFF', warna || R.garisWarna, 0.35); };
  // garis tulis empat jalur; kembalikan {atas, tengah, dasar, bawah}
  R.garisTulis = function (ctx, x, y, w, h, warna) {
    const atas = y, dasar = y + h * 0.72, tengah = atas + (dasar - atas) * 0.36, bawah = y + h;
    R.garis(ctx, x, atas, x + w, atas, warna || '#9BB0C0', 0.3);
    R.garis(ctx, x, tengah, x + w, tengah, '#C7D3DC', 0.25, [1.2, 1]);
    R.garis(ctx, x, dasar, x + w, dasar, warna || '#7B8F9E', 0.4);
    R.garis(ctx, x, bawah, x + w, bawah, '#DCE3E8', 0.25);
    return { atas, tengah, dasar, bawah };
  };
  // ukuran huruf supaya tinggi huruf kapital = tinggi (Nunito: kapital ~0,705 em)
  R.ukDariKapital = h => h / 0.705;
  // huruf jiplak (garis putus) di garis tulis
  R.jiplak = function (ctx, teks, x, dasar, uk, warna, rata, berat) {
    ctx.save(); ctx.font = R.font(uk, berat || 700); ctx.textBaseline = 'alphabetic'; ctx.textAlign = rata || 'left';
    ctx.setLineDash([uk * 0.07, uk * 0.06]); ctx.lineWidth = Math.max(0.25, uk * 0.022); ctx.strokeStyle = warna || '#8F979E';
    ctx.strokeText(teks, x, dasar); ctx.restore();
  };
  // huruf tebal berongga (untuk playdough / mewarnai)
  R.hurufBesar = function (ctx, teks, cx, cy, uk, isi, garis, tebal, putus) {
    ctx.save(); ctx.font = R.font(uk, 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    // huruf berongga: garis digambar dulu lalu ditutup isi, supaya sambungan di dalam huruf tidak kelihatan
    if (isi && garis && !putus) { ctx.strokeStyle = garis; ctx.lineWidth = (tebal || uk * 0.02) * 2; ctx.strokeText(teks, cx, cy); ctx.fillStyle = isi; ctx.fillText(teks, cx, cy); ctx.restore(); return; }
    if (isi) { ctx.fillStyle = isi; ctx.fillText(teks, cx, cy); }
    if (garis) { ctx.strokeStyle = garis; ctx.lineWidth = tebal || uk * 0.02; if (putus) ctx.setLineDash(putus); ctx.strokeText(teks, cx, cy); }
    ctx.restore();
  };
  R.sel = function (box, kol, bar, celah) {
    const g = celah == null ? 4 : celah, w = (box.w - g * (kol - 1)) / kol, h = (box.h - g * (bar - 1)) / bar, out = [];
    for (let r = 0; r < bar; r++) for (let k = 0; k < kol; k++) out.push({ x: box.x + k * (w + g), y: box.y + r * (h + g), w, h, k, r });
    return out;
  };

  /* ---------- jalur SVG sederhana (M L H V C Q Z, absolut & relatif), tanpa Path2D ---------- */
  R.jalur = function (ctx, d) {
    const tok = String(d).match(/[MLHVCQZmlhvcqz]|-?\d*\.?\d+(?:e-?\d+)?/g) || [];
    let i = 0, cx = 0, cy = 0, sx = 0, sy = 0, cmd = null;
    const n = () => parseFloat(tok[i++]);
    while (i < tok.length) {
      if (/[A-Za-z]/.test(tok[i])) cmd = tok[i++];
      const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
      if (C === 'Z') { ctx.closePath(); cx = sx; cy = sy; continue; }
      if (C === 'M') { let x = n(), y = n(); if (rel) { x += cx; y += cy; } ctx.moveTo(x, y); cx = sx = x; cy = sy = y; cmd = rel ? 'l' : 'L'; }
      else if (C === 'L') { let x = n(), y = n(); if (rel) { x += cx; y += cy; } ctx.lineTo(x, y); cx = x; cy = y; }
      else if (C === 'H') { let x = n(); if (rel) x += cx; ctx.lineTo(x, cy); cx = x; }
      else if (C === 'V') { let y = n(); if (rel) y += cy; ctx.lineTo(cx, y); cy = y; }
      else if (C === 'C') { let a = n(), b = n(), c = n(), e = n(), x = n(), y = n(); if (rel) { a += cx; b += cy; c += cx; e += cy; x += cx; y += cy; } ctx.bezierCurveTo(a, b, c, e, x, y); cx = x; cy = y; }
      else if (C === 'Q') { let a = n(), b = n(), x = n(), y = n(); if (rel) { a += cx; b += cy; x += cx; y += cy; } ctx.quadraticCurveTo(a, b, x, y); cx = x; cy = y; }
      else i++;
    }
  };

  /* ---------- ikon garis buatan kode (kotak 100 x 100) ----------
     bagian: ['p', d, isi] jalur | ['c', cx, cy, r, isi] lingkaran | ['e', cx, cy, rx, ry, sudut, isi] elips
             ['r', x, y, w, h, rad, isi] persegi | ['l', d] garis saja | ['ring', cx, cy, r1, r2, isi] busur setengah */
  const sinar = (n, r1, r2) => Array.from({ length: n }, (_, i) => { const t = i * Math.PI * 2 / n; return ['l', `M${50 + Math.cos(t) * r1} ${50 + Math.sin(t) * r1} L${50 + Math.cos(t) * r2} ${50 + Math.sin(t) * r2}`]; });
  const bintangD = (cx, cy, r1, r2, n) => { let s = ''; for (let i = 0; i < n * 2; i++) { const t = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? r2 : r1; s += `${i ? 'L' : 'M'}${(cx + Math.cos(t) * r).toFixed(2)} ${(cy + Math.sin(t) * r).toFixed(2)} `; } return s + 'Z'; };
  const kelopak = [-90, -18, 54, 126, 198].map(a => ['c', 50 + Math.cos(a * Math.PI / 180) * 15, 40 + Math.sin(a * Math.PI / 180) * 15, 12, 'p']);
  const detik = Array.from({ length: 12 }, (_, i) => { const t = i * Math.PI / 6; return ['l', `M${50 + Math.cos(t) * 30} ${50 + Math.sin(t) * 30} L${50 + Math.cos(t) * 34} ${50 + Math.sin(t) * 34}`]; });
  R.ikonKode = {
    apel: { id: 'apel', en: 'apple', kat: 'buah', d: [['p', 'M50 30 C35 18 12 24 14 50 C16 76 34 92 50 84 C66 92 84 76 86 50 C88 24 65 18 50 30 Z', 'm'], ['l', 'M50 30 C50 22 52 14 56 10'], ['p', 'M53 22 C60 10 74 10 78 16 C70 24 60 26 53 22 Z', 'h']] },
    jeruk: { id: 'jeruk', en: 'orange', kat: 'buah', d: [['c', 50 , 56, 34, 'o'], ['p', 'M50 22 C56 10 70 8 74 14 C66 22 58 24 50 22 Z', 'h'], ['l', 'M38 44 C40 40 44 38 48 38']] },
    ceri: { id: 'ceri', en: 'cherry', kat: 'buah', d: [['l', 'M32 56 C36 36 46 22 56 12'], ['l', 'M66 58 C64 38 60 24 56 12'], ['c', 32, 70, 16, 'm'], ['c', 66, 72, 16, 'm'], ['p', 'M56 12 C66 2 82 6 84 12 C74 20 62 18 56 12 Z', 'h']] },
    pisang: { id: 'pisang', en: 'banana', kat: 'buah', d: [['p', 'M18 28 C20 70 56 90 86 72 C88 66 84 62 80 64 C56 74 34 60 30 28 C28 22 20 22 18 28 Z', 'k'], ['p', 'M18 28 L20 18 L28 18 L30 28 Z', 'c']] },
    wortel: { id: 'wortel', en: 'carrot', kat: 'sayur', d: [['p', 'M50 32 C44 18 38 12 40 6 C48 12 52 20 50 32 Z', 'h'], ['p', 'M50 32 C56 18 62 12 66 8 C68 18 58 26 50 32 Z', 'h'], ['p', 'M34 34 Q50 26 66 34 L52 92 Q50 96 48 92 Z', 'o'], ['l', 'M42 48 L50 50'], ['l', 'M52 62 L58 60'], ['l', 'M45 74 L51 76']] },
    jamur: { id: 'jamur', en: 'mushroom', kat: 'sayur', d: [['r', 38, 54, 24, 34, 8, 'kr'], ['p', 'M10 58 C10 20 90 20 90 58 Z', 'm'], ['c', 32, 42, 5, 'w'], ['c', 58, 34, 6, 'w'], ['c', 74, 48, 4, 'w']] },
    bunga: { id: 'bunga', en: 'flower', kat: 'alam', d: [['l', 'M50 52 L50 94'], ['p', 'M50 78 C38 66 26 68 22 72 C32 82 44 82 50 78 Z', 'h'], ...kelopak, ['c', 50, 40, 9, 'k']] },
    pohon: { id: 'pohon', en: 'tree', kat: 'alam', d: [['r', 42, 60, 16, 32, 3, 'c'], ['p', 'M30 68 C12 68 10 46 24 40 C20 20 40 10 52 20 C62 6 86 14 80 34 C96 40 92 68 72 68 Z', 'h']] },
    daun: { id: 'daun', en: 'leaf', kat: 'alam', d: [['p', 'M18 82 C18 40 50 14 86 14 C88 50 60 84 18 82 Z', 'h'], ['l', 'M18 82 C40 60 60 40 76 26']] },
    matahari: { id: 'matahari', en: 'sun', kat: 'alam', d: [...sinar(10, 30, 44), ['c', 50, 50, 22, 'k']] },
    awan: { id: 'awan', en: 'cloud', kat: 'alam', d: [['p', 'M24 74 C8 74 6 52 20 48 C18 30 40 24 48 36 C54 20 80 22 80 42 C94 42 96 74 80 74 Z', 'lb']] },
    bulan: { id: 'bulan', en: 'moon', kat: 'alam', d: [['p', 'M62 12 C36 16 22 44 32 68 C42 88 68 92 86 78 C60 80 44 62 46 40 C48 28 54 18 62 12 Z', 'k']] },
    bintang: { id: 'bintang', en: 'star', kat: 'alam', d: [['p', bintangD(50, 54, 42, 18, 5), 'k']] },
    hati: { id: 'hati', en: 'heart', kat: 'bentuk', d: [['p', 'M50 86 C20 66 8 46 14 30 C20 14 42 14 50 32 C58 14 80 14 86 30 C92 46 80 66 50 86 Z', 'm']] },
    pelangi: { id: 'pelangi', en: 'rainbow', kat: 'alam', d: [['ring', 50, 78, 40, 31, 'm'], ['ring', 50, 78, 31, 22, 'k'], ['ring', 50, 78, 22, 13, 'b']] },
    gunung: { id: 'gunung', en: 'mountain', kat: 'alam', d: [['p', 'M6 84 L38 28 L56 56 L66 42 L94 84 Z', 'h'], ['p', 'M38 28 L29 44 L35 41 L41 47 L46 41 Z', 'w']] },
    tetes: { id: 'tetes air', en: 'water drop', kat: 'alam', d: [['p', 'M50 10 C62 32 76 46 76 64 C76 82 64 92 50 92 C36 92 24 82 24 64 C24 46 38 32 50 10 Z', 'lb'], ['l', 'M38 66 C38 74 42 78 48 80']] },
    ikan: { id: 'ikan', en: 'fish', kat: 'hewan', d: [['p', 'M72 50 L92 32 L92 68 Z', 'o'], ['e', 46, 50, 30, 19, 0, 'o'], ['c', 30, 46, 3.5, 'g'], ['l', 'M50 38 C56 46 56 54 50 62']] },
    kucing: { id: 'kucing', en: 'cat', kat: 'hewan', d: [['p', 'M24 44 L26 12 L48 30 Z', 'o'], ['p', 'M76 44 L74 12 L52 30 Z', 'o'], ['c', 50, 56, 32, 'o'], ['c', 39, 52, 3.5, 'g'], ['c', 61, 52, 3.5, 'g'], ['p', 'M46 62 L54 62 L50 67 Z', 'p'], ['l', 'M50 67 C48 72 42 72 40 70'], ['l', 'M50 67 C52 72 58 72 60 70'], ['l', 'M30 62 L12 60'], ['l', 'M30 66 L14 70'], ['l', 'M70 62 L88 60'], ['l', 'M70 66 L86 70']] },
    kupu: { id: 'kupu-kupu', en: 'butterfly', kat: 'hewan', d: [['e', 32, 36, 19, 15, -0.5, 'u'], ['e', 68, 36, 19, 15, 0.5, 'u'], ['e', 34, 66, 14, 11, 0.5, 'p'], ['e', 66, 66, 14, 11, -0.5, 'p'], ['e', 50, 52, 5, 26, 0, 'g'], ['l', 'M48 28 C44 16 38 12 34 12'], ['l', 'M52 28 C56 16 62 12 66 12']] },
    siput: { id: 'siput', en: 'snail', kat: 'hewan', d: [['p', 'M8 80 C8 70 18 66 26 70 L82 74 C88 76 88 84 82 84 L14 84 C10 84 8 82 8 80 Z', 'h'], ['l', 'M16 70 L10 54'], ['l', 'M22 68 L22 52'], ['c', 56, 52, 24, 'k'], ['l', 'M56 52 C56 46 64 46 64 52 C64 60 52 62 48 54 C44 44 56 36 68 40']] },
    bebek: { id: 'bebek', en: 'duck', kat: 'hewan', d: [['p', 'M74 42 L90 45 L74 51 Z', 'o'], ['p', 'M18 62 C18 48 34 44 46 54 C44 30 70 24 74 44 C76 52 70 56 66 58 C80 56 88 52 90 52 C90 74 74 86 50 86 C30 86 18 76 18 62 Z', 'k'], ['c', 63, 40, 3, 'g'], ['l', 'M34 66 C42 74 56 74 64 66']] },
    bola: { id: 'bola', en: 'ball', kat: 'mainan', d: [['c', 50, 50, 36, 'm'], ['l', 'M16 42 C36 56 64 56 84 42'], ['l', 'M50 14 C38 36 38 64 50 86'], ['l', 'M50 14 C62 36 62 64 50 86']] },
    balon: { id: 'balon', en: 'balloon', kat: 'mainan', d: [['l', 'M50 78 C44 86 56 90 50 98'], ['p', 'M45 72 L55 72 L50 79 Z', 'm'], ['e', 50, 40, 26, 32, 0, 'm'], ['l', 'M36 28 C38 22 42 18 46 17']] },
    layang: { id: 'layang-layang', en: 'kite', kat: 'mainan', d: [['l', 'M50 82 C40 88 60 92 50 98'], ['p', 'M50 6 L80 40 L50 82 L20 40 Z', 'b'], ['l', 'M50 6 L50 82'], ['l', 'M20 40 L80 40']] },
    roket: { id: 'roket', en: 'rocket', kat: 'kendaraan', d: [['p', 'M42 72 L50 94 L58 72 Z', 'o'], ['p', 'M38 54 L22 76 L38 70 Z', 'm'], ['p', 'M62 54 L78 76 L62 70 Z', 'm'], ['p', 'M50 6 C66 20 66 56 62 72 L38 72 C34 56 34 20 50 6 Z', 'a'], ['c', 50, 36, 8, 'lb']] },
    mobil: { id: 'mobil', en: 'car', kat: 'kendaraan', d: [['p', 'M8 66 L12 48 L30 44 L40 28 L66 28 L78 44 L92 48 L92 66 Z', 'b'], ['p', 'M36 44 L44 33 L52 33 L52 44 Z', 'lb'], ['p', 'M58 44 L58 33 L64 33 L72 44 Z', 'lb'], ['c', 28, 68, 10, 'g'], ['c', 72, 68, 10, 'g'], ['c', 28, 68, 4, 'a'], ['c', 72, 68, 4, 'a']] },
    perahu: { id: 'perahu', en: 'boat', kat: 'kendaraan', d: [['l', 'M50 64 L50 12'], ['p', 'M52 14 L82 58 L52 58 Z', 'k'], ['p', 'M48 24 L48 58 L24 58 Z', 'm'], ['p', 'M10 64 L90 64 L76 84 L24 84 Z', 'c']] },
    rumah: { id: 'rumah', en: 'house', kat: 'benda', d: [['r', 22, 46, 56, 44, 2, 'kr'], ['p', 'M12 50 L50 14 L88 50 Z', 'm'], ['r', 44, 64, 14, 26, 2, 'c'], ['r', 27, 56, 12, 12, 1, 'lb'], ['r', 63, 56, 11, 12, 1, 'lb']] },
    payung: { id: 'payung', en: 'umbrella', kat: 'benda', d: [['l', 'M50 50 L50 84 C50 92 40 92 40 84'], ['p', 'M8 52 C12 18 88 18 92 52 C86 46 77 46 71 52 C65 46 56 46 50 52 C44 46 35 46 29 52 C23 46 14 46 8 52 Z', 'u']] },
    topi: { id: 'topi pesta', en: 'party hat', kat: 'benda', d: [['p', 'M30 86 L50 18 L70 86 Z', 'u'], ['l', 'M34 72 L42 66 L50 72 L58 66 L66 72'], ['c', 50, 15, 6, 'k']] },
    cangkir: { id: 'cangkir', en: 'cup', kat: 'benda', d: [['l', 'M68 46 C86 44 86 68 66 68'], ['p', 'M22 36 L72 36 L66 84 L28 84 Z', 'b'], ['l', 'M38 28 C34 20 42 16 38 8'], ['l', 'M56 28 C52 20 60 16 56 8']] },
    eskrim: { id: 'es krim', en: 'ice cream', kat: 'makanan', d: [['p', 'M32 48 L68 48 L50 94 Z', 'c'], ['l', 'M40 60 L58 70'], ['l', 'M60 58 L44 76'], ['p', 'M27 50 C20 20 80 20 73 50 Z', 'p'], ['c', 50, 19, 5, 'm']] },
    telur: { id: 'telur', en: 'egg', kat: 'makanan', d: [['e', 50, 54, 27, 35, 0, 'kr']] },
    hadiah: { id: 'kado', en: 'gift', kat: 'benda', d: [['r', 20, 46, 60, 42, 2, 'm'], ['r', 16, 34, 68, 13, 2, 'm'], ['r', 45, 34, 10, 54, 0, 'k'], ['p', 'M50 34 C36 12 24 26 50 34 Z', 'k'], ['p', 'M50 34 C64 12 76 26 50 34 Z', 'k']] },
    buku: { id: 'buku', en: 'book', kat: 'sekolah', d: [['p', 'M12 22 L48 28 L48 86 L12 80 Z', 'b'], ['p', 'M88 22 L52 28 L52 86 L88 80 Z', 'b'], ['l', 'M20 40 L40 43'], ['l', 'M20 52 L40 55'], ['l', 'M60 43 L80 40'], ['l', 'M60 55 L80 52']] },
    pensil: { id: 'pensil', en: 'pencil', kat: 'sekolah', d: [['p', 'M26 62 L70 18 L82 30 L38 74 Z', 'k'], ['p', 'M70 18 L76 12 L88 24 L82 30 Z', 'p'], ['p', 'M18 82 L26 62 L38 74 Z', 'kr'], ['p', 'M18 82 L21 74 L26 79 Z', 'g']] },
    lonceng: { id: 'lonceng', en: 'bell', kat: 'benda', d: [['c', 50, 84, 6, 'c'], ['p', 'M24 76 C24 40 32 22 50 22 C68 22 76 40 76 76 Z', 'k'], ['r', 18, 72, 64, 9, 4, 'k'], ['c', 50, 17, 5, 'k']] },
    jam: { id: 'jam', en: 'clock', kat: 'benda', d: [['c', 50, 50, 38, 'w'], ...detik, ['l', 'M50 50 L50 26'], ['l', 'M50 50 L66 58'], ['c', 50, 50, 2.5, 'g']] },
    kunci: { id: 'kunci', en: 'key', kat: 'benda', d: [['r', 40, 46, 50, 9, 3, 'k'], ['r', 74, 54, 7, 12, 1, 'k'], ['r', 84, 54, 6, 9, 1, 'k'], ['c', 28, 50, 18, 'k'], ['c', 28, 50, 7, 'w']] },
    kaus: { id: 'kaus', en: 't-shirt', kat: 'benda', d: [['p', 'M30 18 L42 14 C44 24 56 24 58 14 L70 18 L90 36 L78 50 L70 42 L70 88 L30 88 L30 42 L22 50 L10 36 Z', 'b']] },
    sepatu: { id: 'sepatu', en: 'shoe', kat: 'benda', d: [['p', 'M10 74 L12 40 L34 40 C40 52 56 56 76 58 C88 60 92 66 92 74 Z', 'm'], ['r', 8, 72, 86, 10, 4, 'w'], ['l', 'M30 46 L38 44'], ['l', 'M33 52 L42 50']] },
    tas: { id: 'tas', en: 'bag', kat: 'sekolah', d: [['l', 'M36 34 C36 14 64 14 64 34'], ['r', 20, 32, 60, 56, 10, 'o'], ['r', 32, 56, 36, 20, 4, 'k']] },
    gelas: { id: 'gelas', en: 'glass', kat: 'benda', d: [['p', 'M26 16 L74 16 L66 88 L34 88 Z', 'lb'], ['l', 'M30 40 L70 40']] },
    ayam: { id: 'ayam', en: 'chicken', kat: 'hewan', d: [['p', 'M42 22 C44 12 52 12 54 20 C58 12 66 16 62 24 Z', 'm'], ['p', 'M64 34 L78 38 L64 42 Z', 'o'], ['p', 'M20 58 C20 40 36 36 44 44 C44 26 66 22 66 40 C66 48 62 52 60 54 C74 50 82 44 86 40 C90 70 72 86 50 86 C32 86 20 76 20 58 Z', 'w'], ['c', 56, 34, 3, 'g'], ['l', 'M44 86 L42 94'], ['l', 'M56 86 L58 94']] },
    stroberi: { id: 'stroberi', en: 'strawberry', kat: 'buah', d: [['p', 'M50 30 C30 22 14 32 18 50 C22 70 40 90 50 92 C60 90 78 70 82 50 C86 32 70 22 50 30 Z', 'm'], ['p', 'M34 26 L42 30 L50 18 L58 30 L66 26 L60 36 L40 36 Z', 'h'], ['c', 36, 50, 1.6, 'k'], ['c', 52, 46, 1.6, 'k'], ['c', 64, 56, 1.6, 'k'], ['c', 44, 66, 1.6, 'k'], ['c', 58, 72, 1.6, 'k']] }
  };
  Object.keys(R.ikonKode).forEach(k => { R.ikonKode[k].kunci = k; });
  Object.assign(R.ikonKode.bunga, { utama: 'p' }); Object.assign(R.ikonKode.ceri, { utama: 'm' }); Object.assign(R.ikonKode.wortel, { utama: 'o' }); Object.assign(R.ikonKode.balon, { utama: 'm' }); Object.assign(R.ikonKode.layang, { utama: 'b' }); Object.assign(R.ikonKode.roket, { utama: 'a' }); Object.assign(R.ikonKode.ikan, { utama: 'o' }); Object.assign(R.ikonKode.kucing, { utama: 'o' }); Object.assign(R.ikonKode.siput, { utama: 'k' }); Object.assign(R.ikonKode.bebek, { utama: 'k' }); Object.assign(R.ikonKode.perahu, { utama: 'c' }); Object.assign(R.ikonKode.cangkir, { utama: 'b' }); Object.assign(R.ikonKode.eskrim, { utama: 'p' }); Object.assign(R.ikonKode.tas, { utama: 'o' }); Object.assign(R.ikonKode.lonceng, { utama: 'k' }); Object.assign(R.ikonKode.matahari, { utama: 'k' }); Object.assign(R.ikonKode.ayam, { utama: 'w' }); Object.assign(R.ikonKode.pohon, { utama: 'h' });

  // gambar ikon kode; mode: 'warna' | 'garis' | 'siluet'; ganti = warna pengganti isi utama
  R.gambarIkonKode = function (ctx, kunci, x, y, w, h, opsi) {
    const ik = R.ikonKode[kunci]; if (!ik) return false;
    const o = Object.assign({ mode: 'warna', ganti: null, tebal: 2.8, warnaGaris: R.garisWarna }, opsi || {});
    const s = Math.min(w, h) / 100, ox = x + (w - 100 * s) / 2, oy = y + (h - 100 * s) / 2;
    const pertama = ik.d.find(p => p[0] !== 'l'), utama = ik.utama || (pertama ? pertama[pertama.length - 1] : null);
    ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const sil = o.mode === 'siluet', grs = o.mode === 'garis';
    const warnaSil = o.warnaSiluet || '#5A6068';
    ctx.lineWidth = o.tebal; ctx.strokeStyle = sil ? warnaSil : o.warnaGaris;
    for (const p of ik.d) {
      const jenis = p[0], kIsi = p[p.length - 1];
      let isi = sil ? warnaSil : grs ? '#FFFFFF' : (o.ganti && kIsi === utama ? o.ganti : (R.warna[kIsi] || '#FFFFFF'));
      if (jenis === 'l') { if (sil) continue; ctx.beginPath(); R.jalur(ctx, p[1]); ctx.stroke(); continue; }
      ctx.beginPath();
      if (jenis === 'p') R.jalur(ctx, p[1]);
      else if (jenis === 'c') ctx.arc(p[1], p[2], p[3], 0, Math.PI * 2);
      else if (jenis === 'e') ctx.ellipse(p[1], p[2], p[3], p[4], p[5], 0, Math.PI * 2);
      else if (jenis === 'r') ctx.roundRect(p[1], p[2], p[3], p[4], p[5]);
      else if (jenis === 'ring') { ctx.arc(p[1], p[2], p[3], Math.PI, 0); ctx.lineTo(p[1] + p[4], p[2]); ctx.arc(p[1], p[2], p[4], 0, Math.PI, true); ctx.closePath(); }
      ctx.fillStyle = isi; ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    return true;
  };

  /* ---------- bentuk geometri ---------- */
  const poli = (n, rot) => (ctx, cx, cy, r) => { for (let i = 0; i < n; i++) { const t = (rot || -Math.PI / 2) + i * Math.PI * 2 / n; i ? ctx.lineTo(cx + Math.cos(t) * r, cy + Math.sin(t) * r) : ctx.moveTo(cx + Math.cos(t) * r, cy + Math.sin(t) * r); } ctx.closePath(); };
  R.bentuk = [
    { k: 'lingkaran', id: 'lingkaran', en: 'circle', f: (ctx, cx, cy, r) => ctx.arc(cx, cy, r, 0, Math.PI * 2) },
    { k: 'persegi', id: 'persegi', en: 'square', f: (ctx, cx, cy, r) => ctx.rect(cx - r * 0.85, cy - r * 0.85, r * 1.7, r * 1.7) },
    { k: 'segitiga', id: 'segitiga', en: 'triangle', f: (ctx, cx, cy, r) => { ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r, cy + r * 0.8); ctx.lineTo(cx - r, cy + r * 0.8); ctx.closePath(); } },
    { k: 'persegipanjang', id: 'persegi panjang', en: 'rectangle', f: (ctx, cx, cy, r) => ctx.rect(cx - r, cy - r * 0.6, r * 2, r * 1.2) },
    { k: 'bintang', id: 'bintang', en: 'star', f: (ctx, cx, cy, r) => { for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; i ? ctx.lineTo(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr * 1 + r * 0.06) : ctx.moveTo(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr + r * 0.06); } ctx.closePath(); } },
    { k: 'hati', id: 'hati', en: 'heart', f: (ctx, cx, cy, r) => { const s = r / 42; ctx.moveTo(cx, cy + 36 * s); ctx.bezierCurveTo(cx - 30 * s, cy + 16 * s, cx - 42 * s, cy - 4 * s, cx - 36 * s, cy - 20 * s); ctx.bezierCurveTo(cx - 30 * s, cy - 36 * s, cx - 8 * s, cy - 36 * s, cx, cy - 18 * s); ctx.bezierCurveTo(cx + 8 * s, cy - 36 * s, cx + 30 * s, cy - 36 * s, cx + 36 * s, cy - 20 * s); ctx.bezierCurveTo(cx + 42 * s, cy - 4 * s, cx + 30 * s, cy + 16 * s, cx, cy + 36 * s); ctx.closePath(); } },
    { k: 'oval', id: 'oval', en: 'oval', f: (ctx, cx, cy, r) => ctx.ellipse(cx, cy, r * 0.7, r, 0, 0, Math.PI * 2) },
    { k: 'belahketupat', id: 'belah ketupat', en: 'diamond', f: (ctx, cx, cy, r) => { ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * 0.7, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r * 0.7, cy); ctx.closePath(); } },
    { k: 'segilima', id: 'segi lima', en: 'pentagon', f: poli(5) },
    { k: 'segienam', id: 'segi enam', en: 'hexagon', f: poli(6, 0) },
    { k: 'bulansabit', id: 'bulan sabit', en: 'crescent', f: (ctx, cx, cy, r) => { ctx.arc(cx, cy, r, Math.PI * 0.35, Math.PI * 1.65); ctx.arc(cx + r * 0.45, cy, r * 0.82, Math.PI * 1.55, Math.PI * 0.45, true); ctx.closePath(); } },
    { k: 'trapesium', id: 'trapesium', en: 'trapezoid', f: (ctx, cx, cy, r) => { ctx.moveTo(cx - r * 0.55, cy - r * 0.6); ctx.lineTo(cx + r * 0.55, cy - r * 0.6); ctx.lineTo(cx + r, cy + r * 0.6); ctx.lineTo(cx - r, cy + r * 0.6); ctx.closePath(); } }
  ];
  R.bentukK = Object.fromEntries(R.bentuk.map(b => [b.k, b]));
  R.gambarBentuk = function (ctx, k, cx, cy, r, isi, garis, tebal, putus) {
    const b = R.bentukK[k] || R.bentuk[0];
    ctx.save(); ctx.beginPath(); b.f(ctx, cx, cy, r);
    if (isi) { ctx.fillStyle = isi; ctx.fill(); }
    if (garis) { ctx.strokeStyle = garis; ctx.lineWidth = tebal || 0.5; ctx.lineJoin = 'round'; if (putus) ctx.setLineDash(putus); ctx.stroke(); }
    ctx.restore();
  };

  /* ---------- wajah perasaan (kode) ---------- */
  R.perasaan = [
    { k: 'senang', id: 'senang', en: 'happy' }, { k: 'sedih', id: 'sedih', en: 'sad' }, { k: 'marah', id: 'marah', en: 'angry' },
    { k: 'kaget', id: 'kaget', en: 'surprised' }, { k: 'lelah', id: 'lelah', en: 'tired' }, { k: 'tenang', id: 'tenang', en: 'calm' },
    { k: 'takut', id: 'takut', en: 'scared' }, { k: 'bangga', id: 'bangga', en: 'proud' }
  ];
  R.wajah = function (ctx, k, cx, cy, r, mode) {
    const isi = mode === 'warna' ? ({ senang: '#F6D77D', sedih: '#A9C6E0', marah: '#EE9C84', kaget: '#F7E1A0', lelah: '#CFC6DD', tenang: '#B9D7B0', takut: '#D4DCE3', bangga: '#F4C38E' })[k] : '#FFFFFF';
    R.bulat(ctx, cx, cy, r, isi, R.garisWarna, r * 0.07);
    ctx.save(); ctx.strokeStyle = R.garisWarna; ctx.fillStyle = R.garisWarna; ctx.lineWidth = r * 0.07; ctx.lineCap = 'round';
    const ex = r * 0.34, ey = cy - r * 0.15, mata = (bentuk) => {
      [-1, 1].forEach(sgn => {
        ctx.beginPath();
        if (bentuk === 'tutup') { ctx.arc(cx + sgn * ex, ey, r * 0.12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
        else if (bentuk === 'bulat') { ctx.arc(cx + sgn * ex, ey, r * 0.13, 0, Math.PI * 2); ctx.stroke(); }
        else { ctx.arc(cx + sgn * ex, ey, r * 0.08, 0, Math.PI * 2); ctx.fill(); }
      });
    };
    const mulut = (d) => { ctx.beginPath(); d(); ctx.stroke(); };
    if (k === 'senang') { mata(); mulut(() => ctx.arc(cx, cy + r * 0.05, r * 0.45, 0.2 * Math.PI, 0.8 * Math.PI)); }
    else if (k === 'sedih') { mata(); mulut(() => ctx.arc(cx, cy + r * 0.62, r * 0.35, 1.2 * Math.PI, 1.8 * Math.PI)); }
    else if (k === 'marah') { mata(); [-1, 1].forEach(s => mulut(() => { ctx.moveTo(cx + s * r * 0.55, ey - r * 0.28); ctx.lineTo(cx + s * r * 0.15, ey - r * 0.14); })); mulut(() => { ctx.moveTo(cx - r * 0.28, cy + r * 0.45); ctx.lineTo(cx + r * 0.28, cy + r * 0.45); }); }
    else if (k === 'kaget') { mata('bulat'); mulut(() => ctx.ellipse(cx, cy + r * 0.42, r * 0.14, r * 0.2, 0, 0, Math.PI * 2)); }
    else if (k === 'lelah') { mata('tutup'); mulut(() => { ctx.moveTo(cx - r * 0.2, cy + r * 0.45); ctx.quadraticCurveTo(cx, cy + r * 0.38, cx + r * 0.2, cy + r * 0.45); }); }
    else if (k === 'tenang') { mata('tutup'); mulut(() => ctx.arc(cx, cy + r * 0.15, r * 0.3, 0.25 * Math.PI, 0.75 * Math.PI)); }
    else if (k === 'takut') { mata('bulat'); mulut(() => { ctx.moveTo(cx - r * 0.3, cy + r * 0.48); for (let i = 1; i <= 6; i++) ctx.lineTo(cx - r * 0.3 + i * r * 0.1, cy + r * (i % 2 ? 0.4 : 0.48)); }); }
    else { mata('tutup'); mulut(() => ctx.arc(cx, cy + r * 0.05, r * 0.45, 0.15 * Math.PI, 0.85 * Math.PI)); ctx.beginPath(); ctx.moveTo(cx - r * 0.45, cy + r * 0.24); ctx.lineTo(cx + r * 0.45, cy + r * 0.24); ctx.stroke(); }
    ctx.restore();
  };

  /* ---------- sisa potongan di pinggir ikon pustaka ----------
     Ikon dipotong dari satu lembar berisi 12 gambar, sehingga tepi gambar tetangga atau garis pembatas kadang ikut terbawa sebagai coretan kecil.
     Yang dibuang hanya bagian yang kecil, menempel di tepi, dan terpisah penuh dari gambar utamanya. Gambar di pustaka tidak diubah; yang bersih dipakai saat menggambar. */
  R.bersihkanIkon = function (img) {
    const W = img.width, H = img.height, c = R.kanvas(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, W, H), a = d.data, no = new Int32Array(W * H), bagian = [], tumpuk = [];
    for (let i = 0; i < W * H; i++) { if (no[i] || a[i * 4 + 3] <= 24) continue; const b = { n: bagian.length + 1, luas: 0, x0: W, y0: H, x1: -1, y1: -1 }; bagian.push(b); no[i] = b.n; tumpuk.push(i);
      while (tumpuk.length) { const k = tumpuk.pop(), x = k % W, y = (k - x) / W; b.luas++; if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x; if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const q = Y * W + X; if (!no[q] && a[q * 4 + 3] > 24) { no[q] = b.n; tumpuk.push(q); } } } }
    if (bagian.length < 2) return img;
    const total = bagian.reduce((x, b) => x + b.luas, 0), dekat = Math.max(2, 0.03 * Math.max(W, H)), sela = Math.max(2, 0.012 * Math.max(W, H));
    const tepi = b => b.luas < total * 0.05 && (b.x0 <= dekat || b.y0 <= dekat || b.x1 >= W - 1 - dekat || b.y1 >= H - 1 - dekat);
    const utama = bagian.filter(b => !tepi(b)); if (!utama.length) return img;
    const kotak = arr => arr.reduce((k, b) => ({ x0: Math.min(k.x0, b.x0), y0: Math.min(k.y0, b.y0), x1: Math.max(k.x1, b.x1), y1: Math.max(k.y1, b.y1) }), { x0: W, y0: H, x1: -1, y1: -1 }), u = kotak(utama);
    // sisi tempat bagian itu berada di luar gambar utama: 0 kiri, 1 kanan, 2 atas, 3 bawah
    const sisi = b => (b.x0 <= dekat && b.x1 < u.x0 - sela ? 0 : b.x1 >= W - 1 - dekat && b.x0 > u.x1 + sela ? 1 : b.y0 <= dekat && b.y1 < u.y0 - sela ? 2 : b.y1 >= H - 1 - dekat && b.y0 > u.y1 + sela ? 3 : -1);
    // sisa gambar tetangga ujungnya rata karena terpotong; tetes hujan, uap, atau nyala api ujungnya membulat atau meruncing
    const rata = (b, s) => { const baris = k => { let n = 0; const tegak = s < 2, x = s === 0 ? b.x0 + k : b.x1 - k, y = s === 2 ? b.y0 + k : b.y1 - k; for (let q = tegak ? b.y0 : b.x0; q <= (tegak ? b.y1 : b.x1); q++) { const i = tegak ? q * W + x : y * W + q; if (no[i] === b.n && a[i * 4 + 3] > 160) n++; } return n; }, tebal = Math.min(4, (s < 2 ? b.x1 - b.x0 : b.y1 - b.y0) + 1), isi = []; for (let k = 0; k < tebal; k++) isi.push(baris(k)); return isi[0] >= 0.7 * Math.max(...isi, 1); };
    const calon = bagian.filter(tepi).map(b => ({ b, s: sisi(b) })).filter(q => q.s >= 0);
    // satu goresan kecil yang sendirian di kiri atau kanan juga sisa; kalau berpasangan biasanya memang bagian gambarnya
    const luar = b => { const q = calon.find(z => z.b === b); return !!q && (rata(b, q.s) || (q.s < 2 && b.luas < total * 0.015 && calon.filter(z => z.s < 2).length === 1)); };
    const buang = new Set(bagian.filter(b => tepi(b) && luar(b)).map(b => b.n)); if (!buang.size) return img;
    for (let i = 0; i < W * H; i++) if (buang.has(no[i])) a[i * 4 + 3] = 0;
    g.putImageData(d, 0, 0); const k = kotak(bagian.filter(b => !buang.has(b.n))), t = R.kanvas(k.x1 - k.x0 + 1, k.y1 - k.y0 + 1); t.getContext('2d').drawImage(c, -k.x0, -k.y0); return t;
  };
  const bersih = new Map(); // ref -> { img, hasil }; dihitung sekali untuk setiap gambar
  R.ikonPustaka = function (ref) { const img = L.pustaka.ambil(ref); if (!img) return null; const s = bersih.get(ref); if (s && s.img === img) return s.hasil; const hasil = R.bersihkanIkon(img); bersih.set(ref, { img, hasil }); return hasil; };

  /* ---------- gambar pustaka (dari Pabrik Lembar) jadi garis / siluet ---------- */
  const cacheOlah = {};
  R.olahGambar = function (img, kunci, mode) {
    const ck = kunci + '|' + mode; if (cacheOlah[ck]) return cacheOlah[ck];
    const c = R.kanvas(img.width, img.height), g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      const al = a[i + 3]; if (al < 40) { a[i + 3] = 0; continue; }
      if (mode === 'siluet') { a[i] = 90; a[i + 1] = 96; a[i + 2] = 104; a[i + 3] = 255; continue; }
      const lum = (0.2126 * a[i] + 0.7152 * a[i + 1] + 0.0722 * a[i + 2]) / 255;
      const v = lum < 0.2 ? 30 : 255; a[i] = a[i + 1] = a[i + 2] = v; a[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    cacheOlah[ck] = c; return c;
  };

  /* ---------- daftar gambar benda: ikon kode + ikon pustaka (bila sudah diunggah) ---------- */
  R.lembarPustaka = { ikon_buah: 'buah', ikon_hewan: 'hewan', ikon_satwa_id: 'satwa', ikon_kendaraan: 'kendaraan', ikon_sekolah: 'sekolah', ikon_profesi: 'profesi', ikon_alam: 'alam', ikon_mainan: 'mainan', ikon_makanan: 'makanan', ikon_hiasan: 'hiasan' };
  R.namaKat = {
    buah: { id: 'Buah', en: 'Fruits' }, sayur: { id: 'Sayur', en: 'Vegetables' }, hewan: { id: 'Hewan', en: 'Animals' }, satwa: { id: 'Satwa liar', en: 'Wild animals' },
    kendaraan: { id: 'Kendaraan', en: 'Transport' }, sekolah: { id: 'Alat sekolah', en: 'School things' }, profesi: { id: 'Pekerjaan', en: 'Jobs' },
    alam: { id: 'Alam', en: 'Nature' }, mainan: { id: 'Mainan', en: 'Toys' }, makanan: { id: 'Makanan', en: 'Food' }, hiasan: { id: 'Hiasan', en: 'Decorations' },
    benda: { id: 'Benda di rumah', en: 'Things at home' }, bentuk: { id: 'Bentuk', en: 'Shapes' }
  };
  R.susunItem = function () {
    const out = [], sudah = new Set();
    const pakaiPustaka = KTT.pustakaLembar && L.pustaka;
    if (pakaiPustaka) {
      for (const e of KTT.pustakaLembar) {
        const kat = R.lembarPustaka[e.id]; if (!kat || e.jenis !== 'ikon' || (R.lembarDipakai && !R.lembarDipakai.includes(e.id))) continue;
        e.isi.forEach((x, i) => {
          const ref = `${e.id}#${i}`; if (!L.pustaka.ambil(ref)) return;
          const id = x[0], en = x[1].toLowerCase(); if (sudah.has(id)) return;
          sudah.add(id); out.push({ kunci: 'p:' + ref, id, en, kat, sumber: 'pustaka', ref });
        });
      }
    }
    for (const k of Object.keys(R.ikonKode)) {
      const ik = R.ikonKode[k]; if (ik.musim || sudah.has(ik.id)) continue;
      sudah.add(ik.id); out.push({ kunci: 'k:' + k, id: ik.id, en: ik.en, kat: ik.kat, sumber: 'kode', ref: k });
    }
    R.item = out; return out;
  };
  R.item = [];
  R.itemKat = kat => R.item.filter(x => x.kat === kat);
  R.kategoriAda = (min) => Object.keys(R.namaKat).filter(k => R.itemKat(k).length >= (min || 4));
  R.cariItem = (kata, bhs) => { const k = String(kata).toLowerCase(); return R.item.find(x => (bhs === 'en' ? x.en : x.id) === k) || null; };
  // gambar satu benda; mode 'warna' | 'garis' | 'siluet'
  R.gambarItem = function (ctx, it, x, y, w, h, mode, ganti) {
    if (!it) return false;
    if (it.sumber === 'kode') return R.gambarIkonKode(ctx, it.ref, x, y, w, h, { mode: mode || 'warna', ganti });
    let img = R.ikonPustaka(it.ref); if (!img) return false;
    if (mode === 'garis' || mode === 'siluet') img = R.olahGambar(img, it.ref, mode);
    const s = Math.min(w / img.width, h / img.height), gw = img.width * s, gh = img.height * s;
    ctx.drawImage(img, x + (w - gw) / 2, y + (h - gh) / 2, gw, gh);
    return true;
  };
  R.itemKode = () => R.item.filter(x => x.sumber === 'kode');

  /* ---------- bingkai halaman ----------
     hal: { judul, petunjuk, nama (true = baris nama), isi(ctx, box, o), adaKunci }
     o: { bhs, tema, mode ('warna'|'garis'|'bw'), kunci, K, nomor, akun } */
  R.bingkai = function (ctx, hal, o) {
    const K = o.K, T = o.tema, bw = false, gy = hal.polos ? -1 : (o.bingkai || 0) % 4;
    const m = 13, x = m, w = K.w - 2 * m, kuat = T.kuat || T.utama;
    let y = 11;
    if (!hal.polos) {
      // hiasan tepi: tipis dan hanya di pinggir supaya hemat tinta
      if (gy === 1) { R.kotak(ctx, 6, 5, K.w - 12, K.h - 17, 7, null, T.utama, 1); R.kotak(ctx, 7.8, 6.8, K.w - 15.6, K.h - 20.6, 5.6, null, T.muda, 0.6); }
      else if (gy === 2) { [[0, 0], [K.w, 0], [0, K.h], [K.w, K.h]].forEach(([a, b], k) => { R.bulat(ctx, a, b, 9.5, k % 3 ? T.aksen2 : T.utama); R.bulat(ctx, a, b, 5.5, '#FFFFFF'); }); }
      else if (gy === 3) { const n = 15, r = K.w / n / 2; R.kotak(ctx, 0, 0, K.w, 2.4, 0, T.utama); for (let k = 0; k < n; k++) R.bulat(ctx, r + k * 2 * r, 2.2, r * 0.62, T.utama); }
      const judul = R.tb(hal.judul, o.bhs);
      const tinggiPita = typeof judul === 'object' ? 21 : 17;
      const padat = gy === 0 || gy === 3, wJudul = padat ? '#FFFFFF' : T.tua;
      R.kotak(ctx, x, y, w, tinggiPita, gy === 3 ? tinggiPita / 2 : 6, padat ? kuat : gy === 1 ? '#FFFFFF' : T.muda, gy === 1 ? T.utama : null, 0.7);
      R.bulat(ctx, x + 8, y + tinggiPita / 2, 3.2, padat ? '#FFFFFF' : T.utama); R.bulat(ctx, x + 8, y + tinggiPita / 2, 1.2, padat ? kuat : '#FFFFFF');
      const lebarJ = w - 26 - (hal.label ? 34 : 0);
      if (typeof judul === 'object') {
        const u = R.pas(ctx, judul.id, lebarJ, 7, 800);
        R.tulis(ctx, judul.id, x + 15, y + 3.2, { uk: u, berat: 800, warna: wJudul, lebar: lebarJ, maksBaris: 1 });
        R.tulis(ctx, judul.en, x + 15, y + 3.6 + u * 1.15, { uk: Math.min(4.4, u * 0.66), berat: 700, warna: padat ? '#FFFFFF' : R.abu, lebar: lebarJ, maksBaris: 1 });
      } else {
        const u = R.pas(ctx, judul, lebarJ, 7.4, 800);
        R.tulis(ctx, judul, x + 15, y + (tinggiPita - u) / 2 - 0.2, { uk: u, berat: 800, warna: wJudul, lebar: lebarJ, maksBaris: 1 });
      }
      if (hal.label) {
        ctx.save(); ctx.font = R.font(3, 700); const lw = ctx.measureText(hal.label).width + 6; ctx.restore();
        R.kotak(ctx, x + w - lw - 4, y + tinggiPita / 2 - 3.2, lw, 6.4, 3.2, '#FFFFFF', T.utama, 0.35);
        R.tengah(ctx, hal.label, x + w - lw / 2 - 4, y + tinggiPita / 2, 3, 700, T.tua);
      }
      y += tinggiPita + 4;
      if (hal.nama !== false) {
        ctx.save(); ctx.font = R.font(3.4, 600); ctx.fillStyle = '#6B7177'; ctx.textBaseline = 'alphabetic';
        const tNama = R.datar({ id: 'Nama', en: 'Name' }, o.bhs), tTgl = R.datar({ id: 'Tanggal', en: 'Date' }, o.bhs);
        ctx.fillText(tNama, x + 2, y + 4); const wn = ctx.measureText(tNama).width;
        R.garis(ctx, x + 4 + wn, y + 4.4, x + w * 0.6, y + 4.4, '#B5BBC0', 0.3);
        // pesanan custom: nama anak tercetak di garis nama
        if (o.namaAnak) { ctx.save(); ctx.font = R.font(4.8, 800); ctx.fillStyle = bw ? R.tinta : T.tua; ctx.fillText(String(o.namaAnak), x + 6 + wn, y + 3.5, w * 0.6 - wn - 8); ctx.restore(); }
        ctx.fillText(tTgl, x + w * 0.64, y + 4); const wt = ctx.measureText(tTgl).width;
        R.garis(ctx, x + w * 0.64 + wt + 2, y + 4.4, x + w - 2, y + 4.4, '#B5BBC0', 0.3);
        ctx.restore();
        y += 8;
      }
      if (hal.petunjuk) {
        const p = R.tb(hal.petunjuk, o.bhs);
        const hgt = R.tulis(ctx, p, x + 2, y, { uk: 4, berat: 700, warna: R.tinta, lebar: w - 4, ukEn: 3.3 });
        y += hgt + 3;
      }
    }
    /* kaki halaman menurut edisi: 'netral' = kosong, 'toko' = nama toko pembeli, selain itu = kredit pemilik (produk yang dijual sendiri) */
    if (hal.tanpaKaki) return { x, y, w, h: K.h - 11 - y };
    const kaki = K.h - 7.5;
    const akun = o.akun || '@littlefindsbylia';
    const teksKaki = o.edisi === 'netral' ? '' : o.edisi === 'toko' ? [o.toko, o.ig].filter(Boolean).join('  ·  ') : o.bhs === 'en' ? `Free pack at ${akun}` : `Paket gratis di ${akun}`;
    ctx.save(); const tokoIni = o.edisi === 'toko'; ctx.font = R.font(tokoIni ? 3.6 : 2.7, tokoIni ? 800 : 600); ctx.fillStyle = tokoIni ? T.tua : '#9AA0A6'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(teksKaki, K.w / 2, kaki);
    if (o.nomor) { ctx.font = R.font(2.7, 600); ctx.fillStyle = '#9AA0A6'; ctx.textAlign = 'right'; ctx.fillText(String(o.nomor), K.w - m, kaki); }
    ctx.restore();
    return { x, y, w, h: kaki - 5 - y - (gy === 1 ? 3 : 0) };
  };

  // render satu halaman ke kanvas
  R.renderHal = function (hal, o0, pxPerMm) {
    const o = Object.assign({}, o0, hal.bhs ? { bhs: hal.bhs } : null, hal.mode ? { mode: hal.mode } : null);
    const { c, ctx } = R.siapkan(o.K, pxPerMm);
    const box = R.bingkai(ctx, hal, o);
    try { hal.isi(ctx, box, o); } catch (e) { console.error(e); R.tulis(ctx, 'Galat: ' + e.message, box.x, box.y, { uk: 4, warna: '#C00' }); }
    if (o.kunci && hal.adaKunci) {
      ctx.save(); ctx.font = R.font(3.6, 800); ctx.fillStyle = R.merahKunci; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
      ctx.fillText(R.datar({ id: 'KUNCI', en: 'KEY' }, o.bhs), o.K.w - 15, 4); ctx.restore();
    }
    return c;
  };

  // teks jawaban (merah) bila mode kunci
  R.jawab = function (ctx, o, teks, cx, cy, uk) { if (o.kunci) R.tengah(ctx, teks, cx, cy, uk || 5, 800, R.merahKunci); };
  R.lingkariJawab = function (ctx, o, cx, cy, r) { if (o.kunci) R.bulat(ctx, cx, cy, r, null, R.merahKunci, 0.7); };
  R.kotakJawab = function (ctx, o, x, y, w, h) { if (o.kunci) R.kotak(ctx, x, y, w, h, 2, null, R.merahKunci, 0.7); };

  R.acakSeed = () => Math.floor(Math.random() * 1e9);
  R.ulangi = (arr, n) => { const out = []; if (!arr.length) return out; for (let i = 0; i < n; i++) out.push(arr[i % arr.length]); return out; };
  R.hurufKapital = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
})();
