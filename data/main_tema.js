/* Pabrik Main · sumber tema Taman Main (batch 1).
   Ubah lewat Pabrik Main (main.html); berkas ini hanya titik awal. */
window.TM_SUMBER = {
  versi: 1,
  alamat: 'https://main.littlefindsbylia.my.id/',
  tautan: { instagram: 'https://instagram.com/littlefindsbylia', lynk: 'https://lynk.id/kap29' },
  tema: [
    {
      id: 'buah', nama: 'Buah & Sayur', rak: 'umum', warna: ['#E8574B', '#FFB36B'], ikon: 'apel', gratis: true, prefix: 'BUAH',
      beli: '', cetak: '',
      permainan: ['pasangan', 'bayangan', 'siapa', 'dengar', 'kelompok', 'puzzle', 'hitung', 'tangkap', 'balon'],
      kelompok: [
        { id: 'jenis', judul: 'Buah atau sayur?', ajak: 'Ini buah atau sayur? Masukkan ke keranjangnya!', pola: 'Tangkap {k}!',
          kategori: [{ id: 'buah', nama: 'Buah', ikon: 'apel' }, { id: 'sayur', nama: 'Sayur', ikon: 'wortel' }] },
        { id: 'warna', judul: 'Apa warnanya?', ajak: 'Lihat warnanya, lalu ketuk keranjang yang sama.', pola: 'Tangkap yang warnanya {k}!',
          kategori: [{ id: 'merah', nama: 'Merah', warna: 'merah' }, { id: 'kuning', nama: 'Kuning', warna: 'kuning' }, { id: 'hijau', nama: 'Hijau', warna: 'hijau' },
            { id: 'ungu', nama: 'Ungu', warna: 'ungu' }, { id: 'oranye', nama: 'Oranye', warna: 'oranye' }] }
      ],
      item: [
        { id: 'apel', nama: 'apel', img: 'apel', kel: { jenis: 'buah', warna: 'merah' }, petunjuk: 'Aku buah bulat berwarna merah. Rasaku manis dan renyah.' },
        { id: 'pisang', nama: 'pisang', img: 'pisang', kel: { jenis: 'buah', warna: 'kuning' }, petunjuk: 'Aku buah panjang berwarna kuning. Monyet sangat suka padaku.' },
        { id: 'semangka', nama: 'semangka', img: 'semangka', kel: { jenis: 'buah' }, petunjuk: 'Kulitku hijau, dalamku merah, dan bijiku hitam.' },
        { id: 'anggur', nama: 'anggur', img: 'anggur', kel: { jenis: 'buah', warna: 'ungu' }, petunjuk: 'Aku kecil-kecil, bergerombol, dan berwarna ungu.' },
        { id: 'jeruk', nama: 'jeruk', img: 'jeruk', kel: { jenis: 'buah', warna: 'oranye' }, petunjuk: 'Aku bulat dan oranye. Kulitku dikupas sebelum dimakan.' },
        { id: 'stroberi', nama: 'stroberi', img: 'stroberi', kel: { jenis: 'buah', warna: 'merah' }, petunjuk: 'Aku merah, kecil, dan punya bintik-bintik biji di kulitku.' },
        { id: 'nanas', nama: 'nanas', img: 'nanas', kel: { jenis: 'buah' }, petunjuk: 'Kulitku kasar dan di kepalaku ada daun runcing.' },
        { id: 'mangga', nama: 'mangga', img: 'mangga', kel: { jenis: 'buah' }, petunjuk: 'Aku buah manis yang bijinya besar dan pipih.' },
        { id: 'pir', nama: 'pir', img: 'pir', kel: { jenis: 'buah', warna: 'hijau' } },
        { id: 'ceri', nama: 'ceri', img: 'ceri', kel: { jenis: 'buah', warna: 'merah' } },
        { id: 'kiwi', nama: 'kiwi', img: 'kiwi', kel: { jenis: 'buah', warna: 'hijau' } },
        { id: 'alpukat', nama: 'alpukat', img: 'alpukat', kel: { jenis: 'buah', warna: 'hijau' }, petunjuk: 'Dagingku hijau lembut dan bijiku besar di tengah.' },
        { id: 'lemon', nama: 'lemon', img: 'lemon', kel: { jenis: 'buah', warna: 'kuning' }, petunjuk: 'Aku kuning dan rasaku sangat asam.' },
        { id: 'persik', nama: 'persik', img: 'persik', kel: { jenis: 'buah', warna: 'oranye' } },
        { id: 'melon', nama: 'melon', img: 'melon', kel: { jenis: 'buah', warna: 'hijau' } },
        { id: 'kelapa', nama: 'kelapa', img: 'kelapa', kel: { jenis: 'buah' }, petunjuk: 'Kulitku keras. Di dalamku ada air yang segar.' },
        { id: 'wortel', nama: 'wortel', img: 'wortel', kel: { jenis: 'sayur', warna: 'oranye' }, petunjuk: 'Aku sayur oranye yang panjang. Kelinci suka padaku.' },
        { id: 'tomat', nama: 'tomat', img: 'tomat', kel: { jenis: 'sayur', warna: 'merah' }, petunjuk: 'Aku merah dan bulat. Aku sering dibuat saus.' },
        { id: 'jagung', nama: 'jagung', img: 'jagung', kel: { jenis: 'sayur', warna: 'kuning' }, petunjuk: 'Bijiku kuning berbaris rapi dan dibungkus daun.' },
        { id: 'brokoli', nama: 'brokoli', img: 'brokoli', kel: { jenis: 'sayur', warna: 'hijau' }, petunjuk: 'Aku hijau dan bentukku seperti pohon kecil.' },
        { id: 'terong', nama: 'terong', img: 'terong', kel: { jenis: 'sayur', warna: 'ungu' }, petunjuk: 'Aku sayur panjang berwarna ungu mengilap.' },
        { id: 'cabai', nama: 'cabai', img: 'cabai', kel: { jenis: 'sayur', warna: 'merah' }, petunjuk: 'Aku kecil dan merah. Rasaku pedas sekali!' },
        { id: 'kentang', nama: 'kentang', img: 'kentang', kel: { jenis: 'sayur' }, petunjuk: 'Aku tumbuh di dalam tanah dan bisa dibuat kentang goreng.' },
        { id: 'timun', nama: 'timun', img: 'timun', kel: { jenis: 'sayur', warna: 'hijau' } },
        { id: 'paprika', nama: 'paprika', img: 'paprika', kel: { jenis: 'sayur', warna: 'hijau' } },
        { id: 'jamur', nama: 'jamur', img: 'jamur', kel: { jenis: 'sayur' }, petunjuk: 'Bentukku seperti payung kecil.' },
        { id: 'bawang_putih', nama: 'bawang putih', img: 'bawang_putih', kel: { jenis: 'sayur' } },
        { id: 'sawi', nama: 'sawi', img: 'sawi', kel: { jenis: 'sayur', warna: 'hijau' } }
      ]
    },
    {
      id: 'hewan', nama: 'Hewan', rak: 'umum', warna: ['#2E9E5B', '#9BE08F'], ikon: 'singa', gratis: false, prefix: 'HEWAN',
      beli: '', cetak: '',
      permainan: ['pasangan', 'bayangan', 'siapa', 'dengar', 'kelompok', 'puzzle', 'hitung', 'tangkap', 'balon'],
      kelompok: [
        { id: 'habitat', judul: 'Di mana aku tinggal?', ajak: 'Hewan ini tinggal di darat, di air, atau terbang di udara?', pola: 'Tangkap hewan {k}!',
          kategori: [{ id: 'darat', nama: 'Darat', ikon: 'pohon' }, { id: 'air', nama: 'Air', ikon: 'ikan' }, { id: 'udara', nama: 'Udara', ikon: 'awan' }] }
      ],
      item: [
        { id: 'kucing', nama: 'kucing', img: 'kucing', kel: { habitat: 'darat' }, petunjuk: 'Aku suka minum susu dan suaraku meong.' },
        { id: 'anjing', nama: 'anjing', img: 'anjing', kel: { habitat: 'darat' }, petunjuk: 'Aku setia menjaga rumah. Suaraku guk guk.' },
        { id: 'sapi', nama: 'sapi', img: 'sapi', kel: { habitat: 'darat' }, petunjuk: 'Aku memberi kita susu. Suaraku mooo.' },
        { id: 'kambing', nama: 'kambing', img: 'kambing', kel: { habitat: 'darat' }, petunjuk: 'Aku punya janggut dan suaraku mbeee.' },
        { id: 'domba', nama: 'domba', img: 'domba', kel: { habitat: 'darat' }, petunjuk: 'Buluku tebal dan lembut seperti kapas.' },
        { id: 'ayam', nama: 'ayam', img: 'ayam', kel: { habitat: 'darat' }, petunjuk: 'Aku bertelur. Suaraku petok petok.' },
        { id: 'bebek', nama: 'bebek', img: 'bebek', kel: { habitat: 'air' }, petunjuk: 'Aku suka berenang di kolam. Suaraku kwek kwek.' },
        { id: 'kuda', nama: 'kuda', img: 'kuda', kel: { habitat: 'darat' }, petunjuk: 'Aku bisa berlari kencang dan ditunggangi.' },
        { id: 'kelinci', nama: 'kelinci', img: 'kelinci', kel: { habitat: 'darat' }, petunjuk: 'Telingaku panjang dan aku suka wortel.' },
        { id: 'gajah', nama: 'gajah', img: 'gajah', kel: { habitat: 'darat' }, petunjuk: 'Badanku besar dan hidungku panjang sekali.' },
        { id: 'jerapah', nama: 'jerapah', img: 'jerapah', kel: { habitat: 'darat' }, petunjuk: 'Leherku paling panjang. Aku makan daun di pohon tinggi.' },
        { id: 'singa', nama: 'singa', img: 'singa', kel: { habitat: 'darat' }, petunjuk: 'Aku raja hutan dan rambutku lebat di leher.' },
        { id: 'harimau', nama: 'harimau', img: 'harimau', kel: { habitat: 'darat' }, petunjuk: 'Buluku oranye dengan garis-garis hitam.' },
        { id: 'monyet', nama: 'monyet', img: 'monyet', kel: { habitat: 'darat' }, petunjuk: 'Aku pandai memanjat pohon dan suka pisang.' },
        { id: 'zebra', nama: 'zebra', img: 'zebra', kel: { habitat: 'darat' }, petunjuk: 'Tubuhku belang hitam putih seperti kuda.' },
        { id: 'unta', nama: 'unta', img: 'unta', kel: { habitat: 'darat' }, petunjuk: 'Aku tinggal di gurun dan punya punuk di punggung.' },
        { id: 'beruang', nama: 'beruang', img: 'beruang', kel: { habitat: 'darat' }, petunjuk: 'Badanku besar berbulu dan aku suka madu.' },
        { id: 'panda', nama: 'panda', img: 'panda', kel: { habitat: 'darat' }, petunjuk: 'Aku hitam putih dan suka makan bambu.' },
        { id: 'kura_kura', nama: 'kura-kura', img: 'kura_kura', petunjuk: 'Aku berjalan pelan dan membawa rumah di punggungku.' },
        { id: 'buaya', nama: 'buaya', img: 'buaya', petunjuk: 'Mulutku besar dan gigiku tajam. Aku suka di sungai.' },
        { id: 'katak', nama: 'katak', img: 'katak', petunjuk: 'Aku hijau, suka melompat, dan suaraku kwak kwak.' },
        { id: 'ikan', nama: 'ikan', img: 'ikan', kel: { habitat: 'air' }, petunjuk: 'Aku berenang dengan sirip dan bernapas dengan insang.' },
        { id: 'paus', nama: 'paus', img: 'paus', kel: { habitat: 'air' }, petunjuk: 'Aku hewan terbesar di laut dan bisa menyemburkan air.' },
        { id: 'lumba_lumba', nama: 'lumba-lumba', img: 'lumba_lumba', kel: { habitat: 'air' }, petunjuk: 'Aku pintar dan suka melompat di laut.' },
        { id: 'gurita', nama: 'gurita', img: 'gurita', kel: { habitat: 'air' }, petunjuk: 'Aku punya delapan kaki di laut.' },
        { id: 'kepiting', nama: 'kepiting', img: 'kepiting', kel: { habitat: 'air' }, petunjuk: 'Aku berjalan menyamping dan punya capit.' },
        { id: 'burung', nama: 'burung', img: 'burung', kel: { habitat: 'udara' }, petunjuk: 'Aku punya sayap dan bisa bernyanyi cuit cuit.' },
        { id: 'burung_hantu', nama: 'burung hantu', img: 'burung_hantu', kel: { habitat: 'udara' }, petunjuk: 'Mataku besar dan aku bangun di malam hari.' },
        { id: 'elang', nama: 'elang', img: 'elang', kel: { habitat: 'udara' }, petunjuk: 'Aku terbang tinggi dan mataku sangat tajam.' },
        { id: 'kupu_kupu', nama: 'kupu-kupu', img: 'kupu_kupu', kel: { habitat: 'udara' }, petunjuk: 'Sayapku berwarna-warni dan aku suka bunga.' },
        { id: 'lebah', nama: 'lebah', img: 'lebah', kel: { habitat: 'udara' }, petunjuk: 'Aku membuat madu. Suaraku nguung.' },
        { id: 'kelelawar', nama: 'kelelawar', img: 'kelelawar', kel: { habitat: 'udara' } },
        { id: 'penguin', nama: 'penguin', img: 'penguin', petunjuk: 'Aku burung yang tidak bisa terbang, tapi pandai berenang di tempat dingin.' },
        { id: 'siput', nama: 'siput', img: 'siput', kel: { habitat: 'darat' } }
      ]
    },
    {
      id: 'kendaraan', nama: 'Kendaraan', rak: 'umum', warna: ['#2F6FD6', '#8CC4FF'], ikon: 'mobil', gratis: false, prefix: 'JALAN',
      beli: '', cetak: '',
      permainan: ['pasangan', 'bayangan', 'siapa', 'dengar', 'kelompok', 'puzzle', 'hitung', 'tangkap', 'balon'],
      kelompok: [
        { id: 'jalur', judul: 'Lewat mana aku?', ajak: 'Kendaraan ini berjalan di darat, di air, atau di udara?', pola: 'Tangkap kendaraan {k}!',
          kategori: [{ id: 'darat', nama: 'Darat', ikon: 'mobil' }, { id: 'air', nama: 'Air', ikon: 'kapal' }, { id: 'udara', nama: 'Udara', ikon: 'pesawat' }] }
      ],
      item: [
        { id: 'mobil', nama: 'mobil', img: 'mobil', kel: { jalur: 'darat' }, petunjuk: 'Aku punya empat roda dan membawa keluarga jalan-jalan.' },
        { id: 'bus', nama: 'bus', img: 'bus', kel: { jalur: 'darat' }, petunjuk: 'Aku panjang dan bisa membawa banyak penumpang.' },
        { id: 'truk', nama: 'truk', img: 'truk', kel: { jalur: 'darat' }, petunjuk: 'Aku kuat mengangkut barang berat.' },
        { id: 'sepeda', nama: 'sepeda', img: 'sepeda', kel: { jalur: 'darat' }, petunjuk: 'Aku punya dua roda dan dikayuh dengan kaki.' },
        { id: 'motor', nama: 'motor', img: 'motor', kel: { jalur: 'darat' }, petunjuk: 'Aku beroda dua dan memakai bensin. Jangan lupa pakai helm!' },
        { id: 'kereta', nama: 'kereta api', img: 'kereta', kel: { jalur: 'darat' }, petunjuk: 'Aku berjalan di atas rel. Bunyiku tut tut.' },
        { id: 'angkot', nama: 'angkot', img: 'angkot', kel: { jalur: 'darat' }, petunjuk: 'Aku mobil kecil yang mengantar penumpang di kota.' },
        { id: 'ambulans', nama: 'ambulans', img: 'ambulans', kel: { jalur: 'darat' }, petunjuk: 'Aku membawa orang sakit ke rumah sakit. Bunyiku nguing nguing.' },
        { id: 'pemadam', nama: 'mobil pemadam', img: 'pemadam', kel: { jalur: 'darat' }, petunjuk: 'Aku merah dan membawa air untuk memadamkan api.' },
        { id: 'mobil_polisi', nama: 'mobil polisi', img: 'mobil_polisi', kel: { jalur: 'darat' }, petunjuk: 'Aku dipakai polisi untuk menjaga keamanan.' },
        { id: 'taksi', nama: 'taksi', img: 'taksi', kel: { jalur: 'darat' } },
        { id: 'traktor', nama: 'traktor', img: 'traktor', kel: { jalur: 'darat' }, petunjuk: 'Aku membantu petani membajak sawah.' },
        { id: 'skuter', nama: 'skuter', img: 'skuter', kel: { jalur: 'darat' } },
        { id: 'kapal', nama: 'kapal', img: 'kapal', kel: { jalur: 'air' }, petunjuk: 'Aku besar dan berlayar di laut membawa banyak orang.' },
        { id: 'perahu_layar', nama: 'perahu layar', img: 'perahu_layar', kel: { jalur: 'air' }, petunjuk: 'Aku bergerak karena angin meniup layarku.' },
        { id: 'speedboat', nama: 'speedboat', img: 'speedboat', kel: { jalur: 'air' } },
        { id: 'kano', nama: 'kano', img: 'kano', kel: { jalur: 'air' }, petunjuk: 'Aku perahu kecil yang didayung.' },
        { id: 'pesawat', nama: 'pesawat', img: 'pesawat', kel: { jalur: 'udara' }, petunjuk: 'Aku terbang tinggi di atas awan membawa penumpang.' },
        { id: 'helikopter', nama: 'helikopter', img: 'helikopter', kel: { jalur: 'udara' }, petunjuk: 'Baling-balingku di atas dan berputar cepat.' },
        { id: 'roket', nama: 'roket', img: 'roket', kel: { jalur: 'udara' }, petunjuk: 'Aku meluncur ke luar angkasa.' },
        { id: 'parasut', nama: 'parasut', img: 'parasut', kel: { jalur: 'udara' } },
        { id: 'kereta_gantung', nama: 'kereta gantung', img: 'kereta_gantung', kel: { jalur: 'udara' } }
      ]
    },
    {
      id: 'profesi', nama: 'Profesi', rak: 'umum', warna: ['#E08A1E', '#FFD27A'], ikon: 'dokter', gratis: false, prefix: 'KERJA',
      beli: '', cetak: '',
      permainan: ['pasangan', 'bayangan', 'siapa', 'dengar', 'kelompok', 'puzzle'],
      opsi: { grup: { pasangan: 'orang', bayangan: 'orang', siapa: 'orang', dengar: 'orang', puzzle: 'orang', kelompok: 'alat' } },
      kelompok: [
        { id: 'pemilik', judul: 'Alat ini milik siapa?', ajak: 'Lihat alatnya. Siapa yang memakainya?',
          kategori: [
            { id: 'dokter', nama: 'Dokter', ikon: 'dokter' }, { id: 'guru', nama: 'Guru', ikon: 'guru' }, { id: 'polisi', nama: 'Polisi', ikon: 'polisi' },
            { id: 'petani', nama: 'Petani', ikon: 'petani' }, { id: 'koki', nama: 'Koki', ikon: 'koki' }, { id: 'pemadam_kebakaran', nama: 'Pemadam', ikon: 'pemadam_kebakaran' },
            { id: 'montir', nama: 'Montir', ikon: 'montir' }, { id: 'pilot_p', nama: 'Pilot', ikon: 'pilot_p' }, { id: 'astronot', nama: 'Astronot', ikon: 'astronot' },
            { id: 'ilmuwan', nama: 'Ilmuwan', ikon: 'ilmuwan' }, { id: 'tukang', nama: 'Tukang', ikon: 'tukang' }, { id: 'pelukis', nama: 'Pelukis', ikon: 'pelukis' },
            { id: 'penyanyi', nama: 'Penyanyi', ikon: 'penyanyi' }, { id: 'hakim', nama: 'Hakim', ikon: 'hakim' }, { id: 'pegawai', nama: 'Pegawai kantor', ikon: 'pegawai' },
            { id: 'programmer', nama: 'Programmer', ikon: 'programmer' }] }
      ],
      item: [
        { id: 'dokter', nama: 'dokter', img: 'dokter', grup: 'orang', petunjuk: 'Aku memeriksa orang sakit dan memberi obat.' },
        { id: 'guru', nama: 'guru', img: 'guru', grup: 'orang', petunjuk: 'Aku mengajar murid di sekolah.' },
        { id: 'polisi', nama: 'polisi', img: 'polisi', grup: 'orang', petunjuk: 'Aku menjaga keamanan dan mengatur lalu lintas.' },
        { id: 'petani', nama: 'petani', img: 'petani', grup: 'orang', petunjuk: 'Aku menanam padi dan sayur di sawah.' },
        { id: 'koki', nama: 'koki', img: 'koki', grup: 'orang', petunjuk: 'Aku memasak makanan yang lezat.' },
        { id: 'pemadam_kebakaran', nama: 'pemadam kebakaran', img: 'pemadam_kebakaran', grup: 'orang', petunjuk: 'Aku berani memadamkan api.' },
        { id: 'montir', nama: 'montir', img: 'montir', grup: 'orang', petunjuk: 'Aku memperbaiki mobil dan motor yang rusak.' },
        { id: 'pilot_p', nama: 'pilot', img: 'pilot_p', grup: 'orang', petunjuk: 'Aku menerbangkan pesawat.' },
        { id: 'astronot', nama: 'astronot', img: 'astronot', grup: 'orang', petunjuk: 'Aku pergi ke luar angkasa dengan roket.' },
        { id: 'ilmuwan', nama: 'ilmuwan', img: 'ilmuwan', grup: 'orang', petunjuk: 'Aku meneliti dan membuat percobaan di laboratorium.' },
        { id: 'tukang', nama: 'tukang bangunan', img: 'tukang', grup: 'orang', petunjuk: 'Aku membangun rumah dan gedung.' },
        { id: 'pelukis', nama: 'pelukis', img: 'pelukis', grup: 'orang', petunjuk: 'Aku membuat gambar indah dengan kuas dan cat.' },
        { id: 'penyanyi', nama: 'penyanyi', img: 'penyanyi', grup: 'orang', petunjuk: 'Aku bernyanyi di atas panggung.' },
        { id: 'hakim', nama: 'hakim', img: 'hakim', grup: 'orang', petunjuk: 'Aku memutuskan perkara di pengadilan dengan adil.' },
        { id: 'pegawai', nama: 'pegawai kantor', img: 'pegawai', grup: 'orang', petunjuk: 'Aku bekerja di kantor dengan membawa tas kerja.' },
        { id: 'programmer', nama: 'programmer', img: 'programmer', grup: 'orang', petunjuk: 'Aku membuat aplikasi dan permainan di komputer.' },
        { id: 'stetoskop', nama: 'stetoskop', img: 'stetoskop', grup: 'alat', kel: { pemilik: 'dokter' } },
        { id: 'buku', nama: 'buku', img: 'buku', grup: 'alat', kel: { pemilik: 'guru' } },
        { id: 'lampu_polisi', nama: 'lampu sirene', img: 'lampu_polisi', grup: 'alat', kel: { pemilik: 'polisi' } },
        { id: 'padi', nama: 'padi', img: 'padi', grup: 'alat', kel: { pemilik: 'petani' } },
        { id: 'wajan', nama: 'wajan', img: 'wajan', grup: 'alat', kel: { pemilik: 'koki' } },
        { id: 'pemadam_api', nama: 'alat pemadam api', img: 'pemadam_api', grup: 'alat', kel: { pemilik: 'pemadam_kebakaran' } },
        { id: 'kunci_pas', nama: 'kunci pas', img: 'kunci_pas', grup: 'alat', kel: { pemilik: 'montir' } },
        { id: 'pesawat', nama: 'pesawat', img: 'pesawat', grup: 'alat', kel: { pemilik: 'pilot_p' } },
        { id: 'roket', nama: 'roket', img: 'roket', grup: 'alat', kel: { pemilik: 'astronot' } },
        { id: 'mikroskop', nama: 'mikroskop', img: 'mikroskop', grup: 'alat', kel: { pemilik: 'ilmuwan' } },
        { id: 'palu', nama: 'palu', img: 'palu', grup: 'alat', kel: { pemilik: 'tukang' } },
        { id: 'palet', nama: 'palet cat', img: 'palet', grup: 'alat', kel: { pemilik: 'pelukis' } },
        { id: 'mikrofon', nama: 'mikrofon', img: 'mikrofon', grup: 'alat', kel: { pemilik: 'penyanyi' } },
        { id: 'timbangan', nama: 'timbangan keadilan', img: 'timbangan', grup: 'alat', kel: { pemilik: 'hakim' } },
        { id: 'tas_kerja', nama: 'tas kerja', img: 'tas_kerja', grup: 'alat', kel: { pemilik: 'pegawai' } },
        { id: 'laptop', nama: 'laptop', img: 'laptop', grup: 'alat', kel: { pemilik: 'programmer' } }
      ]
    },
    {
      id: 'warna_bentuk', nama: 'Warna & Bentuk', rak: 'umum', warna: ['#8E44C9', '#F29BD4'], ikon: 'aset/ikon-bentuk.svg', gratis: false, prefix: 'WARNA',
      beli: '', cetak: '',
      permainan: ['pasangan', 'bayangan', 'dengar', 'kelompok', 'puzzle', 'tangkap', 'balon'],
      kelompok: [
        { id: 'warna', judul: 'Apa warnanya?', ajak: 'Lihat warnanya, lalu ketuk keranjang yang sama.', pola: 'Tangkap yang warnanya {k}!',
          kategori: ['merah', 'kuning', 'hijau', 'biru', 'ungu', 'oranye'].map(w => ({ id: w, nama: w[0].toUpperCase() + w.slice(1), warna: w })) },
        { id: 'bentuk', judul: 'Apa bentuknya?', ajak: 'Lihat bentuknya, lalu ketuk keranjang yang sama.', pola: 'Tangkap bentuk {k}!',
          kategori: [['lingkaran', 'Lingkaran'], ['persegi', 'Persegi'], ['segitiga', 'Segitiga'], ['bintang', 'Bintang'], ['hati', 'Hati'], ['oval', 'Oval']]
            .map(([id, nama]) => ({ id, nama, gen: 'bentuk:' + id + ':#94A3B8' })) }
      ],
      item: (function () {
        const B = [['lingkaran', 'lingkaran'], ['persegi', 'persegi'], ['segitiga', 'segitiga'], ['bintang', 'bintang'], ['hati', 'hati'], ['oval', 'oval'],
          ['persegi_panjang', 'persegi panjang'], ['belah_ketupat', 'belah ketupat'], ['segi_lima', 'segi lima'], ['bulan_sabit', 'bulan sabit']];
        const W = ['merah', 'kuning', 'hijau', 'biru', 'ungu', 'oranye'];
        const out = [];
        B.forEach(([b, nb], i) => {
          [W[i % 6], W[(i + 2) % 6], W[(i + 4) % 6]].forEach(w => out.push({ id: b + '_' + w, nama: nb + ' ' + w, gen: 'bentuk:' + b + ':' + w, kel: { warna: w, bentuk: b } }));
        });
        return out;
      })()
    },
    {
      id: 'angka', nama: 'Angka 1–10', rak: 'umum', warna: ['#0E9AA7', '#7FE3D9'], ikon: 'aset/ikon-angka.svg', gratis: false, prefix: 'ANGKA',
      beli: '', cetak: '',
      permainan: ['dengar', 'pasangan', 'hitung', 'layangan', 'balon', 'puzzle'],
      opsi: { awalan: 'angka ', balon: 'urut', hitungObjek: ['apel', 'bebek', 'bintang', 'balon', 'kucing', 'mobil', 'pisang', 'ikan', 'kupu_kupu', 'kue'] },
      kelompok: [],
      item: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => ({ id: 'a' + n, nama: ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh'][n], gen: 'angka:' + n, alt: 'titik:' + n }))
    },
    {
      id: 'ktt_uang', nama: 'Belajar Uang', rak: 'ktt', warna: ['#C2702E', '#FFD08A'], ikon: 'aset/warga/pak_rt.webp', gratis: false, prefix: 'KOS',
      beli: '', cetak: '',
      permainan: ['warung', 'kelompok', 'pasangan', 'siapa'],
      opsi: { grup: { warung: 'warung', kelompok: 'butuh', pasangan: 'warga', siapa: 'warga' } },
      kelompok: [
        { id: 'butuh', judul: 'Butuh atau ingin?', ajak: 'Barang ini harus ada, atau boleh nanti saja?',
          kategori: [{ id: 'butuh', nama: 'Butuh (harus ada)', ikon: 'rumah' }, { id: 'ingin', nama: 'Ingin (boleh nanti)', ikon: 'hadiah' }] }
      ],
      item: [
        { id: 'pak_rt', nama: 'Pak RT', img: 'aset/warga/pak_rt.webp', grup: 'warga', petunjuk: 'Aku kucing oranye penjaga kos. Aku tidak pernah bicara, tapi suka mengintip.' },
        { id: 'dodo', nama: 'Dodo', img: 'aset/warga/dodo.webp', grup: 'warga', petunjuk: 'Aku suka memakai hoodie kuning. Aku sering bilang, waduh!' },
        { id: 'tata', nama: 'Tata', img: 'aset/warga/tata.webp', grup: 'warga', petunjuk: 'Aku memakai kerudung hijau dan kacamata bulat. Aku pandai berhitung.' },
        { id: 'pipit', nama: 'Pipit', img: 'aset/warga/pipit.webp', grup: 'warga', petunjuk: 'Rambutku dikuncir dua. Aku adik Dodo dan suka bertanya.' },
        { id: 'bu_tagih', nama: 'Bu Tagih', img: 'aset/warga/bu_tagih.webp', grup: 'warga', petunjuk: 'Aku ibu kos. Rambutku pakai rol pink dan aku membawa buku tagihan.' },
        { id: 'mbah_kapan', nama: 'Mbah Kapan', img: 'aset/warga/mbah_kapan.webp', grup: 'warga', petunjuk: 'Aku nenek Dodo. Rambutku putih dan aku suka bertanya, kapan?' },
        { id: 'bu_sigap', nama: 'Bu Sigap', img: 'aset/warga/bu_sigap.webp', grup: 'warga', petunjuk: 'Aku ibu Dodo. Aku memakai celemek dan selalu siap membantu.' },
        { id: 'pak_irit', nama: 'Pak Irit', img: 'aset/warga/pak_irit.webp', grup: 'warga', petunjuk: 'Aku ayah Dodo. Kumisku tebal dan aku sangat hemat.' },
        { id: 'roti', nama: 'roti', img: 'roti', grup: 'warung', harga: 3000 },
        { id: 'susu', nama: 'susu', img: 'susu', grup: 'warung', harga: 5000 },
        { id: 'telur', nama: 'telur', img: 'telur', grup: 'warung', harga: 2000 },
        { id: 'permen', nama: 'permen', img: 'permen', grup: 'warung', harga: 500 },
        { id: 'es_krim', nama: 'es krim', img: 'es_krim', grup: 'warung', harga: 4000 },
        { id: 'teh', nama: 'teh', img: 'teh', grup: 'warung', harga: 2500 },
        { id: 'kue', nama: 'kue', img: 'kue', grup: 'warung', harga: 1500 },
        { id: 'pisang', nama: 'pisang', img: 'pisang', grup: 'warung', harga: 1000 },
        { id: 'apel', nama: 'apel', img: 'apel', grup: 'warung', harga: 3500 },
        { id: 'nasi', nama: 'nasi', img: 'nasi', grup: 'warung', harga: 6000 },
        { id: 'mi', nama: 'mi', img: 'mi', grup: 'warung', harga: 7000 },
        { id: 'kerupuk', nama: 'kerupuk', img: 'kerupuk', grup: 'warung', harga: 1000 },
        { id: 'donat', nama: 'donat', img: 'donat', grup: 'warung', harga: 4500 },
        { id: 'pensil', nama: 'pensil', img: 'pensil', grup: 'warung', harga: 2000 },
        { id: 'buku_tulis', nama: 'buku tulis', img: 'buku_tulis', grup: 'warung', harga: 8000 },
        { id: 'b_nasi', nama: 'nasi', img: 'nasi', grup: 'butuh', kel: { butuh: 'butuh' } },
        { id: 'b_air', nama: 'air bersih', img: 'air', grup: 'butuh', kel: { butuh: 'butuh' } },
        { id: 'b_sikat', nama: 'sikat gigi', img: 'sikat_gigi', grup: 'butuh', kel: { butuh: 'butuh' } },
        { id: 'b_sabun', nama: 'sabun', img: 'sabun', grup: 'butuh', kel: { butuh: 'butuh' } },
        { id: 'b_pensil', nama: 'pensil', img: 'pensil', grup: 'butuh', kel: { butuh: 'butuh' } },
        { id: 'b_buku', nama: 'buku tulis', img: 'buku_tulis', grup: 'butuh', kel: { butuh: 'butuh' } },
        { id: 'b_baju', nama: 'baju', img: 'kaos', grup: 'butuh', kel: { butuh: 'butuh' } },
        { id: 'b_sepatu', nama: 'sepatu sekolah', img: 'sepatu', grup: 'butuh', kel: { butuh: 'butuh' } },
        { id: 'b_obat', nama: 'obat saat sakit', img: 'obat', grup: 'butuh', kel: { butuh: 'butuh' } },
        { id: 'b_tas', nama: 'tas sekolah', img: 'tas_sekolah', grup: 'butuh', kel: { butuh: 'butuh' } },
        { id: 'i_boneka', nama: 'boneka', img: 'boneka_beruang', grup: 'butuh', kel: { butuh: 'ingin' } },
        { id: 'i_permen', nama: 'permen', img: 'permen', grup: 'butuh', kel: { butuh: 'ingin' } },
        { id: 'i_lolipop', nama: 'lolipop', img: 'lolipop', grup: 'butuh', kel: { butuh: 'ingin' } },
        { id: 'i_game', nama: 'mainan game', img: 'game', grup: 'butuh', kel: { butuh: 'ingin' } },
        { id: 'i_balon', nama: 'balon', img: 'balon', grup: 'butuh', kel: { butuh: 'ingin' } },
        { id: 'i_eskrim', nama: 'es krim', img: 'es_krim', grup: 'butuh', kel: { butuh: 'ingin' } },
        { id: 'i_robot', nama: 'robot mainan', img: 'robot', grup: 'butuh', kel: { butuh: 'ingin' } },
        { id: 'i_layangan', nama: 'layangan', img: 'layangan', grup: 'butuh', kel: { butuh: 'ingin' } },
        { id: 'i_yoyo', nama: 'yoyo', img: 'yoyo', grup: 'butuh', kel: { butuh: 'ingin' } },
        { id: 'i_donat', nama: 'donat', img: 'donat', grup: 'butuh', kel: { butuh: 'ingin' } }
      ]
    }
  ]
};

/* ---------- Gerbang 2 & 3 (batch 2) ---------- */
(function (S) {
  S.dunia = S.dunia || {
    2: { nama: 'Taman Petualangan', ket: 'Petualangan di luar rumah', warna: ['#2F8F4E', '#A7E38E'], ikon: 'tenda', prefix: 'JELAJAH', beli: '' },
    3: { nama: 'Rumah Pak RT', ket: 'Bermain di dalam rumah Pak RT', warna: ['#C0612B', '#FFC98A'], ikon: 'rumah_kebun', prefix: 'RUMAH', beli: '' }
  };
  S.tautan.induk = S.tautan.induk || '';
  const W = ['dodo', 'tata', 'pipit', 'bu_tagih', 'mbah_kapan', 'bu_sigap', 'pak_irit', 'pak_rt'];
  const NW = { dodo: 'Dodo', tata: 'Tata', pipit: 'Pipit', bu_tagih: 'Bu Tagih', mbah_kapan: 'Mbah Kapan', bu_sigap: 'Bu Sigap', pak_irit: 'Pak Irit', pak_rt: 'Pak RT' };
  const warga = () => W.map(id => ({ id: 'w_' + id, nama: NW[id], img: 'aset/warga/' + id + '.webp', grup: 'warga' }));
  const benda = (ids, extra) => ids.map(id => Object.assign({ id, nama: id.replace(/_/g, ' '), img: id }, (extra || {})[id] || {}));
  const G = (d, id, nama, mesin, rak, ikon, warna, prefix, gratis, item, opsi) =>
    ({ id, nama, dunia: d, mesin, permainan: [mesin], rak, ikon, warna, prefix, gratis: !!gratis, beli: '', cetak: '', item: item || [], opsi: opsi || {}, kelompok: [] });
  const LINE = {
    kucing: '<path d="M120 150 L130 70 L175 120 Z"/><path d="M280 150 L270 70 L225 120 Z"/><circle cx="200" cy="170" r="85"/><circle cx="165" cy="160" r="12"/><circle cx="235" cy="160" r="12"/><path d="M190 190 L210 190 L200 202 Z"/><path d="M200 202 Q185 220 170 210 M200 202 Q215 220 230 210"/><ellipse cx="200" cy="320" rx="95" ry="70"/><path d="M290 320 Q370 300 340 230"/><ellipse cx="200" cy="330" rx="45" ry="35"/>',
    rumah: '<path d="M60 190 L200 70 L340 190 Z"/><rect x="85" y="190" width="230" height="170"/><rect x="175" y="260" width="55" height="100"/><rect x="110" y="215" width="45" height="45"/><rect x="250" y="215" width="45" height="45"/><circle cx="340" cy="60" r="35"/><path d="M20 360 L380 360"/>',
    ikan: '<ellipse cx="185" cy="200" rx="120" ry="80"/><path d="M300 200 L370 140 L370 260 Z"/><circle cx="125" cy="180" r="16"/><path d="M170 125 Q200 80 240 130"/><path d="M180 270 Q205 310 235 268"/><path d="M200 150 Q230 200 200 250"/><circle cx="70" cy="90" r="14"/><circle cx="45" cy="55" r="9"/>',
    bunga: '<circle cx="200" cy="140" r="35"/><circle cx="200" cy="72" r="33"/><circle cx="200" cy="208" r="33"/><circle cx="132" cy="140" r="33"/><circle cx="268" cy="140" r="33"/><path d="M200 241 L200 300"/><ellipse cx="160" cy="275" rx="35" ry="16"/><ellipse cx="240" cy="270" rx="35" ry="16"/><path d="M135 300 L265 300 L245 380 L155 380 Z"/>',
    mobil: '<path d="M50 260 L50 200 Q55 185 80 180 L120 180 L160 120 L270 120 L310 180 L340 185 Q355 190 355 210 L355 260 Z"/><path d="M175 135 L170 180 L120 180 Z"/><rect x="190" y="135" width="70" height="45"/><path d="M270 135 L300 180 L265 180 Z"/><circle cx="120" cy="270" r="38"/><circle cx="290" cy="270" r="38"/><circle cx="120" cy="270" r="14"/><circle cx="290" cy="270" r="14"/><path d="M20 310 L385 310"/>',
    kupu: '<ellipse cx="200" cy="210" rx="18" ry="95"/><ellipse cx="120" cy="150" rx="80" ry="65"/><ellipse cx="280" cy="150" rx="80" ry="65"/><ellipse cx="135" cy="270" rx="60" ry="50"/><ellipse cx="265" cy="270" rx="60" ry="50"/><circle cx="110" cy="145" r="22"/><circle cx="290" cy="145" r="22"/><path d="M195 118 Q170 70 150 60 M205 118 Q230 70 250 60"/>'
  };
  const T = [
    // ----- Gerbang 2: Taman Petualangan -----
    G(2, 'labirin', 'Labirin Pak RT', 'labirin', 'belajar', 'ikan', ['#1F8A70', '#8EE4C2'], 'LABIRIN', true, [], { tujuan: 'ikan', namaTujuan: 'ikan' }),
    G(2, 'cari', 'Cari Pak RT', 'cari', 'bebas', 'aset/warga/pak_rt.webp', ['#3E8E41', '#B5E48C'], 'CARI', false, [],
      { objek: ['pohon', 'rumah', 'tanaman', 'bunga', 'bunga_matahari', 'mobil', 'sepeda', 'kotak', 'bola', 'payung', 'tenda', 'kursi', 'kasur', 'balon', 'jamur_merah', 'sofa'] }),
    G(2, 'pancing', 'Kolam Pancing', 'pancing', 'bebas', 'pancing', ['#1E6FA8', '#8FD3F4'], 'PANCING', false,
      benda(['ikan', 'ikan_biru', 'ikan_buntal', 'gurita', 'kepiting', 'kerang', 'lumba_lumba', 'hiu', 'paus'], { ikan: { nama: 'ikan badut' }, ikan_biru: { nama: 'ikan biru' }, ikan_buntal: { nama: 'ikan buntal' }, lumba_lumba: { nama: 'lumba-lumba' }, hiu: { langka: true }, paus: { langka: true } })),
    G(2, 'gelembung', 'Gelembung & Kembang Api', 'gelembung', 'bebas', 'gelembung', ['#5B5FC7', '#B7B9F5'], 'GELEMBUNG', false),
    G(2, 'pola', 'Pola & Urutan', 'pola', 'belajar', 'kilau', ['#B7410E', '#FFB385'], 'POLA', false,
      benda(['apel', 'pisang', 'anggur', 'jeruk', 'kucing', 'bebek', 'bintang', 'balon', 'bola', 'bunga', 'mobil', 'ikan', 'stroberi', 'kupu_kupu'], { kupu_kupu: { nama: 'kupu-kupu' } })),
    G(2, 'susunkata', 'Susun Kata', 'susunkata', 'belajar', 'buku', ['#2D6A9F', '#9CCBF0'], 'KATA', false,
      benda(['apel', 'ikan', 'bus', 'sapi', 'roti', 'susu', 'bola', 'kuda', 'ayam', 'buku', 'kue', 'kucing', 'bunga', 'mobil', 'gajah', 'bebek', 'telur', 'pisang', 'nanas', 'jeruk', 'kasur', 'payung', 'lebah', 'tomat'])),
    G(2, 'musik', 'Musik Kos', 'musik', 'bebas', 'keyboard', ['#A23B72', '#F7A8D8'], 'MUSIK', false),
    G(2, 'tempel', 'Tempel Stiker', 'tempel', 'bebas', 'kilau', ['#E0A100', '#FFE38A'], 'STIKER', false,
      warga().concat(benda(['kucing', 'anjing', 'bunga', 'pohon', 'mobil', 'sepeda', 'balon', 'bola', 'layangan', 'kupu_kupu', 'burung', 'rumah', 'tenda', 'matahari', 'awan', 'pantai', 'kerang', 'ikan', 'es_krim', 'bintang', 'bulan', 'hadiah', 'kue'])),
      { latar: [
        { nama: 'Taman', warna: ['#BDE8F5', '#8BD17C'], hiasan: ['matahari', 'pohon', 'awan'] },
        { nama: 'Pantai', warna: ['#9FDCF5', '#F6D79B'], hiasan: ['matahari', 'pantai', 'kerang'] },
        { nama: 'Kamar kos', warna: ['#FCE8D0', '#C9A27A'], hiasan: ['lampu', 'jendela', 'kursi'] },
        { nama: 'Malam', warna: ['#1E2A5A', '#2E4A3A'], hiasan: ['bulan', 'rumah', 'pohon'] }] }),
    // ----- Gerbang 3: Rumah Pak RT -----
    G(3, 'mewarnai', 'Mewarnai', 'mewarnai', 'bebas', 'palet', ['#D9480F', '#FFC078'], 'WARNAI', true, [],
      { gambar: [{ nama: 'Pak RT', svg: LINE.kucing }, { nama: 'Rumah', svg: LINE.rumah }, { nama: 'Ikan', svg: LINE.ikan }, { nama: 'Bunga', svg: LINE.bunga }, { nama: 'Mobil', svg: LINE.mobil }, { nama: 'Kupu-kupu', svg: LINE.kupu }] }),
    G(3, 'dandani', 'Dandani Pak RT', 'dandani', 'bebas', 'topi_tinggi', ['#7B2CBF', '#D0A8F5'], 'DANDAN', false, [
      { id: 'topi_tinggi', nama: 'topi tinggi', img: 'topi_tinggi', slot: 'kepala', x: 30, y: -4, w: 38 },
      { id: 'mahkota', nama: 'mahkota', img: 'mahkota', slot: 'kepala', x: 34, y: 2, w: 30 },
      { id: 'topi_wisuda', nama: 'topi wisuda', img: 'topi_wisuda', slot: 'kepala', x: 30, y: 0, w: 38 },
      { id: 'topi_pet', nama: 'topi', img: 'topi_pet', slot: 'kepala', x: 30, y: 2, w: 38 },
      { id: 'pita', nama: 'pita', img: 'pita', slot: 'kepala', x: 58, y: 6, w: 22 },
      { id: 'bunga', nama: 'bunga', img: 'bunga', slot: 'kepala', x: 60, y: 8, w: 18 },
      { id: 'kacamata', nama: 'kacamata', img: 'kacamata', slot: 'mata', x: 31, y: 22, w: 38 },
      { id: 'kacamata_hitam', nama: 'kacamata hitam', img: 'kacamata_hitam', slot: 'mata', x: 31, y: 22, w: 38 },
      { id: 'kacamata_renang', nama: 'kacamata renang', img: 'kacamata_renang', slot: 'mata', x: 31, y: 22, w: 38 },
      { id: 'dasi', nama: 'dasi', img: 'dasi', slot: 'leher', x: 42, y: 50, w: 17 },
      { id: 'syal', nama: 'syal', img: 'syal', slot: 'leher', x: 30, y: 46, w: 40 },
      { id: 'pita_leher', nama: 'pita', img: 'pita', slot: 'leher', x: 40, y: 50, w: 20 },
      { id: 'balon', nama: 'balon', img: 'balon', slot: 'tangan', x: 68, y: 36, w: 24 },
      { id: 'bunga_matahari', nama: 'bunga matahari', img: 'bunga_matahari', slot: 'tangan', x: 66, y: 50, w: 24 },
      { id: 'es_krim', nama: 'es krim', img: 'es_krim', slot: 'tangan', x: 68, y: 52, w: 20 },
      { id: 'mikrofon', nama: 'mikrofon', img: 'mikrofon', slot: 'tangan', x: 66, y: 52, w: 20 },
      { id: 'pancing', nama: 'pancing', img: 'pancing', slot: 'tangan', x: 62, y: 40, w: 30 }]),
    G(3, 'rawat', 'Rawat Pak RT', 'rawat', 'bebas', 'benang', ['#E8590C', '#FFD8A8'], 'RAWAT', false),
    G(3, 'dapur', 'Dapur Bu Sigap', 'dapur', 'belajar', 'wajan', ['#C92A2A', '#FFA8A8'], 'DAPUR', false,
      benda(['nasi', 'telur', 'cabai', 'bawang_putih', 'wortel', 'kentang', 'brokoli', 'jagung', 'pisang', 'stroberi', 'susu', 'roti', 'keju', 'tomat', 'jamur', 'apel', 'anggur', 'melon', 'permen', 'cokelat', 'donat', 'lolipop', 'kue']),
      { resep: [
        { nama: 'Nasi goreng', hasil: 'nasi', bahan: ['nasi', 'telur', 'cabai', 'bawang_putih'] },
        { nama: 'Sup sayur', hasil: 'mangkuk', bahan: ['wortel', 'kentang', 'brokoli', 'jagung'] },
        { nama: 'Jus buah', hasil: 'es_serut', bahan: ['pisang', 'stroberi', 'susu'] },
        { nama: 'Roti telur', hasil: 'roti', bahan: ['roti', 'telur', 'keju', 'tomat'] },
        { nama: 'Salad buah', hasil: 'mangkuk', bahan: ['apel', 'anggur', 'melon', 'pisang'] },
        { nama: 'Pizza', hasil: 'pizza', bahan: ['roti', 'tomat', 'keju', 'jamur'] }] }),
    G(3, 'dapurbebas', 'Dapur Bebas', 'dapurbebas', 'bebas', 'burger', ['#F08C00', '#FFE066'], 'MASAK', false,
      benda(['nasi', 'telur', 'tomat', 'keju', 'udang', 'brokoli', 'wortel', 'jagung', 'stroberi', 'ceri', 'cokelat', 'es_krim_cup', 'kue', 'donat', 'pisang', 'apel', 'burger', 'pizza', 'kilau']).concat(warga()),
      { dasar: ['piring', 'mangkuk', 'roti'] }),
    G(3, 'mandikan', 'Mandikan Hewan', 'mandikan', 'bebas', 'bak_mandi', ['#1971C2', '#A5D8FF'], 'MANDI', false,
      benda(['kucing', 'anjing', 'kambing', 'sapi', 'kuda', 'domba', 'gajah', 'kelinci', 'panda'])),
    G(3, 'jejak', 'Jejak Huruf & Angka', 'jejak', 'belajar', 'pensil', ['#2B8A3E', '#B2F2BB'], 'JEJAK', false, [],
      { mudah: ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'I', 'U', 'E', 'O'], sedang: 'ABCDEFGHIJKLMNOPRSTUWYZ'.split('') }),
    G(3, 'jam', 'Jam Pak RT', 'jam', 'belajar', 'jam_weker', ['#5F3DC4', '#D0BFFF'], 'JAM', false, [],
      { kegiatan: [
        { nama: 'Bangun tidur', img: 'pagi', waktu: 'pagi', jam: 6 }, { nama: 'Sikat gigi', img: 'sikat_gigi', waktu: 'pagi', jam: 6 },
        { nama: 'Sarapan', img: 'roti', waktu: 'pagi', jam: 7 }, { nama: 'Berangkat sekolah', img: 'sekolah', waktu: 'pagi', jam: 7 },
        { nama: 'Makan siang', img: 'nasi', waktu: 'siang', jam: 12 }, { nama: 'Tidur siang', img: 'kasur', waktu: 'siang', jam: 1 },
        { nama: 'Main layangan', img: 'layangan', waktu: 'sore', jam: 4 }, { nama: 'Mandi sore', img: 'bak_mandi', waktu: 'sore', jam: 5 },
        { nama: 'Makan malam', img: 'mi', waktu: 'malam', jam: 7 }, { nama: 'Belajar', img: 'buku', waktu: 'malam', jam: 8 },
        { nama: 'Tidur malam', img: 'bulan', waktu: 'malam', jam: 9 }] }),
    G(3, 'berpakaian', 'Berpakaian', 'berpakaian', 'belajar', 'mantel', ['#0B7285', '#99E9F2'], 'BAJU', false,
      benda(['payung', 'mantel', 'syal', 'sarung_tangan', 'baju_renang', 'kacamata_renang', 'topi_pet', 'kacamata_hitam', 'tas_sekolah', 'sepatu', 'kaos'],
        { sarung_tangan: { nama: 'sarung tangan' }, baju_renang: { nama: 'baju renang' }, kacamata_renang: { nama: 'kacamata renang' }, topi_pet: { nama: 'topi' }, kacamata_hitam: { nama: 'kacamata hitam' }, tas_sekolah: { nama: 'tas sekolah' } }),
      { situasi: [
        { nama: 'Hari ini hujan', adegan: ['hujan'], benar: ['payung'], alasan: 'Supaya tidak basah.' },
        { nama: 'Udara sangat dingin', adegan: ['salju'], benar: ['mantel', 'syal', 'sarung_tangan'], alasan: 'Supaya badan tetap hangat.' },
        { nama: 'Mau berenang', adegan: ['pantai'], benar: ['baju_renang', 'kacamata_renang'], alasan: 'Siap berenang!' },
        { nama: 'Siang yang terik', adegan: ['matahari'], benar: ['topi_pet', 'kacamata_hitam'], alasan: 'Supaya tidak silau dan kepanasan.' },
        { nama: 'Berangkat sekolah', adegan: ['sekolah'], benar: ['tas_sekolah', 'sepatu'], alasan: 'Siap belajar!' },
        { nama: 'Main bola di lapangan', adegan: ['bola'], benar: ['kaos', 'sepatu'], alasan: 'Ayo main!' }] })
  ];
  T.forEach(t => { if (!S.tema.some(x => x.id === t.id)) S.tema.push(t); });
})(window.TM_SUMBER);
