/* Contoh naskah lengkap (misteri, seri Kos Tanggal Tua) untuk mencoba alur rakit tanpa AI. */
const P = (no, shot, aksi, tokoh, dialog = [], extra = {}) => ({ no, shot, aksi, tokoh, dialog, keterangan: '', sfx: '', ...extra });
const t = (id, ekspresi, posisi) => ({ id, ekspresi, posisi });
const d = (oleh, teks, jenis = 'bicara') => ({ oleh, teks, jenis });
export const CONTOH_NASKAH = {
  format: 'naskah-episode', versi: 1, nomor: 1,
  judul: 'Kasus Rendang yang Menghilang', genre: 'misteri',
  hook_sampul: 'Siapa yang mencuri rendang dari kulkas yang digembok?',
  ringkasan: 'Rendang kiriman Bu Sigap hilang dari kulkas kos yang digembok. Ternyata Pak Irit memindahkannya ke termos nasi supaya hemat listrik, dan Pak RT tahu sejak awal.',
  alur: { tujuan: 'Dodo harus menemukan rendang sebelum subuh supaya tidak disuruh mengganti.', rintangan: 'Gembok utuh, semua punya alibi, dan remah kerupuk menjebak Dodo.', tenggat: 'Bu Tagih memberi waktu sampai subuh.', pembalikan: { hal: 6, isi: 'Jejak remah kerupuk mengarah ke kamar Dodo, semua berbalik mencurigainya.' }, solusi_palsu: { hal: 9, isi: 'Tata menuduh Bu Tagih karena hanya dia yang memegang kunci, tetapi kuncinya masih di sanggul.' }, kilas_depan_dari_hal: 7, bayar_kilas_depan: 'Halaman 2 memperlihatkan Dodo dituduh; halaman 11 membuktikan pelakunya Pak Irit lewat kunci cadangan dan termos.' },
  penilaian: { kriteria: { hook: 9, kilas_depan: 8, taruhan: 8, eskalasi: 8, pembalikan: 8, dialog: 9, payoff: 9, relatable: 9 }, halaman: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(hal => ({ hal, skor: 8, catatan: '' })), ditulis_ulang: ['Contoh bawaan.'] },
  figuran: [],
  solusi: { jawaban: 'Pak Irit memindahkan rendang ke termos nasi karena mengira kulkas boros listrik.', pelaku: 'pak_irit', cara: 'Membuka gembok dengan kunci cadangan di bawah keset, lalu menyimpan rendang di termos nasi dapur.', motif: 'Ingin mencabut kulkas supaya hemat listrik.' },
  petunjuk: [
    { hal: 4, panel: 2, isi: 'Keset dapur sedikit terangkat, ada kilatan kunci di bawahnya.' },
    { hal: 5, panel: 3, isi: 'Pak Irit membawa termos nasi besar dan tersenyum terlalu lebar.' },
    { hal: 6, panel: 1, isi: 'Steker kulkas tercabut dan lampu kulkas mati.' }
  ],
  pengalih: [{ hal: 6, isi: 'Ada remah kerupuk di depan kamar Dodo, seolah Dodo yang makan.', dibantah_hal: 11 }],
  halaman: [
    { no: 1, peran: 'sampul', lokasi: 'dapur kos malam hari', gambar: 'Kulkas kos yang digembok rantai berdiri di tengah dapur gelap, pintunya terbuka sedikit dan kosong; Dodo dan Tata mengintip dari balik pintu dapur dengan senter, Pak RT duduk tenang di atas kulkas.', tokoh: [t('dodo', 'tegang, mata membelalak', 'kiri'), t('tata', 'curiga, kacamata berkilat', 'tengah'), t('pak_rt', 'santai, mata setengah terpejam', 'kanan')] },
    { no: 2, peran: 'flash_forward', tata: '2-tumpuk', lokasi: 'lorong kos', hook_akhir: 'Kenapa semua orang menunjuk Dodo?', panel: [
      P(1, 'low-angle', 'Bu Tagih, Tata, dan Pak Irit menunjuk ke arah Dodo yang memegang mangkuk kosong.', [t('bu_tagih', 'marah besar', 'kiri'), t('pak_irit', 'pura-pura kaget', 'kanan')], [d('bu_tagih', 'DODO! Mana rendangnya?!', 'teriak')]),
      P(2, 'close-up', 'Wajah Dodo pucat berkeringat, mangkuk kosong di tangan.', [t('dodo', 'panik total, keringat bercucuran', 'tengah')], [d('dodo', 'Sumpah, bukan aku!')], { sfx: 'DEG!' })
    ] },
    { no: 3, peran: 'pembuka', tata: '3-atas-lebar', lokasi: 'dapur kos sore hari', hook_akhir: 'Rendangnya hilang, padahal gembok masih terkunci.', panel: [
      P(1, 'establishing', 'Dapur kos sore hari, Bu Tagih menggembok kulkas dengan rantai besar di depan Dodo dan Tata.', [t('bu_tagih', 'bangga', 'kiri'), t('dodo', 'ngiler', 'kanan')], [d('bu_tagih', 'Rendang Bu Sigap aman sampai besok!')], { keterangan: 'Sore itu, enam jam sebelumnya' }),
      P(2, 'medium', 'Dodo memeluk kulkas dengan penuh harap.', [t('dodo', 'memohon dramatis', 'tengah')], [d('dodo', 'Satu potong saja, Bu. Buat sahur batin.')]),
      P(3, 'close-up', 'Malam hari: pintu kulkas terbuka, rak kosong, gembok masih terkunci.', [t('tata', 'kaget', 'kanan')], [d('tata', 'Rendangnya hilang!', 'teriak')], { keterangan: 'Pukul 03.00', sfx: 'KREEK' })
    ] },
    { no: 4, peran: 'cerita', tata: '4-grid', lokasi: 'dapur kos dini hari', hook_akhir: 'Tata menemukan sesuatu di lantai.', panel: [
      P(1, 'medium', 'Tata memeriksa gembok dengan senter.', [t('tata', 'serius', 'tengah')], [d('tata', 'Gemboknya utuh. Tidak dirusak.')]),
      P(2, 'high-angle', 'Dapur dari atas; keset di depan kulkas sedikit terangkat.', [t('dodo', 'menguap', 'kiri')], [d('dodo', 'Mungkin rendangnya kabur sendiri?')]),
      P(3, 'close-up', 'Tata menatap Dodo datar.', [t('tata', 'datar, sarkas', 'tengah')], [d('tata', 'Coba pikir. Rendang tidak punya kaki.')]),
      P(4, 'extreme close-up', 'Tata berjongkok, jarinya menunjuk remah kerupuk di lantai.', [t('tata', 'fokus', 'kiri')], [d('tata', 'Ini apa?')])
    ] },
    { no: 5, peran: 'cerita', tata: '3-bawah-lebar', lokasi: 'lorong kos', hook_akhir: 'Semua punya alasan. Tapi siapa yang bohong?', panel: [
      P(1, 'medium', 'Bu Tagih muncul dengan buku tagihan.', [t('bu_tagih', 'curiga', 'tengah')], [d('bu_tagih', 'Saya tidur jam sembilan, Nak.')]),
      P(2, 'medium', 'Dodo mengangkat tangan.', [t('dodo', 'membela diri', 'tengah')], [d('dodo', 'Aku sibuk mimpi rendang!')]),
      P(3, 'wide', 'Pak Irit datang membawa termos nasi besar, senyumnya terlalu lebar.', [t('pak_irit', 'senyum mencurigakan', 'kanan'), t('tata', 'mengamati', 'kiri')], [d('tata', 'Bapak dari mana?'), d('pak_irit', 'Olahraga malam. Demi kesehatan.')])
    ] },
    { no: 6, peran: 'cerita', tata: '2-sisi', lokasi: 'dapur kos', hook_akhir: 'Remah kerupuk mengarah ke kamar Dodo...', panel: [
      P(1, 'close-up', 'Steker kulkas tergeletak di lantai, lampu kulkas mati.', [t('pak_rt', 'santai', 'kanan')], [d('pak_rt', 'Manusia memang lambat.', 'pikir')]),
      P(2, 'wide', 'Jejak remah kerupuk berderet menuju pintu kamar Dodo.', [t('bu_tagih', 'menyipit', 'kiri'), t('dodo', 'gugup', 'kanan')], [d('bu_tagih', 'Kerupuk siapa ini, Dodo?')])
    ] },
    { no: 7, peran: 'cerita', tata: '3-tumpuk', lokasi: 'depan kamar Dodo', hook_akhir: 'Bu Tagih memberi waktu sampai subuh.', panel: [
      P(1, 'medium', 'Bu Tagih menggedor pintu kamar Dodo.', [t('bu_tagih', 'murka', 'kiri')], [d('bu_tagih', 'Buka! Ini penggeledahan resmi!', 'teriak')], { sfx: 'DOK DOK' }),
      P(2, 'wide', 'Kamar Dodo berantakan, bungkus kerupuk di kasur.', [t('dodo', 'malu', 'kanan')], [d('dodo', 'Itu kerupuk lama! Kiriman Mbah!')]),
      P(3, 'close-up', 'Bu Tagih menunjuk jam dinding.', [t('bu_tagih', 'mengancam', 'tengah')], [d('bu_tagih', 'Sampai subuh. Atau kamu yang bayar.')])
    ] },
    { no: 8, peran: 'cerita', tata: '1-penuh', lokasi: 'teras kos menjelang subuh', hook_akhir: 'Lalu Tata melihat Pak RT turun dari termos.', panel: [
      P(1, 'wide', 'Dodo terduduk lesu di bangku teras, Tata berpikir keras, langit mulai biru, Pak RT tidur di atas termos nasi di meja.', [t('dodo', 'putus asa', 'kiri'), t('tata', 'berpikir keras', 'tengah'), t('pak_rt', 'tidur pulas', 'kanan')], [d('dodo', 'Tamat riwayatku, Ta.'), d('tata', 'Ada yang aneh sejak tadi...')])
    ] },
    { no: 9, peran: 'cerita', tata: '3-tumpuk', lokasi: 'teras kos', hook_akhir: 'Tata sudah tahu jawabannya.', panel: [
      P(1, 'medium', 'Tata menunjuk Bu Tagih yang memegang buku tagihan.', [t('tata', 'yakin, menuduh', 'kiri'), t('bu_tagih', 'kaget', 'kanan')], [d('tata', 'Yang pegang kunci gembok cuma Ibu!'), d('bu_tagih', 'Kuncinya masih di sanggul saya!', 'teriak')]),
      P(2, 'close-up', 'Bu Tagih menarik kunci gembok dari sanggulnya; Dodo melongo.', [t('bu_tagih', 'menang', 'kiri'), t('dodo', 'melongo', 'kanan')], [d('dodo', 'Jadi... bukan Ibu juga?')]),
      P(3, 'close-up', 'Pak RT mengendus tutup termos nasi; di belakangnya mata Tata di balik kacamata berkilat.', [t('pak_rt', 'mengendus, puas', 'kanan'), t('tata', 'menyadari, mata berkilat', 'kiri')], [d('tata', 'Tunggu. Termos itu...'), d('pak_rt', 'Wangi rendang.', 'pikir')])
    ] },
    { no: 10, peran: 'ajak', tata: '4-atas-lebar', lokasi: 'dapur kos', hook_akhir: 'Geser untuk jawabannya!', ajak_komentar: 'Siapa pelakunya? Tulis tebakanmu di komentar sebelum geser!', panel: [
      P(1, 'wide', 'Tata berdiri di depan para tersangka yang berjajar di dapur: Bu Tagih, Dodo, Pak Irit.', [t('tata', 'yakin, menunjuk', 'kiri'), t('bu_tagih', 'tegas', 'tengah'), t('dodo', 'tegang', 'tengah'), t('pak_irit', 'bersiul', 'kanan')], [d('tata', 'Pelakunya ada di antara kalian.')]),
      P(2, 'close-up', 'Keset yang terangkat.', [], []),
      P(3, 'close-up', 'Termos nasi besar.', [], []),
      P(4, 'close-up', 'Steker kulkas yang tercabut.', [], [])
    ] },
    { no: 11, peran: 'penutup', tata: '3-atas-lebar', lokasi: 'dapur kos', panel: [
      P(1, 'medium', 'Tata membuka termos nasi, rendang mengepul di dalamnya; Pak Irit kaget.', [t('tata', 'yakin', 'kiri'), t('pak_irit', 'tertangkap basah', 'kanan')], [d('tata', 'Kunci cadangan di bawah keset. Termos ini.'), d('pak_irit', 'Kulkas itu boros listrik, Nak!')]),
      P(2, 'medium', 'Bu Tagih memelototi Pak Irit.', [t('bu_tagih', 'murka', 'kiri'), t('pak_irit', 'menciut', 'kanan')], [d('bu_tagih', 'Jadi Bapak yang cabut kulkasnya?!', 'teriak')]),
      P(3, 'close-up', 'Pak RT menjilat bibir di samping termos, rendang tinggal separuh.', [t('pak_rt', 'puas, sinis', 'tengah')], [d('pak_rt', 'Biaya jasa penjagaan.', 'pikir')])
    ] }
  ],
  teaser_berikutnya: 'Minggu depan: siapa yang diam-diam memakai kuota Wi-Fi kos sampai habis?',
  caption: 'Kulkas digembok, rendang tetap hilang. Petunjuknya ada di setiap halaman. Kamu bisa menebak sebelum Tata?',
  komentar_sematan: 'Tebakanmu siapa? Jawabannya di slide 11, jangan intip dulu ya',
  hashtag: ['#kostanggaltua', '#komikindonesia', '#komikmisteri', '#anakkos', '#tanggaltua', '#ceritapakrt']
};
