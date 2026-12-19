/* Studio Episode · data tetap: genre, tata panel, shot, Kitab bawaan Kos Tanggal Tua, templat seri Bebas.
   Semua prompt dibangun dari data ini, jadi ubah aturan di sini, bukan di kode prompt. */

export const VERSI = '1.1.0';
export const W = 1080, H = 1350;           // carousel IG 4:5
export const HAL_AI = 11;                  // halaman 1–11 digambar Gemini, halaman 12 (ajakan) dibuat dasbor
export const MAKS_KATA_DIALOG = 10, MAKS_BALON_PANEL = 2, MAKS_KATA_KET = 8, MAKS_KATA_HOOK = 12;

/* peran tiap halaman (1–11 dari AI, 12 dari dasbor) */
export const PERAN = {
  1: { id: 'sampul', nama: 'Sampul', panel: [0, 0] },
  2: { id: 'flash_forward', nama: 'Kilas depan (pemancing)', panel: [1, 3] },
  3: { id: 'pembuka', nama: 'Pembuka', panel: [2, 4] },
  4: { id: 'cerita', nama: 'Cerita', panel: [1, 4] }, 5: { id: 'cerita', nama: 'Cerita', panel: [1, 4] },
  6: { id: 'cerita', nama: 'Cerita', panel: [1, 4] }, 7: { id: 'cerita', nama: 'Cerita', panel: [1, 4] },
  8: { id: 'cerita', nama: 'Cerita', panel: [1, 4] }, 9: { id: 'cerita', nama: 'Cerita', panel: [1, 4] },
  10: { id: 'ajak', nama: 'Ajak pembaca', panel: [1, 4] },
  11: { id: 'penutup', nama: 'Pengungkapan / punchline', panel: [2, 4] },
  12: { id: 'cta', nama: 'Ajakan (dibuat dasbor)', panel: [0, 0] }
};

/* tata panel: kotak dinormalisasi [x, y, w, h] dalam halaman, urutan = urutan baca (kiri ke kanan, atas ke bawah) */
const M = 0.035, G = 0.022, L = 1 - 2 * M;
const kol = (n, y, h) => Array.from({ length: n }, (_, i) => [M + i * (L - G * (n - 1)) / n + i * G, y, (L - G * (n - 1)) / n, h]);
const baris = (n, y0 = M, tinggi = L) => { const h = (tinggi - G * (n - 1)) / n; return Array.from({ length: n }, (_, i) => [M, y0 + i * (h + G), L, h]); };
const tA = 0.47, tB = L - tA - G;
export const TATA = {
  '1-penuh': { n: 1, nama: '1 panel penuh (splash)', kotak: [[M, M, L, L]], gemini: 'satu panel besar memenuhi seluruh halaman (splash page)' },
  '2-tumpuk': { n: 2, nama: '2 panel bertumpuk', kotak: baris(2), gemini: 'dua panel lebar bertumpuk: panel 1 di setengah atas, panel 2 di setengah bawah' },
  '2-sisi': { n: 2, nama: '2 panel berdampingan', kotak: kol(2, M, L), gemini: 'dua panel tinggi berdampingan: panel 1 di kiri, panel 2 di kanan' },
  '3-atas-lebar': { n: 3, nama: '1 lebar atas + 2 bawah', kotak: [[M, M, L, tA], ...kol(2, M + tA + G, tB)], gemini: 'tiga panel: panel 1 lebar di bagian atas (hampir setengah halaman), panel 2 (kiri) dan panel 3 (kanan) berdampingan di bagian bawah' },
  '3-bawah-lebar': { n: 3, nama: '2 atas + 1 lebar bawah', kotak: [...kol(2, M, tB), [M, M + tB + G, L, tA]], gemini: 'tiga panel: panel 1 (kiri) dan panel 2 (kanan) berdampingan di bagian atas, panel 3 lebar di bagian bawah (hampir setengah halaman)' },
  '3-tumpuk': { n: 3, nama: '3 panel bertumpuk', kotak: baris(3), gemini: 'tiga panel lebar bertumpuk dari atas ke bawah dengan tinggi sama' },
  '4-grid': { n: 4, nama: '4 panel kisi 2×2', kotak: [...kol(2, M, (L - G) / 2), ...kol(2, M + (L - G) / 2 + G, (L - G) / 2)], gemini: 'empat panel kisi 2×2 sama besar: panel 1 kiri atas, panel 2 kanan atas, panel 3 kiri bawah, panel 4 kanan bawah' },
  '4-atas-lebar': { n: 4, nama: '1 lebar atas + 3 bawah', kotak: [[M, M, L, 0.44], ...kol(3, M + 0.44 + G, L - 0.44 - G)], gemini: 'empat panel: panel 1 lebar di bagian atas, panel 2, 3, dan 4 berjajar kecil di bagian bawah dari kiri ke kanan' },
  '4-bawah-lebar': { n: 4, nama: '3 atas + 1 lebar bawah', kotak: [...kol(3, M, L - 0.44 - G), [M, M + L - 0.44, L, 0.44]], gemini: 'empat panel: panel 1, 2, dan 3 berjajar kecil di bagian atas dari kiri ke kanan, panel 4 lebar di bagian bawah' }
};
export const TATA_AWAL = { 1: '1-penuh', 2: '2-tumpuk', 3: '3-atas-lebar', 4: '4-grid' };

