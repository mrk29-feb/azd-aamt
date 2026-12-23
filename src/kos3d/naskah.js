/* Studio Kos 3D · naskah. Dua putaran dengan AI (ChatGPT, Gemini, atau Claude):
   1) promptCerita -> 5 cerita polos yang bisa dibaca siapa saja, 2) promptPaket -> cerita pilihan diubah menjadi paket adegan TANPA mengubah ceritanya.
   Pemeriksaan otomatis di studio hanya memberi saran dan prompt perbaikan; Bapak yang memutuskan. */
import { kandidatJson } from '../kos/prompt.js?v=14';
import { ambilLaju } from '../kos/validasi.js?v=14';
import { MUSIK, SFX } from '../kos/data.js?v=14';
import { JENIS, EKSPRESI, kenaliJenis, kenaliEkspresi } from './adegan3d.js?v=3';
import { LOKASI } from './set3d.js?v=3';
import { BENDA, kenaliBenda } from './benda3d.js?v=3';
import { BENTUK, NAMA_BENTUK, kenaliBentuk, GENRE, namaGenre, kenaliGenre, adaUang, NICHE } from './ramu.js?v=1';
import { rapiPremis, rapiCeritaPilihan, rapiAkhir } from './alur3d.js?v=1';
export { BENTUK, NAMA_BENTUK, kenaliBentuk };
const s = v => String(v ?? '').trim(), kata = t => s(t).split(/\s+/).filter(Boolean), nk = t => kata(t).length;
export const F3 = {
  shorts: { id: 'shorts', nama: 'Shorts', ukuran: '9:16', kalimat: [6, 8], kataCerita: [60, 125], kataPaket: [88, 142], dur: [45, 70], adegan: [3, 6], tempat: 2, tokoh: 3, tampil: 2, ket: '45 sampai 70 detik, tegak' },
  panjang: { id: 'panjang', nama: 'Video panjang', ukuran: '16:9', bab: [4, 5], kalimatBab: [3, 5], kataCerita: [170, 420], kataPaket: [470, 760], dur: [240, 360], adegan: [12, 22], tempat: 6, tokoh: 5, tampil: 4, ket: '4 sampai 6 menit, melebar' }
};
/* bahan cerita sehari-hari, diacak tiap prompt supaya ide tidak berputar di situ-situ saja */
export const BAHAN = ['uang kembalian', 'patungan galon', 'utang yang lupa nominalnya', 'token listrik bunyi tengah malam', 'jemuran tertukar', 'promo beli dua gratis satu', 'mi instan terakhir', 'saldo e-wallet tinggal sedikit', 'ongkir lebih mahal dari barangnya', 'arisan', 'kondangan di tanggal tua', 'traktiran ulang tahun', 'parkir seribu', 'kipas angin yang dipinjam', 'pesanan salah alamat', 'charger yang dipinjam bergantian', 'kulkas bersama', 'antre kamar mandi', 'struk belanja', 'pinjam motor dengan bensin sekarat', 'diskon yang syaratnya panjang', 'sandal hilang sebelah', 'uang sobek', 'koin untuk kerokan', 'titip beli yang uangnya kurang', 'gorengan yang dihitung dari tusuknya', 'baju laundry yang menyusut', 'pulsa salah kirim', 'uang jajan yang diselipkan di buku', 'dompet ketinggalan', 'sayur gratis dari tetangga', 'pesan "P" dari teman lama', 'gajian telat sehari', 'menawar harga', 'celengan yang susah dibuka', 'air galon yang dijatah', 'bungkus sisa makan', 'kerja bakti', 'buka puasa gratis', 'wifi tetangga', 'timbangan laundry', 'telur yang jumlahnya berkurang', 'tiket konser', 'mandi di kos teman', 'payung pinjaman', 'uang THR', 'tagihan yang dibayar dua kali', 'kue lebaran sisa', 'motor mogok di depan tukang tambal', 'kalender yang tanggalnya dicoret'];
const LELUCON = { dodo: 'gampang panik, gengsi mengaku bokek, selalu bilang "Lah?"', tata: 'menghitung semuanya di buku, biasanya benar tetapi terlambat', bu_tagih: 'hafal semua utang orang sampai rupiah terakhir, galak tetapi diam-diam baik', pak_irit: 'punya alasan hemat untuk segala hal, "Ini investasi."', pak_rt: 'kucing oranye judes, pencerita, komentarnya singkat dan sinis', mbah_kapan: 'selalu bertanya "Kapan?" dan membawa kerupuk', pipit: 'anak 8 tahun yang terlalu jujur, bertanya "Kenapa?"', bu_sigap: 'membantu sebelum diminta, kadang kecepatan', bang_ojol: 'tahu semua alamat dan semua rahasia, "Siap, Kak."', pak_hansip: 'memperlakukan hal sepele seperti kasus besar', mbak_laundry: 'tahu isi saku semua orang', koh_konter: 'menghitung sambil bicara, selalu ada biaya admin' };

export const CONTOH_BENAR = `CONTOH CERITA YANG BENAR (tiruan prinsipnya, JANGAN pakai ulang plot, benda, atau akhirnya):

Contoh A, "Utang Seribu" (masalah kecil yang makin runyam)
Dodo punya utang seribu di warung Bu Tagih. Uangnya selembar seratus ribu, dan Bu Tagih tidak punya kembalian. Jadi Dodo jajan di minimarket supaya uangnya pecah. Kembaliannya tidak ada yang seribuan, jadi dia jajan lagi, dan lagi. Akhirnya dia dapat selembar seribu, dan itu sisa uangnya. Dengan bangga dia bayar. Kata Bu Tagih, "Lho, kemarin sudah dibayarin Pak Irit."
MENGAPA BERHASIL:
- Orang langsung paham keinginannya: bayar utang seribu. Tidak perlu penjelasan.
- Taruhannya terlihat dan bisa dihitung: uang seratus ribu makin habis.
- Tiap kalimat terjadi KARENA kalimat sebelumnya. Hapus satu, ceritanya putus.
- Tindakan Dodo masuk akal tetapi bodoh. Penonton gemas, ingin melihat separah apa.
- Akhirnya satu kalimat pendek, mengejutkan, langsung dimengerti, dan membuat semua usahanya sia-sia. Tidak ada ceramah.
- Tiap penyelesaian melahirkan masalah BARU yang berbeda jenisnya, bukan masalah lama yang angkanya naik.
- Orang yang menutup cerita sudah disebut sebelumnya, dan ia menutupnya dengan satu ucapan pendek yang masuk akal dari sudut pandangnya sendiri.

Contoh B, "Upah Jaga" (misteri kecil)
Satu telur Pak Irit hilang dari kulkas. Jadi dia menyuruh Dodo berjaga di dapur tiap malam, upahnya satu telur. Malam pertama tidak ada maling, tapi paginya telur berkurang satu. Jadi Dodo disuruh berjaga lebih ketat. Paginya telur berkurang satu lagi. Begitu terus sampai telurnya tinggal satu. Tata cuma bertanya, "Upah jaganya diambil dari mana?"
MENGAPA BERHASIL: jawabannya sudah ada di kalimat kedua, jadi penonton merasa "oh iya!", bukan dibohongi.

CONTOH CERITA YANG SALAH:
Pagi ini semua penghuni kos heran. Bu Tagih yang terkenal galak membeli dua porsi bakso. Semua mengira dia punya tamu rahasia. Tata menganalisis notanya, Dodo mengintip, lalu Pak Hansip ikut berjaga. Ternyata bakso itu untuk mengenang mendiang suaminya. Semua terharu dan belajar untuk tidak cepat berprasangka.
MENGAPA GAGAL:
- Dibuka dengan suasana ("Pagi ini semua..."), bukan masalah. Penonton pergi di detik ketiga.
- Tidak ada satu orang yang menginginkan sesuatu. Semua hanya menebak-nebak.
- Kejadiannya berjejer ("lalu"), bukan saling menyebabkan.
- Terlalu banyak tokoh, jadi tidak ada yang diikuti.
- Jawabannya informasi baru (mendiang suami) yang tidak mungkin ditebak.
- Ditutup nasihat. Pola "semua mengira X, ternyata Y yang mengharukan" juga sudah terlalu sering.`;

