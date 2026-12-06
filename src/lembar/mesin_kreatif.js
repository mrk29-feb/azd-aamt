/* Mesin kreatif: kartu potong (ucapan, label, kutipan, pembatas buku, flashcard, kartu nama meja),
   stiker (PNG transparan + lembar potong), bingkai foto (polaroid & photostrip), poster dinding,
   wallpaper HP, dan bendera bunting. Mesin yang punya keluaran gambar menyediakan fungsi png(). */
window.KTT = window.KTT || {};
(function () {
  const L = KTT.L;
  L.mesin = L.mesin || {};
  const t = (id, en) => ({ id, en: en || id });
  const bh = (o, bhs) => L.tb(o, bhs);
  const datar = (o, bhs) => { const v = L.tb(o, bhs === 'dwi' ? 'id' : bhs); return typeof v === 'string' ? v : v.id; };
  const garisPutus = (ctx, x, y, w, h, r) => { ctx.save(); ctx.setLineDash([2, 1.4]); ctx.strokeStyle = '#9A8E95'; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.roundRect(x, y, w, h, r || 0); ctx.stroke(); ctx.restore(); };
  const garis = (ctx, x1, y1, x2, y2, w, warna, putus) => { ctx.save(); ctx.strokeStyle = warna || L.warna.abu; ctx.lineWidth = w || 0.3; if (putus) ctx.setLineDash(putus); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore(); };
  const daftarIsi = (opsi, bawaan) => (opsi.isi && String(opsi.isi).trim()) ? String(opsi.isi).split('\n').map(s => s.trim()).filter(Boolean) : bawaan;

  /* ---------- motif kecil ---------- */
  function ketupat(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.35; ctx.fillStyle = '#D8E8B0';
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.8, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.8, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(-s * 0.4 + i * s * 0.4, -s * 0.5 + Math.abs(i) * 0); ctx.lineTo(s * 0.4 + i * s * 0.4, s * 0.5); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.quadraticCurveTo(s * 0.2, -s * 1.5, -s * 0.1, -s * 1.9); ctx.stroke();
    ctx.restore();
  }
  function hiasMotif(ctx, motif, x, y, w, h, i) {
    if (motif === 'ketupat') { ketupat(ctx, x + 8, y + 9, 4.4); ketupat(ctx, x + w - 8, y + h - 10, 3.6); L.ornamen.bulan(ctx, x + w - 9, y + 8, 3.2, L.warna.kuning); }
    else if (motif === 'bulan') { L.ornamen.bulan(ctx, x + 7, y + h / 2, 3.6, L.warna.kuning); L.ornamen.bintang(ctx, x + 13, y + h / 2 - 4, 1.2, L.warna.kuning); }
    else if (motif === 'ranting') { L.ornamen.ranting(ctx, x + 6, y + 7, w * 0.3, 0.1, L.warna.aksen); L.ornamen.ranting(ctx, x + w - 6, y + h - 7, w * 0.3, Math.PI + 0.1, L.warna.aksen); }
    else if (motif === 'bintang') { L.kilau(ctx, x + 6, y + 6, 2.4); L.kilau(ctx, x + w - 6, y + h - 6, 2); }
  }

  /* ======================= KARTU POTONG ======================= */
  function gambarKartu(ctx, area, d, og, konteks, opsi) {
    const bhs = konteks.bahasa, P = L.ambilPreset('presetKartu', opsi.preset);
    const [kol, bar] = P.tata, w = area.w / kol, h = area.h / bar;
    const isi = d.isi;
    for (let i = 0; i < kol * bar; i++) {
      const x = area.x + (i % kol) * w, y = area.y + Math.floor(i / kol) * h, kw = w - 3, kh = h - 3, kx = x + 1.5, ky = y + 1.5;
      garisPutus(ctx, kx, ky, kw, kh, P.vertikal ? 4 : 3);
      const it = isi[i % Math.max(1, isi.length)];
      const latar = [L.warna.sorot1, L.warna.sorot2, L.warna.sorot3][i % 3];
      if (P.lipat) {
        // kartu nama meja: dua sisi, sisi atas terbalik
        garis(ctx, kx, ky + kh / 2, kx + kw, ky + kh / 2, 0.4, L.warna.aksen, [1.4, 1]);
        [0, 1].forEach(s => {
          ctx.save(); const cy = ky + kh * (s ? 0.75 : 0.25);
          ctx.translate(kx + kw / 2, cy); if (!s) ctx.rotate(Math.PI);
          L.kotakBulat(ctx, -kw / 2 + 6, -kh * 0.2, kw - 12, kh * 0.4, 4, latar, L.warna.garis, 0.45);
          garis(ctx, -kw / 2 + 20, kh * 0.08, kw / 2 - 20, kh * 0.08, 0.35, L.warna.garis);
          L.tulisPas(ctx, bhs === 'en' ? 'Name' : 'Nama', -kw / 2 + 12, -kh * 0.1, 40, 4, { jenis: 'judul', warna: L.warna.aksen });
          if (L.byLia()) L.ornamen.ranting(ctx, kw / 2 - 30, -kh * 0.12, 20, 0); else L.kilau(ctx, kw / 2 - 14, -kh * 0.1, 3);
          ctx.restore();
        });
        continue;
      }
      if (P.vertikal) {
        // pembatas buku
        L.kotakBulat(ctx, kx + 2, ky + 2, kw - 4, kh - 4, 4, L.warna.krem, L.warna.garis, 0.45);
        L.ornamen.ilustrasiAtauPemandangan(ctx, d.ilustrasi && d.ilustrasi[i % d.ilustrasi.length], kx + 5, ky + 14, kw - 10, kh * 0.42, (konteks.paket.seed || 1) + i * 13, 3);
        ctx.save(); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.4; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(kx + kw / 2, ky + 8, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
        L.tulis(ctx, it, kx + kw / 2, ky + 18 + kh * 0.42, { ukuran: 4, rata: 'center', lebar: kw - 12, gaya: L.byLia() ? 'italic' : '', jarak: 1.3 });
        L.ornamen.garisHias(ctx, kx + 8, kx + kw - 8, ky + kh - 18);
        L.tulis(ctx, L.byLia() ? 'byLia' : KTT.merek.toko, kx + kw / 2, ky + kh - 14, { ukuran: 3.6, rata: 'center', jenis: 'judul', lebar: kw - 8 });
        continue;
      }
      L.kotakBulat(ctx, kx + 2, ky + 2, kw - 4, kh - 4, 3, P.dariTema ? '#FFFFFF' : latar, L.warna.garis, 0.45);
      if (!P.bidangKartu) hiasMotif(ctx, P.motif, kx + 2, ky + 2, kw - 4, kh - 4, i);
      if (P.dariTema) {
        const k = it;
        if (k && k.ikon && !L.gambarPustaka(ctx, k.ikon, kx + kw * 0.2, ky + 5, kw * 0.6, kh * 0.55)) L.tulisPas(ctx, '(ikon)', kx, ky + kh * 0.35, kw, 3, { rata: 'center', warna: L.warna.abu });
        if (k) { L.tulisPas(ctx, bhs === 'en' ? k.en : k.id, kx + 3, ky + kh * 0.74, kw - 6, 6, { rata: 'center', jenis: 'judul' }); if (bhs !== 'id') L.tulisPas(ctx, bhs === 'en' ? k.id : k.en, kx + 3, ky + kh * 0.88, kw - 6, 3.6, { rata: 'center', warna: L.profilAktif.abuTeks }); }
        continue;
      }
      if (P.bidangKartu) {
        L.tulisPas(ctx, bhs === 'en' ? 'Character' : 'Tokoh', kx + 6, ky + 9, kw - 12, 5, { jenis: 'judul', warna: L.warna.aksen });
        P.bidangKartu.forEach((b, j) => { const yy = ky + 18 + j * ((kh - 26) / P.bidangKartu.length); L.tulisPas(ctx, datar(b, bhs) + ':', kx + 6, yy + 3, 26, 3.4, { jenis: 'judul' }); garis(ctx, kx + 32, yy + 4.6, kx + kw - 6, yy + 4.6, 0.3, L.warna.abu); });
        continue;
      }
      const teks = typeof it === 'string' ? it : it ? datar(it, bhs) : '';
      const ukuran = Math.min(6.4, kh * 0.13, kw * 0.07);
      const yT = P.dariUntuk ? ky + kh * 0.34 : P.garisNama ? ky + kh * 0.32 : ky + kh * 0.5;
      ctx.save(); ctx.font = L.fontPx(ukuran, 'judul', L.byLia() && P.motif === 'ranting' ? 'italic' : '');
      const baris = L.bungkus(ctx, teks, kw - 18); ctx.restore();
      const hTeks = baris.length * ukuran * 1.25;
      L.tulis(ctx, teks, kx + kw / 2, yT - hTeks / 2, { ukuran, rata: 'center', jenis: 'judul', lebar: kw - 18, gaya: L.byLia() && P.motif === 'ranting' ? 'italic' : '' });
      if (P.dariUntuk) {
        [bhs === 'en' ? 'To' : 'Untuk', bhs === 'en' ? 'From' : 'Dari'].forEach((lb, j) => {
          const yy = ky + kh * (0.66 + j * 0.15);
          L.tulisPas(ctx, lb + ':', kx + 8, yy, 18, 3.6, { jenis: 'judul', warna: L.warna.aksen });
          garis(ctx, kx + 24, yy + 1.6, kx + kw - 8, yy + 1.6, 0.3, L.warna.garis);
        });
      }
      if (P.garisNama) garis(ctx, kx + 12, ky + kh * 0.7, kx + kw - 8, ky + kh * 0.7, 0.35, L.warna.garis);
      if (P.motif === 'ranting') L.tulisPas(ctx, L.byLia() ? '— byLia' : '', kx + 4, ky + kh - 7, kw - 10, 3, { rata: 'right', warna: L.profilAktif.abuTeks });
    }
  }
  L.mesin.kartu_potong = {
    namaIsi: opsi => L.ambilPreset('presetKartu', opsi.preset).nama,
    nama: t('Kartu potong', 'Cut-out cards'), kelompok: 'kreasi', tanpaKunci: true, tokoh: 'pipit_menulis',
    opsiBawaan: { preset: 'ucapan_lebaran', isi: '', tema: '' },
    opsiUI: [{ kunci: 'preset', label: 'Jenis kartu', jenis: 'pilih', pilihan: L.pilihanPreset('presetKartu') },
      { kunci: 'tema', label: 'Tema (untuk flashcard)', jenis: 'tema', boleh_kosong: true },
      { kunci: 'isi', label: 'Isi kartu sendiri (satu per baris, kosong = bawaan)', jenis: 'teks-panjang' }],
    judul: (opsi, bhs) => bh(L.ambilPreset('presetKartu', opsi.preset).judul, bhs),
    instruksi: (opsi, bhs) => bh(L.ambilPreset('presetKartu', opsi.preset).instruksi, bhs),
    buat(rng, opsi, konteks) {
      const P = L.ambilPreset('presetKartu', opsi.preset), bhs = konteks.bahasa;
      if (P.dariTema) { const tema = L.ambilTema(opsi.tema || P.dariTema); return { isi: rng.kocok(tema.kata).slice(0, P.tata[0] * P.tata[1]) }; }
      const bawaan = (P.isi || []).map(v => bhs === 'dwi' ? L.tb(v, 'dwi') : datar(v, bhs));
      return { isi: daftarIsi(opsi, bawaan), ilustrasi: ['bylia_cover', 'bylia_baca', 'bylia_meja', 'bylia_menulis'] };
    },
    gambar: gambarKartu, ringkas: opsi => opsi.preset
  };

  /* ======================= STIKER ======================= */
  const katalogStiker = {
    label: {
      lfl: ['GAJIAN!', 'HEMAT', 'PENTING', 'JANGAN LUPA', 'BAYAR TAGIHAN', 'NABUNG', 'HARI INI', 'SELESAI', 'DEADLINE', 'LIBUR', 'ARISAN', 'TANGGAL TUA'],
      bylia: ['catatan', 'penting', 'hari ini', 'pelan-pelan', 'terima kasih', 'selesai', 'ide', 'baca', 'jangan lupa', 'rencana', 'syukur', 'pulang']
    },
    ikon: ['hati', 'bintang', 'kilau', 'cangkir', 'payung', 'buku', 'bulan', 'amplop', 'koin', 'centang', 'jam', 'daun'],
    washi: ['garis', 'titik', 'kotak', 'hati', 'rintik', 'zigzag']
  };
  // gambar seni stiker (tanpa bingkai) pada kanvas px; mengembalikan kanvas transparan
  function seniStiker(def, px) {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    const by = L.byLia(), garisW = Math.max(2, px * 0.012);
    if (def.jenis === 'tokoh') {
      const img = L.pustaka && L.pustaka.ambil(def.id); if (!img) return null;
      const s = px / Math.max(img.width, img.height); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      g.drawImage(img, 0, 0, c.width, c.height); return c;
    }
    if (def.jenis === 'label') {
      g.font = `${by ? 'italic ' : ''}${L.font.beratJudul ? L.font.beratJudul + ' ' : ''}${px * 0.16}px ${L.font.judul}`;
      const tw = g.measureText(def.teks).width; c.width = Math.round(tw + px * 0.22); c.height = Math.round(px * 0.3);
      g.font = `${by ? 'italic ' : ''}${L.font.beratJudul ? L.font.beratJudul + ' ' : ''}${px * 0.16}px ${L.font.judul}`;
      const isi = def.warna || L.warna.aksen;
      g.fillStyle = isi; g.strokeStyle = L.warna.garis; g.lineWidth = garisW;
      g.beginPath(); g.roundRect(garisW, garisW, c.width - 2 * garisW, c.height - 2 * garisW, by ? c.height * 0.2 : c.height / 2); g.fill(); g.stroke();
      g.fillStyle = def.teksWarna || '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(def.teks, c.width / 2, c.height / 2 + px * 0.01);
      return c;
    }
    if (def.jenis === 'washi') {
      c.width = Math.round(px * 1.1); c.height = Math.round(px * 0.2);
      const w = c.width, h = c.height;
      g.beginPath(); g.moveTo(0, 0);
      for (let x = 0; x <= w; x += h / 4) g.lineTo(x, (x / (h / 4)) % 2 ? h * 0.06 : 0);
      g.lineTo(w, h); for (let x = w; x >= 0; x -= h / 4) g.lineTo(x, h - ((x / (h / 4)) % 2 ? h * 0.06 : 0)); g.closePath();
      g.fillStyle = def.warna || L.warna.sorot1; g.globalAlpha = 0.92; g.fill(); g.globalAlpha = 1; g.save(); g.clip();
      g.fillStyle = g.strokeStyle = def.warna2 || L.warna.aksen; g.lineWidth = h * 0.08;
      const p = def.pola;
      if (p === 'garis') for (let x = -h; x < w + h; x += h * 0.5) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke(); }
      if (p === 'titik') for (let x = h * 0.3; x < w; x += h * 0.5) for (let y = h * 0.25; y < h; y += h * 0.5) { g.beginPath(); g.arc(x + ((y / (h * 0.5)) % 2) * h * 0.25, y, h * 0.07, 0, Math.PI * 2); g.fill(); }
      if (p === 'kotak') { g.lineWidth = h * 0.04; for (let x = 0; x < w; x += h * 0.3) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += h * 0.3) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }
      if (p === 'hati') for (let x = h * 0.4; x < w; x += h * 0.8) { g.save(); g.translate(x, h / 2); const s = h * 0.32; g.beginPath(); g.moveTo(0, s * 0.45); g.bezierCurveTo(-s * 0.6, 0, -s * 0.5, -s * 0.5, 0, -s * 0.2); g.bezierCurveTo(s * 0.5, -s * 0.5, s * 0.6, 0, 0, s * 0.45); g.fill(); g.restore(); }
      if (p === 'rintik') { g.lineWidth = h * 0.05; for (let x = h * 0.2; x < w; x += h * 0.35) { const y = (x * 7) % (h * 0.6); g.beginPath(); g.moveTo(x, y + h * 0.1); g.lineTo(x - h * 0.06, y + h * 0.35); g.stroke(); } }
      if (p === 'zigzag') { g.lineWidth = h * 0.06; g.beginPath(); for (let x = 0; x <= w; x += h * 0.3) g.lineTo(x, (x / (h * 0.3)) % 2 ? h * 0.3 : h * 0.7); g.stroke(); }
      g.restore();
      return c;
    }
    // ikon vektor
    c.width = c.height = Math.round(px * 0.5);
    const s = c.width, k = s / 20; // ruang kerja 20 x 20
    g.save(); g.scale(k, k); g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = L.warna.garis; g.lineWidth = 0.9; g.fillStyle = def.warna || L.warna.kuning;
    const ik = def.id;
    if (ik === 'hati') { g.beginPath(); g.moveTo(10, 16.5); g.bezierCurveTo(2, 11, 3, 3.5, 10, 6.5); g.bezierCurveTo(17, 3.5, 18, 11, 10, 16.5); g.fill(); g.stroke(); }
    else if (ik === 'bintang') { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.6 : 8; g.lineTo(10 + Math.cos(a) * r, 10.5 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); }
    else if (ik === 'kilau') { g.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI * i / 4 - Math.PI / 2, r = i % 2 ? 2.4 : 8.5; g.lineTo(10 + Math.cos(a) * r, 10 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); }
    else if (ik === 'cangkir') { g.beginPath(); g.moveTo(4, 7); g.lineTo(14, 7); g.quadraticCurveTo(14, 16, 9, 16); g.quadraticCurveTo(4, 16, 4, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(14.6, 10, 2, -1.4, 1.4); g.stroke(); g.beginPath(); g.moveTo(7, 5); g.quadraticCurveTo(8.5, 3.5, 7, 2); g.moveTo(10.5, 5); g.quadraticCurveTo(12, 3.5, 10.5, 2); g.stroke(); }
    else if (ik === 'payung') { g.beginPath(); g.moveTo(2, 10); g.quadraticCurveTo(2, 3, 10, 3); g.quadraticCurveTo(18, 3, 18, 10); for (let i = 3; i >= 0; i--) { const a = 2 + i * 4; g.quadraticCurveTo(a + 2, 8.5, a, 10); } g.fill(); g.stroke(); g.beginPath(); g.moveTo(10, 10); g.lineTo(10, 16.5); g.arc(8.8, 16.5, 1.2, 0, Math.PI); g.stroke(); }
    else if (ik === 'buku') { g.beginPath(); g.moveTo(10, 5); g.quadraticCurveTo(6, 3.5, 2.5, 5); g.lineTo(2.5, 15); g.quadraticCurveTo(6, 13.5, 10, 15); g.quadraticCurveTo(14, 13.5, 17.5, 15); g.lineTo(17.5, 5); g.quadraticCurveTo(14, 3.5, 10, 5); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(10, 5); g.lineTo(10, 15); g.stroke(); }
    else if (ik === 'bulan') { g.beginPath(); g.arc(10, 10, 7.5, -2.2, 2.2, true); g.arc(13.2, 7.6, 6.2, 2.0, -1.75, false); g.closePath(); g.fill(); g.stroke(); }
    else if (ik === 'amplop') { g.beginPath(); g.rect(2.5, 5, 15, 10.5); g.fill(); g.stroke(); g.beginPath(); g.moveTo(2.5, 5); g.lineTo(10, 11); g.lineTo(17.5, 5); g.stroke(); }
    else if (ik === 'koin') { g.beginPath(); g.arc(10, 10, 7.5, 0, Math.PI * 2); g.fill(); g.stroke(); g.beginPath(); g.arc(10, 10, 5.4, 0, Math.PI * 2); g.stroke(); g.fillStyle = L.warna.garis; g.font = `bold 6px ${L.font.judul}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Rp', 10, 10.4); }
    else if (ik === 'centang') { g.beginPath(); g.arc(10, 10, 8, 0, Math.PI * 2); g.fill(); g.stroke(); g.lineWidth = 1.6; g.strokeStyle = '#FFFFFF'; g.beginPath(); g.moveTo(6, 10.5); g.lineTo(9, 13.5); g.lineTo(14.5, 7); g.stroke(); }
    else if (ik === 'jam') { g.beginPath(); g.arc(10, 10.5, 7.5, 0, Math.PI * 2); g.fill(); g.stroke(); g.beginPath(); g.moveTo(10, 10.5); g.lineTo(10, 6); g.moveTo(10, 10.5); g.lineTo(13, 12); g.stroke(); }
    else if (ik === 'daun') { g.beginPath(); g.moveTo(3, 17); g.quadraticCurveTo(3, 4, 17, 3); g.quadraticCurveTo(16, 16, 3, 17); g.fill(); g.stroke(); g.beginPath(); g.moveTo(3, 17); g.lineTo(13, 7); g.stroke(); }
    g.restore();
    return c;
  }
  // tambahkan bingkai putih (dan garis potong abu-abu) mengikuti bentuk
  L.bingkaiStiker = function (seni, tebal, potong) {
    const p = Math.ceil(tebal + (potong ? 4 : 0)) + 2;
    const c = document.createElement('canvas'); c.width = seni.width + p * 2; c.height = seni.height + p * 2;
    const g = c.getContext('2d');
    const siluet = warna => { const s = document.createElement('canvas'); s.width = seni.width; s.height = seni.height; const sg = s.getContext('2d'); sg.drawImage(seni, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = warna; sg.fillRect(0, 0, s.width, s.height); return s; };
    const lebar = (sil, r) => { for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.drawImage(sil, p + Math.cos(a) * r, p + Math.sin(a) * r); } };
    if (potong) lebar(siluet('#B9AFA6'), tebal + 2.5);
    lebar(siluet('#FFFFFF'), tebal);
    g.drawImage(seni, p, p);
    return c;
  };
  function daftarStiker(opsi, konteks) {
    const by = L.byLia(), v = opsi.varian, out = [];
    const warnaLabel = [L.warna.aksen, '#E5484D', '#2F8A6E', '#C0583A', '#6E55B0', L.warna.garis];
    if (v === 'label' || v === 'campur') (katalogStiker.label[by ? 'bylia' : 'lfl']).forEach((tx, i) => out.push({ jenis: 'label', teks: tx, warna: by ? [L.warna.sorot1, L.warna.sorot3, L.warna.kuning, L.warna.sorot2][i % 4] : warnaLabel[i % warnaLabel.length], teksWarna: by ? L.warna.tinta : '#FFFFFF' }));
    if (v === 'ikon' || v === 'campur') katalogStiker.ikon.forEach((id, i) => out.push({ jenis: 'ikon', id, warna: [L.warna.kuning, L.warna.sorot3, L.warna.sorot1, '#FFFFFF', L.warna.sorot2][i % 5] }));
    if (v === 'washi' || v === 'campur') katalogStiker.washi.forEach((pola, i) => out.push({ jenis: 'washi', pola, warna: [L.warna.sorot1, L.warna.sorot2, L.warna.sorot3][i % 3], warna2: i % 2 ? L.warna.aksen : L.warna.kuning }));
    if (v === 'tokoh') KTT.pustakaLembar.filter(e => e.jenis === 'tokoh' && L.pustaka.ada(e.id)).forEach(e => out.push({ jenis: 'tokoh', id: e.id }));
    if (opsi.teks && String(opsi.teks).trim()) String(opsi.teks).split('\n').map(s => s.trim()).filter(Boolean).forEach((tx, i) => out.unshift({ jenis: 'label', teks: tx, warna: warnaLabel[i % warnaLabel.length], teksWarna: '#FFFFFF' }));
    return out;
  }
  L.mesin.stiker = {
    nama: t('Lembar stiker', 'Sticker sheet'), kelompok: 'kreasi', tanpaKunci: true, tokoh: 'pipit_menang',
    opsiBawaan: { varian: 'campur', teks: '' },
    opsiUI: [{ kunci: 'varian', label: 'Isi stiker', jenis: 'pilih', pilihan: [['campur', 'Campur (label, ikon, washi)'], ['label', 'Label kata'], ['ikon', 'Ikon kecil'], ['washi', 'Washi tape'], ['tokoh', 'Tokoh dari pustaka']] },
      { kunci: 'teks', label: 'Label kata sendiri (satu per baris)', jenis: 'teks-panjang' }],
    judul: (opsi, bhs) => bh(opsi.varian === 'tokoh' ? t('Stiker Tokoh Kos Tanggal Tua', 'Character Stickers') : t('Stiker Jurnal & Planner', 'Journal & Planner Stickers'), bhs),
    instruksi: (opsi, bhs) => bh(t('Cetak di kertas stiker, gunting di garis abu-abu. Versi PNG transparan untuk GoodNotes ada di berkas terpisah.', 'Print on sticker paper and cut along the grey lines. Transparent PNGs for digital planners are included separately.'), bhs),
    buat: () => ({}),
    gambar(ctx, area, d, og, konteks, opsi) {
      const daftar = daftarStiker(opsi, konteks);
      if (!daftar.length) { L.tulis(ctx, '(Belum ada gambar tokoh di pustaka. Unggah pose tokoh dulu di Kelola pustaka.)', area.x, area.y + 10, { ukuran: 4.4, lebar: area.w, warna: L.warna.abu }); return; }
      // tata rak: susun baris demi baris sesuai lebar asli tiap stiker
      const px = 260, mm = 34 / px; // 260px ≈ 34 mm untuk "ukuran dasar"
      const kan = daftar.map(dd => { const s = seniStiker(dd, px); return s ? L.bingkaiStiker(s, 7, true) : null; }).filter(Boolean);
      // cari skala terbesar yang masih muat (maks. 1,6× ukuran dasar)
      const muat = sk => { let x = 0, y = 0, hBaris = 0; for (const k of kan) { const w = k.width * sk, h = k.height * sk; if (x + w > area.w) { x = 0; y += hBaris + 3; hBaris = 0; } x += w + 3; hBaris = Math.max(hBaris, h); } return y + hBaris <= area.h; };
      let lo = mm * 0.2, hi = mm * 1.6;
      for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (muat(m)) lo = m; else hi = m; }
      const skala = lo;
      let x = area.x, y = area.y, hBaris = 0;
      kan.forEach(k => { const w = k.width * skala, h = k.height * skala; if (x + w > area.x + area.w) { x = area.x; y += hBaris + 3; hBaris = 0; } ctx.drawImage(k, x, y, w, h); x += w + 3; hBaris = Math.max(hBaris, h); });
    },
    png(siap, konteks) {
      return daftarStiker(siap.opsi, konteks).map((dd, i) => { const s = seniStiker(dd, 900); return s ? { nama: `stiker_${String(i + 1).padStart(2, '0')}_${(dd.teks || dd.id || dd.pola || 'x').toString().toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`, kanvas: L.bingkaiStiker(s, 14, false) } : null; }).filter(Boolean);
    },
    ringkas: opsi => opsi.varian
  };

  /* ======================= BINGKAI FOTO ======================= */
  // gambar satu bingkai pada ctx (satuan bebas); jendela foto: lubang transparan bila lubang = true
  function gambarBingkai(ctx, x, y, w, h, varian, teks, sub, lubang, satuan) {
    const by = L.byLia(), u = satuan || 1;
    ctx.save();
    if (varian === 'polaroid') {
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.5 * u;
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 1.5 * u); ctx.fill(); if (!lubang) ctx.stroke();
      const m = w * 0.06, jw = w - 2 * m, jh = jw;
      if (lubang) { ctx.globalCompositeOperation = 'destination-out'; ctx.fillRect(x + m, y + m, jw, jh); ctx.globalCompositeOperation = 'source-over'; }
      else { ctx.fillStyle = L.warna.abuMuda; ctx.fillRect(x + m, y + m, jw, jh); L.tulisPas(ctx, by ? 'tempel foto di sini' : 'tempel foto di sini', x + m, y + m + jh / 2, jw, 4 * u, { rata: 'center', warna: L.warna.abu }); }
      const ty = y + m + jh + (h - m - jh) * 0.42;
      L.tulisPas(ctx, teks || '', x + m, ty, jw, Math.min(8 * u, (h - m - jh) * 0.34), { rata: 'center', jenis: 'judul', gaya: by ? 'italic' : '' });
      if (sub) L.tulisPas(ctx, sub, x + m, ty + (h - m - jh) * 0.3, jw, Math.min(4.2 * u, (h - m - jh) * 0.18), { rata: 'center', warna: L.profilAktif.abuTeks });
      if (by) { L.ornamen.ranting(ctx, x + m, y + h - m * 0.9, w * 0.16, -0.1); L.ornamen.ranting(ctx, x + w - m, y + h - m * 0.9, w * 0.16, Math.PI + 0.1); }
      else { L.kilau(ctx, x + w - m * 1.2, y + m + jh + m * 0.8, 2.2 * u); L.kilau(ctx, x + m * 1.4, y + m + jh + m * 1.2, 1.6 * u); }
    } else {
      const n = varian === 'strip4' ? 4 : 3;
      ctx.fillStyle = by ? L.warna.krem : '#FFFFFF'; ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.5 * u;
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 1.5 * u); ctx.fill(); if (!lubang) ctx.stroke();
      const m = w * 0.08, jw = w - 2 * m, jh = jw * 0.75, gap = m * 0.7;
      for (let i = 0; i < n; i++) {
        const jy = y + m + i * (jh + gap);
        if (lubang) { ctx.globalCompositeOperation = 'destination-out'; ctx.fillRect(x + m, jy, jw, jh); ctx.globalCompositeOperation = 'source-over'; }
        else { ctx.fillStyle = L.warna.abuMuda; ctx.fillRect(x + m, jy, jw, jh); }
      }
      const yb = y + m + n * (jh + gap), sisa = y + h - yb;
      L.tulisPas(ctx, teks || '', x + m, yb + sisa * 0.35, jw, Math.min(6.4 * u, sisa * 0.3), { rata: 'center', jenis: 'judul', gaya: by ? 'italic' : '' });
      if (sub) L.tulisPas(ctx, sub, x + m, yb + sisa * 0.66, jw, Math.min(3.8 * u, sisa * 0.18), { rata: 'center', warna: L.profilAktif.abuTeks });
      if (by) L.ornamen.garisHias(ctx, x + m * 1.5, x + w - m * 1.5, yb + sisa * 0.84);
      else { L.kilau(ctx, x + m * 1.5, yb + sisa * 0.86, 1.6 * u); L.kilau(ctx, x + w - m * 1.5, yb + sisa * 0.86, 1.6 * u); }
    }
    ctx.restore();
  }
  L.mesin.bingkai_foto = {
    nama: t('Bingkai foto', 'Photo frames'), kelompok: 'kreasi', tanpaKunci: true, tokoh: 'pipit_melambai',
    opsiBawaan: { varian: 'polaroid', teks: '', sub: '' },
    opsiUI: [{ kunci: 'varian', label: 'Bentuk', jenis: 'pilih', pilihan: [['polaroid', 'Polaroid (2 per halaman)'], ['strip3', 'Photostrip 3 foto'], ['strip4', 'Photostrip 4 foto']] },
      { kunci: 'teks', label: 'Tulisan utama (mis. Lia & Dhani)', jenis: 'teks' }, { kunci: 'sub', label: 'Tulisan kecil (mis. tanggal acara)', jenis: 'teks' }],
    judul: (opsi, bhs) => bh(opsi.varian === 'polaroid' ? t('Bingkai Polaroid', 'Polaroid Frames') : t('Photostrip', 'Photo Strips'), bhs),
    instruksi: (opsi, bhs) => bh(t('Cetak, gunting, lalu tempel foto di belakang jendela. Versi PNG transparan untuk diedit di HP ada di berkas terpisah.', 'Print, cut and tape photos behind the windows. Transparent PNGs for phone editing are included separately.'), bhs),
    buat: () => ({}),
    gambar(ctx, area, d, og, konteks, opsi) {
      const teks = opsi.teks || (L.byLia() ? 'hari yang ingin diingat' : 'Kenangan Kita'), sub = opsi.sub || '';
      if (opsi.varian === 'polaroid') {
        const w = Math.min(area.w / 2 - 6, 86), h = w * 1.2;
        [0, 1, 2, 3].forEach(i => { const x = area.x + (i % 2) * (area.w / 2) + (area.w / 2 - w) / 2, y = area.y + Math.floor(i / 2) * (h + 6); if (y + h <= area.y + area.h + 1) gambarBingkai(ctx, x, y, w, h, 'polaroid', teks, sub, false, 1); });
      } else {
        const n = 3, w = Math.min(area.w / n - 6, 54), h = Math.min(area.h, w * (opsi.varian === 'strip4' ? 3.6 : 2.9));
        for (let i = 0; i < n; i++) gambarBingkai(ctx, area.x + i * (area.w / n) + (area.w / n - w) / 2, area.y, w, h, opsi.varian, teks, sub, false, 1);
      }
    },
    png(siap) {
      const o = siap.opsi, teks = o.teks || (L.byLia() ? 'hari yang ingin diingat' : 'Kenangan Kita');
      const c = document.createElement('canvas'), g = c.getContext('2d');
      if (o.varian === 'polaroid') { c.width = 1200; c.height = 1440; } else { c.width = 600; c.height = o.varian === 'strip4' ? 2160 : 1740; }
      const k = c.width / (o.varian === 'polaroid' ? 86 : 54); g.scale(k, k);
      gambarBingkai(g, 0, 0, c.width / k, c.height / k, o.varian, teks, o.sub || '', true, 1);
      return [{ nama: `bingkai_${o.varian}.png`, kanvas: c }];
    },
    ringkas: opsi => opsi.varian
  };

  /* ======================= POSTER DINDING ======================= */
  L.kaligrafi = {
    bismillah: { ar: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', latin: 'Bismillāhir-raḥmānir-raḥīm', arti: t('Dengan nama Allah Yang Maha Pengasih, Maha Penyayang', 'In the name of Allah, the Most Gracious, the Most Merciful') },
    alhamdulillah: { ar: 'الْحَمْدُ لِلَّهِ', latin: 'Alḥamdulillāh', arti: t('Segala puji bagi Allah', 'All praise is due to Allah') },
    masyaallah: { ar: 'مَا شَاءَ اللَّهُ', latin: 'Mā syā\'allāh', arti: t('Atas kehendak Allah', 'As Allah has willed') },
    subhanallah: { ar: 'سُبْحَانَ اللَّهِ', latin: 'Subḥānallāh', arti: t('Maha Suci Allah', 'Glory be to Allah') },
    rabbi_zidni: { ar: 'رَبِّ زِدْنِي عِلْمًا', latin: 'Rabbi zidnī \'ilmā', arti: t('Ya Tuhanku, tambahkanlah ilmu kepadaku (QS. Ṭāhā: 114)', 'My Lord, increase me in knowledge (Ta-Ha 20:114)') },
    hasbunallah: { ar: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ', latin: 'Ḥasbunallāhu wa ni\'mal-wakīl', arti: t('Cukuplah Allah bagi kami, dan Dia sebaik-baik pelindung (QS. Āli \'Imrān: 173)', 'Allah is sufficient for us, the best Disposer of affairs (Al Imran 3:173)') }
  };
  L.kutipanPoster = [
    t('Pelan-pelan juga sampai.', 'Slowly still gets you there.'), t('Rumah adalah tempat kita boleh lelah.', 'Home is where you are allowed to be tired.'),
    t('Hari ini cukup. Kamu juga cukup.', 'Today is enough. So are you.'), t('Yang sederhana sering kali yang paling bertahan.', 'Simple things are often the ones that last.'),
    t('Hemat hari ini, tenang nanti.', 'Save today, breathe easy later.'), t('Hujan reda juga, pada waktunya.', 'The rain stops too, in its own time.')
  ];
  L.mesin.poster = {
    nama: t('Poster dinding', 'Wall poster'), kelompok: 'kreasi', tanpaKunci: true, halamanPenuh: true,
    opsiBawaan: { varian: 'kutipan', frase: 'bismillah', teks: '', sub: '', ilustrasi: '' },
    opsiUI: [{ kunci: 'varian', label: 'Jenis', jenis: 'pilih', pilihan: [['kutipan', 'Kutipan'], ['kaligrafi', 'Kaligrafi'], ['nama', 'Nama kamar anak']] },
      { kunci: 'frase', label: 'Frasa kaligrafi', jenis: 'pilih', pilihan: Object.keys(L.kaligrafi).map(k => [k, L.kaligrafi[k].latin]) },
      { kunci: 'teks', label: 'Teks utama (kosong = bawaan)', jenis: 'teks' }, { kunci: 'sub', label: 'Teks kecil', jenis: 'teks' },
      { kunci: 'ilustrasi', label: 'ID ilustrasi pustaka (opsional, mis. bylia_cover)', jenis: 'teks' }],
    instruksi: () => '', judul: (opsi, bhs) => bh(t('Poster', 'Poster'), bhs),
    buat: (rng, opsi, konteks) => ({ kutipan: L.kutipanPoster[(konteks.indeks || 0) % L.kutipanPoster.length] }),
    gambar(ctx, area, d, og, konteks, opsi) {
      const p = konteks.paket, bhs = p.bahasa === 'en' ? 'en' : 'id', K = L.ukuranKertas(p), W = K.w, H = K.h, by = L.byLia();
      ctx.save(); ctx.fillStyle = by ? L.warna.krem : L.warna.muda; ctx.fillRect(0, 0, W, H); ctx.restore();
      L.kotakBulat(ctx, 10, 10, W - 20, H - 30, by ? 2 : 8, null, L.warna.garis, by ? 0.7 : 1.2);
      if (by) L.kotakBulat(ctx, 13, 13, W - 26, H - 36, 1, null, L.warna.aksen, 0.3);
      if (opsi.varian === 'kaligrafi') {
        const k = L.kaligrafi[opsi.frase] || L.kaligrafi.bismillah;
        ctx.save(); ctx.fillStyle = L.warna.tinta; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl';
        let u = 40; ctx.font = `${u}px "Amiri", serif`; while (ctx.measureText(k.ar).width > W - 50 && u > 12) { u -= 1; ctx.font = `${u}px "Amiri", serif`; }
        ctx.fillText(k.ar, W / 2, H * 0.4); ctx.restore();
        L.ornamen.garisHias(ctx, W / 2 - 40, W / 2 + 40, H * 0.4 + u * 0.8);
        L.tulis(ctx, k.latin, W / 2, H * 0.4 + u * 0.8 + 8, { ukuran: 7, rata: 'center', jenis: 'judul', lebar: W - 50, warna: L.warna.aksen });
        L.tulis(ctx, L.tb(k.arti, bhs), W / 2, H * 0.4 + u * 0.8 + 20, { ukuran: 5, rata: 'center', lebar: W - 60, gaya: by ? 'italic' : '', warna: L.profilAktif.abuTeks });
        if (by) { L.ornamen.ranting(ctx, 30, 40, 40, 0.2); L.ornamen.ranting(ctx, W - 30, H - 50, 40, Math.PI + 0.2); }
        else { L.ornamen.bulan(ctx, W / 2, H * 0.18, 12, L.warna.kuning); [[-30, 6], [28, -4], [40, 14]].forEach(([dx, dy]) => L.kilau(ctx, W / 2 + dx, H * 0.18 + dy, 3)); }
      } else if (opsi.varian === 'nama') {
        const nama = opsi.teks || 'Kamar Pipit';
        L.gambarPustaka(ctx, p.tokohCover || 'pipit_menang', W * 0.2, H * 0.36, W * 0.6, H * 0.42) || L.ornamen.pemandangan(ctx, W * 0.15, H * 0.38, W * 0.7, H * 0.38, p.seed);
        ctx.save(); let u = 30; ctx.font = L.fontPx(u, 'judul'); while (ctx.measureText(nama).width > W - 40 && u > 10) { u -= 1; ctx.font = L.fontPx(u, 'judul'); }
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        if (!by) { ctx.lineWidth = u * 0.14; ctx.strokeStyle = L.warna.garis; ctx.strokeText(nama, W / 2, H * 0.22); ctx.fillStyle = L.warna.kuning; } else ctx.fillStyle = L.warna.tinta;
        ctx.fillText(nama, W / 2, H * 0.22); ctx.restore();
        if (opsi.sub) L.tulis(ctx, opsi.sub, W / 2, H * 0.22 + 20, { ukuran: 6, rata: 'center', lebar: W - 50 });
        for (let i = 0; i < 7; i++) L.kilau(ctx, 24 + i * (W - 48) / 6, H * 0.84, 2 + (i % 3));
      } else {
        const q = opsi.teks ? opsi.teks : L.tb(d.kutipan, bhs);
        const ada = opsi.ilustrasi && L.pustaka && L.pustaka.ambil(opsi.ilustrasi);
        if (ada || by) L.ornamen.ilustrasiAtauPemandangan(ctx, opsi.ilustrasi || 'bylia_cover', 26, 26, W - 52, H * 0.46, (p.seed || 1) + (konteks.indeks || 0), 4);
        else L.gambarPustaka(ctx, p.tokohCover || 'tata_membaca', W * 0.25, 26, W * 0.5, H * 0.42);
        ctx.save(); let u = 14; ctx.font = L.fontPx(u, 'judul', by ? 'italic' : ''); let baris = L.bungkus(ctx, q, W - 60);
        while (baris.length > 4 && u > 7) { u -= 0.5; ctx.font = L.fontPx(u, 'judul', by ? 'italic' : ''); baris = L.bungkus(ctx, q, W - 60); }
        ctx.restore();
        const y0 = H * 0.46 + 46;
        L.tulis(ctx, q, W / 2, y0, { ukuran: u, rata: 'center', jenis: 'judul', lebar: W - 60, gaya: by ? 'italic' : '', jarak: 1.2 });
        L.ornamen.garisHias(ctx, W / 2 - 24, W / 2 + 24, y0 + baris.length * u * 1.2 + 8);
        L.tulis(ctx, opsi.sub || (by ? 'byLia' : KTT.merek.toko), W / 2, y0 + baris.length * u * 1.2 + 14, { ukuran: 5, rata: 'center', jenis: 'judul', warna: L.warna.aksen });
      }
    },
    ringkas: opsi => opsi.varian === 'kaligrafi' ? opsi.frase : opsi.varian
  };

  /* ======================= WALLPAPER HP ======================= */
  function gambarWallpaper(g, W, H, idGambar, kutipan, judul, seed) {
    const img = idGambar && L.pustaka && L.pustaka.ambil(idGambar);
    if (img) {
      const s = Math.max(W / img.width, H / img.height);
      if (/^sampul_/.test(idGambar)) {
        g.save(); g.filter = `blur(${Math.round(W * 0.03)}px)`; g.drawImage(img, (W - img.width * s) / 2 - W * 0.05, (H - img.height * s) / 2 - H * 0.05, img.width * s * 1.1, img.height * s * 1.1); g.restore();
        g.fillStyle = 'rgba(40,32,60,0.25)'; g.fillRect(0, 0, W, H);
        const k = Math.min(W * 0.66 / img.width, H * 0.5 / img.height), cw = img.width * k, ch = img.height * k;
        g.save(); g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = W * 0.03; g.drawImage(img, (W - cw) / 2, H * 0.1, cw, ch); g.restore();
      } else g.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
    }
    else { const k = W / 100; g.save(); g.scale(k, k); L.ornamen.pemandangan(g, 0, 0, 100, H / k, seed); g.restore(); }
    const gr = g.createLinearGradient(0, H * 0.55, 0, H); gr.addColorStop(0, 'rgba(40,32,60,0)'); gr.addColorStop(1, 'rgba(40,32,60,0.75)');
    g.fillStyle = gr; g.fillRect(0, H * 0.55, W, H * 0.45);
    g.save(); g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'top'; g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = W * 0.01;
    let u = W * 0.06; g.font = `italic ${u}px ${L.font.judul}`;
    const baris = []; let b = ''; String(kutipan || '').split(/\s+/).forEach(w => { const c = b ? b + ' ' + w : w; if (g.measureText(c).width > W * 0.8 && b) { baris.push(b); b = w; } else b = c; }); if (b) baris.push(b);
    let y = H * 0.78 - baris.length * u * 1.25;
    baris.forEach(x => { g.fillText(x, W / 2, y); y += u * 1.25; });
    g.font = `${L.font.beratJudul || ''} ${W * 0.035}px ${L.font.judul}`; g.globalAlpha = 0.9;
    g.fillText(judul ? `${judul} · byLia` : 'byLia', W / 2, H * 0.9);
    g.restore();
  }
  L.mesin.wallpaper_hp = {
    nama: t('Wallpaper HP', 'Phone wallpapers'), kelompok: 'kreasi', tanpaKunci: true,
    opsiBawaan: { gambar: 'sampul_novel_1', judul: '', kutipan: '' },
    opsiUI: [{ kunci: 'gambar', label: 'ID gambar pustaka (sampul_novel_1, bylia_cover, ...)', jenis: 'teks' }, { kunci: 'judul', label: 'Judul novel (opsional)', jenis: 'teks' }, { kunci: 'kutipan', label: 'Kutipan (satu per baris, maks. 3)', jenis: 'teks-panjang' }],
    judul: (opsi, bhs) => bh(t('Wallpaper HP', 'Phone Wallpapers'), bhs),
    instruksi: (opsi, bhs) => bh(t('Pratinjau. Berkas PNG 1080×1920 siap pasang ada di unduhan gambar.', 'Preview only. Ready-to-use 1080×1920 PNG files are in the image download.'), bhs),
    buat: (rng, opsi) => ({ kutipan: (String(opsi.kutipan || '').split('\n').map(s => s.trim()).filter(Boolean).concat(L.kutipanPoster.map(k => k.id))).slice(0, 3) }),
    gambar(ctx, area, d, og, konteks, opsi) {
      const w = Math.min((area.w - 16) / 3, area.h / 2.1), h = w * 16 / 9;
      d.kutipan.forEach((q, i) => {
        const x = area.x + i * (w + 8) + (area.w - 3 * w - 16) / 2, y = area.y + 4;
        const c = document.createElement('canvas'); c.width = 540; c.height = 960;
        gambarWallpaper(c.getContext('2d'), 540, 960, opsi.gambar, q, opsi.judul, (konteks.paket.seed || 1) + i);
        ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.clip(); ctx.drawImage(c, x, y, w, h); ctx.restore();
        L.kotakBulat(ctx, x - 1.2, y - 1.2, w + 2.4, h + 2.4, 7, null, L.warna.garis, 1.2);
      });
    },
    png(siap, konteks) {
      return siap.data.kutipan.map((q, i) => { const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; gambarWallpaper(c.getContext('2d'), 1080, 1920, siap.opsi.gambar, q, siap.opsi.judul, (konteks.paket.seed || 1) + i); return { nama: `wallpaper_${i + 1}.png`, kanvas: c }; });
    },
    ringkas: opsi => opsi.gambar
  };

  /* ======================= REKOMENDASI NOVEL byLia ======================= */
  L.mesin.rekomendasi_novel = {
    nama: t('Rekomendasi novel byLia', 'byLia novel picks'), kelompok: 'kreasi', tanpaKunci: true,
    opsiBawaan: { judul1: '', blurb1: '', judul2: '', blurb2: '', judul3: '', blurb3: '' },
    opsiUI: [1, 2, 3].flatMap(n => [{ kunci: `judul${n}`, label: `Judul novel ${n} (sampul: sampul_novel_${n})`, jenis: 'teks' }, { kunci: `blurb${n}`, label: `Blurb singkat novel ${n}`, jenis: 'teks-panjang' }]),
    judul: (opsi, bhs) => bh(t('Rekomendasi dari byLia', 'Picks from byLia'), bhs),
    instruksi: (opsi, bhs) => bh(t('Cerita tamat sekali duduk, aman dibaca siapa saja.', 'Stories you can finish in one sitting, safe for every reader.'), bhs),
    buat: () => ({}),
    gambar(ctx, area, d, og, konteks, opsi) {
      const bhs = konteks.bahasa === 'en' ? 'en' : 'id';
      const novel = [1, 2, 3].map(n => ({ judul: opsi[`judul${n}`], blurb: opsi[`blurb${n}`], img: L.pustaka && L.pustaka.ambil(`sampul_novel_${n}`) })).filter(x => x.judul || x.img);
      if (!novel.length) novel.push({ judul: bhs === 'en' ? '(novel title)' : '(judul novel)', blurb: bhs === 'en' ? 'Upload covers as sampul_novel_1–3 in the library and fill in the titles in this page\'s settings.' : 'Unggah sampul ke pustaka (sampul_novel_1–3) dan isi judulnya di pengaturan halaman ini.' });
      const h = (area.h - 24) / novel.length;
      novel.forEach((nv, i) => {
        const y = area.y + i * h, sw = Math.min(h * 0.62, area.w * 0.3), sh = sw * 1.6 > h - 6 ? h - 6 : sw * 1.6;
        if (nv.img) { ctx.save(); ctx.beginPath(); ctx.roundRect(area.x, y + 2, sh / 1.6, sh, 2); ctx.clip(); const s = Math.max((sh / 1.6) / nv.img.width, sh / nv.img.height); ctx.drawImage(nv.img, area.x + (sh / 1.6 - nv.img.width * s) / 2, y + 2 + (sh - nv.img.height * s) / 2, nv.img.width * s, nv.img.height * s); ctx.restore(); L.kotakBulat(ctx, area.x, y + 2, sh / 1.6, sh, 2, null, L.warna.garis, 0.5); }
        else L.ornamen.pemandangan(ctx, area.x, y + 2, sh / 1.6, sh, i + 3);
        const x = area.x + sh / 1.6 + 8, w = area.w - sh / 1.6 - 8;
        L.tulis(ctx, nv.judul || '', x, y + 6, { ukuran: 7, jenis: 'judul', lebar: w });
        L.tulis(ctx, nv.blurb || '', x, y + 18, { ukuran: 4.2, lebar: w, gaya: 'italic', warna: L.profilAktif.abuTeks, jarak: 1.35 });
      });
      L.ornamen.garisHias(ctx, area.x + 20, area.x + area.w - 20, area.y + area.h - 18);
      L.tulis(ctx, L.tb(L.kalimatLink(konteks.paket, ''), bhs), area.x + area.w / 2, area.y + area.h - 12, { ukuran: 4.4, rata: 'center', lebar: area.w, jenis: 'judul', warna: L.warna.aksen });
    },
    ringkas: opsi => [opsi.judul1, opsi.judul2, opsi.judul3].filter(Boolean).join(', ') || '(isi judul)'
  };

  /* ======================= BUNTING ======================= */
  L.mesin.bunting = {
    nama: t('Bendera bunting', 'Bunting flags'), kelompok: 'kreasi', tanpaKunci: true, halamanPenuh: true,
    opsiBawaan: { teks: 'SELAMAT DATANG', bagian: 1, warnai: false },
    opsiUI: [{ kunci: 'teks', label: 'Tulisan', jenis: 'teks' }, { kunci: 'bagian', label: 'Halaman ke- (4 huruf per halaman)', jenis: 'angka' }, { kunci: 'warnai', label: 'Huruf berongga untuk diwarnai', jenis: 'centang' }],
    judul: (opsi, bhs) => bh({ id: `Bunting: ${opsi.teks}`, en: `Bunting: ${opsi.teks}` }, bhs), instruksi: () => '',
    buat: () => ({}),
    gambar(ctx, area, d, og, konteks, opsi) {
      const huruf = String(opsi.teks || '').trim().replace(/\s+/g, ' ').toUpperCase().split('');
      const mulai = (Math.max(1, Number(opsi.bagian) || 1) - 1) * 4, isi = huruf.slice(mulai, mulai + 4);
      const w = area.w / 2, h = area.h / 2;
      const warna = [L.warna.aksen, '#E5484D', L.warna.kuning, '#2F8A6E', '#6E55B0'];
      isi.forEach((hf, i) => {
        const x = area.x + (i % 2) * w, y = area.y + Math.floor(i / 2) * h;
        ctx.save(); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.6; ctx.fillStyle = opsi.warnai ? '#FFFFFF' : warna[(mulai + i) % warna.length];
        ctx.beginPath(); ctx.moveTo(x + 6, y + 10); ctx.lineTo(x + w - 6, y + 10); ctx.lineTo(x + w / 2, y + h - 6); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.setLineDash([1.4, 1]); ctx.beginPath(); ctx.moveTo(x + 6, y + 16); ctx.lineTo(x + w - 6, y + 16); ctx.stroke(); ctx.setLineDash([]);
        [x + 14, x + w - 14].forEach(hx => { ctx.beginPath(); ctx.arc(hx, y + 13, 1.4, 0, Math.PI * 2); ctx.stroke(); });
        ctx.restore();
        if (hf === ' ') { L.kilau(ctx, x + w / 2, y + h * 0.36, h * 0.1); }
        else if (opsi.warnai) L.teksRongga(ctx, hf, x + w / 2, y + h * 0.4, h * 0.36, w * 0.6);
        else { ctx.save(); ctx.font = L.fontPx(h * 0.36, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 1.6; ctx.strokeStyle = L.warna.garis; ctx.strokeText(hf, x + w / 2, y + h * 0.4); ctx.fillStyle = '#FFFFFF'; ctx.fillText(hf, x + w / 2, y + h * 0.4); ctx.restore(); }
        L.tulisPas(ctx, `${mulai + i + 1}`, x + w / 2 - 4, y + h - 14, 8, 2.6, { rata: 'center', warna: L.warna.abu });
      });
    },
    ringkas: opsi => `${opsi.teks} #${opsi.bagian}`
  };
})();
