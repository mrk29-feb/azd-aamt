/* Preset isi untuk mesin planner Pabrik Lembar: tabel, daftar cek, pelacak, lembar isian, panduan, dan kartu.
   Semua teks ditulis per bahasa (id/en). Kolom: [label, lebar relatif, opsi]. */
window.KTT = window.KTT || {};
(function () {
  const L = (KTT.L = KTT.L || {});
  const t = (id, en) => ({ id, en: en || id });
  const NOMINAL = { rata: 'kanan', uang: true };

  /* ======================= TABEL ======================= */
  L.presetTabel = {
    anggaran_gajian: { nama: t('Anggaran gajian ke gajian', 'Payday-to-payday budget'), judul: t('Anggaran Gajian ke Gajian', 'Payday-to-Payday Budget'),
      instruksi: t('Tulis gaji di atas, bagi ke pos-pos penting dulu. Isi realisasi setiap akhir minggu.', 'Write your pay at the top and split it into the important pots first. Fill in what you actually spent each weekend.'),
      atas: [t('Gaji / pemasukan bulan ini', 'Income this month'), t('Tanggal gajian berikutnya', 'Next payday')],
      kolom: [[t('Pos', 'Category'), 3], [t('Rencana', 'Planned'), 1.6, NOMINAL], [t('Realisasi', 'Actual'), 1.6, NOMINAL], [t('Selisih', 'Difference'), 1.4, NOMINAL]],
      isiAwal: [t('Kos / sewa', 'Rent'), t('Makan', 'Food'), t('Transport', 'Transport'), t('Pulsa & internet', 'Phone & internet'), t('Listrik & air', 'Utilities'), t('Tabungan (bayar diri sendiri dulu)', 'Savings (pay yourself first)'), t('Dana darurat', 'Emergency fund'), t('Cicilan', 'Debt payments'), t('Kirim ke keluarga', 'Family support'), t('Sedekah', 'Giving'), t('Jajan & hiburan', 'Fun money')],
      baris: 15, total: true },
    utang: { nama: t('Pelacak utang', 'Debt tracker'), judul: t('Pelacak Utang & Cicilan', 'Debt & Instalment Tracker'),
      instruksi: t('Urutkan dari yang bunganya paling tinggi. Coret kalau sudah lunas, rasakan leganya.', 'List the highest interest first. Cross it out when it is paid off and enjoy the relief.'),
      kolom: [[t('Kepada', 'Lender'), 2.4], [t('Total utang', 'Total owed'), 1.6, NOMINAL], [t('Cicilan', 'Instalment'), 1.4, NOMINAL], [t('Bunga', 'Interest'), 0.9], [t('Jatuh tempo', 'Due date'), 1.3], [t('Lunas', 'Paid'), 0.8, { cek: true }]],
      baris: 12, total: true },
    menu_hemat: { nama: t('Menu hemat seminggu', 'Weekly budget menu'), judul: t('Menu Hemat Seminggu', 'Weekly Budget Menu'),
      instruksi: t('Rencanakan menu dulu, baru belanja. Masak sekali, makan dua kali.', 'Plan the menu first, then shop. Cook once, eat twice.'),
      kolom: [[t('Hari', 'Day'), 1.2], [t('Sarapan', 'Breakfast'), 2], [t('Makan siang', 'Lunch'), 2], [t('Makan malam', 'Dinner'), 2], [t('Biaya', 'Cost'), 1.2, NOMINAL]],
      isiAwal: [t('Senin', 'Mon'), t('Selasa', 'Tue'), t('Rabu', 'Wed'), t('Kamis', 'Thu'), t('Jumat', 'Fri'), t('Sabtu', 'Sat'), t('Minggu', 'Sun')], baris: 7, tinggi: 1.6, total: true },
    belanja: { nama: t('Daftar belanja', 'Shopping list'), judul: t('Daftar Belanja', 'Shopping List'),
      instruksi: t('Tulis sebelum ke pasar. Yang tidak ada di daftar, tidak masuk keranjang.', 'Write it before you go. If it is not on the list, it does not go in the basket.'),
      kolom: [[t('Barang', 'Item'), 3], [t('Jumlah', 'Qty'), 1], [t('Perkiraan harga', 'Est. price'), 1.6, NOMINAL], [t('✓', '✓'), 0.6, { cek: true }]], baris: 22, total: true },
    buku_kas: { nama: t('Buku kas harian', 'Daily cash book'), judul: t('Buku Kas Harian', 'Daily Cash Book'),
      instruksi: t('Catat setiap uang masuk dan keluar hari itu juga. Saldo = saldo sebelumnya + masuk − keluar.', 'Record every money in and out on the same day. Balance = previous balance + in − out.'),
      atas: [t('Bulan', 'Month'), t('Saldo awal', 'Opening balance')],
      kolom: [[t('Tanggal', 'Date'), 1.1], [t('Keterangan', 'Description'), 3], [t('Masuk', 'In'), 1.4, NOMINAL], [t('Keluar', 'Out'), 1.4, NOMINAL], [t('Saldo', 'Balance'), 1.5, NOMINAL]], baris: 22, total: true },
    komisi_affiliate: { nama: t('Pencatat komisi affiliate', 'Affiliate commission log'), judul: t('Pencatat Komisi Affiliate', 'Affiliate Commission Log'),
      instruksi: t('Catat komisi per konten. Tandai saat sudah cair ke rekening.', 'Log commissions per post. Tick when the payout reaches your account.'),
      kolom: [[t('Tanggal', 'Date'), 1.1], [t('Platform', 'Platform'), 1.3], [t('Produk / konten', 'Product / post'), 2.6], [t('Komisi', 'Commission'), 1.4, NOMINAL], [t('Cair', 'Paid'), 0.8, { cek: true }]], baris: 22, total: true },
    rekap_bulanan_usaha: { nama: t('Rekap usaha 12 bulan', '12-month business summary'), judul: t('Rekap Usaha 12 Bulan', '12-Month Business Summary'),
      instruksi: t('Pindahkan total dari buku kas setiap akhir bulan. Lihat bulan mana yang paling ramai.', 'Copy your totals from the cash book at the end of each month and spot your busiest months.'),
      kolom: [[t('Bulan', 'Month'), 1.4], [t('Omzet', 'Revenue'), 1.6, NOMINAL], [t('Biaya', 'Costs'), 1.6, NOMINAL], [t('Laba', 'Profit'), 1.6, NOMINAL], [t('Catatan', 'Notes'), 2]],
      isiAwal: 'bulan', baris: 12, tinggi: 1.3, total: true },
    arisan_jadwal: { nama: t('Jadwal & penerima arisan', 'Arisan schedule'), judul: t('Jadwal Arisan', 'Arisan Schedule'),
      instruksi: t('Tulis putaran, tanggal kocokan, dan siapa yang menerima. Minta tanda tangan penerima.', 'Write each round, the draw date and who receives it. Ask the receiver to sign.'),
      atas: [t('Nama arisan', 'Group name'), t('Iuran per putaran', 'Contribution per round')],
      kolom: [[t('Putaran', 'Round'), 0.9], [t('Tanggal', 'Date'), 1.3], [t('Penerima', 'Receiver'), 2.6], [t('Jumlah diterima', 'Amount'), 1.6, NOMINAL], [t('Tanda tangan', 'Signature'), 1.6]], baris: 15, nomor: true },
    kas_rt: { nama: t('Buku kas RT / komunitas', 'Community cash book'), judul: t('Buku Kas RT / Komunitas', 'Community Cash Book'),
      instruksi: t('Catat iuran dan pengeluaran bersama dengan bukti. Umumkan saldo setiap bulan.', 'Record dues and shared spending with receipts. Announce the balance every month.'),
      atas: [t('Periode', 'Period'), t('Saldo awal', 'Opening balance')],
      kolom: [[t('Tanggal', 'Date'), 1.1], [t('Uraian', 'Description'), 3], [t('Pemasukan', 'In'), 1.4, NOMINAL], [t('Pengeluaran', 'Out'), 1.4, NOMINAL], [t('Saldo', 'Balance'), 1.5, NOMINAL]], baris: 22, total: true },
    harta_spt: { nama: t('Daftar harta (SPT)', 'Asset list (tax return)'), judul: t('Daftar Harta Akhir Tahun', 'Year-End Asset List'),
      instruksi: t('Tulis harta per 31 Desember dengan harga perolehan. Nanti tinggal disalin ke SPT.', 'List assets as of 31 December at acquisition cost, ready to copy into your return.'),
      kolom: [[t('Jenis harta', 'Asset'), 2.6], [t('Tahun perolehan', 'Year acquired'), 1.2], [t('Harga perolehan', 'Cost'), 1.7, NOMINAL], [t('Keterangan', 'Notes'), 2]],
      isiAwal: [t('Tabungan / rekening bank', 'Bank savings'), t('Kendaraan', 'Vehicle'), t('Ponsel & laptop', 'Phone & laptop'), t('Emas / logam mulia', 'Gold'), t('Tanah / bangunan', 'Land / building'), t('Investasi (reksa dana, saham)', 'Investments')], baris: 14, total: true },
    utang_spt: { nama: t('Daftar utang (SPT)', 'Liabilities list (tax return)'), judul: t('Daftar Utang Akhir Tahun', 'Year-End Liabilities'),
      instruksi: t('Tulis sisa utang per 31 Desember, bukan total pinjaman awal.', 'Write the outstanding balance on 31 December, not the original loan amount.'),
      kolom: [[t('Pemberi pinjaman', 'Lender'), 2.6], [t('Tahun pinjam', 'Year'), 1.1], [t('Sisa per 31 Des', 'Balance at 31 Dec'), 1.8, NOMINAL], [t('Keterangan', 'Notes'), 2]], baris: 8, total: true },
    tanggungan: { nama: t('Daftar tanggungan (SPT)', 'Dependants (tax return)'), judul: t('Daftar Tanggungan Keluarga', 'Family Dependants'),
      instruksi: t('Sesuaikan dengan Kartu Keluarga. Siapkan NIK masing-masing.', 'Match your family card and have each ID number ready.'),
      kolom: [[t('Nama', 'Name'), 2.6], [t('NIK', 'ID number'), 2.4], [t('Hubungan', 'Relation'), 1.4], [t('Pekerjaan', 'Occupation'), 1.4]], baris: 6 },
    daftar_nilai: { nama: t('Daftar nilai kelas', 'Class grade book'), judul: t('Daftar Nilai', 'Grade Book'),
      instruksi: t('Satu lembar untuk satu mata pelajaran. Tulis jenis penilaian di kepala kolom.', 'One sheet per subject. Write the assessment type at the top of each column.'),
      atas: [t('Kelas / Mapel', 'Class / Subject'), t('Semester', 'Term')],
      kolom: [[t('No', 'No'), 0.6], [t('Nama siswa', 'Student'), 3], [t('', ''), 0.9], [t('', ''), 0.9], [t('', ''), 0.9], [t('', ''), 0.9], [t('', ''), 0.9], [t('Rata', 'Avg'), 0.9]], baris: 32, nomor: true, tinggi: 0.82 },
    jadwal_piket: { nama: t('Jadwal piket kelas', 'Class duty roster'), judul: t('Jadwal Piket Kelas', 'Class Duty Roster'),
      instruksi: t('Tulis nama petugas di bawah harinya. Tempel di dinding kelas.', 'Write the names under each day and stick it on the classroom wall.'),
      kolom: [[t('Senin', 'Monday'), 1], [t('Selasa', 'Tuesday'), 1], [t('Rabu', 'Wednesday'), 1], [t('Kamis', 'Thursday'), 1], [t('Jumat', 'Friday'), 1], [t('Sabtu', 'Saturday'), 1]], baris: 7, tinggi: 1.5 },
    jadwal_pelajaran: { nama: t('Jadwal pelajaran', 'Class timetable'), judul: t('Jadwal Pelajaran', 'Class Timetable'),
      instruksi: t('Isi jam dan mata pelajaran. Cetak dua: satu untuk kelas, satu untuk di rumah.', 'Fill in times and subjects. Print two: one for class, one for home.'),
      kolom: [[t('Jam', 'Time'), 1], [t('Senin', 'Mon'), 1.2], [t('Selasa', 'Tue'), 1.2], [t('Rabu', 'Wed'), 1.2], [t('Kamis', 'Thu'), 1.2], [t('Jumat', 'Fri'), 1.2]], baris: 10, tinggi: 1.5 },
    anggaran_nikah: { nama: t('Anggaran pernikahan', 'Wedding budget'), judul: t('Anggaran Pernikahan', 'Wedding Budget'),
      instruksi: t('Tentukan total dulu, lalu bagi. Sisakan 10% untuk hal yang tak terduga.', 'Set the total first, then split it. Keep 10% for surprises.'),
      atas: [t('Total anggaran', 'Total budget'), t('Tanggal acara', 'Wedding date')],
      kolom: [[t('Pos', 'Item'), 2.6], [t('Anggaran', 'Budget'), 1.6, NOMINAL], [t('Realisasi', 'Actual'), 1.6, NOMINAL], [t('Catatan', 'Notes'), 2]],
      isiAwal: [t('Akad / pemberkatan', 'Ceremony'), t('Gedung / tempat', 'Venue'), t('Katering', 'Catering'), t('Dekorasi', 'Decoration'), t('Busana & rias', 'Attire & make-up'), t('Dokumentasi', 'Photo & video'), t('Undangan & suvenir', 'Invitations & favours'), t('Cincin & mahar', 'Rings & dowry'), t('Hiburan', 'Entertainment'), t('Seserahan', 'Gifts'), t('Administrasi (KUA/catatan sipil)', 'Registration fees'), t('Cadangan 10%', '10% buffer')], baris: 16, total: true },
    vendor_nikah: { nama: t('Daftar vendor', 'Vendor list'), judul: t('Daftar Vendor', 'Vendor List'),
      instruksi: t('Catat kontak, harga, dan jadwal pembayaran setiap vendor di satu tempat.', 'Keep every vendor contact, price and payment date in one place.'),
      kolom: [[t('Vendor', 'Vendor'), 2], [t('Kontak', 'Contact'), 1.8], [t('Harga', 'Price'), 1.4, NOMINAL], [t('DP', 'Deposit'), 1.2, NOMINAL], [t('Pelunasan', 'Final payment'), 1.3], [t('Status', 'Status'), 1]], baris: 14, tinggi: 1.3 },
    tamu: { nama: t('Daftar tamu', 'Guest list'), judul: t('Daftar Tamu', 'Guest List'),
      instruksi: t('Tandai undangan yang sudah terkirim dan konfirmasi kehadirannya.', 'Tick invitations sent and confirmed attendance.'),
      kolom: [[t('No', 'No'), 0.6], [t('Nama', 'Name'), 3], [t('Dari pihak', 'Side'), 1.2], [t('Jumlah', 'Pax'), 0.8], [t('Undangan', 'Invited'), 1, { cek: true }], [t('Hadir', 'RSVP'), 0.9, { cek: true }]], baris: 28, nomor: true, tinggi: 0.9 },
    rundown: { nama: t('Rundown acara', 'Event run-sheet'), judul: t('Rundown Acara', 'Event Run-Sheet'),
      instruksi: t('Bagikan ke keluarga dan panitia seminggu sebelum hari H.', 'Share it with family and the committee a week before the day.'),
      atas: [t('Acara', 'Event'), t('Tempat & tanggal', 'Venue & date')],
      kolom: [[t('Waktu', 'Time'), 1.1], [t('Acara', 'Programme'), 3], [t('Penanggung jawab', 'In charge'), 1.8], [t('Catatan', 'Notes'), 1.8]], baris: 16, tinggi: 1.2 },
    itinerary: { nama: t('Itinerary harian', 'Daily itinerary'), judul: t('Itinerary Perjalanan', 'Travel Itinerary'),
      instruksi: t('Satu baris satu kegiatan. Sisakan waktu kosong untuk hal yang tak terduga.', 'One row per activity. Leave some empty time for surprises.'),
      atas: [t('Tujuan', 'Destination'), t('Tanggal', 'Dates')],
      kolom: [[t('Hari / jam', 'Day / time'), 1.3], [t('Kegiatan', 'Activity'), 2.6], [t('Tempat', 'Place'), 1.8], [t('Biaya', 'Cost'), 1.2, NOMINAL]], baris: 20, total: true },
    anggaran_liburan: { nama: t('Anggaran liburan', 'Trip budget'), judul: t('Anggaran Liburan', 'Trip Budget'),
      instruksi: t('Isi perkiraan sebelum berangkat dan realisasi sepulang liburan.', 'Fill in estimates before you leave and actual costs when you are back.'),
      kolom: [[t('Pos', 'Item'), 2.6], [t('Perkiraan', 'Estimate'), 1.6, NOMINAL], [t('Realisasi', 'Actual'), 1.6, NOMINAL], [t('Catatan', 'Notes'), 2]],
      isiAwal: [t('Tiket berangkat', 'Outbound tickets'), t('Tiket pulang', 'Return tickets'), t('Penginapan', 'Accommodation'), t('Transport lokal', 'Local transport'), t('Makan', 'Food'), t('Tiket masuk wisata', 'Entrance fees'), t('Oleh-oleh', 'Souvenirs'), t('Cadangan', 'Buffer')], baris: 12, total: true },
    log_baca: { nama: t('Catatan bacaan', 'Reading log'), judul: t('Catatan Bacaan', 'Reading Log'),
      instruksi: t('Setiap buku yang selesai dibaca, beri satu baris dan beberapa bintang.', 'Give every finished book one line and a few stars.'),
      kolom: [[t('Judul', 'Title'), 3], [t('Penulis', 'Author'), 2], [t('Selesai', 'Finished'), 1.1], [t('Nilai', 'Rating'), 1.3, { bintang: true }]], baris: 22, nomor: true },
    peta_bab: { nama: t('Peta bab', 'Chapter map'), judul: t('Peta Bab', 'Chapter Map'),
      instruksi: t('Satu baris satu bab: apa yang terjadi, dari mata siapa, dan apa yang membuat pembaca lanjut.', 'One row per chapter: what happens, whose eyes we see it through, and what makes readers turn the page.'),
      kolom: [[t('Bab', 'Ch.'), 0.6], [t('Judul bab', 'Title'), 1.8], [t('Peristiwa utama', 'Main event'), 3], [t('Kait akhir', 'Hook'), 2], [t('Kata', 'Words'), 0.9]], baris: 16, nomor: true, tinggi: 1.35 },
    pelacak_lamaran: { nama: t('Pelacak lamaran kerja', 'Job application tracker'), judul: t('Pelacak Lamaran', 'Job Application Tracker'),
      instruksi: t('Catat setiap lamaran. Follow-up sopan setelah satu-dua minggu tanpa kabar.', 'Log every application. Follow up politely after one or two weeks of silence.'),
      kolom: [[t('Perusahaan', 'Company'), 2.2], [t('Posisi', 'Role'), 1.8], [t('Tgl kirim', 'Sent'), 1.1], [t('Lewat', 'Via'), 1.2], [t('Status', 'Status'), 1.3], [t('Follow-up', 'Follow-up'), 1.1]], baris: 20 },
    tabungan_target: { nama: t('Target tabungan', 'Savings goals'), judul: t('Target Tabungan', 'Savings Goals'),
      instruksi: t('Satu baris satu impian. Bagi target dengan jumlah bulan, itu setoran bulananmu.', 'One row per dream. Divide the target by the months left: that is your monthly deposit.'),
      kolom: [[t('Untuk apa', 'Goal'), 2.6], [t('Target', 'Target'), 1.5, NOMINAL], [t('Tenggat', 'By when'), 1.2], [t('Per bulan', 'Per month'), 1.4, NOMINAL], [t('Terkumpul', 'Saved'), 1.4, NOMINAL]], baris: 10, tinggi: 1.4 }
  };
  L.namaBulan = { id: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };

  /* ======================= DAFTAR CEK ======================= */
  L.presetCek = {
    dokumen_spt: { nama: t('Dokumen lapor SPT', 'Tax return documents'), judul: t('Siapkan Sebelum Lapor SPT', 'Before You File'),
      instruksi: t('Kumpulkan semuanya dulu di satu map, baru buka Coretax.', 'Gather everything in one folder before you open the tax portal.'),
      bagian: [
        [t('Akun & identitas', 'Account & identity'), [t('Akun Coretax DJP sudah aktif (NIK sebagai NPWP)'), t('Kode otorisasi / sertifikat elektronik untuk tanda tangan'), t('Email dan nomor HP yang terdaftar masih aktif'), t('Kartu Keluarga (untuk tanggungan)')]],
        [t('Penghasilan', 'Income'), [t('Bukti potong PPh 21 tahunan dari kantor (1721-A1 / A2)'), t('Bukti potong dari pekerjaan sampingan (bila ada)'), t('Catatan penghasilan usaha / freelance (bila ada)'), t('Bukti potong bunga, dividen, atau hadiah (bila ada)')]],
        [t('Harta, utang, dan lainnya', 'Assets & others'), [t('Daftar harta per 31 Desember'), t('Daftar sisa utang per 31 Desember'), t('Bukti zakat / sumbangan keagamaan wajib (bila ada)'), t('SPT tahun lalu sebagai pembanding')]],
        [t('Setelah lapor', 'After filing'), [t('Simpan bukti penerimaan elektronik (BPE)'), t('Arsipkan semua dokumen minimal 10 tahun'), t('Catat di kalender: lapor lagi sebelum akhir Maret tahun depan')]]
      ] },
    bawaan_liburan: { nama: t('Daftar bawaan perjalanan', 'Packing list'), judul: t('Daftar Bawaan', 'Packing List'),
      instruksi: t('Centang saat masuk koper. Cek sekali lagi sebelum pintu dikunci.', 'Tick as it goes in the bag. Check once more before you lock the door.'),
      bagian: [
        [t('Dokumen & uang', 'Documents & money'), [t('KTP / paspor'), t('Tiket & bukti pemesanan'), t('Kartu ATM / e-money'), t('Uang tunai secukupnya'), t('Fotokopi dokumen penting')]],
        [t('Pakaian', 'Clothes'), [t('Baju harian'), t('Baju tidur'), t('Pakaian dalam'), t('Jaket / sweter'), t('Alas kaki'), t('Perlengkapan ibadah')]],
        [t('Mandi & kesehatan', 'Toiletries & health'), [t('Sikat & pasta gigi'), t('Sabun & sampo kecil'), t('Tabir surya'), t('Obat pribadi'), t('Plester & minyak angin'), t('Masker & hand sanitizer')]],
        [t('Elektronik', 'Electronics'), [t('Ponsel & pengisi daya'), t('Power bank'), t('Earphone'), t('Colokan universal')]],
        [t('Lain-lain', 'Others'), [t('Botol minum'), t('Kantong plastik / kantong kotor'), t('Camilan perjalanan'), t('Payung lipat')]]
      ] },
    persiapan_nikah: { nama: t('Linimasa persiapan nikah', 'Wedding timeline'), judul: t('Linimasa Persiapan', 'Wedding Timeline'),
      instruksi: t('Tidak harus sempurna. Yang penting tidak ada yang tertinggal di minggu terakhir.', 'It does not have to be perfect, just nothing forgotten in the final week.'),
      bagian: [
        [t('12–9 bulan sebelum', '12–9 months before'), [t('Sepakati tanggal dan anggaran bersama keluarga'), t('Tentukan konsep dan jumlah tamu'), t('Pesan tempat / gedung'), t('Mulai menabung khusus pernikahan')]],
        [t('8–6 bulan sebelum', '8–6 months before'), [t('Pilih katering dan dokumentasi'), t('Pilih busana dan perias'), t('Susun daftar tamu kedua keluarga')]],
        [t('5–3 bulan sebelum', '5–3 months before'), [t('Urus dokumen nikah (KUA / catatan sipil)'), t('Pesan undangan dan suvenir'), t('Ikuti bimbingan pranikah bila diwajibkan'), t('Beli cincin')]],
        [t('2–1 bulan sebelum', '2–1 months before'), [t('Sebar undangan'), t('Fitting busana terakhir'), t('Susun rundown dan susunan panitia'), t('Konfirmasi ulang semua vendor')]],
        [t('Minggu terakhir', 'Final week'), [t('Lunasi vendor sesuai perjanjian'), t('Siapkan amplop dan uang tunai kecil'), t('Kumpulkan dokumen dalam satu map'), t('Istirahat cukup')]]
      ] },
    persiapan_lebaran: { nama: t('Persiapan Lebaran', 'Eid preparations'), judul: t('Persiapan Lebaran', 'Eid Preparations'),
      instruksi: t('Centang pelan-pelan sejak pertengahan Ramadan, biar akhir Ramadan tetap khusyuk.', 'Tick things off from mid-Ramadan so the last nights stay calm.'),
      bagian: [
        [t('Ibadah & berbagi', 'Worship & giving'), [t('Hitung dan bayar zakat fitrah'), t('Sisihkan sedekah dan THR keluarga'), t('Siapkan amplop dan uang pecahan')]],
        [t('Rumah', 'Home'), [t('Bersih-bersih rumah'), t('Cuci gorden dan karpet'), t('Siapkan stoples kue'), t('Cek gas dan air minum')]],
        [t('Mudik', 'Homecoming trip'), [t('Pesan tiket / cek kendaraan'), t('Kunci rumah dan titip tetangga'), t('Bawa obat dan camilan perjalanan')]],
        [t('Hari raya', 'Eid day'), [t('Baju untuk salat Id'), t('Daftar rumah yang dikunjungi'), t('Kirim ucapan untuk yang jauh')]]
      ] },
    cv_sebelum_kirim: { nama: t('Cek CV sebelum kirim', 'CV checklist'), judul: t('Cek Sebelum Kirim Lamaran', 'Before You Send'),
      instruksi: t('Baca CV-mu sekali lagi dengan daftar ini. Lima menit yang menentukan.', 'Read your CV once more with this list. Five minutes that matter.'),
      bagian: [
        [t('Isi', 'Content'), [t('Ringkasan profil disesuaikan dengan lowongan'), t('Pengalaman ditulis dengan angka dan hasil'), t('Kata kunci dari iklan lowongan ada di CV'), t('Tidak ada salah ketik (baca keras-keras)')]],
        [t('Format', 'Format'), [t('Satu kolom, tanpa tabel dan kotak teks rumit'), t('Judul bagian standar: Pengalaman, Pendidikan, Keahlian'), t('Disimpan sebagai PDF kecuali diminta Word'), t('Nama file: Nama_Posisi_CV.pdf')]],
        [t('Kirim', 'Sending'), [t('Surat lamaran ditujukan ke orang/perusahaan yang benar'), t('Subjek email jelas: Lamaran – Posisi – Nama'), t('Lampiran lengkap sesuai permintaan'), t('Catat tanggal kirim di pelacak lamaran')]]
      ] },
    piknik_keluarga: { nama: t('Bawaan acara keluarga', 'Family event checklist'), judul: t('Persiapan Acara Kumpul', 'Gathering Checklist'),
      instruksi: t('Bagi tugas: siapa membawa apa.', 'Share the tasks: who brings what.'),
      bagian: [[t('Makanan', 'Food'), [t('Makanan utama'), t('Camilan'), t('Minuman'), t('Piring, gelas, sendok')]], [t('Permainan', 'Games'), [t('Kartu bingo & spidol'), t('Hadiah kecil'), t('Musik')]], [t('Lain-lain', 'Others'), [t('Tikar / kursi'), t('Kantong sampah'), t('Tisu basah')]]] }
  };

  /* ======================= PELACAK GRID ======================= */
  // jenis: 'angka' (sel bernomor) | 'matriks' (baris label × kolom hari) | 'nominal' (sel berisi nominal untuk dicoret)
  L.presetPelacak = {
    tanpa_jajan_30: { nama: t('30 hari tanpa jajan', '30-day no-spend'), judul: t('Tantangan 30 Hari Tanpa Jajan', '30-Day No-Spend Challenge'),
      instruksi: t('Setiap hari tanpa jajan, warnai satu kotak. Kalau bocor, tulis jajannya di kotak itu dan lanjut besok.', 'Colour a box for every no-spend day. If you slip, write what you bought in the box and carry on.'),
      jenis: 'angka', jumlah: 30, kolom: 5, labelSel: t('Hari', 'Day'), catatan: t('Hadiah kalau berhasil 30 hari:', 'My reward after 30 days:') },
    khatam_30: { nama: t('Pelacak khatam 30 juz', '30-juz Quran tracker'), judul: t('Pelacak Khatam Al-Qur\'an', 'Quran Completion Tracker'),
      instruksi: t('Warnai satu juz setiap selesai dibaca. Tulis tanggalnya di bawah.', 'Colour one juz each time you finish it and write the date below.'),
      jenis: 'angka', jumlah: 30, kolom: 6, labelSel: t('Juz', 'Juz'), tanggal: true, catatan: t('Niat khatam ke-', 'Completion number') },
    ibadah_15a: { nama: t('Jurnal ibadah Ramadan (hari 1–15)', 'Ramadan worship tracker (days 1–15)'), judul: t('Jurnal Ibadah Ramadan · Hari 1–15', 'Ramadan Worship Tracker · Days 1–15'),
      instruksi: t('Centang yang sudah dilakukan. Bukan lomba, cukup jujur pada diri sendiri.', 'Tick what you did. It is not a race, just be honest with yourself.'),
      jenis: 'matriks', mulai: 1, hari: 15,
      label: [t('Sahur', 'Suhoor'), t('Subuh'), t('Zuhur'), t('Asar'), t('Magrib'), t('Isya'), t('Tarawih'), t('Tilawah'), t('Zikir pagi-petang', 'Morning/evening dhikr'), t('Sedekah', 'Charity'), t('Tidak marah', 'Stayed patient')] },
    ibadah_15b: { nama: t('Jurnal ibadah Ramadan (hari 16–30)', 'Ramadan worship tracker (days 16–30)'), judul: t('Jurnal Ibadah Ramadan · Hari 16–30', 'Ramadan Worship Tracker · Days 16–30'),
      instruksi: t('Sepuluh malam terakhir: semangat sedikit lagi!', 'The last ten nights: just a little more!'),
      jenis: 'matriks', mulai: 16, hari: 15,
      label: [t('Sahur', 'Suhoor'), t('Subuh'), t('Zuhur'), t('Asar'), t('Magrib'), t('Isya'), t('Tarawih'), t('Tilawah'), t('Zikir pagi-petang', 'Morning/evening dhikr'), t('Sedekah', 'Charity'), t('Iktikaf / qiyamul lail', 'Night prayer')] },
    kebiasaan_bulanan: { nama: t('Pelacak kebiasaan sebulan', 'Monthly habit tracker'), judul: t('Pelacak Kebiasaan', 'Habit Tracker'),
      instruksi: t('Tulis kebiasaan di kiri, warnai kotaknya setiap hari kamu melakukannya.', 'Write your habits on the left and fill the box each day you do it.'),
      jenis: 'matriks', mulai: 1, hari: 31, label: Array(10).fill(t('', '')), atas: [t('Bulan', 'Month')] },
    target_baca: { nama: t('Target baca setahun', 'Yearly reading goal'), judul: t('Target Baca Tahun Ini', 'This Year\'s Reading Goal'),
      instruksi: t('Satu punggung buku untuk satu buku selesai. Tulis judulnya di punggungnya.', 'One book spine for every book finished. Write the title on the spine.'),
      jenis: 'buku', jumlah: 36, kolom: 12 },
    menulis_30: { nama: t('Tantangan menulis 30 hari', '30-day writing challenge'), judul: t('Tantangan Menulis 30 Hari', '30-Day Writing Challenge'),
      instruksi: t('Tulis jumlah kata setiap hari. Sedikit tapi rutin lebih baik dari banyak tapi jarang.', 'Write your word count every day. Little and often beats a lot but rarely.'),
      jenis: 'angka', jumlah: 30, kolom: 5, labelSel: t('Hari', 'Day'), isian: t('kata', 'words'), atas: [t('Target kata', 'Word goal'), t('Judul naskah', 'Project')] },
    setoran_arisan: { nama: t('Setoran arisan', 'Arisan payments'), judul: t('Setoran Arisan', 'Arisan Payments'),
      instruksi: t('Tulis nama anggota di kiri. Centang setiap kali iurannya masuk.', 'Write member names on the left and tick each time they pay.'),
      jenis: 'matriks', mulai: 1, hari: 12, labelKolom: t('Putaran', 'Round'), label: Array(15).fill(t('', '')), atas: [t('Nama arisan', 'Group'), t('Iuran', 'Dues')] }
  };

  /* ======================= LEMBAR ISIAN ======================= */
  // bidang: [label, jenis('garis'|'kotak'|'pendek'|'bintang'|'skala'|'daftar'), jumlah baris]
  L.presetIsian = {
    resolusi: { nama: t('Resolusi tahun ini', 'This year\'s intentions'), judul: t('Niat untuk Tahun Ini', 'Intentions for This Year'),
      instruksi: t('Tulis pelan-pelan. Bukan daftar tuntutan, tapi arah yang ingin kamu tuju.', 'Write slowly. Not a list of demands, just the direction you want to go.'),
      bidang: [[t('Satu kata untuk tahun ini', 'One word for this year'), 'pendek', 1], [t('Tiga hal yang ingin aku capai', 'Three things I want to achieve'), 'daftar', 3], [t('Kenapa ini penting buatku', 'Why this matters to me'), 'garis', 3], [t('Langkah pertama minggu ini', 'My first step this week'), 'garis', 2], [t('Yang ingin aku tinggalkan', 'What I want to leave behind'), 'garis', 2], [t('Hadiah untuk diriku kalau berhasil', 'My reward'), 'garis', 1], [t('Uang: target tabungan tahun ini', 'Money: this year\'s savings goal'), 'pendek', 1]] },
    review_bulanan: { nama: t('Refleksi akhir bulan', 'Monthly review'), judul: t('Refleksi Akhir Bulan', 'Monthly Review'),
      instruksi: t('Lima belas menit di akhir bulan, sebelum bulan baru datang.', 'Fifteen minutes at the end of the month, before the new one arrives.'),
      bidang: [[t('Bulan', 'Month'), 'pendek', 1], [t('Yang berjalan baik', 'What went well'), 'garis', 3], [t('Yang belum berhasil', 'What did not work'), 'garis', 2], [t('Pemasukan · Pengeluaran · Ditabung', 'Income · Spending · Saved'), 'kotak3', 1], [t('Aku bersyukur untuk', 'I am grateful for'), 'garis', 2], [t('Fokus bulan depan', 'Focus for next month'), 'daftar', 3], [t('Bulan ini rasanya', 'This month felt'), 'skala', 1]] },
    ulasan_buku: { nama: t('Ulasan buku', 'Book review'), judul: t('Catatan Satu Buku', 'One Book, One Page'),
      instruksi: t('Isi setelah selesai membaca, selagi rasanya masih tertinggal.', 'Fill it in right after you finish, while the feeling is still there.'),
      bidang: [[t('Judul', 'Title'), 'pendek', 1], [t('Penulis', 'Author'), 'pendek', 1], [t('Mulai · Selesai', 'Started · Finished'), 'pendek', 1], [t('Nilai', 'Rating'), 'bintang', 1], [t('Ceritanya tentang', 'What it is about'), 'garis', 3], [t('Tokoh favorit dan alasannya', 'Favourite character and why'), 'garis', 2], [t('Kalimat yang ingin aku ingat', 'A line I want to remember'), 'kotak', 3], [t('Kesanku', 'My thoughts'), 'garis', 4], [t('Cocok untuk siapa', 'Who should read it'), 'garis', 1]] },
    profil_tokoh: { nama: t('Profil tokoh', 'Character profile'), judul: t('Profil Tokoh', 'Character Profile'),
      instruksi: t('Kenali tokohmu sebelum pembaca mengenalnya.', 'Know your character before your readers do.'),
      bidang: [[t('Nama · usia · pekerjaan', 'Name · age · job'), 'pendek', 1], [t('Penampilan dan kebiasaan kecil', 'Looks and small habits'), 'garis', 2], [t('Yang paling dia inginkan', 'What they want most'), 'garis', 2], [t('Yang paling dia takutkan', 'What they fear most'), 'garis', 2], [t('Rahasia atau luka lama', 'A secret or old wound'), 'garis', 2], [t('Cara dia bicara (contoh kalimat)', 'How they talk (sample line)'), 'kotak', 2], [t('Hubungan dengan tokoh lain', 'Relationships'), 'garis', 2], [t('Berubah menjadi apa di akhir cerita', 'Who they become by the end'), 'garis', 2]] },
    kerangka_plot: { nama: t('Kerangka plot', 'Plot outline'), judul: t('Kerangka Plot', 'Plot Outline'),
      instruksi: t('Tulis satu-dua kalimat per bagian. Detailnya menyusul saat menulis.', 'Write one or two sentences for each part. The details come while you write.'),
      bidang: [[t('Pembuka: dunia sehari-hari tokoh', 'Opening: the everyday world'), 'garis', 2], [t('Pemicu: kejadian yang mengubah semuanya', 'Inciting incident'), 'garis', 2], [t('Titik balik 1: tokoh memutuskan bergerak', 'Turning point 1: the decision'), 'garis', 2], [t('Tengah: rintangan dan kedekatan', 'Middle: obstacles and closeness'), 'garis', 3], [t('Krisis: semuanya tampak gagal', 'Crisis: all seems lost'), 'garis', 2], [t('Klimaks: pilihan terberat', 'Climax: the hardest choice'), 'garis', 2], [t('Akhir: hidup baru yang tuntas', 'Ending: a settled new life'), 'garis', 2]] },
    latar_cerita: { nama: t('Latar cerita', 'Story setting'), judul: t('Latar Cerita', 'Story Setting'),
      instruksi: t('Tempat yang terasa nyata membuat pembaca betah tinggal.', 'A place that feels real makes readers want to stay.'),
      bidang: [[t('Kota / tempat utama', 'Main place'), 'pendek', 1], [t('Yang terlihat, terdengar, tercium', 'Sights, sounds, smells'), 'garis', 3], [t('Tempat-tempat penting dalam cerita', 'Key locations'), 'daftar', 4], [t('Aturan atau kebiasaan setempat', 'Local rules or customs'), 'garis', 2], [t('Cuaca dan waktu', 'Weather and time'), 'garis', 1], [t('Sketsa denah', 'Map sketch'), 'kotak', 6]] },
    catatan_perjalanan: { nama: t('Catatan perjalanan', 'Travel journal'), judul: t('Catatan Perjalanan', 'Travel Journal'),
      instruksi: t('Satu halaman untuk satu hari yang ingin diingat.', 'One page for one day worth remembering.'),
      bidang: [[t('Tanggal · tempat', 'Date · place'), 'pendek', 1], [t('Cuaca dan suasana', 'Weather and mood'), 'pendek', 1], [t('Yang kami lakukan', 'What we did'), 'garis', 4], [t('Makanan paling enak', 'Best food'), 'garis', 1], [t('Momen favorit', 'Favourite moment'), 'garis', 2], [t('Tempel tiket / foto di sini', 'Stick a ticket or photo here'), 'kotak', 6]] },
    surat_untuk_diri: { nama: t('Surat untuk diri sendiri', 'Letter to myself'), judul: t('Surat untuk Diriku Setahun Lagi', 'A Letter to Myself, One Year On'),
      instruksi: t('Tulis, lipat, dan buka lagi tanggal yang sama tahun depan.', 'Write it, fold it and open it again on this date next year.'),
      bidang: [[t('Dibuka tanggal', 'Open on'), 'pendek', 1], [t('Untuk aku yang setahun lagi,', 'Dear me, one year from now,'), 'garis', 16]] }
  };

  /* ======================= PANDUAN (teks) ======================= */
  // blok: ['h', judul] | ['p', paragraf] | ['l', [poin...]] | ['k', catatan dalam kotak]
  L.presetPanduan = {
    spt_karyawan: { nama: t('Panduan lapor SPT karyawan', 'Employee tax return guide'), judul: t('Lapor SPT Tahunan Karyawan, Langkah demi Langkah', 'Filing an Employee Tax Return'),
      instruksi: t('Pak Dhani: "Tenang, ada aturannya. Kita urutkan saja."', 'Pak Dhani: "Relax, there are rules for this. Let us take it step by step."'),
      blok: [
        ['h', t('Siapa yang perlu lapor?')],
        ['p', t('Setiap orang pribadi yang punya NPWP (NIK yang sudah aktif sebagai NPWP) wajib menyampaikan SPT Tahunan, walaupun pajaknya sudah dipotong kantor. Batas waktunya akhir bulan ketiga setelah tahun pajak berakhir, yaitu 31 Maret.')],
        ['h', t('Urutan kerjanya')],
        ['l', [t('Kumpulkan dokumen (pakai lembar "Siapkan Sebelum Lapor SPT").'), t('Masuk ke Coretax DJP dengan NIK dan kata sandi.'), t('Buat konsep SPT Tahunan PPh Orang Pribadi untuk tahun pajak yang benar.'), t('Isi data bukti potong dari kantor; sebagian besar data biasanya sudah terisi otomatis, tinggal dicocokkan.'), t('Isi daftar harta dan utang per 31 Desember (pakai lembar daftar harta & utang).'), t('Isi tanggungan sesuai Kartu Keluarga.'), t('Periksa hasilnya: nihil, kurang bayar, atau lebih bayar.'), t('Tanda tangani dengan kode otorisasi / sertifikat elektronik, lalu kirim.'), t('Simpan bukti penerimaan elektronik (BPE).')]],
        ['h', t('Kalau hasilnya kurang bayar')],
        ['p', t('Bayar dulu kekurangannya dengan kode billing sebelum SPT dikirim, lalu cantumkan bukti setornya. Kalau lebih bayar, cermati pilihan yang ditawarkan sistem sebelum memilih.')],
        ['k', t('Lembar ini adalah panduan belajar, bukan nasihat pajak. Aturan dan tampilan sistem bisa berubah. Selalu cocokkan dengan pengumuman resmi DJP (pajak.go.id) atau konsultan pajak bila ragu.')]
      ] },
    cv_ats: { nama: t('Panduan CV ramah ATS', 'ATS-friendly CV guide'), judul: t('Cara Menulis CV yang Lolos Mesin dan Dibaca Manusia', 'A CV That Passes the Robots and Pleases Humans'),
      instruksi: t('Banyak perusahaan menyaring CV dengan sistem ATS sebelum dibaca HRD.', 'Many companies screen CVs with an applicant tracking system before a person reads them.'),
      blok: [
        ['h', t('Tiga prinsip', 'Three principles')],
        ['l', [t('Sederhana: satu kolom, font standar, tanpa tabel, ikon, atau foto berlebihan.', 'Simple: one column, standard fonts, no tables, icons or heavy graphics.'), t('Relevan: pakai kata kunci dari iklan lowongan, apa adanya.', 'Relevant: use the keywords from the job advert, word for word.'), t('Terukur: tulis hasil dengan angka (naik 20%, 3 proyek, 50 pelanggan).', 'Measurable: show results with numbers (up 20%, 3 projects, 50 customers).')]],
        ['h', t('Urutan bagian', 'Section order')],
        ['l', [t('Nama dan kontak (email, nomor HP, kota, LinkedIn)', 'Name and contact details'), t('Ringkasan profil: 2–3 kalimat', 'Profile summary: 2–3 sentences'), t('Pengalaman kerja / organisasi / magang', 'Experience'), t('Pendidikan', 'Education'), t('Keahlian (teknis dan bahasa)', 'Skills'), t('Sertifikat atau pelatihan (bila relevan)', 'Certificates and training')]],
        ['h', t('Rumus satu poin pengalaman', 'One-line achievement formula')],
        ['k', t('Kata kerja aktif + apa yang dikerjakan + hasilnya. Contoh: "Menyusun laporan stok mingguan sehingga selisih gudang turun 15%."', 'Action verb + what you did + the result. Example: "Built a weekly stock report that cut warehouse discrepancies by 15%."')],
        ['p', t('Template Word di dalam paket ini sudah disusun mengikuti prinsip di atas. Ganti teks contoh dengan datamu, simpan sebagai PDF, lalu kirim.', 'The Word templates in this pack already follow these rules. Replace the sample text, save as PDF and send.')]
      ] },
    excel_umkm: { nama: t('Cara pakai template Excel usaha', 'How to use the business spreadsheet'), judul: t('Cara Pakai Template Keuangan Usaha', 'Using the Business Spreadsheet'),
      instruksi: t('Cukup isi satu lembar: Transaksi. Sisanya menghitung sendiri.', 'Fill in just one sheet, Transactions. The rest calculates itself.'),
      blok: [
        ['h', t('Isi berkasnya', 'What is inside')],
        ['l', [t('Pengaturan: nama usaha, tahun, saldo awal, dan tarif estimasi pajak.', 'Settings: business name, year, opening balance and estimated tax rate.'), t('Transaksi: setiap uang masuk dan keluar, satu baris satu transaksi.', 'Transactions: every money in and out, one row each.'), t('Komisi: khusus affiliate, catat komisi per platform dan tanggal cair.', 'Commissions: for affiliates, log commissions by platform and payout date.'), t('Rekap: omzet, biaya, laba, dan estimasi pajak per bulan, terisi otomatis.', 'Summary: monthly revenue, costs, profit and estimated tax, filled automatically.')]],
        ['h', t('Kebiasaan yang membantu', 'Habits that help')],
        ['l', [t('Pisahkan rekening usaha dan rekening pribadi.', 'Keep business and personal accounts separate.'), t('Catat di hari yang sama, maksimal sekali seminggu.', 'Record on the same day, or at least weekly.'), t('Gaji dirimu sendiri dari laba, jangan ambil dari omzet.', 'Pay yourself from profit, not from revenue.')]],
        ['k', t('Kolom estimasi pajak memakai tarif yang kamu isi di Pengaturan (bawaan 0,5% dari omzet, skema PPh final UMKM orang pribadi). Ini hanya perkiraan; cek aturan terbaru di pajak.go.id atau tanyakan ke konsultan pajak.', 'The tax estimate uses the rate in Settings (default 0.5% of revenue, Indonesia\'s final tax scheme for small businesses). It is only an estimate; check the latest rules or ask a tax adviser.')]
      ] },
    arisan: { nama: t('Cara pakai pencatat arisan & kas', 'How to use the arisan & cash file'), judul: t('Cara Pakai Pencatat Arisan & Kas', 'Using the Arisan & Cash Tracker'),
      instruksi: t('Bendahara tenang, anggota percaya.', 'A calm treasurer and a trusting group.'),
      blok: [
        ['l', [t('Anggota: tulis nama dan nomor HP semua anggota.', 'Members: names and phone numbers.'), t('Jadwal: tanggal kocokan dan penerima tiap putaran.', 'Schedule: draw dates and receivers.'), t('Setoran: ketik 1 di kotak saat iuran anggota masuk; total terhitung otomatis.', 'Payments: type 1 when a member pays; totals update automatically.'), t('Kas: catat pemasukan dan pengeluaran; saldo berjalan otomatis.', 'Cash: record money in and out; the running balance updates itself.')]],
        ['k', t('Bagikan tangkapan layar lembar Rekap ke grup setiap bulan. Transparan itu menenangkan.', 'Share a screenshot of the Summary sheet with the group every month. Transparency keeps everyone calm.')]
      ] }
  };

  /* ======================= KARTU POTONG ======================= */
  L.presetKartu = {
    ucapan_lebaran: { nama: t('Kartu ucapan Lebaran', 'Eid greeting cards'), judul: t('Kartu Ucapan Lebaran', 'Eid Greeting Cards'),
      instruksi: t('Gunting, tulis nama, dan selipkan di parsel atau amplop.', 'Cut out, add a name and tuck into a hamper or envelope.'),
      tata: [2, 3], isi: [t('Selamat Hari Raya Idulfitri', 'Eid Mubarak'), t('Taqabbalallahu minna wa minkum', 'May Allah accept from us and from you'), t('Mohon maaf lahir dan batin', 'Forgive us, inside and out'), t('Minal aidin wal faizin', 'Eid Mubarak'), t('Selamat Lebaran, semoga berkah', 'A blessed Eid to you'), t('Maaf atas segala salah', 'Sorry for every mistake')], dariUntuk: true, motif: 'ketupat' },
    amplop_thr: { nama: t('Label amplop THR', 'Eid money envelope labels'), judul: t('Label Amplop THR', 'Eid Envelope Labels'),
      instruksi: t('Tempel di amplop polos. Tulis nama penerimanya.', 'Stick on plain envelopes and write the name.'),
      tata: [2, 4], isi: [t('THR untuk', 'Eid gift for'), t('Salam tempel untuk', 'A little gift for'), t('Untuk si sholeh', 'For a good kid'), t('Untuk si sholehah', 'For a good kid'), t('Lebaran berkah,', 'Blessed Eid,'), t('Selamat Idulfitri,', 'Eid Mubarak,'), t('THR untuk', 'Eid gift for'), t('Untuk', 'For')], garisNama: true, motif: 'bulan' },
    kutipan_bylia: { nama: t('Kartu kutipan', 'Quote cards'), judul: t('Kartu Kutipan', 'Quote Cards'),
      instruksi: t('Gunting dan selipkan di buku, dompet, atau bingkai kecil.', 'Cut out and tuck into a book, wallet or small frame.'),
      tata: [2, 3], motif: 'ranting',
      isi: [t('Pulang tidak selalu tentang tempat. Kadang tentang orang yang menunggu.'), t('Hal kecil yang dilakukan setiap hari lebih kuat dari janji besar.'), t('Uang bisa dihitung. Pilihan, tidak selalu.'), t('Hujan reda juga, pada waktunya.'), t('Yang sederhana sering kali yang paling bertahan.'), t('Pelan-pelan juga sampai.')] },
    pembatas_buku: { nama: t('Pembatas buku', 'Bookmarks'), judul: t('Pembatas Buku', 'Bookmarks'),
      instruksi: t('Cetak di kertas tebal, gunting, dan lubangi bagian atas untuk pita.', 'Print on card, cut out and punch a hole at the top for a ribbon.'),
      tata: [4, 1], motif: 'pemandangan', vertikal: true,
      isi: [t('Satu bab lagi, katanya.'), t('Halaman ini menunggu kamu kembali.'), t('Baca pelan-pelan, rasakan lama-lama.'), t('Simpan di sini, lanjut nanti.')] },
    flashcard_hewan: { nama: t('Kartu kosakata hewan', 'Animal word cards'), judul: t('Kartu Kenal Hewan', 'Animal Flashcards'),
      instruksi: t('Gunting kartunya. Tunjukkan gambar, minta si kecil menyebut namanya.', 'Cut out the cards. Show the picture and let your child say the name.'),
      tata: [3, 4], dariTema: 'hewan' },
    nama_meja: { nama: t('Kartu nama meja', 'Desk name tents'), judul: t('Kartu Nama Meja', 'Desk Name Tents'),
      instruksi: t('Tulis nama, lipat di garis tengah, berdirikan di meja.', 'Write the name, fold along the middle line and stand it on the desk.'),
      tata: [1, 2], lipat: true, isi: [t(''), t('')] },
    permainan_keluarga: { nama: t('Kartu tanya kumpul keluarga', 'Family question cards'), judul: t('Kartu Tanya Kumpul Keluarga', 'Family Gathering Question Cards'),
      instruksi: t('Kocok kartunya, ambil satu, jawab bergiliran. Tidak ada jawaban salah.', 'Shuffle, pick a card and take turns answering. No wrong answers.'),
      tata: [2, 5], motif: 'bintang',
      isi: [t('Siapa yang paling sering terlambat di keluarga ini?'), t('Masakan rumah apa yang paling kamu rindukan?'), t('Cerita masa kecil paling lucu yang kamu ingat?'), t('Kalau dapat THR besar, mau dipakai untuk apa?'), t('Siapa yang paling mirip Kakek atau Nenek?'), t('Hal kecil dari keluarga yang bikin kamu bersyukur?'), t('Tempat liburan keluarga paling berkesan?'), t('Kebiasaan aneh siapa yang paling kamu hafal?'), t('Lagu apa yang mengingatkanmu pada rumah?'), t('Satu harapan untuk keluarga tahun ini?')] },
    profil_tokoh_kartu: { nama: t('Kartu profil tokoh novel', 'Novel character cards'), judul: t('Kartu Tokoh', 'Character Cards'),
      instruksi: t('Isi dengan tokoh dari novel favoritmu, atau tokoh dari naskahmu sendiri.', 'Fill in with characters from a favourite novel or your own manuscript.'),
      tata: [2, 2], bidangKartu: [t('Nama'), t('Pekerjaan'), t('Ingin'), t('Takut'), t('Kalimat khasnya')], motif: 'ranting' }
  };

  L.ambilPreset = (kelompok, id) => (L[kelompok] || {})[id] || Object.values(L[kelompok] || {})[0];
  L.pilihanPreset = kelompok => Object.entries(L[kelompok] || {}).map(([k, v]) => [k, v.nama.id]);
})();