export const aturanCerita = (F, panjang) => `ATURAN (semua wajib):
1. SATU tokoh utama dengan SATU keinginan kecil yang bisa disebut dalam lima kata. Contoh: "ingin bayar utang seribu", "ingin tidur tanpa diganggu".
2. Taruhannya kelihatan mata: uang berkurang, barang rusak, waktu habis, gengsi jatuh. Bukan perasaan.
3. Kalimat pertama paling banyak 8 kata dan langsung berisi masalahnya beserta jumlah uangnya. Dilarang membuka dengan waktu, cuaca, suasana, atau perkenalan ("Pagi ini", "Suatu hari", "Di kos").
4. Tiap kalimat terjadi KARENA kalimat sebelumnya. Sambungannya "jadi" atau "tapi". Dilarang "lalu", "kemudian", "setelah itu", dan kebetulan.
5. ${panjang ? `Paling banyak ${F.tempat} tempat dan ${F.tokoh} tokoh di seluruh video, dan paling banyak 3 tokoh per bab.` : `Paling banyak ${F.tempat} tempat dan ${F.tokoh} tokoh (Pak RT sang pencerita tidak dihitung).`}
6. Kata sehari-hari yang dipakai orang mengobrol. Satu kalimat satu kejadian. Tidak ada istilah, permainan kata yang harus dijelaskan, atau kalimat bersayap.
7. Bisa dilihat. Setiap kalimat harus bisa digambar: siapa melakukan apa dengan benda apa. Dilarang kalimat yang hanya berisi pikiran atau latar belakang.
8. Lucunya dari tindakan yang masuk akal tetapi salah, bukan dari celetukan. Ringan. Tidak menghina orang miskin, tubuh, daerah, agama, atau profesi.
9. Akhirnya mengejutkan tetapi sederhana: satu kalimat, memakai hal yang SUDAH disebut sebelumnya, tanpa informasi baru.
10. Dilarang menasihati, dilarang tokoh yang "tersadar" atau "belajar", dilarang "semua mengira X ternyata Y", dilarang akhir mengharukan.
11. Kira-kira tiap 8 sampai 10 detik ada yang berubah: uang berkurang, rencana gagal, orang datang, angka naik.`;

const cekSendiri = panjang => `SEBELUM MENJAWAB, uji tiap cerita. Kalau satu saja jawabannya "tidak", tulis ulang cerita itu (jangan tunjukkan proses ujinya):
- Bisakah anak SMP menceritakan ulang dalam satu tarikan napas setelah mendengar sekali?
- Kalau satu kalimat di tengah dihapus, apakah ceritanya putus?
- Apakah orang yang bokek di tanggal tua akan bilang "ini aku banget"?
- Apakah penonton penasaran dengan akhirnya sejak kalimat kedua?
- Apakah kalimat terakhir bisa dimengerti tanpa penjelasan?${panjang ? '\n- Apakah tiap bab punya hasil lucunya sendiri, dan hasil itu yang menyebabkan bab berikutnya?' : ''}`;

export function daftarTokoh(kitab, { gaya = false } = {}) { return Object.entries(kitab.tokoh).filter(([id, t]) => t.aktif !== false && !/^tamu_/.test(id)).map(([id, t]) => `- ${gaya ? id + ' = ' : ''}${t.nama}: ${t.peran === 'narator' ? 'pencerita, ' : ''}${LELUCON[id] || [t.watak?.ingin && 'ingin ' + t.watak.ingin, t.watak?.cela].filter(Boolean).join(', ')}${gaya && t.gaya_bicara ? `. Cara bicara: ${t.gaya_bicara}` : ''}`).join('\n'); }
export const namaLokasi = kitab => Object.keys(LOKASI).map(id => `${kitab.lokasi?.[id]?.nama || LOKASI[id]}`).join(', ');
export function acakPilih(a, n) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b.slice(0, n); }
export function urutBentuk(riwayat = []) { const n = Object.fromEntries(Object.keys(BENTUK).map(k => [k, 0])); riwayat.slice(-9).forEach((r, i) => { const b = kenaliBentuk(r.bentuk); if (b) n[b] += 1 + i * .1; }); return Object.keys(n).sort((a, b) => n[a] - n[b]); }

