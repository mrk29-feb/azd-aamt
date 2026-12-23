/* Studio Kos 3D · ramuan cerita: niche, hook, taruhan, bentuk, genre, jenis akhir. Hanya data dan pengenal kata, dipakai prompt, pemeriksa, dan halaman. */
const s = v => String(v ?? '').trim();
export const NICHE = 'Drama sehari-hari, diceritakan kucing paling judes se-kos';
/* tiap cerita bisa membuat tokohnya kehilangan salah satu dari ini */
export const TARUHAN = { uang: ['Uang', 'uang, barang, atau pekerjaan'], muka: ['Muka', 'malu, gengsi, atau nama baik di depan orang'], hati: ['Hati', 'hubungan dengan orang yang dia pedulikan'] };
export const namaTaruhan = id => TARUHAN[id]?.[0] || '';
export function kenaliTaruhan(b) { const t = s(b).toLowerCase(); if (TARUHAN[t]) return t; return /muka|malu|gengsi|nama baik|harga diri|reputasi/.test(t) ? 'muka' : /hati|cinta|sahabat|teman|keluarga|hubungan|kangen|mantan/.test(t) ? 'hati' : /uang|duit|rupiah|barang|kerja|gaji/.test(t) ? 'uang' : ''; }
export const BENTUK = {
  tantangan: 'TANTANGAN: tokoh utama menantang diri atau ditantang orang lain melakukan satu hal kecil, lalu keadaan terus menggodanya. Penonton menunggu: berhasil atau tidak?',
  runyam: 'MASALAH KECIL YANG MAKIN RUNYAM: ada satu masalah sepele. Tiap usaha membereskannya masuk akal, tetapi justru melahirkan masalah baru.',
  misteri: 'MISTERI KECIL: ada satu hal sepele yang tidak beres (barang hilang, orang bertingkah aneh, pesan salah kirim). Tokoh mencari tahu, dan jawabannya sudah ada di depan mata penonton sejak awal.',
  rencana: 'RENCANA LICIK: seseorang menyusun akal bulus kecil. Penonton tahu rahasianya sejak awal, korbannya tidak. Tegangnya: kapan ketahuan?',
  gengsi: 'ADU GENGSI: dua orang sama-sama tidak mau kalah soal hal sepele. Tiap balasan lebih nekat dari sebelumnya, dan tidak ada yang mau berhenti duluan.',
  bohong: 'BOHONG BERANAK: satu kebohongan kecil untuk menjaga muka. Supaya tidak ketahuan, ia butuh kebohongan berikutnya, dan tiap kebohongan menagih harganya sendiri.'
};
export const NAMA_BENTUK = { tantangan: 'Tantangan', runyam: 'Masalah kecil yang makin runyam', misteri: 'Misteri kecil', rencana: 'Rencana licik', gengsi: 'Adu gengsi', bohong: 'Bohong beranak' };
export function kenaliBentuk(b) { const t = s(b).toLowerCase(); if (BENTUK[t]) return t; return /tantang/.test(t) ? 'tantangan' : /licik|rencana|akal/.test(t) ? 'rencana' : /gengsi|adu/.test(t) ? 'gengsi' : /bohong/.test(t) ? 'bohong' : /mister/.test(t) ? 'misteri' : /runyam|akibat|masalah/.test(t) ? 'runyam' : ''; }

export const AKHIR = {
  senjata: ['Senjata makan tuan', 'akal si tokoh berbalik mengenai dirinya sendiri'],
  sia: ['Usaha sia-sia', 'semua usahanya ternyata tidak perlu sejak awal'],
  rugi: ['Menang tapi rugi', 'keinginannya tercapai, tetapi ongkosnya lebih besar dari hasilnya'],
  orang_lain: ['Orang lain yang untung', 'hasil kerjanya jatuh ke tangan orang yang diam saja'],
  polos: ['Kejujuran polos', 'satu kalimat jujur dari orang yang polos merobohkan semuanya'],
  menang: ['Benar-benar menang', 'dia betul-betul berhasil, dengan cara yang tidak disangka']
};
export const namaAkhir = id => AKHIR[id]?.[0] || '';
export function kenaliAkhir(b) { const t = s(b).toLowerCase(); if (AKHIR[t]) return t; return /senjata|makan tuan/.test(t) ? 'senjata' : /sia/.test(t) ? 'sia' : /rugi/.test(t) ? 'rugi' : /orang lain|untung/.test(t) ? 'orang_lain' : /polos|jujur/.test(t) ? 'polos' : /menang|berhasil/.test(t) ? 'menang' : ''; }

