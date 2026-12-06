/* Produk: memproses foto produk (potong, hapus latar putih) dan menggambarnya di slide.
   Hanya aktif bila skrip memakai baris PRODUK atau PRODUK_AKTIF; post tanpa produk tidak tersentuh. */
window.KTT = window.KTT || {};
KTT.cacheProduk = KTT.cacheProduk || {};

/* ---------- pemrosesan foto ---------- */

// potong (koordinat piksel gambar asli), hapus latar putih yang menyambung ke tepi, lalu rapatkan.
KTT.prosesProduk = function (img, potong, hapusPutih) {
  const p = potong && potong.w > 4 && potong.h > 4 ? potong : { x: 0, y: 0, w: img.width, h: img.height };
  const skala = Math.min(1, 1000 / Math.max(p.w, p.h));
  const w = Math.max(1, Math.round(p.w * skala)), h = Math.max(1, Math.round(p.h * skala));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, p.x, p.y, p.w, p.h, 0, 0, w, h);
  if (!hapusPutih) return c.toDataURL('image/png');

  const d = g.getImageData(0, 0, w, h);
  const a = d.data;
  const putih = i => {
    const r = a[i], gg = a[i + 1], b = a[i + 2];
    const mn = Math.min(r, gg, b), mx = Math.max(r, gg, b);
    return mn >= 228 && mx - mn <= 22;
  };
  const hapus = new Uint8Array(w * h);
  const antre = new Int32Array(w * h);
  let kepala = 0, ekor = 0;
  const dorong = (x, y) => {
    const k = y * w + x;
    if (hapus[k] || !putih(k * 4)) return;
    hapus[k] = 1; antre[ekor++] = k;
  };
  for (let x = 0; x < w; x++) { dorong(x, 0); dorong(x, h - 1); }
  for (let y = 0; y < h; y++) { dorong(0, y); dorong(w - 1, y); }
  while (kepala < ekor) {
    const k = antre[kepala++], x = k % w, y = (k - x) / w;
    if (x > 0) dorong(x - 1, y);
    if (x < w - 1) dorong(x + 1, y);
    if (y > 0) dorong(x, y - 1);
    if (y < h - 1) dorong(x, y + 1);
  }
  if (ekor === 0) return c.toDataURL('image/png');
  for (let k = 0; k < w * h; k++) {
    if (hapus[k]) { a[k * 4 + 3] = 0; continue; }
    // tepi lembut: piksel terang yang bersebelahan dengan latar dibuat setengah transparan
    const x = k % w, y = (k - x) / w;
    const dekat = (x > 0 && hapus[k - 1]) || (x < w - 1 && hapus[k + 1]) || (y > 0 && hapus[k - w]) || (y < h - 1 && hapus[k + w]);
    if (dekat) {
      const i = k * 4, mn = Math.min(a[i], a[i + 1], a[i + 2]);
      if (mn > 200) a[i + 3] = Math.round(255 * (255 - mn) / 55);
    }
  }
  g.putImageData(d, 0, 0);
  // rapatkan ke isi yang tidak transparan
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (a[(y * w + x) * 4 + 3] > 16) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) return c.toDataURL('image/png');
  const t = document.createElement('canvas');
  t.width = x1 - x0 + 1; t.height = y1 - y0 + 1;
  t.getContext('2d').drawImage(c, x0, y0, t.width, t.height, 0, 0, t.width, t.height);
  return t.toDataURL('image/png');
};

/* ---------- aset bantu ---------- */

KTT.placeholderProduk = (function () {
  const cache = {};
  return function (id) {
    if (cache[id]) return cache[id];
    const G = KTT.gaya;
    const c = document.createElement('canvas');
    c.width = c.height = 400;
    const g = c.getContext('2d');
    g.fillStyle = '#F3EEE6'; g.fillRect(0, 0, 400, 400);
    g.strokeStyle = '#B8ADA3'; g.lineWidth = 6; g.setLineDash([18, 12]); g.strokeRect(8, 8, 384, 384);
    g.fillStyle = '#8A7D84'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `44px ${G.fontBalon}`;
    g.fillText('Foto produk', 200, 170);
    g.fillText(`"${id}" belum ada`, 200, 225);
    return (cache[id] = c);
  };
})();

