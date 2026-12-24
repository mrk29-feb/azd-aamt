/* Pabrik Reseller: riwayat edisi, pengacak tampilan, lisensi, tutorial jualan, teks jualan lisensi, dan pembuat kit.
   Riwayat disimpan di localStorage (kunci ktt-reseller-riwayat) sehingga ikut "Cadangan semua". */
window.KTT = window.KTT || {};
(function () {
  'use strict';
  const R = KTT.R, P = R.produk, T = R.T, D = (v, b) => R.datar(v, b);
  const H = (R.riwayat = {}), KUNCI = 'ktt-reseller-riwayat';
  const tiga = n => String(n).padStart(3, '0');
  P.BATAS_PERINTIS = 10;

  /* ---------- riwayat ---------- */
  H.semua = () => { try { return JSON.parse(localStorage.getItem(KUNCI) || '[]'); } catch (e) { return []; } };
  H.simpan = arr => localStorage.setItem(KUNCI, JSON.stringify(arr)); // galat penyimpanan sengaja diteruskan: edisi tidak boleh dibuat tanpa tercatat
  const lingkup = r => (P.musim(r) ? r.paket : 'umum');
  const kunciTampil = r => `${lingkup(r)}:${+r.palet || 0}-${+r.sampul || 0}-${+r.bingkai || 0}`;
  H.kode = e => (e.edisi === 'toko' ? `Edisi No. ${tiga(e.no)}` : `Standar ${e.tgl.slice(0, 7)}-${e.no}`);
  H.dipakai = r => H.semua().find(e => kunciTampil(e) === kunciTampil(r)) || null;
  H.jumlahTampilan = r => (P.musim(r) ? R.paket[r.paket].palet.length : R.palet.length) * R.gayaSampul.length * R.gayaBingkai.length;
  H.sisa = r => H.jumlahTampilan(r) - new Set(H.semua().filter(e => lingkup(e) === lingkup(r)).map(kunciTampil)).size;
  H.perintis = () => H.semua().filter(e => e.perintis).length;
  // tampilan dan nomor acak yang belum pernah dipakai
  H.acak = function (r) {
    const semua = H.semua(), pakai = new Set(semua.map(kunciTampil)), benih = new Set(semua.map(e => +e.seed)), np = P.musim(r) ? R.paket[r.paket].palet.length : R.palet.length, calon = [];
    for (let p = 0; p < np; p++) for (let s = 0; s < R.gayaSampul.length; s++) for (let b = 0; b < R.gayaBingkai.length; b++) if (!pakai.has(kunciTampil(Object.assign({}, r, { palet: p, sampul: s, bingkai: b })))) calon.push({ palet: p, sampul: s, bingkai: b });
    const semuaTerpakai = !calon.length;
    let pilih = semuaTerpakai ? { palet: Math.floor(Math.random() * np), sampul: Math.floor(Math.random() * 4), bingkai: Math.floor(Math.random() * 4) } : null;
    if (!pilih) { // utamakan palet yang paling jarang dipakai supaya toko yang berdekatan tidak mirip
      const hit = p => semua.filter(e => lingkup(e) === lingkup(r) && +e.palet === p).length, min = Math.min(...calon.map(c => hit(c.palet))), k = calon.filter(c => hit(c.palet) === min); pilih = k[Math.floor(Math.random() * k.length)]; }
    let seed; do { seed = 1 + Math.floor(Math.random() * 999999); } while (benih.has(seed));
    return Object.assign(pilih, { seed, semuaTerpakai });
  };
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
  H.sidikKata = () => hash(Object.keys(R.kataBawaan).map(k => R.kataMentah(k)).join('\u0001'));
  H.lembarAda = () => (KTT.pustakaLembar || []).filter(e => e.jenis === 'ikon' && KTT.L && KTT.L.pustaka && KTT.L.pustaka.ada(e.id)).map(e => e.id);
  const sama = (a, b) => ['edisi', 'jenis', 'paket', 'format', 'seed', 'palet', 'sampul', 'bingkai', 'toko', 'ig'].every(k => String(a[k] == null ? '' : a[k]) === String(b[k] == null ? '' : b[k]));
  // catat edisi; edisi yang persis sama tidak mendapat nomor baru
  H.catat = function (r, tambahan) {
    const arr = H.semua(), e0 = Object.assign({ edisi: P.edisi(r), jenis: r.jenis, paket: r.jenis === 'paket' ? r.paket : '', format: r.jenis === 'satuan' ? r.format : '', seed: +r.seed, palet: +r.palet || 0, sampul: +r.sampul || 0, bingkai: +r.bingkai || 0, toko: r.toko || '', ig: r.ig || '' });
    const lama = arr.find(e => sama(e, e0)); if (lama) return lama;
    const no = Math.max(0, ...arr.filter(e => (e.edisi === 'toko') === (e0.edisi === 'toko')).map(e => +e.no || 0)) + 1, d = new Date();
    const e = Object.assign(e0, { id: d.getTime().toString(36) + Math.floor(Math.random() * 1296).toString(36), no, tgl: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, kertas: r.kertas, hal: r.hal || 0, dpi: r.dpi, kunci: r.kunci !== false, lembar: H.lembarAda(), kata: H.sidikKata(), perintis: false, izin: false }, tambahan || {});
    arr.push(e); H.simpan(arr); return e;
  };
  H.ubah = (id, isi) => { const a = H.semua(), e = a.find(x => x.id === id); if (e) { Object.assign(e, isi); H.simpan(a); } };
  H.hapus = id => H.simpan(H.semua().filter(x => x.id !== id));

  /* ---------- lisensi ---------- */
  const tglHariIni = () => { const d = new Date(); return `${d.getDate()} ${R.namaBulan.id[d.getMonth()]} ${d.getFullYear()}`; };
  P.lisensiReseller = function (r, e) {
    const toko = r && P.edisi(r) === 'toko' ? r.toko : '';
    return `LISENSI JUAL ULANG

Produk: ${r ? D(P.judul(r), 'id') : 'Lembar Kerja Anak'}
${toko ? `Dibuat khusus untuk: ${toko}\n${e ? `${H.kode(e)}\n` : ''}` : ''}Tanggal: ${tglHariIni()}

YANG BOLEH ANDA LAKUKAN
1. Menjual ulang semua file di dalam kit ini di toko online dan media sosial mana saja.
2. Menentukan harga jual sendiri.
3. Memakai nama toko, sampul, foto, dan deskripsi buatan sendiri.
4. Menggabungkan file ini dengan produk lain menjadi satu paket.
5. Memberikan hak jual ulang yang sama kepada pembeli Anda.
6. Memakai dan mengubah semua sampul, mockup, deskripsi, dan teks promosi di dalam kit ini.

TIDAK ADA KREDIT YANG HARUS DICANTUMKAN
${toko ? `Yang tercetak di file adalah nama toko Anda. Bila Anda meneruskan hak jual ulang, pembeli Anda menerima file dengan nama toko Anda di dalamnya.` : 'File ini netral. Tidak ada nama toko atau tautan milik orang lain di dalamnya.'}

YANG TIDAK BOLEH
Mengaku sebagai pencipta tunggal untuk melarang pemilik lisensi lain menjual produk ini, atau memakai file ini untuk hal yang melanggar hukum.

File disediakan dalam bentuk digital apa adanya. Hasil penjualan bergantung pada usaha masing-masing penjual dan tidak dijanjikan.
`;
  };
  P.lisensiContoh = r => `LISENSI KIT CONTOH

Produk: ${D(P.judul(r), 'id')} (satu kegiatan, ${P.jumlahHal(P.daftarResep(r)[0], r)} halaman)

Kit contoh ini gratis. Anda boleh memakainya, menjualnya dengan harga berapa saja, atau membagikannya. Tidak ada kredit yang harus dicantumkan.
Lisensi ini hanya berlaku untuk file di dalam kit contoh, tidak untuk paket ${P.jumlahKombo()} in 1.
`;

  /* ---------- tutorial jualan (PDF 6 halaman) ---------- */
  P.dokumenTutorial = function (r) {
    const K = R.kertas.a4, tema = P.tema(r), toko = P.edisi(r) === 'toko' ? r.toko : '', kombo = r.jenis === 'kombo', jd = D(P.judul(r), 'id'), musim = P.musim(r);
    const o = { bhs: 'id', tema, mode: 'warna', kunci: false, K, bingkai: +r.bingkai || 0, edisi: toko ? 'toko' : 'netral', toko, ig: r.ig || '' };
    const hal = (judul, petunjuk, isi) => ({ hal: { judul, petunjuk, nama: false, isi }, o });
    const par = (ctx, s, x, y, w, k) => R.tulis(ctx, s, x, y, Object.assign({ uk: 4.3, berat: 600, lebar: w, jarak: 1.38 }, k || {}));
    const langkah = (ctx, box, oo, daftar, y) => { daftar.forEach(([j, s], i) => { const h = 6.8 + R.ukur(ctx, s, { uk: 4.1, berat: 600, lebar: box.w - 24, jarak: 1.38 }).h + 5; R.kotak(ctx, box.x, y, box.w, h, 5, i % 2 ? '#FFFFFF' : oo.tema.lembut, oo.tema.muda, 0.5); R.bulat(ctx, box.x + 8.5, y + 8, 5, oo.tema.utama); R.tengah(ctx, i + 1, box.x + 8.5, y + 8, 5.4, 900, '#FFFFFF'); R.tulis(ctx, j, box.x + 18, y + 3, { uk: 4.7, berat: 800, warna: oo.tema.tua }); par(ctx, s, box.x + 18, y + 9.4, box.w - 24, { uk: 4.1 }); y += h + 2.6; }); return y; };
    const u = P.usia(r);
    const minggu = [
      ['Hari 1: perkenalan', `Ada yang baru di toko! Lembar kegiatan anak usia ${u} tahun, tinggal cetak di rumah. Lihat isinya di slide berikutnya, ya.`, 'sampul dan mockup isi'],
      ['Hari 2: masalah sehari-hari', 'Anak bosan dan minta gawai terus? Coba 10 menit duduk bersama satu lembar kegiatan. Contohnya ada di sini.', 'mockup tumpukan'],
      ['Hari 3: isi produk', `Ini isi lengkap ${jd}. Setiap soal yang butuh jawaban sudah ada kuncinya.`, 'mockup kunci jawaban'],
      ['Hari 4: contoh gratis', 'Mau coba dulu? Balas COBA, nanti kukirim satu halaman contoh.', 'satu halaman dari file PDF'],
      ['Hari 5: cara pakai', 'Caranya: bayar, unduh, cetak ukuran asli. Bisa dicetak ulang kapan saja.', 'video layar saat membuka file'],
      ['Hari 6: tanya jawab', 'Bisa dicetak hitam putih? Bisa. Ada barang yang dikirim? Tidak ada, ini file digital.', 'story dengan kotak pertanyaan'],
      ['Hari 7: ajakan', 'Akhir pekan ini mau main apa di rumah? Cetak satu paket, siapkan pensil warna, selesai. Link di bio.', 'sampul produk']];
    const tanya = [
      ['Ini barang fisik atau file?', 'File PDF, Kak. Setelah pembayaran berhasil, link unduhannya langsung tersedia. Tidak ada barang yang dikirim.'],
      ['Bisa dicetak di mana?', 'Di printer rumah atau tempat fotokopi. Pakai kertas A4 dan pilih ukuran asli (100%).'],
      ['Boleh dicetak berkali-kali?', 'Boleh, Kak, untuk keluarga sendiri dan kelas sendiri.'],
      ['Harus berwarna?', 'Tidak harus. Semua lembar tetap jelas kalau dicetak hitam putih.'],
      ['Untuk anak usia berapa?', `Untuk usia ${u} tahun. Pilih lembar yang paling mudah dulu, lalu naik pelan-pelan.`],
      ['File tidak bisa dibuka.', 'Coba unduh ulang memakai Chrome, lalu buka dengan aplikasi pembaca PDF. Kalau file ZIP, ekstrak dulu di aplikasi File.'],
      ['Bisa refund?', 'Karena produknya file, pembelian tidak bisa dibatalkan setelah diunduh. Kalau filenya rusak, saya kirim ulang sampai bisa dibuka.']];
    const harga = kombo ? [['Satu kegiatan (satuan)', 'Rp10.000 sampai Rp15.000', 'Ambil satu PDF. Cocok untuk pembeli yang baru mencoba.'], ['Paket 8 atau 10 in 1', 'Rp25.000 sampai Rp35.000', 'Ambil satu folder paket. Ini pintu masuk yang paling mudah ditawarkan.'], [`Lengkap ${P.jumlahKombo()} in 1`, 'Rp39.000 sampai Rp59.000', 'Semua folder sekaligus. Taruh di samping harga paket supaya selisihnya kelihatan.']]
      : [['Satu kegiatan (satuan)', 'Rp7.000 sampai Rp10.000', 'Ambil satu PDF, misalnya mewarnai saja.'], [jd, 'Rp15.000 sampai Rp29.000', 'Jual semua kegiatan sekaligus selama musimnya masih berlangsung.'], ['Bundel dengan produk lain', 'sesuai isi bundel', 'Gabungkan dengan produk anak lain di toko Anda.']];
    return [
      { hal: P.halSampul(r, T('Panduan Mulai Jualan'), ['Dari pasang produk sampai balas chat', 'Baca 10 menit, langsung dipraktikkan'], P.contohHal(r, 3).map(x => x.kanvas)), o },
      hal('1. Pasang produk di lynk.id', 'Nama tombol bisa sedikit berbeda bila aplikasinya diperbarui.', (ctx, box, oo) => { let y = langkah(ctx, box, oo, [
        ['Simpan file di Google Drive', 'Unggah file ZIP atau PDF dari folder produk. Klik kanan, pilih Bagikan, lalu ubah akses menjadi "Siapa saja yang memiliki link" sebagai Pelihat. Salin linknya.'],
        ['Buat akun lynk.id', 'Daftar di lynk.id, isi nama toko dan foto profil, lalu lengkapi data pencairan supaya uang bisa ditarik.'],
        ['Tambah blok produk digital', 'Di halaman kelola, pilih Add New Block, lalu Digital Products.'],
        ['Isi halaman produk', 'Unggah sampul-1024 dan mockup dari folder bahan jualan. Salin judul dan isi dari deskripsi-produk.txt.'],
        ['Isi harga dan file', 'Masukkan harga dari halaman 3, lalu tempel link Google Drive tadi di bagian file atau link produk.'],
        ['Tes sebelum diumumkan', 'Buka link Drive itu di jendela penyamaran (incognito). Kalau terbuka tanpa diminta izin, pembeli juga bisa membukanya.'],
        ['Taruh link di bio', 'Pasang link lynk.id di bio Instagram, TikTok, Threads, dan profil Facebook.']], box.y); par(ctx, 'Produk yang sama juga bisa dijual di toko lain atau lewat chat. Kirim link Drive setelah pembayaran masuk.', box.x + 2, y + 3, box.w - 4, { warna: '#5A6068' }); }),
      hal('2. Tentukan harga', 'Ini hanya saran. Harga sepenuhnya hak Anda.', (ctx, box, oo) => { let y = box.y; harga.forEach(([a, b, c], i) => { R.kotak(ctx, box.x, y, box.w, 34, 7, i === 1 ? oo.tema.muda : oo.tema.lembut, i === 1 ? oo.tema.utama : null, 0.8); R.tulis(ctx, a, box.x + 7, y + 5, { uk: 5.2, berat: 800, warna: oo.tema.tua }); R.tulis(ctx, b, box.x + 7, y + 12.6, { uk: 6.6, berat: 900 }); par(ctx, c, box.x + 7, y + 23, box.w - 14, { uk: 4.1 }); y += 38; });
        y += 3; R.tulis(ctx, 'Tiga aturan sederhana', box.x, y, { uk: 5.4, berat: 800, warna: oo.tema.tua }); y += 9; ['Mulai dari harga bawah untuk lima pembeli pertama, lalu naikkan setelah ada testimoni.', 'Pajang paling banyak tiga pilihan. Terlalu banyak pilihan membuat orang menunda.', 'Hitung potongan lynk.id dan biaya iklan sebelum memberi diskon.'].forEach((s, i) => { R.bulat(ctx, box.x + 4, y + 3, 2.4, oo.tema.aksen2); y += par(ctx, s, box.x + 11, y, box.w - 12) + 3.4; });
        R.kotak(ctx, box.x, y + 4, box.w, 30, 7, '#FFFFFF', oo.tema.utama, 0.7); R.tulis(ctx, 'Contoh hitungan', box.x + 6, y + 8, { uk: 4.6, berat: 800, warna: oo.tema.tua }); par(ctx, 'Harga jual dikali jumlah pembeli, dikurangi potongan platform dan biaya promosi. Catat setiap penjualan sejak hari pertama supaya Anda tahu produk mana yang paling dicari.', box.x + 6, y + 15, box.w - 12, { uk: 4.1 }); }),
      hal('3. Rencana posting 7 hari', 'Satu posting sehari. Teksnya tinggal disalin dari sini atau dari berkas teks di dalam kit.', (ctx, box, oo) => { const h = box.h / 7; minggu.forEach(([a, b, c], i) => { const y = box.y + i * h; R.kotak(ctx, box.x, y, box.w, h - 2.6, 5, i % 2 ? '#FFFFFF' : oo.tema.lembut, oo.tema.muda, 0.5); R.tulis(ctx, a, box.x + 5, y + 3, { uk: 4.6, berat: 800, warna: oo.tema.tua }); par(ctx, b, box.x + 5, y + 9.4, box.w - 10, { uk: 4 }); R.tulis(ctx, `Gambar: ${c}`, box.x + 5, y + h - 8.2, { uk: 3.4, berat: 700, warna: R.abu }); }); }),
      hal('4. Jawaban siap pakai', 'Salin saat ada pembeli yang bertanya.', (ctx, box, oo) => { let y = box.y; tanya.forEach(([a, b], i) => { const hh = 9 + R.ukur(ctx, b, { uk: 4.2, berat: 600, lebar: box.w - 12, jarak: 1.38 }).h + 4; R.kotak(ctx, box.x, y, box.w, hh, 5, i % 2 ? '#FFFFFF' : oo.tema.lembut, oo.tema.muda, 0.5); R.tulis(ctx, a, box.x + 6, y + 3, { uk: 4.7, berat: 800, warna: oo.tema.tua }); par(ctx, b, box.x + 6, y + 9.6, box.w - 12, { uk: 4.2 }); y += hh + 3; }); }),
      hal('5. Hak dan batas Anda', 'Ringkasan dari berkas LISENSI.txt.', (ctx, box, oo) => { let y = box.y; const blok = (jd2, isi, w) => { R.tulis(ctx, jd2, box.x, y, { uk: 5.4, berat: 800, warna: w }); y += 9; isi.forEach(s => { R.bulat(ctx, box.x + 4, y + 3, 2.2, w); y += par(ctx, s, box.x + 11, y, box.w - 12) + 3; }); y += 5; };
        blok('Boleh', ['Menjual semua file di mana saja, dengan harga berapa saja.', 'Mengganti sampul, foto, dan deskripsi.', 'Menggabungkan dengan produk lain.', 'Meneruskan hak jual ulang ke pembeli Anda.', 'Memakai semua bahan promosi di dalam kit.'], oo.tema.utama);
        blok('Jangan', ['Melarang pemilik lisensi lain menjual produk ini.', 'Menjanjikan hasil belajar atau penghasilan tertentu. Selain tidak jujur, iklannya juga bisa ditolak.', 'Memakai testimoni palsu. Lebih baik satu testimoni asli.'], '#B4473A');
        R.kotak(ctx, box.x, y, box.w, 34, 7, oo.tema.muda); R.tulis(ctx, toko ? 'Nama toko Anda sudah tercetak' : 'File Anda netral', box.x + 7, y + 5, { uk: 5, berat: 800, warna: oo.tema.tua }); par(ctx, toko ? `"${toko}" ada di sampul, kaki setiap halaman, dan halaman penutup. Simpan file asli dari kit ini sebagai cadangan.` : 'Tidak ada nama toko lain di dalam file. Simpan file asli dari kit ini sebagai cadangan.', box.x + 7, y + 13, box.w - 14); y += 42;
        R.tengah(ctx, 'Selamat mulai. Pasang satu produk hari ini.', box.x + box.w / 2, Math.min(y + 4, box.y + box.h - 5), 5.6, 800, oo.tema.tua); })
    ];
  };

  /* ---------- sertifikat edisi (1080 × 1350) ---------- */
  P.sertifikat = function (r, e) {
    const W = 1080, Hh = 1350, c = R.kanvas(W, Hh), ctx = c.getContext('2d'), t = P.tema(r), kuat = t.kuat, cx = W / 2; ctx.lineJoin = 'round';
    ctx.fillStyle = kuat; ctx.fillRect(0, 0, W, Hh); R.kotak(ctx, 44, 44, W - 88, Hh - 88, 40, '#FFFDF8'); R.kotak(ctx, 66, 66, W - 132, Hh - 132, 28, null, t.aksen2, 6);
    [[66, 66], [W - 66, 66], [66, Hh - 66], [W - 66, Hh - 66]].forEach(([x, y]) => { R.bulat(ctx, x, y, 34, kuat); R.bulat(ctx, x, y, 18, t.aksen2); });
    R.tengah(ctx, 'SERTIFIKAT EDISI', cx, 170, 44, 800, t.tua); R.tengah(ctx, `No. ${tiga(e.no || 1)}`, cx, 270, 128, 900, kuat);
    R.tengah(ctx, 'dibuat khusus untuk', cx, 372, 34, 700, '#5A6068'); R.tengah(ctx, r.toko, cx, 442, R.pas(ctx, r.toko, 860, 82, 900), 900, t.tua);
    const s = 500; ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.drawImage(P.sampul1024(r, P.contohHal(r, 3), 1024), cx - s / 2, 520, s, s); ctx.restore();
    const b = [['Produk', D(P.judul(r), 'id')], ['Warna', P.musim(r) ? 'Palet musim' : R.palet[(+r.palet || 0) % R.palet.length].nama], ['Tanggal', e.tgl.split('-').reverse().join('-')]]; b.forEach(([a, v], i) => { const x = 230 + i * 310; R.tengah(ctx, a, x, 1086, 26, 700, R.abu); R.tengah(ctx, v, x, 1126, R.pas(ctx, v, 290, 32, 800), 800, R.tinta); });
    R.kotak(ctx, 190, 1178, 700, 66, 33, kuat); R.tengah(ctx, 'Satu nomor edisi, satu toko', cx, 1212, 34, 800, '#FFFFFF');
    return c;
  };

  /* ---------- isi kit ---------- */
  const PNG = (z, n, c) => { P.pngKeZip(z, n, c); c.width = c.height = 1; };
  async function bahanSatu(dir, r) { const ct = P.contohHal(r, 6); PNG(dir, 'sampul-1024x1024.png', P.sampul1024(r, ct)); PNG(dir, 'mockup-1-meja.png', P.mockup(r, ct, 'tumpukan')); PNG(dir, 'mockup-2-isi.png', P.mockup(r, ct, 'grid')); if (ct.some(x => x.kanvasKunci)) PNG(dir, 'mockup-3-kunci-jawaban.png', P.mockup(r, ct, 'kunci')); dir.file('deskripsi-produk.txt', P.teksReseller(r)); dir.file('teks-promosi.txt', P.captionReseller(r)); await new Promise(ok => setTimeout(ok, 0)); }
  P.isiBahanKit = async function (zip, r, lapor) {
    const daftar = P.daftarResep(r), dir = zip.folder('bahan-jualan'), kombo = r.jenis === 'kombo';
    lapor('Membuat sampul dan mockup...', 0.05); await bahanSatu(kombo ? dir.folder('1-lengkap-26-in-1'.replace('26', P.jumlahKombo())) : dir, r);
    if (kombo) for (let i = 0; i < P.urutPaket.length; i++) { const k = P.urutPaket[i]; lapor(`Bahan jualan ${D(R.paket[k].nama, 'id')}...`, 0.15 + i * 0.1); await bahanSatu(dir.folder(`${i + 2}-${P.namaFile(R.paket[k].nama, 'id')}`), Object.assign({}, r, { jenis: 'paket', paket: k })); }
    const ds = dir.folder(kombo ? '5-satuan' : 'satuan');
    for (let i = 0; i < daftar.length; i++) { const f = daftar[i], rs = Object.assign({}, r, { jenis: 'satuan', format: f.id }), nm = `${String(i + 1).padStart(2, '0')}-${P.namaFile(f.nama, 'id')}`; lapor(`Sampul satuan ${i + 1}/${daftar.length}`, 0.45 + 0.4 * i / daftar.length); PNG(ds, nm + '.png', P.sampul1024(rs, P.contohHal(rs, 3))); ds.file(nm + '.txt', P.teksReseller(rs)); await new Promise(ok => setTimeout(ok, 0)); }
  };
  const kirim = async (zip, nama, lapor) => { lapor(`Mengemas ${nama}...`, 1); const b = await zip.generateAsync({ type: 'blob', compression: 'STORE' }); KTT.unduh(b, nama); await new Promise(ok => setTimeout(ok, 1200)); return b.size; };
  /* kit lengkap siap kirim. Dipecah per file ZIP supaya memori tablet tidak penuh.
     opsi: { bahasa: ['id','dwi'], bonus: true|false } */
  P.unduhKit = async function (r0, opsi, lapor) {
    const ed = P.edisi(r0); if (ed === 'pribadi') throw new Error('Pilih edisi Nama Toko atau Standar dulu.');
    if (r0.edisi === 'toko' && !r0.toko) throw new Error('Isi nama toko dulu.');
    const anak = P.namaAnak; P.namaAnak = '';
    try {
      const e = H.catat(r0, opsi.catatan), r = Object.assign({}, r0, { no: e.no }), dasar = ed === 'toko' ? `kit-${KTT.slug(r.toko)}-edisi-${tiga(e.no)}` : `kit-standar-${P.namaFile(P.judul(r), 'id')}-${e.tgl.slice(0, 7)}`, file = [];
      const bhs = opsi.bahasa, tot = bhs.length + 1 + (opsi.bonus ? 1 : 0); let ke = 0;
      const bagian = (s, p) => lapor(`Berkas ${ke} dari ${tot}. ${s}`, (ke - 1 + Math.max(0, Math.min(1, p || 0))) / tot);
      ke = 1; { const z = new JSZip(); z.file('BACA-DULU.txt', P.teksBacaDulu(r, e, opsi)); z.file('LISENSI.txt', P.lisensiReseller(r, e)); bagian('Panduan jualan...', 0); z.file('PANDUAN-MULAI-JUALAN.pdf', await P.pdf(P.dokumenTutorial(r), R.kertas.a4, 150, null, 'Panduan Mulai Jualan', 'arraybuffer')); if (ed === 'toko') PNG(z, `sertifikat-edisi-${tiga(e.no)}.png`, P.sertifikat(r, e)); await P.isiBahanKit(z, Object.assign({}, r, { bhs: 'id' }), bagian); file.push([`${dasar}-1-panduan-dan-bahan-jualan.zip`, await kirim(z, `${dasar}-1-panduan-dan-bahan-jualan.zip`, bagian)]); }
      for (const b of bhs) { ke++; const z = new JSZip(), nm = `${dasar}-${ke}-produk-${b === 'dwi' ? 'dwibahasa' : 'indonesia'}.zip`; await P.isiZipProduk(z, Object.assign({}, r, { bhs: b }), bagian); file.push([nm, await kirim(z, nm, bagian)]); }
      if (opsi.bonus) { ke++; const rb = Object.assign({}, r, { jenis: 'paket', paket: 'musim-ramadan', palet: (+r.palet || 0) % 4, hal: 0 }), z = new JSZip(), nm = `${dasar}-${ke}-bonus-ramadan.zip`; for (const b of bhs) await P.isiZipProduk(z.folder(b === 'dwi' ? 'dwibahasa' : 'indonesia'), Object.assign({}, rb, { bhs: b }), bagian); await bahanSatu(z.folder('bahan-jualan'), Object.assign({}, rb, { bhs: 'id' })); file.push([nm, await kirim(z, nm, bagian)]); }
      return { e, file };
    } finally { P.namaAnak = anak; }
  };
  P.teksBacaDulu = (r, e, opsi) => `${P.edisi(r) === 'toko' ? `${r.toko}\n${H.kode(e)}\n` : 'KIT RESELLER STANDAR\n'}
MULAI DARI SINI
1. Unduh semua file ZIP yang Anda terima dan simpan cadangannya di Google Drive.
2. Buka PANDUAN-MULAI-JUALAN.pdf. Isinya cara pasang produk, saran harga, rencana posting 7 hari, dan jawaban untuk pembeli.
3. Folder bahan-jualan berisi sampul, foto produk, deskripsi, dan teks promosi yang tinggal dipakai.
4. File produk ada di ZIP terpisah: ${opsi.bahasa.map(b => (b === 'dwi' ? 'dwibahasa (Indonesia dan Inggris)' : 'Indonesia')).join(' dan ')}${opsi.bonus ? ', ditambah bonus Ramadan dan Lebaran' : ''}.
5. LISENSI.txt berisi hak jual ulang Anda.

Di HP Android, file ZIP dibuka lewat aplikasi File: ketuk filenya, lalu pilih Ekstrak.
`;
  // kit contoh untuk umum: satu kegiatan, netral, boleh dijual ulang
  P.unduhKitContoh = async function (r0, lapor) {
    const r = Object.assign({}, r0, { jenis: 'satuan', format: r0.jenis === 'satuan' ? r0.format : 'labirin', edisi: 'netral', toko: '', ig: '', bhs: 'id', kertas: 'a4', hal: 10 }), anak = P.namaAnak; P.namaAnak = '';
    try { const z = new JSZip(); await P.isiZipProduk(z, r, lapor); await bahanSatu(z.folder('bahan-jualan'), r); z.file('LISENSI-KIT-CONTOH.txt', P.lisensiContoh(r)); await kirim(z, `kit-contoh-${P.namaFile(P.judul(r), 'id')}.zip`, lapor); } finally { P.namaAnak = anak; }
  };

  /* ---------- teks jualan milik sendiri di lynk ---------- */
  P.teksLynkPemilik = function (r) {
    const h = P.harga, harga = P.musim(r) ? h.musim : r.jenis === 'satuan' ? h.satuan : r.jenis === 'paket' ? h.paket : h.kombo;
    return `HARGA: ${P.rupiah(harga)}
(Harga hanya ditulis di kolom harga lynk. Gambar produk tidak memuat harga.)

${P.teksReseller(Object.assign({}, r, { bhs: r.bhs === 'en' ? 'en' : r.bhs }))}

Untuk pemakaian pribadi, keluarga, dan kelas sendiri. Kalau ingin menjual ulang, tersedia lisensi reseller yang terpisah.`;
  };
  const isiProduk = () => P.urutPaket.map(k => `• ${D(R.paket[k].nama, 'id')}, usia ${R.paket[k].usia} tahun`).join('\n');
  const bonusAktif = () => new Date() < new Date(2027, 1, 1);
  P.teksLynkStandar = () => `JUDUL
Lisensi Reseller Lembar Kerja Anak ${P.jumlahKombo()} in 1 (Standar)

HARGA
${P.rupiah(P.harga.standar)}

DESKRIPSI
${P.jumlahKombo()} jenis lembar kerja anak yang boleh Anda jual lagi, lengkap dengan panduan jualannya. Filenya netral: tidak ada nama toko lain dan tidak ada kredit yang harus dicantumkan.

YANG ANDA TERIMA
${isiProduk()}
• PDF bahasa Indonesia, ukuran A4, lengkap dengan kunci jawaban
• Sampul 1024 px, foto produk, deskripsi, dan teks promosi untuk paket lengkap, tiga paket, dan setiap kegiatan satuan
• Panduan Mulai Jualan: pasang produk di lynk.id, saran harga, rencana posting 7 hari, dan jawaban untuk pembeli

HAK ANDA
• Jual di mana saja dengan harga berapa saja
• Ganti sampul dan deskripsi, gabungkan dengan produk lain
• Teruskan hak jual ulang ke pembeli Anda

LANGSUNG DIUNDUH setelah pembayaran.

Mau nama toko Anda tercetak di setiap halaman dan tampilan yang tidak dipakai toko lain? Pilih versi Nama Toko.
`;
  P.teksLynkToko = perintis => `JUDUL
${perintis ? `Khusus ${P.BATAS_PERINTIS} Toko Pertama: ` : ''}Lisensi Reseller ${P.jumlahKombo()} in 1 dengan Nama Toko Anda

HARGA
${P.rupiah(perintis ? P.harga.perintis : P.harga.toko)}

DESKRIPSI
Kebanyakan paket reseller berisi file yang sama persis untuk semua penjual. Yang ini dibuat satu per satu. Nama toko Anda tercetak di sampul, di kaki setiap halaman, dan di halaman penutup. Warna, sampul, bingkai, dan susunan soalnya disusun khusus untuk toko Anda.

YANG ANDA TERIMA
${isiProduk()}
• Dua versi bahasa: Indonesia dan dwibahasa (Indonesia dan Inggris)
• Sertifikat edisi bernomor. Satu nomor edisi, satu toko.
• Sampul 1024 px dengan nama toko, foto produk, deskripsi, dan teks promosi
• Panduan Mulai Jualan: pasang produk di lynk.id, saran harga, rencana posting 7 hari, dan jawaban untuk pembeli${bonusAktif() ? '\n• Bonus Ramadan dan Lebaran 8 in 1 dengan nama toko Anda, untuk pembelian sampai 31 Januari 2027' : ''}

HAK ANDA
• Jual di mana saja dengan harga berapa saja
• Gabungkan dengan produk lain
• Teruskan hak jual ulang ke pembeli Anda
• Tidak ada kredit yang harus dicantumkan
${perintis ? `
HARGA PERINTIS
Harga ini berlaku untuk ${P.BATAS_PERINTIS} toko pertama. Setelah itu harganya ${P.rupiah(P.harga.toko)}. Dengan membeli di harga perintis, Anda setuju untuk:
1. Memasang produknya di toko Anda paling lambat 3 hari setelah kit diterima.
2. Mengirim testimoni jujur dan tangkapan layar toko paling lambat 14 hari setelah kit diterima.
` : ''}
CARA PESAN
1. Selesaikan pembayaran.
2. Isi formulir yang linknya muncul setelah pembayaran: nama toko (paling panjang 30 huruf), Instagram toko bila ada, dan alamat email.
3. Kit dikirim ke email Anda paling lambat 1 x 24 jam setelah formulir diisi.

Jujur di awal: yang berbeda di setiap edisi adalah tampilan dan susunan soal acaknya. Lembar seperti menebalkan huruf A sampai Z tentu mirip, karena hurufnya memang sama.
`;
  P.teksLynkMusim = function (r) {
    const m = P.musim(r) ? r.paket : 'musim-ramadan', rm = Object.assign({}, r, { jenis: 'paket', paket: m }), jd = D(P.judul(rm), 'id');
    return `JUDUL
Lisensi Reseller ${jd}

HARGA
${P.rupiah(P.harga.musimJual)}
(Harga untuk pemilik lisensi Nama Toko: ${P.rupiah(P.harga.musimToko)}, sudah termasuk cetak nama toko. Kirim lewat DM, jangan ditulis di halaman umum.)

DESKRIPSI
Produk musiman yang boleh Anda jual lagi. Filenya netral, tanpa nama toko lain.

ISI
${P.daftarResep(rm).map(f => `• ${D(f.nama, 'id')} (${f.hal} halaman)`).join('\n')}
• Sampul, foto produk, deskripsi, teks promosi, panduan jualan, dan lisensi jual ulang

Langsung diunduh setelah pembayaran. Jual di mana saja dengan harga berapa saja.
`;
  };
  P.teksFormulir = () => `JUDUL GOOGLE FORM
Data Toko untuk Kit Reseller

KETERANGAN
Terima kasih sudah memesan. Isi data di bawah supaya nama tokomu bisa dicetak. Kit dikirim paling lambat 1 x 24 jam setelah formulir ini diisi.

PERTANYAAN
1. Nama toko yang dicetak
   Jawaban singkat, wajib. Validasi: panjang maksimum 30 karakter.
   Keterangan: Tulis persis seperti yang ingin dicetak, termasuk huruf besar dan kecilnya.
2. Instagram toko (boleh kosong)
   Jawaban singkat. Contoh: @namatoko
3. Alamat email untuk menerima kit
   Jawaban singkat, wajib. Validasi: alamat email.
4. Nomor WhatsApp atau akun yang dipakai saat memesan
   Jawaban singkat, wajib.
5. Nomor pesanan atau bukti pembayaran lynk
   Jawaban singkat, wajib.
6. Bolehkah sampul edisimu dipajang di akun kami sebagai contoh?
   Pilihan ganda, wajib: Boleh / Tidak dulu
7. Saya membeli di harga perintis dan bersedia memasang produk dalam 3 hari serta mengirim testimoni jujur dalam 14 hari
   Pilihan ganda: Ya, bersedia / Saya tidak membeli harga perintis
   (Hapus pertanyaan ini setelah masa perintis selesai.)

PESAN SETELAH DIKIRIM
Data tokomu sudah masuk. Cek email dalam 1 x 24 jam, ya. Kalau belum ada, periksa folder spam lalu DM kami.
`;
  P.unduhBahanPemilik = async function (r, lapor) {
    const z = new JSZip(); lapor('Membuat sampul dan mockup...', 0.4); const ct = P.contohHal(r, 6);
    PNG(z, 'sampul-1024x1024.png', P.sampul1024(r, ct)); PNG(z, 'mockup-1-meja.png', P.mockup(r, ct, 'tumpukan')); PNG(z, 'mockup-2-isi.png', P.mockup(r, ct, 'grid')); PNG(z, 'mockup-3-kunci-jawaban.png', P.mockup(r, ct, 'kunci'));
    z.file('lynk-produk-ini.txt', P.teksLynkPemilik(r)); z.file('etsy-gumroad.txt', P.teksEtsy(r)); z.file('teks-promosi.txt', P.captionReseller(r));
    z.file('lynk-reseller-nama-toko-PERINTIS.txt', P.teksLynkToko(true)); z.file('lynk-reseller-nama-toko.txt', P.teksLynkToko(false)); z.file('lynk-reseller-standar.txt', P.teksLynkStandar()); z.file('lynk-reseller-musiman.txt', P.teksLynkMusim(r)); z.file('pertanyaan-google-form.txt', P.teksFormulir());
    KTT.unduh(await z.generateAsync({ type: 'blob' }), `bahan-jualan-${P.namaFile(P.judul(r), r.bhs)}-${r.bhs}.zip`);
  };
  P.unduhSampul = async r => KTT.unduh(await P.kePng(P.sampul1024(r, P.contohHal(r, 3))), `sampul-${P.namaFile(P.judul(r), r.bhs)}-${r.bhs}-1024.png`);
})();
