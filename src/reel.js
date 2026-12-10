/* Reel: motion comic 9:16 dari slide yang sama dengan carousel.
   Gambar adegan 4:5 di tengah, pita atas berisi nama seri dan judul episode, pita bawah polos
   (area caption dan tombol Instagram). Tanpa suara; musik ditambahkan di Instagram. */
window.KTT = window.KTT || {};

KTT.reelGaya = {
  W: 1080, H: 1920, atas: 285, fps: 30,
  pita: '#2A1D24', judulSeri: 'Kos Tanggal Tua', warnaSeri: '#FFE066', warnaEpisode: '#F3E6DA'
};

const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
const easeOutBounce = t => {
  const n1 = 7.5625, d1 = 2.75;
  if (t < 1 / d1) return n1 * t * t;
  if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
  if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
  return n1 * (t -= 2.625 / d1) * t + 0.984375;
};
const klem = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- membangun model (lapisan + jadwal) ---------- */
KTT.siapkanReel = async function (skrip, proyek, kecepatan, opsiReel) {
  const G = KTT.gaya, W = G.W, H = G.H;
  const k = kecepatan || 1;
  const or = Object.assign({ mode: 'lengkap', bagian: 'semua' }, opsiReel || {});
  const cuplikan = or.mode === 'cuplikan';
  const cepat = or.mode === 'cepat' || cuplikan;
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const baru = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const PAD = 230;

  // overlay grain + tanda akun (statis, di atas gambar)
  const overlay = baru();
  KTT.gambarGrainDanTanda(overlay.getContext('2d'));
  const overlayCta = baru();
  KTT.gambarGrainDanTanda(overlayCta.getContext('2d'), true);

  const model = { slides: [], durasi: 0, overlay, overlayCta, judul: skrip.header.judul || '' };
  let mulai = 0;

  // pilih slide: mode cepat membuang slide CTA (diganti kartu penutup); Part 1/2 membagi cerita
  let daftarSlide = skrip.slides;
  const cerita = skrip.slides.filter(sl => !(sl.tipe === 'cta' && sl.mode !== 'adegan'));
  if (cepat || or.bagian !== 'semua') daftarSlide = cerita;
  if (or.bagian !== 'semua') {
    const tengah = Math.ceil(cerita.length / 2);
    daftarSlide = or.bagian === '1' ? cerita.slice(0, tengah) : cerita.slice(tengah);
    model.judul = `${model.judul} · Part ${or.bagian}`;
  }

  for (const sl of daftarSlide) {
    const latar = baru();
    const ctxL = latar.getContext('2d');
    const isCta = sl.tipe === 'cta' && sl.mode !== 'adegan';
    const elemen = KTT.renderSlide(ctxL, { slide: sl, skrip, proyek, hanya: isCta ? null : [], tanpaEfek: true });
    const tanda = (proyek.tanda && proyek.tanda[sl.n]) || {};
    const ds = { n: sl.n, mulai, latar, lapisan: [], fokus: [], cta: isCta, guncang: null, beat: sl.beat };

    if (isCta) {
      ds.durasi = 3.2 / k;
      ds.lapisan = [];
    } else {
      // jadwal kemunculan
      const dialog = KTT.semuaDialog(sl);
      const narasiN = sl.panels.reduce((a, p) => a + p.narasi.length, 0);
      let c = cepat ? 0.25 + narasiN * 0.55 : 0.45 + narasiN * 0.8;
      const waktuBalon = dialog.map(d => {
        const t = c;
        c += cepat ? Math.min(1.9, 1.0 + 0.025 * (d.teks || '').length) : 1.2 + 0.06 * (d.teks || '').length;
        return t;
      });
      const punch = sl.beat === 'punchline' || sl.beat === 'twist';
      const tAkhirBalon = waktuBalon.length ? waktuBalon[waktuBalon.length - 1] : 0.4;
      const wadahProduk = [];
      sl.panels.forEach(p => { if (p.produk && p.produk.id) wadahProduk.push(p.produk.wadah || 'kartu_melayang'); });

      const durasi = cepat ? Math.max(1.6, c) + (sl.beat === 'punchline' ? 1.0 : 0.2) : Math.max(2.5, c) + (sl.beat === 'punchline' ? 1.5 : 0.35);
      ds.durasi = durasi / k;
      if (punch) ds.guncang = (tAkhirBalon + 0.1) / k;

      for (const e of elemen) {
        const kunci = e.kunci;
        let muncul = 0, jenis = 'pop';
        if (kunci === 'judul' || kunci === 'hook') { muncul = 0; jenis = 'jatuh'; }
        else if (kunci.startsWith('narasi')) { muncul = (0.2 + 0.8 * Number(kunci.split('-')[1])); jenis = 'geser'; }
        else if (kunci.startsWith('balon')) { muncul = waktuBalon[Number(kunci.split('-')[1])] || 0.4; }
        else if (kunci.startsWith('sfx')) { muncul = punch ? tAkhirBalon + 0.1 : 0.35; jenis = 'hentak'; }
        else if (kunci.startsWith('produk')) {
          const w = wadahProduk[Number(kunci.split('-')[1])] || 'kartu_melayang';
          muncul = w === 'gelembung_pikir' ? Math.max(0.3, (waktuBalon[0] || 0.4) + 0.2) : 0.3;
          jenis = w === 'sorotan' ? 'sorot' : w === 'kartu_melayang' ? 'mengambang' : 'pop';
        }
        // gambar lapisan, dipotong ke sekitar elemen (sorotan memenuhi layar)
        const penuh = jenis === 'sorot';
        const full = baru();
        KTT.renderSlide(full.getContext('2d'), { slide: sl, skrip, proyek, tanpaLatar: true, hanya: [kunci], tanpaEfek: true });
        let kotak = penuh ? { x: 0, y: 0, w: W, h: H } : {
          x: Math.max(0, Math.floor(e.r.x - PAD)), y: Math.max(0, Math.floor(e.r.y - PAD)),
          w: 0, h: 0
        };
        if (!penuh) {
          kotak.w = Math.min(W, Math.ceil(e.r.x + e.r.w + PAD)) - kotak.x;
          kotak.h = Math.min(H, Math.ceil(e.r.y + e.r.h + PAD)) - kotak.y;
        }
        const kc = document.createElement('canvas');
        kc.width = Math.max(1, kotak.w); kc.height = Math.max(1, kotak.h);
        kc.getContext('2d').drawImage(full, kotak.x, kotak.y, kotak.w, kotak.h, 0, 0, kotak.w, kotak.h);
        ds.lapisan.push({ kunci, r: e.r, kanvas: kc, kotak, muncul: muncul / k, jenis, panel: e.panel || 1 });

        // titik fokus kamera: wajah pembicara saat balonnya muncul
        if (kunci.startsWith('balon')) {
          const d = dialog[Number(kunci.split('-')[1])];
          const t = d && tanda[(e.panel === 2 && sl.tata === 2) ? d.alias + '#2' : d.alias];
          let f = null;
          if (t && t.wajah) f = { x: t.wajah.x + t.wajah.w / 2, y: t.wajah.y + t.wajah.h / 2 };
          else if (t && t.mulut) f = { x: t.mulut.x, y: t.mulut.y };
          if (f) ds.fokus.push({ t: muncul / k, ...f });
        }
      }
      const urut = kk => kk.startsWith('produk') ? -1 : kk.startsWith('narasi') ? 0 : kk.startsWith('balon') ? 1 : kk.startsWith('sfx') ? 2 : 3;
      ds.lapisan.sort((a, b) => urut(a.kunci) - urut(b.kunci));
      // slide 2 panel: panel aktif terang, panel lain diredupkan; panel 2 aktif saat elemennya mulai muncul
      if (sl.mode === 'adegan' && sl.tata === 2) {
        let p2 = ds.lapisan.filter(l => l.panel === 2 && l.kunci.startsWith('balon')).map(l => l.muncul);
        if (!p2.length) p2 = ds.lapisan.filter(l => l.panel === 2 && l.kunci.startsWith('narasi')).map(l => l.muncul + 0.6 / k);
        const pisah = KTT.posisiPisah(sl, proyek);
        ds.duaPanel = { y: pisah.y, tebal: pisah.tebal, mulai2: p2.length ? Math.max(0.3 / k, Math.min(...p2) - 0.25 / k) : ds.durasi * 0.5 };
        // narasi panel 2 baru muncul saat panel 2 aktif; SFX mengikuti panelnya
        ds.lapisan.forEach(l => {
          if (l.panel === 2 && l.kunci.startsWith('narasi')) l.muncul = Math.max(l.muncul, ds.duaPanel.mulai2 + 0.1 / k);
          if (l.panel === 2 && l.kunci.startsWith('sfx')) l.muncul = Math.max(l.muncul, ds.duaPanel.mulai2 + 0.15 / k);
        });
      }
    }
    model.slides.push(ds);
    mulai += ds.durasi;
  }
  // kartu penutup: pertanyaan tim (cepat / Part 2) atau "bersambung" (Part 1)
  if (cuplikan && model.slides.length) {
    // cuplikan pembuka: momen paling seru + hook Reels, lalu cerita dari awal, ditutup kartu ajakan
    const src = model.slides.find(x => x.beat === 'punchline') || model.slides.find(x => x.beat === 'twist') || model.slides[model.slides.length - 1];
    const dTeaser = 1.6 / k;
    model.slides.forEach(x => { x.mulai += dTeaser; });
    model.slides.unshift({ kartu: { jenis: 'hook', teks: or.hookReel || '', latar: src.latar }, mulai: 0, durasi: dTeaser, lapisan: [], fokus: [] });
    mulai += dTeaser;
    const ctaSl = skrip.slides.find(s => s.kataKunci) || skrip.slides.find(s => s.cta);
    const br = or.brief || {};
    const kk = br.kataKunci !== undefined ? (br.caraAjakan === 'dm' ? br.kataKunci : '') : (ctaSl && KTT.ctaKomen !== false ? ctaSl.kataKunci : '');
    model.slides.push({ kartu: { jenis: 'ajakan', kataKunci: kk, cta: br.cta || (ctaSl && ctaSl.cta) || '' }, mulai, durasi: 3.4 / k, lapisan: [], fokus: [] }); mulai += 3.4 / k;
    model.durasi = mulai;
    return model;
  }
  if (or.bagian === '1') {
    model.slides.push({ kartu: { jenis: 'bersambung' }, mulai, durasi: 2.4 / k, lapisan: [], fokus: [] }); mulai += 2.4 / k;
  } else if (cepat || or.bagian === '2') {
    const kar = KTT.timReel(skrip);
    const cta = skrip.slides.find(s => s.kataKunci);
    const adaProduk = (KTT.produkDipakai ? KTT.produkDipakai(skrip) : []).length > 0;
    model.slides.push({ kartu: { jenis: 'tim', a: kar[0], b: kar[1], kataKunci: cta && KTT.ctaKomen !== false ? cta.kataKunci : '', adaProduk }, mulai, durasi: 3.2 / k, lapisan: [], fokus: [] }); mulai += 3.2 / k;
  }
  model.durasi = mulai;
  return model;
};

