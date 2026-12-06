/* Mesin anak tambahan: huruf hijaiyah, belajar warna, dan mengenal hewan (bayangan, pilah habitat, makanan). */
window.KTT = window.KTT || {};
(function () {
  const L = KTT.L;
  L.mesin = L.mesin || {};
  const t = (id, en) => ({ id, en: en || id });
  const bh = (o, bhs) => L.tb(o, bhs);
  const garis = (ctx, x1, y1, x2, y2, w, warna, putus) => { ctx.save(); ctx.strokeStyle = warna || L.warna.abu; ctx.lineWidth = w || 0.3; if (putus) ctx.setLineDash(putus); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore(); };
  const titik = (ctx, x, y) => { ctx.save(); ctx.fillStyle = L.warna.garis; ctx.beginPath(); ctx.arc(x, y, 1.1, 0, Math.PI * 2); ctx.fill(); ctx.restore(); };

  /* ======================= HIJAIYAH ======================= */
  // 30 huruf seperti urutan Iqro; bunyi = konsonan untuk dibaca dengan harakat
  L.hijaiyah = [
    ['ا', 'Alif', ''], ['ب', 'Ba', 'b'], ['ت', 'Ta', 't'], ['ث', 'Tsa', 'ts'], ['ج', 'Jim', 'j'], ['ح', 'Ha', 'h'], ['خ', 'Kho', 'kh'], ['د', 'Dal', 'd'],
    ['ذ', 'Dzal', 'dz'], ['ر', 'Ro', 'r'], ['ز', 'Za', 'z'], ['س', 'Sin', 's'], ['ش', 'Syin', 'sy'], ['ص', 'Shod', 'sh'], ['ض', 'Dhod', 'dh'], ['ط', 'Tho', 'th'],
    ['ظ', 'Zho', 'zh'], ['ع', '\'Ain', '\''], ['غ', 'Ghoin', 'gh'], ['ف', 'Fa', 'f'], ['ق', 'Qof', 'q'], ['ك', 'Kaf', 'k'], ['ل', 'Lam', 'l'], ['م', 'Mim', 'm'],
    ['ن', 'Nun', 'n'], ['و', 'Wau', 'w'], ['ه', 'Ha\'', 'h'], ['لا', 'Lam Alif', ''], ['ء', 'Hamzah', ''], ['ي', 'Ya', 'y']
  ];
  const HARAKAT = [['َ', 'a', t('fathah')], ['ِ', 'i', t('kasrah')], ['ُ', 'u', t('dammah')]];
  const ARAB = u => `${u}px "Amiri", serif`;
  function hurufArab(ctx, s, x, y, u, gaya) {
    ctx.save(); ctx.font = ARAB(u); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl';
    if (gaya === 'putus') { ctx.setLineDash([u * 0.06, u * 0.05]); ctx.strokeStyle = '#8A7D84'; ctx.lineWidth = Math.max(0.35, u * 0.025); ctx.strokeText(s, x, y); }
    else if (gaya === 'rongga') { ctx.lineJoin = 'round'; ctx.strokeStyle = L.warna.garis; ctx.lineWidth = Math.max(0.5, u * 0.03); ctx.strokeText(s, x, y); ctx.fillStyle = '#FFFFFF'; ctx.fillText(s, x, y); }
    else { ctx.fillStyle = gaya || L.warna.tinta; ctx.fillText(s, x, y); }
    ctx.restore();
  }
  L.mesin.hijaiyah = {
    nama: t('Huruf hijaiyah', 'Hijaiyah letters'), kelompok: 'edukasi', tokoh: 'pipit_menunjuk',
    opsiBawaan: { varian: 'kenal', mulai: 1 },
    opsiUI: [{ kunci: 'varian', label: 'Kegiatan', jenis: 'pilih', pilihan: [['kenal', 'Kenali 30 huruf'], ['tebalkan', 'Menebalkan huruf (8 huruf)'], ['harakat', 'Membaca berharakat (8 huruf)'], ['pasangkan', 'Pasangkan huruf & nama (6 huruf)'], ['warnai', 'Mewarnai huruf besar (2 huruf)']] },
      { kunci: 'mulai', label: 'Mulai dari huruf ke- (1–30)', jenis: 'angka' }],
    judul: (opsi, bhs) => {
      const v = opsi.varian;
      return bh(v === 'kenal' ? t('Kenalan dengan Huruf Hijaiyah', 'Meet the Hijaiyah Letters') : v === 'tebalkan' ? t('Menebalkan Huruf Hijaiyah', 'Trace the Hijaiyah Letters')
        : v === 'harakat' ? t('Membaca Fathah, Kasrah, Dammah', 'Reading with Short Vowels') : v === 'pasangkan' ? t('Pasangkan Huruf dan Namanya', 'Match the Letters') : t('Mewarnai Huruf Hijaiyah', 'Colour the Letters'), bhs);
    },
    instruksi: (opsi, bhs) => {
      const v = opsi.varian;
      return bh(v === 'kenal' ? t('Tunjuk satu per satu sambil menyebut namanya, dari kanan ke kiri seperti membaca Al-Qur\'an.', 'Point to each letter and say its name.')
        : v === 'tebalkan' ? t('Tebalkan huruf yang bergaris putus, lalu tulis sendiri di kotak kosong.', 'Trace the dotted letters, then write your own in the empty box.')
          : v === 'harakat' ? t('Baca bersama: garis di atas dibaca a, di bawah dibaca i, wau kecil di atas dibaca u.', 'Read together: a line above says a, below says i, a small wau above says u.')
            : v === 'pasangkan' ? t('Tarik garis dari huruf ke namanya.', 'Draw a line from each letter to its name.') : t('Warnai hurufnya, lalu sebutkan namanya.', 'Colour the letters and say their names.'), bhs);
    },
    buat(rng, opsi) {
      const m = Math.max(0, Math.min(29, (Number(opsi.mulai) || 1) - 1));
      const ambil = n => Array.from({ length: n }, (_, i) => L.hijaiyah[(m + i) % 30]);
      if (opsi.varian === 'pasangkan') { const kiri = ambil(6); return { kiri, kanan: rng.kocok(kiri.map((_, i) => i)) }; }
      if (opsi.varian === 'harakat') return { huruf: ambil(10).filter(h => h[2] !== '' || h[1] === 'Alif').slice(0, 8) };
      return { huruf: opsi.varian === 'kenal' ? L.hijaiyah : ambil(opsi.varian === 'warnai' ? 2 : 8) };
    },
    gambar(ctx, area, d, og, konteks, opsi) {
      const v = opsi.varian;
      if (v === 'kenal') {
        const kol = 5, bar = 6, w = area.w / kol, h = area.h / bar;
        d.huruf.forEach((hf, i) => {
          const c = kol - 1 - (i % kol), r = Math.floor(i / kol), x = area.x + c * w, y = area.y + r * h; // kanan ke kiri
          L.kotakBulat(ctx, x + 1.5, y + 1.5, w - 3, h - 3, 3, [L.warna.sorot1, L.warna.sorot2, L.warna.sorot3][i % 3], L.warna.garis, 0.45);
          hurufArab(ctx, hf[0], x + w / 2, y + h * 0.42, Math.min(w, h) * 0.5);
          L.tulisPas(ctx, hf[1], x + 2, y + h - 6, w - 4, 3.8, { rata: 'center', jenis: 'judul' });
          L.tulisPas(ctx, String(i + 1), x + 3, y + 5.5, 6, 2.6, { warna: L.profilAktif.abuTeks });
        });
      } else if (v === 'tebalkan') {
        const h = area.h / d.huruf.length, kotak = Math.min(h - 3, area.w / 6);
        d.huruf.forEach((hf, i) => {
          const y = area.y + i * h;
          L.kotakBulat(ctx, area.x + area.w - kotak - 1, y + 1.5, kotak, h - 3, 3, L.warna.sorot1, L.warna.garis, 0.45);
          hurufArab(ctx, hf[0], area.x + area.w - kotak / 2 - 1, y + h * 0.46, (h - 3) * 0.62);
          L.tulisPas(ctx, hf[1], area.x + area.w - kotak - 1, y + h - 4, kotak, 2.8, { rata: 'center', jenis: 'judul' });
          for (let k = 0; k < 4; k++) {
            const x = area.x + area.w - kotak - 4 - (k + 1) * ((area.w - kotak - 4) / 4.4);
            ctx.save(); ctx.strokeStyle = L.warna.abuMuda; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.roundRect(x, y + 1.5, kotak * 0.95, h - 3, 2); ctx.stroke(); ctx.restore();
            if (k < 3) hurufArab(ctx, hf[0], x + kotak * 0.475, y + h * 0.46, (h - 3) * 0.62, 'putus');
          }
          garis(ctx, area.x, y + h, area.x + area.w, y + h, 0.25, L.warna.abuMuda);
        });
      } else if (v === 'harakat') {
        const h = area.h / (d.huruf.length + 0.6), cw = area.w / 4;
        ['', ...HARAKAT.map(x => x[2])].forEach((lab, c) => { if (lab) L.tulisPas(ctx, bh(lab, 'id'), area.x + area.w - (c + 1) * cw, area.y + h * 0.3, cw, 3.8, { rata: 'center', jenis: 'judul', warna: L.warna.aksen }); });
        d.huruf.forEach((hf, r) => {
          const y = area.y + h * 0.6 + r * h;
          L.kotakBulat(ctx, area.x + area.w - cw + 2, y + 1, cw - 4, h - 2, 3, L.warna.sorot1, L.warna.garis, 0.4);
          hurufArab(ctx, hf[0], area.x + area.w - cw / 2, y + h * 0.42, h * 0.5);
          L.tulisPas(ctx, hf[1], area.x + area.w - cw, y + h - 3.5, cw, 2.8, { rata: 'center', jenis: 'judul' });
          HARAKAT.forEach((hk, c) => {
            const x = area.x + area.w - (c + 2) * cw;
            ctx.save(); ctx.strokeStyle = L.warna.abuMuda; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.roundRect(x + 2, y + 1, cw - 4, h - 2, 3); ctx.stroke(); ctx.restore();
            hurufArab(ctx, (hf[0] === 'ا' ? 'أ' : hf[0]) + hk[0], x + cw / 2, y + h * 0.42, h * 0.5);
            L.tulisPas(ctx, (hf[2] || '') + hk[1], x, y + h - 3.5, cw, 3.4, { rata: 'center', jenis: 'judul', warna: L.warna.aksen });
          });
        });
      } else if (v === 'pasangkan') {
        const n = d.kiri.length, h = area.h / n, xa = area.x + area.w - 24, xb = area.x + 24;
        d.kiri.forEach((hf, i) => {
          const y = area.y + i * h + h / 2;
          L.kotakBulat(ctx, area.x + area.w - 36, y - h * 0.38, 34, h * 0.76, 4, L.warna.sorot1, L.warna.garis, 0.45);
          hurufArab(ctx, hf[0], area.x + area.w - 19, y, h * 0.48); titik(ctx, area.x + area.w - 39, y);
          const kn = d.kiri[d.kanan[i]];
          L.kotakBulat(ctx, area.x + 2, y - 6, 40, 12, 6, '#FFFFFF', L.warna.garis, 0.45);
          L.tulisPas(ctx, kn[1], area.x + 2, y, 40, 5, { rata: 'center', jenis: 'judul' }); titik(ctx, area.x + 45, y);
        });
        if (og.kunci) d.kiri.forEach((_, i) => { const j = d.kanan.indexOf(i); garis(ctx, area.x + area.w - 39, area.y + i * h + h / 2, area.x + 45, area.y + j * h + h / 2, 0.7, L.warna.jejak); });
      } else {
        const h = area.h / 2;
        d.huruf.forEach((hf, i) => {
          const y = area.y + i * h;
          hurufArab(ctx, hf[0], area.x + area.w / 2, y + h * 0.45, h * 0.62, 'rongga');
          L.teksRongga(ctx, hf[1], area.x + area.w / 2, y + h - 10, 12, area.w * 0.6);
          L.kilau(ctx, area.x + 16, y + 16, 3); L.kilau(ctx, area.x + area.w - 16, y + h - 26, 2.5);
        });
      }
    },
    tanpaKunciVarian: v => v !== 'pasangkan',
    ringkas: opsi => `${opsi.varian}, mulai ${opsi.mulai || 1}`
  };

  /* ======================= BELAJAR WARNA ======================= */
  const WARNA = [['merah', 'red', '#E5484D'], ['jingga', 'orange', '#F39237'], ['kuning', 'yellow', '#FFD43B'], ['hijau', 'green', '#4CAF50'], ['biru', 'blue', '#3B82F6'], ['ungu', 'purple', '#8E5CC9'],
    ['merah muda', 'pink', '#F49AC2'], ['cokelat', 'brown', '#8D5A3B'], ['hitam', 'black', '#2E2E2E'], ['putih', 'white', '#FFFFFF'], ['abu-abu', 'grey', '#9E9E9E'], ['emas', 'gold', '#D4AF37']];
  // ikon buah → warna yang dianjurkan
  const WARNA_BUAH = { pisang: 2, mangga: 3, rambutan: 0, durian: 3, salak: 7, semangka: 3, jeruk: 1, apel: 0, anggur: 5, nanas: 2, pepaya: 1, stroberi: 0 };
  L.mesin.belajar_warna = {
    nama: t('Belajar warna', 'Learning colours'), kelompok: 'edukasi', tokoh: 'pipit_menunjuk',
    opsiBawaan: { varian: 'kenal' },
    opsiUI: [{ kunci: 'varian', label: 'Kegiatan', jenis: 'pilih', pilihan: [['kenal', 'Kenali 12 warna'], ['sesuai', 'Warnai buah sesuai warnanya'], ['campur', 'Campur dua warna']] }],
    judul: (opsi, bhs) => bh(opsi.varian === 'kenal' ? t('Kenalan dengan Warna', 'Meet the Colours') : opsi.varian === 'sesuai' ? t('Warnai Sesuai Petunjuk', 'Colour by Instruction') : t('Kalau Dicampur Jadi Apa?', 'What Happens When We Mix?'), bhs),
    instruksi: (opsi, bhs) => bh(opsi.varian === 'kenal' ? t('Lihat contoh warnanya, warnai lingkaran kosong dengan warna yang sama, lalu tebalkan namanya.', 'Look at the colour, fill the empty circle with the same colour, then trace its name.')
      : opsi.varian === 'sesuai' ? t('Baca nama warnanya, lalu warnai setiap buah dengan warna itu.', 'Read the colour name and colour each fruit with it.') : t('Warnai dua lingkaran pertama, tebak hasil campurannya, lalu warnai lingkaran ketiga.', 'Colour the first two circles, guess the mix and colour the third.'), bhs),
    buat(rng, opsi) {
      if (opsi.varian === 'sesuai') { const tema = L.ambilTema('buah'); return { buah: rng.kocok(tema.kata.map((k, i) => ({ ...k, i }))).slice(0, 6) }; }
      return {};
    },
    gambar(ctx, area, d, og, konteks, opsi) {
      const bhs = konteks.bahasa;
      const nama = w => bhs === 'en' ? w[1] : bhs === 'dwi' ? `${w[0]} / ${w[1]}` : w[0];
      if (opsi.varian === 'kenal') {
        const kol = 3, bar = 4, w = area.w / kol, h = area.h / bar;
        WARNA.forEach((c, i) => {
          const x = area.x + (i % kol) * w, y = area.y + Math.floor(i / kol) * h, r = Math.min(w, h) * 0.2;
          ctx.save(); ctx.fillStyle = c[2]; ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.45;
          ctx.beginPath(); ctx.arc(x + w * 0.3, y + h * 0.4, r * 0.7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x + w * 0.68, y + h * 0.4, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
          L.teksRongga(ctx, nama(c), x + w / 2, y + h * 0.8, Math.min(8, h * 0.18), w - 8);
        });
      } else if (opsi.varian === 'sesuai') {
        const kol = 2, bar = 3, w = area.w / kol, h = area.h / bar;
        d.buah.forEach((k, i) => {
          const x = area.x + (i % kol) * w, y = area.y + Math.floor(i / kol) * h;
          const cw = WARNA[WARNA_BUAH[k.id] !== undefined ? WARNA_BUAH[k.id] : 0];
          L.kotakBulat(ctx, x + 2, y + 2, w - 4, h - 4, 4, '#FFFFFF', L.warna.garis, 0.45);
          const g = L.garisPustaka ? L.garisPustaka(k.ikon) : null;
          if (g) { const s = Math.min((w - 20) / g.width, (h - 26) / g.height); ctx.drawImage(g, x + (w - g.width * s) / 2, y + 6, g.width * s, g.height * s); }
          else L.tulisPas(ctx, '(ikon buah)', x, y + h * 0.4, w, 3, { rata: 'center', warna: L.warna.abu });
          ctx.save(); ctx.fillStyle = cw[2]; ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.arc(x + 12, y + h - 11, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
          L.tulisPas(ctx, `${bhs === 'en' ? k.en : k.id}: ${nama(cw)}`, x + 18, y + h - 11, w - 24, 4.4, { jenis: 'judul' });
        });
      } else {
        const soal = [[0, 2, 1], [4, 2, 3], [0, 4, 5], [0, 9, 6]];
        const h = area.h / soal.length;
        soal.forEach(([a, b, c], i) => {
          const y = area.y + i * h + h / 2, r = Math.min(h * 0.3, area.w / 12);
          const xs = [area.x + area.w * 0.14, area.x + area.w * 0.42, area.x + area.w * 0.8];
          [[a, xs[0]], [b, xs[1]]].forEach(([wi, x]) => { ctx.save(); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); L.tulisPas(ctx, nama(WARNA[wi]), x - r, y + r + 4, r * 2, 4, { rata: 'center', jenis: 'judul' }); });
          L.tulisPas(ctx, '+', (xs[0] + xs[1]) / 2 - 4, y, 8, 9, { rata: 'center', jenis: 'judul' });
          L.tulisPas(ctx, '=', (xs[1] + xs[2]) / 2 - 4, y, 8, 9, { rata: 'center', jenis: 'judul' });
          ctx.save(); ctx.fillStyle = og.kunci ? WARNA[c][2] : '#FFFFFF'; ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.5; ctx.setLineDash(og.kunci ? [] : [1.4, 1]); ctx.beginPath(); ctx.arc(xs[2], y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
          garis(ctx, xs[2] - r, y + r + 6, xs[2] + r, y + r + 6, 0.35, L.warna.garis);
          if (og.kunci) L.tulisPas(ctx, nama(WARNA[c]), xs[2] - r, y + r + 3.5, r * 2, 4, { rata: 'center', jenis: 'judul', warna: L.warna.jejak });
        });
      }
    },
    tanpaKunciVarian: v => v !== 'campur',
    ringkas: opsi => opsi.varian
  };

  /* ======================= MENGENAL HEWAN ======================= */
  // habitat ikon hewan: D = darat, A = air, U = udara
  const HABITAT = { kucing: 'D', anjing: 'D', ayam: 'D', sapi: 'D', kambing: 'D', kelinci: 'D', ikan: 'A', burung: 'U', 'kupu-kupu': 'U', orangutan: 'D', komodo: 'D', bekantan: 'D', harimau: 'D', badak: 'D', cenderawasih: 'U', 'jalak bali': 'U', anoa: 'D', tarsius: 'D', gajah: 'D', penyu: 'A', pesut: 'A' };
  const MAKANAN = { kucing: t('ikan', 'fish'), kelinci: t('wortel', 'carrot'), sapi: t('rumput', 'grass'), ayam: t('jagung', 'corn'), kambing: t('daun', 'leaves'), burung: t('biji-bijian', 'seeds'), 'kupu-kupu': t('nektar bunga', 'flower nectar'), anjing: t('tulang', 'bone'), orangutan: t('buah-buahan', 'fruit'), penyu: t('rumput laut', 'seagrass') };
  const kataHewan = () => { const a = L.ambilTema('hewan'), b = L.ambilTema('satwa_id'); return [...(a.kata || []), ...(b.kata || [])].filter(k => HABITAT[k.id]); };
  function siluet(img, warna) {
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = warna; g.fillRect(0, 0, c.width, c.height); return c;
  }
  const pasDi = (ctx, img, x, y, w, h) => { const s = Math.min(w / img.width, h / img.height); ctx.drawImage(img, x + (w - img.width * s) / 2, y + (h - img.height * s) / 2, img.width * s, img.height * s); };
  L.mesin.hewan = {
    nama: t('Mengenal hewan', 'Learning animals'), kelompok: 'edukasi', tokoh: 'pipit_mencari',
    opsiBawaan: { varian: 'bayangan' },
    opsiUI: [{ kunci: 'varian', label: 'Kegiatan', jenis: 'pilih', pilihan: [['bayangan', 'Tebak bayangan'], ['habitat', 'Darat, air, atau udara?'], ['makanan', 'Makanan kesukaannya']] }],
    judul: (opsi, bhs) => bh(opsi.varian === 'bayangan' ? t('Bayangan Siapa Ini?', 'Whose Shadow Is This?') : opsi.varian === 'habitat' ? t('Darat, Air, atau Udara?', 'Land, Water or Air?') : t('Apa Makanan Kesukaanku?', 'What Do I Like to Eat?'), bhs),
    instruksi: (opsi, bhs) => bh(opsi.varian === 'bayangan' ? t('Tarik garis dari hewan ke bayangannya.', 'Draw a line from each animal to its shadow.') : opsi.varian === 'habitat' ? t('Lingkari tempat tinggal setiap hewan.', 'Circle where each animal lives.') : t('Tarik garis dari hewan ke makanannya.', 'Draw a line from each animal to its food.'), bhs),
    buat(rng, opsi) {
      let pool = kataHewan();
      if (opsi.varian === 'makanan') pool = pool.filter(k => MAKANAN[k.id]);
      if (opsi.varian === 'habitat') { const a = rng.kocok(pool.filter(k => HABITAT[k.id] === 'A')).slice(0, 2), u = rng.kocok(pool.filter(k => HABITAT[k.id] === 'U')).slice(0, 2), dd = rng.kocok(pool.filter(k => HABITAT[k.id] === 'D')).slice(0, 4); return { hewan: rng.kocok([...a, ...u, ...dd]) }; }
      const hewan = rng.kocok(pool).slice(0, 5);
      return { hewan, urut: rng.kocok(hewan.map((_, i) => i)) };
    },
    gambar(ctx, area, d, og, konteks, opsi) {
      const bhs = konteks.bahasa, nm = k => bhs === 'en' ? k.en : k.id;
      if (opsi.varian === 'habitat') {
        const kol = 2, bar = 4, w = area.w / kol, h = area.h / bar;
        const opsiH = [['D', t('darat', 'land')], ['A', t('air', 'water')], ['U', t('udara', 'air')]];
        d.hewan.forEach((k, i) => {
          const x = area.x + (i % kol) * w, y = area.y + Math.floor(i / kol) * h;
          L.kotakBulat(ctx, x + 2, y + 2, w - 4, h - 4, 4, '#FFFFFF', L.warna.garis, 0.45);
          const img = L.pustaka && L.pustaka.ambil(k.ikon);
          if (img) pasDi(ctx, img, x + 6, y + 5, w * 0.42, h - 16); else L.tulisPas(ctx, '(ikon)', x + 6, y + h / 2, w * 0.42, 3, { rata: 'center', warna: L.warna.abu });
          L.tulisPas(ctx, nm(k), x + 6, y + h - 7, w * 0.42, 4, { rata: 'center', jenis: 'judul' });
          opsiH.forEach(([kode, lab], j) => {
            const yy = y + 8 + j * ((h - 14) / 3), xx = x + w * 0.55;
            L.tulisPas(ctx, bh(lab, bhs === 'dwi' ? 'id' : bhs), xx, yy + 3, w * 0.38, 4.2, { rata: 'center', jenis: 'judul' });
            if (og.kunci && HABITAT[k.id] === kode) { ctx.save(); ctx.strokeStyle = L.warna.jejak; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.ellipse(xx + w * 0.19, yy + 3, w * 0.17, 4.2, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
          });
        });
        return;
      }
      const n = d.hewan.length, h = area.h / n, kotak = Math.min(h - 4, area.w * 0.3);
      d.hewan.forEach((k, i) => {
        const y = area.y + i * h + h / 2;
        const img = L.pustaka && L.pustaka.ambil(k.ikon);
        L.kotakBulat(ctx, area.x + 2, y - kotak / 2, kotak, kotak, 4, L.warna.sorot1, L.warna.garis, 0.45);
        if (img) pasDi(ctx, img, area.x + 5, y - kotak / 2 + 3, kotak - 6, kotak - 6); else L.tulisPas(ctx, nm(k), area.x + 2, y, kotak, 4, { rata: 'center', jenis: 'judul' });
        titik(ctx, area.x + kotak + 5, y);
        const kn = d.hewan[d.urut[i]], xk = area.x + area.w - kotak - 2;
        if (opsi.varian === 'bayangan') {
          L.kotakBulat(ctx, xk, y - kotak / 2, kotak, kotak, 4, '#FFFFFF', L.warna.garis, 0.45);
          const im2 = L.pustaka && L.pustaka.ambil(kn.ikon);
          if (im2) pasDi(ctx, siluet(im2, '#3A3340'), xk + 3, y - kotak / 2 + 3, kotak - 6, kotak - 6); else L.tulisPas(ctx, '?', xk, y, kotak, 8, { rata: 'center', jenis: 'judul' });
        } else {
          L.kotakBulat(ctx, xk, y - 7, kotak, 14, 7, '#FFFFFF', L.warna.garis, 0.45);
          L.tulisPas(ctx, bh(MAKANAN[kn.id], bhs === 'dwi' ? 'id' : bhs), xk + 2, y, kotak - 4, 5, { rata: 'center', jenis: 'judul' });
        }
        titik(ctx, xk - 3, y);
      });
      if (og.kunci) d.hewan.forEach((_, i) => { const j = d.urut.indexOf(i); garis(ctx, area.x + kotak + 5, area.y + i * h + h / 2, area.x + area.w - kotak - 5, area.y + j * h + h / 2, 0.7, L.warna.jejak); });
    },
    ringkas: opsi => opsi.varian
  };
})();
