/* Studio Kos v1.1 · data bawaan: Kitab dunia Kos Tanggal Tua (konsep baru 20 Des 2026), suara terkunci,
   kitab warna, lokasi, benda sisipan, dan spesifikasi paket aset. Semua bisa diubah di tab Kitab. */
export const VERSI = '1.3.1';

/* 5 palet dari kitab-warna-v1: langit, latar utama, bayangan, aksen cahaya, warna tokoh yang menonjol */
export const PALET = {
  pagi: { nama: 'Pagi', rasa: 'segar, ceria', w: ['#BFE7FF', '#8ED1B0', '#5C8FB8', '#FFE27A', '#FF6B6B'] },
  siang: { nama: 'Siang', rasa: 'terang, jelas', w: ['#7CC8F2', '#F4EBD0', '#6B8E9E', '#FFFFFF', '#E63946'] },
  senja: { nama: 'Senja', rasa: 'drama, penasaran', w: ['#5B4B8A', '#F28C6B', '#2F2A4A', '#FFB703', '#4CC9F0'] },
  malam: { nama: 'Malam', rasa: 'misteri, horor-komedi', w: ['#1B2A4A', '#2E4A6B', '#0D1526', '#FFD166', '#06D6A0'] },
  haru: { nama: 'Haru', rasa: 'momen emosional', w: ['#F6D6C8', '#C9A7C7', '#6D5A72', '#FFF1C1', '#4A90E2'] }
};
export const ATURAN_WARNA = 'Maksimal 2 palet per episode, baju tokoh kontras dengan latar, tidak ada cokelat atau sepia yang mendominasi.';

/* daftar suara Gemini (AI Studio) beserta wataknya, untuk pemilih suara */
export const SUARA_GEMINI = {
  Zephyr: 'cerah', Puck: 'riang', Charon: 'informatif', Kore: 'tegas', Fenrir: 'mudah bersemangat', Leda: 'muda', Orus: 'tegas', Aoede: 'santai',
  Callirrhoe: 'santai', Autonoe: 'cerah', Enceladus: 'berdesah', Iapetus: 'jernih', Umbriel: 'santai', Algieba: 'halus', Despina: 'halus', Erinome: 'jernih',
  Algenib: 'serak', Rasalgethi: 'informatif', Laomedeia: 'riang', Achernar: 'lembut', Alnilam: 'tegas', Schedar: 'datar', Gacrux: 'matang', Pulcherrima: 'lugas',
  Achird: 'ramah', Zubenelgenubi: 'santai', Vindemiatrix: 'lembut', Sadachbia: 'lincah', Sadaltager: 'berpengetahuan', Sulafat: 'hangat'
};

const tk = (nama, peran, jenis, tampilan, ingin, cela, lembut, gaya, suara, extra = {}) =>
  ({ nama, peran, jenis, tampilan, watak: { ingin, cela, lembut }, gaya_bicara: gaya, suara, aktif: true, ...extra });