/* ---------- menggambar satu frame ---------- */
KTT.gambarFrameReel = function (ctx, model, t) {
  const R = KTT.reelGaya, G = KTT.gaya, W = G.W, H = G.H;
  ctx.save();
  ctx.fillStyle = R.pita; ctx.fillRect(0, 0, R.W, R.H);

  // pita atas
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `76px ${G.fontJudul}`;
  ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = G.garis;
  ctx.strokeText(R.judulSeri, R.W / 2, 150);
  ctx.fillStyle = R.warnaSeri; ctx.fillText(R.judulSeri, R.W / 2, 150);
  if (model.judul) {
    ctx.font = `44px ${G.fontBalon}`;
    ctx.fillStyle = R.warnaEpisode;
    ctx.fillText(model.judul, R.W / 2, 226);
  }

  // slide aktif
  let ds = model.slides[model.slides.length - 1];
  for (const s of model.slides) { if (t < s.mulai + s.durasi) { ds = s; break; } }
  if (!ds) { ctx.restore(); return; }
  const tl = Math.max(0, t - ds.mulai);

  ctx.save();
  ctx.translate(0, R.atas);
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();

  if (ds.kartu) { KTT.gambarKartuReel(ctx, ds.kartu, tl); ctx.restore(); ctx.restore(); return; }
  if (ds.cta) {
    // slide CTA: masuk dengan sedikit pop
    const p = easeOutBack(klem(tl / 0.35, 0, 1));
    const s = 0.92 + 0.08 * p;
    ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2);
    ctx.globalAlpha = klem(tl / 0.15, 0, 1);
    ctx.drawImage(ds.latar, 0, 0);
    ctx.globalAlpha = 1;
    ctx.restore();
    ctx.save(); ctx.translate(0, R.atas); ctx.drawImage(model.overlayCta, 0, 0); ctx.restore();
    ctx.restore();
    return;
  }

  // kamera: zoom pelan, bergeser ke wajah pembicara terakhir
  let fx = W / 2, fy = H / 2;
  const fk = ds.fokus.filter(f => f.t <= tl);
  if (fk.length) {
    const akhir = fk[fk.length - 1];
    const sebelum = fk.length > 1 ? fk[fk.length - 2] : { x: W / 2, y: H / 2 };
    const p = easeOutCubic(klem((tl - akhir.t) / 0.5, 0, 1));
    fx = sebelum.x + (akhir.x - sebelum.x) * p;
    fy = sebelum.y + (akhir.y - sebelum.y) * p;
  }
  let skala = 1 + 0.045 * klem(tl / Math.max(ds.durasi, 0.1), 0, 1);
  let gx = 0, gy = 0;
  if (ds.guncang !== null && tl >= ds.guncang) {
    const u = tl - ds.guncang;
    skala += 0.07 * easeOutCubic(klem(u / 0.15, 0, 1));
    const amp = 16 * Math.max(0, 1 - u / 0.55);
    gx = Math.sin(u * 95) * amp; gy = Math.cos(u * 77) * amp;
  }
  // jaga agar elemen yang tampil tetap di dalam bingkai
  const panelKini = ds.duaPanel ? (tl >= ds.duaPanel.mulai2 ? 2 : 1) : 0;
  const tampil = ds.lapisan.filter(l => tl >= l.muncul && l.jenis !== 'sorot' && (!panelKini || l.panel === panelKini));
  if (tampil.length) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    tampil.forEach(l => { x0 = Math.min(x0, l.r.x); y0 = Math.min(y0, l.r.y); x1 = Math.max(x1, l.r.x + l.r.w); y1 = Math.max(y1, l.r.y + l.r.h); });
    const batas = [];
    if (x0 < fx) batas.push((fx - 8) / (fx - x0));
    if (x1 > fx) batas.push((W - 8 - fx) / (x1 - fx));
    if (y0 < fy) batas.push((fy - 8) / (fy - y0));
    if (y1 > fy) batas.push((H - 8 - fy) / (y1 - fy));
    const maks = Math.min(...batas.filter(v => v > 0), Infinity);
    if (isFinite(maks)) skala = Math.max(1, Math.min(skala, Math.max(1, maks)));
  }
  ctx.translate(fx + gx, fy + gy); ctx.scale(skala, skala); ctx.translate(-fx, -fy);
  if (gx || gy) { ctx.translate(W / 2, H / 2); ctx.scale(1.03, 1.03); ctx.translate(-W / 2, -H / 2); }

  ctx.drawImage(ds.latar, 0, 0);

  for (const l of ds.lapisan) {
    const u = tl - l.muncul;
    if (u < 0) continue;
    const cx = l.r.x + l.r.w / 2, cy = l.r.y + l.r.h / 2;
    ctx.save();
    if (l.jenis === 'pop' || l.jenis === 'mengambang') {
      const p = klem(u / 0.24, 0, 1);
      const s = 0.45 + 0.55 * easeOutBack(p);
      ctx.globalAlpha = klem(u / 0.08, 0, 1);
      let dy = 0;
      if (l.jenis === 'mengambang' && p >= 1) dy = Math.sin((u - 0.24) * Math.PI * 2 / 2.2) * 7;
      ctx.translate(cx, cy + dy); ctx.scale(s, s); ctx.translate(-cx, -cy);
    } else if (l.jenis === 'jatuh') {
      const p = easeOutBounce(klem(u / 0.7, 0, 1));
      ctx.translate(0, -(l.r.y + l.r.h + 40) * (1 - p));
    } else if (l.jenis === 'geser') {
      const p = easeOutCubic(klem(u / 0.3, 0, 1));
      ctx.globalAlpha = p; ctx.translate(-40 * (1 - p), 0);
    } else if (l.jenis === 'hentak') {
      const p = klem(u / 0.18, 0, 1);
      const s = 1.7 - 0.7 * easeOutCubic(p);
      ctx.globalAlpha = klem(u / 0.06, 0, 1);
      ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
    } else if (l.jenis === 'sorot') {
      ctx.globalAlpha = easeOutCubic(klem(u / 0.35, 0, 1));
    }
    ctx.drawImage(l.kanvas, l.kotak.x, l.kotak.y);
    ctx.restore();
  }
  if (ds.duaPanel) {
    // redupkan panel yang tidak aktif (transisi 0,35 dtk)
    const P = ds.duaPanel;
    const u = easeOutCubic(klem((tl - P.mulai2) / 0.35, 0, 1));
    const a1 = 0.5 * u, a2 = 0.5 * (1 - u);
    ctx.save(); ctx.fillStyle = 'rgba(30,18,26,1)';
    if (a1 > 0.01) { ctx.globalAlpha = a1; ctx.fillRect(-W, -H, W * 3, H + P.y - P.tebal / 2); }
    if (a2 > 0.01) { ctx.globalAlpha = a2; ctx.fillRect(-W, P.y + P.tebal / 2, W * 3, H * 2); }
    ctx.restore();
  }
  ctx.restore();

  // grain + tanda akun tidak ikut bergerak
  ctx.save(); ctx.translate(0, R.atas); ctx.drawImage(model.overlay, 0, 0); ctx.restore();
  ctx.restore();
};

