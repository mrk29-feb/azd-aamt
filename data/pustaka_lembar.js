/* Pustaka ilustrasi Pabrik Lembar: daftar gambar yang dibuat sekali (di luar dashboard), lalu dipakai ulang semua mesin.
   tokoh = satu karakter berlatar putih; ikon = lembar 4 kolom x 3 baris berisi 12 ikon (dipotong otomatis). */
window.KTT = window.KTT || {};

KTT.gayaStiker = `STYLE: Flat 2D cartoon sticker for a children's activity sheet, same style as the attached character sheets.
Thick rounded outlines in dark brown-purple (#3A222E), bold and even. Flat colors with exactly one level of cel shading.
No gradients, no textures. Eyes are simple vertical ovals with one small highlight; mitten-like hands with four rounded fingers.
BACKGROUND: pure flat white (#FFFFFF) everywhere around the subject. No floor, no shadow, no scenery, no frame, no border.
No text, no letters, no numbers, no logos anywhere.`;

KTT.gayaIkon = `STYLE: Flat 2D cartoon icons for a children's activity sheet. Thick rounded outlines in dark brown-purple (#3A222E),
bold and even. Flat bright colors, one level of cel shading, no gradients, no textures. Friendly, simple, chunky shapes.
LAYOUT: landscape 4:3 image with exactly 12 separate icons arranged in a neat grid of 4 columns and 3 rows.
Every icon is centered in its own cell, roughly the same size, with wide empty white space between icons; icons never touch or overlap.
BACKGROUND: pure flat white (#FFFFFF). No grid lines, no cell borders, no shadows, no text, no labels, no numbers.
Order (left to right, top row first):`;

