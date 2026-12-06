/* Renderer: menyusun satu slide 1080x1350 di Canvas. Mengembalikan daftar elemen yang bisa digeser. */
window.KTT = window.KTT || {};
KTT.cacheGambar = KTT.cacheGambar || {};

KTT.teksturGrain = (function () {
  let c = null;
  return function () {
    if (c) return c;
    c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const d = g.createImageData(256, 256);
    let s = 12345;
    for (let i = 0; i < d.data.length; i += 4) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      const v = (s >> 16) & 255;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    return c;
  };
})();

KTT.gambarCover = function (ctx, img, W, H) {
  const s = Math.max(W / img.width, H / img.height);
  const w = img.width * s, h = img.height * s;
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
};

KTT.gambarGrainDanTanda = function (ctx, tanpaTanda) {
  const G = KTT.gaya;
  ctx.save();
  ctx.globalAlpha = G.grain;
  ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = ctx.createPattern(KTT.teksturGrain(), 'repeat');
  ctx.fillRect(0, 0, G.W, G.H);
  ctx.restore();
  if (tanpaTanda) return;
  ctx.save();
  ctx.font = `30px ${G.fontBalon}`;
  ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(46,31,40,0.75)';
  ctx.strokeText(G.tandaAkun, G.W - 28, G.H - 26);
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fillText(G.tandaAkun, G.W - 28, G.H - 26);
  ctx.restore();
};

KTT.semuaDialog = function (slide) {
  const out = [];
  slide.panels.forEach(p => p.dialog.forEach(d => out.push(d)));
  return out;
};

KTT.targetDefault = function (alias, skrip) {
  const G = KTT.gaya;
  const urut = Object.keys(skrip.header.pemeran);
  const i = Math.max(0, urut.indexOf(alias));
  const xs = [0.32, 0.68, 0.5, 0.2, 0.8];
  return { x: G.W * xs[i % xs.length], y: G.H * 0.58 };
};