export const SHOT = {
  'establishing': 'sangat lebar, memperlihatkan seluruh tempat',
  'wide': 'lebar, seluruh badan tokoh dan latarnya',
  'medium': 'setengah badan',
  'close-up': 'wajah dekat, ekspresi jelas',
  'extreme close-up': 'sangat dekat pada mata atau benda penting',
  'over-the-shoulder': 'dari balik bahu satu tokoh',
  'low-angle': 'dari bawah, tokoh terlihat besar atau mengancam',
  'high-angle': 'dari atas, tokoh terlihat kecil',
  'pov': 'sudut pandang mata tokoh',
  'silhouette': 'siluet gelap berlatar terang'
};
export const JENIS_BALON = ['bicara', 'teriak', 'bisik', 'pikir'];
export const POSISI = ['kiri', 'tengah', 'kanan'];

/* ================= Genre ================= */
const umumBetah = [
  'Halaman 2 menampilkan momen paling mengejutkan dari halaman 7–9 TANPA konteks, supaya pembaca penasaran bagaimana bisa sampai ke situ.',
  'Panel terakhir tiap halaman 2–10 berakhir dengan pertanyaan, kejutan, atau aksi yang terpotong (hook_akhir), dan jawabannya baru muncul di panel pertama halaman berikutnya.',
  'Halaman pembuka langsung masuk ke situasi, tanpa perkenalan panjang. Masalah sudah terasa paling lambat panel ke-2 halaman 3.',
  'Taruhan naik terus: tiap dua halaman ada hal yang memburuk, waktu menipis, atau rahasia baru.',
  'Selipkan momen lucu atau manis kecil tiap 2–3 halaman supaya tidak tegang terus.',
  'Variasikan shot: minimal 5 jenis shot berbeda dalam satu episode, close-up untuk emosi, wide untuk tempat, dan satu halaman 1 panel (splash) untuk momen terbesar.',
  'Dialog pendek dan hidup seperti chat, bukan pidato. Satu balon maksimal 10 kata. Lebih baik ekspresi dan aksi yang bercerita daripada dialog yang menjelaskan.'
];
export const GENRE = {
  misteri: {
    nama: 'Misteri', ikon: '🔎',
    ciri: 'Kasus kecil sehari-hari yang terasa besar (barang hilang, pesan misterius, kejadian aneh), diselidiki seperti detektif. Petunjuk adil: pembaca yang teliti BISA menebak sebelum pengungkapan.',
    judul: 'Format judul "Kasus ...", misalnya "Kasus Rendang yang Menghilang".',
    hook: 'Pertanyaan siapa, kenapa, atau bagaimana yang mustahil diabaikan, misalnya "Siapa yang mencuri rendang dari kulkas terkunci?"',
    flash: 'Momen tuduhan, penemuan mengejutkan, atau tokoh tertangkap basah, tanpa memperlihatkan pelakunya.',
    ajak: 'Siapa pelakunya? Tulis tebakanmu di komentar sebelum geser!',
    beat: {
      3: 'Pembuka: suasana normal sebentar, lalu kasus muncul di panel terakhir. Keterangan waktu di panel 1 (misalnya "6 jam sebelumnya").',
      4: 'Penyelidikan awal: kumpulkan fakta. PETUNJUK 1 tertanam di gambar atau dialog sepele, terlihat jelas tapi tidak ditekankan.',
      5: 'Para tersangka (2–3 orang) diperkenalkan, masing-masing punya alasan dan alibi. PETUNJUK 2 tertanam.',
      6: 'PEMBALIKAN: fakta baru membalik dugaan; pengalih membuat semua curiga ke orang yang salah. PETUNJUK 3 tersembunyi di latar atau ucapan yang terdengar biasa.',
      7: 'Komplikasi: kejadian kedua atau tuduhan, taruhan naik (waktu menipis, ancaman malu, hukuman).',
      8: 'Jalan buntu: semua bukti bertabrakan, tokoh utama hampir menyerah. Selipkan satu momen lucu.',
      9: 'SOLUSI PALSU: tokoh menuduh atau menyimpulkan jawaban yang tampak benar, lalu gugur oleh satu fakta. Panel terakhir: momen "aha" tokoh pemecah kasus (close-up mata atau wajah), TANPA menyebut jawabannya.',
      10: 'Tebak pelakunya: semua tersangka berjajar, rangkum petunjuk secara singkat lewat gambar, ajak pembaca menebak di komentar sebelum geser.',
      11: 'Pengungkapan: jelaskan memakai petunjuk 1–3 (sebutkan halamannya lewat gambar ulang singkat), pelaku bereaksi, motifnya ternyata lucu atau menyentuh, panel terakhir punchline atau reaksi penutup.'
    },
    wajib: ['Minimal 3 petunjuk; minimal 2 di antaranya ditanam di halaman 4–6, semua sebelum halaman 9.', 'Minimal 1 pengalih (red herring) yang dibantah sebelum atau saat pengungkapan.', 'Pelaku harus sudah tampil di gambar sebelum halaman 10. Tidak boleh pelaku dadakan.', 'Pengungkapan di halaman 11 harus memakai petunjuk yang sudah ditanam, bukan informasi baru.']
  },
  komedi: {
    nama: 'Komedi', ikon: '😂',
    ciri: 'Masalah kecil yang relatable meledak jadi kekacauan absurd lewat salah paham dan eskalasi. Lucu receh khas tongkrongan Indonesia, bukan lucu sopan.',
    judul: 'Judul yang terdengar seperti judul berita lebay atau film aksi, misalnya "Operasi Rahasia Mie Instan Terakhir".',
    hook: 'Premis absurd berbentuk pertanyaan, misalnya "Kenapa Dodo pakai helm di kamar mandi?"',
    flash: 'Momen paling kacau dan absurd di puncak cerita.',
    ajak: 'Kalau kamu jadi dia, ngaku atau kabur? Jawab di komentar sebelum geser!',
    beat: {
      3: 'Situasi sehari-hari yang relatable dan rencana tokoh yang terdengar masuk akal.',
      4: 'Rencana dijalankan, kesalahan kecil pertama (pola tiga, kejadian 1).',
      5: 'Salah paham dimulai, kesalahan kedua (pola tiga, kejadian 2).',
      6: 'PEMBALIKAN: rencana berbalik arah secara absurd; tokoh lain ikut terseret dan menambah masalah.',
      7: 'Kejadian ketiga yang melenceng jauh, taruhan sosial naik (malu besar mengancam).',
      8: 'Titik paling kacau, sebaiknya halaman 1 panel (splash).',
      9: 'SOLUSI PALSU: usaha terakhir menutupi semuanya tampak berhasil, lalu gagal total di panel terakhir.',
      10: 'Ajak pembaca memilih: apa yang harus dilakukan tokoh sekarang (pilihan A atau B), lalu geser.',
      11: 'Punchline tak terduga dan callback ke lelucon halaman 3 atau 4, reaksi penutup yang lucu.'
    },
    wajib: ['Pakai minimal 3 teknik: salah paham yang makin parah, eskalasi absurd, reaksi lebay, pola tiga, logika ngawur yang diyakini sepenuh hati, callback.', 'Lelucon tidak pernah dijelaskan. Punchline di halaman 11 tidak boleh tertebak dari halaman 2.']
  },
  romansa: {
    nama: 'Romansa', ikon: '💗',
    ciri: 'Perasaan yang belum terucap, salah paham manis, dan momen kecil yang bikin senyum sendiri. Tingkat konten "Manis": paling jauh pegangan tangan atau pelukan singkat.',
    judul: 'Judul puitis pendek dengan benda atau tempat, misalnya "Payung Kedua di Halte Hujan".',
    hook: 'Pertanyaan tentang perasaan atau rahasia, misalnya "Kenapa dia selalu duduk di kursi yang sama?"',
    flash: 'Momen paling berdebar (hampir mengaku, tatapan, atau salah paham besar).',
    ajak: 'Kalau kamu jadi dia, berani bilang duluan nggak? Jawab di komentar sebelum geser!',
    beat: {
      3: 'Situasi yang mempertemukan dua tokoh, dengan kejadian kecil yang lucu.',
      4: 'Gesekan atau kecanggungan; salah satu menyembunyikan sesuatu.',
      5: 'Momen kecil kedekatan (benda kecil, kebiasaan, perhatian diam-diam).',
      6: 'PEMBALIKAN: salah paham atau penghalang membalik keadaan (saingan, pesan terbaca salah, jarak).',
      7: 'Taruhan emosional naik: akan pergi, akan terlambat, atau rahasia hampir terbongkar.',
      8: 'Jarak dan galau, sebaiknya dengan latar yang memperkuat suasana.',
      9: 'SOLUSI PALSU: keputusan berani (lari, menulis, mencari) tampak berhasil, lalu terlambat atau salah alamat di panel terakhir.',
      10: 'Ajak pembaca menebak atau memilih: berhasil atau tidak, bilang atau diam.',
      11: 'Momen manis yang dibayar lunas, lalu twist ringan yang lucu di panel terakhir.'
    },
    wajib: ['Tunjukkan perasaan lewat tindakan dan benda, bukan dialog yang menjelaskan.', 'Tanpa konten seksual dan tanpa pakaian terbuka.']
  },
  horor: {
    nama: 'Horor ringan', ikon: '👻',
    ciri: 'Seram yang bikin merinding tapi aman: suasana, bunyi, bayangan, dan jumpscare, lalu ada penjelasan logis atau lucu. Tanpa darah dan tanpa hantu yang benar-benar menakutkan anak-anak.',
    judul: 'Judul seperti legenda urban, misalnya "Ketukan Pukul Tiga di Kamar Nomor Tujuh".',
    hook: 'Pertanyaan seram, misalnya "Siapa yang mengetuk pintu kamar kosong tiap jam tiga pagi?"',
    flash: 'Jumpscare atau momen paling seram, dengan wajah ketakutan tokoh.',
    ajak: 'Menurut kamu itu apa sebenarnya? Tebak di komentar sebelum geser!',
    beat: {
      3: 'Suasana normal di malam hari, lalu kabar seram atau aturan aneh.',
      4: 'Tanda pertama: bunyi, bau, benda berpindah, bayangan.',
      5: 'Tokoh ragu lalu mencoba menyelidiki; tanda yang tampak biasa ternyata penting (petunjuk penjelasan logis).',
      6: 'PEMBALIKAN: tanda kedua yang lebih dekat membuktikan dugaan awal salah; teror makin nyata.',
      7: 'Jumpscare, sebaiknya halaman 1 panel (splash) dengan sudut kamera dramatis.',
      8: 'Panik dan kabur dengan cara yang lucu; muncul petunjuk bahwa ada penjelasan masuk akal.',
      9: 'SOLUSI PALSU: tokoh yakin sudah tahu sumbernya, ternyata keliru; panel terakhir menuju konfrontasi sebenarnya.',
      10: 'Ajak pembaca menebak sumbernya sebelum geser.',
      11: 'Kebenaran terungkap (logis dan lucu), lalu panel terakhir memberi sedikit rasa seram lagi.'
    },
    wajib: ['Seram lewat suasana, bukan darah. Penjelasan logis harus bisa ditebak dari petunjuk di halaman 5 atau 8.']
  },
  slice: {
    nama: 'Slice of life', ikon: '☕',
    ciri: 'Masalah keseharian yang sangat dekat dengan pembaca (uang, kerja, kuliah, keluarga, tetangga), diselesaikan dengan hangat dan lucu. Pembaca harus bergumam "ini aku banget".',
    judul: 'Judul sederhana dan akrab, misalnya "Hari Gajian yang Terlambat".',
    hook: 'Pertanyaan yang relatable, misalnya "Pernah dompet kosong padahal baru tanggal 10?"',
    flash: 'Momen paling menegangkan atau paling memalukan dalam masalah itu.',
    ajak: 'Pernah ngalamin juga? Cerita di komentar sebelum geser!',
    beat: {
      3: 'Rutinitas, lalu masalah kecil yang relatable muncul.',
      4: 'Upaya pertama mengatasinya.',
      5: 'Hambatan yang membuat upaya gagal.',
      6: 'PEMBALIKAN: sudut pandang baru dari tokoh lain membalik cara melihat masalahnya.',
      7: 'Tantangan lebih besar atau tenggat waktu.',
      8: 'Momen jeda yang hangat atau reflektif (tetap bergambar kuat, minim kata).',
      9: 'SOLUSI PALSU: usaha akhir yang kreatif tampak beres, lalu muncul hambatan terakhir di panel terakhir.',
      10: 'Ajak pembaca berbagi pengalaman serupa.',
      11: 'Penyelesaian yang hangat dan punchline kecil.'
    },
    wajib: ['Detail keseharian harus spesifik dan nyata (harga, kebiasaan, benda), bukan umum.']
  },
  petualangan: {
    nama: 'Petualangan', ikon: '🧭',
    ciri: 'Perjalanan ke tempat khas dengan rintangan, teka-teki, dan penemuan. Latar dan landmark menjadi bintang cerita.',
    judul: 'Judul ekspedisi, misalnya "Misi Peta Tua di Kota Lama".',
    hook: 'Pertanyaan tentang tujuan atau rahasia tempat, misalnya "Apa yang tersembunyi di balik pintu kecil di menara itu?"',
    flash: 'Momen paling berbahaya atau paling megah di tempat tujuan.',
    ajak: 'Jalan mana yang benar menurut kamu? Jawab di komentar sebelum geser!',
    beat: {
      3: 'Ajakan atau tujuan muncul (peta, pesan, tantangan).',
      4: 'Berangkat, rintangan pertama.',
      5: 'Tiba di tempat khas latar; tunjukkan landmark dengan shot lebar.',
      6: 'PEMBALIKAN: teka-teki atau rintangan kedua ternyata menyesatkan; satu petunjuk penting tertanam.',
      7: 'Kehilangan sesuatu atau terpisah dari kelompok.',
      8: 'Rintangan terbesar, sebaiknya splash.',
      9: 'SOLUSI PALSU: jalan pintas yang tampak benar ternyata jebakan; panel terakhir akal cerdik memakai petunjuk halaman 6 dimulai.',
      10: 'Ajak pembaca memilih jalan atau menebak jawaban teka-teki.',
      11: 'Sampai tujuan, hadiah atau temuan yang tak terduga dan lucu.'
    },
    wajib: ['Pakai detail nyata latar (bangunan, makanan, cuaca, kebiasaan setempat).']
  },
  aksi: {
    nama: 'Aksi', ikon: '⚡',
    ciri: 'Kejar-kejaran, adu cepat, dan rencana nekat dengan energi tinggi, tetap aman untuk keluarga: tanpa darah, tanpa senjata sungguhan.',
    judul: 'Judul tegas dan cepat, misalnya "Adu Cepat Menuju Promo Tengah Malam".',
    hook: 'Pertanyaan berpacu waktu, misalnya "Bisakah mereka sampai sebelum pukul 00.00?"',
    flash: 'Momen aksi paling dramatis di puncak.',
    ajak: 'Siapa yang menang menurut kamu? Tebak di komentar sebelum geser!',
    beat: {
      3: 'Ancaman atau tantangan muncul dengan batas waktu jelas.',
      4: 'Aksi pertama (kejar, lari, rebut).',
      5: 'Menyusun rencana nekat.',
      6: 'PEMBALIKAN: rencana gagal sebagian, lawan ternyata selangkah di depan.',
      7: 'Lawan lebih kuat atau waktu menipis.',
      8: 'Puncak aksi, sebaiknya splash dengan sudut kamera dinamis.',
      9: 'SOLUSI PALSU: kemenangan semu, lalu lawan bangkit di panel terakhir; tokoh di titik terendah.',
      10: 'Ajak pembaca menebak hasil akhirnya.',
      11: 'Kemenangan dan twist lucu di panel terakhir.'
    },
    wajib: ['Garis gerak dan sudut kamera dinamis. Tanpa darah, tanpa senjata sungguhan, tanpa aksi berbahaya yang mudah ditiru.']
  }
};
export const ATURAN_BETAH = umumBetah;

