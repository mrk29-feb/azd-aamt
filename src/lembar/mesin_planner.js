/* Mesin planner: tabel, daftar cek, pelacak, lembar isian, panduan, kalender, planner mingguan/harian,
   hitung PPh 21 setahun, dan tantangan celengan. Isi diambil dari data/preset_lembar.js. */
window.KTT = window.KTT || {};
(function () {
  const L = KTT.L;
  L.mesin = L.mesin || {};
  const t = (id, en) => ({ id, en: en || id });
  const bh = (o, bhs) => L.tb(o, bhs);
  const datar = (o, bhs) => { const v = L.tb(o, bhs); return typeof v === 'string' ? v : v.id; };
  L.rupiah = n => 'Rp' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  L.rupiahPendek = n => n >= 1e6 && n % 1e6 === 0 ? `${n / 1e6}jt` : n >= 1e3 && n % 1e3 === 0 ? `${n / 1e3}rb` : L.rupiah(n);

  /* ---------- primitif bersama ---------- */
  const garisTipis = (ctx, x1, y1, x2, y2, warna, tebal, putus) => {
    ctx.save(); ctx.strokeStyle = warna || L.warna.abu; ctx.lineWidth = tebal || 0.3; if (putus) ctx.setLineDash(putus);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
  };
  L.kotakCek = function (ctx, x, y, s, bulat) {
    ctx.save(); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.4; ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); if (bulat) ctx.arc(x + s / 2, y + s / 2, s / 2, 0, Math.PI * 2); else ctx.roundRect(x, y, s, s, s * 0.22);
    ctx.fill(); ctx.stroke(); ctx.restore();
  };
  L.bintangGaris = function (ctx, cx, cy, r) {
    ctx.save(); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.35; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; i ? ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    ctx.closePath(); ctx.stroke(); ctx.restore();
  };
  // tulis satu baris pas di lebar (mengecil bila perlu); teks boleh {id,en}
  L.tulisPas = function (ctx, teks, x, y, lebar, ukuran, opsi) {
    const o = Object.assign({ jenis: 'isi', warna: L.warna.tinta, rata: 'left', min: 2.4 }, opsi || {});
    const v = typeof teks === 'string' ? teks : teks.id;
    ctx.save(); let u = ukuran; ctx.font = L.fontPx(u, o.jenis, o.gaya);
    while (ctx.measureText(v).width > lebar && u > o.min) { u -= 0.2; ctx.font = L.fontPx(u, o.jenis, o.gaya); }
    ctx.fillStyle = o.warna; ctx.textAlign = o.rata; ctx.textBaseline = 'middle';
    const x0 = o.rata === 'center' ? x + lebar / 2 : o.rata === 'right' ? x + lebar : x;
    ctx.fillText(v, x0, y);
    if (typeof teks !== 'string' && teks.en && teks.en !== teks.id) {
      ctx.font = L.fontPx(u * 0.72, 'isi'); ctx.fillStyle = L.profilAktif.abuTeks; ctx.fillText(teks.en, x0, y + u * 0.85);
    }
    ctx.restore(); return u;
  };
  // baris isian berlabel di atas tabel/halaman: "Label: ______"
  function isianAtas(ctx, area, daftar, bhs) {
    if (!daftar || !daftar.length) return 0;
    const n = daftar.length, w = area.w / n;
    daftar.forEach((lab, i) => {
      const x = area.x + i * w;
      ctx.save(); ctx.font = L.fontPx(3.8, 'judul'); ctx.fillStyle = L.warna.aksen; ctx.textBaseline = 'alphabetic';
      const s = datar(lab, bhs) + ':'; ctx.fillText(s, x, area.y + 5); const lw = ctx.measureText(s).width; ctx.restore();
      garisTipis(ctx, x + lw + 2, area.y + 5.6, x + w - 4, area.y + 5.6, L.warna.garis, 0.3);
    });
    return 10;
  }
  const latarBaris = (ctx, x, y, w, h, i) => { if (i % 2 === 1) { ctx.save(); ctx.fillStyle = L.warna.muda; ctx.fillRect(x, y, w, h); ctx.restore(); } };

  /* ======================= TABEL ======================= */
  function gambarTabel(ctx, area, d, og, konteks, opsi) {
    const bhs = konteks.bahasa, P = L.ambilPreset('presetTabel', opsi.preset);
    let y = area.y + isianAtas(ctx, area, P.atas, bhs);
    const kol = P.kolom, jum = kol.reduce((a, k) => a + k[1], 0);
    const xs = [area.x]; kol.forEach(k => xs.push(xs[xs.length - 1] + area.w * k[1] / jum));
    const hKepala = bhs === 'dwi' ? 10 : 8;
    const baris = Number(opsi.baris) || P.baris || 15;
    const hTotal = P.total ? 8 : 0;
    const hBaris = Math.min(13 * (P.tinggi || 1) * (P.tinggi > 1 ? 1.5 : 1), (area.y + area.h - y - hKepala - hTotal - 2) / baris);
    // kepala tabel
    L.kotakBulat(ctx, area.x, y, area.w, hKepala, 2, L.warna.aksen, null);
    kol.forEach((k, i) => {
      const lab = bh(k[0], bhs);
      if (!(typeof lab === 'string' ? lab : lab.id)) return;
      L.tulisPas(ctx, lab, xs[i] + 1.5, y + (bhs === 'dwi' ? 3.6 : hKepala / 2), xs[i + 1] - xs[i] - 3, 3.6, { jenis: 'judul', warna: '#FFFFFF', rata: (k[2] && k[2].rata === 'kanan') ? 'right' : (k[2] && (k[2].cek || k[2].bintang)) ? 'center' : 'left' });
    });
    y += hKepala;
    const isiAwal = P.isiAwal === 'bulan' ? L.namaBulan[bhs === 'en' ? 'en' : 'id'].map(b => b) : (P.isiAwal || []).map(v => datar(v, bhs));
    for (let r = 0; r < baris; r++) {
      const yy = y + r * hBaris;
      latarBaris(ctx, area.x, yy, area.w, hBaris, r);
      garisTipis(ctx, area.x, yy + hBaris, area.x + area.w, yy + hBaris, L.warna.abu, 0.3);
      kol.forEach((k, i) => {
        const o = k[2] || {}, x0 = xs[i], x1 = xs[i + 1];
        if (o.cek) L.kotakCek(ctx, (x0 + x1) / 2 - 1.8, yy + hBaris / 2 - 1.8, 3.6);
        if (o.bintang) for (let s = 0; s < 5; s++) L.bintangGaris(ctx, x0 + (x1 - x0) * (s + 0.5) / 5, yy + hBaris / 2, Math.min(1.6, (x1 - x0) / 12));
        if (o.uang && hBaris > 5) { ctx.save(); ctx.font = L.fontPx(2.4, 'isi'); ctx.fillStyle = L.warna.abu; ctx.textBaseline = 'middle'; ctx.fillText('Rp', x0 + 1.2, yy + hBaris / 2); ctx.restore(); }
      });
      if (P.nomor) L.tulisPas(ctx, String(r + 1), xs[0] + 1, yy + hBaris / 2, xs[1] - xs[0] - 2, 3.2, { rata: 'center', warna: L.profilAktif.abuTeks });
      else if (isiAwal[r]) L.tulisPas(ctx, isiAwal[r], xs[0] + 1.5, yy + hBaris / 2, xs[1] - xs[0] - 3, 3.6);
    }
    // garis kolom
    xs.slice(1, -1).forEach(x => garisTipis(ctx, x, y, x, y + baris * hBaris, L.warna.abu, 0.25));
    L.kotakBulat(ctx, area.x, y - hKepala, area.w, hKepala + baris * hBaris, 2, null, L.warna.garis, 0.5);
    if (P.total) {
      const yt = y + baris * hBaris + 1.5;
      L.kotakBulat(ctx, area.x, yt, area.w, 7, 2, L.warna.sorot1, L.warna.garis, 0.4);
      L.tulisPas(ctx, bh(t('Total', 'Total'), bhs === 'dwi' ? 'id' : bhs), xs[0] + 2, yt + 3.5, xs[1] - xs[0] - 4, 3.8, { jenis: 'judul' });
      xs.slice(1, -1).forEach(x => garisTipis(ctx, x, yt, x, yt + 7, L.warna.abu, 0.25));
    }
  }
  L.mesin.tabel = {
    namaIsi: opsi => L.ambilPreset('presetTabel', opsi.preset).nama,
    nama: t('Tabel / pencatat', 'Table / log'), kelompok: 'planner', tanpaKunci: true, tokoh: 'tata_catatan',
    opsiBawaan: { preset: 'anggaran_gajian', baris: '' },
    opsiUI: [{ kunci: 'preset', label: 'Jenis tabel', jenis: 'pilih', pilihan: L.pilihanPreset('presetTabel') }, { kunci: 'baris', label: 'Jumlah baris (kosong = bawaan)', jenis: 'angka' }],
    judul: (opsi, bhs) => bh(L.ambilPreset('presetTabel', opsi.preset).judul, bhs),
    instruksi: (opsi, bhs) => bh(L.ambilPreset('presetTabel', opsi.preset).instruksi, bhs),
    buat: () => ({}), gambar: gambarTabel, ringkas: opsi => opsi.preset
  };

  /* ======================= DAFTAR CEK ======================= */
  function gambarCek(ctx, area, d, og, konteks, opsi) {
    const bhs = konteks.bahasa, P = L.ambilPreset('presetCek', opsi.preset);
    const bagian = P.bagian;
    const nItem = bagian.reduce((a, b) => a + b[1].length, 0) + bagian.length * 1.6;
    const dua = nItem > 30;
    const kolW = dua ? (area.w - 8) / 2 : area.w;
    const unit = Math.min(10, (area.h - 4) / (dua ? Math.ceil(nItem / 2) + 1 : nItem));
    let x = area.x, y = area.y, kolom = 0;
    const batasY = area.y + area.h;
    bagian.forEach(([judul, item]) => {
      const butuh = unit * 1.6 + unit * Math.min(2, item.length);
      if (dua && kolom === 0 && y + butuh > batasY) { kolom = 1; x = area.x + kolW + 8; y = area.y; }
      L.kotakBulat(ctx, x, y + unit * 0.2, kolW, unit * 1.2, 2, L.warna.sorot1, null);
      L.tulisPas(ctx, bh(judul, bhs), x + 3, y + unit * 0.8, kolW - 6, Math.min(4.6, unit * 0.55), { jenis: 'judul' });
      y += unit * 1.6;
      item.forEach(it => {
        if (dua && kolom === 0 && y + unit > batasY) { kolom = 1; x = area.x + kolW + 8; y = area.y; }
        const s = Math.min(4, unit * 0.5);
        L.kotakCek(ctx, x + 1.5, y + (unit - s) / 2, s);
        L.tulisPas(ctx, datar(it, bhs), x + s + 4, y + unit / 2, kolW - s - 6, Math.min(4.2, unit * 0.5));
        garisTipis(ctx, x + s + 4, y + unit - 0.4, x + kolW, y + unit - 0.4, L.warna.abuMuda, 0.25);
        y += unit;
      });
      y += unit * 0.3;
    });
  }
  L.mesin.daftar_cek = {
    namaIsi: opsi => L.ambilPreset('presetCek', opsi.preset).nama,
    nama: t('Daftar cek', 'Checklist'), kelompok: 'planner', tanpaKunci: true, tokoh: 'tata_catatan',
    opsiBawaan: { preset: 'dokumen_spt' },
    opsiUI: [{ kunci: 'preset', label: 'Daftar', jenis: 'pilih', pilihan: L.pilihanPreset('presetCek') }],
    judul: (opsi, bhs) => bh(L.ambilPreset('presetCek', opsi.preset).judul, bhs),
    instruksi: (opsi, bhs) => bh(L.ambilPreset('presetCek', opsi.preset).instruksi, bhs),
    buat: () => ({}), gambar: gambarCek, ringkas: opsi => opsi.preset
  };

  /* ======================= PELACAK GRID ======================= */
  function gambarPelacak(ctx, area, d, og, konteks, opsi) {
    const bhs = konteks.bahasa, P = L.ambilPreset('presetPelacak', opsi.preset);
    let y = area.y + isianAtas(ctx, area, P.atas, bhs);
    const sisaH = area.y + area.h - y - (P.catatan ? 16 : 2);
    if (P.jenis === 'angka') {
      const n = P.jumlah, kol = P.kolom, bar = Math.ceil(n / kol);
      const w = area.w / kol, h = Math.min(w * 1.05, sisaH / bar);
      for (let i = 0; i < n; i++) {
        const x = area.x + (i % kol) * w, yy = y + Math.floor(i / kol) * h;
        L.kotakBulat(ctx, x + 1.2, yy + 1.2, w - 2.4, h - 2.4, 3, i % 2 ? L.warna.muda : '#FFFFFF', L.warna.garis, 0.45);
        L.tulisPas(ctx, `${datar(P.labelSel, bhs)} ${i + 1}`, x + 3.5, yy + 5.6, w - 7, 3.6, { jenis: 'judul', warna: L.warna.aksen });
        if (P.tanggal) garisTipis(ctx, x + 4, yy + h - 5, x + w - 4, yy + h - 5, L.warna.abu, 0.3, [0.8, 0.8]);
        if (P.isian) { garisTipis(ctx, x + 4, yy + h - 6, x + w - 14, yy + h - 6, L.warna.abu, 0.3); L.tulisPas(ctx, datar(P.isian, bhs), x + w - 13, yy + h - 7, 10, 2.8, { warna: L.profilAktif.abuTeks }); }
      }
      y += bar * h;
    } else if (P.jenis === 'matriks') {
      const hari = P.hari, label = P.label, lw = Math.min(46, area.w * 0.3);
      const cw = (area.w - lw) / hari, hKep = 7, rh = Math.min(10, (sisaH - hKep) / label.length);
      L.kotakBulat(ctx, area.x, y, area.w, hKep, 2, L.warna.aksen, null);
      L.tulisPas(ctx, P.labelKolom ? bh(P.labelKolom, bhs === 'dwi' ? 'id' : bhs) : bh(t('Hari', 'Day'), bhs === 'dwi' ? 'id' : bhs), area.x + 2, y + hKep / 2, lw - 4, 3.4, { jenis: 'judul', warna: '#FFFFFF' });
      for (let c = 0; c < hari; c++) L.tulisPas(ctx, String(P.mulai + c), area.x + lw + c * cw, y + hKep / 2, cw, Math.min(3.2, cw * 0.55), { rata: 'center', warna: '#FFFFFF', jenis: 'judul' });
      y += hKep;
      label.forEach((lab, r) => {
        const yy = y + r * rh;
        latarBaris(ctx, area.x, yy, area.w, rh, r);
        const v = datar(lab, bhs);
        if (v) L.tulisPas(ctx, v, area.x + 2, yy + rh / 2, lw - 4, Math.min(3.8, rh * 0.42));
        else garisTipis(ctx, area.x + 2, yy + rh - 2, area.x + lw - 3, yy + rh - 2, L.warna.abu, 0.3, [0.8, 0.8]);
        for (let c = 0; c < hari; c++) L.kotakCek(ctx, area.x + lw + c * cw + cw / 2 - Math.min(cw, rh) * 0.28, yy + rh / 2 - Math.min(cw, rh) * 0.28, Math.min(cw, rh) * 0.56, true);
        garisTipis(ctx, area.x, yy + rh, area.x + area.w, yy + rh, L.warna.abuMuda, 0.25);
      });
      L.kotakBulat(ctx, area.x, y - hKep, area.w, hKep + label.length * rh, 2, null, L.warna.garis, 0.45);
      garisTipis(ctx, area.x + lw, y, area.x + lw, y + label.length * rh, L.warna.abu, 0.3);
      y += label.length * rh;
    } else if (P.jenis === 'buku') {
      const n = P.jumlah, kol = P.kolom, rak = Math.ceil(n / kol);
      const hRak = Math.min(58, sisaH / rak), rng = L.rng(n * 31 + 7);
      for (let r = 0; r < rak; r++) {
        const alas = y + (r + 1) * hRak - 4;
        let x = area.x + 4;
        for (let i = 0; i < kol && r * kol + i < n; i++) {
          const w = (area.w - 8) / kol * (0.78 + rng() * 0.18), h = hRak * (0.62 + rng() * 0.26);
          L.kotakBulat(ctx, x, alas - h, w, h, 1.2, [L.warna.sorot1, L.warna.sorot2, L.warna.sorot3, '#FFFFFF'][i % 4], L.warna.garis, 0.4);
          garisTipis(ctx, x + 1, alas - h + 4, x + w - 1, alas - h + 4, L.warna.garis, 0.25);
          garisTipis(ctx, x + 1, alas - 5, x + w - 1, alas - 5, L.warna.garis, 0.25);
          L.tulisPas(ctx, String(r * kol + i + 1), x, alas - 2.6, w, 2.6, { rata: 'center', warna: L.profilAktif.abuTeks });
          x += (area.w - 8) / kol;
        }
        ctx.save(); ctx.fillStyle = L.warna.garis; ctx.fillRect(area.x, alas, area.w, 1.4); ctx.restore();
      }
      y += rak * hRak;
    }
    if (P.catatan) {
      L.tulis(ctx, bh(P.catatan, bhs), area.x, y + 4, { ukuran: 4, jenis: 'judul', warna: L.warna.aksen, ukuranEn: 3 });
      garisTipis(ctx, area.x, y + 13, area.x + area.w, y + 13, L.warna.garis, 0.3);
    }
  }
  L.mesin.pelacak_grid = {
    namaIsi: opsi => L.ambilPreset('presetPelacak', opsi.preset).nama,
    nama: t('Pelacak (grid)', 'Tracker grid'), kelompok: 'planner', tanpaKunci: true, tokoh: 'dodo_jempol',
    opsiBawaan: { preset: 'tanpa_jajan_30' },
    opsiUI: [{ kunci: 'preset', label: 'Jenis pelacak', jenis: 'pilih', pilihan: L.pilihanPreset('presetPelacak') }],
    judul: (opsi, bhs) => bh(L.ambilPreset('presetPelacak', opsi.preset).judul, bhs),
    instruksi: (opsi, bhs) => bh(L.ambilPreset('presetPelacak', opsi.preset).instruksi, bhs),
    buat: () => ({}), gambar: gambarPelacak, ringkas: opsi => opsi.preset
  };

  /* ======================= LEMBAR ISIAN ======================= */
  function gambarIsian(ctx, area, d, og, konteks, opsi) {
    const bhs = konteks.bahasa, P = L.ambilPreset('presetIsian', opsi.preset);
    const unitBidang = b => (b[1] === 'pendek' || b[1] === 'bintang' || b[1] === 'skala') ? 1.6 : b[1] === 'kotak3' ? 3 : 1.3 + (b[2] || 1);
    const total = P.bidang.reduce((a, b) => a + unitBidang(b), 0);
    const u = Math.min(9.5, area.h / total);
    let y = area.y;
    P.bidang.forEach(b => {
      const [lab, jenis, n] = b;
      const labT = bh(lab, bhs);
      if (jenis === 'pendek' || jenis === 'bintang' || jenis === 'skala') {
        ctx.save(); ctx.font = L.fontPx(Math.min(4.4, u * 0.5), 'judul'); const lw = ctx.measureText(datar(lab, bhs) + ' ').width; ctx.restore();
        L.tulisPas(ctx, datar(lab, bhs), area.x, y + u * 0.8, Math.min(lw, area.w * 0.5), Math.min(4.4, u * 0.5), { jenis: 'judul', warna: L.warna.aksen });
        const x0 = area.x + Math.min(lw, area.w * 0.5) + 3;
        if (jenis === 'pendek') garisTipis(ctx, x0, y + u * 1.1, area.x + area.w, y + u * 1.1, L.warna.garis, 0.3);
        if (jenis === 'bintang') for (let s = 0; s < 5; s++) L.bintangGaris(ctx, x0 + 3 + s * 8, y + u * 0.8, 2.8);
        if (jenis === 'skala') for (let s = 0; s < 5; s++) { L.kotakCek(ctx, x0 + s * 11, y + u * 0.8 - 3, 6, true); L.tulisPas(ctx, String(s + 1), x0 + s * 11, y + u * 0.8, 6, 2.6, { rata: 'center', warna: L.profilAktif.abuTeks }); }
        y += u * 1.6; return;
      }
      y += L.tulis(ctx, labT, area.x, y + u * 0.3, { ukuran: Math.min(4.4, u * 0.5), jenis: 'judul', warna: L.warna.aksen, lebar: area.w, ukuranEn: 3 }) + u * 0.25;
      if (jenis === 'garis' || jenis === 'daftar') {
        for (let i = 0; i < n; i++) {
          const yy = y + (i + 1) * u;
          if (jenis === 'daftar') L.tulisPas(ctx, `${i + 1}.`, area.x, yy - u * 0.35, 6, 3.6, { warna: L.profilAktif.abuTeks });
          garisTipis(ctx, area.x + (jenis === 'daftar' ? 7 : 0), yy, area.x + area.w, yy, L.warna.abu, 0.3);
        }
        y += n * u + u * 0.3;
      } else if (jenis === 'kotak') {
        L.kotakBulat(ctx, area.x, y + 1, area.w, n * u, 3, L.warna.muda, L.warna.garis, 0.4);
        y += n * u + u * 0.5;
      } else if (jenis === 'kotak3') {
        const bag = datar(lab, bhs).split('·').map(s => s.trim()), w = (area.w - 8) / 3;
        bag.forEach((bg, i) => { L.kotakBulat(ctx, area.x + i * (w + 4), y + 1, w, u * 1.8, 3, L.warna.muda, L.warna.garis, 0.4); L.tulisPas(ctx, bg, area.x + i * (w + 4) + 2, y + 4, w - 4, 3, { warna: L.profilAktif.abuTeks }); });
        y += u * 2.4;
      }
    });
  }
  L.mesin.lembar_isian = {
    namaIsi: opsi => L.ambilPreset('presetIsian', opsi.preset).nama,
    nama: t('Lembar isian', 'Fill-in page'), kelompok: 'planner', tanpaKunci: true, tokoh: 'tata_catatan',
    opsiBawaan: { preset: 'resolusi' },
    opsiUI: [{ kunci: 'preset', label: 'Jenis lembar', jenis: 'pilih', pilihan: L.pilihanPreset('presetIsian') }],
    judul: (opsi, bhs) => bh(L.ambilPreset('presetIsian', opsi.preset).judul, bhs),
    instruksi: (opsi, bhs) => bh(L.ambilPreset('presetIsian', opsi.preset).instruksi, bhs),
    buat: () => ({}), gambar: gambarIsian, ringkas: opsi => opsi.preset
  };

  /* ======================= PANDUAN TEKS ======================= */
  function gambarPanduan(ctx, area, d, og, konteks, opsi) {
    const bhs = konteks.bahasa === 'en' ? 'en' : 'id', P = L.ambilPreset('presetPanduan', opsi.preset);
    let y = area.y, uk = 5.4;
    // perkiraan tinggi; kecilkan huruf bila tidak muat
    const ukur = u => {
      let h = 0;
      P.blok.forEach(([j, isi]) => {
        if (j === 'h') h += u * 1.8;
        else if (j === 'p') h += L.ukurTeks(ctx, L.tb(isi, bhs), { ukuran: u, lebar: area.w }).h + u * 0.8;
        else if (j === 'l') isi.forEach(it => { h += L.ukurTeks(ctx, L.tb(it, bhs), { ukuran: u, lebar: area.w - 8 }).h + u * 0.35; });
        else if (j === 'k') h += L.ukurTeks(ctx, L.tb(isi, bhs), { ukuran: u * 0.92, lebar: area.w - 10 }).h + u * 2.2;
      });
      return h;
    };
    while (ukur(uk) > area.h && uk > 3.2) uk -= 0.15;
    P.blok.forEach(([j, isi]) => {
      if (j === 'h') { y += uk * 0.4; L.tulis(ctx, L.tb(isi, bhs), area.x, y, { ukuran: uk * 1.12, jenis: 'judul', warna: L.warna.aksen }); y += uk * 1.4; }
      else if (j === 'p') y += L.tulis(ctx, L.tb(isi, bhs), area.x, y, { ukuran: uk, lebar: area.w }) + uk * 0.8;
      else if (j === 'l') isi.forEach((it, i) => {
        ctx.save(); ctx.fillStyle = L.warna.aksen; ctx.beginPath(); ctx.arc(area.x + 2.2, y + uk * 0.55, uk * 0.42, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.font = L.fontPx(uk * 0.58, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), area.x + 2.2, y + uk * 0.6); ctx.restore();
        y += L.tulis(ctx, L.tb(it, bhs), area.x + 7, y, { ukuran: uk, lebar: area.w - 8 }) + uk * 0.35;
      });
      else if (j === 'k') {
        const h = L.ukurTeks(ctx, L.tb(isi, bhs), { ukuran: uk * 0.92, lebar: area.w - 10 }).h + uk * 1.4;
        L.kotakBulat(ctx, area.x, y + uk * 0.3, area.w, h, 3, L.warna.sorot1, L.warna.garis, 0.4);
        L.tulis(ctx, L.tb(isi, bhs), area.x + 5, y + uk * 0.3 + uk * 0.7, { ukuran: uk * 0.92, lebar: area.w - 10 });
        y += h + uk * 0.9;
      }
    });
  }
  L.mesin.teks_panduan = {
    namaIsi: opsi => L.ambilPreset('presetPanduan', opsi.preset).nama,
    nama: t('Halaman panduan', 'Guide page'), kelompok: 'planner', tanpaKunci: true, tokoh: 'tata_menjelaskan',
    opsiBawaan: { preset: 'spt_karyawan' },
    opsiUI: [{ kunci: 'preset', label: 'Panduan', jenis: 'pilih', pilihan: L.pilihanPreset('presetPanduan') }],
    judul: (opsi, bhs) => bh(L.ambilPreset('presetPanduan', opsi.preset).judul, bhs === 'dwi' ? 'id' : bhs),
    instruksi: (opsi, bhs) => bh(L.ambilPreset('presetPanduan', opsi.preset).instruksi, bhs === 'dwi' ? 'id' : bhs),
    buat: () => ({}), gambar: gambarPanduan, ringkas: opsi => opsi.preset
  };

  /* ======================= KALENDER ======================= */
  // libur nasional & cuti bersama 2027 (SKB 3 Menteri, 15 September 2026)
  L.libur = {
    2027: [
      ['2027-01-01', 'Tahun Baru Masehi', 'New Year\'s Day'], ['2027-01-05', 'Isra Mikraj', 'Isra Mi\'raj'], ['2027-02-05', 'Cuti bersama Imlek', 'Lunar New Year leave', 1],
      ['2027-02-06', 'Tahun Baru Imlek 2578', 'Lunar New Year'], ['2027-03-08', 'Hari Suci Nyepi', 'Nyepi'], ['2027-03-09', 'Cuti bersama Idulfitri', 'Eid leave', 1],
      ['2027-03-10', 'Idulfitri 1448 H', 'Eid al-Fitr'], ['2027-03-11', 'Idulfitri 1448 H', 'Eid al-Fitr'], ['2027-03-12', 'Cuti bersama Idulfitri', 'Eid leave', 1],
      ['2027-03-15', 'Cuti bersama Idulfitri', 'Eid leave', 1], ['2027-03-25', 'Cuti bersama Wafat Yesus Kristus', 'Good Friday leave', 1], ['2027-03-26', 'Wafat Yesus Kristus', 'Good Friday'],
      ['2027-03-28', 'Paskah', 'Easter Sunday'], ['2027-05-01', 'Hari Buruh', 'Labour Day'], ['2027-05-06', 'Kenaikan Yesus Kristus', 'Ascension Day'],
      ['2027-05-17', 'Iduladha 1448 H', 'Eid al-Adha'], ['2027-05-18', 'Cuti bersama Iduladha', 'Eid al-Adha leave', 1], ['2027-05-19', 'Cuti bersama Waisak', 'Vesak leave', 1],
      ['2027-05-20', 'Hari Raya Waisak', 'Vesak Day'], ['2027-06-01', 'Hari Lahir Pancasila', 'Pancasila Day'], ['2027-06-06', 'Tahun Baru Islam 1449 H', 'Islamic New Year'],
      ['2027-08-15', 'Maulid Nabi Muhammad', 'Prophet\'s Birthday'], ['2027-08-17', 'HUT Kemerdekaan RI', 'Independence Day'], ['2027-12-24', 'Cuti bersama Natal', 'Christmas leave', 1],
      ['2027-12-25', 'Hari Raya Natal', 'Christmas Day'], ['2027-12-26', 'Isra Mikraj 1449 H', 'Isra Mi\'raj']
    ]
  };
  L.namaHari = { id: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'], en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], idPendek: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'] };
  const liburBulan = (tahun, bulan) => (L.libur[tahun] || []).filter(l => Number(l[0].slice(5, 7)) === bulan).map(l => ({ tgl: Number(l[0].slice(8, 10)), id: l[1], en: l[2], cuti: !!l[3] }));
  const hariPertama = (tahun, bulan) => (new Date(Date.UTC(tahun, bulan - 1, 1)).getUTCDay() + 6) % 7; // 0 = Senin
  const jumlahHari = (tahun, bulan) => new Date(Date.UTC(tahun, bulan, 0)).getUTCDate();
  const MERAH = '#C8414B';

  function gambarBulan(ctx, x, y, w, h, tahun, bulan, bhs, gaya) {
    const mini = gaya === 'mini', libur = liburBulan(tahun, bulan), mulai = hariPertama(tahun, bulan), n = jumlahHari(tahun, bulan);
    const baris = Math.ceil((mulai + n) / 7);
    const hKep = mini ? h * 0.16 : 8, cw = w / 7, ch = (h - hKep) / (mini ? 6 : baris);
    const hariNama = bhs === 'en' ? L.namaHari.en : mini ? L.namaHari.idPendek : L.namaHari.id;
    if (!mini) L.kotakBulat(ctx, x, y, w, hKep, 2, L.byLia() ? L.warna.sorot1 : L.warna.aksen, null);
    hariNama.forEach((hn, i) => L.tulisPas(ctx, mini ? hn.slice(0, 2) : hn, x + i * cw, y + hKep / 2, cw, mini ? Math.min(2.6, hKep * 0.6) : 3.8, { rata: 'center', jenis: 'judul', warna: mini ? (i === 6 ? MERAH : L.profilAktif.abuTeks) : L.byLia() ? (i === 6 ? MERAH : L.warna.tinta) : '#FFFFFF' }));
    for (let d = 1; d <= n; d++) {
      const p = mulai + d - 1, cx = x + (p % 7) * cw, cy = y + hKep + Math.floor(p / 7) * ch;
      const lib = libur.find(l => l.tgl === d), minggu = p % 7 === 6;
      if (mini) {
        if (lib) { ctx.save(); ctx.fillStyle = lib.cuti ? L.warna.sorot1 : '#F6D3D6'; ctx.beginPath(); ctx.arc(cx + cw / 2, cy + ch / 2, Math.min(cw, ch) * 0.46, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
        L.tulisPas(ctx, String(d), cx, cy + ch / 2, cw, Math.min(2.8, ch * 0.62), { rata: 'center', warna: (lib && !lib.cuti) || minggu ? MERAH : L.warna.tinta });
      } else {
        ctx.save(); ctx.strokeStyle = L.warna.abu; ctx.lineWidth = 0.3; ctx.fillStyle = lib ? (lib.cuti ? L.warna.sorot1 : '#FBE3E4') : '#FFFFFF';
        ctx.beginPath(); ctx.rect(cx, cy, cw, ch); ctx.fill(); ctx.stroke(); ctx.restore();
        L.tulisPas(ctx, String(d), cx + 1.6, cy + 4, cw - 3, 4.4, { jenis: 'judul', warna: (lib && !lib.cuti) || minggu ? MERAH : L.warna.tinta });
        if (lib) L.tulis(ctx, bhs === 'en' ? lib.en : lib.id, cx + 1.2, cy + ch - 7.4, { ukuran: 2.25, lebar: cw - 2.4, warna: lib.cuti ? L.profilAktif.abuTeks : MERAH, jarak: 1.1 });
      }
    }
    if (!mini) L.kotakBulat(ctx, x, y, w, hKep + baris * ch, 2, null, L.warna.garis, 0.45);
    return { libur, tinggi: hKep + (mini ? 6 : baris) * ch };
  }

  L.mesin.kalender_bulan = {
    nama: t('Kalender bulanan', 'Monthly calendar'), kelompok: 'planner', tanpaKunci: true, tokoh: 'pipit_melambai',
    opsiBawaan: { bulan: 1, tahun: 2027, catatan: true, kutipan: '' },
    opsiUI: [
      { kunci: 'bulan', label: 'Bulan', jenis: 'pilih', pilihan: L.namaBulan.id.map((b, i) => [String(i + 1), b]) },
      { kunci: 'tahun', label: 'Tahun', jenis: 'angka' },
      { kunci: 'catatan', label: 'Kotak catatan & target bulan ini', jenis: 'centang' },
      { kunci: 'kutipan', label: 'Kalimat kecil (opsional)', jenis: 'teks' }
    ],
    judul: (opsi, bhs) => { const b = Number(opsi.bulan) || 1, th = Number(opsi.tahun) || 2027; return bh({ id: `${L.namaBulan.id[b - 1]} ${th}`, en: `${L.namaBulan.en[b - 1]} ${th}` }, bhs); },
    instruksi: (opsi, bhs) => opsi.kutipan ? L.tb(typeof opsi.kutipan === 'string' ? { id: opsi.kutipan, en: opsi.kutipan } : opsi.kutipan, bhs)
      : bh(L.kalimatBulan[(Number(opsi.bulan) || 1) - 1], bhs),
    buat: () => ({}),
    gambar(ctx, area, d, og, konteks, opsi) {
      const bhs = konteks.bahasa, b = Number(opsi.bulan) || 1, th = Number(opsi.tahun) || 2027;
      const hCat = opsi.catatan ? 46 : 0;
      const hasil = gambarBulan(ctx, area.x, area.y, area.w, area.h - hCat - (opsi.catatan ? 4 : 0), th, b, bhs, 'besar');
      if (!opsi.catatan) return;
      const y = area.y + area.h - hCat, w = (area.w - 6) / 2;
      L.kotakBulat(ctx, area.x, y, w, hCat, 3, L.warna.muda, L.warna.garis, 0.4);
      L.tulis(ctx, bh(t('Target bulan ini', 'This month\'s goals'), bhs === 'dwi' ? 'id' : bhs), area.x + 3, y + 3, { ukuran: 4, jenis: 'judul', warna: L.warna.aksen });
      for (let i = 0; i < 4; i++) { L.kotakCek(ctx, area.x + 3, y + 12 + i * 8, 3.4); garisTipis(ctx, area.x + 9, y + 15.4 + i * 8, area.x + w - 3, y + 15.4 + i * 8, L.warna.abu, 0.3); }
      const x2 = area.x + w + 6;
      L.kotakBulat(ctx, x2, y, w, hCat, 3, '#FFFFFF', L.warna.garis, 0.4);
      L.tulis(ctx, bh(t('Catatan & tanggal penting', 'Notes & key dates'), bhs === 'dwi' ? 'id' : bhs), x2 + 3, y + 3, { ukuran: 4, jenis: 'judul', warna: L.warna.aksen });
      let yy = y + 11;
      hasil.libur.slice(0, 4).forEach(l => { L.tulisPas(ctx, `${l.tgl} · ${bhs === 'en' ? l.en : l.id}${l.cuti ? (bhs === 'en' ? '' : '') : ''}`, x2 + 3, yy, w - 6, 3, { warna: l.cuti ? L.profilAktif.abuTeks : MERAH }); yy += 4.4; });
      for (; yy < y + hCat - 4; yy += 6.5) garisTipis(ctx, x2 + 3, yy + 2, x2 + w - 3, yy + 2, L.warna.abu, 0.3);
    },
    ringkas: opsi => `${opsi.bulan}/${opsi.tahun}`
  };
  L.kalimatBulan = [
    t('Lingkari tanggal gajian. Bulan baru, anggaran baru.', 'Circle payday. New month, new budget.'), t('Bulan pendek, tagihan tetap. Siapkan dari awal.', 'Short month, same bills. Plan early.'),
    t('Bulan puasa dan Lebaran: sisihkan THR sebelum habis di diskon.', 'Ramadan and Eid: set aside your bonus before the sales get it.'), t('Pelan-pelan kembali ke ritme setelah libur panjang.', 'Ease back into routine after the long holiday.'),
    t('Libur di tengah pekan? Rencanakan istirahat, bukan belanja.', 'Mid-week holidays: plan rest, not shopping.'), t('Setengah tahun hampir lewat. Cek lagi niat Januari.', 'Halfway there. Revisit January\'s intentions.'),
    t('Musim tahun ajaran baru: catat kebutuhan sekolah lebih awal.', 'New school year: list school needs early.'), t('Merdeka juga berarti bebas dari utang yang tak perlu.', 'Freedom also means freedom from unnecessary debt.'),
    t('Kuartal terakhir dimulai. Apa yang masih bisa dikejar?', 'The final quarter begins. What can you still catch up on?'), t('Musim hujan datang. Siapkan payung dan dana darurat.', 'Rainy season: get an umbrella and an emergency fund.'),
    t('Mulai susun rencana akhir tahun tanpa terburu-buru.', 'Start planning year-end without rushing.'), t('Tutup tahun dengan syukur dan satu catatan untuk tahun depan.', 'Close the year with gratitude and one note for next year.')
  ];

  L.mesin.kalender_tahun = {
    nama: t('Kalender setahun', 'Year at a glance'), kelompok: 'planner', tanpaKunci: true, tokoh: 'tata_catatan',
    opsiBawaan: { tahun: 2027 },
    opsiUI: [{ kunci: 'tahun', label: 'Tahun', jenis: 'angka' }],
    judul: (opsi, bhs) => bh({ id: `Kalender ${opsi.tahun || 2027}`, en: `${opsi.tahun || 2027} at a Glance` }, bhs),
    instruksi: (opsi, bhs) => bh(t('Tanggal merah = libur nasional, warna lembut = cuti bersama (SKB 3 Menteri).', 'Red = national holiday, soft colour = collective leave day.'), bhs),
    buat: () => ({}),
    gambar(ctx, area, d, og, konteks, opsi) {
      const bhs = konteks.bahasa, th = Number(opsi.tahun) || 2027;
      const kol = 3, bar = 4, gx = 5, gy = 4;
      const hDaftar = (L.libur[th] || []).length ? 56 : 0;
      const w = (area.w - gx * (kol - 1)) / kol, h = (area.h - hDaftar - gy * (bar - 1)) / bar;
      for (let i = 0; i < 12; i++) {
        const x = area.x + (i % kol) * (w + gx), y = area.y + Math.floor(i / kol) * (h + gy);
        L.tulisPas(ctx, bhs === 'en' ? L.namaBulan.en[i] : L.namaBulan.id[i], x, y + 3, w, 4, { jenis: 'judul', warna: L.warna.aksen });
        gambarBulan(ctx, x, y + 6, w, h - 6, th, i + 1, bhs === 'en' ? 'en' : 'id', 'mini');
      }
      const daftar = (L.libur[th] || []).filter(l => !l[3]);
      if (!daftar.length) return;
      const y0 = area.y + area.h - hDaftar + 4;
      L.tulis(ctx, bh(t('Libur nasional', 'National holidays'), bhs === 'dwi' ? 'id' : bhs), area.x, y0, { ukuran: 3.8, jenis: 'judul', warna: MERAH });
      const per = Math.ceil(daftar.length / 2), cw = area.w / 2;
      daftar.forEach((l, i) => {
        const tg = Number(l[0].slice(8, 10)), bl = Number(l[0].slice(5, 7));
        L.tulisPas(ctx, `${tg} ${(bhs === 'en' ? L.namaBulan.en : L.namaBulan.id)[bl - 1].slice(0, 3)} · ${bhs === 'en' ? l[2] : l[1]}`, area.x + Math.floor(i / per) * cw, y0 + 8 + (i % per) * 4.6, cw - 4, 3);
      });
    },
    ringkas: opsi => String(opsi.tahun)
  };

  /* ======================= PLANNER MINGGUAN & HARIAN ======================= */
  L.mesin.planner_mingguan = {
    nama: t('Planner mingguan', 'Weekly planner'), kelompok: 'planner', tanpaKunci: true, tokoh: 'tata_catatan',
    opsiBawaan: {}, opsiUI: [],
    judul: (opsi, bhs) => bh(t('Rencana Minggu Ini', 'This Week'), bhs),
    instruksi: (opsi, bhs) => bh(t('Tiga prioritas dulu, sisanya menyesuaikan.', 'Three priorities first; the rest can fit around them.'), bhs),
    buat: () => ({}),
    gambar(ctx, area, d, og, konteks) {
      const bhs = konteks.bahasa === 'en' ? 'en' : 'id';
      let y = area.y + isianAtas(ctx, area, [t('Tanggal', 'Dates'), t('Minggu ke-', 'Week no.')], konteks.bahasa);
      const w = (area.w - 5) / 2, h = (area.y + area.h - y - 3 * 4) / 4;
      const hari = L.namaHari[bhs === 'en' ? 'en' : 'id'];
      const kotak = [...hari, bhs === 'en' ? 'Top 3 priorities' : '3 prioritas minggu ini'];
      kotak.forEach((k, i) => {
        const x = area.x + (i % 2) * (w + 5), yy = y + Math.floor(i / 2) * (h + 4), pr = i === 7;
        L.kotakBulat(ctx, x, yy, w, h, 3, pr ? L.warna.sorot1 : '#FFFFFF', L.warna.garis, 0.45);
        L.tulisPas(ctx, k, x + 3, yy + 4.4, w - 6, 4.2, { jenis: 'judul', warna: pr ? L.warna.tinta : L.warna.aksen });
        for (let r = 1; r * 6.5 + 6 < h; r++) {
          if (pr && r <= 3) { L.kotakCek(ctx, x + 3, yy + 3 + r * 6.5, 3.2); garisTipis(ctx, x + 8, yy + 6.2 + r * 6.5, x + w - 3, yy + 6.2 + r * 6.5, L.warna.abu, 0.3); }
          else garisTipis(ctx, x + 3, yy + 6.2 + r * 6.5, x + w - 3, yy + 6.2 + r * 6.5, L.warna.abuMuda, 0.3);
        }
      });
    },
    ringkas: () => ''
  };
  L.mesin.planner_harian = {
    nama: t('Planner harian', 'Daily planner'), kelompok: 'planner', tanpaKunci: true, tokoh: 'tata_catatan',
    opsiBawaan: {}, opsiUI: [],
    judul: (opsi, bhs) => bh(t('Hari Ini', 'Today'), bhs),
    instruksi: (opsi, bhs) => bh(t('Tulis yang benar-benar penting. Sisanya boleh besok.', 'Write what truly matters. The rest can wait for tomorrow.'), bhs),
    buat: () => ({}),
    gambar(ctx, area, d, og, konteks) {
      const bhs = konteks.bahasa === 'en' ? 'en' : 'id';
      let y = area.y + isianAtas(ctx, area, [t('Tanggal', 'Date'), t('Hari', 'Day')], konteks.bahasa);
      const kiri = area.w * 0.48, x2 = area.x + kiri + 6, w2 = area.w - kiri - 6, sisa = area.y + area.h - y;
      // jadwal jam
      L.tulis(ctx, bhs === 'en' ? 'Schedule' : 'Jadwal', area.x, y, { ukuran: 4.2, jenis: 'judul', warna: L.warna.aksen });
      const jam = 16, hj = (sisa - 8) / jam;
      for (let i = 0; i < jam; i++) {
        const yy = y + 7 + i * hj;
        L.tulisPas(ctx, `${String(6 + i).padStart(2, '0')}.00`, area.x, yy + hj / 2, 12, 3, { warna: L.profilAktif.abuTeks });
        garisTipis(ctx, area.x + 13, yy + hj, area.x + kiri, yy + hj, L.warna.abuMuda, 0.3);
      }
      // kolom kanan: prioritas, to-do, minum, pengeluaran, catatan
      let yy = y;
      const blok = (judul, tinggi, isi) => { L.kotakBulat(ctx, x2, yy, w2, tinggi, 3, '#FFFFFF', L.warna.garis, 0.4); L.tulis(ctx, judul, x2 + 3, yy + 2.6, { ukuran: 3.8, jenis: 'judul', warna: L.warna.aksen }); isi(yy + 9); yy += tinggi + 4; };
      blok(bhs === 'en' ? 'Top 3' : '3 prioritas', 30, y0 => { for (let i = 0; i < 3; i++) { L.tulisPas(ctx, `${i + 1}.`, x2 + 3, y0 + i * 7 + 2, 5, 3.4); garisTipis(ctx, x2 + 8, y0 + i * 7 + 4, x2 + w2 - 3, y0 + i * 7 + 4, L.warna.abu, 0.3); } });
      blok(bhs === 'en' ? 'To do' : 'Yang harus beres', 58, y0 => { for (let i = 0; i < 7; i++) { L.kotakCek(ctx, x2 + 3, y0 + i * 6.8, 3.2); garisTipis(ctx, x2 + 8, y0 + i * 6.8 + 3.2, x2 + w2 - 3, y0 + i * 6.8 + 3.2, L.warna.abuMuda, 0.3); } });
      blok(bhs === 'en' ? 'Water' : 'Minum air', 18, y0 => { for (let i = 0; i < 8; i++) { const gx = x2 + 4 + i * ((w2 - 8) / 8); ctx.save(); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(gx, y0); ctx.lineTo(gx + 4.2, y0); ctx.lineTo(gx + 3.6, y0 + 6); ctx.lineTo(gx + 0.6, y0 + 6); ctx.closePath(); ctx.stroke(); ctx.restore(); } });
      blok(bhs === 'en' ? 'Spent today' : 'Pengeluaran hari ini', 36, y0 => { for (let i = 0; i < 4; i++) { garisTipis(ctx, x2 + 3, y0 + i * 6.5 + 3, x2 + w2 * 0.6, y0 + i * 6.5 + 3, L.warna.abuMuda, 0.3); L.tulisPas(ctx, 'Rp', x2 + w2 * 0.63, y0 + i * 6.5 + 1.5, 6, 2.6, { warna: L.warna.abu }); garisTipis(ctx, x2 + w2 * 0.7, y0 + i * 6.5 + 3, x2 + w2 - 3, y0 + i * 6.5 + 3, L.warna.abuMuda, 0.3); } });
      const sisaKanan = area.y + area.h - yy;
      if (sisaKanan > 16) blok(bhs === 'en' ? 'Notes' : 'Catatan', sisaKanan, y0 => { for (let r = y0 + 5; r < y0 + sisaKanan - 12; r += 6.5) garisTipis(ctx, x2 + 3, r, x2 + w2 - 3, r, L.warna.abuMuda, 0.3); });
    },
    ringkas: () => ''
  };

  /* ======================= HITUNG PPh 21 SETAHUN ======================= */
  // UU HPP (tarif Pasal 17), PTKP PMK 101/2016, biaya jabatan 5% maks Rp6 juta/tahun
  L.mesin.hitung_pajak = {
    nama: t('Hitung PPh 21 setahun', 'Annual employee tax worksheet'), kelompok: 'planner', tanpaKunci: true, tokoh: 'pak_dhani_menjelaskan',
    opsiBawaan: { contoh: false }, opsiUI: [{ kunci: 'contoh', label: 'Isi dengan contoh angka', jenis: 'centang' }],
    judul: (opsi, bhs) => bh(t('Hitung Sendiri PPh 21 Setahun', 'Work Out Your Annual Employee Tax'), bhs === 'dwi' ? 'id' : bhs),
    instruksi: (opsi, bhs) => bh(t('Pak Dhani: "Ikuti barisnya dari atas. Cocokkan hasil akhirnya dengan bukti potong A1."', 'Pak Dhani: "Follow the rows from the top, then compare the result with your A1 slip."'), bhs === 'dwi' ? 'id' : bhs),
    buat: () => ({}),
    gambar(ctx, area, d, og, konteks, opsi) {
      const bhs = konteks.bahasa === 'en' ? 'en' : 'id', c = opsi.contoh;
      // contoh: gaji Rp8 jt/bln, THR 1 bulan, JHT 2%, K/1
      const bruto = 8e6 * 12 + 8e6, bj = Math.min(bruto * 0.05, 6e6), jht = 8e6 * 12 * 0.02, neto = bruto - bj - jht, ptkp = 54e6 + 4.5e6 + 4.5e6;
      const pkp = Math.floor(Math.max(0, neto - ptkp) / 1000) * 1000;
      const lapis = [[60e6, 0.05], [250e6, 0.15], [500e6, 0.25], [5e9, 0.30], [Infinity, 0.35]];
      let sisa = pkp, bawah = 0, pph = 0; for (const [atas, tr] of lapis) { const kena = Math.max(0, Math.min(sisa, atas - bawah)); pph += kena * tr; sisa -= kena; bawah = atas; if (sisa <= 0) break; }
      const baris = [
        ['1', t('Gaji, tunjangan & lembur setahun', 'Salary, allowances & overtime'), c ? 8e6 * 12 : null],
        ['2', t('THR, bonus & penghasilan tidak teratur', 'Holiday pay & bonuses'), c ? 8e6 : null],
        ['3', t('Penghasilan bruto (1 + 2)', 'Gross income (1 + 2)'), c ? bruto : null, true],
        ['4', t('Biaya jabatan 5% dari baris 3 (maks. Rp6.000.000)', 'Job expense 5% of row 3 (max IDR 6m)'), c ? bj : null],
        ['5', t('Iuran pensiun / JHT yang kamu bayar', 'Your pension / JHT contribution'), c ? jht : null],
        ['6', t('Penghasilan neto (3 − 4 − 5)', 'Net income (3 − 4 − 5)'), c ? neto : null, true],
        ['7', t('PTKP sesuai status (lihat tabel)', 'Non-taxable allowance (see table)'), c ? ptkp : null],
        ['8', t('PKP (6 − 7), bulatkan ke ribuan ke bawah', 'Taxable income (6 − 7), round down'), c ? pkp : null, true],
        ['9', t('PPh terutang (tarif Pasal 17, lihat tabel)', 'Tax due (progressive rates)'), c ? pph : null, true],
        ['10', t('PPh yang sudah dipotong kantor (bukti potong A1)', 'Tax already withheld (A1 slip)'), c ? pph : null],
        ['11', t('Kurang (lebih) bayar (9 − 10)', 'Under / (over) payment (9 − 10)'), c ? 0 : null, true]
      ];
      const hb = Math.min(9.4, (area.h * 0.62) / baris.length), kiriW = area.w * 0.64;
      baris.forEach(([no, lab, nilai, tebal], i) => {
        const y = area.y + i * hb;
        if (tebal) { ctx.save(); ctx.fillStyle = L.warna.sorot1; ctx.fillRect(area.x, y, area.w, hb); ctx.restore(); }
        L.tulisPas(ctx, no, area.x + 1, y + hb / 2, 6, 3.4, { jenis: 'judul', warna: L.warna.aksen, rata: 'center' });
        L.tulisPas(ctx, datar(lab, bhs), area.x + 8, y + hb / 2, kiriW - 10, 3.6, { jenis: tebal ? 'judul' : 'isi' });
        L.tulisPas(ctx, 'Rp', area.x + kiriW, y + hb / 2, 6, 3, { warna: L.warna.abu });
        if (nilai !== null && nilai !== undefined) L.tulisPas(ctx, L.rupiah(nilai).replace('Rp', ''), area.x + kiriW + 6, y + hb / 2, area.w - kiriW - 9, 3.8, { rata: 'right', jenis: 'judul' });
        garisTipis(ctx, area.x, y + hb, area.x + area.w, y + hb, L.warna.abu, 0.3);
      });
      L.kotakBulat(ctx, area.x, area.y, area.w, baris.length * hb, 2, null, L.warna.garis, 0.45);
      // tabel referensi
      const y0 = area.y + baris.length * hb + 6, w = (area.w - 6) / 2;
      const hRef = Math.min(area.y + area.h - y0, 60);
      const ref = (x, judul, isi) => {
        L.kotakBulat(ctx, x, y0, w, hRef, 3, L.warna.muda, L.warna.garis, 0.4);
        L.tulis(ctx, judul, x + 3, y0 + 3, { ukuran: 3.8, jenis: 'judul', warna: L.warna.aksen });
        isi.forEach((r, i) => { L.tulisPas(ctx, r[0], x + 3, y0 + 12 + i * 5.4, w * 0.58, 3.1); L.tulisPas(ctx, r[1], x + w * 0.6, y0 + 12 + i * 5.4, w * 0.37, 3.1, { rata: 'right', jenis: 'judul' }); });
      };
      ref(area.x, bhs === 'en' ? 'Annual PTKP' : 'PTKP setahun', [
        [bhs === 'en' ? 'Single (TK/0)' : 'Tidak kawin (TK/0)', 'Rp54.000.000'], [bhs === 'en' ? '+ married' : '+ kawin', 'Rp4.500.000'],
        [bhs === 'en' ? '+ per dependant (max 3)' : '+ per tanggungan (maks. 3)', 'Rp4.500.000'], ['K/0', 'Rp58.500.000'], ['K/1', 'Rp63.000.000'], ['K/2', 'Rp67.500.000'], ['K/3', 'Rp72.000.000']]);
      ref(area.x + w + 6, bhs === 'en' ? 'Progressive rates' : 'Tarif Pasal 17 (PKP setahun)', [
        ['s.d. Rp60 juta', '5%'], ['> Rp60 – 250 juta', '15%'], ['> Rp250 – 500 juta', '25%'], ['> Rp500 juta – 5 miliar', '30%'], ['> Rp5 miliar', '35%']]);
      const yC = y0 + hRef + 4;
      if (c) L.tulis(ctx, bhs === 'en' ? 'Example: IDR 8m/month, one month\'s bonus, 2% JHT, married with 1 child (K/1). Row 10 assumes the office withheld the right amount.' : 'Contoh: gaji Rp8 juta/bulan, THR 1 bulan gaji, JHT 2%, status K/1. Baris 10 menganggap kantor sudah memotong dengan tepat.', area.x, yC, { ukuran: 3.4, lebar: area.w, warna: L.profilAktif.abuTeks });
      L.tulis(ctx, bhs === 'en' ? 'Learning worksheet, not tax advice. Rules and the tax system can change; check pajak.go.id or a tax adviser.' : 'Lembar belajar, bukan nasihat pajak. Aturan dan sistem pajak bisa berubah; cek pajak.go.id atau tanyakan ke konsultan pajak.', area.x, yC + (c ? 10 : 0), { ukuran: 3.4, lebar: area.w, warna: L.profilAktif.abuTeks, gaya: 'italic' });
    },
    ringkas: opsi => opsi.contoh ? 'contoh' : 'kosong'
  };

  /* ======================= CELENGAN ======================= */
  function nominalAcak(rng, target) {
    // sekitar 40–64 kotak; pecahan yang dekat rata-rata lebih sering muncul; jumlah selalu = target
    const rata = target / 52;
    const pecahan = [2000, 5000, 10000, 20000, 50000, 100000, 200000].filter(p => p <= Math.max(rata * 3, 10000));
    const bobot = pecahan.map(p => 1 / (1 + Math.abs(Math.log(p / rata)) * 1.6));
    const out = []; let sisa = target;
    while (sisa > 0 && out.length < 72) {
      const idx = pecahan.map((p, i) => i).filter(i => pecahan[i] <= sisa);
      if (!idx.length) { out.push(sisa); sisa = 0; break; }
      let r = rng() * idx.reduce((a, i) => a + bobot[i], 0), pilih = idx[0];
      for (const i of idx) { r -= bobot[i]; if (r <= 0) { pilih = i; break; } }
      out.push(pecahan[pilih]); sisa -= pecahan[pilih];
    }
    if (sisa > 0) out.push(sisa);
    return rng.kocok(out);
  }
  L.mesin.celengan = {
    nama: t('Tantangan celengan', 'Savings challenge'), kelompok: 'planner', tanpaKunci: true, tokoh: 'dodo_receh',
    opsiBawaan: { varian: 'nominal', target: 1000000, untuk: '' },
    opsiUI: [
      { kunci: 'varian', label: 'Bentuk', jenis: 'pilih', pilihan: [['nominal', 'Kotak nominal (coret sampai penuh)'], ['hari100', 'Tantangan 100 hari'], ['amplop', 'Tantangan 100 amplop'], ['lipat', 'Celengan kertas (dilipat jadi kotak)']] },
      { kunci: 'target', label: 'Target (untuk kotak nominal)', jenis: 'pilih', pilihan: [['500000', 'Rp500.000'], ['1000000', 'Rp1.000.000'], ['2000000', 'Rp2.000.000'], ['3000000', 'Rp3.000.000'], ['5000000', 'Rp5.000.000']] },
      { kunci: 'untuk', label: 'Menabung untuk (opsional)', jenis: 'teks' }
    ],
    judul: (opsi, bhs) => {
      const v = opsi.varian;
      if (v === 'hari100') return bh(t('Tantangan Nabung 100 Hari', '100-Day Savings Challenge'), bhs);
      if (v === 'amplop') return bh(t('Tantangan 100 Amplop', '100 Envelope Challenge'), bhs);
      if (v === 'lipat') return bh(t('Celengan Kertas', 'Paper Money Box'), bhs);
      return bh({ id: `Celengan ${L.rupiah(Number(opsi.target) || 1e6)}`, en: `Savings Grid: ${L.rupiah(Number(opsi.target) || 1e6)}` }, bhs);
    },
    instruksi: (opsi, bhs) => {
      const v = opsi.varian;
      if (v === 'hari100') return bh(t('Hari ke-n, tabung n ribu rupiah. Coret harinya. Seratus hari lagi, terkumpul Rp5.050.000.', 'On day n, save n thousand rupiah and cross it off. After 100 days you will have IDR 5,050,000.'), bhs);
      if (v === 'amplop') return bh(t('Siapkan 100 amplop bernomor. Ambil satu secara acak, isi senilai nomornya × Rp1.000, lalu coret di sini.', 'Number 100 envelopes. Pick one at random, fill it with its number × IDR 1,000 and cross it off here.'), bhs);
      if (v === 'lipat') return bh(t('Warnai, gunting di garis luar, lipat di garis putus-putus, lalu lem bagian bertanda.', 'Colour, cut along the outer line, fold on the dashed lines and glue the marked tabs.'), bhs);
      return bh(t('Setiap kali menabung, warnai kotak senilai uangnya. Semua kotak penuh = target tercapai!', 'Each time you save, colour a box with that amount. All boxes full = goal reached!'), bhs);
    },
    buat: (rng, opsi) => opsi.varian === 'nominal' ? { isi: nominalAcak(rng, Number(opsi.target) || 1e6) } : {},
    gambar(ctx, area, d, og, konteks, opsi) {
      const bhs = konteks.bahasa === 'en' ? 'en' : 'id', v = opsi.varian;
      let y = area.y;
      if (opsi.untuk || v !== 'lipat') { y += isianAtas(ctx, area, [{ id: opsi.untuk ? `Untuk: ${opsi.untuk}` : 'Menabung untuk', en: opsi.untuk ? `For: ${opsi.untuk}` : 'Saving for' }, t('Mulai', 'Start')], konteks.bahasa); }
      if (v === 'nominal') {
        const n = d.isi.length, kol = n > 48 ? 8 : n > 30 ? 7 : 6, bar = Math.ceil(n / kol);
        const w = area.w / kol, h = Math.min(w * 0.75, (area.y + area.h - y - 14) / bar);
        d.isi.forEach((nom, i) => {
          const x = area.x + (i % kol) * w, yy = y + Math.floor(i / kol) * h;
          const isi = nom >= 50000 ? L.warna.sorot3 : nom >= 20000 ? L.warna.sorot1 : nom >= 10000 ? L.warna.sorot2 : '#FFFFFF';
          L.kotakBulat(ctx, x + 1, yy + 1, w - 2, h - 2, 3, isi, L.warna.garis, 0.45);
          L.tulisPas(ctx, L.rupiahPendek(nom), x + 1, yy + h / 2, w - 2, Math.min(5, h * 0.4), { rata: 'center', jenis: 'judul' });
        });
        const yt = y + bar * h + 5;
        L.tulisPas(ctx, bhs === 'en' ? `Total when full: ${L.rupiah(d.isi.reduce((a, b) => a + b, 0))}` : `Total kalau penuh: ${L.rupiah(d.isi.reduce((a, b) => a + b, 0))}`, area.x, yt, area.w, 4.4, { jenis: 'judul', warna: L.warna.aksen, rata: 'center' });
      } else if (v === 'hari100' || v === 'amplop') {
        const kol = 10, bar = 10, w = area.w / kol, h = Math.min(w, (area.y + area.h - y - 10) / bar);
        for (let i = 0; i < 100; i++) {
          const x = area.x + (i % kol) * w, yy = y + Math.floor(i / kol) * h;
          if (v === 'amplop') {
            ctx.save(); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.4; ctx.fillStyle = i % 2 ? L.warna.muda : '#FFFFFF';
            ctx.beginPath(); ctx.rect(x + 1.2, yy + h * 0.2, w - 2.4, h * 0.62); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x + 1.2, yy + h * 0.2); ctx.lineTo(x + w / 2, yy + h * 0.5); ctx.lineTo(x + w - 1.2, yy + h * 0.2); ctx.stroke(); ctx.restore();
            L.tulisPas(ctx, String(i + 1), x, yy + h * 0.66, w, Math.min(3.6, h * 0.3), { rata: 'center', jenis: 'judul' });
          } else {
            L.kotakCek(ctx, x + w * 0.12, yy + h * 0.12, Math.min(w, h) * 0.76, true);
            L.tulisPas(ctx, `${i + 1}rb`, x, yy + h / 2, w, Math.min(3.2, h * 0.26), { rata: 'center' });
          }
        }
        L.tulisPas(ctx, bhs === 'en' ? 'Total after 100: IDR 5,050,000' : 'Total setelah 100: Rp5.050.000', area.x, y + bar * h + 5, area.w, 4.2, { rata: 'center', jenis: 'judul', warna: L.warna.aksen });
      } else {
        // jaring kubus: 4 sisi berjajar + tutup atas berlubang koin + alas
        const s = Math.min(area.w / 4.4, (area.y + area.h - y) / 3.4), x0 = area.x + (area.w - 4 * s) / 2 - s * 0.1, y0 = y + s * 0.6;
        const sisi = (x, yy) => { ctx.save(); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.5; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.rect(x, yy, s, s); ctx.fill(); ctx.stroke(); ctx.restore(); };
        const lem = (x, yy, w, h) => { ctx.save(); ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.4; ctx.fillStyle = L.warna.abuMuda; ctx.beginPath(); ctx.rect(x, yy, w, h); ctx.fill(); ctx.stroke(); ctx.restore(); L.tulisPas(ctx, bhs === 'en' ? 'glue' : 'lem', x, yy + h / 2, w, 2.6, { rata: 'center', warna: L.profilAktif.abuTeks }); };
        for (let i = 0; i < 4; i++) sisi(x0 + i * s, y0 + s);
        sisi(x0 + s, y0); sisi(x0 + s, y0 + 2 * s);
        lem(x0 + 4 * s, y0 + s, s * 0.22, s);
        lem(x0, y0 + s - s * 0.2, s, s * 0.2); lem(x0 + 2 * s, y0 + s - s * 0.2, s, s * 0.2); lem(x0, y0 + 2 * s, s, s * 0.2); lem(x0 + 2 * s, y0 + 2 * s, s, s * 0.2);
        // lubang koin di tutup
        L.kotakBulat(ctx, x0 + s * 1.2, y0 + s * 0.45, s * 0.6, s * 0.1, 1, L.warna.tinta, null);
        // garis lipat
        ctx.save(); ctx.setLineDash([1.4, 1]); ctx.strokeStyle = L.warna.aksen; ctx.lineWidth = 0.35;
        [[x0 + s, y0 + s, x0 + s, y0 + 2 * s], [x0 + 2 * s, y0 + s, x0 + 2 * s, y0 + 2 * s], [x0 + 3 * s, y0 + s, x0 + 3 * s, y0 + 2 * s], [x0 + s, y0 + s, x0 + 2 * s, y0 + s], [x0 + s, y0 + 2 * s, x0 + 2 * s, y0 + 2 * s]].forEach(([a, b, c2, e]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c2, e); ctx.stroke(); });
        ctx.restore();
        // hiasan sisi depan
        if (L.byLia()) { L.ornamen.payung(ctx, x0 + s * 1.5, y0 + s * 1.5, s * 0.25, L.warna.garis, null); L.ornamen.ranting(ctx, x0 + 2.2 * s, y0 + 1.7 * s, s * 0.6, -0.2); }
        else { L.gambarPustaka(ctx, 'pakrt_menghakimi', x0 + s + s * 0.1, y0 + s + s * 0.1, s * 0.8, s * 0.8); L.gambarPustaka(ctx, 'ikon_hiasan#11', x0 + 2 * s + s * 0.2, y0 + s + s * 0.2, s * 0.6, s * 0.6); }
        L.tulisPas(ctx, opsi.untuk || (bhs === 'en' ? 'MY SAVINGS' : 'TABUNGANKU'), x0 + 3 * s, y0 + 1.5 * s, s, Math.min(6, s * 0.14), { rata: 'center', jenis: 'judul', warna: L.warna.aksen });
      }
    },
    ringkas: opsi => opsi.varian
  };
})();