export const NADA_LAMA = 'Lucu receh, penasaran, lalu hangat. Provokatif positif: kejanggalan memancing prasangka, twist membuat penonton malu sendiri karena sudah berprasangka. Aman untuk remaja dan dewasa muda.';
export const NADA_BARU = 'Lucu receh, penasaran, lalu hangat. Satu kejanggalan kecil membuat warga menebak yang jelek; jawabannya sederhana dan manusiawi, membuat penonton bilang "oh iya, bener juga ya". Aman untuk remaja dan dewasa muda.';
export function kitabBawaan() {
  return {
    dunia: 'Kos Tanggal Tua: rumah kos dua lantai di Gang Kenanga, kampung kota di Indonesia. Gangnya sempit, tetangganya saling kenal, gosip menyebar lebih cepat dari sinyal. Setiap cerita berangkat dari satu kejanggalan kecil sehari-hari yang memancing rasa penasaran, lalu dibuka dengan twist yang manusiawi.',
    gang: 'Gang Kenanga: jalan semen selebar satu motor, jemuran di pagar, pos ronda di mulut gang, warung Bu Tagih di pojok, laundry dan konter pulsa berhadapan, musala kecil di ujung.',
    nada: NADA_BARU,
    pagar: 'Tanpa SARA, politik, tragedi nyata atau berita duka, body shaming, kata kasar, darah, konten seksual, mengolok profesi atau orang sungguhan. Tidak memakai tokoh atau visual dari karya lain (Marvel, anime, film, game).',
    kata_terlarang: 'anjing, bangsat, goblok, tolol, bego, kafir',
    narator: 'pak_rt',
    tokoh: {
      pak_rt: tk('Pak RT', 'narator', 'kucing', 'kucing oranye belang gemuk, wajah judes, mata setengah terpejam', 'semua penghuni aman dan rukun', 'gengsi, pura-pura tidak peduli', 'diam-diam menunggui siapa pun yang sedih', 'pencerita yang hangat seperti teman, sedikit sinis, suka membuka cerita dengan pertanyaan', 'Achird'),
      dodo: tk('Dodo', 'utama', 'manusia', 'pemuda awal 20-an, rambut hitam acak-acakan, hoodie kuning mustard dengan tali, celana jins biru, sepatu kets gelap', 'bertahan sampai gajian tanpa kelihatan susah', 'gampang panik dan cepat berprasangka', 'setia kawan, paling dulu menolong', 'santai dan gaul, cepat, suka bilang "Lah?" dan "Gawat!"', 'Puck', { pakaian: 'celana', tali: true }),
      tata: tk('Tata', 'utama', 'manusia', 'perempuan muda berhijab tosca, kacamata bulat, jaket krem di atas kaus putih, celana panjang gelap', 'semua hal bisa dijelaskan dengan logika', 'terlalu yakin dengan analisisnya sendiri', 'peduli diam-diam, mencatat ulang tahun semua orang', 'tenang, jelas, sedikit sarkas, suka bilang "Coba pikir."', 'Leda', { pakaian: 'celana' }),
      bu_tagih: tk('Bu Tagih', 'utama', 'manusia', 'ibu kos paruh baya, rol rambut pink, baju terusan ungu bermotif bunga, buku catatan kecil', 'kos penuh dan semua bayar tepat waktu', 'galak dan suka menyimpulkan cepat', 'menyimpan makanan untuk penghuni yang telat gajian', 'lantang, suka memanggil "Nak!" dan menyebut tanggal', 'Kore', { pakaian: 'rok' }),
      pak_irit: tk('Pak Irit', 'utama', 'manusia', 'bapak paruh baya berkumis tebal, rambut abu-abu, kaos putih, sarung kotak-kotak', 'hidup hemat yang sempurna', 'pelit sampai merepotkan orang', 'diam-diam menabung untuk masa depan anaknya', 'pelan, penuh petuah hemat yang ngawur, suka bilang "Ini investasi."', 'Gacrux', { pakaian: 'rok' }),
      mbah_kapan: tk('Mbah Kapan', 'figuran', 'manusia', 'nenek berambut putih disanggul, kebaya, kacamata kecil', 'cucunya bahagia', 'selalu bertanya "Kapan?"', 'membawa kerupuk dari kampung untuk semua', 'lembut, pelan, mengulang pertanyaan', 'Vindemiatrix', { pakaian: 'rok' }),
      pipit: tk('Pipit', 'figuran', 'manusia', 'anak perempuan 8 tahun, rambut dikuncir dua, kaus cerah, rok pendek', 'tahu semua rahasia orang dewasa', 'kepo dan ceplas-ceplos', 'polos, membela yang lemah', 'ceria, banyak bertanya "Kenapa?"', 'Laomedeia', { pakaian: 'rok' }),
      bu_sigap: tk('Bu Sigap', 'figuran', 'manusia', 'ibu berceleme, rambut digelung, daster batik', 'semua beres sebelum orang lain sadar', 'tidak sabaran', 'selalu membawa rantang untuk yang lapar', 'cepat dan sigap', 'Pulcherrima', { pakaian: 'rok' }),
      bang_ojol: tk('Bang Ojol', 'figuran', 'manusia', 'pengemudi ojek daring, jaket hijau, helm di tangan, masker di dagu', 'order lancar dan bintang lima', 'tahu terlalu banyak alamat orang', 'mengantar barang yang tertinggal tanpa diminta', 'santai, ramah, suka bilang "Siap, Kak."', 'Zubenelgenubi', { pakaian: 'celana' }),
      pak_hansip: tk('Pak Hansip', 'figuran', 'manusia', 'bapak berseragam hansip hijau tua, topi, senter besar', 'gang aman', 'terlalu serius pada hal kecil', 'mengantar penghuni pulang malam', 'berwibawa yang dibuat-buat', 'Algenib', { pakaian: 'celana' }),
      mbak_laundry: tk('Mbak Laundry', 'figuran', 'manusia', 'perempuan muda berkuncir, celemek biru, membawa keranjang baju', 'semua baju kembali ke pemilik yang benar', 'hafal isi lemari semua orang', 'menjahitkan kancing yang lepas tanpa bayar', 'ramah dan cepat, suka gosip ringan', 'Callirrhoe', { pakaian: 'rok' }),
      koh_konter: tk('Koh Konter', 'figuran', 'manusia', 'bapak berkacamata, kaos polo, kalkulator di saku', 'semua pulsa lunas', 'perhitungan', 'memberi utang pulsa saat darurat', 'cepat, menghitung sambil bicara', 'Sadaltager', { pakaian: 'celana' }),
      tamu_1: tk('Tamu 1', 'tamu', 'manusia', '', '', '', '', '', 'Sulafat', { aktif: false, pakaian: 'celana' }),
      tamu_2: tk('Tamu 2', 'tamu', 'manusia', '', '', '', '', '', 'Charon', { aktif: false, pakaian: 'rok' }),
      tamu_3: tk('Tamu 3', 'tamu', 'manusia', '', '', '', '', '', 'Despina', { aktif: false, pakaian: 'celana' })
    },
    warga: 'Warga latar tanpa nama (2–3 orang) boleh muncul diam di belakang untuk keramaian, tanpa dialog.',
    lokasi: {
      gerbang: lk('Gerbang kos', 'gerbang besi kos dua lantai, papan nama kecil, dua motor terparkir'),
      teras: lk('Teras kos', 'teras keramik dengan bangku kayu, jemuran kecil, galon di pojok'),
      kamar: lk('Kamar Dodo', 'kamar kos sempit, kasur di lantai, rak mi instan, kipas angin'),
      dapur: lk('Dapur bersama', 'dapur kos, kulkas penuh label nama, kompor dua tungku, rak piring'),
      kamarmandi: lk('Kamar mandi', 'kamar mandi kos berkeramik biru, ember, gayung, bak air'),
      jemuran: lk('Jemuran atap', 'atap kos dengan tali jemuran penuh baju, pemandangan genteng kampung'),
      warung: lk('Warung Bu Tagih', 'warung kecil di pojok gang, toples kerupuk, termos, bangku panjang'),
      minimarket: lk('Minimarket', 'depan minimarket dengan parkiran motor kecil, lampu terang'),
      pos_ronda: lk('Pos ronda', 'pos ronda kayu di mulut gang, kentongan, papan jadwal ronda tanpa tulisan terbaca'),
      laundry: lk('Laundry', 'laundry kiloan kecil, tumpukan plastik baju, mesin cuci, timbangan'),
      konter: lk('Konter pulsa', 'konter pulsa sempit, etalase kaca berisi HP bekas, poster tanpa tulisan terbaca'),
      musala: lk('Musala', 'teras musala kecil berlantai keramik hijau, rak sandal, beduk kecil'),
      rumah_bu_tagih: lk('Rumah Bu Tagih', 'ruang tamu sederhana, kursi rotan, foto keluarga di dinding, toples kue')
    },
    benda: Object.fromEntries([
      ['amplop', 'amplop cokelat tertutup'], ['koper', 'koper kecil beroda'], ['gelas_kopi', 'gelas kopi plastik dengan sedotan'], ['motor', 'motor bebek merah tampak samping'],
      ['hp', 'HP dengan layar menyala tanpa tulisan terbaca'], ['nota', 'nota belanja panjang tanpa tulisan terbaca'], ['rantang', 'rantang susun tiga'], ['galon', 'galon air biru'],
      ['mi_instan', 'bungkus mi instan polos tanpa merek'], ['kunci', 'serenceng kunci dengan gantungan'], ['payung', 'payung lipat terbuka'], ['kantong_plastik', 'kantong plastik hitam berisi sesuatu'],
      ['dompet', 'dompet tipis terbuka kosong'], ['kalkulator', 'kalkulator kecil'], ['buku_tata', 'buku catatan kecil bersampul tosca'], ['kerupuk', 'toples kerupuk'],
      ['sandal', 'sepasang sandal jepit'], ['kardus', 'kardus paket berselotip'], ['bakso', 'dua mangkuk bakso berasap'], ['surat', 'surat beramplop putih dengan perangko']
    ].map(([id, isi]) => [id, { nama: id.replace(/_/g, ' '), isi }])),
    volume: [
      { id: 'v1', no: 1, judul: 'Tanggal Tua', isi: 'keresahan uang dan hidup hemat anak kos' },
      { id: 'v2', no: 2, judul: 'Rahasia Tetangga', isi: 'kejanggalan kecil di rumah tetangga yang memancing gosip, dibuka dengan alasan yang menyentuh', aktif: true }
    ],
    palet: JSON.parse(JSON.stringify(PALET))
  };
}
function lk(nama, isi) { return { nama, isi }; }

