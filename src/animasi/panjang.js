/* 📺 Video panjang · menggabungkan satu musim menjadi SATU video YouTube landscape 1920x1080.
   Tiap gambar adegan 9:16 diletakkan di tengah di atas salinannya yang diperbesar dan dikaburkan.
   Ada narasi pembuka, jembatan antar-episode, dan penutup (suara dibuat di AI Studio seperti episode),
   daftar bab YouTube, thumbnail 16:9, dan teks unggah.
   Render dua tahap supaya tidak memenuhi memori:
   1) tiap bagian (pembuka, episode, jembatan, penutup) dirender sendiri ke folder kerja di laptop
      (seg-<id>.v.bin / .a.bin = potongan video/audio mentah, seg-<id>.json = indeks, ditulis paling akhir);
      bagian yang sudah selesai dan tidak berubah dilewati, jadi render bisa dihentikan dan dilanjutkan;
   2) "Satukan" menulis MP4 langsung ke file (tanpa menahan seluruh video di memori).
   Tempat untuk mode "cerita panjang baru" sudah disiapkan (MODE.cerita), belum dibangun. */
export function pasangPanjang(X) {
  const { $, el, btn, esc, slug, tgl, msg, salin, jsonDari, clamp, idb, unduh, W, H, SR, NOVEL, KITAB, SET, A } = X;
  const WL = 1920, HL = 1080, FPS = 30, EKOR_EP = .8, EKOR_NAR = .6, TUTUP_MIN = 20, VERSI = 1;
  const PW = W * HL / H, PX = (WL - PW) / 2, KANAN = PX + PW;
  const MODE = { kompilasi: 'Kompilasi satu musim (episode yang sudah ada)', cerita: 'Cerita panjang baru (segera)' };
  const SUB_L = { cx: WL / 2, y: HL * .86, uk: 56, maks: 1250, nama: 32 };
  let SEMUA = null, ST = null, MED = null, DIRH = null, musimNo = KITAB.aktif, sibuk = false, henti = false, prev = null, putar = null;
  const kunciST = X.kunci('c_panjang'), kunciMed = () => `cpv_${SR.id}_${musimNo}`;
  const tidur = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); }); // tidak diperlambat saat tab di belakang
  const jam = s => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), d = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${d}` : `${m}:${d}`; };
  const hitungKata = t => X.bersihTag(t || '').split(' ').filter(Boolean).length;
  const b64 = buf => { if (!buf) return ''; const u = buf instanceof ArrayBuffer ? new Uint8Array(buf) : new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength); let s = ''; for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); };
  const dariB64 = s => { if (!s) return undefined; const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
  const hash = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16) + '_' + s.length; };

  /* ---------- data ---------- */
  const stBaru = () => ({ mode: 'kompilasi', pilih: null, teks: { buka: '', tutup: '', jb: {} }, rencana: null, gambar: {}, musik: '', kualitas: 1, durasi: {} });
  async function muat() {
    SEMUA ||= (await idb(kunciST)) || {};
    ST = SEMUA[musimNo] ||= stBaru(); ST.teks ||= { buka: '', tutup: '', jb: {} }; ST.teks.jb ||= {}; ST.gambar ||= {}; ST.durasi ||= {}; ST.kualitas ??= 1;
    MED = (await idb(kunciMed())) || {}; MED.audio ||= {};
  }
  const simpanST = () => idb(kunciST, SEMUA), simpanMED = () => idb(kunciMed(), MED);
  const epsMusim = () => X.eps().filter(e => e.musim === musimNo).sort((a, b) => a.eps - b.eps);
  const epsPilih = () => { const s = epsMusim(); return ST.pilih ? s.filter(e => ST.pilih.includes(e.no)) : s.filter(e => e.naskah); };
  async function cekEp(e) {
    const m = await X.mediaEp(e), n = e.naskah?.adegan.length || 0, img = [...Array(n)].filter((_, i) => m.img?.[i]).length;
    const audio = !!(e.naskah && m.audio.length && X.cocokFile(e, m));
    return { m, n, img, audio, siap: !!e.naskah && audio };
  }
  function daftarSegmen(eps) {
    const s = [];
    if (ST.teks.buka.trim()) s.push({ id: 'buka', jenis: 'narasi', nama: 'Pembuka', teks: ST.teks.buka.trim() });
    eps.forEach((e, i) => {
      const jb = (ST.teks.jb[e.no] || '').trim();
      if (i > 0 && jb) s.push({ id: 'jb-' + e.no, jenis: 'narasi', nama: `Jembatan ke E${e.eps}`, teks: jb, ep: e });
      s.push({ id: 'ep-' + e.no, jenis: 'episode', nama: `E${e.eps} · ${e.judul}`, ep: e });
    });
    if (ST.teks.tutup.trim()) s.push({ id: 'tutup', jenis: 'narasi', nama: 'Penutup', teks: ST.teks.tutup.trim() });
    return s;
  }
  const narasiSemua = eps => [{ id: 'buka', nama: 'Pembuka', teks: ST.teks.buka }, ...eps.slice(1).map(e => ({ id: 'jb-' + e.no, nama: `Jembatan ke E${e.eps}`, teks: ST.teks.jb[e.no] || '', ep: e })), { id: 'tutup', nama: 'Penutup', teks: ST.teks.tutup }];
  function gambarDefault(id, eps) {
    if (id === 'tutup') { const e = eps[eps.length - 1]; return { no: e?.no, ai: Math.max(0, (e?.naskah?.adegan.length || 1) - 1) }; }
    if (id.startsWith('jb-')) return { no: +id.slice(3), ai: 0 };
    return { no: eps[0]?.no, ai: 0 };
  }
  const gambarSeg = (id, eps) => ST.gambar[id] || gambarDefault(id, eps);
  async function blobGambar(p) { const e = X.eps().find(x => x.no === p?.no); if (!e) return {}; const m = await X.mediaEp(e); return { img: m.img?.[p.ai] || null, fokus: m.fokus?.[p.ai] || null }; }
  const semu = seg => ({ no: 'pv_' + seg.id, musim: musimNo, eps: 0, judul: seg.nama, genre: 'komedi', musik: ST.musik || '', naskah: { adegan: [{ blok: [{ oleh: X.nar(), teks: seg.teks }], kamera: seg.id === 'tutup' ? 'tarik' : 'dorong', sfx: [], teks_layar: '', gambar: '' }] } });

  async function bahanSegmen(seg, eps) {
    if (seg.jenis === 'episode') {
      const e = seg.ep, c = await cekEp(e);
      if (!e.naskah) throw new Error(`E${e.eps}: naskah belum ada.`);
      if (!c.audio) throw new Error(`E${e.eps}: audio belum lengkap (cek tab 🎞️ Rakit).`);
      if (!c.m.waktu) { await X.selaraskan(e, c.m); await X.simpanMediaEp(e); }
      return X.buatR(e, c.m, { ekor: EKOR_EP });
    }
    const a = MED.audio[seg.id]; if (!a) throw new Error(`${seg.nama}: suara narasi belum diunggah.`);
    const g0 = await blobGambar(gambarSeg(seg.id, eps)), pe = semu(seg);
    const pm = { audio: [{ name: a.name, blob: a.blob }], img: { 0: g0.img || null }, fokus: { 0: g0.fokus || null }, acuan: {}, waktu: null };
    await X.selaraskan(pe, pm);
    const ekor = seg.id === 'tutup' ? Math.max(EKOR_NAR, TUTUP_MIN - pm.waktu.dur) : EKOR_NAR;
    return X.buatR(pe, pm, { ekor, musikSampaiAkhir: seg.id === 'tutup' });
  }
  async function tandaSeg(seg, eps) {
    const d = { VERSI, q: ST.kualitas, id: seg.id, teks: seg.teks || '', akun: SET.akun, seri: SR.nama, musik: [ST.musik, SET.musikId, SET.volMusik, SET.volSfx], logo: A.logo?.size || 0 };
    if (SET.gerakAktif === true) d.gerak = [SET.gerak, SET.mulut, SET.kedip, 1]; /* gerak mati: kunci sama seperti dulu */
    if (seg.jenis === 'episode') {
      const m = await X.mediaEp(seg.ep);
      Object.assign(d, { naskah: seg.ep.naskah, judul: seg.ep.judul, epMusik: seg.ep.musik, audio: m.audio.map(a => [a.name, a.blob?.size]), waktu: m.waktu, img: Object.entries(m.img || {}).map(([k, f]) => [k, f?.size || 0]), fokus: m.fokus, nomor: seg.ep.eps });
    } else {
      const a = MED.audio[seg.id], p = gambarSeg(seg.id, eps), g0 = await blobGambar(p);
      Object.assign(d, { audio: a && [a.name, a.blob?.size], gambar: [p, g0.img?.size || 0], epsAkhir: eps.map(e => e.eps) });
    }
    return hash(JSON.stringify(d));
  }
  function perkiraanDurasi(seg, c) {
    if (ST.durasi[seg.id]) return { d: ST.durasi[seg.id], pasti: true };
    if (seg.jenis === 'episode') return { d: (c?.m?.waktu?.dur ?? (hitungKata(X.semuaBlok(seg.ep).map(b => b.teks).join(' ')) / X.laju())) + EKOR_EP, pasti: false };
    const d = hitungKata(seg.teks) / X.laju() + EKOR_NAR;
    return { d: seg.id === 'tutup' ? Math.max(TUTUP_MIN, d) : d, pasti: false };
  }
  function babDari(segs, durs) {
    const bab = []; let t = 0, mulaiJb = null;
    segs.forEach((s, i) => {
      if (s.id === 'buka') bab.push({ t: 0, nama: 'Pembuka' });
      else if (s.id.startsWith('jb-')) mulaiJb = t;
      else if (s.jenis === 'episode') { bab.push({ t: mulaiJb ?? t, nama: `Episode ${s.ep.eps}: ${s.ep.judul}` }); mulaiJb = null; }
      else if (s.id === 'tutup') bab.push({ t, nama: 'Penutup' });
      t += durs[i];
    });
    for (let i = 0; i < bab.length - 1;) { if (bab[i + 1].t - bab[i].t < 10) { if (i === 0) { bab[1].t = 0; bab.splice(0, 1); } else bab.splice(i + 1, 1); } else i++; }
    if (bab.length && t - bab[bab.length - 1].t < 10 && bab.length > 1) bab.pop();
    if (bab[0]) bab[0].t = 0;
    return { bab, total: t };
  }

  /* ---------- menggambar satu bingkai 16:9 ---------- */
  function siapKanvas(q) {
    const L = document.createElement('canvas'); L.width = Math.round(WL * q); L.height = Math.round(HL * q);
    const qp = HL * q / H, P = document.createElement('canvas'); P.width = Math.round(W * qp); P.height = Math.round(H * qp);
    const B = document.createElement('canvas'); B.width = 192; B.height = 108;
    return { q, qp, L, lc: L.getContext('2d'), P, pc: P.getContext('2d'), B, bc: B.getContext('2d') };
  }
  function tepiBayang(c, x, arah) { const gr = c.createLinearGradient(x, 0, x + arah * 48, 0); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(Math.min(x, x + arah * 48), 0, 48, HL); }
  function kartuPanel(h, c, cx, y, baris, a) {
    if (a <= 0) return; c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.textBaseline = 'middle';
    let yy = y; for (const [teks, uk, warna] of baris) { c.font = `${uk}px "Lilita One"`; for (const b of h.bungkus(teks, PX - 90)) { h.teksTepi(b, cx, yy, uk, warna, '#2E1F28', uk * .2); yy += uk * 1.15; } yy += uk * .25; }
    c.restore();
  }
  function bingkai(K, r, seg, t, info) {
    X.gambar(t, { ctx: K.pc, q: K.qp, R: r, polos: true });
    const { lc: c, P, B, bc, q } = K, ch = P.width * 9 / 16;
    bc.setTransform(1, 0, 0, 1, 0, 0); bc.filter = 'blur(5px)'; bc.drawImage(P, 0, (P.height - ch) / 2, P.width, ch, -12, -8, 216, 124); bc.filter = 'none';
    c.setTransform(q, 0, 0, q, 0, 0); c.globalAlpha = 1; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'medium';
    c.drawImage(B, 0, 0, WL, HL); c.fillStyle = 'rgba(14,9,13,.5)'; c.fillRect(0, 0, WL, HL);
    tepiBayang(c, PX, -1); tepiBayang(c, KANAN, 1);
    c.drawImage(P, PX, 0, PW, HL);
    const gr = c.createLinearGradient(0, HL * .66, 0, HL); gr.addColorStop(0, 'rgba(14,9,13,0)'); gr.addColorStop(1, 'rgba(14,9,13,.6)'); c.fillStyle = gr; c.fillRect(0, HL * .66, WL, HL * .34);
    X.dengan(c, r, h => {
      const kiri = PX / 2, kanan = KANAN + PX / 2, masuk = clamp(t / .5, 0, 1);
      if (seg.id === 'buka') kartuPanel(h, c, kiri, 330, [[NOVEL ? '📖 ' + SR.nama : SR.nama, 84, '#FFE066'], [info.musim, 52, '#FFFFFF'], [`${info.jumlah} episode sekaligus`, 40, '#FFFFFF']], masuk);
      else if (seg.id.startsWith('jb-')) kartuPanel(h, c, kiri, 360, [['Selanjutnya', 44, '#FFFFFF'], [`EPISODE ${seg.ep.eps}`, 80, '#FFE066'], [seg.ep.judul, 48, '#FFFFFF']], masuk);
      else if (seg.jenis === 'episode') {
        const a = info.adaJembatan ? 0 : clamp(Math.min(t / .4, (6 - t) / .5), 0, 1);
        kartuPanel(h, c, kiri, 360, [[`EPISODE ${seg.ep.eps}`, 80, '#FFE066'], [seg.ep.judul, 48, '#FFFFFF']], a);
        const b = clamp((t - (info.adaJembatan ? 0 : 6)) / .5, 0, 1) * .85; c.save(); c.globalAlpha = b; c.textAlign = 'center'; c.textBaseline = 'middle'; h.teksTepi(`${X.kode(seg.ep)}`, kiri, 92, 40, '#FFE066', '#2E1F28', 9); c.restore();
      } else if (seg.id === 'tutup') {
        kartuPanel(h, c, kiri, 300, NOVEL ? [['Terima kasih sudah menonton!', 52, '#FFFFFF'], ['Baca lanjutannya di', 40, '#FFFFFF'], [X.ajakanBaca(), 48, '#FFE066'], ['link ada di deskripsi', 36, '#FFFFFF']] : [['Terima kasih sudah menonton!', 56, '#FFFFFF'], ['Ikuti terus ceritanya 🔔', 44, '#FFE066']], masuk);
        /* tempat elemen layar akhir YouTube: video terbaru (kanan) dan tombol subscribe (kiri bawah) */
        const a = clamp((t - .6) / .6, 0, 1); c.save(); c.globalAlpha = a; c.strokeStyle = '#FFE066'; c.lineWidth = 6; c.setLineDash([18, 12]);
        c.beginPath(); c.roundRect(kanan - 250, 380, 500, 282, 18); c.stroke(); c.setLineDash([]); c.textAlign = 'center'; c.textBaseline = 'middle';
        h.teksTepi('▶ Shorts terbaru', kanan, 330, 48, '#FFFFFF', '#2E1F28', 10); c.restore();
        c.save(); c.globalAlpha = a * .9; c.strokeStyle = '#FFFFFF'; c.lineWidth = 5; c.setLineDash([14, 10]); c.beginPath(); c.arc(kiri, 790, 92, 0, 7); c.stroke(); c.restore();
      }
      if (NOVEL && seg.id !== 'tutup') { c.save(); c.globalAlpha = .85; c.textAlign = 'center'; c.textBaseline = 'middle'; h.teksTepi(`📖 Lanjutannya di ${X.ajakanBaca()}`, kanan, 700, 30, '#FFFFFF', '#2E1F28', 7); c.restore(); }
      h.watermark(.75, KANAN + 56, 60, .9);
      h.subtitle(t, SUB_L);
    });
    c.globalAlpha = 1;
  }

  /* ---------- render tahap 1: per bagian ke folder kerja ---------- */
  /* folder kerja disimpan terpisah (cpv_dir_…) supaya izin bisa diminta lagi setelah halaman dibuka ulang */
  const kunciDir = () => `cpv_dir_${SR.id}_${musimNo}`;
  async function simpanDir(d) { DIRH = d; try { await idb(kunciDir(), d); } catch { } }
  async function folderKerja(minta) {
    let d = DIRH || await idb(kunciDir()).catch(() => null);
    if (d) { try { if ((await d.queryPermission({ mode: 'readwrite' })) !== 'granted' && (!minta || (await d.requestPermission({ mode: 'readwrite' })) !== 'granted')) d = minta ? null : d; } catch { d = null; } }
    if (!d && minta) { d = await showDirectoryPicker({ id: 'videoPanjang', mode: 'readwrite' }); await simpanDir(d); }
    DIRH = d; return d;
  }
  async function bacaJson(dir, nama) { try { return JSON.parse(await (await (await dir.getFileHandle(nama)).getFile()).text()); } catch { return null; } }
  async function pilihCodec(q) {
    const w = Math.round(WL * q), h = Math.round(HL * q);
    for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.640032', 'avc1.42e028']) { try { const c = { codec, width: w, height: h, bitrate: q >= 1 ? 10e6 : 6e6, framerate: FPS }; if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch { } }
    return null;
  }
  async function renderSegmen(dir, seg, eps, K, vcfg, info, lapor) {
    const r = await bahanSegmen(seg, eps), total = Math.round(r.dur * FPS);
    const wv = await (await dir.getFileHandle(`seg-${seg.id}.v.bin`, { create: true })).createWritable();
    const wa = await (await dir.getFileHandle(`seg-${seg.id}.a.bin`, { create: true })).createWritable();
    const sv = [], sa = []; let ov = 0, oa = 0, qv = Promise.resolve(), qa = Promise.resolve(), galat = null, dv = null, da = null;
    const ve = new VideoEncoder({ output: (ch, m) => { if (m?.decoderConfig && !dv) dv = m.decoderConfig; const b = new Uint8Array(ch.byteLength); ch.copyTo(b); sv.push([ov, b.length, ch.timestamp, ch.duration ?? Math.round(1e6 / FPS), ch.type === 'key' ? 1 : 0]); ov += b.length; qv = qv.then(() => wv.write(b)); }, error: e => galat = e });
    ve.configure({ ...vcfg, avc: { format: 'avc' } });
    const ae = new AudioEncoder({ output: (ch, m) => { if (m?.decoderConfig && !da) da = m.decoderConfig; const b = new Uint8Array(ch.byteLength); ch.copyTo(b); sa.push([oa, b.length, ch.timestamp, ch.duration ?? 0]); oa += b.length; qa = qa.then(() => wa.write(b)); }, error: e => galat = e });
    try {
      ae.configure({ codec: 'mp4a.40.2', sampleRate: 44100, numberOfChannels: 2, bitrate: 160000 });
      const L = r.buf.getChannelData(0), Rr = r.buf.getChannelData(1), N = 1024;
      for (let i = 0; i < r.buf.length; i += N) { const n = Math.min(N, r.buf.length - i), data = new Float32Array(n * 2); data.set(L.subarray(i, i + n), 0); data.set(Rr.subarray(i, i + n), n); const ad = new AudioData({ format: 'f32-planar', sampleRate: 44100, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / 44100 * 1e6), data }); ae.encode(ad); ad.close(); }
      for (let f = 0; f < total; f++) {
        if (henti) throw new Error('DIHENTIKAN'); if (galat) throw galat;
        bingkai(K, r, seg, f / FPS, info);
        const vf = new VideoFrame(K.L, { timestamp: Math.round(f * 1e6 / FPS), duration: Math.round(1e6 / FPS) }); ve.encode(vf, { keyFrame: f % 60 === 0 }); vf.close();
        if (f % 5 === 0) { lapor(f / total); while (ve.encodeQueueSize > 6) await tidur(); await tidur(); }
        if (f % 60 === 59) await qv;
      }
      await ve.flush(); await ae.flush(); if (galat) throw galat;
      await qv; await qa; await wv.close(); await wa.close();
    } catch (err) { try { await wv.abort(); } catch { } try { await wa.abort(); } catch { } throw err; }
    finally { try { ve.close(); } catch { } try { ae.close(); } catch { } }
    if (!dv?.description) throw new Error('Encoder video tidak memberi data konfigurasi (avcC). Coba Chrome terbaru.');
    return { versi: VERSI, id: seg.id, dur: total / FPS, durA: r.buf.length / 44100, w: K.L.width, h: K.L.height, fps: FPS, v: { codec: dv.codec || vcfg.codec, desc: b64(dv.description), sampel: sv }, a: { codec: da?.codec || 'mp4a.40.2', desc: b64(da?.description), sampel: sa } };
  }
  async function renderSemua() {
    if (!window.showDirectoryPicker || !window.VideoEncoder || !window.AudioEncoder || !window.Mp4Muxer) return alert('Render video panjang butuh Google Chrome (atau Edge) terbaru di laptop/komputer.');
    let dir; try { dir = await folderKerja(true); } catch { return; } if (!dir) return;
    const eps = epsPilih(), segs = daftarSegmen(eps), kurang = await cekKurang(eps, segs);
    if (kurang.length) return alert('Belum bisa dirender:\n- ' + kurang.join('\n- '));
    const vcfg = await pilihCodec(ST.kualitas); if (!vcfg) return alert('Browser ini tidak bisa membuat video H.264 di ukuran ini. Coba 720p.');
    sibuk = true; henti = false; tombolRender(); const K = siapKanvas(ST.kualitas), log = $('pvLog'), bar = $('pvBar'); log.textContent = '';
    let kunciLayar = null; try { kunciLayar = await navigator.wakeLock?.request('screen'); } catch { }
    const tulis = t => { log.textContent += t + '\n'; log.scrollTop = 1e9; };
    const durs = segs.map(s => perkiraanDurasi(s).d), tot = durs.reduce((a, b) => a + b, 0); let sudah = 0;
    try {
      for (const [i, seg] of segs.entries()) {
        if (seg.jenis === 'episode') { const m = await X.mediaEp(seg.ep); if (!m.waktu) { await X.selaraskan(seg.ep, m); await X.simpanMediaEp(seg.ep); } }
        const tanda = await tandaSeg(seg, eps), lama = await bacaJson(dir, `seg-${seg.id}.json`);
        if (lama?.tanda === tanda) { tulis(`✓ ${seg.nama}: sudah ada, dilewati`); ST.durasi[seg.id] = Math.max(lama.dur, lama.durA); sudah += durs[i]; continue; }
        tulis(`… ${seg.nama}: merender`); const t0 = performance.now();
        const info = { musim: KITAB.musim.find(m => m.no === musimNo)?.judul || 'Musim ' + musimNo, jumlah: eps.length, adaJembatan: segs[i - 1]?.id === 'jb-' + seg.ep?.no };
        const hasil = await renderSegmen(dir, seg, eps, K, vcfg, info, f => { bar.style.width = Math.round((sudah + durs[i] * f) / tot * 100) + '%'; msg(`Video panjang: ${seg.nama} ${Math.round(f * 100)}%`); });
        hasil.tanda = tanda;
        const wj = await (await dir.getFileHandle(`seg-${seg.id}.json`, { create: true })).createWritable(); await wj.write(JSON.stringify(hasil)); await wj.close();
        ST.durasi[seg.id] = Math.max(hasil.dur, hasil.durA); sudah += durs[i]; await simpanST();
        tulis(`✓ ${seg.nama}: ${hasil.dur.toFixed(1)} detik (${Math.round((performance.now() - t0) / 1000)} detik render)`);
      }
      bar.style.width = '100%'; tulis('Semua bagian selesai. Klik "2. Satukan jadi MP4".'); msg('Bagian video panjang selesai ✓');
    } catch (err) {
      if (err.message === 'DIHENTIKAN') { tulis('⏹ Dihentikan. Bagian yang sudah selesai tersimpan; klik Render lagi untuk melanjutkan.'); msg(''); }
      else { console.error(err); tulis('✕ Gagal: ' + (err.message || err)); msg('Render gagal: ' + (err.message || err)); }
    } finally { sibuk = false; henti = false; try { await kunciLayar?.release(); } catch { } await simpanST(); tombolRender(); babUI(); }
  }

  /* ---------- tahap 2: satukan ke satu MP4 (ditulis bertahap ke file) ---------- */
  function pembaca(file) {
    let a = 0, buf = null;
    return async (o, l) => { if (!buf || o < a || o + l > a + buf.length) { a = o; buf = new Uint8Array(await file.slice(o, o + Math.max(l, 8 << 20)).arrayBuffer()); } return buf.slice(o - a, o - a + l); };
  }
  async function satukan() {
    if (!window.showSaveFilePicker || !window.Mp4Muxer) return alert('Butuh Google Chrome (atau Edge) terbaru di laptop/komputer.');
    let dir; try { dir = await folderKerja(true); } catch { return; } if (!dir) return;
    const eps = epsPilih(), segs = daftarSegmen(eps), info = [], basi = [];
    for (const s of segs) { const j = await bacaJson(dir, `seg-${s.id}.json`); if (!j || j.tanda !== await tandaSeg(s, eps)) basi.push(s.nama); else info.push(j); }
    if (basi.length) return alert('Bagian ini belum dirender atau sudah berubah sejak dirender. Klik "1. Render bagian" dulu:\n- ' + basi.join('\n- '));
    const beda = info.filter(j => j.v.desc !== info[0].v.desc || j.w !== info[0].w);
    if (beda.length) return alert(`Bagian ${beda.map(j => j.id).join(', ')} dirender dengan pengaturan berbeda. Hapus file seg-… bagian itu di folder kerja, lalu render lagi.`);
    let fh; try { fh = await showSaveFilePicker({ suggestedName: `${slug(SR.nama).replace(/_/g, '-')}-musim-${musimNo}-full.mp4`, types: [{ description: 'Video MP4', accept: { 'video/mp4': ['.mp4'] } }] }); } catch { return; }
    const st = await fh.createWritable(), bar = $('pvBar'), log = $('pvLog');
    sibuk = true; tombolRender();
    try {
      const mux = new Mp4Muxer.Muxer({ target: new Mp4Muxer.FileSystemWritableFileStreamTarget(st, { chunkSize: 16 << 20 }), video: { codec: 'avc', width: info[0].w, height: info[0].h, frameRate: FPS }, audio: { codec: 'aac', numberOfChannels: 2, sampleRate: 44100 }, fastStart: false, firstTimestampBehavior: 'cross-track-offset' });
      let off = 0, pv = true, pa = true, lastA = -1, n = 0; const semua = info.reduce((s, j) => s + j.v.sampel.length + j.a.sampel.length, 0);
      for (const j of info) {
        const bv = pembaca(await (await dir.getFileHandle(`seg-${j.id}.v.bin`)).getFile()), ba = pembaca(await (await dir.getFileHandle(`seg-${j.id}.a.bin`)).getFile());
        const V = j.v.sampel, Au = j.a.sampel; let i = 0, k = 0;
        while (i < V.length || k < Au.length) {
          if (k >= Au.length || (i < V.length && V[i][2] <= Au[k][2])) {
            const [o, l, ts, d, key] = V[i++]; mux.addVideoChunkRaw(await bv(o, l), key ? 'key' : 'delta', off + ts, d, pv ? { decoderConfig: { codec: j.v.codec, codedWidth: j.w, codedHeight: j.h, description: dariB64(j.v.desc) } } : undefined); pv = false;
          } else {
            const [o, l, ts, d] = Au[k++], t = off + ts; if (t <= lastA) continue; lastA = t;
            mux.addAudioChunkRaw(await ba(o, l), 'key', t, d, pa ? { decoderConfig: { codec: j.a.codec, numberOfChannels: 2, sampleRate: 44100, description: dariB64(j.a.desc) } } : undefined); pa = false;
          }
          if (++n % 400 === 0) { bar.style.width = Math.round(n / semua * 100) + '%'; msg(`Menyatukan ${Math.round(n / semua * 100)}%`); await tidur(); }
        }
        off += Math.round(Math.max(j.dur, j.durA) * 1e6);
      }
      mux.finalize(); await st.close(); bar.style.width = '100%';
      log.textContent += `✓ MP4 tersimpan: ${fh.name} (${jam(off / 1e6)})\n`; msg('Video panjang selesai ✓'); ST.selesai = tgl(); await simpanST();
    } catch (err) { console.error(err); try { await st.abort(); } catch { } msg('Gagal menyatukan: ' + (err.message || err)); log.textContent += '✕ ' + (err.message || err) + '\n'; }
    finally { sibuk = false; tombolRender(); }
  }
  async function cekKurang(eps, segs) {
    const out = []; if (!eps.length) out.push('Belum ada episode yang dipilih.');
    for (const e of eps) { const c = await cekEp(e); if (!e.naskah) out.push(`E${e.eps}: naskah belum ada`); else if (!c.audio) out.push(`E${e.eps}: audio belum lengkap`); }
    for (const s of segs) if (s.jenis === 'narasi' && !MED.audio[s.id]) out.push(`${s.nama}: suara narasi belum diunggah`);
    return out;
  }

  /* ---------- perintah AI untuk narasi ---------- */
  const potong = (t, n) => { t = X.bersihTag(t || ''); return t.length > n ? t.slice(0, n) + '…' : t; };
  function perintahNarasi(eps) {
    const m = KITAB.musim.find(x => x.no === musimNo) || {}, b = e => X.semuaBlok(e);
    return `Aku menggabungkan Musim ${musimNo}${m.judul ? ` "${m.judul}"` : ''} serial "${SR.nama}" (${eps.length} episode YouTube Shorts) menjadi SATU video panjang YouTube 16:9. Tulis narasi penghubung yang dibacakan ${X.tokohNama(X.nar())} (narator serial) dengan gaya bicaranya sendiri.

