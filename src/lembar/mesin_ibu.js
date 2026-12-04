/* Mesin kreasi: Kartu ucapan, Kupon sayang, Tentang Ibuku, Mewarnai pola (garis vektor, tanpa gambar pustaka).
   Dipakai Paket Hari Ibu, dan bisa dipakai paket lain (kartu & mewarnai punya pilihan teks/pola). */
window.KTT = window.KTT || {};
(function () {
  const L = KTT.L;
  L.mesin = L.mesin || {};
  const TB = 0.55; // tebal garis mewarnai (mm)

  /* ---------- primitif garis untuk diwarnai ---------- */
  function jalurHati(ctx, cx, cy, s) {
    // s = lebar; titik bawah di cy + 0.45s
    ctx.moveTo(cx, cy + 0.45 * s);
    ctx.bezierCurveTo(cx - 0.6 * s, cy + 0.02 * s, cx - 0.52 * s, cy - 0.5 * s, cx, cy - 0.22 * s);
    ctx.bezierCurveTo(cx + 0.52 * s, cy - 0.5 * s, cx + 0.6 * s, cy + 0.02 * s, cx, cy + 0.45 * s);
  }
  L.garisHati = function (ctx, cx, cy, s, tebal, isi) {
    ctx.save(); ctx.beginPath(); jalurHati(ctx, cx, cy, s); ctx.closePath();
    if (isi) { ctx.fillStyle = isi; ctx.fill(); }
    ctx.strokeStyle = L.warna.garis; ctx.lineWidth = tebal || TB; ctx.stroke(); ctx.restore();
  };
  L.garisBunga = function (ctx, cx, cy, r, jenis, sudut) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(sudut || 0);
    ctx.strokeStyle = L.warna.garis; ctx.lineWidth = TB; ctx.fillStyle = '#FFFFFF';
    const n = jenis === 'aster' ? 10 : jenis === 'tulip' ? 0 : 6;
    if (jenis === 'tulip') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, -r * 0.1); ctx.quadraticCurveTo(-r * 0.8, r * 0.75, 0, r * 0.8); ctx.quadraticCurveTo(r * 0.8, r * 0.75, r * 0.7, -r * 0.1);
      ctx.lineTo(r * 0.45, -r * 0.75); ctx.lineTo(r * 0.2, -r * 0.2); ctx.lineTo(0, -r * 0.85); ctx.lineTo(-r * 0.2, -r * 0.2); ctx.lineTo(-r * 0.45, -r * 0.75); ctx.closePath();
      ctx.fill(); ctx.stroke(); ctx.restore(); return;
    }
    for (let i = 0; i < n; i++) {
      ctx.save(); ctx.rotate(Math.PI * 2 * i / n);
      ctx.beginPath(); ctx.ellipse(0, -r * 0.58, r * (jenis === 'aster' ? 0.17 : 0.3), r * 0.45, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (r > 6) { ctx.beginPath(); ctx.arc(0, 0, r * 0.15, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
  };
  L.garisDaun = function (ctx, x, y, pjg, sudut) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(sudut);
    ctx.strokeStyle = L.warna.garis; ctx.lineWidth = TB; ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(pjg * 0.5, -pjg * 0.32, pjg, 0); ctx.quadraticCurveTo(pjg * 0.5, pjg * 0.32, 0, 0); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pjg * 0.1, 0); ctx.lineTo(pjg * 0.85, 0); ctx.lineWidth = TB * 0.6; ctx.stroke();
    ctx.restore();
  };
  function kupu(ctx, x, y, s, sudut) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(sudut || 0); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = TB; ctx.fillStyle = '#FFFFFF';
    [[-1, -0.35, 0.42, 0.34], [1, -0.35, 0.42, 0.34], [-1, 0.3, 0.3, 0.24], [1, 0.3, 0.3, 0.24]].forEach(([a, b, rx, ry]) => {
      ctx.beginPath(); ctx.ellipse(a * s * 0.38, b * s, rx * s, ry * s, a * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.08, s * 0.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.04, -s * 0.48); ctx.quadraticCurveTo(-s * 0.2, -s * 0.8, -s * 0.3, -s * 0.78); ctx.moveTo(s * 0.04, -s * 0.48); ctx.quadraticCurveTo(s * 0.2, -s * 0.8, s * 0.3, -s * 0.78); ctx.stroke();
    ctx.restore();
  }
  // teks berongga (garis luar saja) untuk diwarnai
  L.teksRongga = function (ctx, teks, x, y, ukuran, maksLebar) {
    ctx.save(); ctx.font = L.fontPx(ukuran, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let u = ukuran; while (maksLebar && ctx.measureText(teks).width > maksLebar && u > 4) { u -= 0.5; ctx.font = L.fontPx(u, 'judul'); }
    ctx.lineJoin = 'round'; ctx.strokeStyle = L.warna.garis; ctx.lineWidth = Math.max(0.5, u * 0.07); ctx.strokeText(teks, x, y);
    ctx.fillStyle = '#FFFFFF'; ctx.fillText(teks, x, y);
    ctx.restore(); return u;
  };
  function garisPutus(ctx, x, y, w, h, r) {
    ctx.save(); ctx.setLineDash([2, 1.4]); ctx.strokeStyle = '#9A8E95'; ctx.lineWidth = 0.35;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r || 0); ctx.stroke(); ctx.restore();
  }
  function garisTulis(ctx, x1, x2, y) {
    ctx.save(); ctx.strokeStyle = L.warna.abu; ctx.lineWidth = 0.35; ctx.setLineDash([1, 0.9]);
    ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke(); ctx.restore();
  }
  const pilihBhs = (o, bhs) => bhs === 'en' ? o.en : o.id;

  /* ---------- buket & pola ---------- */
  function buket(ctx, cx, alasY, s, rng) {
    // vas
    ctx.save(); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = TB; ctx.fillStyle = '#FFFFFF';
    const vw = s * 0.42, vh = s * 0.36, vy = alasY - vh;
    // tangkai
    const kepala = [[-0.3, -0.95, 'bunga'], [0.02, -1.12, 'aster'], [0.33, -0.92, 'tulip'], [-0.12, -0.72, 'tulip'], [0.2, -0.68, 'bunga']];
    kepala.forEach(([fx, fy]) => { ctx.beginPath(); ctx.moveTo(cx + fx * 0.25 * s, vy + 2); ctx.quadraticCurveTo(cx + fx * 0.6 * s, vy - s * 0.2, cx + fx * s, vy + fy * s * 0.62); ctx.stroke(); });
    L.garisDaun(ctx, cx - s * 0.05, vy - s * 0.12, s * 0.28, -2.4); L.garisDaun(ctx, cx + s * 0.06, vy - s * 0.18, s * 0.26, -0.6);
    L.garisDaun(ctx, cx - s * 0.1, vy - s * 0.32, s * 0.22, -2.0); L.garisDaun(ctx, cx + s * 0.12, vy - s * 0.36, s * 0.2, -1.0);
    kepala.forEach(([fx, fy, j], i) => L.garisBunga(ctx, cx + fx * s, vy + fy * s * 0.62, s * (j === 'aster' ? 0.17 : 0.14), j, rng ? rng() * 0.6 - 0.3 : i * 0.2));
    ctx.beginPath();
    ctx.moveTo(cx - vw * 0.45, vy); ctx.lineTo(cx + vw * 0.45, vy);
    ctx.quadraticCurveTo(cx + vw * 0.75, vy + vh * 0.55, cx + vw * 0.38, alasY); ctx.lineTo(cx - vw * 0.38, alasY);
    ctx.quadraticCurveTo(cx - vw * 0.75, vy + vh * 0.55, cx - vw * 0.45, vy); ctx.closePath(); ctx.fill(); ctx.stroke();
    // pita di vas
    ctx.beginPath(); ctx.moveTo(cx - vw * 0.56, vy + vh * 0.3); ctx.lineTo(cx + vw * 0.56, vy + vh * 0.3); ctx.moveTo(cx - vw * 0.6, vy + vh * 0.48); ctx.lineTo(cx + vw * 0.6, vy + vh * 0.48); ctx.stroke();
    L.garisHati(ctx, cx, vy + vh * 0.72, vh * 0.32);
    ctx.restore();
  }
  function polaHati(ctx, area, rng, teks) {
    const cx = area.x + area.w / 2, s = Math.min(area.w * 0.98, area.h * 1.08), cy = area.y + area.h * 0.5;
    ctx.save(); ctx.beginPath(); jalurHati(ctx, cx, cy, s); ctx.closePath(); ctx.clip();
    const langkah = s / 7;
    for (let y = cy - s * 0.5; y < cy + s * 0.5; y += langkah * 0.88) {
      for (let x = cx - s * 0.6, k = 0; x < cx + s * 0.6; x += langkah, k++) {
        const jx = x + (Math.round((y - cy) / langkah) % 2 ? langkah / 2 : 0) + (rng() - 0.5) * 3, jy = y + (rng() - 0.5) * 3;
        const p = rng();
        if (p < 0.45) L.garisBunga(ctx, jx, jy, langkah * 0.4, p < 0.15 ? 'aster' : 'bunga', rng());
        else if (p < 0.75) L.garisHati(ctx, jx, jy, langkah * 0.62);
        else { ctx.save(); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = TB; ctx.beginPath(); ctx.arc(jx, jy, langkah * 0.16, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      }
    }
    ctx.restore();
    L.garisHati(ctx, cx, cy, s, 1.1);
    // label tengah
    const lw = s * 0.44, lh = s * 0.17;
    L.kotakBulat(ctx, cx - lw / 2, cy - lh * 0.7, lw, lh, lh / 2, '#FFFFFF', L.warna.garis, TB);
    L.teksRongga(ctx, teks, cx, cy - lh * 0.7 + lh / 2 + 0.5, lh * 0.66, lw - 6);
  }

  /* ======================= KARTU UCAPAN ======================= */
  const teksKartu = {
    ibu: { judul: { id: 'Selamat Hari Ibu', en: "Happy Mother's Day" }, untuk: { id: 'Untuk Ibu tersayang', en: 'For my lovely Mom' },
      sapa: { id: 'Untuk Ibu,', en: 'Dear Mom,' }, sayang: { id: 'Aku sayang Ibu karena...', en: 'I love you because...' },
      terima: { id: 'Terima kasih, Ibu, sudah...', en: 'Thank you, Mom, for...' }, dari: { id: 'Peluk sayang dari,', en: 'Love and hugs from,' } },
    terima_kasih: { judul: { id: 'Terima Kasih', en: 'Thank You' }, untuk: { id: 'Untuk orang yang aku sayang', en: 'For someone special' },
      sapa: { id: 'Untuk ________,', en: 'Dear ________,' }, sayang: { id: 'Aku senang karena kamu...', en: 'I am happy because you...' },
      terima: { id: 'Terima kasih sudah...', en: 'Thank you for...' }, dari: { id: 'Dari,', en: 'From,' } }
  };
  function gambarKartu(ctx, area, d, og, konteks, opsi) {
    const bhs = konteks.bahasa, T = teksKartu[opsi.ucapan] || teksKartu.ibu, rng = L.rng(d.biji);
    const hK = (area.h - 6) / 2, w = area.w;
    // kartu depan
    const x = area.x, y1 = area.y;
    garisPutus(ctx, x, y1, w, hK, 3);
    L.kotakBulat(ctx, x + 4, y1 + 4, w - 8, hK - 8, 5, null, L.warna.garis, 0.8);
    const judul = pilihBhs(T.judul, bhs);
    L.teksRongga(ctx, judul, x + w / 2, y1 + 17, 15, w - 30);
    if (bhs === 'dwi') L.tulis(ctx, T.judul.en, x + w / 2, y1 + 26, { ukuran: 4, rata: 'center', warna: '#7A6A72' });
    if (opsi.motif === 'hati') {
      const s = Math.min(w * 0.5, hK * 0.6), cy = y1 + hK * 0.6;
      L.garisHati(ctx, x + w / 2, cy, s, 0.9);
      L.garisHati(ctx, x + w / 2, cy - s * 0.02, s * 0.62);
      L.garisBunga(ctx, x + w / 2, cy - s * 0.02, s * 0.12, 'bunga', 0.3);
      [[0.16, 0.42, 0.13], [0.84, 0.42, 0.13], [0.12, 0.8, 0.1], [0.88, 0.8, 0.1], [0.27, 0.66, 0.07], [0.73, 0.66, 0.07]]
        .forEach(([fx, fy, fs], i) => i % 2 === (i < 2 ? 0 : 1) ? L.garisHati(ctx, x + fx * w, y1 + fy * hK, fs * w) : L.garisBunga(ctx, x + fx * w, y1 + fy * hK, fs * w * 0.5, i < 2 ? 'aster' : 'bunga', i));
    } else {
      buket(ctx, x + w / 2, y1 + hK - 18, Math.min((hK - 50) / 1.25, w * 0.45), rng);
      kupu(ctx, x + w * 0.17, y1 + hK * 0.45, 8, -0.3); kupu(ctx, x + w * 0.83, y1 + hK * 0.6, 7, 0.3);
      L.garisHati(ctx, x + w * 0.2, y1 + hK * 0.78, 10); L.garisHati(ctx, x + w * 0.8, y1 + hK * 0.32, 8);
    }
    L.tulis(ctx, L.datar(L.tb(T.untuk, bhs), ' · '), x + w / 2, y1 + hK - 13, { ukuran: 4.4, rata: 'center', jenis: 'judul', warna: L.warna.aksen });
    // kartu dalam
    const y2 = area.y + hK + 6;
    garisPutus(ctx, x, y2, w, hK, 3);
    L.kotakBulat(ctx, x + 4, y2 + 4, w - 8, hK - 8, 5, null, L.warna.garis, 0.5);
    let yy = y2 + 11;
    const tulisLabel = o => { const t = L.tb(o, bhs); yy += L.tulis(ctx, t, x + 11, yy, { ukuran: 5.4, jenis: 'judul', ukuranEn: 3.6 }) + 1.5; };
    tulisLabel(T.sapa); yy += 2;
    tulisLabel(T.sayang);
    for (let i = 0; i < 3; i++) { yy += 8; garisTulis(ctx, x + 11, x + w - 11, yy); }
    yy += 6; tulisLabel(T.terima);
    for (let i = 0; i < 2; i++) { yy += 8; garisTulis(ctx, x + 11, x + w - 11, yy); }
    const yD = y2 + hK - 22;
    L.tulis(ctx, L.tb(T.dari, bhs), x + w - 75, yD, { ukuran: 4.6, ukuranEn: 3.4 });
    garisTulis(ctx, x + w - 75, x + w - 12, yD + 15);
    L.garisBunga(ctx, x + 16, y2 + hK - 14, 6, 'aster', 0.2); L.garisHati(ctx, x + 28, y2 + hK - 12, 8);
  }
  L.mesin.kartu = {
    nama: { id: 'Kartu ucapan', en: 'Greeting card' }, kelompok: 'kreasi', tanpaKunci: true, tokoh: 'pipit_menulis',
    opsiBawaan: { motif: 'bunga', ucapan: 'ibu' },
    opsiUI: [
      { kunci: 'motif', label: 'Motif depan', jenis: 'pilih', pilihan: [['bunga', 'Buket bunga'], ['hati', 'Hati']] },
      { kunci: 'ucapan', label: 'Ucapan', jenis: 'pilih', pilihan: [['ibu', 'Hari Ibu'], ['terima_kasih', 'Terima kasih (umum)']] }
    ],
    judul: (opsi, bhs) => L.tb(opsi.ucapan === 'terima_kasih' ? { id: 'Kartu terima kasih', en: 'Thank-you card' } : { id: 'Kartu untuk Ibu', en: 'A card for Mom' }, bhs),
    instruksi: (opsi, bhs) => L.tb({ id: 'Warnai kartu depan, tulis pesanmu di kartu dalam. Gunting di garis putus-putus, lalu tempelkan punggung keduanya.', en: 'Colour the front, write your message inside, cut along the dashed lines and glue the two cards back to back.' }, bhs),
    buat: rng => ({ biji: Math.floor(rng() * 1e6) }),
    gambar: gambarKartu, ringkas: opsi => `${opsi.motif}, ${opsi.ucapan}`
  };

  /* ======================= KUPON SAYANG ======================= */
  const kuponBawaan = {
    id: ['1x pijat bahu dari aku', '1x bantu cuci piring', '1x pelukan paling lama', '1x merapikan kamarku sendiri', '1x menyiram tanaman Ibu', '1x tidak rewel seharian', '1x lagu khusus untuk Ibu', '1x sarapan buatanku (dibantu)', '1x bantu melipat baju', '1x cerita sebelum tidur untuk Ibu'],
    en: ['1 shoulder massage from me', '1 time washing the dishes', '1 extra-long hug', '1 time tidying my own room', '1 time watering your plants', '1 whole day with no whining', '1 special song just for you', '1 breakfast made by me (with help)', '1 time folding the laundry', '1 bedtime story for you']
  };
  function gambarKupon(ctx, area, d, og, konteks) {
    const bhs = konteks.bahasa, kol = 2, bar = Math.ceil(d.isi.length / kol), w = area.w / kol, h = area.h / bar;
    d.isi.forEach((it, i) => {
      const x = area.x + (i % kol) * w + 1.5, y = area.y + Math.floor(i / kol) * h + 1.5, kw = w - 3, kh = h - 3;
      garisPutus(ctx, x, y, kw, kh, 3);
      L.kotakBulat(ctx, x + 2, y + 2, kw - 4, kh - 4, 3, i % 3 === 0 ? L.warna.sorot3 : i % 3 === 1 ? L.warna.sorot1 : L.warna.sorot2, L.warna.garis, 0.45);
      const tw = kw * 0.27;
      ctx.save(); ctx.setLineDash([1, 0.8]); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(x + 2 + tw, y + 4); ctx.lineTo(x + 2 + tw, y + kh - 4); ctx.stroke(); ctx.restore();
      L.garisHati(ctx, x + 2 + tw / 2, y + kh * 0.45, Math.min(tw * 0.7, kh * 0.5), 0.5, '#FFFFFF');
      ctx.save(); ctx.font = L.fontPx(3, 'judul'); ctx.fillStyle = L.warna.tinta; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`No. ${String(i + 1).padStart(2, '0')}`, x + 2 + tw / 2, y + kh - 6.5); ctx.restore();
      const tx = x + tw + 6, tl = kw - tw - 9;
      L.tulis(ctx, L.tb({ id: 'KUPON SAYANG', en: 'LOVE COUPON' }, bhs), tx, y + 5, { ukuran: 4.2, jenis: 'judul', warna: L.warna.aksen, ukuranEn: 2.8 });
      if (it) L.tulis(ctx, it, tx, y + (bhs === 'dwi' ? 15 : 12), { ukuran: bhs === 'dwi' ? 4.4 : 5, jenis: 'judul', lebar: tl, jarak: 1.15, ukuranEn: 3.2 });
      else { garisTulis(ctx, tx, tx + tl, y + kh * 0.5); garisTulis(ctx, tx, tx + tl, y + kh * 0.5 + 7); }
      L.tulis(ctx, bhs === 'en' ? 'Valid: whenever Mom wants' : 'Berlaku: kapan pun Ibu mau', tx, y + kh - 8, { ukuran: 3.2, lebar: tl, warna: '#7A6A72' });
    });
  }
  L.mesin.kupon = {
    nama: { id: 'Kupon sayang', en: 'Love coupons' }, kelompok: 'kreasi', tanpaKunci: true, tokoh: 'busigap_tepuk',
    opsiBawaan: { kosong: 2, daftar: '' },
    opsiUI: [
      { kunci: 'kosong', label: 'Kupon kosong untuk diisi sendiri', jenis: 'angka' },
      { kunci: 'daftar', label: 'Isi kupon (satu per baris, kosong = bawaan)', jenis: 'teks-panjang' }
    ],
    judul: (opsi, bhs) => L.tb({ id: 'Kupon hadiah untuk Ibu', en: 'Gift coupons for Mom' }, bhs),
    instruksi: (opsi, bhs) => L.tb({ id: 'Warnai, gunting, lalu berikan ke Ibu. Ibu boleh menukarkannya kapan saja!', en: 'Colour, cut out and give them to Mom. She can use them anytime!' }, bhs),
    buat: (rng, opsi, konteks) => {
      const bhs = konteks.bahasa === 'en' ? 'en' : 'id';
      const kosong = Math.max(0, Math.min(4, Number(opsi.kosong) || 0));
      const urut = rng.kocok(kuponBawaan.id.map((_, i) => i));
      let isi = (opsi.daftar && opsi.daftar.trim()) ? opsi.daftar.split('\n').map(s => s.trim()).filter(Boolean)
        : urut.map(i => konteks.bahasa === 'dwi' ? { id: kuponBawaan.id[i], en: kuponBawaan.en[i] } : kuponBawaan[bhs][i]);
      isi = isi.slice(0, 10 - kosong).concat(Array(kosong).fill(''));
      return { isi: isi.slice(0, 10) };
    },
    gambar: gambarKupon, ringkas: opsi => `${opsi.kosong || 0} kosong`
  };

  /* ======================= TENTANG IBUKU ======================= */
  const tanyaIbu = [
    { id: 'Nama Ibuku', en: "My mom's name" }, { id: 'Makanan kesukaan Ibu', en: "Mom's favourite food" },
    { id: 'Warna kesukaan Ibu', en: "Mom's favourite colour" }, { id: 'Ibu paling sering bilang', en: 'Mom always says' },
    { id: 'Ibu paling hebat kalau', en: 'Mom is the best at' }, { id: 'Aku ingin bersama Ibu', en: 'I want to do this with Mom' }
  ];
  function gambarTentang(ctx, area, d, og, konteks) {
    const bhs = konteks.bahasa, x = area.x, w = area.w;
    // bingkai potret
    const bw = w * 0.56, bh = area.h * 0.42, bx = x + (w - bw) / 2, by = area.y + 2;
    L.kotakBulat(ctx, bx, by, bw, bh, 6, '#FFFFFF', L.warna.garis, 0.9);
    L.kotakBulat(ctx, bx + 4, by + 4, bw - 8, bh - 8, 4, null, L.warna.abu, 0.35);
    [[bx, by], [bx + bw, by], [bx, by + bh], [bx + bw, by + bh]].forEach(([px, py], i) => L.garisBunga(ctx, px, py, 7, i % 2 ? 'aster' : 'bunga', i));
    L.tulis(ctx, L.tb({ id: 'Gambar wajah Ibu di sini', en: "Draw Mom's face here" }, bhs), x + w / 2, by + bh - 13, { ukuran: 4, rata: 'center', warna: '#9A8E95', ukuranEn: 3.2 });
    let yy = by + bh + 9;
    const sisa = area.y + area.h - yy, langkah = sisa / tanyaIbu.length;
    tanyaIbu.forEach((q, i) => {
      const y = yy + i * langkah;
      L.garisHati(ctx, x + 3, y + 3, 5, 0.4, i % 2 ? L.warna.sorot3 : L.warna.sorot1);
      L.tulis(ctx, L.tb(q, bhs), x + 9, y, { ukuran: 4.8, jenis: 'judul', ukuranEn: 3.2 });
      garisTulis(ctx, x + 9, x + w, y + langkah - 4);
    });
  }
  L.mesin.tentang = {
    nama: { id: 'Tentang Ibuku', en: 'All about my Mom' }, kelompok: 'kreasi', tanpaKunci: true, tokoh: 'pipit_berpikir',
    opsiBawaan: {}, opsiUI: [],
    judul: (opsi, bhs) => L.tb({ id: 'Semua tentang Ibuku', en: 'All about my Mom' }, bhs),
    instruksi: (opsi, bhs) => L.tb({ id: 'Wawancarai Ibu, lalu tulis jawabannya. Jangan lupa gambar wajah Ibu!', en: "Interview your mom, write her answers and draw her face!" }, bhs),
    buat: () => ({}), gambar: gambarTentang, ringkas: () => ''
  };

  /* ======================= MEWARNAI POLA ======================= */
  function gambarWarnai(ctx, area, d, og, konteks, opsi) {
    const bhs = konteks.bahasa, rng = L.rng(d.biji);
    const teks = opsi.teks ? opsi.teks : (bhs === 'en' ? 'MOM' : 'IBU');
    if (opsi.pola === 'buket') {
      const s = Math.min(area.w * 0.8, (area.h - 30) / 1.25);
      buket(ctx, area.x + area.w / 2, area.y + area.h - 4, s, rng);
      kupu(ctx, area.x + area.w * 0.12, area.y + area.h * 0.18, 12, -0.3); kupu(ctx, area.x + area.w * 0.88, area.y + area.h * 0.3, 10, 0.4);
      L.garisHati(ctx, area.x + area.w * 0.1, area.y + area.h * 0.55, 14); L.garisHati(ctx, area.x + area.w * 0.9, area.y + area.h * 0.68, 12);
      L.teksRongga(ctx, teks, area.x + area.w * 0.5, area.y + 9, 16, area.w * 0.6);
    } else {
      polaHati(ctx, area, rng, teks);
    }
  }
  L.mesin.mewarnai = {
    nama: { id: 'Mewarnai pola', en: 'Colouring page' }, kelompok: 'kreasi', tanpaKunci: true, tokoh: 'pipit_menang',
    opsiBawaan: { pola: 'hati', teks: '' },
    opsiUI: [
      { kunci: 'pola', label: 'Pola', jenis: 'pilih', pilihan: [['hati', 'Hati penuh bunga'], ['buket', 'Buket bunga dalam vas']] },
      { kunci: 'teks', label: 'Tulisan (kosong = IBU / MOM)', jenis: 'teks' }
    ],
    judul: (opsi, bhs) => L.tb(opsi.pola === 'buket' ? { id: 'Buket bunga untuk Ibu', en: 'Flowers for Mom' } : { id: 'Hati penuh sayang', en: 'A heart full of love' }, bhs),
    instruksi: (opsi, bhs) => L.tb({ id: 'Warnai dengan warna kesukaan Ibu. Boleh pakai krayon, pensil warna, atau spidol!', en: "Colour it in Mom's favourite colours. Crayons, pencils or markers all work!" }, bhs),
    buat: rng => ({ biji: Math.floor(rng() * 1e6) }),
    gambar: gambarWarnai, ringkas: opsi => opsi.pola
  };

  /* ---------- resep Paket Hari Ibu ---------- */
  if (L.resep) {
    L.resep.hari_ibu = {
      nama: 'Paket Hari Ibu',
      paket: { judul: { id: 'Hadiah Hari Ibu dari Pipit', en: "Pipit's Gifts for Mom" }, subjudul: { id: 'Kartu ucapan, kupon sayang, dan lembar seru untuk Ibu tersayang', en: 'Greeting cards, love coupons and fun pages for Mom' },
        lini: 'anak', usia: '4–9', bingkai: 'biasa', kataKunci: 'IBU', tokohCover: 'busigap_tepuk', palet: { id: 'hariibu' } },
      halaman: [
        { mesin: 'kartu', opsi: { motif: 'bunga', ucapan: 'ibu' } },
        { mesin: 'kartu', opsi: { motif: 'hati', ucapan: 'ibu' } },
        { mesin: 'kupon', opsi: { kosong: 2 } },
        { mesin: 'tentang', opsi: {} },
        { mesin: 'mewarnai', opsi: { pola: 'buket' } },
        { mesin: 'mewarnai', opsi: { pola: 'hati' } },
        { mesin: 'labirin', opsi: { tingkat: 'mudah', bentuk: 'hati', cerita: 5 } },
        { mesin: 'carikata', opsi: { tema: 'keluarga', tingkat: 'mudah' } },
        { mesin: 'pelacak', opsi: { varian: 'bantu_ibu' } },
        { mesin: 'sertifikat', opsi: { judul: { id: 'Piagam Anak Sayang Ibu', en: 'Super Kid Award' }, keterangan: { id: 'telah membuat Ibu tersenyum dengan kartu, kupon, dan bantuan kecilnya.', en: 'for making Mom smile with cards, coupons and helping hands.' } } }
      ]
    };
  }
})();