KTT.gambarProduk = function (id) {
  return KTT.cacheProduk[id] || KTT.placeholderProduk(id || '?');
};

// stiker: siluet gambar dengan garis gelap dan pinggiran putih, dibuat pada ukuran tampil lalu disimpan
KTT.stikerProduk = (function () {
  const cache = new Map();
  const siluet = (img, w, h, warna) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0, w, h);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = warna; g.fillRect(0, 0, w, h);
    return c;
  };
  return function (img, w, h) {
    w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
    const kunci = img;
    let per = cache.get(kunci);
    if (!per) { per = {}; cache.set(kunci, per); }
    const k = w + 'x' + h;
    if (per[k]) return per[k];
    const G = KTT.gaya;
    const tp = Math.max(6, Math.round(Math.max(w, h) * 0.025)), tg = tp + 6, m = tg + 2;
    const c = document.createElement('canvas');
    c.width = w + m * 2; c.height = h + m * 2;
    const g = c.getContext('2d');
    const sg = siluet(img, w, h, G.garis), sp = siluet(img, w, h, '#FFFFFF');
    for (let i = 0; i < 24; i++) {
      const t = (Math.PI * 2 * i) / 24;
      g.drawImage(sg, m + Math.cos(t) * tg, m + Math.sin(t) * tg);
    }
    for (let i = 0; i < 24; i++) {
      const t = (Math.PI * 2 * i) / 24;
      g.drawImage(sp, m + Math.cos(t) * tp, m + Math.sin(t) * tp);
    }
    g.drawImage(img, m, m, w, h);
    per[k] = { kanvas: c, m };
    return per[k];
  };
})();

KTT.gambarKilau = function (ctx, x, y, r) {
  const G = KTT.gaya;
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const t = (Math.PI * i) / 4 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.32;
    const px = x + Math.cos(t) * rr, py = y + Math.sin(t) * rr;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = G.sfxIsi; ctx.strokeStyle = G.garis; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.fill(); ctx.stroke();
  ctx.restore();
};

const pasKotak = (img, lw, lh) => { const s = Math.min(lw / img.width, lh / img.height); return { w: img.width * s, h: img.height * s }; };

/* ---------- penempatan & gambar di slide adegan ---------- */
/* info: { produk, indeks, tanda, terlarang, terpakai, geser, skrip, slide }
   mengembalikan { kunci, r, gambar } atau null */
