/* Pabrik Main · Promosi: teks (lynk, IG feed, story, reels, threads), gambar lynk, carousel IG, video carousel, bundling worksheet */
(function () {
  'use strict';
  const LEMBAR_QR = ['★ Warung Pak RT: Main Jualan', '★ Paspor Keliling Nusantara', '★ Misi Rahasia Pak RT Detektif', '★ Jurnal Penjelajah Kebun', '★ Dapur Kecil Bu Sigap', '★ Rumah Kertas Pak RT', '★ Bikin Komikmu Sendiri', '★ Kotak Surat Pak RT (30 hari)'];
  const RESEP_LEMBAR = LEMBAR_QR.concat(['★ Paket Mengenal Hewan', '★ Belajar Warna bareng Pipit', '★ Belajar Huruf Hijaiyah bareng Pipit', '★ Template Celengan & Tantangan Nabung', '★ Poster Kamar Anak · Kos Tanggal Tua',
    '★ Stiker Kos Tanggal Tua (tokoh + label)', '★ Bingo & Permainan Pesta', '★ Paket Ramadan & Lebaran (keluarga)', '★ Perlengkapan Guru & Kelas', 'Lembar kerja mewarnai transportasi dan belajar menulis']);
  const KANAL = [['lynk', '🛍️ Deskripsi lynk'], ['feed', '📸 Caption IG feed'], ['story', '📱 Story (teks slide)'], ['reels', '🎬 Reels'], ['threads', '🧵 Threads']];
  const rp = n => 'Rp' + Math.round(n).toLocaleString('id-ID');
  let pilih = 'SEMUA', bundelId = '', varian = 0;

  // ---------- data paket ----------
  function info(id) {
    const PM = window.PM, S = PM.S;
    const W = { SEMUA: 1, DUNIA2: 2, DUNIA3: 3, INDUK: 0 };
    const hargaGerbang = S.harga.SEMUA + S.harga.DUNIA2 + S.harga.DUNIA3;
    if (id in W) {
      const n = W[id];
      if (n === 0) {
        const per = [1, 2, 3].map(k => ({ n: k, nama: PM.NAMA_DUNIA(k), isi: S.tema.filter(t => PM.duniaDari(t) === k) }));
        return { id, n: 0, emoji: '🗝️', nama: 'Kunci Induk Taman Main', sub: '3 dunia · ' + per.reduce((a, d) => a + jumlahMain(d), 0) + '+ permainan',
          isi: per.map(d => ({ nama: d.nama + ' (' + (d.n === 1 ? d.isi.length + ' tema' : d.isi.length + ' permainan') + ')', ikon: d.n === 1 ? 'pohon' : (S.dunia[d.n] || {}).ikon || 'pintu' })),
          ikonKolase: per.flatMap(d => d.isi.slice(0, 3)).map(t => t.ikon), gratis: S.tema.filter(t => t.gratis).map(t => t.nama),
          harga: S.harga.INDUK, normal: hargaGerbang, warna: ['#2F8F4E', '#4CA4A5', '#C0612B'], tagar: ['#mainsambilbelajar', '#edukasianak', '#permainananak', '#anakkreatif', '#belajardirumah'] };
        function jumlahMain(d) { return d.n === 1 ? d.isi.reduce((a, t) => a + t.permainan.length, 0) : d.isi.length; }
      }
      const isi = S.tema.filter(t => PM.duniaDari(t) === n), d = n === 1 ? { nama: 'Taman Main', warna: ['#4CA4A5', '#8FD3D4'] } : S.dunia[n];
      const total = n === 1 ? isi.reduce((a, t) => a + t.permainan.length, 0) : isi.length;
      return { id, n, emoji: n === 1 ? '🌳' : n === 2 ? '🏕️' : '🏠', nama: (n === 1 ? 'Taman Main' : d.nama), sub: n === 1 ? isi.length + ' tema · ' + total + ' permainan' : total + ' permainan',
        isi: isi.map(t => ({ nama: t.nama, ikon: t.ikon, gratis: t.gratis, ket: n === 1 ? t.permainan.length + ' permainan' : '' })), ikonKolase: isi.map(t => t.ikon),
        gratis: isi.filter(t => t.gratis).map(t => t.nama), harga: S.harga[id], normal: 0, warna: d.warna,
        tagar: n === 1 ? ['#mainsambilbelajar', '#edukasianak', '#belajarsambilbermain', '#permainananak'] : n === 2 ? ['#permainananak', '#asahotak', '#mainsambilbelajar', '#anakkreatif'] : ['#anakkreatif', '#belajarmenulis', '#kegiatananak', '#mainsambilbelajar'] };
    }
    const t = PM.temaById(id);
    return { id, n: PM.duniaDari(t), emoji: '🎈', nama: t.nama, sub: PM.duniaDari(t) === 1 ? t.permainan.length + ' permainan' : 'Permainan ' + PM.NAMA_DUNIA(PM.duniaDari(t)),
      isi: PM.duniaDari(t) === 1 ? t.permainan.map(m => ({ nama: PM.MESIN[m] || m, ikon: t.ikon })) : [{ nama: t.nama, ikon: t.ikon }], ikonKolase: (t.item || []).filter(i => i.img).slice(0, 9).map(i => i.img).concat([t.ikon]),
      gratis: [], harga: t.harga || 19000, normal: 0, warna: t.warna, tagar: ['#mainsambilbelajar', '#permainananak', '#edukasianak'] };
  }
  const bundel = () => (window.PM.S.bundling || []).find(b => b.id === bundelId && b.paket === pilih);

  // ---------- teks ----------
  const HOOK = {
    1: ['Main sambil belajar, langsung dari HP 📱', 'Hewan, buah, angka, sampai belajar uang, semuanya lewat permainan! 🎈', 'Waktu layar yang lebih bermanfaat untuk si kecil ✨'],
    2: ['Petualangan seru di luar rumah bareng Pak RT 🏕️', 'Labirin, kolam pancing, kembang api, dan banyak lagi! 🎣', 'Asah otak sambil bermain, tanpa iklan 🧠'],
    3: ['Main di rumah Pak RT: masak, berdandan, mewarnai 🏠', 'Latihan menulis, mengenal jam, sampai merawat Pak RT! ✏️', 'Kreatif dan mandiri, semua di satu tempat 🎨'],
    0: ['Satu kunci untuk tiga dunia permainan 🗝️', 'Paling hemat: semua gerbang Taman Main sekaligus 💛', 'Hadiah terbaik untuk si kecil: tiga dunia, puluhan permainan 🎁']
  };
  const USIA = '4–7 tahun';
  function hargaTeks(I, B) {
    if (B) return 'Harga normal ' + rp(B.normal) + ' → sekarang ' + rp(B.harga) + ' (hemat ' + rp(B.normal - B.harga) + ')';
    if (I.n === 0) return rp(I.harga) + ' untuk ketiga dunia (hemat ' + rp(I.normal - I.harga) + ' dibanding beli satu per satu)';
    return rp(I.harga);
  }
  const brief = () => (window.PM_brief && window.PM_brief.paket === pilih ? window.PM_brief : null);
  const ajakanPendek = () => { const br = brief(); return br && br.caraAjakan === 'dm' && br.kataKunci ? 'Komen ' + br.kataKunci + ' ✨' : 'Link di bio ✨'; };
  const hookAktif = I => { const br = brief(); return br ? br.hook : (HOOK[I.n] || HOOK[1])[varian % 3]; };
  function teks(kanal) {
    let t = teks0(kanal); const br = brief(); if (!br) return t;
    const I = info(pilih), h0 = (HOOK[I.n] || HOOK[1])[varian % 3];
    const ajak = br.cta + (br.caraAjakan === 'dm' && br.kataKunci ? ' Komen ' + br.kataKunci + ', nanti aku kirim lewat DM.' : '');
    t = t.split(h0).join(br.hook).replace(/Link-nya ada di bio ✨/g, ajak).replace(/· link di bio\./g, '· ' + ajak);
    return t;
  }
  function teks0(kanal) {
    const PM = window.PM, S = PM.S, I = info(pilih), B = bundel(), v = varian % 3;
    const hook = (HOOK[I.n] || HOOK[1])[v];
    const alamat = (S.alamat || 'https://main.littlefindsbylia.my.id/').replace(/^https?:\/\//, '').replace(/\/$/, '');
    const daftar = I.isi.map(x => (I.n === 1 ? '• ' + x.nama + (x.gratis ? ' (gratis dicoba)' : '') + (x.ket ? ' · ' + x.ket : '') : '• ' + x.nama + (x.gratis ? ' (gratis dicoba)' : ''))).join('\n');
    const pendek = I.isi.slice(0, 4).map(x => x.nama.replace(/ \(.+\)$/, '')).join(', ') + (I.isi.length > 4 ? ', dan lainnya' : '');
    const tagar = ['#littlefindsbylia'].concat(I.tagar, B ? ['#worksheetanak', '#printableanak'] : []).join(' ');
    const judul = B ? B.nama : I.nama;
    const ajakLain = I.n === 0 || B ? '' : '\nMau semua dunia? Ambil Kunci Induk ' + rp(S.harga.INDUK) + '.';
    const keunggulan = '✓ Dua tingkat: Mudah (4–5 th) & Sedang (6–7 th)\n✓ Bisa dimainkan tanpa internet setelah dibuka sekali\n✓ Tanpa iklan, tanpa login, ada batas waktu main';
    const bonus = B ? '\n\n+ BONUS VERSI CETAK\n' + B.worksheet + ' (PDF siap cetak)' : '';
    const adaQr = B && LEMBAR_QR.some(n => B.worksheet.indexOf(n.replace('★ ', '').split(' (')[0]) >= 0);
    const qrTeks = adaQr ? '\n\n📱 Kertas yang bisa "membuka" HP: worksheet-nya punya QR yang langsung membuka permainan di Taman Main, plus stiker hadiah eksklusif di Buku Stiker setelah misinya selesai.' : '';
    if (kanal === 'lynk') return [
      I.emoji + ' ' + judul.toUpperCase(), I.sub + ' untuk anak ' + USIA + (B ? ' + versi cetak' : ''), '', hook, '',
      'ISINYA', daftar + bonus + qrTeks, '', 'KENAPA ORANG TUA SUKA', keunggulan, '',
      'CARA MEMBUKA (± 1 MENIT)', '1. Setelah membeli, unduh Kartu Akses (PDF)' + (B ? ' dan PDF worksheet' : '') + '.', '2. Buka ' + alamat + ' atau pindai QR di kartu.',
      '3. Ketuk 👪 di pojok kanan atas, jawab soal perkalian.', '4. Masukkan kode dari kartu, lalu ketuk Buka. Selesai! 🎉', '',
      '💡 Pasang di layar utama HP: Chrome ⋮ › Tambahkan ke layar utama (iPhone: Safari › Bagikan › Tambahkan ke Layar Utama).', '',
      '💰 ' + hargaTeks(I, B) + ajakLain, I.gratis.length ? '🎈 Coba gratis dulu: ' + I.gratis.join(', ') + ' di ' + alamat : ''].filter((x, i, a) => !(x === '' && a[i - 1] === '')).join('\n').trim();
    if (kanal === 'feed') return [hook, '', [
      I.nama + ' berisi ' + I.sub + ' untuk anak ' + USIA + ': ' + pendek + '.',
      'Si kecil bisa belajar sambil bermain bareng Pak RT, cukup dari HP.',
      I.nama + ' siap menemani si kecil: ' + I.sub + ', tinggal buka di HP.'][v] + (B ? '\nPlus versi cetaknya: ' + B.worksheet + '!' + (adaQr ? ' Ada QR yang membuka permainan & stiker hadiah di HP 📱' : '') : ''), '',
      '✓ Tanpa iklan & tanpa login\n✓ Bisa dimainkan tanpa internet\n✓ Ada pengatur batas waktu main', '',
      '💰 ' + hargaTeks(I, B), 'Link-nya ada di bio ✨', '', tagar].join('\n');
    if (kanal === 'story') return [
      'SLIDE 1 · ' + ['Anakmu suka main HP? 📱', 'Cari kegiatan seru untuk si kecil? 🎈', 'Belajar bisa semenyenangkan ini! ✨'][v],
      'SLIDE 2 · ' + I.nama + ': ' + I.sub + (B ? ' + versi cetak' : ''), 'SLIDE 3 · Tanpa iklan · bisa offline · ada batas waktu main',
      'SLIDE 4 · ' + hargaTeks(I, B) + ' · Ketuk link 👆', '', 'Saran stiker: polling "Anakmu suka tema apa?" di slide 1, stiker tautan ke lynk di slide 4.'].join('\n');
    if (kanal === 'reels') return [
      'NASKAH 15–20 DETIK', '0–3 dtk · Teks besar: "' + ['POV: main HP tapi sambil belajar', 'Coba lihat si kecil main ini 👀', 'Bukan game biasa!'][v] + '"',
      '3–11 dtk · Rekam layar (Pabrik Main › Pratinjau & Rekam › mode rekam): tampilkan 3–4 permainan dari ' + I.nama + ' (' + pendek + ').',
      '11–15 dtk · Teks: "Tanpa iklan · bisa offline · ' + I.sub + '"' + (B ? ' + tampilkan worksheet cetaknya' : ''),
      '15–18 dtk · Teks: "' + rp(B ? B.harga : I.harga) + ' · Link di bio ✨"', '', 'CAPTION REELS', hook + ' ' + I.nama + ': ' + I.sub + ' untuk anak ' + USIA + '. Link-nya ada di bio ✨', tagar].join('\n');
    if (kanal === 'threads') return [
      'Lagi cari kegiatan yang bikin waktu layar si kecil lebih bermanfaat? ' + I.nama + ' isinya ' + I.sub + ', tanpa iklan dan bisa dimainkan offline.',
      'Bikin permainan belajar untuk anak itu ternyata seru. ' + I.nama + ' sekarang sudah bisa dimainkan: ' + pendek + '.',
      'Satu hal yang saya pegang waktu membuat ' + I.nama + ': tanpa iklan, tanpa login, dan ada batas waktu main. Isinya ' + I.sub + '.'][v] + '\n\n' + hargaTeks(I, B) + ' · link di bio.';
    return '';
  }

  // ---------- gambar ----------
  const muat = src => window.PM.muatGambar(src);
  const srcIk = ik => ik.includes('/') ? window.PM.ASET + ik : (window.PM.S.emojiBaru[ik] ? window.PM.S.emojiBaru[ik].data : window.PM.ASET + 'aset/emoji/' + ik + '.webp');
  async function siapFont() { await document.fonts.load('80px "Lilita One"'); await document.fonts.load('40px "Patrick Hand"'); }
  function latar(x, W, H, warna) {
    const g = x.createLinearGradient(0, 0, W, H); warna.forEach((w, i) => g.addColorStop(i / Math.max(1, warna.length - 1), w)); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,.14)'; for (let i = 0; i < 16; i++) { x.beginPath(); x.arc((i * 233) % W, (i * 151) % H, 26 + (i % 4) * 16, 0, 7); x.fill(); }
  }
  function tulis(x, t, X, Y, ukuran, warna, rata, font, maks) {
    x.font = ukuran + 'px "' + (font || 'Lilita One') + '"'; x.fillStyle = warna || '#fff'; x.textAlign = rata || 'center';
    if (maks) { const kata = t.split(' '); let br = '', y = Y; for (const k of kata) { const c = br ? br + ' ' + k : k; if (x.measureText(c).width > maks && br) { x.fillText(br, X, y); br = k; y += ukuran * 1.15; } else br = c; } x.fillText(br, X, y); return y; }
    x.fillText(t, X, Y); return Y;
  }
  // judul: kecilkan sampai muat 1 baris (min 70%), bila tetap tidak muat jadi 2 baris. Mengembalikan geseran (px) untuk elemen di bawahnya.
  function judul(x, t, X, Y, ukuran, maks) {
    let u = ukuran; x.font = u + 'px "Lilita One"';
    while (x.measureText(t).width > maks && u > ukuran * .7) { u -= 2; x.font = u + 'px "Lilita One"'; }
    if (x.measureText(t).width <= maks) { tulis(x, t, X, Y, u, '#fff'); return 0; }
    const yAkhir = tulis(x, t, X, Y - u * .55, u, '#fff', 'center', null, maks);
    return yAkhir - Y;
  }
  function kotakPutih(x, X, Y, w, h, r) { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(X, Y, w, h, r || 30); x.fill(); }
  async function gambarAset(I, B) {
    const a = { pak: await muat(window.PM.ASET + 'aset/pakrt/sapa.webp'), senang: await muat(window.PM.ASET + 'aset/pakrt/senang.webp'), ikon: [] };
    for (const ik of I.ikonKolase.slice(0, 12)) a.ikon.push(await muat(srcIk(ik)));
    a.isi = []; for (const z of I.isi.slice(0, 9)) a.isi.push(await muat(srcIk(z.ikon)));
    if (B && B.sampul) a.ws = await muat(B.sampul);
    return a;
  }
  function pakBulat(x, im, cx, cy, r) { if (!im) return; x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); x.drawImage(im, cx - r, cy - r, r * 2, r * 2); x.restore(); x.lineWidth = 10; x.strokeStyle = '#fff'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); }
  function hargaBadge(x, I, B, cx, cy, sk) {
    sk = sk || 1; const harga = rp(B ? B.harga : I.harga);
    x.fillStyle = '#FFD678'; x.beginPath(); x.roundRect(cx - 230 * sk, cy - 70 * sk, 460 * sk, 140 * sk, 70 * sk); x.fill();
    tulis(x, harga, cx, cy + 28 * sk, 84 * sk, '#3B2F2F');
    const normal = B ? B.normal : I.n === 0 ? I.normal : 0, akhir = B ? B.harga : I.harga;
    if (normal > akhir) {
      const coret = rp(normal), tx = cx - 70 * sk, ty = cy - 92 * sk;
      x.save(); x.font = 54 * sk + 'px "Lilita One"'; x.textAlign = 'center'; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 8 * sk; x.shadowOffsetY = 2 * sk;
      x.fillStyle = '#FFF3C4'; x.fillText(coret, tx, ty); const w = x.measureText(coret).width; x.shadowColor = 'transparent';
      x.strokeStyle = '#E8574B'; x.lineWidth = 6 * sk; x.lineCap = 'round'; x.beginPath(); x.moveTo(tx - w / 2 - 6 * sk, ty - 10 * sk); x.lineTo(tx + w / 2 + 6 * sk, ty - 26 * sk); x.stroke();
      // pita hemat
      const pt = 'hemat ' + rp(normal - akhir); x.font = 36 * sk + 'px "Lilita One"'; const pw = x.measureText(pt).width + 40 * sk;
      x.translate(tx + w / 2 + 22 * sk + pw / 2, ty - 18 * sk); x.rotate(-.1);
      x.fillStyle = '#E8574B'; x.beginPath(); x.roundRect(-pw / 2, -28 * sk, pw, 56 * sk, 28 * sk); x.fill();
      x.fillStyle = '#fff'; x.fillText(pt, 0, 13 * sk); x.restore();
    }
  }
  // gambar lynk 1080×1080
  async function gambarLynk(kv) {
    await siapFont(); const I = info(pilih), B = bundel(), a = await gambarAset(I, B), x = kv.getContext('2d'), W = 1080;
    latar(x, W, W, I.warna); x.shadowColor = 'rgba(0,0,0,.18)'; x.shadowOffsetY = 6;
    const dy = Math.max(0, judul(x, B ? 'Paket Main + Cetak' : I.nama, W / 2, 140, 104, 980));
    x.shadowColor = 'transparent';
    tulis(x, I.sub + ' · usia ' + USIA, W / 2, 210 + dy, 44, '#FFF6D0', 'center', 'Patrick Hand');
    const nIkon = dy || a.ws ? 3 : 6;
    a.ikon.slice(0, nIkon).forEach((im, i) => { const cx = 220 + (i % 3) * 320, cy = 400 + dy + Math.floor(i / 3) * 240; kotakPutih(x, cx - 110, cy - 100, 220, 200, 34); if (im) x.drawImage(im, cx - 80, cy - 80, 160, 160); });
    if (a.ws) { x.save(); x.translate(860, 650); x.rotate(.08); x.fillStyle = '#fff'; x.fillRect(-120, -160, 240, 320); x.drawImage(a.ws, -110, -150, 220, 300); x.restore(); }
    pakBulat(x, a.pak, 150, 900, 110);
    hargaBadge(x, I, B, a.ws ? 520 : 640, 900, .9);
    tulis(x, 'Tanpa iklan · bisa offline', a.ws ? 520 : 640, 1010, 34, '#fff', 'center', 'Patrick Hand');
    tulis(x, '@littlefindsbylia', W / 2, 1062, 30, 'rgba(255,255,255,.9)', 'center', 'Patrick Hand');
  }
  // carousel 1080×1350
  async function slideCarousel() {
    await siapFont(); const I = info(pilih), B = bundel(), a = await gambarAset(I, B), W = 1080, H = 1350, out = [];
    const baru = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); latar(x, W, H, I.warna); out.push(c); return x; };
    let x = baru(); // 1 sampul
    pakBulat(x, a.pak, W / 2, 330, 190);
    x.shadowColor = 'rgba(0,0,0,.2)'; x.shadowOffsetY = 6; const dy1 = Math.max(0, judul(x, I.nama, W / 2, 660, 110, 980)); x.shadowColor = 'transparent';
    tulis(x, hookAktif(I).replace(/\s\S+$/, m => /\p{Emoji}/u.test(m) ? '' : m), W / 2, 760 + dy1, 50, '#FFF6D0', 'center', 'Patrick Hand', 900);
    a.ikon.slice(0, 5).forEach((im, i) => { const cx = 170 + i * 185; kotakPutih(x, cx - 80, 930, 160, 160, 30); if (im) x.drawImage(im, cx - 60, 950, 120, 120); });
    tulis(x, 'Geser ➜', W - 80, H - 60, 44, '#fff', 'right');
    x = baru(); // 2 isi
    tulis(x, I.n === 1 ? 'Isinya ' + I.isi.length + ' tema' : 'Isinya', W / 2, 150, 92, '#fff');
    const kol = I.isi.length > 4 ? 3 : 2, lebar = (W - 120) / kol;
    I.isi.slice(0, 9).forEach((z, i) => { const cx = 60 + lebar * (i % kol) + lebar / 2, cy = 300 + Math.floor(i / kol) * 300; kotakPutih(x, cx - lebar / 2 + 14, cy - 80, lebar - 28, 270, 30);
      if (a.isi[i]) x.drawImage(a.isi[i], cx - 70, cy - 60, 140, 140); tulis(x, z.nama.replace(/ \(.+\)$/, ''), cx, cy + 125, 36, '#3B2F2F', 'center', null, lebar - 50);
      if (z.gratis) { x.fillStyle = '#FFD678'; x.beginPath(); x.roundRect(cx + lebar / 2 - 120, cy - 70, 90, 40, 20); x.fill(); tulis(x, 'GRATIS', cx + lebar / 2 - 75, cy - 40, 24, '#3B2F2F'); } });
    if (I.isi.length > 9) tulis(x, '+ ' + (I.isi.length - 9) + ' lainnya', W / 2, H - 70, 44, '#fff');
    x = baru(); // 3 keunggulan
    tulis(x, 'Kenapa orang tua suka', W / 2, 170, 80, '#fff', 'center', null, 960);
    [['🎚️', 'Dua tingkat kesulitan', 'Mudah 4–5 th · Sedang 6–7 th'], ['📶', 'Bisa tanpa internet', 'cukup buka sekali'], ['🚫', 'Tanpa iklan, tanpa login', 'aman untuk anak'], ['⏰', 'Batas waktu main', 'diatur orang tua']].forEach(([e, j, k], i) => {
      const y = 320 + i * 230; kotakPutih(x, 80, y, W - 160, 190, 36); x.font = '96px sans-serif'; x.textAlign = 'center'; x.fillText(e, 190, y + 130);
      tulis(x, j, 290, y + 90, 52, '#3B2F2F', 'left'); tulis(x, k, 290, y + 145, 38, '#6B5E52', 'left', 'Patrick Hand'); });
    x = baru(); // 4 cara akses
    tulis(x, 'Cara membuka ± 1 menit', W / 2, 170, 78, '#fff', 'center', null, 960);
    [['🛍️', 'Beli di lynk', 'link di bio @littlefindsbylia'], ['📄', 'Unduh Kartu Akses', 'berisi kode & QR'], ['👪', 'Buka Pojok Orang Tua', 'tombol di pojok kanan atas'], ['🔑', 'Masukkan kode', 'semua terbuka! 🎉']].forEach(([e, j, k], i) => {
      const y = 300 + i * 240; kotakPutih(x, 80, y, W - 160, 200, 36);
      x.fillStyle = '#FFD678'; x.beginPath(); x.arc(170, y + 100, 60, 0, 7); x.fill(); tulis(x, String(i + 1), 170, y + 128, 76, '#3B2F2F');
      x.font = '70px sans-serif'; x.textAlign = 'center'; x.fillText(e, W - 190, y + 125);
      tulis(x, j, 270, y + 95, 52, '#3B2F2F', 'left'); tulis(x, k, 270, y + 150, 38, '#6B5E52', 'left', 'Patrick Hand'); });
    if (B) { x = baru(); // bonus cetak
      tulis(x, '+ Versi cetak', W / 2, 170, 96, '#fff'); tulis(x, B.worksheet, W / 2, 250, 46, '#FFF6D0', 'center', 'Patrick Hand', 940);
      if (a.ws) { x.save(); x.translate(W / 2, 760); x.rotate(-.04); x.fillStyle = '#fff'; x.fillRect(-300, -400, 600, 800); x.drawImage(a.ws, -280, -380, 560, 760); x.restore(); }
      else { kotakPutih(x, 190, 380, 700, 760, 30); tulis(x, '📄 PDF siap cetak', W / 2, 780, 60, '#3B2F2F'); } }
    x = baru(); // harga
    pakBulat(x, a.senang || a.pak, W / 2, 330, 180);
    const dy6 = Math.max(0, judul(x, B ? B.nama : I.nama, W / 2, 610, 84, 960));
    tulis(x, I.sub + (B ? ' + versi cetak' : ''), W / 2, 690 + dy6, 46, '#FFF6D0', 'center', 'Patrick Hand');
    hargaBadge(x, I, B, W / 2, 920 + dy6 / 2, 1.1);
    tulis(x, ajakanPendek(), W / 2, 1160, 80, '#fff');
    tulis(x, '@littlefindsbylia', W / 2, H - 50, 36, 'rgba(255,255,255,.9)', 'center', 'Patrick Hand');
    return out;
  }

  // ---------- video carousel 1080×1350, 10 detik ----------
  const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
  const lenting = t => { t = Math.min(1, Math.max(0, t)); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  function frameVideo(x, I, B, a, t) {
    const W = 1080, H = 1350; latar(x, W, H, I.warna);
    const sk = lenting(t / .8); if (sk > 0) pakBulat(x, a.pak, W / 2, 300, 170 * sk);
    x.globalAlpha = ease((t - .4) / .6); const dyv = Math.max(0, judul(x, I.nama, W / 2, 590 - 40 * (1 - ease((t - .4) / .6)), 104, 980));
    tulis(x, I.sub, W / 2, 670 + dyv, 48, '#FFF6D0', 'center', 'Patrick Hand'); x.globalAlpha = 1;
    const ikon = a.ikon.slice(0, 9);
    ikon.forEach((im, i) => { const m = 1.6 + i * .3, s = lenting((t - m) / .45); if (s <= 0) return; const cx = 220 + (i % 3) * 320, cy = 830 + Math.floor(i / 3) * 170 - (t > 6.3 ? (t - 6.3) * 600 : 0);
      if (cy < -200) return; x.save(); x.translate(cx, cy); x.scale(s, s); kotakPutih(x, -70, -70, 140, 140, 26); if (im) x.drawImage(im, -55, -55, 110, 110); x.restore(); });
    if (t > 6.3) { ['✓ Tanpa iklan & tanpa login', '✓ Bisa dimainkan tanpa internet', '✓ Ada batas waktu main'].forEach((s, i) => { const p = ease((t - 6.5 - i * .35) / .5); if (p <= 0) return; x.globalAlpha = p; kotakPutih(x, 120 + (1 - p) * -300, 820 + i * 130, 840, 100, 50); tulis(x, s, W / 2 + (1 - p) * -300, 885 + i * 130, 46, '#3B2F2F'); x.globalAlpha = 1; }); }
    if (t > 8.4) { const p = lenting((t - 8.4) / .6); x.fillStyle = 'rgba(0,0,0,' + .25 * Math.min(1, (t - 8.4) * 3) + ')'; x.fillRect(0, 0, W, H); x.save(); x.translate(W / 2, 1000); x.scale(p, p); hargaBadge(x, I, B, 0, 0, 1.1); x.restore();
      x.globalAlpha = ease((t - 8.9) / .4); tulis(x, ajakanPendek(), W / 2, 1200, 84, '#fff'); x.globalAlpha = 1; }
    tulis(x, '@littlefindsbylia', W / 2, H - 30, 32, 'rgba(255,255,255,.85)', 'center', 'Patrick Hand');
  }
  async function buatVideo(progres) {
    await siapFont(); const I = info(pilih), B = bundel(), a = await gambarAset(I, B);
    const W = 1080, H = 1350, fps = 30, durasi = 10, total = durasi * fps;
    const kv = document.createElement('canvas'); kv.width = W; kv.height = H; const x = kv.getContext('2d');
    let cfg = null;
    if (window.VideoEncoder && window.Mp4Muxer) for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028']) { try { const c = { codec, width: W, height: H, bitrate: 6_000_000, framerate: fps }; if ((await VideoEncoder.isConfigSupported(c)).supported) { cfg = c; break; } } catch (e) {} }
    if (cfg) {
      const mux = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: W, height: H, frameRate: fps }, fastStart: 'in-memory' });
      let galat = null; const enc = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: e => { galat = e; } });
      enc.configure({ ...cfg, avc: { format: 'avc' } });
      for (let i = 0; i < total; i++) { if (galat) throw galat; frameVideo(x, I, B, a, i / fps); const vf = new VideoFrame(kv, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) }); enc.encode(vf, { keyFrame: i % 60 === 0 }); vf.close(); if (i % 10 === 0) { progres(i / total); await new Promise(r => setTimeout(r, 0)); } }
      await enc.flush(); mux.finalize(); progres(1);
      return { blob: new Blob([mux.target.buffer], { type: 'video/mp4' }), ext: 'mp4' };
    }
    if (!window.MediaRecorder || !kv.captureStream) throw new Error('Browser ini tidak bisa membuat video. Pakai Chrome/Edge terbaru di laptop.');
    const tipe = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm'].find(z => MediaRecorder.isTypeSupported(z)) || '';
    const rec = new MediaRecorder(kv.captureStream(fps), { mimeType: tipe, videoBitsPerSecond: 6_000_000 }), pot = [];
    rec.ondataavailable = e => { if (e.data.size) pot.push(e.data); }; const henti = new Promise(r => { rec.onstop = r; });
    rec.start(); const awal = performance.now();
    await new Promise(res => { const l = () => { const t = (performance.now() - awal) / 1000; if (t >= durasi) return res(); frameVideo(x, I, B, a, t); progres(t / durasi); requestAnimationFrame(l); }; l(); });
    rec.stop(); await henti;
    const ext = tipe.includes('mp4') ? 'mp4' : 'webm';
    return { blob: new Blob(pot, { type: tipe || 'video/webm' }), ext };
  }

  // ---------- tab ----------
  window.PM_pilihPaket = id => { pilih = id; bundelId = ''; };
  window.PM_promosi = function (w) {
    const PM = window.PM, S = PM.S, el = PM.el;
    const opsiPaket = PM.paketAkses().map(p => [p.id, p.ikon + ' ' + p.nama + ' · ' + rp(S.harga[p.id])]);
    if (S.modeJual === 'item') S.tema.filter(t => !t.gratis).forEach(t => opsiPaket.push([t.id, PM.NAMA_DUNIA(PM.duniaDari(t)) + ' · ' + t.nama]));
    if (!opsiPaket.some(o => o[0] === pilih)) pilih = 'SEMUA';
    const selPaket = el('select', { onchange: e => { pilih = e.target.value; bundelId = ''; PM.segar(); } }, opsiPaket.map(([v, n]) => el('option', { value: v, teks: n }))); selPaket.value = pilih;
    const daftarB = S.bundling.filter(b => b.paket === pilih);
    const selB = el('select', { onchange: e => { bundelId = e.target.value; PM.segar(); } }, [el('option', { value: '', teks: '— tanpa bundling —' })].concat(daftarB.map(b => el('option', { value: b.id, teks: '📦 ' + b.nama }))));
    selB.value = bundelId;
    const brA = brief();
    if (brA) w.appendChild(el('div', { class: 'kartu', style: 'background:#FFF8E1' }, [el('b', { teks: '📥 Mengikuti brief ' + brA.idPenuh + ' · episode ' + brA.ep }), el('div', { class: 'ket', teks: 'Hook: "' + brA.hook + '" · CTA: ' + brA.cta + (brA.kataKunci ? ' · kata kunci ' + brA.kataKunci : '') }),
      el('button', { class: 'b2', teks: 'Lepas brief', onclick: () => { window.PM_brief = null; PM.segar(); } })]));
    w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '📣 Promosi' }),
      el('div', { class: 'baris' }, [el('label', {}, ['Produk', selPaket]), el('label', {}, ['Bundling', selB]),
        el('button', { class: 'b2', teks: '🔄 Variasi lain', onclick: () => { varian++; PM.segar(); } })]),
      el('p', { class: 'ket', teks: 'Harga diambil dari Kode & Rilis › Mode jual & harga. Teks bisa diedit sebelum disalin.' })]));
    // teks
    const kt = el('div', { class: 'kartu' }, el('h2', { teks: '✍️ Teks' }));
    KANAL.forEach(([k, n]) => {
      const ta = el('textarea', { rows: k === 'lynk' ? 22 : 9 }); ta.value = teks(k);
      kt.appendChild(el('div', { style: 'margin-bottom:10px' }, [el('div', { class: 'baris', style: 'justify-content:space-between' }, [el('b', { teks: n }), el('button', { class: 'b2', teks: '📋 Salin', onclick: e => { navigator.clipboard.writeText(ta.value); e.target.textContent = '✓ Tersalin'; setTimeout(() => e.target.textContent = '📋 Salin', 1500); } })]), ta]));
    });
    w.appendChild(kt);
    // gambar & video
    const kvL = el('canvas', { class: 'pratinjau', width: 1080, height: 1080 });
    const wadahC = el('div', { class: 'baris', style: 'align-items:flex-start' });
    const ps = el('div', { class: 'pesan' });
    let slides = [];
    w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '🖼️ Gambar & video' }),
      el('h3', { teks: 'Foto produk lynk (1080×1080)' }), kvL,
      el('div', { class: 'baris', style: 'margin:6px 0 12px' }, el('button', { class: 'b', teks: 'Unduh foto lynk', onclick: () => kvL.toBlob(b => PM.unduh(b, 'lynk-' + pilih.toLowerCase() + '.png')) })),
      el('h3', { teks: 'Carousel IG feed (1080×1350)' }), wadahC,
      el('div', { class: 'baris', style: 'margin:6px 0 12px' }, [el('button', { class: 'b', teks: 'Unduh carousel (ZIP)', onclick: async () => {
        const zip = new JSZip(); for (let i = 0; i < slides.length; i++) zip.file('slide-' + (i + 1) + '.png', await new Promise(r => slides[i].toBlob(r)));
        PM.unduh(await zip.generateAsync({ type: 'blob' }), 'carousel-' + pilih.toLowerCase() + '.zip'); } })]),
      el('h3', { teks: 'Video untuk carousel / Reels (1080×1350, 10 detik)' }),
      el('div', { class: 'baris' }, [el('button', { class: 'b', teks: '🎬 Buat video', onclick: async e => {
        e.target.disabled = true; ps.className = 'pesan'; ps.textContent = 'Membuat video… 0%';
        try { const h = await buatVideo(p => ps.textContent = 'Membuat video… ' + Math.round(p * 100) + '%'); PM.unduh(h.blob, 'video-' + pilih.toLowerCase() + '.' + h.ext);
          ps.className = 'pesan ok'; ps.textContent = h.ext === 'mp4' ? 'Selesai (MP4), siap diunggah ke Instagram.' : 'Selesai, tetapi berformat WebM. Instagram kadang menolak WebM: ubah ke MP4 dulu dengan aplikasi atau situs pengubah format.'; }
        catch (er) { ps.className = 'pesan galat'; ps.textContent = er.message; }
        e.target.disabled = false; } })]), ps]));
    gambarLynk(kvL);
    slideCarousel().then(s => { slides = s; s.forEach(c => { c.className = 'pratinjau'; c.style.maxWidth = '180px'; wadahC.appendChild(c); }); });
    w.appendChild(kartuBundling(w));
  };

  // ---------- bundling ----------
  function kartuBundling() {
    const PM = window.PM, S = PM.S, el = PM.el;
    const k = el('div', { class: 'kartu' }, [el('h2', { teks: '📦 Bundling dengan worksheet' }),
      el('p', { class: 'ket', teks: 'Gabungkan akses gerbang dengan worksheet cetak dari Pabrik Lembar. Teks & gambar promosi bundling muncul saat bundling dipilih di atas.' })]);
    const tb = el('tbody');
    S.bundling.forEach((b, i) => {
      const f = el('input', { type: 'file', accept: 'application/pdf,.zip', multiple: true });
      const ps = el('span', { class: 'ket' });
      tb.appendChild(el('tr', {}, [el('td', {}, b.sampul ? el('img', { src: b.sampul }) : '📄'), el('td', {}, [el('b', { teks: b.nama }), el('div', { class: 'ket', teks: PM.paketAkses().find(p => p.id === b.paket).nama + ' + ' + b.worksheet })]),
        el('td', { teks: rp(b.normal) + ' → ' + rp(b.harga) }),
        el('td', {}, [f, el('button', { class: 'b2', teks: '📦 Buat ZIP', onclick: () => buatZip(b, f, ps) }), ps]),
        el('td', {}, el('button', { class: 'b2', teks: '✕', onclick: () => { if (confirm('Hapus bundling ' + b.nama + '?')) { S.bundling.splice(i, 1); PM.simpan(); PM.segar(); } } }))]));
    });
    if (S.bundling.length) k.appendChild(el('table', {}, tb));
    // formulir baru
    const nama = el('input', { placeholder: 'mis. Taman Main + Mengenal Hewan', style: 'width:260px' });
    const paket = el('select', {}, PM.paketAkses().map(p => el('option', { value: p.id, teks: p.nama })));
    const ws = el('input', { list: 'daftarResep', placeholder: 'nama worksheet', style: 'width:280px' });
    const dl = el('datalist', { id: 'daftarResep' }, RESEP_LEMBAR.map(r => el('option', { value: r })));
    const hWs = el('input', { type: 'number', step: 1000, placeholder: 'harga worksheet', style: 'width:130px' });
    const hB = el('input', { type: 'number', step: 1000, placeholder: 'harga bundling', style: 'width:130px' });
    const gb = el('input', { type: 'file', accept: 'image/*' });
    k.appendChild(el('h3', { teks: '＋ Bundling baru' }));
    k.appendChild(el('div', { class: 'baris' }, [el('label', {}, ['Nama', nama]), el('label', {}, ['Gerbang', paket]), el('label', {}, ['Worksheet', ws]), dl,
      el('label', {}, ['Harga worksheet', hWs]), el('label', {}, ['Harga bundling', hB]), el('label', {}, ['Gambar sampul worksheet (opsional)', gb]),
      el('button', { class: 'b', teks: 'Simpan bundling', onclick: async () => {
        if (!nama.value || !ws.value || !hB.value) return alert('Isi nama, worksheet, dan harga bundling.');
        let sampul = '';
        if (gb.files[0]) sampul = await new Promise(r => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'), s = 600 / Math.max(im.width, im.height); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); r(c.toDataURL('image/webp', .85)); }; im.src = URL.createObjectURL(gb.files[0]); });
        const id = 'b' + Date.now().toString(36);
        S.bundling.push({ id, nama: nama.value, paket: paket.value, worksheet: ws.value, normal: S.harga[paket.value] + (+hWs.value || 0), harga: +hB.value, sampul });
        PM.simpan(); pilih = paket.value; bundelId = id; PM.segar();
      } })]));
    return k;
  }
  async function buatZip(b, f, ps) {
    const PM = window.PM;
    if (!f.files.length) { ps.textContent = 'Pilih dulu PDF worksheet-nya.'; return; }
    const tempat = document.createElement('div');
    document.getElementById('isi').prepend(tempat);
    PM.mintaSandi(tempat, async () => {
      tempat.remove(); ps.textContent = 'Menyusun ZIP…';
      try {
        const zip = new JSZip(), kartu = await PM.buatKartu(b.paket, { blob: true });
        zip.file(kartu.nama, kartu.blob);
        for (const file of f.files) zip.file('Worksheet/' + file.name, file);
        zip.file('BACA DULU.txt', 'Terima kasih sudah membeli ' + b.nama + '!\n\n1. Buka ' + kartu.nama + ' untuk kode akses dan cara membuka permainan.\n2. Folder Worksheet berisi PDF siap cetak.\n\nInstagram: @littlefindsbylia');
        PM.unduh(await zip.generateAsync({ type: 'blob' }), b.nama.replace(/[^A-Za-z0-9]+/g, '-') + '.zip');
        ps.textContent = '✓ ZIP siap diunggah ke lynk.';
      } catch (e) { ps.textContent = 'Gagal: ' + e.message; }
    });
  }
})();
