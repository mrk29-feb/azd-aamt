/* Pabrik Reseller: paket "Asah Otak 8 in 1" (usia 7 sampai 10), warna utama mustard. */
window.KTT = window.KTT || {};
(function () {
  'use strict';
  const R = KTT.R, T = R.T;
  const PAKET = 'otak';
  R.paket[PAKET] = { id: PAKET, nama: T('Asah Otak 8 in 1', 'Brain Boost 8 in 1'), usia: '7-10', tema: 'mustard',
    desk: T('Delapan tantangan berpikir: logika, sudoku, teka-teki kata, labirin sulit, pola, sains sederhana, matematika, dan pesan rahasia.', 'Eight thinking challenges: logic, sudoku, word puzzles, tricky mazes, patterns, simple science, maths and secret codes.') };
  const GARIS = '#D5D9DC';
  const mItem = o => (o.mode === 'warna' ? 'warna' : 'garis');
  const tbB = (bhs, id, en) => (bhs === 'en' ? en : id);

  /* ---------- alat bantu ---------- */
  function sek(ctx, o, x, y, w, h, judul) {
    R.kotak(ctx, x, y, w, h, 5, null, GARIS, 0.35);
    if (!judul) return;
    const t = R.datar(judul, o.bhs);
    ctx.save(); ctx.font = R.font(3.6, 800); const tw = Math.min(w - 16, ctx.measureText(t).width); ctx.restore();
    R.kotak(ctx, x + 7, y - 2.8, tw + 5, 5.6, 1.5, '#FFFFFF');
    R.kotak(ctx, x + 4, y - 3, 3, 6, 1.5, o.tema.utama);
    R.tulis(ctx, t, x + 9, y - 2.2, { uk: 3.6, berat: 800, warna: o.tema.tua, lebar: w - 16, maksBaris: 1 });
  }
  const nomor = (ctx, o, i, x, y, r) => { R.bulat(ctx, x, y, r || 3.2, o.tema.utama); R.tengah(ctx, i, x, y, (r || 3.2) * 1.05, 800, '#FFFFFF'); };
  const kotakIsi = (ctx, o, x, y, w, h, jawab, uk) => { R.kotak(ctx, x, y, w, h, 2, '#FFFFFF', '#9AA0A6', 0.4); if (jawab != null) R.jawab(ctx, o, jawab, x + w / 2, y + h / 2, uk || Math.min(6, h * 0.55)); };
  const jamak = (k, n) => (n === 1 ? k : { leaf: 'leaves', knife: 'knives', mouse: 'mice', fish: 'fish', sheep: 'sheep', child: 'children', foot: 'feet', tooth: 'teeth' }[k] || (/(s|sh|ch|x)$/.test(k) ? k + 'es' : /[^aeiou]y$/.test(k) ? k.slice(0, -1) + 'ies' : k + 's'));
  const namaAnak = (bhs) => { const d = R.daftar(R.bank('nama', bhs === 'en' ? 'en' : 'id')); return d.length >= 4 ? d : ['Ana', 'Budi', 'Citra', 'Dodi', 'Eka', 'Fajar']; };
  const benda = (rng, n, kat) => R.ambilItem(rng, n, it => (kat ? kat.includes(it.kat) : it.kat !== 'bentuk'));
  const dua = (bhs, f) => (bhs === 'dwi' ? null : f); // penanda: isi khusus bahasa
  const pisahBahasa = (buatSatu) => (n, rng, bhs) => { if (bhs !== 'dwi') return buatSatu(n, rng, bhs); const a = Math.ceil(n / 2); return buatSatu(a, rng, 'id').concat(buatSatu(n - a, rng, 'en')); };
  void dua;

  /* ================= 1. LOGIKA ================= */
  function gambarGridLogika(ctx, o, x, y, w, pz, orang, barang) {
    const n = pz.n, kolNama = Math.min(32, w * 0.3), sel = Math.min(18, (w - kolNama) / n), atas = sel + 2;
    for (let b = 0; b < n; b++) {
      const yy = y + atas + b * sel;
      R.kotak(ctx, x, yy, kolNama, sel, 0, b % 2 ? '#FFFFFF' : o.tema.lembut);
      const u = R.pas(ctx, orang[b], kolNama - 4, 4.4, 800); R.tulis(ctx, orang[b], x + 2, yy + sel / 2 - u * 0.55, { uk: u, berat: 800 });
      for (let k = 0; k < n; k++) {
        R.kotak(ctx, x + kolNama + k * sel, yy, sel, sel, 0, '#FFFFFF', '#9AA0A6', 0.35);
        if (o.kunci) { if (pz.jawab[b] === k) R.lingkariJawab(ctx, o, x + kolNama + (k + 0.5) * sel, yy + sel / 2, sel * 0.3); else { const cx = x + kolNama + (k + 0.5) * sel, cy = yy + sel / 2, d = sel * 0.18; R.garis(ctx, cx - d, cy - d, cx + d, cy + d, R.merahKunci, 0.5); R.garis(ctx, cx - d, cy + d, cx + d, cy - d, R.merahKunci, 0.5); } }
      }
    }
    for (let k = 0; k < n; k++) R.gambarItem(ctx, barang[k], x + kolNama + k * sel + sel * 0.12, y, sel * 0.76, sel * 0.76, mItem(o));
    return atas + n * sel;
  }
  function kalimatPetunjuk(f, orang, barang, bhs, punya) {
    const it = barang[f.b], nm = orang[f.a];
    const benda_ = bhs === 'en' ? `the ${it.en}` : it.id;
    if (bhs === 'en') return f.ya ? `${nm} ${punya.en} ${benda_}.` : `${nm} does not ${punya.enDasar} ${benda_}.`;
    return f.ya ? `${nm} ${punya.id} ${benda_}.` : `${nm} tidak ${punya.id} ${benda_}.`;
  }
  const PUNYA = [
    { id: 'memilih', en: 'chose', enDasar: 'choose' },
    { id: 'membawa', en: 'brought', enDasar: 'bring' },
    { id: 'menyukai', en: 'likes', enDasar: 'like' },
    { id: 'menggambar', en: 'drew', enDasar: 'draw' }
  ];
  function magicSquare(rng) {
    let m = [[2, 7, 6], [9, 5, 1], [4, 3, 8]];
    for (let r = rng.int(0, 3); r > 0; r--) m = m[0].map((_, c) => m.map(b => b[c]).reverse());
    if (rng() < 0.5) m = m.map(b => b.slice().reverse());
    const t = rng.int(0, 6); return m.map(b => b.map(v => v + t));
  }
  function logika(n, rng, bhs) {
    const nama = namaAnak(bhs);
    const teksB = bhs === 'dwi' ? 'id' : bhs; // isi kalimat petunjuk; dwi memakai dua baris
    const satuTeka = (uk) => { const pz = R.logika(uk, rng), orang = rng.kocok(nama).slice(0, uk), barang = benda(rng, uk, ['buah', 'hewan', 'satwa', 'mainan', 'kendaraan', 'makanan', 'sekolah']), p = rng.pilih(PUNYA); return { pz, orang, barang, p }; };
    const gambarTeka = (ctx, o, x, y, w, h, t) => {
      const tinggiG = gambarGridLogika(ctx, o, x + 4, y + 4, Math.min(w * 0.48, 110), t.pz, t.orang, t.barang);
      let yy = y + 4; const xk = x + Math.min(w * 0.48, 110) + 10, wk = x + w - xk - 2;
      t.pz.petunjuk.forEach((f, i) => {
        nomor(ctx, o, i + 1, xk + 3, yy + 3, 2.6);
        const v = o.bhs === 'dwi' ? { id: kalimatPetunjuk(f, t.orang, t.barang, 'id', t.p), en: kalimatPetunjuk(f, t.orang, t.barang, 'en', t.p) } : kalimatPetunjuk(f, t.orang, t.barang, o.bhs, t.p);
        yy += R.tulis(ctx, v, xk + 8, yy, { uk: 3.8, berat: 600, lebar: wk - 8, ukEn: 3.2 }) + 2.2;
      });
      return Math.max(tinggiG, yy - y) + 6;
    };
    const jenis = [
      { b: 3, f: (j, tot) => { const uk = j >= Math.floor(tot / 2) ? 4 : 3, daftar = [satuTeka(uk), satuTeka(uk)];
        return { judul: T('Siapa memilih apa?', 'Who has what?'), label: `${j + 1}`, adaKunci: true,
          petunjuk: T('Baca setiap petunjuk. Beri tanda silang pada kotak yang tidak mungkin, lalu lingkari jawaban yang benar.', 'Read each clue. Cross out the boxes that cannot be right, then circle the correct answer.'),
          isi(ctx, box, o) { const h = box.h / daftar.length; daftar.forEach((t, i) => { const y = box.y + i * h + 3; sek(ctx, o, box.x, y, box.w, h - 8, T(`Teka-teki ${i + 1}`, `Puzzle ${i + 1}`)); gambarTeka(ctx, o, box.x + 2, y + 4, box.w - 4, h - 12, t);
            // tabel jawaban
            const n2 = t.pz.n, yt = y + h - 8 - 18, wc = (box.w - 12) / n2;
            for (let a = 0; a < n2; a++) { const x = box.x + 6 + a * wc; const u = R.pas(ctx, t.orang[a], wc - 22, 3.6, 800); R.tulis(ctx, t.orang[a] + ':', x, yt + 4, { uk: u, berat: 800 }); R.kotak(ctx, x + wc - 18, yt, 14, 14, 2, '#FFFFFF', '#9AA0A6', 0.35); if (o.kunci) R.gambarItem(ctx, t.barang[t.pz.jawab[a]], x + wc - 16.5, yt + 1.5, 11, 11, mItem(o)); }
          }); } }; } },
      { b: 1, f: j => { const ms = [0, 1, 2, 3].map(() => { const m = magicSquare(rng), tutup = rng.kocok([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, j < 2 ? 4 : 5); return { m, tutup, jml: m[0][0] + m[0][1] + m[0][2] }; });
        return { judul: T('Persegi ajaib', 'Magic squares'), label: `${j + 1}`, adaKunci: true,
          petunjuk: T('Isi kotak kosong. Setiap baris, kolom, dan diagonal harus berjumlah sama.', 'Fill in the empty boxes. Every row, column and diagonal must add up to the same total.'),
          isi(ctx, box, o) { R.sel(box, 2, 2, 8).forEach((c, i) => { const q = ms[i], s = Math.min(c.w - 16, c.h - 22) / 3, x0 = c.x + (c.w - 3 * s) / 2, y0 = c.y + 14;
            R.tulis(ctx, R.tb(T(`Jumlah: ${q.jml}`, `Total: ${q.jml}`), o.bhs), c.x + c.w / 2, c.y + 2, { uk: 4.6, berat: 800, warna: o.tema.tua, rata: 'center', ukEn: 3.4 });
            for (let k = 0; k < 9; k++) { const x = x0 + (k % 3) * s, y = y0 + Math.floor(k / 3) * s, v = q.m[Math.floor(k / 3)][k % 3];
              R.kotak(ctx, x, y, s, s, 0, q.tutup.includes(k) ? '#FFFFFF' : o.tema.lembut, R.tinta, 0.45);
              if (!q.tutup.includes(k)) R.tengah(ctx, v, x + s / 2, y + s / 2, s * 0.42, 800); else R.jawab(ctx, o, v, x + s / 2, y + s / 2, s * 0.4); } }); } }; } },
      { b: 2, f: j => { const daftar = [0, 1].map(() => { const its = benda(rng, 3, ['buah', 'sayur', 'makanan', 'mainan', 'hewan']), v = [rng.int(2, 9), rng.int(1, 9), rng.int(1, 6)];
          const pers = [{ s: [0, 0, 0], h: 3 * v[0] }, { s: [0, 1, 1], h: v[0] + 2 * v[1] }, { s: [1, 2], h: v[1] + v[2] }]; return { its, v, pers, tanya: rng.pilih([[0, 2], [1, 2], [2, 0]]) }; });
        return { judul: T('Persamaan gambar', 'Picture equations'), label: `${j + 1}`, adaKunci: true,
          petunjuk: T('Setiap gambar punya nilai. Temukan nilainya, lalu jawab soal terakhir.', 'Each picture has a value. Work out the values, then solve the last line.'),
          isi(ctx, box, o) { const h = box.h / 2; daftar.forEach((q, i) => { const y = box.y + i * h + 3; sek(ctx, o, box.x, y, box.w, h - 8, T(`Teka-teki ${i + 1}`, `Puzzle ${i + 1}`)); const s = 15, rh = (h - 20) / 4;
            const baris = q.pers.concat([{ s: q.tanya, h: null }]);
            baris.forEach((p, r) => { let x = box.x + 14; const cy = y + 8 + r * rh + rh / 2;
              p.s.forEach((k, m) => { if (m) { R.tengah(ctx, '+', x + 4, cy, 7, 800); x += 8; } R.gambarItem(ctx, q.its[k], x, cy - s / 2, s, s, mItem(o)); x += s + 2; });
              R.tengah(ctx, '=', x + 5, cy, 7, 800); x += 12;
              if (p.h != null) R.tengah(ctx, p.h, x + 6, cy, 7, 800); else kotakIsi(ctx, o, x, cy - 7, 18, 14, p.s.reduce((a, k) => a + q.v[k], 0));
            });
            q.its.forEach((it, k) => { const x = box.x + box.w - 62 + k * 20, yy = y + 10; R.gambarItem(ctx, it, x + 2, yy, 13, 13, mItem(o)); R.tengah(ctx, '=', x + 9, yy + 17, 4, 800); kotakIsi(ctx, o, x + 2, yy + 21, 13, 11, q.v[k], 5); });
          }); } }; } },
      { b: 1, f: j => { const baris = [0, 1, 2, 3, 4, 5].map(() => { const [ka, kb] = R.duaKategori(rng, 4), its = R.ambilItem(rng, 4, it => it.kat === ka), lain = R.ambilItem(rng, 1, it => it.kat === kb)[0], pos = rng.int(0, 4); const all = its.slice(); all.splice(pos, 0, lain); return { all, pos, kat: ka }; });
        return { judul: T('Mana yang tidak cocok?', 'Odd one out'), label: `${j + 1}`, adaKunci: true,
          petunjuk: T('Lingkari gambar yang tidak termasuk kelompoknya, lalu tulis nama kelompoknya.', 'Circle the picture that does not belong, then write the name of the group.'),
          isi(ctx, box, o) { const rh = box.h / 6; baris.forEach((q, i) => { const y = box.y + i * rh; nomor(ctx, o, i + 1, box.x + 4, y + rh / 2 - 4); const s = Math.min(22, rh - 16), gap = (box.w * 0.62 - 5 * s) / 4;
            q.all.forEach((it, k) => { const x = box.x + 12 + k * (s + gap); R.gambarItem(ctx, it, x, y + 2, s, s, mItem(o)); if (k === q.pos) R.lingkariJawab(ctx, o, x + s / 2, y + 2 + s / 2, s * 0.62); });
            const xl = box.x + box.w * 0.72; R.garis(ctx, xl, y + s, box.x + box.w - 2, y + s, '#9AA0A6', 0.35); if (o.kunci) { const tk = R.datar(R.namaKat[q.kat] || T(q.kat), o.bhs); R.tulis(ctx, tk, xl + 2, y + s - 6, { uk: R.pas(ctx, tk, box.x + box.w - xl - 4, 4, 800), berat: 800, warna: R.merahKunci }); }
            if (i < 5) R.garis(ctx, box.x, y + rh - 1, box.x + box.w, y + rh - 1, GARIS, 0.3); }); } }; } }
    ];
    return R.bagiHal(n, jenis);
  }
  R.daftarkan({ id: 'logika', paket: PAKET, nama: T('Teka-teki logika', 'Logic puzzles'), usia: '7-10', mode: 'garis', hal: 40,
    desk: T('Teka-teki tabel siapa memilih apa, persegi ajaib, persamaan gambar, dan cari yang tidak cocok. Semua acak dengan kunci jawaban.', 'Who-has-what grid puzzles, magic squares, picture equations and odd one out. All randomised with answer keys.'), buat: logika });

  /* ================= 2. SUDOKU ================= */
  function sudokuGambar(ctx, o, sd, its, x, y, s) {
    const n = sd.n, u = s / n, [br, bc] = sd.kotak;
    R.kotak(ctx, x, y, s, s, 1.5, '#FFFFFF');
    for (let i = 0; i <= n; i++) { R.garis(ctx, x + i * u, y, x + i * u, y + s, R.tinta, i % bc === 0 ? 0.7 : 0.25); R.garis(ctx, x, y + i * u, x + s, y + i * u, R.tinta, i % br === 0 ? 0.7 : 0.25); }
    for (let i = 0; i < n * n; i++) { const r = Math.floor(i / n), c = i % n, X = x + c * u + u * 0.15;
      if (sd.soal[i]) R.gambarItem(ctx, its[sd.soal[i] - 1], X, y + r * u + u * 0.15, u * 0.7, u * 0.7, mItem(o));
      else if (o.kunci) { ctx.save(); ctx.globalAlpha = 0.55; R.gambarItem(ctx, its[sd.penuh[i] - 1], X, y + r * u + u * 0.15, u * 0.7, u * 0.7, mItem(o)); ctx.restore(); R.lingkariJawab(ctx, o, x + (c + 0.5) * u, y + (r + 0.5) * u, u * 0.42); } }
  }
  function sudoku(n, rng) {
    const jenis = [
      { b: 1, f: j => { const daftar = [0, 1, 2, 3].map(() => ({ sd: R.sudoku(4, rng, 7), its: benda(rng, 4, ['buah', 'hewan', 'satwa', 'mainan', 'kendaraan', 'alam']) }));
        return { judul: T('Sudoku gambar 4 × 4', 'Picture sudoku 4 × 4'), label: `${j + 1}`, adaKunci: true,
          petunjuk: T('Gambar atau tulis nama benda di kotak kosong. Setiap baris, kolom, dan kotak 2 × 2 berisi keempat gambar.', 'Draw or write the missing pictures. Each row, column and 2 × 2 box has all four pictures.'),
          isi(ctx, box, o) { R.sel(box, 2, 2, 10).forEach((c, i) => { const q = daftar[i], s = Math.min(c.w - 8, c.h - 20); sudokuGambar(ctx, o, q.sd, q.its, c.x + (c.w - s) / 2, c.y, s);
            q.its.forEach((it, k) => R.gambarItem(ctx, it, c.x + c.w / 2 - 26 + k * 13.5, c.y + s + 5, 11, 11, mItem(o))); }); } }; } },
      { b: 1, f: j => { const daftar = [0, 1, 2, 3, 4, 5].map(() => R.sudoku(4, rng, 6));
        return { judul: T('Sudoku 4 × 4', 'Sudoku 4 × 4'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Isi angka 1 sampai 4. Setiap baris, kolom, dan kotak 2 × 2 tidak boleh ada angka yang sama.', 'Fill in 1 to 4. No number repeats in any row, column or 2 × 2 box.'),
          isi(ctx, box, o) { R.sel(box, 2, 3, 10).forEach((c, i) => { const s = Math.min(c.w - 10, c.h - 6); R.gambarSudoku(ctx, daftar[i], c.x + (c.w - s) / 2, c.y + 2, s, { kunci: o.kunci }); }); } }; } },
      { b: 2, f: j => { const daftar = [0, 1].map(() => R.sudoku(6, rng, j < 3 ? 16 : 13));
        return { judul: T('Sudoku 6 × 6', 'Sudoku 6 × 6'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Isi angka 1 sampai 6. Setiap baris, kolom, dan kotak 2 × 3 berisi angka 1 sampai 6.', 'Fill in 1 to 6. Every row, column and 2 × 3 box has each number once.'),
          isi(ctx, box, o) { const h = box.h / 2; daftar.forEach((sd, i) => { const s = Math.min(box.w - 20, h - 10); R.gambarSudoku(ctx, sd, box.x + (box.w - s) / 2, box.y + i * h + 3, s, { kunci: o.kunci }); }); } }; } },
      { b: 2, f: (j, tot) => { const sulit = j >= Math.ceil(tot / 2), daftar = sulit ? [R.sudoku(9, rng, 30)] : [R.sudoku(9, rng, 40), R.sudoku(9, rng, 38)];
        return { judul: sulit ? T('Sudoku 9 × 9 tantangan', 'Sudoku 9 × 9 challenge') : T('Sudoku 9 × 9 pemula', 'Sudoku 9 × 9 starter'), label: `${j + 1}`, adaKunci: true,
          petunjuk: T('Isi angka 1 sampai 9. Setiap baris, kolom, dan kotak 3 × 3 berisi angka 1 sampai 9.', 'Fill in 1 to 9. Every row, column and 3 × 3 box has each number once.'),
          isi(ctx, box, o) { const h = box.h / daftar.length; daftar.forEach((sd, i) => { const s = Math.min(box.w - 10, h - 8); R.gambarSudoku(ctx, sd, box.x + (box.w - s) / 2, box.y + i * h + 3, s, { kunci: o.kunci }); }); } }; } }
    ];
    return R.bagiHal(n, jenis);
  }
  R.daftarkan({ id: 'sudoku', paket: PAKET, nama: T('Sudoku', 'Sudoku'), usia: '7-10', mode: 'garis', hal: 40,
    desk: T('Sudoku gambar, 4 × 4, 6 × 6, dan 9 × 9 dari mudah ke tantangan. Setiap soal punya satu jawaban dan kunci.', 'Picture sudoku, 4 × 4, 6 × 6 and 9 × 9 from easy to challenge. Each puzzle has one solution and a key.'), buat: sudoku });

  /* ================= 3. TEKA-TEKI KATA ================= */
  const bersih = w => String(w).toUpperCase().replace(/[^A-Z]/g, '');
  function bankTts(bhs) {
    const isi = R.kolom(R.bank('tts', bhs)).filter(b => b.length >= 2 && bersih(b[0]).length >= 3 && bersih(b[0]).length <= 10).map(b => ({ w: bersih(b[0]), c: b[1] }));
    const tambahan = R.item.filter(it => it.kat !== 'bentuk').filter(it => !/\s|-/.test(bhs === 'en' ? it.en : it.id)).map(it => ({ w: bersih(bhs === 'en' ? it.en : it.id), c: null })).filter(x => x.w.length >= 3 && x.w.length <= 10);
    return { isi, tambahan };
  }
  function gambarTts(ctx, o, tt, x, y, w, h) {
    const u = Math.min(11, w / tt.kol, h / tt.bar), ox = x + (w - u * tt.kol) / 2, oy = y + (h - u * tt.bar) / 2;
    const nomorDi = {}; tt.kata.forEach(k => { nomorDi[k.r + ',' + k.c] = k.no; });
    for (let r = 0; r < tt.bar; r++) for (let c = 0; c < tt.kol; c++) { const hf = tt.huruf[r][c]; if (!hf) continue;
      R.kotak(ctx, ox + c * u, oy + r * u, u, u, 0, '#FFFFFF', R.tinta, 0.45);
      const no = nomorDi[r + ',' + c]; if (no) R.tulis(ctx, String(no), ox + c * u + 0.7, oy + r * u + 0.5, { uk: u * 0.28, berat: 800, warna: o.tema.tua });
      if (o.kunci) R.tengah(ctx, hf, ox + (c + 0.5) * u, oy + (r + 0.58) * u, u * 0.55, 800, R.merahKunci); }
  }
  function cariKata(kata, rng, uk) {
    const g = Array.from({ length: uk }, () => new Array(uk).fill(null)), taruh = [];
    const arah = [[0, 1], [1, 0], [1, 1], [-1, 1]];
    for (const w of kata) {
      for (let coba = 0; coba < 200; coba++) {
        const [dr, dc] = rng.pilih(arah), r0 = rng.int(0, uk - 1), c0 = rng.int(0, uk - 1);
        const rA = r0 + dr * (w.length - 1), cA = c0 + dc * (w.length - 1);
        if (rA < 0 || rA >= uk || cA >= uk) continue;
        let ok = true; for (let i = 0; i < w.length; i++) { const v = g[r0 + dr * i][c0 + dc * i]; if (v && v !== w[i]) { ok = false; break; } }
        if (!ok) continue;
        for (let i = 0; i < w.length; i++) g[r0 + dr * i][c0 + dc * i] = w[i];
        taruh.push({ w, r0, c0, dr, dc }); break;
      }
    }
    const abjad = 'ABCDEFGHIJKLMNOPRSTUWY';
    for (let r = 0; r < uk; r++) for (let c = 0; c < uk; c++) if (!g[r][c]) g[r][c] = abjad[rng.int(0, abjad.length - 1)];
    return { g, taruh, uk };
  }
  R.cariKata = cariKata;
  function kataSatu(n, rng, bhs) {
    const { isi, tambahan } = bankTts(bhs);
    const jenis = [
      { b: 3, f: j => { let tt = null; for (let c = 0; c < 30 && (!tt || tt.kata.length < 9); c++) { const t2 = R.tts(rng.kocok(isi).slice(0, 14), rng, 10); if (!tt || t2.kata.length > tt.kata.length) tt = t2; }
        return { bhs, judul: tbB(bhs, 'Teka-teki silang', 'Crossword'), label: `${j + 1}`, adaKunci: true, petunjuk: tbB(bhs, 'Baca petunjuknya, lalu tulis satu huruf di setiap kotak.', 'Read the clues and write one letter in each box.'),
          isi(ctx, box, o) { const hg = box.h * 0.56; gambarTts(ctx, o, tt, box.x, box.y, box.w, hg - 4);
            const y0 = box.y + hg + 2, wk = (box.w - 8) / 2;
            [['h', tbB(bhs, 'Mendatar', 'Across')], ['v', tbB(bhs, 'Menurun', 'Down')]].forEach(([d, jud], k) => { const x = box.x + k * (wk + 8); let y = y0;
              R.kotak(ctx, x, y, wk, 7, 2, o.tema.lembut); R.tulis(ctx, jud, x + 3, y + 1.3, { uk: 4.2, berat: 800, warna: o.tema.tua }); y += 10;
              tt.kata.filter(t => t.dir === d).sort((a, b) => a.no - b.no).forEach(t => { R.tulis(ctx, `${t.no}.`, x + 1, y, { uk: 3.6, berat: 800, warna: o.tema.tua }); y += R.tulis(ctx, t.c2 || '', x + 7, y, { uk: 3.6, berat: 600, lebar: wk - 8 }) + 1.6; }); }); } }; } },
      { b: 2, f: j => { const kata = rng.kocok(isi.concat(tambahan).map(x => x.w).filter(w => w.length <= 9)).filter((w, i, a) => a.indexOf(w) === i).slice(0, j < 2 ? 10 : 12), uk = j < 2 ? 11 : 13, cs = cariKata(kata, rng, uk);
        return { bhs, judul: tbB(bhs, 'Cari kata', 'Word search'), label: `${j + 1}`, adaKunci: true, petunjuk: tbB(bhs, 'Temukan semua kata dalam daftar. Kata bisa mendatar, menurun, atau miring.', 'Find every word in the list. Words go across, down or diagonally.'),
          isi(ctx, box, o) { const s = Math.min(box.w - 10, box.h - 46), u = s / cs.uk, ox = box.x + (box.w - s) / 2, oy = box.y + 2;
            R.kotak(ctx, ox - 2, oy - 2, s + 4, s + 4, 4, null, o.tema.utama, 0.6);
            if (o.kunci) cs.taruh.forEach(t => { ctx.save(); ctx.strokeStyle = R.merahKunci; ctx.globalAlpha = 0.45; ctx.lineWidth = u * 0.7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ox + (t.c0 + 0.5) * u, oy + (t.r0 + 0.5) * u); ctx.lineTo(ox + (t.c0 + t.dc * (t.w.length - 1) + 0.5) * u, oy + (t.r0 + t.dr * (t.w.length - 1) + 0.5) * u); ctx.stroke(); ctx.restore(); });
            for (let r = 0; r < cs.uk; r++) for (let c = 0; c < cs.uk; c++) R.tengah(ctx, cs.g[r][c], ox + (c + 0.5) * u, oy + (r + 0.55) * u, u * 0.55, 700);
            const ditaruh = cs.taruh.map(t => t.w), kol = 4, wc = box.w / kol, y0 = oy + s + 8;
            ditaruh.forEach((w, i) => { const x = box.x + (i % kol) * wc, y = y0 + Math.floor(i / kol) * 9; R.kotak(ctx, x + 1, y + 0.8, 3.4, 3.4, 0.6, '#FFFFFF', '#9AA0A6', 0.3); R.tulis(ctx, w, x + 6, y, { uk: 3.8, berat: 700 }); }); } }; } },
      { b: 1, f: j => { const daftar = rng.kocok(isi).slice(0, 8).map(x => { let ac; do { ac = rng.kocok(x.w.split('')).join(''); } while (ac === x.w && x.w.length > 2); return { ...x, ac }; });
        return { bhs, judul: tbB(bhs, 'Acak huruf', 'Word scramble'), label: `${j + 1}`, adaKunci: true, petunjuk: tbB(bhs, 'Susun huruf-hurufnya menjadi kata yang benar. Petunjuk ada di bawahnya.', 'Unscramble the letters to make a word. The clue is underneath.'),
          isi(ctx, box, o) { const rh = box.h / 8; daftar.forEach((q, i) => { const y = box.y + i * rh; nomor(ctx, o, i + 1, box.x + 4, y + 6);
            const kw = Math.min(8, (box.w * 0.5) / q.ac.length); q.ac.split('').forEach((h, k) => { R.kotak(ctx, box.x + 11 + k * kw, y + 1, kw - 1, 10, 1.5, o.tema.lembut); R.tengah(ctx, h, box.x + 11 + k * kw + (kw - 1) / 2, y + 6, 5.4, 800); });
            R.tulis(ctx, q.c, box.x + 11, y + 13.5, { uk: 3.4, berat: 600, warna: '#5A6068', lebar: box.w * 0.55 });
            const xg = box.x + box.w * 0.62; R.garis(ctx, xg, y + 11, box.x + box.w - 2, y + 11, '#9AA0A6', 0.4); if (o.kunci) R.tulis(ctx, q.w, xg + 2, y + 4.5, { uk: 5, berat: 800, warna: R.merahKunci }); }); } }; } }
    ];
    return R.bagiHal(n, jenis);
  }
  R.daftarkan({ id: 'kata', paket: PAKET, nama: T('Teka-teki kata', 'Word puzzles'), usia: '7-10', mode: 'garis', hal: 40, bahasaKhusus: true,
    desk: T('Teka-teki silang, cari kata, dan acak huruf dari bank kata yang bisa diubah. Versi dwibahasa berisi separuh Indonesia dan separuh Inggris.', 'Crosswords, word searches and scrambles from an editable word bank. The bilingual version is half Indonesian, half English.'), buat: pisahBahasa(kataSatu) });

  /* ================= 4. LABIRIN SULIT ================= */
  function labirin(n, rng) {
    const bentukT = ['lingkaran', 'hati', 'berlian', 'segienam', 'bintang'];
    const namaT = { lingkaran: T('bundar', 'round'), hati: T('hati', 'heart'), berlian: T('berlian', 'diamond'), segienam: T('segi enam', 'hexagon'), bintang: T('bintang', 'star') };
    const jenis = [
      { b: 2, f: (j, tot) => { const k = 12 + Math.round(j / Math.max(1, tot - 1) * 10), mzs = [R.labirin(k, k, rng), R.labirin(k, k, rng)];
        return { judul: T('Labirin kembar', 'Twin mazes'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Cari jalan dari lingkaran ke bintang. Jangan menembus dinding.', 'Find the way from the circle to the star without crossing a wall.'),
          isi(ctx, box, o) { const h = box.h / 2; mzs.forEach((mz, i) => { const s = Math.min(box.w - 20, h - 12); R.gambarLabirin(ctx, mz, box.x + (box.w - s) / 2, box.y + i * h + 4, s, s, { kunci: o.kunci, tebal: 0.55, bw: true }); }); } }; } },
      { b: 3, f: (j, tot) => { const k = 18 + Math.round(j / Math.max(1, tot - 1) * 12), mz = R.labirin(k, Math.round(k * 1.25), rng);
        return { judul: T('Labirin raksasa', 'Giant maze'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Labirin besar. Pakai pensil dulu supaya mudah dihapus.', 'A big maze. Use a pencil first so you can erase.'),
          isi(ctx, box, o) { R.gambarLabirin(ctx, mz, box.x + 4, box.y + 4, box.w - 8, box.h - 10, { kunci: o.kunci, tebal: 0.5, bw: true }); } }; } },
      { b: 3, f: (j, tot) => { const bt = bentukT[j % bentukT.length], k = 20 + Math.round(j / Math.max(1, tot - 1) * 10), mz = R.labirin(k, k, rng, R.topeng[bt]);
        return { judul: T(`Labirin ${namaT[bt].id}`, `${namaT[bt].en[0].toUpperCase() + namaT[bt].en.slice(1)} maze`), label: `${j + 1}`, adaKunci: true, petunjuk: T('Masuk dari lingkaran dan keluar di bintang.', 'Go in at the circle and come out at the star.'),
          isi(ctx, box, o) { const s = Math.min(box.w - 16, box.h - 16); if (mz) R.gambarLabirin(ctx, mz, box.x + (box.w - s) / 2, box.y + (box.h - s) / 2, s, s, { kunci: o.kunci, tebal: 0.55, bw: true }); } }; } }
    ];
    return R.bagiHal(n, jenis);
  }
  R.daftarkan({ id: 'labirin', paket: PAKET, nama: T('Labirin sulit', 'Tricky mazes'), usia: '7-10', mode: 'bw', hal: 40,
    desk: T('Labirin kembar, labirin raksasa, dan labirin berbentuk hati, bintang, berlian, dan lainnya. Hitam putih hemat tinta, dengan jalur kunci.', 'Twin mazes, giant mazes, and heart, star, diamond and other shaped mazes. Ink-saving black and white, with solution paths.'), buat: labirin });

  /* ================= 5. POLA DAN BARISAN ================= */
  function barisanAngka(rng, tingkat) {
    const pilih = rng.int(0, tingkat < 1 ? 2 : 6);
    const a = rng.int(1, 20), d = rng.int(2, tingkat < 1 ? 5 : 12);
    let s = [];
    if (pilih === 0) for (let i = 0; i < 7; i++) s.push(a + d * i);
    else if (pilih === 1) { const b = a + d * 7; for (let i = 0; i < 7; i++) s.push(b - d * i); }
    else if (pilih === 2) { const e = rng.int(1, 4); for (let i = 0, v = a; i < 7; i++) { s.push(v); v += i % 2 ? e : d; } }
    else if (pilih === 3) { const b = rng.int(1, 3); for (let i = 0, v = b; i < 7; i++) { s.push(v); v *= 2; } }
    else if (pilih === 4) { for (let i = 0, v = a % 5 + 1, t = 1; i < 7; i++) { s.push(v); v += t; t++; } }
    else if (pilih === 5) { let p = rng.int(1, 3), q = rng.int(1, 4); s = [p, q]; while (s.length < 7) s.push(s[s.length - 1] + s[s.length - 2]); }
    else { for (let i = 1; i <= 7; i++) s.push(i * i); }
    const kosong = rng() < 0.5 ? [5, 6] : [rng.int(1, 4), 6];
    return { s, kosong };
  }
  const WARNA_POLA = ['#E0604B', '#4F8FCB', '#7E9C78', '#E8B84A', '#9B7BC2'];
  function pola(n, rng) {
    const bentuk = R.bentuk.map(b => b.k).filter(k => !['persegipanjang', 'trapesium', 'oval'].includes(k));
    const jenis = [
      { b: 2, f: (j, tot) => { const daftar = Array.from({ length: 10 }, () => barisanAngka(rng, j < tot / 3 ? 0 : 1));
        return { judul: T('Lanjutkan barisan angka', 'Continue the number pattern'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Temukan aturannya, lalu isi kotak yang kosong.', 'Find the rule and fill in the empty boxes.'),
          isi(ctx, box, o) { const rh = box.h / 10; daftar.forEach((q, i) => { const y = box.y + i * rh, kw = Math.min(20, (box.w - 14) / 7 - 2); nomor(ctx, o, i + 1, box.x + 4, y + rh / 2 - 1);
            q.s.forEach((v, k) => { const x = box.x + 12 + k * (kw + 2.5), kos = q.kosong.includes(k); R.kotak(ctx, x, y + 2, kw, rh - 7, 3, kos ? '#FFFFFF' : o.tema.lembut, kos ? '#9AA0A6' : null, 0.4);
              if (!kos) R.tengah(ctx, v, x + kw / 2, y + 2 + (rh - 7) / 2, Math.min(6, kw * 0.32), 800); else R.jawab(ctx, o, v, x + kw / 2, y + 2 + (rh - 7) / 2, Math.min(5.6, kw * 0.3)); }); }); } }; } },
      { b: 2, f: j => { const daftar = Array.from({ length: 6 }, () => { const pjg = rng.int(2, 4), unit = Array.from({ length: pjg }, () => ({ k: rng.pilih(bentuk), w: rng.int(0, 4) }));
          if (unit.every(u => u.k === unit[0].k && u.w === unit[0].w)) unit[1] = { k: bentuk[(bentuk.indexOf(unit[0].k) + 1) % bentuk.length], w: (unit[0].w + 1) % 5 };
          const s = Array.from({ length: 8 }, (_, i) => unit[i % pjg]), jawab = s[7], salah = [{ k: rng.pilih(bentuk), w: rng.int(0, 4) }, { k: jawab.k, w: (jawab.w + rng.int(1, 4)) % 5 }].filter(x => !(x.k === jawab.k && x.w === jawab.w));
          const pil = rng.kocok([jawab].concat(salah.slice(0, 2))); return { s, jawab, pil }; });
        return { judul: T('Pola bentuk', 'Shape patterns'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Bentuk apa yang datang berikutnya? Lingkari jawabannya.', 'Which shape comes next? Circle the answer.'),
          isi(ctx, box, o) { const rh = box.h / 6; daftar.forEach((q, i) => { const y = box.y + i * rh, cy = y + rh / 2 - 2, xp = box.x + box.w * 0.74, langkah = (xp - 12 - (box.x + 16)) / 7, s = Math.min(6.5, langkah / 2.4); nomor(ctx, o, i + 1, box.x + 4, cy);
            const warna = x => (o.mode === 'bw' ? '#FFFFFF' : WARNA_POLA[x.w]);
            q.s.forEach((x, k) => { const cx = box.x + 16 + k * langkah; if (k < 7) R.gambarBentuk(ctx, x.k, cx, cy, s, warna(x), R.tinta, 0.4); else { R.kotak(ctx, cx - s * 1.1, cy - s * 1.1, s * 2.2, s * 2.2, 2, '#FFFFFF', '#9AA0A6', 0.4, [1, 1]); R.tengah(ctx, '?', cx, cy, s, 800, '#9AA0A6'); } });
            R.garis(ctx, xp - 4, y + 3, xp - 4, y + rh - 7, GARIS, 0.4);
            q.pil.forEach((x, k) => { const cx = xp + 4 + k * (s * 2.6 + 1); R.gambarBentuk(ctx, x.k, cx, cy, s * 0.85, warna(x), R.tinta, 0.4); if (x === q.jawab) R.lingkariJawab(ctx, o, cx, cy, s * 1.25); });
            if (i < 5) R.garis(ctx, box.x, y + rh - 3, box.x + box.w, y + rh - 3, GARIS, 0.3); }); } }; } },
      { b: 1, f: j => { const daftar = [0, 1].map(() => { const N = 8, titik = []; let x = rng.int(0, 2), y = rng.int(0, 1); titik.push([x, y]); for (let i = 0; i < 7; i++) { x = Math.max(0, Math.min(3, x + rng.int(-2, 2))); y = Math.max(0, Math.min(N - 1, y + rng.int(0, 2))); titik.push([x, y]); } titik.push([4, y]); titik.unshift([4, titik[0][1]]); return { N, titik }; });
        return { judul: T('Lengkapi gambar simetris', 'Complete the mirror picture'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Gambar sisi kanan supaya sama persis dengan sisi kiri seperti bayangan cermin.', 'Draw the right side so it mirrors the left side exactly.'),
          isi(ctx, box, o) { const h = box.h / 2; daftar.forEach((q, i) => { const s = Math.min(box.w - 20, h - 10), u = s / q.N, ox = box.x + (box.w - s) / 2, oy = box.y + i * h + 3;
            for (let r = 0; r <= q.N; r++) for (let c = 0; c <= q.N; c++) R.bulat(ctx, ox + c * u, oy + r * u, 0.6, '#9AA0A6');
            R.garis(ctx, ox + s / 2, oy - 2, ox + s / 2, oy + s + 2, o.tema.utama, 0.6, [2, 1.5]);
            const jalur = (cer, warna) => { ctx.save(); ctx.strokeStyle = warna; ctx.lineWidth = 0.9; ctx.lineJoin = 'round'; ctx.beginPath(); q.titik.forEach(([c, r], k) => { const X = ox + (cer ? q.N - c : c) * u, Y = oy + r * u; k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke(); ctx.restore(); };
            jalur(false, R.tinta); if (o.kunci) jalur(true, R.merahKunci); }); } }; } },
      { b: 1, f: j => { const daftar = [0, 1, 2].map(k => { const jen = (j + k) % 3, a = rng.int(2, 9), b = rng.int(1, 10); const f = jen === 0 ? v => v + b : jen === 1 ? v => v * a : v => v * a + b; const aturan = jen === 0 ? `+ ${b}` : jen === 1 ? `× ${a}` : `× ${a} + ${b}`;
          const masuk = rng.kocok([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 5), kos = rng.kocok([0, 1, 2, 3, 4]).slice(0, 2); return { masuk, f, aturan, kos, tampil: k === 2 }; });
        return { judul: T('Mesin angka', 'Number machines'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Angka masuk ke mesin lalu berubah. Isi angka yang hilang. Pada mesin terakhir, tulis aturannya.', 'Numbers go into the machine and change. Fill in the missing numbers. For the last machine, write the rule.'),
          isi(ctx, box, o) { const h = box.h / 3; daftar.forEach((q, i) => { const y = box.y + i * h + 4; sek(ctx, o, box.x, y, box.w, h - 10, T(`Mesin ${i + 1}`, `Machine ${i + 1}`));
            const mx = box.x + 8, my = y + 8; R.kotak(ctx, mx, my, 40, 26, 5, o.tema.lembut, o.tema.utama, 0.6); R.tulis(ctx, R.datar(T('Aturan', 'Rule'), o.bhs), mx + 20, my + 3, { uk: 3.4, berat: 800, rata: 'center', warna: o.tema.tua });
            if (!q.tampil) R.tengah(ctx, q.aturan, mx + 20, my + 16, 6, 800); else { R.kotak(ctx, mx + 5, my + 10, 30, 12, 2, '#FFFFFF', '#9AA0A6', 0.4); R.jawab(ctx, o, q.aturan, mx + 20, my + 16, 5); }
            const tx = mx + 50, tw = box.x + box.w - 8 - tx, cw = tw / 6;
            [T('Masuk', 'In'), T('Keluar', 'Out')].forEach((lb, r) => { const yy = my + r * 13; R.kotak(ctx, tx, yy, cw, 12, 0, o.tema.utama); R.tengah(ctx, R.datar(lb, o.bhs), tx + cw / 2, yy + 6, R.pas(ctx, R.datar(lb, o.bhs), cw - 2, 3.6, 800), 800, '#FFFFFF');
              q.masuk.forEach((v, k) => { const x = tx + (k + 1) * cw, nilai = r ? q.f(v) : v, kosong = r === 1 && !q.tampil && q.kos.includes(k); R.kotak(ctx, x, yy, cw, 12, 0, '#FFFFFF', '#9AA0A6', 0.4); if (!kosong) R.tengah(ctx, nilai, x + cw / 2, yy + 6, 5, 800); else R.jawab(ctx, o, nilai, x + cw / 2, yy + 6, 5); }); }); }); } }; } }
    ];
    return R.bagiHal(n, jenis);
  }
  R.daftarkan({ id: 'pola', paket: PAKET, nama: T('Pola dan barisan', 'Patterns and sequences'), usia: '7-10', mode: 'garis', hal: 40,
    desk: T('Barisan angka dengan berbagai aturan, pola bentuk, gambar simetris, dan mesin angka. Dengan kunci.', 'Number sequences with different rules, shape patterns, mirror pictures and number machines. With keys.'), buat: pola });

  /* ================= 6. SAINS SEDERHANA ================= */
  const kosongkan = (kal, kata) => { const i = kal.toLowerCase().indexOf(String(kata).toLowerCase()); return i < 0 ? null : kal.slice(0, i) + '________' + kal.slice(i + kata.length); };
  function sains(n, rng, bhs) {
    const topik = rng.kocok(R.sains.slice());
    const per = n >= 48 ? 4 : 3, t = Math.min(topik.length, Math.floor(n / per));
    const V = (obj, i) => (bhs === 'dwi' ? { id: obj.id[i], en: obj.en[i] } : obj[bhs][i]);
    const hal = [];
    const pelajari = (tp) => ({ judul: T(tp.judul.id, tp.judul.en), label: '1', petunjuk: T('Baca fakta di bawah ini bersama orang dewasa.', 'Read these facts together with a grown-up.'),
      isi(ctx, box, o) { R.kotak(ctx, box.x, box.y, box.w, 44, 6, o.tema.lembut); R.gambarIkonKode(ctx, tp.ikon, box.x + 6, box.y + 5, 34, 34, { mode: mItem(o) });
        R.tulis(ctx, R.tb(T('Fakta seru hari ini', 'Fun facts for today'), o.bhs), box.x + 48, box.y + 10, { uk: 7, berat: 800, warna: o.tema.tua, lebar: box.w - 54, ukEn: 4.6 });
        let y = box.y + 52; for (let i = 0; i < 4; i++) { nomor(ctx, o, i + 1, box.x + 4, y + 3.5); y += R.tulis(ctx, V(tp.fakta, i), box.x + 11, y, { uk: 4.4, berat: 600, lebar: box.w - 12, ukEn: 3.6 }) + 5; }
        y += 2; sek(ctx, o, box.x, y + 3, box.w, box.y + box.h - y - 3, T('Gambar dan beri label', 'Draw and label'));
        const kata = [0, 1, 2, 3].map(i => V(tp.kata, i)); let x = box.x + 6; kata.forEach(k => { const t2 = typeof k === 'string' ? k : `${k.id} / ${k.en}`; const u = 3.6; ctx.save(); ctx.font = R.font(u, 700); const tw = ctx.measureText(t2).width; ctx.restore(); R.kotak(ctx, x, y + 8, tw + 6, 7, 3, o.tema.lembut); R.tulis(ctx, t2, x + 3, y + 9.4, { uk: u, berat: 700 }); x += tw + 9; }); } });
    const latihan = (tp) => { const urutBank = rng.kocok([0, 1, 2, 3]); return { judul: T(tp.judul.id, tp.judul.en), label: '2', adaKunci: true, petunjuk: T('Lingkari B untuk benar dan S untuk salah, lalu isi titik-titik dengan kata di kotak.', 'Circle T for true or F for false, then fill in the blanks with the words in the box.'),
      isi(ctx, box, o) { const B = o.bhs === 'en' ? ['T', 'F'] : ['B', 'S']; let y = box.y + 2;
        sek(ctx, o, box.x, y, box.w, box.h * 0.38, T('Benar atau salah?', 'True or false?')); y += 7;
        const bsDaftar = bhs === 'dwi' ? tp.bs.id.map((b, i) => [{ id: b[0], en: tp.bs.en[i][0] }, b[1]]) : tp.bs[bhs];
        bsDaftar.forEach(([kal, benar], i) => { nomor(ctx, o, i + 1, box.x + 6, y + 3.5); const tinggi = R.tulis(ctx, kal, box.x + 13, y, { uk: 4.2, berat: 600, lebar: box.w - 48, ukEn: 3.4 });
          B.forEach((h, k) => { const cx = box.x + box.w - 24 + k * 13, cy = y + 3.5; R.bulat(ctx, cx, cy, 4.2, o.tema.lembut); R.tengah(ctx, h, cx, cy, 4.4, 800); if ((k === 0) === benar) R.lingkariJawab(ctx, o, cx, cy, 5.2); }); y += Math.max(12, tinggi + 6); });
        y = box.y + box.h * 0.38 + 10; sek(ctx, o, box.x, y, box.w, box.y + box.h - y, T('Isi titik-titik', 'Fill in the blanks')); y += 7;
        const kata = [0, 1, 2, 3].map(i => V(tp.kata, i)), urut = urutBank; let x = box.x + 6;
        urut.forEach(i => { const k = kata[i], t2 = typeof k === 'string' ? k : `${k.id} / ${k.en}`; ctx.save(); ctx.font = R.font(3.8, 800); const tw = ctx.measureText(t2).width; ctx.restore(); R.kotak(ctx, x, y, tw + 6, 7, 3, o.tema.lembut); R.tulis(ctx, t2, x + 3, y + 1.3, { uk: 3.8, berat: 800 }); x += tw + 9; });
        y += 12; for (let i = 0; i < 4; i++) { const f = V(tp.fakta, i), k = V(tp.kata, i);
          const v = typeof f === 'string' ? (kosongkan(f, k) || f) : { id: kosongkan(f.id, k.id) || f.id, en: kosongkan(f.en, k.en) || f.en };
          nomor(ctx, o, i + 1, box.x + 6, y + 3.5); const tinggi = R.tulis(ctx, v, box.x + 13, y, { uk: 4.2, berat: 600, lebar: box.w - 18, ukEn: 3.4 });
          if (o.kunci) R.tulis(ctx, typeof k === 'string' ? k : `${k.id} / ${k.en}`, box.x + box.w - 4, y + tinggi, { uk: 3.6, berat: 800, warna: R.merahKunci, rata: 'right' }); y += tinggi + 7; } } }; };
    const percobaan = (tp) => ({ judul: T(`Ayo mencoba: ${tp.judul.id}`, `Let's try it: ${tp.judul.en}`), label: '3', petunjuk: T('Lakukan percobaan ini bersama orang dewasa.', 'Do this experiment with a grown-up.'),
      isi(ctx, box, o) { let y = box.y + 2; const langkah = bhs === 'dwi' ? tp.coba.id.map((s, i) => ({ id: s, en: tp.coba.en[i] })) : tp.coba[bhs];
        R.kotak(ctx, box.x, y, box.w, 6 + langkah.length * (bhs === 'dwi' ? 11 : 8), 5, o.tema.lembut); y += 4;
        langkah.forEach((s, i) => { nomor(ctx, o, i + 1, box.x + 6, y + 3.4); y += Math.max(7, R.tulis(ctx, s, box.x + 13, y, { uk: 4.2, berat: 600, lebar: box.w - 18, ukEn: 3.4 }) + 2); });
        y += 8; const bagian = [[T('Dugaanku', 'My guess'), 30], [T('Yang aku lihat (gambar)', 'What I saw (draw it)'), null], [T('Kesimpulanku', 'What I learned'), 26]];
        const sisa = box.y + box.h - y - 22 - 26 - 24;
        bagian.forEach(([jud, tinggi]) => { const hh = tinggi || sisa; sek(ctx, o, box.x, y, box.w, hh, jud); if (tinggi) for (let g = y + 11; g < y + hh - 3; g += 8) R.garis(ctx, box.x + 6, g, box.x + box.w - 6, g, GARIS, 0.35); y += hh + 8; }); } });
    const refleksi = (tp) => ({ judul: T(`Catatan ilmuwan: ${tp.judul.id}`, `Scientist notes: ${tp.judul.en}`), label: '4', petunjuk: T('Tulis dengan kata-katamu sendiri.', 'Write it in your own words.'),
      isi(ctx, box, o) { let y = box.y + 2; const bagian = [[T('Tiga hal yang aku pelajari', 'Three things I learned'), 0.34], [T('Satu pertanyaanku', 'One question I have'), 0.18], [T('Gambar favoritku tentang topik ini', 'My favourite picture about this topic'), 0.36]];
        bagian.forEach(([jud, p], k) => { const hh = box.h * p; sek(ctx, o, box.x, y, box.w, hh, jud); if (k < 2) for (let g = y + 12; g < y + hh - 3; g += 9) R.garis(ctx, box.x + 6, g, box.x + box.w - 6, g, GARIS, 0.35); y += hh + 7; }); } });
    const kuis = (j) => { const semua = []; R.sains.forEach(tp => tp.bs.id.forEach((b, i) => semua.push({ v: bhs === 'dwi' ? { id: b[0], en: tp.bs.en[i][0] } : tp.bs[bhs][i][0], benar: b[1] })));
      const pilih = rng.kocok(semua).slice(0, 10);
      return { judul: T('Kuis sains', 'Science quiz'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Lingkari B untuk benar dan S untuk salah.', 'Circle T for true or F for false.'),
        isi(ctx, box, o) { const B = o.bhs === 'en' ? ['T', 'F'] : ['B', 'S'], rh = box.h / 10; pilih.forEach((q, i) => { const y = box.y + i * rh; nomor(ctx, o, i + 1, box.x + 4, y + 4); R.tulis(ctx, q.v, box.x + 11, y + 0.5, { uk: 4.2, berat: 600, lebar: box.w - 46, ukEn: 3.4 });
          B.forEach((h, k) => { const cx = box.x + box.w - 22 + k * 13, cy = y + 4; R.bulat(ctx, cx, cy, 4.2, o.tema.lembut); R.tengah(ctx, h, cx, cy, 4.4, 800); if ((k === 0) === q.benar) R.lingkariJawab(ctx, o, cx, cy, 5.2); });
          if (i < 9) R.garis(ctx, box.x, y + rh - 2, box.x + box.w, y + rh - 2, GARIS, 0.3); }); } }; };
    for (let i = 0; i < t; i++) { const tp = topik[i]; hal.push(pelajari(tp), latihan(tp), percobaan(tp)); if (per === 4) hal.push(refleksi(tp)); }
    for (let j = 0; hal.length < n; j++) hal.push(kuis(j));
    return hal.slice(0, n);
  }
  R.daftarkan({ id: 'sains', paket: PAKET, nama: T('Sains sederhana', 'Simple science'), usia: '7-10', mode: 'garis', hal: 40,
    desk: T('Dua belas topik: tumbuhan, siklus air, wujud benda, panca indra, magnet, terapung dan tenggelam, cahaya, daur hidup kupu-kupu, makanan hewan, tata surya, bunyi, dan makanan sehat. Fakta, latihan, percobaan, dan kuis.', 'Twelve topics: plants, the water cycle, states of matter, senses, magnets, float and sink, light, butterfly life cycle, animal diets, the solar system, sound and healthy food. Facts, practice, experiments and quizzes.'), buat: sains });

  /* ================= 7. TANTANGAN MATEMATIKA ================= */
  function soalCerita(rng, nama, it) {
    const [A, B, C] = rng.kocok(nama).slice(0, 3), pl = jamak(it.en, 2), jenis = rng.int(0, 4);
    if (jenis === 0) { const x = rng.int(15, 40), y = rng.int(5, 20), z = rng.int(3, 12); return { v: T(`${A} punya ${x} ${it.id}. ${B} memberi ${y} lagi, lalu ${A} memberikan ${z} kepada ${C}. Berapa ${it.id} milik ${A} sekarang?`, `${A} has ${x} ${pl}. ${B} gives ${A} ${y} more, then ${A} gives ${z} to ${C}. How many ${pl} does ${A} have now?`), j: x + y - z }; }
    if (jenis === 1) { const k = rng.int(3, 9), m = rng.int(4, 9); return { v: T(`${A} membeli ${k} kantong ${it.id}. Setiap kantong berisi ${m} ${it.id}. Berapa ${it.id} semuanya?`, `${A} buys ${k} bags of ${pl}. Each bag has ${m} ${pl}. How many ${pl} are there altogether?`), j: k * m }; }
    if (jenis === 2) { const k = rng.int(2, 8), m = rng.int(3, 9); return { v: T(`Ada ${k * m} ${it.id} yang dibagi sama rata kepada ${k} anak. Berapa ${it.id} yang didapat setiap anak?`, `${k * m} ${pl} are shared equally between ${k} children. How many ${pl} does each child get?`), j: m }; }
    if (jenis === 3) { const x = rng.int(12, 45), y = rng.int(5, 25); return { v: T(`${A} punya ${x} ${it.id}. ${B} punya ${y} lebih banyak dari ${A}. Berapa jumlah ${it.id} mereka berdua?`, `${A} has ${x} ${pl}. ${B} has ${y} more than ${A}. How many ${pl} do they have together?`), j: x + x + y }; }
    const h = rng.int(2, 9), k = rng.int(3, 8), u = rng.int(h * k, h * k + 30); return { v: T(`Satu ${it.id} harganya ${h} koin. ${A} membeli ${k} ${it.id} dan membayar dengan ${u} koin. Berapa koin kembaliannya?`, `One ${it.en} costs ${h} coins. ${A} buys ${k} ${pl} and pays with ${u} coins. How many coins does ${A} get back?`), j: u - h * k };
  }
  function bersusun(ctx, o, a, b, op, x, y, w, jawab) {
    const s = String(Math.max(a, b)).length + 1, u = Math.min(8, w / (s + 1.2)), xr = x + w - 3;
    [a, b].forEach((v, r) => String(v).split('').reverse().forEach((d, k) => R.tengah(ctx, d, xr - (k + 0.5) * u, y + r * u * 1.2 + u / 2, u * 0.75, 700)));
    R.tengah(ctx, op, xr - (s + 0.3) * u, y + u * 1.2 + u / 2, u * 0.75, 800);
    R.garis(ctx, xr - s * u - u * 0.6, y + u * 2.4 + 0.6, xr, y + u * 2.4 + 0.6, R.tinta, 0.5);
    if (o.kunci) String(jawab).split('').reverse().forEach((d, k) => R.tengah(ctx, d, xr - (k + 0.5) * u, y + u * 2.4 + u * 0.7, u * 0.75, 800, R.merahKunci));
  }
  function matematika(n, rng, bhs) {
    const nama = namaAnak(bhs), bagi = bhs === 'en' ? '÷' : ':';
    const jenis = [
      { b: 1, f: j => { const kos = new Set(rng.kocok(Array.from({ length: 100 }, (_, i) => i)).slice(0, 35 + Math.min(30, j * 8)));
        return { judul: T('Tabel perkalian', 'Times table'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Isi kotak kosong. Kalikan angka di baris dengan angka di kolom.', 'Fill in the empty boxes by multiplying the row number by the column number.'),
          isi(ctx, box, o) { const s = Math.min(box.w, box.h - 4), u = s / 11, ox = box.x + (box.w - s) / 2, oy = box.y + 2;
            for (let r = 0; r <= 10; r++) for (let c = 0; c <= 10; c++) { const x = ox + c * u, y = oy + r * u, kepala = !r || !c, idx = (r - 1) * 10 + (c - 1);
              R.kotak(ctx, x, y, u, u, 0, kepala ? (r || c ? o.tema.utama : '#FFFFFF') : (kos.has(idx) ? '#FFFFFF' : o.tema.lembut), '#9AA0A6', 0.3);
              if (!r && !c) R.tengah(ctx, '×', x + u / 2, y + u / 2, u * 0.5, 800); else if (kepala) R.tengah(ctx, r || c, x + u / 2, y + u / 2, u * 0.45, 800, '#FFFFFF');
              else if (!kos.has(idx)) R.tengah(ctx, r * c, x + u / 2, y + u / 2, u * 0.4, 700); else R.jawab(ctx, o, r * c, x + u / 2, y + u / 2, u * 0.4); } } }; } },
      { b: 2, f: j => { const soal = Array.from({ length: 24 }, (_, i) => { const a = rng.int(2, 10), b = rng.int(2, 10); return (i + j) % 3 === 2 ? { t: `${a * b} ${bagi} ${a} =`, j: b } : { t: `${a} × ${b} =`, j: a * b }; });
        return { judul: T('Kali dan bagi kilat', 'Quick times and divide'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Kerjakan secepat dan seteliti mungkin. Catat waktumu!', 'Work quickly and carefully. Time yourself!'),
          isi(ctx, box, o) { const cel = R.sel({ x: box.x, y: box.y + 12, w: box.w, h: box.h - 12 }, 3, 8, 4); R.tulis(ctx, R.datar(T('Waktu: ______ menit', 'Time: ______ minutes'), o.bhs), box.x + box.w, box.y, { uk: 4, berat: 700, rata: 'right' });
            cel.forEach((c, i) => { const q = soal[i]; R.tulis(ctx, q.t, c.x + 2, c.y + c.h / 2 - 3, { uk: 5.6, berat: 700 }); kotakIsi(ctx, o, c.x + c.w - 18, c.y + c.h / 2 - 6, 15, 12, q.j, 5.4); }); } }; } },
      { b: 2, f: (j, tot) => { const tahap = j / Math.max(1, tot - 1), soal = Array.from({ length: 12 }, (_, i) => { if (tahap > 0.6 && i % 3 === 2) { const a = rng.int(12, 99), b = rng.int(2, 9); return { a, b, op: '×', j: a * b }; } if (i % 2) { const a = rng.int(300, 999), b = rng.int(100, a - 50); return { a, b, op: '−', j: a - b }; } const a = rng.int(120, 699), b = rng.int(100, 299); return { a, b, op: '+', j: a + b }; });
        return { judul: T('Hitung bersusun', 'Column maths'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Hitung dari kolom paling kanan. Jangan lupa menyimpan dan meminjam.', 'Start from the right-hand column. Remember to carry and borrow.'),
          isi(ctx, box, o) { R.sel(box, 4, 3, 6).forEach((c, i) => { const q = soal[i]; R.kotak(ctx, c.x, c.y, c.w, c.h, 4, null, GARIS, 0.35); nomor(ctx, o, i + 1, c.x + 4, c.y + 4, 2.6); bersusun(ctx, o, q.a, q.b, q.op, c.x + 4, c.y + 12, c.w - 8, q.j); }); } }; } },
      { b: 2, f: j => { const soal = [0, 1, 2, 3].map(() => soalCerita(rng, nama, R.ambilItem(rng, 1, it => ['buah', 'sayur', 'mainan', 'makanan', 'sekolah'].includes(it.kat))[0]));
        return { judul: T('Soal cerita', 'Word problems'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Baca soalnya baik-baik. Tulis cara menghitungnya di kotak, lalu tulis jawabannya.', 'Read each problem carefully. Show your working in the box, then write the answer.'),
          isi(ctx, box, o) { const rh = box.h / 4; soal.forEach((q, i) => { const y = box.y + i * rh; nomor(ctx, o, i + 1, box.x + 4, y + 4); const t2 = R.tulis(ctx, R.tb(q.v, o.bhs), box.x + 11, y + 0.5, { uk: 4.3, berat: 600, lebar: box.w - 12, ukEn: 3.5 });
            const yk = y + t2 + 4, hk = rh - t2 - 12; R.kotak(ctx, box.x + 11, yk, box.w * 0.58, hk, 4, null, GARIS, 0.4, [1.4, 1.2]);
            const xj = box.x + box.w * 0.72; R.tulis(ctx, R.datar(T('Jawab:', 'Answer:'), o.bhs), xj, yk + hk / 2 - 2, { uk: 4.2, berat: 800, warna: o.tema.tua }); kotakIsi(ctx, o, box.x + box.w - 24, yk + hk / 2 - 6, 22, 12, q.j, 5.6); }); } }; } },
      { b: 1, f: j => { const soal = Array.from({ length: 8 }, (_, i) => { const d = rng.pilih([2, 3, 4, 5, 6, 8]), nn = rng.int(1, d - 1); return { d, n: nn, jenis: i % 2 ? 'bar' : 'bulat', arsir: i < 4 }; });
        return { judul: T('Pecahan', 'Fractions'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Baris atas: tulis pecahan dari bagian yang diarsir. Baris bawah: arsir sesuai pecahannya.', 'Top rows: write the fraction that is shaded. Bottom rows: shade the fraction shown.'),
          isi(ctx, box, o) { R.sel(box, 4, 2, 8).forEach((c, i) => { const q = soal[i], cx = c.x + c.w / 2, cy = c.y + c.h * 0.38, r = Math.min(c.w, c.h) * 0.28, arsirKah = k => (q.arsir || o.kunci) && k < q.n, warnaA = q.arsir ? o.tema.utama : R.merahKunci;
            if (q.jenis === 'bulat') for (let k = 0; k < q.d; k++) { const a0 = -Math.PI / 2 + k * 2 * Math.PI / q.d, a1 = a0 + 2 * Math.PI / q.d; ctx.save(); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0, a1); ctx.closePath(); if (arsirKah(k)) { ctx.fillStyle = warnaA; ctx.globalAlpha = q.arsir ? 1 : 0.5; ctx.fill(); ctx.globalAlpha = 1; } ctx.strokeStyle = R.tinta; ctx.lineWidth = 0.45; ctx.stroke(); ctx.restore(); }
            else { const w = r * 2.4, h = r * 1.1, x0 = cx - w / 2; for (let k = 0; k < q.d; k++) { ctx.save(); if (arsirKah(k)) ctx.globalAlpha = q.arsir ? 1 : 0.5; R.kotak(ctx, x0 + k * w / q.d, cy - h / 2, w / q.d, h, 0, arsirKah(k) ? warnaA : '#FFFFFF'); ctx.restore(); R.kotak(ctx, x0 + k * w / q.d, cy - h / 2, w / q.d, h, 0, null, R.tinta, 0.45); } }
            const yf = c.y + c.h * 0.72;
            if (q.arsir) { kotakIsi(ctx, o, cx - 6, yf - 6, 12, 9, q.n, 5); R.garis(ctx, cx - 7, yf + 4.5, cx + 7, yf + 4.5, R.tinta, 0.5); kotakIsi(ctx, o, cx - 6, yf + 6, 12, 9, q.d, 5); }
            else { R.tengah(ctx, q.n, cx, yf - 1.5, 6, 800); R.garis(ctx, cx - 5, yf + 4.5, cx + 5, yf + 4.5, R.tinta, 0.6); R.tengah(ctx, q.d, cx, yf + 10, 6, 800); } }); } }; } },
      { b: 1, f: j => { const soal = Array.from({ length: 6 }, () => { const w = rng.int(3, 7), h = rng.int(2, 5), potong = rng() < 0.5 ? null : { w: rng.int(1, w - 1), h: rng.int(1, h - 1) }; const luas = w * h - (potong ? potong.w * potong.h : 0); return { w, h, potong, luas, kel: 2 * (w + h) }; });
        return { judul: T('Luas dan keliling', 'Area and perimeter'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Setiap kotak kecil bernilai 1. Hitung luas (jumlah kotak) dan keliling (panjang garis tepi).', 'Each small square is 1 unit. Count the area (squares inside) and the perimeter (length around the edge).'),
          isi(ctx, box, o) { R.sel(box, 2, 3, 8).forEach((c, i) => { const q = soal[i], u = Math.min((c.w - 10) / 8, (c.h - 26) / 6), ox = c.x + 5, oy = c.y + 3;
            for (let r = 0; r <= 6; r++) for (let k = 0; k <= 8; k++) R.bulat(ctx, ox + k * u, oy + r * u, 0.45, '#9AA0A6');
            for (let r = 0; r < q.h; r++) for (let k = 0; k < q.w; k++) { if (q.potong && r < q.potong.h && k >= q.w - q.potong.w) continue; R.kotak(ctx, ox + (k + 1) * u, oy + (r + 1) * u, u, u, 0, o.tema.lembut, R.tinta, 0.3); }
            const yj = oy + 7 * u + 2; [[T('Luas', 'Area'), q.luas], [T('Keliling', 'Perimeter'), q.kel]].forEach(([lb, v], k) => { const x = c.x + 4 + k * c.w / 2; R.tulis(ctx, R.datar(lb, o.bhs) + ' =', x, yj + 2, { uk: 3.6, berat: 700 }); kotakIsi(ctx, o, x + c.w / 2 - 20, yj, 14, 10, v, 5); }); }); } }; } }
    ];
    return R.bagiHal(n, jenis);
  }
  R.daftarkan({ id: 'matematika', paket: PAKET, nama: T('Tantangan matematika', 'Maths challenge'), usia: '7-10', mode: 'garis', hal: 40,
    desk: T('Tabel perkalian, kali dan bagi kilat, hitung bersusun, soal cerita, pecahan, serta luas dan keliling. Dengan kunci jawaban.', 'Times tables, quick multiply and divide, column maths, word problems, fractions, and area and perimeter. With answer keys.'), buat: matematika });

  /* ================= 8. PESAN RAHASIA ================= */
  const ABJAD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const SIMBOL = ABJAD.map((_, i) => ({ k: ['lingkaran', 'persegi', 'segitiga', 'bintang', 'hati', 'belahketupat', 'segilima', 'segienam', 'bulansabit'][i % 9], gaya: Math.floor(i / 9) }));
  function gambarSimbol(ctx, sb, cx, cy, r) {
    R.gambarBentuk(ctx, sb.k, cx, cy, r, sb.gaya === 1 ? R.tinta : '#FFFFFF', R.tinta, 0.45);
    if (sb.gaya === 2) R.bulat(ctx, cx, cy + (sb.k === 'segitiga' ? r * 0.25 : 0), r * 0.25, R.tinta);
  }
  // pesan: tiap huruf punya sel atas (kode) dan kotak bawah (jawaban)
  function kotakPesan(ctx, o, pesan, x, y, w, u, kode) {
    const kata = pesan.split(/\s+/).filter(Boolean); let cx = x, cy = y; const tb = u * 2.3;
    kata.forEach(k => { const lw = k.length * u; if (cx > x && cx + lw > x + w) { cx = x; cy += tb + 3; }
      k.split('').forEach((h, i) => { const X = cx + i * u; if (/[A-Z]/.test(h)) { kode(ctx, h, X + u / 2, cy + u * 0.5, u); R.kotak(ctx, X + 0.4, cy + u * 1.05, u - 0.8, u * 1.1, 1, '#FFFFFF', '#9AA0A6', 0.35); R.jawab(ctx, o, h, X + u / 2, cy + u * 1.6, u * 0.6); } else R.tengah(ctx, h, X + u / 2, cy + u * 1.6, u * 0.6, 800); });
      cx += lw + u * 0.8; });
    return cy + tb - y;
  }
  function sandiSatu(n, rng, bhs) {
    const pesan = R.baris(R.bank('pesan', bhs)).map(p => p.toUpperCase().replace(/[^A-Z ]/g, '').trim()).filter(p => p.length >= 4);
    const kataPendek = bankTts(bhs).isi.map(x => x.w).filter(w => w.length <= 7);
    const urutP = rng.kocok(pesan.length ? pesan : ['HELLO']); let iP = 0; const pesanAcak = () => urutP[iP++ % urutP.length];
    const jenis = [
      { b: 2, f: j => { const p = pesanAcak(), p2 = pesanAcak(), kecil = rng.kocok(kataPendek).slice(0, 3);
        return { bhs, judul: tbB(bhs, 'Sandi angka', 'Number code'), label: `${j + 1}`, adaKunci: true, petunjuk: tbB(bhs, 'A = 1, B = 2, dan seterusnya. Pecahkan pesannya, lalu ubah kata di bawah menjadi angka.', 'A = 1, B = 2 and so on. Crack the message, then turn the words below into numbers.'),
          isi(ctx, box, o) { const u = (box.w - 2) / 13; ABJAD.forEach((h, i) => { const x = box.x + (i % 13) * u, y = box.y + Math.floor(i / 13) * 13; R.kotak(ctx, x + 0.3, y, u - 0.6, 12, 2, o.tema.lembut); R.tengah(ctx, h, x + u / 2, y + 3.8, 4.2, 800, o.tema.tua); R.tengah(ctx, i + 1, x + u / 2, y + 8.8, 3.6, 700); });
            let y = box.y + 34; sek(ctx, o, box.x, y, box.w, box.h * 0.48, tbB(bhs, 'Pesan rahasia', 'Secret message'));
            const kodeA = (c, h, cx2, cy2, uu) => R.tengah(c, ABJAD.indexOf(h) + 1, cx2, cy2, uu * 0.48, 800, o.tema.tua); const t1 = kotakPesan(ctx, o, p, box.x + 6, y + 8, box.w - 12, 10.5, kodeA); if (p2 !== p && y + 8 + t1 + 12 + 50 < y + box.h * 0.48) kotakPesan(ctx, o, p2, box.x + 6, y + 8 + t1 + 12, box.w - 12, 10.5, kodeA);
            y = box.y + 34 + box.h * 0.48 + 9; sek(ctx, o, box.x, y, box.w, box.y + box.h - y, tbB(bhs, 'Sekarang kamu yang membuat sandi', 'Now you make the code')); y += 9;
            kecil.forEach((w, i) => { const yy = y + i * 18; R.tulis(ctx, w, box.x + 8, yy + 2, { uk: 6, berat: 800 }); w.split('').forEach((h, k) => { const x = box.x + 60 + k * 15; R.kotak(ctx, x, yy, 13, 11, 2, '#FFFFFF', '#9AA0A6', 0.35); R.jawab(ctx, o, ABJAD.indexOf(h) + 1, x + 6.5, yy + 5.5, 4.6); }); }); } }; } },
      { b: 2, f: j => { const p = pesanAcak(), geser = rng.int(1, 5), sandi = p.split('').map(h => (/[A-Z]/.test(h) ? ABJAD[(ABJAD.indexOf(h) + geser) % 26] : h)).join('');
        return { bhs, judul: tbB(bhs, 'Sandi geser', 'Shift code'), label: `${j + 1}`, adaKunci: true, petunjuk: tbB(bhs, `Setiap huruf digeser ${geser} langkah. Cari huruf sandi di baris bawah, lalu tulis huruf aslinya dari baris atas.`, `Each letter has moved ${geser} places. Find the code letter in the bottom row and write the real letter from the top row.`),
          isi(ctx, box, o) { const u = box.w / 26; [ABJAD, ABJAD.map((_, i) => ABJAD[(i + geser) % 26])].forEach((row, r) => row.forEach((h, i) => { const x = box.x + i * u, y = box.y + r * 11; R.kotak(ctx, x + 0.2, y, u - 0.4, 10, 1.5, r ? o.tema.utama : o.tema.lembut); R.tengah(ctx, h, x + u / 2, y + 5, Math.min(4.6, u * 0.6), 800, r ? '#FFFFFF' : R.tinta); }));
            
            let y = box.y + 30; sek(ctx, o, box.x, y, box.w, box.h * 0.55, tbB(bhs, 'Pecahkan pesannya', 'Crack the message'));
            kotakPesan(ctx, o, p, box.x + 6, y + 8, box.w - 12, 10.5, (c, h, cx2, cy2, uu) => R.tengah(c, ABJAD[(ABJAD.indexOf(h) + geser) % 26], cx2, cy2, uu * 0.55, 800, o.tema.tua));
            y += box.h * 0.55 + 9; sek(ctx, o, box.x, y, box.w, box.y + box.h - y, tbB(bhs, 'Tulis pesan rahasiamu sendiri dengan sandi ini', 'Write your own secret message with this code'));
            for (let g = y + 14; g < box.y + box.h - 4; g += 11) R.garis(ctx, box.x + 6, g, box.x + box.w - 6, g, GARIS, 0.4); void sandi; } }; } },
      { b: 2, f: j => { const p = pesanAcak(), p2 = pesanAcak();
        return { bhs, judul: tbB(bhs, 'Sandi simbol', 'Symbol code'), label: `${j + 1}`, adaKunci: true, petunjuk: tbB(bhs, 'Cocokkan setiap simbol dengan hurufnya di tabel kunci.', 'Match each symbol with its letter in the key table.'),
          isi(ctx, box, o) { const u = (box.w - 2) / 13; ABJAD.forEach((h, i) => { const x = box.x + (i % 13) * u, y = box.y + Math.floor(i / 13) * 17; R.kotak(ctx, x + 0.3, y, u - 0.6, 16, 2, o.tema.lembut); gambarSimbol(ctx, SIMBOL[i], x + u / 2, y + 5.5, 3.6); R.tengah(ctx, h, x + u / 2, y + 12.5, 4.2, 800, o.tema.tua); });
            const y = box.y + 42; sek(ctx, o, box.x, y, box.w, box.y + box.h - y, tbB(bhs, 'Pesan rahasia', 'Secret message'));
            const kodeS = (c, h, cx2, cy2, uu) => gambarSimbol(c, SIMBOL[ABJAD.indexOf(h)], cx2, cy2, uu * 0.36); const t1 = kotakPesan(ctx, o, p, box.x + 6, y + 9, box.w - 12, 11, kodeS); if (p2 !== p) kotakPesan(ctx, o, p2, box.x + 6, y + 9 + t1 + 16, box.w - 12, 11, kodeS); } }; } },
      { b: 1, f: j => { const daftar = rng.kocok(pesan).slice(0, 5).map(p => ({ p, t: p.split(' ').map(w => w.split('').reverse().join('')).reverse().join(' ') }));
        return { bhs, judul: tbB(bhs, 'Tulisan terbalik', 'Backwards writing'), label: `${j + 1}`, adaKunci: true, petunjuk: tbB(bhs, 'Pesan ini ditulis dari belakang. Baca dari kanan ke kiri, lalu tulis dengan benar.', 'These messages are written backwards. Read them right to left and write them the right way.'),
          isi(ctx, box, o) { const rh = box.h / 5; daftar.forEach((q, i) => { const y = box.y + i * rh; nomor(ctx, o, i + 1, box.x + 4, y + 4); R.kotak(ctx, box.x + 11, y, box.w - 11, 9, 3, o.tema.lembut); R.tulis(ctx, q.t, box.x + 14, y + 1.6, { uk: R.pas(ctx, q.t, box.w - 18, 5, 800), berat: 800, warna: o.tema.tua });
            R.garis(ctx, box.x + 11, y + 22, box.x + box.w, y + 22, '#9AA0A6', 0.4); R.garis(ctx, box.x + 11, y + 34, box.x + box.w, y + 34, '#9AA0A6', 0.4); if (o.kunci) R.tulis(ctx, q.p, box.x + 13, y + 15, { uk: R.pas(ctx, q.p, box.w - 18, 5, 800), berat: 800, warna: R.merahKunci }); }); } }; } },
      { b: 1, maks: 1, f: j => ({ bhs, judul: tbB(bhs, 'Buat sandimu sendiri', 'Make your own code'), label: `${j + 1}`, petunjuk: tbB(bhs, 'Gambar simbol rahasiamu untuk setiap huruf, lalu tulis pesan untuk temanmu.', 'Draw your own secret symbol for each letter, then write a message for a friend.'),
        isi(ctx, box, o) { const u = (box.w - 2) / 9; ABJAD.forEach((h, i) => { const x = box.x + (i % 9) * u, y = box.y + Math.floor(i / 9) * 26; R.kotak(ctx, x + 0.5, y, u - 1, 24, 3, null, GARIS, 0.4); R.kotak(ctx, x + 0.5, y, u - 1, 7, 3, o.tema.lembut); R.tengah(ctx, h, x + u / 2, y + 3.6, 4.4, 800, o.tema.tua); });
          const y = box.y + 84; sek(ctx, o, box.x, y, box.w, box.y + box.h - y, tbB(bhs, 'Pesanku', 'My message')); for (let g = y + 16; g < box.y + box.h - 4; g += 14) R.garis(ctx, box.x + 6, g, box.x + box.w - 6, g, GARIS, 0.4); } }) }
    ];
    return R.bagiHal(n, jenis);
  }
  R.daftarkan({ id: 'sandi', paket: PAKET, nama: T('Pesan rahasia', 'Secret codes'), usia: '7-10', mode: 'garis', hal: 40, bahasaKhusus: true,
    desk: T('Sandi angka, sandi geser, sandi simbol, tulisan terbalik, dan membuat sandi sendiri. Pesannya fakta seru yang bisa diubah di bank kata.', 'Number codes, shift codes, symbol codes, backwards writing and making your own code. The messages are fun facts you can edit in the word bank.'), buat: pisahBahasa(sandiSatu) });
})();