/* ---------- ekspor MP4 (WebCodecs + mp4-muxer), cadangan WebM (MediaRecorder) ---------- */
KTT.bisaEksporMp4 = async function () {
  if (!window.VideoEncoder || !window.Mp4Muxer) return null;
  const R = KTT.reelGaya;
  for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028', 'avc1.640032']) {
    try {
      const cfg = { codec, width: R.W, height: R.H, bitrate: 8_000_000, framerate: R.fps };
      const s = await VideoEncoder.isConfigSupported(cfg);
      if (s.supported) return cfg;
    } catch (e) { /* coba berikutnya */ }
  }
  return null;
};

KTT.eksporReel = async function (model, onProgres, batal) {
  const R = KTT.reelGaya;
  const kanvas = document.createElement('canvas');
  kanvas.width = R.W; kanvas.height = R.H;
  const ctx = kanvas.getContext('2d');
  const total = Math.ceil(model.durasi * R.fps);
  const cfg = await KTT.bisaEksporMp4();

  if (cfg) {
    const muxer = new Mp4Muxer.Muxer({
      target: new Mp4Muxer.ArrayBufferTarget(),
      video: { codec: 'avc', width: R.W, height: R.H, frameRate: R.fps },
      fastStart: 'in-memory'
    });
    let galat = null;
    const enc = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: e => { galat = e; } });
    enc.configure({ ...cfg, avc: { format: 'avc' } });
    for (let i = 0; i < total; i++) {
      if (batal && batal()) { enc.close(); return null; }
      if (galat) throw galat;
      (model.gambar ? model.gambar(ctx, model, i / R.fps) : KTT.gambarFrameReel(ctx, model, i / R.fps));
      const vf = new VideoFrame(kanvas, { timestamp: Math.round(i * 1e6 / R.fps), duration: Math.round(1e6 / R.fps) });
      enc.encode(vf, { keyFrame: i % (R.fps * 2) === 0 });
      vf.close();
      if (enc.encodeQueueSize > 8) await new Promise(r => setTimeout(r, 0));
      if (i % 10 === 0) { onProgres && onProgres(i / total); await new Promise(r => setTimeout(r, 0)); }
    }
    await enc.flush();
    if (galat) throw galat;
    muxer.finalize();
    onProgres && onProgres(1);
    return { blob: new Blob([muxer.target.buffer], { type: 'video/mp4' }), ekstensi: 'mp4' };
  }

  // cadangan: rekam waktu nyata dengan MediaRecorder
  if (!window.MediaRecorder || !kanvas.captureStream) throw new Error('Browser ini tidak bisa membuat video. Pakai Chrome atau Edge terbaru di laptop.');
  const tipe = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm'].find(x => MediaRecorder.isTypeSupported(x)) || '';
  const stream = kanvas.captureStream(R.fps);
  const rec = new MediaRecorder(stream, { mimeType: tipe, videoBitsPerSecond: 8_000_000 });
  const potongan = [];
  rec.ondataavailable = e => { if (e.data.size) potongan.push(e.data); };
  const selesai = new Promise(r => { rec.onstop = r; });
  rec.start();
  const awal = performance.now();
  await new Promise(resolve => {
    const langkah = () => {
      const t = (performance.now() - awal) / 1000;
      if (t >= model.durasi || (batal && batal())) { resolve(); return; }
      (model.gambar ? model.gambar(ctx, model, t) : KTT.gambarFrameReel(ctx, model, t));
      onProgres && onProgres(t / model.durasi);
      requestAnimationFrame(langkah);
    };
    langkah();
  });
  rec.stop();
  await selesai;
  const mime = rec.mimeType || 'video/webm';
  return { blob: new Blob(potongan, { type: mime }), ekstensi: mime.includes('mp4') ? 'mp4' : 'webm' };
};

