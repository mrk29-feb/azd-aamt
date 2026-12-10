/* Pabrik Lembar · Taman Main: QR "kertas membuka HP", emoji Taman Main, mode nama (personal), dan mesin tema ★ baru
   (warung, paspor, detektif, kebun, dapur, rumah kertas, komik, surat Pak RT, undangan & perlengkapan pesta, label nama, papan misi). */
window.KTT = window.KTT || {};
(function () {
  const L = KTT.L;
  const ASET = 'https://raw.githubusercontent.com/littlefindsbylia/taman-main/main/';

  /* ======================= emoji Taman Main ======================= */
  const cacheE = {};
  const DAFTAR_E = ['roti', 'susu', 'telur', 'permen', 'es_krim', 'teh', 'kue', 'pisang', 'apel', 'nasi', 'mi', 'kerupuk', 'donat', 'pensil', 'buku_tulis', 'sabun', 'toko', 'koin', 'dompet',
    'pesawat', 'kacamata', 'topi_pet', 'payung', 'tas_sekolah', 'buku', 'kunci', 'gembok', 'tanaman', 'bunga', 'bunga_matahari', 'kupu_kupu', 'lebah', 'siput', 'katak', 'burung', 'jamur', 'awan', 'matahari',
    'pohon', 'tetes_air', 'koki', 'stroberi', 'semangka', 'melon', 'anggur', 'jeruk', 'mangkuk', 'sendok', 'piring', 'garpu', 'rumah', 'kasur', 'kursi', 'sofa', 'lampu', 'jendela', 'pintu', 'topi_tinggi',
    'mahkota', 'dasi', 'syal', 'pita', 'kacamata_hitam', 'palet', 'hadiah', 'piala', 'bintang', 'balon', 'kue', 'terompet', 'sikat_gigi', 'kaos', 'sepatu', 'bulan', 'pagi', 'malam', 'jam_weker',
    'boneka_beruang', 'kucing', 'bola', 'kilau', 'tenda', 'mikroskop', 'keranjang', 'kelinci', 'lemon'];
  L.emojiTM = {
    ambil: id => cacheE[id] || null,
    siap: Promise.all([...new Set(DAFTAR_E)].map(id => new Promise(ok => {
      const i = new Image(); i.crossOrigin = 'anonymous';
      i.onload = () => { cacheE[id] = i; ok(); }; i.onerror = () => ok(); i.src = ASET + 'aset/emoji/' + id + '.webp';
    })))
  };
  const E = (ctx, id, x, y, w, h) => { const im = cacheE[id]; if (!im) return false; const s = Math.min(w / im.width, h / im.height); ctx.drawImage(im, x + (w - im.width * s) / 2, y + (h - im.height * s) / 2, im.width * s, im.height * s); return true; };
  L.gambarEmojiTM = E;
  // PDF menunggu emoji siap
  const buatPdf0 = L.buatPdf;
  L.buatPdf = async function (paket) { await L.emojiTM.siap; const lama = L.personalAktif; L.personalAktif = (paket && paket.personal) || null; try { return await buatPdf0.apply(this, arguments); } finally { L.personalAktif = lama; } };
  L.emojiTM.siap.then(() => { if (KTT._lembar && KTT._lembar.render) KTT._lembar.render(); });

  /* ======================= QR & tautan Taman Main ======================= */
  const sumberMain = () => { try { return JSON.parse(localStorage.getItem('pm_sumber') || 'null') || {}; } catch (e) { return {}; } };
  L.alamatTaman = () => (sumberMain().alamat || 'https://main.littlefindsbylia.my.id/').replace(/\/?$/, '/');
  const HADIAH_BAWAAN = { warung: ['Juragan Warung', 'toko'], paspor: ['Penjelajah Nusantara', 'pesawat'], detektif: ['Lencana Detektif', 'kacamata'], kebun: ['Penjelajah Kebun', 'tanaman'],
    koki: ['Koki Cilik', 'koki'], rumahkertas: ['Arsitek Cilik', 'rumah'], komik: ['Komikus Cilik', 'palet'], surat: ['Sahabat Pak RT', 'hadiah'], latihan: ['Juara Latihan', 'piala'] };
  L.infoHadiah = id => { const h = (sumberMain().hadiah || []).find(x => x.id === id); return h ? { nama: h.nama, ikon: h.ikon } : HADIAH_BAWAAN[id] ? { nama: HADIAH_BAWAAN[id][0], ikon: HADIAH_BAWAAN[id][1] } : { nama: 'Stiker hadiah', ikon: 'hadiah' }; };
  L.urlQr = qr => qr.jenis === 'hadiah' ? L.alamatTaman() + '?hadiah=' + encodeURIComponent(qr.id) : L.alamatTaman() + '?main=' + encodeURIComponent(qr.tema) + (qr.m ? '&m=' + encodeURIComponent(qr.m) : '');
  L.namaGameTM = { buah: 'Buah & Sayur', hewan: 'Hewan', kendaraan: 'Kendaraan', profesi: 'Profesi', warna_bentuk: 'Warna & Bentuk', angka: 'Angka 1–10', ktt_uang: 'Warung Pak RT', labirin: 'Labirin Pak RT', cari: 'Cari Pak RT',
    pancing: 'Kolam Pancing', gelembung: 'Gelembung & Kembang Api', pola: 'Pola & Urutan', susunkata: 'Susun Kata', musik: 'Musik Kos', tempel: 'Tempel Stiker', mewarnai: 'Mewarnai', dandani: 'Dandani Pak RT', rawat: 'Rawat Pak RT',
    dapur: 'Dapur Bu Sigap', dapurbebas: 'Dapur Bebas', mandikan: 'Mandikan Hewan', jejak: 'Jejak Huruf & Angka', jam: 'Jam Pak RT', berpakaian: 'Berpakaian' };
  L.gambarQr = function (ctx, url, x, y, s) {
    if (typeof qrcode === 'undefined') { L.kotakBulat(ctx, x, y, s, s, 1, '#EEE', '#999', 0.3); return; }
    const q = qrcode(0, 'M'); q.addData(url); q.make();
    const n = q.getModuleCount(), m = s / (n + 2);
    ctx.save(); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x, y, s, s); ctx.fillStyle = '#000000';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) ctx.fillRect(x + (c + 1) * m, y + (r + 1) * m, m + 0.02, m + 0.02);
    ctx.restore();
  };
  // lencana QR kecil di kepala halaman (dipanggil dari halaman.js)
  L.lencanaQr = function (ctx, hal, x, y, w, h) {
    const qr = hal.qr; if (!qr) return;
    L.kotakBulat(ctx, x, y, w, h, 3, '#FFFFFF', L.warna.garis, 0.6);
    const s = Math.min(w - 4, h - 9);
    L.gambarQr(ctx, L.urlQr(qr), x + (w - s) / 2, y + 1.5, s);
    const label = qr.teks || (qr.jenis === 'hadiah' ? 'Ambil stiker!' : 'Main di HP!');
    L.tulis(ctx, label, x + w / 2, y + s + 2.2, { ukuran: 3.1, jenis: 'judul', rata: 'center', lebar: w - 1 });
  };

  /* ======================= mode nama (personal) ======================= */
  L.personalAktif = null; // { nama, usia, pemberi }
  const gantiNama = s => {
    if (typeof s !== 'string' || s.indexOf('{') < 0) return s;
    const p = L.personalAktif || {};
    return s.replace(/\{nama\}/g, p.nama || 'Sahabat').replace(/\{usia\}/g, p.usia || '…').replace(/\{pemberi\}/g, p.pemberi || '…');
  };
  const gantiObj = v => v && typeof v === 'object' && 'id' in v ? Object.assign({}, v, { id: gantiNama(v.id), en: gantiNama(v.en) }) : gantiNama(v);
  const tb0 = L.tb; L.tb = function (o, b) { return gantiObj(tb0(o, b)); };
  const tulis0 = L.tulis; L.tulis = function (ctx, teks, x, y, o) { return tulis0(ctx, gantiObj(teks), x, y, o); };
  const ukur0 = L.ukurTeks; L.ukurTeks = function (ctx, teks, o) { return ukur0(ctx, gantiObj(teks), o); };
  const info0 = L.infoHalaman;
  L.infoHalaman = function () { const r = info0.apply(this, arguments); r.judul = gantiObj(r.judul); r.instruksi = gantiObj(r.instruksi); return r; };
  const render0 = L.renderHalaman;
  L.renderHalaman = function (paket) { const lama = L.personalAktif; L.personalAktif = paket.personal || null; try { return render0.apply(this, arguments); } finally { L.personalAktif = lama; } };
  const cover0 = L.gambarCover;
  L.gambarCover = function (ctx, paket) {
    cover0.apply(this, arguments);
    const p = paket.personal; if (!p || !p.nama || L.byLia()) return;
    const K = L.ukuranKertas(paket), W = K.w, teks = 'Milik ' + p.nama;
    ctx.save(); ctx.font = L.fontPx(7, 'judul'); const w = ctx.measureText(teks).width + 18;
    ctx.translate(W / 2, K.h - 66); ctx.rotate(-0.03);
    L.kotakBulat(ctx, -w / 2, -7, w, 14, 7, '#E8574B', L.warna.garis, 0.8);
    ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillText(teks, 0, 0.6); ctx.restore();
    void W;
  };

  /* ======================= alat bantu gambar ======================= */
  const tinta = () => L.warna.tinta, garis = () => L.warna.garis;
  function potong(ctx, x, y, w, h, r) {
    ctx.save(); ctx.setLineDash([2, 1.4]); ctx.strokeStyle = '#8A7D84'; ctx.lineWidth = 0.35;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r || 2); ctx.stroke(); ctx.restore();
  }
  function lipat(ctx, x1, y1, x2, y2) { ctx.save(); ctx.setLineDash([0.6, 1.2]); ctx.strokeStyle = '#489496'; ctx.lineWidth = 0.45; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore(); }
  function gunting(ctx, x, y) { L.tulis(ctx, '✂', x, y - 2.5, { ukuran: 4.5, warna: '#8A7D84' }); }
  function garisIsi(ctx, x1, x2, y) { ctx.save(); ctx.strokeStyle = L.warna.abu; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke(); ctx.restore(); }
  function lingkaran(ctx, cx, cy, r, isi, tepi, tebal, putus) { ctx.save(); if (putus) ctx.setLineDash([1.6, 1.2]); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); if (isi) { ctx.fillStyle = isi; ctx.fill(); } if (tepi) { ctx.strokeStyle = tepi; ctx.lineWidth = tebal || 0.5; ctx.stroke(); } ctx.restore(); }
  const rp = n => 'Rp' + Number(n).toLocaleString('id-ID');
  const mesinBaru = (id, def) => { L.mesin[id] = Object.assign({ kelompok: 'kreasi', tanpaKunci: true, opsiBawaan: {}, opsiUI: [], buat: () => ({}), instruksi: () => '' }, def); };

  /* ======================= halaman QR hadiah ======================= */
  mesinBaru('qr_hadiah', {
    nama: { id: 'QR stiker hadiah (Taman Main)', en: 'Reward QR (Taman Main)' }, kelompok: 'penutup', halamanPenuh: true,
    opsiBawaan: { hadiah: 'detektif', judul: 'Misi Selesai!' },
    opsiUI: [{ kunci: 'hadiah', label: 'Stiker hadiah', jenis: 'pilih', pilihan: Object.keys(HADIAH_BAWAAN).map(k => [k, HADIAH_BAWAAN[k][0]]) }, { kunci: 'judul', label: 'Judul', jenis: 'teks' }],
    ringkas: o => L.infoHadiah(o.hadiah).nama,
    gambar(ctx, area, d, og, konteks, opsi) {
      const W = area.x * 2 + area.w, H = area.y * 2 + area.h + 14, h = L.infoHadiah(opsi.hadiah);
      ctx.save(); ctx.fillStyle = L.warna.krem; ctx.fillRect(0, 0, W, H); ctx.restore();
      L.kotakBulat(ctx, 10, 10, W - 20, H - 28, 6, null, garis(), 1.2);
      L.tulis(ctx, opsi.judul || 'Misi Selesai!', W / 2, 22, { ukuran: 16, jenis: 'judul', rata: 'center', warna: garis(), lebar: W - 40 });
      L.tulis(ctx, 'Hebat, {nama}! Semua misi di buku ini sudah kamu selesaikan.', W / 2, 44, { ukuran: 6, rata: 'center', lebar: W - 50 });
      // stiker
      lingkaran(ctx, W / 2, 86, 22, '#FFFFFF', garis(), 0.8);
      if (!E(ctx, h.ikon, W / 2 - 16, 70, 32, 32)) L.tulis(ctx, '★', W / 2, 74, { ukuran: 20, rata: 'center', warna: '#F2B53A' });
      L.tulis(ctx, 'Stiker hadiah: ' + h.nama, W / 2, 112, { ukuran: 7, jenis: 'judul', rata: 'center', warna: L.warna.aksen, lebar: W - 40 });
      // QR
      const s = 62, qx = W / 2 - s / 2, qy = 126;
      L.kotakBulat(ctx, qx - 5, qy - 5, s + 10, s + 10, 5, '#FFFFFF', garis(), 0.9);
      L.gambarQr(ctx, L.urlQr({ jenis: 'hadiah', id: opsi.hadiah }), qx, qy, s);
      L.tulis(ctx, 'Untuk orang tua: pindai QR ini dengan kamera HP yang dipakai untuk Taman Main. Stiker langsung masuk ke Buku Stiker 📒.', W / 2, qy + s + 10, { ukuran: 4.6, rata: 'center', lebar: W - 60 });
      L.tulis(ctx, 'Stiker ini hanya bisa didapat dari buku cetak little finds by Lia.', W / 2, qy + s + 24, { ukuran: 4, rata: 'center', lebar: W - 60, warna: '#7A6A72' });
      L.gambarPustaka(ctx, 'pakrt_stempel', 24, H - 70, 40, 46, 'kiri');
      L.gambarPustaka(ctx, 'pipit_menang', W - 64, H - 74, 40, 50, 'kanan');
    }
  });

  /* ======================= WARUNG PAK RT ======================= */
  const BARANG = [['roti', 'Roti', 5000], ['susu', 'Susu', 6000], ['telur', 'Telur', 2000], ['permen', 'Permen', 500], ['es_krim', 'Es krim', 4000], ['teh', 'Teh', 3000], ['kue', 'Kue', 2500],
    ['pisang', 'Pisang', 1500], ['apel', 'Apel', 3000], ['nasi', 'Nasi', 5000], ['mi', 'Mi', 3500], ['kerupuk', 'Kerupuk', 1000], ['donat', 'Donat', 2500], ['pensil', 'Pensil', 2000], ['buku_tulis', 'Buku tulis', 4000], ['sabun', 'Sabun', 3000]];
  const UANG = [[1000, '#9FCF8A'], [2000, '#B7B3D8'], [5000, '#E6C08A'], [10000, '#D79AA8'], [20000, '#8FC7C2']];
  function gambarWarung(ctx, a, d, og, konteks, opsi) {
    const v = opsi.varian, x = a.x, y = a.y, w = a.w;
    if (v === 'papan_nama') {
      // atap belang
      const ya = y + 4; for (let i = 0; i < 10; i++) { ctx.save(); ctx.fillStyle = i % 2 ? '#FFFFFF' : '#E8574B'; ctx.beginPath(); ctx.moveTo(x + i * w / 10, ya); ctx.lineTo(x + (i + 1) * w / 10, ya); ctx.lineTo(x + (i + 1) * w / 10, ya + 16); ctx.arc(x + (i + 0.5) * w / 10, ya + 16, w / 20, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.strokeStyle = garis(); ctx.lineWidth = 0.5; ctx.stroke(); ctx.restore(); }
      L.kotakBulat(ctx, x + 6, ya + 30, w - 12, 62, 5, '#FFF1B8', garis(), 1);
      L.tulis(ctx, 'WARUNG', x + w / 2, ya + 36, { ukuran: 12, jenis: 'judul', rata: 'center', warna: garis() });
      if (L.personalAktif && L.personalAktif.nama) L.tulis(ctx, L.personalAktif.nama.toUpperCase(), x + w / 2, ya + 54, { ukuran: 15, jenis: 'judul', rata: 'center', warna: '#E8574B', lebar: w - 30 });
      else garisIsi(ctx, x + 30, x + w - 30, ya + 72);
      E(ctx, 'toko', x + 12, ya + 38, 22, 22); E(ctx, 'koin', x + w - 34, ya + 38, 22, 22);
      potong(ctx, x + 4, ya - 1, w - 8, 96, 4); gunting(ctx, x + 2, ya - 1);
      // BUKA / TUTUP
      const yb = ya + 108, wb = (w - 18) / 2;
      [['BUKA', '#7BC47F'], ['TUTUP', '#E8574B']].forEach(([t, c], i) => {
        const bx = x + 6 + i * (wb + 6);
        L.kotakBulat(ctx, bx, yb, wb, 46, 6, c, garis(), 0.9);
        L.tulis(ctx, t, bx + wb / 2, yb + 12, { ukuran: 14, jenis: 'judul', rata: 'center', warna: '#FFFFFF' });
        L.tulis(ctx, i ? 'Sampai besok ya!' : 'Silakan belanja!', bx + wb / 2, yb + 32, { ukuran: 4.6, rata: 'center', warna: '#FFFFFF' });
        potong(ctx, bx - 2, yb - 2, wb + 4, 50, 7);
      });
      L.tulis(ctx, 'Tempel papan di meja atau kardus. Balik tanda BUKA/TUTUP sesuai jam warung.', x + w / 2, yb + 56, { ukuran: 4, rata: 'center', lebar: w - 20, warna: '#7A6A72' });
      return;
    }
    if (v === 'label_harga') {
      const kol = 4, bar = 4, cw = w / kol, ch = (a.h - 4) / bar;
      d.barang.forEach((b, i) => {
        const bx = x + (i % kol) * cw + 2, by = y + Math.floor(i / kol) * ch + 2, bw = cw - 4, bh = ch - 4;
        potong(ctx, bx, by, bw, bh, 4);
        ctx.save(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(bx + bw / 2, by + 5, 1.6, 0, 7); ctx.strokeStyle = garis(); ctx.lineWidth = 0.3; ctx.stroke(); ctx.restore();
        E(ctx, b[0], bx + bw / 2 - 11, by + 8, 22, 22);
        L.tulis(ctx, b[1], bx + bw / 2, by + 31, { ukuran: 4.6, jenis: 'judul', rata: 'center', lebar: bw - 4 });
        if (opsi.harga === 'isi') { L.tulis(ctx, 'Rp', bx + 5, by + bh - 10, { ukuran: 4.4 }); garisIsi(ctx, bx + 12, bx + bw - 5, by + bh - 5); }
        else L.tulis(ctx, rp(b[2]), bx + bw / 2, by + bh - 12, { ukuran: 6, jenis: 'judul', rata: 'center', warna: '#E8574B' });
      });
      return;
    }
    if (v === 'menu') {
      L.kotakBulat(ctx, x + 10, y + 2, w - 20, a.h - 6, 6, '#2F4A3F', garis(), 1.2);
      L.tulis(ctx, 'MENU HARI INI', x + w / 2, y + 10, { ukuran: 11, jenis: 'judul', rata: 'center', warna: '#FFF1B8' });
      d.barang.slice(0, 8).forEach((b, i) => {
        const by = y + 30 + i * 22;
        E(ctx, b[0], x + 20, by, 16, 16);
        L.tulis(ctx, b[1], x + 42, by + 3, { ukuran: 6.4, jenis: 'judul', warna: '#FFFFFF' });
        ctx.save(); ctx.strokeStyle = '#FFF1B8'; ctx.setLineDash([0.8, 1.6]); ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(x + 80, by + 10); ctx.lineTo(x + w - 62, by + 10); ctx.stroke(); ctx.restore();
        L.tulis(ctx, 'Rp', x + w - 58, by + 3, { ukuran: 5.6, warna: '#FFFFFF' });
        ctx.save(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(x + w - 48, by + 11); ctx.lineTo(x + w - 22, by + 11); ctx.stroke(); ctx.restore();
      });
      return;
    }
    if (v === 'nota') {
      const cw = (w - 6) / 2, ch = (a.h - 6) / 2;
      for (let i = 0; i < 4; i++) {
        const bx = x + (i % 2) * (cw + 6), by = y + Math.floor(i / 2) * (ch + 6);
        potong(ctx, bx, by, cw, ch, 2);
        L.tulis(ctx, 'NOTA WARUNG', bx + cw / 2, by + 4, { ukuran: 5.6, jenis: 'judul', rata: 'center' });
        L.tulis(ctx, 'No. ____   Tgl. ________', bx + cw / 2, by + 11, { ukuran: 3.8, rata: 'center', warna: '#7A6A72' });
        const kol = [bx + 4, bx + cw * 0.52, bx + cw * 0.68, bx + cw - 4];
        L.tulis(ctx, 'Barang', kol[0], by + 18, { ukuran: 3.8, jenis: 'judul' }); L.tulis(ctx, 'Jml', kol[1], by + 18, { ukuran: 3.8, jenis: 'judul' }); L.tulis(ctx, 'Harga', kol[3], by + 18, { ukuran: 3.8, jenis: 'judul', rata: 'right' });
        for (let r = 0; r < 5; r++) garisIsi(ctx, bx + 4, bx + cw - 4, by + 30 + r * 8.5);
        L.tulis(ctx, 'TOTAL  Rp', bx + 4, by + ch - 18, { ukuran: 4.6, jenis: 'judul' }); garisIsi(ctx, bx + 32, bx + cw - 4, by + ch - 13);
        L.tulis(ctx, 'Terima kasih sudah belanja! 🐾', bx + cw / 2, by + ch - 8, { ukuran: 3.6, rata: 'center', warna: '#7A6A72' });
      }
      return;
    }
    if (v === 'uang') {
      const bw = (w - 6) / 2, bh = 30;
      UANG.slice(0, 4).forEach(([n, c], i) => [0, 1].forEach(k => {
        const bx = x + k * (bw + 6), by = y + i * (bh + 5);
        L.kotakBulat(ctx, bx, by, bw, bh, 2, c, garis(), 0.6);
        L.kotakBulat(ctx, bx + 2.5, by + 2.5, bw - 5, bh - 5, 1.5, null, 'rgba(58,34,46,.45)', 0.3);
        lingkaran(ctx, bx + 16, by + bh / 2, 10, '#FFFFFF', garis(), 0.4);
        if (!L.gambarPustaka(ctx, 'pakrt_main', bx + 7, by + 6, 18, 18)) E(ctx, 'kucing', bx + 8, by + 7, 16, 16);
        L.tulis(ctx, rp(n), bx + bw - 6, by + 6, { ukuran: 8, jenis: 'judul', rata: 'right' });
        L.tulis(ctx, 'UANG MAINAN · WARUNG PAK RT', bx + bw - 6, by + bh - 8, { ukuran: 2.8, rata: 'right', warna: 'rgba(46,31,40,.7)' });
      }));
      const yk = y + 4 * (bh + 5) + 2;
      [500, 500, 500, 1000, 1000, 1000, 200, 200, 200, 100, 100, 100].forEach((n, i) => {
        const cx = x + 11 + (i % 6) * (w - 22) / 5, cy = yk + 10 + Math.floor(i / 6) * 22;
        lingkaran(ctx, cx, cy, 9, n >= 1000 ? '#E6C08A' : '#D9D4CF', garis(), 0.5); lingkaran(ctx, cx, cy, 7.4, null, 'rgba(58,34,46,.4)', 0.25);
        L.tulis(ctx, String(n), cx, cy - 2.4, { ukuran: 4.6, jenis: 'judul', rata: 'center' });
      });
      L.tulis(ctx, 'Uang mainan, bukan uang sungguhan. Gunting di garis luar.', x + w / 2, a.y + a.h - 6, { ukuran: 3.6, rata: 'center', warna: '#7A6A72' });
      return;
    }
    if (v === 'pesanan') {
      const cw = (w - 6) / 2, ch = (a.h - 12) / 3;
      d.pesanan.forEach((ps, i) => {
        const bx = x + (i % 2) * (cw + 6), by = y + Math.floor(i / 2) * (ch + 6);
        L.kotakBulat(ctx, bx, by, cw, ch, 4, '#FFFFFF', garis(), 0.6);
        L.tulis(ctx, 'Pesanan ' + ps.nama, bx + 4, by + 3, { ukuran: 5, jenis: 'judul' });
        ps.isi.forEach((it, j) => {
          const iy = by + 12 + j * 13;
          E(ctx, it.b[0], bx + 4, iy, 11, 11);
          L.tulis(ctx, `${it.n} × ${it.b[1]}`, bx + 17, iy + 2.5, { ukuran: 4.4 });
          L.tulis(ctx, opsi.tingkat === 'sulit' ? '= Rp ______' : `@ ${rp(it.b[2])}`, bx + cw - 4, iy + 2.5, { ukuran: 4, rata: 'right', warna: '#7A6A72' });
        });
        L.tulis(ctx, 'Total: Rp', bx + 4, by + ch - 9, { ukuran: 4.6, jenis: 'judul' });
        if (og.kunci) L.tulis(ctx, rp(ps.total).replace('Rp', ''), bx + 26, by + ch - 9, { ukuran: 4.6, jenis: 'judul', warna: L.warna.jejak });
        else garisIsi(ctx, bx + 26, bx + cw - 6, by + ch - 4);
      });
    }
  }
  mesinBaru('alat_peran', {
    nama: { id: 'Warung Pak RT (main peran)', en: 'Play shop props' }, tokoh: 'dodo_receh',
    opsiBawaan: { varian: 'papan_nama', harga: 'tertulis', tingkat: 'mudah' },
    opsiUI: [{ kunci: 'varian', label: 'Isi', jenis: 'pilih', pilihan: [['papan_nama', 'Papan nama + tanda BUKA/TUTUP'], ['label_harga', 'Label harga barang'], ['menu', 'Papan menu'], ['nota', 'Nota belanja'], ['uang', 'Uang mainan'], ['pesanan', 'Kartu pesanan (hitung total)']] },
      { kunci: 'harga', label: 'Label harga', jenis: 'pilih', pilihan: [['tertulis', 'Harga sudah tertulis'], ['isi', 'Anak menulis harga sendiri']] },
      { kunci: 'tingkat', label: 'Kartu pesanan', jenis: 'pilih', pilihan: [['mudah', 'Harga satuan tertulis'], ['sulit', 'Anak menghitung sendiri']] }],
    judul: o => ({ papan_nama: 'Papan Warung', label_harga: 'Label Harga', menu: 'Papan Menu', nota: 'Nota Belanja', uang: 'Uang Mainan', pesanan: 'Kartu Pesanan Pembeli' })[o.varian],
    instruksi: o => ({ papan_nama: 'Tulis nama warungmu, warnai, lalu gunting. Warung siap dibuka!', label_harga: 'Gunting label harga dan taruh di depan barang-barang mainanmu.', menu: 'Tulis harga setiap menu. Pembeli boleh memilih!',
      nota: 'Jadi kasir! Catat belanjaan pembeli di nota, lalu hitung totalnya.', uang: 'Gunting uang mainan ini untuk bermain jual-beli bersama keluarga.', pesanan: 'Pembeli datang! Hitung total belanja di setiap kartu pesanan.' })[o.varian],
    ringkas: o => o.varian,
    buat(rng, opsi) {
      const barang = rng.kocok(BARANG);
      const nama = rng.kocok(['Pipit', 'Dodo', 'Tata', 'Bu Sigap', 'Mbah Kapan', 'Pak Irit']);
      const pesanan = nama.map(n => { const isi = rng.kocok(BARANG).slice(0, rng.int(2, 3)).map(b => ({ b, n: rng.int(1, 3) })); return { nama: n, isi, total: isi.reduce((s, it) => s + it.n * it.b[2], 0) }; });
      return { barang: barang.slice(0, 16), pesanan };
    },
    gambar: gambarWarung
  });
  L.mesin.alat_peran.tanpaKunciVarian = v => v !== 'pesanan';
  L.mesin.alat_peran.tanpaKunci = false;

  /* ======================= PASPOR NUSANTARA ======================= */
  const DAERAH = [
    ['Aceh', 'Sumatra', 'Mie Aceh', 'Rumoh Aceh', 'Gajah Sumatra', 'Gambar gajah yang sedang mandi di sungai.'],
    ['Sumatra Utara', 'Sumatra', 'Bika Ambon', 'Rumah Bolon', 'Orangutan', 'Hitung: berapa jari tangan dan kakimu? Orangutan juga punya sebanyak itu!'],
    ['Sumatra Barat', 'Sumatra', 'Rendang', 'Rumah Gadang', 'Harimau Sumatra', 'Atap Rumah Gadang runcing seperti tanduk. Gambarlah!'],
    ['DKI Jakarta', 'Jawa', 'Kerak Telor', 'Rumah Kebaya', 'Elang Bondol', 'Sebutkan 3 kendaraan yang ada di kota besar.'],
    ['Jawa Barat', 'Jawa', 'Surabi', 'Rumah Julang Ngapak', 'Macan Tutul Jawa', 'Macan tutul punya bintik. Gambar 10 bintik di kotak!'],
    ['Jawa Tengah', 'Jawa', 'Lumpia', 'Joglo', 'Burung Kepodang', 'Warnai burung kepodang dengan warna kuning.'],
    ['DI Yogyakarta', 'Jawa', 'Gudeg', 'Bangsal Kencono', 'Burung Perkutut', 'Gudeg rasanya manis. Tulis 2 makanan manis kesukaanmu.'],
    ['Jawa Timur', 'Jawa', 'Rawon', 'Joglo Situbondo', 'Ayam Bekisar', 'Kuah rawon berwarna hitam. Warna apa makanan kesukaanmu?'],
    ['Bali', 'Bali', 'Ayam Betutu', 'Gapura Candi Bentar', 'Jalak Bali', 'Jalak Bali berbulu putih. Gambar burungnya terbang di langit.'],
    ['Kalimantan Timur', 'Kalimantan', 'Amplang', 'Rumah Lamin', 'Pesut Mahakam', 'Pesut berenang di Sungai Mahakam. Gambar ombak di sungai!'],
    ['Sulawesi Selatan', 'Sulawesi', 'Coto Makassar', 'Tongkonan', 'Anoa', 'Atap Tongkonan seperti perahu. Gambar perahumu sendiri!'],
    ['Nusa Tenggara Timur', 'Nusa Tenggara', "Se'i", 'Mbaru Niang', 'Komodo', 'Komodo adalah kadal terbesar di dunia. Ukur panjang meja dengan jengkalmu!'],
    ['Maluku', 'Maluku', 'Ikan Kuah Kuning', 'Baileo', 'Burung Nuri', 'Maluku terkenal dengan rempah. Cium bau cengkih atau kayu manis di dapur.'],
    ['Papua', 'Papua', 'Papeda', 'Honai', 'Burung Cenderawasih', 'Cenderawasih berbulu indah. Warnai dengan warna-warna cerah!']
  ];
  L.daerahPaspor = DAERAH;
  function gambarPaspor(ctx, a, d, og, konteks, opsi) {
    const x = a.x, y = a.y, w = a.w, h = a.h;
    if (opsi.varian === 'identitas') {
      L.kotakBulat(ctx, x + 8, y + 2, w - 16, h - 8, 6, '#21507A', garis(), 1);
      L.tulis(ctx, 'PASPOR', x + w / 2, y + 10, { ukuran: 14, jenis: 'judul', rata: 'center', warna: '#F6D77B' });
      L.tulis(ctx, 'PENJELAJAH NUSANTARA', x + w / 2, y + 27, { ukuran: 7, jenis: 'judul', rata: 'center', warna: '#FFFFFF' });
      E(ctx, 'pesawat', x + w / 2 - 12, y + 38, 24, 24);
      L.kotakBulat(ctx, x + 16, y + 70, w - 32, h - 84, 4, '#FFFFFF', garis(), 0.6);
      L.kotakBulat(ctx, x + 22, y + 78, 46, 58, 3, '#F3EEE8', garis(), 0.5);
      L.tulis(ctx, 'Tempel foto atau gambar wajahmu', x + 45, y + 100, { ukuran: 3.6, rata: 'center', lebar: 40, warna: '#9A8E95' });
      const isian = [['Nama', (L.personalAktif && L.personalAktif.nama) || ''], ['Tanggal lahir', ''], ['Kota asal', ''], ['Hobi', ''], ['Cita-cita', '']];
      isian.forEach(([k, val], i) => {
        const iy = y + 80 + i * 12;
        L.tulis(ctx, k, x + 74, iy, { ukuran: 3.8, warna: '#7A6A72' });
        if (val) L.tulis(ctx, val, x + 74, iy + 4, { ukuran: 5.4, jenis: 'judul' }); else garisIsi(ctx, x + 74, x + w - 24, iy + 9);
      });
      L.tulis(ctx, 'Cap jempol', x + 45, y + 142, { ukuran: 3.8, rata: 'center', warna: '#7A6A72' });
      lingkaran(ctx, x + 45, y + 160, 12, null, L.warna.abu, 0.4, true);
      L.tulis(ctx, 'Tanda tangan', x + 74, y + 146, { ukuran: 3.8, warna: '#7A6A72' }); garisIsi(ctx, x + 74, x + w - 24, y + 164);
      L.tulis(ctx, 'Setiap daerah yang kamu jelajahi mendapat satu cap. Kumpulkan semuanya!', x + w / 2, y + h - 40, { ukuran: 4.6, rata: 'center', lebar: w - 48 });
      return;
    }
    if (opsi.varian === 'cap') {
      const kol = 4, r = 19, ruang = w / kol;
      DAERAH.forEach((dr, i) => {
        const cx = x + ruang * (i % kol) + ruang / 2, cy = y + 24 + Math.floor(i / kol) * 46;
        const warna = ['#E8574B', '#489496', '#F2B53A', '#7B6BB0'][i % 4];
        lingkaran(ctx, cx, cy, r + 2, null, '#8A7D84', 0.3, true);
        lingkaran(ctx, cx, cy, r, null, warna, 1.1); lingkaran(ctx, cx, cy, r - 3, null, warna, 0.4);
        L.tulis(ctx, 'CAP', cx, cy - 11, { ukuran: 3.4, jenis: 'judul', rata: 'center', warna });
        L.tulis(ctx, dr[0], cx, cy - 4, { ukuran: dr[0].length > 12 ? 3.4 : 4.2, jenis: 'judul', rata: 'center', warna, lebar: r * 1.7 });
        L.tulis(ctx, '✓ DIJELAJAHI', cx, cy + 9, { ukuran: 2.8, rata: 'center', warna });
      });
      return;
    }
    const dr = DAERAH[Math.max(0, Math.min(DAERAH.length - 1, (Number(opsi.daerah) || 1) - 1))];
    L.kotakBulat(ctx, x, y, w, 24, 5, '#21507A', garis(), 0.8);
    L.tulis(ctx, dr[0], x + 8, y + 4, { ukuran: 9, jenis: 'judul', warna: '#FFFFFF' });
    L.tulis(ctx, 'Pulau ' + dr[1], x + w - 8, y + 8, { ukuran: 5, rata: 'right', warna: '#F6D77B' });
    const kotak = [['🍲 Makanan khas', dr[2], 'Gambar makanannya'], ['🏠 Rumah adat', dr[3], 'Gambar rumahnya'], ['🐾 Hewan khas', dr[4], 'Gambar hewannya']];
    const kw = (w - 8) / 3;
    kotak.forEach(([j, isi, gb], i) => {
      const bx = x + i * (kw + 4), by = y + 30;
      L.kotakBulat(ctx, bx, by, kw, 82, 4, '#FFFFFF', garis(), 0.5);
      L.tulis(ctx, j, bx + kw / 2, by + 3, { ukuran: 4, rata: 'center', warna: '#7A6A72' });
      L.tulis(ctx, isi, bx + kw / 2, by + 9, { ukuran: 5.2, jenis: 'judul', rata: 'center', lebar: kw - 6 });
      L.kotakBulat(ctx, bx + 4, by + 24, kw - 8, 54, 3, null, L.warna.abu, 0.3);
      L.tulis(ctx, gb, bx + kw / 2, by + 47, { ukuran: 3.4, rata: 'center', warna: '#B9AFA6', lebar: kw - 12 });
    });
    L.kotakBulat(ctx, x, y + 118, w - 56, 52, 4, L.warna.sorot1, garis(), 0.5);
    L.tulis(ctx, 'Misi penjelajah', x + 5, y + 122, { ukuran: 5.4, jenis: 'judul' });
    L.tulis(ctx, dr[5], x + 5, y + 131, { ukuran: 4.8, lebar: w - 66 });
    garisIsi(ctx, x + 5, x + w - 62, y + 158); garisIsi(ctx, x + 5, x + w - 62, y + 166);
    lingkaran(ctx, x + w - 25, y + 144, 22, null, '#8A7D84', 0.5, true);
    L.tulis(ctx, 'Tempel cap di sini', x + w - 25, y + 140, { ukuran: 3.6, rata: 'center', lebar: 30, warna: '#9A8E95' });
    L.tulis(ctx, 'Tanggal dijelajahi: ____________   Bersama: ____________', x, y + 178, { ukuran: 4.2, warna: '#7A6A72' });
  }
  mesinBaru('paspor', {
    nama: { id: 'Paspor Nusantara', en: 'Indonesia passport' }, tokoh: 'pipit_melambai',
    opsiBawaan: { varian: 'daerah', daerah: 1 },
    opsiUI: [{ kunci: 'varian', label: 'Halaman', jenis: 'pilih', pilihan: [['identitas', 'Halaman identitas'], ['daerah', 'Halaman daerah'], ['cap', 'Lembar stiker cap']] },
      { kunci: 'daerah', label: 'Daerah (1–14)', jenis: 'pilih', pilihan: DAERAH.map((dr, i) => [String(i + 1), dr[0]]) }],
    judul: o => o.varian === 'identitas' ? 'Paspor Penjelajah' : o.varian === 'cap' ? 'Stiker Cap Daerah' : 'Jelajah ' + DAERAH[(Number(o.daerah) || 1) - 1][0],
    instruksi: o => o.varian === 'identitas' ? 'Isi data dirimu. Paspor ini milikmu, Penjelajah!' : o.varian === 'cap' ? 'Gunting cap daerah, lalu tempel setelah misinya selesai.' : 'Kenali daerah ini, kerjakan misinya, lalu tempel capnya!',
    ringkas: o => o.varian === 'daerah' ? DAERAH[(Number(o.daerah) || 1) - 1][0] : o.varian,
    gambar: gambarPaspor
  });

  /* ======================= DETEKTIF ======================= */
  const KASUS = [
    { judul: 'Kasus Celengan Dodo', cerita: 'Celengan ayam milik Dodo hilang dari meja kos! Pak RT melihat seseorang lewat sebelum celengan hilang. Bantu Pak RT mencari pelakunya.', barang: 'celengan' },
    { judul: 'Kasus Kue Bu Sigap', cerita: 'Kue bolu Bu Sigap yang baru keluar dari oven tinggal separuh. Ada remah kue di lantai! Siapa yang mengambilnya?', barang: 'kue' },
    { judul: 'Kasus Sandal Mbah Kapan', cerita: 'Sandal kesayangan Mbah Kapan tertukar dengan sandal orang lain. Pak RT harus menemukan siapa yang memakainya.', barang: 'sandal' },
    { judul: 'Kasus Bola yang Pecahkan Pot', cerita: 'Pot bunga di depan kos pecah terkena bola. Semua warga bilang "bukan aku". Ayo selidiki!', barang: 'bola' }
  ];
  const WARGA = ['Dodo', 'Tata', 'Pipit', 'Bu Tagih', 'Mbah Kapan', 'Pak Irit'];
  const ATRIBUT = { topi: [['pakai topi', 'tidak pakai topi']], baju: ['merah', 'biru', 'hijau'], bawa: ['payung', 'tas', 'buku'] };
  const WARNA_BAJU = { merah: '#E8574B', biru: '#4A7FC1', hijau: '#5BAE6A' };
  const EMO_BAWA = { payung: 'payung', tas: 'tas_sekolah', buku: 'buku' };
  mesinBaru('berkas_kasus', {
    nama: { id: 'Berkas kasus detektif', en: 'Detective case file' }, tokoh: 'pakrt_mengintip',
    opsiBawaan: { kasus: 1 },
    opsiUI: [{ kunci: 'kasus', label: 'Kasus', jenis: 'pilih', pilihan: KASUS.map((k, i) => [String(i + 1), k.judul]) }],
    judul: o => 'Berkas ' + KASUS[(Number(o.kasus) || 1) - 1].judul,
    instruksi: () => '{nama}, kamu sekarang Detektif Cilik! Baca berkas ini, lalu kerjakan teka-teki berikutnya untuk mengumpulkan petunjuk.',
    ringkas: o => KASUS[(Number(o.kasus) || 1) - 1].judul,
    gambar(ctx, a, d, og, konteks, opsi) {
      const k = KASUS[(Number(opsi.kasus) || 1) - 1], x = a.x, y = a.y, w = a.w;
      L.kotakBulat(ctx, x + 4, y, w - 8, 120, 4, '#F3E0B5', garis(), 0.9);
      L.kotakBulat(ctx, x + 4, y - 4, 50, 10, 3, '#F3E0B5', garis(), 0.9);
      L.tulis(ctx, 'RAHASIA', x + w - 14, y + 6, { ukuran: 7, jenis: 'judul', rata: 'right', warna: '#E8574B' });
      L.tulis(ctx, k.judul, x + 12, y + 8, { ukuran: 8, jenis: 'judul' });
      L.tulis(ctx, k.cerita, x + 12, y + 22, { ukuran: 5.4, lebar: w - 70 });
      if (!L.gambarPustaka(ctx, 'pakrt_mengintip', x + w - 58, y + 30, 48, 60, 'kanan')) E(ctx, 'kacamata', x + w - 50, y + 40, 36, 36);
      L.tulis(ctx, 'Detektif yang bertugas:', x + 12, y + 92, { ukuran: 4.6, jenis: 'judul' });
      if (L.personalAktif && L.personalAktif.nama) L.tulis(ctx, L.personalAktif.nama, x + 62, y + 91, { ukuran: 6, jenis: 'judul', warna: L.warna.aksen }); else garisIsi(ctx, x + 62, x + w - 70, y + 98);
      L.tulis(ctx, 'Daftar warga yang ada di kos saat kejadian:', x + 4, y + 130, { ukuran: 5, jenis: 'judul' });
      WARGA.forEach((n, i) => {
        const bx = x + 4 + (i % 3) * (w - 8) / 3, by = y + 140 + Math.floor(i / 3) * 34;
        L.kotakBulat(ctx, bx + 2, by, (w - 8) / 3 - 4, 30, 4, '#FFFFFF', garis(), 0.5);
        lingkaran(ctx, bx + 14, by + 15, 9, L.warna.sorot1, garis(), 0.4);
        L.tulis(ctx, n[0], bx + 14, by + 11, { ukuran: 7, jenis: 'judul', rata: 'center' });
        L.tulis(ctx, n, bx + 27, by + 11, { ukuran: 5, jenis: 'judul' });
      });
    }
  });
  function buatDeduksi(rng, opsi) {
    const n = opsi.tingkat === 'mudah' ? 4 : 6;
    for (let coba = 0; coba < 200; coba++) {
      const orang = rng.kocok(WARGA).slice(0, n).map(nama => ({ nama, topi: rng() < 0.5, baju: rng.pilih(ATRIBUT.baju), bawa: rng.pilih(ATRIBUT.bawa) }));
      const pelaku = rng.int(0, n - 1), p = orang[pelaku];
      const calon = [
        { t: p.topi ? 'Pelaku memakai topi.' : 'Pelaku tidak memakai topi.', f: o => o.topi === p.topi },
        { t: `Baju pelaku berwarna ${p.baju}.`, f: o => o.baju === p.baju },
        { t: `Pelaku membawa ${p.bawa}.`, f: o => o.bawa === p.bawa },
        ...ATRIBUT.baju.filter(b => b !== p.baju).map(b => ({ t: `Baju pelaku bukan ${b}.`, f: o => o.baju !== b })),
        ...ATRIBUT.bawa.filter(b => b !== p.bawa).map(b => ({ t: `Pelaku tidak membawa ${b}.`, f: o => o.bawa !== b }))
      ];
      const jml = opsi.tingkat === 'mudah' ? 2 : 3;
      const pilih = rng.kocok(calon).slice(0, jml);
      const sisa = orang.filter(o => pilih.every(c => c.f(o)));
      // setiap petunjuk harus berguna dan hasilnya tunggal
      if (sisa.length === 1 && pilih.every((c, i) => orang.filter(o => pilih.filter((_, j) => j !== i).every(c2 => c2.f(o))).length > 1)) return { orang, pelaku, petunjuk: pilih.map(c => c.t) };
    }
    return { orang: [{ nama: 'Dodo', topi: true, baju: 'merah', bawa: 'tas' }], pelaku: 0, petunjuk: ['Pelaku memakai topi.'] };
  }
  mesinBaru('deduksi', {
    nama: { id: 'Siapa pelakunya? (logika)', en: 'Who did it? (logic)' }, kelompok: 'teka-teki', tanpaKunci: false, tokoh: 'pakrt_mengintip',
    opsiBawaan: { tingkat: 'sedang' },
    opsiUI: [{ kunci: 'tingkat', label: 'Tingkat', jenis: 'pilih', pilihan: [['mudah', '4 tersangka, 2 petunjuk'], ['sedang', '6 tersangka, 3 petunjuk']] }],
    judul: () => 'Siapa pelakunya?',
    instruksi: () => 'Baca petunjuk saksi satu per satu. Coret tersangka yang tidak cocok. Siapa yang tersisa?',
    ringkas: o => o.tingkat,
    buat: buatDeduksi,
    gambar(ctx, a, d, og) {
      const x = a.x, y = a.y, w = a.w, n = d.orang.length, kol = 3, cw = w / kol, ch = 62;
      d.orang.forEach((o, i) => {
        const bx = x + (i % kol) * cw + 2, by = y + Math.floor(i / kol) * (ch + 4), bw = cw - 4;
        L.kotakBulat(ctx, bx, by, bw, ch, 4, '#FFFFFF', garis(), 0.6);
        // badan sederhana
        const cx = bx + bw / 2;
        ctx.save(); ctx.fillStyle = WARNA_BAJU[o.baju]; ctx.beginPath(); ctx.roundRect(cx - 11, by + 24, 22, 20, 5); ctx.fill(); ctx.strokeStyle = garis(); ctx.lineWidth = 0.5; ctx.stroke(); ctx.restore();
        lingkaran(ctx, cx, by + 16, 9, '#F7D9B8', garis(), 0.5);
        L.tulis(ctx, o.nama[0], cx, by + 12, { ukuran: 6, jenis: 'judul', rata: 'center' });
        if (o.topi) { if (!E(ctx, 'topi_pet', cx - 9, by - 1, 18, 12)) { ctx.save(); ctx.fillStyle = '#3A222E'; ctx.fillRect(cx - 9, by + 5, 18, 4); ctx.restore(); } }
        E(ctx, EMO_BAWA[o.bawa], cx + 10, by + 28, 14, 14);
        L.tulis(ctx, o.nama, cx, by + 48, { ukuran: 5.2, jenis: 'judul', rata: 'center' });
        L.tulis(ctx, `baju ${o.baju} · ${o.bawa}`, cx, by + 55, { ukuran: 3.4, rata: 'center', warna: '#7A6A72' });
        if (og.kunci) {
          ctx.save(); ctx.lineWidth = 1.2; ctx.strokeStyle = L.warna.jejak;
          if (i === d.pelaku) { ctx.beginPath(); ctx.ellipse(cx, by + ch / 2, bw / 2 - 1, ch / 2 - 1, 0, 0, 7); ctx.stroke(); }
          else { ctx.beginPath(); ctx.moveTo(bx + 4, by + 4); ctx.lineTo(bx + bw - 4, by + ch - 4); ctx.moveTo(bx + bw - 4, by + 4); ctx.lineTo(bx + 4, by + ch - 4); ctx.stroke(); }
          ctx.restore();
        }
      });
      const yp = y + Math.ceil(n / kol) * (ch + 4) + 4;
      L.kotakBulat(ctx, x, yp, w, 12 + d.petunjuk.length * 9, 4, L.warna.sorot1, garis(), 0.5);
      L.tulis(ctx, 'Kata saksi:', x + 4, yp + 3, { ukuran: 5, jenis: 'judul' });
      d.petunjuk.forEach((t, i) => L.tulis(ctx, `${i + 1}. ${t}`, x + 6, yp + 11 + i * 9, { ukuran: 5 }));
      const yj = yp + 18 + d.petunjuk.length * 9;
      L.tulis(ctx, 'Pelakunya adalah:', x, yj, { ukuran: 5.4, jenis: 'judul' });
      if (og.kunci) L.tulis(ctx, d.orang[d.pelaku].nama, x + 48, yj, { ukuran: 5.4, jenis: 'judul', warna: L.warna.jejak }); else garisIsi(ctx, x + 48, x + w - 10, yj + 6);
    }
  });
  mesinBaru('laporan_detektif', {
    nama: { id: 'Laporan & lencana detektif', en: 'Detective report & badge' }, tokoh: 'pakrt_stempel',
    judul: () => 'Laporan Detektif',
    instruksi: () => 'Tulis laporan kasusmu untuk Pak RT. Gunting lencananya dan pakai dengan bangga!',
    gambar(ctx, a) {
      const x = a.x, y = a.y, w = a.w;
      [['Kasus yang dipecahkan', 2], ['Pelakunya adalah', 1], ['Bukti yang kutemukan', 2], ['Pelaku harus minta maaf dengan cara', 2]].reduce((yy, [k, bar]) => {
        L.tulis(ctx, k, x, yy, { ukuran: 5, jenis: 'judul' });
        for (let b = 0; b < bar; b++) garisIsi(ctx, x, x + w, yy + 12 + b * 9);
        return yy + 14 + bar * 9;
      }, y);
      const yb = y + 104, cx = x + w / 2;
      // lencana bintang
      ctx.save(); ctx.translate(cx, yb + 42); ctx.beginPath();
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 20 : 40, t = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(Math.cos(t) * r, Math.sin(t) * r); }
      ctx.closePath(); ctx.fillStyle = '#F6D77B'; ctx.fill(); ctx.strokeStyle = garis(); ctx.lineWidth = 0.9; ctx.stroke(); ctx.restore();
      lingkaran(ctx, cx, yb + 44, 17, '#FFFFFF', garis(), 0.5);
      L.tulis(ctx, 'DETEKTIF', cx, yb + 36, { ukuran: 5, jenis: 'judul', rata: 'center' });
      L.tulis(ctx, 'CILIK', cx, yb + 42, { ukuran: 5, jenis: 'judul', rata: 'center', warna: '#E8574B' });
      L.tulis(ctx, (L.personalAktif && L.personalAktif.nama) || '', cx, yb + 49, { ukuran: 3.6, rata: 'center', lebar: 30 });
      lingkaran(ctx, cx, yb + 44, 44, null, '#8A7D84', 0.3, true); gunting(ctx, cx - 46, yb + 40);
    }
  });

  /* ======================= JURNAL KEBUN ======================= */
  mesinBaru('jurnal_tumbuh', {
    nama: { id: 'Jurnal tumbuh tanaman', en: 'Plant growth journal' }, tokoh: 'tata_catatan',
    opsiBawaan: { hari: 14 },
    judul: () => 'Jurnal Kacang Hijauku',
    instruksi: () => 'Tanam kacang hijau di kapas basah. Setiap hari, ukur tingginya dan gambar bentuknya!',
    gambar(ctx, a) {
      const x = a.x, y = a.y, w = a.w;
      const langkah = [['tetes_air', 'Basahi kapas di gelas plastik.'], ['tanaman', 'Taruh 5 butir kacang hijau.'], ['matahari', 'Letakkan dekat jendela.'], ['tetes_air', 'Siram sedikit setiap pagi.']];
      langkah.forEach(([e, t], i) => { const bx = x + i * w / 4; L.kotakBulat(ctx, bx + 1, y, w / 4 - 2, 34, 4, L.warna.sorot2, garis(), 0.4); E(ctx, e, bx + 4, y + 3, 12, 12); L.tulis(ctx, `${i + 1}`, bx + w / 4 - 8, y + 3, { ukuran: 6, jenis: 'judul' }); L.tulis(ctx, t, bx + 4, y + 17, { ukuran: 3.8, lebar: w / 4 - 9 }); });
      const yg = y + 40, kol = 7, cw = w / kol, ch = 68;
      for (let i = 0; i < 14; i++) {
        const bx = x + (i % kol) * cw, by = yg + Math.floor(i / kol) * (ch + 4);
        L.kotakBulat(ctx, bx + 1, by, cw - 2, ch, 3, '#FFFFFF', garis(), 0.4);
        L.tulis(ctx, 'Hari ' + (i + 1), bx + cw / 2, by + 2, { ukuran: 3.8, jenis: 'judul', rata: 'center' });
        L.tulis(ctx, '___ cm', bx + cw / 2, by + ch - 7, { ukuran: 3.6, rata: 'center', warna: '#7A6A72' });
      }
      const yt = yg + 2 * (ch + 4) + 2;
      L.tulis(ctx, 'Hari ke berapa tunasnya muncul?', x, yt, { ukuran: 4.8, jenis: 'judul' }); garisIsi(ctx, x + 78, x + w, yt + 5);
      L.tulis(ctx, 'Daunnya berwarna apa?', x, yt + 10, { ukuran: 4.8, jenis: 'judul' }); garisIsi(ctx, x + 58, x + w, yt + 15);
    }
  });
  const ALAM = [['daun', 'Daun lebar', 'tanaman'], ['bunga', 'Bunga merah', 'bunga'], ['kupu', 'Kupu-kupu', 'kupu_kupu'], ['lebah', 'Lebah', 'lebah'], ['siput', 'Siput', 'siput'], ['katak', 'Katak', 'katak'], ['burung', 'Burung', 'burung'], ['jamur', 'Jamur', 'jamur'],
    ['awan', 'Awan berbentuk hewan', 'awan'], ['matahari', 'Bayangan dirimu', 'matahari'], ['bunga2', 'Bunga kuning', 'bunga_matahari'], ['pohon', 'Pohon tinggi', 'pohon'], ['batu', 'Batu bulat', ''], ['semut', 'Barisan semut', ''], ['bulu', 'Bulu burung', ''], ['air', 'Genangan air', 'tetes_air']];
  mesinBaru('berburu_alam', {
    nama: { id: 'Berburu harta alam', en: 'Nature scavenger hunt' }, tokoh: 'pipit_mencari',
    judul: () => 'Berburu Harta di Halaman',
    instruksi: () => 'Jalan-jalan di halaman atau taman. Centang setiap benda yang kamu temukan!',
    buat: rng => ({ isi: rng.kocok(ALAM).slice(0, 12) }),
    gambar(ctx, a, d) {
      const kol = 3, cw = a.w / kol, ch = (a.h - 26) / 4;
      d.isi.forEach((it, i) => {
        const bx = a.x + (i % kol) * cw, by = a.y + Math.floor(i / kol) * ch;
        L.kotakBulat(ctx, bx + 2, by + 2, cw - 4, ch - 4, 4, '#FFFFFF', garis(), 0.5);
        if (!(it[2] && E(ctx, it[2], bx + cw / 2 - 13, by + 6, 26, 26))) L.tulis(ctx, '?', bx + cw / 2, by + 10, { ukuran: 14, jenis: 'judul', rata: 'center', warna: L.warna.abu });
        L.tulis(ctx, it[1], bx + cw / 2, by + 35, { ukuran: 4.6, jenis: 'judul', rata: 'center', lebar: cw - 10 });
        L.kotakBulat(ctx, bx + cw - 12, by + 6, 7, 7, 1.5, null, garis(), 0.5);
      });
      L.tulis(ctx, 'Benda paling unik yang kutemukan: ____________________________', a.x, a.y + a.h - 18, { ukuran: 4.8 });
    }
  });

  /* ======================= DAPUR KECIL ======================= */
  const RESEP = [
    { nama: 'Roti Isi Pelangi', porsi: 2, bahan: [['roti', '4 lembar roti tawar'], ['pisang', '1 pisang'], ['stroberi', '4 stroberi'], ['susu', 'Selai/keju oles']], langkah: ['Oles selai tipis di dua lembar roti.', 'Iris pisang dan stroberi (minta bantuan orang dewasa).', 'Susun buah berbaris seperti pelangi.', 'Tutup dengan roti, potong jadi segitiga. Siap!'] },
    { nama: 'Sate Buah Warna-warni', porsi: 4, bahan: [['semangka', 'Semangka potong'], ['melon', 'Melon potong'], ['anggur', 'Anggur'], ['pisang', 'Pisang']], langkah: ['Cuci tangan dan buah-buahan.', 'Orang dewasa memotong buah menjadi dadu.', 'Tusuk buah bergantian di tusuk sate tumpul.', 'Hitung: berapa buah di setiap tusuk?'] },
    { nama: 'Es Buah Segar', porsi: 3, bahan: [['semangka', 'Semangka'], ['melon', 'Melon'], ['jeruk', 'Jeruk'], ['susu', 'Susu kental manis']], langkah: ['Masukkan potongan buah ke mangkuk besar.', 'Tambahkan air dingin dan es batu.', 'Tuang susu kental manis sedikit-sedikit.', 'Aduk pelan, lalu bagikan ke keluarga!'] },
    { nama: 'Nasi Kepal Lucu', porsi: 3, bahan: [['nasi', 'Nasi hangat (sudah matang)'], ['telur', 'Telur rebus'], ['sendok', 'Garam sedikit'], ['piring', 'Rumput laut/nori']], langkah: ['Basahi tangan, taburi sedikit garam.', 'Ambil nasi, kepal menjadi bulat atau segitiga.', 'Tempel nori untuk membuat wajah lucu.', 'Hias dengan irisan telur. Beri nama nasi kepalmu!'] }
  ];
  mesinBaru('resep_dapur', {
    nama: { id: 'Resep bergambar tanpa api', en: 'No-cook picture recipe' }, tokoh: 'busigap_tepuk',
    opsiBawaan: { resep: 1 },
    opsiUI: [{ kunci: 'resep', label: 'Resep', jenis: 'pilih', pilihan: RESEP.map((r, i) => [String(i + 1), r.nama]).concat([['0', 'Resep ciptaanku (kosong)']]) }],
    judul: o => Number(o.resep) ? RESEP[Number(o.resep) - 1].nama : 'Resep Ciptaanku',
    instruksi: o => Number(o.resep) ? 'Cuci tangan dulu, ya. Centang bahan yang sudah siap, lalu ikuti langkahnya bersama orang dewasa.' : 'Ciptakan resepmu sendiri! Tulis bahannya dan gambar langkahnya.',
    ringkas: o => Number(o.resep) ? RESEP[Number(o.resep) - 1].nama : 'kosong',
    gambar(ctx, a, d, og, k, opsi) {
      const r = RESEP[Number(opsi.resep) - 1], x = a.x, y = a.y, w = a.w;
      L.kotakBulat(ctx, x, y, w * 0.42, 92, 4, L.warna.sorot2, garis(), 0.5);
      L.tulis(ctx, 'Bahan' + (r ? ` (${r.porsi} porsi)` : ''), x + 4, y + 3, { ukuran: 5.2, jenis: 'judul' });
      (r ? r.bahan : [[], [], [], []]).forEach((b, i) => {
        const by = y + 13 + i * 19;
        L.kotakBulat(ctx, x + 4, by + 3, 6, 6, 1.5, '#FFFFFF', garis(), 0.4);
        if (b[0]) { E(ctx, b[0], x + 13, by, 13, 13); L.tulis(ctx, b[1], x + 28, by + 3, { ukuran: 4.2, lebar: w * 0.42 - 32 }); } else garisIsi(ctx, x + 14, x + w * 0.42 - 4, by + 10);
      });
      L.kotakBulat(ctx, x + w * 0.45, y, w * 0.55, 92, 4, '#FFFFFF', garis(), 0.5);
      L.tulis(ctx, 'Gambar hasil masakanmu', x + w * 0.725, y + 42, { ukuran: 4, rata: 'center', warna: '#B9AFA6' });
      if (r) E(ctx, 'koki', x + w - 22, y + 70, 18, 18);
      const yl = y + 98, lw = (w - 6) / 2, lh = 46;
      for (let i = 0; i < 4; i++) {
        const bx = x + (i % 2) * (lw + 6), by = yl + Math.floor(i / 2) * (lh + 5);
        L.kotakBulat(ctx, bx, by, lw, lh, 4, '#FFFFFF', garis(), 0.5);
        lingkaran(ctx, bx + 8, by + 8, 5, L.warna.kuning, garis(), 0.4); L.tulis(ctx, String(i + 1), bx + 8, by + 5.4, { ukuran: 5, jenis: 'judul', rata: 'center' });
        if (r) L.tulis(ctx, r.langkah[i], bx + 16, by + 4, { ukuran: 4.6, lebar: lw - 20 }); else { garisIsi(ctx, bx + 16, bx + lw - 4, by + 12); garisIsi(ctx, bx + 6, bx + lw - 4, by + 22); }
      }
      L.tulis(ctx, '⚠ Pisau dan benda tajam hanya dipakai orang dewasa.', x, yl + 2 * (lh + 5) + 2, { ukuran: 4, warna: '#E8574B' });
    }
  });

  /* ======================= RUMAH KERTAS ======================= */
  mesinBaru('jaring_rumah', {
    nama: { id: 'Rumah kertas (gunting & lipat)', en: 'Paper house (cut & fold)' }, tokoh: 'pakrt_main',
    opsiBawaan: { warna: 'merah' },
    opsiUI: [{ kunci: 'warna', label: 'Warna atap', jenis: 'pilih', pilihan: [['merah', 'Merah'], ['biru', 'Biru'], ['hijau', 'Hijau']] }],
    judul: () => 'Rumah Kertas Pak RT',
    instruksi: () => 'Warnai, gunting di garis luar yang tebal, lipat di garis titik hijau, lalu oles lem di bagian LEM.',
    gambar(ctx, a, d, og, k, opsi) {
      const s = 44, hw = 50, g = 18, Lr = Math.sqrt((s / 2) * (s / 2) + g * g);
      const ox = a.x + (a.w - 4 * s - 8) / 2, wT = a.y + 14 + Lr, atap = { merah: '#E8574B', biru: '#4A7FC1', hijau: '#5BAE6A' }[opsi.warna] || '#E8574B';
      const panel = (pts, isi) => { ctx.save(); ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = isi; ctx.fill(); ctx.strokeStyle = garis(); ctx.lineWidth = 0.7; ctx.stroke(); ctx.restore(); };
      const tab = pts => { panel(pts, '#F3EEE8'); const cx = pts.reduce((t, p) => t + p[0], 0) / pts.length, cy = pts.reduce((t, p) => t + p[1], 0) / pts.length; L.tulis(ctx, 'LEM', cx, cy - 1.6, { ukuran: 2.8, rata: 'center', warna: '#9A8E95' }); };
      // tab lem dulu (di bawah panel)
      [0, 2].forEach(c => { const x = ox + c * s; tab([[x, wT], [x + s / 2, wT - g], [x + s / 2 - 2, wT - g - 4], [x - 3, wT - 4]]); tab([[x + s / 2, wT - g], [x + s, wT], [x + s + 3, wT - 4], [x + s / 2 + 2, wT - g - 4]]); });
      tab([[ox + 4 * s, wT], [ox + 4 * s + 7, wT + 3], [ox + 4 * s + 7, wT + hw - 3], [ox + 4 * s, wT + hw]]);
      [0, 2, 3].forEach(c => { const x = ox + c * s; tab([[x, wT + hw], [x + 3, wT + hw + 6], [x + s - 3, wT + hw + 6], [x + s, wT + hw]]); });
      // dinding
      [0, 1, 2, 3].forEach(c => { const x = ox + c * s; panel(c % 2 ? [[x, wT], [x + s, wT], [x + s, wT + hw], [x, wT + hw]] : [[x, wT], [x + s / 2, wT - g], [x + s, wT], [x + s, wT + hw], [x, wT + hw]], c % 2 ? '#FFF1B8' : '#FBE3E4'); });
      // atap & lantai
      [1, 3].forEach(c => { const x = ox + c * s; panel([[x, wT - Lr], [x + s, wT - Lr], [x + s, wT], [x, wT]], atap); for (let r = 1; r < 4; r++) { ctx.save(); ctx.strokeStyle = 'rgba(58,34,46,.35)'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(x + 2, wT - Lr + r * Lr / 4); ctx.lineTo(x + s - 2, wT - Lr + r * Lr / 4); ctx.stroke(); ctx.restore(); } });
      panel([[ox + s, wT + hw], [ox + 2 * s, wT + hw], [ox + 2 * s, wT + hw + s], [ox + s, wT + hw + s]], '#E3F2DA');
      L.tulis(ctx, 'lantai', ox + 1.5 * s, wT + hw + s / 2 - 2, { ukuran: 3.6, rata: 'center', warna: '#7A9A70' });
      // pintu, jendela, papan nama
      L.kotakBulat(ctx, ox + 1.5 * s - 6, wT + hw - 20, 12, 20, 2, '#C98A5B', garis(), 0.5); lingkaran(ctx, ox + 1.5 * s + 3.5, wT + hw - 10, 0.8, garis());
      L.kotakBulat(ctx, ox + 1.5 * s - 12, wT + 4, 24, 8, 2, '#FFFFFF', garis(), 0.4); L.tulis(ctx, 'Rumah Pak RT', ox + 1.5 * s, wT + 5.6, { ukuran: 3.4, jenis: 'judul', rata: 'center' });
      [0, 2, 3].forEach(c => { const x = ox + c * s + s / 2; L.kotakBulat(ctx, x - 8, wT + 10, 16, 13, 1.5, '#BFE3F2', garis(), 0.5); ctx.save(); ctx.strokeStyle = garis(); ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(x, wT + 10); ctx.lineTo(x, wT + 23); ctx.moveTo(x - 8, wT + 16.5); ctx.lineTo(x + 8, wT + 16.5); ctx.stroke(); ctx.restore(); });
      E(ctx, 'bunga', ox + 2 * s + 4, wT + hw - 13, 11, 11); E(ctx, 'kucing', ox + 3 * s + 26, wT + hw - 14, 12, 12);
      // garis lipat
      for (let c = 1; c <= 4; c++) lipat(ctx, ox + c * s, wT, ox + c * s, wT + hw);
      [1, 3].forEach(c => lipat(ctx, ox + c * s, wT, ox + (c + 1) * s, wT));
      [0, 2, 3].forEach(c => lipat(ctx, ox + c * s, wT + hw, ox + (c + 1) * s, wT + hw)); lipat(ctx, ox + s, wT + hw, ox + 2 * s, wT + hw);
      [0, 2].forEach(c => { const x = ox + c * s; lipat(ctx, x, wT, x + s / 2, wT - g); lipat(ctx, x + s / 2, wT - g, x + s, wT); });
      const yk = wT + hw + s + 12;
      L.kotakBulat(ctx, a.x, yk, a.w, 40, 4, L.warna.sorot2, garis(), 0.4);
      L.tulis(ctx, 'Cara merakit', a.x + 4, yk + 3, { ukuran: 4.8, jenis: 'judul' });
      ['1. Warnai dan gunting di garis luar yang tebal.', '2. Lipat semua garis titik hijau ke arah dalam.', '3. Lem dinding membentuk kotak, lalu lem lantai.', '4. Tempelkan kedua atap di atas segitiga dinding samping.'].forEach((t, i) => L.tulis(ctx, t, a.x + 4 + (i % 2) * a.w / 2, yk + 12 + Math.floor(i / 2) * 12, { ukuran: 4.2, lebar: a.w / 2 - 8 }));
      ctx.save(); ctx.setLineDash([0.6, 1.2]); ctx.strokeStyle = '#489496'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(a.x + 4, yk + 36); ctx.lineTo(a.x + 20, yk + 36); ctx.stroke(); ctx.restore();
      L.tulis(ctx, '= lipat', a.x + 22, yk + 34, { ukuran: 3.6, warna: '#7A6A72' });
    }
  });
  mesinBaru('perabot_kertas', {
    nama: { id: 'Perabot & baju kertas', en: 'Paper furniture & outfits' }, tokoh: 'pakrt_main',
    opsiBawaan: { varian: 'perabot' },
    opsiUI: [{ kunci: 'varian', label: 'Isi', jenis: 'pilih', pilihan: [['perabot', 'Perabot rumah'], ['boneka', 'Boneka kertas Pak RT + baju']] }],
    judul: o => o.varian === 'boneka' ? 'Boneka Kertas Pak RT' : 'Perabot Rumah Kertas',
    instruksi: o => o.varian === 'boneka' ? 'Gunting Pak RT dan baju-bajunya. Lipat penyangga di bawah supaya Pak RT bisa berdiri. Ganti bajunya sesukamu!' : 'Warnai dan gunting perabot. Lipat penyangganya, lalu tata di dalam rumah kertasmu.',
    gambar(ctx, a, d, og, k, opsi) {
      const isi = opsi.varian === 'boneka' ? ['topi_tinggi', 'mahkota', 'topi_pet', 'dasi', 'syal', 'kacamata', 'kacamata_hitam', 'pita'] : ['kasur', 'kursi', 'sofa', 'lampu', 'jendela', 'pintu', 'boneka_beruang', 'bola', 'buku'];
      let y0 = a.y;
      if (opsi.varian === 'boneka') {
        const bw = 70, bh = 110, bx = a.x + 8;
        potong(ctx, bx, y0, bw, bh + 16, 4);
        if (!L.gambarPustaka(ctx, 'pakrt_main', bx + 4, y0 + 4, bw - 8, bh - 4)) E(ctx, 'kucing', bx + 8, y0 + 12, bw - 16, bh - 24);
        ctx.save(); ctx.fillStyle = '#F3EEE8'; ctx.fillRect(bx, y0 + bh, bw, 16); ctx.restore(); lipat(ctx, bx, y0 + bh, bx + bw, y0 + bh);
        L.tulis(ctx, 'penyangga', bx + bw / 2, y0 + bh + 5, { ukuran: 3.4, rata: 'center', warna: '#9A8E95' });
        const kx = bx + bw + 10, kw = a.x + a.w - kx, cw = kw / 3;
        isi.forEach((e, i) => { const cx = kx + (i % 3) * cw, cy = y0 + Math.floor(i / 3) * 42; potong(ctx, cx + 2, cy, cw - 4, 38, 6); E(ctx, e, cx + cw / 2 - 15, cy + 4, 30, 30); });
        return;
      }
      const kol = 3, cw = a.w / kol, ch = (a.h - 10) / 3;
      isi.forEach((e, i) => {
        const cx = a.x + (i % kol) * cw, cy = a.y + Math.floor(i / kol) * ch;
        potong(ctx, cx + 4, cy + 2, cw - 8, ch - 6, 4);
        E(ctx, e, cx + cw / 2 - ch * 0.32, cy + 6, ch * 0.64, ch * 0.64);
        ctx.save(); ctx.fillStyle = '#F3EEE8'; ctx.fillRect(cx + 4, cy + ch - 20, cw - 8, 14); ctx.restore(); lipat(ctx, cx + 4, cy + ch - 20, cx + cw - 4, cy + ch - 20);
        L.tulis(ctx, 'penyangga', cx + cw / 2, cy + ch - 16, { ukuran: 3.2, rata: 'center', warna: '#9A8E95' });
      });
    }
  });

  /* ======================= KOMIK ======================= */
  const TATA_PANEL = { '3': [[0, 0, 1, .33], [0, .33, 1, .33], [0, .66, 1, .34]], '4': [[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [.5, .5, .5, .5]], '6': [[0, 0, .5, .33], [.5, 0, .5, .33], [0, .33, .5, .33], [.5, .33, .5, .33], [0, .66, .5, .34], [.5, .66, .5, .34]], '5': [[0, 0, 1, .38], [0, .38, .5, .31], [.5, .38, .5, .31], [0, .69, .6, .31], [.6, .69, .4, .31]] };
  mesinBaru('panel_komik', {
    nama: { id: 'Panel komik kosong', en: 'Blank comic panels' }, tokoh: 'tata_menjelaskan',
    opsiBawaan: { tata: '4', judul: '' },
    opsiUI: [{ kunci: 'tata', label: 'Susunan panel', jenis: 'pilih', pilihan: [['3', '3 panel'], ['4', '4 panel'], ['5', '5 panel'], ['6', '6 panel']] }, { kunci: 'judul', label: 'Judul cerita (kosong = diisi anak)', jenis: 'teks' }],
    judul: () => 'Komik Karyaku',
    instruksi: () => 'Gambar ceritamu di setiap kotak. Tulis kata-kata tokoh di dalam balon, atau tempel stiker tokoh Pak RT dan kawan-kawan!',
    buat: rng => ({ balon: Array.from({ length: 6 }, () => [rng(), rng()]) }),
    gambar(ctx, a, d, og, k, opsi) {
      L.tulis(ctx, 'Judul:', a.x, a.y, { ukuran: 5, jenis: 'judul' });
      if (opsi.judul) L.tulis(ctx, opsi.judul, a.x + 18, a.y, { ukuran: 5.4, jenis: 'judul', warna: L.warna.aksen }); else garisIsi(ctx, a.x + 18, a.x + a.w * 0.6, a.y + 6);
      L.tulis(ctx, 'Karya: ' + ((L.personalAktif && L.personalAktif.nama) || '____________'), a.x + a.w, a.y, { ukuran: 4.6, rata: 'right' });
      const y0 = a.y + 11, hh = a.h - 12, g = 3;
      (TATA_PANEL[opsi.tata] || TATA_PANEL['4']).forEach((p, i) => {
        const px = a.x + p[0] * a.w + g / 2, py = y0 + p[1] * hh + g / 2, pw = p[2] * a.w - g, ph = p[3] * hh - g;
        ctx.save(); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(px, py, pw, ph); ctx.strokeStyle = garis(); ctx.lineWidth = 1; ctx.strokeRect(px, py, pw, ph); ctx.restore();
        const [rx, ry] = d.balon[i] || [0.2, 0.1], bw = Math.min(pw * 0.5, 50), bh = 14, bx = px + 4 + rx * (pw - bw - 8), by = py + 4 + ry * Math.min(10, ph * 0.1);
        L.balon(ctx, bx, by, bw, bh, bx + bw * 0.3, by + bh + 6);
      });
    }
  });

  /* ======================= SURAT DARI PAK RT ======================= */
  const SURAT = [
    ['Selamat datang di Kotak Surat Pak RT! Mulai hari ini, Pak RT akan mengirim surat setiap hari.', 'Gambar wajahmu sendiri di kotak, supaya Pak RT tahu siapa sahabatnya.'],
    ['Pagi tadi Pak RT sarapan pisang. Kamu sarapan apa?', 'Hitung berapa buah yang ada di dapurmu hari ini.'],
    ['Pipit sedang belajar menulis namanya. Kamu juga bisa!', 'Tulis namamu dengan 3 warna berbeda.'],
    ['Kamar Pak RT berantakan sekali, banyak bulu di mana-mana!', 'Rapikan mainanmu dalam 5 menit. Siap? Mulai!'],
    ['Dodo kehilangan kaus kaki sebelah. Bisa bantu mencari?', 'Cari 5 benda berwarna merah di rumahmu.'],
    ['Hari ini hujan, Pak RT jadi malas keluar kos.', 'Buat perahu kertas bersama orang dewasa.'],
    ['Bu Sigap membuat kue. Wanginya sampai ke kamar Pak RT!', 'Bantu orang tuamu di dapur, misalnya menata piring.'],
    ['Pak RT suka bernyanyi walaupun suaranya fals.', 'Nyanyikan lagu kesukaanmu keras-keras!'],
    ['Tahukah kamu? Kucing tidur sampai 15 jam sehari.', 'Hitung: kamu tidur jam berapa tadi malam?'],
    ['Tata sedang membaca buku tentang dinosaurus.', 'Baca satu buku cerita bersama orang tuamu.'],
    ['Pak RT menemukan daun berbentuk hati di halaman.', 'Cari daun paling unik, tempel di kertas.'],
    ['Mbah Kapan selalu bilang "terima kasih" setiap hari.', 'Ucapkan terima kasih kepada 3 orang hari ini.'],
    ['Pak RT belajar berhitung sampai 20. Ternyata susah!', 'Lompat sambil berhitung 1 sampai 20.'],
    ['Hari ini Pak RT ingin jadi chef!', 'Sebutkan 5 sayuran yang kamu kenal.'],
    ['Wah, sudah setengah perjalanan! Pak RT bangga padamu.', 'Gambar hal paling seru selama 15 hari ini.'],
    ['Pak RT mencoba memancing di kolam, tapi ikannya pintar.', 'Main di Taman Main: Kolam Pancing (minta izin orang tua).'],
    ['Dodo menabung koin di celengan ayam.', 'Hitung koin yang ada di dompet orang tuamu (dengan izin).'],
    ['Pak RT suka warna oranye, seperti bulunya.', 'Cari 5 benda berwarna oranye.'],
    ['Pipit sedang berlatih menggosok gigi dengan benar.', 'Gosok gigi pagi dan malam, lalu centang di sini.'],
    ['Hari ini Pak RT menulis surat untuk ibunya.', 'Buat gambar untuk seseorang yang kamu sayangi.'],
    ['Pak RT melihat pelangi setelah hujan.', 'Sebutkan warna pelangi berurutan.'],
    ['Tata membuat menara dari balok setinggi kursi!', 'Buat menara tertinggi dari benda di rumah.'],
    ['Pak RT belajar membaca jam. Sekarang jam berapa ya?', 'Lihat jam bersama orang tuamu, lalu tebak waktunya.'],
    ['Hari ini Pak RT merasa sedih karena hujan terus.', 'Apa yang kamu lakukan kalau sedang sedih? Ceritakan.'],
    ['Bu Tagih ulang tahun! Semua warga menyiapkan kejutan.', 'Buat kartu ucapan untuk temanmu.'],
    ['Pak RT menanam biji cabai di pot kecil.', 'Siram tanaman di rumahmu hari ini.'],
    ['Dodo lupa membawa payung dan kehujanan.', 'Siapkan tasmu sendiri untuk besok.'],
    ['Pak RT sedang belajar menggambar hewan.', 'Gambar hewan kesukaanmu di kotak.'],
    ['Besok surat terakhir. Pak RT agak sedih, tapi juga bangga.', 'Tulis 3 hal yang kamu pelajari bulan ini.'],
    ['Selamat! Kamu sahabat terbaik Pak RT. Terima kasih sudah membaca semua surat.', 'Minta orang tua memindai QR di halaman akhir untuk stiker hadiahmu!']
  ];
  mesinBaru('surat_pakrt', {
    nama: { id: 'Surat dari Pak RT (2 per halaman)', en: 'Letters from Pak RT' }, tokoh: 'pakrt_stempel', halamanPenuh: true,
    opsiBawaan: { mulai: 1 },
    opsiUI: [{ kunci: 'mulai', label: 'Mulai dari surat ke- (1–29)', jenis: 'angka' }],
    ringkas: o => `surat ${o.mulai}–${Number(o.mulai) + 1}`,
    gambar(ctx, area, d, og, k, opsi) {
      const W = area.x * 2 + area.w, H = area.y * 2 + area.h + 14, hh = (H - 18) / 2;
      [0, 1].forEach(j => {
        const n = Math.max(1, Math.min(30, (Number(opsi.mulai) || 1) + j)), s = SURAT[n - 1], y0 = 6 + j * hh, x0 = 12, w0 = W - 24;
        L.kotakBulat(ctx, x0, y0 + 4, w0, hh - 10, 5, '#FFFBF2', garis(), 0.8);
        ctx.save(); ctx.strokeStyle = '#E8574B'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]); ctx.strokeRect(x0 + 2.5, y0 + 6.5, w0 - 5, hh - 15); ctx.restore();
        L.tulis(ctx, 'Surat ke-' + n, x0 + 8, y0 + 11, { ukuran: 4.6, jenis: 'judul', warna: '#E8574B' });
        L.tulis(ctx, 'Halo, {nama}!', x0 + 8, y0 + 18, { ukuran: 8, jenis: 'judul' });
        L.tulis(ctx, s[0], x0 + 8, y0 + 31, { ukuran: 5.4, lebar: w0 - 60 });
        L.kotakBulat(ctx, x0 + 8, y0 + 56, w0 - 60, 22, 4, L.warna.sorot1, garis(), 0.4);
        L.tulis(ctx, 'Misi hari ini: ' + s[1], x0 + 12, y0 + 59, { ukuran: 4.8, lebar: w0 - 68 });
        L.tulis(ctx, 'Salam sayang, Pak RT 🐾', x0 + 8, y0 + 84, { ukuran: 5, jenis: 'judul', warna: L.warna.aksen });
        L.kotakBulat(ctx, x0 + 8, y0 + 96, 6, 6, 1.5, '#FFFFFF', garis(), 0.5); L.tulis(ctx, 'Misi selesai!', x0 + 17, y0 + 96.5, { ukuran: 4.4 });
        lingkaran(ctx, x0 + w0 - 26, y0 + 34, 16, null, '#8A7D84', 0.4, true);
        L.tulis(ctx, 'tempel stiker', x0 + w0 - 26, y0 + 31, { ukuran: 3.4, rata: 'center', warna: '#9A8E95' });
        if (!L.gambarPustaka(ctx, 'pakrt_stempel', x0 + w0 - 50, y0 + 58, 44, 46, 'kanan')) E(ctx, 'kucing', x0 + w0 - 40, y0 + 66, 32, 32);
        if (!j) { ctx.save(); ctx.setLineDash([2, 1.4]); ctx.strokeStyle = '#8A7D84'; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(6, hh + 4); ctx.lineTo(W - 6, hh + 4); ctx.stroke(); ctx.restore(); gunting(ctx, 6, hh + 4); }
      });
    }
  });

  /* ======================= CERITA PERSONAL ======================= */
  const BAB = [
    ['Surat Undangan', 'Suatu pagi, {nama} menemukan surat di depan pintu. "Datanglah ke Kos Tanggal Tua. Ada petualangan menunggumu! Salam, Pak RT." {nama} langsung bersiap.', 'Gambar {nama} membawa tas petualangan.'],
    ['Bertemu Pak RT', 'Di depan kos, seekor kucing oranye menyapa. "Halo, {nama}! Aku Pak RT. Hari ini kita akan menolong warga kos." {nama} mengangguk bersemangat.', 'Gambar {nama} bersalaman dengan Pak RT.'],
    ['Kebun Bu Sigap', 'Bu Sigap kehilangan buah-buahan untuk kuenya. {nama} dan Pak RT mencari ke seluruh kebun dan menemukan semuanya di bawah pohon!', 'Gambar buah-buahan yang ditemukan {nama}.'],
    ['Pesta di Kos', 'Malamnya, warga kos mengadakan pesta untuk berterima kasih. "{nama} adalah pahlawan Kos Tanggal Tua!" seru Pak RT.', 'Gambar pesta bersama {nama} dan warga kos.']
  ];
  mesinBaru('cerita_personal', {
    nama: { id: 'Cerita bernama', en: 'Personal story page' }, tokoh: 'pakrt_main',
    opsiBawaan: { bab: 1 },
    opsiUI: [{ kunci: 'bab', label: 'Bab', jenis: 'pilih', pilihan: BAB.map((b, i) => [String(i + 1), b[0]]) }],
    judul: o => 'Bab ' + o.bab + ': ' + BAB[(Number(o.bab) || 1) - 1][0],
    instruksi: () => 'Bacakan ceritanya bersama {nama}, lalu gambar di kotak.',
    ringkas: o => BAB[(Number(o.bab) || 1) - 1][0],
    gambar(ctx, a, d, og, k, opsi) {
      const b = BAB[(Number(opsi.bab) || 1) - 1];
      const h = L.tulis(ctx, b[1], a.x, a.y, { ukuran: 6.2, lebar: a.w, jarak: 1.4 });
      L.kotakBulat(ctx, a.x, a.y + h + 6, a.w, a.h - h - 14, 5, '#FFFFFF', garis(), 0.6);
      L.tulis(ctx, b[2], a.x + a.w / 2, a.y + a.h - 18, { ukuran: 4.4, rata: 'center', warna: '#B9AFA6', lebar: a.w - 20 });
    }
  });

  /* ======================= PESTA ULANG TAHUN ======================= */
  mesinBaru('undangan', {
    nama: { id: 'Undangan ulang tahun (2 per halaman)', en: 'Birthday invitations' }, halamanPenuh: true,
    gambar(ctx, area) {
      const W = area.x * 2 + area.w, H = area.y * 2 + area.h + 14, hh = (H - 18) / 2;
      [0, 1].forEach(j => {
        const y0 = 6 + j * hh, x0 = 12, w0 = W - 24;
        L.kotakBulat(ctx, x0, y0 + 4, w0, hh - 10, 6, '#FFF1B8', garis(), 0.9);
        ['balon', 'kue', 'hadiah', 'terompet'].forEach((e, i) => E(ctx, e, i < 2 ? x0 + 6 + i * 22 : x0 + w0 - 28 - (i - 2) * 22, y0 + 10, 20, 20));
        L.tulis(ctx, 'Kamu diundang!', W / 2, y0 + 14, { ukuran: 9, jenis: 'judul', rata: 'center', warna: '#E8574B' });
        L.tulis(ctx, 'ke pesta ulang tahun ke-{usia}', W / 2, y0 + 28, { ukuran: 6, rata: 'center' });
        L.tulis(ctx, '{nama}', W / 2, y0 + 37, { ukuran: 14, jenis: 'judul', rata: 'center', warna: L.warna.aksen, lebar: w0 - 20 });
        [['Hari/tanggal', 60], ['Jam', 72], ['Tempat', 84]].forEach(([k, yy]) => { L.tulis(ctx, k, x0 + 30, y0 + yy, { ukuran: 4.8, jenis: 'judul' }); garisIsi(ctx, x0 + 62, x0 + w0 - 30, y0 + yy + 5); });
        L.tulis(ctx, 'Ditunggu ya! Pak RT juga datang 🐾', W / 2, y0 + 98, { ukuran: 4.6, rata: 'center', warna: '#7A6A72' });
        if (!j) { ctx.save(); ctx.setLineDash([2, 1.4]); ctx.strokeStyle = '#8A7D84'; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(6, hh + 4); ctx.lineTo(W - 6, hh + 4); ctx.stroke(); ctx.restore(); gunting(ctx, 6, hh + 4); }
      });
    }
  });
  mesinBaru('label_tamu', {
    nama: { id: 'Label oleh-oleh tamu (8 per halaman)', en: 'Party favour tags' }, tokoh: 'pipit_menang',
    judul: () => 'Label Oleh-oleh',
    instruksi: () => 'Gunting dan ikat di kantong oleh-oleh untuk setiap tamu.',
    gambar(ctx, a) {
      const cw = a.w / 2, ch = a.h / 4;
      for (let i = 0; i < 8; i++) {
        const bx = a.x + (i % 2) * cw + 2, by = a.y + Math.floor(i / 2) * ch + 2, bw = cw - 4, bh = ch - 4;
        potong(ctx, bx, by, bw, bh, 5);
        lingkaran(ctx, bx + 7, by + bh / 2, 2, '#FFFFFF', garis(), 0.4);
        E(ctx, ['balon', 'kue', 'hadiah', 'bintang'][i % 4], bx + 13, by + bh / 2 - 9, 18, 18);
        L.tulis(ctx, 'Terima kasih sudah datang', bx + 36, by + 6, { ukuran: 4.4, lebar: bw - 40 });
        L.tulis(ctx, 'ke ulang tahun {nama}!', bx + 36, by + 17, { ukuran: 5, jenis: 'judul', lebar: bw - 40, warna: '#E8574B' });
        L.tulis(ctx, 'Untuk: ____________', bx + 36, by + bh - 11, { ukuran: 4.2, warna: '#7A6A72' });
      }
    }
  });
  mesinBaru('topi_pesta', {
    nama: { id: 'Topi pesta (pola kerucut)', en: 'Party hat template' }, tokoh: 'pipit_menang',
    judul: () => 'Topi Pesta',
    instruksi: () => 'Warnai, gunting, lalu lem bagian LEM membentuk kerucut. Pasang karet di kedua lubang.',
    gambar(ctx, a) {
      const cx = a.x + a.w / 2, cy = a.y + 6, r = 150, t0 = Math.PI / 2 - 0.62, t1 = Math.PI / 2 + 0.62;
      ctx.save(); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, t0, t1); ctx.closePath(); ctx.fillStyle = '#FFF1B8'; ctx.fill(); ctx.strokeStyle = garis(); ctx.lineWidth = 0.6; ctx.stroke();
      ctx.clip();
      for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(cx, cy, 30 + i * 15, t0, t1); ctx.lineWidth = 3; ctx.strokeStyle = i % 2 ? '#E8574B' : '#489496'; ctx.globalAlpha = 0.35; ctx.stroke(); }
      ctx.restore();
      // tab lem di sisi kanan
      ctx.save(); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(t0) * r, cy + Math.sin(t0) * r); ctx.lineTo(cx + Math.cos(t0 - 0.08) * r, cy + Math.sin(t0 - 0.08) * r); ctx.closePath(); ctx.fillStyle = '#F3EEE8'; ctx.fill(); ctx.strokeStyle = garis(); ctx.lineWidth = 0.4; ctx.stroke(); ctx.restore();
      L.tulis(ctx, 'LEM', cx + Math.cos(t0 - 0.04) * r * 0.6, cy + Math.sin(t0 - 0.04) * r * 0.6, { ukuran: 3.4, rata: 'center', warna: '#9A8E95' });
      L.tulis(ctx, '{nama}', cx, cy + r * 0.62, { ukuran: 12, jenis: 'judul', rata: 'center', warna: '#E8574B', lebar: 100 });
      L.tulis(ctx, '{usia} tahun', cx, cy + r * 0.62 + 16, { ukuran: 7, jenis: 'judul', rata: 'center', warna: L.warna.aksen });
      [[-0.45, 0.82], [0.45, 0.82]].forEach(([dx, rr]) => lingkaran(ctx, cx + Math.sin(dx) * r * rr, cy + Math.cos(dx) * r * rr + 8, 1.5, '#FFFFFF', garis(), 0.4));
    }
  });

  /* ======================= LABEL NAMA SEKOLAH ======================= */
  mesinBaru('label_nama', {
    nama: { id: 'Label nama sekolah', en: 'School name labels' }, tokoh: 'pipit_menulis',
    judul: () => 'Label Nama {nama}',
    instruksi: () => 'Cetak di kertas stiker. Tempel di buku, botol minum, tempat pensil, dan tas.',
    gambar(ctx, a) {
      const warna = ['#FBE3E4', '#E3F2DA', '#FFF1B8', '#DCEBF7'], ikon = ['buku', 'pensil', 'tas_sekolah', 'bintang', 'kucing', 'apel'];
      let y = a.y;
      // besar 2 kolom x 3
      for (let i = 0; i < 6; i++) { const bx = a.x + (i % 2) * (a.w / 2) + 1, by = y + Math.floor(i / 2) * 32, bw = a.w / 2 - 2; L.kotakBulat(ctx, bx, by, bw, 28, 6, warna[i % 4], garis(), 0.6); E(ctx, ikon[i], bx + 4, by + 4, 20, 20); L.tulis(ctx, '{nama}', bx + 28, by + 6, { ukuran: 9, jenis: 'judul', lebar: bw - 32 }); L.tulis(ctx, 'Kelas ______', bx + 28, by + 18, { ukuran: 4, warna: '#7A6A72' }); }
      y += 98;
      for (let i = 0; i < 8; i++) { const bx = a.x + (i % 2) * (a.w / 2) + 1, by = y + Math.floor(i / 2) * 15, bw = a.w / 2 - 2; L.kotakBulat(ctx, bx, by, bw, 12, 6, warna[(i + 1) % 4], garis(), 0.5); E(ctx, ikon[(i + 2) % 6], bx + 3, by + 1.5, 9, 9); L.tulis(ctx, '{nama}', bx + 15, by + 2.6, { ukuran: 6, jenis: 'judul', lebar: bw - 18 }); }
      y += 62;
      for (let i = 0; i < 12; i++) { const bx = a.x + (i % 3) * (a.w / 3) + 1, by = y + Math.floor(i / 3) * 11, bw = a.w / 3 - 2; L.kotakBulat(ctx, bx, by, bw, 8.5, 4, warna[i % 4], garis(), 0.4); L.tulis(ctx, '{nama}', bx + bw / 2, by + 1.6, { ukuran: 4.6, jenis: 'judul', rata: 'center', lebar: bw - 4 }); }
    }
  });

  /* ======================= PAPAN MISI HARIAN ======================= */
  mesinBaru('papan_misi', {
    nama: { id: 'Papan misi harian', en: 'Daily routine chart' }, tokoh: 'pipit_menang',
    opsiBawaan: { waktu: 'pagi' },
    opsiUI: [{ kunci: 'waktu', label: 'Rutinitas', jenis: 'pilih', pilihan: [['pagi', 'Pagi'], ['malam', 'Malam']] }],
    judul: o => 'Misi ' + (o.waktu === 'malam' ? 'Malam' : 'Pagi') + ' {nama}',
    instruksi: () => 'Setiap misi selesai, beri centang atau tempel stiker. Penuhi seminggu untuk hadiah dari orang tua!',
    gambar(ctx, a, d, og, k, opsi) {
      const misi = opsi.waktu === 'malam' ? [['sabun', 'Mandi sore'], ['sikat_gigi', 'Gosok gigi'], ['kaos', 'Pakai piyama'], ['tas_sekolah', 'Siapkan tas besok'], ['buku', 'Baca buku cerita'], ['kasur', 'Tidur tepat waktu']]
        : [['kasur', 'Bangun & rapikan kasur'], ['sikat_gigi', 'Gosok gigi'], ['sabun', 'Mandi'], ['kaos', 'Pakai baju sendiri'], ['roti', 'Sarapan'], ['sepatu', 'Pakai sepatu']];
      const hari = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'], kx = a.x + 70, kw = (a.w - 70) / 7, rh = (a.h - 30) / misi.length;
      hari.forEach((h, i) => L.tulis(ctx, h, kx + i * kw + kw / 2, a.y, { ukuran: 4.8, jenis: 'judul', rata: 'center' }));
      misi.forEach(([e, t], r) => {
        const by = a.y + 9 + r * rh;
        L.kotakBulat(ctx, a.x, by, a.w, rh - 3, 4, r % 2 ? '#FFFFFF' : L.warna.sorot2, garis(), 0.4);
        E(ctx, e, a.x + 3, by + (rh - 3) / 2 - 9, 18, 18);
        L.tulis(ctx, t, a.x + 24, by + (rh - 3) / 2 - 3, { ukuran: 4.8, jenis: 'judul', lebar: 44 });
        hari.forEach((_, i) => lingkaran(ctx, kx + i * kw + kw / 2, by + (rh - 3) / 2, Math.min(kw, rh) * 0.32, '#FFFFFF', L.warna.abu, 0.4, true));
      });
      L.tulis(ctx, 'Hadiah kalau seminggu penuh: ______________________', a.x, a.y + a.h - 14, { ukuran: 5, jenis: 'judul' });
    }
  });

  /* ======================= RESEP ★ BARU ======================= */
  const R = L.resep, n = (mesin, opsi, lain) => Object.assign({ mesin, opsi: opsi || {} }, lain || {}), p = (a, b) => ({ id: a, en: b || a });
  const qrMain = (tema, m, teks) => ({ qr: { jenis: 'main', tema, m, teks } });
  const promo = (hook, tanya, tag) => ({ hook, tanya, simpan: 'Simpan dulu, cetak akhir pekan ini.', tag: ['#littlefindsbylia', '#worksheetanak', '#aktivitasanak', '#printableanak'].concat(tag || []) });
  const dasarAnak = (judul, sub, kk, tokoh, palet, usia) => ({ profil: 'lfl', lini: 'anak', judul: p(judul), subjudul: p(sub), bingkai: 'biasa', usia: usia || '4–8', kataKunci: kk, tokohCover: tokoh, palet: { id: palet } });

  R.tm_warung = { nama: '★ Warung Pak RT: Main Jualan',
    paket: Object.assign(dasarAnak('Warung Pak RT', 'Main jualan sungguhan: papan warung, label harga, menu, nota, uang mainan, dan kartu pesanan', 'WARUNG', 'dodo_receh', 'persik'), {
      deskripsi: p('Satu set alat main peran warung untuk anak 4–8 tahun: papan nama warung, tanda BUKA/TUTUP, label harga, papan menu, nota kasir, uang mainan, dan kartu pesanan untuk latihan menghitung. QR di dalamnya membuka permainan Warung di Taman Main.'),
      promosi: promo(['Anakmu suka main jualan? Ini warung lengkap yang tinggal dicetak 🏪', 'Main warung-warungan sambil belajar menghitung uang!'], 'Si kecil lebih suka jadi penjual atau pembeli?', ['#mainperan', '#belajaruang']) }),
    halaman: [n('alat_peran', { varian: 'papan_nama' }), n('alat_peran', { varian: 'label_harga' }), n('alat_peran', { varian: 'label_harga', harga: 'isi' }), n('alat_peran', { varian: 'menu' }), n('alat_peran', { varian: 'nota' }),
      n('alat_peran', { varian: 'uang' }, qrMain('ktt_uang', 'warung', 'Main Warung!')), n('alat_peran', { varian: 'uang' }), n('alat_peran', { varian: 'pesanan', tingkat: 'mudah' }), n('alat_peran', { varian: 'pesanan', tingkat: 'sulit' }),
      n('uang', { format: 'kembalian', tingkat: 'mudah', tema: 'makanan' }), n('sertifikat', { judul: p('Juragan Warung Cilik') }), n('qr_hadiah', { hadiah: 'warung', judul: 'Warung Sukses!' })] };

  R.tm_paspor = { nama: '★ Paspor Keliling Nusantara',
    paket: Object.assign(dasarAnak('Paspor Keliling Nusantara', 'Jelajahi 14 daerah: makanan khas, rumah adat, hewan khas, dan misi seru di setiap halaman', 'PASPOR', 'pipit_melambai', 'langit', '5–9'), {
      deskripsi: p('Buku paspor anak untuk mengenal 14 daerah Indonesia. Setiap halaman berisi makanan khas, rumah adat, hewan khas, dan satu misi penjelajah. Setelah misi selesai, anak menempel stiker cap daerah. Ada halaman identitas, lembar stiker cap, sertifikat, dan QR stiker hadiah Taman Main.'),
      promosi: promo(['Paspor pertama si kecil: keliling Nusantara dari meja belajar 🛂', 'Sudah kenal rumah adat dan makanan khas 14 daerah ini?'], 'Daerah mana yang paling ingin si kecil kunjungi?', ['#kenalindonesia', '#budayaindonesia']) }),
    halaman: [n('paspor', { varian: 'identitas' })].concat(DAERAH.map((_, i) => n('paspor', { varian: 'daerah', daerah: String(i + 1) }))).concat([n('paspor', { varian: 'cap' }), n('carikata', { tema: 'budaya', tingkat: 'mudah' }), n('sertifikat', { judul: p('Penjelajah Nusantara') }), n('qr_hadiah', { hadiah: 'paspor', judul: 'Paspor Penuh!' })]) };

  R.tm_detektif = { nama: '★ Misi Rahasia Pak RT Detektif',
    paket: Object.assign(dasarAnak('Misi Rahasia Pak RT Detektif', '4 kasus misterius di Kos Tanggal Tua: kumpulkan petunjuk, pecahkan sandi, temukan pelakunya!', 'DETEKTIF', 'pakrt_mengintip', 'mint', '5–9'), {
      deskripsi: p('Buku aktivitas detektif untuk anak 5–9 tahun dengan 4 kasus bersambung. Anak membaca berkas kasus, menyelesaikan labirin, sandi rahasia, cari kata, dan teka-teki logika "Siapa pelakunya?", lalu menulis laporan dan menggunting lencana detektif. Lengkap dengan kunci jawaban, QR ke permainan Cari Pak RT, dan stiker hadiah Taman Main.'),
      promosi: promo(['Bukan worksheet biasa: si kecil jadi detektif memecahkan 4 kasus 🕵️', 'Celengan Dodo hilang! Siapa pelakunya? Si kecil yang memecahkannya.'], 'Si kecil tebak duluan atau baca petunjuk dulu?', ['#tekatekianak', '#asahotak']) }),
    halaman: [
      n('berkas_kasus', { kasus: '1' }), n('labirin', { tingkat: 'mudah', bentuk: 'kotak' }, { judul: p('Kejar jejak kaki!'), instruksi: p('Ikuti jejak kaki dari pintu sampai ke tempat persembunyian.') }), n('deduksi', { tingkat: 'mudah' }),
      n('berkas_kasus', { kasus: '2' }), n('sandi', { jenis: 'simbol', pesan: 'CARI DI DAPUR' }), n('carikata', { tema: 'makanan', tingkat: 'mudah' }), n('deduksi', { tingkat: 'mudah' }, qrMain('cari', '', 'Cari Pak RT!')),
      n('berkas_kasus', { kasus: '3' }), n('labirin', { tingkat: 'sedang', bentuk: 'rumah' }), n('sandi', { jenis: 'angka', pesan: 'SANDAL DI TAMAN' }), n('deduksi', { tingkat: 'sedang' }),
      n('berkas_kasus', { kasus: '4' }), n('pasangkan', { sumber: 'tokoh', jumlah: 5 }), n('deduksi', { tingkat: 'sedang' }),
      n('laporan_detektif'), n('sertifikat', { judul: p('Detektif Cilik Kos Tanggal Tua') }), n('qr_hadiah', { hadiah: 'detektif', judul: 'Kasus Ditutup!' })] };

  R.tm_kebun = { nama: '★ Jurnal Penjelajah Kebun',
    paket: Object.assign(dasarAnak('Jurnal Penjelajah Kebun', 'Menanam kacang hijau, berburu harta alam, dan mengamati makhluk kecil di sekitar rumah', 'KEBUN', 'tata_catatan', 'mint', '4–9'), {
      deskripsi: p('Jurnal sains sederhana untuk anak: menanam dan mencatat pertumbuhan kacang hijau selama 14 hari, berburu harta alam di halaman, mewarnai, dan mencari kata bertema alam. Mengajak anak keluar dari layar. QR membuka Kolam Pancing di Taman Main dan memberi stiker hadiah.'),
      promosi: promo(['Kegiatan sains termudah: menanam kacang hijau dan mencatatnya 🌱', 'Ajak si kecil berburu harta di halaman rumah!'], 'Si kecil pernah menanam apa?', ['#sainsanak', '#belajardialam']) }),
    halaman: [n('jurnal_tumbuh'), n('berburu_alam'), n('berburu_alam', {}, { seedTambah: 3 }), n('mewarnai', { pola: 'ikon', tema: 'alam' }), n('carikata', { tema: 'alam', tingkat: 'mudah' }, qrMain('pancing', '', 'Mancing di HP!')),
      n('labirin', { tingkat: 'mudah', bentuk: 'bintang' }), n('sertifikat', { judul: p('Penjelajah Kebun') }), n('qr_hadiah', { hadiah: 'kebun', judul: 'Penjelajah Hebat!' })] };

  R.tm_dapur = { nama: '★ Dapur Kecil Bu Sigap',
    paket: Object.assign(dasarAnak('Dapur Kecil Bu Sigap', '4 resep bergambar tanpa api, resep ciptaanku, dan sertifikat Koki Cilik', 'KOKI', 'busigap_tepuk', 'persik'), {
      deskripsi: p('Kartu resep bergambar untuk memasak bersama anak tanpa kompor: roti isi pelangi, sate buah, es buah, dan nasi kepal lucu. Ada daftar bahan untuk dicentang, langkah bergambar, halaman resep ciptaan sendiri, dan sertifikat Koki Cilik. QR membuka Dapur Bu Sigap di Taman Main.'),
      promosi: promo(['Masak bareng si kecil tanpa kompor? Bisa! 4 resep bergambar 👩‍🍳', 'Koki cilik di rumah butuh kartu resep sendiri.'], 'Resep mana yang mau dicoba duluan?', ['#masakbersamaanak', '#kokicilik']) }),
    halaman: [n('resep_dapur', { resep: '1' }), n('resep_dapur', { resep: '2' }), n('resep_dapur', { resep: '3' }, qrMain('dapur', '', 'Masak di HP!')), n('resep_dapur', { resep: '4' }), n('resep_dapur', { resep: '0' }),
      n('berhitung', { format: 'gambar', operasi: 'hitung', tingkat: 'mudah', tema: 'buah' }), n('sertifikat', { judul: p('Koki Cilik') }), n('qr_hadiah', { hadiah: 'koki', judul: 'Koki Hebat!' })] };

  R.tm_rumah_kertas = { nama: '★ Rumah Kertas Pak RT',
    paket: Object.assign(dasarAnak('Rumah Kertas Pak RT', 'Gunting, lipat, dan tata rumah mini Pak RT lengkap dengan perabot dan boneka kertas', 'RUMAH', 'pakrt_main', 'krem', '5–9'), {
      deskripsi: p('Kreasi kertas: rumah lipat Pak RT, perabot berdiri, dan boneka kertas Pak RT dengan baju yang bisa diganti. Melatih motorik halus (menggunting dan melipat) dan imajinasi. QR membuka permainan Dandani Pak RT di Taman Main.'),
      promosi: promo(['Rumah mini Pak RT dari selembar kertas 🏠✂️', 'Latihan menggunting yang hasilnya bisa dimainkan berhari-hari.'], 'Si kecil sudah bisa menggunting sendiri?', ['#kreasikertas', '#motorikhalus']) }),
    halaman: [n('jaring_rumah', { warna: 'merah' }), n('jaring_rumah', { warna: 'biru' }), n('perabot_kertas', { varian: 'perabot' }), n('perabot_kertas', { varian: 'boneka' }, qrMain('dandani', '', 'Dandani di HP!')), n('mewarnai', { pola: 'ikon', tema: 'kos' }),
      n('sertifikat', { judul: p('Arsitek Cilik') }), n('qr_hadiah', { hadiah: 'rumahkertas', judul: 'Rumahnya Jadi!' })] };

  R.tm_komik = { nama: '★ Bikin Komikmu Sendiri',
    paket: Object.assign(dasarAnak('Bikin Komikmu Sendiri', 'Panel komik kosong, stiker tokoh Kos Tanggal Tua, dan ide cerita untuk komikus cilik', 'KOMIK', 'tata_menjelaskan', 'langit', '6–10'), {
      deskripsi: p('Template komik untuk anak: berbagai susunan panel dengan balon kata, lembar stiker tokoh Pak RT dan kawan-kawan, serta panel bertema untuk memancing ide. Cocok untuk melatih bercerita dan menulis. Dari kreator komik Kos Tanggal Tua.'),
      promosi: promo(['Si kecil suka menggambar? Saatnya bikin komik sendiri 🎨', 'Template komik + stiker tokoh Kos Tanggal Tua.'], 'Kalau si kecil bikin komik, tokoh utamanya siapa?', ['#komikanak', '#belajarbercerita']) }),
    halaman: [n('stiker', { varian: 'tokoh' }), n('panel_komik', { tata: '3', judul: 'Pak RT Bangun Kesiangan' }), n('panel_komik', { tata: '4' }), n('panel_komik', { tata: '4', judul: 'Petualangan di Kos' }), n('panel_komik', { tata: '5' }), n('panel_komik', { tata: '6' }, qrMain('tempel', '', 'Main stiker!')),
      n('panel_komik', { tata: '6' }), n('sertifikat', { judul: p('Komikus Cilik') }), n('qr_hadiah', { hadiah: 'komik', judul: 'Komikmu Keren!' })] };

  R.tm_surat = { nama: '★ Kotak Surat Pak RT (30 hari)',
    paket: Object.assign(dasarAnak('Kotak Surat Pak RT', '30 surat dari Pak RT, satu untuk setiap hari, berisi cerita kecil dan misi seru', 'SURAT', 'pakrt_stempel', 'persik', '4–8'), {
      deskripsi: p('30 surat bergambar dari Pak RT untuk dibuka satu per hari. Setiap surat berisi cerita kecil dari Kos Tanggal Tua dan satu misi sederhana: berhitung, merapikan mainan, membaca, berbuat baik, sampai bermain di Taman Main. Ada kotak stiker di setiap surat dan QR stiker hadiah di akhir.'),
      promosi: promo(['Setiap pagi ada surat dari Pak RT untuk si kecil 💌', '30 hari, 30 surat, 30 misi kecil yang bikin rutinitas lebih seru.'], 'Si kecil pernah dapat surat? Bagaimana reaksinya?', ['#rutinitasanak', '#kegiatananak']) }),
    halaman: Array.from({ length: 15 }, (_, i) => n('surat_pakrt', { mulai: i * 2 + 1 })).concat([n('stiker', { varian: 'ikon' }), n('sertifikat', { judul: p('Sahabat Pak RT') }), n('qr_hadiah', { hadiah: 'surat', judul: 'Semua Surat Terbaca!' })]) };

  // ---------- produk khusus personal ----------
  const dasarPersonal = (judul, sub, tokoh, palet) => Object.assign(dasarAnak(judul, sub, 'NAMA', tokoh, palet), { personalProduk: true });
  R.ps_petualangan = { nama: '🎁 Personal · Petualangan {nama} bersama Pak RT', personal: true,
    paket: Object.assign(dasarPersonal('Petualangan {nama} bersama Pak RT', 'Buku cerita & aktivitas dengan {nama} sebagai tokoh utamanya', 'pakrt_main', 'persik'), { deskripsi: p('Buku cerita dan aktivitas personal: nama anak muncul di sampul, di dalam cerita, di setiap halaman, dan di sertifikat.') }),
    halaman: [n('cerita_personal', { bab: '1' }), n('labirin', { tingkat: 'mudah', bentuk: 'kotak' }, { instruksi: p('Bantu {nama} sampai ke Kos Tanggal Tua!') }), n('cerita_personal', { bab: '2' }), n('pasangkan', { sumber: 'tokoh', jumlah: 4 }, { instruksi: p('{nama}, pasangkan warga kos dengan namanya!') }),
      n('cerita_personal', { bab: '3' }), n('berhitung', { format: 'gambar', operasi: 'hitung', tingkat: 'mudah', tema: 'buah' }, { instruksi: p('Hitung buah yang ditemukan {nama} dan Pak RT.') }), n('carikata', { tema: 'buah', tingkat: 'mudah' }),
      n('cerita_personal', { bab: '4' }), n('mewarnai', { pola: 'ikon', tema: 'mainan' }, { instruksi: p('Warnai hadiah untuk {nama}!') }), n('sertifikat', { judul: p('Pahlawan Kos Tanggal Tua'), keterangan: p('telah menolong semua warga kos bersama Pak RT!') })] };
  R.ps_ulang_tahun = { nama: '🎁 Personal · Paket Ulang Tahun (tuan rumah)', personal: true,
    paket: Object.assign(dasarPersonal('Pesta Ulang Tahun {nama}', 'Undangan, label oleh-oleh, dan topi pesta bertema Pak RT', 'pipit_menang', 'persik'), { tanpaPetunjuk: true, deskripsi: p('Perlengkapan pesta ulang tahun bernama: undangan, label oleh-oleh tamu, dan topi pesta. Lembar aktivitas bernama untuk setiap tamu dibuat terpisah.') }),
    halaman: [n('undangan'), n('undangan'), n('label_tamu'), n('label_tamu'), n('topi_pesta'), n('topi_pesta')] };
  R.ps_tamu = { nama: '🎁 Personal · Lembar aktivitas tamu (per nama)', personal: true,
    paket: Object.assign(dasarPersonal('Oleh-oleh untuk {nama}', 'Lembar aktivitas dari pesta ulang tahun', 'pipit_menang', 'langit'), { deskripsi: p('Lembar aktivitas mini bernama untuk setiap tamu pesta.') }),
    halaman: [n('labirin', { tingkat: 'mudah', bentuk: 'hati' }), n('carikata', { tema: 'mainan', tingkat: 'mudah' }), n('mewarnai', { pola: 'ikon', tema: 'mainan' }), n('sertifikat', { judul: p('Tamu Paling Seru'), keterangan: p('sudah datang dan bergembira di pesta ulang tahun!') })] };
  R.ps_label = { nama: '🎁 Personal · Label & Stiker Nama Sekolah', personal: true,
    paket: Object.assign(dasarPersonal('Label Nama {nama}', 'Label buku, botol minum, dan pensil bertema Pak RT', 'pipit_menulis', 'krem'), { deskripsi: p('Label nama personal untuk perlengkapan sekolah, siap cetak di kertas stiker.') }),
    halaman: [n('label_nama'), n('label_nama')] };
  R.ps_papan_misi = { nama: '🎁 Personal · Papan Misi Harian', personal: true,
    paket: Object.assign(dasarPersonal('Papan Misi {nama}', 'Rutinitas pagi dan malam dengan stiker hadiah', 'pipit_menang', 'mint'), { deskripsi: p('Papan rutinitas pagi dan malam bernama anak, untuk 4 minggu.') }),
    halaman: [n('papan_misi', { waktu: 'pagi' }), n('papan_misi', { waktu: 'malam' }), n('papan_misi', { waktu: 'pagi' }, { seedTambah: 1 }), n('papan_misi', { waktu: 'malam' }, { seedTambah: 1 }), n('stiker', { varian: 'ikon' }), n('sertifikat', { judul: p('Juara Rutinitas') })] };
  R.ps_surat = { nama: '🎁 Personal · Surat dari Pak RT untuk {nama}', personal: true,
    paket: Object.assign(dasarPersonal('Surat dari Pak RT untuk {nama}', '30 surat bernama, satu untuk setiap hari', 'pakrt_stempel', 'persik'), { deskripsi: p('Versi personal Kotak Surat Pak RT: setiap surat menyapa anak dengan namanya.') }),
    halaman: R.tm_surat.halaman };
})();