/* ---------- putaran 1: cerita polos ---------- */
export function promptCerita({ format = 'shorts', kitab, riwayat = [], ide = '', bentuk = '' }) {
  const F = F3[format], P = format === 'panjang', ur = bentuk ? [bentuk, bentuk, bentuk] : urutBentuk(riwayat), bagi = bentuk ? `Semua cerita memakai bentuk ${NAMA_BENTUK[bentuk].toUpperCase()}.` : `Dari 5 cerita: 2 berbentuk ${NAMA_BENTUK[ur[0]].toUpperCase()}, 2 berbentuk ${NAMA_BENTUK[ur[1]].toUpperCase()}, 1 berbentuk ${NAMA_BENTUK[ur[2]].toUpperCase()}.`;
  const lalu = riwayat.slice(-25).map(r => `- ${r.judul}: ${r.ingin ? 'ingin ' + s(r.ingin).replace(/^ingin /i, '') + '. ' : ''}${r.akhir ? 'Akhirnya: ' + r.akhir : ''}`).join('\n');
  return `Kamu penulis cerita pendek lucu untuk kanal YouTube animasi "Kos Tanggal Tua". Tugasmu menulis 5 CERITA POLOS yang berbeda untuk ${P ? `video panjang 4 sampai 6 menit` : `video Shorts 45 sampai 70 detik`}. Belum naskah, belum adegan. Hanya ceritanya, seperti kamu menceritakannya ke teman.

TENTANG KANAL
Kos di kampung kota Indonesia, tempat orang-orang bertahan sampai gajian dengan gengsi yang masih utuh. Isinya soal uang kecil dan harga diri di akhir bulan. Ceritanya dibawakan Pak RT, kucing oranye yang judes. Penontonnya orang Indonesia 18 sampai 34 tahun, menonton di HP sambil rebahan, jempolnya siap menggeser. Mereka hanya mendengar SEKALI. Kalau harus berpikir "maksudnya apa?", mereka pergi.

${CONTOH_BENAR}

${aturanCerita(F, P)}

BENTUK CERITA
${Object.values(BENTUK).map(b => '- ' + b).join('\n')}
${bagi}

${P ? `SUSUNAN VIDEO PANJANG
- Satu keinginan dari awal sampai akhir. Bukan lima cerita yang ditempel.
- ${F.bab[0]} sampai ${F.bab[1]} bab. Tiap bab satu masalah kecil dengan hasil lucunya sendiri, dan hasil itulah yang MENYEBABKAN bab berikutnya.
- Tiap bab ${F.kalimatBab[0]} atau ${F.kalimatBab[1] - 1} kalimat biasa. Kalimat terakhir bab membuat orang ingin tahu bab berikutnya.
- Tiap bab bertambah parah, bukan mengulang kejadian yang sama.
- Setidaknya satu bab harus bisa ditonton sendiri sebagai Shorts dan tetap lucu.
- Bab terakhir membayar keinginan di bab pertama dengan cara yang tidak disangka.

` : `PANJANG: tiap cerita ${F.kalimat[0]} sampai ${F.kalimat[1]} kalimat biasa, ${F.kataCerita[0]} sampai ${F.kataCerita[1]} kata.

`}TOKOH YANG ADA (pilih seperlunya, jangan membuat tokoh bernama baru; kasir, tukang parkir, atau pembeli tanpa nama boleh, paling banyak satu)
${daftarTokoh(kitab)}

TEMPAT YANG ADA: ${namaLokasi(kitab)}.

${s(ide) ? `IDE DARI PEMILIK KANAL (kelima cerita harus berangkat dari ide ini, tiap cerita dengan arah yang berbeda):\n${s(ide)}` : `BAHAN SEHARI-HARI (boleh dipakai, boleh dicampur, boleh diganti yang lebih dekat dengan hidup orang): ${acakPilih(BAHAN, 12).join('; ')}.`}
${lalu ? `\nSUDAH PERNAH TAYANG (jangan mengulang keinginan, jalan cerita, atau jenis akhirnya. Tokohnya boleh sama, situasinya harus berbeda):\n${lalu}\n` : ''}
${cekSendiri(P)}

JAWABAN
Tulis kelima cerita dalam SATU blok kode json seperti ini, tanpa tulisan lain di luar blok:
\`\`\`json
{"format":"cerita-kos","jenis_video":"${format}","cerita":[
  {"judul":"paling banyak 5 kata","bentuk":"${NAMA_BENTUK[ur[0]].toLowerCase()}","tokoh_utama":"nama","ingin":"keinginannya, paling banyak 6 kata","taruhan":"apa yang bisa hilang",${P ? `\n   "bab":[{"judul":"paling banyak 4 kata","kalimat":["kalimat 1","kalimat 2","kalimat 3"]}],` : `\n   "kalimat":["kalimat 1","kalimat 2","kalimat 3"],`}
   "akhir":"kejutannya dalam satu kalimat"}
]}
\`\`\``;
}
/* perbaikan hanya untuk kalimat yang ditandai */
export function promptKalimat({ cerita, nomor, catatan = '', format = 'shorts' }) {
  const k = kalimatRata(cerita); return `Cerita pendek di bawah ini sudah disetujui, KECUALI kalimat yang diberi tanda >>>. Pembaca berhenti di kalimat itu dan berpikir "maksudnya gimana ini?".

JUDUL: ${cerita.judul}
${k.map((x, i) => `${nomor.includes(i + 1) ? '>>> ' : '    '}${i + 1}. ${x.teks}`).join('\n')}

TUGASMU: tulis ulang HANYA kalimat ${nomor.join(', ')} supaya langsung dimengerti orang yang mendengarnya sekali.
- Tetap terjadi karena kalimat sebelumnya, dan tetap menyebabkan kalimat sesudahnya. Pakai "jadi" atau "tapi", bukan "lalu".
- Sebut jelas siapa melakukan apa dengan benda apa. Kata sehari-hari, paling banyak 16 kata per kalimat.
- Jangan menambah tokoh, tempat, atau informasi baru. Jangan mengubah kalimat lain dan jangan mengubah akhirnya.
- Bila satu kalimat memuat dua kejadian, pilih yang penting saja.${s(catatan) ? `\n- Catatan pemilik kanal: ${s(catatan)}` : ''}

JAWABAN dalam satu blok kode json, tanpa tulisan lain:
\`\`\`json
{"format":"kalimat-baru","kalimat":[${nomor.map(n => `{"no":${n},"teks":"..."}`).join(',')}]}
\`\`\``;
}
export const kalimatRata = c => c?.bab?.length ? c.bab.flatMap((b, bi) => (b.kalimat || []).map(t => ({ teks: s(t), bab: bi + 1 }))) : (c?.kalimat || []).map(t => ({ teks: s(t), bab: 0 }));