/* ---------- kartu penutup Reel ---------- */
KTT.warnaTokoh = { dodo: '#E9A137', tata: '#489496', pipit: '#9DB33A', pak_rt: '#FE9B48', bu_sigap: '#B75842', pak_irit: '#794A39', bu_tagih: '#8F5F9A', mbah_kapan: '#C9A46E', pak_dhani: '#2F4A7A' };
KTT.timReel = function (skrip) {
  const pem = KTT.katalog.pemeran, ids = Object.values(skrip.header.pemeran || {});
  const bicara = ids.filter(id => pem[id] && pem[id].bicara !== false && pem[id].tier !== 'figuran');
  const pilih = (bicara.length >= 2 ? bicara : ids).slice(0, 2);
  while (pilih.length < 2) pilih.push(pilih[0] === 'dodo' ? 'tata' : 'dodo');
  return pilih.map(id => ({ id, nama: (pem[id] && pem[id].nama) || id, warna: KTT.warnaTokoh[id] || '#489496' }));
};
KTT.gambarKartuReel = function (ctx, kartu, tl) {
  const G = KTT.gaya, W = G.W, H = G.H;
  const p = easeOutBack(klem(tl / 0.35, 0, 1));
  ctx.fillStyle = G.latarKertas || '#FBF3E6'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(0.9 + 0.1 * p, 0.9 + 0.1 * p); ctx.translate(-W / 2, -H / 2);
  ctx.globalAlpha = klem(tl / 0.15, 0, 1);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const judul = (t, y, u, isi) => { ctx.font = `${u}px ${G.fontJudul}`; ctx.lineWidth = u * 0.22; ctx.strokeStyle = G.garis; ctx.strokeText(t, W / 2, y); ctx.fillStyle = isi; ctx.fillText(t, W / 2, y); };
  const bungkus = (t, maks) => { const kata = String(t || '').split(/\s+/), baris = []; let b = ''; kata.forEach(k => { const c = b ? b + ' ' + k : k; if (ctx.measureText(c).width > maks && b) { baris.push(b); b = k; } else b = c; }); if (b) baris.push(b); return baris; };
  if (kartu.jenis === 'hook') {
    ctx.restore(); ctx.save();
    const z = 1.08 - 0.06 * klem(tl / 1.6, 0, 1);
    ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    if (kartu.latar) ctx.drawImage(kartu.latar, 0, 0);
    ctx.setTransform(ctx.getTransform()); ctx.restore(); ctx.save();
    ctx.fillStyle = 'rgba(30,18,26,0.55)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    let u = 104; ctx.font = `${u}px ${G.fontJudul}`; let br = bungkus(kartu.teks, W - 140);
    while (br.length > 4 && u > 64) { u -= 8; ctx.font = `${u}px ${G.fontJudul}`; br = bungkus(kartu.teks, W - 140); }
    const p2 = easeOutBack(klem(tl / 0.4, 0, 1)), y0 = H / 2 - (br.length - 1) * u * 0.6;
    ctx.translate(W / 2, H / 2); ctx.scale(0.85 + 0.15 * p2, 0.85 + 0.15 * p2); ctx.translate(-W / 2, -H / 2);
    br.forEach((b, i) => { ctx.lineWidth = u * 0.24; ctx.strokeStyle = G.garis; ctx.strokeText(b, W / 2, y0 + i * u * 1.2); ctx.fillStyle = G.judulIsi || '#FFE066'; ctx.fillText(b, W / 2, y0 + i * u * 1.2); });
    ctx.restore();
    return;
  }
  if (kartu.jenis === 'ajakan') {
    judul(kartu.kataKunci ? `KOMEN ${kartu.kataKunci}` : 'LINK DI BIO', H * 0.36, kartu.kataKunci && kartu.kataKunci.length > 8 ? 92 : 112, G.judulIsi || '#FFE066');
    ctx.font = `52px ${G.fontBalon}`; ctx.fillStyle = G.garis;
    bungkus(kartu.cta, W - 180).slice(0, 4).forEach((b, i) => ctx.fillText(b, W / 2, H * 0.52 + i * 66));
    ctx.font = `44px ${G.fontBalon}`; ctx.fillStyle = G.aksen || '#489496';
    ctx.fillText(kartu.kataKunci ? 'nanti aku kirim lewat DM ✨' : 'follow biar nggak ketinggalan ✨', W / 2, H * 0.8);
  } else if (kartu.jenis === 'bersambung') {
    judul('BERSAMBUNG...', H * 0.42, 110, G.judulIsi || '#FFE066');
    ctx.font = `52px ${G.fontBalon}`; ctx.fillStyle = G.garis; ctx.fillText('Lanjutannya di Part 2', W / 2, H * 0.56);
    ctx.fillText('(follow biar nggak ketinggalan)', W / 2, H * 0.62);
  } else {
    judul('KAMU TIM SIAPA?', H * 0.2, 100, G.judulIsi || '#FFE066');
    [kartu.a, kartu.b].forEach((t, i) => {
      const y = H * (0.38 + i * 0.2), lw = 700, lh = 150;
      const d = klem((tl - 0.25 - i * 0.2) / 0.3, 0, 1);
      ctx.save(); ctx.globalAlpha = d; ctx.translate(W / 2, y); ctx.scale(0.7 + 0.3 * easeOutBack(d), 0.7 + 0.3 * easeOutBack(d));
      ctx.beginPath(); ctx.roundRect(-lw / 2, -lh / 2, lw, lh, 40); ctx.fillStyle = t.warna; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = G.garis; ctx.stroke();
      ctx.font = `76px ${G.fontJudul}`; ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 12; ctx.strokeText(`TIM ${t.nama.toUpperCase()}`, 0, 4); ctx.fillText(`TIM ${t.nama.toUpperCase()}`, 0, 4);
      ctx.restore();
    });
    ctx.font = `60px ${G.fontJudul}`; ctx.fillStyle = G.garis; ctx.fillText('atau', W / 2, H * 0.48);
    ctx.font = `46px ${G.fontBalon}`; ctx.fillStyle = G.garis;
    ctx.fillText('Jawab di komentar!', W / 2, H * 0.72);
    if (kartu.adaProduk) { ctx.fillStyle = G.aksen || '#489496'; ctx.fillText(kartu.kataKunci ? `Link di bio, atau komen ${kartu.kataKunci}` : 'Link-nya ada di bio ✨', W / 2, H * 0.78); }
  }
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.85; ctx.font = `34px ${G.fontBalon}`; ctx.fillStyle = G.garis; ctx.textAlign = 'center';
  ctx.fillText(G.tandaAkun || '', W / 2, H - 60); ctx.restore();
};
