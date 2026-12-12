/* Pabrik Reseller: bank kata bawaan (Indonesia dan English). Bisa diubah dari dashboard (disimpan di localStorage 'ktt-reseller-kata').
   Format teks per baris; tanda | memisahkan kolom. */
window.KTT = window.KTT || {};
(function () {
  'use strict';
  const R = (KTT.R = KTT.R || {});

  const bawaan = {
    // fonik Indonesia: huruf | kata (suku kata terbuka dulu)
    fonik_id: `b | baju, buku, bola, batu, bibi, bulu, bebek, botol
m | mata, madu, meja, muka, mama, mobil, mangga, mie
p | padi, pita, paku, pipi, pena, payung, pisang, pintu
t | tali, topi, tahu, tiga, tebu, tamu, tomat, tas
d | dadu, dasi, duri, dagu, desa, daun, domba, dua
s | sapi, susu, sate, sofa, sapu, siku, sepatu, semut
k | kaki, kuda, kopi, kura, kayu, kue, kucing, kelinci
l | lima, lele, labu, lidi, lucu, lupa, lampu, layang
n | nasi, nada, nama, nota, nuri, nanas, nenek, nyiur
g | gigi, gula, guru, gaya, gajah, gelas, gitar, gunung
r | rusa, roti, raja, roda, ratu, rumah, rambut, rumput
j | jari, jamu, jahe, jeli, jala, jeruk, jagung, jendela
c | cucu, cuci, cari, cita, cuka, cabai, cicak, cangkir
h | hari, hati, hiu, hobi, hujan, hidung, harimau, hadiah
w | waru, wali, wajah, wajan, warna, wortel, wisata, wangi
y | yoyo, yuyu, yoga, yakin, yatim
f | foto, fajar, fosil, film, fakta
z | zebra, zaitun, zona, zamrud`,
    // phonics English: letter | sound hint | words
    fonik_en: `a | /a/ as in apple | apple, ant, alligator, astronaut, ax
b | /b/ as in ball | ball, bear, bus, bed, banana, bee
c | /k/ as in cat | cat, cup, car, cake, cow, carrot
d | /d/ as in dog | dog, duck, door, drum, doll, dinosaur
e | /e/ as in egg | egg, elephant, elf, envelope, elbow
f | /f/ as in fish | fish, fox, frog, fan, feather, flower
g | /g/ as in goat | goat, gift, girl, gum, guitar, garden
h | /h/ as in hat | hat, horse, house, hen, hand, heart
i | /i/ as in igloo | igloo, insect, ink, inch, iguana
j | /j/ as in jam | jam, jar, jet, juice, jelly, jacket
k | /k/ as in kite | kite, key, kangaroo, king, kitten, koala
l | /l/ as in lion | lion, leaf, lamp, lemon, log, ladder
m | /m/ as in moon | moon, mouse, milk, map, monkey, mushroom
n | /n/ as in nest | nest, net, nose, nut, nine, nurse
o | /o/ as in octopus | octopus, ox, otter, olive, ostrich
p | /p/ as in pig | pig, pen, pizza, pear, pencil, panda
q | /kw/ as in queen | queen, quilt, question, quail, quiet
r | /r/ as in rabbit | rabbit, rain, ring, rocket, rose, robot
s | /s/ as in sun | sun, sock, star, snake, seal, spoon
t | /t/ as in tree | tree, tiger, turtle, tent, top, tomato
u | /u/ as in umbrella | umbrella, up, under, uncle, upset
v | /v/ as in van | van, vase, violin, vest, volcano
w | /w/ as in web | web, whale, watch, window, worm, wagon
x | /ks/ as in box | box, fox, six, ox, wax
y | /y/ as in yo-yo | yo-yo, yak, yarn, yellow, yogurt
z | /z/ as in zebra | zebra, zoo, zipper, zero, zigzag`,
    keluarga_kata_en: `at | cat, hat, bat, mat, rat, sat
an | can, fan, man, pan, van, ran
ap | cap, map, tap, nap, lap
ag | bag, rag, tag, wag
ig | pig, big, dig, wig, fig
in | pin, bin, fin, win, tin
it | sit, hit, bit, kit, fit
ip | lip, hip, dip, zip, tip
op | top, hop, mop, pop
ot | hot, dot, pot, cot, not
og | dog, log, fog, jog, hog
ug | bug, hug, mug, rug, jug
un | sun, run, bun, fun
ut | cut, nut, hut, but
et | net, pet, wet, jet, vet
en | hen, pen, ten, men
ed | bed, red, fed, led`,
    kata_sering_id: `ini, itu, dan, aku, kamu, di, ke, ada, mau, suka, yang, tidak, main, makan, minum, pergi, besar, kecil, satu, dua, lihat, punya, mana, apa, siapa, sudah, belum, bisa, ayo, mari`,
    kata_sering_en: `the, and, is, a, I, to, it, in, you, see, we, my, can, like, go, me, he, she, look, said, here, up, down, play, big, little, red, blue, for, come`,
    kalimat_id: `Ini bola merah.
Ibu beli roti.
Adik suka susu.
Kakak baca buku.
Ayah cuci mobil.
Kucing itu tidur.
Aku makan apel.
Bunga itu wangi.
Matahari terbit pagi.
Ikan ada di kolam.
Nenek minum teh.
Dodi naik sepeda.
Rani suka kue.
Ada dua bebek.
Topi itu biru.
Kami main bola.
Bapak tanam padi.
Bulan bersinar malam.
Sapi makan rumput.
Aku cuci tangan.
Kakak pakai sepatu.
Mama masak nasi.
Adik main pasir.
Burung itu terbang.`,
    kalimat_en: `I see a cat.
The sun is hot.
The dog can run.
I like red apples.
Mom has a big hat.
The fish is in the pond.
We play with a ball.
Dad can fix the car.
The bird can fly.
I have two pens.
The cup is on the box.
A frog can hop.
My bag is blue.
The bus is big.
I can see the moon.
The cake is sweet.
We go to the park.
The pig is in the mud.
She has a pet hen.
He can kick the ball.
The bee is on a flower.
It is a sunny day.
I can read a book.
Look at the kite.`,
    // teka-teki silang: KATA | petunjuk
    tts_id: `GAJAH | Hewan besar berbelalai
PELANGI | Muncul setelah hujan, berwarna-warni
BULAN | Bersinar di langit malam
MATAHARI | Bintang yang paling dekat dengan bumi
SEPEDA | Kendaraan beroda dua yang dikayuh
PENSIL | Alat tulis yang bisa dihapus
JERAPAH | Hewan berleher sangat panjang
PAYUNG | Dipakai saat hujan
DOKTER | Orang yang merawat orang sakit
KAMUS | Buku berisi arti kata
SEMUT | Serangga kecil yang suka gula
PISANG | Buah berwarna kuning dan panjang
KUPU | Serangga bersayap indah, ditulis dua kali
AWAN | Kumpulan uap air di langit
LAUT | Air asin yang sangat luas
GUNUNG | Tanah yang sangat tinggi
KERETA | Kendaraan panjang di atas rel
JAM | Alat penunjuk waktu
GURU | Orang yang mengajar di kelas
PETANI | Orang yang menanam padi
KOMPAS | Alat penunjuk arah
SEMANGKA | Buah besar, hijau di luar, merah di dalam
HUJAN | Air yang turun dari awan
PANTAI | Tempat pasir bertemu laut
BINTANG | Titik bercahaya di langit malam
KELINCI | Hewan bertelinga panjang, suka wortel
DAUN | Bagian tumbuhan yang berwarna hijau
AKAR | Bagian tumbuhan di dalam tanah
TELUR | Dihasilkan oleh ayam
MADU | Cairan manis buatan lebah
BUKU | Tempat kita membaca cerita
PESAWAT | Kendaraan yang terbang di udara
KAPAL | Kendaraan besar di laut
SINGA | Raja hutan
ROTI | Makanan dari tepung yang dipanggang
SUSU | Minuman putih dari sapi
TOMAT | Buah merah untuk sambal
ULAR | Hewan melata tanpa kaki
BURUNG | Hewan bersayap dan berbulu
KAKI | Bagian tubuh untuk berjalan
MATA | Bagian tubuh untuk melihat
TELINGA | Bagian tubuh untuk mendengar
PASAR | Tempat orang berjual beli
SEKOLAH | Tempat murid belajar
RUMAH | Tempat kita tinggal
LAMPU | Menerangi ruangan saat gelap
CERMIN | Kaca untuk melihat diri sendiri
SAPU | Alat untuk membersihkan lantai
GITAR | Alat musik berdawai enam
DRUM | Alat musik yang dipukul
PIZZA | Makanan bulat dari Italia
ES | Air yang membeku
API | Panas dan menyala
BUMI | Planet tempat kita tinggal
PLANET | Mengorbit matahari, contohnya Mars
MAGNET | Menarik paku dan besi
TULANG | Rangka di dalam tubuh
GIGI | Dipakai untuk mengunyah
SABUN | Dipakai untuk mencuci tangan
HARIMAU | Kucing besar bergaris`,
    tts_en: `ELEPHANT | A big animal with a trunk
RAINBOW | Colorful arc after the rain
MOON | It shines in the night sky
SUN | The star closest to Earth
BICYCLE | A two-wheeled ride you pedal
PENCIL | You can erase what it writes
GIRAFFE | Animal with a very long neck
UMBRELLA | Keeps you dry in the rain
DOCTOR | Helps sick people get well
ANT | A tiny insect that loves sugar
BANANA | A long yellow fruit
CLOUD | White and fluffy in the sky
OCEAN | A huge body of salty water
MOUNTAIN | Very high land
TRAIN | It runs on rails
CLOCK | It tells the time
TEACHER | Works in a classroom
FARMER | Grows food on a farm
COMPASS | It shows north
WATERMELON | Green outside, red inside
RAIN | Water falling from clouds
BEACH | Where sand meets the sea
STAR | A tiny light in the night sky
RABBIT | Long ears, loves carrots
LEAF | The green part of a plant
ROOT | The part of a plant under the ground
EGG | A hen lays it
HONEY | Sweet food made by bees
BOOK | You read stories in it
PLANE | It flies in the sky
SHIP | A big boat
LION | King of the jungle
BREAD | Baked food made from flour
MILK | A white drink from cows
TOMATO | A red fruit used in salads
SNAKE | A long animal with no legs
BIRD | It has wings and feathers
FOOT | You stand on it
EYE | You see with it
EAR | You hear with it
MARKET | A place to buy and sell
SCHOOL | Where students learn
HOUSE | A place to live
LAMP | It lights up a room
MIRROR | You see yourself in it
BROOM | You sweep the floor with it
GUITAR | It has six strings
DRUM | You hit it to make music
PIZZA | A round food from Italy
ICE | Frozen water
FIRE | Hot and bright
EARTH | The planet we live on
PLANET | Mars is one
MAGNET | It pulls iron things
BONE | Part of a skeleton
TOOTH | You chew with it
SOAP | You wash your hands with it
TIGER | A big striped cat
PANDA | A black and white bear
OWL | A bird awake at night`,
    pesan_id: `LUMBA LUMBA TIDUR DENGAN SATU MATA TERBUKA
SIPUT BISA TIDUR SELAMA TIGA TAHUN
LEBAH MEMBUAT MADU DARI BUNGA
GURITA PUNYA TIGA JANTUNG
BULAN TIDAK PUNYA CAHAYA SENDIRI
JERAPAH TIDUR SANGAT SEBENTAR
MADU TIDAK PERNAH BASI
KUCING MENGHABISKAN SEPARUH HARI UNTUK TIDUR
SEMUT BISA MENGANGKAT BEBAN BERAT
KUPU KUPU MERASAKAN RASA DENGAN KAKINYA
HARI INI KITA MAKAN ES KRIM
HADIAH TERSEMBUNYI DI BAWAH BANTAL
JANGAN LUPA MINUM AIR PUTIH
KAMU HEBAT HARI INI
AYO BERMAIN DI TAMAN SORE INI
BACA SATU BUKU SEBELUM TIDUR
MARS DISEBUT PLANET MERAH
PAUS BIRU ADALAH HEWAN TERBESAR
BAMBU BISA TUMBUH SANGAT CEPAT
KOMODO HANYA ADA DI INDONESIA
JANTUNG BERDETAK SETIAP HARI TANPA LELAH
PELANGI PUNYA TUJUH WARNA
ES BATU MENGAPUNG DI AIR
TERIMA KASIH SUDAH MEMBANTU
SENYUMMU MEMBUAT ORANG SENANG`,
    pesan_en: `DOLPHINS SLEEP WITH ONE EYE OPEN
A SNAIL CAN SLEEP FOR THREE YEARS
BEES MAKE HONEY FROM FLOWERS
AN OCTOPUS HAS THREE HEARTS
THE MOON HAS NO LIGHT OF ITS OWN
HONEY NEVER GOES BAD
CATS SLEEP FOR HALF THE DAY
ANTS CAN LIFT HEAVY THINGS
BUTTERFLIES TASTE WITH THEIR FEET
WE ARE HAVING ICE CREAM TODAY
THE GIFT IS UNDER THE PILLOW
REMEMBER TO DRINK WATER
YOU DID A GREAT JOB TODAY
LETS PLAY IN THE PARK
READ ONE BOOK BEFORE BED
MARS IS THE RED PLANET
THE BLUE WHALE IS THE BIGGEST ANIMAL
BAMBOO GROWS VERY FAST
YOUR HEART BEATS ALL DAY
A RAINBOW HAS SEVEN COLORS
ICE FLOATS ON WATER
THANK YOU FOR HELPING
YOUR SMILE MAKES PEOPLE HAPPY
OWLS CAN TURN THEIR HEADS
SHARKS HAVE NO BONES`,
    ngobrol_id: `Apa hal paling lucu hari ini?
Kalau bisa jadi hewan, mau jadi apa?
Makanan apa yang paling kamu suka?
Siapa yang membuatmu tersenyum hari ini?
Kalau punya kekuatan super, apa yang kamu pilih?
Tempat mana yang ingin kamu kunjungi?
Apa yang membuatmu bangga minggu ini?
Mainan apa yang paling kamu sayangi?
Kalau jadi guru sehari, apa yang kamu ajarkan?
Apa hal baru yang kamu pelajari?
Lagu apa yang ingin kamu nyanyikan sekarang?
Kalau bisa terbang, mau ke mana dulu?
Apa yang paling kamu suka dari keluarga kita?
Hal apa yang membuatmu takut?
Siapa teman terbaikmu dan kenapa?
Kalau punya robot, tugasnya apa?
Apa mimpi paling aneh yang pernah kamu alami?
Mau jadi apa kalau sudah besar?
Warna apa yang paling cocok untuk hari ini?
Kalau bisa membuat kue, rasanya apa?
Apa yang bisa kita lakukan bersama akhir pekan ini?
Hewan apa yang paling lucu menurutmu?
Kapan terakhir kamu merasa sangat senang?
Kalau rumah kita bisa bicara, ia bilang apa?
Apa yang ingin kamu ucapkan terima kasih hari ini?
Buku apa yang ingin kamu baca lagi?
Kalau menjadi raja sehari, apa aturannya?
Bagaimana cara membuat teman yang sedih jadi senang?
Apa permainan terbaik yang pernah kita mainkan?
Kalau bisa mengecilkan diri, mau ke mana?`,
    ngobrol_en: `What was the funniest thing today?
If you could be an animal, what would you be?
What is your favorite food?
Who made you smile today?
If you had a superpower, what would it be?
Where would you love to visit?
What are you proud of this week?
Which toy do you love the most?
If you were a teacher for a day, what would you teach?
What new thing did you learn?
What song do you want to sing right now?
If you could fly, where would you go first?
What do you love most about our family?
What makes you feel scared?
Who is your best friend and why?
If you had a robot, what would it do?
What is the silliest dream you have had?
What do you want to be when you grow up?
What color fits today best?
If you could bake a cake, what flavor would it be?
What can we do together this weekend?
Which animal is the cutest?
When did you last feel really happy?
If our house could talk, what would it say?
Who do you want to thank today?
Which book do you want to read again?
If you were king or queen for a day, what would the rule be?
How can we cheer up a sad friend?
What is the best game we have played?
If you could shrink, where would you go?`,
    gaya_id: `Lompat seperti katak 5 kali
Terbang seperti burung
Berjalan seperti gajah
Berenang seperti ikan
Merangkak seperti kucing
Berdiri satu kaki seperti bangau
Melompat seperti kelinci
Mengaum seperti singa
Menari seperti kupu-kupu
Merayap seperti ular
Berputar 3 kali
Tepuk tangan 10 kali
Sentuh jari kaki
Berjalan mundur 5 langkah
Pura-pura menyikat gigi
Pura-pura makan mi
Pura-pura mendayung perahu
Pura-pura menyetir mobil
Pura-pura membaca buku
Pura-pura tidur lalu bangun
Peluk orang di sebelahmu
Buat wajah paling lucu
Jalan jinjit pelan-pelan
Goyangkan badan seperti pohon tertiup angin`,
    gaya_en: `Hop like a frog 5 times
Fly like a bird
Walk like an elephant
Swim like a fish
Crawl like a cat
Stand on one leg like a flamingo
Jump like a bunny
Roar like a lion
Dance like a butterfly
Slither like a snake
Spin around 3 times
Clap 10 times
Touch your toes
Walk backward 5 steps
Pretend to brush your teeth
Pretend to eat noodles
Pretend to row a boat
Pretend to drive a car
Pretend to read a book
Pretend to sleep, then wake up
Hug the person next to you
Make your silliest face
Tiptoe very slowly
Sway like a tree in the wind`,
    nama_id: `Ani, Budi, Citra, Dodi, Eka, Fajar, Gita, Hana, Indra, Joko, Kirana, Lia, Made, Nisa, Oki, Putri, Raka, Sari, Tono, Umar, Vina, Wulan, Yoga, Zahra`,
    nama_en: `Amy, Ben, Chloe, Dan, Emma, Finn, Grace, Harry, Ivy, Jack, Kate, Leo, Mia, Noah, Olive, Paul, Rose, Sam, Tom, Una, Vic, Will, Zoe, Lily`
  };
  R.kataBawaan = bawaan;
  const KUNCI = 'ktt-reseller-kata';
  let ubah = {};
  try { ubah = JSON.parse(localStorage.getItem(KUNCI) || '{}'); } catch (e) { ubah = {}; }
  R.kataMentah = k => (ubah[k] != null && String(ubah[k]).trim() ? ubah[k] : bawaan[k]) || '';
  R.simpanKata = function (baru) { ubah = Object.assign({}, ubah, baru); try { localStorage.setItem(KUNCI, JSON.stringify(ubah)); } catch (e) {} };
  R.kembalikanKata = function (k) { if (k) delete ubah[k]; else ubah = {}; try { localStorage.setItem(KUNCI, JSON.stringify(ubah)); } catch (e) {} };
  R.baris = k => R.kataMentah(k).split('\n').map(s => s.trim()).filter(Boolean);
  R.daftar = k => R.kataMentah(k).split(/[,\n]/).map(s => s.trim()).filter(Boolean);
  R.kolom = k => R.baris(k).map(b => b.split('|').map(s => s.trim()));
  // pilih per bahasa; 'dwi' memakai Indonesia kecuali diminta lain
  R.bank = (dasar, bhs) => (bhs === 'en' ? dasar + '_en' : dasar + '_id');

  /* ---------- sains sederhana (usia 7-10) ----------
     tiap topik: judul, fakta (4), benar/salah (4: [teks, benar?]), kata penting (untuk isian), percobaan (langkah) */
  R.sains = [
    { k: 'tumbuhan', judul: { id: 'Bagian-bagian tumbuhan', en: 'Parts of a plant' }, ikon: 'bunga',
      fakta: { id: ['Akar menyerap air dari dalam tanah.', 'Batang membawa air ke daun dan menopang tumbuhan.', 'Daun membuat makanan dengan bantuan cahaya matahari.', 'Bunga menjadi tempat biji dan buah terbentuk.'],
        en: ['Roots take in water from the soil.', 'The stem carries water to the leaves and holds the plant up.', 'Leaves make food using sunlight.', 'Flowers are where seeds and fruit begin.'] },
      kata: { id: ['akar', 'batang', 'daun', 'bunga'], en: ['roots', 'stem', 'leaves', 'flowers'] },
      bs: { id: [['Daun membuat makanan dengan cahaya matahari.', true], ['Akar tumbuh di udara.', false], ['Batang menopang tumbuhan.', true], ['Tumbuhan tidak butuh air.', false]],
        en: [['Leaves make food with sunlight.', true], ['Roots grow in the air.', false], ['The stem holds the plant up.', true], ['Plants do not need water.', false]] },
      coba: { id: ['Taruh seledri di gelas berisi air berwarna.', 'Tunggu satu hari.', 'Lihat warna daunnya.', 'Gambar apa yang kamu lihat.'], en: ['Put a celery stick in a glass of colored water.', 'Wait one day.', 'Look at the color of the leaves.', 'Draw what you see.'] } },
    { k: 'air', judul: { id: 'Siklus air', en: 'The water cycle' }, ikon: 'awan',
      fakta: { id: ['Matahari memanaskan air laut sehingga menguap.', 'Uap air naik dan berkumpul menjadi awan.', 'Awan yang berat menurunkan hujan.', 'Air hujan mengalir kembali ke sungai dan laut.'],
        en: ['The sun heats seawater so it evaporates.', 'Water vapor rises and forms clouds.', 'Heavy clouds drop rain.', 'Rainwater flows back to rivers and the sea.'] },
      kata: { id: ['menguap', 'awan', 'hujan', 'laut'], en: ['evaporates', 'clouds', 'rain', 'sea'] },
      bs: { id: [['Awan terbuat dari uap air.', true], ['Hujan turun dari tanah.', false], ['Matahari membuat air menguap.', true], ['Air laut tidak pernah berpindah.', false]],
        en: [['Clouds are made of water vapor.', true], ['Rain falls from the ground.', false], ['The sun makes water evaporate.', true], ['Seawater never moves.', false]] },
      coba: { id: ['Tutup mangkuk air hangat dengan plastik.', 'Taruh es batu di atas plastik.', 'Tunggu 10 menit.', 'Amati tetes air di bawah plastik.'], en: ['Cover a bowl of warm water with plastic wrap.', 'Put ice cubes on top of the plastic.', 'Wait 10 minutes.', 'Look for water drops under the plastic.'] } },
    { k: 'wujud', judul: { id: 'Wujud benda', en: 'States of matter' }, ikon: 'gelas',
      fakta: { id: ['Benda padat punya bentuk tetap, seperti batu.', 'Benda cair mengikuti bentuk wadahnya, seperti air.', 'Benda gas mengisi seluruh ruang, seperti udara.', 'Es bisa mencair menjadi air bila dipanaskan.'],
        en: ['Solids keep their shape, like a rock.', 'Liquids take the shape of their container, like water.', 'Gases fill all the space, like air.', 'Ice melts into water when it gets warm.'] },
      kata: { id: ['padat', 'cair', 'gas', 'mencair'], en: ['solids', 'liquids', 'gases', 'melts'] },
      bs: { id: [['Batu adalah benda padat.', true], ['Udara adalah benda cair.', false], ['Air mengikuti bentuk gelas.', true], ['Es tidak bisa mencair.', false]],
        en: [['A rock is a solid.', true], ['Air is a liquid.', false], ['Water takes the shape of a glass.', true], ['Ice can never melt.', false]] },
      coba: { id: ['Taruh es batu di piring.', 'Letakkan di tempat yang terkena matahari.', 'Catat waktu sampai es mencair.', 'Tulis wujud sebelum dan sesudahnya.'], en: ['Put an ice cube on a plate.', 'Place it in the sun.', 'Time how long it takes to melt.', 'Write the state before and after.'] } },
    { k: 'indra', judul: { id: 'Panca indra', en: 'Our five senses' }, ikon: 'kucing',
      fakta: { id: ['Mata untuk melihat.', 'Telinga untuk mendengar.', 'Hidung untuk mencium bau.', 'Lidah untuk mengecap rasa dan kulit untuk meraba.'],
        en: ['Eyes help us see.', 'Ears help us hear.', 'The nose helps us smell.', 'The tongue tastes and the skin feels.'] },
      kata: { id: ['melihat', 'mendengar', 'bau', 'rasa'], en: ['see', 'hear', 'smell', 'tastes'] },
      bs: { id: [['Kita mendengar dengan telinga.', true], ['Kita melihat dengan hidung.', false], ['Lidah mengecap rasa manis.', true], ['Kulit tidak bisa merasakan panas.', false]],
        en: [['We hear with our ears.', true], ['We see with our nose.', false], ['The tongue tastes sweet food.', true], ['Skin cannot feel heat.', false]] },
      coba: { id: ['Tutup mata seorang teman.', 'Beri dia buah untuk dicium baunya.', 'Minta dia menebak namanya.', 'Catat berapa tebakan yang benar.'], en: ['Cover a friend\'s eyes.', 'Let them smell a fruit.', 'Ask them to guess it.', 'Count the right guesses.'] } },
    { k: 'magnet', judul: { id: 'Magnet', en: 'Magnets' }, ikon: 'kunci',
      fakta: { id: ['Magnet menarik benda dari besi.', 'Magnet punya dua kutub: utara dan selatan.', 'Kutub yang sama saling menolak.', 'Kutub yang berbeda saling menarik.'],
        en: ['Magnets pull things made of iron.', 'A magnet has two poles: north and south.', 'Like poles push each other away.', 'Opposite poles pull together.'] },
      kata: { id: ['besi', 'kutub', 'menolak', 'menarik'], en: ['iron', 'poles', 'away', 'together'] },
      bs: { id: [['Magnet menarik paku besi.', true], ['Magnet menarik kertas.', false], ['Kutub sama saling menolak.', true], ['Magnet hanya punya satu kutub.', false]],
        en: [['A magnet pulls an iron nail.', true], ['A magnet pulls paper.', false], ['Like poles push away.', true], ['A magnet has only one pole.', false]] },
      coba: { id: ['Kumpulkan 8 benda kecil di rumah.', 'Dekatkan magnet ke tiap benda.', 'Pisahkan yang tertarik dan tidak.', 'Tulis hasilnya di tabel.'], en: ['Collect 8 small things at home.', 'Bring a magnet close to each one.', 'Sort what sticks and what does not.', 'Write the results in the table.'] } },
    { k: 'apung', judul: { id: 'Tenggelam atau terapung', en: 'Sink or float' }, ikon: 'perahu',
      fakta: { id: ['Benda ringan seperti daun biasanya terapung.', 'Benda berat seperti batu biasanya tenggelam.', 'Kapal besar terapung karena bentuknya.', 'Air asin membuat benda lebih mudah terapung.'],
        en: ['Light things like leaves usually float.', 'Heavy things like rocks usually sink.', 'Big ships float because of their shape.', 'Salty water helps things float.'] },
      kata: { id: ['terapung', 'tenggelam', 'bentuknya', 'asin'], en: ['float', 'sink', 'shape', 'salty'] },
      bs: { id: [['Batu biasanya tenggelam.', true], ['Daun kering biasanya tenggelam.', false], ['Kapal bisa terapung.', true], ['Air asin membuat benda tenggelam lebih cepat.', false]],
        en: [['A rock usually sinks.', true], ['A dry leaf usually sinks.', false], ['A ship can float.', true], ['Salty water makes things sink faster.', false]] },
      coba: { id: ['Siapkan baskom berisi air.', 'Masukkan sendok, daun, tutup botol, dan koin.', 'Amati mana yang terapung.', 'Lingkari hasilnya di tabel.'], en: ['Fill a tub with water.', 'Drop in a spoon, a leaf, a bottle cap and a coin.', 'Watch which ones float.', 'Circle the results in the table.'] } },
    { k: 'cahaya', judul: { id: 'Cahaya dan bayangan', en: 'Light and shadows' }, ikon: 'matahari',
      fakta: { id: ['Cahaya bergerak lurus.', 'Bayangan terbentuk saat cahaya terhalang benda.', 'Bayangan panjang saat matahari rendah.', 'Bayangan pendek saat siang hari.'],
        en: ['Light travels in straight lines.', 'A shadow forms when an object blocks light.', 'Shadows are long when the sun is low.', 'Shadows are short at noon.'] },
      kata: { id: ['lurus', 'bayangan', 'panjang', 'pendek'], en: ['straight', 'shadow', 'long', 'short'] },
      bs: { id: [['Bayangan terbentuk karena cahaya terhalang.', true], ['Cahaya bergerak berbelok-belok.', false], ['Siang hari bayangan pendek.', true], ['Bayangan muncul di ruangan gelap gulita.', false]],
        en: [['Shadows form when light is blocked.', true], ['Light travels in zigzags.', false], ['At noon shadows are short.', true], ['Shadows appear in total darkness.', false]] },
      coba: { id: ['Berdiri di luar pada pagi hari.', 'Minta teman menandai ujung bayanganmu.', 'Ulangi saat siang dan sore.', 'Bandingkan panjangnya.'], en: ['Stand outside in the morning.', 'Ask a friend to mark the end of your shadow.', 'Do it again at noon and in the afternoon.', 'Compare the lengths.'] } },
    { k: 'kupu', judul: { id: 'Siklus hidup kupu-kupu', en: 'Butterfly life cycle' }, ikon: 'kupu',
      fakta: { id: ['Kupu-kupu bertelur di daun.', 'Telur menetas menjadi ulat.', 'Ulat membungkus diri menjadi kepompong.', 'Dari kepompong keluar kupu-kupu.'],
        en: ['A butterfly lays eggs on a leaf.', 'An egg hatches into a caterpillar.', 'The caterpillar becomes a chrysalis.', 'A butterfly comes out of the chrysalis.'] },
      kata: { id: ['telur', 'ulat', 'kepompong', 'kupu-kupu'], en: ['eggs', 'caterpillar', 'chrysalis', 'butterfly'] },
      bs: { id: [['Ulat menetas dari telur.', true], ['Kupu-kupu langsung lahir bersayap.', false], ['Kepompong muncul sebelum kupu-kupu.', true], ['Ulat bertelur di air.', false]],
        en: [['A caterpillar hatches from an egg.', true], ['A butterfly is born with wings.', false], ['The chrysalis comes before the butterfly.', true], ['Caterpillars lay eggs in water.', false]] },
      coba: { id: ['Cari daun yang berlubang di taman.', 'Lihat apakah ada ulat atau telur.', 'Gambar apa yang kamu temukan.', 'Kembalikan semua ke tempatnya.'], en: ['Look for leaves with holes in a garden.', 'Check for eggs or caterpillars.', 'Draw what you find.', 'Put everything back.'] } },
    { k: 'rantai', judul: { id: 'Rantai makanan', en: 'Food chains' }, ikon: 'daun',
      fakta: { id: ['Tumbuhan membuat makanannya sendiri.', 'Hewan pemakan tumbuhan disebut herbivora.', 'Hewan pemakan daging disebut karnivora.', 'Hewan pemakan keduanya disebut omnivora.'],
        en: ['Plants make their own food.', 'Animals that eat plants are herbivores.', 'Animals that eat meat are carnivores.', 'Animals that eat both are omnivores.'] },
      kata: { id: ['tumbuhan', 'herbivora', 'karnivora', 'omnivora'], en: ['plants', 'herbivores', 'carnivores', 'omnivores'] },
      bs: { id: [['Sapi adalah herbivora.', true], ['Singa memakan rumput.', false], ['Tumbuhan membuat makanannya sendiri.', true], ['Ulat adalah karnivora.', false]],
        en: [['A cow is a herbivore.', true], ['A lion eats grass.', false], ['Plants make their own food.', true], ['A caterpillar is a carnivore.', false]] },
      coba: { id: ['Pilih satu hewan di sekitar rumah.', 'Amati apa yang dimakannya.', 'Gambar rantai makanannya.', 'Tulis apakah ia herbivora, karnivora, atau omnivora.'], en: ['Pick an animal near your home.', 'Watch what it eats.', 'Draw its food chain.', 'Write if it is a herbivore, carnivore or omnivore.'] } },
    { k: 'surya', judul: { id: 'Tata surya', en: 'The solar system' }, ikon: 'roket',
      fakta: { id: ['Matahari berada di pusat tata surya.', 'Ada delapan planet yang mengelilingi matahari.', 'Bumi adalah planet ketiga dari matahari.', 'Jupiter adalah planet terbesar.'],
        en: ['The sun is at the center of the solar system.', 'Eight planets go around the sun.', 'Earth is the third planet from the sun.', 'Jupiter is the biggest planet.'] },
      kata: { id: ['pusat', 'delapan', 'ketiga', 'Jupiter'], en: ['center', 'Eight', 'third', 'Jupiter'] },
      bs: { id: [['Bumi mengelilingi matahari.', true], ['Bulan adalah sebuah planet.', false], ['Jupiter planet terbesar.', true], ['Ada dua puluh planet di tata surya.', false]],
        en: [['Earth goes around the sun.', true], ['The moon is a planet.', false], ['Jupiter is the biggest planet.', true], ['There are twenty planets.', false]] },
      coba: { id: ['Siapkan 8 bola dari kertas dengan ukuran berbeda.', 'Urutkan dari yang paling dekat ke matahari.', 'Tempel di kertas panjang.', 'Tulis nama tiap planet.'], en: ['Make 8 paper balls of different sizes.', 'Order them from closest to the sun.', 'Stick them on a long paper.', 'Label each planet.'] } },
    { k: 'bunyi', judul: { id: 'Bunyi', en: 'Sound' }, ikon: 'lonceng',
      fakta: { id: ['Bunyi terjadi karena benda bergetar.', 'Bunyi merambat lewat udara.', 'Bunyi juga bisa merambat lewat air dan benda padat.', 'Telinga menangkap getaran bunyi.'],
        en: ['Sound happens when things vibrate.', 'Sound travels through air.', 'Sound can also travel through water and solids.', 'Our ears catch sound vibrations.'] },
      kata: { id: ['bergetar', 'udara', 'air', 'telinga'], en: ['vibrate', 'air', 'water', 'ears'] },
      bs: { id: [['Bunyi berasal dari getaran.', true], ['Bunyi tidak bisa lewat air.', false], ['Telinga menangkap bunyi.', true], ['Benda diam selalu berbunyi keras.', false]],
        en: [['Sound comes from vibrations.', true], ['Sound cannot travel through water.', false], ['Ears catch sound.', true], ['Still objects always make loud sounds.', false]] },
      coba: { id: ['Buat telepon dari dua gelas plastik dan benang.', 'Tarik benang sampai kencang.', 'Bicara pelan di satu gelas.', 'Catat apakah temanmu mendengar.'], en: ['Make a phone from two cups and a string.', 'Pull the string tight.', 'Whisper into one cup.', 'Write if your friend can hear you.'] } },
    { k: 'sehat', judul: { id: 'Makanan sehat', en: 'Healthy food' }, ikon: 'apel',
      fakta: { id: ['Sayur dan buah memberi vitamin.', 'Nasi dan roti memberi tenaga.', 'Telur, ikan, dan tempe membantu tubuh tumbuh.', 'Air putih menjaga tubuh tetap segar.'],
        en: ['Fruits and vegetables give us vitamins.', 'Rice and bread give us energy.', 'Eggs, fish and beans help the body grow.', 'Water keeps the body fresh.'] },
      kata: { id: ['vitamin', 'tenaga', 'tumbuh', 'segar'], en: ['vitamins', 'energy', 'grow', 'fresh'] },
      bs: { id: [['Buah memberi vitamin.', true], ['Permen adalah makanan pokok.', false], ['Air putih baik untuk tubuh.', true], ['Sayur membuat tubuh lemah.', false]],
        en: [['Fruit gives us vitamins.', true], ['Candy is a main meal.', false], ['Water is good for the body.', true], ['Vegetables make us weak.', false]] },
      coba: { id: ['Catat semua yang kamu makan hari ini.', 'Beri warna hijau untuk buah dan sayur.', 'Hitung berapa porsi yang kamu makan.', 'Buat rencana menu besok.'], en: ['List everything you eat today.', 'Color fruits and vegetables green.', 'Count your servings.', 'Plan tomorrow\'s menu.'] } }
  ];
})();
