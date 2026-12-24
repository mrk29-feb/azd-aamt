/* Pabrik Lembar · 📣 Promosi Custom (tab di Studio Personal).
   Membuat materi promosi untuk pesanan custom nama anak secara otomatis:
   - cakupan: custom Kos Tanggal Tua, custom lini umum (Pabrik Reseller), atau keduanya;
   - pratinjau memakai nama contoh (bukan nama anak pembeli);
   - alur pesanan: DM kata kunci di Instagram → tautan produk lynk "Custom Nama Anak" → bayar → isi Google Form
     dengan nomor order lynk → file dikirim lewat WhatsApp atau DM;
   - keluaran: materi produk lynk (sampul 1024, judul, deskripsi, langkah setelah bayar, tanya jawab, PDF langkah),
     carousel Instagram sebelum/sesudah, story, naskah reels, teks Threads, dan balasan cepat DM/WhatsApp.
   Harga dan waktu kirim hanya muncul di teks, tidak pernah di gambar. */
(function () {
  'use strict';
  const L = KTT.L;
  const $ = id => document.getElementById(id);
  const dP = $('dlgPersonal');
  if (!dP) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const slug = s => (KTT.slug ? KTT.slug(s) : String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-'));
  const jeda = () => new Promise(ok => setTimeout(ok, 0));

  /* ======================= pengaturan ======================= */
  const KUNCI = 'lembar_promosi_custom';
  const FORM_BAWAAN = 'https://forms.gle/oR6qyt1Fg6xNx16v8';
  const bawaan = {
    cakupan: 'semua', resepKtt: 'ps_petualangan', halKtt: 0, paketR: 'rumah', bhsR: 'id',
    nama1: 'Aisyah', nama2: 'Bima', judul: 'Custom Nama Anak', harga: 39000, waktu: '1x24 jam',
    kataKunci: 'NAMA', lynk: '', form: FORM_BAWAAN, kirim: 'WhatsApp atau DM Instagram'
  };
  let atur = Object.assign({}, bawaan);
  try { Object.assign(atur, JSON.parse(localStorage.getItem(KUNCI) || '{}')); } catch (e) { /* abaikan */ }
  const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(atur)); } catch (e) { /* abaikan */ } };

  const rupiah = v => 'Rp' + String(Math.round(+v || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const akun = () => (KTT.merek && KTT.merek.akun) || '@littlefindsbylia';
  const toko = () => (KTT.merek && KTT.merek.toko) || 'little finds by Lia';
  const kk = () => (atur.kataKunci || 'NAMA').trim().toUpperCase();
  const linkLynk = () => (atur.lynk || '').trim() || '[tempel tautan produk lynk Custom Nama Anak]';
  const linkForm = () => (atur.form || '').trim() || FORM_BAWAAN;
  const nama1 = () => (atur.nama1 || '').trim() || 'Aisyah';
  const nama2 = () => (atur.nama2 || '').trim() || 'Bima';
  const pakaiKtt = () => atur.cakupan !== 'reseller';
  const pakaiR = () => atur.cakupan !== 'ktt';

  /* ======================= tab di Studio Personal ======================= */
  const gaya = document.createElement('style');
  gaya.textContent = `
    .tab-pc { display:flex; gap:6px; margin:4px 0 12px; border-bottom:1.5px solid var(--batas); }
    .tab-pc button { border-radius:10px 10px 0 0; border-bottom:none; padding:6px 14px; background:#FFFDF8; }
    .tab-pc button.aktif { background:var(--garis); color:#fff; border-color:var(--garis); }
    .pc-grid { display:grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap:10px; margin-top:8px; }
    .pc-grid figure { margin:0; cursor:pointer; }
    .pc-grid canvas { width:100%; height:auto; display:block; border-radius:8px; border:1px solid var(--batas); background:#fff; }
    .pc-grid figcaption { font-size:11.5px; color:var(--abu); margin-top:3px; }
    #pcTeks { width:100%; min-height:240px; border:1.5px solid var(--batas); border-radius:8px; padding:8px; font:inherit; font-size:13px; background:#FFFDF8; }
    .pc-alur { font-size:12.5px; color:var(--abu); background:#FFF6E7; border-radius:10px; padding:8px 10px; line-height:1.5; margin-bottom:10px; }
    .pc-peringatan { color:var(--merah); }
  `;
  document.head.appendChild(gaya);

  const alat = dP.querySelector('.baris-alat');
  const panelPesanan = document.createElement('div');
  while (alat.nextSibling) panelPesanan.appendChild(alat.nextSibling);
  const bilahTab = document.createElement('div'); bilahTab.className = 'tab-pc';
  bilahTab.innerHTML = '<button type="button" data-tab="pesanan" class="aktif">🎁 Buat pesanan</button><button type="button" data-tab="promo">📣 Promosi Custom</button>';
  const panelPromo = document.createElement('div'); panelPromo.hidden = true;
  dP.appendChild(bilahTab); dP.appendChild(panelPesanan); dP.appendChild(panelPromo);

  const resepPersonal = () => Object.entries(L.resep).filter(([, r]) => r.personal && !/\(per nama\)|tuan rumah/.test(r.nama));
  const namaResep = r => r.nama.replace(/^🎁 Personal · /, '').replace(/\{nama\}/g, '(nama)');

  panelPromo.innerHTML = `
    <div class="pc-alur"><b>Alur pesanan:</b> calon pembeli DM kata kunci di Instagram → kamu balas dengan tautan produk lynk → pembeli bayar di lynk → pembeli isi Google Form dengan nomor order lynk → file dikirim lewat ${esc(atur.kirim)} sesuai janji waktu. Gambar memakai nama contoh dan tidak pernah memuat harga.</div>
    <div class="isian">
      <label>Cakupan promosi<select id="pcCakupan">
        <option value="semua">Semua (Kos Tanggal Tua dan lini umum)</option>
        <option value="ktt">Custom Kos Tanggal Tua saja</option>
        <option value="reseller">Custom lini umum (produk Pabrik Reseller) saja</option>
      </select></label>
      <label>Nama produk di lynk<input id="pcJudul"></label>
      <label id="pcLblKtt">Contoh Kos Tanggal Tua<select id="pcResepKtt">${resepPersonal().map(([k, r]) => `<option value="${k}">${esc(namaResep(r))}</option>`).join('')}</select></label>
      <label id="pcLblHal">Halaman contoh Kos Tanggal Tua<select id="pcHalKtt"><option value="0">Otomatis</option></select></label>
      <label id="pcLblR">Contoh lini umum<select id="pcPaketR"><option value="rumah">Belajar di Rumah 10 in 1 (usia 3-7)</option><option value="sekolah">Siap Sekolah 8 in 1 (usia 5-7)</option><option value="otak">Asah Otak 8 in 1 (usia 7-10)</option></select></label>
      <label id="pcLblBhsR">Bahasa contoh lini umum<select id="pcBhsR"><option value="id">Indonesia</option><option value="en">English</option><option value="dwi">Dwibahasa</option></select></label>
      <label>Nama contoh 1<input id="pcNama1" maxlength="12"></label>
      <label>Nama contoh 2<input id="pcNama2" maxlength="12"></label>
      <label>Harga (Rp, hanya di teks)<input id="pcHarga" type="number" step="1000" min="0"></label>
      <label>Janji waktu kirim<input id="pcWaktu" placeholder="1x24 jam"></label>
      <label>Kata kunci DM<input id="pcKk" maxlength="16"></label>
      <label>Dikirim lewat<input id="pcKirim"></label>
      <label class="penuh">Tautan produk lynk "Custom Nama Anak"<input id="pcLynk" placeholder="https://lynk.id/..."></label>
      <label class="penuh">Tautan Google Form pesanan<input id="pcForm"></label>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center">
      <button id="pcBuat" type="button">Buat pratinjau</button>
      <button id="pcZip" type="button" class="utama">Unduh ZIP semua materi</button>
      <button id="pcPdf" type="button" title="PDF satu halaman untuk diunggah sebagai file produk di lynk">Unduh PDF langkah setelah bayar</button>
      <span id="pcPesan" class="ringkas"></span>
    </div>
    <div class="pc-grid" id="pcGrid"></div>
    <h3 style="margin:16px 0 6px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">Teks siap pakai
      <select id="pcPilihTeks" style="flex:1;min-width:220px"></select><button id="pcSalin" type="button">Salin</button></h3>
    <textarea id="pcTeks" readonly></textarea>`;

  bilahTab.querySelectorAll('button').forEach(b => {
    b.onclick = () => {
      bilahTab.querySelectorAll('button').forEach(x => x.classList.toggle('aktif', x === b));
      const promo = b.dataset.tab === 'promo';
      panelPesanan.hidden = promo; panelPromo.hidden = !promo;
      if (promo) { isiForm(); if (!hasil) buatPratinjau(); }
    };
  });

  /* ======================= form ======================= */
  const PETA = { pcCakupan: 'cakupan', pcJudul: 'judul', pcResepKtt: 'resepKtt', pcHalKtt: 'halKtt', pcPaketR: 'paketR', pcBhsR: 'bhsR', pcNama1: 'nama1', pcNama2: 'nama2', pcHarga: 'harga', pcWaktu: 'waktu', pcKk: 'kataKunci', pcKirim: 'kirim', pcLynk: 'lynk', pcForm: 'form' };
  const PENGARUH_GAMBAR = new Set(['cakupan', 'resepKtt', 'halKtt', 'paketR', 'bhsR', 'nama1', 'nama2', 'judul', 'kataKunci', 'waktu']);
  function isiForm() {
    if (!L.resep[atur.resepKtt] || !L.resep[atur.resepKtt].personal) atur.resepKtt = (resepPersonal()[0] || [])[0] || atur.resepKtt;
    isiPilihanHal();
    Object.entries(PETA).forEach(([id, k]) => { if ($(id)) $(id).value = atur[k]; });
    tampilBagian();
  }
  function tampilBagian() {
    $('pcLblKtt').hidden = $('pcLblHal').hidden = !pakaiKtt();
    $('pcLblR').hidden = $('pcLblBhsR').hidden = !pakaiR();
  }
  function isiPilihanHal() {
    const s = $('pcHalKtt'); s.innerHTML = '<option value="0">Otomatis</option>';
    try {
      const p = L.terapkanResep(atur.resepKtt, 'id'), semua = L.susun(p);
      semua.forEach((x, i) => {
        if (x.jenis !== 'isi' && x.jenis !== 'cover') return;
        const o = document.createElement('option'); o.value = String(i + 1);
        o.textContent = `${i + 1}. ${x.jenis === 'cover' ? 'Sampul' : L.datar(L.tb(x.siap.mesin.nama, 'id'), '')}`; s.appendChild(o);
      });
    } catch (e) { console.warn(e); }
    if (![...s.options].some(o => o.value === String(atur.halKtt))) atur.halKtt = 0;
  }
  let tundaGambar = null;
  Object.entries(PETA).forEach(([id, k]) => {
    const el = $(id); if (!el) return;
    el.addEventListener('change', () => {
      atur[k] = k === 'harga' || k === 'halKtt' ? Math.max(0, Math.round(+el.value || 0)) : el.value.trim();
      if (k === 'kataKunci') { atur[k] = kk(); el.value = atur[k]; }
      if (k === 'resepKtt') { atur.halKtt = 0; isiPilihanHal(); $('pcHalKtt').value = '0'; }
      simpan(); tampilBagian();
      if (PENGARUH_GAMBAR.has(k)) { clearTimeout(tundaGambar); tundaGambar = setTimeout(buatPratinjau, 200); }
      else if (hasil) { hasil.teks = susunTeks(hasil.info); tampilTeks(); }
    });
  });

  /* ======================= muat lini umum (Pabrik Reseller) saat diperlukan ======================= */
  let janjiR = null;
  function muatSkrip(src) { return new Promise((ok, gagal) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => gagal(new Error('Gagal memuat ' + src)); document.head.appendChild(s); }); }
  function muatReseller() {
    if (janjiR) return janjiR;
    janjiR = (async () => {
      if (!(KTT.R && KTT.R.produk)) {
        try { const f = new FontFace('Nunito', 'url(fonts/Nunito-var.woff2) format("woff2")', { weight: '200 1000' }); document.fonts.add(f); await f.load(); } catch (e) { console.warn('Nunito', e); }
        for (const s of ['dasar.js?v=3', 'kata.js?v=1', 'teka.js?v=1', 'rangka.js?v=1', 'format_a.js?v=1', 'format_b.js?v=1', 'format_c.js?v=3', 'musiman.js?v=1', 'produk.js?v=3']) await muatSkrip('src/reseller/' + s);
      }
      try { if (L.pustaka && L.pustaka.muatSemua) await L.pustaka.muatSemua(); } catch (e) { /* abaikan */ }
      KTT.R.susunItem(); await KTT.R.siapFont();
    })();
    janjiR.catch(() => { janjiR = null; });
    return janjiR;
  }

  /* ======================= lembar contoh ======================= */
  const LEBAR_LEMBAR = 760; // piksel lebar render halaman contoh
  async function contohKtt() {
    if (L.emojiTM && L.emojiTM.siap) await L.emojiTM.siap;
    const r = L.resep[atur.resepKtt];
    // seed tetap supaya lembar "sebelum" dan "sesudah" berisi soal yang sama
    const buat = nama => { const p = L.terapkanResep(atur.resepKtt, 'id'); p.seed = 2026; p.personal = nama ? { nama, usia: '6' } : null; return p; };
    const p0 = buat(null), semua = L.susun(p0), K = L.ukuranKertas(p0), skala = LEBAR_LEMBAR / K.w;
    let idx = (+atur.halKtt || 0) - 1;
    if (idx < 0 || !semua[idx]) {
      const isi = semua.map((x, i) => ({ x, i })).filter(({ x }) => x.jenis === 'isi' && x.hal.mesin !== 'sertifikat');
      const pilih = isi.find(({ x }) => JSON.stringify(x.hal).indexOf('{nama}') >= 0 && x.hal.mesin !== 'cerita_personal') || isi[0];
      idx = pilih ? pilih.i : 0;
    }
    const render = (nama, i) => { const p = buat(nama), s = L.susun(p); return L.renderHalaman(p, s, Math.min(i, s.length - 1), skala); };
    const d0 = r.paket.deskripsi, des = d0 ? String(typeof d0 === 'object' ? d0.id || '' : d0) : '';
    return {
      jenis: 'ktt', sebelum: render(null, idx), sesudah: render(nama1(), idx), sampul: render(nama1(), 0),
      sesudah2: render(nama2(), idx), sampul2: render(nama2(), 0),
      nama: namaResep(r).replace(/\(nama\)/g, '(nama si kecil)'), halaman: semua.length,
      deskripsi: des.replace(/\{nama\}/g, 'si kecil'), bahasa: 'Indonesia'
    };
  }
  async function contohReseller() {
    await muatReseller();
    const R = KTT.R, P = R.produk, T = R.T, D = (v, b) => R.datar(v, b);
    const r = { jenis: 'paket', paket: atur.paketR, bhs: atur.bhsR, kertas: 'a4', hal: 8, seed: 17, kunci: false, edisi: 'pribadi' };
    const K = R.kertas.a4, skala = LEBAR_LEMBAR / K.w, daftar = P.daftarResep(r);
    let f = null, h = null, urut = 0;
    for (let i = 0; i < daftar.length && !h; i++) { const hal = P.halFormat(daftar[i], r, i); const x = hal.find(v => v.nama !== false && !v.polos); if (x) { f = daftar[i]; h = x; urut = i; } }
    if (!h) { f = daftar[0]; h = P.halFormat(f, r, 0)[0]; }
    const o = nama => Object.assign(P.opsi(f, r, K, false), { namaAnak: nama || '' });
    const sampul = nama => {
      const lama = P.namaAnak; P.namaAnak = nama || '';
      try {
        const contoh = daftar.slice(0, 3).map((g, i) => P.renderMini(P.halFormat(g, r, i)[0], P.opsi(g, r, K, false), 1.3));
        const bhsU = r.bhs === 'en' ? 'en' : 'id';
        const hs = P.halSampul(r, P.judul(r), [`${daftar.length} ${bhsU === 'en' ? 'activity sets' : 'jenis kegiatan'}`], contoh);
        return R.renderHal(hs, Object.assign({ bhs: r.bhs, tema: P.tema(r), mode: 'warna', kunci: false, K, akun: P.akun() }, { namaAnak: nama || '' }), skala);
      } finally { P.namaAnak = lama; }
    };
    const halFull = daftar.reduce((a, g) => a + (g.hal || 40), 0);
    return {
      jenis: 'reseller', sebelum: R.renderHal(h, o(''), skala), sesudah: R.renderHal(h, o(nama1()), skala), sampul: sampul(nama1()),
      sesudah2: R.renderHal(h, o(nama2()), skala), sampul2: sampul(nama2()),
      nama: D(P.judul(r), 'id'), usia: P.usia(r), jumlahJenis: daftar.length, halaman: halFull,
      daftar: daftar.map(g => D(g.nama, 'id')), bahasa: { id: 'Indonesia', en: 'English', dwi: 'dwibahasa (Indonesia dan English)' }[r.bhs],
      tema: P.tema(r), urut
    };
  }

  /* ======================= alat gambar ======================= */
  const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return { c, ctx: c.getContext('2d') }; };
  function kotak(ctx, x, y, w, h, r, isi, garis, tebal) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    if (isi) { ctx.fillStyle = isi; ctx.fill(); }
    if (garis) { ctx.strokeStyle = garis; ctx.lineWidth = tebal || 2; ctx.stroke(); }
  }
  const bulat = (ctx, x, y, r, isi) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = isi; ctx.fill(); };
  function huruf(tema, uk, berat, jenis) {
    if (jenis === 'judul') return tema.judulFont(uk);
    return `${berat || 600} ${uk}px ${tema.isiFont}`;
  }
  // teks dibungkus; mengembalikan tinggi
  function tulis(ctx, teks, x, y, o) {
    o = Object.assign({ uk: 40, berat: 600, warna: '#222', rata: 'center', lebar: 900, jarak: 1.2, jenis: 'isi', maksUk: null }, o);
    let uk = o.uk;
    const bungkus = () => {
      ctx.font = huruf(o.tema, uk, o.berat, o.jenis);
      const out = [];
      String(teks).split('\n').forEach(par => { let b = ''; par.split(/\s+/).forEach(k => { const c = b ? b + ' ' + k : k; if (ctx.measureText(c).width > o.lebar && b) { out.push(b); b = k; } else b = c; }); out.push(b); });
      return out;
    };
    let baris = bungkus();
    while (o.maksBaris && baris.length > o.maksBaris && uk > 12) { uk -= 2; baris = bungkus(); }
    ctx.save(); ctx.fillStyle = o.warna; ctx.textAlign = o.rata; ctx.textBaseline = 'top'; ctx.font = huruf(o.tema, uk, o.berat, o.jenis);
    baris.forEach((b, i) => ctx.fillText(b, x, y + i * uk * o.jarak));
    ctx.restore();
    return baris.length * uk * o.jarak;
  }
  function lembar(ctx, c, cx, cy, w, sudut) {
    const h = w * c.height / c.width;
    ctx.save(); ctx.translate(cx, cy); if (sudut) ctx.rotate(sudut);
    ctx.shadowColor = 'rgba(40,30,35,0.28)'; ctx.shadowBlur = w * 0.06; ctx.shadowOffsetY = w * 0.02;
    ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
    ctx.drawImage(c, -w / 2, -h / 2, w, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 1.5; ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.restore();
    return h;
  }
  // potongan bagian atas halaman (tempat kolom nama), untuk diperbesar di slide
  function potongAtas(c, bagian) {
    const h = Math.round(c.height * bagian), k = kanvas(c.width, h);
    k.ctx.drawImage(c, 0, 0, c.width, h, 0, 0, c.width, h); return k.c;
  }
  function sorot(ctx, c, cx, y, w, bagian, warna, label, t) {
    const p = potongAtas(c, bagian), h = w * p.height / p.width;
    ctx.save(); ctx.shadowColor = 'rgba(40,30,35,0.25)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    kotak(ctx, cx - w / 2 - 10, y - 10, w + 20, h + 20, 18, '#FFFFFF'); ctx.restore();
    ctx.drawImage(p, cx - w / 2, y, w, h);
    kotak(ctx, cx - w / 2 - 10, y - 10, w + 20, h + 20, 18, null, warna, 5);
    if (label) pita(ctx, label, cx + w / 2 - 60, y + h + 8, 26, warna, '#FFFFFF', t);
    return h + 20;
  }
  function pita(ctx, teks, cx, cy, uk, isi, warna, tema, sudut) {
    ctx.save(); ctx.font = huruf(tema, uk, 800, 'judul'); const w = ctx.measureText(teks).width + uk * 1.3, h = uk * 1.55;
    ctx.translate(cx, cy); if (sudut) ctx.rotate(sudut);
    kotak(ctx, -w / 2, -h / 2, w, h, h / 2, isi);
    ctx.fillStyle = warna; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(teks, 0, uk * 0.06);
    ctx.restore();
    return w;
  }
  function panah(ctx, x1, y1, x2, y2, warna, tebal) {
    ctx.save(); ctx.strokeStyle = warna; ctx.fillStyle = warna; ctx.lineWidth = tebal; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 40, x2, y2); ctx.stroke();
    const a = Math.atan2(y2 - (Math.min(y1, y2) - 40), x2 - (x1 + x2) / 2), s = tebal * 3.2;
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - s * Math.cos(a - 0.45), y2 - s * Math.sin(a - 0.45)); ctx.lineTo(x2 - s * Math.cos(a + 0.45), y2 - s * Math.sin(a + 0.45)); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function temaGambar(info) {
    // satu lini saja → warna lini itu; gabungan → warna Pabrik Lembar
    if (atur.cakupan === 'reseller' && info.r) {
      const t = info.r.tema;
      return { latar: t.lembut, bulatan: t.muda, utama: t.utama, tua: t.tua, aksen: t.aksen2 || '#D9A67E', tinta: '#2E3236', abu: '#6E7570',
        judulFont: uk => `900 ${uk}px "Nunito", system-ui, sans-serif`, isiFont: '"Nunito", system-ui, sans-serif' };
    }
    return { latar: '#FFF8EE', bulatan: '#F6E3C8', utama: '#489496', tua: '#3A222E', aksen: '#E9A137', tinta: '#2E1F28', abu: '#7A6E73',
      judulFont: uk => `${uk}px "Lilita One", system-ui, sans-serif`, isiFont: 'system-ui, "Segoe UI", Roboto, sans-serif' };
  }
  function latar(ctx, W, H, t) {
    ctx.fillStyle = t.latar; ctx.fillRect(0, 0, W, H);
    bulat(ctx, W * 0.08, H * 0.1, W * 0.2, t.bulatan); bulat(ctx, W * 0.95, H * 0.88, W * 0.26, t.bulatan); bulat(ctx, W * 0.9, H * 0.08, W * 0.05, '#FFFFFF');
  }
  function kaki(ctx, W, H, t) { tulis(ctx, akun(), W / 2, H - 52, { tema: t, uk: 28, berat: 800, warna: t.tua, lebar: W }); }

  /* ======================= gambar promosi ======================= */
  // pasangan contoh utama (dan kedua bila cakupan "semua")
  function pasangan(info) {
    const out = [];
    if (info.ktt) out.push(info.ktt);
    if (info.r) out.push(info.r);
    return out;
  }
  function gbSampulLynk(info) {
    const W = 1024, H = 1024, { c, ctx } = kanvas(W, H), t = temaGambar(info), ps = pasangan(info);
    latar(ctx, W, H, t);
    kotak(ctx, 56, 48, W - 112, 250, 40, '#FFFFFF');
    pita(ctx, 'DIBUAT KHUSUS', W / 2, 92, 30, t.aksen, '#FFFFFF', t);
    tulis(ctx, atur.judul || 'Custom Nama Anak', W / 2, 128, { tema: t, uk: 86, jenis: 'judul', warna: t.tua, lebar: W - 170, maksBaris: 1 });
    tulis(ctx, 'Lembar aktivitas dengan nama si kecil', W / 2, 232, { tema: t, uk: 38, berat: 700, warna: t.tinta, lebar: W - 170, maksBaris: 1 });
    if (ps.length === 2) {
      lembar(ctx, ps[0].sampul, W * 0.32, 620, 330, -0.07);
      lembar(ctx, ps[1].sampul, W * 0.68, 630, 330, 0.07);
    } else {
      lembar(ctx, ps[0].sesudah, W * 0.33, 640, 320, -0.08);
      lembar(ctx, ps[0].sampul, W * 0.64, 620, 350, 0.05);
    }
    pita(ctx, `Contoh: ${ps.length === 2 ? nama1() + ' dan ' + nama2() : nama1()}`, W / 2, 900, 32, t.utama, '#FFFFFF', t, -0.02);
    tulis(ctx, `PDF siap cetak · dikirim ${atur.waktu || '1x24 jam'}`, W / 2, 950, { tema: t, uk: 30, berat: 800, warna: t.tua, lebar: W - 120, maksBaris: 1 });
    return c;
  }
  function gbContohLynk(info) {
    const W = 1024, H = 1024, { c, ctx } = kanvas(W, H), t = temaGambar(info), x = pasangan(info)[0];
    latar(ctx, W, H, t);
    tulis(ctx, 'Lembar biasa → dengan nama si kecil', W / 2, 50, { tema: t, uk: 52, jenis: 'judul', warna: t.tua, lebar: W - 100, maksBaris: 1 });
    lembar(ctx, x.sebelum, W * 0.27, 540, 390, -0.04);
    lembar(ctx, x.sesudah, W * 0.73, 540, 390, 0.04);
    pita(ctx, 'Biasa', W * 0.27, 830, 32, '#FFFFFF', t.tinta, t);
    pita(ctx, `Untuk ${nama1()}`, W * 0.73, 830, 32, t.utama, '#FFFFFF', t);
    panah(ctx, W * 0.43, 190, W * 0.57, 190, t.aksen, 9);
    tulis(ctx, 'Nama muncul di sampul dan di lembar kegiatannya', W / 2, 900, { tema: t, uk: 32, berat: 700, warna: t.tinta, lebar: W - 120, maksBaris: 2 });
    return c;
  }
  function slideIg(info) {
    const W = 1080, H = 1350, t = temaGambar(info), ps = pasangan(info), x = ps[0], y = ps[1];
    const slide = [];
    const baru = () => { const k = kanvas(W, H); latar(k.ctx, W, H, t); return k; };
    // 1. pembuka
    { const { c, ctx } = baru();
      tulis(ctx, 'Lembar biasa', W / 2, 90, { tema: t, uk: 74, jenis: 'judul', warna: t.abu, lebar: W - 120 });
      tulis(ctx, 'vs', W / 2, 180, { tema: t, uk: 52, jenis: 'judul', warna: t.aksen, lebar: W - 120 });
      tulis(ctx, 'lembar dengan NAMA si kecil', W / 2, 250, { tema: t, uk: 74, jenis: 'judul', warna: t.tua, lebar: W - 120, maksBaris: 2 });
      lembar(ctx, x.sebelum, W * 0.3, 820, 400, -0.06);
      lembar(ctx, x.sesudah, W * 0.68, 850, 440, 0.05);
      pita(ctx, 'Geser untuk lihat bedanya →', W / 2, H - 110, 34, t.utama, '#FFFFFF', t);
      slide.push(c); }
    // 2. sebelum
    { const { c, ctx } = baru();
      pita(ctx, 'SEBELUM', W / 2, 90, 40, '#FFFFFF', t.tinta, t);
      tulis(ctx, 'Lembar kerja biasa, kolom nama masih kosong', W / 2, 140, { tema: t, uk: 40, berat: 700, warna: t.tinta, lebar: W - 140, maksBaris: 2 });
      lembar(ctx, x.sebelum, W / 2, 860, 560, 0);
      sorot(ctx, x.sebelum, W / 2, 225, 860, x.jenis === 'ktt' ? 0.19 : 0.16, t.abu, 'diperbesar', t);
      kaki(ctx, W, H, t); slide.push(c); }
    // 3. sesudah
    { const { c, ctx } = baru();
      pita(ctx, 'SESUDAH', W / 2, 90, 40, t.utama, '#FFFFFF', t);
      tulis(ctx, `Dibuat khusus untuk ${nama1()} 🥹`, W / 2, 140, { tema: t, uk: 44, berat: 800, warna: t.tua, lebar: W - 140, maksBaris: 2 });
      lembar(ctx, x.sesudah, W / 2, 860, 560, 0);
      sorot(ctx, x.sesudah, W / 2, 225, 860, x.jenis === 'ktt' ? 0.19 : 0.16, t.utama, 'diperbesar', t);
      kaki(ctx, W, H, t); slide.push(c); }
    // 4. berdampingan
    { const { c, ctx } = baru();
      tulis(ctx, 'Bedanya terasa', W / 2, 80, { tema: t, uk: 70, jenis: 'judul', warna: t.tua, lebar: W - 120 });
      lembar(ctx, x.sebelum, W * 0.27, 690, 450, -0.04);
      lembar(ctx, x.sesudah, W * 0.73, 690, 450, 0.04);
      pita(ctx, 'Biasa', W * 0.27, 1050, 34, '#FFFFFF', t.tinta, t);
      pita(ctx, `Untuk ${nama1()}`, W * 0.73, 1050, 34, t.utama, '#FFFFFF', t);
      tulis(ctx, 'Si kecil merasa lembar ini benar-benar miliknya', W / 2, 1120, { tema: t, uk: 36, berat: 700, warna: t.tinta, lebar: W - 140, maksBaris: 2 });
      kaki(ctx, W, H, t); slide.push(c); }
    // 5. sampul (dan lini kedua)
    { const { c, ctx } = baru();
      if (y) {
        tulis(ctx, 'Pilih gayanya', W / 2, 80, { tema: t, uk: 70, jenis: 'judul', warna: t.tua, lebar: W - 120 });
        lembar(ctx, x.sampul, W * 0.28, 640, 430, -0.05);
        lembar(ctx, y.sampul2, W * 0.72, 660, 430, 0.05);
        pita(ctx, 'Bersama Pipit & Pak RT', W * 0.28, 1010, 28, t.aksen, '#FFFFFF', t);
        pita(ctx, 'Gaya Montessori', W * 0.72, 1030, 28, t.utama, '#FFFFFF', t);
        tulis(ctx, `Contoh nama: ${nama1()} dan ${nama2()}`, W / 2, 1110, { tema: t, uk: 34, berat: 700, warna: t.tinta, lebar: W - 140 });
      } else {
        tulis(ctx, 'Namanya juga di sampul', W / 2, 80, { tema: t, uk: 66, jenis: 'judul', warna: t.tua, lebar: W - 120, maksBaris: 2 });
        lembar(ctx, x.sampul, W * 0.32, 680, 470, -0.05);
        lembar(ctx, x.sampul2, W * 0.7, 720, 420, 0.06);
        tulis(ctx, `Contoh nama: ${nama1()} dan ${nama2()}`, W / 2, 1110, { tema: t, uk: 34, berat: 700, warna: t.tinta, lebar: W - 140 });
      }
      kaki(ctx, W, H, t); slide.push(c); }
    // 6. cara pesan (tanpa harga)
    { const { c, ctx } = baru();
      tulis(ctx, 'Cara pesan', W / 2, 90, { tema: t, uk: 84, jenis: 'judul', warna: t.tua, lebar: W - 120 });
      const langkah = [`DM kata "${kk()}"`, 'Bayar lewat tautan lynk yang kami kirim', 'Isi form nama si kecil', `File PDF dikirim ${atur.waktu || '1x24 jam'}`];
      let yy = 270;
      langkah.forEach((s, i) => {
        kotak(ctx, 90, yy, W - 180, 170, 34, '#FFFFFF');
        bulat(ctx, 175, yy + 85, 50, i === 0 ? t.aksen : t.utama);
        tulis(ctx, String(i + 1), 175, yy + 52, { tema: t, uk: 60, jenis: 'judul', warna: '#FFFFFF', lebar: 100 });
        tulis(ctx, s, 255, yy + 85 - (s.length > 26 ? 40 : 22), { tema: t, uk: 42, berat: 800, warna: t.tinta, lebar: W - 400, rata: 'left', maksBaris: 2 });
        yy += 200;
      });
      tulis(ctx, 'Cetak di rumah sesering yang kamu mau', W / 2, yy + 20, { tema: t, uk: 36, berat: 700, warna: t.tinta, lebar: W - 140 });
      kaki(ctx, W, H, t); slide.push(c); }
    return slide;
  }
  function gbStory(info) {
    const W = 1080, H = 1920, { c, ctx } = kanvas(W, H), t = temaGambar(info), x = pasangan(info)[0];
    latar(ctx, W, H, t);
    tulis(ctx, `Lembar dengan nama si kecil`, W / 2, 150, { tema: t, uk: 82, jenis: 'judul', warna: t.tua, lebar: W - 140, maksBaris: 2 });
    lembar(ctx, x.sebelum, W * 0.32, 760, 430, -0.07);
    lembar(ctx, x.sesudah, W * 0.62, 880, 560, 0.04);
    pita(ctx, `Contoh: ${nama1()}`, W * 0.62, 1300, 36, t.utama, '#FFFFFF', t, -0.02);
    kotak(ctx, 110, 1440, W - 220, 260, 50, t.tua);
    tulis(ctx, 'Balas story ini dengan kata', W / 2, 1480, { tema: t, uk: 40, berat: 700, warna: '#FFFFFF', lebar: W - 280 });
    tulis(ctx, kk(), W / 2, 1545, { tema: t, uk: 110, jenis: 'judul', warna: t.aksen, lebar: W - 280, maksBaris: 1 });
    tulis(ctx, akun(), W / 2, H - 150, { tema: t, uk: 34, berat: 800, warna: t.tua, lebar: W });
    return c;
  }

  /* ======================= teks ======================= */
  function isiProduk(info) {
    const out = [];
    if (info.ktt) out.push({ kunci: 'ktt', judul: `${info.ktt.nama}`, rinci: `buku aktivitas ${info.ktt.halaman} halaman bersama Pipit, Dodo, dan Pak RT dari komik Kos Tanggal Tua. ${info.ktt.deskripsi}`.trim(), bahasa: 'Bahasa Indonesia' });
    if (info.r) out.push({ kunci: 'r', judul: `${info.r.nama} (usia ${info.r.usia})`, rinci: `${info.r.jumlahJenis} jenis kegiatan gaya Montessori tanpa tokoh (${info.r.daftar.join(', ')}), dengan kunci jawaban. Nama si kecil tercetak di sampul dan di kolom nama setiap lembar kerja.`, bahasa: info.r.bahasa ? `Bahasa ${info.r.bahasa}` : 'Bahasa Indonesia' });
    return out;
  }
  function susunTeks(info) {
    const J = atur.judul || 'Custom Nama Anak', H = rupiah(atur.harga), W = atur.waktu || '1x24 jam', K = kk(), LY = linkLynk(), F = linkForm(), AK = akun(), KR = atur.kirim || 'WhatsApp atau DM Instagram';
    const pr = isiProduk(info), dua = pr.length > 1;
    const daftarPr = pr.map((p, i) => `${dua ? (i ? 'B' : 'A') + '. ' : '• '}${p.judul}: ${p.rinci}`).join('\n');
    const tag = '#namaanak #kadoanak #worksheetanak #aktivitasanak #belajarsambilbermain #printableanak';
    const faq = [
      'TANYA JAWAB',
      'Berapa panjang nama yang bisa dipakai?',
      'Nama panggilan maksimal 12 huruf, ditulis persis seperti di form. Mohon cek ejaannya sebelum mengirim form.',
      '',
      'Bisa revisi?',
      'Bisa. Bila ada salah eja dari kami, kami perbaiki tanpa biaya. File dibuat sesuai isian form, jadi pastikan ejaan nama sudah benar.',
      '',
      'Apakah nama anak aman?',
      'Nama anak hanya dipakai untuk membuat file pesanan Kakak, tidak pernah dipakai untuk promosi, dan kami hapus dari catatan pesanan setelah pesanan selesai. Gambar promosi kami memakai nama contoh.',
      '',
      'Berapa lama file dikirim?',
      `${W} setelah form terisi lengkap, lewat ${KR} sesuai pilihan di form.`,
      '',
      'Bentuk filenya apa?',
      `PDF siap cetak ukuran A4 atau US Letter (pilih di form). Boleh dicetak berulang kali untuk keluarga sendiri.${dua ? '' : ''}`,
      '',
      'Bahasanya apa?',
      dua ? `Pilihan A dalam Bahasa Indonesia. Pilihan B tersedia dalam Bahasa Indonesia, English, atau dwibahasa (pilih di form).` : pr[0].kunci === 'r' ? 'Bahasa Indonesia, English, atau dwibahasa (pilih di form).' : 'Bahasa Indonesia.',
      '',
      'Untuk beberapa anak?',
      'Satu pesanan untuk satu nama. Untuk kakak-adik atau satu kelas, DM kami dulu ya.'
    ].join('\n');
    const setelahBayar = [
      'LANGKAH SETELAH BAYAR',
      `1. Isi form data si kecil: ${F}`,
      '2. Tulis nomor order lynk di form sebagai bukti bayar.',
      '3. Cek lagi ejaan nama si kecil (maksimal 12 huruf).',
      `4. File PDF kami kirim lewat ${KR} dalam ${W} setelah form terisi.`
    ].join('\n');
    const lynkJudul = `${J}: Lembar Aktivitas dengan Nama Si Kecil`;
    const lynkDes = [
      `✨ ${J.toUpperCase()}: LEMBAR AKTIVITAS DENGAN NAMA SI KECIL`,
      'Nama si kecil tercetak di sampul dan di lembar kegiatannya, jadi dia merasa buku ini benar-benar miliknya. Cocok untuk kado ulang tahun, kenaikan kelas, atau hadiah kecil di rumah.',
      '',
      dua ? 'PILIH SALAH SATU (tulis pilihan di form)' : 'YANG KAKAK DAPAT',
      daftarPr,
      '',
      `Harga: ${H}`,
      `Waktu kirim: ${W} setelah form terisi`,
      `Dikirim lewat: ${KR}`,
      '',
      setelahBayar,
      '',
      faq,
      '',
      `Pertanyaan lain? DM ${AK} di Instagram.`
    ].join('\n');
    const terimaKasih = [
      `Terima kasih sudah memesan ${J}! 🎉`,
      '',
      `Satu langkah lagi: isi form data si kecil di ${F}`,
      'Tulis nomor order lynk Kakak di form, lalu cek lagi ejaan namanya.',
      `File PDF kami kirim lewat ${KR} dalam ${W} setelah form terisi.`,
      '',
      `Ada pertanyaan? DM ${AK} di Instagram.`
    ].join('\n');
    const carousel = [
      'Lembar biasa vs lembar dengan NAMA si kecil 🥹 Geser untuk lihat bedanya.',
      '',
      'Nama si kecil muncul di sampul dan di lembar kegiatannya, jadi dia merasa buku ini benar-benar miliknya.',
      '',
      dua ? 'Ada dua pilihan gaya:' : 'Isinya:',
      pr.map(p => `• ${p.judul}`).join('\n'),
      '',
      'Cara pesan:',
      `1. DM kata ${K}`,
      `2. Bayar lewat tautan lynk yang kami kirim (${H})`,
      '3. Isi form nama si kecil',
      `4. File PDF dikirim ${W}, tinggal cetak di rumah`,
      '',
      `Gambar memakai nama contoh "${nama1()}"${dua ? ` dan "${nama2()}"` : ''}.`,
      '',
      'Kira-kira si kecil bakal senyum nggak lihat namanya sendiri? Simpan dulu postingan ini buat ide kado.',
      '',
      tag
    ].join('\n');
    const story = [
      'STORY (gambar story-1080x1920.png)',
      '',
      'Teks tambahan di atas gambar (opsional):',
      `"Siapa yang mau lembar dengan nama si kecil? Balas ${K} ya 👇"`,
      '',
      'Stiker yang disarankan:',
      `• Stiker polling: "Si kecil suka lihat namanya sendiri?" Suka banget / Belum pernah coba`,
      `• Biarkan kolom balasan terbuka, karena balasan "${K}" masuk ke DM`,
      '',
      'Story lanjutan (slide berikutnya, pakai carousel-03 atau carousel-04):',
      `"PDF dikirim ${W}. Cetak di rumah sesering yang kamu mau. Balas ${K} untuk pesan."`
    ].join('\n');
    const reels = [
      'NASKAH REELS (15 sampai 20 detik, tanpa wajah, rasio 9:16)',
      'Bahan gambar: carousel-02 (sebelum), carousel-03 (sesudah), carousel-05 (sampul), carousel-06 (cara pesan).',
      '',
      'Detik 0-2  | Gambar: lembar biasa (carousel-02). Teks: "Lembar kerja biasa..."',
      `Detik 2-5  | Gambar: lembar dengan nama ${nama1()} (carousel-03), transisi geser. Teks: "...vs lembar dengan NAMA si kecil 🥹"`,
      'Detik 5-9  | Gambar: perbesar pelan ke nama di lembar. Teks: "Namanya ada di sampul dan di lembarnya"',
      `Detik 9-13 | Gambar: carousel-05. Teks: ${dua ? '"Pilih gaya Pipit & Pak RT atau gaya Montessori"' : '"Cocok untuk kado dan hadiah kecil di rumah"'}`,
      `Detik 13-17| Gambar: carousel-06. Teks: "DM kata ${K} untuk pesan"`,
      `Detik 17-20| Teks penutup: "PDF dikirim ${W}. Cetak di rumah."`,
      '',
      'Audio: lagu ceria yang sedang ramai di pustaka audio Instagram, volume pelan.',
      `Teks sampul reels: "Nama si kecil di lembar kerjanya 🥹"`,
      '',
      'Caption reels:',
      `Lembar biasa vs lembar dengan nama si kecil. Mana yang bikin dia lebih semangat? DM ${K} untuk pesan, PDF dikirim ${W}.`,
      '',
      tag
    ].join('\n');
    const threads = [
      'POSTINGAN 1',
      `Iseng bikin lembar kerja dengan nama anak di sampul dan di setiap lembarnya. Ternyata anak jauh lebih semangat ngerjain kalau namanya sendiri ada di situ 🥹`,
      '',
      'Ini bedanya (lampirkan carousel-04 dan carousel-03):',
      '',
      'POSTINGAN 2 (balasan di utas yang sama)',
      `${dua ? 'Ada dua gaya: bersama Pipit & Pak RT dari komik Kos Tanggal Tua, atau gaya Montessori yang bersih. ' : ''}PDF siap cetak, dikirim ${W}. Harganya ${H}.`,
      '',
      'POSTINGAN 3 (balasan di utas yang sama)',
      `Kalau mau pesan, DM ${K} ke ${AK} di Instagram ya. Gambar di atas pakai nama contoh "${nama1()}".`
    ].join('\n');
    const dm = [
      `BALASAN CEPAT DM INSTAGRAM DAN WHATSAPP`,
      `Simpan tiga balasan ini di fitur Balasan cepat Instagram (dan WhatsApp Business bila dipakai), supaya tinggal ketuk. Pintasan yang disarankan: "nama", "form", "kirim".`,
      '',
      `1) BALASAN UNTUK KATA KUNCI "${K}" (pintasan: nama)`,
      `Halo Kak, terima kasih sudah DM 😊 ${J} bisa dipesan di sini: ${LY}`,
      `Harganya ${H}. ${dua ? 'Ada dua gaya: bersama Pipit & Pak RT, atau gaya Montessori. Pilihannya ditulis di form setelah bayar. ' : ''}Setelah bayar, Kakak tinggal isi form nama si kecil, lalu file PDF kami kirim lewat ${KR} dalam ${W}.`,
      '',
      '2) BALASAN SETELAH PEMBELI BILANG SUDAH BAYAR (pintasan: form)',
      `Terima kasih, Kak 🙏 Silakan isi form ini: ${F}`,
      `Mohon tulis nomor order lynk di form sebagai bukti bayar, dan cek lagi ejaan nama si kecil (maksimal 12 huruf). File kami kirim dalam ${W} setelah form masuk.`,
      '',
      '3) PESAN PENGIRIMAN FILE (pintasan: kirim)',
      'Halo Kak, ini file untuk [nama si kecil] 🎉 Sudah bisa langsung dicetak di rumah, boleh berulang kali.',
      `Kalau ada ejaan yang keliru, balas pesan ini ya. Kalau si kecil suka, kami senang sekali bila Kakak membagikan foto hasilnya (tanpa wajah anak juga boleh) dan menandai ${AK}.`,
      '',
      '4) BALASAN UNTUK PERTANYAAN "CONTOHNYA SEPERTI APA?"',
      `Ini contohnya dengan nama "${nama1()}", Kak (kirim gambar carousel-04). Nama si kecil akan muncul di tempat yang sama.`,
      '',
      '5) BALASAN BILA FORM BELUM DIISI SETELAH BAYAR',
      `Halo Kak, pembayarannya sudah kami terima, terima kasih 🙏 Supaya filenya bisa segera dibuat, mohon isi form ini dulu ya: ${F}`
    ].join('\n');
    const baca = [
      `MATERI PROMOSI ${J.toUpperCase()}`,
      `Cakupan: ${{ semua: 'Kos Tanggal Tua dan lini umum', ktt: 'Kos Tanggal Tua', reseller: 'lini umum (Pabrik Reseller)' }[atur.cakupan]}`,
      `Harga: ${H} · Waktu kirim: ${W} · Kata kunci DM: ${K}`,
      '',
      'ALUR PESANAN',
      `1. Calon pembeli DM kata ${K} di Instagram ${AK}.`,
      '2. Kirim balasan cepat 1 berisi tautan produk lynk.',
      '3. Pembeli membayar di lynk.',
      '4. Pembeli mengisi Google Form dengan nomor order lynk sebagai bukti bayar.',
      `5. Buat file di Studio Personal (Kos Tanggal Tua) atau Pabrik Reseller (isi "Nama anak untuk pesanan custom"), lalu kirim lewat ${KR} dalam ${W}.`,
      '6. Setelah selesai, hapus nama anak dari catatan pesanan dan dari jawaban Google Form.',
      '',
      'ISI ZIP',
      'lynk/: sampul 1024, gambar contoh 1024, judul, deskripsi, pesan terima kasih, tanya jawab, PDF langkah setelah bayar (unggah sebagai file produk).',
      'instagram/: carousel 6 slide 1080x1350, story 1080x1920, caption, teks story, naskah reels.',
      'threads/: utas tiga postingan.',
      'balasan-dm/: balasan cepat untuk DM Instagram dan WhatsApp.',
      '',
      atur.lynk ? '' : 'PERHATIAN: tautan produk lynk belum diisi. Isi di tab Promosi Custom lalu unduh ulang supaya balasan DM memuat tautannya.'
    ].join('\n').trim();
    return { baca, lynkJudul, lynkDes, terimaKasih, setelahBayar, faq, carousel, story, reels, threads, dm };
  }
  const DAFTAR_TEKS = [
    ['lynkJudul', 'lynk: judul produk'], ['lynkDes', 'lynk: deskripsi lengkap'], ['terimaKasih', 'lynk: pesan terima kasih setelah bayar'], ['setelahBayar', 'lynk: langkah setelah bayar'], ['faq', 'lynk: tanya jawab'],
    ['carousel', 'Instagram: caption carousel'], ['story', 'Instagram: teks story'], ['reels', 'Instagram: naskah reels'], ['threads', 'Threads: utas'], ['dm', 'Balasan cepat DM dan WhatsApp'], ['baca', 'Ringkasan alur pesanan']
  ];
  const sel = $('pcPilihTeks');
  DAFTAR_TEKS.forEach(([k, n]) => { const o = document.createElement('option'); o.value = k; o.textContent = n; sel.appendChild(o); });
  function tampilTeks() { $('pcTeks').value = hasil ? (hasil.teks[sel.value] || '') : ''; }
  sel.onchange = tampilTeks;
  $('pcSalin').onclick = async () => {
    try { await navigator.clipboard.writeText($('pcTeks').value); } catch (e) { $('pcTeks').select(); document.execCommand('copy'); }
    $('pcPesan').textContent = 'Teks disalin.';
  };

  /* ======================= PDF langkah setelah bayar (file produk lynk) ======================= */
  function pdfLangkah() {
    const J = atur.judul || 'Custom Nama Anak', F = linkForm(), W0 = atur.waktu || '1x24 jam', KR = atur.kirim || 'WhatsApp atau DM Instagram';
    const doc = new jspdf.jsPDF({ unit: 'mm', format: 'a5' }), W = 148;
    doc.setFillColor(72, 148, 150); doc.rect(0, 0, W, 34, 'F');
    doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(19); doc.text(doc.splitTextToSize(J, W - 24)[0], 12, 17);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); doc.text(`${toko()} - langkah setelah bayar`, 12, 26);
    doc.setTextColor(46, 31, 40); doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text('Terima kasih sudah memesan!', 12, 46);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5);
    const langkah = ['Isi form data si kecil lewat tombol atau QR di bawah.', 'Tulis nomor order lynk di form sebagai bukti bayar.', 'Cek lagi ejaan nama si kecil (maksimal 12 huruf).', `File PDF kami kirim lewat ${KR} dalam ${W0} setelah form terisi.`];
    let y = 56;
    langkah.forEach((s, i) => { doc.setFont('helvetica', 'bold'); doc.text(`${i + 1}.`, 12, y); doc.setFont('helvetica', 'normal'); const b = doc.splitTextToSize(s, W - 32); doc.text(b, 19, y); y += b.length * 5 + 2.5; });
    y += 4;
    doc.setFillColor(233, 161, 55); doc.roundedRect(24, y, W - 48, 13, 4, 4, 'F');
    doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(12.5); doc.text('Buka form data si kecil', W / 2, y + 8.4, { align: 'center' });
    doc.link(24, y, W - 48, 13, { url: F });
    y += 20;
    if (typeof qrcode !== 'undefined') {
      const q = qrcode(0, 'M'); q.addData(F); q.make(); const n = q.getModuleCount(), uk = 40, s = uk / n, qx = W / 2 - uk / 2;
      doc.setFillColor(0, 0, 0); for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (q.isDark(a, b)) doc.rect(qx + b * s, y + a * s, s, s, 'F');
      y += uk + 5;
    }
    doc.setTextColor(120, 110, 115); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5);
    doc.text('atau pindai QR ini dengan kamera HP', W / 2, y, { align: 'center' }); y += 5;
    doc.textWithLink(F, W / 2 - doc.getTextWidth(F) / 2, y, { url: F }); y += 8;
    doc.text(doc.splitTextToSize('Nama anak hanya dipakai untuk membuat file pesanan ini dan dihapus dari catatan kami setelah pesanan selesai.', W - 24), W / 2, Math.max(y, 192), { align: 'center' });
    doc.text(`Pertanyaan? DM ${akun()} di Instagram.`, W / 2, 204, { align: 'center' });
    return doc.output('blob');
  }
  $('pcPdf').onclick = () => { KTT.unduh(pdfLangkah(), `langkah-setelah-bayar_${slug(atur.judul || 'custom-nama-anak')}.pdf`); $('pcPesan').textContent = 'PDF diunduh. Unggah sebagai file produk di lynk.'; };

  /* ======================= susun semua ======================= */
  let hasil = null, token = 0;
  async function buatPratinjau() {
    const tk = ++token, grid = $('pcGrid'); $('pcPesan').textContent = 'Menyusun materi…';
    try {
      try { await Promise.all(['40px "Lilita One"', '700 40px system-ui'].map(f => document.fonts.load(f))); } catch (e) { /* abaikan */ }
      const info = {};
      if (pakaiKtt()) info.ktt = await contohKtt();
      if (pakaiR()) { $('pcPesan').textContent = 'Memuat lini umum…'; info.r = await contohReseller(); }
      if (tk !== token) return;
      await jeda();
      const gambar = [
        { nama: 'lynk/01-sampul-1024x1024.png', label: 'lynk: sampul 1024', c: gbSampulLynk(info) },
        { nama: 'lynk/02-contoh-1024x1024.png', label: 'lynk: contoh isi', c: gbContohLynk(info) }
      ];
      slideIg(info).forEach((c, i) => gambar.push({ nama: `instagram/carousel-0${i + 1}.png`, label: `IG carousel ${i + 1}`, c }));
      gambar.push({ nama: 'instagram/story-1080x1920.png', label: 'IG story', c: gbStory(info) });
      if (tk !== token) return;
      hasil = { info, gambar, teks: susunTeks(info) };
      grid.innerHTML = '';
      gambar.forEach(g => {
        const fig = document.createElement('figure'); fig.title = 'Klik untuk mengunduh PNG ini';
        const cap = document.createElement('figcaption'); cap.textContent = g.label;
        fig.appendChild(g.c); fig.appendChild(cap); fig.onclick = () => g.c.toBlob(b => KTT.unduh(b, g.nama.split('/').pop()), 'image/png');
        grid.appendChild(fig);
      });
      tampilTeks();
      $('pcPesan').innerHTML = atur.lynk ? 'Siap. Klik gambar untuk mengunduh satu per satu.' : '<span class="pc-peringatan">Tautan produk lynk belum diisi, jadi balasan DM masih memuat tanda [tempel tautan…].</span>';
    } catch (e) { console.error(e); $('pcPesan').textContent = 'Gagal: ' + e.message; }
  }
  $('pcBuat').onclick = buatPratinjau;
  $('pcZip').onclick = async () => {
    const b = $('pcZip'); b.disabled = true;
    try {
      if (!hasil) await buatPratinjau();
      if (!hasil) throw new Error('materi belum tersusun');
      $('pcPesan').textContent = 'Mengemas ZIP…';
      const zip = new JSZip(), t = hasil.teks, akar = zip.folder('Promosi-' + slug(atur.judul || 'custom-nama-anak'));
      for (const g of hasil.gambar) akar.file(g.nama, g.c.toDataURL('image/png').split(',')[1], { base64: true });
      akar.file('BACA-DULU.txt', t.baca + '\n');
      akar.file('lynk/judul.txt', t.lynkJudul + '\n'); akar.file('lynk/deskripsi.txt', t.lynkDes + '\n'); akar.file('lynk/pesan-terima-kasih.txt', t.terimaKasih + '\n');
      akar.file('lynk/langkah-setelah-bayar.txt', t.setelahBayar + '\n'); akar.file('lynk/tanya-jawab.txt', t.faq + '\n');
      akar.file('lynk/langkah-setelah-bayar.pdf', pdfLangkah());
      akar.file('instagram/caption-carousel.txt', t.carousel + '\n'); akar.file('instagram/story.txt', t.story + '\n'); akar.file('instagram/naskah-reels.txt', t.reels + '\n');
      akar.file('threads/threads.txt', t.threads + '\n'); akar.file('balasan-dm/balasan-cepat.txt', t.dm + '\n');
      KTT.unduh(await zip.generateAsync({ type: 'blob' }), `promosi-${slug(atur.judul || 'custom-nama-anak')}_${atur.cakupan}.zip`);
      $('pcPesan').textContent = 'ZIP diunduh.';
    } catch (e) { console.error(e); $('pcPesan').textContent = 'Gagal: ' + e.message; }
    b.disabled = false;
  };

  KTT._promosiCustom = { atur: () => atur, susunTeks, buatPratinjau, hasil: () => hasil };
})();