KITAB SERI
${X.teksKitab()}

EPISODE YANG DIGABUNG (urut):
${eps.map(e => `E${e.eps} "${e.judul}": ${e.ringkasan || ''}\n   Kalimat awal: ${potong(b(e)[0]?.teks, 160)}\n   Kalimat akhir: ${potong(b(e).slice(-1)[0]?.teks, 160)}`).join('\n')}

TULIS
1. pembuka (35–55 kata, ±15–22 detik): satu kalimat kait di awal yang bikin penasaran, perkenalan singkat dunia dan tokoh untuk penonton baru, lalu janji isi video (${eps.length} episode sekaligus). Jangan bocorkan punchline atau akhir.
2. jembatan untuk ${eps.slice(1).map(e => 'E' + e.eps).join(', ') || '(tidak ada)'} (12–25 kata, ±5–9 detik): sambungkan dari kejadian episode sebelumnya ke episode berikutnya, boleh lucu, jangan membacakan judul secara kaku, jangan bocorkan isi episode berikutnya.
3. penutup (40–60 kata): rangkum benang merah musim tanpa membocorkan ${NOVEL ? 'akhir novel atau RAHASIA di SUMBER NOVEL' : 'hal yang belum terjadi'}, ajak menonton Shorts terbaru di kanal ini dan subscribe${NOVEL ? `, lalu ajak membaca lanjutannya di ${X.ajakanBaca()} (sebut "link ada di deskripsi")` : ''}. Penutup dibacakan saat layar akhir YouTube tampil.
4. judul_video (maksimal 70 karakter, memuat "${SR.nama}" dan kata "FULL" atau "Musim ${musimNo}"), judul_thumbnail (2–5 kata yang besar dan memancing), deskripsi (2–3 kalimat untuk YouTube, tanpa tautan), tag (8–12 kata kunci YouTube tanpa tanda #).

ATURAN
- Bahasa Indonesia sehari-hari, kalimat pendek, nada sama dengan serial.
- Tag ekspresi opsional, maksimal 1 per bagian, hanya dari daftar ini dan ditulis dalam kurung sudut: ${X.daftarTag().map(t => '<' + t + '>').join(' ')}.
- PAGAR: ${KITAB.pagar}
- Jawab HANYA JSON:
{"judul_video":"","judul_thumbnail":"","pembuka":"","jembatan":[{"eps":2,"teks":""}],"penutup":"","deskripsi":"","tag":[""]}`;
  }
  const GAYA_NARASI = { buka: 'membuka cerita dengan semangat, seperti menyambut penonton', jb: 'santai menyambung cerita, seperti berbisik "eh, lanjut ya"', tutup: 'hangat dan akrab, menutup cerita lalu mengajak penonton' };
  const gayaNarasi = id => { const t = KITAB.tokoh[X.nar()] || {}, ttk = s => String(s || '').trim().replace(/[.\s]+$/, ''); return `${ttk(t.gaya)}. ${ttk(KITAB.tempo)}. Nada: ${GAYA_NARASI[id.startsWith('jb-') ? 'jb' : id]}.`; };

  /* ---------- tampilan ---------- */
  const kartu = (par, judul) => { const k = el('div', { className: 'kartu' }, par); if (judul) el('b', { textContent: judul }, k); return k; };
  function tombolRender() { const a = $('pvRender'), b = $('pvHenti'), c = $('pvSatu'); if (!a) return; a.disabled = c.disabled = sibuk; b.style.display = sibuk ? '' : 'none'; }
  async function babUI() {
    const w = $('pvBab'); if (!w) return; w.textContent = '';
    const eps = epsPilih(), segs = daftarSegmen(eps), durs = [], tb = el('table', { className: 'waktu' }, w);
    for (const s of segs) {
      const c = s.jenis === 'episode' ? await cekEp(s.ep) : null, p = perkiraanDurasi(s, c); durs.push(p.d);
      const r = el('tr', {}, tb); el('td', { textContent: s.nama }, r); el('td', { textContent: (p.pasti ? '' : '≈ ') + jam(p.d) }, r);
    }
    const { bab, total } = babDari(segs, durs), teks = bab.map(b => `${jam(b.t)} ${b.nama}`).join('\n');
    el('p', { className: 'ket', innerHTML: `Total ${durs.every((_, i) => ST.durasi[segs[i].id]) ? '' : '≈ '}<b>${jam(total)}</b>. Bab YouTube butuh minimal 3 bab dan tiap bab minimal 10 detik; bab yang terlalu pendek otomatis digabung. Angka bertanda ≈ adalah perkiraan; jadi pasti setelah render.` }, w);
    const ta = el('textarea', { rows: Math.min(14, bab.length + 1), value: teks, readOnly: true }, w); btn('📋 Salin daftar bab', () => salin(ta.value), el('div', { className: 'bar' }, w), 'kecil');
    if (bab.length < 3) el('p', { className: 'err', textContent: 'Kurang dari 3 bab: YouTube tidak akan menampilkan bab.' }, w);
    return { bab, total };
  }
  async function pilihanGambar(sel, nilai) {
    for (const e of epsPilih()) { const m = await X.mediaEp(e); (e.naskah?.adegan || []).forEach((_, i) => { if (m.img?.[i]) el('option', { value: `${e.no}:${i}`, textContent: `E${e.eps} · adegan ${i + 1}` }, sel); }); }
    if (nilai) sel.value = `${nilai.no}:${nilai.ai}`;
  }

  async function tampil() {
    await muat(); const w = $('panjangIsi'); w.textContent = '';
    if (sibuk) { el('p', { className: 'ket', textContent: 'Sedang merender… biarkan tab ini terbuka.' }, w); }
    /* mode & musim */
    const k0 = kartu(w), b0 = el('div', { className: 'bar' }, k0);
    const ms = el('select', {}, el('label', { textContent: 'Jenis video ' }, b0)); Object.entries(MODE).forEach(([v, t]) => el('option', { value: v, textContent: t, disabled: v !== 'kompilasi' }, ms)); ms.value = 'kompilasi';
    const mu = el('select', {}, el('label', { textContent: ' Musim ' }, b0)); KITAB.musim.forEach(m => el('option', { value: m.no, textContent: m.judul || 'Musim ' + m.no }, mu)); mu.value = musimNo;
    mu.onchange = async () => { if (sibuk) { mu.value = musimNo; return; } musimNo = +mu.value; prev = null; DIRH = null; await tampil(); };
    el('p', { className: 'ket', innerHTML: `Hasil: satu video YouTube <b>16:9 (1920×1080)</b>; tiap gambar 9:16 di tengah dengan sisi kiri–kanan kabur. Render di <b>Google Chrome di laptop</b>, dengan folder kerja di laptop (bisa dihentikan dan dilanjutkan). "Cerita panjang baru" (satu cerita berbeda) akan menyusul di menu ini.` }, k0);

    /* 1. episode */
    const eps = epsMusim(), k1 = kartu(w, '1. Episode yang digabung');
    if (!eps.length) el('p', { className: 'ket', textContent: 'Belum ada episode di musim ini.' }, k1);
    const tb = el('table', { className: 'waktu' }, k1), pil = new Set(epsPilih().map(e => e.no));
    for (const e of eps) {
      const c = await cekEp(e), r = el('tr', {}, tb), cb = el('input', { type: 'checkbox', checked: pil.has(e.no), disabled: !e.naskah }, el('td', {}, r));
      cb.onchange = async () => { cb.checked ? pil.add(e.no) : pil.delete(e.no); ST.pilih = eps.filter(x => pil.has(x.no)).map(x => x.no); await simpanST(); prev = null; tampil(); };
      el('td', { innerHTML: `<b>${X.kode(e)}</b> ${esc(e.judul)}` }, r);
      el('td', { className: 'ket', innerHTML: !e.naskah ? '✕ naskah belum ada' : [c.audio ? '✓ audio' : '<span class="err">✕ audio</span>', `${c.img === c.n ? '✓' : '⚠'} gambar ${c.img}/${c.n}`, c.m.waktu ? '✓ selaras' : 'selaras otomatis saat render', e.status === 'terbit' ? 'terbit' : ''].filter(Boolean).join(' · ') }, r);
    }
    const ep2 = epsPilih();

    /* 2. narasi */
    const k2 = kartu(w, '2. Narasi pembuka, jembatan, dan penutup');
    el('p', { className: 'ket', textContent: `Dibacakan ${X.tokohNama(X.nar())}. Salin perintah, tempel di Gemini atau ChatGPT, lalu tempel jawabannya. Teks bisa diubah langsung di kotaknya. Kosongkan kotak jembatan bila tidak perlu.` }, k2);
    const b2 = el('div', { className: 'bar' }, k2), inf2 = el('span', { className: 'ket' });
    btn('Salin perintah narasi', () => ep2.length ? salin(perintahNarasi(ep2), inf2) : alert('Pilih episode dulu.'), b2, 'utama'); b2.append(inf2);
    const tj = el('textarea', { rows: 4, placeholder: 'Tempel jawaban AI (JSON) di sini' }, k2);
    btn('Pakai jawaban', async () => {
      try {
        const d = jsonDari(tj.value); ST.rencana = { judul_video: String(d.judul_video || ''), judul_thumbnail: String(d.judul_thumbnail || ''), deskripsi: String(d.deskripsi || ''), tag: (Array.isArray(d.tag) ? d.tag : []).map(String) };
        if (d.pembuka) ST.teks.buka = String(d.pembuka); if (d.penutup) ST.teks.tutup = String(d.penutup);
        for (const j of d.jembatan || []) { const e = ep2.find(x => x.eps === +j.eps); if (e && j.teks) ST.teks.jb[e.no] = String(j.teks); }
        await simpanST(); tampil();
      } catch (err) { alert('Jawaban tidak terbaca sebagai JSON: ' + err.message); }
    }, el('div', { className: 'bar' }, k2));
    for (const n of narasiSemua(ep2)) {
      const d = el('div', { className: 'blokAI' }, k2), h = el('div', { className: 'bar' }, d); h.style.margin = '0';
      el('b', { textContent: n.nama }, h); const ket = el('span', { className: 'ket' }, h);
      const ta = el('textarea', { rows: n.id.startsWith('jb-') ? 2 : 3, value: n.teks }, d);
      const hitung = () => { const k = hitungKata(ta.value); ket.textContent = k ? `${k} kata · ±${Math.round(k / X.laju())} detik` : 'kosong (dilewati)'; };
      hitung(); ta.oninput = hitung;
      ta.onchange = async () => { if (n.id === 'buka') ST.teks.buka = ta.value; else if (n.id === 'tutup') ST.teks.tutup = ta.value; else ST.teks.jb[n.ep.no] = ta.value; await simpanST(); tampil(); };
    }

    /* 3. suara narasi */
    const segs = daftarSegmen(ep2), nar = segs.filter(s => s.jenis === 'narasi'), k3 = kartu(w, '3. Suara narasi (AI Studio)');
    if (!nar.length) el('p', { className: 'ket', textContent: 'Isi teks narasi dulu.' }, k3);
    else {
      const t = KITAB.tokoh[X.nar()] || {};
      el('p', { className: 'ket', innerHTML: `Di AI Studio (Playground → model TTS → Create new dialog): Speaker 1 = suara <b>${esc(t.suara || '(isi di Kitab)')}</b>, Filler words mati, satu blok saja. Untuk tiap bagian: tempel Style dan Teks, Run, unduh, lalu unggah di sini.` }, k3);
      for (const s of nar) {
        const d = el('div', { className: 'blokAI' + (MED.audio[s.id] ? ' selesai' : '') }, k3), h = el('div', { className: 'bar' }, d); h.style.margin = '0';
        el('b', { textContent: s.nama }, h);
        const gaya = gayaNarasi(s.id), r1 = el('div', { className: 'baris' }, d); el('b', { textContent: 'Style' }, r1); el('div', { className: 'isi', textContent: gaya }, r1); btn('📋', () => salin(gaya), r1, 'kecil');
        const r2 = el('div', { className: 'baris' }, d); el('b', { textContent: 'Teks' }, r2); el('div', { className: 'isi', textContent: s.teks }, r2); btn('📋', () => salin(s.teks), r2, 'kecil');
        const b3 = el('div', { className: 'bar' }, d), a = MED.audio[s.id];
        if (a) { el('span', { textContent: '✓ ' + a.name }, b3); btn('▶', () => new Audio(URL.createObjectURL(a.blob)).play(), b3, 'kecil'); btn('✕', async () => { delete MED.audio[s.id]; await simpanMED(); tampil(); }, b3, 'kecil'); if (a.teks !== s.teks) el('span', { className: 'err', textContent: ' Teks sudah diubah sejak suara ini diunggah; buat ulang suaranya bila perlu.' }, b3); }
        const up = el('input', { type: 'file', accept: 'audio/*' }, el('label', { textContent: a ? ' Ganti ' : 'Unggah suara ' }, b3));
        up.onchange = async () => { const f = up.files[0]; if (!f) return; MED.audio[s.id] = { name: f.name, blob: f, teks: s.teks }; await simpanMED(); prev = null; tampil(); };
      }
    }

    /* 4. gambar & musik */
    const k4 = kartu(w, '4. Gambar narasi dan musik');
    for (const n of nar) {
      const b = el('div', { className: 'bar' }, k4); el('span', { textContent: n.nama + ': ' }, b); const sel = el('select', {}, b);
      await pilihanGambar(sel, gambarSeg(n.id, ep2)); sel.onchange = async () => { const [no, ai] = sel.value.split(':').map(Number); ST.gambar[n.id] = { no, ai }; await simpanST(); prev = null; };
    }
    const bm = el('div', { className: 'bar' }, k4), sm = el('select', {}, el('label', { textContent: 'Musik latar narasi ' }, bm));
    el('option', { value: '', textContent: `Musik bawaan (${X.musikById(SET.musikId)?.name || 'tidak ada'})` }, sm); el('option', { value: 'tanpa', textContent: 'Tanpa musik' }, sm); A.music.forEach(m => el('option', { value: m.id, textContent: m.name }, sm));
    sm.value = ST.musik || ''; sm.onchange = async () => { ST.musik = sm.value; await simpanST(); prev = null; };
    el('p', { className: 'ket', textContent: 'Episode tetap memakai musiknya masing-masing seperti di Shorts.' }, k4);

    /* 5. durasi & bab */
    const k5 = kartu(w, '5. Durasi dan bab YouTube'); el('div', { id: 'pvBab' }, k5);

    /* 6. pratinjau */
    const k6 = kartu(w, '6. Pratinjau'), b6 = el('div', { className: 'bar' }, k6), ss = el('select', {}, b6);
    segs.forEach(s => el('option', { value: s.id, textContent: s.nama }, ss));
    const cvP = el('canvas', { width: 960, height: 540, style: 'width:100%;max-width:960px;background:#000;border-radius:8px;display:block' }, k6);
    const b6b = el('div', { className: 'bar' }, k6), tPlay = btn('▶ Putar', () => mainkan(), b6b), rg = el('input', { type: 'range', min: 0, step: .01, value: 0, style: 'flex:1' }, b6b), tv = el('span', { className: 'ket' }, b6b);
    const KP = siapKanvas(.5); KP.L = cvP; KP.lc = cvP.getContext('2d');
    const lihat = t => { if (!prev) return; rg.value = t; tv.textContent = t.toFixed(1) + ' s'; bingkai(KP, prev.r, prev.seg, t, prev.info); };
    const berhentiP = () => { if (putar) { putar.src.stop(); putar.ac.close(); putar = null; } tPlay.textContent = '▶ Putar'; };
    async function siapP() {
      const s = segs.find(x => x.id === ss.value); if (!s) return; berhentiP(); msg('Menyiapkan pratinjau…');
      try { const i = segs.indexOf(s); prev = { seg: s, r: await bahanSegmen(s, ep2), info: { musim: KITAB.musim.find(m => m.no === musimNo)?.judul || 'Musim ' + musimNo, jumlah: ep2.length, adaJembatan: segs[i - 1]?.id === 'jb-' + s.ep?.no } }; rg.max = prev.r.dur; msg(''); lihat(s.jenis === 'episode' ? 1 : .8); }
      catch (err) { msg(err.message || String(err)); }
    }
    async function mainkan() {
      if (putar) return berhentiP(); if (!prev || prev.seg.id !== ss.value) await siapP(); if (!prev) return;
      const ac = new AudioContext(), src = ac.createBufferSource(), dari = +rg.value >= prev.r.dur - .1 ? 0 : +rg.value; src.buffer = prev.r.buf; src.connect(ac.destination); src.start(0, dari);
      const t0 = ac.currentTime - dari; putar = { ac, src }; tPlay.textContent = '⏸ Berhenti'; src.onended = () => berhentiP();
      const step = () => { if (!putar) return; lihat(Math.min(ac.currentTime - t0, prev.r.dur)); requestAnimationFrame(step); }; step();
    }
    btn('Siapkan pratinjau', siapP, b6); ss.onchange = () => { berhentiP(); prev = null; }; rg.oninput = () => lihat(+rg.value);

    /* 7. render */
    const k7 = kartu(w, '7. Render');
    el('p', { className: 'ket', innerHTML: 'Pakai <b>Chrome di laptop</b>, colokkan charger, dan biarkan tab ini terbuka. Tahap 1 merender tiap bagian ke <b>folder kerja</b> (pilih folder kosong, mis. "Video panjang Musim 1"); bagian yang sudah selesai dan tidak berubah dilewati, jadi aman dihentikan dan dilanjutkan. Tahap 2 menyatukan semuanya menjadi satu MP4.' }, k7);
    const b7 = el('div', { className: 'bar' }, k7), kq = el('select', {}, el('label', { textContent: 'Kualitas ' }, b7));
    el('option', { value: 1, textContent: '1080p (disarankan)' }, kq); el('option', { value: .6667, textContent: '720p (lebih cepat)' }, kq); kq.value = ST.kualitas; kq.onchange = async () => { ST.kualitas = +kq.value; await simpanST(); };
    const d = window.showDirectoryPicker ? await folderKerja(false).catch(() => null) : null;
    btn(d ? `📁 Folder: ${d.name} (ganti)` : '📁 Pilih folder kerja', async () => { try { await simpanDir(await showDirectoryPicker({ id: 'videoPanjang', mode: 'readwrite' })); tampil(); } catch { } }, b7, 'kecil');
    const b7b = el('div', { className: 'bar' }, k7);
    el('button', { id: 'pvRender', className: 'utama', textContent: '1. Render bagian', onclick: renderSemua }, b7b);
    el('button', { id: 'pvHenti', textContent: '⏹ Berhenti', onclick: () => { henti = true; } }, b7b);
    el('button', { id: 'pvSatu', className: 'utama', textContent: '2. Satukan jadi MP4', onclick: satukan }, b7b);
    el('div', { className: 'progres', style: 'flex:1' }, b7b).append(el('i', { id: 'pvBar' }));
    el('pre', { id: 'pvLog', style: 'max-height:180px;overflow:auto;background:#FBF6F1;padding:8px;border-radius:8px;font-size:13px;white-space:pre-wrap' }, k7);
    tombolRender();

    /* 8. thumbnail */
    const k8 = kartu(w, '8. Thumbnail 16:9'), b8 = el('div', { className: 'bar' }, k8), st8 = el('select', {}, el('label', { textContent: 'Gambar ' }, b8));
    await pilihanGambar(st8, ST.gambar.thumb || gambarDefault('buka', ep2)); st8.onchange = async () => { const [no, ai] = st8.value.split(':').map(Number); ST.gambar.thumb = { no, ai }; await simpanST(); gambarThumb(cvT); };
    const jt = el('input', { value: ST.rencana?.judul_thumbnail || '', placeholder: 'Teks besar thumbnail (2–5 kata)', style: 'flex:1;min-width:220px' }, b8);
    jt.onchange = async () => { (ST.rencana ||= {}).judul_thumbnail = jt.value; await simpanST(); gambarThumb(cvT); };
    const cvT = el('canvas', { width: 1280, height: 720, style: 'width:100%;max-width:640px;border-radius:8px;display:block' }, k8);
    btn('Unduh thumbnail (PNG)', async () => { await gambarThumb(cvT); unduh(await new Promise(r => cvT.toBlob(r, 'image/png')), `thumbnail_${slug(SR.nama)}_musim-${musimNo}.png`); }, el('div', { className: 'bar' }, k8));
    gambarThumb(cvT);

    /* 9. paket unggah */
    const k9 = kartu(w, '9. Paket unggah YouTube'), bb = await babUI();
    paketUI(k9, ep2, bb);
  }

  async function gambarThumb(c) {
    const g = c.getContext('2d'), p = ST.gambar.thumb || gambarDefault('buka', epsPilih()), { img } = await blobGambar(p);
    await document.fonts.load('80px "Lilita One"');
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#2A1D24'; g.fillRect(0, 0, 1280, 720);
    if (img) {
      const b = await createImageBitmap(img), s = Math.max(1280 / b.width, 720 / b.height);
      g.save(); g.filter = 'blur(22px)'; g.drawImage(b, (1280 - b.width * s) / 2 - 40, (720 - b.height * s) / 2 - 40, b.width * s + 80, b.height * s + 80); g.restore();
      g.fillStyle = 'rgba(14,9,13,.45)'; g.fillRect(0, 0, 1280, 720);
      const h = 680, wv = b.width * h / b.height; g.save(); g.translate(1280 - wv / 2 - 70, 360); g.rotate(.035); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30;
      g.fillStyle = '#fff'; g.fillRect(-wv / 2 - 10, -h / 2 - 10, wv + 20, h + 20); g.shadowBlur = 0; g.drawImage(b, -wv / 2, -h / 2, wv, h); g.restore();
    }
    X.dengan(g, null, h => {
      g.textAlign = 'left'; g.textBaseline = 'middle';
      const lencana = NOVEL ? `FULL · MUSIM ${musimNo}` : `MUSIM ${musimNo} · FULL`; g.font = '44px "Lilita One"'; const lw = g.measureText(lencana).width + 44;
      g.fillStyle = '#E0405A'; g.beginPath(); g.roundRect(48, 44, lw, 70, 16); g.fill(); g.fillStyle = '#fff'; g.fillText(lencana, 70, 81);
      const judul = (ST.rencana?.judul_thumbnail || SR.nama).toUpperCase(); let uk = 112; g.font = uk + 'px "Lilita One"'; let br = h.bungkus(judul, 640);
      while ((br.length > 4 || br.some(x => g.measureText(x).width > 660)) && uk > 60) { uk -= 8; g.font = uk + 'px "Lilita One"'; br = h.bungkus(judul, 640); }
      const y0 = 380 - (br.length - 1) * uk * .55; br.forEach((b, i) => h.teksTepi(b, 56, y0 + i * uk * 1.1, uk, i === br.length - 1 ? '#FFE066' : '#FFFFFF', '#2E1F28', uk * .2));
      g.textAlign = 'left'; h.teksTepi(SR.nama, 58, 660, 40, '#FFFFFF', '#2E1F28', 9);
    });
  }

  function paketUI(w, eps, bb) {
    const rc = ST.rencana || {}, n = KITAB.novel?.tautan || {}, m = KITAB.musim.find(x => x.no === musimNo) || {};
    const tagSeri = '#' + slug(SR.nama).replace(/_/g, '');
    const tautan = NOVEL ? [n.karyakarsa && `📖 KaryaKarsa: ${n.karyakarsa}`, n.gpb && `📚 Google Play Books: ${n.gpb}`].filter(Boolean).join('\n') : (SET.lynk ? `🛍️ ${SET.lynk}` : '');
    const judul = rc.judul_video || `${SR.nama} | ${m.judul || 'Musim ' + musimNo} FULL (${eps.length} episode)`;
    const teks = {
      'Judul': judul.slice(0, 100),
      'Deskripsi': `${rc.deskripsi || `Semua episode ${m.judul || 'Musim ' + musimNo} ${SR.nama} dalam satu video.`}\n\n${bb ? bb.bab.map(b => `${jam(b.t)} ${b.nama}`).join('\n') : ''}\n\n${NOVEL ? `Adaptasi novel "${KITAB.novel?.judul || SR.nama}" karya ${KITAB.novel?.penulis || 'byLia'}. Lanjutan ceritanya bisa dibaca di ${X.ajakanBaca()}:\n` : ''}${tautan}\n\n${tagSeri} #${NOVEL ? 'novel' : 'animasi'} #ceritabersambung`.replace(/\n{3,}/g, '\n\n'),
      'Tag (kolom Tag YouTube)': (rc.tag?.length ? rc.tag : [SR.nama, 'cerita bersambung', NOVEL ? 'novel indonesia' : 'kartun indonesia']).join(', '),
      'Komentar sematan': NOVEL ? `Episode mana yang paling bikin deg-degan? Lanjutannya sudah bisa dibaca, link ada di deskripsi 📖` : `Episode mana yang paling bikin ngakak? Tulis nomornya di komentar 👇`
    };
    Object.entries(teks).forEach(([k, v]) => { const d = el('div', { className: 'kartu' }, w), h = el('div', { className: 'bar' }, d); el('b', { textContent: k }, h); const ta = el('textarea', { rows: k === 'Deskripsi' ? 10 : 2, value: v }, d); btn('📋 Salin', () => salin(ta.value), h, 'kecil'); });
    el('ul', {
      innerHTML: `<li>Unggah sebagai video biasa (bukan Shorts), dengan thumbnail dari langkah 8.</li>
      <li>Penonton: <b>Tidak, ini tidak dibuat untuk anak-anak</b> (sama dengan kanal).</li>
      <li>Layar akhir: pakai template "1 video + subscribe"; letakkan video <b>Terbaru diunggah</b> di kotak bergaris kuning dan tombol subscribe di lingkaran putih (20 detik terakhir).</li>
      <li>Playlist: <b>${esc(SR.nama)} · ${esc(m.judul || 'Musim ' + musimNo)} (Full)</b>. Bab terbaca otomatis dari daftar waktu di deskripsi.</li>
      ${NOVEL ? '<li>Pastikan tidak ada bocoran akhir cerita di judul, thumbnail, deskripsi, atau komentar.</li>' : ''}`
    }, el('div', { className: 'kartu' }, w));
  }

  window.addEventListener('beforeunload', e => { if (sibuk) { e.preventDefault(); e.returnValue = ''; } });
  return { tampil };
}