KTT.pustakaLembar = [
  // ---------- tokoh (24) ----------
  { id: 'pipit_melambai', jenis: 'tokoh', tokoh: 'pipit', pose: 'waving happily with one hand, big gap-toothed smile, full body, facing the viewer' },
  { id: 'pipit_menunjuk', jenis: 'tokoh', tokoh: 'pipit', pose: 'pointing to the right side with one arm stretched out, excited open-mouth smile, full body' },
  { id: 'pipit_berpikir', jenis: 'tokoh', tokoh: 'pipit', pose: 'thinking with one finger on her chin, eyes looking up, small curious mouth, full body' },
  { id: 'pipit_menang', jenis: 'tokoh', tokoh: 'pipit', pose: 'cheering with both arms raised high in victory, eyes closed with joy, full body, jumping slightly' },
  { id: 'pipit_menulis', jenis: 'tokoh', tokoh: 'pipit', pose: 'holding a big yellow pencil with both hands as if about to write, determined smile, full body' },
  { id: 'pipit_mencari', jenis: 'tokoh', tokoh: 'pipit', pose: 'holding a round magnifying glass up to one eye, the eye looks big through the lens, leaning forward, full body' },
  { id: 'pipit_bingung', jenis: 'tokoh', tokoh: 'pipit', pose: 'confused, scratching her head, one eyebrow raised, small question-mark shaped sweat drop, full body' },
  { id: 'pipit_sertifikat', jenis: 'tokoh', tokoh: 'pipit', pose: 'proudly holding up a blank rectangular certificate paper with both hands, beaming smile, full body' },
  { id: 'dodo_bingung', jenis: 'tokoh', tokoh: 'dodo', pose: 'confused, scratching the back of his head, awkward smile, one sweat drop, full body' },
  { id: 'dodo_kaget', jenis: 'tokoh', tokoh: 'dodo', pose: 'shocked with wide eyes and open mouth, both hands raised, full body' },
  { id: 'dodo_jempol', jenis: 'tokoh', tokoh: 'dodo', pose: 'giving a thumbs-up with a confident grin, full body' },
  { id: 'dodo_paket', jenis: 'tokoh', tokoh: 'dodo', pose: 'carrying a plain brown cardboard parcel box with both arms, happy, full body' },
  { id: 'dodo_receh', jenis: 'tokoh', tokoh: 'dodo', pose: 'sitting cross-legged counting a few plain coins in his open palm, worried face, full body' },
  { id: 'tata_menjelaskan', jenis: 'tokoh', tokoh: 'tata', pose: 'explaining with one index finger raised, calm confident smile, full body' },
  { id: 'tata_membaca', jenis: 'tokoh', tokoh: 'tata', pose: 'reading an open book held in both hands, gentle smile, full body' },
  { id: 'tata_catatan', jenis: 'tokoh', tokoh: 'tata', pose: 'holding a small notebook and pen, writing a checklist, focused, full body' },
  { id: 'pakrt_menghakimi', jenis: 'tokoh', tokoh: 'pak_rt', pose: 'sitting upright facing the viewer with half-closed judging eyes, tail wrapped around paws' },
  { id: 'pakrt_tidur', jenis: 'tokoh', tokoh: 'pak_rt', pose: 'sleeping curled up in a round ball, peaceful, eyes closed' },
  { id: 'pakrt_mengintip', jenis: 'tokoh', tokoh: 'pak_rt', pose: 'peeking from the bottom edge, only head and two front paws visible, half-closed judging eyes' },
  { id: 'pakrt_stempel', jenis: 'tokoh', tokoh: 'pak_rt', pose: 'standing on hind legs holding a big round rubber stamp in both front paws, smug satisfied face' },
  { id: 'pakrt_main', jenis: 'tokoh', tokoh: 'pak_rt', pose: 'playfully batting a ball of yarn with one paw, eyes wide and playful' },
  { id: 'busigap_kertas', jenis: 'tokoh', tokoh: 'bu_sigap', pose: 'holding a neat stack of papers proudly with both hands, confident smile, full body' },
  { id: 'busigap_tepuk', jenis: 'tokoh', tokoh: 'bu_sigap', pose: 'clapping hands proudly, warm smile, full body' },
  { id: 'mbah_senyum', jenis: 'tokoh', tokoh: 'mbah_kapan', pose: 'sitting on a simple wooden chair, warm smile, hands on lap, full body' },
  { id: 'pak_dhani_menjelaskan', jenis: 'tokoh', tokoh: 'pak_dhani', pose: 'standing calmly and explaining with one open palm raised, friendly confident smile, sleeves rolled up, full body' },
  { id: 'pak_dhani_kalkulator', jenis: 'tokoh', tokoh: 'pak_dhani', pose: 'holding a simple calculator in one hand and a sheet of paper in the other, focused, full body' },
  { id: 'pak_dhani_jempol', jenis: 'tokoh', tokoh: 'pak_dhani', pose: 'giving a calm thumbs-up with a reassuring smile, full body' },
  // tokoh untuk Rumah Cerita (Pabrik Cerita memakai pose ini sebagai avatar di Taman Main)
  { id: 'pipit_kaget', jenis: 'tokoh', tokoh: 'pipit', pose: 'surprised with both hands up near her face, wide eyes, small round open mouth, full body' },
  { id: 'dodo_tertawa', jenis: 'tokoh', tokoh: 'dodo', pose: 'laughing happily with eyes closed and one hand on his belly, full body' },
  { id: 'tata_kaget', jenis: 'tokoh', tokoh: 'tata', pose: 'surprised, pushing her round glasses up with one finger, wide eyes, small open mouth, full body' },
  { id: 'busigap_senter', jenis: 'tokoh', tokoh: 'bu_sigap', pose: 'holding a yellow flashlight in one hand and waving with the other, ready-to-help smile, full body' },
  { id: 'mbah_tertawa', jenis: 'tokoh', tokoh: 'mbah_kapan', pose: 'standing and laughing warmly, holding a small jar of cookies, full body' },
  { id: 'pakirit_senyum', jenis: 'tokoh', tokoh: 'pak_irit', pose: 'standing with hands behind his back, kind thrifty smile, full body' },
  { id: 'pakirit_hitung', jenis: 'tokoh', tokoh: 'pak_irit', pose: 'counting coins in one open palm with the other hand, focused, full body' },
  { id: 'butagih_senyum', jenis: 'tokoh', tokoh: 'bu_tagih', pose: 'standing with a friendly smile, holding a small notebook against her chest, full body' },
  { id: 'butagih_catat', jenis: 'tokoh', tokoh: 'bu_tagih', pose: 'writing in a small notebook with a pen, one eyebrow raised, full body' },
  // si kecil (tokoh utama cerita), anak perempuan dan laki-laki umum tanpa nama
  { id: 'anak_perempuan_biasa', jenis: 'tokoh', tokoh: 'anak_perempuan', gambaran: 'a cheerful 6-year-old Indonesian girl with shoulder-length black hair in two small pigtails, wearing a plain white t-shirt, blue shorts and sneakers', pose: 'standing and smiling, arms relaxed, full body, facing the viewer' },
  { id: 'anak_perempuan_senang', jenis: 'tokoh', tokoh: 'anak_perempuan', gambaran: 'a cheerful 6-year-old Indonesian girl with shoulder-length black hair in two small pigtails, wearing a plain white t-shirt, blue shorts and sneakers', pose: 'jumping with joy, both arms raised, big open smile, full body' },
  { id: 'anak_perempuan_kaget', jenis: 'tokoh', tokoh: 'anak_perempuan', gambaran: 'a cheerful 6-year-old Indonesian girl with shoulder-length black hair in two small pigtails, wearing a plain white t-shirt, blue shorts and sneakers', pose: 'surprised with both hands near her cheeks, wide eyes, small round open mouth, full body' },
  { id: 'anak_perempuan_pikir', jenis: 'tokoh', tokoh: 'anak_perempuan', gambaran: 'a cheerful 6-year-old Indonesian girl with shoulder-length black hair in two small pigtails, wearing a plain white t-shirt, blue shorts and sneakers', pose: 'thinking with one finger on her chin, eyes looking up, full body' },
  { id: 'anak_laki_biasa', jenis: 'tokoh', tokoh: 'anak_laki', gambaran: 'a cheerful 6-year-old Indonesian boy with short messy black hair, wearing a plain white t-shirt, blue shorts and sneakers', pose: 'standing and smiling, arms relaxed, full body, facing the viewer' },
  { id: 'anak_laki_senang', jenis: 'tokoh', tokoh: 'anak_laki', gambaran: 'a cheerful 6-year-old Indonesian boy with short messy black hair, wearing a plain white t-shirt, blue shorts and sneakers', pose: 'jumping with joy, both arms raised, big open smile, full body' },
  { id: 'anak_laki_kaget', jenis: 'tokoh', tokoh: 'anak_laki', gambaran: 'a cheerful 6-year-old Indonesian boy with short messy black hair, wearing a plain white t-shirt, blue shorts and sneakers', pose: 'surprised with both hands near his cheeks, wide eyes, small round open mouth, full body' },
  { id: 'anak_laki_pikir', jenis: 'tokoh', tokoh: 'anak_laki', gambaran: 'a cheerful 6-year-old Indonesian boy with short messy black hair, wearing a plain white t-shirt, blue shorts and sneakers', pose: 'thinking with one finger on his chin, eyes looking up, full body' },

  // ---------- lembar ikon (15 x 12) ----------
  { id: 'ikon_buah', jenis: 'ikon', nama: 'Buah', isi: [
    ['pisang', 'banana', 'a bunch of yellow bananas'], ['mangga', 'mango', 'a mango'], ['rambutan', 'rambutan', 'a red hairy rambutan fruit'],
    ['durian', 'durian', 'a green spiky durian'], ['salak', 'snake fruit', 'a brown scaly snake fruit (salak)'], ['semangka', 'watermelon', 'a slice of watermelon'],
    ['jeruk', 'orange', 'an orange'], ['apel', 'apple', 'a red apple'], ['anggur', 'grapes', 'a bunch of purple grapes'],
    ['nanas', 'pineapple', 'a pineapple'], ['pepaya', 'papaya', 'half a papaya'], ['stroberi', 'strawberry', 'a strawberry'] ] },
  { id: 'ikon_hewan', jenis: 'ikon', nama: 'Hewan sekitar', isi: [
    ['kucing', 'cat', 'a grey cat'], ['anjing', 'dog', 'a dog'], ['ayam', 'chicken', 'a hen'], ['bebek', 'duck', 'a duck'],
    ['sapi', 'cow', 'a cow'], ['kambing', 'goat', 'a goat'], ['kelinci', 'rabbit', 'a rabbit'], ['ikan', 'fish', 'a fish'],
    ['burung', 'bird', 'a small bird'], ['kupu-kupu', 'butterfly', 'a butterfly'], ['katak', 'frog', 'a frog'], ['kura-kura', 'turtle', 'a turtle'] ] },
  { id: 'ikon_satwa_id', jenis: 'ikon', nama: 'Satwa Indonesia', isi: [
    ['orangutan', 'orangutan', 'an orangutan'], ['komodo', 'komodo dragon', 'a komodo dragon'], ['bekantan', 'proboscis monkey', 'a proboscis monkey'],
    ['harimau', 'sumatran tiger', 'a sumatran tiger'], ['badak', 'javan rhino', 'a one-horned javan rhino'], ['cenderawasih', 'bird of paradise', 'a bird of paradise'],
    ['jalak bali', 'bali starling', 'a white bali starling'], ['anoa', 'anoa', 'an anoa dwarf buffalo'], ['tarsius', 'tarsier', 'a tarsier with huge eyes'],
    ['gajah', 'sumatran elephant', 'a sumatran elephant'], ['penyu', 'sea turtle', 'a green sea turtle'], ['pesut', 'irrawaddy dolphin', 'an irrawaddy river dolphin'] ] },
  { id: 'ikon_kendaraan', jenis: 'ikon', nama: 'Kendaraan', isi: [
    ['angkot', 'minibus', 'a small public minibus'], ['becak', 'pedicab', 'a pedicab (becak)'], ['motor', 'motorbike', 'a scooter motorbike'],
    ['bus', 'bus', 'a city bus'], ['kereta', 'train', 'a train'], ['kapal', 'ship', 'a passenger ship'], ['pesawat', 'airplane', 'an airplane'],
    ['sepeda', 'bicycle', 'a bicycle'], ['truk', 'truck', 'a truck'], ['perahu', 'boat', 'a small wooden boat'], ['mobil', 'car', 'a car'], ['helikopter', 'helicopter', 'a helicopter'] ] },
  { id: 'ikon_sekolah', jenis: 'ikon', nama: 'Sekolah', isi: [
    ['buku', 'book', 'a book'], ['pensil', 'pencil', 'a pencil'], ['penghapus', 'eraser', 'an eraser'], ['penggaris', 'ruler', 'a ruler'],
    ['tas', 'backpack', 'a school backpack'], ['krayon', 'crayons', 'three crayons'], ['gunting', 'scissors', 'child-safe scissors'], ['lem', 'glue', 'a glue bottle'],
    ['papan tulis', 'blackboard', 'a small blackboard'], ['jam', 'clock', 'a wall clock without numbers'], ['bola dunia', 'globe', 'a globe'], ['botol minum', 'water bottle', 'a water bottle'] ] },
  { id: 'ikon_makanan', jenis: 'ikon', nama: 'Makanan Indonesia', isi: [
    ['nasi goreng', 'fried rice', 'a plate of fried rice with a fried egg'], ['sate', 'satay', 'satay skewers'], ['bakso', 'meatballs', 'a bowl of meatball soup'],
    ['gado-gado', 'gado-gado', 'a plate of gado-gado salad'], ['rendang', 'rendang', 'a plate of rendang'], ['martabak', 'martabak', 'a sweet martabak slice'],
    ['es teh', 'iced tea', 'a glass of iced tea'], ['tempe', 'tempeh', 'fried tempeh slices'], ['kerupuk', 'crackers', 'prawn crackers'],
    ['soto', 'soto soup', 'a bowl of soto'], ['onde-onde', 'sesame balls', 'sesame balls'], ['klepon', 'klepon', 'green klepon rice cakes'] ] },
  { id: 'ikon_kos', jenis: 'ikon', nama: 'Rumah dan kos', isi: [
    ['kasur', 'mattress', 'a simple mattress with pillow'], ['lemari', 'wardrobe', 'a wardrobe'], ['kipas', 'fan', 'a standing fan'], ['penanak nasi', 'rice cooker', 'a rice cooker'],
    ['jemuran', 'clothesline', 'a small clothes drying rack with clothes'], ['payung', 'umbrella', 'a folded umbrella'], ['galon', 'water jug', 'a big water gallon'], ['kunci', 'key', 'a key'],
    ['lampu', 'lamp', 'a light bulb'], ['ember', 'bucket', 'a bucket'], ['gayung', 'water dipper', 'a water dipper (gayung)'], ['sandal', 'sandals', 'a pair of flip-flops'] ] },
  { id: 'ikon_profesi', jenis: 'ikon', nama: 'Profesi', isi: [
    ['dokter', 'doctor', 'a doctor'], ['guru', 'teacher', 'a teacher'], ['polisi', 'police officer', 'a police officer'], ['petani', 'farmer', 'a rice farmer with a conical hat'],
    ['nelayan', 'fisher', 'a fisher'], ['koki', 'chef', 'a chef'], ['pilot', 'pilot', 'a pilot'], ['pemadam', 'firefighter', 'a firefighter'],
    ['kurir', 'courier', 'a delivery courier'], ['perawat', 'nurse', 'a nurse'], ['pedagang', 'vendor', 'a street food vendor'], ['tukang', 'builder', 'a construction worker'] ] },
  { id: 'ikon_alam', jenis: 'ikon', nama: 'Cuaca dan alam', isi: [
    ['matahari', 'sun', 'a smiling sun'], ['awan', 'cloud', 'a cloud'], ['hujan', 'rain', 'a rain cloud'], ['petir', 'lightning', 'a lightning bolt'],
    ['pelangi', 'rainbow', 'a rainbow'], ['bulan', 'moon', 'a crescent moon'], ['bintang', 'star', 'a star'], ['gunung', 'mountain', 'a mountain'],
    ['pohon', 'tree', 'a tree'], ['bunga', 'flower', 'a flower'], ['laut', 'sea', 'a sea wave'], ['angin', 'wind', 'wind swirls'] ] },
  { id: 'ikon_ramadan', jenis: 'ikon', nama: 'Ramadan dan Lebaran', isi: [
    ['ketupat', 'ketupat', 'a woven ketupat'], ['bedug', 'drum', 'a mosque drum (bedug)'], ['lentera', 'lantern', 'a ramadan lantern'], ['masjid', 'mosque', 'a mosque'],
    ['kurma', 'dates', 'a bowl of dates'], ['sajadah', 'prayer mat', 'a prayer mat'], ['kolak', 'kolak', 'a bowl of sweet kolak'], ['bulan sabit', 'crescent', 'a crescent moon with a star'],
    ['takjil', 'snacks', 'a plate of iftar snacks'], ['amplop', 'envelope', 'a green festive envelope'], ['peci', 'cap', 'a black peci cap'], ['jam sahur', 'alarm clock', 'an alarm clock'] ] },
  { id: 'ikon_imlek', jenis: 'ikon', nama: 'Imlek', isi: [
    ['lampion', 'lantern', 'a round red chinese paper lantern with a yellow tassel, no writing'], ['angpao', 'red envelope', 'a plain red envelope with a simple gold flower, no writing'], ['jeruk mandarin', 'mandarin orange', 'a mandarin orange with one green leaf'], ['kue keranjang', 'rice cake', 'a round brown sticky rice cake (nian gao) on a leaf'],
    ['kambing', 'goat', 'a cute friendly white goat with small horns'], ['barongsai', 'lion dance', 'a friendly red and yellow lion dance head'], ['kipas', 'fan', 'a red folding fan with gold trim'], ['bunga mei', 'plum blossom', 'a pink plum blossom branch'],
    ['teko teh', 'teapot', 'a blue and white teapot'], ['kembang api', 'fireworks', 'a colorful firework burst'], ['koin emas', 'gold coin', 'a round gold coin with a square hole, no writing'], ['pangsit', 'dumplings', 'a plate of dumplings'] ] },
  { id: 'ikon_iduladha', jenis: 'ikon', nama: 'Iduladha dan haji', isi: [
    ['kambing', 'goat', 'a cute friendly white goat with small horns'], ['sapi', 'cow', 'a cute friendly brown and white cow'], ['domba', 'sheep', 'a cute fluffy sheep'], ['unta', 'camel', 'a cute friendly camel'],
    ['kakbah', 'kaaba', 'the kaaba, a simple black cube building with a gold band, no writing'], ['masjid', 'mosque', 'a mosque'], ['tenda', 'tent', 'a white pilgrim tent'], ['kerikil', 'pebbles', 'seven small pebbles'],
    ['bulan sabit', 'crescent', 'a crescent moon with a star'], ['besek', 'gift basket', 'a woven bamboo food basket with a lid'], ['kurma', 'dates', 'a bowl of dates'], ['pesawat', 'airplane', 'a white airplane'] ] },
  { id: 'ikon_agustusan', jenis: 'ikon', nama: '17 Agustus', isi: [
    ['bendera', 'flag', 'a red and white flag'], ['panjat pinang', 'pole climb', 'a greased pole with prizes'], ['balap karung', 'sack race', 'a sack for a sack race'], ['lomba kerupuk', 'cracker race', 'a cracker hanging on a string'],
    ['tarik tambang', 'tug of war', 'a thick rope'], ['egrang', 'stilts', 'bamboo stilts'], ['kelereng sendok', 'marble spoon', 'a marble on a spoon'], ['piala', 'trophy', 'a trophy'],
    ['umbul-umbul', 'banner', 'colorful festival banners'], ['topi', 'cap', 'a red and white cap'], ['terompet', 'trumpet', 'a toy trumpet'], ['gapura', 'gate', 'a decorated village gate'] ] },
  { id: 'ikon_budaya', jenis: 'ikon', nama: 'Budaya Indonesia', isi: [
    ['batik', 'batik', 'a folded batik cloth'], ['wayang', 'shadow puppet', 'a wayang puppet'], ['angklung', 'angklung', 'an angklung'], ['rumah gadang', 'minang house', 'a rumah gadang house'],
    ['tongkonan', 'toraja house', 'a tongkonan house'], ['gamelan', 'gamelan', 'a gamelan gong'], ['ondel-ondel', 'ondel-ondel', 'an ondel-ondel giant puppet'], ['honai', 'honai hut', 'a round honai hut'],
    ['sasando', 'sasando', 'a sasando instrument'], ['tenun', 'woven cloth', 'a woven ikat cloth'], ['kebaya', 'kebaya', 'a kebaya blouse'], ['blangkon', 'blangkon', 'a blangkon headwear'] ] },
  { id: 'ikon_mainan', jenis: 'ikon', nama: 'Permainan', isi: [
    ['layangan', 'kite', 'a kite'], ['gasing', 'spinning top', 'a wooden spinning top'], ['kelereng', 'marbles', 'three marbles'], ['congklak', 'congklak', 'a congklak board'],
    ['yoyo', 'yo-yo', 'a yo-yo'], ['bola', 'ball', 'a ball'], ['boneka', 'doll', 'a doll'], ['lompat tali', 'jump rope', 'a jump rope'],
    ['kapal otok', 'toy boat', 'a tin toy boat'], ['puzzle', 'puzzle', 'a jigsaw puzzle piece'], ['karet gelang', 'rubber bands', 'a chain of rubber bands'], ['catur', 'chess', 'a chess piece'] ] },
  { id: 'ikon_tempat', jenis: 'ikon', nama: 'Tempat terkenal Indonesia', isi: [
    ['borobudur', 'borobudur', 'borobudur temple'], ['monas', 'National Monument', 'the national monument of jakarta'], ['prambanan', 'prambanan', 'prambanan temple'], ['danau toba', 'Lake Toba', 'a lake with an island'],
    ['raja ampat', 'raja ampat', 'small green islands in clear sea'], ['bromo', 'Mount Bromo', 'a volcano with smoke'], ['tanah lot', 'tanah lot', 'a sea temple on a rock'], ['jam gadang', 'jam gadang', 'a traditional clock tower'],
    ['pantai', 'beach', 'a beach with a palm tree'], ['sawah', 'rice terraces', 'green rice terraces'], ['pasar', 'market', 'a traditional market stall'], ['mercusuar', 'lighthouse', 'a lighthouse'] ] },
  { id: 'ikon_landmark', jenis: 'ikon', nama: 'Landmark Indonesia', isi: [
    ['pulau komodo', 'Komodo Island', 'a rocky green island with a komodo dragon on the shore'], ['kawah ijen', 'Ijen Crater', 'a volcano crater with glowing blue fire and a turquoise lake'],
    ['danau kelimutu', 'Kelimutu Lakes', 'three small crater lakes in different colors: turquoise, dark green and brown'], ['masjid istiqlal', 'Istiqlal Mosque', 'a large white mosque with one big dome and a tall minaret'],
    ['gedung sate', 'Gedung Sate', 'a white colonial building with a central roof spire topped by six small skewer-like ornaments'], ['lawang sewu', 'lawang sewu', 'a long white colonial building with many arched doors and two small towers'],
    ['jembatan ampera', 'Ampera Bridge', 'a red bridge with two tall square towers over a river'], ['tugu jogja', 'Tugu Monument', 'a white pointed monument column with a golden tip at a crossroad'],
    ['pura ulun danu', 'Ulun Danu Temple', 'a Balinese temple with tall tiered black thatched roofs standing on a lake'], ['pulau derawan', 'Derawan Island', 'a white sand island with a wooden water villa and a sea turtle in clear blue water'],
    ['gunung rinjani', 'Mount Rinjani', 'a tall volcano with a crescent-shaped blue lake in its crater'], ['benteng rotterdam', 'Fort Rotterdam', 'an old fort with thick stone walls and a red-roofed white building inside'] ] },
  { id: 'ikon_hiasan', jenis: 'ikon', nama: 'Hiasan dan hadiah', isi: [
    ['bintang', 'star', 'a yellow star'], ['hati', 'heart', 'a red heart'], ['medali', 'medal', 'a gold medal'], ['piala', 'trophy', 'a gold trophy'],
    ['hadiah', 'gift', 'a wrapped gift box'], ['balon', 'balloon', 'a balloon'], ['kilau', 'sparkle', 'a sparkle'], ['pita', 'ribbon', 'a ribbon bow'],
    ['mahkota', 'crown', 'a crown'], ['stempel', 'stamp', 'a round stamp mark without text'], ['jempol', 'thumbs up', 'a thumbs-up hand'], ['celengan', 'piggy bank', 'a piggy bank'] ] }
];

