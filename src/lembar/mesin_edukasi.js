/* Mesin edukasi dan permainan: Berhitung, Menebalkan, Pelacak (bintang, jadwal, kebiasaan, hemat, anggaran), Bingo. */
window.KTT = window.KTT || {};
(function () {
  const L = KTT.L;
  L.mesin = L.mesin || {};

  L.uang = (n, bhs) => bhs === 'en' ? `$${n.toLocaleString('en-US')}` : `Rp${n.toLocaleString('id-ID')}`;

  /* ======================= BERHITUNG ======================= */
  const tokohNama = ['Pipit', 'Dodo', 'Tata', 'Bu Sigap', 'Mbah'];
  const jamak = w => /(s|sh|ch|x)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /(fish|sheep|deer)$/.test(w) ? w : w + 's';
  const bendaEn0 = (k, n) => n === 1 ? k.en : (/s$/.test(k.en) ? k.en : jamak(k.en));
  const bendaEn = (k, n) => L.kosakataAktif ? `${k.id} (${bendaEn0(k, n)})` : bendaEn0(k, n);

  function soal(rng, operasi, tingkat) {
    const maks = { mudah: 10, sedang: 20, sulit: 100 }[tingkat] || 20;
    const op = operasi === 'campur' ? rng.pilih(['tambah', 'kurang']) : operasi;
    if (op === 'kali') { const a = rng.int(2, tingkat === 'mudah' ? 5 : 10), b = rng.int(2, tingkat === 'sulit' ? 12 : 10); return { a, b, op: '×', hasil: a * b }; }
    if (op === 'kurang') { const a = rng.int(2, maks), b = rng.int(1, a); return { a, b, op: '−', hasil: a - b }; }
    const a = rng.int(1, maks - 1), b = rng.int(1, maks - a); return { a, b, op: '+', hasil: a + b };
  }

  function buatBerhitung(rng, opsi) {
    const tema = L.ambilTema(opsi.tema || 'buah');
    if (opsi.format === 'gambar') {
      const urut = rng.kocok(tema.kata);
      const baris = Array.from({ length: 6 }, (_, i) => {
        const k = urut[i % urut.length];
        if (opsi.operasi === 'tambah' || opsi.operasi === 'campur') { const a = rng.int(1, 4), b = rng.int(1, 4); return { k, a, b, hasil: a + b, jenis: 'tambah' }; }
        const n = rng.int(1, opsi.tingkat === 'mudah' ? 5 : 10); return { k, a: n, hasil: n, jenis: 'hitung' };
      });
      return { format: 'gambar', baris };
    }
    if (opsi.format === 'cerita') {
      const urutC = rng.kocok(tema.kata);
      const daftar = Array.from({ length: 4 }, (_, i) => {
        const s = soal(rng, opsi.operasi === 'kali' ? 'kali' : rng.pilih(['tambah', 'kurang', opsi.operasi === 'campur' ? 'tambah' : opsi.operasi]), opsi.tingkat === 'sulit' ? 'sedang' : opsi.tingkat);
        const [A, B] = rng.kocok(tokohNama);
        return { ...s, A, B, k: urutC[i % urutC.length] };
      });
      return { format: 'cerita', daftar };
    }
    return { format: 'latihan', daftar: Array.from({ length: 20 }, () => soal(rng, opsi.operasi, opsi.tingkat)) };
  }

  function kalimat(s, bhs) {
    const id = s.op === '+' ? `${s.A} punya ${s.a} ${s.k.id}. ${s.B} memberi ${s.b} ${s.k.id} lagi. Berapa ${s.k.id} ${s.A} sekarang?`
      : s.op === '−' ? `${s.A} punya ${s.a} ${s.k.id}. ${s.A} memberikan ${s.b} ${s.k.id} kepada ${s.B}. Berapa ${s.k.id} yang tersisa?`
      : `Ada ${s.a} piring. Setiap piring berisi ${s.b} ${s.k.id}. Berapa ${s.k.id} semuanya?`;
    const en = s.op === '+' ? `${s.A} has ${s.a} ${bendaEn(s.k, s.a)}. ${s.B} gives ${s.b} more. How many ${bendaEn(s.k, 2)} does ${s.A} have now?`
      : s.op === '−' ? `${s.A} has ${s.a} ${bendaEn(s.k, s.a)}. ${s.A} gives ${s.b} to ${s.B}. How many are left?`
      : `There are ${s.a} plates. Each plate has ${s.b} ${bendaEn(s.k, s.b)}. How many ${bendaEn(s.k, 2)} are there in all?`;
    return L.tb({ id, en }, bhs);
  }

  function ikonAtauBulat(ctx, k, x, y, u) {
    if (!(k.ikon && L.gambarPustaka(ctx, k.ikon, x, y, u, u))) {
      ctx.save(); ctx.fillStyle = L.warna.rt; ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.4;
      ctx.beginPath(); ctx.arc(x + u / 2, y + u / 2, u * 0.38, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }

  function kotakJawab(ctx, x, y, w, h, isi, kunci) {
    L.kotakBulat(ctx, x, y, w, h, 2, '#FFFFFF', L.warna.garis, 0.5);
    if (kunci) { ctx.save(); ctx.fillStyle = L.warna.jejak; ctx.font = L.fontPx(h * 0.62, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(isi), x + w / 2, y + h / 2 + 0.3); ctx.restore(); }
  }

  function gambarBerhitung(ctx, area, d, og, konteks) {
    const bhs = konteks.bahasa;
    ctx.save();
    if (d.format === 'gambar') {
      const h = area.h / d.baris.length;
      d.baris.forEach((b, i) => {
        const y = area.y + i * h, u = Math.min(h * 0.7, 15);
        if (i) { ctx.strokeStyle = L.warna.abuMuda; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.moveTo(area.x, y); ctx.lineTo(area.x + area.w, y); ctx.stroke(); }
        let x = area.x + 2;
        const deret = n => { for (let j = 0; j < n; j++) { ikonAtauBulat(ctx, b.k, x, y + (h - u) / 2, u); x += u * (n > 6 ? 0.82 : 1.05); } };
        ctx.fillStyle = L.warna.tinta; ctx.font = L.fontPx(u * 0.7, 'judul'); ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
        if (b.jenis === 'tambah') { deret(b.a); ctx.fillText('+', x + 3, y + h / 2); x += 8; deret(b.b); ctx.fillText('=', x + 3, y + h / 2); x += 8; }
        else deret(b.a);
        kotakJawab(ctx, area.x + area.w - u * 1.3, y + (h - u) / 2, u * 1.25, u, b.hasil, og.kunci);
      });
    } else if (d.format === 'latihan') {
      const kol = 2, bar = 10, w = area.w / kol, h = Math.min(area.h / bar, 18);
      d.daftar.forEach((s, i) => {
        const x = area.x + Math.floor(i / bar) * w, y = area.y + (i % bar) * h;
        ctx.fillStyle = '#9A8E95'; ctx.font = L.fontPx(3.6, 'isi'); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        ctx.fillText(`${i + 1}.`, x + 2, y + h / 2);
        ctx.fillStyle = L.warna.tinta; ctx.font = L.fontPx(Math.min(7, h * 0.5), 'judul');
        const t = `${s.a} ${s.op} ${s.b} =`; ctx.fillText(t, x + 10, y + h / 2);
        const tw = ctx.measureText(t).width;
        kotakJawab(ctx, x + 12 + tw, y + h * 0.18, 18, h * 0.64, s.hasil, og.kunci);
      });
    } else {
      const h = area.h / d.daftar.length;
      d.daftar.forEach((s, i) => {
        const y = area.y + i * h;
        L.kotakBulat(ctx, area.x, y + 1, area.w, h - 4, 4, i % 2 ? '#FFFFFF' : L.warna.muda, L.warna.abu, 0.35);
        ikonAtauBulat(ctx, s.k, area.x + 4, y + 5, 16);
        L.tulis(ctx, kalimat(s, bhs), area.x + 24, y + 5, { ukuran: 4.8, lebar: area.w - 30, ukuranEn: 3.9 });
        ctx.fillStyle = L.warna.tinta; ctx.font = L.fontPx(4.2, 'isi'); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        const lbl = bhs === 'en' ? 'Answer:' : bhs === 'dwi' ? 'Jawaban / Answer:' : 'Jawaban:';
        ctx.fillText(lbl, area.x + 24, y + h - 12);
        const lw = ctx.measureText(lbl).width;
        kotakJawab(ctx, area.x + 27 + lw, y + h - 17, 22, 10, s.hasil, og.kunci);
        ctx.strokeStyle = L.warna.abu; ctx.lineWidth = 0.3; ctx.setLineDash([1, 1]);
        ctx.beginPath(); ctx.moveTo(area.x + 55 + lw, y + h - 9); ctx.lineTo(area.x + area.w - 6, y + h - 9); ctx.stroke(); ctx.setLineDash([]);
      });
    }
    ctx.restore();
  }

  L.mesin.berhitung = {
    nama: { id: 'Berhitung', en: 'Counting & Math' }, kelompok: 'edukasi', tokoh: 'pipit_berpikir',
    opsiBawaan: { format: 'latihan', operasi: 'tambah', tingkat: 'mudah', tema: 'buah' },
    opsiUI: [
      { kunci: 'format', label: 'Format', jenis: 'pilih', pilihan: [['gambar', 'Hitung gambar (TK)'], ['latihan', '20 soal latihan'], ['cerita', 'Soal cerita bertokoh']] },
      { kunci: 'operasi', label: 'Operasi', jenis: 'pilih', pilihan: [['tambah', 'Penjumlahan'], ['kurang', 'Pengurangan'], ['campur', 'Campuran + −'], ['kali', 'Perkalian']] },
      { kunci: 'tingkat', label: 'Tingkat', jenis: 'pilih', pilihan: [['mudah', 'Mudah (sampai 10)'], ['sedang', 'Sedang (sampai 20)'], ['sulit', 'Sulit (sampai 100)']] },
      { kunci: 'tema', label: 'Tema benda', jenis: 'tema' }
    ],
    judul: (opsi, bhs) => L.tb(opsi.format === 'gambar' ? { id: 'Ayo menghitung', en: "Let's count" } : opsi.format === 'cerita' ? { id: 'Soal cerita', en: 'Word problems' } : { id: 'Latihan berhitung', en: 'Math practice' }, bhs),
    instruksi: (opsi, bhs) => L.tb(opsi.format === 'gambar'
      ? { id: 'Hitung gambarnya, lalu tulis angkanya di kotak!', en: 'Count the pictures and write the number in the box!' }
      : opsi.format === 'cerita' ? { id: 'Baca ceritanya pelan-pelan, lalu tulis jawabanmu.', en: 'Read each story slowly, then write your answer.' }
      : { id: 'Kerjakan semua soal. Bisa selesai sebelum Pak RT bangun?', en: 'Solve them all. Can you finish before Pak RT wakes up?' }, bhs),
    buat: (rng, opsi) => buatBerhitung(rng, opsi),
    gambar: gambarBerhitung,
    ringkas: opsi => `${opsi.format}, ${opsi.operasi}, ${opsi.tingkat}`
  };

  /* ======================= MENEBALKAN ======================= */
  const isiMenebalkan = {
    huruf_besar: () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
    huruf_kecil: () => 'abcdefghijklmnopqrstuvwxyz'.split(''),
    angka: () => Array.from({ length: 21 }, (_, i) => String(i))
  };

  function buatMenebalkan(rng, opsi, konteks) {
    if (opsi.isi === 'kata') {
      const t = L.ambilTema(opsi.tema || 'buah');
      const bhs = konteks.bahasa === 'id' || L.kosakataAktif ? 'id' : 'en';
      const kata = rng.kocok(t.kata).filter(k => k[bhs].length <= 9).slice(0, 7);
      return { jenis: 'kata', baris: kata.map(k => ({ teks: k[bhs], ikon: k.ikon, arti: L.kosakataAktif ? k.en : konteks.bahasa === 'dwi' ? k.id : null })) };
    }
    const semua = isiMenebalkan[opsi.isi] ? isiMenebalkan[opsi.isi]() : isiMenebalkan.huruf_besar();
    const mulai = Math.max(0, Math.min(semua.length - 1, Number(opsi.mulai) || 0));
    return { jenis: 'satu', baris: semua.slice(mulai, mulai + 8).map(t => ({ teks: t })) };
  }

  function gambarMenebalkan(ctx, area, d) {
    const n = d.baris.length, h = area.h / n;
    ctx.save();
    // satu ukuran huruf untuk semua kata, cukup untuk contoh + 2 ulangan kata terpanjang
    let ukuranKata = Infinity;
    if (d.jenis === 'kata') {
      ctx.font = L.fontPx(10, 'isi');
      const tinggi0 = Math.min(h * 0.62, 20);
      d.baris.forEach(b => { const w10 = ctx.measureText(b.teks).width; const ruang = area.w - (tinggi0 + 6); ukuranKata = Math.min(ukuranKata, 10 * ruang / (w10 * 3 + 24)); });
    }
    d.baris.forEach((b, i) => {
      const y = area.y + i * h, tinggi = Math.min(h * 0.62, 20), garisAtas = y + (h - tinggi) / 2, dasar = garisAtas + tinggi;
      // empat garis bantu
      ctx.strokeStyle = '#D9CFC6'; ctx.lineWidth = 0.3;
      [[garisAtas, []], [garisAtas + tinggi * 0.42, [1.2, 1.2]], [dasar, []]].forEach(([yy, dash]) => { ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(area.x, yy); ctx.lineTo(area.x + area.w, yy); ctx.stroke(); });
      ctx.setLineDash([]);
      let x = area.x + 1;
      if (b.ikon) { if (L.gambarPustaka(ctx, b.ikon, x, garisAtas - 1, tinggi + 2, tinggi + 2, 'kiri')) x += tinggi + 5; }
      const ukuranHuruf = Math.min(tinggi * 1.25, ukuranKata);
      ctx.font = L.fontPx(ukuranHuruf, 'isi'); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      const contoh = d.jenis === 'kata' ? b.teks : b.teks;
      // contoh tebal
      ctx.fillStyle = L.warna.tinta; ctx.fillText(contoh, x, dasar); x += ctx.measureText(contoh).width + (d.jenis === 'kata' ? 8 : 6);
      // ulangan putus-putus
      const lebar = ctx.measureText(contoh).width + (d.jenis === 'kata' ? 8 : 6);
      while (x + lebar - 4 <= area.x + area.w) {
        ctx.fillStyle = '#EDE6DE'; ctx.fillText(contoh, x, dasar);
        ctx.setLineDash([0.7, 0.9]); ctx.strokeStyle = '#A3959C'; ctx.lineWidth = 0.3; ctx.strokeText(contoh, x, dasar); ctx.setLineDash([]);
        x += lebar;
      }
      if (b.arti) { ctx.font = L.fontPx(3.2, 'isi'); ctx.fillStyle = '#7A6A72'; ctx.fillText(b.arti, area.x + 1, dasar + 4.2); }
    });
    ctx.restore();
  }

  L.mesin.menebalkan = {
    nama: { id: 'Menebalkan', en: 'Tracing' }, kelompok: 'edukasi', tokoh: 'pipit_menulis', tanpaKunci: true,
    opsiBawaan: { isi: 'huruf_besar', mulai: 0, tema: 'buah' },
    opsiUI: [
      { kunci: 'isi', label: 'Isi', jenis: 'pilih', pilihan: [['huruf_besar', 'Huruf besar'], ['huruf_kecil', 'Huruf kecil'], ['angka', 'Angka 0–20'], ['kata', 'Kata bertema']] },
      { kunci: 'mulai', label: 'Mulai dari urutan ke- (0 = awal)', jenis: 'angka' },
      { kunci: 'tema', label: 'Tema (untuk kata)', jenis: 'tema' }
    ],
    judul: (opsi, bhs) => L.tb(opsi.isi === 'angka' ? { id: 'Menebalkan angka', en: 'Trace the numbers' } : opsi.isi === 'kata' ? { id: 'Menebalkan kata', en: 'Trace the words' } : { id: 'Menebalkan huruf', en: 'Trace the letters' }, bhs),
    instruksi: (opsi, bhs) => L.tb({ id: 'Tebalkan garis putus-putusnya pelan-pelan. Mulai dari contoh yang tebal ya!', en: 'Trace the dotted lines slowly. Start with the dark example!' }, bhs),
    buat: (rng, opsi, konteks) => buatMenebalkan(rng, opsi, konteks),
    gambar: gambarMenebalkan,
    ringkas: opsi => opsi.isi
  };

  /* ======================= PELACAK ======================= */
  const bawaanPelacak = {
    bintang: { id: ['Bangun pagi', 'Merapikan tempat tidur', 'Gosok gigi', 'Membaca 15 menit', 'Membantu Ibu', 'Mengerjakan misi', 'Tidur tepat waktu'],
      en: ['Wake up early', 'Make my bed', 'Brush my teeth', 'Read for 15 minutes', 'Help at home', 'Do my mission', 'Bedtime on time'] },
    jadwal: { id: ['06.00  Bangun dan beres-beres', '07.00  Sarapan', '08.00  Kerjakan misi hari ini', '10.00  Main di luar', '12.00  Makan siang', '13.00  Tidur siang', '15.30  Mandi sore', '16.00  Membaca buku', '18.00  Makan malam', '19.00  Waktu keluarga', '20.30  Siap-siap tidur'],
      en: ['6:00  Wake up and tidy up', '7:00  Breakfast', '8:00  Do today\'s mission', '10:00  Play outside', '12:00  Lunch', '1:00  Nap time', '3:30  Bath time', '4:00  Read a book', '6:00  Dinner', '7:00  Family time', '8:30  Get ready for bed'] },
    bantu_ibu: { id: ['Merapikan mainan', 'Membantu menyiapkan makan', 'Menyiram tanaman', 'Melipat baju', 'Membuang sampah', 'Memeluk Ibu', 'Bilang terima kasih ke Ibu'],
      en: ['Tidy up my toys', 'Help set the table', 'Water the plants', 'Fold the laundry', 'Take out the rubbish', 'Give Mom a hug', 'Say thank you to Mom'] },
    kebiasaan: { id: ['Tidak jajan online', 'Bawa bekal', 'Catat pengeluaran', 'Minum 8 gelas', 'Olahraga 15 menit', 'Tidur sebelum jam 11'],
      en: ['No online shopping', 'Pack my lunch', 'Track my spending', 'Drink 8 glasses of water', 'Move for 15 minutes', 'Sleep before 11 pm'] },
    anggaran: { id: ['Kos', 'Makan', 'Transport', 'Pulsa & internet', 'Tabungan', 'Kebutuhan rumah', 'Hiburan', 'Dana darurat', 'Kirim ke orang tua', 'Lain-lain'],
      en: ['Rent', 'Food', 'Transport', 'Phone & internet', 'Savings', 'Household', 'Fun', 'Emergency fund', 'Family support', 'Other'] }
  };
  const hariSingkat = { id: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'], en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] };

  function buatPelacak(rng, opsi, konteks) {
    const bhs = konteks.bahasa === 'en' ? 'en' : 'id';
    const daftar = (opsi.daftar && opsi.daftar.trim()) ? opsi.daftar.split('\n').map(s => s.trim()).filter(Boolean) : (bawaanPelacak[opsi.varian] || bawaanPelacak.bintang)[bhs];
    if (opsi.varian === 'hemat') {
      const n = Number(opsi.hari) || 30;
      const satuan = konteks.bahasa === 'en' ? 1 : 1000;
      const pilihan = konteks.bahasa === 'en' ? [1, 2, 3, 5] : [2, 5, 10, 15, 20];
      let kotak = opsi.pola === 'naik' ? Array.from({ length: n }, (_, i) => (i + 1) * (konteks.bahasa === 'en' ? 1 : 1000) * (Number(opsi.kelipatan) || 1))
        : Array.from({ length: n }, () => rng.pilih(pilihan) * satuan);
      kotak = rng.kocok(kotak);
      return { varian: 'hemat', kotak, total: kotak.reduce((a, b) => a + b, 0) };
    }
    return { varian: opsi.varian === 'bantu_ibu' ? 'bintang' : (opsi.varian || 'bintang'), daftar, kolom: Number(opsi.hari) || (opsi.varian === 'kebiasaan' ? 30 : 7) };
  }

  function gambarPelacak(ctx, area, d, og, konteks) {
    const bhs = konteks.bahasa;
    ctx.save();
    ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.35; ctx.fillStyle = L.warna.tinta; ctx.textBaseline = 'middle';
    if (d.varian === 'bintang') {
      const kolLabel = area.w * 0.38, w = (area.w - kolLabel) / 7, h = Math.min(18, (area.h - 12) / d.daftar.length);
      ctx.font = L.fontPx(4.2, 'judul'); ctx.textAlign = 'center';
      (bhs === 'en' ? hariSingkat.en : hariSingkat.id).forEach((hr, i) => ctx.fillText(hr, area.x + kolLabel + (i + 0.5) * w, area.y + 4));
      d.daftar.forEach((t, r) => {
        const y = area.y + 10 + r * h;
        L.kotakBulat(ctx, area.x, y, area.w, h - 1.5, 3, r % 2 ? '#FFFFFF' : L.warna.muda, L.warna.abu, 0.3);
        ctx.textAlign = 'left'; ctx.fillStyle = L.warna.tinta; ctx.font = L.fontPx(4.4, 'isi');
        L.bungkus(ctx, t, kolLabel - 6).slice(0, 2).forEach((b, j, arr) => ctx.fillText(b, area.x + 3, y + (h - 1.5) / 2 + (j - (arr.length - 1) / 2) * 4.6));
        for (let c = 0; c < 7; c++) bintangKosong(ctx, area.x + kolLabel + (c + 0.5) * w, y + (h - 1.5) / 2, Math.min(w, h) * 0.32);
      });
    } else if (d.varian === 'jadwal') {
      const h = Math.min(16, area.h / d.daftar.length);
      d.daftar.forEach((t, r) => {
        const y = area.y + r * h;
        L.kotakBulat(ctx, area.x, y + 1, area.w, h - 2.5, 3, '#FFFFFF', L.warna.abu, 0.3);
        L.kotakBulat(ctx, area.x + area.w - 10, y + h / 2 - 3.2, 6, 6, 1.2, '#FFFFFF', L.warna.garis, 0.4);
        ctx.fillStyle = L.warna.tinta; ctx.textAlign = 'left'; ctx.font = L.fontPx(4.8, 'isi');
        ctx.fillText(t, area.x + 4, y + h / 2);
      });
    } else if (d.varian === 'kebiasaan') {
      const kolLabel = area.w * 0.3, n = d.kolom, w = (area.w - kolLabel) / n, h = Math.min(16, (area.h - 10) / d.daftar.length);
      ctx.font = L.fontPx(Math.min(3.2, w * 0.7), 'isi'); ctx.textAlign = 'center';
      for (let c = 0; c < n; c++) ctx.fillText(String(c + 1), area.x + kolLabel + (c + 0.5) * w, area.y + 4);
      d.daftar.forEach((t, r) => {
        const y = area.y + 9 + r * h;
        ctx.textAlign = 'left'; ctx.font = L.fontPx(4, 'isi');
        L.bungkus(ctx, t, kolLabel - 4).slice(0, 2).forEach((b, j, arr) => ctx.fillText(b, area.x + 1, y + h / 2 + (j - (arr.length - 1) / 2) * 4.2));
        for (let c = 0; c < n; c++) { ctx.beginPath(); ctx.arc(area.x + kolLabel + (c + 0.5) * w, y + h / 2, Math.min(w, h) * 0.36, 0, Math.PI * 2); ctx.stroke(); }
        ctx.strokeStyle = L.warna.abuMuda; ctx.beginPath(); ctx.moveTo(area.x, y + h); ctx.lineTo(area.x + area.w, y + h); ctx.stroke(); ctx.strokeStyle = L.warna.garis;
      });
    } else if (d.varian === 'hemat') {
      const n = d.kotak.length, kol = n <= 30 ? 5 : n <= 60 ? 6 : 10, bar = Math.ceil(n / kol);
      const tinggiTotal = 16, w = area.w / kol, h = Math.min(w * 0.8, (area.h - tinggiTotal) / bar);
      d.kotak.forEach((v, i) => {
        const x = area.x + (i % kol) * w, y = area.y + Math.floor(i / kol) * h;
        L.kotakBulat(ctx, x + 1, y + 1, w - 2, h - 2, 3, i % 3 === 0 ? L.warna.sorot1 : i % 3 === 1 ? L.warna.sorot2 : L.warna.sorot3, L.warna.garis, 0.4);
        ctx.fillStyle = '#9A8E95'; ctx.font = L.fontPx(3, 'isi'); ctx.textAlign = 'left'; ctx.fillText(String(i + 1), x + 3, y + 4.5);
        ctx.fillStyle = L.warna.tinta; ctx.font = L.fontPx(Math.min(5.4, w * 0.16), 'judul'); ctx.textAlign = 'center'; ctx.fillText(L.uang(v, bhs), x + w / 2, y + h / 2 + 1);
      });
      const yT = area.y + bar * h + 6;
      ctx.font = L.fontPx(6, 'judul'); ctx.textAlign = 'center'; ctx.fillStyle = L.warna.tinta;
      ctx.fillText(`${bhs === 'en' ? 'Total' : 'Total tabungan'}: ${L.uang(d.total, bhs)}`, area.x + area.w / 2, yT + 3);
    } else if (d.varian === 'anggaran') {
      const kolom = bhs === 'en' ? ['Category', 'Planned', 'Actual', 'Difference'] : bhs === 'dwi' ? ['Pos / Category', 'Rencana / Plan', 'Realisasi / Actual', 'Selisih / Diff'] : ['Pos', 'Rencana', 'Realisasi', 'Selisih'];
      const lebar = [0.34, 0.22, 0.22, 0.22].map(f => f * area.w), h = Math.min(13, (area.h - 40) / (d.daftar.length + 2));
      let x = area.x;
      ctx.font = L.fontPx(4, 'judul');
      kolom.forEach((k, i) => { L.kotakBulat(ctx, x, area.y, lebar[i], h, 0, L.warna.aksen, L.warna.garis, 0.35); ctx.fillStyle = '#FFF'; ctx.textAlign = 'center'; ctx.fillText(k, x + lebar[i] / 2, area.y + h / 2); x += lebar[i]; });
      [...d.daftar, bhs === 'en' ? 'TOTAL' : 'TOTAL'].forEach((t, r) => {
        let xx = area.x; const y = area.y + (r + 1) * h;
        lebar.forEach((lw, i) => { ctx.fillStyle = r === d.daftar.length ? L.warna.sorot1 : (r % 2 ? '#FFFFFF' : L.warna.muda); ctx.fillRect(xx, y, lw, h); ctx.strokeRect(xx, y, lw, h); xx += lw; });
        ctx.fillStyle = L.warna.tinta; ctx.textAlign = 'left'; ctx.font = L.fontPx(4.2, r === d.daftar.length ? 'judul' : 'isi'); ctx.fillText(t, area.x + 3, y + h / 2);
      });
      const yC = area.y + (d.daftar.length + 2) * h + 6;
      L.tulis(ctx, L.tb({ id: 'Catatan bulan ini:', en: 'Notes for this month:' }, bhs), area.x, yC, { ukuran: 4.4, jenis: 'judul', ukuranEn: 3.4 });
      ctx.strokeStyle = L.warna.abu; ctx.setLineDash([1, 1]);
      for (let y = yC + 12; y < area.y + area.h - 2; y += 8) { ctx.beginPath(); ctx.moveTo(area.x, y); ctx.lineTo(area.x + area.w, y); ctx.stroke(); }
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function bintangKosong(ctx, cx, cy, r) {
    ctx.save(); ctx.beginPath();
    for (let i = 0; i < 10; i++) { const t = Math.PI * i / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; i ? ctx.lineTo(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr) : ctx.moveTo(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr); }
    ctx.closePath(); ctx.strokeStyle = '#B9AFA6'; ctx.lineWidth = 0.35; ctx.setLineDash([0.8, 0.6]); ctx.stroke(); ctx.restore();
  }

  L.mesin.pelacak = {
    nama: { id: 'Pelacak', en: 'Tracker' }, kelompok: 'pelacak', tanpaKunci: true,
    opsiBawaan: { varian: 'bintang', hari: '', daftar: '', pola: 'acak', kelipatan: 1 },
    opsiUI: [
      { kunci: 'varian', label: 'Jenis', jenis: 'pilih', pilihan: [['bintang', 'Tabel bintang (7 hari)'], ['bantu_ibu', 'Seminggu membantu Ibu'], ['jadwal', 'Jadwal harian'], ['kebiasaan', 'Pelacak kebiasaan (30 hari)'], ['hemat', 'Tantangan Hemat'], ['anggaran', 'Anggaran bulanan']] },
      { kunci: 'hari', label: 'Jumlah hari/kotak (kosong = bawaan)', jenis: 'angka' },
      { kunci: 'pola', label: 'Pola nominal (Tantangan Hemat)', jenis: 'pilih', pilihan: [['acak', 'Acak'], ['naik', 'Naik bertahap']] },
      { kunci: 'kelipatan', label: 'Kelipatan nominal naik (x1.000 / x$1)', jenis: 'angka' },
      { kunci: 'daftar', label: 'Daftar baris (satu per baris, kosong = bawaan)', jenis: 'teks-panjang' }
    ],
    judul: (opsi, bhs) => L.tb({
      bintang: { id: 'Tabel bintang minggu ini', en: 'My star chart' }, bantu_ibu: { id: 'Seminggu membantu Ibu', en: 'My helping-Mom week' }, jadwal: { id: 'Jadwal harianku', en: 'My daily schedule' },
      kebiasaan: { id: `Pelacak kebiasaan ${opsi.hari || 30} hari`, en: `${opsi.hari || 30}-day habit tracker` }, hemat: { id: `Tantangan Hemat ${opsi.hari || 30} Hari`, en: `${opsi.hari || 30}-Day Savings Challenge` },
      anggaran: { id: 'Anggaran bulan ini', en: 'Monthly budget' }
    }[opsi.varian] || { id: 'Pelacak', en: 'Tracker' }, bhs),
    tokohVarian: { bantu_ibu: 'busigap_kertas', bintang: 'pipit_menang', jadwal: 'busigap_kertas', kebiasaan: 'tata_catatan', hemat: 'dodo_receh', anggaran: 'tata_catatan' },
    instruksi: (opsi, bhs) => L.tb({
      bantu_ibu: { id: 'Setiap kali membantu Ibu, warnai satu bintang. Berapa bintang yang bisa kamu kumpulkan?', en: 'Colour a star every time you help Mom. How many can you collect?' },
      bintang: { id: 'Warnai satu bintang setiap kali tugasnya selesai. Kumpulkan sebanyak-banyaknya!', en: 'Colour a star each time you finish a task. Collect as many as you can!' },
      jadwal: { id: 'Centang setiap kegiatan yang sudah dilakukan hari ini.', en: "Tick each activity once it's done today." },
      kebiasaan: { id: 'Warnai lingkarannya setiap hari kamu berhasil. Jangan putus rantainya!', en: "Fill in a circle every day you stick to it. Don't break the chain!" },
      hemat: { id: 'Setiap hari, sisihkan nominal di satu kotak lalu coret. Bisa sampai akhir, Do?', en: 'Each day, save the amount in one box and cross it out. Can you make it to the end?' },
      anggaran: { id: 'Tulis rencana di awal bulan, isi realisasinya di akhir bulan. Lihat selisihnya, lalu atur lagi.', en: 'Plan at the start of the month, fill in the actual spend at the end, then adjust.' }
    }[opsi.varian] || { id: '', en: '' }, bhs),
    buat: (rng, opsi, konteks) => buatPelacak(rng, opsi, konteks),
    gambar: gambarPelacak,
    ringkas: opsi => opsi.varian
  };

  /* ======================= BINGO ======================= */
  function buatBingo(rng, opsi) {
    const temaIds = [opsi.tema, opsi.tema2].filter(Boolean);
    const kumpulan = temaIds.flatMap(id => L.ambilTema(id).kata);
    const ukuran = Math.min(Number(opsi.ukuran) || 3, kumpulan.length >= 24 ? 5 : kumpulan.length >= 15 ? 4 : 3);
    const butuh = ukuran * ukuran - (ukuran % 2 ? 1 : 0);
    const kartu = [];
    const jumlah = ukuran === 3 ? 4 : 2;
    const sidik = new Set();
    for (let k = 0; k < jumlah; k++) {
      let isi, kunci, coba = 0;
      do { isi = rng.kocok(kumpulan).slice(0, butuh); kunci = isi.map(x => x.id).sort().join('|') + isi.map(x => x.id).join(); coba++; } while (sidik.has(kunci) && coba < 50);
      sidik.add(kunci);
      kartu.push(isi);
    }
    return { ukuran, kartu, panggil: opsi.panggil ? kumpulan : null };
  }

  function sel(ctx, k, x, y, w, h, bhs) {
    const adaIkon = k.ikon && L.gambarPustaka(ctx, k.ikon, x + w * 0.15, y + 1.5, w * 0.7, h * 0.58);
    ctx.fillStyle = L.warna.tinta; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const teks = bhs === 'id' || L.kosakataAktif ? k.id : k.en;
    if (adaIkon) { ctx.font = L.fontPx(Math.min(4.2, w * 0.13), 'judul'); ctx.fillText(teks.toUpperCase(), x + w / 2, y + h * 0.8); }
    else {
      // kartu kata-saja: huruf lebih besar, boleh dua baris
      let u = Math.min(6, w * 0.16); ctx.font = L.fontPx(u, 'judul');
      let baris = L.bungkus(ctx, teks.toUpperCase(), w - 3);
      while ((baris.length > 2 || baris.some(b => ctx.measureText(b).width > w - 3)) && u > 2.4) { u -= 0.2; ctx.font = L.fontPx(u, 'judul'); baris = L.bungkus(ctx, teks.toUpperCase(), w - 3); }
      baris.forEach((b, i) => ctx.fillText(b, x + w / 2, y + h / 2 + (i - (baris.length - 1) / 2) * u * 1.15));
    }
    const kedua = L.kosakataAktif ? k.en : bhs === 'dwi' ? k.id : '';
    if (kedua) { ctx.font = L.fontPx(Math.min(3, w * 0.1), 'isi'); ctx.fillStyle = '#7A6A72'; ctx.fillText(kedua, x + w / 2, adaIkon ? y + h * 0.92 : y + h / 2 + 4.5); }
  }

  function gambarBingo(ctx, area, d, og, konteks) {
    const bhs = konteks.bahasa;
    ctx.save();
    if (d.panggil) {
      const kol = 4, bar = Math.ceil(d.panggil.length / kol), w = area.w / kol, h = Math.min(w * 0.8, area.h / bar);
      d.panggil.forEach((k, i) => {
        const x = area.x + (i % kol) * w, y = area.y + Math.floor(i / kol) * h;
        ctx.setLineDash([1.2, 1]); ctx.strokeStyle = L.warna.abu; ctx.lineWidth = 0.3; ctx.strokeRect(x, y, w, h); ctx.setLineDash([]);
        sel(ctx, k, x, y, w, h, bhs);
      });
      ctx.restore(); return;
    }
    const n = d.ukuran, per = d.kartu.length, kolK = per === 4 ? 2 : 1, barK = per === 4 ? 2 : 2;
    const wK = area.w / kolK, hK = area.h / barK;
    d.kartu.forEach((isi, ki) => {
      const kx = area.x + (ki % kolK) * wK + 2, ky = area.y + Math.floor(ki / kolK) * hK + 2, kw = wK - 4, kh = hK - 4;
      L.kotakBulat(ctx, kx, ky, kw, kh, 4, '#FFFFFF', L.warna.garis, 0.7);
      ctx.font = L.fontPx(Math.min(8, kw * 0.1), 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = L.warna.aksen;
      ctx.fillText('BINGO', kx + kw / 2, ky + 6);
      const gx = kx + 3, gy = ky + 12, s = Math.min((kw - 6) / n, (kh - 15) / n);
      let j = 0;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const x = gx + c * s + ((kw - 6) - s * n) / 2, y = gy + r * s;
        ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.35; ctx.strokeRect(x, y, s, s);
        const tengah = n % 2 && r === (n - 1) / 2 && c === (n - 1) / 2;
        if (tengah) {
          ctx.fillStyle = L.warna.sorot1; ctx.fillRect(x + 0.2, y + 0.2, s - 0.4, s - 0.4);
          if (!L.gambarPustaka(ctx, 'pakrt_menghakimi', x + s * 0.15, y + 1, s * 0.7, s * 0.62)) L.stempel(ctx, x + s / 2, y + s * 0.42, s * 0.3, bhs, 0);
          ctx.fillStyle = L.warna.tinta; ctx.font = L.fontPx(Math.min(4, s * 0.16), 'judul'); ctx.fillText(L.datar(L.t('bebas', bhs === 'dwi' ? 'id' : bhs), ''), x + s / 2, y + s * 0.85);
        } else { sel(ctx, isi[j++], x, y, s, s, bhs); }
      }
    });
    ctx.restore();
  }

  L.mesin.bingo = {
    nama: { id: 'Bingo', en: 'Bingo' }, kelompok: 'permainan', tokoh: 'pipit_menang', tanpaKunci: true,
    opsiBawaan: { tema: 'hewan', tema2: '', ukuran: 3, panggil: false },
    opsiUI: [
      { kunci: 'tema', label: 'Tema', jenis: 'tema' },
      { kunci: 'tema2', label: 'Tema tambahan (untuk kartu 4×4 / 5×5)', jenis: 'tema', boleh_kosong: true },
      { kunci: 'ukuran', label: 'Ukuran kartu', jenis: 'pilih', pilihan: [['3', '3×3 (4 kartu per lembar)'], ['4', '4×4 (2 kartu)'], ['5', '5×5 (2 kartu)']] },
      { kunci: 'panggil', label: 'Lembar kartu panggil (untuk digunting)', jenis: 'centang' }
    ],
    judul: (opsi, bhs) => L.tb(opsi.panggil ? { id: 'Kartu panggil bingo', en: 'Bingo calling cards' } : { id: `Bingo ${L.ambilTema(opsi.tema).nama.id.toLowerCase()}`, en: `${L.ambilTema(opsi.tema).nama.en} Bingo` }, bhs),
    instruksi: (opsi, bhs) => L.tb(opsi.panggil
      ? { id: 'Gunting kartu-kartu ini, masukkan ke kotak, lalu ambil satu per satu dan sebutkan!', en: 'Cut out these cards, put them in a box, then draw and call them one by one!' }
      : L.ambilTema(opsi.tema).lembarIkon ? { id: 'Tandai gambar yang disebut. Satu baris penuh? Teriak BINGO!', en: 'Mark each picture that gets called. Full row? Shout BINGO!' } : { id: 'Tandai kata yang disebut. Satu baris penuh? Teriak BINGO!', en: 'Mark each word that gets called. Full row? Shout BINGO!' }, bhs),
    buat: (rng, opsi) => buatBingo(rng, opsi),
    gambar: gambarBingo,
    ringkas: opsi => `${opsi.tema}${opsi.tema2 ? '+' + opsi.tema2 : ''}, ${opsi.ukuran}×${opsi.ukuran}${opsi.panggil ? ', kartu panggil' : ''}`
  };
})();