/* ---------- putaran 2: cerita -> paket adegan ---------- */
export function promptPaket({ cerita, format = 'shorts', kitab }) {
  const C = [].concat(cerita), banyak = C.length > 1, F = F3[format], P = format === 'panjang', nK = C.map(c => kalimatRata(c).length), k = kalimatRata(C[0]), tk = Object.entries(kitab.tokoh).filter(([id, t]) => t.aktif !== false && !/^tamu_/.test(id)); const G = [...new Set(C.map(c => kenaliGenre(c.genre)).filter(Boolean))]; cerita = C[0];
  const tulis = (c, i) => { const q = kalimatRata(c); return `CERITA${banyak ? ' ' + (i + 1) : ''}: ${c.judul}${c.ingin ? ` (${c.tokoh_utama || 'tokoh utama'} ingin ${s(c.ingin).replace(/^ingin /i, '')})` : ''}${c.genre ? `\nGenre: ${namaGenre(c.genre)}` : ''}\n${q.map((x, j) => `${P && (j === 0 || q[j - 1].bab !== x.bab) ? `BAB ${x.bab}: ${c.bab[x.bab - 1]?.judul || ''}\n` : ''}${j + 1}. ${x.teks}`).join('\n')}${c.peta?.pertanyaan ? `\nPertanyaan utama yang harus terasa dalam 15 detik pertama: ${c.peta.pertanyaan}${c.peta.petunjuk?.apa ? `\nPetunjuk yang harus TERLIHAT di bab 1 dan muncul lagi di akhir: ${c.peta.petunjuk.apa}` : ''}` : ''}`; };
  return `Kamu sutradara animasi pendek. Di bawah ini ada ${banyak ? C.length + ' cerita' : 'cerita'} yang SUDAH DISETUJUI. Ubah ${banyak ? 'MASING-MASING ' : ''}menjadi paket adegan untuk studio animasi 3D. JANGAN mengubah jalan cerita, urutan, tokoh, benda, atau akhirnya. Jangan menambah kejadian, lelucon baru, atau penjelasan.

${C.map(tulis).join('\n\n')}

CARA MENGUBAH KALIMAT MENJADI BARIS SUARA
1. Pecah tiap kalimat menjadi 1 sampai ${P ? 5 : 3} baris suara pendek. Kata-katanya sedekat mungkin dengan aslinya. Boleh dibuat lebih lisan ("tidak" menjadi "nggak"), tidak boleh berubah arti.
2. Satu baris paling banyak 12 kata, satu kejadian, dan akan menjadi satu gambar. ${P ? `Total ${F.kataPaket[0]} sampai ${F.kataPaket[1]} kata (4 sampai 6 menit). Untuk mencapainya, perlihatkan kejadiannya langkah demi langkah dan beri tokoh dialog pendek. Jangan menambah kejadian baru.` : `Total ${F.kataPaket[0]} sampai ${F.kataPaket[1]} kata (45 sampai 70 detik).`}
3. Baris pertama = kalimat pertama cerita, paling banyak 8 kata, jangan dipecah. Jumlah uangnya harus terdengar atau terlihat dalam 2 detik pertama: bila tidak disebut, isi "benda" dengan pecahan uangnya.
4. Pencerita (oleh "${kitab.narator}") membawakan sekitar tiga perempat baris. Tokoh hanya menyela dengan kalimat pendek yang lucu, paling banyak 8 kata.
5. Kalimat terakhir cerita diucapkan persis dan menjadi baris terakhir atau satu baris sebelum terakhir. Setelahnya hanya boleh ada satu baris reaksi yang sangat pendek (paling banyak 4 kata) atau tidak sama sekali. Dilarang menutup dengan pelajaran.
6. JEDA KOMEDI: beri "tahan":0.6 pada TEPAT SATU baris, yaitu baris lucu terakhir (biasanya ucapan yang menutup cerita).${P ? ' Untuk video panjang boleh satu baris per bab, hanya di bab yang memang punya kejutan.' : ''} Artinya layar diam 0,6 detik sebelum baris itu diucapkan. Baris lain tidak memakai "tahan".
7. Kolom "gaya" berisi cara mengucapkannya dalam 2 sampai 5 kata, misalnya "datar dan sinis", "panik setengah berbisik".

CARA MEMILIH GAMBAR
- Tiap baris WAJIB punya "jenis" dari daftar jenis adegan. Pilih yang paling memperlihatkan isi barisnya. Jangan memakai jenis yang sama dua baris berturut-turut.
- "fokus" = tokoh yang disorot. Harus tokoh yang ada di adegan itu.
- Bila baris menyebut benda atau uang, isi "benda" supaya bendanya TERLIHAT. Untuk uang pakai pecahannya (uang_1000 sampai uang_100000), untuk kembalian campur pakai uang_receh.
- "ekspresi" mengikuti perasaan tokoh fokus saat itu, bukan perasaan pencerita.
- Tiap adegan paling banyak ${F.tampil} tokoh yang tampil. Satu adegan = satu tempat dan satu waktu.
- Bila cerita punya angka yang berubah (uang, jumlah barang, sisa hari), isi "hitungan" dan taruh "angka" di baris tempat angkanya berubah. Angkanya harus masuk akal bila dihitung. Bila tidak ada, hapus "hitungan" dan "angka".
- Bila tokoh harus memilih antara dua hal, isi "pilihan" di adegan itu. Bila tidak, hapus.

${G.length ? `RASA GENRE (dimainkan serius, itulah lucunya. Pilih waktu, musik, efek suara, dan jenis adegan yang membawanya, selama tidak mengubah cerita):
${G.map(x => `- ${GENRE[x].nama}: ${GENRE[x].layar}`).join('\n')}

` : ''}JENIS ADEGAN: ${Object.entries(JENIS).map(([id, k]) => `${id} (${k})`).join('; ')}.
EKSPRESI: ${Object.keys(EKSPRESI).join(', ')}.
TEMPAT ("lokasi"): ${Object.keys(LOKASI).map(id => `${id} (${kitab.lokasi?.[id]?.nama || LOKASI[id]})`).join(', ')}. Tempat lain diganti yang paling mirip dari daftar ini.
WAKTU: pagi, siang, sore, malam.
BENDA: ${Object.keys(BENDA).join(', ')}. Benda lain boleh ditulis dengan id baru huruf kecil bergaris bawah, tetapi hanya akan tampil sebagai kardus bertulisan namanya, jadi utamakan daftar ini.
MUSIK: ${MUSIK.join(', ')}. EFEK SUARA: ${SFX.join(', ')}.
TOKOH (pakai id di kiri):
${tk.map(([id, t]) => `- ${id} = ${t.nama}${t.gaya_bicara ? '. ' + t.gaya_bicara : ''}`).join('\n')}
Orang tanpa nama (kasir, tukang parkir, pembeli) memakai id tamu_1, tamu_2, atau tamu_3 dan WAJIB dijelaskan di "tamu".

TEKS UNTUK DIUNGGAH
- teks_frame_pertama: paling banyak 4 kata, membuat orang penasaran, tidak membocorkan akhir.
- teks_sampul: 2 sampai 4 kata besar untuk gambar sampul, satu di antaranya "kata_kuning". Jangan sama persis dengan judul YouTube.
- youtube.judul: paling banyak 60 huruf, menyebut tokoh atau angkanya, jujur, tanpa HURUF BESAR SEMUA.
- pertanyaan_penutup: SATU pertanyaan yang bisa dijawab siapa saja dalam satu kalimat dari pengalamannya sendiri, terkait cerita ini, paling banyak 12 kata.
- caption: 1 sampai 2 kalimat, seperti orang bercerita.
- kartu_game: kartu untuk game dari situasi cerita ini. "tanya" situasinya untuk pemain dalam satu kalimat memakai "kamu" (paling banyak 20 kata), "a" dan "b" dua pilihan (paling banyak 4 kata), "nekat" satu pilihan paling ngawur (paling banyak 5 kata), "tamu" satu ucapan pendek tokoh utama saat jajan di warkop, terkait cerita ini (paling banyak 14 kata), dan "gelar" julukan lucu tokoh utama dari cerita ini (2 sampai 4 kata).

JAWABAN: ${banyak ? `${C.length} blok kode json TERPISAH, satu blok untuk tiap cerita, berurutan, "cerita_no" sesuai nomor ceritanya. Tiap blok lengkap dari kurung pertama sampai terakhir. Jangan menyingkat cerita kedua dan seterusnya. Susunan tiap blok persis seperti ini` : 'satu blok kode json dengan susunan persis seperti ini'}, tanpa tulisan lain di luar blok. "kalimat" = nomor kalimat cerita yang dicakup adegan itu. ${banyak ? `Semua nomor kalimat harus tercakup, berurutan (${nK.map((n, i) => `cerita ${i + 1}: 1 sampai ${n}`).join('; ')}).` : `Semua nomor 1 sampai ${k.length} harus tercakup, berurutan.`}
\`\`\`json
{"format":"paket-kos3d","cerita_no":1,"jenis_video":"${format}","judul":"${s(cerita.judul).replace(/"/g, "'")}","teks_frame_pertama":"UTANG CUMA SERIBU","teks_sampul":{"teks":"UTANG SERIBU","kata_kuning":"SERIBU"},
"hitungan":{"label":"Uang Dodo","satuan":"Rp"},
"tamu":{"tamu_1":{"nama":"Kasir","tampilan":"laki-laki muda, seragam biru, topi"}},${P ? `\n"bab":[{"no":1,"judul":"judul bab","teks_frame":"teks pembuka bila bab ini dijadikan Shorts, paling banyak 4 kata","bisa_shorts":true}],` : ''}
"adegan":[
 {"no":1,${P ? '"bab":1,' : ''}"kalimat":[1,2],"lokasi":"warung","waktu":"siang","musik":"lucu","sfx":["pop"],
  "tokoh":[{"id":"dodo","posisi":"kiri","ekspresi":"malu"},{"id":"bu_tagih","posisi":"kanan","ekspresi":"kesal"}],
  "baris":[
   {"oleh":"${kitab.narator}","teks":"Dodo punya utang seribu.","gaya":"santai, sedikit geli","jenis":"malu","fokus":"dodo","ekspresi":"malu"},
   {"oleh":"${kitab.narator}","teks":"Masalahnya, uangnya selembar seratus ribu.","gaya":"datar","jenis":"benda","fokus":"dodo","benda":"uang_100000","ekspresi":"bingung","angka":100000},
   {"oleh":"bu_tagih","tahan":0.6,"teks":"Nggak ada kembaliannya, Nak!","gaya":"lantang","jenis":"tolak","fokus":"bu_tagih","ekspresi":"kesal"}
  ]}
],
"pertanyaan_penutup":"...","youtube":{"judul":"...","deskripsi":"2 kalimat","tagar":["#KosTanggalTua","#ceritalucu","#anakkos"]},"caption":"...","kartu_game":{"tanya":"...","a":"...","b":"...","nekat":"...","tamu":"...","gelar":"..."}}
\`\`\`
(Isi contoh di atas hanya memperlihatkan bentuknya. Isi paketmu harus dari cerita yang disetujui.)

PERIKSA SEBELUM MENJAWAB: semua kalimat cerita tercakup, tidak ada kejadian tambahan, tiap baris paling banyak 12 kata, semua id ada di daftar, tidak ada dua baris berurutan dengan "jenis" sama, "tahan" hanya di baris lucu terakhir, JSON lengkap sampai kurung terakhir.`;
}