/* jenis aset dan isi paketnya */
export const WAJAH = [
  ['biasa', 'wajah biasa, mulut tertutup tersenyum tipis (boleh sama dengan pose A)'],
  ['setengah', 'mulut setengah terbuka seperti sedang mengucap "e"'],
  ['lebar', 'mulut terbuka lebar seperti sedang mengucap "a"'],
  ['merem', 'kedua mata terpejam rileks, mulut tertutup'],
  ['kaget', 'kaget: mata membulat lebar, alis naik, mulut terbuka bulat'],
  ['curiga', 'curiga: mata menyipit, satu alis naik, mulut miring'],
  ['senang', 'senang: tersenyum lebar memperlihatkan gigi, mata melengkung bahagia']
];
export const KIT_KUCING = [
  ['duduk', 'duduk menghadap depan, seluruh badan, ekor melingkar (pose utama)'],
  ['jalan', 'berjalan ke kanan tampak samping, seluruh badan, satu kaki depan terangkat'],
  ['santai', 'duduk, wajah santai mata setengah terpejam'],
  ['sinis', 'duduk, wajah sinis melirik ke samping'],
  ['kaget', 'duduk, kaget, bulu sedikit berdiri, mata bulat']
];
export const WAKTU = { siang: 'siang hari yang cerah', malam: 'malam hari diterangi satu lampu jalan dan lampu jendela kuning' };

