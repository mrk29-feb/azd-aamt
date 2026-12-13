/* Pabrik Reseller: resep produk (satuan, paket, 26 in 1, sampler gratis), PDF, sampul 1024 px, mockup, teks jualan, dan kit reseller.
   Harga hanya ada di teks jualan milik pemilik toko, tidak pernah di gambar. Bahan untuk reseller tidak memuat kredit pembuat. */
window.KTT = window.KTT || {};
(function () {
  'use strict';
  const R = KTT.R, T = R.T;
  const P = (R.produk = {});

  P.akun = () => (KTT.merek && KTT.merek.akun) || '@littlefindsbylia';
  P.urlIG = () => 'https://instagram.com/' + P.akun().replace(/^@/, '');
  P.toko = () => (KTT.merek && KTT.merek.toko) || 'little finds by Lia';

  /* ---------- harga (disimpan di browser, hanya untuk teks jualan) ---------- */
  P.hargaBawaan = { satuan: 12000, paket: 29000, kombo: 59000, lisensi: 79000, usdSatuan: 3, usdPaket: 7, usdKombo: 15 };
  P.harga = Object.assign({}, P.hargaBawaan);
  try { Object.assign(P.harga, JSON.parse(localStorage.getItem('ktt-reseller-harga') || '{}')); } catch (e) { /* abaikan */ }
  P.simpanHarga = baru => { Object.assign(P.harga, baru); try { localStorage.setItem('ktt-reseller-harga', JSON.stringify(P.harga)); } catch (e) { /* abaikan */ } };
  P.rupiah = v => 'Rp' + String(Math.round(+v || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  P.dolar = v => '$' + (+v || 0).toFixed(2).replace(/\.00$/, '');

  /* ---------- resep ---------- */
  P.urutPaket = ['rumah', 'sekolah', 'otak'];
  P.formatPaket = k => R.daftarFormat.filter(f => f.paket === k);
  P.daftarResep = function (r) {
    if (r.jenis === 'satuan') return [R.formatK[r.format]].filter(Boolean);
    if (r.jenis === 'paket') return P.formatPaket(r.paket);
    if (r.jenis === 'kombo') return P.urutPaket.flatMap(P.formatPaket);
    return [];
  };
  P.jumlahKombo = () => R.daftarFormat.length;
  P.judul = function (r) {
    if (r.jenis === 'satuan') { const f = R.formatK[r.format]; return f ? f.nama : T('Lembar', 'Worksheets'); }
    if (r.jenis === 'paket') return R.paket[r.paket].nama;
    if (r.jenis === 'kombo') return T(`Paket Lengkap ${P.jumlahKombo()} in 1`, `Complete Bundle ${P.jumlahKombo()} in 1`);
    return T('Paket Gratis Lembar Belajar', 'Free Learning Pack');
  };
  P.usia = function (r) {
    if (r.jenis === 'satuan') { const f = R.formatK[r.format]; return f ? f.usia : '3-10'; }
    if (r.jenis === 'paket') return R.paket[r.paket].usia;
    return '3-10';
  };
  P.temaKunci = function (r) {
    if (r.jenis === 'satuan') { const f = R.formatK[r.format]; return f ? R.paket[f.paket].tema : 'sage'; }
    if (r.jenis === 'paket') return R.paket[r.paket].tema;
    return r.jenis === 'kombo' ? 'biru' : 'mawar';
  };
  P.tema = r => R.tema[P.temaKunci(r)] || R.tema.sage;
  const kodeBhs = { id: 1, en: 2, dwi: 3 };
  // halaman satu format (berulang sama untuk seed yang sama)
  P.halFormat = function (f, r, urut) {
    const n = Math.max(4, Math.min(120, +r.hal || f.hal || 40));
    return f.buat(n, R.rng((+r.seed || 1) * 31 + urut * 7919 + kodeBhs[r.bhs] * 104729), r.bhs);
  };
  P.opsi = function (f, r, K, kunci) {
    return { bhs: r.bhs, tema: R.tema[R.paket[f.paket].tema], mode: f.mode, kunci: !!kunci, K, akun: P.akun(), namaAnak: P.namaAnak || '' };
  };
  const D = (v, bhs) => R.datar(v, bhs);
  const teksB = (bhs, id, en) => (bhs === 'en' ? en : bhs === 'dwi' ? `${id} / ${en}` : id);
  const namaBhs = bhs => T(bhs === 'en' ? 'Bahasa Inggris' : bhs === 'dwi' ? 'Dwibahasa (Indonesia dan Inggris)' : 'Bahasa Indonesia', bhs === 'en' ? 'English' : bhs === 'dwi' ? 'Bilingual (Indonesian and English)' : 'Indonesian');

  /* ---------- gambar kecil halaman ---------- */
  P.gambarMini = function (ctx, kanvas, x, y, w, h, sudut, bayang) {
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); if (sudut) ctx.rotate(sudut);
    if (bayang !== false) { ctx.shadowColor = 'rgba(40,40,40,0.22)'; ctx.shadowBlur = Math.max(2, w * 0.06); ctx.shadowOffsetY = w * 0.02; }
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
    ctx.drawImage(kanvas, -w / 2, -h / 2, w, h); ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = Math.max(0.2, w * 0.004); ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  };
  P.renderMini = (hal, o, px) => R.renderHal(hal, o, px || 1.3);

  /* ---------- halaman khusus ---------- */
  // sampul di dalam PDF (tanpa harga, tanpa kredit)
  P.halSampul = function (r, judul, sub, contoh, catatan) {
    return { polos: true, tanpaKaki: true, nama: false, isi(ctx, box, o) {
      const K = o.K, t = o.tema; ctx.fillStyle = t.lembut; ctx.fillRect(0, 0, K.w, K.h);
      for (let i = 0; i < 14; i++) R.bulat(ctx, (i * 53) % K.w, ((i * 97) % K.h), 6 + (i % 4) * 5, i % 2 ? t.muda : '#FFFFFF');
      const kx = 16, kw = K.w - 32; R.kotak(ctx, kx, 22, kw, 96, 10, '#FFFFFF');
      R.kotak(ctx, kx + kw / 2 - 22, 30, 44, 9, 4.5, t.utama); R.tengah(ctx, D(T(`Usia ${P.usia(r)} tahun`, `Ages ${P.usia(r)}`), 'id' === o.bhs || o.bhs === 'dwi' ? 'id' : 'en'), kx + kw / 2, 34.5, 4.2, 800, '#FFFFFF');
      const jd = D(judul, o.bhs === 'en' ? 'en' : 'id'); const uk = R.pas(ctx, jd, kw - 20, 15, 900);
      R.tengah(ctx, jd, kx + kw / 2, 54, uk, 900, t.tua);
      if (o.bhs === 'dwi' && judul.en && judul.en !== judul.id) R.tengah(ctx, judul.en, kx + kw / 2, 54 + uk * 0.95, Math.min(8, uk * 0.55), 700, R.abu);
      let y = 78; (sub || []).forEach(s => { R.tengah(ctx, s, kx + kw / 2, y, R.pas(ctx, s, kw - 20, 5, 700), 700, R.tinta); y += 7.5; });
      // pesanan custom: pita nama anak di tepi bawah kartu judul
      if (o.namaAnak) {
        const tn = o.bhs === 'en' ? `Belongs to ${o.namaAnak}` : `Milik ${o.namaAnak}`, un = R.pas(ctx, tn, kw - 50, 8, 900);
        ctx.save(); ctx.font = R.font(un, 900); const lw = ctx.measureText(tn).width + 16; ctx.restore();
        R.kotak(ctx, kx + kw / 2 - lw / 2, 112, lw, 13, 6.5, t.utama); R.tengah(ctx, tn, kx + kw / 2, 118.5, un, 900, '#FFFFFF');
      }
      // contoh halaman
      const ada = (contoh || []).slice(0, 3), mw = 76, mh = mw * K.h / K.w, cy = 130;
      ada.forEach((kv, i) => { const off = (i - (ada.length - 1) / 2); P.gambarMini(ctx, kv, K.w / 2 - mw / 2 + off * 56, cy + Math.abs(off) * 10, mw, mh, off * 0.12); });
      if (catatan) R.tengah(ctx, catatan, K.w / 2, K.h - 18, R.pas(ctx, catatan, K.w - 40, 4.4, 800), 800, t.tua);
    } };
  };
  P.halIsi = function (r, baris) {
    return { judul: T('Daftar isi', 'Contents'), nama: false, isi(ctx, box, o) {
      let y = box.y + 2;
      baris.forEach((b, i) => { const rh = o.bhs === 'dwi' ? 13 : 10; if (b.grup) { y += 3; R.kotak(ctx, box.x, y, box.w, 8, 3, o.tema.muda); R.tulis(ctx, D(b.grup, o.bhs), box.x + 3, y + 1.6, { uk: 4.2, berat: 800, warna: o.tema.tua }); y += 11; return; }
        R.bulat(ctx, box.x + 4, y + 3, 2.6, o.tema.utama); R.tengah(ctx, b.no || i + 1, box.x + 4, y + 3, 2.8, 800, '#FFFFFF');
        R.tulis(ctx, R.tb(b.nama, o.bhs), box.x + 10, y, { uk: 4.4, berat: 800, lebar: box.w * 0.66, ukEn: 3.4 });
        R.tulis(ctx, b.kanan, box.x + box.w, y + 0.4, { uk: 3.8, berat: 600, warna: '#5A6068', rata: 'right' });
        y += rh; R.garis(ctx, box.x, y - 2.5, box.x + box.w, y - 2.5, '#E3E6E8', 0.3); });
    } };
  };
  P.halCara = function (r) {
    const pribadi = r.edisi === 'pribadi';
    const tips = [
      T('Cetak dengan pilihan ukuran asli (100%) di kertas A4 atau Letter, sesuai file yang dipakai.', 'Print at actual size (100%) on A4 or US Letter paper, matching the file you use.'),
      T('Lembar gunting dan kartu lebih awet bila dicetak di kertas tebal atau dilaminasi.', 'Cutting pages and cards last longer on card stock or when laminated.'),
      T('Kerjakan sedikit demi sedikit, cukup 10 sampai 15 menit sehari, lalu beri pujian.', 'Work a little at a time, 10 to 15 minutes a day, and praise the effort.'),
      T('Kunci jawaban ada di bagian akhir setiap file. Lembar boleh dicetak berulang kali.', 'Answer keys are at the end of each file. Pages can be printed again and again.'),
      T('Lembar berwarna bisa dicetak hitam putih bila ingin hemat tinta.', 'Colour pages can be printed in black and white to save ink.')
    ];
    const syarat = pribadi
      ? [T('File ini untuk pemakaian pribadi, keluarga, dan kelas sendiri.', 'This file is for personal, family and single-classroom use.'), T('Mohon tidak menjual ulang, membagikan, atau mengunggah file ini ke tempat lain.', 'Please do not resell, share or upload these files elsewhere.'), T(`Terima kasih sudah mendukung ${P.toko()}.`, `Thank you for supporting ${P.toko()}.`)]
      : [T('Boleh dicetak berulang kali untuk keluarga sendiri dan kelas sendiri.', 'You may print these pages again and again for your own family and classroom.'), T('Selamat belajar dan bermain!', 'Have fun learning and playing!')];
    return { judul: T('Cara memakai', 'How to use'), nama: false, isi(ctx, box, o) {
      let y = box.y + 2;
      tips.forEach((t, i) => { R.bulat(ctx, box.x + 4, y + 3, 2.8, o.tema.utama); R.tengah(ctx, i + 1, box.x + 4, y + 3, 3, 800, '#FFFFFF'); y += R.tulis(ctx, R.tb(t, o.bhs), box.x + 11, y, { uk: 4.4, berat: 600, lebar: box.w - 12, ukEn: 3.5 }) + 5; });
      y += 6; R.kotak(ctx, box.x, y, box.w, 10 + syarat.length * (o.bhs === 'dwi' ? 12 : 8), 6, o.tema.lembut);
      R.tulis(ctx, D(T('Ketentuan pemakaian', 'Terms of use'), o.bhs), box.x + 5, y + 3, { uk: 4.4, berat: 800, warna: o.tema.tua }); y += 11;
      syarat.forEach(s => { y += R.tulis(ctx, R.tb(s, o.bhs), box.x + 5, y, { uk: 4, berat: 600, lebar: box.w - 10, ukEn: 3.3 }) + 2.5; });
    } };
  };
  P.halPemisah = function (judul, sub) {
    return { polos: true, nama: false, isi(ctx, box, o) {
      const cy = box.y + box.h * 0.42; R.kotak(ctx, box.x + 10, cy - 26, box.w - 20, 52, 10, o.tema.lembut);
      R.tengah(ctx, D(judul, o.bhs === 'en' ? 'en' : 'id'), box.x + box.w / 2, cy - 6, 12, 900, o.tema.tua);
      if (o.bhs === 'dwi') R.tengah(ctx, judul.en, box.x + box.w / 2, cy + 6, 6, 700, R.abu);
      if (sub) R.tengah(ctx, sub, box.x + box.w / 2, cy + 16, R.pas(ctx, sub, box.w - 40, 4.4, 700), 700, R.tinta);
    } };
  };
  P.gambarQR = function (ctx, url, x, y, s) {
    if (typeof qrcode === 'undefined') { R.kotak(ctx, x, y, s, s, 1, '#EEE'); return; }
    const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(), u = s / n;
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x - 2, y - 2, s + 4, s + 4); ctx.fillStyle = R.tinta;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (q.isDark(a, b)) ctx.fillRect(x + b * u, y + a * u, u + 0.02, u + 0.02);
  };
  // halaman penutup: satu-satunya tempat QR ke Instagram
  P.halPenutup = function () {
    return { polos: true, nama: false, isi(ctx, box, o) {
      const cy = box.y + box.h * 0.36;
      R.tengah(ctx, D(T('Terima kasih!', 'Thank you!'), o.bhs === 'en' ? 'en' : 'id'), box.x + box.w / 2, cy - 30, 13, 900, o.tema.tua);
      R.tengah(ctx, D(T('Ambil paket lembar gratis lainnya:', 'Get another free activity pack:'), o.bhs), box.x + box.w / 2, cy - 14, R.pas(ctx, D(T('Ambil paket lembar gratis lainnya:', 'Get another free activity pack:'), o.bhs), box.w - 30, 5, 700), 700, R.tinta);
      P.gambarQR(ctx, P.urlIG(), box.x + box.w / 2 - 22, cy - 4, 44);
      R.tengah(ctx, P.akun(), box.x + box.w / 2, cy + 50, 6, 800, o.tema.tua);
    } };
  };

  /* ---------- susun dokumen ---------- */
  // item: { hal, o } siap dirender
  P.dokumenFormat = function (f, r, urut, K, sertaSampul) {
    const hal = P.halFormat(f, r, urut), o = P.opsi(f, r, K, false), ok = P.opsi(f, r, K, true), item = [];
    if (sertaSampul) {
      const contoh = hal.slice(0, 3).map(h => P.renderMini(h, o, 1.3));
      item.push({ hal: P.halSampul(r, f.nama, [D(namaBhs(r.bhs), r.bhs === 'en' ? 'en' : 'id'), `${hal.length} ${teksB(r.bhs, 'halaman', 'pages')}${r.kunci !== false ? ' + ' + teksB(r.bhs, 'kunci jawaban', 'answer keys') : ''}`], contoh), o });
      item.push({ hal: P.halCara(r), o });
    }
    hal.forEach(h => item.push({ hal: h, o }));
    const kunci = r.kunci !== false ? hal.filter(h => h.adaKunci) : [];
    if (kunci.length) { item.push({ hal: P.halPemisah(T('Kunci jawaban', 'Answer key'), D(f.nama, r.bhs === 'en' ? 'en' : 'id')), o }); kunci.forEach(h => item.push({ hal: h, o: ok })); }
    item.push({ hal: P.halPenutup(), o });
    return item;
  };
  // pembuka paket: sampul, daftar isi, cara memakai
  P.dokumenPembuka = function (r, daftar, K) {
    const tema = P.tema(r), o = { bhs: r.bhs, tema, mode: 'warna', kunci: false, K, akun: P.akun(), namaAnak: P.namaAnak || '' };
    const contoh = daftar.slice(0, 3).map((f, i) => { const h = P.halFormat(f, Object.assign({}, r, { hal: 6 }), i)[0]; return P.renderMini(h, P.opsi(f, r, K, false), 1.3); });
    const nHal = daftar.reduce((a, f) => a + Math.max(4, Math.min(120, +r.hal || f.hal || 40)), 0);
    const baris = []; let grup = null;
    daftar.forEach((f, i) => { if (r.jenis === 'kombo' && f.paket !== grup) { grup = f.paket; baris.push({ grup: R.paket[grup].nama }); }
      baris.push({ no: i + 1, nama: f.nama, kanan: `${Math.max(4, Math.min(120, +r.hal || f.hal || 40))} ${teksB(r.bhs === 'dwi' ? 'id' : r.bhs, 'hal', 'pp')}` }); });
    return [
      { hal: P.halSampul(r, P.judul(r), [D(namaBhs(r.bhs), r.bhs === 'en' ? 'en' : 'id'), `${daftar.length} ${teksB(r.bhs, 'jenis kegiatan', 'activity sets')} · ${nHal}+ ${teksB(r.bhs, 'halaman', 'pages')}`], contoh), o },
      { hal: P.halIsi(r, baris), o },
      { hal: P.halCara(r), o }
    ];
  };

  /* ---------- PDF ---------- */
  const jeda = () => new Promise(ok => setTimeout(ok, 0));
  P.pdf = async function (item, K, dpi, progres, judulMeta, keluaran) {
    const px = (+dpi || 150) / 25.4;
    const pdf = new jspdf.jsPDF({ unit: 'mm', format: [K.w, K.h], orientation: 'portrait', compress: true });
    if (judulMeta) pdf.setProperties({ title: judulMeta });
    for (let i = 0; i < item.length; i++) {
      const it = item[i], o = Object.assign({}, it.o, { nomor: it.hal.polos ? 0 : i + 1 });
      const c = R.renderHal(it.hal, o, px);
      if (i) pdf.addPage([K.w, K.h], 'portrait');
      pdf.addImage(c.toDataURL('image/jpeg', 0.86), 'JPEG', 0, 0, K.w, K.h, undefined, 'FAST');
      c.width = c.height = 1;
      if (progres) progres(i + 1, item.length);
      if (i % 2 === 1) await jeda();
    }
    return pdf.output(keluaran || 'blob');
  };
  const nol = (i) => String(i).padStart(2, '0');
  P.namaAnak = ''; // pesanan custom (diisi dari dashboard, tidak disimpan)
  P.namaFile = (v, bhs) => KTT.slug(D(v, bhs === 'en' ? 'en' : 'id'));
  const daftarKertas = r => (r.kertas === 'keduanya' ? ['a4', 'letter'] : [r.kertas || 'a4']);
  const labelKertas = k => (k === 'letter' ? 'US-Letter' : 'A4');

  // tambahkan semua file produk ke zip (folder opsional)
  P.isiZipProduk = async function (zip, r, lapor) {
    const daftar = P.daftarResep(r), kertas = daftarKertas(r);
    const total = kertas.length * (daftar.length + (daftar.length > 1 ? 1 : 0)); let selesai = 0;
    for (const k of kertas) {
      const K = R.kertas[k], dir = kertas.length > 1 ? zip.folder(labelKertas(k)) : zip;
      if (daftar.length > 1) {
        lapor && lapor(`${labelKertas(k)}: pembuka`, selesai / total);
        dir.file(`00-${teksB(r.bhs === 'dwi' ? 'id' : r.bhs, 'Mulai-di-sini', 'Start-here')}.pdf`, await P.pdf(P.dokumenPembuka(r, daftar, K), K, r.dpi, null, D(P.judul(r), r.bhs), 'arraybuffer')); selesai++;
      }
      for (let i = 0; i < daftar.length; i++) {
        const f = daftar[i], item = P.dokumenFormat(f, r, i, K, true);
        const sub = r.jenis === 'kombo' ? dir.folder(`${P.urutPaket.indexOf(f.paket) + 1}-${P.namaFile(R.paket[f.paket].nama, r.bhs)}`) : dir;
        const nama = (daftar.length > 1 ? nol(i + 1) + '-' : '') + P.namaFile(f.nama, r.bhs) + '.pdf';
        sub.file(nama, await P.pdf(item, K, r.dpi, (a, b) => lapor && lapor(`${labelKertas(k)}: ${D(f.nama, r.bhs === 'en' ? 'en' : 'id')} ${a}/${b}`, (selesai + a / b) / total), D(f.nama, r.bhs), 'arraybuffer'));
        selesai++;
      }
    }
  };
  P.unduhProduk = async function (r, lapor) {
    const daftar = P.daftarResep(r), kertas = daftarKertas(r);
    const dasar = `${P.namaFile(P.judul(r), r.bhs)}-${r.bhs}${P.namaAnak ? '-' + KTT.slug(P.namaAnak) : ''}`;
    if (daftar.length === 1 && kertas.length === 1) {
      const K = R.kertas[kertas[0]];
      const blob = await P.pdf(P.dokumenFormat(daftar[0], r, 0, K, true), K, r.dpi, (a, b) => lapor && lapor(`Halaman ${a}/${b}`, a / b), D(P.judul(r), r.bhs));
      KTT.unduh(blob, `${dasar}-${labelKertas(kertas[0])}.pdf`); return;
    }
    const zip = new JSZip(); await P.isiZipProduk(zip, r, lapor);
    lapor && lapor('Mengemas ZIP...', 1);
    KTT.unduh(await zip.generateAsync({ type: 'blob', compression: 'STORE' }), `${dasar}.zip`);
  };

  /* ---------- sampul 1024 dan mockup (tanpa harga) ---------- */
  const SIS = 200; // kanvas persegi 200 satuan = 1024 px
  function kanvasPersegi(px) { const c = R.kanvas(px || 1024, px || 1024), ctx = c.getContext('2d'); ctx.scale((px || 1024) / SIS, (px || 1024) / SIS); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; return { c, ctx }; }
  P.contohHal = function (r, n) {
    const daftar = r.jenis === 'sampler' ? P.formatSampler().map(k => R.formatK[k]) : P.daftarResep(r), K = R.kertas.a4, out = [];
    for (let i = 0; out.length < n && i < n * 3; i++) {
      const f = i < daftar.length ? daftar[Math.floor(i * daftar.length / Math.min(n, daftar.length)) % daftar.length] : daftar[i % daftar.length], halF = P.halFormat(f, Object.assign({}, r, { hal: 8 }), daftar.indexOf(f)), h = halF[Math.floor(i / daftar.length) % halF.length];
      out.push({ f, hal: h, kanvas: P.renderMini(h, P.opsi(f, r, K, false), 2.2), kanvasKunci: h.adaKunci ? P.renderMini(h, P.opsi(f, r, K, true), 2.2) : null });
    }
    return out;
  };
  const LA = 210 / 297; // rasio halaman
  P.sampul1024 = function (r, contoh) {
    const { c, ctx } = kanvasPersegi(), t = P.tema(r), bhsU = r.bhs === 'en' ? 'en' : 'id';
    ctx.fillStyle = t.lembut; ctx.fillRect(0, 0, SIS, SIS);
    R.bulat(ctx, 18, 22, 30, t.muda); R.bulat(ctx, 188, 178, 40, t.muda); R.bulat(ctx, 176, 30, 10, '#FFFFFF');
    // halaman contoh
    const mw = 62, mh = mw / LA; (contoh || []).slice(0, 3).forEach((x, i) => { const off = i - 1; P.gambarMini(ctx, x.kanvas, 100 - mw / 2 + off * 50, 98 + Math.abs(off) * 8, mw, mh, off * 0.13); });
    // pita judul
    R.kotak(ctx, 12, 12, 176, 62, 9, '#FFFFFF');
    const usia = D(T(`Usia ${P.usia(r)} tahun`, `Ages ${P.usia(r)}`), bhsU);
    ctx.save(); ctx.font = R.font(5, 800); const uw = ctx.measureText(usia).width + 10; ctx.restore();
    R.kotak(ctx, 100 - uw / 2, 17, uw, 9, 4.5, t.utama); R.tengah(ctx, usia, 100, 21.6, 5, 800, '#FFFFFF');
    const jd = D(P.judul(r), bhsU), uk = R.pas(ctx, jd, 164, 17, 900); R.tengah(ctx, jd, 100, 40, uk, 900, t.tua);
    const sub = r.jenis === 'satuan' ? D(T('Lembar kerja siap cetak', 'Printable worksheets'), bhsU) : `${P.daftarResep(r).length} ${teksB(bhsU, 'jenis kegiatan siap cetak', 'printable activity sets')}`;
    R.tengah(ctx, sub, 100, 55, R.pas(ctx, sub, 160, 6.4, 700), 700, R.tinta);
    const bhsT = D(namaBhs(r.bhs), bhsU); R.tengah(ctx, bhsT, 100, 65, R.pas(ctx, bhsT, 160, 4.6, 700), 700, R.abu);
    // pita bawah
    R.kotak(ctx, 30, 178, 140, 14, 7, t.utama);
    const pita = teksB(bhsU, 'Dengan kunci jawaban · A4 dan Letter', 'Answer keys included · A4 and Letter');
    R.tengah(ctx, pita, 100, 185, R.pas(ctx, pita, 132, 5.2, 800), 800, '#FFFFFF');
    return c;
  };
  P.mockup = function (r, contoh, jenis) {
    const { c, ctx } = kanvasPersegi(), t = P.tema(r), bhsU = r.bhs === 'en' ? 'en' : 'id';
    ctx.fillStyle = t.muda; ctx.fillRect(0, 0, SIS, SIS);
    const judulM = (s) => { R.kotak(ctx, 14, 10, 172, 18, 9, '#FFFFFF'); R.tengah(ctx, s, 100, 19, R.pas(ctx, s, 160, 8, 900), 900, t.tua); };
    if (jenis === 'grid') {
      judulM(teksB(bhsU, 'Lihat isinya', 'Look inside'));
      const mw = 52, mh = mw / LA; contoh.slice(0, 6).forEach((x, i) => P.gambarMini(ctx, x.kanvas, 16 + (i % 3) * 57, 34 + Math.floor(i / 3) * (mh + 4), mw, mh, 0));
    } else if (jenis === 'kunci') {
      judulM(teksB(bhsU, 'Kunci jawaban sudah termasuk', 'Answer keys included'));
      const x = contoh.find(v => v.kanvasKunci) || contoh[0], mw = 84, mh = mw / LA;
      P.gambarMini(ctx, x.kanvas, 10, 38, mw, mh, -0.03); P.gambarMini(ctx, x.kanvasKunci || x.kanvas, 106, 44, mw, mh, 0.03);
    } else {
      judulM(D(P.judul(r), bhsU));
      const mw = 80, mh = mw / LA; contoh.slice(0, 4).forEach((x, i) => { const off = i - 1.5; P.gambarMini(ctx, x.kanvas, 100 - mw / 2 + off * 30, 40 + Math.abs(off) * 6, mw, mh, off * 0.09); });
      const isi = r.jenis === 'satuan' ? '' : `${P.daftarResep(r).length} in 1`;
      if (isi) { R.bulat(ctx, 172, 172, 20, t.utama); R.tengah(ctx, isi, 172, 172, 9, 900, '#FFFFFF'); }
    }
    return c;
  };
  const kePng = c => new Promise(ok => { if (c.toBlob) c.toBlob(ok, 'image/png'); else ok(c.toBuffer('image/png')); });
  const pngKeZip = (zip, nama, c) => zip.file(nama, c.toDataURL('image/png').split(',')[1], { base64: true });

  /* ---------- teks jualan ---------- */
  function daftarIsi(r, bhs) {
    return P.daftarResep(r).map(f => `• ${D(f.nama, bhs)} (${Math.max(4, Math.min(120, +r.hal || f.hal || 40))} ${bhs === 'en' ? 'pages' : 'halaman'}): ${D(f.desk, bhs)}`).join('\n');
  }
  // deskripsi siap pakai untuk reseller di lynk.id dan toko lain: tanpa kredit, tanpa harga
  P.teksReseller = function (r) {
    const en = r.bhs === 'en', b = en ? 'en' : 'id', jd = D(P.judul(r), b), d = P.daftarResep(r);
    const nHal = d.reduce((a, f) => a + Math.max(4, Math.min(120, +r.hal || f.hal || 40)), 0);
    if (en) return `${jd} | Printable Activity Pack, Ages ${P.usia(r)}

Screen-free learning you can print at home tonight. ${nHal}+ ready-to-print pages${d.length > 1 ? ` in ${d.length} activity sets` : ''}, with answer keys.

WHAT'S INSIDE
${daftarIsi(r, 'en')}

DETAILS
• Language: ${D(namaBhs(r.bhs), 'en')}
• Paper: ${r.kertas === 'keduanya' ? 'A4 and US Letter' : r.kertas === 'letter' ? 'US Letter' : 'A4'}
• Format: PDF, instant download
• Answer keys at the end of every file

HOW TO USE
1. Download the files after payment.
2. Print at actual size (100%).
3. Print again whenever you need more.

This is a digital product. Nothing will be shipped.`;
    return `${jd} | Lembar Kerja Siap Cetak Usia ${P.usia(r)} Tahun

Belajar tanpa layar yang bisa langsung dicetak di rumah. Isi ${nHal}+ halaman siap cetak${d.length > 1 ? ` dalam ${d.length} jenis kegiatan` : ''}, lengkap dengan kunci jawaban.

ISI PAKET
${daftarIsi(r, 'id')}

SPESIFIKASI
• Bahasa: ${D(namaBhs(r.bhs), 'id')}
• Ukuran kertas: ${r.kertas === 'keduanya' ? 'A4 dan US Letter' : r.kertas === 'letter' ? 'US Letter' : 'A4'}
• Format: PDF, langsung diunduh
• Kunci jawaban di bagian akhir setiap file

CARA PAKAI
1. Unduh file setelah pembayaran.
2. Cetak dengan ukuran asli (100%).
3. Cetak ulang kapan saja saat dibutuhkan.

Ini produk digital. Tidak ada barang fisik yang dikirim.`;
  };
  P.captionReseller = function (r) {
    const en = r.bhs === 'en', jd = D(P.judul(r), en ? 'en' : 'id');
    if (en) return [
      `Looking for screen-free activities? ${jd} is ready to print tonight. Ages ${P.usia(r)}, answer keys included. Link in bio.`,
      `Rainy day? Print, sit together, and learn while you play. ${jd}, instant PDF download. Link in bio.`,
      `Save this for the school holidays: ${jd}. Print as many times as you like at home. Link in bio.`,
      '#printables #worksheetsforkids #homelearning #screenfreeactivities #kidsactivities'
    ].join('\n\n');
    return [
      `Bingung cari kegiatan tanpa gawai untuk si kecil? ${jd} bisa langsung dicetak malam ini. Usia ${P.usia(r)} tahun, lengkap dengan kunci jawaban. Link di bio.`,
      `Hari hujan dan anak bosan? Cetak, duduk bersama, dan belajar sambil bermain. ${jd}, file PDF langsung unduh. Link di bio.`,
      `Simpan untuk liburan sekolah: ${jd}. Bisa dicetak berulang kali di rumah. Link di bio.`,
      '#lembarkerjaanak #worksheetanak #belajardirumah #kegiatananak #printableanak #ibuanak'
    ].join('\n\n');
  };
  P.lisensiReseller = function () {
    return `LISENSI JUAL ULANG (RESELLER)

Dengan membeli lisensi ini, Anda boleh:
1. Menjual ulang semua file di dalam kit ini, di toko online mana saja dan di media sosial mana saja.
2. Menentukan harga jual sendiri, berapa saja.
3. Memakai nama toko, sampul, foto, dan deskripsi buatan sendiri.
4. Menggabungkan file ini dengan produk lain menjadi paket (bundling).
5. Memberikan hak jual ulang yang sama kepada pembeli Anda.
6. Memakai semua sampul, mockup, deskripsi, dan teks promosi di dalam kit ini.

Satu-satunya syarat:
Tulisan kecil di bagian bawah setiap lembar kerja ("Paket gratis di ${P.akun()}" atau "Free pack at ${P.akun()}") tidak boleh dihapus atau diubah. Bahan jualan di dalam kit (sampul, mockup, deskripsi, teks promosi) bebas Anda ubah.

File disediakan apa adanya dalam bentuk digital.

------------------------------------------------------------

RESELL RIGHTS LICENCE

With this licence you may:
1. Resell every file in this kit in any online shop and on any social media.
2. Set your own price.
3. Use your own shop name, covers, photos and descriptions.
4. Bundle these files with other products.
5. Pass the same resell rights on to your buyers.
6. Use every cover, mockup, description and promo text in this kit.

The only condition:
Do not remove or change the small line at the bottom of each worksheet ("Free pack at ${P.akun()}" or "Paket gratis di ${P.akun()}"). The sales materials in this kit (covers, mockups, descriptions, promo texts) are yours to change.

Files are provided as they are, in digital form.
`;
  };
  // teks jualan milik pemilik toko (boleh memuat harga, tidak pernah masuk gambar)
  P.teksEtsy = function (r) {
    const d = P.daftarResep(r), nHal = d.reduce((a, f) => a + Math.max(4, Math.min(120, +r.hal || f.hal || 40)), 0);
    const harga = r.jenis === 'satuan' ? P.harga.usdSatuan : r.jenis === 'paket' ? P.harga.usdPaket : P.harga.usdKombo;
    const tag = ['printable worksheets', 'kids activity pack', 'homeschool printable', 'preschool worksheets', 'kindergarten activity', 'screen free activity', 'learning binder', 'busy book printable', 'educational printable', 'kids learning pages', 'answer key included', 'activity book pdf', 'classroom printable'];
    return `TITLE
${D(P.judul(r), 'en')} | Printable Activity Pack for Ages ${P.usia(r)} | ${nHal}+ Pages | ${D(namaBhs(r.bhs), 'en')} | Instant Download PDF

SUGGESTED PRICE
${P.dolar(harga)}

DESCRIPTION
Screen-free learning you can print at home today. ${nHal}+ pages${d.length > 1 ? ` across ${d.length} activity sets` : ''}, with answer keys.

WHAT'S INCLUDED
${daftarIsi(r, 'en')}

DETAILS
• Language: ${D(namaBhs(r.bhs), 'en')}
• Paper: ${r.kertas === 'keduanya' ? 'A4 and US Letter' : r.kertas === 'letter' ? 'US Letter' : 'A4'}
• PDF files, instant download. Nothing will be shipped.

LICENCE
For personal, family and single-classroom use. Please do not resell or share the files.

TAGS (13)
${tag.join(', ')}
`;
  };
  P.teksLynkPemilik = function (r) {
    const harga = r.jenis === 'satuan' ? P.harga.satuan : r.jenis === 'paket' ? P.harga.paket : P.harga.kombo;
    return `HARGA YANG DISARANKAN: ${P.rupiah(harga)}
(Harga hanya di teks ini. Gambar produk tidak memuat harga.)

${P.teksReseller(Object.assign({}, r, { bhs: r.bhs === 'en' ? 'en' : 'id' }))}
`;
  };
  P.teksLisensiJual = function () {
    const p = P.formatSampler ? P.urutPaket.map(k => `• ${D(R.paket[k].nama, 'id')} (usia ${R.paket[k].usia} tahun)`).join('\n') : '';
    return `JUDUL
Lisensi Reseller Lembar Kerja Anak | Jual Ulang Bebas, Harga Bebas

HARGA
${P.rupiah(P.harga.lisensi)}

DESKRIPSI
Mau jualan produk digital tanpa repot membuat sendiri? Dengan lisensi ini Anda mendapat kit siap jual berisi lembar kerja anak beserta bahan jualannya.

ISI KIT
${p}
• Paket Lengkap ${P.jumlahKombo()} in 1
• Pilihan bahasa Indonesia, Inggris, atau dwibahasa
• Ukuran A4 dan US Letter
• Sampul 1024 x 1024 px siap unggah ke lynk.id, mockup, deskripsi produk, dan teks promosi

HAK ANDA
• Jual ulang di mana saja dengan harga berapa saja
• Pakai nama toko dan sampul sendiri
• Gabungkan dengan produk lain
• Teruskan hak jual ulang ke pembeli Anda

SATU SYARAT
Tulisan kecil di bagian bawah setiap lembar kerja tidak boleh dihapus.

Produk digital, langsung diunduh. Tidak ada barang fisik yang dikirim.
`;
  };

  /* ---------- kit reseller dan bahan jualan pemilik ---------- */
  P.isiBahan = async function (dir, r, untukReseller) {
    const contoh = P.contohHal(r, 6);
    pngKeZip(dir, 'sampul-1024x1024.png', P.sampul1024(r, contoh));
    pngKeZip(dir, 'mockup-1-tumpukan.png', P.mockup(r, contoh, 'tumpukan'));
    pngKeZip(dir, 'mockup-2-isi.png', P.mockup(r, contoh, 'grid'));
    pngKeZip(dir, 'mockup-3-kunci-jawaban.png', P.mockup(r, contoh, 'kunci'));
    if (untukReseller) {
      dir.file('deskripsi-produk.txt', P.teksReseller(r));
      dir.file('teks-promosi.txt', P.captionReseller(r));
    } else {
      dir.file('lynk-deskripsi-dan-harga.txt', P.teksLynkPemilik(r));
      dir.file('etsy-gumroad-listing.txt', P.teksEtsy(r));
      dir.file('teks-promosi.txt', P.captionReseller(r));
    }
  };
  P.unduhKitReseller = async function (r, lapor) {
    const rr = Object.assign({}, r, { edisi: 'reseller' }), zip = new JSZip();
    await P.isiZipProduk(zip.folder('1-file-produk'), rr, lapor);
    lapor && lapor('Membuat sampul dan mockup...', 1);
    await P.isiBahan(zip.folder('2-bahan-jualan'), rr, true);
    zip.file('LISENSI-RESELLER.txt', P.lisensiReseller());
    lapor && lapor('Mengemas ZIP...', 1);
    KTT.unduh(await zip.generateAsync({ type: 'blob', compression: 'STORE' }), `kit-reseller-${P.namaFile(P.judul(r), r.bhs)}-${r.bhs}.zip`);
  };
  P.unduhBahanPemilik = async function (r, lapor) {
    const zip = new JSZip(); lapor && lapor('Membuat sampul dan mockup...', 0.5);
    await P.isiBahan(zip, r, false);
    zip.file('lisensi-reseller-untuk-dijual-di-lynk.txt', P.teksLisensiJual());
    zip.file('isi-file-LISENSI-RESELLER.txt', P.lisensiReseller());
    KTT.unduh(await zip.generateAsync({ type: 'blob' }), `bahan-jualan-${P.namaFile(P.judul(r), r.bhs)}-${r.bhs}.zip`);
  };
  P.unduhSampul = async function (r) { KTT.unduh(await kePng(P.sampul1024(r, P.contohHal(r, 3))), `sampul-${P.namaFile(P.judul(r), r.bhs)}-${r.bhs}-1024.png`); };

  /* ---------- sampler gratis (satu kali, 19 halaman) ---------- */
  P.formatSampler = () => ['busy', 'kartu3', 'playdough', 'gunting', 'fonik', 'membaca', 'berhitung', 'jam', 'uang', 'pra_sd', 'logika', 'sudoku', 'labirin', 'sandi'].filter(k => R.formatK[k]);
  P.halKatalog = function (r, paketK, K) {
    const daftar = P.formatPaket(paketK), pk = R.paket[paketK];
    return { judul: pk.nama, label: `${daftar.length} in 1`, nama: false, petunjuk: T(`Usia ${pk.usia} tahun. ${pk.desk.id}`, `Ages ${pk.usia}. ${pk.desk.en}`), isi(ctx, box, o) {
      const kol = 4, bar = Math.ceil(daftar.length / kol), cw = box.w / kol, ch = box.h / bar, mw = Math.min(cw - 8, (ch - 14) * LA), mh = mw / LA;
      daftar.forEach((f, i) => { const x = box.x + (i % kol) * cw, y = box.y + Math.floor(i / kol) * ch;
        const h = P.halFormat(f, Object.assign({}, r, { hal: 6 }), i)[0];
        P.gambarMini(ctx, P.renderMini(h, P.opsi(f, r, K, false), 1.2), x + (cw - mw) / 2, y + 1, mw, mh, 0);
        R.label(ctx, f.nama, o.bhs, x + cw / 2, y + mh + 3, cw - 4, 3.6, R.tinta); });
    } };
  };
  P.halTawaran = function () {
    return { judul: T('Mau lebih banyak?', 'Want more?'), nama: false, isi(ctx, box, o) {
      let y = box.y + 2;
      const produk = P.urutPaket.map(k => ({ n: R.paket[k].nama, u: R.paket[k].usia, j: P.formatPaket(k).length })).concat([{ n: T(`Paket Lengkap ${P.jumlahKombo()} in 1`, `Complete Bundle ${P.jumlahKombo()} in 1`), u: '3-10', j: P.jumlahKombo() }]);
      R.tulis(ctx, R.tb(T('Versi lengkap berisi puluhan halaman untuk setiap kegiatan, dengan kunci jawaban:', 'The full versions have dozens of pages for every activity, with answer keys:'), o.bhs), box.x, y, { uk: 4.4, berat: 700, lebar: box.w, ukEn: 3.5 }); y += o.bhs === 'dwi' ? 16 : 12;
      produk.forEach(p => { R.kotak(ctx, box.x, y, box.w, 16, 5, o.tema.lembut); R.tulis(ctx, D(p.n, o.bhs === 'en' ? 'en' : 'id'), box.x + 5, y + 2.6, { uk: 5.2, berat: 800, warna: o.tema.tua });
        R.tulis(ctx, D(T(`Usia ${p.u} tahun · ${p.j} jenis kegiatan`, `Ages ${p.u} · ${p.j} activity sets`), o.bhs), box.x + 5, y + 9.4, { uk: 3.6, berat: 600, warna: '#5A6068' }); y += 19; });
      R.tulis(ctx, R.tb(T('Setiap kegiatan juga tersedia satuan. Pilihan bahasa Indonesia, Inggris, atau dwibahasa, ukuran A4 atau Letter.', 'Every activity is also sold on its own, in Indonesian, English or bilingual, on A4 or Letter paper.'), o.bhs), box.x, y + 2, { uk: 4, berat: 600, lebar: box.w, ukEn: 3.3 });
      y += o.bhs === 'dwi' ? 22 : 16;
      R.kotak(ctx, box.x, y, box.w, 44, 7, null, o.tema.utama, 0.7);
      R.tulis(ctx, D(T('Mau jualan juga?', 'Want to sell them too?'), o.bhs), box.x + 6, y + 5, { uk: 6, berat: 900, warna: o.tema.tua });
      R.tulis(ctx, R.tb(T('Ada lisensi reseller: jual ulang di mana saja, dengan harga berapa saja, lengkap dengan sampul dan teks jualan siap pakai.', 'A resell licence is available: resell anywhere at any price, with ready-made covers and sales texts.'), o.bhs), box.x + 6, y + 15, { uk: 4, berat: 600, lebar: box.w - 60, ukEn: 3.3 });
      P.gambarQR(ctx, P.urlIG(), box.x + box.w - 44, y + 5, 34);
      y += 52; R.tengah(ctx, D(T(`Info dan pemesanan di Instagram ${P.akun()}`, `Details and orders on Instagram ${P.akun()}`), o.bhs), box.x + box.w / 2, y, R.pas(ctx, D(T(`Info dan pemesanan di Instagram ${P.akun()}`, `Details and orders on Instagram ${P.akun()}`), o.bhs), box.w, 4.6, 800), 800, o.tema.tua);
    } };
  };
  P.dokumenSampler = function (r, K) {
    const rs = Object.assign({}, r, { jenis: 'sampler', hal: 8 }), tema = P.tema(rs), o = { bhs: r.bhs, tema, mode: 'warna', kunci: false, K, akun: P.akun() };
    const kunci = P.formatSampler();
    const contoh = kunci.slice(0, 3).map((k, i) => P.renderMini(P.halFormat(R.formatK[k], rs, i)[0], P.opsi(R.formatK[k], rs, K, false), 1.3));
    const item = [{ hal: P.halSampul(rs, P.judul(rs), [D(namaBhs(r.bhs), r.bhs === 'en' ? 'en' : 'id'), teksB(r.bhs === 'dwi' ? 'id' : r.bhs, `Contoh ${R.daftarFormat.length} jenis kegiatan untuk usia 3 sampai 10 tahun`, `Samples of ${R.daftarFormat.length} activity types for ages 3 to 10`)], contoh, D(T('Gratis untuk dicetak di rumah', 'Free to print at home'), r.bhs === 'en' ? 'en' : 'id')), o }];
    P.urutPaket.forEach(k => item.push({ hal: P.halKatalog(rs, k, K), o: Object.assign({}, o, { tema: R.tema[R.paket[k].tema] }) }));
    kunci.forEach((k, i) => { const f = R.formatK[k], hal = P.halFormat(f, rs, i); item.push({ hal: hal[Math.min(hal.length - 1, 1 + (i % 3))], o: P.opsi(f, rs, K, false) }); });
    item.push({ hal: P.halTawaran(), o });
    return item;
  };
  P.unduhSampler = async function (r, lapor) {
    const kertas = daftarKertas(r), rs = Object.assign({}, r, { jenis: 'sampler' });
    if (kertas.length === 1) { const K = R.kertas[kertas[0]]; KTT.unduh(await P.pdf(P.dokumenSampler(r, K), K, r.dpi, (a, b) => lapor && lapor(`Halaman ${a}/${b}`, a / b), D(P.judul(rs), r.bhs)), `paket-gratis-${r.bhs}-${labelKertas(kertas[0])}.pdf`); return; }
    const zip = new JSZip();
    for (const k of kertas) { const K = R.kertas[k]; zip.file(`paket-gratis-${r.bhs}-${labelKertas(k)}.pdf`, await P.pdf(P.dokumenSampler(r, K), K, r.dpi, (a, b) => lapor && lapor(`${labelKertas(k)}: halaman ${a}/${b}`, a / b), D(P.judul(rs), r.bhs), 'arraybuffer')); }
    pngKeZip(zip, 'sampul-1024x1024.png', P.sampul1024(rs, P.contohHal(rs, 3)));
    KTT.unduh(await zip.generateAsync({ type: 'blob', compression: 'STORE' }), `paket-gratis-${r.bhs}.zip`);
  };
})();
