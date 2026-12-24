/* Studio Kos 3D · naskah. Prompt untuk AI (ChatGPT, Gemini, atau Claude), pembaca jawabannya, dan pemeriksa otomatis.
   Premis dan ceritanya di alur3d.js. Di sini: aturan cerita bersama, promptPaket (cerita → adegan TANPA mengubah ceritanya), dan pemeriksa.
   Pemeriksa hanya memberi saran dan prompt perbaikan; Bapak yang memutuskan. */
import { kandidatJson } from '../kos/prompt.js?v=14';
import { ambilLaju } from '../kos/validasi.js?v=14';
import { MUSIK, SFX } from '../kos/data.js?v=14';
import { JENIS, EKSPRESI, kenaliJenis, kenaliEkspresi } from './adegan3d.js?v=24';
import { LOKASI } from './set3d.js?v=24';
import { ISI_RAKIT, LATAR_RAKIT, rapiRakit, tebakRakit } from './rakit3d.js?v=24';
import { BENDA, kenaliBenda } from './benda3d.js?v=24';
import { BENTUK, NAMA_BENTUK, kenaliBentuk, GENRE, namaGenre, kenaliGenre, NICHE, TARUHAN, kenaliTaruhan, nilaiHook, MAKS_HOOK, SUASANA_AWAL, NASIHAT_AHLI, nilaiRumit, hitungUlang } from './ramu.js?v=24';
import { rapiPremis, rapiCeritaPilihan, rapiAkhir, rapiOrang, rapiUlangan } from './alur3d.js?v=24';
export { BENTUK, NAMA_BENTUK, kenaliBentuk };
const s = v => String(v ?? '').trim(), kata = t => s(t).split(/\s+/).filter(Boolean), nk = t => kata(t).length;
export const F3 = {
  shorts: { id: 'shorts', nama: 'Shorts', ukuran: '9:16', kalimat: [5, 9], kataCerita: [46, 125], kataPaket: [68, 142], dur: [35, 70], adegan: [3, 6], tempat: 2, tokoh: 4, tampil: 2, ket: '35 sampai 70 detik, tegak' },
  panjang: { id: 'panjang', nama: 'Video panjang', ukuran: '16:9', bab: [4, 5], kalimatBab: [12, 24], kataBab: [100, 185], kataCerita: [450, 920], kataPaket: [460, 940], dur: [240, 480], adegan: [14, 32], tempat: 8, tokoh: 8, tampil: 4, ket: '4 sampai 8 menit, melebar' }
};
/* rentang durasi Shorts dari Pengaturan; jumlah kata dan kalimatnya ikut (sekitar 2 kata per detik) */
export const DUR_SHORTS = [35, 70];
export function aturDurasi(a, b) { a = Math.min(150, Math.max(15, Math.round(+a) || DUR_SHORTS[0])); b = Math.min(180, Math.max(a + 10, Math.round(+b) || DUR_SHORTS[1])); const F = F3.shorts; F.dur = [a, b]; F.kataPaket = [Math.round(a * 1.95), Math.round(b * 2.03)]; F.kataCerita = [Math.round(F.kataPaket[0] * .68), Math.round(F.kataPaket[1] * .88)]; F.kalimat = [Math.max(5, Math.min(7, Math.round(a / 7))), Math.max(7, Math.round(b / 8))]; F.ket = `${a} sampai ${b} detik, tegak`; return F.dur; }
/* bahan cerita sehari-hari, diacak tiap prompt supaya ide tidak berputar di situ-situ saja. Uang hanya salah satunya */
export const BAHAN = ['teman yang hilang saat tugas kelompok', 'ikut antre karena takut ketinggalan', 'ngontrak atau KPR', 'dosen mengganti jadwal lima menit sebelum kelas', 'salah kirim pesan ke grup keluarga', 'foto lama yang di-like tengah malam', 'rapat yang seharusnya cukup lewat pesan', 'pura-pura sibuk di kantor', 'kondangan sendirian', 'mantan yang pindah ke gang sebelah', 'reuni SMA', 'olahraga hari pertama', 'diet sampai jam sepuluh pagi', 'minum air sekaligus sebelum naik bus', 'kucing yang memilih rumah tetangga', 'paket tetangga yang dititipkan', 'pinjam charger lalu lupa', 'suara dengkur dari kamar sebelah', 'antre kamar mandi pagi', 'jemuran yang tertukar', 'sandal yang hilang sebelah', 'wifi tetangga', 'helm yang tertukar di parkiran', 'motor yang dipinjam pulang dengan bensin habis', 'nebeng teman yang selalu telat', 'tiket konser', 'kafe yang viral', 'pakaian yang sama di satu acara', 'potong rambut yang gagal', 'wawancara kerja pertama', 'hari pertama magang', 'bos yang ikut makan siang', 'titip absen', 'skripsi yang tinggal satu revisi', 'menelepon rumah cuma saat butuh', 'membalas pesan panjang dengan satu huruf', 'berjanji mulai Senin', 'masak sendiri supaya hemat', 'menunggu dijemput yang bilang sudah dekat', 'lagu yang diputar tetangga setiap pagi', 'panggilan video saat kamar berantakan', 'ulang tahun yang dilupakan', 'kejutan yang bocor', 'nama kontak yang ketahuan', 'story yang salah pencet', 'terjebak di grup yang tidak bisa ditinggalkan', 'membalas "otw" dari kasur', 'tidur siang yang kebablasan', 'alarm yang membangunkan semua orang kecuali pemiliknya', 'tamu yang tidak pulang-pulang', 'oleh-oleh yang ditagih', 'menjaga anak orang', 'pesanan makanan yang tertukar', 'bekal yang dimakan orang', 'kulkas bersama', 'menawar di pasar', 'mati lampu saat akan presentasi', 'laptop yang dipinjam teman', 'kata sandi yang lupa', 'tetangga baru yang terlalu ramah', 'lomba tujuh belasan', 'kerja bakti yang disiarkan pengeras suara', 'naik bus yang salah jurusan', 'payung pinjaman', 'baju pinjaman yang kena kuah', 'hadiah yang diberikan lagi ke pemberinya', 'jodoh yang dikenalkan ibu kos'];
export const BAHAN_UANG = ['uang kembalian', 'patungan galon', 'utang yang lupa nominalnya', 'token listrik bunyi tengah malam', 'promo beli dua gratis satu', 'ongkir lebih mahal dari barangnya', 'arisan', 'traktiran ulang tahun', 'parkir', 'diskon yang syaratnya panjang', 'titip beli yang uangnya kurang', 'dompet ketinggalan', 'gajian telat sehari', 'celengan yang susah dibuka', 'uang THR', 'teman lama yang hanya mengirim "P"'];
export const bahanAcak = (n = 14, uang = 3) => acakPilih([...acakPilih(BAHAN, n - uang), ...acakPilih(BAHAN_UANG, uang)], n);
const LELUCON = { dodo: 'gampang panik, gengsi mengaku susah, selalu bilang "Lah?"', tata: 'menghitung dan mencatat semuanya, biasanya benar tetapi terlambat', bu_tagih: 'ibu kos, hafal semua janji orang, galak tetapi diam-diam baik', pak_irit: 'punya alasan hemat untuk segala hal, "Ini investasi."', pak_rt: 'kucing oranye judes, pencerita, komentarnya pendek dan sinis', mbah_kapan: 'nenek yang selalu bertanya "Kapan?"', pipit: 'anak 8 tahun yang terlalu jujur, bertanya "Kenapa?"', bu_sigap: 'membantu sebelum diminta, kadang kecepatan', bang_ojol: 'tahu semua alamat dan semua rahasia, "Siap, Kak."', pak_hansip: 'memperlakukan hal sepele seperti kasus besar', mbak_laundry: 'tahu isi saku semua orang', koh_konter: 'menghitung sambil bicara, cepat dan perhitungan' };

