/* Resep produk digital baru (Desember 2026): planner, kalender, template, stiker, paket anak & keluarga, dan lini byLia.
   Setiap resep membawa petunjuk, deskripsi etalase, dan bahan caption promosi sendiri. Profil merek tetap bisa diganti di form. */
window.KTT = window.KTT || {};
(function () {
  const L = KTT.L;
  const t = (id, en) => ({ id, en: en || id });
  const R = L.resep;
  const n = (mesin, opsi, lain) => Object.assign({ mesin, opsi: opsi || {} }, lain || {});
  const p = (a, b) => t(a, b);

  // kalimat bulanan versi byLia (lembut, tanpa tokoh)
  const kutipanByLia = ['Bulan baru, halaman baru. Pelan-pelan saja.', 'Yang kecil-kecil, kalau rutin, jadi besar.', 'Sisihkan sebelum dibelanjakan; tenang belakangan.', 'Istirahat juga bagian dari rencana.',
    'Hari libur untuk pulang, bukan untuk terburu-buru.', 'Setengah tahun: lihat lagi niat yang dulu ditulis.', 'Catat yang penting, lepaskan yang tidak.', 'Merdeka itu termasuk tenang soal uang.',
    'Musim berganti, kebiasaan baik tetap.', 'Hujan datang, siapkan payung dan dana darurat.', 'Rencanakan akhir tahun tanpa tergesa.', 'Tutup tahun dengan syukur dan satu catatan kecil.'];
  const tokohBulan = ['pipit_melambai', 'dodo_receh', 'tata_membaca', 'pakrt_tidur', 'dodo_jempol', 'tata_catatan', 'pipit_menulis', 'pipit_menang', 'tata_menjelaskan', 'dodo_bingung', 'pakrt_main', 'busigap_tepuk'];
  const petunjukUmum = [p('Cetak di kertas A4 (atau simpan PDF dan isi di tablet dengan aplikasi catatan).', 'Print on A4 or fill it in on a tablet.'), p('Cetak ulang halaman yang paling sering dipakai kapan saja.', 'Reprint your favourite pages whenever you like.'), p('Simpan di map atau jilid spiral supaya rapi.', 'Keep it in a folder or spiral-bind it.')];

  /* ======================= KALENDER & PLANNER 2027 ======================= */
  R.kalender_2027_kos = {
    nama: '★ Kalender & Planner 2027 · Kos Tanggal Tua',
    paket: { profil: 'lfl', lini: 'umum', liniTeks: p('Kalender Kos Tanggal Tua', 'Kos Tanggal Tua Calendar'), judul: p('Kalender & Planner 2027', '2027 Calendar & Planner'), subjudul: p('Lengkap dengan libur nasional & cuti bersama 2027, bareng Pipit, Dodo, Tata, dan Pak RT', 'With Indonesian public holidays 2027'),
      bingkai: 'biasa', usia: '', kataKunci: 'KALENDER', tokohCover: 'pipit_menang', palet: { id: 'krem' },
      petunjuk: [p('Cetak halaman bulanan dan tempel di dinding kos atau pintu kulkas.'), p('Lingkari tanggal gajian dan tanggal bayar tagihan di setiap bulan.'), p('Tanggal merah = libur nasional, warna lembut = cuti bersama (SKB 3 Menteri). Cuti bersama untuk swasta mengikuti kebijakan kantor.'), p('Halaman planner boleh dicetak ulang sebanyak yang kamu perlu.')],
      deskripsi: p('Kalender 2027 bergambar tokoh komik Kos Tanggal Tua, lengkap dengan libur nasional dan cuti bersama sesuai SKB 3 Menteri, plus halaman planner untuk bertahan dari gajian ke gajian.'),
      promosi: { hook: ['Kalender 2027 versi anak kos sudah jadi. Tanggal merahnya udah aku tandain semua 🗓️', 'Tahun depan ada berapa long weekend? Aku tandain di kalender ini.'], tanya: 'Tanggal merah 2027 mana yang paling kamu tunggu?', simpan: 'Simpan, cetak sebelum Januari.', tag: ['#kalender2027', '#liburnasional2027', '#printable', '#planner2027', '#kostanggaltua'] } },
    halaman: [n('kalender_tahun', { tahun: 2027 }), ...Array.from({ length: 12 }, (_, i) => n('kalender_bulan', { bulan: i + 1, tahun: 2027, catatan: true }, { tokoh: tokohBulan[i] })),
      n('lembar_isian', { preset: 'resolusi' }, { tokoh: 'pipit_menulis' }), n('tabel', { preset: 'tabungan_target' }, { tokoh: 'dodo_jempol' }), n('planner_mingguan', {}, { tokoh: 'tata_catatan' }), n('pelacak_grid', { preset: 'kebiasaan_bulanan' }, { tokoh: 'pipit_menang' }), n('lembar_isian', { preset: 'review_bulanan' }, { tokoh: 'tata_menjelaskan' })]
  };
  R.kalender_2027_bylia = {
    nama: '★ Kalender & Planner 2027 · byLia',
    paket: { profil: 'bylia', lini: 'umum', judul: p('Kalender & Planner 2027', '2027 Calendar & Planner'), subjudul: p('Untuk hari-hari yang ingin dijalani pelan-pelan', 'For days you want to live slowly'),
      bingkai: 'biasa', usia: '', kataKunci: 'KALENDER', palet: { id: 'senja' }, ilustrasiCover: 'bylia_cover',
      petunjuk: [p('Cetak halaman bulanan, atau isi langsung di tablet.'), p('Tanggal merah = libur nasional 2027, warna lembut = cuti bersama (SKB 3 Menteri).'), p('Pakai halaman refleksi setiap akhir bulan; lima belas menit cukup.'), p('Halaman planner boleh dicetak ulang sebanyak yang kamu perlu.')],
      deskripsi: p('Kalender dan planner 2027 bernuansa senja dari byLia: libur nasional dan cuti bersama 2027, halaman niat tahunan, planner mingguan, pelacak kebiasaan, dan refleksi bulanan.'),
      promosi: { hook: ['Kalender 2027 yang tenang dilihat. Tanggal merahnya sudah lengkap.', 'Untuk kamu yang ingin tahun depan berjalan lebih pelan.'], tanya: 'Satu kata untuk tahun 2027-mu apa?', simpan: 'Simpan untuk dicetak akhir Desember.', tag: ['#kalender2027', '#planner2027', '#journaling', '#printable', '#byLia'] } },
    halaman: [n('kalender_tahun', { tahun: 2027 }), ...Array.from({ length: 12 }, (_, i) => n('kalender_bulan', { bulan: i + 1, tahun: 2027, catatan: true, kutipan: kutipanByLia[i] })),
      n('lembar_isian', { preset: 'resolusi' }), n('tabel', { preset: 'tabungan_target' }), n('planner_mingguan'), n('planner_harian'), n('pelacak_grid', { preset: 'kebiasaan_bulanan' }), n('lembar_isian', { preset: 'review_bulanan' }), n('lembar_isian', { preset: 'surat_untuk_diri' })]
  };

  /* ======================= SURVIVE TANGGAL TUA ======================= */
  R.survive_tanggal_tua = {
    nama: '★ Planner Survive Tanggal Tua',
    paket: { profil: 'lfl', lini: 'dewasa', judul: p('Planner Survive Tanggal Tua', 'Broke Till Payday Planner'), subjudul: p('Dari gajian ke gajian tanpa drama, bareng Dodo dan Pak RT', 'From payday to payday without drama'),
      bingkai: 'biasa', usia: '', kataKunci: 'TANGGALTUA', tokohCover: 'dodo_receh', palet: { id: 'mint' },
      deskripsi: p('Planner keuangan anak kos dan pekerja muda: anggaran gajian ke gajian, menu hemat, daftar belanja, pelacak utang, tantangan 30 hari tanpa jajan, celengan Rp1 juta, dan target tabungan.'),
      promosi: { hook: ['Tanggal 20 udah tinggal receh? Ini planner yang aku bikin buat Dodo (dan kita semua).', 'Gaji numpang lewat? Coba atur dari hari pertama gajian pakai ini.'], tanya: 'Kamu biasanya mulai irit di tanggal berapa?', simpan: 'Simpan dulu, cetak pas gajian berikutnya.', tag: ['#tanggaltua', '#keuanganpribadi', '#anakkos', '#hemat', '#kostanggaltua'] } },
    halaman: [n('tabel', { preset: 'anggaran_gajian' }, { tokoh: 'dodo_receh' }), n('tabel', { preset: 'menu_hemat' }, { tokoh: 'tata_catatan' }), n('tabel', { preset: 'belanja' }, { tokoh: 'dodo_paket' }), n('tabel', { preset: 'utang' }, { tokoh: 'dodo_bingung' }),
      n('pelacak_grid', { preset: 'tanpa_jajan_30' }, { tokoh: 'pakrt_menghakimi' }), n('celengan', { varian: 'nominal', target: 1000000 }, { tokoh: 'dodo_jempol' }), n('tabel', { preset: 'tabungan_target' }, { tokoh: 'tata_menjelaskan' }),
      n('pelacak', { varian: 'hemat', hari: 30, pola: 'acak' }), n('lembar_isian', { preset: 'review_bulanan' }, { tokoh: 'tata_catatan' }), n('sertifikat', {})]
  };
  R.celengan_challenge = {
    nama: '★ Template Celengan & Tantangan Nabung',
    paket: { profil: 'lfl', lini: 'umum', liniTeks: p('Tantangan Nabung', 'Savings Challenge'), judul: p('Tantangan Nabung Bareng Dodo', 'Savings Challenges with Dodo'), subjudul: p('Kotak nominal Rp500 ribu sampai Rp5 juta, 100 hari, 100 amplop, dan celengan kertas', 'Savings grids, 100-day and 100-envelope challenges, plus a paper money box'),
      bingkai: 'biasa', usia: '', kataKunci: 'NABUNG', tokohCover: 'dodo_jempol', palet: { id: 'persik' },
      deskripsi: p('Lembar tantangan menabung yang tinggal dicoret: kotak nominal untuk target Rp500 ribu, Rp1 juta, Rp2 juta, dan Rp5 juta, tantangan 100 hari, tantangan 100 amplop, plus celengan kertas yang bisa dilipat.'),
      promosi: { hook: ['Nabung lebih seru kalau ada kotak yang bisa dicoret ✍️', 'Target Rp1 juta, tinggal warnai kotaknya satu-satu.'], tanya: 'Kamu pilih target yang mana dulu: Rp500 ribu atau Rp5 juta?', simpan: 'Simpan, mulai tanggal gajian berikutnya.', tag: ['#tantangannabung', '#celengan', '#nabung', '#printable', '#kostanggaltua'] } },
    halaman: [n('celengan', { varian: 'nominal', target: 500000 }), n('celengan', { varian: 'nominal', target: 1000000 }), n('celengan', { varian: 'nominal', target: 2000000 }), n('celengan', { varian: 'nominal', target: 5000000 }),
      n('celengan', { varian: 'hari100' }), n('celengan', { varian: 'amplop' }), n('celengan', { varian: 'lipat' }), n('tabel', { preset: 'tabungan_target' })]
  };

  /* ======================= SPT BERSAMA PAK DHANI ======================= */
  R.spt_pak_dhani = {
    nama: '★ Paket Lapor SPT Bersama Pak Dhani',
    paket: { profil: 'lfl', lini: 'dewasa', liniTeks: p('Kos Tanggal Tua · Urusan Pajak', 'Kos Tanggal Tua · Tax Matters'), judul: p('Lapor SPT Tanpa Panik', 'File Your Tax Return Calmly'), subjudul: p('Panduan dan lembar kerja SPT Tahunan karyawan bareng Pak Dhani. "Tenang, ada aturannya."', 'An employee tax return guide with Pak Dhani'),
      bingkai: 'biasa', usia: '', kataKunci: 'SPT', tokohCover: 'pak_dhani_menjelaskan', tokohPetunjuk: 'pak_dhani_jempol', palet: { id: 'langit' },
      petunjuk: [p('Mulai dari halaman panduan, lalu kerjakan lembar-lembarnya berurutan.'), p('Batas lapor SPT Tahunan orang pribadi: 31 Maret. Jangan tunggu minggu terakhir.'), p('Lembar hitung PPh 21 untuk belajar dan mencocokkan; angka resmi tetap mengikuti bukti potong dan sistem DJP.'), p('Paket ini panduan belajar, bukan nasihat pajak. Bila ragu, tanyakan ke kantor pajak atau konsultan pajak.')],
      deskripsi: p('Paket belajar lapor SPT Tahunan untuk karyawan: panduan langkah demi langkah, daftar dokumen, lembar hitung PPh 21 setahun (dengan contoh), daftar harta, utang, dan tanggungan. Bersama Pak Dhani dari komik Kos Tanggal Tua.'),
      promosi: { hook: ['Musim lapor SPT datang lagi. Pak Dhani: "Tenang, ada aturannya." 📑', 'Lapor SPT pertama kali? Ikuti urutan lembar ini pelan-pelan.'], tanya: 'Kamu biasanya lapor SPT di minggu ke berapa bulan Maret?', simpan: 'Simpan, buka lagi pas mau lapor.', tag: ['#laporspt', '#sptahunan', '#pajakkaryawan', '#coretax', '#kostanggaltua'] } },
    halaman: [n('teks_panduan', { preset: 'spt_karyawan' }, { tokoh: 'pak_dhani_menjelaskan' }), n('daftar_cek', { preset: 'dokumen_spt' }, { tokoh: 'tata_catatan' }), n('hitung_pajak', { contoh: true }, { tokoh: 'pak_dhani_kalkulator' }), n('hitung_pajak', { contoh: false }, { tokoh: 'pak_dhani_kalkulator' }),
      n('tabel', { preset: 'harta_spt' }, { tokoh: 'tata_catatan' }), n('tabel', { preset: 'utang_spt' }, { tokoh: 'dodo_bingung' }), n('tabel', { preset: 'tanggungan' }, { tokoh: 'busigap_kertas' })]
  };

  /* ======================= STIKER ======================= */
  R.stiker_kos = {
    nama: '★ Stiker Kos Tanggal Tua (tokoh + label)',
    paket: { profil: 'lfl', lini: 'umum', liniTeks: p('Stiker Kos Tanggal Tua', 'Kos Tanggal Tua Stickers'), judul: p('Stiker Kos Tanggal Tua', 'Kos Tanggal Tua Sticker Pack'), subjudul: p('Untuk jurnal, planner, dan GoodNotes', 'For journals, planners and digital notes'),
      bingkai: 'biasa', usia: '', kataKunci: 'STIKER', tokohCover: 'pakrt_stempel', palet: { id: 'krem' },
      petunjuk: [p('Cetak di kertas stiker A4, gunting di garis abu-abu.'), p('Versi digital: unduh PNG transparan dan seret ke GoodNotes, Notability, atau aplikasi catatan lain.'), p('Untuk dipakai sendiri; jangan dijual ulang sebagai stiker.')],
      deskripsi: p('Stiker tokoh komik Kos Tanggal Tua dan label kata untuk jurnal dan planner, dalam dua bentuk: lembar siap cetak untuk kertas stiker dan PNG transparan untuk planner digital.'),
      promosi: { hook: ['Pak RT sekarang bisa nempel di planner kamu 🐈', 'Stiker tanggal tua: GAJIAN!, NABUNG, JANGAN LUPA, dan teman-temannya.'], tanya: 'Stiker mana yang bakal kamu tempel duluan?', simpan: 'Simpan buat hias jurnal minggu ini.', tag: ['#stikerplanner', '#goodnotesstickers', '#jurnal', '#printable', '#kostanggaltua'] } },
    halaman: [n('stiker', { varian: 'tokoh' }), n('stiker', { varian: 'label' }), n('stiker', { varian: 'campur' })]
  };
  R.stiker_bylia = {
    nama: '★ Stiker Estetik byLia',
    paket: { profil: 'bylia', lini: 'umum', judul: p('Stiker Estetik untuk Jurnal', 'Aesthetic Journal Stickers'), subjudul: p('Label lembut, ikon kecil, dan washi tape bernuansa senja', 'Soft labels, little icons and dusk-toned washi tape'),
      bingkai: 'biasa', usia: '', kataKunci: 'STIKER', palet: { id: 'senja' }, ilustrasiCover: 'bylia_meja',
      petunjuk: [p('Cetak di kertas stiker, gunting mengikuti garis abu-abu.'), p('Untuk planner digital, pakai berkas PNG transparan.'), p('Ganti palet di dashboard untuk warna lain (Teh Kotabaru tersedia).')],
      deskripsi: p('Set stiker estetik byLia: label kata, ikon kecil (cangkir, payung, buku, bulan), dan washi tape. Siap cetak dan tersedia dalam PNG transparan.'),
      promosi: { hook: ['Stiker untuk jurnal yang tenang dilihat.', 'Cangkir teh, payung, dan washi tape senja. Untuk halaman jurnalmu.'], tanya: 'Kamu tim jurnal kertas atau jurnal digital?', simpan: 'Simpan untuk sesi journaling akhir pekan.', tag: ['#journaling', '#stikerestetik', '#digitalplanner', '#printable', '#byLia'] } },
    halaman: [n('stiker', { varian: 'label' }), n('stiker', { varian: 'ikon' }), n('stiker', { varian: 'washi' }), n('stiker', { varian: 'campur' })]
  };

  /* ======================= TEMPLATE EXCEL & WORD ======================= */
  R.keuangan_umkm = {
    nama: '★ Template Keuangan Usaha & Affiliate (+Excel)',
    paket: { profil: 'lfl', lini: 'umum', liniTeks: p('Rapi Usaha', 'Tidy Business'), judul: p('Template Keuangan Usaha & Affiliate', 'Small Business & Affiliate Finance Kit'), subjudul: p('Excel otomatis + buku kas siap cetak untuk UMKM, reseller, dan affiliate', 'Auto-calculating Excel plus printable cash books'),
      bingkai: 'biasa', usia: '', kataKunci: 'USAHA', tokohCover: 'tata_catatan', palet: { id: 'langit' }, berkasTambahan: ['xlsx_umkm'],
      petunjuk: [p('Buka berkas Excel dan mulai dari lembar Petunjuk.'), p('Yang lebih suka menulis tangan: pakai halaman buku kas dan rekap di PDF ini.'), p('Pisahkan rekening usaha dan pribadi; catat minimal seminggu sekali.')],
      deskripsi: p('Template Excel dengan rumus otomatis untuk mencatat pemasukan, pengeluaran, dan komisi affiliate, lengkap dengan rekap bulanan, laba, saldo, dan estimasi pajak. Ditambah buku kas, pencatat komisi, dan rekap 12 bulan siap cetak.'),
      promosi: { hook: ['Komisi affiliate udah cair berapa bulan ini? Kalau nggak dicatat, nggak kelihatan.', 'Excel keuangan usaha yang tinggal isi satu lembar; sisanya ngitung sendiri.'], tanya: 'Kamu sekarang nyatat penjualan di mana: buku, notes HP, atau belum sama sekali?', simpan: 'Simpan, mulai catat dari tanggal 1.', tag: ['#umkm', '#affiliate', '#templateexcel', '#keuanganusaha', '#kostanggaltua'] } },
    halaman: [n('teks_panduan', { preset: 'excel_umkm' }, { tokoh: 'tata_menjelaskan' }), n('tabel', { preset: 'buku_kas' }, { tokoh: 'tata_catatan' }), n('tabel', { preset: 'komisi_affiliate' }, { tokoh: 'dodo_paket' }), n('tabel', { preset: 'rekap_bulanan_usaha' }, { tokoh: 'tata_catatan' }), n('tabel', { preset: 'tabungan_target' }, { tokoh: 'dodo_jempol' })]
  };
  R.arisan_kas = {
    nama: '★ Pencatat Arisan & Kas (+Excel)',
    paket: { profil: 'lfl', lini: 'umum', liniTeks: p('Rapi Kelompok', 'Tidy Groups'), judul: p('Pencatat Arisan & Kas Bersama', 'Arisan & Shared Cash Tracker'), subjudul: p('Untuk bendahara arisan, RT, dan komunitas yang ingin transparan', 'For treasurers who want to stay transparent'),
      bingkai: 'biasa', usia: '', kataKunci: 'ARISAN', tokohCover: 'busigap_kertas', palet: { id: 'hariibu' }, berkasTambahan: ['xlsx_arisan'],
      petunjuk: [p('Berkas Excel: anggota, jadwal kocokan, setoran (tinggal ketik 1), buku kas, dan rekap otomatis.'), p('Halaman PDF bisa dicetak bagi yang lebih suka buku catatan.'), p('Bagikan rekap ke grup tiap bulan supaya semua tenang.')],
      deskripsi: p('Template Excel arisan dan kas bersama: daftar anggota, jadwal dan penerima, setoran per putaran dengan warna otomatis, buku kas dengan saldo berjalan, dan rekap. Plus lembar siap cetak.'),
      promosi: { hook: ['Bendahara arisan, ini buat kamu. Setoran tinggal ketik 1, rekap jadi sendiri.', 'Biar nggak ada lagi "eh aku udah bayar belum ya?" di grup arisan.'], tanya: 'Di arisanmu, siapa yang paling sering telat setor? 😄', simpan: 'Simpan, kirim ke bendahara arisanmu.', tag: ['#arisan', '#bendahara', '#kasrt', '#templateexcel', '#kostanggaltua'] } },
    halaman: [n('teks_panduan', { preset: 'arisan' }, { tokoh: 'busigap_kertas' }), n('tabel', { preset: 'arisan_jadwal' }, { tokoh: 'busigap_tepuk' }), n('pelacak_grid', { preset: 'setoran_arisan' }, { tokoh: 'busigap_kertas' }), n('tabel', { preset: 'kas_rt' }, { tokoh: 'tata_catatan' })]
  };
  R.cv_lamaran = {
    nama: '★ CV ATS & Surat Lamaran (+Word)',
    paket: { profil: 'bylia', lini: 'umum', judul: p('Paket CV ATS & Surat Lamaran', 'ATS CV & Application Letter Kit'), subjudul: p('Template Word yang rapi untuk mesin dan enak dibaca manusia', 'Word templates that pass the robots and please humans'),
      bingkai: 'biasa', usia: '', kataKunci: 'CV', palet: { id: 'teh' }, ilustrasiCover: 'bylia_meja', berkasTambahan: ['docx_cv'],
      petunjuk: [p('Buka template Word, ganti semua teks dalam tanda kurung siku dengan datamu.'), p('Baca panduan ATS di halaman berikut sebelum mengisi.'), p('Simpan sebagai PDF sebelum dikirim, kecuali perusahaan meminta Word.')],
      deskripsi: p('Empat template Word siap edit (CV ATS Bahasa Indonesia, CV ATS English, surat lamaran, cover letter), ditambah panduan menulis CV, daftar cek sebelum kirim, dan pelacak lamaran siap cetak.'),
      promosi: { hook: ['CV kamu sudah dibaca mesin ATS sebelum sampai ke HRD. Sudah siap?', 'Template CV satu kolom yang aman untuk ATS, tinggal ganti isinya.'], tanya: 'Bagian CV mana yang paling bikin bingung: ringkasan atau pengalaman?', simpan: 'Simpan sebelum musim lowongan awal tahun.', tag: ['#cvats', '#lokerfreshgraduate', '#tipscv', '#suratlamaran', '#byLia'] } },
    halaman: [n('teks_panduan', { preset: 'cv_ats' }), n('daftar_cek', { preset: 'cv_sebelum_kirim' }), n('tabel', { preset: 'pelacak_lamaran' })]
  };

  /* ======================= RAMADAN & LEBARAN ======================= */
  const halRamadan = [n('pelacak_grid', { preset: 'ibadah_15a' }, { tokoh: 'pipit_melambai' }), n('pelacak_grid', { preset: 'ibadah_15b' }, { tokoh: 'pipit_menang' }), n('pelacak_grid', { preset: 'khatam_30' }, { tokoh: 'tata_membaca' }),
    n('daftar_cek', { preset: 'persiapan_lebaran' }, { tokoh: 'busigap_kertas' }), n('kartu_potong', { preset: 'ucapan_lebaran' }, { tokoh: 'pipit_menulis' }), n('kartu_potong', { preset: 'amplop_thr' }, { tokoh: 'dodo_receh' }),
    n('kartu_potong', { preset: 'permainan_keluarga' }, { tokoh: 'mbah_senyum' }), n('bingo', { tema: 'lebaran', ukuran: 4 }), n('bingo', { tema: 'lebaran', ukuran: 4, panggil: true })];
  R.ramadan_lebaran = {
    nama: '★ Paket Ramadan & Lebaran (keluarga)',
    paket: { profil: 'lfl', lini: 'umum', liniTeks: p('Ramadan Kos Tanggal Tua', 'Ramadan with Kos Tanggal Tua'), judul: p('Paket Ramadan & Lebaran', 'Ramadan & Eid Pack'), subjudul: p('Jurnal ibadah, pelacak khatam, kartu ucapan, label amplop THR, dan permainan keluarga', 'Worship tracker, Quran tracker, cards, envelope labels and family games'),
      bingkai: 'biasa', usia: '', kataKunci: 'RAMADAN', tokohCover: 'pipit_melambai', palet: { id: 'ramadan' },
      deskripsi: p('Paket Ramadan dan Lebaran untuk keluarga: jurnal ibadah 30 hari, pelacak khatam 30 juz, daftar persiapan Lebaran, kartu ucapan, label amplop THR, kartu tanya kumpul keluarga, dan bingo Lebaran.'),
      promosi: { hook: ['Ramadan sebentar lagi. Ini lembar yang aku siapkan buat keluarga di rumah 🌙', 'Jurnal ibadah, kartu ucapan, sampai label amplop THR, satu PDF.'], tanya: 'Tradisi Lebaran di keluargamu yang paling kamu tunggu apa?', simpan: 'Simpan, cetak sebelum 1 Ramadan.', tag: ['#ramadan', '#lebaran', '#jurnalramadan', '#printable', '#kostanggaltua'] } },
    halaman: halRamadan
  };
  R.ramadan_bylia = {
    nama: '★ Jurnal Ramadan & Lebaran · byLia',
    paket: { profil: 'bylia', lini: 'umum', judul: p('Jurnal Ramadan & Lebaran', 'Ramadan & Eid Journal'), subjudul: p('Untuk Ramadan yang lebih tenang dan Lebaran yang hangat', 'For a calmer Ramadan and a warm Eid'),
      bingkai: 'biasa', usia: '', kataKunci: 'RAMADAN', palet: { id: 'senja' }, ilustrasiCover: 'bylia_ramadan',
      deskripsi: p('Jurnal Ramadan bernuansa senja dari byLia: pelacak ibadah 30 hari, khatam 30 juz, persiapan Lebaran, kartu ucapan, label amplop THR, dan kartu tanya kumpul keluarga.'),
      promosi: { hook: ['Ramadan yang lebih tenang dimulai dari satu halaman sehari.'], tanya: 'Satu niat Ramadan tahun ini yang ingin kamu jaga?', simpan: 'Simpan untuk dicetak sebelum Ramadan.', tag: ['#ramadan', '#jurnalramadan', '#lebaran', '#printable', '#byLia'] } },
    halaman: halRamadan.slice(0, 7)
  };

  /* ======================= PAKET ANAK ======================= */
  R.hijaiyah = {
    nama: '★ Belajar Huruf Hijaiyah bareng Pipit',
    paket: { profil: 'lfl', lini: 'anak', judul: p('Belajar Huruf Hijaiyah bareng Pipit', 'Learn the Hijaiyah Letters with Pipit'), subjudul: p('Kenal huruf, menebalkan, membaca berharakat, dan mewarnai', 'Letters, tracing, short vowels and colouring'),
      usia: '4–7', bingkai: 'misi', kataKunci: 'HIJAIYAH', tokohCover: 'pipit_menang', palet: { id: 'ramadan' },
      deskripsi: p('Lembar belajar huruf hijaiyah untuk anak: mengenal 30 huruf, menebalkan, membaca fathah-kasrah-dammah, memasangkan huruf dengan namanya, dan mewarnai huruf besar. Ada kunci jawaban dan sertifikat.'),
      promosi: { hook: ['Belajar hijaiyah di rumah sambil mewarnai bareng Pipit 🌙', 'Dari alif sampai ya, pelan-pelan dan menyenangkan.'], tanya: 'Si kecil sudah sampai huruf apa?', simpan: 'Simpan untuk kegiatan sore di rumah.', tag: ['#hurufhijaiyah', '#belajarmengaji', '#worksheetanak', '#printableanak', '#kostanggaltua'] } },
    halaman: [n('hijaiyah', { varian: 'kenal' }), n('hijaiyah', { varian: 'tebalkan', mulai: 1 }), n('hijaiyah', { varian: 'tebalkan', mulai: 9 }), n('hijaiyah', { varian: 'tebalkan', mulai: 17 }), n('hijaiyah', { varian: 'tebalkan', mulai: 25 }),
      n('hijaiyah', { varian: 'harakat', mulai: 2 }), n('hijaiyah', { varian: 'harakat', mulai: 10 }), n('hijaiyah', { varian: 'harakat', mulai: 19 }), n('hijaiyah', { varian: 'pasangkan', mulai: 1 }), n('hijaiyah', { varian: 'pasangkan', mulai: 13 }),
      n('hijaiyah', { varian: 'warnai', mulai: 1 }), n('hijaiyah', { varian: 'warnai', mulai: 23 }), n('sertifikat', { judul: p('Sahabat Hijaiyah', 'Hijaiyah Star') })]
  };
  R.belajar_warna = {
    nama: '★ Belajar Warna bareng Pipit',
    paket: { profil: 'lfl', lini: 'anak', judul: p('Belajar Warna bareng Pipit', 'Learning Colours with Pipit'), subjudul: p('Kenal 12 warna, warnai sesuai petunjuk, dan campur warna', '12 colours, colour by instruction and colour mixing'),
      usia: '3–6', bingkai: 'misi', kataKunci: 'WARNA', tokohCover: 'pipit_menang', palet: { id: 'langit' },
      deskripsi: p('Lembar belajar warna untuk balita dan TK: mengenal 12 warna, mewarnai buah sesuai petunjuk, mencampur dua warna, ditambah lembar mewarnai dan sertifikat.'),
      promosi: { hook: ['Merah + kuning jadi apa? Biar si kecil yang menemukan jawabannya 🎨'], tanya: 'Warna favorit si kecil apa?', simpan: 'Simpan untuk kegiatan akhir pekan.', tag: ['#belajarwarna', '#aktivitasbalita', '#worksheetanak', '#printableanak', '#kostanggaltua'] } },
    halaman: [n('belajar_warna', { varian: 'kenal' }), n('belajar_warna', { varian: 'sesuai' }), n('belajar_warna', { varian: 'sesuai' }, { seedTambah: 3 }), n('belajar_warna', { varian: 'campur' }), n('mewarnai', { pola: 'ikon', tema: 'buah', contoh: true }), n('sertifikat', { judul: p('Jagoan Warna', 'Colour Champion') })]
  };
  R.mengenal_hewan = {
    nama: '★ Paket Mengenal Hewan',
    paket: { profil: 'lfl', lini: 'anak', judul: p('Mengenal Hewan bareng Pipit', 'Learning Animals with Pipit'), subjudul: p('Kartu kosakata, tebak bayangan, rumah hewan, dan makanan kesukaannya', 'Flashcards, shadow match, habitats and favourite foods'),
      usia: '3–7', bingkai: 'misi', kataKunci: 'HEWAN', tokohCover: 'pipit_mencari', palet: { id: 'mint' },
      deskripsi: p('Paket mengenal hewan sekitar dan satwa Indonesia: kartu kosakata, tebak bayangan, darat-air-udara, makanan kesukaan hewan, cari kata, kunci jawaban, dan sertifikat.'),
      promosi: { hook: ['Bayangan siapa ini? 🐾 Tebak bareng si kecil.'], tanya: 'Hewan favorit si kecil apa?', simpan: 'Simpan untuk hari hujan.', tag: ['#mengenalhewan', '#worksheetanak', '#flashcard', '#printableanak', '#kostanggaltua'] } },
    halaman: [n('kartu_potong', { preset: 'flashcard_hewan', tema: 'hewan' }), n('kartu_potong', { preset: 'flashcard_hewan', tema: 'satwa_id' }), n('hewan', { varian: 'bayangan' }), n('hewan', { varian: 'bayangan' }, { seedTambah: 2 }), n('hewan', { varian: 'habitat' }), n('hewan', { varian: 'makanan' }), n('carikata', { tema: 'hewan', tingkat: 'mudah' }), n('sertifikat', { judul: p('Penjelajah Hewan', 'Animal Explorer') })]
  };

  /* ======================= KELUARGA, PESTA, GURU ======================= */
  R.bingo_pesta = {
    nama: '★ Bingo & Permainan Pesta',
    paket: { profil: 'lfl', lini: 'umum', liniTeks: p('Main Bareng', 'Play Together'), judul: p('Bingo & Permainan Pesta', 'Party Bingo & Games'), subjudul: p('Arisan, baby shower, Lebaran, dan ulang tahun', 'Arisan, baby shower, Eid and birthdays'),
      bingkai: 'biasa', usia: '', kataKunci: 'BINGO', tokohCover: 'pipit_menang', palet: { id: 'persik' },
      deskripsi: p('Kartu bingo siap cetak untuk arisan, baby shower, Lebaran, dan ulang tahun, lengkap dengan kartu panggil, ditambah kartu tanya kumpul keluarga dan daftar persiapan acara.'),
      promosi: { hook: ['Arisan bulan ini kasih games bingo, dijamin rame 😆'], tanya: 'Acara keluarga berikutnya apa: arisan, ultah, atau Lebaran?', simpan: 'Simpan buat acara berikutnya.', tag: ['#bingo', '#gamesarisan', '#babyshower', '#printable', '#kostanggaltua'] } },
    halaman: [n('bingo', { tema: 'arisan', ukuran: 4 }), n('bingo', { tema: 'arisan', ukuran: 4, panggil: true }), n('bingo', { tema: 'bayi', ukuran: 4 }), n('bingo', { tema: 'bayi', ukuran: 4, panggil: true }), n('bingo', { tema: 'ultah', ukuran: 4 }), n('bingo', { tema: 'ultah', ukuran: 4, panggil: true }),
      n('bingo', { tema: 'lebaran', ukuran: 4 }), n('bingo', { tema: 'lebaran', ukuran: 4, panggil: true }), n('kartu_potong', { preset: 'permainan_keluarga' }), n('daftar_cek', { preset: 'piknik_keluarga' })]
  };
  R.guru_kelas = {
    nama: '★ Perlengkapan Guru & Kelas',
    paket: { profil: 'lfl', lini: 'umum', liniTeks: p('Kelas Pipit', 'Pipit\'s Classroom'), judul: p('Perlengkapan Kelas Siap Cetak', 'Printable Classroom Kit'), subjudul: p('Sertifikat, jadwal piket & pelajaran, daftar nilai, kartu nama meja, dan bunting', 'Certificates, rosters, grade book, name tents and bunting'),
      bingkai: 'biasa', usia: '', kataKunci: 'GURU', tokohCover: 'busigap_kertas', palet: { id: 'langit' },
      petunjuk: [p('Satu pembelian untuk dipakai di kelas yang diajar sendiri.'), p('Kartu nama meja dan bunting sebaiknya dicetak di kertas tebal.'), p('Daftar nilai bisa dicetak ulang untuk tiap mata pelajaran.')],
      deskripsi: p('Perlengkapan kelas siap cetak untuk guru SD–SMP: sertifikat murid, jadwal piket, jadwal pelajaran, daftar nilai, kartu nama meja, dan bunting "SELAMAT DATANG".'),
      promosi: { hook: ['Bapak/Ibu guru, ini perlengkapan kelas yang tinggal cetak 🏫'], tanya: 'Bagian administrasi kelas mana yang paling makan waktu?', simpan: 'Simpan untuk persiapan semester baru.', tag: ['#perlengkapanguru', '#administrasiguru', '#kelasku', '#printable', '#kostanggaltua'] } },
    halaman: [n('sertifikat', { judul: p('Murid Hebat', 'Star Student'), keterangan: p('atas semangat belajar dan kebaikannya di kelas.', 'for a great attitude and kindness in class.') }), n('tabel', { preset: 'jadwal_piket' }, { tokoh: 'busigap_tepuk' }), n('tabel', { preset: 'jadwal_pelajaran' }, { tokoh: 'busigap_kertas' }),
      n('tabel', { preset: 'daftar_nilai' }, { tokoh: 'busigap_kertas' }), n('kartu_potong', { preset: 'nama_meja' }), ...[1, 2, 3, 4].map(b => n('bunting', { teks: 'SELAMAT DATANG', bagian: b }))]
  };

  /* ======================= LINI byLia ======================= */
  R.pernikahan_bylia = {
    nama: '★ Planner Pernikahan · byLia',
    paket: { profil: 'bylia', lini: 'umum', judul: p('Planner Pernikahan', 'Wedding Planner'), subjudul: p('Untuk persiapan yang tenang, hemat, dan tidak ada yang tertinggal', 'For calm, budget-wise wedding planning'),
      bingkai: 'biasa', usia: '', kataKunci: 'NIKAH', palet: { id: 'senja' }, ilustrasiCover: 'bylia_pernikahan',
      petunjuk: petunjukUmum.concat([p('Bagikan halaman rundown ke keluarga dan panitia seminggu sebelum hari H.')]),
      deskripsi: p('Planner pernikahan byLia: anggaran, daftar vendor, daftar tamu, rundown akad dan resepsi, linimasa persiapan 12 bulan, dan bingkai polaroid untuk kenangan.'),
      promosi: { hook: ['Persiapan nikah tanpa pusing angka: semua anggaran di satu planner.', 'Dari 12 bulan sebelum sampai hari H, pelan-pelan saja.'], tanya: 'Bagian persiapan nikah yang paling bikin deg-degan apa?', simpan: 'Simpan, kirim ke calonmu.', tag: ['#weddingplanner', '#persiapannikah', '#anggarannikah', '#printable', '#byLia'] } },
    halaman: [n('daftar_cek', { preset: 'persiapan_nikah' }), n('tabel', { preset: 'anggaran_nikah' }), n('tabel', { preset: 'vendor_nikah' }), n('tabel', { preset: 'tamu' }), n('tabel', { preset: 'tamu' }, { seedTambah: 1 }),
      n('tabel', { preset: 'rundown' }, { judul: p('Rundown Akad', 'Ceremony Run-Sheet') }), n('tabel', { preset: 'rundown' }, { judul: p('Rundown Resepsi', 'Reception Run-Sheet') }), n('bingkai_foto', { varian: 'polaroid', teks: '[Nama] & [Nama]', sub: '[tanggal]' })]
  };
  R.perjalanan_bylia = {
    nama: '★ Planner Perjalanan · byLia',
    paket: { profil: 'bylia', lini: 'umum', judul: p('Planner Perjalanan', 'Travel Planner'), subjudul: p('Itinerary, anggaran, daftar bawaan, dan catatan perjalanan', 'Itinerary, budget, packing list and travel journal'),
      bingkai: 'biasa', usia: '', kataKunci: 'JALAN', palet: { id: 'teh' }, ilustrasiCover: 'bylia_perjalanan',
      petunjuk: petunjukUmum,
      deskripsi: p('Planner perjalanan byLia untuk liburan keluarga, mudik, atau jalan berdua: itinerary harian, anggaran liburan, daftar bawaan, catatan perjalanan, dan photostrip kenangan.'),
      promosi: { hook: ['Liburan akhir tahun: rencanakan dulu, nikmati kemudian.'], tanya: 'Perjalanan berikutnya ke mana?', simpan: 'Simpan sebelum pesan tiket.', tag: ['#travelplanner', '#itinerary', '#liburan', '#printable', '#byLia'] } },
    halaman: [n('tabel', { preset: 'itinerary' }), n('tabel', { preset: 'itinerary' }, { seedTambah: 1 }), n('tabel', { preset: 'anggaran_liburan' }), n('daftar_cek', { preset: 'bawaan_liburan' }), n('lembar_isian', { preset: 'catatan_perjalanan' }), n('lembar_isian', { preset: 'catatan_perjalanan' }, { seedTambah: 1 }), n('bingkai_foto', { varian: 'strip3', teks: 'perjalanan kita', sub: '[tempat · tanggal]' })]
  };
  R.seni_dinding_bylia = {
    nama: '★ Seni Dinding Printable · byLia',
    paket: { profil: 'bylia', lini: 'umum', judul: p('Seni Dinding Printable', 'Printable Wall Art'), subjudul: p('Kutipan lembut dan kaligrafi untuk kamar dan ruang keluarga', 'Gentle quotes and calligraphy for your walls'),
      bingkai: 'biasa', usia: '', kataKunci: 'POSTER', palet: { id: 'senja' }, ilustrasiCover: 'bylia_rumah',
      petunjuk: [p('Cetak di kertas tebal atau art paper ukuran A4, lalu bingkai.'), p('Untuk ukuran lebih besar, cetak di percetakan dengan pengaturan "fit to page".'), p('Untuk dekorasi rumah sendiri; tidak untuk dijual ulang.')],
      deskripsi: p('Enam poster dinding siap cetak: tiga kutipan lembut khas byLia dan tiga kaligrafi (Bismillah, Alhamdulillah, Rabbi zidni ilma) dengan transliterasi dan arti.'),
      promosi: { hook: ['Dinding kosong di kamar? Cetak satu, bingkai, selesai.'], tanya: 'Kamu pilih kutipan atau kaligrafi?', simpan: 'Simpan untuk dekor rumah akhir pekan.', tag: ['#walldecor', '#posterprintable', '#kaligrafi', '#dekorrumah', '#byLia'] } },
    halaman: [n('poster', { varian: 'kutipan' }), n('poster', { varian: 'kutipan' }, { seedTambah: 1 }), n('poster', { varian: 'kutipan', teks: 'Yang sederhana sering kali yang paling bertahan.', ilustrasi: 'bylia_rumah' }),
      n('poster', { varian: 'kaligrafi', frase: 'bismillah' }), n('poster', { varian: 'kaligrafi', frase: 'alhamdulillah' }), n('poster', { varian: 'kaligrafi', frase: 'rabbi_zidni' })]
  };
  R.seni_dinding_anak = {
    nama: '★ Poster Kamar Anak · Kos Tanggal Tua',
    paket: { profil: 'lfl', lini: 'anak', judul: p('Poster Kamar Anak', 'Kids\' Room Posters'), subjudul: p('Poster nama, kaligrafi, dan kata-kata semangat bareng Pipit', 'Name poster, calligraphy and cheerful words with Pipit'),
      bingkai: 'biasa', usia: '', kataKunci: 'POSTER', tokohCover: 'pipit_menang', palet: { id: 'langit' },
      deskripsi: p('Poster kamar anak siap cetak: poster nama (bisa diganti sendiri), kaligrafi Bismillah dan Rabbi zidni ilma, dan kata semangat bersama Pipit.'),
      promosi: { hook: ['Kamar si kecil makin ceria dengan poster namanya sendiri ✨'], tanya: 'Nama si kecil siapa? (boleh nama panggilan)', simpan: 'Simpan untuk dekor kamar.', tag: ['#dekorkamaranak', '#posteranak', '#kaligrafianak', '#printable', '#kostanggaltua'] } },
    halaman: [n('poster', { varian: 'nama', teks: 'Kamar Pipit', sub: 'tempat mimpi-mimpi besar' }), n('poster', { varian: 'kaligrafi', frase: 'bismillah' }), n('poster', { varian: 'kaligrafi', frase: 'rabbi_zidni' }), n('poster', { varian: 'kutipan', teks: 'Hari ini aku belajar hal baru!' })]
  };
  R.bingkai_foto_bylia = {
    nama: '★ Template Polaroid & Photostrip · byLia',
    paket: { profil: 'bylia', lini: 'umum', judul: p('Template Polaroid & Photostrip', 'Polaroid & Photo Strip Templates'), subjudul: p('Untuk acara, album, dan unggahan media sosial', 'For events, albums and social posts'),
      bingkai: 'biasa', usia: '', kataKunci: 'FOTO', palet: { id: 'senja' }, ilustrasiCover: 'bylia_cover',
      petunjuk: [p('Versi cetak: gunting bingkai, tempel foto di belakang jendela.'), p('Versi digital: PNG transparan, letakkan foto di bawah bingkai dengan aplikasi edit foto di HP.'), p('Ubah tulisan bingkai di pengaturan halaman sebelum mengunduh.')],
      deskripsi: p('Bingkai polaroid dan photostrip byLia dalam dua bentuk: siap cetak dan PNG transparan untuk diedit di HP. Tulisan bingkai bisa diganti sesuai acara.'),
      promosi: { hook: ['Photostrip untuk acara keluarga, tinggal ganti tulisannya.'], tanya: 'Momen apa yang ingin kamu bingkai bulan ini?', simpan: 'Simpan untuk acara berikutnya.', tag: ['#photostrip', '#polaroidtemplate', '#photobooth', '#printable', '#byLia'] } },
    halaman: [n('bingkai_foto', { varian: 'polaroid' }), n('bingkai_foto', { varian: 'strip3' }), n('bingkai_foto', { varian: 'strip4' })]
  };
  R.jurnal_baca_bylia = {
    nama: '★ Jurnal Baca · byLia',
    paket: { profil: 'bylia', lini: 'umum', judul: p('Jurnal Baca', 'Reading Journal'), subjudul: p('Untuk mencatat setiap buku yang pernah singgah', 'For every book that stayed with you'),
      bingkai: 'biasa', usia: '', kataKunci: 'BACA', palet: { id: 'teh' }, ilustrasiCover: 'bylia_baca',
      petunjuk: petunjukUmum.concat([p('Halaman ulasan boleh dicetak sebanyak buku yang kamu baca.')]),
      deskripsi: p('Jurnal baca byLia: target baca setahun, catatan bacaan, halaman ulasan buku, pembatas buku siap cetak, dan rekomendasi novel byLia.'),
      promosi: { hook: ['Buku yang selesai dibaca layak dapat satu halaman sendiri.'], tanya: 'Buku terakhir yang bikin kamu susah move on apa?', simpan: 'Simpan untuk target baca tahun depan.', tag: ['#jurnalbaca', '#readingjournal', '#bookstagramindonesia', '#printable', '#byLia'] } },
    halaman: [n('pelacak_grid', { preset: 'target_baca' }), n('tabel', { preset: 'log_baca' }), n('tabel', { preset: 'log_baca' }, { seedTambah: 1 }), n('lembar_isian', { preset: 'ulasan_buku' }), n('lembar_isian', { preset: 'ulasan_buku' }, { seedTambah: 1 }), n('lembar_isian', { preset: 'ulasan_buku' }, { seedTambah: 2 }),
      n('kartu_potong', { preset: 'pembatas_buku' }), n('rekomendasi_novel', {})]
  };
  R.planner_menulis_bylia = {
    nama: '★ Planner Menulis Novel · byLia',
    paket: { profil: 'bylia', lini: 'umum', judul: p('Planner Menulis Novel', 'Novel Writing Planner'), subjudul: p('Dari ide, tokoh, dan plot sampai bab terakhir', 'From idea, characters and plot to the final chapter'),
      bingkai: 'biasa', usia: '', kataKunci: 'MENULIS', palet: { id: 'senja' }, ilustrasiCover: 'bylia_menulis',
      petunjuk: petunjukUmum.concat([p('Isi profil tokoh sebelum menulis bab pertama; jawabannya akan menolongmu di tengah cerita.')]),
      deskripsi: p('Planner menulis novel dari byLia: profil tokoh, kerangka plot, latar cerita, peta bab, tantangan menulis 30 hari, kartu tokoh, dan planner mingguan.'),
      promosi: { hook: ['Mau mulai nulis novel tapi bingung dari mana? Mulai dari tokohnya.', 'Planner yang aku pakai sendiri waktu menulis novel.'], tanya: 'Kamu tipe penulis yang bikin kerangka dulu atau langsung nulis?', simpan: 'Simpan untuk proyek nulis tahun depan.', tag: ['#menulisnovel', '#penulispemula', '#writingplanner', '#karyakarsa', '#byLia'] } },
    halaman: [n('lembar_isian', { preset: 'profil_tokoh' }), n('lembar_isian', { preset: 'profil_tokoh' }, { seedTambah: 1 }), n('lembar_isian', { preset: 'kerangka_plot' }), n('lembar_isian', { preset: 'latar_cerita' }), n('tabel', { preset: 'peta_bab' }), n('pelacak_grid', { preset: 'menulis_30' }), n('kartu_potong', { preset: 'profil_tokoh_kartu' }), n('planner_mingguan')]
  };
  R.merch_novel_bylia = {
    nama: '★ Merchandise Digital Novel · byLia',
    paket: { profil: 'bylia', lini: 'umum', judul: p('Merchandise Digital Novel', 'Novel Digital Goodies'), subjudul: p('Wallpaper HP, pembatas buku, kartu kutipan, dan kartu tokoh', 'Phone wallpapers, bookmarks, quote cards and character cards'),
      bingkai: 'biasa', usia: '', kataKunci: 'NOVEL', palet: { id: 'senja' }, ilustrasiCover: 'sampul_novel_1',
      petunjuk: [p('Unggah sampul novel ke pustaka (sampul_novel_1–3) sebelum mengunduh.'), p('Wallpaper: berkas PNG 1080×1920 ada di unduhan gambar.'), p('Ganti kutipan di pengaturan halaman dengan kalimat dari novelmu sendiri.')],
      deskripsi: p('Merchandise digital untuk pembaca novel byLia: wallpaper HP, pembatas buku, kartu kutipan, kartu tokoh, dan poster. Cocok sebagai bonus pendukung di KaryaKarsa.'),
      promosi: { hook: ['Bonus untuk pembaca: wallpaper dan pembatas buku dari novel ini.'], tanya: 'Kalimat mana dari novel ini yang paling kamu ingat?', simpan: 'Simpan untuk dipasang di layar HP.', tag: ['#novelindonesia', '#bonuspembaca', '#karyakarsa', '#wallpaperhp', '#byLia'] } },
    halaman: [n('wallpaper_hp', { gambar: 'sampul_novel_1' }), n('kartu_potong', { preset: 'pembatas_buku' }), n('kartu_potong', { preset: 'kutipan_bylia' }), n('kartu_potong', { preset: 'profil_tokoh_kartu' }), n('poster', { varian: 'kutipan', ilustrasi: 'sampul_novel_1', teks: 'Pulang tidak selalu tentang tempat.' })]
  };

  // resep baru berbahasa Indonesia & A4 secara bawaan (bisa diganti di form)
  Object.values(R).forEach(r => { if (r.nama.startsWith('★') && !r.paket.bahasa) { r.paket.bahasa = 'id'; r.paket.kertas = 'a4'; } });
  // resep lama memakai profil little finds secara bawaan
  Object.values(R).forEach(r => { if (!r.paket.profil) r.paket.profil = 'lfl'; });
})();
