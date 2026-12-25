/* Pabrik Reseller: paket "Siap Sekolah 8 in 1" (usia 5 sampai 7), warna utama terakota. */
window.KTT = window.KTT || {};
(function () {
  'use strict';
  const R = KTT.R, T = R.T;
  const PAKET = 'sekolah';
  R.paket[PAKET] = { id: PAKET, nama: T('Siap Sekolah 8 in 1', 'School Ready 8 in 1'), usia: '5-7', tema: 'terakota',
    desk: T('Delapan kemampuan dasar sebelum masuk SD: membaca, menulis, berhitung, jam, uang, hari dan bulan, mandiri, dan latihan pra-SD.', 'Eight core skills before first grade: reading, writing, counting, clocks, money, days and months, independence, and pre-primary practice.') };
  const mItem = o => (o.mode === 'warna' ? 'warna' : 'garis');
  const GARIS = '#D5D9DC';

  /* ---------- alat bantu bersama ---------- */
  // kotak bagian dengan judul kecil di garis atasnya
  function sek(ctx, o, x, y, w, h, judul) {
    R.kotak(ctx, x, y, w, h, 5, null, GARIS, 0.35);
    if (!judul) return;
    const t = R.datar(judul, o.bhs);
    ctx.save(); ctx.font = R.font(3.6, 800); const tw = Math.min(w - 16, ctx.measureText(t).width); ctx.restore();
    R.kotak(ctx, x + 7, y - 2.8, tw + 5, 5.6, 1.5, '#FFFFFF');
    R.kotak(ctx, x + 4, y - 3, 3, 6, 1.5, o.tema.utama);
    R.tulis(ctx, t, x + 9, y - 2.2, { uk: 3.6, berat: 800, warna: o.tema.tua, lebar: w - 16, maksBaris: 1 });
  }
  // baris jiplak: garis tulis + teks putus-putus berulang (ulang=true) atau sekali
  function barisJiplak(ctx, teks, x, y, w, h, opsi) {
    const op = opsi || {}, g = R.garisTulis(ctx, x, y, w, h);
    let uk = R.ukDariKapital(g.dasar - g.atas);
    uk = R.pas(ctx, teks, w - 6, uk, 700);
    if (op.contoh) { R.tulis(ctx, teks, x + 2, g.dasar - uk * 0.93, { uk, berat: 800, warna: op.contoh }); }
    if (!op.ulang) { if (!op.contoh) R.jiplak(ctx, teks, x + 2, g.dasar, uk); return g; }
    ctx.save(); ctx.font = R.font(uk, 700); const lw = ctx.measureText(teks + '  ').width; ctx.restore();
    const mulai = op.contoh ? x + 2 + lw : x + 2;
    for (let xx = mulai; xx + lw * 0.8 < x + w; xx += lw) R.jiplak(ctx, teks, xx, g.dasar, uk);
    return g;
  }
  const kataGambar = bhs => R.item.filter(it => /^[a-z]{3,7}$/.test(bhs === 'en' ? it.en : it.id));
  const namaIt = (it, bhs) => (bhs === 'en' ? it.en : it.id);
  const jamak = (k, n) => (n === 1 ? k : { leaf: 'leaves', knife: 'knives', mouse: 'mice', fish: 'fish', sheep: 'sheep', child: 'children', foot: 'feet', tooth: 'teeth' }[k] || (/(s|sh|ch|x)$/.test(k) ? k + 'es' : /[^aeiou]y$/.test(k) ? k.slice(0, -1) + 'ies' : k + 's'));
  const frasaJumlah = (it, n, bhs) => (bhs === 'en' ? `${R.angkaKata.en[n]} ${jamak(it.en, n)}` : `${R.angkaKata.id[n]} ${it.id}`);
  // garis bilangan
  function garisBilangan(ctx, x, y, w, dari, sampai, o) {
    R.garis(ctx, x, y, x + w, y, R.tinta, 0.45);
    const n = sampai - dari, d = w / n;
    for (let i = 0; i <= n; i++) { R.garis(ctx, x + i * d, y - 1.6, x + i * d, y + 1.6, R.tinta, 0.4); R.tengah(ctx, dari + i, x + i * d, y + 4, Math.min(3.2, d * 0.6), 700, '#5A6068'); }
  }
  // bingkai sepuluh
  function bingkaiSepuluh(ctx, x, y, s, isi, o) {
    for (let i = 0; i < 10; i++) { const k = i % 5, b = Math.floor(i / 5); R.kotak(ctx, x + k * s, y + b * s, s, s, 0.8, '#FFFFFF', R.tinta, 0.4); if (i < isi) R.bulat(ctx, x + k * s + s / 2, y + b * s + s / 2, s * 0.32, o.tema.utama); }
  }
  // dua kotak berpasangan untuk ditarik garis (kunci: garis merah)
  function pasangkan(ctx, o, box, kiri, kanan, urutKanan, gbKiri, gbKanan) {
    const n = kiri.length, rh = box.h / n, xk = box.x + box.w * 0.36, xn = box.x + box.w * 0.64;
    kiri.forEach((v, i) => { const cy = box.y + rh * (i + 0.5); gbKiri(ctx, v, box.x, cy, xk - box.x - 6); R.bulat(ctx, xk, cy, 1.3, R.tinta); });
    urutKanan.forEach((j, i) => { const cy = box.y + rh * (i + 0.5); gbKanan(ctx, kanan[j], xn + 6, cy, box.x + box.w - xn - 6); R.bulat(ctx, xn, cy, 1.3, R.tinta); });
    if (o.kunci) kiri.forEach((v, i) => { const posK = urutKanan.indexOf(i); R.garis(ctx, xk, box.y + rh * (i + 0.5), xn, box.y + rh * (posK + 0.5), R.merahKunci, 0.5); });
  }
  const acakUrut = (rng, n) => { let u; do { u = rng.kocok(Array.from({ length: n }, (_, i) => i)); } while (n > 2 && u.some((v, i) => v === i) && rng() < 0.85); return u; };

  /* ================= 1. MEMBACA AWAL ================= */
  function membacaSatu(n, rng, bhs) {
    const pool = kataGambar(bhs), sering = R.daftar(R.bank('kata_sering', bhs)), kalimat = R.baris(R.bank('kalimat', bhs));
    const tb = (id, en) => (bhs === 'en' ? en : id);
    const jenis = [
      { b: 2, f: j => { const its = R.ambilItem(rng, 5, it => pool.includes(it)), u = acakUrut(rng, 5);
        return { bhs, judul: tb('Baca lalu pasangkan', 'Read and match'), petunjuk: tb('Baca katanya, lalu tarik garis ke gambar yang benar.', 'Read each word, then draw a line to the right picture.'), label: `${j + 1}`, adaKunci: true,
          isi(ctx, box, o) { pasangkan(ctx, o, { x: box.x, y: box.y + 4, w: box.w, h: box.h - 8 }, its, its, u,
            (c, it, x, cy, w) => { const u2 = R.pas(c, namaIt(it, bhs), w - 6, 10, 800); R.tulis(c, namaIt(it, bhs), x + 4, cy - u2 * 0.55, { uk: u2, berat: 800 }); },
            (c, it, x, cy, w) => R.gambarItem(c, it, x + w / 2 - 14, cy - 14, 28, 28, mItem(o))); } }; } },
      { b: 2, f: j => { const its = R.ambilItem(rng, 6, it => pool.includes(it)).map(it => { const k = namaIt(it, bhs), p = rng.int(0, k.length - 1), benar = k[p];
          const lain = rng.kocok('abcdefghijklmnoprstuwy'.split('').filter(h => h !== benar)).slice(0, 2), pil = rng.kocok([benar].concat(lain)); return { it, k, p, benar, pil }; });
        return { bhs, judul: tb('Huruf yang hilang', 'Missing letters'), petunjuk: tb('Lingkari huruf yang hilang, lalu tulis di kotak.', 'Circle the missing letter, then write it in the box.'), label: `${j + 1}`, adaKunci: true,
          isi(ctx, box, o) { R.sel(box, 2, 3, 5).forEach((c, i) => { const s = its[i]; R.kotak(ctx, c.x, c.y, c.w, c.h, 5, null, GARIS, 0.35);
            R.gambarItem(ctx, s.it, c.x + c.w / 2 - 15, c.y + 4, 30, 30, mItem(o));
            const kw = Math.min(11, (c.w - 10) / s.k.length), x0 = c.x + c.w / 2 - kw * s.k.length / 2, yk = c.y + 38;
            s.k.split('').forEach((h, q) => { if (q === s.p) { R.kotak(ctx, x0 + q * kw + 0.5, yk, kw - 1, 12, 2, '#FFFFFF', o.tema.utama, 0.5); R.jawab(ctx, o, h, x0 + q * kw + kw / 2, yk + 6, 7); } else R.tengah(ctx, h, x0 + q * kw + kw / 2, yk + 6, 8, 800); });
            s.pil.forEach((h, q) => { const cx = c.x + c.w / 2 + (q - 1) * 16, cy = c.y + c.h - 10; R.bulat(ctx, cx, cy, 5.5, o.tema.lembut); R.tengah(ctx, h, cx, cy, 6, 800); if (h === s.benar) R.lingkariJawab(ctx, o, cx, cy, 6.8); }); }); } }; } },
      { b: 2, f: j => { const kal = [0, 1, 2, 3].map(q => kalimat[(j * 4 + q) % Math.max(1, kalimat.length)] || '');
        return { bhs, judul: tb('Baca dan tulis kalimat', 'Read and write sentences'), petunjuk: tb('Baca kalimatnya keras-keras, lalu tulis ulang di garis.', 'Read each sentence aloud, then write it on the line.'), label: `${j + 1}`,
          isi(ctx, box, o) { const rh = box.h / 4; kal.forEach((k, i) => { const y = box.y + i * rh; R.bulat(ctx, box.x + 4, y + 7, 3.4, o.tema.utama); R.tengah(ctx, i + 1, box.x + 4, y + 7, 3.6, 800, '#FFFFFF');
            const u = R.pas(ctx, k, box.w - 14, 8, 800); R.tulis(ctx, k, box.x + 11, y + 7 - u * 0.55, { uk: u, berat: 800 });
            barisJiplak(ctx, k, box.x + 2, y + 15, box.w - 4, 16); R.garisTulis(ctx, box.x + 2, y + 34, box.w - 4, 16); }); } }; } },
      { b: 2, f: j => { const kata = [sering[(j * 2) % sering.length], sering[(j * 2 + 1) % sering.length]];
        const baris = kata.map(k => { const lain = rng.kocok(sering.filter(x => x !== k)).slice(0, 11), isi = rng.kocok(lain.concat([k, k, k, k])); return isi; });
        return { bhs, judul: tb('Kata yang sering muncul', 'Sight words'), petunjuk: tb('Baca, tebalkan, lalu lingkari kata itu di barisnya.', 'Read it, trace it, then circle it in the row.'), label: `${j + 1}`, adaKunci: true,
          isi(ctx, box, o) { const hh = box.h / 2; kata.forEach((k, i) => { const y = box.y + i * hh + 2; R.kotak(ctx, box.x, y, box.w, hh - 6, 6, null, GARIS, 0.35);
            R.kotak(ctx, box.x + 5, y + 5, 46, 30, 5, o.tema.muda); R.tengah(ctx, k, box.x + 28, y + 20, R.pas(ctx, k, 40, 14, 900), 900, o.tema.tua);
            barisJiplak(ctx, k, box.x + 56, y + 5, box.w - 61, 13, { ulang: true }); barisJiplak(ctx, k, box.x + 56, y + 21, box.w - 61, 13, { ulang: true });
            const by = y + 44, cw = (box.w - 10) / 5; R.tulis(ctx, tb(`Lingkari kata "${k}"`, `Circle the word "${k}"`), box.x + 5, by, { uk: 3.8, berat: 800, warna: o.tema.tua });
            baris[i].forEach((w, q) => { const cx = box.x + 5 + cw * (q % 5) + cw / 2, cy = by + 14 + Math.floor(q / 5) * 15; R.tengah(ctx, w, cx, cy, R.pas(ctx, w, cw - 8, 7, 800), 800); if (w === k && o.kunci) R.kotak(ctx, cx - cw / 2 + 3, cy - 6, cw - 6, 12, 6, null, R.merahKunci, 0.6); }); }); } }; } },
      { b: 1, f: j => { const its = R.ambilItem(rng, 4, it => pool.includes(it)).map(it => ({ it, n: rng.int(1, 5) }));
        return { bhs, judul: tb('Baca lalu gambar', 'Read and draw'), petunjuk: tb('Baca tulisannya, lalu gambar sesuai jumlahnya.', 'Read the words, then draw the right number of things.'), label: `${j + 1}`,
          isi(ctx, box, o) { R.sel(box, 2, 2, 6).forEach((c, i) => { const s = its[i], t = frasaJumlah(s.it, s.n, bhs); R.kotak(ctx, c.x, c.y, c.w, c.h, 5, null, GARIS, 0.35);
            R.kotak(ctx, c.x + 4, c.y + 4, c.w - 8, 13, 4, o.tema.lembut); R.tengah(ctx, t, c.x + c.w / 2, c.y + 10.5, R.pas(ctx, t, c.w - 14, 7, 800), 800, o.tema.tua);
            R.gambarItem(ctx, s.it, c.x + c.w - 16, c.y + c.h - 16, 12, 12, 'garis'); }); } }; } }
    ];
    return R.bagiHal(n, jenis);
  }
  function membaca(n, rng, bhs) {
    if (bhs !== 'dwi') return membacaSatu(n, rng, bhs);
    const a = Math.ceil(n / 2);
    return membacaSatu(a, rng, 'id').concat(membacaSatu(n - a, rng, 'en'));
  }
  R.daftarkan({ id: 'membaca', paket: PAKET, nama: T('Membaca awal', 'Early reading'), usia: '5-7', mode: 'garis', hal: 40, bahasaKhusus: true,
    desk: T('Baca dan pasangkan, huruf yang hilang, kata yang sering muncul, kalimat pendek, serta baca lalu gambar. Dengan kunci jawaban.', 'Read and match, missing letters, sight words, short sentences, and read-and-draw. With answer keys.'), buat: membaca });

  /* ================= 2. MENULIS ================= */
  const kataCadangan = {
    id: 'apel bola cicak domba ember foto gajah harimau ikan jeruk kucing lampu mobil nanas obor pisang kue roti sapu topi ular vas wortel xilofon yoyo zebra'.split(' '),
    en: 'apple ball cat dog egg fish goat hat igloo jam kite lion moon nest owl pig queen rabbit sun tree umbrella van web box yak zebra'.split(' ')
  };
  function menulis(n, rng, bhs) {
    const b1 = bhs === 'en' ? 'en' : 'id';
    const kataHuruf = h => { const it = R.item.find(x => namaIt(x, b1).charAt(0) === h && /^[a-z]+$/.test(namaIt(x, b1))); return it ? { k: namaIt(it, b1), it } : { k: kataCadangan[b1].find(w => w.charAt(0) === h) || '', it: null }; };
    const halHuruf = j => { const pas = [R.huruf[j * 2], R.huruf[j * 2 + 1]].filter(Boolean);
      return { judul: T('Menulis huruf', 'Letter writing'), label: pas.join(' '), petunjuk: T('Lihat contoh huruf tebal, lalu tebalkan garis putus-putus dan tulis katanya.', 'Look at the bold letter, trace the dashed ones, then write the word.'),
        isi(ctx, box, o) { const hh = box.h / pas.length; pas.forEach((H, i) => { const y = box.y + i * hh, h = H.toLowerCase(), kw = kataHuruf(h);
          R.kotak(ctx, box.x, y + 2, 40, 40, 6, o.tema.muda); R.tengah(ctx, H + h, box.x + 20, y + 22, 17, 900, o.tema.tua);
          const rh = (hh - 8) / 4, gh = Math.min(22, rh - 4);
          barisJiplak(ctx, H, box.x + 46, y + 2, box.w - 46, gh, { ulang: true, contoh: o.tema.tua }); barisJiplak(ctx, h, box.x + 46, y + 2 + rh, box.w - 46, gh, { ulang: true, contoh: o.tema.tua });
          if (kw.k) { const yw = y + 2 + 2 * rh; if (kw.it) R.gambarItem(ctx, kw.it, box.x + 4, yw + 2, 32, 32, mItem(o)); else R.tengah(ctx, kw.k, box.x + 20, yw + 16, R.pas(ctx, kw.k, 36, 6, 800), 800, o.tema.tua);
            barisJiplak(ctx, kw.k, box.x + 46, yw, box.w - 46, gh, { ulang: true }); R.garisTulis(ctx, box.x + 46, yw + rh, box.w - 46, gh); }
          if (i < pas.length - 1) R.garis(ctx, box.x, y + hh - 2, box.x + box.w, y + hh - 2, GARIS, 0.35, [1.5, 1.5]); }); } }; };
    const halAngka = j => { const ang = [j * 3, j * 3 + 1, j * 3 + 2].filter(v => v <= 20);
      return { judul: T('Menulis angka', 'Number writing'), label: `${ang[0]}-${ang[ang.length - 1]}`, petunjuk: T('Tebalkan angka dan namanya, lalu warnai kotaknya sebanyak angka itu.', 'Trace the number and its word, then colour that many boxes.'),
        isi(ctx, box, o) { const hh = box.h / 3; ang.forEach((v, i) => { const y = box.y + i * hh + 2;
          const r1 = (hh - 8) * 0.34, r2 = (hh - 8) * 0.3;
          R.kotak(ctx, box.x, y, 36, 36, 6, o.tema.muda); R.tengah(ctx, v, box.x + 18, y + 18, 20, 900, o.tema.tua);
          barisJiplak(ctx, String(v), box.x + 42, y, box.w - 42, Math.min(20, r1 - 3), { ulang: true, contoh: o.tema.tua });
          const kt = R.tb(T(R.angkaKata.id[v], R.angkaKata.en[v]), o.bhs), k1 = typeof kt === 'object' ? kt.id : kt;
          barisJiplak(ctx, k1, box.x + 42, y + r1, (box.w - 42) * 0.55, Math.min(16, r2 - 6)); if (typeof kt === 'object') R.tulis(ctx, kt.en, box.x + 42, y + r1 + Math.min(16, r2 - 6) + 1, { uk: 3.4, warna: R.abu });
          R.garisTulis(ctx, box.x, y + r1 + r2 + 2, box.w, Math.min(16, (hh - 8) - r1 - r2 - 4));
          const s = 6.2, xs = box.x + 42 + (box.w - 42) * 0.58, ys = y + r1 + 1; for (let q = 0; q < 20; q++) R.kotak(ctx, xs + (q % 10) * s, ys + Math.floor(q / 10) * s, s, s, 0.6, '#FFFFFF', R.tinta, 0.3);
          if (o.kunci) for (let q = 0; q < v; q++) R.bulat(ctx, xs + (q % 10) * s + s / 2, ys + Math.floor(q / 10) * s + s / 2, s * 0.25, R.merahKunci); }); }, adaKunci: true }; };
    const pool = kataGambar(b1);
    const halKata = j => { const its = R.ambilItem(rng, 5, it => pool.includes(it));
      return { judul: T('Menulis kata', 'Word writing'), label: `${j + 1}`, petunjuk: T('Sebut nama gambarnya, tebalkan, lalu tulis sendiri.', 'Say the picture name, trace it, then write it yourself.'),
        isi(ctx, box, o) { const rh = box.h / 5; its.forEach((it, i) => { const y = box.y + i * rh; R.kotak(ctx, box.x, y + 2, 34, rh - 6, 5, o.tema.lembut); R.gambarItem(ctx, it, box.x + 4, y + 4, 26, rh - 10, mItem(o));
          const k = namaIt(it, b1), w = (box.w - 40) / 2; barisJiplak(ctx, k, box.x + 40, y + rh / 2 - 9, w - 4, 18); R.garisTulis(ctx, box.x + 40 + w, y + rh / 2 - 9, w, 18);
          if (o.bhs === 'dwi') R.tulis(ctx, it.en, box.x + 17, y + rh - 5, { uk: 2.8, warna: R.abu, rata: 'center' }); }); } }; };
    const kalimat = R.baris(R.bank('kalimat', b1));
    const halKalimat = j => { const kal = [0, 1, 2].map(q => kalimat[(j * 3 + q) % Math.max(1, kalimat.length)] || '');
      return { judul: T('Menyalin kalimat', 'Copying sentences'), label: `${j + 1}`, petunjuk: T('Tebalkan kalimatnya, lalu salin di garis bawahnya. Ingat spasi antar kata.', 'Trace the sentence, then copy it below. Remember the spaces.'),
        isi(ctx, box, o) { const rh = box.h / 3; kal.forEach((k, i) => { const y = box.y + i * rh + 2; barisJiplak(ctx, k, box.x, y, box.w, 20); R.garisTulis(ctx, box.x, y + 24, box.w, 20); R.garisTulis(ctx, box.x, y + 48, box.w, 20); }); } }; };
    const halNama = { judul: T('Aku bisa menulis namaku', 'I can write my name'), petunjuk: T('Orang tua menulis nama anak di baris pertama dengan pensil tipis, lalu anak menebalkan dan menyalin.', 'A grown-up writes the name lightly on the first line, then the child traces and copies it.'),
      isi(ctx, box, o) { R.kotak(ctx, box.x, box.y, box.w, 40, 6, o.tema.muda); R.tulis(ctx, R.tb(T('Namaku', 'My name is'), o.bhs), box.x + 6, box.y + 6, { uk: 6, berat: 800, warna: o.tema.tua, ukEn: 4 }); R.garis(ctx, box.x + 6, box.y + 32, box.x + box.w - 6, box.y + 32, o.tema.utama, 0.5);
        const rh = (box.h - 48) / 6; for (let i = 0; i < 6; i++) R.garisTulis(ctx, box.x, box.y + 48 + i * rh, box.w, rh - 6); } };
    const jenis = [{ b: 1, maks: 1, f: () => halNama }, { b: 5, maks: 13, f: halHuruf }, { b: 3, maks: 7, f: halAngka }, { b: 3, f: halKata }, { b: 2, f: halKalimat }];
    return R.bagiHal(n, jenis);
  }
  R.daftarkan({ id: 'menulis', paket: PAKET, nama: T('Menulis', 'Handwriting'), usia: '5-7', mode: 'garis', hal: 40,
    desk: T('Menulis nama, huruf A sampai Z besar dan kecil, angka 0 sampai 20 dengan namanya, kata bergambar, dan menyalin kalimat.', 'Name writing, letters A to Z in both cases, numbers 0 to 20 with their words, picture words and sentence copying.'), buat: menulis });

  /* ================= 3. BERHITUNG SAMPAI 20 ================= */
  function berhitung(n, rng, bhs) {
    const nama = R.daftar(R.bank('nama', bhs === 'en' ? 'en' : 'id'));
    const jenis = [
      { b: 2, f: j => { const soal = [0, 1, 2, 3].map(() => rng.int(j < 2 ? 5 : 8, 20));
        return { judul: T('Hitung dengan bingkai sepuluh', 'Count with ten frames'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Hitung titiknya, lalu tulis angkanya.', 'Count the dots and write the number.'),
          isi(ctx, box, o) { const rh = box.h / 4; soal.forEach((v, i) => { const s = Math.min(13, (box.w - 50) / 10.5, (rh - 8) / 2), y = box.y + i * rh + (rh - 2 * s) / 2;
            bingkaiSepuluh(ctx, box.x + 4, y, s, Math.min(10, v), o); bingkaiSepuluh(ctx, box.x + 4 + 5 * s + 6, y, s, Math.max(0, v - 10), o);
            const xb = box.x + box.w - 34; R.kotak(ctx, xb, y + s - 8, 28, 16, 3, null, '#9AA0A6', 0.45); R.jawab(ctx, o, v, xb + 14, y + s, 9); }); } }; } },
      { b: 2, f: j => { const soal = Array.from({ length: 12 }, (_, i) => { const v = rng.int(1, 19), k = i % 3; return { v, k }; });
        return { judul: T('Sebelum, sesudah, di antara', 'Before, after, between'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Tulis angka yang hilang.', 'Write the missing numbers.'),
          isi(ctx, box, o) { garisBilangan(ctx, box.x + 4, box.y + 6, box.w - 8, 0, 20, o);
            const top = box.y + 18, rh = (box.h - 18) / 3, cw = box.w / 3; [T('Sebelum', 'Before'), T('Sesudah', 'After'), T('Di antara', 'Between')].forEach((t, k) => R.label(ctx, t, o.bhs, box.x + cw * k + cw / 2, top, cw - 6, 4.4, o.tema.tua));
            soal.forEach((s, i) => { const k = s.k, cx = box.x + cw * k + cw / 2, cy = top + 24 + Math.floor(i / 3) * ((box.h - 46) / 4), v = Math.max(1, Math.min(19, s.v));
              const sel = k === 0 ? [null, v] : k === 1 ? [v, null] : [v - 1, null, v + 1];
              sel.forEach((a, q) => { const x = cx + (q - (sel.length - 1) / 2) * 19; R.kotak(ctx, x - 8.5, cy - 8.5, 17, 17, 3, a == null ? '#FFFFFF' : o.tema.lembut, '#9AA0A6', 0.4); if (a != null) R.tengah(ctx, a, x, cy, 8.5, 800); else R.jawab(ctx, o, k === 0 ? v - 1 : v + (k === 1 ? 1 : 0), x, cy, 8.5); }); }); } }; } },
      { b: 2, f: j => { const soal = Array.from({ length: 10 }, () => { const a = rng.int(0, 20); let b = rng.int(0, 20); if (rng() < 0.15) b = a; return { a, b }; });
        return { judul: T('Lebih besar, lebih kecil, sama', 'Greater, less, equal'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Tulis tanda >, < atau = di kotak. Mulut buaya selalu menghadap angka yang lebih besar.', 'Write >, < or = in the box. The open side faces the bigger number.'),
          isi(ctx, box, o) { R.kotak(ctx, box.x, box.y, box.w, 16, 4, o.tema.lembut); ['5 > 2', '3 < 8', '4 = 4'].forEach((t, i) => R.tengah(ctx, t, box.x + box.w * (i + 0.5) / 3, box.y + 8, 7, 800, o.tema.tua));
            const rh = (box.h - 22) / 5; soal.forEach((s, i) => { const cx = box.x + box.w * ((i % 2) + 0.5) / 2, cy = box.y + 22 + rh * (Math.floor(i / 2) + 0.5);
              R.tengah(ctx, s.a, cx - 22, cy, 11, 900); R.tengah(ctx, s.b, cx + 22, cy, 11, 900); R.kotak(ctx, cx - 7, cy - 7, 14, 14, 3, '#FFFFFF', '#9AA0A6', 0.45); R.jawab(ctx, o, s.a > s.b ? '>' : s.a < s.b ? '<' : '=', cx, cy, 8); }); } }; } },
      { b: 2, f: j => { const soal = Array.from({ length: 6 }, () => { const w = rng.int(j < 2 ? 4 : 6, j < 2 ? 10 : 20), a = rng.int(0, w), hilang = rng.int(0, 2); return { w, a, b: w - a, hilang }; });
        return { judul: T('Ikatan angka', 'Number bonds'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Dua angka bawah digabung menjadi angka atas. Isi lingkaran yang kosong.', 'The two bottom numbers make the top number. Fill in the empty circle.'),
          isi(ctx, box, o) { R.sel(box, 3, 2, 6).forEach((c, i) => { const s = soal[i], r = Math.min(10, c.w / 6), cx = c.x + c.w / 2, top = c.y + c.h * 0.3, bot = c.y + c.h * 0.7;
            const pos = [[cx, top], [cx - c.w * 0.25, bot], [cx + c.w * 0.25, bot]], nilai = [s.w, s.a, s.b];
            R.garis(ctx, cx, top, pos[1][0], bot, R.tinta, 0.5); R.garis(ctx, cx, top, pos[2][0], bot, R.tinta, 0.5);
            pos.forEach((p, q) => { R.bulat(ctx, p[0], p[1], r, q === s.hilang ? '#FFFFFF' : o.tema.lembut, q === 0 ? o.tema.utama : R.tinta, 0.6); if (q !== s.hilang) R.tengah(ctx, nilai[q], p[0], p[1], r * 0.9, 900); else R.jawab(ctx, o, nilai[q], p[0], p[1], r * 0.85); }); }); } }; } },
      { b: 3, f: (j, tot) => { const tingkat = tot > 1 ? j / (tot - 1) : 0, maks = tingkat < 0.4 ? 10 : 20;
        const soal = Array.from({ length: 6 }, () => { const kurang = rng() < 0.45; let a, b; if (kurang) { a = rng.int(3, maks); b = rng.int(1, a - 1); } else { a = rng.int(1, maks - 1); b = rng.int(1, maks - a); } return { a, b, op: kurang ? '-' : '+', h: kurang ? a - b : a + b }; });
        return { judul: T('Tambah dan kurang dengan garis bilangan', 'Add and subtract on a number line'), label: maks === 10 ? '0-10' : '0-20', adaKunci: true, petunjuk: T('Mulai dari angka pertama, lalu lompat maju atau mundur.', 'Start at the first number, then hop forward or back.'),
          isi(ctx, box, o) { const rh = box.h / 6; soal.forEach((s, i) => { const y = box.y + i * rh; const t = `${s.a} ${s.op} ${s.b} =`;
            R.tulis(ctx, t, box.x + 2, y + 3, { uk: 7, berat: 800 }); ctx.save(); ctx.font = R.font(7, 800); const tw = ctx.measureText(t).width; ctx.restore();
            R.kotak(ctx, box.x + 6 + tw, y + 1.5, 16, 11, 2.5, null, '#9AA0A6', 0.4); R.jawab(ctx, o, s.h, box.x + 14 + tw, y + 7, 6.5);
            const xl = box.x + 4, wl = box.w - 8, yl = y + rh - 9; garisBilangan(ctx, xl, yl, wl, 0, maks, o);
            if (o.kunci) { const d = wl / maks, x1 = xl + s.a * d, x2 = xl + s.h * d; ctx.save(); ctx.strokeStyle = R.merahKunci; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(x1, yl - 1); ctx.quadraticCurveTo((x1 + x2) / 2, yl - 9, x2, yl - 1); ctx.stroke(); ctx.restore(); } }); } }; } },
      { b: 2, f: j => { const soal = Array.from({ length: 4 }, () => { const it = R.ambilItem(rng, 1, x => /^[a-z]+$/.test(x.id) && ['buah', 'sayur', 'mainan', 'makanan', 'sekolah'].includes(x.kat))[0], nm = rng.pilih(nama), kurang = rng() < 0.5, a = rng.int(kurang ? 5 : 2, kurang ? 15 : 10), b = rng.int(1, kurang ? a - 1 : Math.min(9, 20 - a));
          const kId = kurang ? `${nm} punya ${a} ${it.id}. ${b} ${it.id} diberikan kepada teman. Berapa ${it.id} yang tersisa?` : `${nm} punya ${a} ${it.id}. Ibu memberi ${b} lagi. Berapa ${it.id} sekarang?`;
          const kEn = kurang ? `${nm} has ${a} ${jamak(it.en, a)}. ${nm} gives ${b} to a friend. How many are left?` : `${nm} has ${a} ${jamak(it.en, a)}. Mum gives ${b} more. How many now?`;
          return { it, t: T(kId, kEn), h: kurang ? a - b : a + b, a, b, op: kurang ? '-' : '+' }; });
        return { judul: T('Soal cerita', 'Word problems'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Baca ceritanya, gambar bila perlu, lalu tulis kalimat hitungnya.', 'Read the story, draw if it helps, then write the number sentence.'),
          isi(ctx, box, o) { const rh = box.h / 4; soal.forEach((s, i) => { const y = box.y + i * rh; R.kotak(ctx, box.x, y + 1, box.w, rh - 4, 5, null, GARIS, 0.35);
            R.gambarItem(ctx, s.it, box.x + 4, y + 5, 22, 22, mItem(o)); R.tulis(ctx, R.tb(s.t, o.bhs), box.x + 30, y + 5, { uk: 4.4, berat: 700, lebar: box.w - 36, ukEn: 3.4 });
            const yb = y + rh - 16; R.kotak(ctx, box.x + 30, yb, box.w * 0.45, 10, 2.5, null, '#9AA0A6', 0.4); R.jawab(ctx, o, `${s.a} ${s.op} ${s.b} = ${s.h}`, box.x + 30 + box.w * 0.225, yb + 5, 5.5);
            R.tulis(ctx, R.tb(T('Jawab:', 'Answer:'), o.bhs), box.x + box.w * 0.62, yb + 2, { uk: 4, berat: 800, warna: o.tema.tua, ukEn: 3 }); R.garis(ctx, box.x + box.w * 0.78, yb + 8, box.x + box.w - 6, yb + 8, '#9AA0A6', 0.4); R.jawab(ctx, o, s.h, box.x + box.w * 0.88, yb + 4, 6); }); } }; } },
      { b: 2, f: j => { const soal = Array.from({ length: 12 }, () => { const kurang = rng() < 0.5; let a, b; if (kurang) { a = rng.int(10, 20); b = rng.int(1, a - 1); } else { a = rng.int(2, 15); b = rng.int(1, 20 - a); } return { a, b, op: kurang ? '-' : '+', h: kurang ? a - b : a + b }; });
        return { judul: T('Hitung bersusun', 'Column sums'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Hitung dari satuan dulu.', 'Work out the ones first.'),
          isi(ctx, box, o) { R.sel(box, 4, 3, 5).forEach((c, i) => { const s = soal[i], xr = c.x + c.w * 0.68, y = c.y + 8; R.kotak(ctx, c.x, c.y, c.w, c.h, 4, null, GARIS, 0.3);
            ctx.save(); ctx.font = R.font(9, 800); ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillStyle = R.tinta; ctx.fillText(String(s.a), xr, y); ctx.fillText(String(s.b), xr, y + 12); ctx.restore();
            R.tengah(ctx, s.op, c.x + c.w * 0.22, y + 16.5, 8, 800); R.garis(ctx, c.x + c.w * 0.15, y + 25, c.x + c.w * 0.8, y + 25, R.tinta, 0.6);
            if (o.kunci) { ctx.save(); ctx.font = R.font(9, 800); ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillStyle = R.merahKunci; ctx.fillText(String(s.h), xr, y + 28); ctx.restore(); } }); } }; } }
    ];
    return R.bagiHal(n, jenis);
  }
  R.daftarkan({ id: 'berhitung', paket: PAKET, nama: T('Berhitung sampai 20', 'Numbers to 20'), usia: '5-7', mode: 'garis', hal: 40,
    desk: T('Bingkai sepuluh, urutan angka, membandingkan, ikatan angka, garis bilangan, soal cerita, dan hitung bersusun. Dengan kunci.', 'Ten frames, number order, comparing, number bonds, number lines, word problems and column sums. With keys.'), buat: berhitung });

  /* ================= 4. MEMBACA JAM ================= */
  function jamAnalog(ctx, cx, cy, r, h, m, op) {
    const o = op || {};
    R.bulat(ctx, cx, cy, r, o.isi || '#FFFFFF', R.tinta, 0.7);
    for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, p = i % 5 ? 0.93 : 0.86; R.garis(ctx, cx + Math.cos(a) * r * p, cy + Math.sin(a) * r * p, cx + Math.cos(a) * r * 0.98, cy + Math.sin(a) * r * 0.98, R.tinta, i % 5 ? 0.2 : 0.45); }
    if (o.angka !== false) for (let i = 1; i <= 12; i++) { const a = (i * 30 - 90) * Math.PI / 180; R.tengah(ctx, i, cx + Math.cos(a) * r * 0.73, cy + Math.sin(a) * r * 0.73, r * 0.18, 800); }
    if (o.jarum !== false && h != null) {
      const w = o.warnaJarum || R.tinta, aj = (((h % 12) + m / 60) * 30 - 90) * Math.PI / 180, am = (m * 6 - 90) * Math.PI / 180;
      ctx.save(); ctx.strokeStyle = w; ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(1, r * 0.07); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(aj) * r * 0.4, cy + Math.sin(aj) * r * 0.4); ctx.stroke();
      ctx.lineWidth = Math.max(0.6, r * 0.04); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(am) * r * 0.6, cy + Math.sin(am) * r * 0.6); ctx.stroke(); ctx.restore();
    }
    R.bulat(ctx, cx, cy, Math.max(0.8, r * 0.05), R.tinta);
  }
  R.jamAnalog = jamAnalog;
  const teksJam = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
  function waktuUnik(rng, t, n) { const out = []; let coba = 0; while (out.length < n && coba++ < 200) { const w = waktuAcak(rng, t); if (!out.some(x => x.h === w.h && x.m === w.m)) out.push(w); } while (out.length < n) out.push(waktuAcak(rng, t)); return out; }
  function waktuAcak(rng, t) { const h = rng.int(1, 12); const m = t < 0.3 ? 0 : t < 0.55 ? rng.pilih([0, 30]) : t < 0.8 ? rng.pilih([0, 15, 30, 45]) : rng.int(0, 11) * 5; return { h, m }; }
  function jam(n, rng) {
    const kegiatan = [['bangun tidur', 'wake up', 'matahari', 6, 7], ['sarapan', 'eat breakfast', 'cangkir', 6, 8], ['berangkat sekolah', 'go to school', 'tas', 7, 8], ['makan siang', 'eat lunch', 'telur', 12, 13], ['bermain', 'play', 'bola', 15, 17], ['membaca buku', 'read a book', 'buku', 18, 19], ['tidur malam', 'go to bed', 'bintang', 20, 21], ['mandi sore', 'take a bath', 'tetes', 16, 17]];
    const jenis = [
      { b: 3, f: (j, tot) => { const t = tot > 1 ? j / (tot - 1) : 0, soal = waktuUnik(rng, t, 6);
        return { judul: T('Jam berapa?', 'What time is it?'), label: t < 0.3 ? ':00' : t < 0.55 ? ':30' : t < 0.8 ? ':15' : ':05', adaKunci: true, petunjuk: T('Jarum pendek menunjuk jam, jarum panjang menunjuk menit. Tulis jamnya.', 'The short hand shows the hour, the long hand shows the minutes. Write the time.'),
          isi(ctx, box, o) { R.sel(box, 2, 3, 6).forEach((c, i) => { const s = soal[i], r = Math.min(c.w, c.h - 18) * 0.42; R.kotak(ctx, c.x, c.y, c.w, c.h, 5, null, GARIS, 0.35);
            jamAnalog(ctx, c.x + c.w / 2, c.y + 4 + r, r, s.h, s.m); const yb = c.y + c.h - 13; R.kotak(ctx, c.x + c.w / 2 - 20, yb, 17, 10, 2.5, null, '#9AA0A6', 0.4); R.tengah(ctx, ':', c.x + c.w / 2, yb + 5, 7, 900); R.kotak(ctx, c.x + c.w / 2 + 3, yb, 17, 10, 2.5, null, '#9AA0A6', 0.4);
            R.jawab(ctx, o, s.h, c.x + c.w / 2 - 11.5, yb + 5, 6); R.jawab(ctx, o, String(s.m).padStart(2, '0'), c.x + c.w / 2 + 11.5, yb + 5, 6); }); } }; } },
      { b: 3, f: (j, tot) => { const t = tot > 1 ? j / (tot - 1) : 0, soal = waktuUnik(rng, t, 6);
        return { judul: T('Gambar jarum jamnya', 'Draw the clock hands'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Gambar jarum pendek dan jarum panjang sesuai jam di atasnya.', 'Draw the short hand and the long hand to show the time.'),
          isi(ctx, box, o) { R.sel(box, 2, 3, 6).forEach((c, i) => { const s = soal[i], r = Math.min(c.w, c.h - 18) * 0.42; R.kotak(ctx, c.x, c.y, c.w, c.h, 5, null, GARIS, 0.35);
            R.kotak(ctx, c.x + c.w / 2 - 15, c.y + 3, 30, 11, 3, o.tema.lembut); R.tengah(ctx, teksJam(s.h, s.m), c.x + c.w / 2, c.y + 8.5, 7, 900, o.tema.tua);
            jamAnalog(ctx, c.x + c.w / 2, c.y + 17 + r, r, s.h, s.m, { jarum: !!o.kunci, warnaJarum: R.merahKunci }); }); } }; } },
      { b: 2, f: (j, tot) => { const t = tot > 1 ? j / (tot - 1) : 0, soal = []; while (soal.length < 5) { const w = waktuAcak(rng, t); if (!soal.some(s => s.h === w.h && s.m === w.m)) soal.push(w); } const u = acakUrut(rng, 5);
        return { judul: T('Pasangkan jamnya', 'Match the clocks'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Tarik garis dari jam ke angka jam yang sama.', 'Draw a line from each clock to the same digital time.'),
          isi(ctx, box, o) { pasangkan(ctx, o, box, soal, soal, u, (c, s, x, cy, w) => { const r = Math.min(w / 2 - 2, box.h / 10 - 2); jamAnalog(c, x + w / 2, cy, r, s.h, s.m); },
            (c, s, x, cy, w) => { R.kotak(c, x + 4, cy - 9, 40, 18, 4, '#2E3236'); R.tengah(c, teksJam(s.h, s.m), x + 24, cy, 9, 800, '#FFFFFF'); }); } }; } },
      { b: 2, f: j => { const pil = rng.kocok(kegiatan.slice()).slice(0, 4).map(k => ({ k, h: rng.int(k[3], k[4] - 1), m: rng.pilih([0, 30]) }));
        return { judul: T('Jam kegiatanku', 'My daily times'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Lihat jamnya. Tulis jam berapa kegiatan itu dilakukan.', 'Look at the clock. Write the time for each activity.'),
          isi(ctx, box, o) { const rh = box.h / 4; pil.forEach((p, i) => { const y = box.y + i * rh, r = Math.min(rh / 2 - 4, 20), h12 = ((p.h + 11) % 12) + 1;
            R.kotak(ctx, box.x, y + 2, box.w, rh - 6, 6, null, GARIS, 0.35); R.gambarIkonKode(ctx, p.k[2], box.x + 6, y + rh / 2 - 13, 24, 24, { mode: mItem(o) });
            R.tulis(ctx, R.tb(T(`Aku ${p.k[0]} pukul`, `I ${p.k[1]} at`), o.bhs), box.x + 36, y + rh / 2 - 8, { uk: 5, berat: 800, ukEn: 3.6, lebar: box.w - 100 });
            R.garis(ctx, box.x + 36, y + rh / 2 + 9, box.x + box.w - 60, y + rh / 2 + 9, '#9AA0A6', 0.4); R.jawab(ctx, o, teksJam(h12, p.m), box.x + (box.w - 24) / 2 + 12, y + rh / 2 + 5, 6);
            jamAnalog(ctx, box.x + box.w - 30, y + rh / 2 - 1, r, h12, p.m); }); } }; } },
      { b: 1, maks: 1, f: () => ({ judul: T('Buat jam sendiri', 'Make your own clock'), petunjuk: T('Warnai, gunting, lalu sambung jarumnya di tengah dengan paku payung kertas.', 'Colour it, cut it out, and join the hands in the middle with a paper fastener.'), nama: false,
        isi(ctx, box, o) { const r = Math.min(box.w, box.h - 50) / 2 - 6, cx = box.x + box.w / 2, cy = box.y + r + 4; R.bulat(ctx, cx, cy, r + 4, null, '#9AA0A6', 0.35, [1.6, 1.2]); jamAnalog(ctx, cx, cy, r, null, 0, { jarum: false });
          for (let i = 0; i < 12; i++) { const a = (i * 30 - 90) * Math.PI / 180; R.tengah(ctx, String(i * 5).padStart(2, '0'), cx + Math.cos(a) * (r * 0.5), cy + Math.sin(a) * (r * 0.5), r * 0.07, 700, '#9AA0A6'); }
          const yj = box.y + box.h - 30; R.judulPotong(ctx, o, box.x, yj - 6, box.w);
          [[r * 0.45, 7], [r * 0.68, 5]].forEach(([L, w], i) => { const x = box.x + 20 + i * (box.w / 2); R.kotak(ctx, x, yj + 4, L, w, w / 2, i ? o.tema.utama : o.tema.tua, null); R.bulat(ctx, x + w / 2, yj + 4 + w / 2, 1, '#FFFFFF'); R.tulis(ctx, R.tb(i ? T('jarum panjang (menit)', 'long hand (minutes)') : T('jarum pendek (jam)', 'short hand (hours)'), o.bhs), x, yj + 14, { uk: 3.4, berat: 700, ukEn: 2.8 }); }); } }) }
    ];
    return R.bagiHal(n, jenis);
  }
  R.daftarkan({ id: 'jam', paket: PAKET, nama: T('Membaca jam', 'Telling time'), usia: '5-7', mode: 'garis', hal: 40,
    desk: T('Jam tepat, setengah, seperempat, lalu lima menitan. Membaca jam, menggambar jarum, memasangkan, jam kegiatan, dan jam untuk dibuat sendiri.', "O'clock, half past, quarter past, then five-minute steps. Reading clocks, drawing hands, matching, daily times and a make-your-own clock."), buat: jam });

  /* ================= 5. MENGENAL UANG ================= */
  const ribu = v => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const MATA = {
    id: { koin: [100, 200, 500, 1000], kertas: [2000, 5000, 10000, 20000], fmt: v => 'Rp' + ribu(v), pendek: v => ribu(v), mataKecil: 'Rp' },
    en: { koin: [1, 5, 10, 25], kertas: [100, 500, 1000], fmt: v => (v < 100 ? v + '¢' : '$' + (v % 100 ? (v / 100).toFixed(2) : v / 100)), pendek: v => (v < 100 ? v + '¢' : '$' + v / 100), mataKecil: '' }
  };
  const mataDari = bhs => (bhs === 'en' ? MATA.en : MATA.id);
  function gambarUang(ctx, v, cx, cy, s, mt, o) {
    const koin = mt.koin.includes(v), t = mt.pendek(v);
    if (koin) { const k = mt.koin.indexOf(v), r = s * (0.36 + k * 0.04); R.bulat(ctx, cx, cy, r, k % 2 ? '#F1E7D2' : '#E6E8EA', R.tinta, 0.5); R.bulat(ctx, cx, cy, r * 0.8, null, '#9AA0A6', 0.3, [0.8, 0.8]); R.tengah(ctx, t, cx, cy, R.pas(ctx, t, r * 1.4, r * 0.62, 900), 900, R.tinta); return r * 2; }
    const w = s * 1.9, h = s * 0.95, k = mt.kertas.indexOf(v), isi = [o.tema.lembut, '#E8EFE6', '#E5ECF3', '#F3E6EA'][k % 4];
    R.kotak(ctx, cx - w / 2, cy - h / 2, w, h, 2, isi, R.tinta, 0.5); R.kotak(ctx, cx - w / 2 + 1.5, cy - h / 2 + 1.5, w - 3, h - 3, 1.5, null, '#9AA0A6', 0.3);
    R.bulat(ctx, cx - w * 0.33, cy, h * 0.22, null, '#9AA0A6', 0.35); R.tengah(ctx, t, cx + w * 0.12, cy, R.pas(ctx, t, w * 0.56, h * 0.42, 900), 900, R.tinta); return w;
  }
  // susun sekumpulan uang dalam satu baris (kertas dulu, lalu koin)
  function barisUang(ctx, list, x, y, w, h, mt, o) {
    const urut = list.slice().sort((a, b) => b - a), s = Math.min(h * 0.95, 26);
    const lebar = urut.map(v => (mt.koin.includes(v) ? s * 0.9 : s * 1.9) + 3), tot = lebar.reduce((a, b) => a + b, 0), sk = Math.min(1, w / tot);
    let xx = x + (w - tot * sk) / 2; urut.forEach((v, i) => { gambarUang(ctx, v, xx + lebar[i] * sk / 2, y + h / 2, s * sk, mt, o); xx += lebar[i] * sk; });
  }
  function acakUang(rng, mt, t, n) { const semua = t < 0.5 ? mt.koin.concat(mt.kertas.slice(0, 2)) : mt.koin.concat(mt.kertas); const pakai = mt === MATA.en && t < 0.5 ? mt.koin : semua; return Array.from({ length: n }, () => rng.pilih(pakai)); }
  /* barang yang wajar dibeli anak: [rupiah termurah, termahal, sen dolar termurah, termahal]. Barang di luar daftar ini tidak dipakai di lembar belanja. */
  const HARGA_WAJAR = {
    apel: [2000, 7000, 25, 100], jeruk: [2000, 6000, 25, 100], pisang: [1000, 4000, 15, 60], ceri: [3000, 12000, 50, 250], stroberi: [3000, 15000, 50, 300], mangga: [3000, 10000, 75, 250], salak: [1000, 4000, 25, 100], pepaya: [8000, 20000, 150, 500], nanas: [8000, 20000, 150, 500], anggur: [5000, 25000, 100, 500], semangka: [15000, 40000, 300, 800],
    'es krim': [3000, 15000, 75, 400], telur: [2000, 3000, 20, 75], 'es teh': [3000, 6000, 75, 250], kerupuk: [1000, 3000, 25, 100], tempe: [2000, 6000, 75, 250], 'onde-onde': [1500, 5000, 30, 150], klepon: [2000, 6000, 50, 200], bakso: [10000, 20000, 200, 600], soto: [10000, 20000, 200, 600], sate: [10000, 25000, 200, 700], 'nasi goreng': [10000, 20000, 200, 700],
    balon: [1000, 5000, 20, 100], 'layang-layang': [3000, 15000, 100, 500], layangan: [3000, 15000, 100, 500], bola: [10000, 35000, 200, 900], kelereng: [1000, 5000, 20, 100], gasing: [5000, 15000, 75, 400], yoyo: [5000, 20000, 100, 500], 'karet gelang': [1000, 4000, 20, 100], puzzle: [10000, 35000, 250, 900],
    pensil: [2000, 5000, 20, 75], penghapus: [1000, 4000, 20, 75], penggaris: [2000, 6000, 30, 150], buku: [3000, 12000, 75, 400], lem: [3000, 10000, 60, 250], krayon: [10000, 30000, 100, 500], gunting: [5000, 15000, 100, 400], 'botol minum': [15000, 40000, 250, 900],
    'topi pesta': [2000, 8000, 50, 200], gelas: [5000, 15000, 100, 400], cangkir: [5000, 20000, 100, 500], payung: [20000, 45000, 500, 1500], pita: [1000, 5000, 20, 100]
  };
  const jumlah = arr => arr.reduce((a, b) => a + b, 0);
  function uang(n, rng, bhs) {
    const mt = mataDari(bhs), en = mt === MATA.en, wajar = it => { const h = HARGA_WAJAR[it.id]; return en ? [h[2], h[3]] : [h[0], h[1]]; };
    const barang = R.item.filter(it => HARGA_WAJAR[it.id]);
    // semua cara membayar pas dengan 2 atau 3 lembar atau keping, dikelompokkan per harga (rupiah: kelipatan 500)
    const caraBayar = semua => { const m = new Map(), v = semua.slice().sort((a, b) => a - b), catat = c => { const t = jumlah(c); if (!en && t % 500) return; if (!m.has(t)) m.set(t, []); m.get(t).push(c); }; v.forEach((a, i) => v.slice(i).forEach((b, k) => { catat([a, b]); v.slice(i + k).forEach(c => catat([a, b, c])); })); return m; };
    // apakah ada pilihan uang lain (nilai berbeda) yang jumlahnya juga pas: soal seperti itu tidak dipakai
    const jawabanGanda = (uangnya, pakai) => { const kunci = a => a.slice().sort((x, y) => x - y).join(), asli = kunci(pakai), t = jumlah(pakai); for (let b = 1; b < 1 << uangnya.length; b++) { const s = uangnya.filter((_, i) => b & (1 << i)); if (jumlah(s) === t && kunci(s) !== asli) return true; } return false; };
    const soalBelanja = t => { const pilihan = t < 0.5 ? (en ? mt.koin : mt.koin.concat(mt.kertas.slice(0, 2))) : mt.koin.concat(mt.kertas), cara = caraBayar(pilihan), cocok = it => { const [a, b] = wajar(it); return [...cara.keys()].filter(h => h >= a && h <= b); };
      return R.ambilItem(rng, 4, it => barang.includes(it) && cocok(it).length > 0).map(it => { const harga = rng.pilih(cocok(it)), pakai = rng.pilih(cara.get(harga)); let lain, k = 0; do lain = acakUang(rng, mt, t, 3); while (jawabanGanda(pakai.concat(lain), pakai) && ++k < 80); if (k >= 80) lain = []; return { it, harga, pakai, pil: rng.kocok(pakai.map(v => ({ v, ok: true })).concat(lain.map(v => ({ v, ok: false })))) }; }); };
    const soalKembali = () => { const langkah = en ? 25 : 500, bulat = it => { const [a, b] = wajar(it); return [Math.ceil(a / langkah) * langkah, Math.floor(b / langkah) * langkah]; }, kertas = mt.kertas.slice(1), terbesar = Math.max(...kertas);
      return R.ambilItem(rng, 4, x => barang.includes(x) && bulat(x)[0] < terbesar).map(it => { const [a, b] = bulat(it), bayar = rng.pilih(kertas.filter(v => v > a)), harga = rng.int(a / langkah, Math.min(b, bayar - langkah) / langkah) * langkah; return { it, bayar, harga }; }); };
    const jenis = [
      { b: 3, f: (j, tot) => { const t = tot > 1 ? j / (tot - 1) : 0, soal = [0, 1, 2, 3, 4].map(() => acakUang(rng, mt, t, rng.int(2, t < 0.5 ? 4 : 5)));
        return { judul: T('Berapa jumlah uangnya?', 'How much money?'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Jumlahkan semua uang, lalu tulis totalnya.', 'Add up all the money and write the total.'),
          isi(ctx, box, o) { const rh = box.h / 5; soal.forEach((s, i) => { const y = box.y + i * rh; R.kotak(ctx, box.x, y + 2, box.w, rh - 5, 5, null, GARIS, 0.35); barisUang(ctx, s, box.x + 4, y + 5, box.w - 62, rh - 11, mt, o);
            R.kotak(ctx, box.x + box.w - 52, y + rh / 2 - 7, 46, 14, 3, '#FFFFFF', '#9AA0A6', 0.45); R.tulis(ctx, mt.mataKecil, box.x + box.w - 50, y + rh / 2 - 2.5, { uk: 3, warna: R.abu }); R.jawab(ctx, o, mt.fmt(s.reduce((a, b) => a + b, 0)), box.x + box.w - 29, y + rh / 2, 5.5); }); } }; } },
      { b: 2, f: (j, tot) => { const t = tot > 1 ? j / (tot - 1) : 0, soal = [0, 1, 2, 3].map(() => { let a, b; do { a = acakUang(rng, mt, t, rng.int(2, 4)); b = acakUang(rng, mt, t, rng.int(2, 4)); } while (a.reduce((p, q) => p + q, 0) === b.reduce((p, q) => p + q, 0)); return [a, b]; });
        return { judul: T('Mana yang lebih banyak?', 'Which is more?'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Hitung kedua dompet. Lingkari dompet yang uangnya lebih banyak.', 'Count both purses. Circle the one with more money.'),
          isi(ctx, box, o) { const rh = box.h / 4, cw = box.w / 2; soal.forEach((p, i) => { const y = box.y + i * rh, jml = p.map(s => s.reduce((a, b) => a + b, 0)), besar = jml[0] > jml[1] ? 0 : 1;
            p.forEach((s, k) => { const x = box.x + k * cw; R.kotak(ctx, x + 2, y + 3, cw - 4, rh - 8, 8, o.tema.lembut); barisUang(ctx, s, x + 6, y + 6, cw - 12, rh - 22, mt, o); R.garis(ctx, x + cw / 2 - 18, y + rh - 9, x + cw / 2 + 18, y + rh - 9, '#9AA0A6', 0.4); R.jawab(ctx, o, mt.fmt(jml[k]), x + cw / 2, y + rh - 12, 4.5);
              if (k === besar && o.kunci) R.kotak(ctx, x + 1, y + 2, cw - 2, rh - 6, 9, null, R.merahKunci, 0.7); }); }); } }; } },
      { b: 3, f: (j, tot) => { const t = tot > 1 ? j / (tot - 1) : 0, soal = soalBelanja(t);
        return { judul: T('Ayo belanja', "Let's go shopping"), label: `${j + 1}`, adaKunci: true, petunjuk: T('Lihat harganya. Lingkari uang yang pas untuk membayar.', 'Look at the price. Circle the money that pays exactly.'),
          isi(ctx, box, o) { const rh = box.h / 4; soal.forEach((s, i) => { const y = box.y + i * rh; R.kotak(ctx, box.x, y + 2, box.w, rh - 5, 5, null, GARIS, 0.35);
            R.gambarItem(ctx, s.it, box.x + 5, y + 6, 26, 26, mItem(o)); R.kotak(ctx, box.x + 4, y + rh - 19, 30, 10, 5, o.tema.utama); R.tengah(ctx, mt.fmt(s.harga), box.x + 19, y + rh - 14, R.pas(ctx, mt.fmt(s.harga), 26, 4.6, 900), 900, '#FFFFFF');
            const xs = box.x + 40, ws = box.w - 44, d = ws / s.pil.length, sz = Math.min(15, d * 0.48, (rh - 12) * 0.6); s.pil.forEach((p, q) => { const cx = xs + d * (q + 0.5), cy = y + rh / 2; gambarUang(ctx, p.v, cx, cy, sz, mt, o); if (p.ok) R.lingkariJawab(ctx, o, cx, cy, Math.min(d * 0.49, sz * 1.05)); }); }); } }; } },
      { b: 2, f: j => { const soal = soalKembali();
        return { judul: T('Berapa kembaliannya?', 'How much change?'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Kurangi uang yang dibayar dengan harga barangnya.', 'Take the price away from the money you pay.'),
          isi(ctx, box, o) { const rh = box.h / 4; soal.forEach((s, i) => { const y = box.y + i * rh; R.kotak(ctx, box.x, y + 2, box.w, rh - 5, 5, null, GARIS, 0.35);
            R.gambarItem(ctx, s.it, box.x + 5, y + 6, 24, 24, mItem(o)); R.tulis(ctx, R.tb(T(`Harga: ${mt.fmt(s.harga)}`, `Price: ${mt.fmt(s.harga)}`), o.bhs), box.x + 34, y + 7, { uk: 5, berat: 800, ukEn: 3.6 });
            R.tulis(ctx, R.tb(T('Kamu membayar dengan', 'You pay with'), o.bhs), box.x + 34, y + 20, { uk: 4, berat: 700, ukEn: 3 }); gambarUang(ctx, s.bayar, box.x + box.w * 0.62, y + 24, 14, mt, o);
            R.tulis(ctx, R.tb(T('Kembalian:', 'Change:'), o.bhs), box.x + 34, y + rh - 16, { uk: 4.4, berat: 800, warna: o.tema.tua, ukEn: 3.2 }); R.garis(ctx, box.x + 70, y + rh - 10, box.x + 120, y + rh - 10, '#9AA0A6', 0.4); R.jawab(ctx, o, mt.fmt(s.bayar - s.harga), box.x + 95, y + rh - 13.5, 5.5); }); } }; } },
      { b: 1, maks: 2, f: j => ({ judul: T('Uang mainan', 'Play money'), petunjuk: T('Cetak beberapa kali, gunting, lalu pakai untuk main toko-tokoan.', 'Print a few copies, cut them out and use them to play shop.'), nama: false, label: `${j + 1}`,
        isi(ctx, box, o) { const list = j % 2 ? mt.kertas.concat(mt.kertas) : mt.koin.concat(mt.koin, mt.koin); const kertas = !mt.koin.includes(list[0]);
          const cw = kertas ? 2 : 4, cel = R.sel(box, cw, Math.ceil(list.length / cw), 4); list.forEach((v, i) => { const c = cel[i]; R.kartu(ctx, c.x, c.y, c.w, c.h); gambarUang(ctx, v, c.x + c.w / 2, c.y + c.h / 2, Math.min(kertas ? c.w / 2.1 : c.w * 0.9, c.h * 0.9), mt, o); }); } }) },
      { b: 1, maks: 1, f: () => { const its = R.ambilItem(rng, 12, it => barang.includes(it));
        return { judul: T('Label harga toko-tokoan', 'Play shop price tags'), petunjuk: T('Gunting label, tulis harga bersama anak, lalu tempel pada mainan.', 'Cut out the tags, write prices together, and stick them on toys.'), nama: false,
          isi(ctx, box, o) { R.sel(box, 3, 4, 5).forEach((c, i) => { const it = its[i]; R.kartu(ctx, c.x, c.y, c.w, c.h, i % 2 ? '#FFFFFF' : o.tema.lembut); R.gambarItem(ctx, it, c.x + c.w / 2 - 12, c.y + 4, 24, 24, mItem(o)); R.label(ctx, R.itemLabel(it), o.bhs, c.x + c.w / 2, c.y + 30, c.w - 6, 4.2, R.tinta);
            R.garis(ctx, c.x + 8, c.y + c.h - 7, c.x + c.w - 8, c.y + c.h - 7, '#9AA0A6', 0.4); R.tulis(ctx, mt.mataKecil, c.x + 8, c.y + c.h - 12, { uk: 3.4, berat: 800, warna: o.tema.tua }); }); } }; } }
    ];
    return R.bagiHal(n, jenis);
  }
  R.daftarkan({ id: 'uang', paket: PAKET, nama: T('Mengenal uang', 'Money skills'), usia: '5-7', mode: 'garis', hal: 40,
    desk: T('Menghitung uang, membandingkan, belanja dengan uang pas, kembalian, uang mainan, dan label harga. Rupiah untuk versi Indonesia, dolar untuk versi Inggris.', 'Counting money, comparing, paying the exact amount, giving change, play money and price tags. Dollars and cents in the English version, rupiah in the Indonesian one.'), buat: uang });

  /* ================= 6. HARI DAN BULAN ================= */
  const ke = d => d + (d % 10 === 1 && d !== 11 ? 'st' : d % 10 === 2 && d !== 12 ? 'nd' : d % 10 === 3 && d !== 13 ? 'rd' : 'th');
  function hariBulan(n, rng) {
    const H = i => R.hariK(((i % 7) + 7) % 7), B = i => R.bulanK(((i % 12) + 12) % 12);
    const kotakKata = (ctx, o, v, x, y, w, h, kosong, jawabKunci) => { R.kotak(ctx, x, y, w, h, 3, kosong ? '#FFFFFF' : o.tema.lembut, '#9AA0A6', 0.4); if (!kosong) R.label(ctx, v, o.bhs, x + w / 2, y + (o.bhs === 'dwi' ? 1.5 : h / 2 - 3), w - 4, 5, R.tinta); else if (o.kunci) R.label(ctx, v, o.bhs, x + w / 2, y + (o.bhs === 'dwi' ? 1.5 : h / 2 - 3), w - 4, 4.6, R.merahKunci); };
    const jenis = [
      { b: 2, f: j => { const kosong = rng.kocok([0, 1, 2, 3, 4, 5, 6]).slice(0, 3), awal = rng.int(0, 6), tanya = [0, 1, 2].map(() => rng.int(0, 6));
        return { judul: T('Urutan hari', 'Days of the week'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Tulis nama hari yang hilang, lalu jawab pertanyaannya.', 'Write the missing days, then answer the questions.'),
          isi(ctx, box, o) { const hk = o.bhs === 'dwi' ? 16 : 13, w = (box.w - 8) / 2; for (let i = 0; i < 7; i++) { const k = (awal + i) % 7, x = box.x + (i % 2) * (w + 8), y = box.y + Math.floor(i / 2) * (hk + 4); R.bulat(ctx, x + 5, y + hk / 2, 4, o.tema.utama); R.tengah(ctx, i + 1, x + 5, y + hk / 2, 4, 800, '#FFFFFF'); kotakKata(ctx, o, H(k), x + 11, y, w - 11, hk, kosong.includes(i)); }
            let y = box.y + 4 * (hk + 4) + 6; tanya.forEach((h, q) => { R.kotak(ctx, box.x, y, box.w, 30, 5, null, GARIS, 0.35);
              R.tulis(ctx, R.tb(T(`Hari ini hari ${R.namaHari.id[h]}.`, `Today is ${R.namaHari.en[h]}.`), o.bhs), box.x + 5, y + 4, { uk: 4.6, berat: 800, warna: o.tema.tua, ukEn: 3.4 });
              const tx = [T('Besok hari', 'Tomorrow is'), T('Kemarin hari', 'Yesterday was')]; tx.forEach((t, k) => { const xx = box.x + 5 + k * box.w / 2; R.tulis(ctx, R.datar(t, o.bhs), xx, y + 18, { uk: 3.8, berat: 700, lebar: box.w / 2 - 40, maksBaris: 1 }); ctx.save(); ctx.font = R.font(3.8, 700); const tw = Math.min(box.w / 2 - 40, ctx.measureText(R.datar(t, o.bhs)).width); ctx.restore(); R.garis(ctx, xx + tw + 2, y + 22, xx + box.w / 2 - 10, y + 22, '#9AA0A6', 0.4); R.jawab(ctx, o, R.datar(H(h + (k ? -1 : 1)), o.bhs), xx + tw + (box.w / 2 - tw - 10) / 2, y + 19.5, 3.8); }); y += 34; }); } }; } },
      { b: 2, f: j => { const kosong = rng.kocok(Array.from({ length: 12 }, (_, i) => i)).slice(0, 5), q = [rng.int(1, 12), rng.int(1, 12)];
        return { judul: T('Urutan bulan', 'Months of the year'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Tulis nama bulan yang hilang.', 'Write the missing months.'),
          isi(ctx, box, o) { const hk = o.bhs === 'dwi' ? 17 : 14, cel = R.sel({ x: box.x, y: box.y, w: box.w, h: 4 * (hk + 6) }, 3, 4, 5); for (let i = 0; i < 12; i++) { const c = cel[i]; R.tulis(ctx, String(i + 1), c.x + 1, c.y, { uk: 3, berat: 800, warna: o.tema.tua }); kotakKata(ctx, o, B(i), c.x, c.y + 4, c.w, hk, kosong.includes(i)); }
            let y = box.y + 4 * (hk + 6) + 8; q.forEach(b => { R.kotak(ctx, box.x, y, box.w, 22, 5, null, GARIS, 0.35); const t = R.tb(T(`Bulan ke-${b} adalah`, `Month number ${b} is`), o.bhs); R.tulis(ctx, t, box.x + 5, y + 4, { uk: 4.6, berat: 800, ukEn: 3.4 }); R.garis(ctx, box.x + box.w * 0.55, y + 14, box.x + box.w - 6, y + 14, '#9AA0A6', 0.4); R.jawab(ctx, o, R.datar(B(b - 1), o.bhs), box.x + box.w * 0.775, y + 11, 4.2); y += 26; });
            R.kotak(ctx, box.x, y, box.w, 22, 5, null, GARIS, 0.35); R.tulis(ctx, R.tb(T('Satu tahun ada berapa bulan?', 'How many months are in a year?'), o.bhs), box.x + 5, y + 4, { uk: 4.6, berat: 800, ukEn: 3.4 }); R.kotak(ctx, box.x + box.w - 26, y + 4, 20, 13, 3, null, '#9AA0A6', 0.45); R.jawab(ctx, o, 12, box.x + box.w - 16, y + 10.5, 6); } }; } },
      { b: 3, f: j => { const bulan = rng.int(0, 11), mulai = rng.int(0, 6), panjang = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][bulan], tgl = [rng.int(1, 9), rng.int(10, 20), rng.int(21, panjang)], hariCari = rng.int(0, 6);
        const hariTgl = d => (mulai + d - 1) % 7, jmlHari = Array.from({ length: panjang }, (_, i) => i + 1).filter(d => hariTgl(d) === hariCari).length;
        return { judul: { id: `Membaca kalender: ${R.namaBulan.id[bulan]}`, en: `Reading a calendar: ${R.namaBulan.en[bulan]}` }, label: `${j + 1}`, adaKunci: true, petunjuk: T('Lihat kalendernya, lalu jawab pertanyaannya.', 'Look at the calendar and answer the questions.'),
          isi(ctx, box, o) { const cw = box.w / 7, rh = 12, baris = Math.ceil((mulai + panjang) / 7);
            for (let k = 0; k < 7; k++) { R.kotak(ctx, box.x + k * cw + 0.4, box.y, cw - 0.8, 9, 2, k >= 5 ? o.tema.aksen2 : o.tema.utama); const t = R.tb(H(k), o.bhs); R.tengah(ctx, (typeof t === 'object' ? t.id : t).slice(0, 3), box.x + k * cw + cw / 2, box.y + 4.5, 3.6, 800, '#FFFFFF'); }
            for (let d = 1; d <= panjang; d++) { const p = mulai + d - 1, k = p % 7, b = Math.floor(p / 7), x = box.x + k * cw + 0.4, y = box.y + 10 + b * rh; R.kotak(ctx, x, y, cw - 0.8, rh - 0.8, 1.5, k >= 5 ? o.tema.lembut : '#FFFFFF', GARIS, 0.3); R.tengah(ctx, d, x + cw / 2, y + rh / 2, 5, 800); if (o.kunci && tgl.includes(d)) R.lingkariJawab(ctx, o, x + cw / 2 - 0.4, y + rh / 2 - 0.4, 4.6); }
            let y = box.y + 14 + baris * rh; const q = [[T(`Tanggal ${tgl[0]} hari apa?`, `What day is the ${ke(tgl[0])}?`), R.datar(H(hariTgl(tgl[0])), o.bhs)], [T(`Tanggal ${tgl[1]} hari apa?`, `What day is the ${ke(tgl[1])}?`), R.datar(H(hariTgl(tgl[1])), o.bhs)],
              [T(`Ada berapa hari ${R.namaHari.id[hariCari]} di bulan ini?`, `How many ${R.namaHari.en[hariCari]}s are in this month?`), jmlHari], [T(`Hari apa sehari setelah tanggal ${tgl[2]}?`, `What day comes after the ${ke(tgl[2])}?`), R.datar(H(hariTgl(tgl[2]) + 1), o.bhs)], [T('Ada berapa hari di bulan ini?', 'How many days are in this month?'), panjang]];
            const qh = (box.y + box.h - y) / q.length; q.forEach(([t, a]) => { R.tulis(ctx, R.tb(t, o.bhs), box.x + 2, y + 1, { uk: 4.2, berat: 700, ukEn: 3.2, lebar: box.w * 0.6 }); R.garis(ctx, box.x + box.w * 0.64, y + qh - 6, box.x + box.w - 2, y + qh - 6, '#9AA0A6', 0.4); R.jawab(ctx, o, a, box.x + box.w * 0.82, y + qh - 9.5, 4.4); y += qh; }); } }; } },
      { b: 2, maks: 5, f: j => { const daftar = j < 2 ? [0, 1, 2, 3, 4, 5, 6].slice(j * 4, j * 4 + 4).map(H) : Array.from({ length: 12 }, (_, i) => B(i)).slice((j - 2) * 4, (j - 2) * 4 + 4);
        if (!daftar.length) return null;
        return { judul: j < 2 ? T('Menulis nama hari', 'Writing the days') : T('Menulis nama bulan', 'Writing the months'), label: `${j + 1}`, petunjuk: T('Tebalkan, lalu tulis sendiri di sebelahnya.', 'Trace it, then write it yourself next to it.'),
          isi(ctx, box, o) { const rh = box.h / 4; daftar.forEach((v, i) => { const y = box.y + i * rh, t = R.tb(v, o.bhs), k = typeof t === 'object' ? t.id : t; R.kotak(ctx, box.x, y + 1, box.w, rh - 4, 5, o.tema.lembut);
            barisJiplak(ctx, k, box.x + 4, y + 6, box.w - 8, 20); R.garisTulis(ctx, box.x + 4, y + 30, box.w - 8, 20); if (typeof t === 'object') R.tulis(ctx, t.en, box.x + box.w - 6, y + 3, { uk: 3.4, warna: R.abu, rata: 'right' }); }); } }; } },
      { b: 1, f: j => { const soal = Array.from({ length: 6 }, () => ({ h: rng.int(0, 6), k: rng.pilih([-2, -1, 1, 2]) }));
        return { judul: T('Kemarin, hari ini, besok', 'Yesterday, today, tomorrow'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Isi tabelnya dengan nama hari.', 'Fill in the table with the days.'),
          isi(ctx, box, o) { const kol = [T('Kemarin', 'Yesterday'), T('Hari ini', 'Today'), T('Besok', 'Tomorrow')], cw = box.w / 3, rh = (box.h - 16) / 6;
            kol.forEach((t, k) => { R.kotak(ctx, box.x + k * cw + 0.5, box.y, cw - 1, 14, 3, o.tema.utama); const tt = R.datar(t, o.bhs); R.tengah(ctx, tt, box.x + k * cw + cw / 2, box.y + 7, R.pas(ctx, tt, cw - 6, 4.6, 800), 800, '#FFFFFF'); });
            soal.forEach((s, i) => { const y = box.y + 16 + i * rh, diberi = i % 3; for (let k = 0; k < 3; k++) { const v = H(s.h + k - 1); kotakKata(ctx, o, v, box.x + k * cw + 1, y + 1, cw - 2, rh - 3, k !== diberi); } }); } }; } }
    ];
    return R.bagiHal(n, jenis);
  }
  R.daftarkan({ id: 'hari_bulan', paket: PAKET, nama: T('Hari dan bulan', 'Days and months'), usia: '5-7', mode: 'garis', hal: 40,
    desk: T('Urutan hari dan bulan, kemarin-hari ini-besok, membaca kalender, dan menulis nama hari serta bulan. Dengan kunci.', 'Order of days and months, yesterday-today-tomorrow, reading a calendar, and writing day and month names. With keys.'), buat: hariBulan });

  /* ================= 7. AKU MANDIRI ================= */
  const rutinPagi = [['bangun dan rapikan kasur', 'wake up and make the bed', 'matahari'], ['ke kamar mandi', 'use the toilet', 'tetes'], ['sikat gigi', 'brush teeth', 'tetes'], ['berpakaian', 'get dressed', 'kaus'], ['sarapan', 'eat breakfast', 'cangkir'], ['siapkan tas', 'pack my bag', 'tas'], ['pakai sepatu', 'put on shoes', 'sepatu']];
  const rutinMalam = [['beres-beres mainan', 'tidy up toys', 'bola'], ['mandi', 'take a bath', 'tetes'], ['pakai piyama', 'put on pyjamas', 'kaus'], ['sikat gigi', 'brush teeth', 'tetes'], ['baca buku', 'read a book', 'buku'], ['minum air', 'drink water', 'gelas'], ['tidur', 'go to sleep', 'bintang']];
  const tugasRumah = [['menyiram tanaman', 'water the plants', 'bunga'], ['memberi makan hewan', 'feed the pet', 'ikan'], ['merapikan sepatu', 'tidy the shoes', 'sepatu'], ['membantu menata meja', 'help set the table', 'cangkir'], ['merapikan buku', 'put books away', 'buku'], ['melipat baju', 'fold clothes', 'kaus'], ['membuang sampah', 'take out rubbish', 'rumah']];
  const urutan = [
    [T('Mencuci tangan', 'Washing hands'), [['basahi tangan', 'wet your hands', 'tetes'], ['pakai sabun', 'add soap', 'gelas'], ['gosok 20 detik', 'scrub for 20 seconds', 'jam'], ['bilas dan keringkan', 'rinse and dry', 'awan']]],
    [T('Menyikat gigi', 'Brushing teeth'), [['ambil sikat gigi', 'get your toothbrush', 'cangkir'], ['oles pasta gigi', 'add toothpaste', 'tetes'], ['sikat semua gigi', 'brush every tooth', 'jam'], ['kumur dan bilas', 'rinse your mouth', 'gelas']]],
    [T('Menanam bunga', 'Planting a flower'), [['siapkan pot dan tanah', 'get a pot and soil', 'rumah'], ['masukkan biji', 'put in the seed', 'daun'], ['siram air', 'water it', 'tetes'], ['bunga tumbuh', 'it grows', 'bunga']]],
    [T('Bersiap ke sekolah', 'Getting ready for school'), [['bangun tidur', 'wake up', 'matahari'], ['mandi dan berpakaian', 'wash and dress', 'kaus'], ['sarapan', 'eat breakfast', 'cangkir'], ['berangkat', 'leave for school', 'tas']]],
    [T('Membuat roti isi', 'Making a sandwich'), [['siapkan roti', 'get the bread', 'buku'], ['oles selai', 'spread the jam', 'stroberi'], ['tutup rotinya', 'close the sandwich', 'buku'], ['makan dengan senang', 'enjoy it', 'hati']]]
  ];
  function mandiri(n, rng) {
    const bagan = (judul, list) => ({ judul, petunjuk: T('Beri centang atau tempel stiker setiap selesai.', 'Tick or add a sticker each time you finish.'), nama: false,
      isi(ctx, box, o) { const lw = 62, cw = (box.w - lw) / 7, rh = (box.h - 14) / list.length;
        for (let k = 0; k < 7; k++) { R.kotak(ctx, box.x + lw + k * cw + 0.5, box.y, cw - 1, 11, 3, k >= 5 ? o.tema.aksen2 : o.tema.utama); const t = R.tb(R.hariK(k), o.bhs); R.tengah(ctx, (typeof t === 'object' ? t.id : t).slice(0, 3), box.x + lw + k * cw + cw / 2, box.y + 5.5, 3.8, 800, '#FFFFFF'); }
        list.forEach((r, i) => { const y = box.y + 14 + i * rh; R.kotak(ctx, box.x, y + 0.5, box.w, rh - 1, 3, i % 2 ? '#FFFFFF' : o.tema.lembut); R.gambarIkonKode(ctx, r[2], box.x + 2, y + rh / 2 - 8, 16, 16, { mode: 'warna' });
          R.tulis(ctx, R.tb(T(r[0], r[1]), o.bhs), box.x + 20, y + rh / 2 - 4, { uk: 3.8, berat: 800, ukEn: 3, lebar: lw - 22 }); for (let k = 0; k < 7; k++) R.bulat(ctx, box.x + lw + k * cw + cw / 2, y + rh / 2, Math.min(cw, rh) * 0.3, '#FFFFFF', '#B5BBC0', 0.4); }); } });
    const jenis = [
      { b: 1, maks: 1, f: () => bagan(T('Rutinitas pagiku', 'My morning routine'), rutinPagi) },
      { b: 1, maks: 1, f: () => bagan(T('Rutinitas malamku', 'My bedtime routine'), rutinMalam) },
      { b: 1, maks: 1, f: () => bagan(T('Tugas rumahku', 'My helper jobs'), tugasRumah) },
      { b: 2, maks: Math.ceil(urutan.length / 2), f: j => { const dua = [urutan[(2 * j) % urutan.length], urutan[(2 * j + 1) % urutan.length]].map(([judul, langkah]) => ({ judul, langkah, acak: rng.kocok(langkah.map((l, i) => ({ l, i }))) }));
        return { judul: T('Urutkan langkahnya', 'Put the steps in order'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Gunting gambar di bawah tiap judul, lalu tempel sesuai urutan 1 sampai 4.', 'Cut out the pictures under each title and glue them in order from 1 to 4.'),
          isi(ctx, box, o) { const hh = box.h / 2; dua.forEach((d, b) => { const y0 = box.y + b * hh, s = Math.min((box.w - 18) / 4, (hh - 30) / 2), xs = box.x + (box.w - (4 * s + 18)) / 2;
            R.tulis(ctx, R.tb(d.judul, o.bhs), box.x + 2, y0, { uk: 5, berat: 800, warna: o.tema.tua, ukEn: 3.4 }); const y1 = y0 + (o.bhs === 'dwi' ? 11 : 8);
            for (let i = 0; i < 4; i++) { const x = xs + i * (s + 6); R.kotak(ctx, x, y1, s, s, 4, '#FFFFFF', o.tema.utama, 0.5, [1.4, 1]); R.bulat(ctx, x + 6, y1 + 6, 4, o.tema.utama); R.tengah(ctx, i + 1, x + 6, y1 + 6, 4.4, 900, '#FFFFFF'); if (o.kunci) R.label(ctx, T(d.langkah[i][0], d.langkah[i][1]), o.bhs, x + s / 2, y1 + s / 2 - 3, s - 8, 3.8, R.merahKunci); }
            const yk = y1 + s + 6; R.judulPotong(ctx, o, box.x, yk, box.w);
            d.acak.forEach((a, i) => { const x = xs + i * (s + 6), y = yk + 4; R.kartu(ctx, x, y, s, s, i % 2 ? '#FFFFFF' : o.tema.lembut); R.gambarIkonKode(ctx, a.l[2], x + s * 0.25, y + 3, s * 0.5, s * 0.5, { mode: 'warna' }); R.label(ctx, T(a.l[0], a.l[1]), o.bhs, x + s / 2, y + s * 0.58, s - 6, 3.8, R.tinta); }); }); } }; } },
      { b: 1, maks: 3, f: j => ({ judul: T('Bagan bintangku', 'My star chart'), label: `${j + 1}`, petunjuk: T('Tulis targetmu. Warnai satu bintang setiap kali berhasil.', 'Write your goal. Colour a star each time you do it.'), nama: false,
        isi(ctx, box, o) { R.kotak(ctx, box.x, box.y, box.w, 30, 6, o.tema.muda); R.tulis(ctx, R.tb(T('Targetku:', 'My goal:'), o.bhs), box.x + 6, box.y + 5, { uk: 5.4, berat: 800, warna: o.tema.tua, ukEn: 3.6 }); R.garis(ctx, box.x + 40, box.y + 22, box.x + box.w - 6, box.y + 22, o.tema.utama, 0.5);
          const kol = 6, bar = 5, cw = box.w / kol, rh = (box.h - 70) / bar; for (let i = 0; i < kol * bar; i++) { const x = box.x + (i % kol) * cw, y = box.y + 36 + Math.floor(i / kol) * rh; R.gambarBentuk(ctx, 'bintang', x + cw / 2, y + rh / 2, Math.min(cw, rh) * 0.38, '#FFFFFF', '#B5BBC0', 0.5); R.tengah(ctx, i + 1, x + cw / 2, y + rh / 2 + 1, 3.2, 700, '#9AA0A6'); }
          const yh = box.y + box.h - 30; R.kotak(ctx, box.x, yh, box.w, 30, 6, o.tema.lembut); R.gambarIkonKode(ctx, 'hadiah', box.x + 6, yh + 4, 22, 22, { mode: 'warna' }); R.tulis(ctx, R.tb(T('Hadiahku kalau penuh:', 'My reward when it is full:'), o.bhs), box.x + 32, yh + 6, { uk: 4.6, berat: 800, ukEn: 3.4 }); R.garis(ctx, box.x + 32, yh + 24, box.x + box.w - 6, yh + 24, '#9AA0A6', 0.4); } }) },
      { b: 2, f: j => { const daftar = [[T('Isi tasku hari ini', 'What goes in my bag today'), [['buku', 'books', 'buku'], ['pensil', 'pencils', 'pensil'], ['botol minum', 'water bottle', 'gelas'], ['bekal', 'lunch box', 'telur'], ['topi', 'hat', 'topi'], ['payung', 'umbrella', 'payung']]],
          [T('Merapikan kamar', 'Tidying my room'), [['rapikan kasur', 'make the bed', 'rumah'], ['masukkan mainan ke kotak', 'put toys in the box', 'bola'], ['taruh baju kotor', 'put dirty clothes away', 'kaus'], ['susun buku', 'stack the books', 'buku'], ['rapikan sepatu', 'line up shoes', 'sepatu'], ['buang sampah', 'throw away rubbish', 'hadiah']]],
          [T('Sebelum keluar rumah', 'Before going out'), [['pakai sepatu', 'shoes on', 'sepatu'], ['bawa minum', 'bring water', 'gelas'], ['pakai topi', 'wear a hat', 'topi'], ['pamit orang tua', 'say goodbye', 'hati'], ['cek cuaca', 'check the weather', 'awan'], ['bawa payung', 'bring an umbrella', 'payung']]],
          [T('Waktu makan', 'Mealtime'), [['cuci tangan', 'wash hands', 'tetes'], ['berdoa', 'say grace', 'hati'], ['duduk yang rapi', 'sit nicely', 'rumah'], ['habiskan makanan', 'finish my food', 'apel'], ['bawa piring ke dapur', 'take my plate to the kitchen', 'cangkir'], ['ucapkan terima kasih', 'say thank you', 'bintang']]]][j % 4];
        return { judul: daftar[0], label: `${j + 1}`, petunjuk: T('Centang setiap yang sudah kamu lakukan sendiri.', 'Tick each one you did by yourself.'),
          isi(ctx, box, o) { const rh = box.h / 6; daftar[1].forEach((r, i) => { const y = box.y + i * rh; R.kotak(ctx, box.x, y + 2, box.w, rh - 6, 6, i % 2 ? '#FFFFFF' : o.tema.lembut, GARIS, 0.3); R.gambarIkonKode(ctx, r[2], box.x + 6, y + rh / 2 - 12, 22, 22, { mode: 'warna' });
            R.tulis(ctx, R.tb(T(r[0], r[1]), o.bhs), box.x + 34, y + rh / 2 - 5, { uk: 5.4, berat: 800, ukEn: 3.8, lebar: box.w - 64 }); R.kotak(ctx, box.x + box.w - 24, y + rh / 2 - 9, 16, 16, 3, '#FFFFFF', o.tema.utama, 0.6); }); } }; } },
      { b: 2, f: j => { const p = R.perasaan[j % R.perasaan.length];
        return { judul: T('Perasaanku hari ini', 'My feelings today'), label: `${j + 1}`, petunjuk: T('Lingkari wajah yang sesuai, lalu ceritakan atau gambar.', 'Circle the face that fits, then tell or draw about it.'),
          isi(ctx, box, o) { const cw = box.w / 4; R.perasaan.forEach((q, i) => { const cx = box.x + cw * (i % 4) + cw / 2, cy = box.y + 14 + Math.floor(i / 4) * 34; R.wajah(ctx, q.k, cx, cy, 11, 'warna'); R.label(ctx, T(q.id, q.en), o.bhs, cx, cy + 13, cw - 4, 3.8, R.tinta); });
            let y = box.y + 76; R.tulis(ctx, R.tb(T('Aku merasa', 'I feel'), o.bhs), box.x, y, { uk: 5, berat: 800, warna: o.tema.tua, ukEn: 3.6 }); R.garis(ctx, box.x + 36, y + 8, box.x + box.w, y + 8, '#9AA0A6', 0.4);
            y += 16; R.tulis(ctx, R.tb(T('karena', 'because'), o.bhs), box.x, y, { uk: 5, berat: 800, warna: o.tema.tua, ukEn: 3.6 }); R.garis(ctx, box.x + 36, y + 8, box.x + box.w, y + 8, '#9AA0A6', 0.4); R.garis(ctx, box.x, y + 20, box.x + box.w, y + 20, '#9AA0A6', 0.4);
            y += 30; R.tulis(ctx, R.tb(T(`Apa yang kamu lakukan saat merasa ${p.id}?`, `What can you do when you feel ${p.en}?`), o.bhs), box.x, y, { uk: 4.4, berat: 800, ukEn: 3.4, lebar: box.w }); y += o.bhs === 'dwi' ? 12 : 8; R.kotak(ctx, box.x, y, box.w, box.y + box.h - y, 6, null, GARIS, 0.4); } }; } },
      { b: 1, maks: 1, f: () => ({ judul: T('Kartu data diriku', 'All about me card'), petunjuk: T('Isi bersama orang tua dan hafalkan pelan-pelan. Simpan kartu di tas.', 'Fill in with a grown-up and learn it bit by bit. Keep the card in your bag.'), nama: false,
        isi(ctx, box, o) { const f = [T('Namaku', 'My name'), T('Umurku', 'My age'), T('Nama ayah atau ibu', "My parent's name"), T('Nomor telepon orang tua', "My parent's phone number"), T('Sekolahku', 'My school'), T('Warna kesukaanku', 'My favourite colour')];
          R.kotak(ctx, box.x, box.y, box.w, box.h * 0.6, 8, o.tema.lembut, o.tema.utama, 0.6); const rh = (box.h * 0.6 - 10) / f.length; f.forEach((t, i) => { const y = box.y + 6 + i * rh; R.tulis(ctx, R.tb(t, o.bhs), box.x + 8, y + 2, { uk: 4.6, berat: 800, warna: o.tema.tua, ukEn: 3.2, lebar: 70 }); R.garis(ctx, box.x + 80, y + rh - 5, box.x + box.w - 8, y + rh - 5, '#9AA0A6', 0.45); });
          const y2 = box.y + box.h * 0.6 + 8; R.tulis(ctx, R.tb(T('Gambar wajahku', 'Draw my face'), o.bhs), box.x, y2, { uk: 4.6, berat: 800, warna: o.tema.tua, ukEn: 3.2 }); R.bulat(ctx, box.x + box.w / 2, y2 + (box.y + box.h - y2) / 2 + 4, Math.min(box.w, box.y + box.h - y2 - 14) / 2 - 2, '#FFFFFF', GARIS, 0.5); } }) }
    ];
    return R.bagiHal(n, jenis);
  }
  R.daftarkan({ id: 'mandiri', paket: PAKET, nama: T('Aku mandiri', 'I can do it myself'), usia: '5-7', mode: 'warna', hal: 30,
    desk: T('Bagan rutinitas pagi dan malam, tugas rumah, kartu urutan langkah untuk digunting, bagan bintang, daftar centang, perasaan, dan kartu data diri.', 'Morning and bedtime routine charts, helper jobs, cut-and-order step cards, star charts, checklists, feelings and an all-about-me card.'), buat: mandiri });

  /* ================= 8. LATIHAN PRA-SD ================= */
  function praSD(n, rng) {
    const urutanKe = ['pertama', 'kedua', 'ketiga', 'keempat', 'kelima'], urutanEn = ['first', 'second', 'third', 'fourth', 'fifth'];
    const jenis = [
      { b: 2, f: j => { const baris = [0, 1, 2, 3, 4].map(() => { const its = R.ambilItem(rng, 5), ke = rng.int(0, 4), dari = rng() < 0.5 ? 'kiri' : 'kanan'; return { its, ke, dari, pos: dari === 'kiri' ? ke : 4 - ke }; });
        return { judul: T('Kiri dan kanan', 'Left and right'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Baca perintahnya, lalu lingkari gambar yang tepat.', 'Read the instruction, then circle the right picture.'),
          isi(ctx, box, o) { const rh = box.h / 5; baris.forEach((b, i) => { const y = box.y + i * rh; R.kotak(ctx, box.x, y + 1, box.w, rh - 4, 5, null, GARIS, 0.35);
            R.tulis(ctx, R.tb(T(`Lingkari gambar ${urutanKe[b.ke]} dari ${b.dari}.`, `Circle the ${urutanEn[b.ke]} picture from the ${b.dari === 'kiri' ? 'left' : 'right'}.`), o.bhs), box.x + 5, y + 4, { uk: 4.2, berat: 800, warna: o.tema.tua, ukEn: 3.2 });
            const s = Math.min(rh - 20, (box.w - 30) / 5 - 6), d = (box.w - 10) / 5; b.its.forEach((it, q) => { const cx = box.x + 5 + d * (q + 0.5), cy = y + rh - 6 - s / 2 - 2; R.gambarItem(ctx, it, cx - s / 2, cy - s / 2, s, s, mItem(o)); if (q === b.pos) R.lingkariJawab(ctx, o, cx, cy, s * 0.65); }); }); } }; } },
      { b: 2, f: j => { const its = R.ambilItem(rng, 9), tugas = rng.kocok([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4).map((idx, k) => ({ idx, k: ['lingkari', 'silang', 'kotak', 'garis'][k] }));
        const kalimat = { lingkari: ['Lingkari', 'Circle'], silang: ['Beri tanda silang pada', 'Cross out'], kotak: ['Gambar kotak di sekeliling', 'Draw a box around'], garis: ['Garis bawahi', 'Underline'] };
        return { judul: T('Ikuti perintah', 'Follow the instructions'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Baca satu per satu, lalu kerjakan pada gambar.', 'Read each one, then do it on the pictures.'),
          isi(ctx, box, o) { let y = box.y; tugas.forEach((t, i) => { const it = its[t.idx], tx = R.tb(T(`${i + 1}. ${kalimat[t.k][0]} ${it.id}.`, `${i + 1}. ${kalimat[t.k][1]} the ${it.en}.`), o.bhs); y += R.tulis(ctx, tx, box.x + 2, y, { uk: 4.6, berat: 800, ukEn: 3.4 }) + 2; });
            const area = { x: box.x, y: y + 4, w: box.w, h: box.y + box.h - y - 4 }; R.sel(area, 3, 3, 6).forEach((c, i) => { const s = Math.min(c.w, c.h) * 0.62, cx = c.x + c.w / 2, cy = c.y + c.h / 2; R.kotak(ctx, c.x, c.y, c.w, c.h, 5, null, GARIS, 0.3); R.gambarItem(ctx, its[i], cx - s / 2, cy - s / 2, s, s, 'garis');
              const tg = tugas.find(t => t.idx === i); if (!tg || !o.kunci) return; const m = R.merahKunci;
              if (tg.k === 'lingkari') R.bulat(ctx, cx, cy, s * 0.62, null, m, 0.7); else if (tg.k === 'silang') { R.garis(ctx, cx - s / 2, cy - s / 2, cx + s / 2, cy + s / 2, m, 0.8); R.garis(ctx, cx + s / 2, cy - s / 2, cx - s / 2, cy + s / 2, m, 0.8); } else if (tg.k === 'kotak') R.kotak(ctx, cx - s * 0.6, cy - s * 0.6, s * 1.2, s * 1.2, 1, null, m, 0.7); else R.garis(ctx, cx - s / 2, cy + s * 0.58, cx + s / 2, cy + s * 0.58, m, 0.9); }); } }; } },
      { b: 3, f: (j, tot) => { const N = 5 + Math.min(2, Math.floor(j / Math.max(1, tot / 3))), titik = [[rng.int(0, N - 1), rng.int(0, N - 1)]];
        while (titik.length < 6 + j % 4) { const [a, b] = titik[titik.length - 1]; const c = [rng.int(Math.max(0, a - 2), Math.min(N - 1, a + 2)), rng.int(Math.max(0, b - 2), Math.min(N - 1, b + 2))]; if (c[0] !== a || c[1] !== b) titik.push(c); }
        return { judul: T('Salin gambarnya', 'Copy the picture'), label: `${N}×${N}`, petunjuk: T('Salin garis di kiri ke titik-titik di kanan.', 'Copy the lines on the left onto the dots on the right.'),
          isi(ctx, box, o) { const s = Math.min((box.w - 16) / 2, box.h * 0.45), g = s / (N - 1) * 0.9;
            [0, 1].forEach(k => { const x0 = box.x + k * (s + 16) + (s - g * (N - 1)) / 2, y0 = box.y + 8; R.kotak(ctx, box.x + k * (s + 16), box.y, s, s + 4, 6, k ? null : o.tema.lembut, GARIS, 0.35);
              if (!k || o.kunci) { ctx.save(); ctx.strokeStyle = k ? R.merahKunci : o.tema.tua; ctx.lineWidth = 0.9; ctx.lineJoin = 'round'; ctx.beginPath(); titik.forEach(([a, b], q) => { const x = x0 + a * g, y = y0 + b * g; q ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.restore(); }
              for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) R.bulat(ctx, x0 + a * g, y0 + b * g, 0.9, R.tinta); });
            const y2 = box.y + s + 14, sisa = box.y + box.h - y2; if (sisa > 40) { R.tulis(ctx, R.tb(T('Sekarang buat gambarmu sendiri di titik-titik ini.', 'Now make your own picture on these dots.'), o.bhs), box.x, y2, { uk: 4, berat: 800, warna: o.tema.tua, ukEn: 3 }); const N2 = 9, g2 = Math.min((box.w - 10) / (N2 - 1) * 0.6, (sisa - 14) / (N2 - 1)); const x0 = box.x + (box.w - g2 * (N2 - 1)) / 2;
              for (let a = 0; a < N2; a++) for (let b = 0; b < N2; b++) R.bulat(ctx, x0 + a * g2, y2 + 12 + b * g2, 0.8, '#9AA0A6'); } } }; } },
      { b: 2, f: j => { const soal = [0, 1, 2, 3].map(() => { const its = R.ambilItem(rng, 5), beda = rng.int(0, 4), ganti = R.ambilItem(rng, 1, x => !its.includes(x))[0]; return { its, beda, ganti }; });
        return { judul: T('Apa yang berbeda?', 'What changed?'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Bandingkan baris bawah dengan baris atas. Lingkari gambar yang berubah.', 'Compare the bottom row with the top row. Circle the picture that changed.'),
          isi(ctx, box, o) { const rh = box.h / 4; soal.forEach((s, i) => { const y = box.y + i * rh, d = (box.w - 10) / 5, sz = Math.min(d - 8, (rh - 14) / 2); R.kotak(ctx, box.x, y + 1, box.w, rh - 4, 5, null, GARIS, 0.35); R.kotak(ctx, box.x + 2, y + 3, box.w - 4, sz + 4, 4, o.tema.lembut);
            s.its.forEach((it, q) => { const cx = box.x + 5 + d * (q + 0.5); R.gambarItem(ctx, it, cx - sz / 2, y + 5, sz, sz, 'garis'); const it2 = q === s.beda ? s.ganti : it, y2 = y + 10 + sz; R.gambarItem(ctx, it2, cx - sz / 2, y2, sz, sz, 'garis'); if (q === s.beda) R.lingkariJawab(ctx, o, cx, y2 + sz / 2, sz * 0.66); }); }); } }; } },
      { b: 2, f: j => { const soal = [0, 1, 2].map(() => { const it = R.ambilItem(rng, 1)[0], urut = rng.kocok([0, 1, 2, 3]); return { it, urut }; });
        return { judul: T('Urutkan dari yang terkecil', 'Order from smallest'), label: `${j + 1}`, adaKunci: true, petunjuk: T('Tulis angka 1 untuk yang paling kecil sampai 4 untuk yang paling besar.', 'Write 1 for the smallest up to 4 for the biggest.'),
          isi(ctx, box, o) { const rh = box.h / 3; soal.forEach((s, i) => { const y = box.y + i * rh, d = box.w / 4, maks = Math.min(d - 8, rh - 26); R.kotak(ctx, box.x, y + 1, box.w, rh - 4, 5, null, GARIS, 0.35);
            s.urut.forEach((u, q) => { const sz = maks * (0.4 + u * 0.2), cx = box.x + d * (q + 0.5), dasar = y + rh - 22; R.gambarItem(ctx, s.it, cx - sz / 2, dasar - sz, sz, sz, mItem(o)); R.kotak(ctx, cx - 7, y + rh - 18, 14, 12, 3, '#FFFFFF', '#9AA0A6', 0.45); R.jawab(ctx, o, u + 1, cx, y + rh - 12, 6.5); }); }); } }; } },
      { b: 2, f: j => { const [k1] = R.duaKategori(rng, 4), ya = R.ambilItem(rng, 4, x => x.kat === k1), tidak = R.ambilItem(rng, 8, x => x.kat !== k1 && x.kat !== 'bentuk'), semua = rng.kocok(ya.concat(tidak)), nk = R.namaKat[k1] || { id: k1, en: k1 };
        return { judul: T('Cari kelompoknya', 'Find the group'), label: `${j + 1}`, adaKunci: true, petunjuk: { id: `Lingkari semua gambar yang termasuk kelompok ${nk.id.toLowerCase()}.`, en: `Circle all the pictures in the group: ${nk.en.toLowerCase()}.` },
          isi(ctx, box, o) { R.sel(box, 4, 3, 5).forEach((c, i) => { const it = semua[i], s = Math.min(c.w, c.h) * 0.6, cx = c.x + c.w / 2, cy = c.y + c.h / 2 - 3; R.kotak(ctx, c.x, c.y, c.w, c.h, 5, null, GARIS, 0.3); R.gambarItem(ctx, it, cx - s / 2, cy - s / 2, s, s, mItem(o)); R.label(ctx, R.itemLabel(it), o.bhs, cx, c.y + c.h - 9, c.w - 6, 3.6, '#5A6068'); if (ya.includes(it)) R.lingkariJawab(ctx, o, cx, cy, s * 0.7); }); } }; } }
    ];
    return R.bagiHal(n, jenis);
  }
  R.daftarkan({ id: 'pra_sd', paket: PAKET, nama: T('Latihan pra-SD', 'Pre-primary skills'), usia: '5-7', mode: 'garis', hal: 40,
    desk: T('Kiri-kanan dan urutan, mengikuti perintah, menyalin pola titik, mencari perbedaan, mengurutkan ukuran, dan mengelompokkan. Dengan kunci.', 'Left-right and ordinal words, following instructions, dot-grid copying, spot the change, ordering by size and grouping. With keys.'), buat: praSD });
})();