/* ---------- potongan prompt yang dipakai bersama ---------- */
export const KANAL = `KANAL "Kos Tanggal Tua"
Janji ke penonton: ${NICHE}. Ceritanya hal yang benar-benar terjadi di hidup orang Indonesia: di kampus, kantor, pasar, jalan, rumah, atau kos. Lucunya bukan karena aneh, tetapi karena benar: penonton bergumam "ini aku banget".
Pencerita: Pak RT, kucing oranye yang judes. Kalimatnya pendek dan datar. Dia melihat semuanya, tidak pernah menasihati, dan sesekali menyebut dirinya "aku".
Penonton: 18 sampai 34 tahun, menonton di HP sambil rebahan. Mereka mendengar SEKALI dan jempolnya siap menggeser.`;
export const ATURAN_HOOK = `KALIMAT PERTAMA (di sinilah orang bertahan atau menggeser)
- Paling banyak ${MAKS_HOOK} kata. Sebut tokohnya, dan ada satu hal GANJIL yang membuat orang bertanya "kok bisa?".
- Kita sudah di tengah masalah. Penjelasannya menyusul di kalimat kedua.
- Kuat: "Dompet Gilang selalu ketinggalan setiap makan." Lemah: "Dodo pergi ke mal bersama Tata."
- Dilarang membuka dengan waktu, tempat, suasana, perkenalan, atau pertanyaan ke penonton.`;
export const aturanCerita = (F, panjang) => `${ATURAN_HOOK}

ATURAN CERITA
1. SATU HAL YANG SEMUA ORANG PERNAH ALAMI, diceritakan lewat satu orang. Bukan topik ("orang suka menunda"), tetapi orangnya ("Dodo membalas otw dari kasur").
2. SEDERHANA. Bisa diceritakan ulang dalam dua kalimat. Tanpa kejadian mustahil, aturan main, rencana berlapis, salah paham bertumpuk, atau kebetulan besar. Bila sebuah kejadian harus diterangkan dulu, ganti kejadiannya.
3. SATU TOKOH UTAMA, satu keinginan yang bisa disebut dalam enam kata. Dia bisa kehilangan UANG, MUKA, atau HATI. Cukup terasa, jangan diterangkan.
4. SATU PENGULANGAN. Satu ucapan, benda, atau kebiasaan kecil muncul ${panjang ? 'sekali di TIAP BAB' : 'dua atau tiga kali'} dengan kata yang hampir sama. Di akhir ia muncul sekali lagi, dan artinya sudah berubah. Itulah hadiah untuk penonton yang bertahan. Jangan pernah menerangkan artinya.
5. MENGALIR SEPERTI HIDUP. Kejadian berikutnya wajar terjadi sesudah yang sebelumnya, biasanya disambung "jadi" atau "tapi". Jangan berderet memakai "lalu" dan "kemudian".
6. LUCU DARI DETAIL YANG BENAR. Sebut kejadian nyatanya dengan tepat, lalu Pak RT mengomentari dengan datar. Contoh: Dodo meminjam kemeja, sepatu, dan dasi. "Satu badan, tiga pemilik." Jangan membuat tokohnya bertingkah konyol supaya lucu.
7. BISA DIGAMBAR: siapa melakukan apa dengan benda apa. Isi pikiran dan latar belakang dibuang.
8. Bahasa orang mengobrol. Kalimat pendek, satu kalimat satu kejadian, paling banyak ${panjang ? 14 : 16} kata.${panjang ? ' Selang-seling dengan kalimat yang sangat pendek.' : ''}
9. TOKOH: paling sedikit satu warga kos dari daftar. Orang lain boleh (ibu, dosen, bos, teman, siapa saja), paling banyak tiga yang tampil. ${panjang ? `Seluruhnya paling banyak ${F.tokoh} orang, dan yang berbicara paling banyak tiga per bab` : `Seluruhnya paling banyak ${F.tokoh} orang, makin sedikit makin jelas`}.
10. TEMPAT bebas mengikuti cerita, paling banyak ${F.tempat} tempat.
11. AKHIR BOLEH MENYENTUH, asal lewat kejadian atau ucapan biasa. Dilarang kata-kata bijak, hikmah, dan tokoh yang menyadari sesuatu. Sesudahnya selalu satu lelucon pendek.
12. Dilarang: saran kesehatan, saran keuangan, merek asli, dan menghina tubuh, daerah, agama, profesi, atau orang miskin.`;
export const aturanAkhir = panjang => panjang ? `- "teks": ADEGAN TERAKHIR, 3 sampai 8 kalimat pendek. Yang terulang muncul sekali lagi dan artinya lain. Hanya memakai orang dan benda yang SUDAH ada. Yang menjadi inti berupa ucapan biasa, bukan pidato.
- Penonton tidak menebaknya, tetapi begitu mendengar mereka diam sebentar, atau merasa "ya ampun, iya juga".
- "sindiran": satu lelucon pendek Pak RT sesudahnya, paling banyak 14 kata. Melepaskan suasana, bukan menjelaskan dan bukan menasihati. Video selesai di situ, tanpa ajakan apa pun.` : `- "teks": SATU kalimat, paling banyak 16 kata, dimengerti sekali dengar. Hanya memakai orang dan benda yang SUDAH ada di cerita. Paling kuat bila yang terulang muncul sekali lagi, dan artinya sudah lain.
- Penonton tidak menebaknya, tetapi begitu mendengar merasa "ya ampun, iya juga".
- "sindiran": satu lelucon datar dari Pak RT sesudahnya, paling banyak 9 kata. Bukan menjelaskan dan bukan menasihati. Video selesai di situ, tanpa ajakan apa pun.`;
export const ATURAN_AKHIR = aturanAkhir(false);

export function daftarTokoh(kitab, { gaya = false } = {}) { return Object.entries(kitab.tokoh).filter(([id, t]) => t.aktif !== false && !/^tamu_/.test(id)).map(([id, t]) => `- ${gaya ? id + ' = ' : ''}${t.nama}: ${t.peran === 'narator' && !LELUCON[id] ? 'pencerita, ' : ''}${LELUCON[id] || [t.watak?.ingin && 'ingin ' + t.watak.ingin, t.watak?.cela].filter(Boolean).join(', ')}${gaya && t.gaya_bicara ? `. Cara bicara: ${t.gaya_bicara}` : ''}`).join('\n'); }
export const namaLokasi = kitab => Object.keys(LOKASI).map(id => `${kitab.lokasi?.[id]?.nama || LOKASI[id]}`).join(', ');
export function acakPilih(a, n) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b.slice(0, n); }
/* cerita yang di tengahnya memperlihatkan layar HP (game atau aplikasi) */
export const aturanLayar = apa => s(apa) ? `\nLAYAR HP DI TENGAH CERITA
Satu saat di tengah cerita, layar HP tokohnya tampil besar dan memperlihatkan: ${s(apa)}. Rekamannya nyata dan disiapkan pemilik kanal. Layar itu harus menjadi PENYEBAB kejadian berikutnya, bukan iklan yang disisipkan. Jangan memuji, jangan menjelaskan fiturnya, dan jangan mengarang fitur.\n` : '';
export const kalimatRata = c => c?.bab?.length ? c.bab.flatMap((b, bi) => (b.kalimat || []).map(t => ({ teks: s(t), bab: bi + 1 }))) : (c?.kalimat || []).map(t => ({ teks: s(t), bab: 0 }));

