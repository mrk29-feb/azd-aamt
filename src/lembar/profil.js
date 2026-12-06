/* Profil merek per paket: "little finds by Lia" (ceria, tokoh Kos Tanggal Tua) atau "byLia" (elegan, nama pena penulis).
   Profil mengatur font, warna garis/tinta, kepala-kaki halaman, cover, blok kredit, dan ornamen. */
window.KTT = window.KTT || {};
(function () {
  const L = KTT.L;

  L.profil = {
    lfl: {
      id: 'lfl', nama: 'little finds by Lia',
      font: { judul: '"Lilita One", sans-serif', isi: '"Patrick Hand", sans-serif', beratJudul: '' },
      garis: '#3A222E', tinta: '#2E1F28', abuTeks: '#7A6A72', tokoh: true
    },
    bylia: {
      id: 'bylia', nama: 'byLia',
      font: { judul: '"Playfair Display", serif', isi: '"Lora", serif', beratJudul: '700' },
      garis: '#49416D', tinta: '#3B3346', abuTeks: '#7D7186', tokoh: false,
      slogan: { id: 'cerita tentang uang, pilihan, dan orang-orang yang tetap pulang', en: 'stories about money, choices and the people who keep coming home' }
    }
  };
  L.profilAktif = L.profil.lfl;
  L.byLia = () => L.profilAktif.id === 'bylia';

  // palet byLia, diambil dari warna dua sampul novel
  Object.assign(L.paletSiap, {
    senja: { nama: 'Senja Lavender (byLia)', latar: '#F5EEF0', aksen: '#5B4F86', kuning: '#D0A3B2', sorot1: '#EFE3EC', sorot2: '#F3E9E4', sorot3: '#E6DDEB', muda: '#FBF7F6' },
    teh: { nama: 'Teh Kotabaru (byLia)', latar: '#F6EEE8', aksen: '#8A5E52', kuning: '#E2C2AF', sorot1: '#F1E2D8', sorot2: '#ECE5E2', sorot3: '#F3E6DF', muda: '#FBF7F4' }
  });

  L.terapkanProfil = function (paket) {
    const p = L.profil[(paket && paket.profil) || 'lfl'] || L.profil.lfl;
    L.profilAktif = p;
    L.font.judul = p.font.judul; L.font.isi = p.font.isi; L.font.beratJudul = p.font.beratJudul;
    L.warna.garis = p.garis; L.warna.tinta = p.tinta;
    return p;
  };

  // identitas yang tampil di halaman (kaki, cover, ajakan); hukum/lisensi tetap memakai KTT.merek.kreator
  L.merekTampil = function () {
    const mk = KTT.merek;
    if (L.byLia()) return { toko: 'byLia', akun: mk.akun, kredit: 'byLia', slogan: L.profil.bylia.slogan };
    return { toko: mk.toko, akun: mk.akun, kredit: KTT.kredit(true), slogan: null };
  };

  /* ---------- ornamen garis (byLia) ---------- */
  const O = (L.ornamen = {});
  O.ranting = function (ctx, x, y, pjg, sudut, warna) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(sudut || 0);
    ctx.strokeStyle = warna || L.warna.garis; ctx.lineWidth = 0.35; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(pjg * 0.5, -pjg * 0.08, pjg, 0); ctx.stroke();
    for (let i = 1; i <= 4; i++) {
      const t = i / 5, px = pjg * t, py = -pjg * 0.08 * 4 * t * (1 - t) * 0.5;
      [-1, 1].forEach(s => {
        ctx.save(); ctx.translate(px, py); ctx.rotate(s * 0.7 - 0.2);
        ctx.beginPath(); ctx.ellipse(pjg * 0.06, 0, pjg * 0.065, pjg * 0.025, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      });
    }
    ctx.restore();
  };
  O.belah = function (ctx, x, y, r, warna) { // belah ketupat kecil
    ctx.save(); ctx.fillStyle = warna || L.warna.garis;
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.6, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.6, y); ctx.closePath(); ctx.fill(); ctx.restore();
  };
  O.garisHias = function (ctx, x1, x2, y, warna) { // garis tipis dengan belah ketupat di tengah
    ctx.save(); ctx.strokeStyle = warna || L.warna.garis; ctx.lineWidth = 0.3;
    const cx = (x1 + x2) / 2;
    ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(cx - 4, y); ctx.moveTo(cx + 4, y); ctx.lineTo(x2, y); ctx.stroke(); ctx.restore();
    O.belah(ctx, cx, y, 1.6, warna);
  };
  O.rintik = function (ctx, x, y, w, h, n, rng, warna) {
    ctx.save(); ctx.strokeStyle = warna || L.warna.aksen; ctx.globalAlpha = 0.35; ctx.lineWidth = 0.3;
    for (let i = 0; i < n; i++) { const px = x + rng() * w, py = y + rng() * h, l = 2 + rng() * 3; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - l * 0.25, py + l); ctx.stroke(); }
    ctx.restore();
  };
  O.lampu = function (ctx, x, alas, t, warna) { // lampu jalan klasik, t = tinggi
    ctx.save(); ctx.strokeStyle = warna || L.warna.garis; ctx.lineWidth = 0.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, alas); ctx.lineTo(x, alas - t); ctx.quadraticCurveTo(x, alas - t - t * 0.08, x + t * 0.12, alas - t - t * 0.08); ctx.stroke();
    const lx = x + t * 0.14, ly = alas - t - t * 0.04;
    ctx.beginPath(); ctx.moveTo(lx - t * 0.07, ly); ctx.lineTo(lx + t * 0.07, ly); ctx.lineTo(lx + t * 0.045, ly + t * 0.09); ctx.lineTo(lx - t * 0.045, ly + t * 0.09); ctx.closePath(); ctx.stroke();
    const g = ctx.createRadialGradient(lx, ly + t * 0.06, 0, lx, ly + t * 0.06, t * 0.22);
    g.addColorStop(0, 'rgba(255,214,150,0.55)'); g.addColorStop(1, 'rgba(255,214,150,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly + t * 0.06, t * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - t * 0.05, alas); ctx.lineTo(x + t * 0.05, alas); ctx.stroke();
    ctx.restore();
  };
  O.payung = function (ctx, x, y, r, warna, isi) {
    ctx.save(); ctx.strokeStyle = warna || L.warna.garis; ctx.lineWidth = 0.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - r, y);
    ctx.quadraticCurveTo(x - r, y - r * 0.95, x, y - r); ctx.quadraticCurveTo(x + r, y - r * 0.95, x + r, y);
    for (let i = 3; i >= 0; i--) { const a = x - r + (2 * r) * (i / 4); ctx.quadraticCurveTo(a + r / 4, y - r * 0.18, a, y); }
    if (isi) { ctx.fillStyle = isi; ctx.fill(); }
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r * 0.9); ctx.arc(x - r * 0.12, y + r * 0.9, r * 0.12, 0, Math.PI); ctx.stroke();
    ctx.restore();
  };
  O.cangkir = function (ctx, x, y, s, warna, isi) {
    ctx.save(); ctx.strokeStyle = warna || L.warna.garis; ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.moveTo(x - s * 0.5, y - s * 0.4); ctx.lineTo(x + s * 0.5, y - s * 0.4); ctx.quadraticCurveTo(x + s * 0.48, y + s * 0.4, x, y + s * 0.42); ctx.quadraticCurveTo(x - s * 0.48, y + s * 0.4, x - s * 0.5, y - s * 0.4);
    if (isi) { ctx.fillStyle = isi; ctx.fill(); } ctx.stroke();
    ctx.beginPath(); ctx.arc(x + s * 0.55, y - s * 0.12, s * 0.16, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y + s * 0.5, s * 0.7, s * 0.09, 0, 0, Math.PI * 2); ctx.stroke();
    [-0.18, 0.08].forEach(d => { ctx.beginPath(); ctx.moveTo(x + d * s, y - s * 0.55); ctx.quadraticCurveTo(x + d * s + s * 0.1, y - s * 0.75, x + d * s, y - s * 0.92); ctx.stroke(); });
    ctx.restore();
  };
  O.buku = function (ctx, x, y, s, warna, isi) {
    ctx.save(); ctx.strokeStyle = warna || L.warna.garis; ctx.lineWidth = 0.5; ctx.fillStyle = isi || 'transparent';
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.3); ctx.quadraticCurveTo(x - s * 0.3, y - s * 0.42, x - s * 0.6, y - s * 0.32); ctx.lineTo(x - s * 0.6, y + s * 0.32); ctx.quadraticCurveTo(x - s * 0.3, y + s * 0.22, x, y + s * 0.34);
    ctx.quadraticCurveTo(x + s * 0.3, y + s * 0.22, x + s * 0.6, y + s * 0.32); ctx.lineTo(x + s * 0.6, y - s * 0.32); ctx.quadraticCurveTo(x + s * 0.3, y - s * 0.42, x, y - s * 0.3); ctx.closePath();
    if (isi) ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.3); ctx.lineTo(x, y + s * 0.34); ctx.stroke();
    ctx.restore();
  };
  O.bulan = function (ctx, x, y, r, warna) {
    ctx.save(); ctx.fillStyle = warna || L.warna.kuning;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.arc(x + r * 0.45, y - r * 0.2, r * 0.85, 0, Math.PI * 2, true); ctx.fill('evenodd'); ctx.restore();
  };
  O.bintang = function (ctx, x, y, r, warna) {
    ctx.save(); ctx.fillStyle = warna || L.warna.kuning; ctx.beginPath();
    for (let i = 0; i < 8; i++) { const t = Math.PI * i / 4 - Math.PI / 2, rr = i % 2 ? r * 0.3 : r; i ? ctx.lineTo(x + Math.cos(t) * rr, y + Math.sin(t) * rr) : ctx.moveTo(x + Math.cos(t) * rr, y + Math.sin(t) * rr); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  };
  // pemandangan garis khas sampul byLia: lampu jalan, payung, rintik, bulan sabit
  O.pemandangan = function (ctx, x, y, w, h, seed) {
    const rng = L.rng(seed || 7);
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(6, Math.min(w, h) * 0.08)); ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, L.warna.sorot3); g.addColorStop(0.6, L.warna.sorot1); g.addColorStop(1, L.warna.muda);
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    O.rintik(ctx, x, y, w, h * 0.85, 70, rng);
    O.bulan(ctx, x + w * 0.78, y + h * 0.2, Math.min(w, h) * 0.06, L.warna.kuning);
    for (let i = 0; i < 6; i++) O.bintang(ctx, x + w * (0.1 + rng() * 0.8), y + h * (0.08 + rng() * 0.3), 0.9 + rng() * 0.8, '#FFFFFF');
    // jalan basah
    ctx.fillStyle = 'rgba(73,65,109,0.10)'; ctx.fillRect(x, y + h * 0.82, w, h * 0.18);
    ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(x, y + h * 0.82); ctx.lineTo(x + w, y + h * 0.82); ctx.stroke();
    O.lampu(ctx, x + w * 0.2, y + h * 0.82, h * 0.6);
    O.payung(ctx, x + w * 0.62, y + h * 0.6, Math.min(w, h) * 0.13, L.warna.garis, L.warna.kuning);
    ctx.restore();
    ctx.save(); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(6, Math.min(w, h) * 0.08)); ctx.stroke(); ctx.restore();
  };
  // gambar ilustrasi pustaka bila ada (penuh, dipotong rapi), selain itu pemandangan garis
  O.ilustrasiAtauPemandangan = function (ctx, id, x, y, w, h, seed, radius) {
    const img = id && L.pustaka && L.pustaka.ambil(id);
    if (!img) { O.pemandangan(ctx, x, y, w, h, seed); return false; }
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, radius === undefined ? 6 : radius); ctx.clip();
    const s = Math.max(w / img.width, h / img.height);
    if (/^sampul_/.test(id)) {
      // sampul novel memuat judul: tampilkan utuh di atas latar lembut
      ctx.fillStyle = L.warna.sorot1; ctx.fillRect(x, y, w, h);
      const k = Math.min(w * 0.86 / img.width, h * 0.92 / img.height);
      ctx.drawImage(img, x + (w - img.width * k) / 2, y + (h - img.height * k) / 2, img.width * k, img.height * k);
    } else ctx.drawImage(img, x + (w - img.width * s) / 2, y + (h - img.height * s) / 2, img.width * s, img.height * s);
    ctx.restore();
    ctx.save(); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.roundRect(x, y, w, h, radius === undefined ? 6 : radius); ctx.stroke(); ctx.restore();
    return true;
  };

  /* ---------- kepala & kaki byLia ---------- */
  const M = 12;
  L.kepalaByLia = function (ctx, K, paket, info) {
    const W = K.w, bhs = paket.bahasa;
    const judul = info.judul, judulDatar = typeof judul === 'string' ? judul : judul.id;
    ctx.save(); ctx.fillStyle = L.warna.tinta; ctx.textBaseline = 'top';
    let u = 8.4; ctx.font = L.fontPx(u, 'judul');
    while (ctx.measureText(judulDatar).width > W - 2 * M - 18 && u > 5) { u -= 0.3; ctx.font = L.fontPx(u, 'judul'); }
    ctx.fillText(judulDatar, M, 11);
    ctx.restore();
    let y = 11 + u * 1.25;
    if (typeof judul !== 'string') { L.tulis(ctx, judul.en, M, y, { ukuran: 3.8, warna: L.profilAktif.abuTeks, gaya: 'italic' }); y += 5.4; }
    if (info.instruksi) {
      const ins = info.instruksi;
      y += L.tulis(ctx, ins, M, y + 0.6, { ukuran: 3.9, lebar: W - 2 * M - 14, warna: L.profilAktif.abuTeks, gaya: 'italic', ukuranEn: 3.3 }) + 1.6;
    }
    L.ornamen.garisHias(ctx, M, W - M, y + 2.4);
    L.ornamen.ranting(ctx, W - M - 15, 15, 14, -0.15, L.warna.aksen);
    if (!paket.tanpaNama && paket.lini !== 'dewasa' && paket.lini !== 'umum') {
      L.tulis(ctx, `${L.datar(L.t('nama', bhs), ' / ')}: ______________`, W - M, 22, { ukuran: 3.6, rata: 'right' });
    }
    const yA = y + 7;
    return { x: M, y: yA, w: W - 2 * M, h: K.h - yA - 20 };
  };
  L.kakiByLia = function (ctx, K, paket, nomor, total) {
    const mk = KTT.merek;
    ctx.save();
    L.ornamen.garisHias(ctx, M, K.w - M, K.h - 13);
    ctx.font = L.fontPx(3.1, 'isi'); ctx.fillStyle = L.profilAktif.abuTeks; ctx.textBaseline = 'top';
    ctx.fillText(`byLia · © ${new Date().getFullYear()} ${mk.akun}`, M, K.h - 10.5);
    ctx.textAlign = 'right';
    const kanan = [!L.lisensiUntuk && paket.gratis ? (paket.bahasa === 'en' ? 'Free to share (keep it whole)' : 'Gratis, boleh dibagikan utuh') : '', L.lisensiUntuk ? `${paket.bahasa === 'en' ? 'Licensed to' : 'Lisensi'}: ${L.lisensiUntuk}` : '', nomor ? `${nomor}${total ? ' / ' + total : ''}` : ''].filter(Boolean).join('   ·   ');
    if (kanan) ctx.fillText(kanan, K.w - M, K.h - 10.5);
    ctx.restore();
  };

  /* ---------- cover byLia ---------- */
  L.coverByLia = function (ctx, paket, ringkas) {
    const K = L.ukuranKertas(paket), W = K.w, H = K.h, bhs = paket.bahasa;
    ctx.fillStyle = L.warna.krem; ctx.fillRect(0, 0, W, H);
    L.kotakBulat(ctx, 9, 9, W - 18, H - 18, 2, null, L.warna.garis, 0.7);
    L.kotakBulat(ctx, 12, 12, W - 24, H - 24, 1, null, L.warna.aksen, 0.3);
    // nama pena + slogan
    L.tulis(ctx, 'byLia', W / 2, 21, { ukuran: 6.2, rata: 'center', jenis: 'judul', warna: L.warna.aksen });
    L.tulis(ctx, L.tb(L.profil.bylia.slogan, bhs === 'dwi' ? 'id' : bhs), W / 2, 30, { ukuran: 3.4, rata: 'center', gaya: 'italic', warna: L.profilAktif.abuTeks, lebar: W - 50 });
    // judul
    const judul = L.tb(paket.judul || { id: 'Paket', en: 'Pack' }, bhs);
    ctx.save(); let u = 14; ctx.font = L.fontPx(u, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    const jd = typeof judul === 'string' ? judul : judul.id;
    let baris = L.bungkus(ctx, jd, W - 46);
    while (baris.length > 3 && u > 9) { u -= 0.5; ctx.font = L.fontPx(u, 'judul'); baris = L.bungkus(ctx, jd, W - 46); }
    let y = 42; ctx.fillStyle = L.warna.tinta;
    baris.forEach(b => { ctx.fillText(b, W / 2, y); y += u * 1.18; });
    ctx.restore();
    if (typeof judul !== 'string') { L.tulis(ctx, judul.en, W / 2, y, { ukuran: 5.4, rata: 'center', gaya: 'italic', warna: L.profilAktif.abuTeks, lebar: W - 40 }); y += 8; }
    if (paket.subjudul) { y += L.tulis(ctx, L.tb(paket.subjudul, bhs), W / 2, y + 1, { ukuran: 4.6, rata: 'center', lebar: W - 56, gaya: 'italic', ukuranEn: 3.8, warna: L.warna.tinta }) + 3; }
    L.ornamen.garisHias(ctx, W / 2 - 30, W / 2 + 30, y + 3);
    // ilustrasi
    const yI = Math.max(y + 10, 96), hI = H - yI - 62;
    L.ornamen.ilustrasiAtauPemandangan(ctx, paket.ilustrasiCover || 'bylia_cover', 28, yI, W - 56, hI, paket.seed, 4);
    // info
    const isi = ringkas || {};
    const label = [isi.jumlah ? `${isi.jumlah} ${L.datar(L.t('lembar', bhs), '/')}` : null, paket.berkasTambahan && paket.berkasTambahan.length ? (bhs === 'en' ? '+ editable files' : '+ berkas bisa diedit') : null, 'PDF', L.kertas[paket.kertas].nama].filter(Boolean).join('  ·  ');
    L.tulis(ctx, label, W / 2, H - 52, { ukuran: 3.8, rata: 'center', warna: L.warna.aksen, jenis: 'judul' });
    L.ornamen.garisHias(ctx, W / 2 - 22, W / 2 + 22, H - 42);
    L.tulis(ctx, 'byLia', W / 2, H - 37, { ukuran: 6.4, rata: 'center', jenis: 'judul', warna: L.warna.tinta });
    L.tulis(ctx, KTT.merek.akun, W / 2, H - 28.5, { ukuran: 3.4, rata: 'center', warna: L.profilAktif.abuTeks });
    if (paket.gratis) {
      ctx.save(); ctx.translate(W - 32, 24); ctx.rotate(0.12);
      L.kotakBulat(ctx, -18, -6, 36, 12, 6, L.warna.aksen, null);
      ctx.font = L.fontPx(5, 'judul'); ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(bhs === 'en' ? 'FREE' : 'GRATIS', 0, 0.4); ctx.restore();
    }
  };

  // segel bundar "byLia" (pengganti stempel Pak RT)
  L.segelByLia = function (ctx, cx, cy, r) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.12);
    ctx.strokeStyle = L.warna.aksen; ctx.fillStyle = L.warna.aksen; ctx.globalAlpha = 0.85;
    ctx.lineWidth = r * 0.05; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = r * 0.02; ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2); ctx.stroke();
    ctx.font = L.fontPx(r * 0.42, 'judul', 'italic'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('byLia', 0, -r * 0.02);
    ctx.font = L.fontPx(r * 0.14, 'isi'); ctx.fillText(String(new Date().getFullYear()), 0, r * 0.42);
    L.ornamen.belah(ctx, 0, -r * 0.48, r * 0.08, L.warna.aksen);
    ctx.restore();
  };
})();
