/* Pabrik Reseller: paket "Belajar di Rumah 10 in 1" (usia 3 sampai 7), warna utama sage. */
window.KTT = window.KTT || {};
(function () {
  'use strict';
  const R = KTT.R, T = R.T;
  const PAKET = 'rumah';
  R.paket[PAKET] = { id: PAKET, nama: T('Belajar di Rumah 10 in 1', 'Learning at Home 10 in 1'), usia: '3-7', tema: 'sage',
    desk: T('Sepuluh jenis kegiatan Montessori yang tenang untuk anak 3 sampai 7 tahun.', 'Ten calm Montessori-style activities for ages 3 to 7.') };
  const mItem = o => (o.mode === 'warna' ? 'warna' : 'garis');

  // letak kartu potong berukuran s x s di area, baris rata tengah
  function tataKartu(area, s, n, celah) {
    const g = celah == null ? 4 : celah, kol = Math.max(1, Math.min(n, Math.floor((area.w + g) / (s + g)))), bar = Math.ceil(n / kol), out = [];
    const y0 = area.y + (area.h - (bar * s + (bar - 1) * g)) / 2;
    for (let i = 0; i < n; i++) {
      const b = Math.floor(i / kol), k = i % kol, dalam = Math.min(kol, n - b * kol);
      const x0 = area.x + (area.w - (dalam * s + (dalam - 1) * g)) / 2;
      out.push({ x: x0 + k * (s + g), y: y0 + b * (s + g), s });
    }
    return out;
  }

  /* ================= 1. BUSY BOOK ================= */
  function busy(n, rng) {
    const bentukPapan = (judul, petunjuk, papan, keping, jumlah, label) => ({
      judul, petunjuk, label, nama: false,
      isi(ctx, box, o) {
        const hp = box.h * 0.6, yk = box.y + hp + 8;
        const areaK = { x: box.x + 2, y: yk + 4, w: box.w - 4, h: box.y + box.h - yk - 4 };
        const s = Math.min(34, (areaK.h - 4) / 2, (areaK.w - 4 * (Math.ceil(jumlah / 2) - 1)) / Math.ceil(jumlah / 2));
        R.kotak(ctx, box.x, box.y, box.w, hp, 6, o.tema.lembut, o.tema.utama, 0.5);
        papan(ctx, { x: box.x + 6, y: box.y + 6, w: box.w - 12, h: hp - 12 }, s, o);
        R.judulPotong(ctx, o, box.x, yk, box.w);
        const kp = tataKartu(areaK, s, jumlah, 4);
        keping.forEach((f, i) => { const p = kp[i]; R.kartu(ctx, p.x, p.y, s, s); f(ctx, p.x, p.y, s, o); });
      }
    });
    const slotKotak = (ctx, x, y, s, o) => R.kotak(ctx, x, y, s, s, 3, '#FFFFFF', o.tema.utama, 0.45, [1.4, 1]);
    const jenis = [
      { b: 2, f: j => { // cocokkan bayangan
        const it = R.ambilItem(rng, 6), acak = rng.kocok(it);
        return bentukPapan(T('Cocokkan bayangan', 'Match the shadows'), T('Gunting gambar di bawah, lalu tempel di atas bayangannya.', 'Cut out the pictures and stick each one on its shadow.'),
          (ctx, a, s, o) => { tataKartu(a, s, 6, (a.w - 3 * s) / 3).forEach((p, i) => { slotKotak(ctx, p.x, p.y, s, o); R.gambarItem(ctx, acak[i], p.x + s * 0.12, p.y + s * 0.12, s * 0.76, s * 0.76, 'siluet'); }); },
          it.map(x => (ctx, X, Y, s) => R.gambarItem(ctx, x, X + s * 0.12, Y + s * 0.12, s * 0.76, s * 0.76, 'warna')), 6, `${j + 1}`);
      } },
      { b: 1, f: j => { // warna
        const wr = rng.kocok(R.namaWarna).slice(0, 6), bk = rng.pilih(['lingkaran', 'hati', 'bintang', 'persegi', 'segitiga', 'oval']), acakW = rng.kocok(wr);
        return bentukPapan(T('Cocokkan warna', 'Match the colors'), T('Tempel bentuk berwarna pada kotak dengan warna yang sama.', 'Stick each colored shape on the box with the same color.'),
          (ctx, a, s, o) => { const acak = acakW; tataKartu({ x: a.x, y: a.y, w: a.w, h: a.h - 6 }, s, 6, (a.w - 3 * s) / 3).forEach((p, i) => { R.kotak(ctx, p.x, p.y, s, s, 3, '#FFFFFF', acak[i].hex, 1.4); R.gambarBentuk(ctx, bk, p.x + s / 2, p.y + s / 2, s * 0.32, null, acak[i].hex, 0.6, [1.4, 1]); R.label(ctx, T(acak[i].id, acak[i].en), o.bhs, p.x + s / 2, p.y + s + 1.2, s + 10, 3.6, R.tinta); }); },
          wr.map(w => (ctx, X, Y, s) => R.gambarBentuk(ctx, bk, X + s / 2, Y + s / 2, s * 0.32, w.hex, R.garisWarna, 0.4)), 6, `${j + 1}`);
      } },
      { b: 1, f: j => { // bentuk
        const bk = rng.kocok(R.bentuk).slice(0, 6), wr = rng.kocok(R.namaWarna), acakB = rng.kocok(bk);
        return bentukPapan(T('Cocokkan bentuk', 'Match the shapes'), T('Tempel setiap bentuk pada garis bentuk yang sama.', 'Stick each shape on its matching outline.'),
          (ctx, a, s, o) => { const acak = acakB; tataKartu({ x: a.x, y: a.y, w: a.w, h: a.h - 6 }, s, 6, (a.w - 3 * s) / 3).forEach((p, i) => { slotKotak(ctx, p.x, p.y, s, o); R.gambarBentuk(ctx, acak[i].k, p.x + s / 2, p.y + s / 2, s * 0.34, null, R.garisWarna, 0.5, [1.4, 1]); R.label(ctx, T(acak[i].id, acak[i].en), o.bhs, p.x + s / 2, p.y + s + 1.2, s + 10, 3.6, R.tinta); }); },
          bk.map((b, i) => (ctx, X, Y, s) => R.gambarBentuk(ctx, b.k, X + s / 2, Y + s / 2, s * 0.34, wr[i % wr.length].hex, R.garisWarna, 0.4)), 6, `${j + 1}`);
      } },
      { b: 2, f: j => { // hitung
        const maks = j < 2 ? 6 : 10, ang = rng.kocok(Array.from({ length: maks }, (_, i) => i + 1)).slice(0, 6).sort((a, b) => a - b), it = R.ambilItem(rng, 1)[0];
        return bentukPapan(T('Hitung dan tempel', 'Count and stick'), T('Hitung gambar di kartu, lalu tempel di bawah angka yang cocok.', 'Count the pictures on each card and stick it under the right number.'),
          (ctx, a, s, o) => { tataKartu({ x: a.x, y: a.y + 12, w: a.w, h: a.h - 12 }, s, 6, (a.w - 3 * s) / 3).forEach((p, i) => { R.tengah(ctx, ang[i], p.x + s / 2, p.y - 6, 9, 900, o.tema.tua); slotKotak(ctx, p.x, p.y, s, o); }); },
          rng.kocok(ang).map(v => (ctx, X, Y, s) => R.gambarBanyak(ctx, it, v, X + 2, Y + 2, s - 4, s - 4, 'warna')), 6, `${j + 1}`);
      } },
      { b: 1, f: j => { // besar sedang kecil
        const it = R.ambilItem(rng, 2), uk = [0.42, 0.66, 0.92], nm = [T('kecil', 'small'), T('sedang', 'medium'), T('besar', 'big')];
        const kp = []; it.forEach(x => uk.forEach(u => kp.push({ x, u })));
        return bentukPapan(T('Kecil, sedang, besar', 'Small, medium, big'), T('Urutkan dari yang paling kecil sampai paling besar.', 'Put them in order from smallest to biggest.'),
          (ctx, a, s, o) => { tataKartu({ x: a.x, y: a.y, w: a.w, h: a.h - 6 }, s, 6, (a.w - 3 * s) / 3).forEach((p, i) => { slotKotak(ctx, p.x, p.y, s, o); R.label(ctx, nm[i % 3], o.bhs, p.x + s / 2, p.y + s + 1.2, s + 10, 3.6, R.tinta); }); },
          rng.kocok(kp).map(k => (ctx, X, Y, s) => { const w = s * 0.86 * k.u; R.gambarItem(ctx, k.x, X + (s - w) / 2, Y + s - 2 - w, w, w, 'warna'); }), 6, `${j + 1}`);
      } },
      { b: 1, f: j => { // pola
        const pola = [[0, 1], [0, 0, 1], [0, 1, 2], [0, 1, 1]];
        const baris = [0, 1, 2].map(() => { const p = rng.pilih(pola), it = R.ambilItem(rng, 3); const seq = Array.from({ length: 6 }, (_, i) => it[p[i % p.length]]); return seq; });
        const kp = []; baris.forEach(b => kp.push(b[4], b[5]));
        return bentukPapan(T('Lanjutkan pola', 'Finish the pattern'), T('Tempel dua gambar terakhir agar polanya lengkap.', 'Stick the last two pictures to finish each pattern.'),
          (ctx, a, s0, o) => { const s = Math.min(s0, (a.h - 8) / 3, (a.w - 5 * 3) / 6); baris.forEach((b, r) => { const y = a.y + r * ((a.h - s) / 2); b.forEach((x, i) => { const X = a.x + (a.w - 6 * s - 15) / 2 + i * (s + 3); if (i < 4) R.gambarItem(ctx, x, X + s * 0.1, y + s * 0.1, s * 0.8, s * 0.8, 'warna'); else slotKotak(ctx, X, y, s, o); }); }); },
          rng.kocok(kp).map(x => (ctx, X, Y, s) => R.gambarItem(ctx, x, X + s * 0.12, Y + s * 0.12, s * 0.76, s * 0.76, 'warna')), 6, `${j + 1}`);
      } }
    ];
    return R.bagiHal(n, jenis);
  }
  R.daftarkan({ id: 'busy', paket: PAKET, nama: T('Busy book', 'Busy book'), usia: '3-5', mode: 'warna', hal: 40,
    desk: T('Papan tempel dengan kepingan untuk digunting: bayangan, warna, bentuk, hitung, ukuran, pola.', 'Quiet-book boards with cut-out pieces: shadows, colors, shapes, counting, sizes, patterns.'), buat: busy });

  /* ================= 2. KARTU 3 BAGIAN ================= */
  function subjekKartu() {
    const grup = [];
    R.kategoriAda(3).filter(k => k !== 'bentuk').forEach(k => grup.push({ kat: R.namaKat[k], isi: R.itemKat(k).map(it => ({ v: R.itemLabel(it), gb: (ctx, x, y, w, h, m) => R.gambarItem(ctx, it, x, y, w, h, m) })) }));
    grup.push({ kat: T('Bentuk', 'Shapes'), isi: R.bentuk.map((b, i) => ({ v: T(b.id, b.en), gb: (ctx, x, y, w, h, m) => R.gambarBentuk(ctx, b.k, x + w / 2, y + h / 2, Math.min(w, h) * 0.4, m === 'warna' ? R.namaWarna[i % 8].hex : '#FFFFFF', R.garisWarna, 0.5) })) });
    grup.push({ kat: T('Warna', 'Colors'), isi: R.namaWarna.map(c => ({ v: T(c.id, c.en), gb: (ctx, x, y, w, h, m) => { const r = Math.min(w, h) * 0.36; ctx.save(); ctx.beginPath(); for (let i = 0; i < 14; i++) { const t = i / 14 * Math.PI * 2, rr = r * (0.92 + 0.08 * Math.sin(i * 2.3)); i ? ctx.lineTo(x + w / 2 + Math.cos(t) * rr, y + h / 2 + Math.sin(t) * rr) : ctx.moveTo(x + w / 2 + Math.cos(t) * rr, y + h / 2 + Math.sin(t) * rr); } ctx.closePath(); ctx.fillStyle = m === 'warna' ? c.hex : '#FFFFFF'; ctx.fill(); ctx.strokeStyle = R.garisWarna; ctx.lineWidth = 0.5; ctx.stroke(); ctx.restore(); } })) });
    grup.push({ kat: T('Perasaan', 'Feelings'), isi: R.perasaan.map(p => ({ v: T(p.id, p.en), gb: (ctx, x, y, w, h, m) => R.wajah(ctx, p.k, x + w / 2, y + h / 2, Math.min(w, h) * 0.4, m) })) });
    return grup;
  }
  function kartu3(n, rng) {
    const grup = subjekKartu(), halaman = [];
    // ratakan semua subjek lalu potong per 3 agar tidak ada halaman setengah kosong
    const rata = []; grup.forEach(g => g.isi.forEach(x => rata.push(Object.assign({ kat: g.kat }, x))));
    for (let i = 0; i < rata.length; i += 3) { const isi = rata.slice(i, i + 3); while (isi.length < 3) isi.push(rata[isi.length]); const kat = [...new Set(isi.map(x => x.kat))]; halaman.push({ kat: { id: kat.map(k => k.id).join(' dan '), en: kat.map(k => k.en).join(' and ') }, isi }); }
    const out = [];
    for (let i = 0; i < n; i++) {
      const p = halaman[i % halaman.length], warnai = Math.floor(i / halaman.length) % 2 === 1;
      out.push({
        judul: { id: `Kartu 3 bagian: ${p.kat.id}`, en: `3-part cards: ${p.kat.en}` },
        petunjuk: warnai ? T('Warnai dulu, lalu gunting. Cocokkan gambar dan kata dengan kartu kontrol.', 'Color first, then cut. Match the picture and word to the control card.') : T('Gunting kartu. Cocokkan kartu gambar dan kartu kata dengan kartu kontrol.', 'Cut out the cards. Match the picture card and the word card to the control card.'),
        label: warnai ? R.lbl(null, 'Mewarnai', 'Coloring') : null, nama: false,
        isi(ctx, box, o) {
          const m = warnai ? 'garis' : 'warna', g = 4, cw = (box.w - 2 * g) / 3, rh = (box.h - 2 * g) / 3;
          const ch = Math.min(rh, cw * 1.2), lh = Math.min(15, ch * 0.24);
          ['Kontrol', 'Gambar', 'Kata'].forEach(() => {});
          p.isi.forEach((s, r) => {
            const y = box.y + r * (rh + g) + (rh - ch) / 2;
            // kontrol
            R.kartu(ctx, box.x, y, cw, ch); s.gb(ctx, box.x + 4, y + 4, cw - 8, ch - lh - 8, m);
            R.kotak(ctx, box.x + 1.5, y + ch - lh - 1.5, cw - 3, lh, 2, warnai ? '#FFFFFF' : o.tema.muda, warnai ? '#C9CDD1' : null, 0.3);
            R.label(ctx, s.v, o.bhs, box.x + cw / 2, y + ch - lh - 1.5 + (typeof R.tb(s.v, o.bhs) === 'object' ? 1.2 : 3.4), cw - 8, 5.2, R.tinta);
            // gambar
            R.kartu(ctx, box.x + cw + g, y, cw, ch - lh - 3); s.gb(ctx, box.x + cw + g + 4, y + 4, cw - 8, ch - lh - 11, m);
            // kata
            R.kartu(ctx, box.x + 2 * (cw + g), y + ch - lh, cw, lh);
            R.label(ctx, s.v, o.bhs, box.x + 2 * (cw + g) + cw / 2, y + ch - lh + (typeof R.tb(s.v, o.bhs) === 'object' ? 1.2 : 3.4), cw - 8, 5.2, R.tinta);
          });
        }
      });
    }
    return out;
  }
  R.daftarkan({ id: 'kartu3', paket: PAKET, nama: T('Kartu Montessori 3 bagian', 'Montessori 3-part cards'), usia: '3-6', mode: 'warna', hal: 40,
    desk: T('Kartu kontrol, kartu gambar, dan kartu kata per tema: buah, hewan, alam, benda, bentuk, warna, perasaan. Ada versi mewarnai.', 'Control, picture and word cards by theme: fruit, animals, nature, objects, shapes, colors, feelings. Includes coloring versions.'), buat: kartu3 });

  /* ================= 3. PLAYDOUGH MAT ================= */
  function playdough(n, rng, bhs) {
    const mat = (judul, petunjuk, label, gambar) => ({ judul, petunjuk, label, nama: false, isi(ctx, box, o) { R.kotak(ctx, box.x, box.y, box.w, box.h, 8, o.tema.lembut, o.tema.utama, 0.6); gambar(ctx, box, o); } });
    const tebal = o => o.tema.utama;
    const jenis = [
      { b: 26, f: j => { const H = R.huruf[j % 26];
        return mat(T(`Huruf ${H}${H.toLowerCase()}`, `Letter ${H}${H.toLowerCase()}`), T('Gulung adonan menjadi ular, lalu bentuk hurufnya.', 'Roll the dough into snakes and make the letter.'), null, (ctx, box, o) => {
          const cy = box.y + box.h * 0.42; let uk = Math.min(box.h * 0.58, box.w * 0.5) / 0.72;
          ctx.save(); ctx.font = R.font(uk, 900); let w1 = ctx.measureText(H).width; ctx.font = R.font(uk * 0.85, 900); let w2 = ctx.measureText(H.toLowerCase()).width; ctx.restore();
          const muat = (box.w - 24) / (w1 + w2 + uk * 0.12); if (muat < 1) { uk *= muat; w1 *= muat; w2 *= muat; }
          const sela = uk * 0.12, x0 = box.x + (box.w - w1 - w2 - sela) / 2;
          R.hurufBesar(ctx, H, x0 + w1 / 2, cy, uk, '#FFFFFF', tebal(o), uk * 0.03);
          R.hurufBesar(ctx, H.toLowerCase(), x0 + w1 + sela + w2 / 2, cy + uk * 0.07, uk * 0.85, '#FFFFFF', tebal(o), uk * 0.03);
          const cari = R.item.filter(it => (o.bhs === 'en' ? it.en : it.id).toUpperCase().startsWith(H));
          const it = cari.length ? cari[j % cari.length] : null;
          if (it) { const s = Math.min(32, box.h * 0.18); R.gambarItem(ctx, it, box.x + box.w / 2 - s / 2, box.y + box.h - s - 16, s, s, 'warna'); R.label(ctx, R.itemLabel(it), o.bhs, box.x + box.w / 2, box.y + box.h - 14, 80, 5, o.tema.tua); }
        });
      } },
      { b: 11, f: j => { const v = j % 11;
        return mat(T(`Angka ${v}`, `Number ${v}`), T(`Bentuk angkanya, lalu buat ${v} bola adonan di lingkaran.`, `Make the number, then roll ${v} dough balls into the circles.`), null, (ctx, box, o) => {
          const uk = Math.min(box.h * 0.5, box.w * 0.55) / 0.72;
          R.hurufBesar(ctx, String(v), box.x + box.w / 2, box.y + box.h * 0.32, uk, '#FFFFFF', tebal(o), uk * 0.03);
          R.label(ctx, T(R.angkaKata.id[v], R.angkaKata.en[v]), o.bhs, box.x + box.w / 2, box.y + box.h * 0.6, 120, 7, o.tema.tua);
          const kol = Math.min(5, Math.max(1, v)), bar = Math.max(1, Math.ceil(v / 5)), r = Math.min(10, (box.w - 30) / 10 - 2);
          for (let i = 0; i < v; i++) { const k = i % 5, b = Math.floor(i / 5), dalam = Math.min(5, v - b * 5); R.bulat(ctx, box.x + box.w / 2 + (k - (dalam - 1) / 2) * (2 * r + 5), box.y + box.h * 0.78 + (b - (bar - 1) / 2) * (2 * r + 4), r, '#FFFFFF', tebal(o), 0.5, [1.4, 1]); }
          if (kol === 0) {}
        });
      } },
      { b: 12, f: j => { const b = R.bentuk[j % 12];
        return mat(T(`Bentuk ${b.id}`, `Shape: ${b.en}`), T('Isi bentuk dengan adonan, lalu buat yang kecil di sudut.', 'Fill the shape with dough, then make a small one in the corner.'), null, (ctx, box, o) => {
          const r = Math.min(box.w, box.h) * 0.3;
          R.gambarBentuk(ctx, b.k, box.x + box.w / 2, box.y + box.h * 0.45, r, '#FFFFFF', tebal(o), 1.4);
          R.gambarBentuk(ctx, b.k, box.x + box.w - 24, box.y + box.h - 24, 12, '#FFFFFF', tebal(o), 0.6, [1.4, 1]);
          R.label(ctx, T(b.id, b.en), o.bhs, box.x + box.w / 2, box.y + box.h * 0.82, 120, 8, o.tema.tua);
        });
      } },
      { b: 8, f: j => { const p = R.perasaan[j % 8];
        return mat(T(`Wajah ${p.id}`, `A ${p.en} face`), T('Buat mata, hidung, dan mulut dengan adonan.', 'Make the eyes, nose and mouth with dough.'), null, (ctx, box, o) => {
          const r = Math.min(box.w, box.h) * 0.34;
          R.bulat(ctx, box.x + box.w / 2, box.y + box.h * 0.45, r, '#FFFFFF', tebal(o), 1.4);
          R.wajah(ctx, p.k, box.x + 24, box.y + 24, 13, 'warna');
          R.label(ctx, T(p.id, p.en), o.bhs, box.x + box.w / 2, box.y + box.h * 0.86, 120, 8, o.tema.tua);
        });
      } }
    ];
    // urut: huruf, angka, bentuk, wajah, sesuai jatah
    return R.bagiHal(n, jenis);
  }
  R.daftarkan({ id: 'playdough', paket: PAKET, nama: T('Playdough mat', 'Playdough mats'), usia: '3-6', mode: 'warna', hal: 57,
    desk: T('Alas adonan untuk huruf A sampai Z, angka 0 sampai 10, 12 bentuk, dan wajah perasaan. Bisa dilaminasi.', 'Dough mats for letters A to Z, numbers 0 to 10, 12 shapes and feeling faces. Laminate and reuse.'), buat: playdough });

  /* ================= 4. GUNTING TEMPEL (hitam putih) ================= */
  // [bentuk, x, y, r, putar(radian)] dalam kotak 100 x 100
  const templat = {
    rumah: { nama: T('Rumah', 'House'), b: [['persegi', 50, 66, 22], ['segitiga', 50, 27, 26], ['persegipanjang', 50, 80, 8], ['lingkaran', 59, 58, 5]] },
    roket: { nama: T('Roket', 'Rocket'), b: [['oval', 50, 52, 28], ['segitiga', 50, 16, 12], ['segitiga', 31, 78, 10], ['segitiga', 69, 78, 10], ['lingkaran', 50, 46, 7]] },
    pohon: { nama: T('Pohon', 'Tree'), b: [['lingkaran', 50, 36, 30], ['persegipanjang', 50, 74, 10], ['lingkaran', 38, 30, 5], ['lingkaran', 62, 44, 5]] },
    kapal: { nama: T('Kapal', 'Boat'), b: [['trapesium', 50, 78, 30, Math.PI], ['segitiga', 54, 42, 20], ['persegipanjang', 30, 56, 6], ['lingkaran', 84, 16, 8]] },
    eskrim: { nama: T('Es krim', 'Ice cream'), b: [['segitiga', 50, 70, 22, Math.PI], ['lingkaran', 50, 38, 18], ['lingkaran', 50, 16, 7]] },
    kucing: { nama: T('Kucing', 'Cat'), b: [['oval', 50, 70, 22], ['lingkaran', 50, 32, 18], ['segitiga', 38, 15, 7], ['segitiga', 62, 15, 7]] },
    robot: { nama: T('Robot', 'Robot'), b: [['persegi', 50, 24, 14], ['persegipanjang', 50, 62, 20], ['lingkaran', 50, 58, 6], ['persegi', 22, 60, 6], ['persegi', 78, 60, 6]] }
  };
  const bentukPutar = (ctx, k, x, y, r, rot, isi, garis, tebal, putus) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); R.gambarBentuk(ctx, k, 0, 0, r, isi, garis, tebal, putus); ctx.restore(); };
  function gunting(n, rng) {
    const halPotong = (judul, petunjuk, atas, keping, s0) => ({ judul, petunjuk, nama: true, isi(ctx, box, o) {
      const ha = box.h * 0.6, yk = box.y + ha + 6, areaK = { x: box.x, y: yk + 4, w: box.w, h: box.y + box.h - yk - 4 };
      atas(ctx, { x: box.x, y: box.y, w: box.w, h: ha }, o);
      R.judulPotong(ctx, o, box.x, yk, box.w);
      const s = Math.min(s0 || 30, (areaK.h - 4) / 2);
      tataKartu(areaK, s, keping.length, 4).forEach((p, i) => { R.potong(ctx, p.x, p.y, s, s, 2); keping[i](ctx, p.x, p.y, s, o); });
    } });
    const jenis = [
      { b: 3, f: j => { const [k1, k2] = R.duaKategori(rng, 4), a = R.ambilItem(rng, 4, x => x.kat === k1), b = R.ambilItem(rng, 4, x => x.kat === k2);
        return halPotong(T('Pilah dan tempel', 'Sort and paste'), { id: `Gunting gambar, lalu tempel di kelompok ${R.namaKat[k1].id.toLowerCase()} atau ${R.namaKat[k2].id.toLowerCase()}.`, en: `Cut out the pictures and paste them under ${R.namaKat[k1].en.toLowerCase()} or ${R.namaKat[k2].en.toLowerCase()}.` },
          (ctx, a2, o) => { [k1, k2].forEach((k, i) => { const w = (a2.w - 6) / 2, x = a2.x + i * (w + 6); R.kotak(ctx, x, a2.y, w, a2.h, 4, null, '#5A6068', 0.5); R.kotak(ctx, x, a2.y, w, 14, 4, '#F1F2F3', '#5A6068', 0.5); R.label(ctx, R.namaKat[k], o.bhs, x + w / 2, a2.y + 2, w - 8, 5.4, R.tinta); }); },
          rng.kocok(a.concat(b)).map(x => (ctx, X, Y, s) => R.gambarItem(ctx, x, X + s * 0.1, Y + s * 0.1, s * 0.8, s * 0.8, 'garis')), 28);
      } },
      { b: 2, f: j => { const it = R.ambilItem(rng, 2), uk = [0.35, 0.55, 0.75, 0.95], kp = [];
        it.forEach(x => uk.forEach(u => kp.push({ x, u })));
        return halPotong(T('Urutkan ukurannya', 'Order by size'), T('Tempel dari yang paling kecil sampai paling besar.', 'Paste them from smallest to biggest.'),
          (ctx, a2, o) => { [0, 1].forEach(r => { const s = Math.min(30, (a2.h - 30) / 2), y = a2.y + 10 + r * (a2.h / 2); for (let i = 0; i < 4; i++) { const x = a2.x + (a2.w - 4 * s - 3 * 8) / 2 + i * (s + 8); R.kotak(ctx, x, y, s, s, 3, null, '#5A6068', 0.45); R.tengah(ctx, String(i + 1), x + s / 2, y - 4, 4.5, 800); } }); },
          rng.kocok(kp).map(k => (ctx, X, Y, s) => { const w = s * 0.9 * k.u; R.gambarItem(ctx, k.x, X + (s - w) / 2, Y + s - 1.5 - w, w, w, 'garis'); }), 28);
      } },
      { b: 3, f: j => { const kunci = Object.keys(templat)[j % Object.keys(templat).length], t = templat[kunci];
        const h = halPotong({ id: `Bangun ${t.nama.id.toLowerCase()}`, en: `Build a ${t.nama.en.toLowerCase()}` }, T('Gunting bentuknya, lalu tempel di garis putus-putus. Warnai sesukamu.', 'Cut out the shapes and paste them on the dashed lines. Color it any way you like.'),
          (ctx, a2, o) => { const s = Math.min(a2.w, a2.h) / 100, ox = a2.x + (a2.w - 100 * s) / 2, oy = a2.y; t.b.forEach(([k, x, y, r]) => R.gambarBentuk(ctx, k, ox + x * s, oy + y * s, r * s, null, '#5A6068', 0.5, [1.6, 1.1])); },
          [], 0);
        h.__bangun = t; return h;
      } },
      { b: 2, f: j => { const it = R.ambilItem(rng, 4);
        return halPotong(T('Lengkapi gambar', 'Complete the picture'), T('Gunting separuh gambar, lalu tempel di sebelah kanan pasangannya.', 'Cut out the halves and paste each one next to its other half.'),
          (ctx, a2, o) => { it.forEach((x, i) => { const s = Math.min(34, (a2.h - 12) / 2), kol = i % 2, bar = Math.floor(i / 2), X = a2.x + a2.w * (kol ? 0.62 : 0.12), Y = a2.y + 4 + bar * (s + 10); ctx.save(); ctx.beginPath(); ctx.rect(X, Y - 1, s / 2, s + 2); ctx.clip(); R.gambarItem(ctx, x, X, Y, s, s, 'garis'); ctx.restore(); R.kotak(ctx, X + s / 2, Y, s / 2, s, 1, null, '#9AA0A6', 0.35, [1.4, 1]); }); },
          rng.kocok(it).map(x => (ctx, X, Y, s) => { ctx.save(); ctx.beginPath(); ctx.rect(X + s * 0.25, Y, s * 0.5, s); ctx.clip(); R.gambarItem(ctx, x, X - s * 0.25 + s * 0.0, Y, s, s, 'garis'); ctx.restore(); }), 34);
      } }
    ];
    const hasil = R.bagiHal(n, jenis);
    // halaman bangun bentuk: keping bentuk dengan ukuran sama dengan templat
    hasil.forEach(h => { if (h && h.__bangun) { const t = h.__bangun; h.isi = function (ctx, box, o) {
      const ha = box.h * 0.58, yk = box.y + ha + 6, areaK = { x: box.x + 2, y: yk + 5, w: box.w - 4, h: box.y + box.h - yk - 5 };
      // susun keping dengan skala s; kecilkan s sampai muat di area potong
      const susun = s => { const pos = []; let x = areaK.x, y = areaK.y, tb = 0; for (const [k, , , r] of t.b) { const d = 2.1 * r * s; if (x + d > areaK.x + areaK.w) { x = areaK.x; y += tb + 4; tb = 0; } pos.push([x + d / 2, y + d / 2]); x += d + 5; tb = Math.max(tb, d); } return { pos, bawah: y + tb }; };
      let s = Math.min(box.w, ha) / 100, lay = susun(s);
      while (lay.bawah > areaK.y + areaK.h && s > 0.3) { s *= 0.94; lay = susun(s); }
      const ox = box.x + (box.w - 100 * s) / 2, oy = box.y + (ha - 100 * s) / 2;
      t.b.forEach(([k, x, y, r, rot]) => bentukPutar(ctx, k, ox + x * s, oy + y * s, r * s, rot, null, '#5A6068', 0.5, [1.6, 1.1]));
      R.judulPotong(ctx, o, box.x, yk, box.w);
      const geser = (areaK.x + areaK.w - Math.max(...lay.pos.map((p, i) => p[0] + 1.05 * t.b[i][3] * s))) / 2;
      t.b.forEach(([k, , , r, rot], i) => bentukPutar(ctx, k, lay.pos[i][0] + geser, lay.pos[i][1], r * s, rot, '#FFFFFF', '#3B4045', 0.5));
    }; } });
    return hasil;
  }
  R.daftarkan({ id: 'gunting', paket: PAKET, nama: T('Gunting dan tempel', 'Cut and paste'), usia: '3-6', mode: 'bw', hal: 40,
    desk: T('Latihan menggunting hitam putih: memilah, mengurutkan ukuran, membangun gambar dari bentuk, melengkapi separuh gambar.', 'Black-and-white scissor practice: sorting, ordering by size, building pictures from shapes, matching halves.'), buat: gunting });

  /* ================= 5. LOGIKA KECIL ================= */
  function logikaKecil(n, rng) {
    const jenis = [
      { b: 2, f: j => { const baris = [0, 1, 2, 3, 4].map(() => { const [a, b] = R.ambilItem(rng, 2), pos = rng.int(0, 3); return { a, b, pos }; });
        return { judul: T('Mana yang berbeda?', 'Which one is different?'), petunjuk: T('Lingkari gambar yang tidak sama dengan yang lain.', 'Circle the picture that is not like the others.'), adaKunci: true, label: `${j + 1}`,
          isi(ctx, box, o) { const rh = box.h / 5, s = Math.min(rh * 0.8, 34); baris.forEach((r, i) => { const y = box.y + i * rh + (rh - s) / 2; if (i) R.garis(ctx, box.x + 10, box.y + i * rh, box.x + box.w - 10, box.y + i * rh, '#E1E4E6', 0.3); for (let k = 0; k < 4; k++) { const x = box.x + (box.w - 4 * s) / 5 * (k + 1) + k * s; R.gambarItem(ctx, k === r.pos ? r.b : r.a, x, y, s, s, mItem(o)); if (k === r.pos) R.lingkariJawab(ctx, o, x + s / 2, y + s / 2, s * 0.62); } }); } };
      } },
      { b: 2, f: j => { const pola = [[0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 2]]; const baris = [0, 1, 2, 3].map(() => { const p = rng.pilih(pola), it = R.ambilItem(rng, 3); const benar = it[p[5 % p.length]]; const pil = rng.kocok([benar].concat(it.filter(x => x !== benar).slice(0, 1), R.ambilItem(rng, 1, x => !it.includes(x)))); return { p, it, benar, pil }; });
        return { judul: T('Apa selanjutnya?', 'What comes next?'), petunjuk: T('Lihat polanya. Lingkari gambar yang datang berikutnya.', 'Look at the pattern. Circle the picture that comes next.'), adaKunci: true, label: `${j + 1}`,
          isi(ctx, box, o) { const rh = box.h / 4, s = Math.min(rh * 0.42, 20); baris.forEach((r, i) => { const y = box.y + i * rh + 4; for (let k = 0; k < 5; k++) R.gambarItem(ctx, r.it[r.p[k % r.p.length]], box.x + 4 + k * (s + 4), y, s, s, mItem(o)); R.kotak(ctx, box.x + 4 + 5 * (s + 4), y, s, s, 3, null, '#9AA0A6', 0.4, [1.4, 1]); R.tengah(ctx, '?', box.x + 4 + 5 * (s + 4) + s / 2, y + s / 2, s * 0.6, 800, '#B5BBC0'); const yp = y + s + 6; r.pil.forEach((x, k) => { const X = box.x + box.w - 3 * (s + 10) + k * (s + 10); R.kotak(ctx, X - 2, yp - 2, s + 4, s + 4, 3, null, '#C9CDD1', 0.35); R.gambarItem(ctx, x, X, yp, s, s, mItem(o)); if (x === r.benar) R.lingkariJawab(ctx, o, X + s / 2, yp + s / 2, s * 0.72); }); if (i < 3) R.garis(ctx, box.x + 10, box.y + (i + 1) * rh - 2, box.x + box.w - 10, box.y + (i + 1) * rh - 2, '#E1E4E6', 0.3); }); } };
      } },
      { b: 2, f: j => { const it = R.ambilItem(rng, 6), kanan = rng.kocok(it.map((x, i) => i)), bayangan = j % 2 === 1;
        return { judul: bayangan ? T('Cocokkan dengan bayangannya', 'Match to the shadow') : T('Tarik garis ke gambar yang sama', 'Draw a line to the same picture'), petunjuk: bayangan ? T('Tarik garis dari gambar ke bayangan yang cocok.', 'Draw a line from each picture to its shadow.') : T('Tarik garis dari setiap gambar ke pasangannya.', 'Draw a line from each picture to its match.'), adaKunci: true, label: `${j + 1}`,
          isi(ctx, box, o) { const rh = box.h / 6, s = Math.min(rh * 0.8, 28), xl = box.x + 18, xr = box.x + box.w - 18 - s; it.forEach((x, i) => { const y = box.y + i * rh + (rh - s) / 2; R.gambarItem(ctx, x, xl, y, s, s, mItem(o)); R.bulat(ctx, xl + s + 5, y + s / 2, 1.4, R.tinta); const k = kanan.indexOf(i), y2 = box.y + k * rh + (rh - s) / 2; if (o.kunci) R.garis(ctx, xl + s + 5, y + s / 2, xr - 5, y2 + s / 2, R.merahKunci, 0.6); });
            kanan.forEach((idx, k) => { const y = box.y + k * rh + (rh - s) / 2; R.gambarItem(ctx, it[idx], xr, y, s, s, bayangan ? 'siluet' : mItem(o)); R.bulat(ctx, xr - 5, y + s / 2, 1.4, R.tinta); }); } };
      } },
      { b: 3, f: (j, tot) => { const uk = 5 + Math.round(j / Math.max(1, tot - 1) * 6), mz = R.labirin(uk, uk, rng), [a, b] = R.ambilItem(rng, 2);
        return { judul: T('Labirin', 'Maze'), petunjuk: T('Cari jalan dari gambar pertama ke gambar kedua.', 'Find the way from the first picture to the second.'), adaKunci: true, label: `${uk}x${uk}`,
          isi(ctx, box, o) { const s = Math.min(box.w - 36, box.h - 36); R.gambarLabirin(ctx, mz, box.x + (box.w - s) / 2, box.y + (box.h - s) / 2, s, s, { kunci: o.kunci, tebal: 0.9, gambarMulai: (c, x, y, w) => R.gambarItem(c, a, x, y, w, w, mItem(o)), gambarAkhir: (c, x, y, w) => R.gambarItem(c, b, x, y, w, w, mItem(o)) }); } };
      } },
      { b: 2, f: j => { const it = R.ambilItem(rng, 4), sd = R.sudoku(4, rng, 8 - Math.min(3, Math.floor(j / 2)));
        return { judul: T('Sudoku gambar', 'Picture sudoku'), petunjuk: T('Setiap baris, kolom, dan kotak besar punya keempat gambar. Gambar atau tempel yang kurang.', 'Each row, column and big box has all four pictures. Draw the missing ones.'), adaKunci: true, label: `${j + 1}`,
          isi(ctx, box, o) { const S = Math.min(box.w - 30, box.h - 50), x0 = box.x + (box.w - S) / 2, y0 = box.y + 4, u = S / 4;
            for (let i = 0; i <= 4; i++) { R.garis(ctx, x0 + i * u, y0, x0 + i * u, y0 + S, R.tinta, i % 2 === 0 ? 0.8 : 0.3); R.garis(ctx, x0, y0 + i * u, x0 + S, y0 + i * u, R.tinta, i % 2 === 0 ? 0.8 : 0.3); }
            sd.soal.forEach((v, i) => { const r = Math.floor(i / 4), c = i % 4, X = x0 + c * u + u * 0.15, Y = y0 + r * u + u * 0.15; if (v) R.gambarItem(ctx, it[v - 1], X, Y, u * 0.7, u * 0.7, mItem(o)); else if (o.kunci) { ctx.save(); ctx.globalAlpha = 0.45; R.gambarItem(ctx, it[sd.penuh[i] - 1], X, Y, u * 0.7, u * 0.7, mItem(o)); ctx.restore(); R.kotak(ctx, X - u * 0.1, Y - u * 0.1, u * 0.9, u * 0.9, 2, null, R.merahKunci, 0.5); } });
            const s = 18; it.forEach((x, i) => R.gambarItem(ctx, x, box.x + (box.w - 4 * s - 3 * 10) / 2 + i * (s + 10), y0 + S + 10, s, s, mItem(o))); } };
      } }
    ];
    return R.bagiHal(n, jenis);
  }
  R.daftarkan({ id: 'logika_kecil', paket: PAKET, nama: T('Teka-teki logika kecil', 'Little logic puzzles'), usia: '3-6', mode: 'garis', hal: 40,
    desk: T('Mana yang berbeda, apa selanjutnya, cocokkan bayangan, labirin bertingkat, dan sudoku gambar. Dengan kunci jawaban.', 'Odd one out, what comes next, shadow matching, graded mazes and picture sudoku. With answer keys.'), buat: logikaKecil });

  /* ================= 6. FONIK BERTAHAP ================= */
  function halSukuKata(baris, rng) {
    const [kons, kataStr] = baris, K = kons.trim().toLowerCase(), kata = kataStr.split(',').map(s => s.trim()).filter(Boolean);
    const suku = ['a', 'i', 'u', 'e', 'o'].map(v => K + v);
    return [{ bhs: 'id', judul: `Suku kata ${K.toUpperCase()}${K}`, petunjuk: 'Baca keras-keras, lalu tebalkan suku katanya.', label: K.toUpperCase(),
      isi(ctx, box, o) {
        const rh = (box.h - 40) / 5;
        suku.forEach((s, i) => { const y = box.y + i * rh, uk = R.ukDariKapital(rh * 0.42);
          R.kotak(ctx, box.x, y + 2, 26, rh - 4, 4, o.tema.muda); R.tengah(ctx, s, box.x + 13, y + rh / 2, Math.min(12, uk), 900, o.tema.tua);
          const g = R.garisTulis(ctx, box.x + 32, y + rh * 0.18, box.w - 32, rh * 0.68);
          const ukJ = R.ukDariKapital(g.dasar - g.atas) * 0.98; ctx.save(); ctx.font = R.font(ukJ, 700); const lw = ctx.measureText(s + '  ').width; ctx.restore();
          for (let x = box.x + 36, m = 0; x + lw < box.x + box.w && m < 5; x += lw, m++) R.jiplak(ctx, s, x, g.dasar, ukJ);
        });
        const y = box.y + box.h - 34; R.kotak(ctx, box.x, y, box.w, 34, 5, o.tema.lembut);
        R.tulis(ctx, 'Baca:', box.x + 5, y + 4, { uk: 4, berat: 800, warna: o.tema.tua });
        const tampil = kata.slice(0, 6).map(k => R.sukuKata(k).join(' - '));
        tampil.forEach((t, i) => R.tulis(ctx, t, box.x + 8 + (i % 3) * (box.w / 3), y + 11 + Math.floor(i / 3) * 10, { uk: 5.2, berat: 700 }));
      } },
    { bhs: 'id', judul: `Kata dengan ${K.toUpperCase()}`, petunjuk: 'Baca kata, pisahkan suku katanya, lalu tulis ulang.', label: K.toUpperCase(),
      isi(ctx, box, o) {
        const daftar = kata.slice(0, 5), rh = box.h / daftar.length;
        daftar.forEach((k, i) => { const y = box.y + i * rh, s = Math.min(rh - 6, 30), it = R.cariItem(k, 'id');
          R.kotak(ctx, box.x, y + 3, s, s, 4, it ? '#FFFFFF' : o.tema.lembut, '#C9CDD1', 0.35);
          if (it) R.gambarItem(ctx, it, box.x + 3, y + 6, s - 6, s - 6, 'garis'); else R.tengah(ctx, k.charAt(0).toUpperCase(), box.x + s / 2, y + 3 + s / 2, s * 0.5, 900, o.tema.utama);
          const sk = R.sukuKata(k); let x = box.x + s + 6;
          sk.forEach(p => { ctx.save(); ctx.font = R.font(5.5, 800); const w = ctx.measureText(p).width + 6; ctx.restore(); R.kotak(ctx, x, y + 4, w, 9, 2.5, o.tema.muda); R.tengah(ctx, p, x + w / 2, y + 8.5, 5.5, 800, o.tema.tua); x += w + 2; });
          const g = R.garisTulis(ctx, box.x + s + 6, y + 15, box.w - s - 6, Math.min(16, rh - 18));
          R.jiplak(ctx, k, box.x + s + 9, g.dasar, R.ukDariKapital(g.dasar - g.atas) * 0.98);
        });
      } }];
  }
  function halKalimat(kal, bhs, j) {
    return { bhs, judul: bhs === 'en' ? 'Read and trace' : 'Baca dan tebalkan', petunjuk: bhs === 'en' ? 'Read each sentence, then trace it.' : 'Baca kalimatnya, lalu tebalkan hurufnya.', label: R.lbl(bhs, `Kalimat ${j + 1}`, `Sentences ${j + 1}`),
      isi(ctx, box, o) { const rh = box.h / kal.length; kal.forEach((k, i) => { const y = box.y + i * rh; R.tulis(ctx, k, box.x + 2, y + 2, { uk: 5.4, berat: 800, warna: o.tema.tua, lebar: box.w - 4 });
        const g = R.garisTulis(ctx, box.x, y + 12, box.w, Math.min(16, rh - 16)); const uk = R.pas(ctx, k, box.w - 8, R.ukDariKapital(g.dasar - g.atas) * 0.98, 700); R.jiplak(ctx, k, box.x + 3, g.dasar, uk); }); } };
  }
  function halHurufEn(baris) {
    const [L0, bunyi, kataStr] = baris, H = L0.trim().toLowerCase(), kata = (kataStr || '').split(',').map(s => s.trim()).filter(Boolean);
    return { bhs: 'en', judul: `Letter ${H.toUpperCase()}${H}`, petunjuk: `Say the sound ${bunyi || ''}. Trace the letters, then read the words.`, label: H.toUpperCase(), adaKunci: true,
      isi(ctx, box, o) {
        const top = 54; R.kotak(ctx, box.x, box.y, 44, 44, 6, o.tema.muda); R.tengah(ctx, H.toUpperCase() + H, box.x + 22, box.y + 22, 20, 900, o.tema.tua);
        [H.toUpperCase(), H].forEach((h, r) => { const g = R.garisTulis(ctx, box.x + 50, box.y + 2 + r * 22, box.w - 50, 18); const uk = R.ukDariKapital(g.dasar - g.atas) * 0.98; ctx.save(); ctx.font = R.font(uk, 700); const lw = ctx.measureText(h + '   ').width; ctx.restore(); for (let x = box.x + 54; x + lw < box.x + box.w; x += lw) R.jiplak(ctx, h, x, g.dasar, uk); });
        const bawah = 44, daftar = kata.slice(0, 6), kol = 3, cw = box.w / kol, ch = Math.min(56, (box.h - top - bawah) / 2);
        // lingkari gambar yang berawalan huruf ini
        const yb = box.y + box.h - bawah + 4; R.kotak(ctx, box.x, yb, box.w, bawah - 4, 5, o.tema.lembut);
        R.tulis(ctx, `Circle the pictures that begin with ${H}.`, box.x + 4, yb + 3, { uk: 3.8, berat: 800, warna: o.tema.tua });
        const ya = R.item.filter(it => it.en.charAt(0) === H), tidak = R.item.filter(it => it.en.charAt(0) !== H);
        const r2 = R.rng(H.charCodeAt(0) * 31), pil = r2.kocok(r2.kocok(ya).slice(0, 2).concat(r2.kocok(tidak).slice(0, 5 - Math.min(2, ya.length))));
        pil.forEach((it, i) => { const s = 19, x = box.x + 6 + i * ((box.w - 12) / 5) + ((box.w - 12) / 5 - s) / 2, y = yb + 13; R.gambarItem(ctx, it, x, y, s, s, 'garis'); if (it.en.charAt(0) === H) R.lingkariJawab(ctx, o, x + s / 2, y + s / 2, s * 0.6); });
        daftar.forEach((k, i) => { const x = box.x + (i % kol) * cw, y = box.y + top + Math.floor(i / kol) * ch, it = R.cariItem(k, 'en'), s = ch - 26;
          R.kotak(ctx, x + 3, y + 2, cw - 6, ch - 4, 5, null, '#D5D9DC', 0.35);
          if (it) R.gambarItem(ctx, it, x + cw / 2 - s / 2, y + 5, s, s, 'garis'); else R.tengah(ctx, k.charAt(0).toUpperCase() + k.charAt(0), x + cw / 2, y + 5 + s / 2, s * 0.5, 900, o.tema.utama);
          const g = R.garisTulis(ctx, x + 7, y + ch - 20, cw - 14, 14); R.jiplak(ctx, k, x + cw / 2, g.dasar, R.pas(ctx, k, cw - 18, R.ukDariKapital(g.dasar - g.atas), 700), null, 'center');
        });
      } };
  }
  function halKeluarga(baris) {
    const [akhir, kataStr] = baris, kata = kataStr.split(',').map(s => s.trim()).filter(Boolean);
    return { bhs: 'en', judul: `Word family: -${akhir}`, petunjuk: 'Read each word. Write the first letter, then trace the word.', label: `-${akhir}`, adaKunci: true,
      isi(ctx, box, o) { const d = kata.slice(0, 6), rh = box.h / d.length;
        d.forEach((k, i) => { const y = box.y + i * rh, s = Math.min(rh - 6, 26), it = R.cariItem(k, 'en');
          if (it) R.gambarItem(ctx, it, box.x, y + 3, s, s, 'garis'); else R.kotak(ctx, box.x, y + 3, s, s, 4, o.tema.lembut);
          R.kotak(ctx, box.x + s + 6, y + 4, 12, 13, 2, null, o.tema.utama, 0.5); R.jawab(ctx, o, k.charAt(0), box.x + s + 12, y + 10.5, 6.5);
          R.tengah(ctx, k.slice(1), box.x + s + 18 + 9, y + 10.5, 6.5, 800, o.tema.tua);
          const g = R.garisTulis(ctx, box.x + s + 50, y + 3, box.w - s - 50, Math.min(16, rh - 6)); R.jiplak(ctx, k, box.x + s + 54, g.dasar, R.ukDariKapital(g.dasar - g.atas) * 0.98);
        }); } };
  }
  function fonik(n, rng, bhs) {
    const id = [], en = [];
    if (bhs !== 'en') {
      id.push({ bhs: 'id', judul: 'Huruf vokal a i u e o', petunjuk: 'Sebut bunyi tiap huruf vokal, lalu tebalkan.', label: 'Vokal', isi(ctx, box, o) { const v = ['a', 'i', 'u', 'e', 'o'], rh = box.h / 5; v.forEach((h, i) => { const y = box.y + i * rh; R.kotak(ctx, box.x, y + 2, 26, rh - 4, 4, o.tema.muda); R.tengah(ctx, h.toUpperCase() + h, box.x + 13, y + rh / 2, 10, 900, o.tema.tua); const g = R.garisTulis(ctx, box.x + 32, y + rh * 0.18, box.w - 32, rh * 0.68); const uk = R.ukDariKapital(g.dasar - g.atas) * 0.98; ctx.save(); ctx.font = R.font(uk, 700); const lw = ctx.measureText(h.toUpperCase() + h + '   ').width; ctx.restore(); for (let x = box.x + 36; x + lw < box.x + box.w; x += lw) R.jiplak(ctx, h.toUpperCase() + h, x, g.dasar, uk); }); } });
      R.kolom('fonik_id').forEach(b => id.push(...halSukuKata(b, rng)));
      const kal = R.baris('kalimat_id'); for (let i = 0; i < kal.length; i += 4) id.push(halKalimat(kal.slice(i, i + 4), 'id', i / 4));
    }
    if (bhs !== 'id') {
      R.kolom('fonik_en').forEach(b => en.push(halHurufEn(b)));
      R.kolom('keluarga_kata_en').forEach(b => en.push(halKeluarga(b)));
      const kal = R.baris('kalimat_en'); for (let i = 0; i < kal.length; i += 4) en.push(halKalimat(kal.slice(i, i + 4), 'en', i / 4));
    }
    const potong = (arr, m) => arr.length >= m ? arr.slice(0, m) : arr.concat(R.ulangi(arr, m - arr.length));
    if (bhs === 'dwi') { const a = Math.ceil(n / 2); return potong(id, a).concat(potong(en, n - a)); }
    return potong(bhs === 'en' ? en : id, n);
  }
  R.daftarkan({ id: 'fonik', paket: PAKET, nama: T('Fonik bertahap', 'Step-by-step phonics'), usia: '4-7', mode: 'garis', hal: 40, bahasaKhusus: true,
    desk: T('Versi Indonesia: vokal, suku kata tiap konsonan, kata, dan kalimat. Versi Inggris: huruf a sampai z, keluarga kata, kalimat.', 'Indonesian version: vowels, syllables for each consonant, words and sentences. English version: letters a to z, word families, sentences.'), buat: fonik });

  /* ================= 7. HITUNG HARIAN ================= */
  function hitungHarian(n, rng) {
    const out = [];
    for (let d = 0; d < n; d++) {
      const t = n > 1 ? d / (n - 1) : 0, maks = t < 0.25 ? 5 : t < 0.5 ? 10 : t < 0.75 ? 10 : 20, gambar = t < 0.5, kurang = t >= 0.5;
      const target = 1 + d % (maks === 5 ? 5 : 10);
      const hitung = [0, 1, 2].map(() => ({ it: R.ambilItem(rng, 1)[0], v: rng.int(1, Math.min(maks, 10)) }));
      const soal = [0, 1, 2, 3, 4, 5].map(() => { const minus = kurang && rng() < 0.5; let a = rng.int(1, maks - 1), b = rng.int(1, Math.max(1, maks - a)); if (minus) { a = rng.int(2, maks); b = rng.int(1, a - 1); } return { a, b, op: minus ? '-' : '+', h: minus ? a - b : a + b, it: R.ambilItem(rng, 1)[0] }; });
      const banding = [0, 1].map(() => { let a = rng.int(1, maks), b = rng.int(1, maks); if (a === b) b = a === maks ? a - 1 : a + 1; return { a, b }; });
      out.push({ judul: { id: `Hitung harian: hari ${d + 1}`, en: `Daily math: day ${d + 1}` }, label: maks <= 5 ? '1-5' : maks <= 10 ? '1-10' : '1-20', adaKunci: true,
        isi(ctx, box, o) {
          const sek = (y, h, judul) => { R.kotak(ctx, box.x, y, box.w, h, 5, null, '#D5D9DC', 0.35); R.kotak(ctx, box.x + 4, y - 3, 3, 6, 1.5, o.tema.utama); R.tulis(ctx, judul, box.x + 9, y - 2.6, { uk: 3.6, berat: 800, warna: o.tema.tua, ukEn: 3 }); };
          const H = box.h, y1 = box.y + 3, h1 = H * 0.24, y2 = y1 + h1 + 7, h2 = H * 0.15, y3 = y2 + h2 + 7, h3 = H * 0.32, y4 = y3 + h3 + 7, h4 = box.y + H - y4;
          const datar = v => R.datar(v, o.bhs);
          // 1 hitung
          sek(y1, h1, datar(T('Hitung dan tulis angkanya', 'Count and write the number')));
          hitung.forEach((h, i) => { const w = (box.w - 16) / 3, x = box.x + 4 + i * (w + 4); R.gambarBanyak(ctx, h.it, h.v, x + 2, y1 + 5, w - 4, h1 - 22, mItem(o)); R.kotak(ctx, x + w / 2 - 8, y1 + h1 - 14, 16, 11, 2.5, null, '#9AA0A6', 0.4); R.jawab(ctx, o, h.v, x + w / 2, y1 + h1 - 8.5, 6); });
          // 2 tulis angka
          sek(y2, h2, datar({ id: `Tebalkan angka ${target}`, en: `Trace the number ${target}` }));
          const g = R.garisTulis(ctx, box.x + 6, y2 + 5, box.w - 12, h2 - 9), uk = R.ukDariKapital(g.dasar - g.atas);
          R.tengah(ctx, String(target), box.x + 14, (g.atas + g.dasar) / 2, uk, 800, o.tema.tua);
          ctx.save(); ctx.font = R.font(uk, 700); const lebarA = ctx.measureText(String(target)).width; ctx.restore();
          const muatA = Math.max(1, Math.floor((box.w - 36) / (lebarA * 1.45))); for (let i = 0; i < muatA; i++) R.jiplak(ctx, String(target), box.x + 28 + i * ((box.w - 36) / muatA), g.dasar, uk);
          // 3 operasi
          sek(y3, h3, datar(gambar ? T('Hitung gambarnya', 'Add the pictures') : T('Selesaikan', 'Solve')));
          const nBar = gambar ? 2 : 3;
          soal.slice(0, nBar * 2).forEach((s, i) => { const w = (box.w - 12) / 2, x = box.x + 4 + (i % 2) * (w + 4), y = y3 + 5 + Math.floor(i / 2) * ((h3 - 8) / nBar), hh = (h3 - 8) / nBar - 4;
            if (gambar && s.op === '+' && s.a + s.b <= 10) { const s1 = Math.min(hh * 0.45, 9, (w - 14) / 10 - 1); for (let k = 0; k < s.a; k++) R.gambarItem(ctx, s.it, x + 2 + (k % 5) * (s1 + 1), y + 2 + Math.floor(k / 5) * (s1 + 1), s1, s1, mItem(o)); R.tengah(ctx, '+', x + 5 * (s1 + 1) + 5, y + s1, 6, 800); for (let k = 0; k < s.b; k++) R.gambarItem(ctx, s.it, x + 5 * (s1 + 1) + 10 + (k % 5) * (s1 + 1), y + 2 + Math.floor(k / 5) * (s1 + 1), s1, s1, mItem(o)); }
            const ty = y + hh - 6; R.tulis(ctx, `${s.a} ${s.op} ${s.b} =`, x + 4, ty - 3.5, { uk: 7, berat: 800 }); ctx.save(); ctx.font = R.font(7, 800); const tw = ctx.measureText(`${s.a} ${s.op} ${s.b} =`).width; ctx.restore();
            R.kotak(ctx, x + 8 + tw, ty - 5, 14, 11, 2.5, null, '#9AA0A6', 0.4); R.jawab(ctx, o, s.h, x + 15 + tw, ty + 0.5, 6.5); });
          // 4 bandingkan
          sek(y4, h4, datar(T('Lingkari angka yang lebih besar', 'Circle the bigger number')));
          banding.forEach((b, i) => { const cx = box.x + box.w * (i ? 0.72 : 0.28), cy = y4 + h4 / 2 + 1; [b.a, b.b].forEach((v, k) => { const x = cx + (k ? 14 : -14); R.tengah(ctx, v, x, cy, Math.min(12, h4 * 0.5), 900, R.tinta); if (v === Math.max(b.a, b.b)) R.lingkariJawab(ctx, o, x, cy, Math.min(9, h4 * 0.4)); }); });
        } });
    }
    return out;
  }
  R.daftarkan({ id: 'hitung_harian', paket: PAKET, nama: T('Latihan hitung harian', 'Daily counting drills'), usia: '4-7', mode: 'garis', hal: 40,
    desk: T('Satu halaman sehari: menghitung, menulis angka, menjumlah dan mengurang, membandingkan. Naik bertahap sampai 20, dengan kunci.', 'One page a day: counting, number writing, adding and subtracting, comparing. Builds up to 20, with answer keys.'), buat: hitungHarian });

  /* ================= 8. PAPAN PAGI ================= */
  const cuaca = [{ v: T('cerah', 'sunny'), ik: ['matahari'] }, { v: T('berawan', 'cloudy'), ik: ['awan'] }, { v: T('hujan', 'rainy'), ik: ['awan', 'tetes'] }, { v: T('berangin', 'windy'), ik: ['layang'] }, { v: T('pelangi', 'rainbow'), ik: ['pelangi'] }, { v: T('malam', 'night'), ik: ['bulan', 'bintang'] }];
  const kegiatan = [['bangun pagi', 'wake up', 'matahari'], ['mandi', 'take a bath', 'tetes'], ['sarapan', 'breakfast', 'cangkir'], ['sekolah', 'school', 'tas'], ['membaca', 'reading', 'buku'], ['menggambar', 'drawing', 'pensil'], ['bermain', 'play time', 'bola'], ['makan siang', 'lunch', 'telur'], ['tidur siang', 'nap', 'bulan'], ['berkebun', 'gardening', 'bunga'], ['beres-beres', 'tidy up', 'rumah'], ['jalan-jalan', 'go outside', 'pohon'], ['berpakaian', 'get dressed', 'kaus'], ['pakai sepatu', 'shoes on', 'sepatu'], ['minum air', 'drink water', 'gelas'], ['tidur malam', 'bedtime', 'bintang']];
  function gambarCuaca(ctx, c, x, y, s, m) { if (c.ik.length === 1) R.gambarIkonKode(ctx, c.ik[0], x, y, s, s, { mode: m }); else { R.gambarIkonKode(ctx, c.ik[0], x, y, s * 0.8, s * 0.8, { mode: m }); R.gambarIkonKode(ctx, c.ik[1], x + s * 0.45, y + s * 0.45, s * 0.55, s * 0.55, { mode: m }); } }
  function papanPagi(n, rng) {
    const KW = 58, KH = 16, KS = 32; // ukuran kartu kata dan kartu persegi (mm)
    const slot = (ctx, x, y, w, h, o) => R.kotak(ctx, x, y, w, h, 3, '#FFFFFF', o.tema.utama, 0.5, [1.4, 1]);
    const halKartu = (judul, list, w, h, gb) => ({ judul, petunjuk: T('Gunting kartu, laminasi bila mau, lalu tempel dengan perekat.', 'Cut out the cards, laminate if you like, and attach with velcro.'), nama: false,
      isi(ctx, box, o) { tataKartu(box, w, list.length, 4).length; const kol = Math.max(1, Math.floor((box.w + 4) / (w + 4))), x0 = box.x + (box.w - (kol * w + (kol - 1) * 4)) / 2;
        list.forEach((v, i) => { const x = x0 + (i % kol) * (w + 4), y = box.y + Math.floor(i / kol) * (h + 4); R.kartu(ctx, x, y, w, h, i % 2 ? '#FFFFFF' : o.tema.lembut); gb(ctx, v, x, y, w, h, o); }); } });
    const halUtama = { judul: T('Papan pagiku', 'My morning board'), nama: false, isi(ctx, box, o) {
      const baris = (y, judul, isiSlot) => { R.tulis(ctx, judul, box.x + 4, y, { uk: 5, berat: 800, warna: o.tema.tua, ukEn: 3.6 }); isiSlot(y); };
      const dw = o.bhs === 'dwi', lompat = dw ? 22 : 18;
      let y = box.y + 2;
      baris(y, R.tb(T('Hari ini hari', 'Today is'), o.bhs), yy => slot(ctx, box.x + box.w - KW - 8, yy - 2, KW, KH, o)); y += lompat + 2;
      baris(y, R.tb(T('Tanggal', 'Date'), o.bhs), yy => slot(ctx, box.x + box.w - KS - 8, yy - 2, KS, KS * 0.6, o)); y += lompat + 2;
      baris(y, R.tb(T('Bulan', 'Month'), o.bhs), yy => slot(ctx, box.x + box.w - KW - 8, yy - 2, KW, KH, o)); y += lompat + 2;
      baris(y, R.tb(T('Tahun', 'Year'), o.bhs), yy => R.garis(ctx, box.x + box.w - KW - 8, yy + 10, box.x + box.w - 8, yy + 10, '#9AA0A6', 0.4)); y += lompat + 4;
      const w2 = (box.w - 8) / 2;
      [[T('Cuaca', 'Weather'), 0], [T('Perasaanku', 'I feel'), 1]].forEach(([t, k]) => { const x = box.x + k * (w2 + 8); R.kotak(ctx, x, y, w2, KS + 20, 5, o.tema.lembut); R.tulis(ctx, R.tb(t, o.bhs), x + 4, y + 3, { uk: 4.6, berat: 800, warna: o.tema.tua, ukEn: 3.4 }); slot(ctx, x + w2 / 2 - KS / 2, y + 14, KS, KS, o); });
      y += KS + 28;
      R.tulis(ctx, R.tb(T('Kegiatan hari ini', 'Today we will'), o.bhs), box.x + 4, y, { uk: 5, berat: 800, warna: o.tema.tua, ukEn: 3.6 }); y += dw ? 12 : 9;
      for (let i = 0; i < 4; i++) { const x = box.x + (box.w - 4 * KS - 3 * 6) / 2 + i * (KS + 6); slot(ctx, x, y, KS, KS, o); R.tengah(ctx, String(i + 1), x + 4, y + 4, 3.4, 800, o.tema.utama); }
    } };
    const kal = b => ({ judul: { id: `Kalender ${R.namaBulan.id[b]}`, en: `${R.namaBulan.en[b]} calendar` }, petunjuk: T('Tulis tanggalnya. Beri tanda pada hari istimewa.', 'Write in the dates. Mark the special days.'), nama: false, label: String(b + 1),
      isi(ctx, box, o) { const cw = box.w / 7, rh = (box.h - 12) / 6; for (let k = 0; k < 7; k++) { R.kotak(ctx, box.x + k * cw + 0.5, box.y, cw - 1, 10, 2.5, k >= 5 ? o.tema.aksen2 : o.tema.utama); const t = R.tb(R.hariK(k), o.bhs); R.tengah(ctx, (typeof t === 'object' ? t.id : t).slice(0, 3), box.x + k * cw + cw / 2, box.y + 5, 3.8, 800, '#FFFFFF'); }
        for (let r = 0; r < 6; r++) for (let k = 0; k < 7; k++) R.kotak(ctx, box.x + k * cw + 0.5, box.y + 12 + r * rh, cw - 1, rh - 1, 2, r % 2 ? '#FFFFFF' : o.tema.lembut, '#D5D9DC', 0.3); } });
    const jurnal = j => ({ judul: T('Jurnal pagi', 'Morning journal'), label: `${j + 1}`, isi(ctx, box, o) {
      let y = box.y; const isian = (t) => { R.tulis(ctx, R.datar(t, o.bhs), box.x, y + 1, { uk: 4.4, berat: 800, warna: o.tema.tua }); R.garis(ctx, box.x + 60, y + 6, box.x + box.w, y + 6, '#9AA0A6', 0.35); y += 12; };
      isian(T('Hari ini hari', 'Today is')); isian(T('Tanggal', 'Date'));
      R.tulis(ctx, R.datar(T('Lingkari cuacanya', 'Circle the weather'), o.bhs), box.x, y + 1, { uk: 4.4, berat: 800, warna: o.tema.tua }); y += 8;
      cuaca.forEach((c, i) => gambarCuaca(ctx, c, box.x + 4 + i * (box.w / 6), y, 20, 'garis')); y += 26;
      R.tulis(ctx, R.datar(T('Lingkari perasaanmu', 'Circle how you feel'), o.bhs), box.x, y + 1, { uk: 4.4, berat: 800, warna: o.tema.tua }); y += 8;
      R.perasaan.slice(0, 6).forEach((p, i) => R.wajah(ctx, p.k, box.x + 14 + i * (box.w / 6), y + 10, 9, 'garis')); y += 26;
      const ajak = [['Gambar apa yang ingin kamu lakukan hari ini', 'Draw what you want to do today'], ['Gambar makanan kesukaanmu', 'Draw your favourite food'], ['Gambar orang yang kamu sayangi', 'Draw someone you love'], ['Gambar mainan favoritmu', 'Draw your favourite toy'], ['Gambar hewan yang ingin kamu lihat', 'Draw an animal you want to see'], ['Gambar tempat yang ingin kamu kunjungi', 'Draw a place you want to visit'], ['Gambar sesuatu yang membuatmu senang', 'Draw something that makes you happy'], ['Gambar dirimu hari ini', 'Draw yourself today'], ['Gambar cuaca di luar jendela', 'Draw the weather outside your window'], ['Gambar sarapanmu pagi ini', 'Draw your breakfast this morning'], ['Gambar sesuatu yang berwarna merah', 'Draw something red'], ['Gambar sesuatu yang bisa terbang', 'Draw something that can fly'], ['Gambar bajumu hari ini', 'Draw your clothes today'], ['Gambar rumah impianmu', 'Draw your dream house'], ['Gambar temanmu', 'Draw your friend'], ['Gambar sesuatu yang kamu pelajari kemarin', 'Draw something you learned yesterday'], ['Gambar buah yang kamu suka', 'Draw a fruit you like'], ['Gambar kendaraan yang ingin kamu naiki', 'Draw a vehicle you want to ride'], ['Gambar permainan yang ingin kamu mainkan', 'Draw a game you want to play'], ['Gambar sesuatu yang bulat', 'Draw something round'], ['Gambar bunga di taman', 'Draw a flower in the garden'], ['Gambar langit malam', 'Draw the night sky'], ['Gambar hadiah untuk seseorang', 'Draw a gift for someone'], ['Gambar cara kamu membantu hari ini', 'Draw how you will help today']][j % 24];
      R.tulis(ctx, R.datar(T(ajak[0], ajak[1]), o.bhs), box.x, y + 1, { uk: 4.4, berat: 800, warna: o.tema.tua }); y += 9;
      R.kotak(ctx, box.x, y, box.w, box.y + box.h - y, 5, null, '#C9CDD1', 0.4);
    } });
    const tetap = [halUtama,
      { judul: T('Rutinitas mingguan', 'Weekly routine'), petunjuk: T('Tempel kartu kegiatan atau beri centang setiap selesai.', 'Stick activity cards or tick each one when done.'), nama: false, isi(ctx, box, o) { const cw = (box.w - 30) / 7, rh = (box.h - 12) / 6; for (let k = 0; k < 7; k++) { R.kotak(ctx, box.x + 30 + k * cw + 0.5, box.y, cw - 1, 10, 2.5, o.tema.utama); const t = R.tb(R.hariK(k), o.bhs); R.tengah(ctx, (typeof t === 'object' ? t.id : t).slice(0, 3), box.x + 30 + k * cw + cw / 2, box.y + 5, 3.6, 800, '#FFFFFF'); }
        for (let r = 0; r < 6; r++) { const kg = kegiatan[[0, 2, 4, 6, 10, 15][r]]; R.gambarIkonKode(ctx, kg[2], box.x + 2, box.y + 12 + r * rh + rh * 0.12, 14, 14, { mode: 'warna' }); R.label(ctx, T(kg[0], kg[1]), o.bhs, box.x + 9, box.y + 12 + r * rh + rh * 0.12 + 15, 28, 3, R.tinta); for (let k = 0; k < 7; k++) R.kotak(ctx, box.x + 30 + k * cw + 0.5, box.y + 12 + r * rh, cw - 1, rh - 1, 2, r % 2 ? '#FFFFFF' : o.tema.lembut, '#D5D9DC', 0.3); } } },
      halKartu(T('Kartu hari dan bulan', 'Day and month cards'), Array.from({ length: 7 }, (_, i) => R.hariK(i)).concat(Array.from({ length: 12 }, (_, i) => R.bulanK(i))), KW, KH, (ctx, v, x, y, w, h, o) => R.label(ctx, v, o.bhs, x + w / 2, y + (o.bhs === 'dwi' ? 2 : 4.2), w - 6, 6, o.tema.tua)),
      halKartu(T('Kartu tanggal', 'Date cards'), Array.from({ length: 31 }, (_, i) => i + 1), KS * 0.8, KS * 0.6, (ctx, v, x, y, w, h, o) => R.tengah(ctx, v, x + w / 2, y + h / 2, 9, 900, o.tema.tua)),
      halKartu(T('Kartu cuaca, perasaan, dan kegiatan', 'Weather, feeling and activity cards'), cuaca.map(c => ({ c })).concat(R.perasaan.map(p => ({ p })), kegiatan.map(k => ({ k }))), KS, KS, (ctx, v, x, y, w, h, o) => {
        if (v.c) gambarCuaca(ctx, v.c, x + w * 0.2, y + 2, w * 0.6, 'warna'); else if (v.p) R.wajah(ctx, v.p.k, x + w / 2, y + w * 0.36, w * 0.28, 'warna'); else R.gambarIkonKode(ctx, v.k[2], x + w * 0.22, y + 2, w * 0.56, w * 0.56, { mode: 'warna' });
        R.label(ctx, v.c ? v.c.v : v.p ? T(v.p.id, v.p.en) : T(v.k[0], v.k[1]), o.bhs, x + w / 2, y + h * 0.68, w - 4, 3.6, R.tinta); })
    ];
    const out = tetap.slice(0, n);
    for (let b = 0; out.length < n && b < 12; b++) out.push(kal(b));
    for (let j = 0; out.length < n; j++) out.push(jurnal(j));
    return out;
  }
  R.daftarkan({ id: 'papan_pagi', paket: PAKET, nama: T('Papan pagi', 'Morning board'), usia: '3-7', mode: 'warna', hal: 40,
    desk: T('Papan kalender harian dengan kartu hari, bulan, tanggal, cuaca, perasaan, dan kegiatan, ditambah 12 kalender bulanan dan jurnal pagi.', 'A daily calendar board with day, month, date, weather, feeling and activity cards, plus 12 monthly calendars and morning journals.'), buat: papanPagi });

  /* ================= 9. KARTU GAME KELUARGA ================= */
  function kartuGame(n, rng, bhs) {
    const kecil = (o, v) => R.tb(v, o.bhs);
    const belakang = { judul: T('Sisi belakang kartu', 'Card backs'), petunjuk: T('Cetak bolak-balik di belakang halaman kartu bila mau.', 'Print on the back of the card pages if you like.'), nama: false, isi(ctx, box, o) { R.sel(box, 4, 4, 4).forEach(c => { R.kotak(ctx, c.x, c.y, c.w, c.h, 3, o.tema.utama); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) R.bulat(ctx, c.x + c.w * (k + 0.5) / 4, c.y + c.h * (i + 0.5) / 4, 1.4, o.tema.muda); R.bulat(ctx, c.x + c.w / 2, c.y + c.h / 2, c.w * 0.18, '#FFFFFF'); R.bulat(ctx, c.x + c.w / 2, c.y + c.h / 2, c.w * 0.08, o.tema.aksen2); }); } };
    const kolam = R.ambilItem(rng, 16);
    const jenis = [
      { b: 3, f: j => { const papan = [rng.kocok(kolam).slice(0, 9), rng.kocok(kolam).slice(0, 9)];
        return { judul: T('Bingo gambar', 'Picture bingo'), petunjuk: T('Satu orang membacakan kartu panggil. Tutup gambar yang disebut. Tiga sejajar menang!', 'One person calls out the cards. Cover each picture you hear. Three in a row wins!'), nama: false, label: `${j * 2 + 1}-${j * 2 + 2}`,
          isi(ctx, box, o) { papan.forEach((p, k) => { const h = (box.h - 8) / 2, s = Math.min(h - 12, box.w * 0.7), x0 = box.x + (box.w - s) / 2, y0 = box.y + k * (h + 8); R.kotak(ctx, x0 - 3, y0, s + 6, s + 9, 5, o.tema.muda); R.tengah(ctx, 'BINGO', x0 + s / 2, y0 + 4.5, 5, 900, o.tema.tua); const u = s / 3; p.forEach((it, i) => { const X = x0 + (i % 3) * u, Y = y0 + 9 + Math.floor(i / 3) * u; R.kotak(ctx, X + 1, Y + 1, u - 2, u - 2, 3, '#FFFFFF'); R.gambarItem(ctx, it, X + u * 0.15, Y + u * 0.08, u * 0.7, u * 0.62, 'warna'); R.label(ctx, R.itemLabel(it), o.bhs, X + u / 2, Y + u * 0.72, u - 4, 3.2, R.tinta); }); }); } };
      } },
      { b: 0, panggil: true, f: j => ({ judul: T('Kartu panggil bingo', 'Bingo calling cards'), petunjuk: T('Gunting, kocok, lalu ambil satu per satu.', 'Cut out, shuffle and draw one at a time.'), nama: false,
        isi(ctx, box, o) { R.sel(box, 4, 4, 4).forEach((c, i) => { const it = kolam[i]; R.kartu(ctx, c.x, c.y, c.w, c.h, o.tema.lembut); R.gambarItem(ctx, it, c.x + c.w * 0.18, c.y + 3, c.w * 0.64, c.h * 0.6, 'warna'); R.label(ctx, R.itemLabel(it), o.bhs, c.x + c.w / 2, c.y + c.h * 0.72, c.w - 4, 4, R.tinta); }); } }) },
      { b: 3, f: j => { const it = R.ambilItem(rng, 6), kartu = rng.kocok(it.concat(it));
        return { judul: T('Kartu memori', 'Memory cards'), petunjuk: T('Gunting, tutup semua kartu, lalu cari pasangannya bergantian.', 'Cut out, turn all cards face down and take turns finding pairs.'), nama: false, label: `${j + 1}`,
          isi(ctx, box, o) { R.sel(box, 3, 4, 4).forEach((c, i) => { R.kartu(ctx, c.x, c.y, c.w, c.h); R.kotak(ctx, c.x + 2, c.y + 2, c.w - 4, c.h - 4, 2, o.tema.lembut); R.gambarItem(ctx, kartu[i], c.x + c.w * 0.18, c.y + c.h * 0.1, c.w * 0.64, c.h * 0.6, 'warna'); R.label(ctx, R.itemLabel(kartu[i]), o.bhs, c.x + c.w / 2, c.y + c.h * 0.76, c.w - 6, 4.2, R.tinta); }); } };
      } },
      { b: 2, maks: Math.max(1, Math.ceil(R.baris(R.bank('gaya', bhs === 'dwi' ? 'id' : bhs)).length / 8)), f: j => { const d = R.baris(R.bank('gaya', bhs === 'dwi' ? 'id' : bhs)), dEn = R.baris('gaya_en'), awal = (j * 8) % Math.max(1, d.length), ik = ['bola', 'bintang', 'hati', 'matahari', 'balon', 'kupu', 'bebek', 'roket'];
        return { judul: T('Kartu gerak', 'Movement cards'), petunjuk: T('Ambil satu kartu dan lakukan bersama!', 'Draw a card and do it together!'), nama: false, label: `${j + 1}`,
          isi(ctx, box, o) { R.sel(box, 2, 4, 5).forEach((c, i) => { const k = (awal + i) % d.length; R.kartu(ctx, c.x, c.y, c.w, c.h, i % 2 ? '#FFFFFF' : o.tema.lembut); R.gambarIkonKode(ctx, ik[i % ik.length], c.x + 4, c.y + 4, 18, 18, { mode: 'warna' }); const t = o.bhs === 'dwi' ? { id: d[k], en: dEn[k] || d[k] } : d[k]; R.tulis(ctx, t, c.x + 26, c.y + 6, { uk: 5, berat: 800, warna: R.tinta, lebar: c.w - 32, ukEn: 3.8 }); }); } };
      } },
      { b: 2, maks: Math.max(1, Math.ceil(R.baris(R.bank('ngobrol', bhs === 'dwi' ? 'id' : bhs)).length / 8)), f: j => { const d = R.baris(R.bank('ngobrol', bhs === 'dwi' ? 'id' : bhs)), dEn = R.baris('ngobrol_en'), awal = (j * 8) % Math.max(1, d.length);
        return { judul: T('Kartu ngobrol keluarga', 'Family talk cards'), petunjuk: T('Ambil satu kartu saat makan atau sebelum tidur, lalu bergantian menjawab.', 'Draw a card at mealtime or bedtime and take turns answering.'), nama: false, label: `${j + 1}`,
          isi(ctx, box, o) { R.sel(box, 2, 4, 5).forEach((c, i) => { const k = (awal + i) % d.length; R.kartu(ctx, c.x, c.y, c.w, c.h); R.kotak(ctx, c.x + 3, c.y + 3, 10, 10, 5, o.tema.utama); R.tengah(ctx, '?', c.x + 8, c.y + 8, 6, 900, '#FFFFFF'); const t = o.bhs === 'dwi' ? { id: d[k], en: dEn[k] || d[k] } : d[k]; R.tulis(ctx, t, c.x + 6, c.y + 17, { uk: 4.6, berat: 700, warna: R.tinta, lebar: c.w - 12, ukEn: 3.6 }); }); } };
      } },
      { b: 2, f: j => { const jenisIt = R.ambilItem(rng, 5), jumlah = jenisIt.map(() => rng.int(2, 7)), tempat = []; const r2 = R.rng(rng.int(1, 1e9));
        return { judul: T('Aku mencari...', 'I spy...'), petunjuk: T('Cari dan hitung setiap gambar. Tulis jumlahnya di bawah.', 'Find and count each picture. Write how many below.'), adaKunci: true, label: `${j + 1}`,
          isi(ctx, box, o) { const area = { x: box.x, y: box.y, w: box.w, h: box.h - 34 }; R.kotak(ctx, area.x, area.y, area.w, area.h, 5, o.tema.lembut);
            const titik = []; jenisIt.forEach((it, k) => { for (let m = 0; m < jumlah[k]; m++) titik.push(it); }); const s = 20, kol = Math.floor(area.w / (s + 4)), bar = Math.floor(area.h / (s + 4)); const sel = R.rng(j * 97 + 13).kocok(Array.from({ length: kol * bar }, (_, i) => i));
            titik.forEach((it, i) => { const c = sel[i], X = area.x + 3 + (c % kol) * (area.w - 6) / kol, Y = area.y + 3 + Math.floor(c / kol) * (area.h - 6) / bar; R.gambarItem(ctx, it, X, Y, s, s, 'warna'); });
            jenisIt.forEach((it, k) => { const w = box.w / 5, x = box.x + k * w; R.gambarItem(ctx, it, x + w / 2 - 8, box.y + box.h - 30, 16, 16, 'warna'); R.kotak(ctx, x + w / 2 - 9, box.y + box.h - 12, 18, 11, 2.5, null, '#9AA0A6', 0.4); R.jawab(ctx, o, jumlah[k], x + w / 2, box.y + box.h - 6.5, 6); }); } };
      } },
    ];
    // kartu panggil dan sisi belakang cukup satu halaman masing-masing
    const panggil = jenis.find(x => x.panggil), lain = jenis.filter(x => !x.panggil);
    if (n < 3) return R.bagiHal(n, lain);
    const isi = R.bagiHal(n - 2, lain), nBingo = isi.filter(h => h.judul.en === 'Picture bingo').length;
    isi.splice(nBingo, 0, panggil.f(0));
    return isi.concat([belakang]);
  }
  R.daftarkan({ id: 'kartu_game', paket: PAKET, nama: T('Kartu permainan keluarga', 'Family game cards'), usia: '3-7', mode: 'warna', hal: 40,
    desk: T('Bingo gambar dengan kartu panggil, kartu memori, kartu gerak, kartu ngobrol keluarga, dan halaman cari-hitung.', 'Picture bingo with calling cards, memory cards, movement cards, family talk cards and I-spy pages.'), buat: kartuGame });

  /* ================= 10. MOTORIK HALUS DAN GERAK ================= */
  const jenisGaris = {
    lurus: (ctx, x, y, w, a) => { ctx.moveTo(x, y); ctx.lineTo(x + w, y); },
    zigzag: (ctx, x, y, w, a) => { const n = Math.max(4, Math.round(w / 14)); ctx.moveTo(x, y); for (let i = 1; i <= n; i++) ctx.lineTo(x + i * w / n, y + (i % 2 ? -a : a) * 0.8); },
    gelombang: (ctx, x, y, w, a) => { const n = Math.max(3, Math.round(w / 24)); ctx.moveTo(x, y); for (let i = 0; i < n; i++) { const x0 = x + i * w / n; ctx.bezierCurveTo(x0 + w / n * 0.33, y - a, x0 + w / n * 0.67, y + a, x0 + w / n, y); } },
    lengkung: (ctx, x, y, w, a) => { const n = Math.max(3, Math.round(w / 20)); ctx.moveTo(x, y + a * 0.5); for (let i = 0; i < n; i++) { const x0 = x + i * w / n; ctx.quadraticCurveTo(x0 + w / n / 2, y - a * 1.2, x0 + w / n, y + a * 0.5); } },
    kotak: (ctx, x, y, w, a) => { const n = Math.max(4, Math.round(w / 16)); ctx.moveTo(x, y + a * 0.6); for (let i = 0; i < n; i++) { const x0 = x + i * w / n, yy = i % 2 ? y + a * 0.6 : y - a * 0.6; ctx.lineTo(x0, yy); ctx.lineTo(x0 + w / n, yy); } },
    ikal: (ctx, x, y, w, a) => { const n = Math.max(3, Math.round(w / 18)); ctx.moveTo(x, y + a * 0.6); for (let i = 0; i < n; i++) { const cx = x + (i + 0.5) * w / n; ctx.bezierCurveTo(cx + w / n * 0.5, y + a * 0.6, cx + w / n * 0.5, y - a, cx, y - a); ctx.bezierCurveTo(cx - w / n * 0.5, y - a, cx - w / n * 0.5, y + a * 0.6, x + (i + 1) * w / n, y + a * 0.6); } }
  };
  const urutGaris = ['lurus', 'gelombang', 'zigzag', 'lengkung', 'kotak', 'ikal'];
  // bentuk titik ke titik: daftar titik (0..100)
  const titikBentuk = {
    bintang: () => Array.from({ length: 10 }, (_, i) => { const t = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 20 : 46; return [50 + Math.cos(t) * r, 54 + Math.sin(t) * r]; }),
    hati: () => Array.from({ length: 16 }, (_, i) => { const t = i / 16 * Math.PI * 2; return [50 + 16 * Math.pow(Math.sin(t), 3) * 2.6, 46 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 2.6]; }),
    rumah: () => [[20, 90], [20, 48], [50, 16], [80, 48], [80, 90], [60, 90], [60, 66], [40, 66], [40, 90]],
    ikan: () => Array.from({ length: 12 }, (_, i) => { const t = Math.PI + i / 12 * Math.PI * 2; return [44 + Math.cos(t) * 32, 50 + Math.sin(t) * 20]; }).concat([[76, 50], [92, 34], [92, 66]]).slice(0, 15),
    perahu: () => [[14, 62], [86, 62], [74, 82], [26, 82], [14, 62], [48, 62], [48, 12], [78, 56], [50, 56]].slice(0, 8),
    roket: () => [[50, 8], [64, 30], [64, 68], [78, 86], [62, 80], [38, 80], [22, 86], [36, 68], [36, 30]],
    pohon: () => [[50, 8], [80, 44], [64, 44], [86, 70], [56, 70], [56, 92], [44, 92], [44, 70], [14, 70], [36, 44], [20, 44]],
    layang: () => [[50, 8], [80, 44], [50, 90], [20, 44]],
    payung: () => Array.from({ length: 9 }, (_, i) => { const t = Math.PI + i / 8 * Math.PI; return [50 + Math.cos(t) * 40, 50 + Math.sin(t) * 34]; }).concat([[54, 50], [54, 82], [44, 86]]),
    kupu: () => [[50, 30], [70, 14], [88, 24], [80, 46], [88, 70], [70, 80], [50, 62], [30, 80], [12, 70], [20, 46], [12, 24], [30, 14]]
  };
  function motorik(n, rng) {
    const ikonUjung = ['bola', 'apel', 'kupu', 'mobil', 'roket', 'bebek', 'bunga', 'ikan', 'rumah', 'bintang', 'balon', 'kucing'];
    const jenis = [
      { b: 3, f: j => { const tipe = [0, 1, 2, 3, 4].map(i => urutGaris[(j + i) % (Math.min(urutGaris.length, 2 + j))]);
        return { judul: T('Tebalkan garisnya', 'Trace the lines'), petunjuk: T('Ikuti garis putus-putus dari gambar kiri ke gambar kanan.', 'Follow the dashed line from the left picture to the right picture.'), label: `${j + 1}`,
          isi(ctx, box, o) { const rh = box.h / 5; tipe.forEach((t, i) => { const y = box.y + rh * (i + 0.5), s = Math.min(16, rh * 0.5); R.gambarIkonKode(ctx, ikonUjung[(i + j) % 12], box.x, y - s / 2, s, s, { mode: 'garis' }); R.gambarIkonKode(ctx, ikonUjung[(i + j + 5) % 12], box.x + box.w - s, y - s / 2, s, s, { mode: 'garis' }); ctx.save(); ctx.beginPath(); jenisGaris[t](ctx, box.x + s + 4, y, box.w - 2 * s - 8, Math.min(rh * 0.3, 10)); ctx.strokeStyle = '#8F979E'; ctx.lineWidth = 0.7; ctx.setLineDash([1.6, 1.4]); ctx.stroke(); ctx.restore(); R.bulat(ctx, box.x + s + 4, y + (t === 'lurus' || t === 'zigzag' || t === 'gelombang' ? 0 : 0), 1.3, o.tema.utama); }); } };
      } },
      { b: 2, f: j => { const tipe = [0, 1, 2, 3].map(i => urutGaris[(j * 2 + i) % urutGaris.length]);
        return { judul: T('Latihan menggunting', 'Scissor practice'), petunjuk: T('Gunting mengikuti garis tebal dari kiri ke kanan.', 'Cut along the thick line from left to right.'), nama: false, label: `${j + 1}`,
          isi(ctx, box, o) { const rh = box.h / 4; tipe.forEach((t, i) => { const y = box.y + rh * i; R.kotak(ctx, box.x, y + 2, box.w, rh - 4, 4, i % 2 ? '#FFFFFF' : o.tema.lembut, '#E1E4E6', 0.3); R.gunting(ctx, box.x + 6, y + rh / 2, 6, o.tema.tua); ctx.save(); ctx.beginPath(); jenisGaris[t](ctx, box.x + 14, y + rh / 2, box.w - 20, Math.min(rh * 0.25, 12)); ctx.strokeStyle = R.tinta; ctx.lineWidth = 1.1; ctx.setLineDash([3, 2]); ctx.stroke(); ctx.restore(); }); } };
      } },
      { b: 3, f: j => { const kunci = Object.keys(titikBentuk)[j % 10], tt = titikBentuk[kunci]();
        return { judul: T('Hubungkan titik', 'Dot to dot'), petunjuk: T('Hubungkan titik mulai dari angka 1, lalu warnai gambarnya.', 'Connect the dots starting at 1, then color the picture.'), adaKunci: true, label: `1-${tt.length}`,
          isi(ctx, box, o) { const s = Math.min(box.w, box.h) / 100, ox = box.x + (box.w - 100 * s) / 2, oy = box.y + (box.h - 100 * s) / 2, P = tt.map(([x, y]) => [ox + x * s, oy + y * s]);
            if (o.kunci) { ctx.save(); ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.strokeStyle = R.merahKunci; ctx.lineWidth = 0.7; ctx.stroke(); ctx.restore(); }
            const cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length;
            P.forEach(([x, y], i) => { R.bulat(ctx, x, y, 1.3, i === 0 ? o.tema.utama : R.tinta); const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1; R.tengah(ctx, i + 1, x + dx / d * 5, y + dy / d * 5, 4.2, 800, R.tinta); }); } };
      } },
      { b: 2, f: j => { const bk = rng.kocok(R.bentuk).slice(0, 4);
        return { judul: T('Tebalkan bentuknya', 'Trace the shapes'), petunjuk: T('Tebalkan garis putus-putus, lalu gambar sendiri di sebelahnya.', 'Trace the dashed shape, then draw your own next to it.'), label: `${j + 1}`,
          isi(ctx, box, o) { const rh = box.h / 4; bk.forEach((b, i) => { const y = box.y + rh * (i + 0.5), r = Math.min(rh * 0.38, 22); R.gambarBentuk(ctx, b.k, box.x + r + 6, y, r, null, R.garisWarna, 0.6); R.gambarBentuk(ctx, b.k, box.x + box.w * 0.45, y, r, null, '#8F979E', 0.6, [1.6, 1.3]); R.kotak(ctx, box.x + box.w * 0.66, y - r - 2, box.w * 0.34, 2 * r + 4, 4, null, '#D5D9DC', 0.35); R.label(ctx, T(b.id, b.en), o.bhs, box.x + r + 6, y + r + 1, 50, 3.4, R.abu); }); } };
      } },
      { b: 2, f: j => { const it = R.ambilItem(rng, 2), seed = rng.int(1, 1e9);
        return { judul: T('Jalur jari', 'Finger path'), petunjuk: T('Telusuri jalan dengan jari, lalu dengan krayon.', 'Trace the road with your finger, then with a crayon.'), nama: false, label: `${j + 1}`,
          isi(ctx, box, o) { const r2 = R.rng(seed), pts = [[box.x + 18, box.y + 18]]; const baris = 3 + (j % 3); for (let i = 0; i < baris; i++) { const y = box.y + 18 + (i + 0.5) * (box.h - 36) / baris, kanan = i % 2 === 0; pts.push([kanan ? box.x + box.w - 18 - r2() * 10 : box.x + 18 + r2() * 10, y]); }
            pts.push([pts[pts.length - 1][0] < box.x + box.w / 2 ? box.x + box.w - 18 : box.x + 18, box.y + box.h - 18]);
            const jalur = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; ctx.bezierCurveTo(x0, (y0 + y1) / 2 + 10, x1, (y0 + y1) / 2 - 10, x1, y1); } };
            ctx.save(); jalur(); ctx.strokeStyle = '#5A6068'; ctx.lineWidth = 15; ctx.stroke(); jalur(); ctx.strokeStyle = o.tema.muda; ctx.lineWidth = 13.4; ctx.stroke(); jalur(); ctx.strokeStyle = '#8F979E'; ctx.lineWidth = 0.6; ctx.setLineDash([2, 1.6]); ctx.stroke(); ctx.restore();
            R.gambarItem(ctx, it[0], pts[0][0] - 12, pts[0][1] - 12, 24, 24, 'warna'); const L = pts[pts.length - 1]; R.gambarItem(ctx, it[1], L[0] - 12, L[1] - 12, 24, 24, 'warna'); } };
      } }
    ];
    return R.bagiHal(n, jenis);
  }
  R.daftarkan({ id: 'motorik', paket: PAKET, nama: T('Motorik halus', 'Fine motor skills'), usia: '3-6', mode: 'garis', hal: 40,
    desk: T('Menebalkan garis bertingkat, latihan menggunting, hubungkan titik, menebalkan bentuk, dan jalur jari.', 'Graded line tracing, scissor practice, dot to dot, shape tracing and finger paths.'), buat: motorik });
})();