export const GAYA_GAMBAR = 'gaya kartun 2D bersih seperti stiker komik: garis tepi tebal rata berwarna cokelat tua keunguan #3C252D (bukan hitam), warna rata dengan satu nada bayangan lembut, proporsi chibi semi (kepala besar), ekspresi jelas';
export const GAYA_LATAR = 'clean hand-drawn 2D cartoon background, medium-weight consistent outlines in dark brown-purple #3C252D, flat cel shading with one soft shadow tone, soft gradient only in the sky and around light sources, simple shapes, low clutter, at most three focal objects';
export const LARANGAN_LATAR = 'people, characters, animals, readable text, letters, watermark, logo, photorealism, 3D render, heavy texture, paper grain, sepia or brown-dominant color grading, fisheye, tilted camera, thick black outlines, neon or oversaturated colors, crowded details';

/* kriteria juri Gemini untuk ide dan paket */
export const KRITERIA_IDE = {
  paham_3_detik: 'judul + teks frame pertama langsung dipahami dalam 3 detik tanpa penjelasan apa pun',
  relatable: 'penonton langsung merasa "ini aku banget" atau kenal orang seperti itu',
  jawaban_manusiawi: 'jawaban sebenarnya sederhana, masuk akal, dan dekat dengan hidup sehari-hari (bukan kebetulan, bukan teknologi, bukan aturan aneh, bukan twist di atas twist)',
  oh_iya: 'jawaban memberi momen "oh iya, bener juga ya" yang dibawa pulang penonton, lucu atau menyentuh',
  adil: 'petunjuknya bisa dilihat penonton sebelum jawaban dibuka, jadi jawaban terasa adil, bukan disulap',
  keterkaitan_tren: 'bila memakai tren: jembatan perilaku jelas dan cerita tetap jalan tanpa tren (tanpa tren beri nilai 10)',
  komentar: 'pertanyaan penutup membuat penonton ingin menceritakan pengalamannya sendiri'
};
export const KRITERIA_PAKET = {
  hook: 'detik 0–3 (teks frame pertama ≤ 6 kata, kalimat pertama ≤ 8 kata, langsung pada kejanggalan)',
  eskalasi: 'taruhan naik di setiap beat (3–4 beat)',
  twist: 'tiga lapis twist, lapis terakhir sering haru',
  relatable: 'situasi dan dialog terasa nyata untuk penonton Indonesia 18–34',
  provokatif_positif: 'memancing prasangka lalu membalikkannya dengan manusiawi',
  keterkaitan_tren: 'bila ada tren: jembatan perilaku jelas, cerita tetap jalan tanpa tren',
  visual: 'tiap adegan punya aksi yang bisa digambar dari aset yang ada, variasi lokasi dan shot, sisipan benda maksimal 2 dan hanya di momen petunjuk atau kejutan',
  suara: 'arahan gaya tiap baris pas dengan suasana adegan',
  porsi_narator: 'narator menuturkan 80–90% kata, tokoh lain hanya menyela dengan kalimat pendek yang paling kuat, maksimal 1 suara selain narator',
  komentar: 'pertanyaan penutup memancing komentar panjang',
  aman: 'tidak menyentuh SARA, politik, tragedi, atau karya orang lain'
};
export const NILAI_MIN = 8;
/* juri naskah v1.2: tiga penonton manusia yang menggulir sekali, bukan kritikus */
export const PENONTON = [
  { nama: 'Raka', siapa: 'mahasiswa 21 tahun, anak kos, menonton sambil rebahan jam 11 malam, jempolnya siap menggulir begitu bosan atau bingung, paham bahasa gaul' },
  { nama: 'Sinta', siapa: 'pekerja muda 26 tahun, menonton di angkot sepulang kerja dengan perhatian setengah, mengandalkan teks di layar, tidak mau berpikir keras' },
  { nama: 'Bu Rina', siapa: 'ibu muda 31 tahun, menonton sambil menidurkan anak, suka cerita hangat, tidak paham istilah gaul atau internet, cepat pergi kalau ceritanya ribet' }
];