/* ---------- ilustrasi byLia (gaya sampul novel) dan sampul novel ---------- */
KTT.gayaByLia = `STYLE: Soft painterly semi-anime illustration, the same look as a modern Indonesian romance novel cover.
Gentle dusk light in lavender, mauve and dusty rose, warm amber lamp glow, light rain or freshly wet pavement with soft reflections.
Everyday Indonesian setting, calm and wholesome mood. People appear only from behind or far away, faces never visible.
Clean composition with generous empty sky or wall space. No text, no letters, no numbers, no logos, no watermark, no border.`;
[
  ['bylia_cover', 'Sampul umum byLia', 'portrait 3:4. A quiet residential street at dusk after rain, a classic street lamp glowing warmly on the left, a young couple seen from behind sharing one dark umbrella and walking away hand in hand, small houses with lit windows, crescent moon in a lavender sky.'],
  ['bylia_meja', 'Meja teh & jurnal', 'square 1:1. A wooden desk by a rainy window at dusk: a cup of tea with steam, an open notebook with a pen, a small stack of books, a tiny potted plant, raindrops on the glass, warm desk lamp.'],
  ['bylia_pernikahan', 'Pernikahan sederhana', 'portrait 3:4. A simple Indonesian garden wedding at golden dusk: a bride in a modest white kebaya with a soft white hijab and a groom in a dark suit, seen from behind walking toward a flower arch with string lights, a few guests far away, petals in the air.'],
  ['bylia_perjalanan', 'Perjalanan', 'portrait 3:4. A small Indonesian railway station platform at golden hour, a traveller couple seen from behind with one suitcase and a backpack, an old-style station clock, mountains faintly in the distance, soft clouds.'],
  ['bylia_baca', 'Sudut baca', 'portrait 3:4. A cozy old bookstore cafe corner in a colonial-style building: wooden shelves full of books, a woman seen from behind reading in an armchair, a cup of coffee on a side table, rain outside the tall window, warm hanging lamps.'],
  ['bylia_menulis', 'Meja menulis', 'portrait 3:4. A writer\'s desk at night: an open laptop, handwritten notes and sticky notes on a cork board, a mug, a warm desk lamp, a window with city lights and light rain, nobody in the frame.'],
  ['bylia_ramadan', 'Ramadan & Lebaran', 'portrait 3:4. An Indonesian family seen from behind sitting on a house terrace at maghrib during Ramadan, paper lanterns and a ketupat decoration, a crescent moon in a lavender sky, plates of takjil on a low table.'],
  ['bylia_rumah', 'Rumah & taman', 'landscape 4:3. A small tidy Indonesian house with a front garden at early morning, potted plants, a bicycle by the fence, soft mist, pastel sky.']
].forEach(([id, nama, isi]) => KTT.pustakaLembar.push({ id, jenis: 'ilustrasi', nama, isi }));
KTT.pustakaLembar.push({ id: 'reseller_meja', jenis: 'ilustrasi', nama: 'Latar meja belajar (mockup Pabrik Reseller)', gaya: 'STYLE: realistic, bright, clean product photography, top-down flat lay, soft natural window light, gentle shadows, warm and cheerful colours. No text, no letters, no logos, no hands, no people.', isi: 'square 1:1. A light oak children\'s study desk seen from directly above. Colour pencils, crayons, a pair of small safety scissors, an eraser and a little potted plant placed only along the edges and corners. The whole middle of the desk (at least 75 percent of the picture) is empty wood, ready to place paper sheets on.' });
// lembar ikon untuk musim buatan sendiri di Pabrik Reseller
try { JSON.parse(localStorage.getItem('ktt-reseller-musim') || '[]').forEach(m => { const isi = String(m.ikon || '').split('\n').map(b => b.split('|').map(x => x.trim())).filter(b => b[0]).slice(0, 12).map(b => [b[0], b[1] || b[0], b[2] || b[1] || b[0]]); if (isi.length === 12) KTT.pustakaLembar.push({ id: 'ikon_musim_' + m.id, jenis: 'ikon', nama: 'Musim: ' + m.nama, isi }); }); } catch (e) { /* abaikan */ }
[1, 2, 3].forEach(n => KTT.pustakaLembar.push({ id: `sampul_novel_${n}`, jenis: 'sampul', nama: `Sampul novel ${n} (unggah dari Novela Studio)` }));

