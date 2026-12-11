/* Paket: susunan halaman, resep bawaan, ekspor PDF (lengkap & sampel), dan bahan promosi. */
window.KTT = window.KTT || {};
(function () {
  const L = KTT.L;

  L.paketBaru = () => ({
    versi: 1, judul: { id: 'Paket Lembar Baru', en: 'New Activity Pack' }, subjudul: null, palet: { id: 'krem' },
    lini: 'anak', bahasa: 'id', kertas: 'a4', usia: '4–8', seed: L.seedBaru(), bingkai: 'misi',
    kataKunci: 'MISI', tokohCover: '', halaman: []
  });

  const misiKelompok = new Set(['teka-teki', 'edukasi', 'permainan']);

  /* ---------- resep bawaan ---------- */
  L.resep = {
    misi_libur: {
      nama: 'Misi Libur Pipit (14 hari)',
      paket: { judul: { id: 'Misi Libur Pipit', en: "Pipit's Holiday Missions" }, subjudul: { id: '14 hari, 14 misi seru bersama Pipit dan Pak RT', en: '14 days, 14 fun missions with Pipit and Pak RT' }, lini: 'anak', usia: '4–8', bingkai: 'misi', kataKunci: 'MISI', tokohCover: 'pipit_menang' },
      halaman: [
        { mesin: 'pelacak', opsi: { varian: 'jadwal' } },
        { mesin: 'pelacak', opsi: { varian: 'bintang' } },
        { mesin: 'labirin', opsi: { tingkat: 'mudah', bentuk: 'kotak', cerita: 2 } },
        { mesin: 'carikata', opsi: { tema: 'buah', tingkat: 'mudah' } },
        { mesin: 'berhitung', opsi: { format: 'gambar', operasi: 'hitung', tingkat: 'mudah', tema: 'buah' } },
        { mesin: 'menebalkan', opsi: { isi: 'huruf_besar', mulai: 0 } },
        { mesin: 'labirin', opsi: { tingkat: 'mudah', bentuk: 'hati', cerita: 5 } },
        { mesin: 'bingo', opsi: { tema: 'hewan', ukuran: 3 } },
        { mesin: 'carikata', opsi: { tema: 'kendaraan', tingkat: 'mudah' } },
        { mesin: 'berhitung', opsi: { format: 'gambar', operasi: 'tambah', tingkat: 'mudah', tema: 'hewan' } },
        { mesin: 'menebalkan', opsi: { isi: 'kata', tema: 'buah' } },
        { mesin: 'labirin', opsi: { tingkat: 'sedang', bentuk: 'kucing', cerita: 2 } },
        { mesin: 'carikata', opsi: { tema: 'mainan', tingkat: 'sedang' } },
        { mesin: 'berhitung', opsi: { format: 'cerita', operasi: 'tambah', tingkat: 'mudah', tema: 'buah' } },
        { mesin: 'labirin', opsi: { tingkat: 'sedang', bentuk: 'rumah', cerita: 0 } },
        { mesin: 'carikata', opsi: { tema: 'satwa_id', tingkat: 'sedang' } },
        { mesin: 'pelacak', opsi: { varian: 'bintang' } },
        { mesin: 'bingo', opsi: { tema: 'hewan', ukuran: 3, panggil: true } },
        { mesin: 'sertifikat', opsi: {} }
      ]
    },
    labirin_20: {
      nama: 'Paket 20 Labirin',
      paket: { judul: { id: '20 Labirin Petualangan Pipit', en: "Pipit's 20 Maze Adventures" }, subjudul: { id: 'Dari mudah sampai sulit, bentuk hati, bintang, kucing, dan rumah', en: 'Easy to tricky: hearts, stars, cats and houses' }, lini: 'anak', usia: '4–9', bingkai: 'biasa', kataKunci: 'LABIRIN', tokohCover: 'pipit_mencari', palet: { id: 'langit' } },
      halaman: Array.from({ length: 20 }, (_, i) => ({ mesin: 'labirin', opsi: { tingkat: i < 7 ? 'mudah' : i < 14 ? 'sedang' : 'sulit', bentuk: ['kotak', 'hati', 'bintang', 'kucing', 'rumah'][i % 5], cerita: i % 6 } }))
        .concat([{ mesin: 'sertifikat', opsi: {} }])
    },
    carikata_15: {
      nama: 'Paket 15 Cari Kata',
      paket: { judul: { id: 'Cari Kata Bareng Pipit', en: 'Word Search with Pipit' }, subjudul: { id: '15 tema: buah, hewan, kendaraan, budaya, dan lainnya', en: '15 themes: fruits, animals, vehicles, culture and more' }, lini: 'anak', usia: '6–10', bingkai: 'biasa', kataKunci: 'KATA', tokohCover: 'pipit_mencari', palet: { id: 'mint' } },
      halaman: ['buah', 'hewan', 'kendaraan', 'sekolah', 'makanan', 'kos', 'profesi', 'alam', 'mainan', 'satwa_id', 'budaya', 'tempat', 'warna', 'keluarga', 'tubuh']
        .map((t, i) => ({ mesin: 'carikata', opsi: { tema: t, tingkat: i < 5 ? 'mudah' : i < 10 ? 'sedang' : 'sulit' } })).concat([{ mesin: 'sertifikat', opsi: {} }])
    },
    hemat_30: {
      nama: 'Tantangan Hemat 30 Hari (dewasa)',
      paket: { judul: { id: 'Tantangan Hemat 30 Hari', en: '30-Day Savings Challenge' }, subjudul: { id: 'Bertahan sampai gajian, bareng Dodo dan Pak RT', en: 'Survive till payday with Dodo and Pak RT' }, lini: 'dewasa', usia: '', bingkai: 'biasa', kataKunci: 'HEMAT', tokohCover: 'dodo_receh', palet: { id: 'mint' } },
      halaman: [
        { mesin: 'pelacak', opsi: { varian: 'hemat', hari: 30, pola: 'acak' } },
        { mesin: 'pelacak', opsi: { varian: 'hemat', hari: 30, pola: 'naik', kelipatan: 1 } },
        { mesin: 'pelacak', opsi: { varian: 'anggaran' } },
        { mesin: 'pelacak', opsi: { varian: 'kebiasaan' } },
        { mesin: 'carikata', opsi: { tema: 'hemat', tingkat: 'sedang' } },
        { mesin: 'sertifikat', opsi: {} }
      ]
    },
    discover_id: {
      nama: 'Discover Indonesia with Pipit (English)',
      paket: { judul: { id: 'Jelajah Indonesia Bersama Pipit', en: 'Discover Indonesia with Pipit' }, subjudul: { id: 'Satwa, budaya, makanan, dan tempat terkenal', en: 'Animals, culture, food and famous places of Indonesia' }, lini: 'anak', bahasa: 'en', kosakata: true, kertas: 'letter', usia: '5–10', bingkai: 'misi', kataKunci: 'INDONESIA', tokohCover: 'pipit_melambai', palet: { id: 'persik' } },
      halaman: [
        { mesin: 'carikata', opsi: { tema: 'satwa_id', tingkat: 'mudah' } },
        { mesin: 'labirin', opsi: { tingkat: 'mudah', bentuk: 'kotak', cerita: 7 } },
        { mesin: 'menebalkan', opsi: { isi: 'kata', tema: 'satwa_id' } },
        { mesin: 'pasangkan', opsi: { sumber: 'tema', tema: 'budaya', jumlah: 5 } },
        { mesin: 'carikata', opsi: { tema: 'budaya', tingkat: 'sedang' } },
        { mesin: 'bingo', opsi: { tema: 'budaya', tema2: 'wisata_id', ukuran: 4 } },
        { mesin: 'carikata', opsi: { tema: 'makanan', tingkat: 'sedang' } },
        { mesin: 'uang', opsi: { format: 'kembalian', tingkat: 'mudah', tema: 'makanan' } },
        { mesin: 'carikata', opsi: { tema: 'wisata_id', tingkat: 'sedang' } },
        { mesin: 'menebalkan', opsi: { isi: 'kata', tema: 'wisata_id' } },
        { mesin: 'labirin', opsi: { tingkat: 'sedang', bentuk: 'bintang', cerita: 6 } },
        { mesin: 'mewarnai', opsi: { pola: 'ikon', tema: 'satwa_id', contoh: true } },
        { mesin: 'bingo', opsi: { tema: 'budaya', tema2: 'wisata_id', ukuran: 4, panggil: true } },
        { mesin: 'sertifikat', opsi: { judul: { id: 'Penjelajah Indonesia', en: 'Indonesia Explorer' } } }
      ]
    },
    gratis_discover: {
      nama: 'GRATIS · Discover Indonesia Mini Pack (English)',
      paket: { gratis: true, judul: { id: 'Jelajah Indonesia Mini', en: 'Discover Indonesia: Free Mini Pack' }, subjudul: { id: 'Sampel gratis', en: 'Free printable sampler with Indonesian words' }, lini: 'anak', bahasa: 'en', kosakata: true, kertas: 'letter', usia: '5–10', bingkai: 'misi', kataKunci: 'INDONESIA', tokohCover: 'pipit_melambai', palet: { id: 'persik' },
        lanjutan: { judul: { id: 'Jelajah Indonesia Bersama Pipit', en: 'Discover Indonesia with Pipit (full pack)' }, kataKunci: 'INDONESIA' } },
      halaman: [
        { mesin: 'carikata', opsi: { tema: 'makanan', tingkat: 'mudah' } },
        { mesin: 'labirin', opsi: { tingkat: 'mudah', bentuk: 'kotak', cerita: 6 } },
        { mesin: 'pasangkan', opsi: { sumber: 'tema', tema: 'satwa_id', jumlah: 5 } },
        { mesin: 'sertifikat', opsi: { judul: { id: 'Penjelajah Indonesia', en: 'Indonesia Explorer' } } }
      ]
    }
  };

  L.terapkanResep = function (kunci, bahasa) {
    const r = L.resep[kunci];
    const p = Object.assign(L.paketBaru(), JSON.parse(JSON.stringify(r.paket)));
    if (bahasa && !r.paket.bahasa) { p.bahasa = bahasa; p.kertas = bahasa === 'en' ? 'letter' : 'a4'; }
    p.halaman = JSON.parse(JSON.stringify(r.halaman));
    return p;
  };

  /* ---------- susunan halaman ---------- */
  L.susun = function (paket) {
    const isi = [];
    let misi = 0;
    paket.halaman.forEach((hal, i) => {
      const siap = L.siapkanHalaman(paket, hal, i);
      if (!siap) return;
      const jadiMisi = paket.bingkai === 'misi' && misiKelompok.has(siap.mesin.kelompok) && !(hal.opsi && hal.opsi.panggil);
      if (jadiMisi) misi++;
      isi.push({ jenis: 'isi', hal, siap, nomorMisi: jadiMisi ? misi : null });
    });
    // kunci: semua halaman isi yang punya solusi
    const berkunci = isi.filter(x => !x.siap.mesin.tanpaKunci && !(x.siap.mesin.tanpaKunciVarian && x.siap.mesin.tanpaKunciVarian(x.siap.opsi.varian)) && !(x.siap.mesin === L.mesin.bingo));
    const halKunci = [];
    for (let i = 0; i < berkunci.length; i += 2) halKunci.push({ jenis: 'kunci', daftar: berkunci.slice(i, i + 2) });
    const sertifikat = isi.filter(x => x.hal.mesin === 'sertifikat');
    const biasa = isi.filter(x => x.hal.mesin !== 'sertifikat');
    const semua = [{ jenis: 'cover' }, { jenis: 'petunjuk' }, ...biasa, ...sertifikat, ...halKunci, ...(paket.gratis ? [{ jenis: 'ajakan' }] : []), { jenis: 'lisensi' }];
    // area isi untuk kunci (sama dengan bingkai kepala)
    const K = L.ukuranKertas(paket);
    halKunci.forEach(hk => hk.daftar.forEach(d => {
      d.info = L.infoHalaman(paket, d.hal, d.siap, d.nomorMisi);
      d.area = { x: 12, y: 60, w: K.w - 24, h: K.h - 60 - 20 };
    }));
    return semua;
  };

  L.ringkasan = function (paket, semua) {
    const bhs = paket.bahasa === 'en' ? 'en' : 'id';
    const hitung = {};
    semua.filter(x => x.jenis === 'isi').forEach(x => { const n = L.tb(x.siap.mesin.namaIsi ? x.siap.mesin.namaIsi(x.siap.opsi) : x.siap.mesin.nama, bhs); hitung[n] = (hitung[n] || 0) + 1; });
    const daftar = Object.entries(hitung).map(([n, j]) => `${j} × ${n}`);
    if (semua.some(x => x.jenis === 'kunci')) daftar.push(L.byLia && L.byLia() ? (bhs === 'en' ? 'Answer key' : 'Kunci jawaban') : bhs === 'en' ? "Pak RT's answer key" : 'Kunci jawaban dari Pak RT');
    (paket.berkasTambahan || []).forEach(b => { const d = L.berkasInfo && L.berkasInfo[b]; if (d) daftar.push(L.tb(d.nama, bhs)); });
    return { jumlah: semua.length, daftar };
  };

  L.gambarSatu = function (ctx, paket, semua, i, ringkas, opsi) {
    const x = semua[i], total = semua.length;
    if (x.jenis === 'cover') L.gambarCover(ctx, paket, ringkas);
    else if (x.jenis === 'petunjuk') L.gambarPetunjuk(ctx, paket, ringkas, i + 1, total);
    else if (x.jenis === 'kunci') L.gambarKunci(ctx, paket, x.daftar, i + 1, total);
    else if (x.jenis === 'lisensi') L.gambarLisensi(ctx, paket, i + 1, total);
    else if (x.jenis === 'ajakan') halamanAjakan(ctx, paket, L.ukuranKertas(paket), ringkas);
    else L.gambarHalamanIsi(ctx, paket, x.hal, x.siap, i + 1, total, x.nomorMisi, opsi);
  };

  L.renderHalaman = function (paket, semua, i, pxPerMm, ringkas, opsi) {
    const K = L.ukuranKertas(paket);
    const palet = L.terapkanPalet(paket);
    const { c, ctx } = L.siapkanKanvas(K, pxPerMm);
    L.gambarSatu(ctx, paket, semua, i, ringkas || L.ringkasan(paket, semua), opsi);
    L.teksMikro(ctx, K);
    if (palet.abu) {
      const g = document.createElement('canvas'); g.width = c.width; g.height = c.height;
      const gc = g.getContext('2d'); gc.filter = 'grayscale(1) contrast(1.05)'; gc.drawImage(c, 0, 0);
      return g;
    }
    return c;
  };

  /* ---------- PDF ---------- */
  const jeda = () => new Promise(r => setTimeout(r, 0));
  L.buatPdf = async function (paket, opsi, progres) {
    const o = Object.assign({ dpi: 180, sampel: false, lisensiUntuk: '' }, opsi || {});
    L.lisensiUntuk = (o.lisensiUntuk || '').trim();
    const K = L.ukuranKertas(paket);
    const semua = L.susun(paket), ringkas = L.ringkasan(paket, semua);
    let indeks = semua.map((_, i) => i);
    if (o.sampel) {
      let isi = semua.map((x, i) => x.jenis === 'isi' && !['sertifikat', 'pelacak'].includes(x.hal.mesin) && !(x.hal.opsi && x.hal.opsi.panggil) ? i : -1).filter(i => i >= 0);
      if (!isi.length) isi = semua.map((x, i) => x.jenis === 'isi' && x.hal.mesin !== 'sertifikat' ? i : -1).filter(i => i >= 0);
      indeks = [0, ...isi.slice(0, 3)];
    }
    if (o.indeks) indeks = o.indeks(semua);
    const pdf = new jspdf.jsPDF({ unit: 'mm', format: [K.w, K.h], orientation: 'portrait', compress: true });
    const pxPerMm = o.dpi / 25.4;
    for (let n = 0; n < indeks.length; n++) {
      const c = L.renderHalaman(paket, semua, indeks[n], pxPerMm, ringkas);
      if (o.sampel && n > 0) cap(c, L.datar(L.t('sampel', paket.bahasa === 'dwi' ? 'id' : paket.bahasa), ''), pxPerMm);
      if (n) pdf.addPage([K.w, K.h], 'portrait');
      pdf.addImage(c.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, K.w, K.h, undefined, 'FAST');
      progres && progres((n + 1) / (indeks.length + (o.sampel ? 1 : 0)));
      await jeda();
    }
    if (o.sampel) {
      pdf.addPage([K.w, K.h], 'portrait');
      const { c, ctx } = L.siapkanKanvas(K, pxPerMm);
      halamanAjakan(ctx, paket, K, ringkas); L.teksMikro(ctx, K);
      pdf.addImage(c.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, K.w, K.h, undefined, 'FAST');
      progres && progres(1);
    }
    if (o.tambahan) await o.tambahan(pdf, K);
    const mk = KTT.merek;
    pdf.setProperties({ title: L.datar(L.tb(paket.judul, paket.bahasa === 'dwi' ? 'id' : paket.bahasa), ''), author: mk.kreator,
      subject: `© ${new Date().getFullYear()} ${mk.kreator} · ${mk.toko} · ${mk.akun}${L.lisensiUntuk ? ' · Lisensi: ' + L.lisensiUntuk : ''}`,
      keywords: `${mk.toko}, ${mk.akun}, Kos Tanggal Tua, ${mk.kreator}`, creator: `${mk.toko} (Kos Tanggal Tua Studio)` });
    L.lisensiUntuk = '';
    return pdf.output('blob');
  };

  function cap(c, teks, k) {
    const ctx = c.getContext('2d');
    ctx.save(); ctx.translate(c.width / 2, c.height / 2); ctx.rotate(-0.5);
    ctx.font = `${22 * k}px ${L.font.judul}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(232,69,90,0.13)'; ctx.fillText(teks, 0, 0); ctx.restore();
  }

  // kalimat arah tautan: link di bio, kata kunci komen opsional
  L.kalimatLink = function (paket, kk) {
    const akun = KTT.merek.akun;
    return kk ? { id: `Tautannya ada di bio Instagram ${akun}. Bisa juga komen ${kk}, nanti dikirim lewat DM.`, en: `The link is in the bio of ${akun} on Instagram, or comment ${kk} and we'll DM it to you.` }
      : { id: `Tautannya ada di bio Instagram ${akun}.`, en: `The link is in the bio of ${akun} on Instagram.` };
  };
  function halamanAjakan(ctx, paket, K, ringkas) {
    const bhs = paket.bahasa, W = K.w;
    ctx.fillStyle = L.warna.krem; ctx.fillRect(0, 0, W, K.h);
    if (L.byLia()) {
      L.kotakBulat(ctx, 9, 9, W - 18, K.h - 18, 2, null, L.warna.garis, 0.7);
      const lj = paket.lanjutan || {}, kk = (paket.gratis ? lj.kataKunci : '') || paket.kataKunci || '';
      L.tulis(ctx, L.tb(paket.gratis ? { id: 'Terima kasih sudah mengunduh', en: 'Thank you for downloading' } : { id: 'Suka sampelnya?', en: 'Enjoyed the sample?' }, bhs), W / 2, 34, { ukuran: 10, jenis: 'judul', rata: 'center', lebar: W - 40, ukuranEn: 6 });
      let y = 60;
      if (!paket.gratis) y += L.tulis(ctx, L.tb({ id: `Versi lengkapnya berisi ${ringkas.jumlah} halaman.`, en: `The full version has ${ringkas.jumlah} pages.` }, bhs), W / 2, y, { ukuran: 5, rata: 'center', lebar: W - 50, gaya: 'italic' }) + 5;
      if (paket.gratis && lj.judul) y += L.tulis(ctx, L.tb({ id: `Lanjutannya ada di "${lj.judul.id}".`, en: `There is more in "${lj.judul.en}".` }, bhs), W / 2, y, { ukuran: 5, rata: 'center', lebar: W - 50, gaya: 'italic' }) + 5;
      y += L.tulis(ctx, L.tb(L.kalimatLink(paket, kk), bhs), W / 2, y, { ukuran: 4.8, rata: 'center', lebar: W - 50, ukuranEn: 4 }) + 8;
      L.ornamen.garisHias(ctx, W / 2 - 30, W / 2 + 30, y);
      L.ornamen.ilustrasiAtauPemandangan(ctx, paket.ilustrasiCover || 'bylia_cover', 34, y + 10, W - 68, K.h - y - 70, (paket.seed || 1) + 9, 4);
      L.segelByLia(ctx, W - 40, K.h - 40, 15);
      return;
    }
    if (paket.gratis) {
      const lj = paket.lanjutan || {}, kkL = lj.kataKunci || paket.kataKunci || 'MISI';
      L.tulis(ctx, L.tb({ id: 'Suka lembar gratisnya?', en: 'Enjoyed this free pack?' }, bhs), W / 2, 36, { ukuran: 12, jenis: 'judul', rata: 'center', lebar: W - 30, ukuranEn: 7 });
      let y = 64;
      if (lj.judul) y += L.tulis(ctx, L.tb({ id: `Petualangan berlanjut di "${lj.judul.id}"!`, en: `The adventure continues in "${lj.judul.en}"!` }, bhs), W / 2, y, { ukuran: 6.4, rata: 'center', lebar: W - 50, ukuranEn: 5, jenis: 'judul' }) + 6;
      y += L.tulis(ctx, L.tb(L.kalimatLink(paket, kkL), bhs), W / 2, y, { ukuran: 6, rata: 'center', lebar: W - 50, ukuranEn: 5 }) + 8;
      L.kotakBulat(ctx, 30, y, W - 60, 30, 6, L.warna.sorot1, L.warna.garis, 0.6);
      L.tulis(ctx, L.tb({ id: 'Boleh dibagikan ke teman dan grup, asalkan berkasnya utuh dan kreditnya tidak dihapus. Terima kasih sudah ikut menyebarkan!', en: 'Feel free to share it with friends, as long as the file stays whole and the credits stay on. Thank you for spreading the word!' }, bhs), W / 2, y + 5, { ukuran: 4.8, rata: 'center', lebar: W - 72, ukuranEn: 4 });
      L.gambarPustaka(ctx, paket.lini === 'dewasa' ? 'dodo_jempol' : 'pipit_melambai', 30, y + 40, 70, 90, 'kiri');
      L.gambarPustaka(ctx, 'pakrt_menghakimi', W - 100, y + 60, 70, 70, 'kanan');
      L.stempel(ctx, W / 2, y + 100, 20, bhs);
      return;
    }
    L.tulis(ctx, L.tb({ id: 'Suka sampelnya?', en: 'Enjoyed the sample?' }, bhs), W / 2, 40, { ukuran: 12, jenis: 'judul', rata: 'center', lebar: W - 30, ukuranEn: 7 });
    L.tulis(ctx, L.tb({ id: `Versi lengkapnya berisi ${ringkas.jumlah} lembar, termasuk kunci jawaban dan sertifikat.`, en: `The full pack has ${ringkas.jumlah} pages, including the answer key and a certificate.` }, bhs), W / 2, 70, { ukuran: 6, rata: 'center', lebar: W - 50, ukuranEn: 5 });
    const kk = paket.kataKunci || 'MISI';
    L.tulis(ctx, L.tb(L.kalimatLink(paket, kk), bhs), W / 2, 95, { ukuran: 6, rata: 'center', lebar: W - 50, ukuranEn: 5 });
    L.gambarPustaka(ctx, 'pakrt_menghakimi', W / 2 - 40, 130, 80, 90);
    L.stempel(ctx, W - 50, 220, 20, bhs);
  }

  /* ---------- bahan promosi ---------- */
  function kanvasPx(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return { c, ctx: c.getContext('2d') }; }

  function tempelHalaman(ctx, img, x, y, w, sudut) {
    const h = w * img.height / img.width;
    ctx.save(); ctx.translate(x, y); ctx.rotate(sudut || 0);
    ctx.fillStyle = 'rgba(46,31,40,0.22)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 14, w, h);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 4; ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }

  L.bahanPromosi = async function (paket, progres) {
    L.terapkanPalet(paket);
    const semua = L.susun(paket), ringkas = L.ringkasan(paket, semua), bhs = paket.bahasa;
    const pxPerMm = 4.2;
    const halCover = L.renderHalaman(paket, semua, 0, pxPerMm, ringkas);
    let isiIdx = semua.map((x, i) => x.jenis === 'isi' && !['sertifikat', 'pelacak'].includes(x.hal.mesin) && !(x.hal.opsi && x.hal.opsi.panggil) ? i : -1).filter(i => i >= 0);
    if (!isiIdx.length) isiIdx = semua.map((x, i) => x.jenis === 'isi' ? i : -1).filter(i => i >= 0);
    const pilihan = [isiIdx[0], isiIdx[Math.floor(isiIdx.length / 2)], isiIdx[isiIdx.length - 1]].filter(i => i !== undefined);
    const halIsi = pilihan.map(i => L.renderHalaman(paket, semua, i, pxPerMm, ringkas));
    const berkas = {};
    const judul = L.datar(L.tb(paket.judul, bhs === 'dwi' ? 'id' : bhs), '');
    // cover 4:5 dengan tumpukan halaman
    {
      const { c, ctx } = kanvasPx(1080, 1350);
      ctx.fillStyle = L.warna.krem; ctx.fillRect(0, 0, 1080, 1350);
      if (halIsi[1]) tempelHalaman(ctx, halIsi[1], 700, 760, 520, 0.1);
      if (halIsi[0]) tempelHalaman(ctx, halIsi[0], 380, 760, 520, -0.09);
      tempelHalaman(ctx, halCover, 540, 720, 600, 0);
      pita(ctx, `${paket.gratis ? (bhs === 'en' ? 'FREE · ' : 'GRATIS · ') : ''}${ringkas.jumlah} ${L.datar(L.t('lembar', bhs === 'dwi' ? 'id' : bhs), '')} · PDF`, 540, 1240);
      ctx.font = `30px ${L.font.isi}`; ctx.fillStyle = L.warna.tinta; ctx.textAlign = 'center';
      ctx.fillText(L.byLia() ? `byLia · ${KTT.merek.akun}` : `${KTT.merek.toko} · ${KTT.kredit(false)} · ${KTT.merek.akun}`, 540, 1318);
      berkas['cover_4x5.png'] = c;
    }
    // thumbnail 1:1
    {
      const { c, ctx } = kanvasPx(1080, 1080);
      ctx.fillStyle = L.warna.aksen; ctx.fillRect(0, 0, 1080, 1080);
      if (halIsi[0]) tempelHalaman(ctx, halIsi[0], 760, 560, 470, 0.08);
      tempelHalaman(ctx, halCover, 420, 540, 560, -0.04);
      berkas['thumbnail_1x1.png'] = c;
    }
    // 3 slide pratinjau 4:5
    halIsi.forEach((h, i) => {
      const { c, ctx } = kanvasPx(1080, 1350);
      ctx.fillStyle = [L.warna.sorot1, L.warna.sorot2, L.warna.sorot3][i % 3]; ctx.fillRect(0, 0, 1080, 1350);
      ctx.font = `64px ${L.font.judul}`; ctx.textAlign = 'center'; ctx.fillStyle = L.warna.tinta;
      ctx.fillText(bhs === 'en' ? `Inside the pack (${i + 1}/3)` : `Intip isinya (${i + 1}/3)`, 540, 110);
      tempelHalaman(ctx, h, 540, 730, 820, 0);
      berkas[`pratinjau_${i + 1}.png`] = c;
    });
    // gambar tantangan (Threads): halaman teka-teki pertama, dipotong 4:5
    const idxTantangan = isiIdx.find(i => ['labirin', 'carikata'].includes(semua[i].hal.mesin));
    let tantangan = null;
    if (idxTantangan !== undefined) {
      const soal = L.renderHalaman(paket, semua, idxTantangan, pxPerMm, ringkas);
      const jawab = L.renderHalaman(paket, semua, idxTantangan, pxPerMm, ringkas, { kunci: true });
      const { c, ctx } = kanvasPx(1080, 1350);
      ctx.fillStyle = L.warna.krem; ctx.fillRect(0, 0, 1080, 1350);
      ctx.font = `68px ${L.font.judul}`; ctx.textAlign = 'center'; ctx.fillStyle = L.warna.tinta;
      ctx.fillText(bhs === 'en' ? 'Can you solve it?' : 'Bisa selesaikan?', 540, 100);
      ctx.font = `40px ${L.font.isi}`; ctx.fillText(bhs === 'en' ? 'Answer in the comments!' : 'Jawab di komentar!', 540, 156);
      tempelHalaman(ctx, soal, 540, 760, 780, 0);
      berkas['tantangan_4x5.png'] = c;
      tantangan = { soal, jawab };
    }
    berkas['deskripsi.txt'] = deskripsi(paket, ringkas, judul);
    Object.assign(berkas, L.captionPromosi(paket, ringkas, judul, !!tantangan));
    // paket berbahasa Inggris: pin Pinterest 2:3 dan teks etalase Gumroad/Etsy
    if (bhs === 'en') {
      const sub = L.datar(L.tb(paket.subjudul || { id: '', en: '' }, 'en'), '');
      const info = `${paket.usia ? 'Ages ' + paket.usia + ' · ' : ''}${ringkas.jumlah} printable pages`;
      const judulPin = (ctx, atas, bawah, warnaLatar) => {
        ctx.fillStyle = warnaLatar; ctx.fillRect(0, 0, 1000, 330);
        ctx.textAlign = 'center'; ctx.fillStyle = L.warna.tinta;
        let u = 74; ctx.font = `${u}px ${L.font.judul}`;
        const kata = atas.split(' '), baris = []; let b = '';
        kata.forEach(w => { const c = b ? b + ' ' + w : w; if (ctx.measureText(c).width > 900 && b) { baris.push(b); b = w; } else b = c; }); baris.push(b);
        baris.slice(0, 3).forEach((t, i) => ctx.fillText(t, 500, 100 + i * 82));
        ctx.font = `38px ${L.font.isi}`; ctx.fillText(bawah, 500, 100 + Math.min(3, baris.length) * 82 + 10);
      };
      { const { c, ctx } = kanvasPx(1000, 1500); ctx.fillStyle = L.warna.krem; ctx.fillRect(0, 0, 1000, 1500);
        judulPin(ctx, judul, info, L.warna.sorot1);
        if (halIsi[0]) tempelHalaman(ctx, halIsi[0], 690, 930, 520, 0.08);
        tempelHalaman(ctx, halCover, 400, 920, 620, -0.04);
        pita(ctx, paket.gratis ? 'FREE PRINTABLE' : 'PRINTABLE PDF', 500, 1400);
        berkas['pin_1_cover.png'] = c; }
      { const { c, ctx } = kanvasPx(1000, 1500); ctx.fillStyle = L.warna.krem; ctx.fillRect(0, 0, 1000, 1500);
        judulPin(ctx, "What's inside", paket.kosakata ? 'Indonesian words with English meanings' : sub, L.warna.sorot2);
        const hs = [halCover].concat(halIsi).slice(0, 4);
        hs.forEach((h, i) => tempelHalaman(ctx, h, 270 + (i % 2) * 460, 640 + Math.floor(i / 2) * 560, 400, (i % 2 ? 1 : -1) * 0.03));
        berkas['pin_2_isi.png'] = c; }
      if (halIsi[1]) { const { c, ctx } = kanvasPx(1000, 1500); ctx.fillStyle = L.warna.krem; ctx.fillRect(0, 0, 1000, 1500);
        judulPin(ctx, paket.kosakata ? 'Learn Indonesian words with Pipit' : 'Screen-free fun for kids', `${judul}`, L.warna.sorot3);
        tempelHalaman(ctx, halIsi[1], 500, 930, 820, 0);
        berkas['pin_3_halaman.png'] = c; }
      berkas['etalase_gumroad.txt'] = teksEtalase(paket, ringkas, judul, sub);
      berkas['pinterest.txt'] = teksPinterest(paket, ringkas, judul);
    }
    progres && progres(1);
    return { berkas, tantangan, judul, ringkas };
  };

  function teksEtalase(paket, ringkas, judul, sub) {
    const daftar = ringkas.daftar.map(d => '- ' + d).join('\n');
    const usia = paket.usia ? `Ages ${paket.usia}` : 'Kids';
    const kunci = paket.kosakata ? 'Indonesian Words for Kids' : 'Kids Activity Pack';
    const lisensi = paket.gratis
      ? 'Free to print and share, as long as the file stays whole and the credits stay on. Please do not sell it.'
      : 'Personal and family use; teachers may print for one class. Please do not resell or share the file. Ask about a classroom/school license.';
    return `TITLE (searchable)
${judul} | ${kunci} | Printable Worksheets ${usia} | ${paket.gratis ? 'Free Sample' : 'Instant Download PDF'}

SHORT SUMMARY
${sub}. ${ringkas.jumlah} printable pages starring Pipit and Pak RT the cat.

DESCRIPTION
${judul} is a printable activity pack for ${usia.toLowerCase()} starring Pipit, an Indonesian girl, and Pak RT, the very judgmental orange cat.${paket.kosakata ? '\nEvery word is in Indonesian with its English meaning, so children learn real Indonesian vocabulary (like bakso = meatballs) while they play. Perfect for Indonesian families abroad, homeschool country studies and culture classes.' : ''}

WHO IT'S FOR
- Parents who want screen-free, meaningful activities
- Homeschoolers studying countries and cultures${paket.kosakata ? '\n- Indonesian diaspora families keeping the language alive at home' : ''}
- Teachers (one class per purchase)

WHAT'S INSIDE (${ringkas.jumlah} pages)
${daftar}

HOW TO USE
Print at home on A4 or US Letter paper (both sizes included). One page a day works great. Answer key included.

LICENSE
${lisensi}

FAQ
Q: Which paper size? A: Both A4 and US Letter are included.
Q: Is it digital? A: Yes, a PDF download. Nothing is shipped.
Q: What age? A: ${usia}. Younger children may need a little help reading.

Made by ${KTT.merek.toko} (${KTT.kredit(true)}). Instagram: ${KTT.merek.akun}
`;
  }
  function teksPinterest(paket, ringkas, judul) {
    const k = paket.kosakata;
    const ide = [
      [`${judul} (printable)`, `${ringkas.jumlah} printable activity pages for kids starring Pipit. Instant PDF download.`],
      [k ? 'Indonesian words for kids: printable worksheets' : 'Screen-free printable activities for kids', k ? 'Learn Indonesian words like bakso, batik and komodo with English meanings. Word search, mazes and more.' : 'Mazes, word searches and puzzles to print at home.'],
      ['Country study: Indonesia for kids', 'Homeschool geography unit on Indonesia: animals, food, culture and famous places.'],
      ['Indonesian culture activities for kids', 'Batik, wayang, angklung and more in kid-friendly puzzles.'],
      ['Komodo, orangutan & more: animals of Indonesia', 'Printable word search and tracing pages about Indonesian animals.'],
      ['Indonesian food word search for kids', 'Nasi goreng, sate, bakso and klepon. A tasty printable puzzle.'],
      ['Rainy day printable pack', 'Keep kids busy with mazes, bingo and word searches. Print and play.'],
      ['Printable bingo game for kids', 'Picture bingo cards plus calling cards. Great for classrooms and family game night.'],
      ['Diaspora family activity: learn Indonesian', 'Help your kids connect with Indonesia through play. Printable PDF.'],
      ['Kids certificate + activity pack', 'Finish every mission and earn an Indonesia Explorer certificate!']
    ];
    const umum = [
      [`${judul} (printable)`, `${ringkas.jumlah} printable activity pages for kids starring Pipit. Instant PDF download.`],
      ['Screen-free printable activities for kids', 'Mazes, word searches and puzzles to print at home.'],
      ['Rainy day printable pack', 'Keep kids busy with fun pages. Print and play.'],
      ['Homeschool printable worksheets', 'Ready-to-print pages with an answer key and a certificate.'],
      ['Quiet time activities for kids', 'Calm, screen-free puzzles for afternoons and travel.'],
      ['Kids certificate + activity pack', 'Finish every mission and earn a certificate!']
    ];
    const daftarPin = k || /indonesia/i.test(judul) ? ide : umum;
    return daftarPin.map(([t, d], i) => `${i + 1}. ${t}\n   ${d}`).join('\n\n') + '\n\nTip: pin 1 image per day; link each pin to the product page.\n';
  }

  function pita(ctx, teks, x, y) {
    ctx.save(); ctx.font = `52px ${L.font.judul}`; const w = ctx.measureText(teks).width + 80;
    ctx.fillStyle = L.warna.aksen; ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 45, w, 90, 45); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(teks, x, y + 3); ctx.restore();
  }

  function deskripsi(paket, ringkas, judul) {
    const en = paket.bahasa === 'en';
    if (paket.deskripsi) {
      // deskripsi dari resep (produk umum & byLia)
      const d = L.tb(paket.deskripsi, en ? 'en' : 'id');
      const daftar = ringkas.daftar.map(x => '- ' + x).join('\n');
      const asal = L.byLia() ? (en ? `Designed by byLia (${KTT.merek.akun}).` : `Dirancang oleh byLia (${KTT.merek.akun}).`) : (en ? `By ${KTT.merek.toko} (${KTT.kredit(false)}).` : `Oleh ${KTT.merek.toko} (${KTT.kredit(false)}).`);
      return `${paket.gratis ? (en ? 'FREE · ' : 'GRATIS · ') : ''}${judul}\n\n${d}\n\n${en ? `What's inside (${ringkas.jumlah} pages):` : `Isi (${ringkas.jumlah} halaman):`}\n${daftar}\n\n${en ? `Format: PDF ${L.kertas[paket.kertas].nama}` : `Format: PDF ${L.kertas[paket.kertas].nama}`}${(paket.berkasTambahan || []).length ? (en ? ' + editable template files' : ' + berkas template yang bisa diedit') : ''}.\n${asal}\n${L.tb(L.kalimatLink(paket, ''), en ? 'en' : 'id')}\n`;
    }
    if (paket.gratis) {
      const lj = paket.lanjutan || {};
      return en
        ? `FREE · ${judul}\n\n${L.datar(L.tb(paket.subjudul || { id: '', en: '' }, 'en'), '')}\n\nInside (${ringkas.jumlah} printable pages):\n${ringkas.daftar.map(d => '- ' + d).join('\n')}\n\nFree to download and share, as long as the file stays whole and the credits stay on.\n${lj.judul ? `Loved it? The adventure continues in "${lj.judul.en}".\n` : ''}Starring the Kos Tanggal Tua characters by ${KTT.merek.toko} (${KTT.kredit(false)}).\n`
        : `GRATIS · ${judul}\n\n${L.datar(L.tb(paket.subjudul || { id: '', en: '' }, 'id'), '')}\n\nIsi (${ringkas.jumlah} lembar siap cetak):\n${ringkas.daftar.map(d => '- ' + d).join('\n')}\n\nGratis diunduh dan boleh dibagikan, asalkan berkasnya utuh dan kreditnya tidak dihapus.\n${lj.judul ? `Suka? Petualangannya berlanjut di "${lj.judul.id}" (tautannya ada di bio ${KTT.merek.akun}).\n` : ''}Bersama tokoh komik Kos Tanggal Tua oleh ${KTT.merek.toko} (${KTT.kredit(false)}).\n`;
    }
    const kertas = L.kertas[paket.kertas].nama;
    if (en) return `${judul}\n\n${L.datar(L.tb(paket.subjudul || { id: '', en: '' }, 'en'), '')}\n\nWhat's inside (${ringkas.jumlah} printable pages):\n${ringkas.daftar.map(d => '- ' + d).join('\n')}\n\nAges: ${paket.usia || 'all ages'}\nFormat: PDF, ${kertas}, print at home as many times as you like.\nStarring Pipit, Dodo and Pak RT from the Kos Tanggal Tua comic by ${KTT.merek.toko} (${KTT.kredit(false)}).\n\nFor personal and family use only.\n`;
    return `${judul}\n\n${L.datar(L.tb(paket.subjudul || { id: '', en: '' }, 'id'), '')}\n\nIsi paket (${ringkas.jumlah} lembar siap cetak):\n${ringkas.daftar.map(d => '- ' + d).join('\n')}\n\nUsia: ${paket.usia || 'semua umur'}\nFormat: PDF ${kertas}, bisa dicetak berulang kali di rumah.\nBersama Pipit, Dodo, dan Pak RT dari komik Kos Tanggal Tua oleh ${KTT.merek.toko} (${KTT.kredit(false)}).\n\n${L.tb(L.kalimatLink(paket, ''), 'id')}\nUntuk pemakaian pribadi dan keluarga.\n`;
  }

  /* ---------- video tantangan 9:16 (memakai mesin ekspor Reel) ---------- */
  L.modelVideoTantangan = function (paket, tantangan) {
    const bhs = paket.bahasa, R = KTT.reelGaya;
    const tSoal = 9, tJawab = 3.5, tCta = 2.5;
    return {
      durasi: tSoal + tJawab + tCta,
      gambar(ctx, model, t) {
        ctx.save();
        ctx.fillStyle = R.pita; ctx.fillRect(0, 0, R.W, R.H);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `70px ${L.font.judul}`; ctx.lineWidth = 10; ctx.strokeStyle = L.warna.garis; ctx.lineJoin = 'round';
        const atas = t < tSoal ? (bhs === 'en' ? 'Can you solve it?' : 'Bisa selesaikan?') : t < tSoal + tJawab ? (bhs === 'en' ? 'The answer!' : 'Jawabannya!') : (() => { const n = L.namaLini(paket); return typeof n === 'string' ? n : n.id; })();
        ctx.strokeText(atas, R.W / 2, 160); ctx.fillStyle = L.warna.kuning; ctx.fillText(atas, R.W / 2, 160);
        const img = t < tSoal ? tantangan.soal : tantangan.jawab;
        if (t < tSoal + tJawab) {
          const w = 960, h = w * img.height / img.width, y = 300;
          const pop = t >= tSoal ? Math.min(1, (t - tSoal) / 0.25) : 1;
          ctx.save(); ctx.translate(R.W / 2, y + h / 2); const s = 0.9 + 0.1 * pop; ctx.scale(s, s);
          ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 6; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.restore();
          if (t < tSoal) {
            const sisa = Math.ceil(tSoal - t), p = (tSoal - t) / tSoal;
            ctx.fillStyle = '#FFFFFF22'; ctx.fillRect(60, 1700, R.W - 120, 26);
            ctx.fillStyle = L.warna.kuning; ctx.fillRect(60, 1700, (R.W - 120) * p, 26);
            ctx.font = `96px ${L.font.judul}`; ctx.fillStyle = '#FFFFFF'; ctx.fillText(String(sisa), R.W / 2, 1630);
          }
        } else {
          ctx.fillStyle = L.warna.krem; ctx.fillRect(80, 420, R.W - 160, 1000);
          ctx.fillStyle = L.warna.tinta; ctx.font = `64px ${L.font.judul}`;
          ctx.fillText(bhs === 'en' ? 'Want the full pack?' : 'Mau paket lengkapnya?', R.W / 2, 600);
          ctx.font = `110px ${L.font.judul}`; ctx.fillStyle = L.warna.aksen; ctx.fillText(bhs === 'en' ? 'LINK IN BIO' : 'LINK DI BIO', R.W / 2, 800);
          if (paket.kataKunci) { ctx.font = `48px ${L.font.isi}`; ctx.fillStyle = L.warna.tinta; ctx.fillText(bhs === 'en' ? `or comment ${paket.kataKunci}` : `atau komen ${paket.kataKunci}`, R.W / 2, 930); }
          ctx.font = `44px ${L.font.isi}`; ctx.fillStyle = L.warna.tinta; ctx.fillText(KTT.merek.akun, R.W / 2, 1100);
          ctx.font = `36px ${L.font.isi}`; ctx.fillStyle = L.warna.aksen; ctx.fillText(`${KTT.merek.toko} · ${KTT.kredit(false)}`, R.W / 2, 1170);
        }
        ctx.restore();
      }
    };
  };
})();