/* ================= Kitab bawaan ================= */
const tk = (nama, peran, tampilan, sifat, gaya_bicara, kebiasaan, hubungan, bicara = true) => ({ nama, peran, tampilan, sifat, gaya_bicara, kebiasaan, hubungan, bicara, aktif: true });
export function kitabKtt() {
  return {
    premis: 'Kos Tanggal Tua: penghuni kos dan pemiliknya berjuang bertahan sampai gajian. Masalah kecil sehari-hari (uang, makanan, listrik, tetangga, kerja, kuliah) selalu berubah jadi kasus besar yang konyol. Pak RT, kucing oranye penjaga kos, selalu ada di sekitar dan diam-diam tahu segalanya.',
    nada: 'Lucu receh dan hangat khas anak kos Indonesia, cepat, penuh ekspresi lebay. Aman untuk remaja dan dewasa muda.',
    gaya_visual: 'ilustrasi kartun 2D, garis tepi tegas cokelat tua, warna cerah hangat, arsiran lembut, ekspresi wajah besar dan lucu, latar detail khas Indonesia (keramik, galon, jemuran, motor, warung). Tingkat detail garis, arsiran, dan proporsi wajah sama persis dengan gambar acuan, bukan gaya vektor datar.',
    latar_tetap: 'Kos Tanggal Tua: rumah kos dua lantai di gang kampung kota Indonesia, lorong berlantai keramik dengan deretan pintu kamar kayu, dapur bersama dengan kulkas penuh label nama, teras dengan jemuran dan bangku kayu, galon di ujung lorong.',
    pagar: 'Tanpa body shaming, SARA, politik, kata kasar, darah, konten seksual, mengolok profesi atau orang sungguhan, tragedi dan berita duka, serta adegan berbahaya yang bisa ditiru.',
    kata_terlarang: 'anjing, bangsat, goblok, tolol, bego',
    tokoh: {
      dodo: tk('Dodo', 'utama', 'pemuda awal 20-an, rambut hitam acak-acakan, hoodie kuning mustard, celana jins biru, sandal', 'panik-an, banyak akal tapi rencana hematnya selalu gagal, setia kawan', 'santai dan gaul, cepat, gampang panik, suka bilang "Lah?" dan "Gawat!"', 'menyimpan mi instan di tempat-tempat aneh', 'sahabat Tata; selalu kalah debat dengan Bu Tagih; anak Pak Irit'),
      tata: tk('Tata', 'utama', 'perempuan muda berhijab hijau tosca, kacamata bulat, jaket krem di atas kaus putih, celana panjang', 'rapi, logis, teliti sampai recehan, pemecah kasus yang tajam', 'tenang, jelas, sedikit sarkas, suka bilang "Coba pikir."', 'mencatat semua pengeluaran di buku kecil', 'sahabat Dodo; sering menyelamatkannya; dihormati Bu Tagih'),
      bu_tagih: tk('Bu Tagih', 'pendukung', 'ibu kos paruh baya, rol rambut pink, baju terusan ungu bermotif bunga, memegang buku catatan kecil', 'tegas, hafal semua tanggal jatuh tempo, galak tapi sayang penghuni', 'lantang, suka memanggil "Nak!" dan menyebut tanggal', 'muncul tepat di saat paling salah', 'pemilik kos; musuh bebuyutan Pak Irit soal hemat'),
      pak_irit: tk('Pak Irit', 'pendukung', 'bapak paruh baya berkumis tebal hitam, rambut abu-abu, kaos putih, sarung kotak-kotak cokelat', 'super hemat, selalu menawar, punya teori hemat yang aneh tapi diyakini', 'pelan, kalem, penuh petuah ngawur, suka bilang "Ini investasi."', 'mengoleksi kantong plastik dan karet gelang', 'ayah Dodo; sering datang ke kos'),
      pak_rt: tk('Pak RT', 'pendukung', 'kucing oranye belang gemuk berwajah judes, mata setengah terpejam', 'penjaga kos yang diam-diam tahu segalanya, sok berwibawa, penakut tapi gengsi', 'tidak berbicara bahasa manusia; hanya balon pikiran pendek yang sinis', 'mengintip dari balik galon, tidur di tempat paling penting', 'kucing kos; semua penghuni sayang padanya', false),
      bu_sigap: tk('Bu Sigap', 'tamu', 'ibu berceleme, rambut digelung, daster batik', 'cekatan, menyelesaikan masalah sebelum orang lain sadar', 'cepat dan sigap', 'membawa rantang ke mana-mana', 'ibu Dodo, istri Pak Irit'),
      pipit: tk('Pipit', 'tamu', 'anak perempuan 8 tahun, rambut dikuncir dua, kaus cerah', 'polos dan kepo, pertanyaannya menohok orang dewasa', 'polos dan ceria, banyak bertanya "Kenapa?"', 'merekam semua kejadian dengan HP mainan', 'adik Dodo'),
      mbah_kapan: tk('Mbah Kapan', 'tamu', 'nenek berambut putih disanggul, kebaya, kacamata kecil', 'penyayang tapi selalu bertanya "Kapan?"', 'lembut dan pelan, mengulang pertanyaan', 'membawa kerupuk dari kampung', 'nenek Dodo')
    }
  };
}
export function kitabBebas() {
  const kosong = i => ({ nama: 'Tokoh ' + i, peran: i <= 2 ? 'utama' : 'pendukung', tampilan: '', sifat: '', gaya_bicara: '', kebiasaan: '', hubungan: '', bicara: true, aktif: true });
  const tokoh = {}; for (let i = 1; i <= 6; i++) tokoh['tokoh' + i] = kosong(i);
  return {
    premis: '', nada: 'Lucu, hangat, cepat, dekat dengan keseharian pembaca Indonesia 18–34 tahun.',
    gaya_visual: 'ilustrasi kartun 2D gaya komik, garis tepi tegas, warna cerah, arsiran lembut, ekspresi wajah jelas dan lucu. Wajah, rambut, dan pakaian tiap tokoh sama persis dengan gambar acuan terlampir.',
    latar_tetap: '', pagar: 'Tanpa body shaming, SARA, politik, kata kasar, darah, konten seksual, mengolok orang sungguhan, tragedi dan berita duka, serta adegan berbahaya yang bisa ditiru.',
    kata_terlarang: '', tokoh
  };
}
export const CTA_KTT = { aktif: true, judul: 'EPISODE BERIKUTNYA', baris: ['🎮 Main game Kos Tanggal Tua gratis', 'kos.littlefindsbylia.my.id', '➕ Ikuti @littlefindsbylia biar nggak ketinggalan kasus berikutnya'] };
export const CTA_BEBAS = { aktif: false, judul: 'EPISODE BERIKUTNYA', baris: ['Simpan dan bagikan ke temanmu', 'Ikuti akun ini untuk episode berikutnya'] };
export const TEMA = { ktt: { warna: '#E9A137', gelap: '#2E1F28' }, bebas: { warna: '#489496', gelap: '#1F2A33' } };