/* format episode: dipilih di awal; ide, naskah, juri, durasi, ukuran video, dan teks unggah ikut menyesuaikan */
export const FORMAT = {
  shorts: { id: 'shorts', nama: 'Shorts 9:16', ikon: '📱', ukuran: '9:16', target: [90, 150], merah: 170, batas: 180, adegan: [8, 12], adeganMin: 6, adeganMaks: 16, durAdegan: '6–14 detik',
    jenis: 'Shorts animasi vertikal', platform: 'YouTube Shorts, Instagram Reels, TikTok, Facebook Reels', durTeks: '90–150 detik' },
  panjang: { id: 'panjang', nama: 'Video panjang 16:9', ikon: '🖥️', ukuran: '16:9', target: [240, 480], merah: 600, batas: null, adegan: [18, 36], adeganMin: 12, adeganMaks: 48, durAdegan: '8–20 detik', bab: [4, 6],
    jenis: 'video animasi horizontal (YouTube biasa)', platform: 'YouTube (video biasa) dan Facebook', durTeks: '4–8 menit' }
};
export const KRITERIA_IDE_PANJANG = Object.assign({}, KRITERIA_IDE, { napas_panjang: 'cerita cukup kaya untuk 4–8 menit: ada lapisan petunjuk dan subplot kecil, bukan Shorts yang dipanjangkan' });
export const KRITERIA_PAKET_PANJANG = Object.assign({}, KRITERIA_PAKET, { hook: 'detik 0–30: kalimat pertama ≤ 8 kata langsung pada kejanggalan, dan 30 detik pertama menjanjikan jawaban yang layak ditunggu', retensi: 'tiap bab ditutup pancingan ke bab berikut, tidak ada bagian yang bertele-tele' });

/* bank keresahan sehari-hari (sumber ide utama) */
export const BANK_KERESAHAN = [
  'saldo tinggal sedikit padahal gajian masih seminggu', 'tetangga tiba-tiba berubah kebiasaan', 'paket datang atas nama orang lain', 'ada yang selalu pulang larut tanpa penjelasan',
  'makanan di kulkas bersama hilang', 'suara aneh tiap malam dari kamar sebelah', 'orang yang biasanya pelit tiba-tiba royal', 'jemuran berisi baju yang tidak cocok dengan pemiliknya',
  'listrik token cepat habis', 'ditagih utang yang tidak merasa punya', 'tamu misterius datang ke kos', 'teman kos tiba-tiba rajin bangun subuh',
  'harga gorengan naik diam-diam', 'grup WhatsApp gang ramai menebak sesuatu', 'ada yang membeli dua porsi padahal tinggal sendiri', 'HP berdering tapi tidak pernah diangkat'
];
export const POLA_JUDUL = '[tokoh] [fakta], kok [kejanggalan]?';
export const CONTOH_JUDUL = ['Bu Tagih Tinggal Sendiri, Kok Beli Bakso Dua Porsi?', 'Pak Irit Paling Pelit, Kok Traktir Satu Gang?', 'Dodo Belum Gajian, Kok Pesan Ojol Tiap Malam?'];