/* ---------- membaca jawaban AI ---------- */
const rapikan = t => String(t || '').replace(/^\uFEFF/, '').replace(/[\u200b\u200e\u200f]/g, '');
function objekJson(teks) { let t = rapikan(teks); let c = kandidatJson(t); if (!c.length && /[“”]\s*:/.test(t)) c = kandidatJson(t.replace(/([{[,:]\s*)[“”]/g, '$1"').replace(/[“”](\s*[}\],:])/g, '"$1')); if (!c.length && /\{/.test(t)) { const m = t.slice(t.indexOf('{')).replace(/,\s*([}\]])/g, '$1').replace(/\r?\n/g, ' '); c = kandidatJson(m); } return c.flatMap(x => Array.isArray(x) ? [{ cerita: x }, ...x] : [x]).filter(x => x && typeof x === 'object'); }
const pecahKalimat = t => (s(t).replace(/\s+/g, ' ').match(/(?:[^.!?"“”]|["“][^"”]*["”])+[.!?]*["”]?/g) || []).map(s).filter(x => nk(x) > 0);
function rapiCerita(c) { const o = { genre: kenaliGenre(c.genre) || s(c.genre), uang: s(c.uang), judul: s(c.judul || c.title) || 'Tanpa judul', bentuk: NAMA_BENTUK[kenaliBentuk(c.bentuk)]?.toLowerCase() || s(c.bentuk), tokoh_utama: s(c.tokoh_utama || c.tokoh), ingin: s(c.ingin || c.keinginan), taruhan: s(c.taruhan), akhir: s(c.akhir || c.kejutan) }; const lar = v => Array.isArray(v) ? v.map(x => s(typeof x === 'object' ? x.teks || x.kalimat : x)).filter(Boolean) : pecahKalimat(v); if (Array.isArray(c.bab) && c.bab.length) o.bab = c.bab.map((b, i) => ({ judul: s(b.judul || b.nama) || `Bab ${i + 1}`, kalimat: lar(b.kalimat || b.isi || b.cerita) })).filter(b => b.kalimat.length); else o.kalimat = lar(c.kalimat || c.isi || c.cerita || c.teks); return o; }
/* teks biasa (tanpa JSON): "1. Judul ... " atau satu cerita polos dari Bapak sendiri */
export function ceritaDariTeks(teks) {
  const t = rapikan(teks).replace(/```[a-z]*|```/gi, '').replace(/\*\*|__|^#+\s*/gm, '').trim(); if (!t) return []; const bersihJudul = j => s(j).replace(/^(cerita|story|judul)?\s*\d*\s*[.:)\-]*\s*/i, '').replace(/^["“]|["”]$/g, '').replace(/^judul\s*:\s*/i, '');
  const garis = t.split(/\r?\n/), awal = []; garis.forEach((g, i) => { if (/^\s*(cerita\s*)?\d+\s*[.):\-]\s*\S/i.test(g) && nk(g) <= 9 && !/[.!?]\s*$/.test(g) || /^\s*cerita\s+\d+/i.test(g)) awal.push(i); });
  const buat = (j, isi) => { const b = []; let kini = null; const biasa = []; isi.split(/\r?\n/).forEach(g => { const x = s(g).replace(/^[-•]\s*/, ''); if (!x || /^(bentuk|ingin|taruhan|akhir|tokoh)[^:]{0,14}:/i.test(x)) return; if (/^bab\s*\d+/i.test(x) && nk(x) <= 9) { kini = { judul: x.replace(/^bab\s*\d+\s*[.:)\-]*\s*/i, '') || `Bab ${b.length + 1}`, kalimat: [] }; b.push(kini); return; } pecahKalimat(x.replace(/^\d+\s*[.)]\s*/, '')).forEach(k => (kini ? kini.kalimat : biasa).push(k)); }); return { judul: j || 'Cerita Bapak', bentuk: '', tokoh_utama: '', ingin: '', taruhan: '', akhir: '', ...(b.length ? { bab: b.filter(x => x.kalimat.length) } : { kalimat: biasa }) }; };
  if (awal.length >= 2) return awal.map((a, i) => buat(bersihJudul(garis[a]), garis.slice(a + 1, awal[i + 1] ?? garis.length).join('\n'))).filter(c => kalimatRata(c).length >= 2);
  const p = garis.findIndex(g => s(g)); let j = '', isi = t; if (p >= 0 && nk(garis[p]) <= 7 && !/[.!?]["”]?\s*$/.test(s(garis[p])) && garis.slice(p + 1).some(g => s(g))) { j = bersihJudul(garis[p]); isi = garis.slice(p + 1).join('\n'); } const c = buat(j, isi); return kalimatRata(c).length ? [c] : [];
}
/* satu kotak tempel untuk semua jawaban: { jenis: 'cerita'|'kalimat'|'paket'|'kosong'|'rusak', ... } */
export function bacaJawaban(teks) {
  if (!s(teks)) return { jenis: 'kosong' }; const O = objekJson(teks);
  const bp = o => Array.isArray(o?.adegan) && o.adegan.some(a => Array.isArray(a?.baris)), kunciP = new Set(), semuaP = [...O.filter(bp), ...O.flatMap(o => [o.paket, ...(Array.isArray(o.paket) ? o.paket : []), ...(Array.isArray(o.cerita) ? o.cerita : [])]).filter(bp)].filter(o => { const k = JSON.stringify([o.judul, o.cerita_no, o.adegan.length, o.adegan[0]?.baris?.[0]?.teks]); return kunciP.has(k) ? false : kunciP.add(k); }); if (semuaP.length > 1) { const putus = /"adegan"\s*:/g; return { jenis: 'paket', paket: rapiPaket(semuaP[0]), banyak: semuaP.map(rapiPaket), terputus: Math.max(0, (String(teks).match(putus) || []).length - semuaP.length) }; }
  const pr = O.find(o => Array.isArray(o.premis) && o.premis.length); if (pr) { const d = pr.premis.map(rapiPremis).filter(p => p.ingin || p.masalah); if (d.length) return { jenis: 'premis', premis: d, format: /panjang/i.test(pr.jenis_video) ? 'panjang' : /short/i.test(pr.jenis_video) ? 'shorts' : '' }; }
  const uj = O.find(o => Array.isArray(o.uji) && o.uji.some(u => u?.tebakan)) || (O.some(o => Array.isArray(o.tebakan)) ? { uji: O.filter(o => Array.isArray(o.tebakan)) } : null), nom = v => [].concat(v ?? []).map(x => parseInt(typeof x === 'object' ? x?.no : x)).filter(Boolean); if (uj) return { jenis: 'tebak', uji: uj.uji.map((u, i) => ({ no: +u.no || i + 1, tebakan: [].concat(u.tebakan || []).map(t => s(typeof t === 'object' ? t?.teks : t)).filter(Boolean).slice(0, 3), bingung: nom(u.bingung), geser: nom(u.geser) })) };
  const fx = O.find(o => o.format === 'perbaikan-kos' || o.format === 'akhir-kos'); if (fx) return { jenis: 'perbaikan', no: +fx.no || 0, kalimat: (Array.isArray(fx.kalimat) ? fx.kalimat : []).map(x => ({ no: +x.no, teks: s(x.teks) })).filter(x => x.no && x.teks), akhir: rapiAkhir(fx.akhir) };
  const cp = O.find(o => Array.isArray(o.cerita) && o.cerita.some(c => Array.isArray(c?.akhir) && c.akhir.length > 1)) || (O.some(o => Array.isArray(o.akhir) && o.akhir.length > 1 && (o.isi || o.bab)) ? { cerita: O.filter(o => Array.isArray(o.akhir) && (o.isi || o.bab)) } : null); if (cp) { const d = cp.cerita.map(rapiCeritaPilihan).filter(c => kalimatRata(c).length >= 2); if (d.length) return { jenis: 'cerita', pilihan: true, cerita: d, format: d.some(c => c.badanBab) ? 'panjang' : 'shorts' }; }
  const paket = O.find(o => Array.isArray(o.adegan) && o.adegan.some(a => Array.isArray(a?.baris))) || O.map(o => o.paket).find(o => Array.isArray(o?.adegan)); if (paket) return { jenis: 'paket', paket: rapiPaket(paket) };
  const kb = O.find(o => o.format === 'kalimat-baru' || (Array.isArray(o.kalimat) && o.kalimat[0]?.no && o.kalimat[0]?.teks)); if (kb) return { jenis: 'kalimat', kalimat: kb.kalimat.map(x => ({ no: +x.no, teks: s(x.teks) })).filter(x => x.no && x.teks) };
  const cr = O.find(o => Array.isArray(o.cerita) && o.cerita.length) || (O.some(o => (o.kalimat || o.bab) && o.judul) ? { cerita: O.filter(o => (o.kalimat || o.bab) && o.judul) } : null); if (cr) { const d = cr.cerita.map(rapiCerita).filter(c => kalimatRata(c).length >= 2); if (d.length) return { jenis: 'cerita', cerita: d }; }
  if (/["“]?(adegan|baris|format)["”]?\s*:/.test(teks)) return { jenis: 'rusak', pesan: 'Jawabannya terpotong atau rusak, jadi tidak bisa dibaca. Minta AI: "Kirim ulang seluruh JSON-nya, lengkap sampai kurung terakhir."' };
  const c = ceritaDariTeks(teks); return c.length ? { jenis: 'cerita', cerita: c, polos: true } : { jenis: 'rusak', pesan: 'Tidak ada cerita yang bisa dibaca dari teks ini.' };
}
const pilihLokasi = l => { const k = s(l).toLowerCase().replace(/\s+/g, '_'); if (LOKASI[k]) return k; const c = Object.entries(LOKASI).find(([id, n]) => n.toLowerCase() === s(l).toLowerCase() || k.includes(id)); if (c) return c[0]; const S = [[/kasur|kamar_dodo|kamar/, 'kamar'], [/mandi|wc|toilet/, 'kamarmandi'], [/kasir|swalayan|toko|mart|supermarket/, 'minimarket'], [/kopi|cafe|restoran|resto/, 'kafe'], [/jalan|kampung|parkir|pasar/, 'gang'], [/pagar|depan_kos|halaman/, 'gerbang'], [/atap|loteng/, 'jemuran'], [/masjid|mushola/, 'musala'], [/koridor/, 'lorong'], [/counter|pulsa/, 'konter'], [/cuci/, 'laundry'], [/ronda/, 'pos_ronda'], [/rumah/, 'rumah_bu_tagih']]; return (S.find(([r]) => r.test(k)) || [])[1] || ''; };
const pilihWaktu = w => { const k = s(w).toLowerCase(); return ['pagi', 'siang', 'sore', 'malam'].find(x => k.includes(x)) || (/senja|petang/.test(k) ? 'sore' : /subuh/.test(k) ? 'pagi' : 'siang'); };
/* rapikan paket: semua id dicocokkan dengan pustaka; yang tidak dikenal dicatat di _asing supaya bisa ditampilkan */
export function rapiPaket(p) {
  const o = JSON.parse(JSON.stringify(p)), asing = []; o.format = 'paket-kos3d'; o.jenis_video = /panjang|long/i.test(o.jenis_video || '') ? 'panjang' : 'shorts'; const id = v => s(typeof v === 'object' ? v?.id || v?.nama : v).toLowerCase().replace(/[\s-]+/g, '_').replace(/^(narator|pencerita)$/, 'pak_rt').replace(/^(bu_?tagih|tagih|ibu_kos)$/, 'bu_tagih').replace(/^irit$/, 'pak_irit').replace(/^kasir$/, 'tamu_1').replace(/^tamu(\d)$/, 'tamu_$1');
  o.adegan = (o.adegan || []).filter(a => Array.isArray(a?.baris) && a.baris.length).map((a, i) => { const l = pilihLokasi(a.lokasi); if (!l && s(a.lokasi)) asing.push(`tempat "${a.lokasi}" di adegan ${i + 1} diganti kamar`); const b = { ...a, no: i + 1, lokasi: l || 'kamar', waktu: pilihWaktu(a.waktu), musik: MUSIK.includes(a.musik) ? a.musik : 'santai', sfx: [].concat(a.sfx || []).map(x => s(x)).filter(x => SFX.includes(x)), kalimat: [].concat(a.kalimat || []).map(Number).filter(Boolean) };
    b.tokoh = [].concat(a.tokoh || []).map(t => ({ ...(typeof t === 'object' ? t : {}), id: id(t) })).filter((t, k, z) => t.id && z.findIndex(q => q.id === t.id) === k); b.tokoh.forEach((t, k) => { t.posisi = ['kiri', 'tengah', 'kanan'].includes(t.posisi) ? t.posisi : k ? 'kanan' : 'kiri'; t.ekspresi = kenaliEkspresi(t.ekspresi) || 'biasa'; });
    b.baris = a.baris.map(x => { const y = { ...x, oleh: id(x.oleh || x.tokoh || 'pak_rt'), teks: s(x.teks).replace(/^["“]|["”]$/g, ''), gaya: s(x.gaya) }; y.jenis = kenaliJenis(x.jenis) || ''; y.ekspresi = kenaliEkspresi(x.ekspresi) || ''; y.fokus = id(x.fokus); if (!y.fokus) delete y.fokus; if (y.fokus && y.fokus !== 'pak_rt' && !b.tokoh.some(t => t.id === y.fokus)) b.tokoh.push({ id: y.fokus, posisi: b.tokoh.length ? 'kanan' : 'kiri', ekspresi: 'biasa' }); if (y.oleh !== 'pak_rt' && !b.tokoh.some(t => t.id === y.oleh)) b.tokoh.push({ id: y.oleh, posisi: b.tokoh.length ? 'kanan' : 'kiri', ekspresi: 'biasa' }); const bd = s(typeof x.benda === 'object' ? x.benda?.id : x.benda); if (bd && !/^(tidak ada|kosong|null|-)$/i.test(bd)) { const k = kenaliBenda(bd); y.benda = k || bd.toLowerCase().replace(/[\s-]+/g, '_'); if (!k) asing.push(`benda "${bd}" belum ada, tampil sebagai kardus`); } else delete y.benda; if (y.angka === '' || y.angka === null) delete y.angka; const th = parseFloat(String(x.tahan ?? '').replace(',', '.')); if (th > 0) y.tahan = Math.min(1.5, Math.max(.2, th)); else delete y.tahan; return y; }).filter(x => x.teks); if (!b.pilihan?.a || !b.pilihan?.b) delete b.pilihan; return b; });
  if (o.teks_sampul && typeof o.teks_sampul === 'string') o.teks_sampul = { teks: o.teks_sampul, kata_kuning: '' }; if (Array.isArray(o.bab)) o.bab = o.bab.map((b, i) => ({ ...b, no: +b.no || i + 1, judul: s(b.judul) })); else delete o.bab; if (typeof o.caption === 'object' && o.caption) o.caption = s(o.caption.ig || o.caption.tiktok || Object.values(o.caption)[0]); if (o.genre) o.genre = kenaliGenre(o.genre) || s(o.genre); const kg = o.kartu_game; if (kg && typeof kg === 'object' && s(kg.tanya)) o.kartu_game = Object.fromEntries(['tanya', 'a', 'b', 'nekat', 'tamu', 'gelar'].map(k => [k, s(kg[k]).slice(0, 160)])); else delete o.kartu_game; o.inti = o.inti || o.cerita || { keinginan: '' }; o._asing = [...new Set(asing)]; return o;
}

/* ---------- pemeriksaan otomatis (saran, bukan kunci) ---------- */
const PEMBUKA = /^(pagi ini|pagi itu|siang itu|malam itu|sore itu|suatu hari|suatu ketika|hari ini|pada suatu|di sebuah|di kos|di suatu|seperti biasa|setiap pagi|setiap hari|semua penghuni|semua orang|ada seorang|namanya|perkenalkan)/i, RANGKAI = /\b(lalu|kemudian|setelah itu|selanjutnya|habis itu)\b/i, SEBAB = /\b(jadi|tapi|tetapi|karena|soalnya|supaya|gara-gara|akibatnya|makanya|sampai|akhirnya|ternyata|padahal|masalahnya|biar|untuk|malah)\b/i, CERAMAH = /\b(pelajaran|belajar (untuk|bahwa)|hikmah|tersadar|menyadari|seharusnya kita|jangan (pernah )?(menilai|berprasangka)|bersyukur|makna|arti sebenarnya)\b/i;
const HENTI = new Set('dan yang di ke dari itu ini dia ia nya untuk supaya jadi tapi dengan pada akan sudah belum tidak nggak ada satu lagi juga saja karena kata bu pak dodo tata tagih irit rt mbah kapan pipit bang ojol pas masih punya para lalu sampai akhirnya'.split(' '));
const isi = t => new Set(s(t).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !HENTI.has(w)).map(w => w.replace(/(nya|kan|lah)$/, '')));
export const serupa = (a, b) => { const A = isi(a), B = isi(b); if (!A.size || !B.size) return 0; let n = 0; A.forEach(w => { if (B.has(w)) n++; }); return n / Math.min(A.size, B.size); };
export function namaDisebut(teks, kitab) { const t = ' ' + s(teks).toLowerCase() + ' '; return Object.entries(kitab.tokoh).filter(([id, k]) => id !== kitab.narator && !/^tamu_/.test(id) && s(k.nama) && t.includes(s(k.nama).toLowerCase())).map(([id]) => id); }
export function periksaCerita(c, { format = 'shorts', kitab, riwayat = [] }) {
  const F = F3[format], k = kalimatRata(c), teks = k.map(x => x.teks).join(' '), out = [], P = format === 'panjang', tb = (pesan, no, berat = 1) => out.push({ pesan, no, berat }); const n = nk(teks);
  if (P) { if (!c.bab?.length) tb('Cerita panjang ini belum dibagi bab.', 0, 2); else { if (c.bab.length < F.bab[0] || c.bab.length > F.bab[1] + 1) tb(`Babnya ${c.bab.length}, idealnya ${F.bab[0]} sampai ${F.bab[1]}.`); let q = 0; c.bab.forEach((b, i) => { if (b.kalimat.length < 2) tb(`Bab ${i + 1} terlalu tipis, baru ${b.kalimat.length} kalimat.`, q + 1); q += b.kalimat.length; }); } } else if (k.length < F.kalimat[0] - 1 || k.length > F.kalimat[1] + 2) tb(`Ada ${k.length} kalimat, idealnya ${F.kalimat[0]} sampai ${F.kalimat[1]}.`);
  if (n > F.kataCerita[1] * 1.15) tb(`Terlalu panjang: ${n} kata, idealnya paling banyak ${F.kataCerita[1]}.`); if (n < F.kataCerita[0] * .7) tb(`Terlalu pendek: ${n} kata.`);
  const a = k[0]?.teks || ''; if (PEMBUKA.test(a)) tb('Pembukanya suasana, bukan masalah.', 1, 2); if (nk(a) > 11) tb(`Kalimat pertama ${nk(a)} kata, sebaiknya paling banyak 8.`, 1);
  k.forEach((x, i) => { if (nk(x.teks) > 22) tb(`Kalimat ${i + 1} panjang (${nk(x.teks)} kata), mungkin berisi dua kejadian.`, i + 1); if (RANGKAI.test(x.teks)) tb(`Kalimat ${i + 1} memakai "${x.teks.match(RANGKAI)[0].toLowerCase()}": kejadian berjejer, bukan karena sebelumnya.`, i + 1); if (CERAMAH.test(x.teks)) tb(`Kalimat ${i + 1} terdengar seperti nasihat.`, i + 1, 2); });
  const sb = k.slice(1).filter(x => SEBAB.test(x.teks)).length; if (k.length > 3 && sb < (k.length - 1) * .3) tb('Hubungan sebab akibatnya lemah: jarang ada "jadi", "tapi", atau "karena".');
  const tk = namaDisebut(teks, kitab); if (tk.length > F.tokoh) tb(`Ada ${tk.length} tokoh (${tk.map(x => kitab.tokoh[x].nama).join(', ')}), sebaiknya paling banyak ${F.tokoh}.`); if (!P) { const tp = Object.keys(LOKASI).filter(l => new RegExp('\\b' + (kitab.lokasi?.[l]?.nama || LOKASI[l]).split(' ')[0].toLowerCase() + '\\b').test(teks.toLowerCase())); if (tp.length > F.tempat + 1) tb(`Terlalu banyak tempat (${tp.length}).`); }
  let mirip = null, sk = 0; for (const r of riwayat) { const q = serupa([c.judul, c.ingin, c.akhir, teks].join(' '), [r.judul, r.ingin, r.akhir, r.teks].join(' ')); if (q > sk) { sk = q; mirip = r; } } if (mirip && sk > .5) tb(`Mirip dengan "${mirip.judul}" yang sudah pernah dibuat.`, 0, 2);
  return out;
}
export function durasiPaket(p) { const L = ambilLaju(); let d = .6; (p.adegan || []).forEach((a, i) => { if (i) d += Math.min(L.jedaAdegan, .8); a.baris.forEach(b => d += Math.max(.8, nk(b.teks) / (L.per[b.oleh] || L.umum)) + .12); }); return d; }
export function periksaPaket3d(p, { cerita, format = 'shorts', kitab }) {
  const F = F3[format], out = [], tb = (pesan, berat = 1) => out.push({ pesan, berat }), A = p.adegan || [], br = A.flatMap((a, i) => a.baris.map((b, j) => ({ ...b, a: i, j }))), n = br.reduce((x, b) => x + nk(b.teks), 0); if (!A.length) { tb('Paket tidak punya adegan.', 3); return out; }
  if (br[0] && nk(br[0].teks) > 8) tb(`Kalimat pertama ${nk(br[0].teks)} kata, sebaiknya paling banyak 8.`, 2); if (br[0] && PEMBUKA.test(br[0].teks)) tb('Kalimat pertama masih suasana, bukan masalah.', 2);
  const d = durasiPaket(p); if (d > F.dur[1] * 1.12) tb(`Perkiraan ${Math.round(d)} detik, terlalu panjang (target ${F.dur[0]} sampai ${F.dur[1]}).`); if (d < F.dur[0] * .82) tb(`Perkiraan ${Math.round(d)} detik, terlalu pendek (target ${F.dur[0]} sampai ${F.dur[1]}).`);
  const pj = br.filter(b => nk(b.teks) > 14); if (pj.length) tb(`${pj.length} baris terlalu panjang, misalnya "${pj[0].teks.slice(0, 50)}…".`); const no = br.filter(b => !b.jenis).length; if (no) tb(`${no} baris tanpa jenis adegan yang dikenal. Studio memilihkan otomatis.`, .5);
  A.forEach((a, i) => { const m = a.tokoh.filter(t => t.id !== kitab.narator).length; if (m > F.tampil) tb(`Adegan ${i + 1} berisi ${m} tokoh, layar ${format === 'shorts' ? 'tegak' : 'lebar'} nyaman dengan ${F.tampil}.`); a.tokoh.forEach(t => { if (!kitab.tokoh[t.id]) tb(`Tokoh "${t.id}" di adegan ${i + 1} tidak ada di Kitab.`, 3); }); });
  let kembar = 0; br.forEach((b, i) => { if (i && b.jenis && b.jenis === br[i - 1].jenis && b.fokus === br[i - 1].fokus) kembar++; }); if (kembar > 1) tb(`${kembar} kali jenis adegan sama berturut-turut. Kamera tetap digilir, tetapi lebih baik diganti.`, .5);
  if (new Set(A.map(a => a.lokasi)).size > F.tempat + (format === 'shorts' ? 1 : 2)) tb('Tempatnya terlalu banyak untuk satu video.'); (p._asing || []).forEach(x => tb('Catatan: ' + x + '.', .5));
  if (br.some(b => CERAMAH.test(b.teks))) tb('Ada baris yang terdengar seperti nasihat.', 1);
  if (cerita) { const k = kalimatRata(cerita), semua = isi(br.map(b => b.teks).join(' ')); const hilang = k.map((x, i) => { const w = isi(x.teks); let ada = 0; w.forEach(q => { if (semua.has(q)) ada++; }); return { i: i + 1, r: w.size ? ada / w.size : 1 }; }).filter(x => x.r < .34); if (hilang.length) tb(`Kalimat cerita nomor ${hilang.map(x => x.i).join(', ')} tidak terlihat di paket.`, 2); const no2 = new Set(A.flatMap(a => a.kalimat || [])); if (no2.size && k.some((_, i) => !no2.has(i + 1))) tb(`Nomor kalimat ${k.map((_, i) => i + 1).filter(i => !no2.has(i)).join(', ')} tidak dicakup adegan mana pun.`); }
  if (br[0] && !adaUang(br[0].teks) && !/^uang_/.test(br[0].benda || '') && br[0].angka === undefined) tb('Jumlah uangnya belum disebut atau terlihat di gambar pertama.', adaUang(p.teks_frame_pertama) ? .5 : 1); if (!s(p.pertanyaan_penutup)) tb('Belum ada pertanyaan penutup.'); if (nk(p.teks_frame_pertama) > 6) tb('Teks frame pertama lebih dari 6 kata.', .5); return out;
}
export function promptPerbaikanCerita(c, masalah, format) { const F = F3[format]; return `Perbaiki cerita pendek ini. Jalan cerita besarnya jangan diganti.

JUDUL: ${c.judul}
${kalimatRata(c).map((x, i) => `${i + 1}. ${x.teks}`).join('\n')}

YANG HARUS DIPERBAIKI:
${masalah.map(m => '- ' + m.pesan).join('\n')}

Tetap patuhi: satu tokoh utama dengan satu keinginan kecil; tiap kalimat terjadi karena kalimat sebelumnya ("jadi", "tapi"); kalimat pertama paling banyak 8 kata dan langsung masalahnya; kata sehari-hari; akhirnya satu kalimat tanpa informasi baru dan tanpa nasihat. ${format === 'panjang' ? `${F.bab[0]} sampai ${F.bab[1]} bab.` : `${F.kalimat[0]} sampai ${F.kalimat[1]} kalimat.`}

JAWABAN dalam satu blok kode json, tanpa tulisan lain:
\`\`\`json
{"format":"cerita-kos","jenis_video":"${format}","cerita":[{"judul":"${c.judul}","bentuk":"${c.bentuk}","tokoh_utama":"${c.tokoh_utama}","ingin":"${c.ingin}","taruhan":"${c.taruhan}",${format === 'panjang' ? '"bab":[{"judul":"...","kalimat":["..."]}]' : '"kalimat":["..."]'},"akhir":"..."}]}
\`\`\``; }
export function promptPerbaikanPaket(masalah) { return `Perbaiki paket JSON yang baru kamu kirim, lalu kirim ulang SELURUH paketnya (bukan hanya bagian yang berubah) dalam satu blok kode json, tanpa tulisan lain.

YANG HARUS DIPERBAIKI:
${masalah.map(m => '- ' + m.pesan).join('\n')}

Jalan cerita, urutan, dan akhirnya jangan berubah. Format, nama kolom, dan daftar id tetap sama.`; }
/* uji penonton (tidak wajib): tiga orang biasa membaca sekali */
export function promptPenonton(c) { return `Kamu tiga orang yang sedang menggeser video di HP: Raka (21, anak kos), Sinta (26, baru pulang kerja, setengah memperhatikan), Bu Rina (31, sambil menidurkan anak). Mereka mendengar cerita ini SEKALI:

${kalimatRata(c).map((x, i) => `${i + 1}. ${x.teks}`).join('\n')}

Jawab jujur dan singkat sebagai masing-masing orang: (1) ceritakan ulang dalam satu kalimat, (2) nomor kalimat yang membuatmu berpikir "maksudnya apa?", (3) nomor kalimat tempat kamu ingin menggeser, (4) akhirnya terasa kena atau tidak. Terakhir, tulis satu baris: kalimat nomor berapa yang paling perlu diperbaiki dan kenapa. Jangan memuji.`; }

/* ---------- alat bantu paket ---------- */
/* tamu dalam paket mengisi tokoh tamu di Kitab hanya untuk episode itu */
export function kitabUntuk(kitab, paket) { const k = { ...kitab, tokoh: { ...kitab.tokoh } }; for (const [id0, t] of Object.entries(paket?.tamu || {})) { const id = id0.toLowerCase(); if (!/^tamu_\d/.test(id)) continue; const pr = /perempuan|wanita|ibu|mbak|gadis|cewek|nenek/i.test(t.tampilan || t.nama || ''); k.tokoh[id] = { ...(kitab.tokoh[id] || {}), nama: s(t.nama) || 'Orang', tampilan: s(t.tampilan) + (/kasir|pegawai|pelayan|barista/i.test(t.nama || '') && !/kasir|seragam/i.test(t.tampilan || '') ? ', seragam kasir' : ''), gaya_bicara: s(t.gaya_bicara) || 'biasa dan ramah', suara: s(t.suara) || (pr ? ({ tamu_1: 'Sulafat', tamu_2: 'Despina', tamu_3: 'Callirrhoe' })[id] : ({ tamu_1: 'Iapetus', tamu_2: 'Charon', tamu_3: 'Umbriel' })[id]) || 'Charon', aktif: true }; } for (const a of paket?.adegan || []) for (const t of a.tokoh || []) if (/^tamu_\d/.test(t.id) && !k.tokoh[t.id]?.tampilan) k.tokoh[t.id] = { ...(k.tokoh[t.id] || {}), nama: 'Orang', tampilan: 'orang dewasa', suara: k.tokoh[t.id]?.suara || 'Charon', gaya_bicara: 'biasa', aktif: true }; return k; }
/* satu bab video panjang menjadi Shorts tersendiri */
export function babJadiShorts(p, no) { const A = p.adegan.filter(a => +a.bab === +no), b = (p.bab || []).find(x => +x.no === +no) || {}; if (!A.length) return null; const o = JSON.parse(JSON.stringify({ ...p, jenis_video: 'shorts', judul: b.judul || p.judul, teks_frame_pertama: b.teks_frame || b.judul || p.teks_frame_pertama, adegan: A })); delete o.bab; o.adegan.forEach(a => delete a.bab); return o; }
export const jumlahKata = p => (p.adegan || []).reduce((x, a) => x + a.baris.reduce((y, b) => y + nk(b.teks), 0), 0);
/* ---------- jeda komedi ---------- */
/* satu jeda per Shorts, paling banyak satu per bab di video panjang. Bila AI tidak menandai, studio memilih baris lucu terakhir */
export function barisLucuAkhir(p) { const L = (p.adegan || []).flatMap(a => a.baris); if (L.length < 3) return null; const z = L[L.length - 1], y = L[L.length - 2]; return nk(z.teks) <= 4 && nk(y.teks) > nk(z.teks) ? y : z; }
export function pasangJeda(p, bawaan = .6) {
  const A = p.adegan || [], per = p.jenis_video === 'panjang' && p.bab?.length ? [...new Set(A.map(a => +a.bab || 0))].map(n => A.filter(a => (+a.bab || 0) === n)) : [A];
  per.forEach(g => { const t = g.flatMap(a => a.baris).filter(b => b.tahan > 0); t.slice(0, -1).forEach(b => delete b.tahan); }); if (A[0]?.baris[0]?.tahan) delete A[0].baris[0].tahan; const akhir = per[per.length - 1] || []; if (!akhir.some(a => a.baris.some(b => b.tahan > 0))) { const b = barisLucuAkhir(p); if (b) b.tahan = bawaan; } return p;
}