/* genre dimainkan SERIUS di atas urusan sepele. "layar" = petunjuk gambar untuk AI, "kam"/"terang" = rasa kamera dan cahaya di mesin */
export const GENRE = {
  komedi: { nama: 'Komedi', cerita: 'kekacauan sehari-hari yang makin ngawur', layar: 'siang atau pagi, musik lucu, jenis adegan bervariasi', terang: 1 },
  misteri: { nama: 'Misteri dan detektif', cerita: 'penyelidikan serius atas perkara sepele: petunjuk, tersangka, pengakuan', layar: 'sore atau malam, musik misteri, banyak benda, intip, mikir, lirik', terang: .93 },
  horor: { nama: 'Horor receh', cerita: 'suasana mencekam untuk hal yang sama sekali tidak berbahaya. Tanpa hantu sungguhan, darah, atau kematian', layar: 'malam, musik misteri atau tegang, efek jangkrik, pintu, dum, kamera dekat, intip, ketuk, kaget', terang: .86 },
  romansa: { nama: 'Romansa', cerita: 'dua orang yang sama-sama suka atau sama-sama gengsi, dan tidak ada yang mau bicara duluan. Sopan', layar: 'sore, musik santai atau haru, berdua, lirik, malu, serah', terang: 1.04 },
  laga: { nama: 'Laga', cerita: 'aksi habis-habisan demi hal yang tidak sebanding. Tanpa pukulan atau senjata', layar: 'siang atau sore, musik tegang, lari, tunjuk, panik, tumbang, gambar seluruh badan', terang: 1 },
  sidang: { nama: 'Sidang dan drama pengadilan', cerita: 'perkara sepele disidangkan: tuduhan, saksi, barang bukti, putusan', layar: 'siang atau malam, musik tegang, tunjuk, ramai, benda sebagai barang bukti, tolak', terang: 1 },
  lomba: { nama: 'Perlombaan', cerita: 'dua pihak berpacu dengan aturan dan hitungan yang jelas, hadiahnya sepele', layar: 'pagi atau siang, musik lucu atau tegang, lari, berdua, hitung, bangga', terang: 1.02 },
  bencana: { nama: 'Film bencana', cerita: 'keadaan darurat besar-besaran untuk masalah sekecil galon habis', layar: 'sore atau malam, musik tegang, panik, ramai, benda, kaget', terang: .96 }
};
export const namaGenre = g => GENRE[g]?.nama || s(g);
export function kenaliGenre(b) { const t = s(b).toLowerCase(); if (GENRE[t]) return t; return /horor|horror|seram/.test(t) ? 'horor' : /roman|cinta/.test(t) ? 'romansa' : /sidang|pengadilan|hukum/.test(t) ? 'sidang' : /laga|aksi|action|perampokan|heist/.test(t) ? 'laga' : /lomba|balap|olahraga|kompetisi/.test(t) ? 'lomba' : /bencana|darurat/.test(t) ? 'bencana' : /mister|detektif|selidik|thriller/.test(t) ? 'misteri' : /komedi|lucu/.test(t) ? 'komedi' : ''; }

/* ---------- kalimat pertama ---------- */
export const MAKS_HOOK = 8;
export const SUASANA_AWAL = /^(pagi|siang|sore|malam) (ini|itu|hari|yang)|^(suatu|pada suatu|hari ini|hari itu|kemarin|di (sebuah|suatu|kos|kampus|pasar|kantor|rumah|mal|dunia)\b|seperti biasa|setiap (pagi|hari|malam|orang)|semua (penghuni|orang)|ada (seorang|sebuah|satu orang)|namanya|perkenalkan|inilah|ini cerita|kali ini|zaman sekarang|siapa sih|pernah nggak)/i;
/* tanda ada yang ganjil: dua hal yang tidak cocok, jumlah yang keterlaluan, kejadian memalukan, atau orang yang kena ulahnya sendiri */
const LAWAN = /\b(tapi|tetapi|padahal|malah|justru|demi|gara-gara|sampai|tanpa|bukan|tidak|nggak|enggak|belum|salah|sebelum|cuma|sendiri(an)?|diri sendiri|pura-pura|diam-diam|tak [a-z]+|orang lain|ternyata|lupa|terlanjur|terpaksa|dua kali|orang mati|patung|hantu)\b/i;
const PARAH = /\b(hilang|kabur|sembunyi|terkunci|ketahuan|tertukar|ketinggalan|menangis|nangis|pingsan|jatuh|putus|rebutan|disidang|diusir|disita|dipecat|dikira|dituduh|menyamar|berbohong|bohong|mencuri|nyuri|dicuri|membuang|menghapus|merusak|kebakaran|macet|telat|nyasar|tersesat|salah kirim|menyogok|menggugat|berutang|utang|ngutang|memalsukan|menolak|kabur|panik|rebah|terjebak|menghilang|dihapus)\b/i;
const BANYAK = /\b(\d+|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|belas|puluh|ratus|ribu|seribu|seratus|sejuta|juta|semalaman|seharian|sebulan|setahun|sekampung|segedung)\b/i;
export function nilaiHook(teks) { const t = s(teks), n = t.split(/\s+/).filter(Boolean).length, out = []; if (!n) return { kata: 0, datar: true, catatan: ['kosong'] }; const suasana = SUASANA_AWAL.test(t), ganjil = LAWAN.test(t) || PARAH.test(t) || BANYAK.test(t); if (n > MAKS_HOOK) out.push(`${n} kata, paling banyak ${MAKS_HOOK}`); if (suasana) out.push('dibuka dengan suasana, bukan masalah'); else if (!ganjil) out.push('masih datar, belum terdengar yang ganjil'); return { kata: n, datar: suasana || !ganjil, panjang: n > MAKS_HOOK, catatan: out }; }
/* saran kesehatan atau keuangan, yang tidak boleh keluar dari cerita */
export const NASIHAT_AHLI = /\b(menurut dokter|dokter (bilang|menyarankan|merekomendasikan)|terbukti (sehat|ampuh|untung|menyembuhkan|menurunkan)|menyembuhkan|menurunkan berat badan|baik untuk (kesehatan|ginjal|jantung|tubuh)|pasti untung|dijamin untung|sebaiknya (kamu|kita|kalian)|lebih baik (kamu|kita|kalian)|disarankan|jangan lupa (minum|menabung|investasi))\b/i;

