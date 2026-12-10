/* Bingkai halaman: kepala bertokoh dengan balon instruksi, kaki merek, halaman khusus (cover, petunjuk, kunci, sertifikat). */
window.KTT = window.KTT || {};
(function () {
  const L = KTT.L;
  L.mesin = L.mesin || {};
  const M = 12; // margin mm

  L.ukuranKertas = paket => L.kertas[paket.kertas] || L.kertas.a4;
  L.namaLini = paket => paket.liniTeks ? L.tb(paket.liniTeks, paket.bahasa) : L.byLia && L.byLia() ? 'byLia'
    : paket.lini === 'umum' ? KTT.merek.toko : L.t(paket.lini === 'dewasa' ? 'lini_dewasa' : 'lini_anak', paket.bahasa);

  /* ---------- kepala & kaki ---------- */
  function kepala(ctx, K, paket, hal, info) {
    if (L.byLia()) return L.kepalaByLia(ctx, K, paket, info);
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
    if (paket.lini !== 'dewasa' && paket.lini !== 'umum' && !paket.tanpaNama) {
      ctx.font = L.fontPx(4, 'isi'); ctx.fillStyle = L.warna.tinta; ctx.textAlign = 'right';
      const nmA = L.personalAktif && L.personalAktif.nama;
      if (nmA) { ctx.font = L.fontPx(5, 'judul'); ctx.fillStyle = L.warna.aksen; }
      ctx.fillText(`${L.datar(L.t('nama', bhs), ' / ')}: ${nmA || '________________'}`, W - M, 10.5);
    }
    ctx.restore();
    // strip tokoh + balon
    const yS = 22, hS = 32;
    const adaTokoh = info.tokoh && L.gambarPustaka(ctx, info.tokoh, M - 2, yS, 30, hS, 'kiri');
    const xB = adaTokoh ? M + 33 : M;
    const qrW = hal && hal.qr && L.lencanaQr ? 30 : 0;
    const wB = W - M - xB - qrW;
    if (qrW) L.lencanaQr(ctx, hal, W - M - qrW + 3, yS - 1, qrW - 3, hS + 2);
    const ukuran = typeof info.instruksi === 'string' ? 4.6 : 4.4;
    const uk = L.ukurTeks(ctx, info.instruksi, { ukuran, lebar: wB - 10, ukuranEn: 3.6 });
    const hB = Math.max(13, uk.h + 7);
    const yB = yS + Math.max(0, (hS - hB) / 2) - 2;
    L.balon(ctx, xB, yB, wB, hB, adaTokoh ? M + 22 : xB + 14, adaTokoh ? yS + 12 : yB + hB + 5);
    L.tulis(ctx, info.instruksi, xB + 5, yB + 3.6, { ukuran, lebar: wB - 10, ukuranEn: 3.6 });
    return { x: M, y: yS + hS + 6, w: W - 2 * M, h: K.h - (yS + hS + 6) - 20 };
  }

  function kaki(ctx, K, paket, nomor, total) {
    if (L.byLia()) return L.kakiByLia(ctx, K, paket, nomor, total);
    ctx.save();
    ctx.strokeStyle = L.warna.abu; ctx.lineWidth = 0.3;
    ctx.beginPath(); ctx.moveTo(M, K.h - 13); ctx.lineTo(K.w - M, K.h - 13); ctx.stroke();
    ctx.font = L.fontPx(3.4, 'isi'); ctx.fillStyle = '#8A7D84'; ctx.textBaseline = 'top';
    const lini = L.namaLini(paket), mk = KTT.merek;
    ctx.fillText(`${typeof lini === 'string' ? lini : lini.id} · © ${new Date().getFullYear()} ${mk.toko} · ${mk.akun}`, M, K.h - 11);
    ctx.textAlign = 'right';
    const kanan = [!L.lisensiUntuk && paket.gratis ? (paket.bahasa === 'en' ? 'Free to share (keep it whole)' : 'Gratis, boleh dibagikan utuh') : '', L.lisensiUntuk ? `${paket.bahasa === 'en' ? 'Licensed to' : 'Lisensi'}: ${L.lisensiUntuk}` : '', nomor ? `${nomor}${total ? ' / ' + total : ''}` : ''].filter(Boolean).join('   ·   ');
    if (kanan) ctx.fillText(kanan, K.w - M, K.h - 11);
    ctx.restore();
  }

  /* ---------- halaman isi ---------- */
  // data halaman disiapkan sekali (teka-teki + solusi) lalu bisa digambar biasa atau sebagai kunci
  L.siapkanHalaman = function (paket, hal, indeks) {
    const mesin = L.mesin[hal.mesin];
    if (!mesin) return null;
    const rng = L.rng((paket.seed || 1) + (indeks + 1) * 7919 + (hal.seedTambah || 0) * 104729);
    L.kosakataAktif = !!(paket.kosakata && paket.bahasa === 'en');
    const konteks = { bahasa: paket.bahasa, paket, indeks, kosakata: L.kosakataAktif };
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
    if (L.byLia()) return L.coverByLia(ctx, paket, ringkas);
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
    const tokoh = paket.tokohCover || (paket.lini === 'dewasa' ? 'dodo_receh' : paket.lini === 'umum' ? 'tata_catatan' : 'pipit_menang');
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
      paket.berkasTambahan && paket.berkasTambahan.length ? (bhs === 'en' ? '+ editable files' : '+ berkas bisa diedit') : null,
      'PDF', L.kertas[paket.kertas].nama
    ].filter(Boolean).join('  ·  ');
    ctx.save(); ctx.font = L.fontPx(5, 'judul');
    const lw = ctx.measureText(label).width + 16;
    L.kotakBulat(ctx, (W - lw) / 2, H - 52, lw, 12, 6, L.warna.aksen, L.warna.garis, 0.8);
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, W / 2, H - 45.6);
    ctx.restore();
    L.kredit(ctx, W / 2, H - 33, 1);
    if (paket.gratis) {
      ctx.save(); ctx.translate(W - 30, 18); ctx.rotate(0.18);
      L.kotakBulat(ctx, -22, -8, 44, 16, 8, '#E5484D', L.warna.garis, 0.9);
      ctx.font = L.fontPx(7, 'judul'); ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(bhs === 'en' ? 'FREE' : 'GRATIS', 0, 0.6); ctx.restore();
    }
  };

  /* ---------- blok kredit: toko, created by, akun ---------- */
  L.kredit = function (ctx, cx, y, skala) {
    const k = skala || 1, mk = KTT.merek;
    if (L.byLia()) {
      L.tulis(ctx, 'byLia', cx, y, { ukuran: 6.2 * k, rata: 'center', jenis: 'judul', warna: L.warna.tinta });
      L.tulis(ctx, L.tb(L.profil.bylia.slogan, 'id'), cx, y + 8 * k, { ukuran: 3.4 * k, rata: 'center', gaya: 'italic', warna: L.profilAktif.abuTeks, lebar: 160 });
      L.tulis(ctx, mk.akun, cx, y + 14.5 * k, { ukuran: 3.4 * k, rata: 'center', warna: L.profilAktif.abuTeks });
      return;
    }
    L.tulis(ctx, mk.toko, cx, y, { ukuran: 6.2 * k, rata: 'center', jenis: 'judul', warna: L.warna.tinta });
    const kr = KTT.kredit(true);
    ctx.save(); ctx.font = L.fontPx(4.2 * k, 'isi');
    const lw = ctx.measureText(kr).width / 2 + 4 * k; ctx.restore();
    L.tulis(ctx, kr, cx, y + 8 * k, { ukuran: 4.2 * k, rata: 'center', warna: L.warna.aksen });
    L.kilau(ctx, cx - lw, y + 10.2 * k, 1.8 * k); L.kilau(ctx, cx + lw, y + 10.2 * k, 1.8 * k);
    L.tulis(ctx, mk.akun, cx, y + 14.5 * k, { ukuran: 3.6 * k, rata: 'center', warna: '#7A6A72' });
  };

  /* ---------- lisensi & hak cipta ---------- */
  L.gambarLisensi = function (ctx, paket, nomor, total) {
    const K = L.ukuranKertas(paket), W = K.w, bhs = paket.bahasa, mk = KTT.merek, th = new Date().getFullYear();
    L.tulis(ctx, L.tb({ id: 'Lisensi & hak cipta', en: 'License & copyright' }, bhs), M, 14, { ukuran: 8, jenis: 'judul', ukuranEn: 5 });
    let y = 32;
    const par = (o, u) => { y += L.tulis(ctx, L.tb(o, bhs), M, y, { ukuran: u || 4.6, lebar: W - 2 * M, ukuranEn: 3.8 }) + 4; };
    const by = L.byLia();
    if (by) par({ id: `© ${th} ${mk.kreator} (byLia). Seluruh desain, tata letak, teks, dan ilustrasi dalam berkas ini adalah ciptaan yang dilindungi Undang-Undang Hak Cipta.`,
      en: `© ${th} ${mk.kreator} (byLia). All designs, layouts, text and illustrations in this file are original works protected by copyright law.` });
    else par({ id: `© ${th} ${mk.kreator} · ${mk.toko}. Seluruh ilustrasi, tokoh Kos Tanggal Tua (Pipit, Dodo, Tata, Pak RT, dan keluarganya), teks, teka-teki, dan desain dalam berkas ini adalah ciptaan yang dilindungi Undang-Undang Hak Cipta.`,
      en: `© ${th} ${mk.kreator} · ${mk.toko}. All illustrations, the Kos Tanggal Tua characters (Pipit, Dodo, Tata, Pak RT and family), text, puzzles and designs in this file are original works protected by copyright law.` });
    if (L.lisensiUntuk) par({ id: `Lisensi berkas ini diberikan kepada: ${L.lisensiUntuk}.`, en: `This copy is licensed to: ${L.lisensiUntuk}.` }, 5);
    y += 2; y += L.tulis(ctx, L.tb({ id: 'Boleh', en: 'You may' }, bhs), M, y, { ukuran: 5.4, jenis: 'judul', warna: L.warna.aksen, ukuranEn: 3.8 }) + 2;
    (paket.gratis ? [{ id: 'Mencetak berulang kali untuk anak, keluarga, atau kelas yang diajar.', en: 'Print as many copies as you like for your children, family or class.' },
      { id: 'Membagikan berkas ini secara gratis ke teman, keluarga, atau grup, selama berkasnya utuh dan tidak diubah.', en: 'Share this file for free with friends, family or groups, as long as it stays whole and unchanged.' }]
    : paket.lini === 'anak' || !paket.lini ? [{ id: 'Mencetak berulang kali untuk anak dan keluarga sendiri.', en: 'Print as many copies as you like for your own children and family.' },
     { id: 'Guru: mencetak untuk satu kelas yang diajar sendiri.', en: 'Teachers: print for the one class you teach.' }]
    : [{ id: 'Mencetak dan memakai berulang kali untuk keperluan pribadi, keluarga, atau kelas/usaha sendiri.', en: 'Print and use as often as you like for your own personal, family, classroom or business needs.' }])
      .concat(paket.berkasTambahan && paket.berkasTambahan.length ? [{ id: 'Mengisi dan mengubah template (Excel/Word) untuk dipakai sendiri, termasuk CV dan dokumen usaha sendiri.', en: 'Fill in and edit the templates (Excel/Word) for your own use, including your own CV and business records.' }] : [])
      .forEach(o => par(o));
    y += 2; y += L.tulis(ctx, L.tb({ id: 'Tidak boleh', en: 'You may not' }, bhs), M, y, { ukuran: 5.4, jenis: 'judul', warna: '#C2412D', ukuranEn: 3.8 }) + 2;
    [paket.gratis ? { id: 'Menjual berkas ini, atau memotong dan mengunggah ulang sebagian halamannya tanpa kredit.', en: 'Sell this file, or cut out and re-upload pages without the credits.' } : { id: 'Menjual ulang, membagikan, atau mengunggah ulang berkas ini (utuh maupun sebagian), termasuk di grup chat dan marketplace.', en: 'Resell, share or re-upload this file, in whole or in part, including in chat groups and marketplaces.' },
     { id: 'Menghapus atau mengganti nama pencipta, nama toko, dan tanda akun.', en: 'Remove or replace the creator credit, shop name or account mark.' },
     by ? { id: 'Menjual ulang template (kosong maupun yang sudah diubah tampilannya) atau memakai desainnya untuk produk lain.', en: 'Resell the templates (blank or restyled) or use the designs in other products.' }
       : { id: 'Memakai tokoh atau desain untuk produk lain tanpa izin tertulis.', en: 'Use the characters or designs in other products without written permission.' }].forEach(o => par(o));
    y += 4;
    par({ id: `Pertanyaan atau izin khusus: hubungi ${mk.akun} di Instagram. Terima kasih sudah mendukung karya kreator lokal!`, en: `Questions or special permissions: message ${mk.akun} on Instagram. Thank you for supporting an independent creator!` });
    if (by) L.segelByLia(ctx, W - M - 28, K.h - 62, 20);
    else { L.stempel(ctx, W - M - 28, K.h - 62, 20, bhs); L.gambarPustaka(ctx, 'pakrt_menghakimi', M, K.h - 88, 50, 60, 'kiri'); }
    kaki(ctx, K, paket, nomor, total);
  };

  /* ---------- petunjuk orang tua ---------- */
  L.gambarPetunjuk = function (ctx, paket, ringkas, nomor, total) {
    const K = L.ukuranKertas(paket), W = K.w, bhs = paket.bahasa;
    const judul = paket.lini === 'anak' || !paket.lini ? L.t('petunjuk', bhs) : L.tb({ id: 'Cara memakai', en: 'How to use' }, bhs);
    L.tulis(ctx, judul, M, 14, { ukuran: 8, jenis: 'judul', lebar: W - 2 * M, ukuranEn: 5 });
    const dewasa = paket.lini === 'dewasa' || paket.lini === 'umum' || L.byLia();
    const poin = paket.petunjuk ? paket.petunjuk : dewasa ? [
      { id: `Cetak di kertas ${L.kertas[paket.kertas].nama} (atau simpan sebagai PDF dan isi di tablet).`, en: 'Print on A4 or US Letter paper, or fill it in on a tablet.' },
      { id: 'Isi sedikit setiap hari. Yang penting konsisten, bukan sempurna.', en: 'Fill in a little every day. Consistency beats perfection.' },
      { id: 'Tempel di tempat yang sering dilihat: pintu lemari, meja kerja, atau dinding kos.', en: 'Stick it somewhere you look every day: a wardrobe door, your desk, your wall.' },
      L.byLia() ? { id: 'Kalau terlewat sehari, lanjutkan besok. Halaman ini menunggu tanpa menghakimi.', en: 'Missed a day? Carry on tomorrow. These pages wait without judgement.' }
        : { id: 'Kalau gagal sehari, lanjut besok. Pak RT tetap menghakimi, tapi diam-diam bangga.', en: 'Missed a day? Carry on tomorrow. Pak RT still judges, but secretly he is proud.' }
    ] : [
      { id: `Cetak di kertas ${L.kertas[paket.kertas].nama}. Setiap lembar bisa dipakai berulang: cetak lagi kapan saja.`, en: 'Print on A4 or US Letter paper. Print again any time for another round.' },
      { id: 'Kerjakan satu misi per hari. Bacakan balon instruksinya bersama anak.', en: 'Do one mission a day and read the speech bubble together.' },
      { id: 'Kunci jawaban ada di bagian akhir ("Kunci dari Pak RT"). Cocokkan bersama, bukan untuk menilai.', en: 'Answers are at the back ("Pak RT\'s Answer Key"). Check them together; it is not a test.' },
      { id: `Setelah semua misi selesai, isi sertifikat dan rayakan! Foto anak bersama sertifikatnya boleh dibagikan dan tandai ${KTT.merek.akun}.`, en: `When every mission is done, fill in the certificate and celebrate! Share a photo and tag ${KTT.merek.akun}.` },
      paket.gratis ? { id: 'Lembar gratis: boleh dibagikan ke teman dan grup selama berkasnya utuh dan kreditnya tidak dihapus. Mohon tidak dijual.', en: 'Free pack: feel free to share it as long as the file stays whole and the credits stay on. Please do not sell it.' }
        : { id: 'Untuk pemakaian pribadi dan keluarga. Mohon tidak dijual atau dibagikan ulang.', en: 'For personal and family use only. Please do not resell or share the file.' }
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
    if (L.byLia()) L.ornamen.ilustrasiAtauPemandangan(ctx, paket.ilustrasiPetunjuk || 'bylia_meja', W - M - 70, K.h - 92, 70, 70, (paket.seed || 1) + 3, 4);
    else L.gambarPustaka(ctx, dewasa ? (paket.tokohPetunjuk || 'tata_menjelaskan') : 'busigap_kertas', W - M - 60, K.h - 95, 60, 75, 'kanan');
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
    L.tulis(ctx, L.byLia() ? L.tb({ id: 'Kunci jawaban', en: 'Answer key' }, bhs) : L.t('kunci', bhs), M, 12, { ukuran: 7.5, jenis: 'judul', ukuranEn: 4.5 });
    if (!L.byLia()) L.gambarPustaka(ctx, 'pakrt_menghakimi', W - M - 22, 6, 22, 20, 'kanan');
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
      // bingkai berhenti di atas kaki halaman agar teks kaki tidak menimpa garis
      L.kotakBulat(ctx, 10, 10, W - 20, H - 28, 6, null, L.warna.garis, 1.4);
      L.kotakBulat(ctx, 14, 14, W - 28, H - 36, 4, null, L.warna.aksen, 0.5);
      ctx.restore();
      const dewasa = p.lini === 'dewasa';
      const judul = opsi.judul ? L.datar(L.tb(opsi.judul, bhs), ' / ') : L.datar(L.t('sertifikat', bhs), ' / ');
      ctx.save(); let uJ = 16; ctx.font = L.fontPx(uJ, 'judul'); while (ctx.measureText(judul).width > W - 44 && uJ > 9) { uJ -= 0.5; ctx.font = L.fontPx(uJ, 'judul'); } ctx.restore();
      L.tulis(ctx, judul, W / 2, 30 + (16 - uJ) * 0.6, { ukuran: uJ, jenis: 'judul', rata: 'center', lebar: W - 40, warna: L.warna.garis });
      const pk = L.tb(p.judul || { id: '', en: '' }, bhs);
      L.tulis(ctx, typeof pk === 'string' ? pk : `${pk.id} / ${pk.en}`, W / 2, 52, { ukuran: 7, rata: 'center', lebar: W - 50, warna: L.warna.aksen, jenis: 'judul' });
      L.tulis(ctx, L.datar(L.t('diberikan', bhs), ' / '), W / 2, 72, { ukuran: 5.5, rata: 'center' });
      ctx.save(); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(40, 96); ctx.lineTo(W - 40, 96); ctx.stroke(); ctx.restore();
      if (L.personalAktif && L.personalAktif.nama) L.tulis(ctx, L.personalAktif.nama, W / 2, 82, { ukuran: 11, jenis: 'judul', rata: 'center', lebar: W - 90, warna: L.warna.aksen });
      const ket = opsi.keterangan ? L.datar(L.tb(opsi.keterangan, bhs), ' / ') : (dewasa
        ? L.datar(L.tb({ id: 'telah bertahan melewati tanggal tua dengan gagah berani.', en: 'for bravely surviving until payday.' }, bhs), ' / ')
        : L.datar(L.tb({ id: 'telah menyelesaikan semua misi dengan hebat!', en: 'for completing every mission like a champion!' }, bhs), ' / '));
      L.tulis(ctx, ket, W / 2, 102, { ukuran: 5.4, rata: 'center', lebar: W - 60 });
      if (!L.gambarPustaka(ctx, dewasa ? 'dodo_jempol' : 'pipit_sertifikat', 30, 118, W - 60, H - 210)) { /* tanpa gambar */ }
      L.stempel(ctx, W - 58, H - 72, 22, bhs);
      L.gambarPustaka(ctx, 'pakrt_stempel', W - 110, H - 100, 34, 40, 'kanan');
      ctx.save(); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.4;
      ctx.beginPath(); ctx.moveTo(30, H - 50); ctx.lineTo(95, H - 50); ctx.stroke(); ctx.restore();
      L.tulis(ctx, L.datar(L.t('tanggal', bhs), ' / '), 30, H - 47, { ukuran: 4 });
      L.tulis(ctx, `${KTT.merek.toko}  ·  ${KTT.kredit(true)}  ·  ${KTT.merek.akun}`, W / 2, H - 31, { ukuran: 3.4, rata: 'center', warna: '#7A6A72', lebar: W - 40 });
    }
  };
})();
