/* Bingkai halaman: kepala bertokoh dengan balon instruksi, kaki merek, halaman khusus (cover, petunjuk, kunci, sertifikat). */
window.KTT = window.KTT || {};
(function () {
  const L = KTT.L;
  L.mesin = L.mesin || {};
  const M = 12; // margin mm

  L.ukuranKertas = paket => L.kertas[paket.kertas] || L.kertas.a4;
  L.namaLini = paket => L.t(paket.lini === 'dewasa' ? 'lini_dewasa' : 'lini_anak', paket.bahasa);

  /* ---------- kepala & kaki ---------- */
  function kepala(ctx, K, paket, hal, info) {
    const W = K.w, bhs = paket.bahasa;
    // judul
    const judul = info.judul;
    ctx.save();
    ctx.fillStyle = L.warna.tinta; ctx.textBaseline = 'top';
    ctx.font = L.fontPx(7.2, 'judul');
    const judulDatar = typeof judul === 'string' ? judul : judul.id;
    ctx.fillText(judulDatar, M, 9);
    if (typeof judul !== 'string') { ctx.font = L.fontPx(4, 'isi'); ctx.fillStyle = '#7A6A72'; ctx.fillText(judul.en, M, 17.2); }
    // kolom nama (anak) di kanan atas
    if (paket.lini !== 'dewasa') {
      ctx.font = L.fontPx(4, 'isi'); ctx.fillStyle = L.warna.tinta; ctx.textAlign = 'right';
      ctx.fillText(`${L.datar(L.t('nama', bhs), ' / ')}: ________________`, W - M, 10.5);
    }
    ctx.restore();
    // strip tokoh + balon
    const yS = 22, hS = 32;
    const adaTokoh = info.tokoh && L.gambarPustaka(ctx, info.tokoh, M - 2, yS, 30, hS, 'kiri');
    const xB = adaTokoh ? M + 33 : M;
    const wB = W - M - xB;
    const ukuran = typeof info.instruksi === 'string' ? 4.6 : 4.4;
    const uk = L.ukurTeks(ctx, info.instruksi, { ukuran, lebar: wB - 10, ukuranEn: 3.6 });
    const hB = Math.max(13, uk.h + 7);
    const yB = yS + Math.max(0, (hS - hB) / 2) - 2;
    L.balon(ctx, xB, yB, wB, hB, adaTokoh ? M + 22 : xB + 14, adaTokoh ? yS + 12 : yB + hB + 5);
    L.tulis(ctx, info.instruksi, xB + 5, yB + 3.6, { ukuran, lebar: wB - 10, ukuranEn: 3.6 });
    return { x: M, y: yS + hS + 6, w: W - 2 * M, h: K.h - (yS + hS + 6) - 20 };
  }

  function kaki(ctx, K, paket, nomor, total) {
    ctx.save();
    ctx.strokeStyle = L.warna.abu; ctx.lineWidth = 0.3;
    ctx.beginPath(); ctx.moveTo(M, K.h - 13); ctx.lineTo(K.w - M, K.h - 13); ctx.stroke();
    ctx.font = L.fontPx(3.4, 'isi'); ctx.fillStyle = '#8A7D84'; ctx.textBaseline = 'top';
    const lini = L.namaLini(paket);
    ctx.fillText(`${typeof lini === 'string' ? lini : lini.id} · ${L.teks.toko.id} · Kos Tanggal Tua`, M, K.h - 11);
    if (nomor) { ctx.textAlign = 'right'; ctx.fillText(`${nomor}${total ? ' / ' + total : ''}`, K.w - M, K.h - 11); }
    ctx.restore();
  }

  /* ---------- halaman isi ---------- */
  // data halaman disiapkan sekali (teka-teki + solusi) lalu bisa digambar biasa atau sebagai kunci
  L.siapkanHalaman = function (paket, hal, indeks) {
    const mesin = L.mesin[hal.mesin];
    if (!mesin) return null;
    const rng = L.rng((paket.seed || 1) + (indeks + 1) * 7919 + (hal.seedTambah || 0) * 104729);
    const konteks = { bahasa: paket.bahasa, paket, indeks };
    const opsi = Object.assign({}, mesin.opsiBawaan || {}, hal.opsi || {});
    const cerita = mesin.cerita ? (opsi.cerita !== undefined && mesin.cerita[opsi.cerita] ? mesin.cerita[opsi.cerita] : rng.pilih(mesin.cerita)) : null;
    const data = mesin.buat(rng, opsi, konteks, cerita);
    return { mesin, opsi, data, cerita, konteks };
  };

  L.infoHalaman = function (paket, hal, siap, nomorMisi) {
    const bhs = paket.bahasa;
    const { mesin, opsi, data, cerita } = siap;
    let judul = hal.judul ? L.tb(hal.judul, bhs) : (cerita && cerita.judul ? L.tb(cerita.judul, bhs) : mesin.judul ? mesin.judul(opsi, bhs, data) : L.tb(mesin.nama, bhs));
    if (paket.bingkai === 'misi' && nomorMisi) {
      const m = L.t('misi', bhs);
      judul = typeof judul === 'string' ? `${m} ${nomorMisi}: ${judul}` : { id: `${m.id} ${nomorMisi}: ${judul.id}`, en: `${m.en} ${nomorMisi}: ${judul.en}` };
    }
    const instruksi = hal.instruksi ? L.tb(hal.instruksi, bhs) : mesin.instruksi(opsi, bhs, data, cerita);
    const tokoh = hal.tokoh || (cerita && cerita.tokoh) || (mesin.tokohVarian && mesin.tokohVarian[opsi.varian]) || mesin.tokoh || 'pipit_menunjuk';
    return { judul, instruksi, tokoh };
  };

  L.gambarHalamanIsi = function (ctx, paket, hal, siap, nomor, total, nomorMisi, opsiGambar) {
    const K = L.ukuranKertas(paket);
    const info = L.infoHalaman(paket, hal, siap, nomorMisi);
    if (siap.mesin.halamanPenuh) {
      siap.mesin.gambar(ctx, { x: M, y: M, w: K.w - 2 * M, h: K.h - 2 * M - 14 }, siap.data, Object.assign({ kunci: false }, opsiGambar), siap.konteks, siap.opsi, siap.cerita, info);
    } else {
      const area = kepala(ctx, K, paket, hal, info);
      siap.mesin.gambar(ctx, area, siap.data, Object.assign({ kunci: false }, opsiGambar), siap.konteks, siap.opsi, siap.cerita, info);
    }
    kaki(ctx, K, paket, nomor, total);
  };

  /* ---------- cover ---------- */
  L.gambarCover = function (ctx, paket, ringkas) {
    const K = L.ukuranKertas(paket), W = K.w, H = K.h, bhs = paket.bahasa;
    ctx.fillStyle = L.warna.krem; ctx.fillRect(0, 0, W, H);
    L.kotakBulat(ctx, 8, 8, W - 16, H - 16, 8, null, L.warna.garis, 1.2);
    // merek lini
    const lini = L.namaLini(paket);
    L.tulis(ctx, typeof lini === 'string' ? lini : `${lini.id} · ${lini.en}`, W / 2, 20, { ukuran: 5.4, rata: 'center', warna: L.warna.aksen, jenis: 'judul', lebar: W - 40 });
    // judul paket
    const judul = L.tb(paket.judul || { id: 'Paket Lembar', en: 'Activity Pack' }, bhs);
    ctx.save();
    ctx.font = L.fontPx(15, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    const baris = L.bungkus(ctx, typeof judul === 'string' ? judul : judul.id, W - 40);
    let y = 32;
    baris.forEach(b => {
      ctx.lineWidth = 2.2; ctx.strokeStyle = L.warna.garis; ctx.strokeText(b, W / 2, y);
      ctx.fillStyle = L.warna.kuning; ctx.fillText(b, W / 2, y); y += 17;
    });
    ctx.restore();
    if (typeof judul !== 'string') { L.tulis(ctx, judul.en, W / 2, y, { ukuran: 7, rata: 'center', warna: '#7A6A72', lebar: W - 40 }); y += 10; }
    if (paket.subjudul) { const s = L.tb(paket.subjudul, bhs); y += L.tulis(ctx, s, W / 2, y + 2, { ukuran: 5.6, rata: 'center', lebar: W - 50, ukuranEn: 4.6 }) + 4; }
    // tokoh besar
    const yT = Math.max(y + 6, 92), hT = H - yT - 70;
    const tokoh = paket.tokohCover || (paket.lini === 'dewasa' ? 'dodo_receh' : 'pipit_menang');
    if (!L.gambarPustaka(ctx, tokoh, 30, yT, W - 60, hT)) {
      ctx.save(); ctx.fillStyle = L.warna.abuMuda; ctx.beginPath(); ctx.roundRect(40, yT, W - 80, hT, 10); ctx.fill();
      L.tulis(ctx, '(gambar tokoh dari pustaka)', W / 2, yT + hT / 2 - 3, { ukuran: 4.5, rata: 'center', warna: '#9A8E95' }); ctx.restore();
    }
    L.gambarPustaka(ctx, 'pakrt_mengintip', W - 70, H - 82, 50, 30, 'kanan');
    L.kilau(ctx, 30, yT + 12, 5); L.kilau(ctx, W - 32, yT + 30, 4); L.kilau(ctx, 40, yT + hT - 20, 3.5);
    // pita info
    const isi = ringkas || {};
    const label = [
      isi.jumlah ? `${isi.jumlah} ${L.datar(L.t('lembar', bhs), '/')}` : null,
      paket.usia ? (bhs === 'en' ? `Ages ${paket.usia}` : bhs === 'dwi' ? `Usia / Ages ${paket.usia}` : `Usia ${paket.usia}`) : null,
      'PDF', L.kertas[paket.kertas].nama
    ].filter(Boolean).join('  ·  ');
    ctx.save(); ctx.font = L.fontPx(5, 'judul');
    const lw = ctx.measureText(label).width + 16;
    L.kotakBulat(ctx, (W - lw) / 2, H - 52, lw, 12, 6, L.warna.aksen, L.warna.garis, 0.8);
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, W / 2, H - 45.6);
    ctx.restore();
    L.tulis(ctx, L.teks.toko.id, W / 2, H - 30, { ukuran: 6, rata: 'center', jenis: 'isi' });
    L.tulis(ctx, '@littlefindsbylia', W / 2, H - 22, { ukuran: 4, rata: 'center', warna: '#7A6A72' });
  };

  /* ---------- petunjuk orang tua ---------- */
  L.gambarPetunjuk = function (ctx, paket, ringkas, nomor, total) {
    const K = L.ukuranKertas(paket), W = K.w, bhs = paket.bahasa;
    const judul = L.t('petunjuk', bhs);
    L.tulis(ctx, judul, M, 14, { ukuran: 8, jenis: 'judul', lebar: W - 2 * M, ukuranEn: 5 });
    const dewasa = paket.lini === 'dewasa';
    const poin = dewasa ? [
      { id: 'Cetak di kertas A4 (atau simpan sebagai PDF dan isi di tablet).', en: 'Print on A4 or US Letter paper, or fill it in on a tablet.' },
      { id: 'Isi sedikit setiap hari. Yang penting konsisten, bukan sempurna.', en: 'Fill in a little every day. Consistency beats perfection.' },
      { id: 'Tempel di tempat yang sering dilihat: pintu lemari, meja kerja, atau dinding kos.', en: 'Stick it somewhere you look every day: a wardrobe door, your desk, your wall.' },
      { id: 'Kalau gagal sehari, lanjut besok. Pak RT tetap menghakimi, tapi diam-diam bangga.', en: 'Missed a day? Carry on tomorrow. Pak RT still judges, but secretly he is proud.' }
    ] : [
      { id: 'Cetak di kertas A4. Setiap lembar bisa dipakai berulang: cetak lagi kapan saja.', en: 'Print on A4 or US Letter paper. Print again any time for another round.' },
      { id: 'Kerjakan satu misi per hari. Bacakan balon instruksinya bersama anak.', en: 'Do one mission a day and read the speech bubble together.' },
      { id: 'Kunci jawaban ada di bagian akhir ("Kunci dari Pak RT"). Cocokkan bersama, bukan untuk menilai.', en: 'Answers are at the back ("Pak RT\'s Answer Key"). Check them together; it is not a test.' },
      { id: 'Setelah semua misi selesai, isi sertifikat dan rayakan! Foto anak bersama sertifikatnya boleh dibagikan dan tandai @littlefindsbylia.', en: 'When every mission is done, fill in the certificate and celebrate! Share a photo and tag @littlefindsbylia.' },
      { id: 'Untuk pemakaian pribadi dan keluarga. Mohon tidak dijual atau dibagikan ulang.', en: 'For personal and family use only. Please do not resell or share the file.' }
    ];
    let y = 34;
    poin.forEach((p, i) => {
      ctx.save(); ctx.fillStyle = L.warna.aksen; ctx.beginPath(); ctx.arc(M + 3, y + 3, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF'; ctx.font = L.fontPx(3.6, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), M + 3, y + 3.2); ctx.restore();
      y += L.tulis(ctx, L.tb(p, bhs), M + 9, y, { ukuran: 4.8, lebar: W - 2 * M - 10, ukuranEn: 3.9 }) + 5;
    });
    // isi paket
    if (ringkas && ringkas.daftar) {
      y += 4;
      y += L.tulis(ctx, L.t('isi_paket', bhs), M, y, { ukuran: 6, jenis: 'judul', ukuranEn: 4 }) + 3;
      ringkas.daftar.forEach(d => { y += L.tulis(ctx, `•  ${d}`, M + 2, y, { ukuran: 4.4, lebar: W - 2 * M }) + 1; });
    }
    L.gambarPustaka(ctx, paket.lini === 'dewasa' ? 'tata_menjelaskan' : 'busigap_kertas', W - M - 60, K.h - 95, 60, 75, 'kanan');
    if (!dewasa) {
      const u = L.ukurTeks(ctx, 'Sudah Ibu siapkan.', { ukuran: 5 });
      L.balon(ctx, W - M - 60 - u.w - 16, K.h - 110, u.w + 12, 11, W - M - 40, K.h - 90);
      L.tulis(ctx, bhs === 'en' ? 'All ready for you.' : 'Sudah Ibu siapkan.', W - M - 60 - u.w - 10, K.h - 107.4, { ukuran: 5 });
    }
    kaki(ctx, K, paket, nomor, total);
  };

  /* ---------- kunci jawaban: dua solusi per halaman ---------- */
  L.gambarKunci = function (ctx, paket, daftar, nomor, total) {
    const K = L.ukuranKertas(paket), W = K.w, H = K.h, bhs = paket.bahasa;
    L.tulis(ctx, L.t('kunci', bhs), M, 12, { ukuran: 7.5, jenis: 'judul', ukuranEn: 4.5 });
    L.gambarPustaka(ctx, 'pakrt_menghakimi', W - M - 22, 6, 22, 20, 'kanan');
    const yA = 30, hA = (H - yA - 22) / 2 - 4;
    daftar.forEach((d, i) => {
      const y = yA + i * (hA + 8);
      L.kotakBulat(ctx, M, y, W - 2 * M, hA, 4, '#FFFFFF', L.warna.abu, 0.4);
      L.tulis(ctx, L.datar(d.info.judul, ' / '), M + 4, y + 3, { ukuran: 4.2, jenis: 'judul', lebar: W - 2 * M - 8 });
      // gambar ulang area isi dengan skala
      const area = d.area;
      const s = Math.min((W - 2 * M - 10) / area.w, (hA - 14) / area.h);
      ctx.save();
      ctx.translate(M + 5 + ((W - 2 * M - 10) - area.w * s) / 2, y + 11);
      ctx.scale(s, s);
      ctx.translate(-area.x, -area.y);
      d.siap.mesin.gambar(ctx, area, d.siap.data, { kunci: true }, d.siap.konteks, d.siap.opsi, d.siap.cerita, d.info);
      ctx.restore();
    });
    kaki(ctx, K, paket, nomor, total);
  };

  /* ---------- sertifikat ---------- */
  L.mesin.sertifikat = {
    nama: { id: 'Sertifikat', en: 'Certificate' }, kelompok: 'penutup', halamanPenuh: true, tanpaKunci: true,
    opsiBawaan: { judul: '', keterangan: '' },
    opsiUI: [
      { kunci: 'judul', label: 'Judul (kosong = otomatis)', jenis: 'teks' },
      { kunci: 'keterangan', label: 'Keterangan (kosong = otomatis)', jenis: 'teks' }
    ],
    instruksi: () => '',
    buat: () => ({}),
    gambar(ctx, area, data, og, konteks, opsi) {
      const p = konteks.paket, bhs = p.bahasa, W = area.x * 2 + area.w, H = area.y * 2 + area.h + 14;
      ctx.save();
      ctx.fillStyle = L.warna.krem; ctx.fillRect(0, 0, W, H);
      L.kotakBulat(ctx, 10, 10, W - 20, H - 20, 6, null, L.warna.garis, 1.4);
      L.kotakBulat(ctx, 14, 14, W - 28, H - 28, 4, null, L.warna.aksen, 0.5);
      ctx.restore();
      const dewasa = p.lini === 'dewasa';
      const judul = opsi.judul ? opsi.judul : L.datar(L.t('sertifikat', bhs), ' / ');
      L.tulis(ctx, judul, W / 2, 30, { ukuran: 16, jenis: 'judul', rata: 'center', lebar: W - 40, warna: L.warna.garis });
      const pk = L.tb(p.judul || { id: '', en: '' }, bhs);
      L.tulis(ctx, typeof pk === 'string' ? pk : `${pk.id} / ${pk.en}`, W / 2, 52, { ukuran: 7, rata: 'center', lebar: W - 50, warna: L.warna.aksen, jenis: 'judul' });
      L.tulis(ctx, L.datar(L.t('diberikan', bhs), ' / '), W / 2, 72, { ukuran: 5.5, rata: 'center' });
      ctx.save(); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(40, 96); ctx.lineTo(W - 40, 96); ctx.stroke(); ctx.restore();
      const ket = opsi.keterangan ? opsi.keterangan : (dewasa
        ? L.datar(L.tb({ id: 'telah bertahan melewati tanggal tua dengan gagah berani.', en: 'for bravely surviving until payday.' }, bhs), ' / ')
        : L.datar(L.tb({ id: 'telah menyelesaikan semua misi dengan hebat!', en: 'for completing every mission like a champion!' }, bhs), ' / '));
      L.tulis(ctx, ket, W / 2, 102, { ukuran: 5.4, rata: 'center', lebar: W - 60 });
      if (!L.gambarPustaka(ctx, dewasa ? 'dodo_jempol' : 'pipit_sertifikat', 30, 118, W - 60, H - 210)) { /* tanpa gambar */ }
      L.stempel(ctx, W - 58, H - 72, 22, bhs);
      L.gambarPustaka(ctx, 'pakrt_stempel', W - 110, H - 100, 34, 40, 'kanan');
      ctx.save(); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.4;
      ctx.beginPath(); ctx.moveTo(30, H - 50); ctx.lineTo(95, H - 50); ctx.stroke(); ctx.restore();
      L.tulis(ctx, L.datar(L.t('tanggal', bhs), ' / '), 30, H - 47, { ukuran: 4 });
    }
  };
})();