KTT.siapkanProdukAdegan = function (ctx, info) {
  const G = KTT.gaya, W = G.W, H = G.H;
  const { indeks, tanda, terlarang, terpakai, geser, skrip, slide } = info;
  const produk = { ...info.produk, teks: KTT.buangPlatform ? KTT.buangPlatform(info.produk.teks) : info.produk.teks };
  // wilayah panel (slide 2 panel); bawaan seluruh slide
  const wil = info.wilayah || { y0: 0, y1: H };
  const kunci = 'produk-' + indeks;
  const g = geser[kunci] || {};
  const skala = g.s || 1;
  const img = KTT.gambarProduk(produk.id);
  const wadah = produk.wadah || 'kartu_melayang';

  // karakter pemegang: dipegang=, lalu pembicara pertama, lalu pemeran pertama
  const dialog = KTT.semuaDialog(slide);
  const alias = produk.dipegang || (dialog[0] && dialog[0].alias) || Object.keys(skrip.header.pemeran)[0];
  const t = tanda[alias] || {};
  const wajah = t.wajah || null;
  const geserR = r => (g.dx || g.dy) ? { ...r, x: r.x + (g.dx || 0), y: r.y + (g.dy || 0) } : r;

  if (wadah === 'gelembung_pikir') {
    const isi = pasKotak(img, 300 * skala, 300 * skala);
    const uk = { w: isi.w + 120, h: isi.h + 100, padX: 60, padY: 50, gambar: img };
    const target = t.mulut || (wajah ? { x: wajah.x + wajah.w / 2, y: wajah.y + wajah.h * 0.7 } : KTT.targetDefault(alias, skrip));
    const pos = KTT.posisikanBalon(uk, target, terlarang, terpakai, null, 'pikir', Math.min(H * 0.72, wil.y1 - 12), 0, wil.y0 + 12);
    const r = geserR({ x: pos.x, y: pos.y, w: uk.w, h: uk.h });
    return { kunci, r, gambar: () => KTT.gambarBalon(ctx, { jenis: 'pikir' }, r, uk, target, wajah) };
  }

  if (wadah === 'sorotan') {
    const isi = pasKotak(img, 600 * skala, 600 * skala);
    const pusatY = info.wilayah ? (wil.y0 + wil.y1) / 2 : H * 0.56;
    let r = { x: (W - isi.w) / 2, y: pusatY - isi.h / 2, w: isi.w, h: isi.h };
    r = geserR(r);
    return {
      kunci, r, gambar: () => {
        const cx = r.x + r.w / 2, cy = r.y + r.h / 2, R = Math.max(r.w, r.h) * 0.85;
        ctx.save();
        ctx.fillStyle = 'rgba(28,16,22,0.55)';
        ctx.fillRect(0, 0, W, H);
        // semburat cahaya
        ctx.translate(cx, cy);
        for (let i = 0; i < 18; i++) {
          const a0 = (Math.PI * 2 * i) / 18, a1 = a0 + Math.PI / 18;
          ctx.beginPath(); ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a0) * 1600, Math.sin(a0) * 1600);
          ctx.lineTo(Math.cos(a1) * 1600, Math.sin(a1) * 1600);
          ctx.closePath();
          ctx.fillStyle = 'rgba(255,224,102,0.22)'; ctx.fill();
        }
        const gr = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R);
        gr.addColorStop(0, 'rgba(255,250,230,0.95)'); gr.addColorStop(1, 'rgba(255,250,230,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        const st = KTT.stikerProduk(img, r.w, r.h);
        ctx.drawImage(st.kanvas, r.x - st.m, r.y - st.m);
        KTT.gambarKilau(ctx, r.x + r.w + 10, r.y + 10, 34);
        KTT.gambarKilau(ctx, r.x - 14, r.y + r.h * 0.35, 22);
        if (produk.teks) KTT.gambarLabelProduk(ctx, produk.teks, cx, r.y + r.h + 46);
      }
    };
  }

  // kartu_melayang (bawaan)
  const isi = pasKotak(img, 380 * skala, 380 * skala);
  ctx.save();
  ctx.font = `36px ${G.fontBalon}`;
  const baris = produk.teks ? KTT.bungkusTeks(ctx, produk.teks, Math.max(isi.w, 260)) : [];
  ctx.restore();
  const pad = 24, tinggiLabel = baris.length ? baris.length * 42 + 10 : 0;
  const lebarLabel = baris.length ? (() => { ctx.save(); ctx.font = `36px ${G.fontBalon}`; const lw = Math.max(...baris.map(b => ctx.measureText(b).width)); ctx.restore(); return lw; })() : 0;
  const cw = Math.max(isi.w, lebarLabel) + pad * 2, ch = isi.h + pad * 2 + tinggiLabel;

  let ideal;
  if (wajah) {
    const fx = wajah.x + wajah.w / 2;
    const arah = fx < W / 2 ? 1 : -1;
    ideal = { x: fx + arah * (wajah.w * 0.5 + cw * 0.55 + 20), y: wajah.y + wajah.h + ch * 0.3 };
  } else {
    ideal = { x: W * 0.5, y: info.wilayah ? (wil.y0 + wil.y1) / 2 : H * 0.6 };
  }
  let terbaik = null, skorMin = Infinity;
  let yA = Math.max(110, wil.y0 + 12), yB = Math.min(H - ch - 90, wil.y1 - ch - 12);
  if (yB < yA) { yA = Math.max(20, wil.y0); yB = Math.max(yA, wil.y1 - ch); }
  for (let y = yA; y <= yB; y += 20) for (let x = 28; x <= W - cw - 28; x += 20) {
    const c = { x, y, w: cw, h: ch };
    let skor = Math.hypot(x + cw / 2 - ideal.x, y + ch / 2 - ideal.y);
    terlarang.forEach(f => { skor += KTT.luasTumpang(c, f) * 50; });
    terpakai.forEach(f => { skor += KTT.luasTumpang(c, f) * 50; });
    if (skor < skorMin) { skorMin = skor; terbaik = c; }
  }
  const r = geserR(terbaik || { x: (W - cw) / 2, y: H * 0.5, w: cw, h: ch });
  const miring = (r.x + r.w / 2 < W / 2 ? -1 : 1) * 0.06;
  return {
    kunci, r, gambar: () => {
      ctx.save();
      ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
      ctx.rotate(miring);
      const x0 = -r.w / 2, y0 = -r.h / 2;
      ctx.fillStyle = 'rgba(46,31,40,0.28)';
      ctx.beginPath(); ctx.roundRect(x0 + 10, y0 + 14, r.w, r.h, 26); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = G.garis; ctx.lineWidth = 6; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.roundRect(x0, y0, r.w, r.h, 26); ctx.fill(); ctx.stroke();
      ctx.drawImage(img, -isi.w / 2, y0 + pad, isi.w, isi.h);
      if (baris.length) {
        ctx.fillStyle = G.tinta; ctx.font = `36px ${G.fontBalon}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        baris.forEach((b, i) => ctx.fillText(b, 0, y0 + pad + isi.h + 30 + i * 42));
      }
      ctx.restore();
      KTT.gambarKilau(ctx, r.x + r.w - 4, r.y + 6, 30);
      KTT.gambarKilau(ctx, r.x + r.w + 26, r.y + 58, 17);
    }
  };
};

KTT.gambarLabelProduk = function (ctx, teks, cx, cy) {
  const G = KTT.gaya;
  ctx.save();
  ctx.font = `40px ${G.fontBalon}`;
  const w = ctx.measureText(teks).width + 56, h = 66;
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = G.garis; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 33); ctx.fill(); ctx.stroke();
  ctx.fillStyle = G.tinta; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(teks, cx, cy + 2);
  ctx.restore();
};

/* daftar ID produk yang dipakai skrip */
KTT.produkDipakai = function (skrip) {
  const set = new Set();
  if (skrip.header.produk) set.add(skrip.header.produk);
  skrip.slides.forEach(sl => sl.panels.forEach(p => { if (p.produk && p.produk.id) set.add(p.produk.id); }));
  return [...set];
};

/* Jenis produk: 'affiliate' atau 'sendiri'. Pilihan manual menang; bila 'auto',
   ditebak dari tautan (lynk.id, gumroad, dsb. = produk sendiri). */
KTT.domainSendiri = ['lynk.id', 'gumroad.com', 'payhip.com', 'karyakarsa.com', 'trakteer.id', 'myr.id', 'mayar.id', 'mayar.link', 'etsy.com'];
KTT.jenisProduk = function (id) {
  const pr = ((KTT.dataProduk || {})[id]) || {};
  if (pr.jenis === 'affiliate' || pr.jenis === 'sendiri') return pr.jenis;
  const t = (pr.tautan || '').toLowerCase();
  return KTT.domainSendiri.some(d => t.includes(d)) ? 'sendiri' : 'affiliate';
};
