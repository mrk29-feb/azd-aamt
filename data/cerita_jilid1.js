/* Isi bawaan Jilid 1 untuk Pabrik Cerita (format sama dengan JSON tempelan dari AI).
   {nama} diganti nama panggilan anak. Penutur: narator, hero, pak_rt, pipit, dodo, tata, bu_sigap, mbah_kapan, pak_irit, bu_tagih. */
(function (root) {
  const J = {
    v: 1, id: 'jld1', jilid: 1,
    judul: 'Rahasia Peta Kos Tanggal Tua',
    sinopsis: 'Suara aneh dari loteng membawa {nama}, Pipit, dan Pak RT menemukan sobekan peta tua. Tiga petualangan, sembilan bab, dan banyak akhir cerita untuk dikumpulkan!',
    usia: '5 sampai 9 tahun',
    warna: ['#C0612B', '#FFC98A'],
    latar: {
      kos_sore: { nama: 'Halaman Kos Tanggal Tua, sore', suasana: 'senja', warna: ['#FFB86B', '#FFE3B3', '#9CCB6B'], hiasan: ['rumah', 'pohon', 'bunga', 'sepeda'], prompt: 'the front yard of a cozy two-storey Indonesian boarding house at golden late afternoon, potted plants, a bicycle leaning on the fence, washing line, warm orange sky' },
      dapur: { nama: 'Dapur Bu Sigap', suasana: 'siang', warna: ['#FFE6B8', '#FFF4DE', '#D9A066'], hiasan: ['wajan', 'piring', 'roti', 'teh'], prompt: 'a warm tidy Indonesian home kitchen, wok on a stove, shelves with jars, a wooden table with bread and tea, afternoon light from a window' },
      loteng_gelap: { nama: 'Loteng gelap', suasana: 'malam', warna: ['#2B2340', '#4A3B66', '#3A2E25'], hiasan: ['kotak', 'kursi', 'payung', 'buku'], prompt: 'a dark dusty attic with wooden beams, old cardboard boxes, a broken chair and an umbrella, a thin beam of moonlight through a small round window, mysterious but cozy, not scary' },
      loteng_terang: { nama: 'Loteng diterangi senter', suasana: 'malam', warna: ['#5A4A7A', '#FFE7A8', '#5A4030'], hiasan: ['kotak', 'buku', 'jam_weker', 'kursi'], prompt: 'a dusty attic lit by a warm flashlight beam, an old wooden treasure chest in the center, cardboard boxes, old books and a vintage alarm clock' },
      kamar_tata: { nama: 'Kamar Tata', suasana: 'siang', warna: ['#CFEFD9', '#F4FFF6', '#C9A77A'], hiasan: ['buku', 'laptop', 'kacamata', 'tanaman'], prompt: 'a neat young woman\'s rented room, desk with a laptop and stacked books, a small plant, calculator and notebooks, soft daylight' },
      teras_mbah: { nama: 'Teras Mbah Kapan', suasana: 'siang', warna: ['#FFE9C9', '#FFF8EC', '#B98B5E'], hiasan: ['kursi', 'teh', 'kue', 'bunga'], prompt: 'a village house terrace with a wooden rocking chair, a jar of cookies and tea on a small table, flower pots, Javanese village feel' },
      kebun: { nama: 'Kebun belakang', suasana: 'siang', warna: ['#9EDBFF', '#E6F7FF', '#6FBF5A'], hiasan: ['tanaman', 'bunga_matahari', 'jamur', 'kupu_kupu'], prompt: 'a lush backyard vegetable garden behind a boarding house, sunflowers, banana trees, butterflies, a stone path leading to an old well' },
      sumur: { nama: 'Sumur tua', suasana: 'siang', warna: ['#A8DDF0', '#E9F8FF', '#7DA35A'], hiasan: ['tetes_air', 'tanaman', 'jamur', 'katak'], prompt: 'an old mossy stone well with a wooden roof and a rope bucket in a garden, ferns around it, dappled sunlight' },
      bawah_tangga: { nama: 'Pintu kecil di bawah tangga', suasana: 'malam', warna: ['#3B2E4F', '#6B5A85', '#4A3526'], hiasan: ['pintu', 'gembok', 'kotak', 'lampu'], prompt: 'a small hidden wooden door under a staircase of an old house, a hanging lamp, a padlock on the door, dusty floor, cozy mystery mood' },
      lorong: { nama: 'Lorong rahasia', suasana: 'malam', warna: ['#2C2C44', '#55557A', '#3A3A3A'], hiasan: ['lampu', 'kotak', 'kunci', 'kelelawar'], prompt: 'a narrow secret stone corridor under a house, lit by small oil lamps, cobwebs, friendly and magical rather than scary' },
      pasar_malam: { nama: 'Pasar malam', suasana: 'malam', warna: ['#1F2A5C', '#5B3D8C', '#3A2E4A'], hiasan: ['balon', 'lolipop', 'es_krim', 'permen'], prompt: 'a colorful Indonesian night market with string lights, food stalls, a ferris wheel glowing in the background, balloons, happy crowd silhouettes' },
      kios_balon: { nama: 'Kios lempar balon', suasana: 'malam', warna: ['#2A2357', '#7A4EA8', '#4A3A2A'], hiasan: ['balon', 'boneka_beruang', 'piala', 'bintang'], prompt: 'a night market game booth with rows of colorful balloons on a board and stuffed toy prizes hanging, bright bulbs' },
      bianglala: { nama: 'Puncak bianglala', suasana: 'malam', warna: ['#14204A', '#3D4C8C', '#20294F'], hiasan: ['bintang', 'bulan', 'kilau', 'awan'], prompt: 'view from the top of a ferris wheel at night over a small town and a night market full of lights, starry sky, crescent moon' },
      rumah_cermin: { nama: 'Rumah cermin', suasana: 'malam', warna: ['#3A2F6B', '#B8A6F0', '#5A4A8A'], hiasan: ['kilau', 'bintang', 'kacamata', 'kucing'], prompt: 'inside a funhouse hall of mirrors at a night market, many curved mirrors with sparkles, purple and blue lights, playful' },
      dermaga: { nama: 'Dermaga pagi', suasana: 'pagi', warna: ['#8FD3F4', '#E8F8FF', '#5FA8D3'], hiasan: ['perahu_layar', 'kapal', 'burung', 'matahari'], prompt: 'a small wooden fishing pier at sunrise, a little patched wooden boat tied to the pier, calm sea, seagulls, pastel sky' },
      laut: { nama: 'Laut lepas', suasana: 'siang', warna: ['#5DB7E8', '#CDEFFF', '#2E86C1'], hiasan: ['ikan', 'lumba_lumba', 'awan', 'paus'], prompt: 'open blue sea with gentle waves, dolphins jumping in the distance, fluffy clouds, a tiny island on the horizon' },
      pulau: { nama: 'Pantai Pulau Kapan-kapan', suasana: 'siang', warna: ['#7FD0F0', '#E9FAFF', '#F2D49B'], hiasan: ['pantai', 'kelapa', 'kepiting', 'kerang'], prompt: 'a small tropical island beach with coconut trees, white sand, crabs and shells, a cave entrance in a rocky hill behind' },
      gua: { nama: 'Gua Gema', suasana: 'malam', warna: ['#23324A', '#4B6A8A', '#33404F'], hiasan: ['kilau', 'tetes_air', 'kelelawar', 'kerang'], prompt: 'inside a sea cave with glowing blue crystals and shiny shells, little pools of water, soft echoing light, wonder mood' },
      ruang_harta: { nama: 'Ruang harta', suasana: 'malam', warna: ['#3A2A18', '#B8862E', '#5A3E1E'], hiasan: ['koin', 'mahkota', 'kotak', 'kilau'], prompt: 'a hidden cave chamber with a single old wooden treasure chest on a rock, warm golden light falling from a crack in the ceiling, sparkles' },
      kos_malam: { nama: 'Pesta kecil di kos', suasana: 'malam', warna: ['#2B3A67', '#F7C873', '#6B4A3A'], hiasan: ['lampu', 'kue', 'balon', 'teh'], prompt: 'the front yard of a cozy Indonesian boarding house at night decorated with string lights, a long table with snacks and tea, a small celebration' }
    },
    benda: {
      senter: { nama: 'Senter Bu Sigap', ikon: 'lampu', ket: 'Terang sekali. Cocok untuk tempat gelap.' },
      roti: { nama: 'Roti hangat', ikon: 'roti', ket: 'Bekal dari Bu Sigap. Masih wangi.' },
      peta1: { nama: 'Sobekan peta 1', ikon: '🗺️', ket: 'Bergambar kebun dan sebuah sumur.' },
      kue: { nama: 'Kue kering Mbah', ikon: 'kue', ket: 'Kata Mbah Kapan, ini resep rahasia.' },
      kunci: { nama: 'Kunci kuningan', ikon: 'kunci', ket: 'Ditemukan di dasar sumur tua.' },
      peta2: { nama: 'Sobekan peta 2', ikon: '🗺️', ket: 'Bergambar roda raksasa penuh lampu.' },
      tiket: { nama: 'Tiket berkilau', ikon: '🎟️', ket: 'Tiket pasar malam yang tidak pernah kedaluwarsa.' },
      celengan: { nama: 'Celengan ayam', ikon: '🐓', ket: 'Hadiah karena kamu pandai menabung.' },
      kompas: { nama: 'Kompas Pak Irit', ikon: '🧭', ket: 'Jarumnya selalu menunjuk ke pulau.' },
      peta3: { nama: 'Sobekan peta 3', ikon: '🗺️', ket: 'Bergambar pulau kecil dan gua.' },
      kerang: { nama: 'Kerang bernyanyi', ikon: 'kerang', ket: 'Kalau ditempel di telinga, terdengar lagu.' },
      foto: { nama: 'Foto lama warga kos', ikon: '🖼️', ket: 'Foto semua warga kos zaman dulu, tersenyum bersama.' }
    },
    lencana: {
      l_peta: { nama: 'Pemburu Peta', ikon: '🗺️', ket: 'Menyelesaikan Petualangan 1', syarat: { jenis: 'petualangan', id: 'p1' } },
      l_pasar: { nama: 'Bintang Pasar Malam', ikon: 'bintang', ket: 'Menyelesaikan Petualangan 2', syarat: { jenis: 'petualangan', id: 'p2' } },
      l_pulau: { nama: 'Penjelajah Pulau', ikon: 'perahu_layar', ket: 'Menyelesaikan Petualangan 3', syarat: { jenis: 'petualangan', id: 'p3' } },
      l_hemat: { nama: 'Si Hemat Cerdas', ikon: 'koin', ket: 'Memilih menabung di pasar malam', syarat: { jenis: 'akhir', id: 'e7' } },
      l_ransel: { nama: 'Ransel Penuh', ikon: 'tas_sekolah', ket: 'Mengumpulkan semua benda', syarat: { jenis: 'benda_semua' } },
      l_kolektor: { nama: 'Kolektor Akhir Cerita', ikon: 'piala', ket: 'Menemukan semua akhir cerita di jilid ini', syarat: { jenis: 'akhir_semua' } }
    },
    petualangan: [
      {
        id: 'p1', judul: 'Peta di Loteng', ikon: 'rumah', warna: ['#C0612B', '#FFC98A'],
        ringkas: 'Suara tok-tok dari loteng dan sebuah peti tua.',
        bab: [
          {
            id: 'p1b1', judul: 'Suara Aneh di Loteng', mulai: 'a1', simpul: {
              a1: { latar: 'kos_sore', kamera: 'kanan', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Sore itu, Kos Tanggal Tua sepi. Angin berembus pelan.'], ['narator', 'Tiba-tiba terdengar bunyi dari atas: tok… tok… tok…'], ['pipit', '{nama}, kamu dengar itu? Asalnya dari loteng!']], ke: 'a2' },
              a2: { latar: 'kos_sore', kamera: 'dekat', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['pak_rt', 'Mrrp?'], ['narator', 'Pak RT menatap tangga loteng. Ekornya bergerak-gerak penasaran.'], ['pipit', 'Kita naik sekarang, atau cari senter dulu?']],
                pilihan: [{ teks: 'Naik sekarang!', ikon: 'pintu', ke: 'a3' }, { teks: 'Pinjam senter Bu Sigap', ikon: 'lampu', ke: 'a6' }] },
              a3: { latar: 'loteng_gelap', kamera: 'kiri', efek: 'gelap', tokoh: ['hero', 'pipit'], dialog: [['narator', 'Loteng gelap gulita. Kreeek… lantai kayunya berbunyi.'], ['hero', 'Pipit, kamu di mana?'], ['pipit', 'Di sini! Eh, itu kakimu atau kaki kursi?']], ke: 'a4' },
              a4: { latar: 'loteng_gelap', kamera: 'dekat', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Dua mata bulat menyala di pojok. Pipit memekik!'], ['pak_rt', 'Mrreow!'], ['hero', 'Itu cuma Pak RT. Dia bersembunyi di antara kardus!']],
                rintangan: { mesin: 'cari', soal: 'Pak RT bersembunyi di antara kardus. Temukan dia!', item: [], opsi: { objek: ['kotak', 'buku', 'kursi', 'payung', 'jam_weker', 'kotak'] }, ke: 'a5' } },
              a5: { latar: 'loteng_gelap', kamera: 'jauh', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Pak RT melompat ke sebuah peti tua. Tok, tok, tok! Ternyata ekornya yang mengetuk peti itu.'], ['narator', 'Dari celah peti, tampak secarik kertas kuning.'], ['pipit', 'Ambil, {nama}! Pelan-pelan…']], dapat: 'peta1', ke: 'a9' },
              a6: { latar: 'dapur', kamera: 'kanan', tokoh: ['hero', 'bu_sigap'], dialog: [['bu_sigap', 'Senter? Ini, Nak. Baterainya baru Ibu ganti tadi pagi.'], ['bu_sigap', 'Bawa roti juga. Petualang tidak boleh lapar.'], ['hero', 'Terima kasih, Bu Sigap!']], dapat: 'senter', ke: 'a7' },
              a7: { latar: 'loteng_terang', kamera: 'kiri', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Cahaya senter menyapu loteng. Debu berkilauan seperti bintang kecil.'], ['narator', 'Di tengah loteng ada peti kayu tua. Pak RT duduk di atasnya.'], ['pipit', 'Pak RT! Jadi kamu yang bikin bunyi tok-tok?']], dapat: 'roti', ke: 'a8' },
              a8: { latar: 'loteng_terang', kamera: 'dekat', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Pak RT turun dan menepuk sebuah gulungan kertas dengan kakinya.'], ['hero', 'Ini… peta? Tapi cuma sobekan.'], ['pipit', 'Lihat! Ada gambar sumur dan tulisan kecil di pojoknya.']], dapat: 'peta1',
                pilihan: [{ teks: 'Baca tulisannya', ikon: 'buku', ke: 'a10' }, { teks: 'Tunjukkan ke semua warga', ikon: 'rumah', ke: 'a11' }] },
              a9: { latar: 'kos_sore', kamera: 'kanan', tokoh: ['hero', 'pipit', 'dodo'], dialog: [['dodo', 'Kalian dari loteng? Kok mukanya penuh debu?'], ['pipit', 'Kak Dodo, kami menemukan peta harta!'], ['dodo', 'HARTA? Wah, akhirnya tanggal tua berakhir!']],
                akhir: { id: 'e2', judul: 'Petualang Pemberani', ikon: 'bintang', jenis: 'lucu', pesan: 'Kamu berani naik ke loteng gelap tanpa senter. Lain kali bawa senter, ya!' } },
              a10: { latar: 'loteng_terang', kamera: 'dekat', tokoh: ['hero', 'pipit'], dialog: [['hero', 'Tulisannya: "Di tempat air tidur, kunci menunggu."'], ['pipit', 'Air tidur? Air kan tidak bisa tidur…'], ['hero', 'Ini teka-teki. Besok kita pecahkan!']],
                akhir: { id: 'e1', judul: 'Penemu Peta', ikon: 'piala', jenis: 'emas', pesan: 'Kamu menemukan sobekan peta pertama dengan cerdik dan hati-hati.' } },
              a11: { latar: 'kos_sore', kamera: 'jauh', tokoh: ['hero', 'pipit', 'tata', 'dodo'], dialog: [['tata', 'Kertasnya tua sekali. Lihat cap di pojoknya: Kos Tanggal Tua, tahun 1975.'], ['dodo', 'Berarti hartanya sudah lima puluh tahun menunggu kita!'], ['tata', 'Atau menunggu orang yang sabar membaca petunjuknya, Dodo.']],
                akhir: { id: 'e3', judul: 'Pembawa Kabar', ikon: 'buku', jenis: 'perak', pesan: 'Kamu berbagi temuan dengan semua warga. Petualangan jadi ramai!' } }
            }
          },
          {
            id: 'p1b2', judul: 'Teka-teki Sumur Tua', mulai: 'b1', simpul: {
              b1: { latar: 'kos_sore', kamera: 'kanan', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Pagi berikutnya, {nama} dan Pipit memandangi sobekan peta.'], ['pipit', '"Di tempat air tidur, kunci menunggu." Siapa yang bisa bantu kita?']],
                pilihan: [{ teks: 'Tanya Kak Tata', ikon: 'kacamata', ke: 'b2' }, { teks: 'Tanya Mbah Kapan', ikon: 'kue', ke: 'b3' }] },
              b2: { latar: 'kamar_tata', kamera: 'kiri', tokoh: ['hero', 'tata'], dialog: [['tata', 'Coba kita pikir pelan-pelan. Air yang diam, tidak mengalir, ada di dalam lubang…'], ['tata', 'Kalau air sungai berlari, air yang tidur ada di…'], ['hero', 'SUMUR! Air sumur diam seperti tidur!'], ['tata', 'Tepat. Logikamu bagus sekali, {nama}.']], ke: 'b4' },
              b3: { latar: 'teras_mbah', kamera: 'kanan', tokoh: ['hero', 'mbah_kapan'], dialog: [['mbah_kapan', 'Air tidur? Hmm. Kapan terakhir kamu makan, Nak? Ini, ambil kue.'], ['mbah_kapan', 'Dulu, di kebun belakang ada sumur. Airnya tenang sekali, kami bilang airnya sedang tidur.'], ['hero', 'Terima kasih, Mbah! Kuenya enak!']], dapat: 'kue', ke: 'b4' },
              b4: { latar: 'kebun', kamera: 'kanan', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Mereka berjalan ke kebun belakang. Kupu-kupu beterbangan di antara bunga matahari.'], ['pipit', 'Itu sumurnya! Di ujung jalan batu.'], ['pak_rt', 'Mrrp!']], ke: 'b5' },
              b5: { latar: 'sumur', kamera: 'dekat', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Di dalam sumur ada banyak benda berkilau. Ember tua bergoyang di ujung tali.'], ['hero', 'Kita pancing satu-satu! Kuncinya pasti di bawah sana.']],
                rintangan: { mesin: 'pancing', soal: 'Pancing benda-benda di sumur!', item: ['ikan', 'kerang', 'koin', 'kunci', 'katak', 'ikan_biru'], opsi: {}, ke: 'b6' } },
              b6: { latar: 'sumur', kamera: 'jauh', tokoh: ['hero', 'pipit'], dialog: [['narator', 'Kail {nama} menarik sesuatu yang berat. Sebuah kunci kuningan, mengilap kena matahari!'], ['pipit', 'Kuncinya ketemu! Tapi kunci untuk apa, ya?']], dapat: 'kunci',
                pilihan: [{ teks: 'Cari pintu yang cocok', ikon: 'pintu', ke: 'b7' }, { teks: 'Istirahat dan makan bekal', ikon: 'kue', ke: 'b9' }] },
              b7: { latar: 'kebun', kamera: 'kiri', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Mereka mencoba kunci di pintu gudang. Tidak cocok. Di pagar? Tidak cocok juga.'], ['narator', 'Pak RT berlari ke dalam rumah dan berhenti di bawah tangga.'], ['pipit', 'Pak RT menemukan sesuatu!']], ke: 'b8' },
              b8: { latar: 'bawah_tangga', kamera: 'dekat', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Di bawah tangga ada pintu kecil bergembok. Lubang kuncinya berbentuk bunga.'], ['hero', 'Kuncinya juga ada ukiran bunga. Pasti ini!']],
                akhir: { id: 'e4', judul: 'Ahli Teka-teki', ikon: 'kunci', jenis: 'emas', pesan: 'Kamu memecahkan teka-teki dan menemukan pintu rahasia.' } },
              b9: { latar: 'teras_mbah', kamera: 'kanan', tokoh: ['hero', 'pipit', 'mbah_kapan'], dialog: [['narator', 'Mereka duduk di teras sambil makan kue. Mbah Kapan tersenyum.'], ['mbah_kapan', 'Kapan kalian main ke sini lagi? Besok? Lusa?'], ['pipit', 'Besok, Mbah! Sambil mencari pintu untuk kunci ini.']],
                akhir: { id: 'e5', judul: 'Cucu Kesayangan Mbah', ikon: 'kue', jenis: 'lucu', pesan: 'Petualang juga butuh istirahat. Mbah Kapan senang sekali ditemani.' } }
            }
          },
          {
            id: 'p1b3', judul: 'Lorong di Bawah Tangga', mulai: 'c1', simpul: {
              c1: { latar: 'bawah_tangga', kamera: 'kanan', tokoh: ['hero', 'pipit', 'dodo'], dialog: [['narator', 'Malam itu, {nama}, Pipit, dan Kak Dodo berdiri di depan pintu kecil di bawah tangga.'], ['dodo', 'Ka-kalau di dalamnya ada hantu, aku jaga di luar saja, ya.'], ['pipit', 'Kak Dodo penakut!']], ke: 'c2' },
              c2: { latar: 'bawah_tangga', kamera: 'dekat', tokoh: ['hero', 'pipit', 'dodo'], dialog: [['narator', 'Klik! Gembok terbuka. Pintu berderit, memperlihatkan lorong batu yang panjang.'], ['hero', 'Ada dua jalan. Kiri berbau kue, kanan berbunyi gemericik air.']],
                pilihan: [{ teks: 'Lorong kiri yang wangi', ikon: 'kue', ke: 'c3' }, { teks: 'Lorong kanan yang gemericik', ikon: 'tetes_air', ke: 'c5' }, { teks: 'Nyalakan senter dulu', ikon: 'lampu', ke: 'c7', perlu: 'senter' }] },
              c3: { latar: 'lorong', kamera: 'kiri', tokoh: ['hero', 'dodo'], dialog: [['narator', 'Bau kue makin kuat. Dodo berjalan paling depan sekarang.'], ['dodo', 'Kalau ada kue, aku tidak takut lagi!'], ['narator', 'Ternyata baunya datang dari dapur Bu Sigap di atas. Lorongnya berbelok-belok.']], ke: 'c4' },
              c4: { latar: 'lorong', kamera: 'jauh', tokoh: ['hero', 'pipit', 'dodo'], dialog: [['pipit', 'Lorongnya seperti labirin. Ayo tuntun Pak RT keluar!']],
                rintangan: { mesin: 'labirin', soal: 'Tuntun Pak RT keluar lorong', item: [], opsi: { tujuan: 'kotak', namaTujuan: 'peti', ronde: 2 }, ke: 'c8' } },
              c5: { latar: 'lorong', kamera: 'kanan', tokoh: ['hero', 'pipit'], dialog: [['narator', 'Tetesan air jatuh dari langit-langit. Tik… tik… seperti musik.'], ['pipit', 'Lihat! Di dinding ada gambar panah yang menunjuk ke depan.']], ke: 'c6' },
              c6: { latar: 'lorong', kamera: 'dekat', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Kelelawar kecil berterbangan. Pak RT ingin menangkapnya, tapi kelelawarnya cuma bermain.'], ['hero', 'Kita ikuti panahnya saja, Pak RT!']], ke: 'c8' },
              c7: { latar: 'lorong', kamera: 'jauh', tokoh: ['hero', 'pipit', 'dodo'], dialog: [['narator', 'Senter menyala terang. Di dinding tampak tulisan tangan: "Jalan pintas, lurus terus."'], ['dodo', 'Wah, terang begini aku jadi berani!'], ['narator', 'Mereka melangkah lurus tanpa tersesat sedikit pun.']], ke: 'c8' },
              c8: { latar: 'ruang_harta', kamera: 'dekat', tokoh: ['hero', 'pipit', 'dodo', 'pak_rt'], dialog: [['narator', 'Di ujung lorong ada ruangan kecil. Di atas meja ada kotak kayu berukir.'], ['narator', 'Isinya: sobekan peta kedua dan sebuah tiket yang berkilau.'], ['pipit', 'Tiket pasar malam! Tanggalnya… setiap malam?']], dapat: 'peta2', ke: 'c9' },
              c9: { latar: 'bawah_tangga', kamera: 'kanan', tokoh: ['hero', 'dodo', 'bu_tagih'], dialog: [['narator', 'Saat mereka keluar, seseorang sudah menunggu dengan buku tagihan.'], ['bu_tagih', 'Nak Dodo! Ibu cari dari tadi. Uang kos bulan ini kapan?'], ['dodo', 'Eh, Bu Tagih… kami lagi cari harta, Bu. Nanti saya bayar pakai harta!']], dapat: 'tiket',
                pilihan: [{ teks: 'Ceritakan semuanya ke Bu Tagih', ikon: 'buku', ke: 'c10' }, { teks: 'Lari sambil tertawa!', ikon: 'sepatu', ke: 'c11' }] },
              c10: { latar: 'kos_sore', kamera: 'jauh', tokoh: ['hero', 'bu_tagih', 'pipit'], dialog: [['bu_tagih', 'Peta harta? Hmm. Dulu almarhum suami Ibu juga suka cerita soal harta kos ini.'], ['bu_tagih', 'Kalau ketemu, jangan lupa kabari Ibu, ya. Dan Dodo tetap bayar kos!'], ['pipit', 'Siap, Bu!']],
                akhir: { id: 'e6', judul: 'Pembuka Peti', ikon: 'kotak', jenis: 'emas', pesan: 'Kamu menemukan sobekan peta kedua dan tiket ajaib. Petualangan berikutnya: pasar malam!' } },
              c11: { latar: 'kos_sore', kamera: 'kiri', efek: 'goyang', tokoh: ['hero', 'dodo', 'bu_tagih'], dialog: [['narator', 'Dodo berlari keliling halaman. Bu Tagih mengejar sambil mengibas buku tagihan.'], ['bu_tagih', 'Nak Dodooo! Berhenti!'], ['hero', 'Ha ha ha! Kak Dodo, jangan lupa bawa petanya!']],
                akhir: { id: 'e20', judul: 'Dikejar Bu Tagih', ikon: 'sepatu', jenis: 'lucu', pesan: 'Seru dan lucu! Tapi berlari dari tagihan bukan solusi, ya.' } }
            }
          }
        ]
      },
      {
        id: 'p2', judul: 'Pasar Malam Ajaib', ikon: '🎡', warna: ['#5B3D8C', '#C9B6FF'],
        ringkas: 'Tiket berkilau membawa kalian ke pasar malam yang penuh rahasia.',
        bab: [
          {
            id: 'p2b1', judul: 'Tiket Berkilau', mulai: 'd1', simpul: {
              d1: { latar: 'pasar_malam', kamera: 'kanan', tokoh: ['hero', 'pipit', 'dodo'], dialog: [['narator', 'Lampu-lampu pasar malam berkelip. Ada bau jagung bakar dan suara musik.'], ['narator', 'Begitu tiket ditunjukkan, penjaga gerbang tersenyum dan memberi uang saku: sepuluh koin.'], ['dodo', 'Sepuluh koin! Kita borong semua jajanan!']], ke: 'd2' },
              d2: { latar: 'pasar_malam', kamera: 'dekat', tokoh: ['hero', 'pipit', 'dodo'], dialog: [['pipit', '{nama}, koinnya mau dipakai bagaimana?']],
                pilihan: [{ teks: 'Jajan semuanya sekarang!', ikon: 'es_krim', ke: 'd3' }, { teks: 'Pakai separuh, tabung separuh', ikon: 'koin', ke: 'd5' }] },
              d3: { latar: 'pasar_malam', kamera: 'kiri', tokoh: ['hero', 'dodo'], dialog: [['narator', 'Es krim, permen kapas, sate, lolipop… dalam sekejap sepuluh koin habis.'], ['dodo', 'Perutku bahagia! Dompetku… menangis.'], ['narator', 'Lalu mereka melihat kios balon berhadiah. Harganya dua koin.']], ke: 'd4' },
              d4: { latar: 'kios_balon', kamera: 'dekat', tokoh: ['hero', 'dodo', 'pak_irit'], dialog: [['pak_irit', 'Wah, kalian kehabisan koin? Coba bantu Bapak meletuskan balon. Bapak yang bayar, separuh-separuh.'], ['hero', 'Ayo, Pak Irit!']],
                rintangan: { mesin: 'balon', soal: 'Letuskan balonnya!', item: ['balon', 'bintang', 'hadiah'], opsi: {}, ke: 'd8' } },
              d5: { latar: 'pasar_malam', kamera: 'kanan', tokoh: ['hero', 'pipit'], dialog: [['narator', '{nama} membeli satu jagung bakar untuk dimakan bertiga. Lima koin masuk saku.'], ['pipit', 'Kata Kak Tata, menabung itu seperti menanam biji. Nanti tumbuh!']], ke: 'd6' },
              d6: { latar: 'kios_balon', kamera: 'dekat', tokoh: ['hero', 'pipit', 'dodo'], dialog: [['narator', 'Di kios balon, ada hadiah utama: celengan ayam dan sebuah kompas kuno.'], ['dodo', 'Pakai dua koin tabunganmu, {nama}. Kamu pasti menang!']],
                rintangan: { mesin: 'balon', soal: 'Letuskan balonnya!', item: ['balon', 'bintang', 'hadiah'], opsi: {}, ke: 'd7' } },
              d7: { latar: 'kios_balon', kamera: 'jauh', tokoh: ['hero', 'pipit', 'dodo'], dialog: [['narator', 'Dor! Dor! Semua balon pecah. Penjaga kios bertepuk tangan.'], ['narator', 'Hadiahnya celengan ayam. Dan karena masih ada koin tersisa, {nama} bisa membeli es teh untuk semua.']], dapat: 'celengan',
                akhir: { id: 'e7', judul: 'Si Hemat Cerdas', ikon: 'koin', jenis: 'emas', pesan: 'Kamu membagi koin dengan bijak: ada untuk jajan, ada untuk ditabung.' } },
              d8: { latar: 'kios_balon', kamera: 'jauh', tokoh: ['hero', 'dodo', 'pak_irit'], dialog: [['pak_irit', 'Bagus! Hadiahnya boneka beruang. Tapi koinnya kan dari Bapak…'], ['pak_irit', 'Jadi bonekanya kita pakai bergantian. Sehari kamu, sehari Bapak.'], ['dodo', 'Bapak, itu boneka, bukan jadwal ronda!']],
                akhir: { id: 'e8', judul: 'Perut Kenyang, Dompet Kosong', ikon: 'es_krim', jenis: 'lucu', pesan: 'Jajan itu menyenangkan, tapi koin habis terlalu cepat. Lain kali, sisakan untuk ditabung!' } }
            }
          },
          {
            id: 'p2b2', judul: 'Bianglala Berbisik', mulai: 'f1', simpul: {
              f1: { latar: 'pasar_malam', kamera: 'jauh', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['pipit', 'Lihat sobekan peta kedua! Gambarnya roda raksasa penuh lampu.'], ['hero', 'Bianglala! Petunjuknya pasti di atas sana.']], ke: 'f2' },
              f2: { latar: 'pasar_malam', kamera: 'kanan', tokoh: ['hero', 'pipit', 'pak_irit'], dialog: [['narator', 'Antrean bianglala panjang sekali. Pak Irit muncul sambil menghitung recehan.'], ['pak_irit', 'Tiket bianglala tiga koin? Bapak tawar dua koin, ah.']],
                pilihan: [{ teks: 'Bantu Pak Irit menawar', ikon: 'koin', ke: 'f3' }, { teks: 'Antre dengan sabar', ikon: 'jam_weker', ke: 'f4' }] },
              f3: { latar: 'pasar_malam', kamera: 'dekat', tokoh: ['hero', 'pak_irit'], dialog: [['hero', 'Pak, kalau kami naik berempat, boleh diskon?'], ['narator', 'Penjaga bianglala tertawa. "Pintar juga kamu. Boleh, berempat lima koin saja!"'], ['pak_irit', 'Wah, kamu lebih jago menawar dari Bapak!']], ke: 'f5' },
              f4: { latar: 'pasar_malam', kamera: 'kiri', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Sambil antre, Pipit dan {nama} bermain tebak-tebakan. Waktu terasa cepat.'], ['pipit', 'Giliran kita!']], ke: 'f5' },
              f5: { latar: 'bianglala', kamera: 'kanan', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Bianglala naik pelan-pelan. Di puncak, seluruh pasar malam terlihat seperti kotak perhiasan.'], ['narator', 'Lampu-lampu kios berkedip dalam pola yang aneh.'], ['pipit', 'Lampunya berpasangan! Ayo cocokkan!']],
                rintangan: { mesin: 'pasangan', soal: 'Cocokkan lampu yang berpasangan', item: ['bintang', 'bulan', 'lampu', 'balon', 'kilau', 'matahari'], opsi: {}, ke: 'f6' } },
              f6: { latar: 'bianglala', kamera: 'dekat', tokoh: ['hero', 'pipit'], dialog: [['narator', 'Setiap pasangan lampu menyala lebih terang, membentuk panah besar.'], ['hero', 'Panahnya menunjuk ke… rumah cermin!']], ke: 'f7' },
              f7: { latar: 'bianglala', kamera: 'jauh', tokoh: ['hero', 'pipit', 'pak_irit'], dialog: [['pak_irit', 'Sebelum turun, Bapak mau kasih sesuatu. Kompas tua, warisan kakek Bapak.'], ['pak_irit', 'Dulu dipakai melaut. Simpan baik-baik, ya.']], dapat: 'kompas',
                pilihan: [{ teks: 'Langsung ke rumah cermin', ikon: 'kilau', ke: 'f8' }, { teks: 'Lihat bintang sebentar', ikon: 'bintang', ke: 'f9' }] },
              f8: { latar: 'rumah_cermin', kamera: 'kanan', tokoh: ['hero', 'pipit'], dialog: [['narator', 'Mereka turun dan berlari ke rumah cermin. Pintu masuknya berkilauan ungu.'], ['pipit', 'Siap masuk, {nama}?']],
                akhir: { id: 'e9', judul: 'Pembaca Lampu', ikon: 'lampu', jenis: 'emas', pesan: 'Kamu membaca pesan rahasia dari lampu-lampu pasar malam.' } },
              f9: { latar: 'bianglala', kamera: 'kanan', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Bianglala berhenti di puncak. Bintang-bintang terasa dekat sekali.'], ['pipit', 'Itu rasi bintang layang-layang! Eh, atau rasi bintang bakso?'], ['pak_rt', 'Mrrrr…'], ['narator', 'Pak RT tertidur di pangkuan {nama}.']],
                akhir: { id: 'e10', judul: 'Penghitung Bintang', ikon: 'bulan', jenis: 'perak', pesan: 'Kadang yang terbaik dari petualangan adalah menikmati pemandangan.' } }
            }
          },
          {
            id: 'p2b3', judul: 'Rumah Cermin', mulai: 'g1', simpul: {
              g1: { latar: 'rumah_cermin', kamera: 'kanan', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Di dalam rumah cermin ada seratus {nama}, seratus Pipit, dan seratus Pak RT!'], ['pipit', 'Aduh, yang mana Pak RT yang asli?']], ke: 'g2' },
              g2: { latar: 'rumah_cermin', kamera: 'dekat', tokoh: ['hero', 'pipit'], dialog: [['hero', 'Pak RT yang asli pasti bergerak sendiri. Ayo cari!']],
                rintangan: { mesin: 'cari', soal: 'Temukan Pak RT yang asli!', item: [], opsi: { objek: ['kilau', 'bintang', 'kucing', 'kacamata', 'kilau'] }, ke: 'g3' } },
              g3: { latar: 'rumah_cermin', kamera: 'jauh', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Pak RT asli menggaruk sebuah cermin besar. Cermin itu sedikit miring.'], ['pipit', 'Ada sesuatu di balik cermin!']],
                pilihan: [{ teks: 'Geser cerminnya pelan-pelan', ikon: 'kilau', ke: 'g4' }, { teks: 'Sorot dengan senter', ikon: 'lampu', ke: 'g6', perlu: 'senter' }, { teks: 'Panggil Kak Tata', ikon: 'kacamata', ke: 'g7' }] },
              g4: { latar: 'rumah_cermin', kamera: 'dekat', tokoh: ['hero', 'pipit'], dialog: [['narator', 'Cermin bergeser. Di baliknya ada amplop tua dan sebuah kerang berwarna pelangi.'], ['hero', 'Sobekan peta ketiga! Gambarnya pulau kecil dengan gua.']], dapat: 'peta3', ke: 'g5' },
              g5: { latar: 'pasar_malam', kamera: 'jauh', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Pipit menempelkan kerang ke telinga. Terdengar lagu ombak yang merdu.'], ['pipit', 'Kerangnya bernyanyi! Dia mengajak kita ke laut.'], ['hero', 'Tiga sobekan peta sudah lengkap. Besok kita berlayar!']], dapat: 'kerang',
                akhir: { id: 'e11', judul: 'Pengumpul Peta', ikon: '🗺️', jenis: 'emas', pesan: 'Ketiga sobekan peta sudah terkumpul. Pulau Kapan-kapan menunggu!' } },
              g6: { latar: 'rumah_cermin', kamera: 'kanan', efek: 'kilau', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Cahaya senter memantul ke seratus cermin. Seluruh ruangan berubah jadi pelangi!'], ['narator', 'Di balik cermin, cahaya memperlihatkan amplop tua.'], ['pipit', 'Cantik sekali! Seperti di dalam permen!']], dapat: 'peta3', ke: 'g5' },
              g7: { latar: 'rumah_cermin', kamera: 'kiri', tokoh: ['hero', 'tata', 'pipit'], dialog: [['tata', 'Cermin itu dipasang dengan engsel. Artinya memang dibuat untuk dibuka.'], ['narator', 'Tata membuka cermin seperti pintu lemari. Di dalamnya ada amplop tua.'], ['tata', 'Hati-hati, kertasnya rapuh.']], dapat: 'peta3', ke: 'g8' },
              g8: { latar: 'pasar_malam', kamera: 'kanan', tokoh: ['hero', 'tata', 'pipit'], dialog: [['tata', 'Tiga sobekan, satu peta. Aku hitung, pulaunya kira-kira satu jam perjalanan perahu.'], ['pipit', 'Kak Tata ikut, ya! Biar kita tidak tersesat.']],
                akhir: { id: 'e12', judul: 'Tim Detektif', ikon: 'kacamata', jenis: 'perak', pesan: 'Bersama Kak Tata, kalian memecahkan rahasia rumah cermin.' } }
            }
          }
        ]
      },
      {
        id: 'p3', judul: 'Pulau Kapan-kapan', ikon: 'perahu_layar', warna: ['#1E6FA8', '#8FD3F4'],
        ringkas: 'Berlayar ke pulau kecil di ujung peta dan membuka harta Kos Tanggal Tua.',
        bab: [
          {
            id: 'p3b1', judul: 'Perahu Tambal-sulam', mulai: 'h1', simpul: {
              h1: { latar: 'dermaga', kamera: 'kanan', tokoh: ['hero', 'pipit', 'pak_irit', 'pak_rt'], dialog: [['narator', 'Pagi-pagi, Pak Irit sudah menunggu di dermaga dengan perahu kayu penuh tambalan.'], ['pak_irit', 'Perahu ini tua, tapi kuat. Tambalannya saja ada empat puluh tujuh.'], ['pipit', 'Empat puluh tujuh?! Bapak menghitungnya?']], ke: 'h2' },
              h2: { latar: 'laut', kamera: 'kanan', tokoh: ['hero', 'pipit', 'pak_irit'], dialog: [['narator', 'Perahu melaju di laut biru. Lumba-lumba melompat di kejauhan.'], ['narator', 'Lalu kabut tebal datang. Pulau di depan menghilang!'], ['pak_irit', 'Waduh. Ke mana kita sekarang?']],
                pilihan: [{ teks: 'Ikuti burung camar', ikon: 'burung', ke: 'h3' }, { teks: 'Dengarkan kerang bernyanyi', ikon: 'kerang', ke: 'h5' }, { teks: 'Pakai kompas Pak Irit', ikon: '🧭', ke: 'h6', perlu: 'kompas' }] },
              h3: { latar: 'laut', kamera: 'kiri', tokoh: ['hero', 'pipit'], dialog: [['narator', 'Burung camar terbang rendah. Ikan-ikan melompat keluar dari air di sekitar perahu!'], ['pipit', 'Ikannya mau ikut! Tangkap yang melompat ke perahu, {nama}!']],
                rintangan: { mesin: 'tangkap', soal: 'Tangkap ikannya!', item: ['ikan', 'ikan_biru', 'ikan_buntal', 'udang'], opsi: {}, ke: 'h4' } },
              h4: { latar: 'laut', kamera: 'jauh', tokoh: ['hero', 'pipit', 'pak_irit'], dialog: [['narator', 'Ikan-ikan itu dilepas lagi ke laut. Burung camar membawa mereka keluar dari kabut.'], ['pak_irit', 'Itu dia pulaunya! Kita tidak tersesat lagi.']], ke: 'h7' },
              h5: { latar: 'laut', kamera: 'dekat', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', '{nama} menempelkan kerang ke telinga. Lagunya makin keras ke arah kanan.'], ['hero', 'Pak Irit, belok kanan!'], ['narator', 'Semakin dekat, lagunya semakin riang. Kabut perlahan membuka.']], ke: 'h7' },
              h6: { latar: 'laut', kamera: 'kanan', tokoh: ['hero', 'pak_irit'], dialog: [['narator', 'Jarum kompas berputar, lalu menunjuk lurus ke depan.'], ['pak_irit', 'Kakek Bapak benar! Kompas ini selalu tahu jalan pulang.'], ['narator', 'Perahu meluncur menembus kabut, paling cepat dari semua jalan.']], ke: 'h8' },
              h7: { latar: 'pulau', kamera: 'kanan', tokoh: ['hero', 'pipit', 'pak_irit'], dialog: [['narator', 'Perahu merapat di pantai berpasir putih. Kepiting kecil berlarian menyambut.'], ['pipit', 'Pulau Kapan-kapan! Kenapa namanya begitu, ya?'], ['pak_irit', 'Karena dulu semua orang bilang: kapan-kapan saja ke sana.']],
                akhir: { id: 'e13', judul: 'Pelaut Cilik', ikon: 'perahu_layar', jenis: 'perak', pesan: 'Kamu menemukan jalan menembus kabut. Pelaut sejati!' } },
              h8: { latar: 'pulau', kamera: 'jauh', tokoh: ['hero', 'pipit', 'pak_irit', 'pak_rt'], dialog: [['narator', 'Mereka tiba paling cepat, saat matahari masih rendah.'], ['narator', 'Pak RT langsung berlari mengejar kepiting. Kepitingnya berlari menyamping.'], ['pak_irit', 'Karena cepat sampai, kita hemat waktu. Hemat waktu itu juga hemat, lho!']],
                akhir: { id: 'e14', judul: 'Navigator Hebat', ikon: '🧭', jenis: 'emas', pesan: 'Benda dari ransel bisa membuka jalan pintas. Hebat!' } }
            }
          },
          {
            id: 'p3b2', judul: 'Gua Gema', mulai: 'k1', simpul: {
              k1: { latar: 'pulau', kamera: 'kanan', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Peta menunjuk ke bukit batu. Di kakinya ada mulut gua yang gelap.'], ['hero', 'Halooo!'], ['narator', 'Haloo… haloo… halo… gua menjawab.']], ke: 'k2' },
              k2: { latar: 'gua', kamera: 'kiri', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Di dalam, kristal biru bercahaya seperti lampu tidur.'], ['narator', 'Ada tulisan di dinding: "Siapa yang berbicara baik, akan dijawab baik."'], ['pipit', 'Kita harus bilang apa?']],
                pilihan: [{ teks: '"Terima kasih, gua!"', ikon: 'hadiah', ke: 'k3' }, { teks: '"Buka, dong! Cepat!"', ikon: 'terompet', ke: 'k5' }] },
              k3: { latar: 'gua', kamera: 'dekat', tokoh: ['hero', 'pipit'], dialog: [['narator', 'Terima kasih… terima kasih… gema bergulung lembut.'], ['narator', 'Kristal-kristal menyala satu per satu, membentuk jalan.'], ['pipit', 'Guanya senang! Jalannya muncul!']], ke: 'k4' },
              k4: { latar: 'gua', kamera: 'jauh', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['hero', 'Jalannya bercabang-cabang. Pak RT, ayo lewat sini!']],
                rintangan: { mesin: 'labirin', soal: 'Tuntun Pak RT ke ruang harta', item: [], opsi: { tujuan: 'koin', namaTujuan: 'harta', ronde: 2 }, ke: 'k7' } },
              k5: { latar: 'gua', kamera: 'dekat', efek: 'goyang', tokoh: ['hero', 'pipit'], dialog: [['narator', 'CEPAT… CEPAT… CEPAT… gema menggelegar. Batu kecil berjatuhan!'], ['pipit', 'Aduh, guanya marah!'], ['hero', 'Maaf, gua. Tolong, ya. Terima kasih.']], ke: 'k6' },
              k6: { latar: 'gua', kamera: 'kanan', tokoh: ['hero', 'pipit'], dialog: [['narator', 'Gema berubah lembut lagi. Kristal-kristal menyala, malu-malu.'], ['pipit', 'Kata ajaib memang selalu berhasil.']], ke: 'k4' },
              k7: { latar: 'ruang_harta', kamera: 'dekat', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Mereka sampai di ruangan dengan cahaya keemasan. Di atas batu ada peti tua.'], ['narator', 'Petinya punya gembok berbentuk bunga, sama seperti pintu di bawah tangga!'], ['hero', 'Kunci kuningan dari sumur!']],
                pilihan: [{ teks: 'Buka sekarang', ikon: 'kunci', ke: 'k8' }, { teks: 'Tunggu semua warga datang', ikon: 'rumah', ke: 'k9' }] },
              k8: { latar: 'ruang_harta', kamera: 'jauh', efek: 'kilau', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Klik. Tutup peti terbuka sedikit. Cahaya emas memancar keluar!'], ['pipit', 'Tunggu! Kita buka bersama semua warga, yuk. Ini harta Kos Tanggal Tua.'], ['hero', 'Kamu benar, Pipit.']],
                akhir: { id: 'e15', judul: 'Pemberani Gua', ikon: 'kunci', jenis: 'perak', pesan: 'Kamu berhasil mencapai ruang harta. Tinggal satu langkah lagi!' } },
              k9: { latar: 'pulau', kamera: 'kanan', tokoh: ['hero', 'dodo', 'tata', 'bu_sigap'], dialog: [['narator', 'Pipit mengirim pesan. Sore itu, perahu kedua datang membawa Dodo, Tata, dan Bu Sigap.'], ['bu_sigap', 'Ibu bawa nasi bungkus untuk semua!'], ['dodo', 'Ini bagian paling penting dari perburuan harta.']],
                akhir: { id: 'e16', judul: 'Penyatu Warga', ikon: 'rumah', jenis: 'emas', pesan: 'Kamu memilih menunggu agar semua bisa merasakan momen penting ini.' } }
            }
          },
          {
            id: 'p3b3', judul: 'Harta Kos Tanggal Tua', mulai: 'm1', simpul: {
              m1: { latar: 'ruang_harta', kamera: 'kanan', tokoh: ['hero', 'pipit', 'dodo', 'tata'], dialog: [['narator', 'Semua berkumpul mengelilingi peti. Dodo menahan napas.'], ['dodo', 'Emas? Berlian? Voucher makan setahun?'], ['tata', 'Buka saja, {nama}. Kamu yang memimpin petualangan ini.']], ke: 'm2' },
              m2: { latar: 'ruang_harta', kamera: 'dekat', efek: 'kilau', tokoh: ['hero', 'pipit', 'dodo', 'tata'], dialog: [['narator', 'Di dalam peti ada celengan besar berisi koin-koin lama, selembar foto, dan sepucuk surat.'], ['narator', 'Foto itu memperlihatkan warga kos lima puluh tahun lalu, tertawa bersama.']], dapat: 'foto', ke: 'm3' },
              m3: { latar: 'ruang_harta', kamera: 'jauh', tokoh: ['hero', 'tata', 'pipit'], dialog: [['tata', 'Suratnya berbunyi: "Untuk warga Kos Tanggal Tua di masa depan."'], ['tata', '"Kami menabung sedikit-sedikit setiap bulan. Pakailah untuk sesuatu yang membuat semua warga bahagia."'], ['pipit', 'Jadi hartanya tabungan warga zaman dulu!']], ke: 'm4' },
              m4: { latar: 'ruang_harta', kamera: 'dekat', tokoh: ['hero', 'pipit', 'dodo', 'tata'], dialog: [['dodo', 'Koinnya banyak sekali. Kita pakai untuk apa?'], ['pipit', '{nama} yang memutuskan!']],
                pilihan: [{ teks: 'Perbaiki atap kos yang bocor', ikon: 'palu', ke: 'm5' }, { teks: 'Tabung lagi untuk warga berikutnya', ikon: 'koin', ke: 'm6' }, { teks: 'Pesta untuk semua warga!', ikon: 'kue', ke: 'm7' }] },
              m5: { latar: 'kos_sore', kamera: 'kanan', tokoh: ['hero', 'bu_tagih', 'dodo'], dialog: [['narator', 'Minggu berikutnya, atap kos diperbaiki. Tidak ada lagi ember di kamar Dodo saat hujan.'], ['bu_tagih', 'Nak, kamu membuat kos ini lebih baik untuk semua orang. Terima kasih.'], ['dodo', 'Akhirnya aku bisa tidur tanpa payung!']], ke: 'm8' },
              m6: { latar: 'kos_sore', kamera: 'jauh', tokoh: ['hero', 'tata', 'pipit'], dialog: [['narator', 'Koin dimasukkan kembali ke celengan, ditambah satu koin dari setiap warga.'], ['tata', 'Kita tulis surat baru untuk warga di masa depan.'], ['pipit', 'Biar petualangan ini terulang lagi suatu hari nanti!']], ke: 'm9' },
              m7: { latar: 'kos_malam', kamera: 'kanan', efek: 'kilau', tokoh: ['hero', 'dodo', 'bu_sigap', 'mbah_kapan'], dialog: [['narator', 'Halaman kos dihias lampu. Bu Sigap memasak, Mbah Kapan membawa kue.'], ['mbah_kapan', 'Kapan terakhir kita pesta seperti ini? Lima puluh tahun lalu!'], ['dodo', 'Ini harta terbaik: makan gratis!']], ke: 'm10' },
              m8: { latar: 'kos_malam', kamera: 'jauh', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Malam itu, Pak RT tidur di atap baru yang hangat. Mrrrr…'], ['pipit', 'Harta yang paling berharga ternyata bukan koinnya, ya.'], ['hero', 'Tapi teman yang saling menolong.']],
                akhir: { id: 'e17', judul: 'Penjaga Rumah Bersama', ikon: 'mahkota', jenis: 'emas', pesan: 'Kamu memakai harta untuk kebaikan semua warga. Akhir terbaik!' } },
              m9: { latar: 'kos_malam', kamera: 'kanan', tokoh: ['hero', 'tata', 'pipit', 'pak_rt'], dialog: [['narator', 'Celengan disembunyikan lagi, kali ini dengan peta baru buatan {nama} dan Pipit.'], ['tata', 'Siapa tahu, lima puluh tahun lagi ada anak lain yang menemukannya.'], ['pak_rt', 'Mrrp!']],
                akhir: { id: 'e18', judul: 'Penanam Harta', ikon: 'tanaman', jenis: 'emas', pesan: 'Kamu menabung untuk masa depan. Itu pilihan yang sangat bijak.' } },
              m10: { latar: 'kos_malam', kamera: 'dekat', tokoh: ['hero', 'pipit', 'dodo'], dialog: [['narator', 'Semua menari, bernyanyi, dan makan sampai kenyang.'], ['dodo', 'Besok… kita mulai menabung lagi, ya. Uangku habis untuk balon pesta.'], ['pipit', 'Ha ha ha! Kak Dodo!']],
                akhir: { id: 'e19', judul: 'Raja Pesta', ikon: 'balon', jenis: 'lucu', pesan: 'Pesta yang meriah! Semua warga bahagia, meski dompet Dodo menangis lagi.' } }
            }
          }
        ]
      }
    ]
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = J;
  else { root.CERITA_BAWAAN = root.CERITA_BAWAAN || {}; root.CERITA_BAWAAN.jilid1 = J; }
})(typeof window !== 'undefined' ? window : globalThis);