/* ---------- cerita → paket adegan ---------- */
const barisOrang = (o, i) => `tamu_${i + 1} = ${o.nama || 'orang ' + (i + 1)}${o.siapa ? ` (${o.siapa})` : ''}${o.tampilan ? `: ${o.tampilan}` : ''}`;
export function promptPaket({ cerita, format = 'shorts', kitab, layar = '' }) {
  const C = [].concat(cerita), banyak = C.length > 1, F = F3[format], P = format === 'panjang', nK = C.map(c => kalimatRata(c).length), nar = kitab.narator, tk = Object.entries(kitab.tokoh).filter(([id, t]) => t.aktif !== false && !/^tamu_/.test(id)); const G = [...new Set(C.map(c => kenaliGenre(c.genre)).filter(Boolean))], adaLayar = s(layar) || C.some(c => s(c.layar)); cerita = C[0];
  const tulis = (c, i) => { const q = kalimatRata(c), L = (c.tokoh_lain || []).slice(0, 3); return `CERITA${banyak ? ' ' + (i + 1) : ''}: ${c.judul}${c.ingin ? ` (${c.tokoh_utama || 'tokoh utama'} ingin ${s(c.ingin).replace(/^ingin /i, '')}${c.taruhan ? `, taruhannya ${c.taruhan}` : ''})` : ''}${c.genre ? `\nGenre: ${namaGenre(c.genre)}` : ''}${c.tempat_utama ? `\nTempat: ${c.tempat_utama}` : ''}${L.length ? `\nOrang lain: ${L.map(barisOrang).join('; ')}` : ''}\n${q.map((x, j) => `${P && (j === 0 || q[j - 1].bab !== x.bab) ? `BAB ${x.bab}: ${c.bab?.[x.bab - 1]?.judul || ''}\n` : ''}${j + 1}. ${x.teks}`).join('\n')}${c.peta?.pertanyaan ? `\nPertanyaan utama yang harus terasa dalam 15 detik pertama: ${c.peta.pertanyaan}${c.peta.petunjuk?.apa && !c.ulangan?.apa ? `\nPetunjuk yang harus TERLIHAT di bab 1 dan muncul lagi di akhir: ${c.peta.petunjuk.apa}` : ''}` : ''}${c.ulangan?.apa ? `\nYang terulang: ${c.ulangan.apa}${c.ulangan.akhir ? ` (di akhir artinya: ${c.ulangan.akhir}. Jangan diucapkan)` : ''}` : ''}`; };
  const adaSindiran = C.every(c => s(c.sindiran));
  const utuh = P && C.every(c => kalimatRata(c).reduce((n, x) => n + nk(x.teks), 0) >= F.kataPaket[0] * .8), nb = P ? cerita.bab?.length || 1 : 1; return `Kamu sutradara animasi 3D. ${banyak ? C.length + ' cerita' : 'Cerita'} di bawah ini SUDAH DISETUJUI. Ubah ${banyak ? 'MASING-MASING ' : ''}menjadi paket adegan. Kejadian, urutan, tokoh, dan akhirnya tidak boleh berubah. Jangan menambah lelucon atau penjelasan.

${C.map(tulis).join('\n\n')}

SUARA
1. Baris pertama = kalimat pertama cerita, persis, tidak dipecah.
2. ${utuh ? 'Ceritanya SUDAH berupa naskah jadi: pertahankan kata-katanya dan iramanya. Satu nomor menjadi satu baris, atau dua baris bila lebih dari 12 kata. Ucapan dalam tanda kutip selalu menjadi baris tersendiri. Jangan meringkas, jangan menambah.' : `Kalimat lain dipecah menjadi 1 sampai ${P ? 5 : 3} baris pendek. Satu baris satu kejadian, paling banyak 12 kata, dan menjadi satu gambar. Boleh lebih lisan ("tidak" menjadi "nggak"), artinya tetap.`}
3. "${nar}" membawakan sekitar tiga perempat baris. Tokoh menyela dengan ucapan pendek, paling banyak 8 kata. Ucapan dalam tanda kutip diucapkan tokohnya sendiri.
4. Baris TERAKHIR selalu diucapkan "${nar}": ${adaSindiran ? 'kalimat terakhir cerita, persis' : 'satu sindiran, paling banyak 9 kata, lelucon datar dan bukan nasihat'}. Sesudahnya selesai. Jangan menulis ajakan like atau subscribe, studio memasangnya sendiri.
5. ${utuh ? 'Jumlah katanya sama dengan ceritanya. Yang terulang di tiap bab ditulis dengan kata yang persis sama setiap kali.' : P ? `Total ${F.kataPaket[0]} sampai ${F.kataPaket[1]} kata. Capai dengan memperlihatkan kejadiannya langkah demi langkah dan memberi dialog pendek, bukan dengan kejadian baru.` : `Panjangnya mengikuti cerita, di antara ${F.kataPaket[0]} dan ${F.kataPaket[1]} kata. Jangan menambah baris supaya lebih panjang.`}
6. "tahan":0.6 pada TEPAT SATU baris, yaitu baris kejutan sebelum sindiran.${P ? ' Boleh satu baris per bab, hanya di bab yang punya kejutan.' : ''} Layar diam 0,6 detik sebelum baris itu.
7. "gaya" = cara mengucapkan dalam 2 sampai 5 kata, misalnya "datar dan sinis".

GAMBAR
- GAMBAR PERTAMA SUDAH DI TENGAH MASALAH: pakai jenis yang ramai (panik, kaget, tumbang, lari, marah, benda, atau yang paling cocok) dengan ekspresi kuat. Jangan masuk, jalan, dengar, atau lokasi.
- "jenis" memperlihatkan isi barisnya. Dua baris berurutan tidak boleh berjenis sama.
- "fokus" = tokoh yang disorot dan harus hadir di adegan itu. "ekspresi" = perasaan dia, bukan perasaan pencerita.
- Bila baris menyebut benda, isi "benda" supaya terlihat.
- Satu adegan = satu tempat dan satu waktu, paling banyak ${F.tampil} tokoh. Tempatnya mengikuti cerita, jangan dipindah ke kos bila ceritanya di luar kos.${P ? ' Satu bab berisi 3 sampai 7 adegan.' : ''}
- Yang terulang di cerita digambar dengan cara yang SAMA setiap kali muncul (jenis, tempat, dan bendanya sama), supaya penonton mengenalinya. Di akhir, barulah gambarnya berbeda.
- "hitungan" dan "angka" hanya bila ada jumlah yang berubah dan menjadi inti cerita (uang, gelas, jam, sisa hari). "pilihan" hanya bila tokoh harus memilih antara dua hal. Bila tidak, hapus kolomnya.
${adaLayar ? `- jenis "layar" = layar HP tampil besar dengan rekaman asli (${s(layar) || C.map(c => s(c.layar)).filter(Boolean)[0]}), tokoh di "fokus" bereaksi di sampingnya. Pakai untuk 3 sampai 5 baris BERURUTAN di tengah cerita, sekitar 10 sampai 18 detik. Untuk baris-baris ini jenisnya memang boleh sama. Isi barisnya tetap cerita, bukan penjelasan fitur.\n` : ''}
${G.length ? `RASA GENRE (dimainkan serius, itulah lucunya)
${G.map(x => `- ${GENRE[x].nama}: ${GENRE[x].layar}`).join('\n')}

` : ''}PILIHAN YANG ADA (pakai id-nya)
jenis: ${Object.entries(JENIS).filter(([id]) => id !== 'layar' || adaLayar).map(([id, k]) => `${id} (${k})`).join('; ')}.
ekspresi: ${Object.keys(EKSPRESI).join(', ')}.
lokasi: ${Object.keys(LOKASI).map(id => `${id} (${kitab.lokasi?.[id]?.nama || LOKASI[id]})`).join(', ')}.
Tempat yang tidak ada di daftar TIDAK diganti: pakai id baru, lalu jelaskan di "tempat_baru". "ruang": dalam atau luar. "latar" (untuk luar): ${LATAR_RAKIT.join(', ')}. "isi": 4 sampai 7 dari ${ISI_RAKIT.join(', ')}. Tulisan pada papan atau spanduk ditulis sesudah titik dua, misalnya "papan:JALUR 2".
waktu: pagi, siang, sore, malam.
benda: ${Object.keys(BENDA).join(', ')}. Benda di luar daftar hanya tampil sebagai kardus bertulisan namanya.
musik: ${MUSIK.join(', ')}. sfx: ${SFX.join(', ')}.
tokoh: ${tk.map(([id, t]) => `${id} (${t.nama}${id === nar ? ', pencerita yang judes: datar, pendek, sinis' : t.gaya_bicara ? ', ' + t.gaya_bicara : ''})`).join('; ')}.
Orang lain memakai tamu_1, tamu_2, tamu_3 dan WAJIB dijelaskan di "tamu". "tampilan" menyebut berurutan: laki-laki atau perempuan, umur, rambut atau penutup kepala, baju dan warnanya, satu ciri yang mudah dikenali. Contoh: "laki-laki muda, rambut keriting, jaket hijau, ransel".

TEKS UNGGAHAN
- teks_frame_pertama: paling banyak 4 kata, menambah penasaran, tidak membocorkan akhir.
- teks_sampul: 2 sampai 4 kata besar, satu di antaranya "kata_kuning". Jangan sama dengan judul YouTube.
- youtube.judul: paling banyak 60 huruf, menyebut tokoh dan hal ganjilnya, jujur, bukan HURUF BESAR SEMUA.
- pertanyaan_penutup: SATU pertanyaan dari pengalaman penonton sendiri, bisa dijawab dalam satu kalimat, paling banyak 12 kata.
- caption: 1 sampai 2 kalimat, seperti orang bercerita.
- kartu_game: situasi cerita ini sebagai kartu permainan. "tanya" memakai "kamu" (paling banyak 20 kata), "a" dan "b" dua pilihan (paling banyak 4 kata), "nekat" pilihan paling ngawur (paling banyak 5 kata), "tamu" ucapan tokoh utama saat jajan di warkop (paling banyak 14 kata), "gelar" julukan lucunya (2 sampai 4 kata).

JAWABAN: ${nb > 1 ? `${nb} blok kode json TERPISAH dalam satu jawaban, SATU BLOK UNTUK TIAP BAB, berurutan. Blok bab 1 memuat semua kolom di contoh. Blok bab 2 dan seterusnya cukup {"format":"paket-kos3d","jenis_video":"panjang","judul":"...","adegan":[...]}, ditambah "tamu" atau "tempat_baru" hanya bila ada yang baru. Tiap adegan wajib memuat "bab". JANGAN MENYINGKAT bab mana pun. Bila jawabanmu hampir mencapai batas panjang, berhentilah SESUDAH satu blok bab selesai, dan lanjutkan dengan bab berikutnya begitu dibalas "lanjut"` : banyak ? `${C.length} blok kode json TERPISAH, satu blok untuk tiap cerita, berurutan, "cerita_no" sesuai nomornya. Tiap blok lengkap, jangan menyingkat cerita kedua dan seterusnya` : 'satu blok kode json'}, tanpa tulisan lain di luar blok. "kalimat" = nomor kalimat cerita yang dicakup adegan itu; ${banyak ? nK.map((n, i) => `cerita ${i + 1}: 1 sampai ${n}`).join('; ') : `1 sampai ${nK[0]}`} harus tercakup semua, berurutan. Susunannya persis seperti ini (isinya hanya contoh bentuk, dari cerita lain):
\`\`\`json
{"format":"paket-kos3d","cerita_no":1,"jenis_video":"${format}","judul":"${s(cerita.judul).replace(/"/g, "'")}","teks_frame_pertama":"INI ANTRE APA?","teks_sampul":{"teks":"DUA JAM ANTRE","kata_kuning":"ANTRE"},
"tamu":{"tamu_1":{"nama":"Ibu di belakang","tampilan":"perempuan 40 tahun, kerudung merah, baju krem, tas belanja"}},
"tempat_baru":{"lobi_bioskop":{"nama":"Lobi bioskop","ruang":"dalam","lantai":"karpet merah","dinding":"ungu","isi":["loket","papan:TEATER 1","poster","sofa","lampu"]}},${P ? `\n"bab":[{"no":1,"judul":"judul bab","teks_frame":"teks pembuka bila bab ini dijadikan Shorts, paling banyak 4 kata","bisa_shorts":true}],` : ''}
"adegan":[
 {"no":1,${P ? '"bab":1,' : ''}"kalimat":[1,2],"lokasi":"mal","waktu":"siang","musik":"lucu","sfx":["pop"],
  "tokoh":[{"id":"dodo","posisi":"kiri","ekspresi":"capek"},{"id":"tamu_1","posisi":"kanan","ekspresi":"bingung"}],
  "baris":[
   {"oleh":"${nar}","teks":"Dodo antre dua jam, tidak tahu antre apa.","gaya":"datar, tidak percaya","jenis":"panik","fokus":"dodo","ekspresi":"capek"},
   {"oleh":"tamu_1","teks":"Kak, ini antre apa ya?","gaya":"polos","jenis":"berdua","fokus":"tamu_1","ekspresi":"bingung"},
   {"oleh":"dodo","teks":"Yang lagi viral itu!","gaya":"sangat yakin","tahan":0.6,"jenis":"bangga","fokus":"dodo","ekspresi":"bangga"},
   {"oleh":"${nar}","teks":"Dia juga tidak tahu.","gaya":"dingin","jenis":"pakrt"}
  ]}
],
"pertanyaan_penutup":"...","youtube":{"judul":"...","deskripsi":"2 kalimat","tagar":["#KosTanggalTua","#ceritalucu","#relate"]},"caption":"...","kartu_game":{"tanya":"...","a":"...","b":"...","nekat":"...","tamu":"...","gelar":"..."}}
\`\`\`
Hapus "tempat_baru" dan "tamu" bila tidak dipakai.

PERIKSA SEBELUM MENJAWAB: baris pertama persis kalimat pertama, gambar pertama sudah di tengah masalah, baris terakhir diucapkan ${nar}, semua kalimat tercakup, tiap baris paling banyak 12 kata, "tahan" ${P ? 'paling banyak satu tiap bab' : 'hanya satu'}, semua id ada di daftar atau dijelaskan, ${nb > 1 ? `ada ${nb} blok untuk ${nb} bab, tiap blok` : 'JSON'} lengkap sampai kurung terakhir.`;
}