/* ================= v1.1: alur wajib, editor kejam, riset viral, undian, kalender ================= */
export const ALUR_WAJIB = [
  'TUJUAN: tokoh utama menginginkan satu hal yang jelas sejak halaman 3.',
  'RINTANGAN: ada pihak atau keadaan yang menghalangi tujuan itu.',
  'TENGGAT: ada batas waktu yang terus disebut atau terlihat (jam, tanggal, kedatangan seseorang), supaya tegang.',
  'PEMBALIKAN di halaman 6: keadaan berbalik arah, dugaan awal ternyata salah.',
  'SOLUSI PALSU di halaman 9: jalan keluar yang tampak benar ternyata gagal, sebelum jawaban sebenarnya.',
  'BAYAR KILAS DEPAN: adegan halaman 2 benar-benar terjadi di halaman 7–9, dan halaman 11 menjawab pertanyaannya dengan cara yang tidak tertebak.'
];
export const KRITERIA_EDITOR = {
  hook: 'Hook sampul: bikin penasaran dalam 2 detik',
  kilas_depan: 'Kilas depan halaman 2: mengejutkan dan memaksa menggeser',
  taruhan: 'Tujuan, rintangan, dan tenggat terasa jelas dan penting',
  eskalasi: 'Setiap halaman memperburuk keadaan atau membuka hal baru',
  pembalikan: 'Pembalikan halaman 6 dan solusi palsu halaman 9 mengejutkan',
  dialog: 'Dialog hidup, pendek, khas tiap tokoh, tidak menjelaskan',
  payoff: 'Jawaban atau punchline halaman 11 adil, tak tertebak, membayar halaman 2',
  relatable: 'Relatable dan kekinian untuk pembaca 18–34 tahun, layak dibagikan'
};
export const SKOR_MIN = 8;
export const JENIS_KEJUTAN = ['pelaku tak terduga tetapi adil', 'salah paham besar yang makin parah', 'identitas atau peran tersembunyi', 'rencana jadi bumerang', 'ternyata niat baik di balik kekacauan', 'urutan waktu kejadian menipu', 'benda sepele ternyata kunci', 'korban ternyata dalang', 'dua masalah ternyata satu sumber', 'yang paling tahu justru anak kecil atau hewan', 'bukti palsu yang sengaja dibuat', 'tokoh paling polos ternyata paling licik'];
export const BANK_LATAR = ['kos dan sekitarnya', 'warung kopi atau angkringan', 'minimarket 24 jam', 'stasiun atau gerbong kereta', 'kampus', 'kantor atau ruang kerja bersama', 'pasar malam', 'resepsi pernikahan', 'mal saat diskon besar', 'perjalanan mudik', 'bengkel motor', 'kafe estetik', 'pantai atau tempat wisata', 'konser atau festival', 'bandara', 'salon atau barbershop', 'perpustakaan', 'pos ronda dan gang kampung', 'kota luar negeri dengan landmark terkenal'];
export const VIRAL_MAKS_HARI = 14;
/* kalender momen: tanggal tetap tiap tahun, berulang tiap bulan, dan tanggal perkiraan per tahun */
export const MOMEN_TAHUNAN = [[1, 1, 'Tahun baru'], [2, 14, 'Valentine'], [4, 21, 'Hari Kartini'], [5, 1, 'Hari Buruh'], [8, 17, 'HUT RI 17 Agustus'], [10, 28, 'Sumpah Pemuda'], [11, 11, 'Harbolnas 11.11'], [11, 25, 'Hari Guru'], [12, 12, 'Harbolnas 12.12'], [12, 22, 'Hari Ibu'], [12, 24, 'Libur Nataru mulai'], [12, 25, 'Natal'], [12, 31, 'Malam tahun baru']];
export const MOMEN_BULANAN = [[1, 'Gajian awal bulan'], [20, 'Mulai tanggal tua'], [25, 'Gajian tanggal 25']];
export const MOMEN_PERKIRAAN = [['2027-02-06', 'Imlek'], ['2027-02-08', 'Awal Ramadan (perkiraan)'], ['2027-03-03', 'Musim THR (perkiraan)'], ['2027-03-10', 'Lebaran (perkiraan)'], ['2027-05-16', 'Iduladha (perkiraan)'], ['2027-07-12', 'Tahun ajaran baru (perkiraan)'], ['2028-01-26', 'Imlek'], ['2028-01-28', 'Awal Ramadan (perkiraan)'], ['2028-02-20', 'Musim THR (perkiraan)'], ['2028-02-27', 'Lebaran (perkiraan)']];
