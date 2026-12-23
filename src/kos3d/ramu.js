/* Studio Kos 3D · ramuan cerita: niche, bentuk, genre, jenis akhir. Hanya data dan pengenal kata, dipakai prompt, pemeriksa, dan halaman. */
const s = v => String(v ?? '').trim();
export const NICHE = 'Drama besar gara-gara uang kecil';
export const BENTUK = {
  tantangan: 'TANTANGAN: tokoh utama menantang diri atau ditantang orang lain melakukan satu hal kecil, lalu keadaan terus menggodanya. Penonton menunggu: berhasil atau tidak?',
  runyam: 'MASALAH KECIL YANG MAKIN RUNYAM: ada satu masalah sepele. Tiap usaha membereskannya masuk akal, tetapi justru melahirkan masalah baru.',
  misteri: 'MISTERI KECIL: ada satu hal sepele yang tidak beres (barang hilang, jumlah tidak cocok, kebiasaan aneh). Tokoh mencari tahu, dan jawabannya sudah ada di depan mata penonton sejak awal.',
  rencana: 'RENCANA LICIK: seseorang menyusun akal bulus kecil. Penonton tahu rahasianya sejak awal, korbannya tidak. Tegangnya: kapan ketahuan?',
  gengsi: 'ADU GENGSI: dua orang sama-sama tidak mau kalah soal hal sepele. Tiap balasan lebih mahal dari sebelumnya, dan tidak ada yang mau berhenti duluan.',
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
  misteri: { nama: 'Misteri dan detektif', cerita: 'penyelidikan serius atas perkara recehan: petunjuk, tersangka, pengakuan', layar: 'sore atau malam, musik misteri, banyak benda, intip, mikir, lirik', terang: .93 },
  horor: { nama: 'Horor receh', cerita: 'suasana mencekam untuk hal yang sama sekali tidak berbahaya. Tanpa hantu sungguhan, darah, atau kematian', layar: 'malam, musik misteri atau tegang, efek jangkrik, pintu, dum, kamera dekat, intip, ketuk, kaget', terang: .86 },
  romansa: { nama: 'Romansa', cerita: 'ketegangan dua hati soal uang receh: siapa yang bayar, siapa yang gengsi. Sopan, tanpa rayuan jorok', layar: 'sore, musik santai atau haru, berdua, lirik, malu, serah', terang: 1.04 },
  laga: { nama: 'Laga', cerita: 'aksi habis-habisan demi jumlah uang yang tidak sebanding. Tanpa pukulan atau senjata', layar: 'siang atau sore, musik tegang, lari, tunjuk, panik, tumbang, gambar seluruh badan', terang: 1 },
  sidang: { nama: 'Sidang dan drama pengadilan', cerita: 'perkara recehan disidangkan: tuduhan, saksi, barang bukti, putusan', layar: 'siang atau malam, musik tegang, tunjuk, ramai, benda sebagai barang bukti, tolak', terang: 1 },
  lomba: { nama: 'Perlombaan', cerita: 'dua pihak berpacu dengan aturan dan hitungan yang jelas, hadiahnya sepele', layar: 'pagi atau siang, musik lucu atau tegang, lari, berdua, hitung, bangga', terang: 1.02 },
  bencana: { nama: 'Film bencana', cerita: 'keadaan darurat besar-besaran untuk masalah sekecil galon habis', layar: 'sore atau malam, musik tegang, panik, ramai, benda, kaget', terang: .96 }
};
export const namaGenre = g => GENRE[g]?.nama || s(g);
export function kenaliGenre(b) { const t = s(b).toLowerCase(); if (GENRE[t]) return t; return /horor|horror|seram/.test(t) ? 'horor' : /roman|cinta/.test(t) ? 'romansa' : /sidang|pengadilan|hukum/.test(t) ? 'sidang' : /laga|aksi|action|perampokan|heist/.test(t) ? 'laga' : /lomba|balap|olahraga|kompetisi/.test(t) ? 'lomba' : /bencana|darurat/.test(t) ? 'bencana' : /mister|detektif|selidik|thriller/.test(t) ? 'misteri' : /komedi|lucu/.test(t) ? 'komedi' : ''; }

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