/* ---------- membaca jawaban AI ---------- */
const rapikan = t => String(t || '').replace(/^\uFEFF/, '').replace(/[\u200b\u200e\u200f]/g, '');
function objekJson(teks) { let t = rapikan(teks); let c = kandidatJson(t); if (!c.length && /[“”]\s*:/.test(t)) c = kandidatJson(t.replace(/([{[,:]\s*)[“”]/g, '$1"').replace(/[“”](\s*[}\],:])/g, '"$1')); if (!c.length && /\{/.test(t)) { const m = t.slice(t.indexOf('{')).replace(/,\s*([}\]])/g, '$1').replace(/\r?\n/g, ' '); c = kandidatJson(m); } return c.flatMap(x => Array.isArray(x) ? [{ cerita: x }, ...x] : [x]).filter(x => x && typeof x === 'object'); }
const pecahKalimat = t => (s(t).replace(/\s+/g, ' ').match(/(?:[^.!?"“”]|["“][^"”]*["”])+[.!?]*["”]?/g) || []).map(s).filter(x => nk(x) > 0);
function rapiCerita(c) { const o = { ...(rapiUlangan(c.ulangan) ? { ulangan: rapiUlangan(c.ulangan) } : {}), genre: kenaliGenre(c.genre) || s(c.genre), uang: s(c.uang), jenis_taruhan: kenaliTaruhan(c.jenis_taruhan), tokoh_lain: rapiOrang(c.tokoh_lain), tempat_utama: s(c.tempat_utama || c.tempat), judul: s(c.judul || c.title) || 'Tanpa judul', bentuk: NAMA_BENTUK[kenaliBentuk(c.bentuk)]?.toLowerCase() || s(c.bentuk), tokoh_utama: s(c.tokoh_utama || c.tokoh), ingin: s(c.ingin || c.keinginan), taruhan: s(c.taruhan), akhir: s(c.akhir || c.kejutan) }; const lar = v => Array.isArray(v) ? v.map(x => s(typeof x === 'object' ? x.teks || x.kalimat : x)).filter(Boolean) : pecahKalimat(v); if (Array.isArray(c.bab) && c.bab.length) o.bab = c.bab.map((b, i) => ({ judul: s(b.judul || b.nama) || `Bab ${i + 1}`, kalimat: lar(b.kalimat || b.isi || b.cerita) })).filter(b => b.kalimat.length); else o.kalimat = lar(c.kalimat || c.isi || c.cerita || c.teks); return o; }
/* teks biasa (tanpa JSON): "1. Judul ... " atau satu cerita polos dari Bapak sendiri */
export function ceritaDariTeks(teks) {
  const t = rapikan(teks).replace(/```[a-z]*|```/gi, '').replace(/\*\*|__|^#+\s*/gm, '').trim(); if (!t) return []; const bersihJudul = j => s(j).replace(/^(cerita|story|judul)?\s*\d*\s*[.:)\-]*\s*/i, '').replace(/^["“]|["”]$/g, '').replace(/^judul\s*:\s*/i, '');
  const garis = t.split(/\r?\n/), awal = []; garis.forEach((g, i) => { if (/^\s*(cerita\s*)?\d+\s*[.):\-]\s*\S/i.test(g) && nk(g) <= 9 && !/[.!?]\s*$/.test(g) || /^\s*cerita\s+\d+/i.test(g)) awal.push(i); });
  const buat = (j, isi) => { const b = []; let kini = null; const biasa = []; isi.split(/\r?\n/).forEach(g => { const x = s(g).replace(/^[-•]\s*/, ''); if (!x || /^(bentuk|ingin|taruhan|akhir|tokoh)[^:]{0,14}:/i.test(x)) return; if (/^bab\s*\d+/i.test(x) && nk(x) <= 9) { kini = { judul: x.replace(/^bab\s*\d+\s*[.:)\-]*\s*/i, '') || `Bab ${b.length + 1}`, kalimat: [] }; b.push(kini); return; } pecahKalimat(x.replace(/^\d+\s*[.)]\s*/, '')).forEach(k => (kini ? kini.kalimat : biasa).push(k)); }); return { judul: j || 'Cerita Bapak', bentuk: '', tokoh_utama: '', ingin: '', taruhan: '', akhir: '', ...(b.length ? { bab: b.filter(x => x.kalimat.length) } : { kalimat: biasa }) }; };
  if (awal.length >= 2) return awal.map((a, i) => buat(bersihJudul(garis[a]), garis.slice(a + 1, awal[i + 1] ?? garis.length).join('\n'))).filter(c => kalimatRata(c).length >= 2);
  const p = garis.findIndex(g => s(g)); let j = '', isi = t; if (p >= 0 && nk(garis[p]) <= 7 && !/[.!?]["”]?\s*$/.test(s(garis[p])) && garis.slice(p + 1).some(g => s(g))) { j = bersihJudul(garis[p]); isi = garis.slice(p + 1).join('\n'); } const c = buat(j, isi); return kalimatRata(c).length ? [c] : [];
}
/* paket video panjang datang satu blok per bab. Bagian mentah digabung di sini, juga bila bab sisanya menyusul di tempelan berikutnya */
const babAdegan = (o, a, i) => +a?.bab || +(Array.isArray(o.bab) ? (o.bab.length === 1 ? o.bab[0]?.no : 0) : typeof o.bab === 'object' ? o.bab?.no : o.bab) || i + 1;
export function gabungBagian(L) {
  const g = {}, isi = new Map(); L.filter(o => Array.isArray(o?.adegan)).forEach((o, i) => { for (const [k, v] of Object.entries(o)) { if (k === 'adegan' || k === 'bab') continue; if ((k === 'tamu' || k === 'tempat_baru') && v && typeof v === 'object') g[k] = { ...(g[k] || {}), ...v }; else if (g[k] === undefined || g[k] === '') g[k] = v; }
    const sini = new Map(); o.adegan.forEach(a => { const n = babAdegan(o, a, i); if (!sini.has(n)) sini.set(n, []); sini.get(n).push({ ...a, bab: n }); }); sini.forEach((v, n) => isi.set(n, v));
    (Array.isArray(o.bab) ? o.bab : o.bab && typeof o.bab === 'object' ? [o.bab] : []).forEach((b, k) => { const n = +b?.no || (o.adegan[0] ? babAdegan(o, o.adegan[0], i) : k + 1); g.bab = [...(g.bab || []).filter(x => +x.no !== n), { ...b, no: n }]; }); });
  g.bab = (g.bab || []).sort((a, b) => a.no - b.no); const ada = [...isi.keys()].sort((a, b) => a - b); g.adegan = ada.flatMap(n => isi.get(n)); g.jenis_video = 'panjang'; return { mentah: g, ada };
}
/* satu kotak tempel untuk semua jawaban: { jenis: 'cerita'|'kalimat'|'paket'|'kosong'|'rusak', ... } */
export function bacaJawaban(teks) {
  if (!s(teks)) return { jenis: 'kosong' }; const O = objekJson(teks);
  const bp = o => Array.isArray(o?.adegan) && o.adegan.some(a => Array.isArray(a?.baris)), kunciP = new Set(), semuaP = [...O.filter(bp), ...O.flatMap(o => [o.paket, ...(Array.isArray(o.paket) ? o.paket : []), ...(Array.isArray(o.cerita) ? o.cerita : [])]).filter(bp)].filter(o => { const k = JSON.stringify([o.judul, o.cerita_no, o.adegan.length, o.adegan[0]?.baris?.[0]?.teks]); return kunciP.has(k) ? false : kunciP.add(k); }); const pjg = semuaP.length && semuaP.some(o => /panjang|long/i.test(o.jenis_video || '')) && new Set(semuaP.map(o => s(o.judul).toLowerCase()).filter(Boolean)).size <= 1; if (pjg) { const g = gabungBagian(semuaP); return { jenis: 'paket', paket: rapiPaket(g.mentah), mentah: g.mentah, babAda: g.ada }; } if (semuaP.length > 1) { const putus = /"adegan"\s*:/g; return { jenis: 'paket', paket: rapiPaket(semuaP[0]), banyak: semuaP.map(rapiPaket), terputus: Math.max(0, (String(teks).match(putus) || []).length - semuaP.length) }; }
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
const SIN_LOKASI = [[/mandi|\bwc\b|toilet/, 'kamarmandi'], [/kasur|kamar_(kos|dodo|tata|pak|tidur)|^kamar$/, 'kamar'], [/tagih|ibu_kos/, 'rumah_bu_tagih'], [/perumahan|cluster|kompleks|komplek/, 'perumahan'], [/kampus|universitas|fakultas/, 'kampus'], [/\bpasar\b|pasar_/, 'pasar'], [/halte/, 'halte'], [/^(kantor|ruang_kerja|ruang_rapat|kantor_(dodo|tata|pusat|cabang|bos))$/, 'kantor'], [/\bmal\b|^mal_|_mal$|mall|plaza/, 'mal'], [/kasir|swalayan|minimarket|supermarket|toserba/, 'minimarket'], [/kopi|cafe|kafe/, 'kafe'], [/jalan_(kampung|kecil)|kampung|parkir|\bgang\b|^gang/, 'gang'], [/pagar|depan_kos|halaman_kos/, 'gerbang'], [/atap|loteng|jemur/, 'jemuran'], [/masjid|mushola|musala/, 'musala'], [/koridor|lorong/, 'lorong'], [/counter|konter|pulsa/, 'konter'], [/laundry|cuci_baju/, 'laundry'], [/ronda/, 'pos_ronda'], [/warung|warkop/, 'warung'], [/dapur/, 'dapur'], [/teras/, 'teras']];
/* tempat dari AI: yang ada di pustaka dipakai langsung, yang lain dirakit dari bagian dasar (rakit3d.js). baru = { id: rancangan } */
function pilihTempat(l, baru, simpanan) {
  const k = s(l).toLowerCase().replace(/[\s-]+/g, '_').replace(/[^a-z0-9_]/g, ''); if (!k) return 'kamar'; if (LOKASI[k]) return k; if (simpanan[k]) return k; const nm = Object.entries(LOKASI).find(([, n]) => n.toLowerCase() === s(l).toLowerCase()); if (nm) return nm[0];
  const id = 'x_' + k.replace(/^x_/, '').slice(0, 28), r = Object.entries(baru).find(([i]) => i.toLowerCase().replace(/[\s-]+/g, '_') === k)?.[1]; if (r && typeof r === 'object') { simpanan[id] = rapiRakit(r, r.nama || s(l)); return id; }
  const q = SIN_LOKASI.find(([x]) => x.test(k)); if (q) return q[1]; if (!simpanan[id]) simpanan[id] = tebakRakit(s(l).replace(/_/g, ' ')); return id;
}
const pilihWaktu = w => { const k = s(w).toLowerCase(); return ['pagi', 'siang', 'sore', 'malam'].find(x => k.includes(x)) || (/senja|petang/.test(k) ? 'sore' : /subuh/.test(k) ? 'pagi' : 'siang'); };
/* baris berjenis "layar" yang berurutan memakai satu rekaman. Tandanya (r1, r2, …) menempel di barisnya */
export function tandaiRekam(p) { const pakai = new Set(); let kini = ''; const L = (p.adegan || []).flatMap(a => a.baris), baru = () => { let n = 1; while (pakai.has('r' + n) || L.some(b => b.rekam === 'r' + n)) n++; return 'r' + n; }; L.forEach(b => { if (b.jenis !== 'layar') { delete b.rekam; kini = ''; return; } if (!kini) { kini = b.rekam && !pakai.has(b.rekam) ? b.rekam : (delete b.rekam, baru()); pakai.add(kini); } b.rekam = kini; }); return [...pakai]; }
/* rapikan paket: semua id dicocokkan dengan pustaka; yang tidak dikenal dicatat di _asing supaya bisa ditampilkan */
export function rapiPaket(p) {
  const o = JSON.parse(JSON.stringify(p)), asing = [], baru = o.tempat_baru && typeof o.tempat_baru === 'object' ? o.tempat_baru : {}, tempat = {}; o.format = 'paket-kos3d'; if (!o.versi) o.versi = 22; o.jenis_video = /panjang|long/i.test(o.jenis_video || '') ? 'panjang' : 'shorts'; const id = v => s(typeof v === 'object' ? v?.id || v?.nama : v).toLowerCase().replace(/[\s-]+/g, '_').replace(/^(narator|pencerita)$/, 'pak_rt').replace(/^(bu_?tagih|tagih|ibu_kos)$/, 'bu_tagih').replace(/^irit$/, 'pak_irit').replace(/^kasir$/, 'tamu_1').replace(/^tamu(\d)$/, 'tamu_$1');
  o.adegan = (o.adegan || []).filter(a => Array.isArray(a?.baris) && a.baris.length).map((a, i) => { const b = { ...a, no: i + 1, lokasi: pilihTempat(a.lokasi, baru, tempat), waktu: pilihWaktu(a.waktu), musik: MUSIK.includes(a.musik) ? a.musik : 'santai', sfx: [].concat(a.sfx || []).map(x => s(x)).filter(x => SFX.includes(x)), kalimat: [].concat(a.kalimat || []).map(Number).filter(Boolean) };
    b.tokoh = [].concat(a.tokoh || []).map(t => ({ ...(typeof t === 'object' ? t : {}), id: id(t) })).filter((t, k, z) => t.id && z.findIndex(q => q.id === t.id) === k); b.tokoh.forEach((t, k) => { t.posisi = ['kiri', 'tengah', 'kanan'].includes(t.posisi) ? t.posisi : k ? 'kanan' : 'kiri'; t.ekspresi = kenaliEkspresi(t.ekspresi) || 'biasa'; });
    b.baris = a.baris.map(x => { const y = { ...x, oleh: id(x.oleh || x.tokoh || 'pak_rt'), teks: s(x.teks).replace(/^["“]|["”]$/g, ''), gaya: s(x.gaya) }; y.jenis = kenaliJenis(x.jenis) || ''; y.ekspresi = kenaliEkspresi(x.ekspresi) || ''; y.fokus = id(x.fokus); if (!y.fokus) delete y.fokus; if (y.fokus && y.fokus !== 'pak_rt' && !b.tokoh.some(t => t.id === y.fokus)) b.tokoh.push({ id: y.fokus, posisi: b.tokoh.length ? 'kanan' : 'kiri', ekspresi: 'biasa' }); if (y.oleh !== 'pak_rt' && !b.tokoh.some(t => t.id === y.oleh)) b.tokoh.push({ id: y.oleh, posisi: b.tokoh.length ? 'kanan' : 'kiri', ekspresi: 'biasa' }); const bd = s(typeof x.benda === 'object' ? x.benda?.id : x.benda); if (bd && !/^(tidak ada|kosong|null|-)$/i.test(bd)) { const k = kenaliBenda(bd); y.benda = k || bd.toLowerCase().replace(/[\s-]+/g, '_'); if (!k) asing.push(`benda "${bd}" belum ada, tampil sebagai kardus`); } else delete y.benda; if (y.angka === '' || y.angka === null) delete y.angka; const th = parseFloat(String(x.tahan ?? '').replace(',', '.')); if (th > 0) y.tahan = Math.min(1.5, Math.max(.2, th)); else delete y.tahan; return y; }).filter(x => x.teks); if (!b.pilihan?.a || !b.pilihan?.b) delete b.pilihan; return b; });
  for (const k in tempat) if (!o.adegan.some(a => a.lokasi === k)) delete tempat[k]; if (Object.keys(tempat).length) o.tempat_baru = tempat; else delete o.tempat_baru; if (o.tamu && typeof o.tamu === 'object') { const T = {}; Object.entries(o.tamu).forEach(([i, x]) => { T[id(i)] = typeof x === 'string' ? { nama: x, tampilan: x } : x; }); o.tamu = T; } tandaiRekam(o);
  if (o.teks_sampul && typeof o.teks_sampul === 'string') o.teks_sampul = { teks: o.teks_sampul, kata_kuning: '' }; if (Array.isArray(o.bab)) o.bab = o.bab.map((b, i) => ({ ...b, no: +b.no || i + 1, judul: s(b.judul) })); else delete o.bab; if (typeof o.caption === 'object' && o.caption) o.caption = s(o.caption.ig || o.caption.tiktok || Object.values(o.caption)[0]); if (o.genre) o.genre = kenaliGenre(o.genre) || s(o.genre); const kg = o.kartu_game; if (kg && typeof kg === 'object' && s(kg.tanya)) o.kartu_game = Object.fromEntries(['tanya', 'a', 'b', 'nekat', 'tamu', 'gelar'].map(k => [k, s(kg[k]).slice(0, 160)])); else delete o.kartu_game; o.inti = o.inti || o.cerita || { keinginan: '' }; o._asing = [...new Set(asing)]; return o;
}

/* ---------- pemeriksaan otomatis (saran, bukan kunci) ---------- */
const TENANG = new Set(['masuk', 'jalan', 'dengar', 'bicara', 'berdua', 'lokasi', 'duduk', 'pakrt', 'hp', 'mikir', 'pegang']);
/* di luar rentang durasi: kalimatnya, atau '' bila pas */
export function luarDurasi(d, format = 'shorts') { const [a, b] = F3[format].dur, n = Math.round(d); return n > b ? `${n} detik, lebih dari ${b}. Buang kejadian yang tidak dibutuhkan` : n < a ? `${n} detik, kurang dari ${a}. Mungkin ada langkah cerita yang terlompat` : ''; }
const PEMBUKA = SUASANA_AWAL, RANGKAI = /\b(lalu|kemudian|setelah itu|selanjutnya|habis itu)\b/i, SEBAB = /\b(jadi|tapi|tetapi|karena|soalnya|supaya|gara-gara|akibatnya|makanya|sampai|akhirnya|ternyata|padahal|masalahnya|biar|untuk|malah)\b/i, CERAMAH = /\b(pelajaran|belajar (untuk|bahwa)|hikmah|tersadar|menyadari|seharusnya kita|jangan (pernah )?(menilai|berprasangka)|bersyukur|makna|arti sebenarnya)\b/i;
const HENTI = new Set('dan yang di ke dari itu ini dia ia nya untuk supaya jadi tapi dengan pada akan sudah belum tidak nggak ada satu lagi juga saja karena kata bu pak dodo tata tagih irit rt mbah kapan pipit bang ojol pas masih punya para lalu sampai akhirnya'.split(' '));
const isi = t => new Set(s(t).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !HENTI.has(w)).map(w => w.replace(/(nya|kan|lah)$/, '')));
export const serupa = (a, b) => { const A = isi(a), B = isi(b); if (!A.size || !B.size) return 0; let n = 0; A.forEach(w => { if (B.has(w)) n++; }); return n / Math.min(A.size, B.size); };
export function namaDisebut(teks, kitab) { const t = s(teks).toLowerCase(); return Object.entries(kitab.tokoh).filter(([id, k]) => id !== kitab.narator && !/^tamu_/.test(id) && s(k.nama) && new RegExp(`(^|[^a-z0-9])${s(k.nama).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`).test(t)).map(([id]) => id); }
export function periksaCerita(c, { format = 'shorts', kitab, riwayat = [], belumAkhir = false }) {
  const F = F3[format], k = kalimatRata(c), teks = k.map(x => x.teks).join(' '), out = [], P = format === 'panjang', tb = (pesan, no, berat = 1) => out.push({ pesan, no, berat }); const n = nk(teks), rangka = P && !c.ulangan && n < F.kataCerita[0] * .8; /* rangka = cerita panjang gaya lama, 3 sampai 5 kalimat per bab */
  if (P) { if (!c.bab?.length) tb('Cerita panjang ini belum dibagi bab.', 0, 2); else { if (c.bab.length < F.bab[0] || c.bab.length > F.bab[1] + 1) tb(`Babnya ${c.bab.length}, idealnya ${F.bab[0]} sampai ${F.bab[1]}.`); let q = 0; c.bab.forEach((b, i) => { const nb = nk(b.kalimat.join(' ')); if (b.kalimat.length < 2) tb(`Bab ${i + 1} terlalu tipis, baru ${b.kalimat.length} kalimat.`, q + 1); else if (!rangka && nb < F.kataBab[0] * .6 && !(belumAkhir && i === c.bab.length - 1)) tb(`Bab ${i + 1} tipis (${nb} kata). Idealnya ${F.kataBab[0]} sampai ${F.kataBab[1]} kata, dengan kejadian lucunya sendiri.`, q + 1); q += b.kalimat.length; }); } } else if (k.length < F.kalimat[0] - 1 || k.length > F.kalimat[1] + 2) tb(`Ada ${k.length} kalimat, idealnya ${F.kalimat[0]} sampai ${F.kalimat[1]}.`);
  if (n > F.kataCerita[1] * 1.15) tb(`Terlalu panjang: ${n} kata, idealnya paling banyak ${F.kataCerita[1]}.`); if (rangka) tb(`Ini baru kerangkanya (${n} kata). AI akan memanjangkannya di paket adegan. Kalau ingin naskahnya utuh dulu, minta cerita dengan prompt yang baru.`, 0, .5); else if (n < F.kataCerita[0] * .7) tb(`Terlalu pendek: ${n} kata${P ? `, idealnya paling sedikit ${F.kataCerita[0]}` : ''}.`);
  const hk = nilaiHook(k[0]?.teks); hk.catatan.forEach(x => tb(`Kalimat pertama ${x}.`, 1, hk.datar ? 2 : 1));
  k.forEach((x, i) => { if (Math.max(...x.teks.split(/[.!?]+/).map(nk)) > 22 || nk(x.teks) > 32) tb(`Kalimat ${i + 1} panjang (${nk(x.teks)} kata), mungkin berisi dua kejadian.`, i + 1); if (CERAMAH.test(x.teks)) tb(`Kalimat ${i + 1} terdengar seperti nasihat.`, i + 1, 2); if (NASIHAT_AHLI.test(x.teks)) tb(`Kalimat ${i + 1} terdengar seperti saran kesehatan atau keuangan.`, i + 1, 2); });
  const rk = k.map((x, i) => RANGKAI.test(x.teks) ? i + 1 : 0).filter(Boolean); if (rk.length > Math.max(1, k.length * .12)) tb(`Kejadiannya terasa berjejer: "lalu" atau "kemudian" dipakai di kalimat ${rk.slice(0, 5).join(', ')}.`, rk[1]);
  const sb = k.slice(1).filter(x => SEBAB.test(x.teks)).length; if (!P && k.length > 3 && sb < (k.length - 1) * .25) tb('Hubungan sebab akibatnya lemah: jarang ada "jadi", "tapi", atau "karena".');
  nilaiRumit(k.map(x => x.teks)).forEach(x => tb(x.pesan, x.no, x.berat));
  if (c.ulangan?.apa) { const L = k.map(x => x.teks), h = hitungUlang(c.ulangan.apa, L), perlu = P ? Math.max(2, (c.bab?.length || 4) - 1) : 2, kini = h + (belumAkhir ? 1 : 0), akh = belumAkhir ? null : P ? c.bab?.[c.bab.length - 1]?.kalimat || [] : L.slice(-3); if (kini < perlu) tb(`Yang terulang (${c.ulangan.apa}) baru muncul ${h} kali. ${P ? 'Sebaiknya sekali di tiap bab' : 'Sebaiknya dua atau tiga kali'}, dengan kata yang hampir sama.`); if (akh && !hitungUlang(c.ulangan.apa, akh)) tb(`Yang terulang (${c.ulangan.apa}) tidak muncul lagi di akhir, jadi artinya tidak sempat berubah.`); } else if (+c.versi >= 23) tb('Belum ada hal yang terulang lalu berubah arti di akhir.');
  const tk = namaDisebut(teks, kitab); const org = [...tk.map(x => kitab.tokoh[x].nama), ...(c.tokoh_lain || []).map(x => x.nama).filter(Boolean)]; if (org.length > F.tokoh) tb(`Ada ${org.length} tokoh (${org.join(', ')}), sebaiknya paling banyak ${F.tokoh}.`); if ((c.tokoh_lain || []).length > 3) tb('Orang di luar warga kos lebih dari tiga. Studio hanya bisa menggambar tiga per cerita.', 0, 2); if (!P) { const tp = Object.keys(LOKASI).filter(l => new RegExp('\\b' + (kitab.lokasi?.[l]?.nama || LOKASI[l]).split(' ')[0].toLowerCase() + '\\b').test(teks.toLowerCase())); if (tp.length > F.tempat + 1) tb(`Terlalu banyak tempat (${tp.length}).`); }
  let mirip = null, sk = 0; for (const r of riwayat) { const nr = nk(r.teks), setara = nr && Math.max(n, nr) <= Math.min(n, nr) * 2.5, q = serupa([c.judul, c.ingin, c.akhir, setara ? teks : ''].join(' '), [r.judul, r.ingin, r.akhir, setara ? r.teks : ''].join(' ')); /* naskah panjang memuat hampir semua kata umum, jadi teksnya hanya dibandingkan dengan yang sepadan */ if (q > sk) { sk = q; mirip = r; } } if (mirip && sk > .5) tb(`Mirip dengan "${mirip.judul}" yang sudah pernah dibuat.`, 0, 2);
  return out;
}
export function durasiPaket(p) { const L = ambilLaju(); let d = .6; (p.adegan || []).forEach((a, i) => { if (i) d += Math.min(L.jedaAdegan, .8); a.baris.forEach(b => d += Math.max(.8, nk(b.teks) / (L.per[b.oleh] || L.umum)) + .12); }); return p.jenis_video === 'panjang' && !L.n ? d * .91 : d; /* naskah panjang dibacakan mengalir: "Kapan?" 879 kata = 454 detik */ }
export function periksaPaket3d(p, { cerita, format = 'shorts', kitab }) {
  const F = F3[format], out = [], tb = (pesan, berat = 1) => out.push({ pesan, berat }), A = p.adegan || [], br = A.flatMap((a, i) => a.baris.map((b, j) => ({ ...b, a: i, j }))), n = br.reduce((x, b) => x + nk(b.teks), 0); if (!A.length) { tb('Paket tidak punya adegan.', 3); return out; }
  const hk = nilaiHook(br[0]?.teks); hk.catatan.forEach(x => tb(`Kalimat pertama ${x}.`, hk.datar || nk(br[0]?.teks) > MAKS_HOOK + 2 ? 2 : 1));
  if (br[0] && TENANG.has(br[0].jenis) && (!br[0].ekspresi || ['biasa', 'senang', 'datar', 'lega', 'mikir'].includes(br[0].ekspresi))) tb(`Gambar pertama masih tenang (${br[0].jenis}). Mulai dari tengah masalahnya, misalnya panik, kaget, atau benda.`);
  const ld = luarDurasi(durasiPaket(p), format); if (ld) tb(`Perkiraan ${ld}.`);
  const pj = br.filter(b => nk(b.teks) > 14); if (pj.length) tb(`${pj.length} baris terlalu panjang, misalnya "${pj[0].teks.slice(0, 50)}…".`); const no = br.filter(b => !b.jenis).length; if (no) tb(`${no} baris tanpa jenis adegan yang dikenal. Studio memilihkan otomatis.`, .5);
  A.forEach((a, i) => { const m = a.tokoh.filter(t => t.id !== kitab.narator).length; if (m > F.tampil) tb(`Adegan ${i + 1} berisi ${m} tokoh, layar ${format === 'shorts' ? 'tegak' : 'lebar'} nyaman dengan ${F.tampil}.`); a.tokoh.forEach(t => { if (!kitab.tokoh[t.id]) tb(`Tokoh "${t.id}" di adegan ${i + 1} tidak ada di Kitab.`, 3); }); });
  let kembar = 0; br.forEach((b, i) => { if (i && b.jenis && b.jenis !== 'layar' && b.jenis === br[i - 1].jenis && b.fokus === br[i - 1].fokus) kembar++; }); if (kembar > 1) tb(`${kembar} kali jenis adegan sama berturut-turut. Kamera tetap digilir, tetapi lebih baik diganti.`, .5);
  if (new Set(A.map(a => a.lokasi)).size > F.tempat + (format === 'shorts' ? 1 : 2)) tb('Tempatnya terlalu banyak untuk satu video.'); (p._asing || []).forEach(x => tb('Catatan: ' + x + '.', .5));
  if (br.some(b => CERAMAH.test(b.teks))) tb('Ada baris yang terdengar seperti nasihat.', 1);
  if (cerita) { const k = kalimatRata(cerita), semua = isi(br.map(b => b.teks).join(' ')); const hilang = k.map((x, i) => { const w = isi(x.teks); let ada = 0; w.forEach(q => { if (semua.has(q)) ada++; }); return { i: i + 1, r: w.size ? ada / w.size : 1 }; }).filter(x => x.r < .34); if (hilang.length) tb(`Kalimat cerita nomor ${hilang.map(x => x.i).join(', ')} tidak terlihat di paket.`, 2); const no2 = new Set(A.flatMap(a => a.kalimat || [])); if (no2.size && k.some((_, i) => !no2.has(i + 1))) tb(`Nomor kalimat ${k.map((_, i) => i + 1).filter(i => !no2.has(i)).join(', ')} tidak dicakup adegan mana pun.`); }
  const z = br[br.length - 1]; if (z && z.oleh !== kitab.narator) tb('Baris terakhir belum lelucon Pak RT. Cerita selalu ditutup olehnya.'); if (z && format !== 'panjang' && /\b(like|subscribe|subskraib|follow|ikuti (kami|akun|kanal))\b/i.test(z.teks)) tb('Ajakan like dan subscribe tidak perlu diucapkan, studio menampilkannya sendiri.');
  if (!A.some(a => a.tokoh.some(t => t.id !== kitab.narator && !/^tamu_/.test(t.id)))) tb('Belum ada warga kos di cerita ini. Paling sedikit satu.', 2); if (br.some(b => NASIHAT_AHLI.test(b.teks))) tb('Ada baris yang terdengar seperti saran kesehatan atau keuangan.', 2);
  if (!s(p.pertanyaan_penutup)) tb('Belum ada pertanyaan penutup.'); if (nk(p.teks_frame_pertama) > 6) tb('Teks frame pertama lebih dari 6 kata.', .5); return out;
}
const kutipan = v => s(v).replace(/"/g, "'");
export function promptPerbaikanCerita(c, masalah, format) { const F = F3[format]; return `Perbaiki cerita pendek ini. Jalan cerita besarnya jangan diganti.

JUDUL: ${c.judul}
${kalimatRata(c).map((x, i) => `${i + 1}. ${x.teks}`).join('\n')}

YANG HARUS DIPERBAIKI:
${masalah.map(m => '- ' + m.pesan).join('\n')}

Tetap patuhi: satu hal yang semua orang pernah alami, lewat satu tokoh utama dengan satu keinginan; sederhana, tanpa kejadian mustahil atau aturan yang harus dihafal; kalimat pertama paling banyak ${MAKS_HOOK} kata dan ada yang ganjil; satu hal kecil terulang dengan kata yang hampir sama, lalu muncul sekali lagi di akhir dengan arti yang lain; kata sehari-hari; ditutup satu lelucon pendek Pak RT, tanpa nasihat. ${format === 'panjang' ? `${F.bab[0]} sampai ${F.bab[1]} bab, tiap bab ${F.kataBab[0]} sampai ${F.kataBab[1]} kata. Kalimat yang tidak disebut di atas tetap seperti aslinya, dan tulis semuanya utuh.` : `${F.kalimat[0]} sampai ${F.kalimat[1]} kalimat.`}

JAWABAN dalam satu blok kode json, tanpa tulisan lain:
\`\`\`json
{"format":"cerita-kos","jenis_video":"${format}","cerita":[{"judul":"${c.judul}","bentuk":"${c.bentuk}","tokoh_utama":"${c.tokoh_utama}","ingin":"${c.ingin}","jenis_taruhan":"${c.jenis_taruhan || ''}","taruhan":"${c.taruhan}",${format === 'panjang' ? '"bab":[{"judul":"...","kalimat":["..."]}]' : '"kalimat":["..."]'},"ulangan":{"apa":"${kutipan(c.ulangan?.apa) || '...'}","akhir":"${kutipan(c.ulangan?.akhir) || '...'}"},"akhir":"..."}]}
\`\`\``; }
export function promptPerbaikanPaket(masalah, bab = 0) { return `Perbaiki paket JSON yang baru kamu kirim, lalu kirim ulang SELURUH paketnya (bukan hanya bagian yang berubah) dalam ${bab > 1 ? `${bab} blok kode json, satu blok untuk tiap bab` : 'satu blok kode json'}, tanpa tulisan lain.

YANG HARUS DIPERBAIKI:
${masalah.map(m => '- ' + m.pesan).join('\n')}

Jalan cerita, urutan, dan akhirnya jangan berubah. Format, nama kolom, dan daftar id tetap sama.`; }

/* ---------- alat bantu paket ---------- */
/* tamu dalam paket mengisi tokoh tamu di Kitab hanya untuk episode itu */
export function kitabUntuk(kitab, paket) { const k = { ...kitab, tokoh: { ...kitab.tokoh } }, rinci = +paket?.versi >= 22; if (paket?.tempat_baru) { k.lokasi = { ...kitab.lokasi }; for (const [i, r] of Object.entries(paket.tempat_baru)) k.lokasi[i] = { nama: r.nama, isi: '', rakit: r }; } for (const [id0, t] of Object.entries(paket?.tamu || {})) { const id = id0.toLowerCase(); if (!/^tamu_\d/.test(id)) continue; const pr = /perempuan|wanita|ibu|mbak|gadis|cewek|nenek/i.test(t.tampilan || t.nama || '') || (rinci && !/laki|pria|bapak|mas\b|cowok|kakek/i.test(t.tampilan || '') && /\b(bu|ibu|mbak|tante|nenek|kak(ak)? perempuan)\b|hijab|kerudung|jilbab/i.test(`${t.nama} ${t.tampilan}`)); k.tokoh[id] = { ...(kitab.tokoh[id] || {}), nama: s(t.nama) || 'Orang', tampilan: s(t.tampilan) + (/kasir|pegawai|pelayan|barista/i.test(t.nama || '') && !/kasir|seragam/i.test(t.tampilan || '') ? ', seragam kasir' : ''), gaya_bicara: s(t.gaya_bicara) || 'biasa dan ramah', suara: s(t.suara) || (pr ? ({ tamu_1: 'Sulafat', tamu_2: 'Despina', tamu_3: 'Callirrhoe' })[id] : ({ tamu_1: 'Iapetus', tamu_2: 'Charon', tamu_3: 'Umbriel' })[id]) || 'Charon', aktif: true, ...(rinci ? { rinci } : {}) }; } for (const a of paket?.adegan || []) for (const t of a.tokoh || []) if (/^tamu_\d/.test(t.id) && !k.tokoh[t.id]?.tampilan) k.tokoh[t.id] = { ...(k.tokoh[t.id] || {}), nama: 'Orang', tampilan: 'orang dewasa', suara: k.tokoh[t.id]?.suara || 'Charon', gaya_bicara: 'biasa', aktif: true }; return k; }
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
