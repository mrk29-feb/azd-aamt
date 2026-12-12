/* Isi bawaan produk lain Pabrik Cerita: kuis kepribadian (anak dan dewasa), lembar Warnai lalu Hidup, Buku Suaraku.
   Kuis dewasa memakai butir IPIP Big-Five Factor Markers 50 butir (Goldberg, domain publik, ipip.ori.org), diterjemahkan bebas. */
(function (root) {
  const KUIS_ANAK = {
    id: 'kuis_anak', judul: 'Kamu tokoh Kos Tanggal Tua yang mana?',
    pembuka: 'Jawab 8 pertanyaan seru. Tidak ada jawaban salah!',
    soal: [
      { t: 'Hari Minggu pagi, kamu paling ingin…', o: [
        { t: 'Tidur lagi sampai siang', ikon: 'kasur', s: { dodo: 2, pak_rt: 1 } },
        { t: 'Membereskan kamar sampai rapi', ikon: 'sabun', s: { tata: 2, bu_sigap: 1 } },
        { t: 'Menjelajah ke tempat baru', ikon: 'sepeda', s: { pipit: 2, dodo: 1 } },
        { t: 'Mengunjungi Kakek atau Nenek', ikon: 'rumah', s: { mbah_kapan: 2, bu_sigap: 1 } } ] },
      { t: 'Kamu dapat uang jajan lebih. Kamu…', o: [
        { t: 'Langsung beli es krim!', ikon: 'es_krim', s: { dodo: 2, pipit: 1 } },
        { t: 'Masukkan ke celengan', ikon: 'koin', s: { pak_irit: 2, tata: 1 } },
        { t: 'Belikan sesuatu untuk adik', ikon: 'hadiah', s: { mbah_kapan: 2, bu_sigap: 1 } },
        { t: 'Catat dulu di buku', ikon: 'buku_tulis', s: { bu_tagih: 2, tata: 1 } } ] },
      { t: 'Temanmu sedih. Kamu…', o: [
        { t: 'Memeluk dan menemaninya', ikon: 'boneka_beruang', s: { mbah_kapan: 2, pak_rt: 1 } },
        { t: 'Mencari cara supaya masalahnya selesai', ikon: 'kunci_pas', s: { bu_sigap: 2, tata: 1 } },
        { t: 'Membuat dia tertawa', ikon: 'terompet', s: { dodo: 2, pipit: 1 } },
        { t: 'Bertanya: kenapa sedih?', ikon: 'kacamata', s: { pipit: 2, bu_tagih: 1 } } ] },
      { t: 'Benda yang paling kamu suka…', o: [
        { t: 'Buku dan pensil warna', ikon: 'buku', s: { tata: 2, pipit: 1 } },
        { t: 'Bantal empuk', ikon: 'kasur', s: { pak_rt: 2, dodo: 1 } },
        { t: 'Jam dan kalender', ikon: 'jam_weker', s: { bu_tagih: 2, pak_irit: 1 } },
        { t: 'Kue buatan sendiri', ikon: 'kue', s: { bu_sigap: 2, mbah_kapan: 1 } } ] },
      { t: 'Di sekolah, kamu dikenal sebagai…', o: [
        { t: 'Yang paling banyak bertanya', ikon: 'buku_tulis', s: { pipit: 2, tata: 1 } },
        { t: 'Yang selalu ingat tugas', ikon: 'jam_weker', s: { bu_tagih: 2, tata: 1 } },
        { t: 'Yang paling lucu', ikon: 'terompet', s: { dodo: 2, pipit: 1 } },
        { t: 'Yang tenang dan suka mengamati', ikon: 'kucing', s: { pak_rt: 2, mbah_kapan: 1 } } ] },
      { t: 'Ada lomba di kampung. Kamu memilih…', o: [
        { t: 'Lomba masak', ikon: 'wajan', s: { bu_sigap: 2, mbah_kapan: 1 } },
        { t: 'Lomba cerdas cermat', ikon: 'piala', s: { tata: 2, bu_tagih: 1 } },
        { t: 'Lomba makan kerupuk', ikon: 'kerupuk', s: { dodo: 2, pak_rt: 1 } },
        { t: 'Jadi panitia yang mengatur uang', ikon: 'dompet', s: { pak_irit: 2, bu_tagih: 1 } } ] },
      { t: 'Kalau jadi hewan, kamu ingin jadi…', o: [
        { t: 'Kucing yang santai', ikon: 'kucing', s: { pak_rt: 2, dodo: 1 } },
        { t: 'Burung hantu yang pintar', ikon: 'burung_hantu', s: { tata: 2, mbah_kapan: 1 } },
        { t: 'Monyet yang lincah', ikon: 'monyet', s: { pipit: 2, bu_sigap: 1 } },
        { t: 'Lebah yang rajin menyimpan madu', ikon: 'lebah', s: { pak_irit: 2, bu_tagih: 1 } } ] },
      { t: 'Kata yang paling sering kamu ucapkan…', o: [
        { t: '"Kenapa?"', ikon: 'kacamata', s: { pipit: 2 } },
        { t: '"Kapan?"', ikon: 'jam_weker', s: { mbah_kapan: 2, bu_tagih: 1 } },
        { t: '"Waduh!"', ikon: 'terompet', s: { dodo: 2 } },
        { t: '"Sudah beres!"', ikon: 'kunci_pas', s: { bu_sigap: 2, tata: 1 } } ] }
    ],
    hasil: {
      dodo: { nama: 'Dodo', judul: 'Si Penuh Semangat', warna: '#FFD24D', teks: 'Kamu ceria dan selalu punya ide seru. Rencanamu kadang berantakan, tapi kamu tidak pernah menyerah dan selalu membuat semua orang tertawa.', kuat: ['Lucu', 'Pemberani', 'Bersemangat'] },
      tata: { nama: 'Tata', judul: 'Si Pintar yang Rapi', warna: '#7CC9A0', teks: 'Kamu suka berpikir dan menyusun rencana. Teman-teman sering minta tolong padamu karena kamu teliti dan bisa diandalkan.', kuat: ['Teliti', 'Cerdas', 'Bisa diandalkan'] },
      pipit: { nama: 'Pipit', judul: 'Si Penjelajah Kecil', warna: '#FF9EB5', teks: 'Rasa ingin tahumu besar sekali! Kamu suka bertanya, mencoba hal baru, dan melihat dunia dengan mata berbinar.', kuat: ['Ingin tahu', 'Jujur', 'Riang'] },
      bu_tagih: { nama: 'Bu Tagih', judul: 'Si Pengingat Hebat', warna: '#FFA6C9', teks: 'Kamu tidak pernah lupa! Jadwal, janji, dan tugas selalu kamu ingat. Karena kamu, semuanya berjalan tepat waktu.', kuat: ['Disiplin', 'Tegas', 'Teratur'] },
      pak_irit: { nama: 'Pak Irit', judul: 'Si Hemat Juara', warna: '#B8A27A', teks: 'Kamu pandai menyimpan dan tidak suka membuang-buang. Kamu tahu bahwa sedikit demi sedikit lama-lama jadi bukit.', kuat: ['Hemat', 'Sabar', 'Cerdik'] },
      bu_sigap: { nama: 'Bu Sigap', judul: 'Si Cekatan Penolong', warna: '#FF9A5A', teks: 'Ada masalah? Kamu langsung bergerak membantu! Kamu cekatan, peduli, dan selalu tahu apa yang harus dilakukan.', kuat: ['Cekatan', 'Peduli', 'Tangguh'] },
      mbah_kapan: { nama: 'Mbah Kapan', judul: 'Si Hangat Penyayang', warna: '#C9A0E0', teks: 'Hatimu hangat sekali. Kamu suka berbagi, mengingat orang lain, dan membuat semua orang merasa disayang.', kuat: ['Penyayang', 'Murah hati', 'Setia'] },
      pak_rt: { nama: 'Pak RT', judul: 'Si Tenang Pengamat', warna: '#F2A65A', teks: 'Kamu tenang dan suka mengamati. Kamu jarang bicara banyak, tapi kamu memperhatikan semuanya dan tahu kapan harus beraksi.', kuat: ['Tenang', 'Peka', 'Bijak'] }
    }
  };

  // IPIP 50 butir: f = faktor (E, A, C, S = kestabilan emosi, I = intelek/imajinasi), k = 1 kunci positif, -1 kunci terbalik
  const KUIS_DEWASA = {
    id: 'kuis_dewasa', judul: 'Kuis Lima Sifat (Big Five) untuk Ayah Bunda',
    pembuka: 'Nilai seberapa tepat setiap pernyataan menggambarkan dirimu saat ini. Jawab jujur, sekitar 7 menit.',
    catatan: 'Hasil kuis ini hanya gambaran ringan untuk mengenal diri, bukan diagnosis psikologis. Butir soal memakai IPIP (International Personality Item Pool), domain publik.',
    skala: ['Sangat tidak tepat', 'Kurang tepat', 'Netral', 'Cukup tepat', 'Sangat tepat'],
    faktor: {
      E: { nama: 'Keterbukaan Sosial', tinggi: 'Kamu mendapat energi dari bertemu orang, mudah memulai obrolan, dan nyaman menjadi pusat perhatian.', sedang: 'Kamu bisa menikmati keramaian, tapi juga butuh waktu tenang untuk mengisi ulang tenaga.', rendah: 'Kamu lebih nyaman di suasana tenang dan obrolan mendalam dengan sedikit orang.' },
      A: { nama: 'Keramahan', tinggi: 'Kamu peka pada perasaan orang lain, lembut, dan senang membantu.', sedang: 'Kamu peduli pada orang lain, tetapi juga bisa tegas menjaga kepentinganmu.', rendah: 'Kamu cenderung lugas dan kritis, lebih mengutamakan logika daripada perasaan.' },
      C: { nama: 'Ketelitian', tinggi: 'Kamu teratur, siap sedia, dan menyelesaikan tugas dengan rapi.', sedang: 'Kamu cukup teratur, namun tetap luwes saat rencana berubah.', rendah: 'Kamu spontan dan fleksibel, kadang perlu bantuan pengingat untuk hal detail.' },
      S: { nama: 'Ketenangan Emosi', tinggi: 'Kamu cenderung tenang, jarang cemas, dan cepat pulih dari tekanan.', sedang: 'Kamu cukup tenang, meski sesekali terbawa suasana saat banyak tekanan.', rendah: 'Perasaanmu peka dan mudah terpengaruh suasana. Waktu istirahat dan dukungan orang terdekat sangat membantumu.' },
      I: { nama: 'Imajinasi dan Rasa Ingin Tahu', tinggi: 'Kamu kaya ide, suka merenung, dan senang memahami hal-hal abstrak.', sedang: 'Kamu terbuka pada ide baru, tetapi juga menghargai cara yang sudah terbukti.', rendah: 'Kamu praktis dan membumi, lebih suka hal yang nyata dan langsung terpakai.' }
    },
    butir: [
      ['Saya menjadi pusat keceriaan di sebuah acara.', 'E', 1],
      ['Saya kurang peduli pada orang lain.', 'A', -1],
      ['Saya selalu siap sedia.', 'C', 1],
      ['Saya mudah merasa tertekan.', 'S', -1],
      ['Kosakata saya kaya.', 'I', 1],
      ['Saya tidak banyak bicara.', 'E', -1],
      ['Saya tertarik pada orang lain.', 'A', 1],
      ['Saya sering meninggalkan barang di mana-mana.', 'C', -1],
      ['Sebagian besar waktu saya merasa santai.', 'S', 1],
      ['Saya sulit memahami ide yang abstrak.', 'I', -1],
      ['Saya merasa nyaman berada di antara banyak orang.', 'E', 1],
      ['Saya suka menyinggung perasaan orang.', 'A', -1],
      ['Saya memperhatikan detail.', 'C', 1],
      ['Saya mengkhawatirkan banyak hal.', 'S', -1],
      ['Imajinasi saya hidup.', 'I', 1],
      ['Saya lebih suka berada di belakang layar.', 'E', -1],
      ['Saya ikut merasakan perasaan orang lain.', 'A', 1],
      ['Saya sering membuat urusan jadi berantakan.', 'C', -1],
      ['Saya jarang merasa murung.', 'S', 1],
      ['Saya tidak tertarik pada ide yang abstrak.', 'I', -1],
      ['Saya suka memulai percakapan.', 'E', 1],
      ['Saya tidak tertarik pada masalah orang lain.', 'A', -1],
      ['Saya langsung mengerjakan tugas rumah.', 'C', 1],
      ['Saya mudah terganggu.', 'S', -1],
      ['Saya punya ide-ide yang bagus.', 'I', 1],
      ['Saya tidak punya banyak hal untuk dikatakan.', 'E', -1],
      ['Hati saya lembut.', 'A', 1],
      ['Saya sering lupa mengembalikan barang ke tempatnya.', 'C', -1],
      ['Saya mudah kesal.', 'S', -1],
      ['Imajinasi saya kurang bagus.', 'I', -1],
      ['Di sebuah acara, saya mengobrol dengan banyak orang yang berbeda.', 'E', 1],
      ['Saya tidak begitu tertarik pada orang lain.', 'A', -1],
      ['Saya suka keteraturan.', 'C', 1],
      ['Suasana hati saya sering berubah.', 'S', -1],
      ['Saya cepat memahami sesuatu.', 'I', 1],
      ['Saya tidak suka menarik perhatian.', 'E', -1],
      ['Saya meluangkan waktu untuk orang lain.', 'A', 1],
      ['Saya suka melalaikan kewajiban.', 'C', -1],
      ['Perasaan saya sering naik turun.', 'S', -1],
      ['Saya memakai kata-kata yang sulit.', 'I', 1],
      ['Saya tidak keberatan menjadi pusat perhatian.', 'E', 1],
      ['Saya merasakan emosi orang lain.', 'A', 1],
      ['Saya mengikuti jadwal.', 'C', 1],
      ['Saya mudah jengkel.', 'S', -1],
      ['Saya meluangkan waktu untuk merenungkan berbagai hal.', 'I', 1],
      ['Saya pendiam di depan orang yang belum saya kenal.', 'E', -1],
      ['Saya membuat orang lain merasa nyaman.', 'A', 1],
      ['Saya teliti dalam bekerja.', 'C', 1],
      ['Saya sering merasa murung.', 'S', -1],
      ['Kepala saya penuh ide.', 'I', 1]
    ]
  };

  /* Lembar Warnai lalu Hidup. Ruang gambar 1000 x 1414 (A4 tegak). Penanda hitam di empat sudut (pusat 70,70 / 930,70 / 70,1344 / 930,1344, sisi 60).
     Bidang gambar 100..900 x 200..1200. Bagian digambar berurutan dari belakang ke depan.
     gerak: kibas (putar bolak-balik di poros), kepak (sayap memipih ke poros), goyang, lambai, kedip, naik, melayang, gelinding.
     garis: true artinya hanya garis (tidak diwarnai). lepas: true artinya tidak ikut gerak tokoh. */
  const WARNAI = {
    lembar: [
      {
        id: 'ikan', nama: 'Ikan Badut Kecil', ikon: 'ikan', gerakTokoh: 'renang', suasana: 'laut', cicip: true,
        bagian: [
          { id: 'ekor', d: 'M700,700 L860,560 Q830,700 860,840 Z', gerak: 'kibas', poros: [705, 700] },
          { id: 'sirip_atas', d: 'M380,565 Q470,420 590,565 Z', gerak: 'goyang', poros: [480, 565] },
          { id: 'sirip_bawah', d: 'M420,835 Q480,940 545,835 Z', gerak: 'goyang', poros: [480, 835] },
          { id: 'badan', d: 'M220,700 A250,160 0 1,0 720,700 A250,160 0 1,0 220,700 Z' },
          { id: 'belang1', d: 'M380,560 Q350,700 380,840 L430,850 Q400,700 430,550 Z' },
          { id: 'belang2', d: 'M560,560 Q590,700 560,840 L605,830 Q635,700 605,570 Z' },
          { id: 'mata', d: 'M295,660 A35,35 0 1,0 365,660 A35,35 0 1,0 295,660 Z', gerak: 'kedip', poros: [330, 660] },
          { id: 'mulut', d: 'M235,730 Q260,750 285,740', garis: true },
          { id: 'gelembung1', d: 'M190,400 A30,30 0 1,0 250,400 A30,30 0 1,0 190,400 Z', gerak: 'naik', lepas: true },
          { id: 'gelembung2', d: 'M150,320 A20,20 0 1,0 190,320 A20,20 0 1,0 150,320 Z', gerak: 'naik', lepas: true },
          { id: 'rumput', d: 'M140,1190 Q120,1050 170,980 Q160,1080 200,1190 Z M760,1190 Q780,1040 830,990 Q800,1090 820,1190 Z', gerak: 'goyang', poros: [480, 1190], lepas: true },
          { id: 'batu', d: 'M560,1190 Q580,1100 680,1110 Q760,1120 770,1190 Z', lepas: true }
        ]
      },
      {
        id: 'kupu', nama: 'Kupu-kupu Pelangi', ikon: 'kupu_kupu', gerakTokoh: 'melayang', suasana: 'kebun',
        bagian: [
          { id: 'sayap_kiri_atas', d: 'M490,600 C380,380 170,380 200,560 C220,680 400,680 490,640 Z', gerak: 'kepak', poros: [492, 620] },
          { id: 'sayap_kanan_atas', d: 'M510,600 C620,380 830,380 800,560 C780,680 600,680 510,640 Z', gerak: 'kepak', poros: [508, 620] },
          { id: 'sayap_kiri_bawah', d: 'M490,660 C380,700 260,820 330,900 C400,960 480,820 495,720 Z', gerak: 'kepak', poros: [492, 690] },
          { id: 'sayap_kanan_bawah', d: 'M510,660 C620,700 740,820 670,900 C600,960 520,820 505,720 Z', gerak: 'kepak', poros: [508, 690] },
          { id: 'bulatan_kiri', d: 'M290,520 A40,40 0 1,0 370,520 A40,40 0 1,0 290,520 Z', gerak: 'kepak', poros: [492, 620] },
          { id: 'bulatan_kanan', d: 'M630,520 A40,40 0 1,0 710,520 A40,40 0 1,0 630,520 Z', gerak: 'kepak', poros: [508, 620] },
          { id: 'badan', d: 'M474,690 A26,150 0 1,0 526,690 A26,150 0 1,0 474,690 Z' },
          { id: 'kepala', d: 'M460,515 A40,40 0 1,0 540,515 A40,40 0 1,0 460,515 Z' },
          { id: 'antena', d: 'M485,480 Q450,400 420,380 M515,480 Q550,400 580,380', garis: true },
          { id: 'kelopak', d: 'M188,1030 A32,32 0 1,0 252,1030 A32,32 0 1,0 188,1030 Z M238,1065 A32,32 0 1,0 302,1065 A32,32 0 1,0 238,1065 Z M218,1125 A32,32 0 1,0 282,1125 A32,32 0 1,0 218,1125 Z M158,1125 A32,32 0 1,0 222,1125 A32,32 0 1,0 158,1125 Z M138,1065 A32,32 0 1,0 202,1065 A32,32 0 1,0 138,1065 Z', gerak: 'goyang', poros: [220, 1190], lepas: true },
          { id: 'putik', d: 'M195,1085 A25,25 0 1,0 245,1085 A25,25 0 1,0 195,1085 Z', gerak: 'goyang', poros: [220, 1190], lepas: true },
          { id: 'matahari', d: 'M720,300 A60,60 0 1,0 840,300 A60,60 0 1,0 720,300 Z', gerak: 'goyang', poros: [780, 300], lepas: true }
        ]
      },
      {
        id: 'pakrt', nama: 'Pak RT si Kucing Oranye', ikon: 'kucing', gerakTokoh: 'goyang', suasana: 'rumah',
        bagian: [
          { id: 'ekor', d: 'M630,1050 C760,1050 800,950 760,860 C740,820 700,840 720,880 C750,950 720,1000 630,1000 Z', gerak: 'kibas', poros: [630, 1025] },
          { id: 'badan', d: 'M360,1080 C330,880 380,720 500,720 C620,720 670,880 640,1080 Z' },
          { id: 'perut', d: 'M430,920 A70,110 0 1,0 570,920 A70,110 0 1,0 430,920 Z' },
          { id: 'kaki_kiri', d: 'M430,1080 L430,965 Q455,940 480,965 L480,1080 Z' },
          { id: 'kaki_kanan', d: 'M520,1080 L520,965 Q545,940 570,965 L570,1080 Z' },
          { id: 'telinga_kiri', d: 'M392,525 L378,398 L475,470 Z', gerak: 'goyang', poros: [420, 495] },
          { id: 'telinga_kanan', d: 'M608,525 L622,398 L525,470 Z', gerak: 'goyang', poros: [580, 495] },
          { id: 'kepala', d: 'M360,600 A140,140 0 1,0 640,600 A140,140 0 1,0 360,600 Z' },
          { id: 'mata_kiri', d: 'M428,590 A22,22 0 1,0 472,590 A22,22 0 1,0 428,590 Z', gerak: 'kedip', poros: [450, 590] },
          { id: 'mata_kanan', d: 'M528,590 A22,22 0 1,0 572,590 A22,22 0 1,0 528,590 Z', gerak: 'kedip', poros: [550, 590] },
          { id: 'hidung', d: 'M484,640 L516,640 L500,662 Z' },
          { id: 'kumis', d: 'M440,655 L360,640 M440,670 L360,680 M560,655 L640,640 M560,670 L640,680 M500,662 Q480,690 465,680 M500,662 Q520,690 535,680', garis: true },
          { id: 'benang', d: 'M170,1080 A60,60 0 1,0 290,1080 A60,60 0 1,0 170,1080 Z', gerak: 'gelinding', poros: [230, 1080], lepas: true },
          { id: 'jendela', d: 'M140,250 L340,250 L340,450 L140,450 Z', lepas: true },
          { id: 'bulan', d: 'M760,260 A55,55 0 1,0 820,360 A45,45 0 1,1 760,260 Z', gerak: 'goyang', poros: [790, 310], lepas: true }
        ]
      },
      {
        id: 'pipit', nama: 'Pipit dan Balon', ikon: 'balon', gerakTokoh: 'lompat', suasana: 'taman',
        bagian: [
          { id: 'tali', d: 'M760,490 Q740,600 680,780', garis: true, gerak: 'melayang', lepas: true },
          { id: 'balon', d: 'M690,400 A70,90 0 1,0 830,400 A70,90 0 1,0 690,400 Z', gerak: 'melayang', lepas: true },
          { id: 'kuncir_kiri', d: 'M380,430 C300,420 270,520 320,560 C350,580 380,520 400,480 Z', gerak: 'goyang', poros: [395, 460] },
          { id: 'kuncir_kanan', d: 'M620,430 C700,420 730,520 680,560 C650,580 620,520 600,480 Z', gerak: 'goyang', poros: [605, 460] },
          { id: 'lengan_kiri', d: 'M402,652 L318,782 L350,802 L422,702 Z', gerak: 'lambai', poros: [405, 660] },
          { id: 'lengan_kanan', d: 'M598,652 L682,782 L650,802 L578,702 Z', gerak: 'lambai', poros: [595, 660] },
          { id: 'kaki_kiri', d: 'M430,980 L430,1100 L470,1100 L470,980 Z' },
          { id: 'kaki_kanan', d: 'M530,980 L530,1100 L570,1100 L570,980 Z' },
          { id: 'sepatu_kiri', d: 'M395,1112 A45,22 0 1,0 485,1112 A45,22 0 1,0 395,1112 Z' },
          { id: 'sepatu_kanan', d: 'M515,1112 A45,22 0 1,0 605,1112 A45,22 0 1,0 515,1112 Z' },
          { id: 'rok', d: 'M360,860 L640,860 L690,980 L310,980 Z' },
          { id: 'baju', d: 'M400,640 L600,640 L640,860 L360,860 Z' },
          { id: 'kepala', d: 'M370,500 A130,130 0 1,0 630,500 A130,130 0 1,0 370,500 Z' },
          { id: 'rambut', d: 'M370,480 C365,330 635,330 630,480 C590,420 410,420 370,480 Z' },
          { id: 'mata_kiri', d: 'M441,505 A14,14 0 1,0 469,505 A14,14 0 1,0 441,505 Z', gerak: 'kedip', poros: [455, 505] },
          { id: 'mata_kanan', d: 'M531,505 A14,14 0 1,0 559,505 A14,14 0 1,0 531,505 Z', gerak: 'kedip', poros: [545, 505] },
          { id: 'pipi', d: 'M410,545 A18,12 0 1,0 446,545 A18,12 0 1,0 410,545 Z M554,545 A18,12 0 1,0 590,545 A18,12 0 1,0 554,545 Z' },
          { id: 'mulut', d: 'M465,560 Q500,592 535,560', garis: true },
          { id: 'awan', d: 'M140,320 Q150,260 210,270 Q240,220 300,250 Q350,240 350,300 Q380,340 330,360 L170,360 Q120,350 140,320 Z', gerak: 'melayang', lepas: true },
          { id: 'rumput', d: 'M100,1200 L100,1150 Q140,1120 180,1150 Q220,1120 260,1150 Q300,1120 340,1150 L340,1200 Z M660,1200 L660,1150 Q700,1120 740,1150 Q780,1120 820,1150 Q860,1120 900,1150 L900,1200 Z', lepas: true }
        ]
      }
    ]
  };

  /* Buku Suaraku: anak merekam suaranya sendiri membaca tiap halaman. */
  const SUARA = {
    buku: [
      {
        id: 'pakrt_tidur', judul: 'Pak RT Mencari Tempat Tidur', ikon: 'kucing', warna: ['#F2A65A', '#FFE3C2'], cicip: true,
        hal: [
          { teks: 'Pak RT mengantuk. Dia mencari tempat tidur yang paling nyaman.', ikon: ['kucing', 'malam'] },
          { teks: 'Di atas kursi? Terlalu keras. Pak RT menggeleng.', ikon: ['kursi'] },
          { teks: 'Di dalam kotak? Terlalu sempit. Ekornya tidak muat!', ikon: ['kotak'] },
          { teks: 'Di dalam ember? Brrr, terlalu dingin!', ikon: ['tetes_air'] },
          { teks: 'Di pangkuan Pipit? Hangat, empuk, dan wangi.', ikon: ['kasur', 'boneka_beruang'] },
          { teks: 'Pak RT tidur nyenyak. Mrrr… Selamat tidur, Pak RT.', ikon: ['bulan', 'bintang'] }
        ]
      },
      {
        id: 'dodo_celengan', judul: 'Celengan Ayam Dodo', ikon: 'koin', warna: ['#FFD24D', '#FFF4C7'],
        hal: [
          { teks: 'Dodo ingin membeli layang-layang baru.', ikon: ['layangan'] },
          { teks: 'Tapi dompet Dodo kosong. Waduh!', ikon: ['dompet'] },
          { teks: 'Tata memberi ide: ayo menabung di celengan ayam.', ikon: ['koin', 'kacamata'] },
          { teks: 'Setiap hari, Dodo memasukkan satu koin. Cring!', ikon: ['koin'] },
          { teks: 'Satu minggu, dua minggu, celengannya makin berat.', ikon: ['jam_weker', 'koin'] },
          { teks: 'Akhirnya Dodo membeli layang-layang dengan uangnya sendiri.', ikon: ['layangan', 'matahari'] },
          { teks: 'Layang-layang terbang tinggi. Dodo bangga sekali!', ikon: ['layangan', 'awan'] }
        ]
      },
      {
        id: 'mbah_kue', judul: 'Kue Rahasia Mbah Kapan', ikon: 'kue', warna: ['#C9A0E0', '#F3E6FF'],
        hal: [
          { teks: 'Mbah Kapan membuat kue di dapur. Wangi sekali!', ikon: ['kue', 'wajan'] },
          { teks: 'Pipit bertanya: Mbah, apa bahan rahasianya?', ikon: ['kacamata'] },
          { teks: 'Tepung, telur, susu, dan gula. Aduk pelan-pelan.', ikon: ['telur', 'susu'] },
          { teks: 'Masukkan ke oven. Tunggu sabar, ya.', ikon: ['jam_weker'] },
          { teks: 'Kuenya matang! Mbah membaginya untuk semua warga kos.', ikon: ['kue', 'rumah'] },
          { teks: 'Kata Mbah, bahan rahasianya adalah… rasa sayang.', ikon: ['hadiah', 'kilau'] }
        ]
      }
    ]
  };

  const DATA = { kuisAnak: KUIS_ANAK, kuisDewasa: KUIS_DEWASA, warnai: WARNAI, suara: SUARA };
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  else { root.CERITA_BAWAAN = root.CERITA_BAWAAN || {}; Object.assign(root.CERITA_BAWAAN, DATA); }
})(typeof window !== 'undefined' ? window : globalThis);