/* uang disebut jelas? "dua puluh ribu", "Rp5.000", "seribu", "gopek", "500 perak" */
const ANGKA = 'se|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|belas|puluh|ratus|setengah|\\d[\\d.,]*';
const UANG = new RegExp(`\\b(rp\\s*\\.?\\s*\\d|seribu|sejuta|seratus|gopek|cepek|goceng|ceban|noceng|(${ANGKA})\\s*(puluh |belas |ratus )?\\s*(ribu|rb|ribuan|juta|perak|rupiah|k)\\b|(${ANGKA})\\s*ratus\\b(?!\\s*(gram|meter|orang|kali|kilo|buah)))`, 'i');
export const adaUang = t => UANG.test(s(t));

/* barang yang biasa dijual (untuk penanda barang); kunci = id benda 3D atau kata di cerita */
export const BARANG = {
  kipas: ['kipas angin', /\bkipas\b/i], sandal: ['sandal', /\bsandal\b/i], charger: ['charger', /\b(charger|casan|cas-casan|kabel data)\b/i], payung: ['payung', /\bpayung\b/i], koper: ['koper', /\bkoper\b/i], dompet: ['dompet', /\bdompet\b/i], senter: ['senter', /\bsenter\b/i], helm: ['helm', /\bhelm\b/i], rantang: ['rantang', /\brantang\b/i], galon: ['galon dan pompa galon', /\bgalon\b/i],
  mi: ['mi instan', /\b(mi|mie) (instan|goreng|rebus)\b|\bmi instan\b/i], kopi: ['kopi', /\bkopi\b/i], teh: ['teh', /\b(es )?teh\b/i], kerupuk: ['kerupuk', /\bkerupuk\b/i], keranjang: ['keranjang baju', /\bkeranjang\b/i], sapu: ['sapu', /\bsapu\b/i], ember: ['ember dan gayung', /\b(ember|gayung)\b/i], bantal: ['bantal', /\bbantal\b/i], jam: ['jam', /\bjam (dinding|tangan|weker)\b/i], kalender: ['kalender', /\bkalender\b/i], buku: ['buku catatan', /\bbuku (catatan|kas|tulis)\b/i], kalkulator: ['kalkulator', /\bkalkulator\b/i], celengan: ['celengan', /\bcelengan\b/i], hp: ['HP', /\b(hp|handphone|ponsel)\b/i], kaos: ['kaos dan baju', /\b(kaos|baju|jaket|kemeja|hoodie)\b/i], penanak: ['penanak nasi', /\b(rice ?cooker|penanak nasi|magic ?com)\b/i], botol: ['botol minum', /\b(botol minum|tumbler)\b/i], telur: ['telur', /\btelur\b/i], kado: ['bungkus kado', /\bkado\b/i], gembok: ['gembok', /\bgembok\b/i], jemuran: ['jemuran', /\b(jemuran|hanger|gantungan baju)\b/i], colokan: ['colokan', /\b(colokan|terminal listrik|stop ?kontak)\b/i]
};
const BENDA_BARANG = { kipas: 'kipas', sandal: 'sandal', charger: 'charger', payung: 'payung', koper: 'koper', dompet: 'dompet', senter: 'senter', helm: 'helm', rantang: 'rantang', galon: 'galon', mi_instan: 'mi', gelas_kopi: 'kopi', es_teh: 'teh', kerupuk: 'kerupuk', keranjang: 'keranjang', keranjang_baju: 'keranjang', sapu: 'sapu', ember: 'ember', gayung: 'ember', bantal: 'bantal', jam: 'jam', kalender: 'kalender', buku_tata: 'buku', kalkulator: 'kalkulator', hp: 'hp', baju: 'kaos', telur: 'telur', kado: 'kado' };
export function cariBarang(paket, cerita) { const h = new Set(), teks = [...(paket?.adegan || []).flatMap(a => a.baris.map(b => b.teks)), ...(cerita?.bab?.length ? cerita.bab.flatMap(b => b.kalimat) : cerita?.kalimat || [])].join(' '); (paket?.adegan || []).forEach(a => a.baris.forEach(b => { if (BENDA_BARANG[b.benda]) h.add(BENDA_BARANG[b.benda]); })); for (const k in BARANG) if (BARANG[k][1].test(teks)) h.add(k); return [...h]; }
export const namaBarang = k => BARANG[k]?.[0] || s(k);