// prompt lengkap untuk satu entri pustaka
KTT.promptPustaka = function (e) {
  if (e.jenis === 'ilustrasi') return { lampiran: e.gaya ? [] : ['sampul novel byLia (opsional, sebagai acuan gaya)'], teks: `${e.gaya || KTT.gayaByLia}\n\nSCENE (${e.isi})` };
  if (e.jenis === 'sampul') return { lampiran: [], teks: 'Tidak perlu prompt: unduh gambar sampul final dari Novela Studio lalu unggah di sini.' };
  if (e.jenis === 'tokoh') {
    if (e.gambaran) return { lampiran: ['sheet_pipit.jpg'], teks: `${KTT.gayaStiker}\n\nSUBJECT: a NEW character drawn in exactly the same style as the attached sheet (sheet_pipit.jpg is a style reference only, do not copy her face or outfit): ${e.gambaran}, ${e.pose}. Square 1:1 image, the character centered with generous white margin on all sides.` };
    const lampiran = e.tokoh === 'pak_rt' ? 'sheet_pak_rt.jpg' : `sheet_${e.tokoh}.jpg`;
    return { lampiran: [lampiran], teks: `${KTT.gayaStiker}\n\nSUBJECT: exactly one character from the attached sheet (${lampiran}), ${e.pose}. Square 1:1 image, the character centered with generous white margin on all sides.` };
  }
  return { lampiran: [], teks: `${KTT.gayaIkon}\n${e.isi.map((x, i) => `${i + 1}. ${x[2]}`).join('\n')}` };
};