/* jenis aksi tokoh yang bisa dirakit studio */
export const AKSI = {
  diam: 'berdiri, bernapas, berkedip', bicara: 'berdiri dan bicara (tangan tetap di samping badan)', jalan_masuk: 'berjalan masuk dari tepi layar', jalan_keluar: 'berjalan keluar layar',
  jalan_bersama: 'berjalan berdampingan (kamera ikut)', lompat: 'lompatan kecil kaget, dua tangan sedikit terbuka', tunjuk: 'menunjuk dengan satu tangan setinggi dada', angkat_tangan: 'kaget, dua tangan sedikit terbuka (tidak di atas kepala)', mengintip: 'condong mengintip'
};
export const SUASANA = { '': 'tanpa', kabut: 'kabut tipis', partikel: 'debu/kunang-kunang melayang', kedip: 'lampu berkedip', hujan: 'hujan', gelap: 'gelap remang (hanya bila cerita memintanya: mati lampu, adegan seram, mengendap-endap)' };
export const MUSIK = ['santai', 'lucu', 'tegang', 'misteri', 'haru'];
export const SFX = ['whoosh', 'ding', 'pop', 'dum', 'jangkrik', 'langkah', 'pintu', 'notif'];
export const SHOT = ['lebar', 'sedang', 'dekat'];

/* kode game per Short (v1.3), sama persis dengan daftar di game "Bertahan Sampai Gajian" (repo game-kos, js/kode.js).
   Kode tampil di kartu penutup video, komentar sematan, dan deskripsi. Pemain mengetiknya di menu 🔑 Kode Pak RT untuk
   mendapat Kartu Emas cerita itu dan satu kartu warga di Album Warga. cari = kata di judul episode untuk usulan otomatis. */
export const KODE_GAME = [
  { kode: 'AMPLOP', short: 'Bu Tagih dan kertas tanpa nama (Short 1)', emas: 'Pak RT Turun Tangan', warga: 'Bu Tagih', cari: /bu tagih|kertas tanpa nama|amplop/i },
  { kode: 'PARKIR', short: 'Parkir Dodo yang tidak ditagih', emas: 'Pak Parkir Muncul Tiba-tiba', warga: 'Pak Parkir', cari: /parkir/i },
  { kode: 'RAMAI', short: 'Konter tutup tiap Sabtu, gang malah ramai', emas: 'Layar Tancap Sabtu Malam', warga: 'Bang Konter', cari: /konter|layar|sabtu|ramai/i },
  { kode: 'KERUPUK', short: 'Mbah Kapan pasang tenda hajatan', emas: 'Kerupuk Mbah Kapan', warga: 'Mbah Kapan', cari: /mbah|kapan|tenda|hajatan/i },
  { kode: 'SENTER', short: 'Pak Hansip menyorot jalan kosong', emas: 'Senter Pak Hansip', warga: 'Pak Hansip', cari: /hansip|senter|ronda/i },
  { kode: 'GAJIAN', short: 'Dodo selalu bangkrut tanggal 23 (Short peluncuran game)', emas: 'Bisikan Bendahara Kos', warga: 'Bendahara Kos', cari: /bangkrut|tanggal 23|gajian|bendahara/i },
  { kode: 'PUTARBALIK', short: 'Salah jalan, warga yang dimarahi', emas: 'Jalan Satu Arah', warga: 'Pengendara Lawan Arah', cari: /lawan arah|salah jalan|satu arah|putar balik/i },
];
export const usulKode = judul => (KODE_GAME.slice(1).concat(KODE_GAME[0]).find(k => k.cari.test(String(judul || ''))) || {}).kode || ''; // AMPLOP dicek terakhir
