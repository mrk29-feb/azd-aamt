/* Mesin mewarnai & kenalan: garis otomatis dari pustaka, warnai sesuai angka, pasangkan, kartu anggota.
   Juga resep produk gratis dan resep berbayar tambahan. */
window.KTT = window.KTT || {};
(function () {
  const L = KTT.L;
  const TB = 0.5;

  /* ---------- garis otomatis dari ilustrasi pustaka ---------- */
  // Ilustrasi bergaya datar dengan outline gelap: piksel outline dipertahankan, batas antarwarna dijadikan garis,
  // bidang warna diputihkan. Latar transparan tetap transparan.
  const cacheGaris = {};
  L.garisPustaka = function (id) {
    if (cacheGaris[id]) return cacheGaris[id];
    const img = L.pustaka && L.pustaka.ambil(id);
    if (!img) return null;
    const maks = 900, s = Math.min(1, maks / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * s)), h = Math.max(1, Math.round(img.height * s));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h), p = d.data, out = new Uint8ClampedArray(p.length);
    const beda = (i, j) => Math.abs(p[i] - p[j]) + Math.abs(p[i + 1] - p[j + 1]) + Math.abs(p[i + 2] - p[j + 2]) + Math.abs(p[i + 3] - p[j + 3]);
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
      const i = (yy * w + xx) * 4, a = p[i + 3];
      const r = p[i], g = p[i + 1], b = p[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b, D = Math.abs(r - 58) + Math.abs(g - 34) + Math.abs(b - 46);
      let garis = a > 40 && (D < 62 || lum < 38);
      if (!garis && a > 40) {
        const kanan = xx < w - 1 ? i + 4 : i, bawah = yy < h - 1 ? i + w * 4 : i;
        garis = beda(i, kanan) > 120 || beda(i, bawah) > 120;
      }
      if (garis) { out[i] = 58; out[i + 1] = 34; out[i + 2] = 46; out[i + 3] = 255; }
      else if (a > 40) { out[i] = out[i + 1] = out[i + 2] = 255; out[i + 3] = 255; }
    }
    d.data.set(out); x.putImageData(d, 0, 0);
    cacheGaris[id] = c;
    return c;
  };
  function gambarKanvas(ctx, src, x, y, w, h) {
    if (!src) return false;
    const s = Math.min(w / src.width, h / src.height), gw = src.width * s, gh = src.height * s;
    ctx.drawImage(src, x + (w - gw) / 2, y + (h - gh) / 2, gw, gh);
    return true;
  }
  function kotakKosong(ctx, x, y, w, h, teks) {
    ctx.save(); ctx.setLineDash([2, 1.5]); ctx.strokeStyle = '#B9AEB4'; ctx.lineWidth = 0.4; ctx.strokeRect(x, y, w, h); ctx.restore();
    L.tulis(ctx, teks, x + w / 2, y + h / 2 - 3, { ukuran: 3.6, rata: 'center', warna: '#9A8E95', lebar: w - 6 });
  }

  /* ---------- nama tokoh ---------- */
  const namaTokoh = { pipit: 'Pipit', dodo: 'Dodo', tata: 'Tata', pak_rt: 'Pak RT', bu_sigap: 'Bu Sigap', mbah_kapan: 'Mbah Kapan', pak_irit: 'Pak Irit', bu_tagih: 'Bu Tagih', anak_perempuan: 'Anak perempuan', anak_laki: 'Anak laki-laki' };
  L.namaTokoh = id => namaTokoh[id] || ((KTT.tokohTambahan && KTT.tokohTambahan.ambil(id)) || {}).nama || id;
  const poseTokoh = () => (KTT.pustakaLembar || []).filter(e => e.jenis === 'tokoh');

  /* ======================= MEWARNAI: tokoh & ikon (memperluas mesin mewarnai) ======================= */
  const M = L.mesin.mewarnai;
  if (M) {
    const gambarLama = M.gambar, judulLama = M.judul, buatLama = M.buat;
    M.opsiUI = [
      { kunci: 'pola', label: 'Isi', jenis: 'pilih', pilihan: [['tokoh', 'Tokoh dari pustaka (garis otomatis)'], ['ikon', '4 gambar dari tema'], ['hati', 'Hati penuh bunga'], ['buket', 'Buket bunga dalam vas']] },
      { kunci: 'gambar', label: 'Pose tokoh (kosong = acak)', jenis: 'pilih', pilihan: [['', '(acak)']].concat(poseTokoh().map(e => [e.id, e.id.replace('_', ' · ')])) },
      { kunci: 'tema', label: 'Tema (untuk 4 gambar)', jenis: 'tema' },
      { kunci: 'contoh', label: 'Tampilkan contoh berwarna kecil', jenis: 'centang' },
      { kunci: 'teks', label: 'Tulisan untuk pola (kosong = IBU / MOM)', jenis: 'teks' }
    ];
    M.opsiBawaan = Object.assign({ gambar: '', tema: 'hewan', contoh: true }, M.opsiBawaan);
    M.buat = (rng, opsi, konteks) => {
      const d = buatLama(rng, opsi, konteks);
      if (opsi.pola === 'tokoh') {
        const daftar = poseTokoh();
        d.gambar = opsi.gambar || (daftar.length ? rng.pilih(daftar).id : 'pipit_melambai');
      } else if (opsi.pola === 'ikon') {
        const t = L.ambilTema(opsi.tema || 'hewan');
        d.ikon = rng.kocok(t.kata.filter(k => k.ikon)).slice(0, 4);
      }
      return d;
    };
    M.judul = (opsi, bhs, data) => {
      if (opsi.pola === 'tokoh') return L.tb({ id: 'Ayo warnai!', en: "Let's colour!" }, bhs);
      if (opsi.pola === 'ikon') return L.tb({ id: `Warnai: ${L.ambilTema(opsi.tema || 'hewan').nama.id}`, en: `Colour: ${L.ambilTema(opsi.tema || 'hewan').nama.en}` }, bhs);
      return judulLama(opsi, bhs, data);
    };
    M.instruksiLama = M.instruksi;
    M.instruksi = (opsi, bhs) => opsi.pola === 'tokoh' || opsi.pola === 'ikon'
      ? L.tb({ id: opsi.contoh ? 'Warnai gambarnya. Boleh ikuti contoh di pojok, boleh pakai warnamu sendiri!' : 'Warnai gambarnya dengan warna kesukaanmu!', en: opsi.contoh ? 'Colour the picture. Follow the little example or pick your own colours!' : 'Colour the picture in your favourite colours!' }, bhs)
      : M.instruksiLama(opsi, bhs);
    M.gambar = function (ctx, area, d, og, konteks, opsi) {
      const bhs = konteks.bahasa;
      if (opsi.pola === 'tokoh') {
        const ok = gambarKanvas(ctx, L.garisPustaka(d.gambar), area.x + 6, area.y + 4, area.w - 12, area.h - (opsi.contoh ? 10 : 8));
        if (!ok) kotakKosong(ctx, area.x + 20, area.y + 20, area.w - 40, area.h - 40, `Gambar "${d.gambar}" belum ada di pustaka`);
        if (opsi.contoh && ok) {
          const cw = 34, ch = 40, cx = area.x + area.w - cw - 2, cy = area.y + area.h - ch - 2;
          L.kotakBulat(ctx, cx - 2, cy - 7, cw + 4, ch + 9, 3, '#FFFFFF', L.warna.garis, 0.4);
          L.tulis(ctx, L.datar(L.tb({ id: 'Contoh', en: 'Example' }, bhs), ' / '), cx + cw / 2, cy - 5.5, { ukuran: 3, rata: 'center', warna: '#7A6A72' });
          L.gambarPustaka(ctx, d.gambar, cx, cy, cw, ch);
        }
        return;
      }
      if (opsi.pola === 'ikon') {
        const k = 2, w = area.w / k, h = area.h / k;
        (d.ikon || []).forEach((it, i) => {
          const x = area.x + (i % k) * w, y = area.y + Math.floor(i / k) * h;
          L.kotakBulat(ctx, x + 2, y + 2, w - 4, h - 4, 5, null, L.warna.garis, 0.5);
          const ok = gambarKanvas(ctx, L.garisPustaka(it.ikon), x + 8, y + 6, w - 16, h - 24);
          if (!ok) kotakKosong(ctx, x + 10, y + 10, w - 20, h - 32, it.ikon);
          L.tulis(ctx, L.datar(L.tb({ id: it.id, en: it.en }, L.kosakataAktif ? 'id' : bhs), ' / ') + (L.kosakataAktif ? ` (${it.en})` : ''), x + w / 2, y + h - 15, { ukuran: 5.2, rata: 'center', jenis: 'judul', lebar: w - 10 });
          if (opsi.contoh) L.gambarPustaka(ctx, it.ikon, x + w - 20, y + 6, 14, 14);
        });
        return;
      }
      gambarLama(ctx, area, d, og, konteks, opsi);
    };
    M.ringkas = opsi => opsi.pola === 'tokoh' ? `tokoh ${opsi.gambar || 'acak'}` : opsi.pola === 'ikon' ? `ikon ${opsi.tema}` : opsi.pola;
  }

  /* ======================= WARNAI SESUAI ANGKA ======================= */
  const warnaAngka = [
    null,
    { hex: '#E5484D', id: 'merah', en: 'red' }, { hex: '#F7A8B8', id: 'merah muda', en: 'pink' }, { hex: '#9A6240', id: 'cokelat', en: 'brown' },
    { hex: '#3B82C4', id: 'biru', en: 'blue' }, { hex: '#A9DCF2', id: 'biru muda', en: 'light blue' }, { hex: '#5BAE5B', id: 'hijau', en: 'green' },
    { hex: '#FFD23F', id: 'kuning', en: 'yellow' }, { hex: '#F28C28', id: 'jingga', en: 'orange' }, { hex: '#9B6CC4', id: 'ungu', en: 'purple' }
  ];
  const dalamHati = (u, v, cx, cy, s) => { const x = (u - cx) / s, y = -(v - cy) / s + 0.1; const q = x * x + y * y - 0.3; return q * q * q - x * x * y * y * y < 0; };
  const dalamBintang = (u, v, cx, cy, R) => {
    const t = Math.atan2(v - cy, u - cx) + Math.PI / 2, r = Math.hypot(u - cx, v - cy);
    const seg = (2 * Math.PI) / 5, a = ((t % seg) + seg) % seg, k = Math.abs(a - seg / 2) / (seg / 2);
    return r < R * (0.45 + 0.55 * k * k);
  };
  const gambarAngka = {
    rumah: { nama: { id: 'Rumah Pipit', en: "Pipit's house" }, f: (u, v) => {
      if (Math.hypot(u - 0.84, v - 0.13) < 0.08) return 7;
      if (v > 0.84) return 6;
      if (u > 0.44 && u < 0.56 && v > 0.62 && v <= 0.84) return 3;
      if (((u > 0.27 && u < 0.39) || (u > 0.61 && u < 0.73)) && v > 0.55 && v < 0.67) return 4;
      if (u > 0.22 && u < 0.78 && v > 0.46 && v <= 0.84) return 7 + 1; // jingga dinding
      if (v > 0.2 && v <= 0.46 && Math.abs(u - 0.5) < (v - 0.2) / 0.26 * 0.36) return 1;
      return 5;
    } },
    ikan: { nama: { id: 'Ikan di kolam', en: 'Fish in the pond' }, f: (u, v) => {
      if (Math.hypot(u - 0.38, v - 0.46) < 0.035) return 3;
      const dx = (u - 0.48) / 0.3, dy = (v - 0.5) / 0.19;
      if (dx * dx + dy * dy < 1) return Math.abs(u - 0.5) < 0.05 || Math.abs(u - 0.62) < 0.04 ? 7 : 8;
      if (u > 0.74 && u < 0.92 && Math.abs(v - 0.5) < (u - 0.74) * 1.1) return 8;
      if ([[0.2, 0.2, 0.05], [0.28, 0.1, 0.035], [0.15, 0.32, 0.03]].some(([a, b, r]) => Math.hypot(u - a, v - b) < r)) return 5;
      if (v > 0.86) return 6;
      return 4;
    } },
    hati: { nama: { id: 'Hati untuk Ibu', en: 'A heart for Mom' }, f: (u, v) => {
      if (dalamHati(u, v, 0.5, 0.52, 0.22)) return 2;
      if (dalamHati(u, v, 0.5, 0.5, 0.4)) return 1;
      return (Math.floor(u * 8) + Math.floor(v * 8)) % 2 ? 9 : 5;
    } },
    bintang: { nama: { id: 'Bintang Pak RT', en: "Pak RT's star" }, f: (u, v) => {
      if (dalamBintang(u, v, 0.5, 0.52, 0.18)) return 8;
      if (dalamBintang(u, v, 0.5, 0.52, 0.42)) return 7;
      return v > 0.5 ? 9 : 4;
    } }
  };
  function gambarWarnaiAngka(ctx, area, d, og, konteks) {
    const bhs = konteks.bahasa, kunci = og && og.kunci, P = gambarAngka[d.pola] || gambarAngka.rumah;
    const leg = kunci ? 0 : 22;
    const n = d.kolom, sel = Math.min(area.w / n, (area.h - leg) / Math.round(n * 1.1));
    const bar = Math.floor((area.h - leg) / sel), lebar = sel * n, x0 = area.x + (area.w - lebar) / 2, y0 = area.y;
    const dipakai = new Set();
    ctx.save(); ctx.lineWidth = kunci ? 0.15 : 0.3; ctx.strokeStyle = L.warna.garis;
    for (let j = 0; j < bar; j++) for (let i = 0; i < n; i++) {
      const x = x0 + i * sel, y = y0 + j * sel, miring = (i + j) % 2 === 0;
      const segitiga = miring ? [[[x, y], [x + sel, y], [x, y + sel]], [[x + sel, y], [x + sel, y + sel], [x, y + sel]]] : [[[x, y], [x + sel, y], [x + sel, y + sel]], [[x, y], [x + sel, y + sel], [x, y + sel]]];
      segitiga.forEach(t => {
        const cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cy = (t[0][1] + t[1][1] + t[2][1]) / 3;
        const no = P.f((cx - x0) / lebar, (cy - y0) / (bar * sel)); dipakai.add(no);
        ctx.beginPath(); ctx.moveTo(t[0][0], t[0][1]); ctx.lineTo(t[1][0], t[1][1]); ctx.lineTo(t[2][0], t[2][1]); ctx.closePath();
        if (kunci) { ctx.fillStyle = warnaAngka[no].hex; ctx.fill(); }
        ctx.stroke();
        if (!kunci) { ctx.font = L.fontPx(Math.max(2.2, sel * 0.26), 'isi'); ctx.fillStyle = '#6E5F67'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(no), cx, cy + 0.2); }
      });
    }
    ctx.restore();
    if (kunci) return;
    // legenda
    const daftar = [...dipakai].sort((a, b) => a - b), ly = y0 + bar * sel + 6, lw = Math.min(42, area.w / daftar.length);
    daftar.forEach((no, i) => {
      const x = area.x + (area.w - lw * daftar.length) / 2 + i * lw;
      L.kotakBulat(ctx, x + 1, ly, 8, 8, 2, warnaAngka[no].hex, L.warna.garis, 0.4);
      L.tulis(ctx, `${no}`, x + 5, ly + 1.4, { ukuran: 3.6, rata: 'center', jenis: 'judul', warna: '#FFFFFF' });
      L.tulis(ctx, L.datar(L.tb({ id: warnaAngka[no].id, en: warnaAngka[no].en }, bhs), ' / '), x + 11, ly + 1, { ukuran: 3.2, lebar: lw - 12 });
    });
  }
  L.mesin.warnai_angka = {
    nama: { id: 'Warnai sesuai angka', en: 'Colour by number' }, kelompok: 'kreasi', tokoh: 'pipit_berpikir',
    opsiBawaan: { pola: 'rumah', tingkat: 'mudah' },
    opsiUI: [
      { kunci: 'pola', label: 'Gambar', jenis: 'pilih', pilihan: Object.entries(gambarAngka).map(([k, v]) => [k, v.nama.id]) },
      { kunci: 'tingkat', label: 'Ukuran petak', jenis: 'pilih', pilihan: [['mudah', 'Besar (TK)'], ['sedang', 'Sedang'], ['sulit', 'Kecil (SD)']] }
    ],
    judul: (opsi, bhs) => L.tb((gambarAngka[opsi.pola] || gambarAngka.rumah).nama, bhs),
    instruksi: (opsi, bhs) => L.tb({ id: 'Warnai setiap segitiga sesuai angkanya. Gambar apa yang muncul?', en: 'Colour each triangle by its number. What picture appears?' }, bhs),
    buat: (rng, opsi) => ({ pola: opsi.pola || 'rumah', kolom: opsi.tingkat === 'sulit' ? 16 : opsi.tingkat === 'sedang' ? 12 : 9 }),
    gambar: gambarWarnaiAngka, ringkas: opsi => `${opsi.pola}, ${opsi.tingkat}`
  };

  /* ======================= PASANGKAN (gambar ↔ nama) ======================= */
  function buatPasangkan(rng, opsi, konteks) {
    const n = Math.max(3, Math.min(6, Number(opsi.jumlah) || 5));
    let item;
    if (opsi.sumber === 'tokoh') {
      const per = {};
      poseTokoh().forEach(e => { (per[e.tokoh] = per[e.tokoh] || []).push(e.id); });
      item = rng.kocok(Object.keys(per)).slice(0, n).map(t => ({ gambar: rng.pilih(per[t]), label: { id: L.namaTokoh(t), en: L.namaTokoh(t) } }));
    } else {
      const t = L.ambilTema(opsi.tema || 'hewan'), berIkon = t.kata.filter(k => k.ikon);
      item = berIkon.length ? rng.kocok(berIkon).slice(0, n).map(k => ({ gambar: k.ikon, label: opsi.utamaEn && konteks.bahasa === 'dwi' ? { id: k.en, en: k.id } : { id: k.id, en: k.en } }))
        : rng.kocok(t.kata).slice(0, n).map(k => ({ gambar: null, kiri: k.id, label: { id: k.en, en: k.en } }));
    }
    const kanan = rng.kocok(item.map((_, i) => i));
    return { item, kanan };
  }
  function gambarPasangkan(ctx, area, d, og, konteks) {
    const bhs = konteks.bahasa, kunci = og && og.kunci, n = d.item.length, h = area.h / n;
    const xKiri = area.x + 4, wKiri = Math.min(52, area.w * 0.32), xTitikKiri = xKiri + wKiri + 6;
    const wKanan = area.w * 0.36, xKanan = area.x + area.w - wKanan - 2, xTitikKanan = xKanan - 6;
    const titikKiri = [], titikKanan = [];
    d.item.forEach((it, i) => {
      const y = area.y + i * h, cy = y + h / 2;
      L.kotakBulat(ctx, xKiri, y + 2, wKiri, h - 4, 4, '#FFFFFF', L.warna.garis, 0.5);
      if (!it.gambar) L.tulis(ctx, it.kiri, xKiri + wKiri / 2, y + h / 2 - 4, { ukuran: 6, rata: 'center', jenis: 'judul', lebar: wKiri - 6 });
      else if (!L.gambarPustaka(ctx, it.gambar, xKiri + 3, y + 4, wKiri - 6, h - 8)) kotakKosong(ctx, xKiri + 3, y + 4, wKiri - 6, h - 8, it.gambar);
      titikKiri.push([xTitikKiri, cy]);
    });
    d.kanan.forEach((idx, j) => {
      const y = area.y + j * h, cy = y + h / 2, it = d.item[idx];
      L.kotakBulat(ctx, xKanan, cy - 9, wKanan, 18, 9, j % 2 ? L.warna.sorot2 : L.warna.sorot1, L.warna.garis, 0.5);
      const t = L.tb(it.label, L.kosakataAktif && it.gambar ? 'dwi' : bhs);
      L.tulis(ctx, t, xKanan + wKanan / 2, cy - (bhs === 'dwi' && it.label.id !== it.label.en ? 6.5 : 4), { ukuran: 6, rata: 'center', jenis: 'judul', lebar: wKanan - 6, ukuranEn: 3.6 });
      titikKanan[idx] = [xTitikKanan, cy];
    });
    if (kunci) {
      ctx.save(); ctx.strokeStyle = L.warna.aksen; ctx.lineWidth = 1.2;
      d.item.forEach((_, i) => { ctx.beginPath(); ctx.moveTo(...titikKiri[i]); ctx.lineTo(...titikKanan[i]); ctx.stroke(); });
      ctx.restore();
    }
    [...titikKiri, ...titikKanan].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fillStyle = L.warna.garis; ctx.fill(); });
  }
  L.mesin.pasangkan = {
    nama: { id: 'Pasangkan', en: 'Match it' }, kelompok: 'teka-teki', tokoh: 'pipit_menunjuk',
    opsiBawaan: { sumber: 'tokoh', tema: 'hewan', jumlah: 5 },
    opsiUI: [
      { kunci: 'sumber', label: 'Pasangkan', jenis: 'pilih', pilihan: [['tokoh', 'Tokoh dengan namanya'], ['tema', 'Gambar dengan kata (tema)']] },
      { kunci: 'tema', label: 'Tema', jenis: 'tema' },
      { kunci: 'jumlah', label: 'Jumlah pasangan (3–6)', jenis: 'angka' }
    ],
    judul: (opsi, bhs) => L.tb(opsi.sumber === 'tokoh' ? { id: 'Kenalan, yuk!', en: 'Meet the gang!' } : { id: `Pasangkan: ${L.ambilTema(opsi.tema).nama.id}`, en: `Match: ${L.ambilTema(opsi.tema).nama.en}` }, bhs),
    instruksi: (opsi, bhs) => L.tb(opsi.sumber === 'tokoh' ? { id: 'Tarik garis dari setiap tokoh ke namanya.', en: 'Draw a line from each character to their name.' } : { id: 'Tarik garis dari setiap gambar ke katanya.', en: 'Draw a line from each picture to its word.' }, bhs),
    buat: buatPasangkan, gambar: gambarPasangkan, ringkas: opsi => `${opsi.sumber}, ${opsi.jumlah || 5}`
  };

  /* ======================= KARTU ANGGOTA ======================= */
  function gambarAnggota(ctx, area, d, og, konteks) {
    const bhs = konteks.bahasa, hK = (area.h - 8) / 2;
    [0, 1].forEach(k => {
      const x = area.x, y = area.y + k * (hK + 8), w = area.w;
      ctx.save(); ctx.setLineDash([2, 1.4]); ctx.strokeStyle = '#9A8E95'; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.roundRect(x, y, w, hK, 4); ctx.stroke(); ctx.restore();
      L.kotakBulat(ctx, x + 4, y + 4, w - 8, hK - 8, 6, k ? L.warna.sorot2 : L.warna.sorot1, L.warna.garis, 0.8);
      L.kotakBulat(ctx, x + 4, y + 4, w - 8, 17, 6, L.warna.aksen, L.warna.garis, 0.8);
      L.tulis(ctx, L.datar(L.tb({ id: 'KARTU ANGGOTA · Klub Sahabat Pipit', en: 'MEMBER CARD · Pipit\'s Friends Club' }, bhs), ' / '), x + w / 2, y + 8.5, { ukuran: 5.4, rata: 'center', jenis: 'judul', warna: '#FFFFFF', lebar: w - 20 });
      const fx = x + 10, fy = y + 26, fw = 38, fh = hK - 38;
      L.kotakBulat(ctx, fx, fy, fw, fh, 3, '#FFFFFF', L.warna.garis, 0.5);
      L.tulis(ctx, L.datar(L.tb({ id: 'Gambar dirimu', en: 'Draw yourself' }, bhs), ' / '), fx + fw / 2, fy + fh / 2 - 3, { ukuran: 3.4, rata: 'center', warna: '#9A8E95', lebar: fw - 4 });
      const kol = fx + fw + 8, wk = w * 0.42;
      [{ id: 'Nama', en: 'Name' }, { id: 'Umur', en: 'Age' }, { id: 'Hobi', en: 'Hobby' }, { id: 'Tokoh favorit', en: 'Favourite character' }].forEach((q, i) => {
        const yy = fy + 2 + i * ((fh - 4) / 4);
        L.tulis(ctx, L.datar(L.tb(q, bhs), ' / '), kol, yy, { ukuran: 4, jenis: 'judul' });
        ctx.save(); ctx.strokeStyle = L.warna.abu; ctx.lineWidth = 0.35; ctx.setLineDash([1, 0.9]); ctx.beginPath(); ctx.moveTo(kol, yy + 11); ctx.lineTo(kol + wk, yy + 11); ctx.stroke(); ctx.restore();
      });
      L.gambarPustaka(ctx, k ? 'pakrt_main' : 'pipit_melambai', x + w - 52, y + 22, 42, hK - 32);
      L.stempel(ctx, x + w - 22, y + hK - 20, 10, bhs);
    });
  }
  L.mesin.anggota = {
    nama: { id: 'Kartu anggota klub', en: 'Club member card' }, kelompok: 'kreasi', tanpaKunci: true, tokoh: 'pipit_melambai',
    opsiBawaan: {}, opsiUI: [],
    judul: (opsi, bhs) => L.tb({ id: 'Kartu anggota Klub Sahabat Pipit', en: "Pipit's Friends Club card" }, bhs),
    instruksi: (opsi, bhs) => L.tb({ id: 'Isi kartumu dan gambar dirimu. Kartu kedua untuk saudara atau temanmu!', en: 'Fill in your card and draw yourself. The second card is for a sibling or friend!' }, bhs),
    buat: () => ({}), gambar: gambarAnggota, ringkas: () => ''
  };

  /* ======================= RESEP ======================= */
  if (!L.resep) return;
  const R = L.resep;
  // ---- gratis: utuh, tanpa tanda air, boleh dibagikan dengan kredit; ditutup halaman ajakan ke paket lanjutan ----
  R.gratis_kenalan = {
    nama: 'GRATIS · Kenalan Keluarga Pipit',
    paket: { gratis: true, judul: { id: 'Kenalan dengan Keluarga Pipit', en: "Meet Pipit's Family" }, subjudul: { id: 'Lembar gratis: tokoh, teka-teki, dan kartu anggota klub', en: 'Free pack: characters, puzzles and a club card' },
      lini: 'anak', usia: '4–9', bingkai: 'biasa', kataKunci: 'KENALAN', tokohCover: 'pipit_melambai', palet: { id: 'langit' },
      lanjutan: { judul: { id: 'Misi Libur Pipit (14 misi)', en: "Pipit's Holiday Missions (14 missions)" }, kataKunci: 'MISI' } },
    halaman: [
      { mesin: 'pasangkan', opsi: { sumber: 'tokoh', jumlah: 5 } },
      { mesin: 'mewarnai', opsi: { pola: 'tokoh', gambar: 'pakrt_main', contoh: true } },
      { mesin: 'labirin', opsi: { tingkat: 'mudah', bentuk: 'kucing', cerita: 2 } },
      { mesin: 'carikata', opsi: { tema: 'kos', tingkat: 'mudah' } },
      { mesin: 'anggota', opsi: {} }
    ]
  };
  R.gratis_akhir_pekan = {
    nama: 'GRATIS · Tantangan Akhir Pekan Pipit',
    paket: { gratis: true, judul: { id: 'Tantangan Akhir Pekan Pipit', en: "Pipit's Weekend Challenge" }, subjudul: { id: 'Lima teka-teki gratis untuk akhir pekan seru', en: 'Five free puzzles for a fun weekend' },
      lini: 'anak', usia: '5–9', bingkai: 'misi', kataKunci: 'AKHIRPEKAN', tokohCover: 'pipit_menang', palet: { id: 'lavender' },
      lanjutan: { judul: { id: '20 Labirin Petualangan Pipit', en: "Pipit's 20 Maze Adventures" }, kataKunci: 'LABIRIN' } },
    halaman: [
      { mesin: 'labirin', opsi: { tingkat: 'sedang', bentuk: 'bintang', cerita: 4 } },
      { mesin: 'sudoku', opsi: { tingkat: 'mudah', tema: 'mainan' } },
      { mesin: 'sandi', opsi: { jenis: 'simbol' } },
      { mesin: 'warnai_angka', opsi: { pola: 'ikan', tingkat: 'mudah' } },
      { mesin: 'pasangkan', opsi: { sumber: 'tema', tema: 'alam', jumlah: 5 } },
      { mesin: 'sertifikat', opsi: {} }
    ]
  };
  R.gratis_hari_ibu = {
    nama: 'GRATIS · Kartu & Kupon Mini Hari Ibu',
    paket: { gratis: true, judul: { id: 'Kartu & Kupon Mini untuk Ibu', en: 'Mini Card & Coupons for Mom' }, subjudul: { id: 'Hadiah kecil buatan anak untuk Hari Ibu', en: 'A little handmade gift for Mom' },
      lini: 'anak', usia: '4–9', bingkai: 'biasa', kataKunci: 'KUPON', tokohCover: 'busigap_tepuk', palet: { id: 'hariibu' },
      lanjutan: { judul: { id: 'Hadiah Hari Ibu dari Pipit (14 lembar)', en: "Pipit's Gifts for Mom (14 pages)" }, kataKunci: 'IBU' } },
    halaman: [
      { mesin: 'kartu', opsi: { motif: 'hati', ucapan: 'ibu' } },
      { mesin: 'kupon', opsi: { kosong: 2 } },
      { mesin: 'warnai_angka', opsi: { pola: 'hati', tingkat: 'mudah' } }
    ]
  };
  R.gratis_hemat7 = {
    nama: 'GRATIS · Tantangan Hemat 7 Hari (dewasa)',
    paket: { gratis: true, judul: { id: 'Tantangan Hemat 7 Hari bareng Dodo', en: '7-Day Money Challenge with Dodo' }, subjudul: { id: 'Bertahan sampai gajian, satu hari satu langkah', en: 'Make it to payday, one day at a time' },
      lini: 'dewasa', usia: '', bingkai: 'biasa', kataKunci: 'HEMAT7', tokohCover: 'dodo_receh', palet: { id: 'mint' },
      lanjutan: { judul: { id: 'Tantangan Hemat 30 Hari', en: '30-Day Money Challenge' }, kataKunci: 'HEMAT' } },
    halaman: [
      { mesin: 'pelacak', opsi: { varian: 'hemat', hari: 7, pola: 'naik', kelipatan: 2 } },
      { mesin: 'pelacak', opsi: { varian: 'kebiasaan', hari: 7 }, judul: { id: 'Kebiasaan hemat 7 hari', en: '7-day money habits' } },
      { mesin: 'pelacak', opsi: { varian: 'anggaran' } }
    ]
  };
  // ---- berbayar tambahan ----
  R.belanja_warung = {
    nama: 'Belanja ke Warung bareng Pipit',
    paket: { judul: { id: 'Belanja ke Warung bareng Pipit', en: 'Shopping with Pipit' }, subjudul: { id: 'Belajar mengenal uang, belanja, dan kembalian', en: 'Learning money, shopping and change' },
      lini: 'anak', usia: '5–9', bingkai: 'misi', kataKunci: 'WARUNG', tokohCover: 'dodo_receh', palet: { id: 'mint' } },
    halaman: [
      { mesin: 'pasangkan', opsi: { sumber: 'tema', tema: 'makanan', jumlah: 5 } },
      { mesin: 'berhitung', opsi: { format: 'gambar', tingkat: 'mudah', tema: 'buah' } },
      { mesin: 'uang', opsi: { format: 'hitung', tingkat: 'mudah' } },
      { mesin: 'uang', opsi: { format: 'hitung', tingkat: 'sedang' } },
      { mesin: 'uang', opsi: { format: 'kembalian', tingkat: 'mudah', tema: 'makanan' } },
      { mesin: 'uang', opsi: { format: 'kembalian', tingkat: 'sedang', tema: 'mainan' } },
      { mesin: 'berhitung', opsi: { format: 'cerita', operasi: 'kurang', tingkat: 'sedang' } },
      { mesin: 'labirin', opsi: { tingkat: 'sedang', bentuk: 'kotak', cerita: 3 } },
      { mesin: 'carikata', opsi: { tema: 'makanan', tingkat: 'mudah' } },
      { mesin: 'bingo', opsi: { tema: 'makanan', ukuran: '3' } },
      { mesin: 'pelacak', opsi: { varian: 'bintang' } },
      { mesin: 'sertifikat', opsi: { judul: { id: 'Piagam Jago Belanja', en: 'Smart Shopper Award' } } }
    ]
  };
  R.huruf_az = {
    nama: 'Menebalkan Huruf A–Z bersama Pipit',
    paket: { judul: { id: 'Menebalkan Huruf A–Z bersama Pipit', en: 'Trace A to Z with Pipit' }, subjudul: { id: 'Latihan huruf besar, huruf kecil, dan kata pertama', en: 'Uppercase, lowercase and first words' },
      lini: 'anak', usia: '4–6', bingkai: 'biasa', kataKunci: 'HURUF', tokohCover: 'pipit_menulis', palet: { id: 'persik' } },
    halaman: [0, 8, 16, 24].map(m => ({ mesin: 'menebalkan', opsi: { isi: 'huruf_besar', mulai: m } }))
      .concat([0, 8, 16, 24].map(m => ({ mesin: 'menebalkan', opsi: { isi: 'huruf_kecil', mulai: m } })))
      .concat(['buah', 'hewan', 'kendaraan', 'sekolah'].map(t => ({ mesin: 'menebalkan', opsi: { isi: 'kata', tema: t } })))
      .concat([{ mesin: 'pasangkan', opsi: { sumber: 'tema', tema: 'hewan', jumlah: 6 } }, { mesin: 'carikata', opsi: { tema: 'buah', tingkat: 'mudah' } }, { mesin: 'sertifikat', opsi: { judul: { id: 'Piagam Jago Menulis', en: 'Super Writer Award' } } }])
  };
  R.jam_rutinitas = {
    nama: 'Belajar Jam & Rutinitas Harian',
    paket: { judul: { id: 'Belajar Jam & Rutinitas bareng Pipit', en: 'Telling Time & Daily Routines with Pipit' }, subjudul: { id: 'Membaca jam, menggambar jarum, dan jadwal harianku', en: 'Read clocks, draw the hands and plan my day' },
      lini: 'anak', usia: '6–9', bingkai: 'misi', kataKunci: 'JAM', tokohCover: 'pipit_berpikir', palet: { id: 'langit' } },
    halaman: [
      { mesin: 'jam', opsi: { format: 'baca', tingkat: 'mudah' } }, { mesin: 'jam', opsi: { format: 'baca', tingkat: 'sedang' } },
      { mesin: 'jam', opsi: { format: 'gambar', tingkat: 'mudah' } }, { mesin: 'jam', opsi: { format: 'gambar', tingkat: 'sedang' } },
      { mesin: 'jam', opsi: { format: 'campur', tingkat: 'sedang' } }, { mesin: 'jam', opsi: { format: 'campur', tingkat: 'sulit' } },
      { mesin: 'pasangkan', opsi: { sumber: 'tema', tema: 'hari', jumlah: 5 } },
      { mesin: 'menebalkan', opsi: { isi: 'kata', tema: 'hari' } },
      { mesin: 'pelacak', opsi: { varian: 'jadwal' } },
      { mesin: 'pelacak', opsi: { varian: 'bintang' } },
      { mesin: 'sertifikat', opsi: { judul: { id: 'Piagam Tepat Waktu', en: 'Right on Time Award' } } }
    ]
  };
  R.english_words = {
    nama: 'My First English Words with Pipit (dwibahasa)',
    paket: { bahasa: 'dwi', judul: { id: 'Kata Bahasa Inggris Pertamaku', en: 'My First English Words with Pipit' }, subjudul: { id: 'Belajar kosakata bahasa Inggris lewat gambar dan permainan', en: 'Learn English words through pictures and games' },
      lini: 'anak', usia: '5–9', bingkai: 'misi', kataKunci: 'ENGLISH', tokohCover: 'pipit_menunjuk', palet: { id: 'lavender' } },
    halaman: ['buah', 'hewan', 'kendaraan', 'sekolah'].flatMap(t => [
      { mesin: 'pasangkan', opsi: { sumber: 'tema', tema: t, jumlah: 5, utamaEn: true } },
      { mesin: 'menebalkan', opsi: { isi: 'kata', tema: t } }
    ]).concat([
      { mesin: 'carikata', opsi: { tema: 'warna', tingkat: 'mudah' } }, { mesin: 'carikata', opsi: { tema: 'tubuh', tingkat: 'mudah' } },
      { mesin: 'bingo', opsi: { tema: 'hewan', ukuran: '3' } },
      { mesin: 'sertifikat', opsi: { judul: { id: 'Piagam Jago Bahasa Inggris', en: 'English Star Award' } } }
    ])
  };
  R.buku_mewarnai = {
    nama: 'Buku Mewarnai Kos Tanggal Tua',
    paket: { judul: { id: 'Buku Mewarnai Pipit & Kawan-kawan', en: 'Pipit & Friends Colouring Book' }, subjudul: { id: 'Tokoh, gambar seru, dan warnai sesuai angka', en: 'Characters, fun pictures and colour by number' },
      lini: 'anak', usia: '3–8', bingkai: 'biasa', kataKunci: 'WARNAI', tokohCover: 'pipit_menang', palet: { id: 'persik' } },
    halaman: ['pipit_melambai', 'dodo_jempol', 'tata_membaca', 'pakrt_tidur', 'busigap_tepuk', 'pipit_menang', 'pakrt_main', 'dodo_paket', 'mbah_senyum', 'pipit_mencari']
      .map(g => ({ mesin: 'mewarnai', opsi: { pola: 'tokoh', gambar: g, contoh: true } }))
      .concat(['hewan', 'kendaraan', 'buah', 'mainan'].map(t => ({ mesin: 'mewarnai', opsi: { pola: 'ikon', tema: t, contoh: true } })))
      .concat(['rumah', 'ikan', 'bintang', 'hati'].map(p => ({ mesin: 'warnai_angka', opsi: { pola: p, tingkat: 'mudah' } })))
      .concat([{ mesin: 'mewarnai', opsi: { pola: 'buket', teks: 'PIPIT' } }, { mesin: 'sertifikat', opsi: { judul: { id: 'Piagam Pewarna Hebat', en: 'Colouring Champion Award' } } }])
  };
})();
