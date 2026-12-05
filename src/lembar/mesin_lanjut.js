/* Mesin dorongan 2: TTS bergambar, Sudoku bergambar, Sandi Rahasia, Mengenal Uang, Membaca Jam. */
window.KTT = window.KTT || {};
(function () {
  const L = KTT.L;
  L.mesin = L.mesin || {};
  const bersih = k => k.toUpperCase().replace(/[^A-Z]/g, '');

  /* ======================= TTS BERGAMBAR ======================= */
  function buatTts(rng, opsi, konteks) {
    const tema = L.ambilTema(opsi.tema || 'buah');
    const bhs = konteks.bahasa === 'id' ? 'id' : 'en';
    const maks = { mudah: 5, sedang: 7, sulit: 9 }[opsi.tingkat] || 7;
    const kata = rng.kocok(tema.kata).map(k => ({ ...k, isi: bersih(k[bhs]) })).filter(k => k.isi.length >= 3 && k.isi.length <= 11);
    let terbaik = null;
    for (let coba = 0; coba < 25; coba++) {
      const urut = rng.kocok(kata).sort((a, b) => b.isi.length - a.isi.length);
      const sel = new Map(); const taruh = [];
      const kunci = (x, y) => x + ',' + y;
      const bisa = (k, x, y, dx, dy) => {
        let silang = 0;
        if (sel.has(kunci(x - dx, y - dy)) || sel.has(kunci(x + dx * k.isi.length, y + dy * k.isi.length))) return -1;
        for (let i = 0; i < k.isi.length; i++) {
          const cx = x + dx * i, cy = y + dy * i, ada = sel.get(kunci(cx, cy));
          if (ada) { if (ada.h !== k.isi[i] || ada[dx ? 'h_' : 'v_']) return -1; silang++; }
          else if (sel.has(kunci(cx + dy, cy + dx)) || sel.has(kunci(cx - dy, cy - dx))) return -1;
        }
        return silang;
      };
      const pasang = (k, x, y, dx, dy) => {
        for (let i = 0; i < k.isi.length; i++) {
          const kk = kunci(x + dx * i, y + dy * i), ada = sel.get(kk) || { h: k.isi[i] };
          ada[dx ? 'h_' : 'v_'] = true; sel.set(kk, ada);
        }
        taruh.push({ k, x, y, dx, dy });
      };
      pasang(urut[0], 0, 0, 1, 0);
      for (const k of urut.slice(1)) {
        if (taruh.length >= maks) break;
        const calon = [];
        for (const t of taruh) for (let i = 0; i < t.k.isi.length; i++) for (let j = 0; j < k.isi.length; j++) {
          if (t.k.isi[i] !== k.isi[j]) continue;
          const dx = t.dx ? 0 : 1, dy = t.dx ? 1 : 0;
          const x = t.x + t.dx * i - dx * j, y = t.y + t.dy * i - dy * j;
          const s = bisa(k, x, y, dx, dy);
          if (s > 0) calon.push({ x, y, dx, dy, s });
        }
        if (calon.length) { const c = rng.pilih(calon.filter(c => c.s === Math.max(...calon.map(z => z.s)))); pasang(k, c.x, c.y, c.dx, c.dy); }
      }
      if (!terbaik || taruh.length > terbaik.taruh.length) terbaik = { taruh, sel };
      if (taruh.length >= maks) break;
    }
    const xs = [...terbaik.sel.keys()].map(k => +k.split(',')[0]), ys = [...terbaik.sel.keys()].map(k => +k.split(',')[1]);
    const x0 = Math.min(...xs), y0 = Math.min(...ys);
    const lebar = Math.max(...xs) - x0 + 1, tinggi = Math.max(...ys) - y0 + 1;
    const sel = []; terbaik.sel.forEach((v, k) => { const [x, y] = k.split(',').map(Number); sel.push({ x: x - x0, y: y - y0, h: v.h }); });
    // penomoran
    const awal = terbaik.taruh.map(t => ({ ...t, x: t.x - x0, y: t.y - y0 })).sort((a, b) => a.y - b.y || a.x - b.x);
    const nomor = new Map(); let n = 0;
    awal.forEach(t => { const k = t.x + ',' + t.y; if (!nomor.has(k)) nomor.set(k, ++n); t.no = nomor.get(k); });
    return { lebar, tinggi, sel, kata: awal, nomor: [...nomor.entries()] };
  }

  function gambarTts(ctx, area, d, og, konteks) {
    const bhs = konteks.bahasa;
    const tinggiPetunjuk = Math.ceil(d.kata.length / 2) * 17 + 14;
    const s = Math.min(area.w / d.lebar, (area.h - tinggiPetunjuk - 6) / d.tinggi, 16);
    const ox = area.x + (area.w - s * d.lebar) / 2, oy = area.y;
    ctx.save();
    d.sel.forEach(c => {
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.5;
      ctx.fillRect(ox + c.x * s, oy + c.y * s, s, s); ctx.strokeRect(ox + c.x * s, oy + c.y * s, s, s);
      if (og.kunci) { ctx.fillStyle = L.warna.jejak; ctx.font = L.fontPx(s * 0.6, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c.h, ox + (c.x + 0.5) * s, oy + (c.y + 0.58) * s); }
    });
    d.nomor.forEach(([k, no]) => { const [x, y] = k.split(',').map(Number); ctx.fillStyle = L.warna.tinta; ctx.font = L.fontPx(s * 0.28, 'isi'); ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(String(no), ox + x * s + 0.6, oy + y * s + 0.3); });
    // petunjuk bergambar
    const y0 = oy + s * d.tinggi + 8;
    const judulKol = [L.tb({ id: 'Mendatar', en: 'Across' }, bhs), L.tb({ id: 'Menurun', en: 'Down' }, bhs)];
    [1, 0].forEach((arah, kol) => {
      const x = area.x + kol * area.w / 2;
      L.tulis(ctx, judulKol[kol], x, y0, { ukuran: 4.8, jenis: 'judul', ukuranEn: 3.4 });
      d.kata.filter(t => t.dx === arah).forEach((t, i) => {
        const y = y0 + 10 + i * 17;
        ctx.fillStyle = L.warna.tinta; ctx.font = L.fontPx(5, 'judul'); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(`${t.no}.`, x, y + 7);
        const ada = t.k.ikon && L.gambarPustaka(ctx, t.k.ikon, x + 8, y, 15, 14, 'kiri');
        const petunjuk = ada ? `(${t.k.isi.length})` : `${bhs === 'id' || L.kosakataAktif ? t.k.en : t.k.id} (${t.k.isi.length})`;
        ctx.font = L.fontPx(4.2, 'isi'); ctx.fillText(petunjuk, x + (ada ? 25 : 8), y + 7);
      });
    });
    ctx.restore();
  }

  L.mesin.tts = {
    nama: { id: 'TTS bergambar', en: 'Picture Crossword' }, kelompok: 'teka-teki', tokoh: 'tata_menjelaskan',
    opsiBawaan: { tema: 'buah', tingkat: 'sedang' },
    opsiUI: [{ kunci: 'tema', label: 'Tema', jenis: 'tema' }, { kunci: 'tingkat', label: 'Jumlah kata', jenis: 'pilih', pilihan: [['mudah', 'Sedikit (±5)'], ['sedang', 'Sedang (±7)'], ['sulit', 'Banyak (±9)']] }],
    judul: (opsi, bhs) => L.tb({ id: `TTS ${L.ambilTema(opsi.tema).nama.id.toLowerCase()}`, en: `${L.ambilTema(opsi.tema).nama.en} Crossword` }, bhs),
    instruksi: (opsi, bhs) => L.tb({ id: 'Lihat gambarnya, lalu tulis namanya di kotak bernomor. Angka dalam kurung = jumlah huruf.', en: 'Look at each picture and write its name in the numbered boxes. The number in brackets is how many letters.' }, bhs),
    buat: buatTts, gambar: gambarTts, ringkas: opsi => `${opsi.tema}, ${opsi.tingkat}`
  };

  /* ======================= SUDOKU BERGAMBAR ======================= */
  function buatSudoku(rng, opsi) {
    const n = opsi.tingkat === 'sulit' ? 6 : 4, bw = n === 6 ? 3 : 2, bh = 2;
    const g = Array(n * n).fill(0);
    const boleh = (i, v) => { const r = Math.floor(i / n), c = i % n;
      for (let k = 0; k < n; k++) if (g[r * n + k] === v || g[k * n + c] === v) return false;
      const br = Math.floor(r / bh) * bh, bc = Math.floor(c / bw) * bw;
      for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) if (g[(br + y) * n + bc + x] === v) return false; return true; };
    const isi = i => { if (i === n * n) return true; for (const v of rng.kocok(Array.from({ length: n }, (_, k) => k + 1))) { if (boleh(i, v)) { g[i] = v; if (isi(i + 1)) return true; g[i] = 0; } } return false; };
    isi(0);
    const solusi = g.slice();
    const hitung = (batas) => { let jml = 0; const rek = () => { const i = g.indexOf(0); if (i < 0) { jml++; return; } for (let v = 1; v <= n && jml < batas; v++) if (boleh(i, v)) { g[i] = v; rek(); g[i] = 0; } }; rek(); return jml; };
    const target = { mudah: 9, sedang: 6, sulit: 16 }[opsi.tingkat] || 6;
    for (const i of rng.kocok(Array.from({ length: n * n }, (_, k) => k))) {
      if (g.filter(Boolean).length <= target) break;
      const lama = g[i]; g[i] = 0;
      if (hitung(2) !== 1) g[i] = lama;
    }
    const tema = L.ambilTema(opsi.tema || 'buah');
    const simbol = rng.kocok(tema.kata).slice(0, n);
    return { n, bw, bh, soal: g.slice(), solusi, simbol };
  }

  const bentukCadangan = ['#E8455A', '#489496', '#E9A137', '#7D5BA6', '#5FA35A', '#3E7CC9'];
  function gambarSimbol(ctx, d, v, x, y, s, pudar) {
    const k = d.simbol[v - 1];
    ctx.save(); if (pudar) ctx.globalAlpha = 0.55;
    if (!(k && k.ikon && L.gambarPustaka(ctx, k.ikon, x + s * 0.12, y + s * 0.1, s * 0.76, s * 0.76))) {
      ctx.fillStyle = bentukCadangan[(v - 1) % 6]; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s * 0.32, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = L.fontPx(s * 0.36, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(v), x + s / 2, y + s / 2 + 0.3);
    }
    ctx.restore();
  }

  function gambarSudoku(ctx, area, d, og, konteks) {
    const bhs = konteks.bahasa;
    const s = Math.min(area.w * 0.86 / d.n, (area.h - 40) / d.n);
    const ox = area.x + (area.w - s * d.n) / 2, oy = area.y + 2;
    ctx.save();
    for (let i = 0; i < d.n * d.n; i++) {
      const r = Math.floor(i / d.n), c = i % d.n, x = ox + c * s, y = oy + r * s;
      ctx.fillStyle = (Math.floor(r / d.bh) + Math.floor(c / d.bw)) % 2 ? L.warna.muda : '#FFFFFF'; ctx.fillRect(x, y, s, s);
      if (d.soal[i]) gambarSimbol(ctx, d, d.soal[i], x, y, s);
      else if (og.kunci) gambarSimbol(ctx, d, d.solusi[i], x, y, s, true);
    }
    ctx.strokeStyle = L.warna.garis;
    for (let k = 0; k <= d.n; k++) {
      ctx.lineWidth = k % d.bw === 0 ? 1.1 : 0.35; ctx.beginPath(); ctx.moveTo(ox + k * s, oy); ctx.lineTo(ox + k * s, oy + d.n * s); ctx.stroke();
      ctx.lineWidth = k % d.bh === 0 ? 1.1 : 0.35; ctx.beginPath(); ctx.moveTo(ox, oy + k * s); ctx.lineTo(ox + d.n * s, oy + k * s); ctx.stroke();
    }
    // legenda simbol
    const yL = oy + d.n * s + 8, u = Math.min(18, area.w / (d.n * 1.6));
    L.tulis(ctx, L.tb({ id: 'Gambar yang dipakai (boleh tulis angkanya saja):', en: 'Pictures used (you can write the number instead):' }, bhs), area.x + area.w / 2, yL, { ukuran: 4, rata: 'center', ukuranEn: 3.2, lebar: area.w });
    const lebarL = d.n * u * 1.5, lx = area.x + (area.w - lebarL) / 2;
    for (let v = 1; v <= d.n; v++) {
      const x = lx + (v - 1) * u * 1.5;
      gambarSimbol(ctx, d, v, x, yL + 9, u);
      ctx.fillStyle = L.warna.tinta; ctx.font = L.fontPx(4.2, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(String(v), x + u / 2, yL + 10 + u);
    }
    ctx.restore();
  }

  L.mesin.sudoku = {
    nama: { id: 'Sudoku bergambar', en: 'Picture Sudoku' }, kelompok: 'teka-teki', tokoh: 'pipit_berpikir',
    opsiBawaan: { tingkat: 'mudah', tema: 'buah' },
    opsiUI: [{ kunci: 'tingkat', label: 'Tingkat', jenis: 'pilih', pilihan: [['mudah', '4×4 mudah'], ['sedang', '4×4 sedang'], ['sulit', '6×6']] }, { kunci: 'tema', label: 'Tema gambar', jenis: 'tema' }],
    judul: (opsi, bhs) => L.tb({ id: 'Sudoku bergambar', en: 'Picture Sudoku' }, bhs),
    instruksi: (opsi, bhs) => L.tb({ id: 'Setiap baris, kolom, dan kotak tebal harus berisi semua gambar, tidak boleh ada yang kembar!', en: 'Every row, column and thick box needs every picture exactly once. No repeats!' }, bhs),
    buat: buatSudoku, gambar: gambarSudoku, ringkas: opsi => `${opsi.tingkat}, ${opsi.tema}`
  };

  /* ======================= SANDI RAHASIA ======================= */
  const pesan = {
    id: ['PAK RT SUKA TIDUR SIANG', 'AYO MAIN DI LUAR', 'KAK DODO LUPA PAYUNG', 'PIPIT ANAK HEBAT', 'JANGAN LUPA MINUM AIR', 'IBU SUDAH SIAPKAN', 'BACA BUKU SETIAP HARI', 'HEMAT PANGKAL KAYA', 'SALING TOLONG MENOLONG', 'TATA SUKA MEMBACA', 'BELAJAR ITU SERU', 'GOSOK GIGI SEBELUM TIDUR'],
    en: ['PAK RT LOVES NAPS', 'LETS PLAY OUTSIDE', 'DODO FORGOT HIS UMBRELLA', 'YOU ARE AMAZING', 'DRINK MORE WATER', 'MOM HAS IT READY', 'READ A BOOK TODAY', 'SAVE A LITTLE EVERY DAY', 'KINDNESS IS COOL', 'TATA LOVES BOOKS', 'LEARNING IS FUN', 'BRUSH YOUR TEETH']
  };
  const bentukSandi = ['lingkaran', 'kotak', 'segitiga', 'bintang', 'hati', 'bulan', 'tetes', 'belah', 'segilima', 'tambah', 'silang', 'awan', 'petir', 'daun'];
  const warnaSandi = ['#E8455A', '#489496', '#E9A137', '#7D5BA6', '#5FA35A', '#3E7CC9', '#D9728F'];

  function buatSandi(rng, opsi, konteks) {
    const bhs = konteks.bahasa === 'id' ? 'id' : 'en';
    const kalimat = opsi.pesan && opsi.pesan.trim() ? bersihPesan(opsi.pesan) : rng.pilih(pesan[bhs]);
    const huruf = [...new Set(kalimat.replace(/ /g, '').split(''))].sort();
    const kode = {};
    if (opsi.jenis === 'angka') { 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((h, i) => { kode[h] = { angka: i + 1 }; }); }
    else {
      const pasangan = rng.kocok(bentukSandi.flatMap(b => warnaSandi.map(w => ({ b, w }))));
      'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((h, i) => { kode[h] = pasangan[i]; });
    }
    return { kalimat, huruf, kode, jenis: opsi.jenis || 'simbol' };
  }
  const bersihPesan = s => s.toUpperCase().replace(/[^A-Z ]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);

  function gambarBentuk(ctx, k, cx, cy, r) {
    ctx.save(); ctx.fillStyle = k.w; ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.35; ctx.beginPath();
    const poli = (n, rot, rr) => { for (let i = 0; i < n; i++) { const t = rot + i * 2 * Math.PI / n; i ? ctx.lineTo(cx + Math.cos(t) * (rr || r), cy + Math.sin(t) * (rr || r)) : ctx.moveTo(cx + Math.cos(t) * (rr || r), cy + Math.sin(t) * (rr || r)); } ctx.closePath(); };
    switch (k.b) {
      case 'lingkaran': ctx.arc(cx, cy, r * 0.85, 0, Math.PI * 2); break;
      case 'kotak': ctx.rect(cx - r * 0.75, cy - r * 0.75, r * 1.5, r * 1.5); break;
      case 'segitiga': poli(3, -Math.PI / 2); break;
      case 'segilima': poli(5, -Math.PI / 2); break;
      case 'belah': poli(4, -Math.PI / 2); break;
      case 'bintang': for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; i ? ctx.lineTo(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr) : ctx.moveTo(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr); } ctx.closePath(); break;
      case 'hati': ctx.moveTo(cx, cy + r * 0.8); ctx.bezierCurveTo(cx - r * 1.3, cy - r * 0.1, cx - r * 0.5, cy - r * 1.1, cx, cy - r * 0.35); ctx.bezierCurveTo(cx + r * 0.5, cy - r * 1.1, cx + r * 1.3, cy - r * 0.1, cx, cy + r * 0.8); break;
      case 'bulan': ctx.arc(cx, cy, r * 0.85, Math.PI * 0.3, Math.PI * 1.7, false); ctx.arc(cx + r * 0.35, cy, r * 0.6, Math.PI * 1.55, Math.PI * 0.45, true); break;
      case 'tetes': ctx.moveTo(cx, cy - r); ctx.quadraticCurveTo(cx + r, cy + r * 0.2, cx, cy + r * 0.85); ctx.quadraticCurveTo(cx - r, cy + r * 0.2, cx, cy - r); break;
      case 'tambah': ctx.rect(cx - r * 0.25, cy - r * 0.85, r * 0.5, r * 1.7); ctx.rect(cx - r * 0.85, cy - r * 0.25, r * 1.7, r * 0.5); break;
      case 'silang': ctx.translate(cx, cy); ctx.rotate(Math.PI / 4); ctx.rect(-r * 0.22, -r * 0.9, r * 0.44, r * 1.8); ctx.rect(-r * 0.9, -r * 0.22, r * 1.8, r * 0.44); break;
      case 'awan': ctx.arc(cx - r * 0.4, cy + r * 0.1, r * 0.45, 0, Math.PI * 2); ctx.arc(cx + r * 0.4, cy + r * 0.1, r * 0.45, 0, Math.PI * 2); ctx.arc(cx, cy - r * 0.25, r * 0.55, 0, Math.PI * 2); break;
      case 'petir': ctx.moveTo(cx + r * 0.2, cy - r); ctx.lineTo(cx - r * 0.5, cy + r * 0.1); ctx.lineTo(cx, cy + r * 0.1); ctx.lineTo(cx - r * 0.25, cy + r); ctx.lineTo(cx + r * 0.55, cy - r * 0.15); ctx.lineTo(cx + r * 0.05, cy - r * 0.15); ctx.closePath(); break;
      default: ctx.ellipse(cx, cy, r * 0.45, r * 0.9, Math.PI / 4, 0, Math.PI * 2);
    }
    ctx.fill('nonzero'); ctx.stroke(); ctx.restore();
  }

  function gambarSandi(ctx, area, d, og, konteks) {
    const bhs = konteks.bahasa;
    ctx.save();
    // kunci sandi (semua huruf A-Z)
    const kol = 9, u = area.w / kol, hKunci = Math.ceil(26 / kol) * u * 0.9;
    L.tulis(ctx, L.tb({ id: 'Kunci sandi', en: 'Code key' }, bhs), area.x, area.y, { ukuran: 4.6, jenis: 'judul', ukuranEn: 3.4 });
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((h, i) => {
      const x = area.x + (i % kol) * u, y = area.y + 10 + Math.floor(i / kol) * u * 0.9;
      L.kotakBulat(ctx, x + 0.8, y, u - 1.6, u * 0.82, 2, d.huruf.includes(h) ? L.warna.sorot1 : '#FFFFFF', L.warna.abu, 0.3);
      if (d.jenis === 'angka') { ctx.fillStyle = L.warna.aksen; ctx.font = L.fontPx(u * 0.26, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(d.kode[h].angka), x + u * 0.5, y + u * 0.27); }
      else gambarBentuk(ctx, d.kode[h], x + u * 0.5, y + u * 0.27, u * 0.17);
      ctx.fillStyle = L.warna.tinta; ctx.font = L.fontPx(u * 0.28, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(h, x + u * 0.5, y + u * 0.62);
    });
    // pesan tersandi
    const yP = area.y + 16 + hKunci;
    L.tulis(ctx, L.tb({ id: 'Pesan rahasia', en: 'Secret message' }, bhs), area.x, yP, { ukuran: 4.6, jenis: 'judul', ukuranEn: 3.4 });
    const kata = d.kalimat.split(' ');
    const s = Math.min(13, area.w / 11);
    let x = area.x, y = yP + 11;
    kata.forEach(k => {
      if (x + k.length * s > area.x + area.w) { x = area.x; y += s * 2.1; }
      k.split('').forEach(h => {
        if (d.jenis === 'angka') { ctx.fillStyle = L.warna.aksen; ctx.font = L.fontPx(s * 0.42, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(d.kode[h].angka), x + s / 2, y + s * 0.35); }
        else gambarBentuk(ctx, d.kode[h], x + s / 2, y + s * 0.38, s * 0.28);
        ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(x + s * 0.1, y + s * 1.55); ctx.lineTo(x + s * 0.9, y + s * 1.55); ctx.stroke();
        if (og.kunci) { ctx.fillStyle = L.warna.jejak; ctx.font = L.fontPx(s * 0.5, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(h, x + s / 2, y + s * 1.45); }
        x += s;
      });
      x += s * 0.7;
    });
    ctx.restore();
  }

  L.mesin.sandi = {
    nama: { id: 'Sandi Rahasia', en: 'Secret Code' }, kelompok: 'teka-teki', tokoh: 'pakrt_mengintip',
    opsiBawaan: { jenis: 'simbol', pesan: '' },
    opsiUI: [{ kunci: 'jenis', label: 'Jenis sandi', jenis: 'pilih', pilihan: [['simbol', 'Simbol berwarna'], ['angka', 'Angka (A=1)']] }, { kunci: 'pesan', label: 'Pesan sendiri (kosong = acak)', jenis: 'teks' }],
    judul: (opsi, bhs) => L.tb({ id: 'Sandi rahasia Pak RT', en: "Pak RT's secret code" }, bhs),
    instruksi: (opsi, bhs) => L.tb({ id: 'Pak RT meninggalkan pesan rahasia! Pakai kunci sandi untuk membacanya.', en: 'Pak RT left a secret message! Use the code key to read it.' }, bhs),
    buat: buatSandi, gambar: gambarSandi, ringkas: opsi => opsi.jenis
  };

  /* ======================= MENGENAL UANG ======================= */
  const pecahan = {
    id: { koin: [100, 200, 500, 1000], kertas: [1000, 2000, 5000, 10000, 20000, 50000] },
    en: { koin: [1, 5, 10, 25], kertas: [100, 500, 1000, 2000] } // sen
  };
  const formatUang = (v, bhs) => bhs === 'en' ? (v >= 100 ? `$${(v / 100).toFixed(v % 100 ? 2 : 0)}` : `${v}¢`) : `Rp${v.toLocaleString('id-ID')}`;

  function buatUang(rng, opsi, konteks) {
    // mode kosakata Indonesia: pakai rupiah (mengenal uang Indonesia), kalimat tetap bahasa Inggris
    const bhs = konteks.bahasa === 'en' && !L.kosakataAktif ? 'en' : 'id';
    const P = pecahan[bhs];
    const pakai = opsi.tingkat === 'mudah' ? P.kertas.slice(0, bhs === 'en' ? 2 : 3) : opsi.tingkat === 'sedang' ? P.kertas : [...P.koin, ...P.kertas];
    const tema = L.ambilTema(opsi.tema || 'buah');
    if (opsi.format === 'kembalian') {
      const barang = rng.kocok(tema.kata);
      return { format: 'kembalian', bhs, soal: Array.from({ length: 4 }, (_, i) => {
        const bayar = rng.pilih(bhs === 'en' ? [500, 1000, 2000] : [5000, 10000, 20000, 50000]);
        const harga = Math.max(bhs === 'en' ? 25 : 500, Math.round(bayar * (0.2 + rng() * 0.7) / (bhs === 'en' ? 25 : 500)) * (bhs === 'en' ? 25 : 500));
        return { k: barang[i % barang.length], harga, bayar, kembali: bayar - harga, nama: rng.pilih(['Pipit', 'Dodo', 'Tata']) };
      }) };
    }
    return { format: 'hitung', bhs, baris: Array.from({ length: 5 }, () => {
      const n = rng.int(2, opsi.tingkat === 'mudah' ? 3 : 5);
      const isi = Array.from({ length: n }, () => rng.pilih(pakai)).sort((a, b) => b - a);
      return { isi, total: isi.reduce((a, b) => a + b, 0) };
    }) };
  }

  const warnaKertas = { 1000: '#9CC9A5', 2000: '#B8A6D9', 5000: '#E2B97A', 10000: '#C79BD1', 20000: '#9EC8A0', 50000: '#8FB7E0', 100: '#A8D5A2', 500: '#E3C27B', 2000.1: '#B8A6D9' };
  function gambarPecahan(ctx, v, x, y, u, bhs) {
    const koin = pecahan[bhs].koin.includes(v) && !(bhs === 'id' && v === 1000 && false);
    ctx.save();
    if (koin) {
      ctx.fillStyle = v >= (bhs === 'en' ? 25 : 500) ? '#E8C76A' : '#CFCFCF'; ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.4;
      ctx.beginPath(); ctx.arc(x + u * 0.5, y + u * 0.5, u * 0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + u * 0.5, y + u * 0.5, u * 0.36, 0, Math.PI * 2); ctx.lineWidth = 0.25; ctx.stroke();
      ctx.fillStyle = L.warna.tinta; ctx.font = L.fontPx(u * (v >= 1000 ? 0.2 : 0.26), 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(bhs === 'en' ? `${v}¢` : String(v), x + u * 0.5, y + u * 0.52);
      ctx.restore(); return u;
    }
    const w = u * 1.9, h = u * 0.95;
    ctx.fillStyle = warnaKertas[v] || '#9CC9A5'; ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.4;
    ctx.beginPath(); ctx.roundRect(x, y + (u - h) / 2, w, h, 1.5); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + w * 0.25, y + u / 2, h * 0.28, h * 0.32, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
    ctx.fillStyle = L.warna.tinta; ctx.font = L.fontPx(u * 0.26, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(formatUang(v, bhs).replace('Rp', ''), x + w * 0.65, y + u / 2 + 0.3);
    ctx.restore(); return w;
  }

  function gambarUang(ctx, area, d, og, konteks) {
    const bhs = d.bhs;
    ctx.save();
    if (d.format === 'hitung') {
      const h = area.h / d.baris.length, u = Math.min(16, h * 0.55);
      d.baris.forEach((b, i) => {
        const y = area.y + i * h;
        L.kotakBulat(ctx, area.x, y + 1, area.w, h - 3, 4, i % 2 ? '#FFFFFF' : L.warna.muda, L.warna.abu, 0.3);
        let x = area.x + 4;
        b.isi.forEach(v => { x += gambarPecahan(ctx, v, x, y + (h - u) / 2, u, bhs) + 2.5; });
        ctx.fillStyle = L.warna.tinta; ctx.font = L.fontPx(5, 'judul'); ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        ctx.fillText('=', area.x + area.w - 46, y + h / 2);
        L.kotakBulat(ctx, area.x + area.w - 42, y + h / 2 - 6, 38, 12, 2, '#FFFFFF', L.warna.garis, 0.5);
        if (og.kunci) { ctx.fillStyle = L.warna.jejak; ctx.textAlign = 'center'; ctx.font = L.fontPx(5, 'judul'); ctx.fillText(formatUang(b.total, bhs), area.x + area.w - 23, y + h / 2 + 0.3); }
      });
    } else {
      const h = area.h / d.soal.length;
      d.soal.forEach((s, i) => {
        const y = area.y + i * h;
        L.kotakBulat(ctx, area.x, y + 1, area.w, h - 4, 4, i % 2 ? '#FFFFFF' : L.warna.muda, L.warna.abu, 0.3);
        if (!(s.k.ikon && L.gambarPustaka(ctx, s.k.ikon, area.x + 4, y + 5, 22, 22))) { ctx.fillStyle = L.warna.rt; ctx.beginPath(); ctx.arc(area.x + 15, y + 16, 9, 0, Math.PI * 2); ctx.fill(); }
        // label harga
        L.kotakBulat(ctx, area.x + 4, y + 29, 30, 9, 2, L.warna.sorot1, L.warna.garis, 0.4);
        ctx.fillStyle = L.warna.tinta; ctx.font = L.fontPx(4.2, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(formatUang(s.harga, bhs), area.x + 19, y + 33.7);
        const nama = L.kosakataAktif ? `${s.k.id} (${s.k.en})` : bhs === 'en' ? s.k.en : s.k.id;
        const sebut = n => /^[aeiou]/i.test(n) ? 'an ' + n : /s$|\(.*s\)$|rice|tea|tempeh|rendang|satay|soto|gado|martabak|klepon/i.test(n) ? 'some ' + n : 'a ' + n;
        const t = L.tb({ id: `${s.nama} membeli ${nama} seharga ${formatUang(s.harga, 'id')} dan membayar ${formatUang(s.bayar, 'id')}. Berapa kembaliannya?`, en: `${s.nama} buys ${L.kosakataAktif ? nama : sebut(nama)} for ${formatUang(s.harga, bhs)} and pays ${formatUang(s.bayar, bhs)}. How much change?` }, konteks.bahasa);
        L.tulis(ctx, t, area.x + 40, y + 7, { ukuran: 4.8, lebar: area.w - 46, ukuranEn: 3.8 });
        gambarPecahan(ctx, s.bayar, area.x + 40, y + h - 22, 13, bhs);
        L.kotakBulat(ctx, area.x + area.w - 44, y + h - 20, 38, 11, 2, '#FFFFFF', L.warna.garis, 0.5);
        if (og.kunci) { ctx.fillStyle = L.warna.jejak; ctx.textAlign = 'center'; ctx.font = L.fontPx(5, 'judul'); ctx.fillText(formatUang(s.kembali, bhs), area.x + area.w - 25, y + h - 14.3); }
      });
    }
    ctx.restore();
  }

  L.mesin.uang = {
    nama: { id: 'Mengenal uang', en: 'Money Math' }, kelompok: 'edukasi', tokoh: 'dodo_receh',
    opsiBawaan: { format: 'hitung', tingkat: 'mudah', tema: 'buah' },
    opsiUI: [{ kunci: 'format', label: 'Format', jenis: 'pilih', pilihan: [['hitung', 'Hitung jumlah uang'], ['kembalian', 'Belanja & kembalian']] }, { kunci: 'tingkat', label: 'Tingkat', jenis: 'pilih', pilihan: [['mudah', 'Mudah'], ['sedang', 'Sedang'], ['sulit', 'Sulit (dengan koin)']] }, { kunci: 'tema', label: 'Tema barang', jenis: 'tema' }],
    judul: (opsi, bhs) => L.tb(opsi.format === 'kembalian' ? { id: 'Belanja di warung', en: 'Shopping time' } : { id: 'Hitung uang Kak Dodo', en: "Count Dodo's money" }, bhs),
    instruksi: (opsi, bhs) => L.tb(opsi.format === 'kembalian'
      ? { id: 'Bantu hitung kembaliannya, biar tanggal tua tetap aman!', en: L.kosakataAktif ? 'Prices are in Indonesian rupiah (Rp). Work out the change for each purchase!' : 'Help work out the change so nobody gets short-changed!' }
      : { id: 'Tanggal tua nih! Bantu Kakak hitung semua uangnya, tulis jumlahnya di kotak.', en: 'Payday is far away! Help me add up the money and write the total.' }, bhs),
    buat: buatUang, gambar: gambarUang, ringkas: opsi => `${opsi.format}, ${opsi.tingkat}`
  };

  /* ======================= MEMBACA JAM ======================= */
  function buatJam(rng, opsi) {
    const langkah = { mudah: 60, sedang: 30, sulit: 5 }[opsi.tingkat] || 30;
    const daftar = []; const pakai = new Set();
    while (daftar.length < 6) {
      const j = rng.int(1, 12), m = rng.int(0, 60 / langkah - 1) * langkah;
      const k = j * 60 + m; if (pakai.has(k)) continue; pakai.add(k);
      daftar.push({ j, m, mode: opsi.format === 'campur' ? (daftar.length % 2 ? 'gambar' : 'baca') : opsi.format });
    }
    return { daftar };
  }
  const teksJam = (j, m, bhs) => bhs === 'en' ? `${j}:${String(m).padStart(2, '0')}` : `${String(j).padStart(2, '0')}.${String(m).padStart(2, '0')}`;

  function gambarJam(ctx, area, d, og, konteks) {
    const bhs = konteks.bahasa;
    const kol = 3, bar = 2, w = area.w / kol, h = area.h / bar, r = Math.min(w, h - 22) * 0.4;
    ctx.save();
    d.daftar.forEach((t, i) => {
      const cx = area.x + (i % kol + 0.5) * w, cy = area.y + Math.floor(i / kol) * h + r + 6;
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      for (let k = 0; k < 60; k++) { const a = k * Math.PI / 30, p = k % 5 ? 0.95 : 0.88; ctx.lineWidth = k % 5 ? 0.2 : 0.5; ctx.beginPath(); ctx.moveTo(cx + Math.sin(a) * r * p, cy - Math.cos(a) * r * p); ctx.lineTo(cx + Math.sin(a) * r * 0.99, cy - Math.cos(a) * r * 0.99); ctx.stroke(); }
      ctx.fillStyle = L.warna.tinta; ctx.font = L.fontPx(r * 0.2, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let k = 1; k <= 12; k++) { const a = k * Math.PI / 6; ctx.fillText(String(k), cx + Math.sin(a) * r * 0.72, cy - Math.cos(a) * r * 0.72 + 0.3); }
      const tampilJarum = t.mode === 'baca' || og.kunci;
      if (tampilJarum) {
        const warna = t.mode === 'gambar' ? L.warna.jejak : L.warna.garis;
        const aj = ((t.j % 12) + t.m / 60) * Math.PI / 6, am = t.m * Math.PI / 30;
        ctx.strokeStyle = warna; ctx.lineCap = 'round';
        ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(aj) * r * 0.5, cy - Math.cos(aj) * r * 0.5); ctx.stroke();
        ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(am) * r * 0.78, cy - Math.cos(am) * r * 0.78); ctx.stroke();
      }
      ctx.fillStyle = L.warna.garis; ctx.beginPath(); ctx.arc(cx, cy, 1, 0, Math.PI * 2); ctx.fill();
      // kotak waktu
      const yK = cy + r + 5;
      L.kotakBulat(ctx, cx - 16, yK, 32, 11, 2, t.mode === 'gambar' ? L.warna.sorot1 : '#FFFFFF', L.warna.garis, 0.5);
      if (t.mode === 'gambar' || og.kunci) { ctx.fillStyle = t.mode === 'gambar' ? L.warna.tinta : L.warna.jejak; ctx.font = L.fontPx(5.5, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(teksJam(t.j, t.m, bhs), cx, yK + 5.8); }
    });
    ctx.restore();
  }

  L.mesin.jam = {
    nama: { id: 'Membaca jam', en: 'Telling Time' }, kelompok: 'edukasi', tokoh: 'tata_menjelaskan',
    opsiBawaan: { format: 'baca', tingkat: 'mudah' },
    opsiUI: [{ kunci: 'format', label: 'Format', jenis: 'pilih', pilihan: [['baca', 'Baca jam, tulis waktunya'], ['gambar', 'Gambar jarum jam'], ['campur', 'Campuran']] }, { kunci: 'tingkat', label: 'Tingkat', jenis: 'pilih', pilihan: [['mudah', 'Jam tepat'], ['sedang', 'Setengah jam'], ['sulit', 'Kelipatan 5 menit']] }],
    judul: (opsi, bhs) => L.tb({ id: 'Jam berapa sekarang?', en: 'What time is it?' }, bhs),
    instruksi: (opsi, bhs) => L.tb(opsi.format === 'gambar'
      ? { id: 'Gambar jarum pendek dan jarum panjang sesuai waktu di kotak kuning.', en: 'Draw the short and long hands to show the time in the yellow box.' }
      : opsi.format === 'campur' ? { id: 'Tulis waktunya di kotak putih, dan gambar jarumnya untuk kotak kuning.', en: 'Write the time in the white boxes, and draw the hands for the yellow boxes.' }
      : { id: 'Lihat jarumnya, lalu tulis jam berapa di kotak. Jarum pendek = jam, jarum panjang = menit.', en: 'Look at the hands and write the time. Short hand = hour, long hand = minutes.' }, bhs),
    buat: buatJam, gambar: gambarJam, ringkas: opsi => `${opsi.format}, ${opsi.tingkat}`
  };

  /* ---------- resep tambahan ---------- */
  if (L.resep) {
    L.resep.siap_sd = {
      nama: 'Siap Masuk SD',
      paket: { judul: { id: 'Siap Masuk SD Bareng Pipit', en: 'Ready for School with Pipit' }, subjudul: { id: 'Huruf, angka, jam, uang, dan teka-teki pemanasan', en: 'Letters, numbers, time, money and warm-up puzzles' }, lini: 'anak', usia: '5–7', bingkai: 'misi', kataKunci: 'SD', tokohCover: 'pipit_menulis', palet: { id: 'persik' } },
      halaman: [
        { mesin: 'menebalkan', opsi: { isi: 'huruf_besar', mulai: 0 } },
        { mesin: 'menebalkan', opsi: { isi: 'huruf_besar', mulai: 8 } },
        { mesin: 'menebalkan', opsi: { isi: 'huruf_kecil', mulai: 0 } },
        { mesin: 'menebalkan', opsi: { isi: 'angka', mulai: 0 } },
        { mesin: 'berhitung', opsi: { format: 'gambar', operasi: 'hitung', tingkat: 'mudah', tema: 'buah' } },
        { mesin: 'berhitung', opsi: { format: 'gambar', operasi: 'tambah', tingkat: 'mudah', tema: 'hewan' } },
        { mesin: 'jam', opsi: { format: 'baca', tingkat: 'mudah' } },
        { mesin: 'uang', opsi: { format: 'hitung', tingkat: 'mudah' } },
        { mesin: 'sudoku', opsi: { tingkat: 'mudah', tema: 'buah' } },
        { mesin: 'tts', opsi: { tema: 'hewan', tingkat: 'mudah' } },
        { mesin: 'sandi', opsi: { jenis: 'angka' } },
        { mesin: 'labirin', opsi: { tingkat: 'mudah', bentuk: 'kotak', cerita: 4 } },
        { mesin: 'carikata', opsi: { tema: 'sekolah', tingkat: 'mudah' } },
        { mesin: 'sertifikat', opsi: {} }
      ]
    };
    L.resep.tekateki_campur = {
      nama: 'Kumpulan Teka-teki Pak RT',
      paket: { judul: { id: 'Kumpulan Teka-teki Pak RT', en: "Pak RT's Puzzle Collection" }, subjudul: { id: 'TTS, sudoku, sandi, labirin, dan cari kata', en: 'Crosswords, sudoku, codes, mazes and word searches' }, lini: 'anak', usia: '7–11', bingkai: 'biasa', kataKunci: 'TEKATEKI', tokohCover: 'pakrt_menghakimi', palet: { id: 'lavender' } },
      halaman: [
        { mesin: 'tts', opsi: { tema: 'buah', tingkat: 'sedang' } }, { mesin: 'sudoku', opsi: { tingkat: 'sedang', tema: 'hewan' } }, { mesin: 'sandi', opsi: { jenis: 'simbol' } },
        { mesin: 'labirin', opsi: { tingkat: 'sedang', bentuk: 'kucing', cerita: 2 } }, { mesin: 'carikata', opsi: { tema: 'profesi', tingkat: 'sedang' } },
        { mesin: 'tts', opsi: { tema: 'kendaraan', tingkat: 'sedang' } }, { mesin: 'sudoku', opsi: { tingkat: 'sulit', tema: 'buah' } }, { mesin: 'sandi', opsi: { jenis: 'simbol' } },
        { mesin: 'labirin', opsi: { tingkat: 'sulit', bentuk: 'bintang', cerita: 0 } }, { mesin: 'carikata', opsi: { tema: 'budaya', tingkat: 'sulit' } },
        { mesin: 'tts', opsi: { tema: 'satwa_id', tingkat: 'sulit' } }, { mesin: 'jam', opsi: { format: 'campur', tingkat: 'sedang' } },
        { mesin: 'uang', opsi: { format: 'kembalian', tingkat: 'sedang', tema: 'makanan' } }, { mesin: 'sertifikat', opsi: {} }
      ]
    };
  }
})();