/* opsi: { slide, skrip, proyek, overlay:boolean } */
KTT.renderSlide = function (ctx, opsi) {
  const G = KTT.gaya, W = G.W, H = G.H;
  const { slide, skrip, proyek } = opsi;
  // judul produk yang muncul di teks akan disorot otomatis
  if (KTT.siapkanFrasaSorot) {
    const ids = KTT.produkDipakai ? KTT.produkDipakai(skrip) : [];
    KTT.siapkanFrasaSorot(ids.map(id => ((proyek.produk || {})[id] || {}).nama));
  }
  const geser = (proyek.geser && proyek.geser[slide.n]) || {};
  const tanda = (proyek.tanda && proyek.tanda[slide.n]) || {};
  const elemen = [];
  const pakaiGeser = (kunci, r) => { const g = geser[kunci]; return g ? { ...r, x: r.x + g.dx, y: r.y + g.dy } : r; };

  // --- tata 2 panel: satu gambar berisi dua panel bertumpuk, dipisah garis horizontal ---
  const duaPanel = slide.mode === 'adegan' && slide.tata === 2;
  const pisah = duaPanel ? KTT.posisiPisah(slide, proyek) : null;
  const wilayahPanel = n => !duaPanel ? { y0: 0, y1: H } : n >= 2 ? { y0: pisah.y + pisah.tebal / 2, y1: H } : { y0: 0, y1: pisah.y - pisah.tebal / 2 };
  const nomorPanel = p => (duaPanel && p && p.n >= 2) ? 2 : 1;
  // tanda wajah panel 2 disimpan dengan kunci "A#2"
  const tandaPanel = n => {
    const o = {};
    Object.entries(tanda).forEach(([k, v]) => { const m = k.match(/^([A-Z])#2$/); if (n === 2 && duaPanel) { if (m) o[m[1]] = v; } else if (!m) o[k] = v; });
    return o;
  };

  // opsi lapisan (dipakai Reel): tanpaLatar = jangan gambar dasar; hanya = daftar kunci elemen yang digambar;
  // tanpaEfek = tanpa grain dan tanda akun
  const tanpaLatar = !!opsi.tanpaLatar, tanpaEfek = !!opsi.tanpaEfek, hanya = opsi.hanya || null;
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  if (!tanpaLatar) { ctx.fillStyle = G.kertas; ctx.fillRect(0, 0, W, H); }

  // --- slide CTA (template modular) ---
  if (slide.tipe === 'cta' && slide.mode !== 'adegan') {
    KTT.renderCta(ctx, slide, skrip, pakaiGeser, elemen, geser);
    if (!tanpaEfek) KTT.gambarGrainDanTanda(ctx, true);
    ctx.restore();
    return elemen;
  }

  // --- dasar gambar ---
  let adaGambar = false;
  if (tanpaLatar) { /* lapisan elemen saja */ }
  else if (slide.mode === 'adegan') {
    const img = KTT.cacheGambar[slide.gambar];
    if (img) { KTT.gambarCover(ctx, img, W, H); adaGambar = true; if (duaPanel) KTT.gambarCelahPanel(ctx, pisah); }
    else {
      ctx.fillStyle = '#D8D2C8'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = G.tinta; ctx.font = `48px ${G.fontBalon}`; ctx.textAlign = 'center';
      ctx.fillText(`Gambar ${slide.gambar || '??'} belum diimpor`, W / 2, H / 2);
    }
  } else {
    ctx.fillStyle = '#EDE6DA'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(46,31,40,0.55)'; ctx.font = `40px ${G.fontBalon}`; ctx.textAlign = 'center';
    const p0 = slide.panels[0] || {};
    ctx.fillText('Slide modular: renderer modular menyusul', W / 2, H * 0.62);
    ctx.fillText('setelah pustaka aset siap.', W / 2, H * 0.62 + 50);
    if (p0.latar) ctx.fillText(`Latar: ${p0.latar.id}`, W / 2, H * 0.62 + 120);
  }

  // --- zona terlarang: wajah yang ditandai ---
  const terlarang = [];
  Object.values(tanda).forEach(t => { if (t.wajah) terlarang.push({ x: t.wajah.x - 12, y: t.wajah.y - 12, w: t.wajah.w + 24, h: t.wajah.h + 24 }); });
  const terpakai = [];
  let atasTersedia = 28;

  // --- hook (teks besar pembuka feed) ---
  if (slide.hook && slide.hook.teks) {
    const uk = KTT.ukurHook(ctx, slide.hook);
    let r = { x: (W - uk.w) / 2, y: 30, w: uk.w, h: uk.h };
    r = pakaiGeser('hook', r);
    terpakai.push(r);
    atasTersedia = Math.max(atasTersedia, r.y + r.h + 10);
    elemen.push({ kunci: 'hook', r, gambar: () => KTT.gambarHook(ctx, r, uk) });
  }

  // --- judul cover ---
  if (slide.judulSlide && !(slide.hook && slide.hook.teks)) {
    const uk = KTT.ukurJudul(ctx, slide.judulSlide);
    let r = { x: (W - uk.w) / 2, y: 36, w: uk.w, h: uk.h };
    r = pakaiGeser('judul', r);
    terpakai.push(r);
    atasTersedia = Math.max(atasTersedia, r.y + r.h + 10);
    elemen.push({ kunci: 'judul', r, gambar: () => KTT.gambarJudul(ctx, r, uk) });
  }

  // --- narasi ---
  let iNarasi = 0;
  let atas2 = duaPanel ? wilayahPanel(2).y0 + 14 : 0;
  slide.panels.forEach(p => p.narasi.forEach(n => {
    const pn = nomorPanel(p);
    const uk = KTT.ukurNarasi(ctx, n.teks);
    let r = { x: 32, y: pn === 2 ? atas2 : atasTersedia, w: uk.w, h: uk.h };
    r = pakaiGeser('narasi-' + iNarasi, r);
    terpakai.push(r);
    if (pn === 2) atas2 = r.y + r.h + 12; else atasTersedia = r.y + r.h + 12;
    const k = 'narasi-' + iNarasi++;
    elemen.push({ kunci: k, r, panel: pn, gambar: () => KTT.gambarNarasi(ctx, r, uk) });
  }));

  // --- produk (hanya bila skrip memakai baris PRODUK di slide adegan) ---
  if (slide.mode === 'adegan') {
    let iProduk = 0;
    slide.panels.forEach(p => {
      if (!p.produk || !p.produk.id) return;
      const pn = nomorPanel(p);
      const el = KTT.siapkanProdukAdegan(ctx, { produk: p.produk, indeks: iProduk++, tanda: tandaPanel(pn), terlarang, terpakai, geser, skrip, slide, wilayah: duaPanel ? wilayahPanel(pn) : null });
      if (!el) return;
      el.panel = pn;
      terpakai.push(el.r);
      elemen.push(el);
    });
  }

  // --- balon ---
  const targetDari = (alias, pn) => {
    const t = tandaPanel(pn || 1)[alias];
    if (t && t.mulut) return t.mulut;
    if (t && t.wajah) return { x: t.wajah.x + t.wajah.w / 2, y: t.wajah.y + t.wajah.h * 0.7 };
    const d = KTT.targetDefault(alias, skrip);
    if (duaPanel) { const w = wilayahPanel(pn); d.y = w.y0 + (w.y1 - w.y0) * 0.62; }
    return d;
  };
  const dialog = KTT.semuaDialog(slide);
  const panelDialog = [];
  slide.panels.forEach(p => p.dialog.forEach(() => panelDialog.push(nomorPanel(p))));
  const dasarTerpakai = terpakai.slice();
  const batasAtas = atasTersedia > 28 ? [{ x: 0, y: 0, w: W, h: atasTersedia }] : [];
  // batas bawah per balon; diperketat bila urutan baca terbalik
  const batas = dialog.map((d, i) => !duaPanel ? H * 0.78 : panelDialog[i] === 1 ? wilayahPanel(1).y1 - 12 : H - 70);
  const atasPanel2 = Math.max(atas2, duaPanel ? wilayahPanel(2).y0 + 12 : 0);
  let hasil = [];
  for (let coba = 0; coba < 4; coba++) {
    hasil = [];
    let sebelumnya = null;
    const pakai = dasarTerpakai.slice();
    dialog.forEach((d, i) => {
      const pn = panelDialog[i] || 1;
      const uk = KTT.ukurBalon(ctx, d);
      const target = targetDari(d.alias, pn);
      let condong = 0;
      const pembicara = [...new Set(dialog.filter((_, j) => (panelDialog[j] || 1) === pn).map(x => x.alias))];
      if (pembicara.length > 1) {
        const lain = pembicara.filter(a => a !== d.alias).map(a => targetDari(a, pn).x);
        const rata = lain.reduce((a, b) => a + b, 0) / lain.length;
        condong = target.x < rata ? -1 : 1;
      }
      const pos = KTT.posisikanBalon(uk, target, terlarang, pakai.concat(pn === 1 ? batasAtas : []), sebelumnya, d.jenis, batas[i], condong, pn === 2 ? atasPanel2 : 0);
      let r = { x: pos.x, y: pos.y, w: uk.w, h: uk.h };
      r = pakaiGeser('balon-' + i, r);
      pakai.push(r);
      sebelumnya = r;
      hasil.push({ d, r, uk, target });
    });
    // cek urutan baca: balon berikut tidak boleh lebih tinggi dari sebelumnya,
    // kecuali sejajar dan berada di kanannya
    let langgar = -1;
    for (let i = 1; i < hasil.length; i++) {
      if (geser['balon-' + i] || geser['balon-' + (i - 1)]) continue;
      if ((panelDialog[i] || 1) !== (panelDialog[i - 1] || 1)) continue;
      const a = hasil[i - 1].r, b = hasil[i].r;
      const naik = b.y + b.h / 2 < a.y + a.h / 2 - 40;
      const sejajarKiri = Math.abs((b.y + b.h / 2) - (a.y + a.h / 2)) < 80 && b.x < a.x;
      if (naik || sejajarKiri) { langgar = i; break; }
    }
    if (langgar < 0) break;
    // naikkan balon sebelumnya: dasarnya harus di atas balon yang melanggar
    const b = hasil[langgar].r;
    batas[langgar - 1] = Math.max(hasil[langgar - 1].r.h + 28, Math.min(batas[langgar - 1], b.y + b.h * 0.5));
  }
  hasil.forEach(({ d, r, uk, target }, i) => {
    terpakai.push(r);
    const t = tandaPanel(panelDialog[i] || 1)[d.alias];
    const wajah = t && t.wajah ? t.wajah : null;
    elemen.push({ kunci: 'balon-' + i, r, panel: panelDialog[i] || 1, gambar: () => KTT.gambarBalon(ctx, d, r, uk, target, wajah) });
  });

  // --- SFX ---
  let iSfx = 0;
  slide.panels.forEach(p => p.sfx.forEach(s => {
    const pn = nomorPanel(p), wil = wilayahPanel(pn);
    const uk = KTT.ukurSfx(ctx, s.teks);
    const t = s.target && tandaPanel(pn)[s.target];
    const pusat = t && t.wajah ? { x: t.wajah.x + t.wajah.w + 40, y: t.wajah.y - 40 } : { x: W * 0.72, y: duaPanel ? wil.y0 + (wil.y1 - wil.y0) * 0.4 : H * 0.42 };
    const yAtas = Math.max(20, wil.y0 + 10), yBawah = Math.min(H - uk.h - 80, wil.y1 - uk.h - 10);
    let terbaik = null, skorMin = Infinity;
    for (let dy = -300; dy <= 300; dy += 30) for (let dx = -360; dx <= 360; dx += 30) {
      const c = { x: Math.min(W - uk.w - 20, Math.max(20, pusat.x - uk.w / 2 + dx)), y: Math.min(Math.max(yAtas, yBawah), Math.max(yAtas, pusat.y - uk.h / 2 + dy)), w: uk.w, h: uk.h };
      let skor = Math.hypot(dx, dy);
      terpakai.forEach(f => { skor += KTT.luasTumpang(c, f) * 0.5; });
      terlarang.forEach(f => { skor += KTT.luasTumpang(c, f) * 0.3; });
      if (skor < skorMin) { skorMin = skor; terbaik = c; }
    }
    let r = pakaiGeser('sfx-' + iSfx, terbaik);
    terpakai.push(r);
    const k = 'sfx-' + iSfx++;
    elemen.push({ kunci: k, r, panel: pn, gambar: () => KTT.gambarSfx(ctx, r, s.teks) });
  }));

  // urutan gambar: produk, narasi, balon, sfx, judul (judul paling atas)
  const urutan = k => k.startsWith('produk') ? -1 : k.startsWith('narasi') ? 0 : k.startsWith('balon') ? 1 : k.startsWith('sfx') ? 2 : 3;
  elemen.slice().sort((a, b) => urutan(a.kunci) - urutan(b.kunci))
    .forEach(e => { if (!hanya || hanya.includes(e.kunci)) e.gambar(); });

  if (!tanpaEfek) KTT.gambarGrainDanTanda(ctx);

  // --- overlay penandaan (hanya di editor) ---
  if (opsi.overlay) {
    if (duaPanel) {
      ctx.save(); ctx.strokeStyle = 'rgba(232,69,90,0.85)'; ctx.lineWidth = 3; ctx.setLineDash([16, 10]);
      ctx.beginPath(); ctx.moveTo(0, pisah.y); ctx.lineTo(W, pisah.y); ctx.stroke();
      ctx.setLineDash([]); ctx.fillStyle = '#E8455A'; ctx.font = 'bold 28px sans-serif';
      ctx.fillText('panel 1', 16, pisah.y - 14); ctx.fillText('panel 2', 16, pisah.y + 38); ctx.restore();
    }
    Object.entries(tanda).forEach(([alias, t]) => {
      ctx.save();
      ctx.strokeStyle = '#E8455A'; ctx.lineWidth = 4; ctx.setLineDash([12, 8]);
      if (t.wajah) ctx.strokeRect(t.wajah.x, t.wajah.y, t.wajah.w, t.wajah.h);
      ctx.setLineDash([]);
      ctx.fillStyle = '#E8455A';
      ctx.font = `bold 34px sans-serif`;
      if (t.wajah) ctx.fillText(alias.replace('#2', ' (panel 2)'), t.wajah.x + 6, t.wajah.y - 10);
      if (t.mulut) { ctx.beginPath(); ctx.arc(t.mulut.x, t.mulut.y, 12, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    });
    elemen.forEach(e => {
      ctx.save(); ctx.strokeStyle = 'rgba(72,148,150,0.9)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
      ctx.strokeRect(e.r.x, e.r.y, e.r.w, e.r.h); ctx.restore();
    });
  }
  ctx.restore();
  return elemen;
};

KTT.renderCta = function (ctx, slide, skrip, pakaiGeser, elemen, geser) {
  const G = KTT.gaya, W = G.W, H = G.H;
  ctx.fillStyle = G.kertas; ctx.fillRect(0, 0, W, H);
  // bingkai lembut
  ctx.strokeStyle = G.garis; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.roundRect(40, 40, W - 80, H - 80, 40); ctx.stroke();

  // foto produk (hanya bila post punya produk dan fotonya sudah diunggah)
  const idProduk = skrip.header.produk;
  const imgProduk = idProduk && KTT.cacheProduk[idProduk];
  let yTeks = 300, ukuranCta = 78, tinggiBaris = 90;
  if (imgProduk) {
    const g = (geser && geser['produk-cta']) || {};
    const s = g.s || 1;
    const lw = 560 * s, lh = 420 * s;
    const k = Math.min(lw / imgProduk.width, lh / imgProduk.height);
    const w = imgProduk.width * k, h = imgProduk.height * k;
    let r = { x: (W - w) / 2, y: 110 + (420 - Math.min(h, 420)) / 2, w, h };
    r = pakaiGeser('produk-cta', r);
    elemen.push({ kunci: 'produk-cta', r, gambar: () => {} });
    const st = KTT.stikerProduk(imgProduk, w, h);
    ctx.drawImage(st.kanvas, r.x - st.m, r.y - st.m);
    KTT.gambarKilau(ctx, r.x + r.w + 8, r.y + 12, 32);
    KTT.gambarKilau(ctx, r.x - 10, r.y + r.h * 0.4, 20);
    yTeks = 580; ukuranCta = 66; tinggiBaris = 76;
  }

  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `${ukuranCta}px ${G.fontJudul}`;
  const teksCta = KTT.buangPlatform(slide.cta || (idProduk ? 'Mau punya juga?' : 'Komen LINK, nanti dikirim ke DM ya!'));
  const baris = KTT.bungkusTeks(ctx, teksCta, 860);
  let r = { x: 90, y: yTeks, w: W - 180, h: baris.length * tinggiBaris };
  r = pakaiGeser('cta', r);
  elemen.push({ kunci: 'cta', r, gambar: () => {} });
  ctx.fillStyle = G.tinta;
  KTT.tulisBarisSorot(ctx, baris, teksCta, W / 2, r.y + tinggiBaris / 2, tinggiBaris);

  // kotak ajakan: produk → "LINK DI BIO" (+ baris komen opsional); tanpa produk → kata kunci lama
  const komen = idProduk && slide.kataKunci && KTT.ctaKomen !== false ? slide.kataKunci : '';
  const kk = idProduk ? 'LINK DI BIO' : (slide.kataKunci || 'LINK');
  const tinggiKotak = imgProduk ? 140 : 170;
  let ukKotak = imgProduk ? 96 : 112;
  ctx.font = `${ukKotak}px ${G.fontJudul}`;
  while (ctx.measureText(kk).width > W - 300 && ukKotak > 60) { ukKotak -= 4; ctx.font = `${ukKotak}px ${G.fontJudul}`; }
  const lk = ctx.measureText(kk).width + 110;
  const ky = r.y + baris.length * tinggiBaris + (imgProduk ? 32 : 70);
  ctx.fillStyle = G.aksen;
  ctx.beginPath(); ctx.roundRect((W - lk) / 2, ky, lk, tinggiKotak, 34); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = G.garis; ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.fillText(kk, W / 2, ky + tinggiKotak / 2 + 4);
  let bawahKotak = ky + tinggiKotak;
  if (komen) {
    ctx.font = `46px ${G.fontBalon}`;
    const a1 = 'atau komen ', lebar1 = ctx.measureText(a1).width;
    ctx.font = `50px ${G.fontJudul}`;
    const lebar2 = ctx.measureText(komen).width;
    const x0 = W / 2 - (lebar1 + lebar2) / 2, yk = bawahKotak + 50;
    ctx.textAlign = 'left';
    ctx.font = `46px ${G.fontBalon}`; ctx.fillStyle = G.tinta; ctx.fillText(a1, x0, yk);
    ctx.font = `50px ${G.fontJudul}`; ctx.fillStyle = G.aksen; ctx.fillText(komen, x0 + lebar1, yk + 2);
    ctx.textAlign = 'center';
    bawahKotak = yk + 26;
  }

  // label di bawah akun: hanya untuk affiliate (wajib diungkap); produk sendiri tanpa label
  const labelProduk = idProduk && KTT.jenisProduk(idProduk) !== 'sendiri' ? 'link affiliate' : '';
  const rapat = !!labelProduk || !!komen;
  const yTtd = Math.max(H - (labelProduk ? 275 : 245), bawahKotak + (rapat ? 52 : 60));
  const dK = rapat ? 44 : 50, dA = rapat ? 86 : 98, dL = rapat ? 128 : 150;
  ctx.fillStyle = G.tinta;
  ctx.font = `56px ${G.fontBalon}`;
  ctx.fillText(G.tandaTangan, W / 2, yTtd);
  // kredit pencipta (bentuk singkat untuk konten publik) diapit dua kilau kecil
  const kredit = KTT.kredit ? KTT.kredit(false) : '';
  if (kredit) {
    ctx.font = `30px ${G.fontBalon}`; ctx.fillStyle = G.aksen;
    ctx.fillText(kredit, W / 2, yTtd + dK);
    const lw = ctx.measureText(kredit).width / 2 + 26;
    [-1, 1].forEach(a => kilauKecil(ctx, W / 2 + a * lw, yTtd + dK, 11, G));
  }
  ctx.font = `36px ${G.fontBalon}`; ctx.fillStyle = G.tinta;
  ctx.fillText(G.tandaAkun, W / 2, yTtd + dA);
  if (labelProduk) {
    ctx.font = `28px ${G.fontBalon}`;
    ctx.fillStyle = 'rgba(46,31,40,0.7)';
    ctx.fillText(labelProduk, W / 2, yTtd + dL);
  }
};

// nama platform tidak ditulis di gambar (gambar bisa dipakai ulang; tujuan cukup "link di bio")
KTT.polaPlatform = /\s*\b(di|ke|via|lewat|dari)\s+(karya\s?karsa|lynk(\.id)?|shopee|gumroad|tokopedia|tiktok\s?shop|lazada|novelah|fameink|kbm(\s?app)?|wattpad|google\s?play(\s?books)?)\b/gi;
KTT.buangPlatform = function (t) {
  return String(t || '').replace(KTT.polaPlatform, '').replace(/\s+([?!.,])/g, '$1').replace(/\s{2,}/g, ' ').trim();
};

function kilauKecil(ctx, x, y, r, G) {
  ctx.save(); ctx.beginPath();
  for (let i = 0; i < 8; i++) { const t = Math.PI * i / 4 - Math.PI / 2, rr = i % 2 ? r * 0.35 : r; const px = x + Math.cos(t) * rr, py = y + Math.sin(t) * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.closePath(); ctx.fillStyle = G.kuning || '#FFE066'; ctx.strokeStyle = G.garis; ctx.lineWidth = 2.5; ctx.fill(); ctx.stroke(); ctx.restore();
}

/* ---------- tata 2 panel ---------- */
KTT.cachePisah = KTT.cachePisah || {};
// cari pita pemisah horizontal (putih/polos) di 28–72% tinggi slide, pada gambar yang sudah dipasang "cover"
KTT.deteksiPisah = function (img) {
  const G = KTT.gaya, W = G.W, H = G.H;
  const sw = 108, sh = 135;
  const c = document.createElement('canvas'); c.width = sw; c.height = sh;
  const g = c.getContext('2d', { willReadFrequently: true });
  const s = Math.max(sw / img.width, sh / img.height);
  g.drawImage(img, (sw - img.width * s) / 2, (sh - img.height * s) / 2, img.width * s, img.height * s);
  const d = g.getImageData(0, 0, sw, sh).data;
  const baris = [];
  for (let y = 0; y < sh; y++) {
    let jum = 0, jum2 = 0;
    for (let x = 2; x < sw - 2; x++) { const i = (y * sw + x) * 4; const v = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; jum += v; jum2 += v * v; }
    const n = sw - 4, rata = jum / n, sd = Math.sqrt(Math.max(0, jum2 / n - rata * rata));
    baris.push({ rata, sd });
  }
  const polos = b => b.sd < 14 && (b.rata > 200 || b.rata < 45);
  const y0 = Math.floor(sh * 0.28), y1 = Math.ceil(sh * 0.72);
  let terbaik = null, mulai = -1;
  for (let y = y0; y <= y1 + 1; y++) {
    const ok = y <= y1 && polos(baris[y]);
    if (ok && mulai < 0) mulai = y;
    if (!ok && mulai >= 0) {
      const panjang = y - mulai, tengah = (mulai + y - 1) / 2;
      const skor = panjang * 10 - Math.abs(tengah - sh / 2);
      if (!terbaik || skor > terbaik.skor) terbaik = { skor, tengah, panjang };
      mulai = -1;
    }
  }
  if (!terbaik) return { y: H / 2, tebal: 24, otomatis: false };
  return { y: Math.round((terbaik.tengah + 0.5) * H / sh), tebal: Math.min(80, Math.max(24, Math.round(terbaik.panjang * H / sh) + 6)), otomatis: true };
};
// posisi pemisah: geser manual (proyek.pisah[n], pecahan tinggi) menang atas deteksi otomatis
KTT.posisiPisah = function (slide, proyek) {
  const H = KTT.gaya.H;
  const img = KTT.cacheGambar[slide.gambar];
  let auto = { y: H / 2, tebal: 24, otomatis: false };
  if (img) {
    const kunci = slide.gambar + ':' + img.width + 'x' + img.height;
    auto = KTT.cachePisah[kunci] || (KTT.cachePisah[kunci] = KTT.deteksiPisah(img));
  }
  const m = proyek && proyek.pisah && proyek.pisah[slide.n];
  if (typeof m === 'number') return { y: Math.round(Math.min(0.75, Math.max(0.25, m)) * H), tebal: auto.tebal, otomatis: false, manual: true };
  return auto;
};
KTT.gambarCelahPanel = function (ctx, pisah) {
  const G = KTT.gaya, W = G.W;
  const a = pisah.y - pisah.tebal / 2, b = pisah.y + pisah.tebal / 2;
  ctx.save();
  ctx.fillStyle = G.kertas; ctx.fillRect(0, a, W, b - a);
  ctx.strokeStyle = G.garis; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, a); ctx.lineTo(W, a); ctx.moveTo(0, b); ctx.lineTo(W, b); ctx.stroke();
  ctx.restore();
};
