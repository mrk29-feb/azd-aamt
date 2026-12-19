/* 🎬 Cerita Pak RT · Studio Animasi Kos Tanggal Tua (YouTube Shorts 9:16, bersambung per musim).
   Alur: Kitab seri → Ide → Naskah (AI di luar) → Kartu AI Studio (suara) → Gambar adegan (Gemini + line up)
   → Rakit (selaras teks–suara, subtitle per kata, gerak kamera, efek, musik, watermark) → MP4 → Paket unggah. */
import { sfx, SFX } from './suara.js?v=2';
import { pasangPanjang } from './panjang.js?v=3';
import { pasangGerak, kurvaMulut, KEKUATAN, GERAK_VERSI, cocokPemeran } from './gerak.js?v=3';
import { VERSI_ANIMASI, SKOR_MIN, kriteria, LABEL_KRITERIA, promptEditor, promptNilaiUlang, periksaPenilaian, promptTulisUlang, promptRisetViral, periksaRiset, viralSegar, momenMendatang, selisihHari, undiKombinasi, teksKombinasi, korelasi, angka } from './editor.js?v=1';

const $ = i => document.getElementById(i);
const el = (tag, props, par) => { const e = Object.assign(document.createElement(tag), props); par?.append(e); return e; };
const btn = (text, fn, par, cls = '') => el('button', { textContent: text, onclick: fn, className: cls }, par);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const slug = x => String(x || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const tgl = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const msg = t => { $('msg').textContent = t; };
const salin = async (t, info) => { try { await navigator.clipboard.writeText(t); if (info) { info.textContent = 'Tersalin ✓'; setTimeout(() => info.textContent = '', 2500); } else msg('Tersalin ✓'); } catch { prompt('Salin teks ini:', t); } };
const jsonDari = raw => { const a = raw.indexOf('{'), b = raw.lastIndexOf('}'); if (a < 0 || b < a) throw new Error('bukan JSON'); return JSON.parse(raw.slice(a, b + 1)); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ASET_TM = 'https://raw.githubusercontent.com/littlefindsbylia/taman-main/main/aset/';
const W = 1080, H = 1920, EKOR = 1.8, LAJU_AWAL = 2.0, MAKS_DTK = 150, BATAS_SHORTS = 180, JEDA_BLOK = .3;
const TEMPO_AWAL = 'Tempo cepat dan mengalir seperti pendongeng yang bersemangat; jeda panjang HANYA sebelum punchline';
const KOMEDI_AWAL = 'Komedi receh dan konyol khas Indonesia, bukan lucu sopan. Wajib pakai minimal 3 teknik ini: salah paham yang makin parah, eskalasi absurd (masalah kecil jadi heboh tak masuk akal), reaksi lebay tokoh, pola tiga (dua kali normal, ketiga kali melenceng), callback ke lelucon awal di bagian akhir, dan punchline yang tidak tertebak. Hindari lelucon yang dijelaskan, nasihat panjang, dan dialog kaku seperti buku pelajaran. Kalimat pendek, bahasa sehari-hari anak kos.';
const KOMEDI_BARU = 'Komedi receh, santai, dan konyol khas tongkrongan Indonesia, bukan lucu sopan atau lucu buku pelajaran. Wajib pakai minimal 3 teknik: salah paham yang makin parah, eskalasi absurd (masalah kecil jadi heboh tak masuk akal), reaksi lebay, pola tiga (dua kali normal, ketiga melenceng), logika ngawur yang diyakini sepenuh hati, plesetan ringan, callback ke lelucon awal di bagian akhir, dan punchline yang tidak tertebak. Contoh rasa recehnya: "Dodo bilang dompetnya lagi diet. Saya intip. Bukan diet. Mati suri." · "Tata mencatat pengeluaran sampai recehan. Koin yang jatuh ke got dicatat sebagai utang alam semesta." · "Pak Irit menawar tarif parkir sampai tukang parkirnya ragu, sebenarnya siapa yang jaga motor siapa." Lelucon tidak pernah dijelaskan. Kalimat pendek, bahasa sehari-hari anak kos, boleh kata seru seperti "lah", "kok bisa", "astaga". Pesan baik paling banyak satu kalimat ringan di akhir, tidak menggurui.';
const LOKASI_AWAL = {
  kamar_dodo: { nama: 'Kamar kos Dodo', deskripsi: 'kamar sempit 3x3 meter, dinding krem kusam, kasur tipis di lantai, meja lipat kecil, hoodie kuning tergantung di paku, jendela kecil bertirai biru' },
  lorong_kos: { nama: 'Lorong Kos Tanggal Tua', deskripsi: 'lorong panjang berlantai keramik putih keabuan, deretan pintu kamar kayu cokelat bernomor, galon air di ujung lorong, papan pengumuman, bohlam kuning di langit-langit' },
  dapur_kos: { nama: 'Dapur bersama kos', deskripsi: 'kompor dua tungku, rak piring, kulkas kecil penuh label nama, meja kayu, dinding keramik hijau muda' },
  teras_kos: { nama: 'Teras depan kos', deskripsi: 'bangku kayu panjang, jemuran, sandal berserakan, pagar besi hijau, papan nama "Kos Tanggal Tua"' },
  rumah_keluarga: { nama: 'Rumah keluarga Dodo di kampung', deskripsi: 'ruang tamu sederhana, kursi rotan, foto keluarga di dinding, TV tabung, tikar pandan' },
  gang_kampung: { nama: 'Gang kampung', deskripsi: 'jalan semen sempit, pagar rumah warna-warni, pot tanaman, tiang listrik, pos ronda di sudut' },
  warung: { nama: 'Warung kelontong', deskripsi: 'etalase kaca, toples kerupuk, sachet kopi bergantungan, bangku panjang di depan' },
  kampus_tata: { nama: 'Kampus Tata', deskripsi: 'koridor kelas dengan papan tulis putih, kursi lipat, mading penuh poster, taman kecil dan kantin kampus' },
  kantor: { nama: 'Kantor tempat kerja', deskripsi: 'meja kerja berkubikel abu-abu, laptop, dispenser air, papan target di dinding, lampu neon' },
  pasar: { nama: 'Pasar tradisional', deskripsi: 'lapak sayur dan ikan beratap terpal biru, timbangan, keranjang bambu, lantai basah' },
  kereta: { nama: 'Gerbong kereta', deskripsi: 'kursi panjang saling berhadapan, pegangan tangan kuning, jendela lebar, lantai abu-abu, penumpang duduk dan berdiri' }
};
const TAG_AWAL = 'argh, breath, cackle, cheer, chuckle, gasp, giggle, groan, growl, grr, grunt';
const GAYA_PAKRT = 'kartun 2D, garis tebal cokelat tua, warna datar';
const GAYA_NOVEL = 'ilustrasi digital gaya webtoon, garis bersih, warna lembut sinematik';
const GAYA_CERITA_NOVEL = 'Bercerita hangat dan emosional seperti sahabat yang menceritakan kisah yang ia sayangi: kalimat pendek, detail indrawi (bunyi hujan, bau kopi, dinginnya lantai), dialog tokoh ditirukan narator, humor ringan bila cocok dengan suasana. Setiap adegan menambah ketegangan kecil (rahasia, salah paham, perasaan yang belum diucapkan). Jangan menjelaskan perasaan secara gamblang; tunjukkan lewat tindakan. Tanpa nasihat.';
const PAGAR_NOVEL = 'Tingkat konten "Manis": romansa boleh sampai pegangan tangan, pelukan, dan ciuman singkat yang lembut; tanpa konten seksual, tanpa sentuhan sensual, tanpa ketelanjangan atau pakaian terbuka. Tanpa kata kasar, SARA, politik, kekerasan berdarah, atau adegan berbahaya yang bisa ditiru. JANGAN membocorkan akhir cerita atau RAHASIA di SUMBER NOVEL, dan jangan mengadaptasi bab di luar batas aman.';
const MODE = { panjang: { nama: 'Panjang 120–150 detik', adegan: [10, 13], dtk: [120, 150] }, padat: { nama: 'Padat 60–75 detik', adegan: [6, 9], dtk: [60, 75] } };

/* ======================= penyimpanan ======================= */
const db = await new Promise((ok, no) => { const q = indexedDB.open('kos-animasi', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const idb = (k, v) => new Promise((ok, no) => { const s = db.transaction('p', v !== undefined ? 'readwrite' : 'readonly').objectStore('p'), q = v !== undefined ? s.put(v, k) : s.get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const GERAK = pasangGerak(idb);
const idbHapus = k => new Promise((ok, no) => { const q = db.transaction('p', 'readwrite').objectStore('p').delete(k); q.onsuccess = () => ok(); q.onerror = () => no(q.error); });

/* ======================= Seri =======================
   Lapisan di atas Musim. "pakrt" (Cerita Pak RT) memakai kunci penyimpanan lama (c_kitab, c_eps, c_ide, cm_<no>),
   jadi data lama langsung menjadi seri pertama tanpa dipindah. Seri lain (mis. tiap novel byLia) memakai kunci
   berakhiran __<id> dan cm_<id>_<no>. Ganti seri = muat ulang halaman. */
const SERI_PAKRT = { id: 'pakrt', nama: 'Cerita Pak RT', jenis: 'pakrt' };
const SERI = (await idb('c_seri')) || [SERI_PAKRT];
if (!SERI.some(x => x.id === 'pakrt')) SERI.unshift(SERI_PAKRT);
const SERI_AKTIF = await idb('c_seri_aktif');
const SR = SERI.find(x => x.id === SERI_AKTIF) || SERI[0];
const NOVEL = SR.jenis === 'novel';
const kunci = k => SR.id === 'pakrt' ? k : `${k}__${SR.id}`;
const kunciMedia = no => SR.id === 'pakrt' ? 'cm_' + no : `cm_${SR.id}_${no}`;
const simpanSeri = () => idb('c_seri', SERI);
async function gantiSeri(id) { await idb('c_seri_aktif', id); location.reload(); }

/* ======================= Kitab awal ======================= */
function kitabAwal() {
  const t = (nama, tampilan, sifat, gaya, warna, suara = '') => ({ nama, tampilan, sifat, suara, gaya, warna });
  return {
    umum: 'Serial "Cerita Pak RT": Pak RT, kucing penjaga Kos Tanggal Tua, mendongeng kejadian di kos dan keluarga Dodo di kampung. Dasarnya selalu komedi yang hangat dan dekat dengan keseharian (tanggal tua, hemat, kuliah, kerja, keluarga), dengan genre kedua yang berganti-ganti (horor, misteri, romansa, drama). Aman untuk keluarga dan dewasa muda. Tiap episode tuntas leluconnya, tetapi benang merah musim maju sedikit demi sedikit, dan episode ditutup dengan umpan untuk episode berikutnya.',
    pagar: 'Tanpa body shaming, SARA, politik, tragedi atau berita duka, mengolok profesi, adegan berbahaya yang bisa ditiru anak, kata kasar, hantu yang benar-benar mengerikan atau berdarah, serta lagu/meme/cuplikan berhak cipta.',
    tokoh: {
      pak_rt: t('Pak RT', 'kucing oranye gemuk berwajah judes, penjaga Kos Tanggal Tua', 'narator; sok berwibawa, penakut tapi gengsi, diam-diam peduli pada semua penghuni, suka mengintip dari balik galon', 'Pria paruh baya, hangat, sedikit serak, sok berwibawa tapi lucu, seperti bapak RT kampung yang suka mendongeng; bercerita cepat dan bersemangat, jeda hanya sebelum bagian lucu', '#FFE066', 'Enzo'),
      dodo: t('Dodo', 'pemuda anak kos, rambut hitam acak-acakan, hoodie kuning, celana panjang, sandal', 'panik-an, banyak akal tapi sering salah langkah, rencana hematnya selalu gagal', 'Pemuda awal 20-an, santai dan gaul, bicara cepat, gampang panik', '#7FD3FF'),
      tata: t('Tata', 'perempuan muda berkerudung hijau, kacamata bulat, kemeja krem, celana panjang', 'rapi, logis, pandai berhitung sampai ke recehan, sering menyelamatkan Dodo', 'Perempuan muda, tenang, rapi, sedikit sarkas, artikulasi jelas', '#9BE59B'),
      pipit: t('Pipit', 'anak perempuan, rambut dikuncir dua, kaus cerah, adik Dodo', 'polos dan kepo, pertanyaannya menohok orang dewasa', 'Anak perempuan kecil, polos, ceria, banyak bertanya', '#FF9EC4'),
      bu_tagih: t('Bu Tagih', 'ibu kos, rambut dengan rol pink, daster, membawa buku tagihan', 'tegas, hafal semua tanggal jatuh tempo, muncul di saat paling salah', 'Ibu-ibu tegas, suara lantang, suka memanggil "Nak"', '#E7A6E0'),
      pak_irit: t('Pak Irit', 'bapak berkumis tebal, ayah Dodo, kemeja sederhana, sarung', 'super hemat, selalu menawar, punya cara hemat yang aneh', 'Bapak paruh baya, pelan, kalem, penuh petuah', '#B9C8DA'),
      bu_sigap: t('Bu Sigap', 'ibu berceleme, ibu Dodo, rambut digelung', 'cekatan, menyelesaikan masalah sebelum orang lain sadar', 'Ibu cekatan, bicara cepat dan sigap', '#F2C28C'),
      mbah_kapan: t('Mbah Kapan', 'nenek Dodo, rambut putih disanggul, kebaya, kacamata kecil', 'penyayang tapi selalu bertanya "Kapan?"', 'Nenek lembut, pelan, suka mengulang pertanyaan', '#E8DCC4')
    },
    genre: {
      komedi: { suara: 'ceria, cepat, ekspresif, jeda singkat sebelum punchline', visual: 'cerah, warna hangat, ekspresi wajah berlebihan' },
      horor: { suara: 'berbisik tapi tetap mengalir, tegang, jeda pendek; saat misteri terbongkar berubah lega dan geli', visual: 'cahaya remang, bayangan biru gelap, lampu bohlam, tetap lucu dan tidak berdarah' },
      misteri: { suara: 'nada rendah penuh rasa ingin tahu, tetap mengalir', visual: 'senja atau malam, sorotan senter, petunjuk kecil di latar' },
      romansa: { suara: 'lembut, hangat, malu-malu, tetap mengalir', visual: 'cahaya sore keemasan, warna pastel' },
      drama: { suara: 'tulus, sedikit haru, tidak menyeret', visual: 'cahaya lembut, suasana tenang' },
      petualangan: { suara: 'bersemangat, cepat, penuh energi', visual: 'dinamis, sudut pandang lebar, gerak' }
    },
    tempo: TEMPO_AWAL,
    komedi: KOMEDI_BARU,
    lokasi: JSON.parse(JSON.stringify(LOKASI_AWAL)),
    tag: TAG_AWAL,
    narator: 'pak_rt', gaya_visual: GAYA_PAKRT,
    musim: [{ no: 1, judul: 'Musim 1', benang: '', target: 12 }], aktif: 1
  };
}

/* ======================= Paket adegan novel (dari Novela Studio) =======================
   Format: /mnt/project-files/shared/format-paket-adegan-novel.md (versi 1). Hanya bab dan adegan di dalam batas aman yang disimpan. */
const s_ = v => String(v ?? '').trim();
function bacaPaket(d) {
  if (!d || d.format !== 'paket-adegan-novel') throw new Error('Bukan paket adegan novel (kolom "format" harus "paket-adegan-novel").');
  if (+d.versi > 1) throw new Error(`Paket versi ${d.versi}; Studio Animasi baru mengenal versi 1. Muat ulang halaman (Ctrl+Shift+R) lalu coba lagi.`);
  const n = d.novel || {}, ba = d.batas_aman || {};
  if (!s_(n.judul)) throw new Error('Paket tanpa judul novel.');
  const dari = +ba.bab_dari || 1, sampai = +ba.bab_sampai || 0;
  if (!sampai) throw new Error('Paket tanpa batas aman (batas_aman.bab_sampai). Tentukan dulu bab terakhir yang boleh diadaptasi di Novela Studio.');
  const aman = b => +b >= dari && +b <= sampai;
  const tokoh = [d.tokoh].flat().filter(x => x && (x.id || x.nama)).map(x => ({ id: slug(x.id || x.nama), nama: s_(x.nama || x.id), peran: s_(x.peran), umur: s_(x.umur), tampilan: s_(x.tampilan), sifat: s_(x.sifat), suara: s_(x.suara) }));
  const lokasi = [d.lokasi].flat().filter(x => x && (x.id || x.nama)).map(x => ({ id: slug(x.id || x.nama), nama: s_(x.nama || x.id), deskripsi: s_(x.deskripsi) }));
  const semua = [d.adegan].flat().filter(x => x && x.ringkasan);
  const adegan = semua.filter(x => aman(x.bab) && x.aman !== false).map((x, i) => ({ id: s_(x.id) || `b${x.bab}-${i + 1}`, bab: +x.bab, judul: s_(x.judul), ringkasan: s_(x.ringkasan), latar: slug(x.latar), kondisi: s_(x.kondisi), tokoh: [x.tokoh].flat().filter(Boolean).map(slug), kutipan: s_(x.kutipan), emosi: s_(x.emosi), hook: s_(x.hook), akhir_gantung: s_(x.akhir_gantung) }));
  if (!adegan.length) throw new Error(`Tidak ada adegan di dalam batas aman (bab ${dari}–${sampai}).`);
  const t = n.tautan || {};
  return {
    id: slug(n.id || n.judul), judul: s_(n.judul), penulis: s_(n.penulis) || 'byLia', sinopsis: s_(n.sinopsis), genre: [n.genre].flat().map(slug).filter(Boolean),
    tingkat: s_(n.tingkat) || 'manis', status: s_(n.status), jumlah_bab: +n.jumlah_bab || 0, sudut_pandang: s_(n.sudut_pandang), nada: s_(n.nada), narator_saran: slug(n.narator_saran),
    tautan: { karyakarsa: s_(t.karyakarsa), gpb: s_(t.google_play_books), lainnya: [t.lainnya].flat().filter(x => x && x.url).map(x => ({ nama: s_(x.nama), url: s_(x.url) })) },
    batas: { dari, sampai, catatan: s_(ba.catatan), rahasia: [ba.rahasia].flat().map(s_).filter(Boolean) },
    bab: [d.bab].flat().filter(x => x && aman(x.no)).map(x => ({ no: +x.no, judul: s_(x.judul), ringkasan: s_(x.ringkasan), gratis: !!x.gratis })),
    adegan, tokoh, lokasi, dibuang: semua.length - adegan.length,
    visual: { gaya: s_(d.visual?.gaya), palet: s_(d.visual?.palet), sampul: s_(d.visual?.sampul), acuan: s_(d.visual?.acuan) }, diimpor: tgl()
  };
}
const GENRE_NOVEL = {
  romansa: { suara: 'lembut, hangat, sedikit malu-malu, tetap mengalir', visual: 'cahaya sore keemasan atau lampu kota yang hangat, warna pastel, sinematik' },
  drama: { suara: 'tulus, sedikit haru, tidak menyeret', visual: 'cahaya lembut, bayangan halus, suasana tenang' },
  komedi: { suara: 'ceria, cepat, ekspresif, jeda singkat sebelum bagian lucu', visual: 'cerah, ekspresi wajah jelas dan lucu' },
  misteri: { suara: 'nada rendah penuh rasa ingin tahu, tetap mengalir', visual: 'senja atau malam, kontras gelap terang, petunjuk kecil di latar' }
};
function kitabNovel(p) {
  const tokoh = {}, nv = p || { judul: SR.nama, penulis: 'byLia', tokoh: [], lokasi: [], genre: [], tautan: {}, batas: { dari: 1, sampai: 0, rahasia: [] }, bab: [], adegan: [], visual: {} };
  const naratorId = nv.narator_saran && nv.tokoh.some(t => t.id === nv.narator_saran) ? nv.narator_saran : 'narator';
  if (naratorId === 'narator') tokoh.narator = { nama: 'Narator', tampilan: '(tidak tampil di gambar)', sifat: 'pencerita', suara: '', gaya: 'Perempuan muda, hangat dan lembut tapi ekspresif, seperti sahabat yang menceritakan kisah yang ia sayangi', warna: '#FFE066', lineup: false };
  const warna = ['#FFB3C7', '#9BD3FF', '#B8E6A8', '#FFD28A', '#D6B8FF', '#FFE066', '#A8E6E0'];
  nv.tokoh.forEach((t, i) => { tokoh[t.id] = { nama: t.nama, tampilan: [t.umur, t.tampilan].filter(Boolean).join(', '), sifat: [t.peran, t.sifat].filter(Boolean).join('; '), suara: '', gaya: t.suara || '', warna: warna[i % warna.length] }; });
  const genre = {}; (nv.genre.length ? nv.genre : ['romansa', 'drama']).concat(Object.keys(GENRE_NOVEL)).forEach(g => { genre[g] ||= { ...(GENRE_NOVEL[g] || { suara: '', visual: '' }) }; });
  const lokasi = {}; nv.lokasi.forEach(l => { lokasi[l.id] = { nama: l.nama, deskripsi: l.deskripsi }; });
  return {
    umum: `Serial YouTube Shorts adaptasi novel "${nv.judul}" karya ${nv.penulis}.${nv.sinopsis ? ' ' + nv.sinopsis : ''} Tiap episode mengadaptasi satu atau dua adegan kunci secara berurutan, diceritakan narator dengan suasana yang terasa, berhenti di momen yang menggantung, lalu mengajak penonton membaca lanjutannya.`,
    pagar: PAGAR_NOVEL, tokoh, narator: naratorId, genre,
    tempo: 'Tempo mengalir seperti pendongeng yang hangat; tidak terburu-buru, jeda singkat hanya sebelum kalimat penting',
    komedi: GAYA_CERITA_NOVEL, lokasi, tag: TAG_AWAL,
    gaya_visual: [nv.visual.gaya || GAYA_NOVEL, nv.visual.palet && 'palet ' + nv.visual.palet].filter(Boolean).join(', '),
    musim: [{ no: 1, judul: 'Musim 1', benang: nv.batas.sampai ? `Mengikuti bab ${nv.batas.dari}–${nv.batas.sampai} secara berurutan` : '', target: clamp(nv.adegan.length || 10, 4, 15) }], aktif: 1,
    novel: p
  };
}
/* SUMBER NOVEL untuk perintah AI: hanya isi yang aman */
function teksNovel() {
  const n = KITAB.novel; if (!n) return '';
  return `SUMBER NOVEL "${n.judul}" karya ${n.penulis}${n.sudut_pandang ? ` · sudut pandang ${n.sudut_pandang}` : ''}${n.nada ? ` · nada ${n.nada}` : ''}
${n.sinopsis ? 'Sinopsis: ' + n.sinopsis + '\n' : ''}Bab yang BOLEH diadaptasi: ${n.batas.dari}–${n.batas.sampai}${n.jumlah_bab ? ` (dari ${n.jumlah_bab} bab)` : ''}. Jangan menyinggung apa pun sesudah bab ${n.batas.sampai}.${n.batas.catatan ? '\nCatatan batas: ' + n.batas.catatan : ''}
${n.bab.length ? 'Ringkasan bab aman:\n' + n.bab.map(b => `- Bab ${b.no}${b.judul ? ' "' + b.judul + '"' : ''}: ${b.ringkasan}`).join('\n') : ''}
${n.batas.rahasia.length ? 'RAHASIA (JANGAN dibocorkan, disinggung, atau diisyaratkan): ' + n.batas.rahasia.join('; ') : ''}`.trim();
}
const adeganNovel = id => KITAB.novel?.adegan.find(a => a.id === id);
const teksAdeganNovel = a => `- [${a.id}] Bab ${a.bab}${a.judul ? ' "' + a.judul + '"' : ''}: ${a.ringkasan}${a.latar ? ` · latar: ${a.latar}` : ''}${a.kondisi ? ` (${a.kondisi})` : ''}${a.tokoh.length ? ` · tokoh: ${a.tokoh.join(', ')}` : ''}${a.emosi ? ` · emosi: ${a.emosi}` : ''}${a.kutipan ? `\n  Kutipan asli: "${a.kutipan}"` : ''}${a.hook ? `\n  Saran hook: ${a.hook}` : ''}${a.akhir_gantung ? `\n  Saran berhenti di: ${a.akhir_gantung}` : ''}`;
const ajakanBaca = () => { const t = KITAB.novel?.tautan || {}, p = [t.karyakarsa && 'KaryaKarsa', t.gpb && 'Google Play Books'].filter(Boolean); return p.length ? p.join(' dan ') : 'KaryaKarsa dan Google Play Books'; };

/* ======================= data ======================= */
const A = (await idb('aset')) || { music: [], logo: null }; A.music ||= [];
const SET = Object.assign({ akun: '@littlefindsbylia', lynk: 'https://lynk.id/kap29', musik: 0, volMusik: .12, volSfx: .7, wm2: true, produk: '', gerak: 'sedang', gerakAktif: false, mulut: 'pembicara', kedip: true, ctaSub: true, bobotEditor: {}, ambangKuat: 750, ambangLemah: 300 }, (await idb('c_set')) || {});
/* v1.2: mulut bawaan pindah ke "hanya tokoh yang sedang bicara" (hanya berpengaruh saat gerak hidup menyala) */
if (SET.mulutV !== 2) { if (!SET.mulut || SET.mulut === 'suara') SET.mulut = 'pembicara'; SET.mulutV = 2; }
if (!['halus', 'sedang', 'kuat'].includes(SET.gerak)) SET.gerak = 'sedang';
const gerakNyala = () => SET.gerakAktif === true;
const tandaiGerak = () => document.body.classList.toggle('gerakNyala', gerakNyala());
/* ✨ line up pemeran: satu gambar per tokoh, disimpan di browser ini, untuk mengenali wajah tiap tokoh di gambar adegan */
const PEMERAN = (await idb(kunci('c_pemeran'))) || {};
const simpanPemeran = () => idb(kunci('c_pemeran'), PEMERAN);
const hewan = id => /kucing|\bcat\b|anjing|\bdog\b|hewan|burung|ayam|kelinci|tikus/i.test(KITAB.tokoh[id]?.tampilan || '');
/* pembicara selain narator di satu adegan, urut kemunculan */
const pembicaraAdegan = a => [...new Set((a.blok || []).map(b => b.oleh))].filter(id => id !== nar() && KITAB.tokoh[id]);
/* susunan tokoh dari kiri ke kanan (pembicara dulu), dipakai prompt gambar dan cadangan posisi */
const susunanAdegan = a => [...new Set([...pembicaraAdegan(a), ...(a.tokoh || [])])].filter(id => KITAB.tokoh[id]);
/* cara suara episode: 'dua' = satu sesi narator + satu tamu (lama), 'adegan' = per adegan, tiap adegan maks 2 suara */
const modeSuara = e => e?.modeSuara === 'adegan' ? 'adegan' : 'dua';
const KITAB = (await idb(kunci('c_kitab'))) || (NOVEL ? kitabNovel(null) : kitabAwal());
KITAB.tempo ??= TEMPO_AWAL; KITAB.komedi ??= NOVEL ? GAYA_CERITA_NOVEL : KOMEDI_BARU;
if (!NOVEL && KITAB.komedi === KOMEDI_AWAL) KITAB.komedi = KOMEDI_BARU; // teks bawaan lama yang belum diubah: naikkan diam-diam
KITAB.lokasi ??= NOVEL ? {} : JSON.parse(JSON.stringify(LOKASI_AWAL));
KITAB.narator ??= NOVEL ? Object.keys(KITAB.tokoh)[0] : 'pak_rt'; KITAB.gaya_visual ??= NOVEL ? GAYA_NOVEL : GAYA_PAKRT; KITAB.tag ??= TAG_AWAL;
const nar = () => KITAB.tokoh[KITAB.narator] ? KITAB.narator : Object.keys(KITAB.tokoh)[0];
let EPS = (await idb(kunci('c_eps'))) || [], IDE = (await idb(kunci('c_ide'))) || [];
/* v1.3: topik viral hasil riset dan kombinasi undian, per seri (ikut Cadangan semua karena tersimpan di IndexedDB kos-animasi) */
let VIRAL = (await idb(kunci('c_viral'))) || [], KOMBO = (await idb(kunci('c_kombo'))) || { untukEps: 0, daftar: [] };
const simpan = { set: () => idb('c_set', SET), kitab: () => idb(kunci('c_kitab'), KITAB), eps: () => idb(kunci('c_eps'), EPS), ide: () => idb(kunci('c_ide'), IDE), aset: () => idb('aset', A), viral: () => idb(kunci('c_viral'), VIRAL), kombo: () => idb(kunci('c_kombo'), KOMBO) };
/* musik: tiap lagu punya id; bawaan = SET.musikId; per episode = e.musik (id | 'tanpa' | kosong = bawaan) */
if (A.music.some(x => !x.id)) { A.music.forEach(x => x.id ||= crypto.randomUUID()); await simpan.aset(); }
if (SET.musikId === undefined) { SET.musikId = A.music[SET.musik]?.id || ''; await simpan.set(); }
const musikById = id => A.music.find(x => x.id === id);
const musikEpisode = e => e?.musik === 'tanpa' ? null : musikById(e?.musik) || musikById(SET.musikId) || null;
/* kecepatan bicara terkalibrasi: kata per detik dari episode yang sudah dirakit (SET.laju = { no: kpd }) */
SET.laju ||= {}; SET.lajuSeri ||= {};
const LAJU = SR.id === 'pakrt' ? SET.laju : (SET.lajuSeri[SR.id] ||= {}); // kecepatan tiap narator berbeda, jadi per seri
const lajuData = () => Object.values(LAJU).filter(v => v > .8 && v < 5).slice(-6);
const laju = () => { const d = lajuData(); return d.length ? clamp(d.reduce((a, b) => a + b, 0) / d.length, 1.3, 3.6) : LAJU_AWAL; };
const lajuTeks = () => `${laju().toFixed(2)} kata/detik${lajuData().length ? ` (dari ${lajuData().length} episode yang sudah dirakit)` : ' (perkiraan awal; makin tepat setelah episode dirakit)'}`;
/* jumlah kata agar perkiraan durasi jatuh di rentang detik tertentu (jeda per blok ±2 blok per adegan) */
const kataUntuk = (dtk, adegan) => Math.max(60, Math.round((dtk - EKOR - JEDA_BLOK * adegan * 2) * laju()));
const targetKata = md => [kataUntuk(md.dtk[0], md.adegan[0]), kataUntuk(md.dtk[1] - 8, md.adegan[1])];
let pilih = EPS.length ? EPS[EPS.length - 1].no : null;
const ep = () => EPS.find(e => e.no === pilih);
const media = {};
async function M() { const e = ep(); if (!e) return null; return media[e.no] ||= (await idb(kunciMedia(e.no))) || { audio: [], img: {}, fokus: {}, acuan: {}, waktu: null }; }
const simpanM = async () => { const e = ep(); if (e && media[e.no]) await idb(kunciMedia(e.no), media[e.no]); };
const mediaEp = async e => media[e.no] ||= (await idb(kunciMedia(e.no))) || { audio: [], img: {}, fokus: {}, acuan: {}, waktu: null };
const musimAktif = () => KITAB.musim.find(m => m.no === KITAB.aktif) || KITAB.musim[0];
const kode = e => `S${e.musim}E${String(e.eps).padStart(2, '0')}`;
const tokohNama = id => KITAB.tokoh[id]?.nama || id;
const daftarTag = () => KITAB.tag.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

let potretPakRT = null;
await new Promise(ok => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => { potretPakRT = i; ok(); }; i.onerror = ok; i.src = ASET_TM + 'warga/pak_rt.webp'; });
let LOGO = null;
const muatLogo = async () => { LOGO = A.logo ? await createImageBitmap(A.logo) : potretPakRT ? await createImageBitmap(potretPakRT) : null; };
await muatLogo();

/* ======================= pemilih episode ======================= */
const STATUS = { ide: 'ide', naskah: 'naskah siap', suara: 'audio masuk', dirakit: 'dirakit', diekspor: 'diekspor', terbit: 'terbit' };
function epBar() {
  const s = $('epPilih'); s.textContent = '';
  if (!EPS.length) el('option', { textContent: '— belum ada episode (buat dari tab 💡 Ide) —', value: '' }, s);
  [...EPS].reverse().forEach(e => el('option', { value: e.no, textContent: `${kode(e)} · ${e.judul}` }, s));
  if (pilih) s.value = pilih;
  const e = ep(); $('epStatus').textContent = e ? `Status: ${STATUS[e.status] || e.status} · genre: ${NOVEL ? '' : 'komedi + '}${e.genre || 'komedi'}${e.tamu ? ' · tamu: ' + tokohNama(e.tamu) : ''}${modeSuara(e) === 'adegan' ? ' · suara per adegan' : ''}` : '';
  const ss = $('seriPilih'); if (!ss.options.length) { SERI.forEach(x => el('option', { value: x.id, textContent: (x.jenis === 'novel' ? '📖 ' : '🎬 ') + x.nama }, ss)); ss.value = SR.id; }
}
$('seriPilih').onchange = e => gantiSeri(e.target.value);
$('epPilih').onchange = e => { pilih = +e.target.value; R = null; epBar(); tab(tabAktif); };
const naikStatus = async (e, st) => { const urut = Object.keys(STATUS); if (urut.indexOf(st) > urut.indexOf(e.status)) { e.status = st; await simpan.eps(); epBar(); } };

/* ======================= Kitab seri ======================= */
function teksKitab(e) {
  const m = KITAB.musim.find(x => x.no === (e?.musim || KITAB.aktif)) || musimAktif();
  const lalu = EPS.filter(x => x.musim === m.no && x.ringkasan && (!e || x.no !== e.no)).sort((a, b) => a.eps - b.eps);
  return `${KITAB.umum}

TOKOH (pakai id; narator = ${nar()}):
${Object.entries(KITAB.tokoh).map(([id, t]) => `- ${id} = ${t.nama}: ${t.tampilan}. Sifat: ${t.sifat}.`).join('\n')}

MUSIM ${m.no}${m.judul ? ' "' + m.judul + '"' : ''} (${m.target} episode)
Benang merah: ${m.benang || '(belum ditentukan; usulkan yang menarik dan sederhana)'}
${lalu.length ? 'Yang sudah terjadi:\n' + lalu.map(x => `- E${x.eps} "${x.judul}": ${x.ringkasan}`).join('\n') : 'Belum ada episode di musim ini.'}

LOKASI TETAP (pakai id bila cocok dan salin deskripsinya; boleh membuat lokasi baru bila cerita membutuhkan):
${Object.entries(KITAB.lokasi || {}).map(([id, l]) => `- ${id} = ${l.nama}: ${l.deskripsi}`).join('\n')}
${NOVEL ? '\n' + teksNovel() + '\n' : ''}
PAGAR: ${KITAB.pagar}`;
}
function perintahPeta(m) {
  const ada = EPS.filter(e => e.musim === m.no && e.ringkasan).sort((a, b) => a.eps - b.eps), t = m.target;
  if (NOVEL) return `Susun rencana Musim ${m.no} serial YouTube Shorts "${SR.nama}" (adaptasi novel) berisi ${t} episode (120–150 detik per episode).

KITAB SERI
${teksKitab()}

ADEGAN KUNCI YANG TERSEDIA (urut cerita, semuanya aman diadaptasi):
${(KITAB.novel?.adegan || []).map(teksAdeganNovel).join('\n')}
${ada.length ? '\nEpisode yang SUDAH dibuat (jangan diubah, lanjutkan dari sini): ' + ada.map(e => 'E' + e.eps + ' ' + e.judul + (e.adegan_novel?.length ? ' [' + e.adegan_novel.join(', ') + ']' : '')).join('; ') + '.' : ''}

ATURAN
- Ikuti urutan cerita novel. Tiap episode memakai 1–2 adegan kunci (id di "adegan"); jangan melompati adegan penting dan jangan memakai adegan yang sama dua kali.
- Episode terakhir musim ini berhenti di momen paling menggantung yang masih di dalam batas aman, BUKAN di akhir cerita. Jangan membocorkan RAHASIA.
- Tiap episode tetap bisa dipahami penonton baru dan ditutup dengan ajakan membaca lanjutannya.
- "peran": label singkat posisi episode, mis. pertemuan, salah paham, mulai dekat, rahasia terungkap sebagian, puncak, menggantung.
- "tamu": id tokoh yang ikut bersuara selain narator (satu per episode) atau kosong.

Jawab HANYA JSON:
{"benang":"","peta":[{"eps":1,"peran":"","inti":"apa yang terjadi, 1–2 kalimat","adegan":["id"],"genre":"","tamu":"id"}]}`;
  return `Susun rencana Musim ${m.no} serial YouTube Shorts "Cerita Pak RT" berisi ${t} episode (120–150 detik per episode).

KITAB SERI
${teksKitab()}

GAYA KOMEDI: ${KITAB.komedi}
GENRE KEDUA YANG TERSEDIA: ${Object.keys(KITAB.genre).join(', ')}.
${ada.length ? 'Episode yang SUDAH tayang/dibuat (jangan diubah, lanjutkan dari sini): ' + ada.map(e => 'E' + e.eps + ' ' + e.judul).join('; ') + '.' : ''}

ATURAN
- ${m.benang ? 'Pakai benang merah musim yang sudah ada.' : 'Usulkan satu benang merah musim yang sederhana, lucu, dan bikin penasaran.'}
- Setiap episode tetap lucu dan bisa dinikmati penonton baru, tetapi benang merah maju bertahap.
- Ada titik balik di tengah musim (sekitar E${Math.ceil(t / 2)}), puncak kekacauan di E${t - 1}, dan penutup musim di E${t} yang menyelesaikan benang merah sambil menyisakan pancingan untuk musim berikutnya.
- Variasikan genre kedua dan tokoh tamu (satu tamu bersuara per episode, id dari Kitab).
- Cerita dekat dengan keseharian (tetangga, grup WA RT, parkir, kerja, kuliah, belanja) dan tokoh boleh pergi ke mana pun cerita membutuhkan, tidak harus di kos.
- "peran": label singkat posisi episode, mis. pengenalan, masalah muncul, salah langkah, titik balik, makin kacau, puncak, penutup.

Jawab HANYA JSON:
{"benang":"","peta":[{"eps":1,"peran":"","inti":"apa yang terjadi, 1–2 kalimat","genre":"","tamu":"id"}]}`;
}
/* ======================= Seri (kelola) ======================= */
function seriUI(w) {
  const k = el('div', { className: 'kartu' }, w); el('h4', { textContent: '📚 Seri' }, k);
  el('p', { className: 'ket', textContent: 'Tiap seri punya Kitab, tokoh, narator, gaya gambar, musim, episode, dan musik per episode sendiri. Cerita Pak RT adalah seri pertama; tiap novel byLia bisa menjadi seri sendiri dari paket adegan Novela Studio.' }, k);
  const b = el('div', { className: 'bar' }, k), sel = el('select', {}, b);
  SERI.forEach(x => el('option', { value: x.id, textContent: (x.jenis === 'novel' ? '📖 ' : '🎬 ') + x.nama }, sel)); sel.value = SR.id;
  btn('Buka seri ini', () => sel.value !== SR.id && gantiSeri(sel.value), b);
  const nm = el('input', { value: SR.nama, style: 'width:260px' }, el('label', { textContent: 'Nama seri ini ' }, b));
  nm.onchange = async () => { SR.nama = nm.value.trim() || SR.nama; await simpanSeri(); judulHalaman(); };
  const b2 = el('div', { className: 'bar' }, k), info = el('span', { className: 'ket' });
  const fi = el('input', { type: 'file', accept: '.json,application/json', style: 'display:none' }, b2);
  btn('+ Seri novel (impor paket adegan)', () => fi.click(), b2, 'utama');
  fi.onchange = async () => {
    const f = fi.files[0]; fi.value = ''; if (!f) return;
    let nv; try { nv = bacaPaket(JSON.parse(await f.text())); } catch (err) { info.textContent = 'Gagal: ' + (err.message || err); return; }
    const id = 'novel_' + nv.id;
    if (SERI.some(x => x.id === id)) { info.textContent = `Seri "${nv.judul}" sudah ada. Buka seri itu, lalu pakai "Perbarui dari paket".`; return; }
    if (!confirm(`Buat seri baru "${nv.judul}"?\n${nv.adegan.length} adegan kunci dari bab ${nv.batas.dari}–${nv.batas.sampai}, ${nv.tokoh.length} tokoh.${nv.dibuang ? `\n${nv.dibuang} adegan di luar batas aman tidak diimpor.` : ''}`)) return;
    SERI.push({ id, nama: nv.judul, jenis: 'novel', dibuat: tgl() }); await simpanSeri();
    const kb = kitabNovel(nv);
    await idb(`c_kitab__${id}`, kb); await idb(`c_eps__${id}`, []); await idb(`c_ide__${id}`, []);
    await gantiSeri(id);
  };
  if (NOVEL) btn('Hapus seri ini', async () => {
    if (!confirm(`Hapus seri "${SR.nama}" beserta Kitab, semua episode, audio, dan gambarnya? Tidak bisa dibatalkan.`)) return;
    if (prompt('Ketik HAPUS untuk memastikan:') !== 'HAPUS') return;
    for (const e of EPS) await idbHapus(kunciMedia(e.no));
    for (const k2 of ['c_kitab', 'c_eps', 'c_ide', 'c_panjang']) await idbHapus(kunci(k2));
    for (const m of KITAB.musim) { await idbHapus(`cpv_${SR.id}_${m.no}`); await idbHapus(`cpv_dir_${SR.id}_${m.no}`); }
    SERI.splice(SERI.findIndex(x => x.id === SR.id), 1); await simpanSeri(); await gantiSeri('pakrt');
  }, b2, 'kecil');
  b2.append(info);
}
function novelUI(w, area, isian) {
  const n = KITAB.novel, k = el('div', { className: 'kartu' }, w); el('h4', { textContent: '📖 Sumber novel' }, k);
  if (!n) el('p', { className: 'err', textContent: 'Seri ini belum punya paket adegan. Impor dari Novela Studio dengan tombol di bawah.' }, k);
  else {
    el('p', { innerHTML: `<b>${esc(n.judul)}</b> · ${esc(n.penulis)} · bab aman <b>${n.batas.dari}–${n.batas.sampai}</b>${n.jumlah_bab ? ' dari ' + n.jumlah_bab : ''} · ${n.adegan.length} adegan kunci · diimpor ${esc(n.diimpor || '')}` }, k);
    if (n.sinopsis) el('p', { className: 'ket', textContent: n.sinopsis }, k);
    if (n.batas.rahasia.length) el('p', { className: 'ket', innerHTML: '<b>Rahasia (hanya masuk ke perintah AI sebagai larangan):</b> ' + n.batas.rahasia.map(esc).join('; ') }, k);
    isian(k, 'Tautan KaryaKarsa (untuk ajakan baca & deskripsi)', n.tautan.karyakarsa, v => n.tautan.karyakarsa = v);
    isian(k, 'Tautan Google Play Books', n.tautan.gpb, v => n.tautan.gpb = v);
  }
  const b = el('div', { className: 'bar' }, k), info = el('span', { className: 'ket' }), fi = el('input', { type: 'file', accept: '.json,application/json', style: 'display:none' }, b);
  btn(n ? 'Perbarui dari paket' : 'Impor paket', () => fi.click(), b, n ? '' : 'utama'); b.append(info);
  fi.onchange = async () => {
    const f = fi.files[0]; fi.value = ''; if (!f) return;
    let nv; try { nv = bacaPaket(JSON.parse(await f.text())); } catch (err) { info.textContent = 'Gagal: ' + (err.message || err); return; }
    if (n && nv.id !== n.id && !confirm(`Paket ini untuk novel "${nv.judul}", bukan "${n.judul}". Tetap pakai?`)) return;
    const baru = kitabNovel(nv); let tTok = 0, tLok = 0;
    Object.entries(baru.tokoh).forEach(([id, t]) => { if (!KITAB.tokoh[id] && id !== 'narator') { KITAB.tokoh[id] = t; tTok++; } });
    Object.entries(baru.lokasi).forEach(([id, l]) => { if (!KITAB.lokasi[id]) { KITAB.lokasi[id] = l; tLok++; } });
    if (n) { nv.tautan.karyakarsa ||= n.tautan.karyakarsa; nv.tautan.gpb ||= n.tautan.gpb; }
    const tAd = nv.adegan.filter(a => !n?.adegan.some(x => x.id === a.id)).length;
    KITAB.novel = nv; if (!n) { KITAB.umum = baru.umum; KITAB.gaya_visual = baru.gaya_visual; if (baru.narator !== 'narator') KITAB.narator = baru.narator; }
    await simpan.kitab(); kitabUI(); msg(`Paket diperbarui ✓ ${tAd} adegan baru, ${tTok} tokoh baru, ${tLok} lokasi baru${nv.dibuang ? ` · ${nv.dibuang} adegan di luar batas aman dilewati` : ''}`);
  };
}
function kitabUI() {
  const w = $('kitabIsi'); w.textContent = '';
  const area = (par, label, val, set, rows = 2) => { const L = el('label', { className: 'blok' }, par); el('b', { textContent: label }, L); const t = el('textarea', { rows, value: val || '' }, L); t.onchange = () => { set(t.value.trim()); simpan.kitab(); }; return t; };
  const isian = (par, label, val, set) => { const L = el('label', { className: 'blok' }, par); el('span', { textContent: label, className: 'ket' }, L); const i = el('input', { value: val || '' }, L); i.onchange = () => { set(i.value.trim()); simpan.kitab(); }; return i; };
  seriUI(w);
  if (NOVEL) novelUI(w, area, isian);
  area(w, 'Gambaran serial & nada', KITAB.umum, v => KITAB.umum = v, 4);
  area(w, 'Pagar (selalu disertakan ke AI)', KITAB.pagar, v => KITAB.pagar = v, 2);
  const nb = el('div', { className: 'bar' }, w); el('b', { textContent: '🎙️ Narator (Speaker 1):' }, nb);
  const ns = el('select', {}, nb); Object.entries(KITAB.tokoh).forEach(([id, t]) => el('option', { value: id, textContent: t.nama }, ns)); ns.value = nar();
  ns.onchange = async () => { KITAB.narator = ns.value; await simpan.kitab(); kitabUI(); };
  el('span', { className: 'ket', textContent: 'Narator bercerita dan menirukan ucapan tokoh lain; satu tokoh lain boleh ikut bersuara sebagai tamu.' }, nb);
  area(w, 'Gaya gambar (masuk ke setiap prompt gambar)', KITAB.gaya_visual, v => KITAB.gaya_visual = v || (NOVEL ? GAYA_NOVEL : GAYA_PAKRT), 2);

  const mk = el('div', { className: 'kartu' }, w); el('h4', { textContent: '🗓️ Musim' }, mk);
  const bar = el('div', { className: 'bar' }, mk); el('span', { textContent: 'Musim aktif (episode baru masuk ke sini):' }, bar);
  const sm = el('select', {}, bar); KITAB.musim.forEach(m => el('option', { value: m.no, textContent: `Musim ${m.no}${m.judul ? ' · ' + m.judul : ''}` }, sm)); sm.value = KITAB.aktif;
  sm.onchange = () => { KITAB.aktif = +sm.value; simpan.kitab(); kitabUI(); };
  btn('+ Musim baru', () => { const no = Math.max(...KITAB.musim.map(m => m.no)) + 1; KITAB.musim.push({ no, judul: 'Musim ' + no, benang: '', target: 12 }); KITAB.aktif = no; simpan.kitab(); kitabUI(); }, bar);
  const m = musimAktif(), isi = EPS.filter(e => e.musim === m.no).sort((a, b) => a.eps - b.eps);
  isian(mk, 'Judul musim', m.judul, v => m.judul = v);
  area(mk, 'Benang merah musim (masalah besar yang maju sedikit tiap episode)', m.benang, v => m.benang = v, 2);
  const tL = el('label', { className: 'blok' }, mk); el('span', { textContent: 'Target jumlah episode', className: 'ket' }, tL); const ti = el('input', { type: 'number', min: 4, max: 30, value: m.target }, tL); ti.onchange = () => { m.target = +ti.value || 12; simpan.kitab(); };
  el('p', { className: 'ket', innerHTML: `<b>Yang sudah terjadi (otomatis dari naskah):</b> ${isi.length ? '' : 'belum ada.'}` }, mk);
  if (isi.length) { const ul = el('ul', {}, mk); isi.forEach(e => el('li', { innerHTML: `<b>E${e.eps} ${esc(e.judul)}</b> <span class="ket">(${STATUS[e.status]})</span> ${esc(e.ringkasan || '—')}` }, ul)); }
  if (isi.length >= m.target) el('p', { className: 'err', textContent: `Musim ini sudah ${isi.length}/${m.target} episode. Buat musim baru agar benang merah segar.` }, mk);
  const rp = el('div', { className: 'kartu' }, mk); el('h4', { textContent: '🗺️ Rencana musim (peta episode)' }, rp);
  el('p', { className: 'ket', textContent: 'Sekali di awal musim: salin perintah → Gemini → tempel. Setiap perintah ide dan naskah akan mengikuti peran episode di peta ini.' }, rp);
  const rb = el('div', { className: 'bar' }, rp), rinfo = el('span', { className: 'ket' });
  btn(m.peta?.length ? 'Salin perintah susun ulang peta' : '1. Salin perintah rencana musim', () => salin(perintahPeta(m), rinfo), rb, 'utama'); rb.append(rinfo);
  const rta = el('textarea', { rows: 3, placeholder: '2. Tempel jawaban AI (JSON peta) di sini' }, rp);
  btn('Simpan peta', async () => {
    let d; try { d = jsonDari(rta.value); } catch { rinfo.textContent = 'Bukan JSON yang valid.'; return; }
    const peta = (d.peta || []).filter(x => x && x.inti).map((x, i) => ({ eps: +x.eps || i + 1, peran: String(x.peran || ''), inti: String(x.inti || ''), genre: KITAB.genre[slug(x.genre)] ? slug(x.genre) : '', tamu: KITAB.tokoh[slug(x.tamu)] && slug(x.tamu) !== nar() ? slug(x.tamu) : '', adegan: [x.adegan].flat().filter(id => adeganNovel(id)) }));
    if (!peta.length) { rinfo.textContent = 'Peta kosong.'; return; }
    if (m.peta?.length && !confirm('Ganti peta lama?')) return;
    m.peta = peta; if (d.benang && !m.benang) m.benang = String(d.benang); await simpan.kitab(); kitabUI();
  }, el('div', { className: 'bar' }, rp));
  if (m.peta?.length) {
    const t = el('table', { className: 'waktu' }, rp);
    m.peta.forEach(x => {
      const r = el('tr', {}, t), sudah = isi.find(e => e.eps === x.eps);
      el('td', { innerHTML: `<b>E${x.eps}</b>${sudah ? ' ✓' : ''}` }, r);
      const pr = el('input', { value: x.peran, style: 'width:120px' }, el('td', {}, r)); pr.onchange = () => { x.peran = pr.value; simpan.kitab(); };
      const ii = el('input', { value: x.inti, style: 'width:100%;min-width:320px' }, el('td', {}, r)); ii.onchange = () => { x.inti = ii.value; simpan.kitab(); };
      el('td', { className: 'ket', textContent: [x.genre, x.tamu && tokohNama(x.tamu)].filter(Boolean).join(' · ') }, r);
    });
    btn('Hapus peta', async () => { if (confirm('Hapus rencana musim ini?')) { m.peta = []; await simpan.kitab(); kitabUI(); } }, rp, 'kecil');
  }

  const tk = el('div', { className: 'kartu' }, w); el('h4', { textContent: '🧑‍🤝‍🧑 Tokoh & resep suara' }, tk);
  el('p', { className: 'ket', innerHTML: '<b>Suara</b> = nama suara yang Bapak pilih di AI Studio (panel kanan → Speaker settings). <b>Gaya khas</b> selalu ikut di setiap blok, ditambah warna tema dari genre episode.' }, tk);
  el('p', { className: 'ket hanyaGerak', innerHTML: '<b>✨ Line up pemeran</b> (untuk gerak hidup): unggah satu gambar tiap tokoh, cukup sekali. Pakai potongan dari gambar line up: satu tokoh saja, wajah menghadap depan. Gambar disimpan di browser ini dan dipakai untuk mengenali siapa siapa di gambar adegan, supaya hanya mulut tokoh yang sedang bicara yang bergerak.' }, tk);
  const g2 = el('div', { className: 'grid2' }, tk);
  Object.entries(KITAB.tokoh).forEach(([id, t]) => {
    const k = el('div', { className: 'kartu' }, g2), h = el('div', { className: 'bar' }, k);
    el('b', { textContent: `${t.nama} (${id})${id === nar() ? ' · narator, selalu Speaker 1' : ''}` }, h);
    const c = el('input', { type: 'color', value: t.warna || '#FFE066', title: 'warna subtitle' }, h); c.onchange = () => { t.warna = c.value; simpan.kitab(); };
    isian(k, 'Nama', t.nama, v => t.nama = v);
    isian(k, 'Tampilan (untuk prompt gambar)', t.tampilan, v => t.tampilan = v);
    isian(k, 'Sifat', t.sifat, v => t.sifat = v);
    isian(k, 'Suara di AI Studio (tetap)', t.suara, v => t.suara = v).placeholder = 'mis. Enzo';
    isian(k, 'Gaya khas (tetap)', t.gaya, v => t.gaya = v);
    const lu = el('input', { type: 'checkbox', checked: t.lineup !== false }, el('label', { className: 'ket', textContent: ' Ada di gambar line up' }, k)); lu.onchange = () => { t.lineup = lu.checked; simpan.kitab(); };
    lu.parentElement.prepend(lu);
    const pw = el('div', { className: 'bar hanyaGerak' }, k); el('span', { className: 'ket', textContent: '✨ Line up pemeran:' }, pw);
    if (PEMERAN[id]) { el('img', { src: URL.createObjectURL(PEMERAN[id]), style: 'height:64px;border-radius:6px' }, pw); btn('Hapus', async () => { delete PEMERAN[id]; await simpanPemeran(); R = null; kitabUI(); }, pw, 'kecil'); }
    const pu = el('input', { type: 'file', accept: 'image/*' }, el('label', { className: 'ket', textContent: PEMERAN[id] ? ' Ganti ' : ' Unggah ' }, pw));
    pu.onchange = async () => { const f = pu.files[0]; if (!f) return; PEMERAN[id] = f; await simpanPemeran(); R = null; kitabUI(); };
    if (id !== nar()) btn('Hapus tokoh', () => { if (confirm('Hapus ' + t.nama + '?')) { delete KITAB.tokoh[id]; simpan.kitab(); kitabUI(); } }, k, 'kecil');
  });
  btn('+ Tokoh', () => { const n = prompt('Nama tokoh baru (mis. Bu Warung):'); if (!n) return; const id = slug(n); if (KITAB.tokoh[id]) return alert('Sudah ada.'); KITAB.tokoh[id] = { nama: n, tampilan: '', sifat: '', suara: '', gaya: '', warna: '#B8E0FF' }; simpan.kitab(); kitabUI(); }, tk);

  const gk = el('div', { className: 'kartu' }, w); el('h4', { textContent: '🎭 Genre (warna tema)' }, gk);
  el('p', { className: 'ket', textContent: NOVEL ? 'Genre episode menentukan warna suara dan suasana gambar.' : 'Komedi selalu menjadi dasar. Genre kedua episode menentukan warna suara dan suasana gambar.' }, gk);
  Object.entries(KITAB.genre).forEach(([g, v]) => {
    const k = el('div', { className: 'kartu' }, gk); el('b', { textContent: g }, k);
    isian(k, 'Warna suara', v.suara, x => v.suara = x); isian(k, 'Suasana gambar', v.visual, x => v.visual = x);
    if (g !== 'komedi' || NOVEL) btn('Hapus', () => { delete KITAB.genre[g]; simpan.kitab(); kitabUI(); }, k, 'kecil');
  });
  btn('+ Genre', () => { const n = slug(prompt('Nama genre (mis. thriller):') || ''); if (!n || KITAB.genre[n]) return; KITAB.genre[n] = { suara: '', visual: '' }; simpan.kitab(); kitabUI(); }, gk);
  const lk = el('div', { className: 'kartu' }, w); el('h4', { textContent: '📍 Lokasi tetap' }, lk);
  el('p', { className: 'ket', textContent: 'Deskripsi lokasi disalin kata per kata ke setiap prompt gambar adegan di lokasi itu, supaya latarnya konsisten. Kondisi (malam, mati lampu, hujan) ditulis AI per episode.' }, lk);
  Object.entries(KITAB.lokasi).forEach(([id, l]) => {
    const k = el('div', { className: 'kartu' }, lk); el('b', { textContent: id }, k);
    isian(k, 'Nama', l.nama, v => l.nama = v); isian(k, 'Deskripsi tetap (bentuk ruang, benda, warna)', l.deskripsi, v => l.deskripsi = v);
    btn('Hapus lokasi', () => { if (confirm('Hapus lokasi ' + l.nama + '?')) { delete KITAB.lokasi[id]; simpan.kitab(); kitabUI(); } }, k, 'kecil');
  });
  btn('+ Lokasi', () => { const n = prompt('Nama lokasi baru (mis. Stasiun kereta):'); if (!n) return; const id = slug(n); if (KITAB.lokasi[id]) return alert('Sudah ada.'); KITAB.lokasi[id] = { nama: n, deskripsi: '' }; simpan.kitab(); kitabUI(); }, lk);
  const kk = el('div', { className: 'kartu' }, w); el('h4', { textContent: NOVEL ? '✍️ Gaya bercerita tetap' : '😂 Gaya komedi tetap' }, kk);
  area(kk, 'Selalu ikut ke perintah ide dan naskah. Tulis tekniknya, bukan hanya kata sifat.', KITAB.komedi, v => KITAB.komedi = v, 4);
  const baruAda = !NOVEL && (KITAB.komedi !== KOMEDI_BARU || Object.keys(LOKASI_AWAL).some(id => !KITAB.lokasi[id]));
  if (baruAda) btn('Pakai versi baru (komedi receh + contoh lelucon, lokasi baru)', async () => {
    if (!confirm('Teks gaya komedi diganti versi baru yang lebih receh dan berisi contoh lelucon. Lokasi baru (kampus, kantor, pasar, kereta, dll.) ditambahkan; lokasi yang sudah ada dan genre buatan Bapak tidak diubah. Lanjut?')) return;
    KITAB.komedi = KOMEDI_BARU; Object.entries(LOKASI_AWAL).forEach(([id, l]) => { KITAB.lokasi[id] ||= { ...l }; });
    await simpan.kitab(); kitabUI(); msg('Versi baru diterapkan ✓');
  }, kk, 'kecil');
  const tp = el('div', { className: 'kartu' }, w); el('h4', { textContent: '⏩ Tempo umum' }, tp);
  area(tp, 'Ikut di setiap blok, untuk semua tokoh dan genre', KITAB.tempo, v => KITAB.tempo = v, 2);
  if (!NOVEL) btn('Pakai tempo cepat (perbarui gaya Pak RT & warna genre bawaan)', async () => {
    if (!confirm('Gaya khas Pak RT dan warna suara genre bawaan akan diganti versi tempo cepat. Genre buatan Bapak sendiri tidak diubah. Lanjut?')) return;
    const awal = kitabAwal(); KITAB.tempo = TEMPO_AWAL; KITAB.tokoh.pak_rt.gaya = awal.tokoh.pak_rt.gaya;
    Object.entries(awal.genre).forEach(([g, v]) => { if (KITAB.genre[g]) KITAB.genre[g].suara = v.suara; });
    await simpan.kitab(); kitabUI(); msg('Tempo cepat diterapkan ✓');
  }, tp, 'kecil');
  const tg = el('div', { className: 'kartu' }, w); el('h4', { textContent: '😮 Tag ekspresi AI Studio' }, tg);
  area(tg, 'Daftar tag yang tersedia di tombol "+ Expression" (pisahkan dengan koma). Tag di luar daftar dibuang dari naskah supaya tidak dibacakan.', KITAB.tag, v => KITAB.tag = v, 2);
}

/* ======================= sambungan antar-episode ======================= */
const umpanSebelum = (mu, eps) => { const e = EPS.filter(x => x.musim === mu && x.eps < eps && x.naskah).sort((a, b) => b.eps - a.eps)[0]; return e && (e.umpanAkhir || '').trim() ? e : null; };
const epsBerikut = () => EPS.filter(e => e.musim === KITAB.aktif).length + 1;
function teksSambungan(mu, eps) {
  const m = KITAB.musim.find(x => x.no === mu) || musimAktif(), out = [], pt = (m.peta || []).find(x => x.eps === eps), pv = umpanSebelum(mu, eps);
  if (m.peta?.length) out.push(`RENCANA MUSIM ${m.no}:\n${m.peta.map(x => `- E${x.eps} [${x.peran}] ${x.inti}${x.genre ? ' (genre: ' + x.genre + ')' : ''}${x.tamu ? ' (tamu: ' + x.tamu + ')' : ''}`).join('\n')}`);
  if (pt) out.push(`EPISODE INI = E${eps}, PERANNYA DI MUSIM: [${pt.peran}] ${pt.inti}. Jalankan peran ini (boleh dengan cara kreatif), jangan melompat ke peran episode lain.`);
  if (pv) out.push(`EPISODE SEBELUMNYA (E${pv.eps} "${pv.judul}") DITUTUP DENGAN UMPAN: "${pv.umpanAkhir}". Jangan membuka dengan rekap: kalimat pertama tetap hook baru. Sambungkan umpan itu sesudah hook (adegan 2 atau 3), cukup satu kalimat singkat yang lucu dan bisa dipahami penonton baru.`);
  return out.join('\n\n');
}

/* ======================= Ide ======================= */
const sejakSoft = () => { const urut = [...EPS].sort((a, b) => a.no - b.no); let n = 0; for (let i = urut.length - 1; i >= 0; i--) { if (urut[i].soft_sell) return n; n++; } return n; };
const ATURAN_TREN = `- Untuk isu yang sedang ramai: yang ditertawakan SITUASINYA, bukan kelompok orang, profesi, suku, agama, atau daerah. Kedua pihak boleh sama-sama jadi bahan lelucon dan sama-sama punya sisi yang bisa dimengerti. Tanpa nama orang, akun, atau merek sungguhan; tokohnya selalu warga Cerita Pak RT. Tetap patuhi PAGAR (tanpa politik, tragedi, berita duka).`;
const CONTOH_SEHARI = 'tetangga membangun pagar sampai memakan bahu jalan, grup WA RT yang ramai salah paham, parkir liar di depan pagar, paket COD yang bukan pesanan, antre galon, iuran kebersihan, kerja kelompok kampus, rapat kantor yang bisa jadi chat, promo tanggal kembar, listrik token habis tengah malam';
/* v1.3: riset viral, kalender momen, kombinasi undian (dibawa dari Studio Episode) */
const amanUrl = u => /^https?:\/\//i.test(String(u || '')) ? String(u) : '';
function undiUlang() { KOMBO = { untukEps: epsBerikut(), musim: KITAB.aktif, daftar: undiKombinasi({ kitab: KITAB, narator: nar(), eps: EPS, viral: VIRAL, tanggal: tgl() }) }; simpan.kombo(); gambarKombo(); }
const komboAktif = () => { if (!KOMBO.daftar?.length || KOMBO.untukEps !== epsBerikut() || KOMBO.musim !== KITAB.aktif) undiUlang(); return KOMBO.daftar; };
function gambarKombo() {
  const w = $('komboIsi'); if (!w) return;
  w.innerHTML = KOMBO.daftar?.length ? `<div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">${KOMBO.daftar.map(k => `<div class="kartu" style="margin:0"><h4>Kombinasi ${k.huruf}</h4><div><b>Viral:</b> ${k.viral ? esc(k.viral) : '<span class="ket">keseharian</span>'}</div><div><b>Latar:</b> ${esc(k.latar)}</div><div><b>Kejutan:</b> ${esc(k.kejutan)}</div><div><b>Tokoh fokus:</b> ${esc(tokohNama(k.tokoh))}</div></div>`).join('')}</div><p class="ket">Untuk episode ${KOMBO.untukEps}. Ide 1–3 wajib memakai kombinasi A, B, C; ide 4–5 bebas.</p>` : '<p class="ket">Belum diundi. Kombinasi diundi otomatis saat menyalin perintah cari ide.</p>';
}
function gambarViral() {
  const w = $('daftarViral'); if (!w) return; w.textContent = '';
  const segar = new Set(viralSegar(VIRAL, tgl()));
  if (!VIRAL.length) { el('p', { className: 'ket', textContent: 'Belum ada topik. Tanpa riset, kombinasi memakai keseharian yang relatable.' }, w); return; }
  VIRAL.forEach((v, i) => {
    const d = el('div', { className: 'kartu', style: 'margin:4px 0;padding:6px 10px' + (segar.has(v) ? '' : ';opacity:.5') }, w);
    d.innerHTML = `<b>${esc(v.judul)}</b> <span class="ket">${esc(v.platform)} · ${esc(v.tanggal)} · ${segar.has(v) ? selisihHari(v.tanggal, tgl()) + ' hari lalu' : 'basi, tidak diundi'}</span><br>${esc(v.ringkas)}${v.sudut_cerita ? `<br><span class="ket">Sudut cerita: ${esc(v.sudut_cerita)}</span>` : ''}${amanUrl(v.sumber) ? ` · <a class="ket" href="${esc(amanUrl(v.sumber))}" target="_blank" rel="noopener noreferrer">sumber</a>` : ''} `;
    btn('✕', async () => { VIRAL.splice(i, 1); await simpan.viral(); gambarViral(); }, d, 'kecil');
  });
}
function momenUI() {
  const w = $('momenIsi'); if (!w) return; w.textContent = '';
  const mm = momenMendatang(tgl());
  if (!mm.length) { el('span', { className: 'ket', textContent: 'Tidak ada momen besar dalam 2 minggu.' }, w); return; }
  mm.forEach(m => btn(`${m.nama} · ${m.tanggal}${m.lagi ? ` (${m.lagi} hari lagi)` : ' (hari ini)'}`, () => { $('ideMomen').value = `${m.nama} (${m.tanggal})`; msg('Momen diisi ✓'); }, w, 'kecil'));
}
$('btnRiset').onclick = () => salin(promptRisetViral({ seri: SR.nama, tanggal: tgl() }), $('risetInfo'));
$('btnMasukRiset').onclick = async () => {
  const info = $('risetHasil');
  try {
    const r = periksaRiset(jsonDari($('risetJson').value), tgl());
    const ada = new Set(VIRAL.map(v => v.judul.toLowerCase()));
    r.terima.forEach(v => { if (!ada.has(v.judul.toLowerCase())) VIRAL.unshift(v); });
    VIRAL = VIRAL.filter(v => selisihHari(v.tanggal, tgl()) <= 60).slice(0, 80);
    await simpan.viral(); $('risetJson').value = '';
    info.innerHTML = `${r.terima.length} topik masuk.${r.tolak.length ? ` <span class="err">${r.tolak.length} ditolak: ${r.tolak.map(esc).join('; ')}</span>` : ''}`;
    undiUlang(); gambarViral();
  } catch (err) { info.innerHTML = `<span class="err">${esc(err.message || 'Jawaban bukan JSON yang valid.')}</span>`; }
};
$('btnUndi').onclick = () => undiUlang();
$('btnIde').onclick = () => {
  const sumber = $('ideSumber').value, m = musimAktif(), sisa = m.target - EPS.filter(e => e.musim === m.no).length, isu = $('ideIsu').value.trim();
  if (sumber === 'tren_ketik' && !isu) { $('ideInfo').textContent = 'Ketik dulu isu yang sedang ramai.'; $('ideIsu').focus(); return; }
  const sumberTeks = sumber === 'tren_cari' ? `Cari sendiri 3–5 hal yang sedang ramai di Indonesia minggu ini (obrolan media sosial, kebiasaan baru, kejadian sehari-hari yang viral). Pakai sebagai SITUASI cerita, bukan menyalin konten orang. Sebutkan trennya di tiap ide.\n${ATURAN_TREN}`
    : sumber === 'tren_ketik' ? `Isu yang sedang ramai (dari saya): ${isu}\nOlah isu itu menjadi kejadian di dunia Cerita Pak RT (tokoh boleh pergi ke tempat kejadian, mis. naik kereta, ke kampus, ke kantor). Sebutkan trennya di tiap ide.\n${ATURAN_TREN}`
    : sumber === 'momen' ? `Gunakan momen ini: ${$('ideMomen').value || 'momen terdekat di kalender Indonesia'}.`
    : `Kejadian sehari-hari yang relatable dan bikin penonton bilang "ini gue banget" atau "tetangga gue banget", mis. ${CONTOH_SEHARI}. Tokoh boleh pergi ke mana pun cerita membutuhkan (kampus, kantor, pasar, kereta), tidak harus di kos.`;
  const produk = SET.produk.trim(), n = epsBerikut(), momen = $('ideMomen').value.trim(), samb = teksSambungan(KITAB.aktif, n), kombo = komboAktif();
  const teks = `Kamu penulis serial YouTube Shorts "Cerita Pak RT" (120–150 detik per episode, cepat dan padat adegan, dinarasikan Pak RT).
Tugas: 5 ide untuk EPISODE ${n} musim ${KITAB.aktif}.

KITAB SERI
${teksKitab()}
${samb ? '\n' + samb + '\n' : ''}
GAYA KOMEDI (wajib): ${KITAB.komedi}

GENRE (komedi selalu dasar, pilih satu genre kedua per ide): ${Object.keys(KITAB.genre).join(', ')}.
SUMBER IDE: ${sumberTeks}${momen && sumber !== 'momen' ? '\nKAITAN/MOMEN: ' + momen : ''}${$('ideCatatan').value.trim() ? '\nCATATAN DARI SAYA: ' + $('ideCatatan').value.trim() : ''}
SISA EPISODE MUSIM INI: ${Math.max(0, sisa)}${sisa <= 2 ? ' (musim hampir selesai: arahkan benang merah ke puncak/penyelesaian)' : ''}

KOMBINASI WAJIB (diundi dashboard supaya tema tidak itu-itu saja)
${kombo.map(k => teksKombinasi(k, tokohNama)).join('\n')}
- Ide 1, 2, dan 3 WAJIB memakai kombinasi A, B, dan C (satu ide per kombinasi, isi "kombinasi" dengan hurufnya). Topik viral dipakai sebagai SITUASI cerita, bukan menyalin konten orang. Tokoh fokus jadi pusat masalahnya; kejutan dipakai sebagai twist.
- Ide 4 dan 5 bebas, isi "kombinasi" kosong, dan harus berbeda dari ketiganya.
${ATURAN_TREN}

ATURAN
- Tiap ide tetap bisa dinikmati penonton baru: langsung paham dan tertawa tanpa menonton episode sebelumnya.
- Tiap ide memajukan benang merah musim sedikit saja.
- Receh dan konyol, dengan pesan baik yang terasa lewat cerita, tidak menggurui.
- Cerita harus cukup kaya untuk 10–13 adegan: ada eskalasi berlapis, salah paham atau nyaris ketahuan, twist, lalu punchline.
- Hook: kalimat pembuka Pak RT paling banyak 8 kata, langsung ke momen paling heboh, aneh, atau soal uang, tanpa salam atau perkenalan.
- Judul: situasi dulu, langsung jelas tanpa konteks dan tanpa menonton episode lain, maks 45 karakter.
- Taruhan jelas: apa yang bisa hilang dari tokoh (uang, harga diri, diusir Bu Tagih, ketahuan).
- Ide akan dinilai editor kejam per detik: hook 0–3 detik, judul dan frame pembuka, naik tiap 8–10 detik, taruhan, relatable, punchline tak tertebak, ujung yang mengulang ke awal, umpan episode berikutnya.
- "kejut": ide jumpscare kocak yang MASUK AKAL dari cerita itu sendiri (mis. bunyi "duk" di lorong saat mati lampu ternyata galon jatuh), atau kosongkan bila tidak cocok. Boleh di genre apa pun.
- Satu tokoh "tamu" yang bersuara (selain Pak RT). Pilih dari id tokoh, atau kosongkan bila Pak RT bercerita sendiri.
- Variasikan genre, lokasi, dan tokoh tamu antar-ide; jangan mengulang premis yang sudah terjadi.
${produk ? `- Soft sell: maksimal 1 dari 5 ide boleh memunculkan satu produk berikut secara wajar sebagai properti cerita (bukan iklan): \n${produk.split('\n').map(x => '  • ' + x.trim()).filter(x => x.length > 4).join('\n')}\n  Sudah ${sejakSoft()} episode sejak soft sell terakhir.` : ''}

Beri 5 ide yang MATANG dan berbeda. Jawab HANYA JSON:
{"ide":[{"judul":"","genre":"horor","hook":"kalimat pembuka Pak RT, maks 8 kata","premis":"","lokasi":"tempat utama","punchline":"","kejut":"ide jumpscare masuk akal atau kosong","pesan":"pesan baik satu kalimat","tamu":"id atau kosong","benang":"bagaimana ide ini memajukan benang merah","umpan":"teaser episode berikutnya","soft_sell":"nama produk atau kosong","tren":"nama tren atau kosong","kombinasi":"A, B, C, atau kosong"}]}
Tulis SELURUH jawabanmu di dalam SATU blok kode berformat \`\`\`json ... \`\`\` supaya bisa langsung disalin.`;
  salin(teks, $('ideInfo'));
};
$('btnTempelIde').onclick = async () => {
  let d; try { d = jsonDari($('ideJson').value); } catch { $('ideInfo').textContent = 'Jawaban bukan JSON yang valid.'; return; }
  const list = (d.ide || []).filter(x => x && x.judul); if (!list.length) { $('ideInfo').textContent = 'Tidak ada ide di jawaban.'; return; }
  const n = epsBerikut(); list.forEach(x => { x.genre = KITAB.genre[slug(x.genre)] ? slug(x.genre) : 'komedi'; x.tamu = KITAB.tokoh[slug(x.tamu)] && slug(x.tamu) !== nar() ? slug(x.tamu) : ''; x.id = crypto.randomUUID(); x.musim = KITAB.aktif; x.untukEps = n; const h = String(x.kombinasi || '').trim().toUpperCase().slice(0, 1); x.kombo = (KOMBO.daftar || []).find(k => k.huruf === h) || null; });
  IDE = list.concat(IDE).slice(0, 40); await simpan.ide(); $('ideJson').value = ''; $('ideInfo').textContent = list.length + ' ide masuk bank ide.'; ideUI();
};
async function jadikanEpisode(x) {
  const no = (EPS.reduce((m, e) => Math.max(m, e.no), 0) || 0) + 1, mu = KITAB.aktif, eps = EPS.filter(e => e.musim === mu).length + 1;
  EPS.push({ no, musim: mu, eps, judul: x.judul, genre: x.genre || (NOVEL ? Object.keys(KITAB.genre)[0] : 'komedi'), adegan_novel: x.adegan || [], hook: x.hook || '', premis: x.premis || '', punchline: x.punchline || '', pesan: x.pesan || '', tamu: x.tamu || '', benang: x.benang || '', umpan: x.umpan || '', soft_sell: x.soft_sell || '', tren: x.tren || '', kejut: x.kejut || '', lokasi: x.lokasi || '', komboDipilih: x.kombo || null, durasi: 'panjang', status: 'ide', tanggal: tgl() });
  await simpan.eps(); pilih = no; epBar(); tab('naskah');
}
function ideNovelUI() {
  const w = $('ideNovel'); w.textContent = '';
  const n = KITAB.novel; if (!n) { el('p', { className: 'err', textContent: 'Seri novel ini belum punya paket adegan. Impor dulu di 📖 Kitab seri.' }, w); return; }
  const terpakai = new Set(EPS.flatMap(e => e.adegan_novel || [])), m = musimAktif(), n2 = epsBerikut();
  el('p', { className: 'ket', innerHTML: `Episode ${n2} musim ${m.no}. Adegan kunci diambil dari paket Novela Studio (hanya bab aman ${n.batas.dari}–${n.batas.sampai}). Shorts selalu berhenti sebelum akhir cerita dan ditutup ajakan membaca di ${esc(ajakanBaca())}.` }, w);
  const pt = (m.peta || []).find(x => x.eps === n2);
  if (pt) {
    const k = el('div', { className: 'kartu' }, w); el('h4', { textContent: `🗺️ Dari rencana musim: E${pt.eps} [${pt.peran}]` }, k);
    el('p', { textContent: pt.inti }, k); if (pt.adegan?.length) el('p', { className: 'ket', textContent: 'Adegan: ' + pt.adegan.map(id => { const a = adeganNovel(id); return a ? `Bab ${a.bab} ${a.judul || id}` : id; }).join(' · ') }, k);
    btn('🎬 Jadikan episode', () => { const a0 = adeganNovel(pt.adegan?.[0]); jadikanEpisode({ judul: a0?.judul || pt.inti.slice(0, 50), premis: pt.inti, genre: pt.genre, tamu: pt.tamu, adegan: pt.adegan || [], hook: a0?.hook, lokasi: a0?.latar }); }, k, 'utama');
  }
  const k = el('div', { className: 'kartu' }, w); el('h4', { textContent: '🎞️ Adegan kunci' }, k);
  el('p', { className: 'ket', textContent: 'Centang 1–2 adegan berurutan untuk satu episode. Yang sudah dipakai ditandai ✓.' }, k);
  const pilihA = new Set();
  n.adegan.forEach(a => {
    const r = el('label', { className: 'kartu', style: 'display:block;cursor:pointer' + (terpakai.has(a.id) ? ';opacity:.55' : '') }, k);
    const c = el('input', { type: 'checkbox' }, r); c.onchange = () => c.checked ? pilihA.add(a.id) : pilihA.delete(a.id);
    r.append(` Bab ${a.bab}${a.judul ? ' · ' + a.judul : ''}${terpakai.has(a.id) ? ' ✓' : ''}`);
    el('div', { className: 'ket', textContent: a.ringkasan + (a.latar ? ` · ${a.latar}` : '') + (a.tokoh.length ? ` · ${a.tokoh.map(tokohNama).join(', ')}` : '') }, r);
  });
  btn('🎬 Jadikan episode dari adegan terpilih', () => {
    const ids = n.adegan.filter(a => pilihA.has(a.id)).map(a => a.id); if (!ids.length) return alert('Centang minimal satu adegan.');
    const a0 = adeganNovel(ids[0]); jadikanEpisode({ judul: a0.judul || `Bab ${a0.bab}`, premis: ids.map(id => adeganNovel(id).ringkasan).join(' '), adegan: ids, hook: a0.hook, lokasi: a0.latar, genre: Object.keys(KITAB.genre)[0] });
  }, el('div', { className: 'bar' }, k), 'utama');
}
function ideUI() {
  $('ideAI').style.display = NOVEL ? 'none' : ''; $('ideNovel').style.display = NOVEL ? '' : 'none';
  if (NOVEL) ideNovelUI();
  const w = $('bankIde'); w.textContent = '';
  if (NOVEL) { btn('+ Episode dari ide sendiri', async () => { const j = prompt('Judul episode:'); if (!j) return; await jadikanEpisode({ judul: j }); }, w); return; }
  momenUI(); gambarViral(); gambarKombo();
  $('softInfo').textContent = SET.produk.trim() ? `Soft sell terakhir: ${sejakSoft()} episode lalu (saran: sekitar 1 dari 4 episode).` : 'Isi daftar produk di ⚙️ Pengaturan agar AI bisa menyisipkan soft sell.';
  btn('+ Episode dari ide sendiri', async () => { const j = prompt('Judul episode:'); if (!j) return; await jadikanEpisode({ judul: j, genre: 'komedi' }); }, w);
  IDE.forEach(x => {
    const k = el('div', { className: 'kartu' }, w);
    const basi = x.untukEps && x.musim === KITAB.aktif && epsBerikut() > x.untukEps;
    k.innerHTML = `${basi ? `<p class="err" style="margin:0 0 4px">⚠ Dibuat untuk S${x.musim}E${String(x.untukEps).padStart(2, '0')} (sudah lewat). Cek kecocokan, atau pakai sebagai cadangan episode lepas.</p>` : x.untukEps ? `<p class="ket" style="margin:0 0 4px">Untuk S${x.musim}E${String(x.untukEps).padStart(2, '0')}</p>` : ''}<h4>${esc(x.judul)} <span class="chip">komedi + ${esc(x.genre)}</span>${x.tamu ? `<span class="chip">tamu: ${esc(tokohNama(x.tamu))}</span>` : ''}${x.soft_sell ? `<span class="chip">🛍️ ${esc(x.soft_sell)}</span>` : ''}${x.kombo ? `<span class="chip">🎲 kombinasi ${esc(x.kombo.huruf)}</span>` : ''}</h4>
      <div><b>Hook:</b> ${esc(x.hook)}</div><div><b>Premis:</b> ${esc(x.premis)}</div>${x.lokasi ? `<div><b>Lokasi:</b> ${esc(x.lokasi)}</div>` : ''}<div><b>Punchline:</b> ${esc(x.punchline)}</div>${x.kejut ? `<div><b>😱 Kejut:</b> ${esc(x.kejut)}</div>` : ''}<div><b>Pesan:</b> ${esc(x.pesan)}</div>
      <div class="ket"><b>Benang merah:</b> ${esc(x.benang)} · <b>Umpan:</b> ${esc(x.umpan)}${x.tren ? ' · tren: ' + esc(x.tren) : ''}</div>`;
    const b = el('div', { className: 'bar' }, k);
    btn('🎬 Jadikan episode', async () => { IDE = IDE.filter(y => y !== x); await simpan.ide(); await jadikanEpisode(x); }, b, 'utama');
    btn('Hapus', async () => { IDE = IDE.filter(y => y !== x); await simpan.ide(); ideUI(); }, b);
  });
  if (!IDE.length) el('p', { className: 'ket', textContent: 'Bank ide kosong.' }, w);
}

/* ======================= Naskah ======================= */
const KAMERA = { dorong: 'mendekat pelan', tarik: 'menjauh pelan', geser_kiri: 'geser ke kiri', geser_kanan: 'geser ke kanan', guncang: 'guncang (kaget)', diam: 'nyaris diam' };
function naskahUI() {
  const e = ep(), w = $('naskahIde');
  if (!e) { w.innerHTML = '<span class="ket">Belum ada episode. Buka tab 💡 Ide.</span>'; $('naskahHasil').textContent = ''; return; }
  w.innerHTML = `<h4>${kode(e)} · ${esc(e.judul)}</h4><div class="ket">${NOVEL ? '' : 'komedi + '}${esc(e.genre)}${e.tamu ? ' · tamu: ' + esc(tokohNama(e.tamu)) : ''}${e.soft_sell ? ' · soft sell: ' + esc(e.soft_sell) : ''}</div>
    <div><b>Hook:</b> ${esc(e.hook)}</div><div><b>Premis:</b> ${esc(e.premis)}</div>${NOVEL ? `<div><b>Adegan novel:</b> ${esc((e.adegan_novel || []).map(id => { const a = adeganNovel(id); return a ? `Bab ${a.bab} ${a.judul || id}` : id; }).join(' · ') || '—')}</div>` : `<div><b>Punchline:</b> ${esc(e.punchline)}</div>`}${e.kejut ? `<div><b>😱 Kejut:</b> ${esc(e.kejut)}</div>` : ''}<div><b>Umpan:</b> ${esc(e.umpan)}</div>`;
  const bar = el('div', { className: 'bar' }, w);
  const gs = el('select', {}, el('label', { textContent: 'Genre kedua ' }, bar)); Object.keys(KITAB.genre).forEach(g => el('option', { value: g, textContent: g }, gs)); gs.value = e.genre; gs.onchange = async () => { e.genre = gs.value; await simpan.eps(); epBar(); };
  const ts = el('select', {}, el('label', { textContent: ' Tamu bersuara ' }, bar)); el('option', { value: '', textContent: `— ${tokohNama(nar())} sendiri —` }, ts); Object.entries(KITAB.tokoh).filter(([id]) => id !== nar()).forEach(([id, t]) => el('option', { value: id, textContent: t.nama }, ts)); ts.value = e.tamu; ts.onchange = async () => { e.tamu = ts.value; await simpan.eps(); epBar(); };
  const ms = el('select', { title: 'Cara membuat suara di AI Studio' }, el('label', { textContent: ' Suara ' }, bar)); el('option', { value: 'dua', textContent: 'satu file (narator + 1 tamu)' }, ms); el('option', { value: 'adegan', textContent: 'per adegan (tiap adegan maks 2 suara)' }, ms);
  ms.value = modeSuara(e); ms.disabled = !!e.cadangan;
  ms.onchange = async () => {
    if (e.naskah) { const r = periksaNaskah(JSON.parse(JSON.stringify(e.naskah)), e, ms.value); if (r.err.some(x => /2 suara/.test(x))) { alert('Naskah episode ini memakai lebih dari satu tamu bersuara, jadi suaranya harus per adegan.'); ms.value = modeSuara(e); return; } e.tamu = r.tamu; }
    e.modeSuara = ms.value; await simpan.eps(); R = null; epBar(); naskahUI();
  };
  const ds = el('select', {}, el('label', { textContent: ' Durasi ' }, bar)); Object.entries(MODE).forEach(([k, v]) => el('option', { value: k, textContent: v.nama }, ds)); ds.value = e.durasi || 'panjang'; ds.onchange = async () => { e.durasi = ds.value; await simpan.eps(); };
  btn('Hapus episode', async () => { if (!confirm(`Hapus ${kode(e)} beserta audio dan gambarnya?`)) return; EPS = EPS.filter(x => x !== e); await simpan.eps(); await idbHapus(kunciMedia(e.no)); delete media[e.no]; pilih = EPS.length ? EPS[EPS.length - 1].no : null; epBar(); naskahUI(); }, bar, 'kecil');
  if (modeSuara(e) === 'adegan') el('p', { className: 'ket', textContent: `Suara per adegan: tokoh boleh bicara sendiri, tiap adegan paling banyak 2 suara (termasuk ${tokohNama(nar())}). Di AI Studio, buat dan unduh satu file per adegan.` }, w);
  if (e.naskah) sesuaikanSuaraUI(e, w);
  $('naskahHasil').textContent = ''; if (e.naskah) ringkasNaskah(e, $('naskahHasil'), []);
}
/* 🎙️ episode yang naskah & gambarnya sudah jadi: ubah hanya ucapan (blok) supaya tokoh bersuara sendiri per adegan. Naskah & audio lama dicadangkan. */
function sesuaikanSuaraUI(e, w) {
  const k = el('div', { className: 'kartu' }, w);
  if (e.cadangan) {
    el('b', { textContent: '🎙️ Suara episode ini sudah disesuaikan ke per adegan' }, k);
    el('p', { className: 'ket', textContent: `Gambar tetap. Naskah dan audio lama tersimpan (${e.cadangan.waktu || ''}) dan bisa dikembalikan kapan saja.` }, k);
    btn('↩ Kembalikan suara lama', async () => {
      if (!confirm('Kembalikan naskah dan audio lama? Audio per adegan yang sudah diunggah untuk versi baru akan dilepas.')) return;
      const c = e.cadangan, m = await mediaEp(e);
      e.naskah = c.naskah; e.modeSuara = c.modeSuara; e.tamu = c.tamu; e.cek = c.cek || []; e.umpanAkhir = c.umpanAkhir ?? e.umpanAkhir; delete e.cadangan;
      m.audio = m.audioCadangan || []; m.waktu = m.waktuCadangan || null; delete m.audioCadangan; delete m.waktuCadangan;
      await simpan.eps(); await idb(kunciMedia(e.no), m); R = null; epBar(); naskahUI();
    }, k, 'kecil');
    return;
  }
  if (modeSuara(e) === 'adegan') return;
  el('b', { textContent: '🎙️ Ubah suara episode ini ke per adegan (gambar tetap)' }, k);
  el('p', { className: 'ket', textContent: 'Untuk episode yang gambarnya sudah jadi. AI hanya mengubah ucapan (blok) supaya tokoh di gambar bisa bicara sendiri, maksimal 2 suara tiap adegan. Jumlah adegan, gambar, lokasi, dan kolom lain tidak berubah. Naskah dan audio lama dicadangkan dan bisa dikembalikan.' }, k);
  const b = el('div', { className: 'bar' }, k), info = el('span', { className: 'ket' }); btn('📋 Salin prompt penyesuaian suara', () => salin(promptSesuaikanSuara(e), info), b, 'utama'); b.append(info);
  const ta = el('textarea', { rows: 4, placeholder: 'Tempel jawaban JSON dari AI di sini…', style: 'width:100%' }, k), hasil = el('div', {}, k);
  btn('Simpan penyesuaian suara', async () => {
    hasil.textContent = '';
    let d; try { d = jsonDari(ta.value); } catch { hasil.innerHTML = '<p class="err">Jawaban bukan JSON yang valid.</p>'; return; }
    const n = e.naskah.adegan.length;
    if (!Array.isArray(d.adegan) || d.adegan.length !== n) { hasil.innerHTML = `<p class="err">Jumlah adegan harus tetap ${n} (jawaban berisi ${Array.isArray(d.adegan) ? d.adegan.length : 0}). Minta AI mengulang tanpa mengubah jumlah adegan.</p>`; return; }
    const baru = JSON.parse(JSON.stringify(e.naskah)); baru.adegan.forEach((a, i) => { a.blok = Array.isArray(d.adegan[i]?.blok) ? d.adegan[i].blok : []; });
    const r = periksaNaskah(baru, e, 'adegan');
    if (r.err.length) { hasil.innerHTML = `<p class="err"><b>Belum lolos:</b><br>${r.err.map(esc).join('<br>')}</p>`; return; }
    if (!confirm('Pakai ucapan baru ini? Naskah dan audio lama dicadangkan; audio per adegan perlu dibuat ulang di AI Studio.')) return;
    const m = await mediaEp(e);
    e.cadangan = { naskah: e.naskah, modeSuara: modeSuara(e), tamu: e.tamu || '', cek: e.cek || [], umpanAkhir: e.umpanAkhir, waktu: tgl() };
    m.audioCadangan = m.audio; m.waktuCadangan = m.waktu; m.audio = []; m.waktu = null;
    e.naskah = r.d; e.modeSuara = 'adegan'; e.tamu = ''; e.cek = [];
    await simpan.eps(); await idb(kunciMedia(e.no), m); R = null; epBar(); naskahUI(); ringkasNaskah(e, $('naskahHasil'), r.warn);
  }, k);
}
function promptSesuaikanSuara(e) {
  const d = e.naskah, nr = tokohNama(nar()), kata = d.adegan.reduce((n, a) => n + a.blok.reduce((m, b) => m + hitungKata(b.teks), 0), 0);
  const tokoh = Object.entries(KITAB.tokoh).filter(([id]) => id !== nar()).map(([id, t]) => `${id} (${t.nama})`).join(', ');
  return `Naskah JSON episode "${e.judul}" serial "${SR.nama}" di bawah sudah final dan gambar setiap adegannya sudah jadi. Suaranya akan dibuat PER ADEGAN di AI Studio, yang hanya bisa 2 suara per pembuatan.

Ubah HANYA bagian "blok" di setiap adegan supaya tokoh yang tampil bisa bicara dengan suaranya sendiri.
Aturan:
- Jumlah dan urutan adegan tetap ${d.adegan.length}. Jangan mengubah kolom lain (judul, hook_layar, ringkasan, lokasi, figuran, gambar, tokoh, kamera, sfx, teks_layar, punchline, kejut, umpan, deskripsi, tag).
- Di setiap adegan paling banyak 2 suara berbeda, termasuk ${nr} (id "${nar()}").
- Tokoh yang bicara sendiri harus sudah tercantum di "tokoh" adegan itu, karena wajahnya ada di gambar. Isi "oleh" dengan id-nya. Id tokoh: ${tokoh}.
- Kalimat yang tadinya ditirukan ${nr} boleh dipindah menjadi ucapan tokoh itu sendiri. Narasi ${nr} tetap ada sebagai penghubung cerita.
- Isi cerita, lelucon, punchline, dan kalimat pertama (hook) tetap. Panjang total kira-kira sama (±${kata} kata).
- Tag ekspresi hanya dari daftar ini: ${daftarTag().map(t => '<' + t + '>').join(' ')}.
Jawab HANYA JSON utuh dengan format yang sama.

${JSON.stringify(d)}`;
}
/* naskah untuk seri novel: adaptasi adegan kunci, berhenti menggantung, ajakan baca */
function perintahNaskahNovel(e) {
  const tamu = e.tamu ? KITAB.tokoh[e.tamu] : null, md = MODE[e.durasi || 'panjang'], [k0, k1] = targetKata(md), kMaks = kataUntuk(MAKS_DTK, md.adegan[1]);
  const nr = KITAB.tokoh[nar()], ad = (e.adegan_novel || []).map(adeganNovel).filter(Boolean), samb = teksSambungan(e.musim, e.eps), tempat = ajakanBaca();
  return `Tulis naskah YouTube Shorts "${SR.nama}" ${kode(e)}: adaptasi novel (${md.nama}), dinarasikan ${nr.nama}.

EPISODE
Judul: ${e.judul}
Genre: ${e.genre}
Premis: ${e.premis}${e.hook ? `\nSaran hook: ${e.hook}` : ''}${e.lokasi ? `\nLokasi utama: ${e.lokasi}` : ''}
${ad.length ? `ADEGAN NOVEL YANG DIADAPTASI (pakai HANYA ini, berurutan):\n${ad.map(teksAdeganNovel).join('\n')}` : 'Adegan novel belum dipilih: pakai premis di atas dan tetap di dalam bab aman.'}

KITAB SERI
${teksKitab(e)}
${samb ? '\n' + samb + '\n' : ''}
GAYA BERCERITA (wajib): ${KITAB.komedi}

1. DURASI (aturan keras, naskah yang lewat batas ditolak)
- Seluruh teks yang dibacakan berjumlah ${k0}–${k1} kata. Lebih dari ${kMaks} kata = lebih dari ${MAKS_DTK} detik = DITOLAK.
- Suara ${nr.nama} di AI Studio ±${laju().toFixed(1)} kata per detik termasuk jeda. Hitung sendiri jumlah kata sebelum menjawab; jika lebih, pangkas narasi yang mengulang, bukan momen pentingnya.
- ${md.adegan[0]}–${md.adegan[1]} adegan. Tiap adegan = satu gambar baru, berisi 1–2 blok (maks 3). Satu blok = satu giliran bicara, maks 25 kata. Jangan menulis nama pembicara di dalam teks.

2. HOOK 1–3 DETIK
- Blok pertama adegan 1 paling banyak 8 kata, langsung ke momen paling menegangkan, manis, atau janggal dari adegan ini (in medias res). Dilarang salam, perkenalan, "Halo", judul novel, atau rekap di kalimat pertama.
- Adegan 1 adalah gambar paling kuat secara emosi. "sfx" adegan 1 WAJIB diisi supaya ada bunyi sejak detik nol.
- "hook_layar" WAJIB: teks besar sejak detik nol, maks 6 kata, menambah rasa penasaran, tidak mengulang kalimat pertama.
- Baru di adegan 2–3 cerita mundur sebentar menjelaskan siapa tokohnya dan situasinya, cukup untuk penonton baru.

3. ADAPTASI
- Setia pada isi adegan novel: urutan kejadian, sifat tokoh, dan latar. Boleh memadatkan dan memilih kalimat, tidak boleh menambah kejadian besar atau mengubah hubungan antartokoh.
- Kutipan asli boleh dipakai bila enak dibacakan.
${modeSuara(e) === 'adegan' ? `- Suara dibuat PER ADEGAN di AI Studio. Tokoh dari Kitab boleh bicara dengan suaranya sendiri (isi "oleh" dengan id tokoh itu), tetapi di SETIAP adegan paling banyak 2 suara berbeda, termasuk ${tokohNama(nar())}. Tokoh yang bicara wajib tercantum di "tokoh" adegan itu (wajahnya tampak di gambar). Ucapan tokoh lain di adegan itu DITIRUKAN ${tokohNama(nar())} di dalam narasinya.` : `- Yang bersuara hanya ${nr.nama}${tamu ? ` dan ${tamu.nama} (id "${e.tamu}")` : ''}. Ucapan tokoh lain DITIRUKAN narator di dalam narasinya.`}
- Struktur: hook → siapa & di mana → keinginan/masalah → ketegangan naik → momen puncak emosi → BERHENTI di momen menggantung (pertanyaan yang belum terjawab).
- Tandai adegan puncak emosi dengan "punchline": true (tepat satu adegan).
- JANGAN membocorkan akhir cerita, RAHASIA, atau apa pun sesudah bab ${KITAB.novel?.batas.sampai || 'aman'}. Jangan menjawab pertanyaan yang kamu gantung.

4. PENUTUP & AJAKAN BACA
- Blok terakhir: satu kalimat menggantung, lalu ajakan singkat membaca lanjutannya di ${tempat} (sebut "link di profil"), maks 18 kata. Tidak menggurui, tidak memaksa.
- "umpan": salin kalimat menggantung itu (bukan ajakannya).

5. TINGKAT KONTEN "MANIS"
- Romansa boleh sampai pegangan tangan, pelukan, dan ciuman singkat yang lembut. Tanpa konten seksual, sentuhan sensual, atau ketelanjangan, baik di narasi maupun "gambar".

6. KEJUT (opsional, hanya bila adegan memang menegangkan)
- Paling banyak 1 adegan "kejut": true, hanya bila sebabnya ada di cerita (pintu terbuka sendiri, telepon berdering tengah malam). Tanpa darah atau wajah menyeramkan. Jika tidak cocok, jangan pakai.

7. LATAR KONSISTEN (aturan ketat untuk gambar)
- Isi "lokasi": daftar tempat di episode ini. Tiap lokasi punya "id", "nama", "deskripsi" (bentuk ruang, benda tetap, warna) dan "kondisi" (waktu, cahaya, cuaca). Untuk lokasi yang ada di LOKASI TETAP, pakai id-nya dan salin deskripsinya apa adanya.
- Setiap adegan WAJIB menunjuk satu "lokasi" (id). Jika kondisi berubah, buat lokasi baru dengan id berbeda.
- "gambar" tidak boleh bertentangan dengan lokasi dan kondisinya.

8. TOKOH BARU (FIGURAN)
- Orang yang bukan tokoh Kitab masuk "figuran" dengan "ciri" pembeda yang jelas (umur, jenis kelamin, badan, wajah, rambut, pakaian dan warnanya) dan "jangan_mirip": id tokoh Kitab yang mungkin tertukar dengannya. Figuran tidak bersuara. "tokoh" hanya berisi id tokoh Kitab.

9. ISIAN LAIN
- "teks_layar" (maks 2 kata, huruf besar): kata singkat yang muncul sekilas, mis. "DEG!", "HAH?". Pakai di 2–4 adegan saja, jangan di adegan yang sunyi dan lembut.
- Tag ekspresi opsional, maksimal 1 per blok, hanya dari daftar ini dan ditulis dalam kurung sudut: ${daftarTag().map(t => '<' + t + '>').join(' ')}.
- "gambar": deskripsi ilustrasi 9:16 untuk adegan itu (siapa, sedang apa, ekspresi, arah pandang), tanpa teks di gambar.
- "kamera": ${Object.keys(KAMERA).join('|')}. "sfx" (maks 1 per adegan, adegan 1 wajib): ${SFX.join('|')}.
- "catatan": cara baca khusus blok itu bila perlu (mis. "berbisik", "menahan haru"), boleh kosong.
- "ringkasan": 1–2 kalimat apa yang terjadi di episode ini, untuk ingatan seri.

- Tiap 8–10 detik ada ketegangan, rahasia, atau perasaan baru; tidak boleh ada bagian datar. "judul" langsung jelas tanpa konteks, maks 45 karakter, tanpa bocoran.

SEBELUM MENJAWAB: nilai sendiri tiap adegan dari 1 sampai 5 (seberapa terasa emosinya dan seberapa ingin penonton lanjut), lalu tulis ulang adegan yang nilainya di bawah 4. Periksa jumlah kata total dan pastikan tidak ada bocoran akhir cerita. Jangan menuliskan nilainya. Sesudah ini naskahmu akan dinilai editor kejam per detik dengan 8 kriteria.

Jawab HANYA JSON:
{"judul":"","hook_layar":"maks 6 kata","ringkasan":"","lokasi":[{"id":"","nama":"","deskripsi":"","kondisi":""}],"figuran":[{"id":"","nama":"","ciri":"","jangan_mirip":[]}],"adegan":[{"lokasi":"","gambar":"","tokoh":["id"],"figuran":[],"kamera":"dorong","sfx":[],"teks_layar":"","punchline":false,"kejut":false,"blok":[{"oleh":"${nar()}","catatan":"","teks":""}]}],"umpan":"","deskripsi":"1–2 kalimat untuk YouTube tanpa bocoran","tag":["",""]}`;
}
$('btnNaskah').onclick = () => {
  const e = ep(); if (!e) return alert('Pilih episode dulu.');
  if (NOVEL) return salin(perintahNaskahNovel(e), $('naskahInfo'));
  const tamu = e.tamu ? KITAB.tokoh[e.tamu] : null, md = MODE[e.durasi || 'panjang'], [k0, k1] = targetKata(md), kMaks = kataUntuk(MAKS_DTK, md.adegan[1]);
  const teks = `Tulis naskah YouTube Shorts "Cerita Pak RT" ${kode(e)} (${md.nama}, tempo cepat dan padat adegan).

IDE
Judul: ${e.judul}
Genre: komedi + ${e.genre}
Hook: ${e.hook}
Premis: ${e.premis}${e.lokasi ? `\nLokasi utama: ${e.lokasi}` : ''}
Punchline: ${e.punchline}${e.kejut ? `\nIde jumpscare: ${e.kejut}` : ''}
Pesan baik: ${e.pesan}
Benang merah: ${e.benang}
Umpan episode berikutnya: ${e.umpan}${e.soft_sell ? `\nSoft sell (wajar, sebagai properti cerita, maksimal 1 kalimat): ${e.soft_sell}` : ''}

KITAB SERI
${teksKitab(e)}
${teksSambungan(e.musim, e.eps) ? '\n' + teksSambungan(e.musim, e.eps) + '\n' : ''}
GAYA KOMEDI (wajib): ${KITAB.komedi}

1. DURASI (aturan keras, naskah yang lewat batas ditolak)
- Seluruh teks yang dibacakan berjumlah ${k0}–${k1} kata. Lebih dari ${kMaks} kata = lebih dari ${MAKS_DTK} detik = DITOLAK.
- Suara Pak RT di AI Studio ±${laju().toFixed(1)} kata per detik termasuk jeda. Hitung sendiri jumlah kata sebelum menjawab; jika lebih, pangkas narasi yang mengulang, bukan leluconnya.
- ${md.adegan[0]}–${md.adegan[1]} adegan. Tiap adegan = satu gambar baru, berisi 1–2 blok (maks 3). Satu blok = satu giliran bicara, maks 25 kata. Jangan menulis nama pembicara di dalam teks.

2. HOOK 1–3 DETIK (penentu penonton bertahan)
- Blok pertama adegan 1 paling banyak 8 kata dan langsung masuk ke momen paling heboh, aneh, atau menegangkan (in medias res). Dilarang salam, perkenalan, "Halo", "Saya Pak RT", atau rekap episode lalu di kalimat pertama.
- Adegan 1 adalah gambar paling mencolok di seluruh episode (aksi besar, ekspresi ekstrem, benda aneh). "sfx" adegan 1 WAJIB diisi supaya ada bunyi sejak detik nol.
- "hook_layar" WAJIB: teks besar yang tampil sejak detik nol, maks 6 kata, menambah rasa penasaran, tidak mengulang kalimat pertama.
- Baru di adegan 2–3 cerita mundur sebentar untuk menjelaskan situasi.
- Kalimat penutup WAJIB menyambung ke kalimat pembuka supaya penonton menonton ulang (loop), sambil tetap menjadi umpan episode berikutnya. Tulisan SUBSCRIBE di layar pada 3 detik terakhir ditambahkan dashboard, jadi ajakan lisan tidak wajib (bila ada, maks 5 kata).

3. STRUKTUR & HUMOR RECEH
- Pak RT bercerita dengan sudut pandang orang pertama, bahasa Indonesia santai, kalimat pendek-pendek yang enak didengar.
${modeSuara(e) === 'adegan' ? `- Suara dibuat PER ADEGAN di AI Studio. Tokoh dari Kitab boleh bicara dengan suaranya sendiri (isi "oleh" dengan id tokoh itu), tetapi di SETIAP adegan paling banyak 2 suara berbeda, termasuk ${tokohNama(nar())}. Tokoh yang bicara wajib tercantum di "tokoh" adegan itu (wajahnya tampak di gambar). Ucapan tokoh lain di adegan itu DITIRUKAN ${tokohNama(nar())} di dalam narasinya.` : `- Yang bersuara hanya Pak RT${tamu ? ` dan ${tamu.nama} (id "${e.tamu}")` : ''}. Ucapan tokoh lain DITIRUKAN Pak RT di dalam narasinya, mis. Kata Tata, "Itu mi gue!"`}
- Struktur berlapis: hook → situasi → masalah → eskalasi 1 → eskalasi 2 → nyaris ketahuan / salah paham → twist → punchline → umpan (satu kalimat penutup).
- SETIAP adegan membawa hal baru: informasi, aksi, atau lelucon. Tiap 8–10 detik WAJIB ada tawa, kejutan, atau masalah baru; tidak boleh ada bagian datar.
- Taruhan jelas sejak adegan 1–2: penonton tahu apa yang bisa hilang dari tokoh (uang, harga diri, diusir Bu Tagih, ketahuan).
- Situasinya harus relatable untuk anak kos dan pekerja muda 18–34 tahun.
- "judul": situasi dulu, langsung jelas tanpa konteks dan tanpa menonton episode lain, maks 45 karakter.
- Pesan baik paling banyak satu kalimat ringan menjelang akhir; tidak menggurui.
- Tandai adegan punchline dengan "punchline": true (tepat satu adegan).

4. JUMPSCARE KOCAK (boleh di genre apa pun, hanya bila masuk akal)
- Paling banyak 1 adegan dengan "kejut": true, dan HANYA bila sebabnya sudah ditanam di adegan sebelumnya (bunyi aneh, bayangan, pintu bergerak, lampu berkedip). Contoh: saat mati lampu terdengar "duk" di lorong, ternyata galon jatuh.
- Polanya: suasana makin tegang dan Pak RT berbisik melambat → blok terakhir sebelum kejut diberi catatan "berhenti sejenak, hening" → adegan kejut dibuka dengan kata hentakan pendek, "teks_layar" mis. "DOR!", kamera "guncang" → ternyata penyebabnya konyol dan tidak berbahaya.
- Aman untuk keluarga: tanpa darah, luka, wajah menyeramkan, atau hantu sungguhan. Jika tidak ada sebab yang masuk akal, jangan pakai kejut.

5. LATAR KONSISTEN (aturan ketat untuk gambar)
- Isi "lokasi": daftar tempat di episode ini. Tiap lokasi punya "id", "nama", "deskripsi" (bentuk ruang, benda tetap, warna) dan "kondisi" (waktu, cahaya, cuaca, mis. "malam, mati lampu, hanya cahaya senter"). Untuk lokasi yang ada di LOKASI TETAP, pakai id-nya dan salin deskripsinya apa adanya.
- Setiap adegan WAJIB menunjuk satu "lokasi" (id). Jika kondisi berubah (lampu menyala lagi, hujan berhenti), buat lokasi baru dengan id berbeda, mis. "lorong_kos_terang".
- "gambar" tidak boleh bertentangan dengan lokasi dan kondisinya (saat mati lampu tidak ada lampu yang menyala).
- Tokoh boleh pergi ke mana pun cerita membutuhkan (Tata ke kampus, Dodo ke tempat kerja, naik kereta, ke pasar).

6. TOKOH BARU (FIGURAN)
- Orang yang bukan tokoh Kitab (penjual, satpam, penumpang, tetangga baru) masuk "figuran" dengan "ciri" pembeda yang jelas: umur, jenis kelamin, bentuk badan dan wajah, rambut, pakaian beserta warnanya. "jangan_mirip": id tokoh Kitab yang mungkin tertukar dengannya (mis. bapak-bapak → pak_irit).
- Adegan yang menampilkan figuran menyebut id-nya di "figuran". Figuran tidak bersuara; ucapannya ditirukan Pak RT. "tokoh" hanya berisi id tokoh Kitab.

7. ISIAN LAIN
- "teks_layar" (maks 2 kata, huruf besar): kata hentakan yang muncul sekilas di layar, mis. "TOK!", "WADUH!", "Rp0". Pakai di 3–6 adegan (adegan 1 tidak perlu, sudah ada hook_layar).
- Tag ekspresi opsional, maksimal 1 per blok, hanya dari daftar ini dan ditulis dalam kurung sudut: ${daftarTag().map(t => '<' + t + '>').join(' ')}.
- "gambar": deskripsi ilustrasi 9:16 untuk adegan itu (siapa, sedang apa, ekspresi), tanpa teks di gambar.
- "kamera": ${Object.keys(KAMERA).join('|')}. "sfx" (maks 1 per adegan, adegan 1 wajib): ${SFX.join('|')}. Pakai "kejut" hanya di adegan kejut.
- "catatan": cara baca khusus blok itu bila perlu (mis. "berbisik", "menahan tawa"), boleh kosong.
- "ringkasan": 1–2 kalimat apa yang terjadi di episode ini, untuk ingatan seri.
- "umpan": salin kalimat umpan penutup (kalimat terakhir naskah) apa adanya.

SEBELUM MENJAWAB: nilai sendiri tiap adegan dari 1 sampai 5 (seberapa lucu dan seberapa ingin penonton lanjut menonton), lalu tulis ulang setiap adegan yang nilainya di bawah 4 supaya lebih receh atau lebih menegangkan. Periksa juga jumlah kata total. Jangan menuliskan nilainya. Sesudah ini naskahmu akan dinilai editor kejam per detik dengan 8 kriteria, dan adegan di bawah 8 dari 10 harus ditulis ulang.

Jawab HANYA JSON:
{"judul":"","hook_layar":"maks 6 kata","ringkasan":"","lokasi":[{"id":"lorong_kos","nama":"","deskripsi":"","kondisi":""}],"figuran":[{"id":"penjual_kopi","nama":"","ciri":"","jangan_mirip":["pak_irit"]}],"adegan":[{"lokasi":"lorong_kos","gambar":"","tokoh":["id"],"figuran":[],"kamera":"dorong","sfx":[],"teks_layar":"","punchline":false,"kejut":false,"blok":[{"oleh":"pak_rt","catatan":"","teks":""}]}],"umpan":"","deskripsi":"1–2 kalimat untuk YouTube","tag":["",""]}`;
  salin(teks, $('naskahInfo'));
};
const bersihTag = s => String(s).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const hitungKata = s => bersihTag(s).split(' ').filter(Boolean).length;
function periksaNaskah(d, e, paksaSuara) {
  const err = [], warn = [], tags = daftarTag();
  let suara = paksaSuara || modeSuara(e); const lebih = [];
  const md = MODE[e.durasi || 'panjang'];
  if (!Array.isArray(d.adegan) || d.adegan.length < 2 || d.adegan.length > 18) return { err: ['Jumlah adegan harus 2–18.'], warn };
  if (d.adegan.length < md.adegan[0]) warn.push(`Hanya ${d.adegan.length} adegan; target ${md.nama} ${md.adegan[0]}–${md.adegan[1]} adegan.`);
  const bicara = new Set();
  /* lokasi & figuran */
  const lok = []; [d.lokasi].flat().filter(x => x && typeof x === 'object').forEach(l => { const id = slug(l.id || l.nama); if (!id || lok.some(x => x.id === id)) return; const kb = KITAB.lokasi?.[id]; lok.push({ id, nama: String(l.nama || kb?.nama || id), deskripsi: String(l.deskripsi || kb?.deskripsi || ''), kondisi: String(l.kondisi || '') }); });
  d.lokasi = lok;
  const fig = []; [d.figuran].flat().filter(x => x && typeof x === 'object').forEach(f => { const id = slug(f.id || f.nama); if (!id || fig.some(x => x.id === id)) return; if (KITAB.tokoh[id]) { warn.push(`Figuran "${id}" ternyata tokoh Kitab; dipindah ke tokoh.`); return; } fig.push({ id, nama: String(f.nama || id.replace(/_/g, ' ')), ciri: String(f.ciri || ''), jangan_mirip: [f.jangan_mirip].flat().filter(Boolean).map(slug).filter(x => KITAB.tokoh[x]) }); });
  d.figuran = fig;
  let tanpaLokasi = 0, kejut = 0;
  d.adegan.forEach((a, i) => {
    const n = `Adegan ${i + 1}`;
    if (!a.gambar) warn.push(`${n}: deskripsi gambar kosong.`);
    a.lokasi = slug(a.lokasi);
    if (a.lokasi && !lok.some(x => x.id === a.lokasi)) { const kb = KITAB.lokasi?.[a.lokasi]; lok.push({ id: a.lokasi, nama: kb?.nama || a.lokasi.replace(/_/g, ' '), deskripsi: kb?.deskripsi || '', kondisi: '' }); if (!kb) warn.push(`${n}: lokasi "${a.lokasi}" tidak dijelaskan; lengkapi di tab 🖼️ Gambar.`); }
    if (!a.lokasi) tanpaLokasi++;
    const asliTokoh = [a.tokoh].flat().filter(Boolean).map(slug);
    asliTokoh.filter(id => !KITAB.tokoh[id] && fig.some(f => f.id === id)).forEach(id => { a.figuran = [a.figuran].flat().concat(id); });
    a.figuran = [...new Set([a.figuran].flat().filter(Boolean).map(slug).filter(id => fig.some(f => f.id === id)))];
    a.kejut = (a.kejut === true || a.kejut === 'true') && !kejut++;
    a.tokoh = asliTokoh.filter(id => KITAB.tokoh[id]);
    a.kamera = KAMERA[a.kamera] ? a.kamera : 'dorong';
    a.sfx = [a.sfx].flat().filter(s => SFX.includes(s)).slice(0, 2);
    a.teks_layar = String(a.teks_layar || '').trim().toUpperCase().split(/\s+/).slice(0, 3).join(' ');
    a.punchline = a.punchline === true || a.punchline === 'true';
    if (!Array.isArray(a.blok) || !a.blok.length) { err.push(`${n}: tidak ada blok.`); a.blok = []; }
    a.blok.forEach((b, j) => {
      const m = `${n} blok ${j + 1}`;
      b.oleh = slug(b.oleh) || nar();
      let t = String(b.teks || '').trim();
      const awal = t.match(/^([A-Za-z .']{2,20}):\s*/); if (awal && KITAB.tokoh[slug(awal[1])]) { t = t.slice(awal[0].length); warn.push(`${m}: nama pembicara di teks dihapus.`); }
      t = t.replace(/<([^>]*)>/g, (s, x) => { if (tags.includes(x.trim().toLowerCase())) return '<' + x.trim().toLowerCase() + '>'; warn.push(`${m}: tag <${x}> tidak ada di AI Studio, dibuang.`); return ''; }).replace(/\s+/g, ' ').trim();
      if ((t.match(/<[^>]+>/g) || []).length > 2) warn.push(`${m}: lebih dari 2 tag ekspresi.`);
      b.teks = t; b.catatan = String(b.catatan || '').trim();
      if (!bersihTag(t)) err.push(`${m}: teks kosong.`);
      if (hitungKata(t) > 35) warn.push(`${m}: ${hitungKata(t)} kata, panjang (saran ≤ 25).`);
      if (b.oleh !== nar() && !KITAB.tokoh[b.oleh]) err.push(`${m}: pembicara "${b.oleh}" tidak ada di Kitab.`);
      bicara.add(b.oleh);
    });
    const sa = [...new Set(a.blok.map(b => b.oleh))]; if (sa.length > 2) lebih.push(`${i + 1} (${sa.map(tokohNama).join(', ')})`);
    a._bicara = sa.filter(id => id !== nar() && KITAB.tokoh[id]);
    const dt = a.blok.reduce((x, b) => x + hitungKata(b.teks) / laju() + JEDA_BLOK, 0); if (dt > 13) warn.push(`${n}: ±${Math.round(dt)} detik dalam satu gambar, terlalu lama. Pecah jadi dua adegan.`);
  });
  if (tanpaLokasi) warn.push(`${tanpaLokasi} adegan tanpa lokasi; latar gambarnya bisa tidak konsisten. Pilih lokasinya di tab 🖼️ Gambar.`);
  if (kejut > 1) warn.push(`Ada ${kejut} adegan kejut; hanya yang pertama dipakai.`);
  /* hook: kalimat pertama pendek, tanpa salam, ada bunyi sejak detik nol */
  const a0 = d.adegan[0], b0 = a0?.blok?.[0];
  if (b0) { const kk = hitungKata(b0.teks); if (kk > 8) warn.push(`Hook: kalimat pertama ${kk} kata (saran maks 8).`); if (/^(halo|hai|hallo|assalamu|selamat (pagi|siang|sore|malam)|saya,? pak rt|perkenalkan|kembali lagi)/i.test(bersihTag(b0.teks))) warn.push('Hook: kalimat pertama dibuka dengan salam/perkenalan. Lebih kuat bila langsung ke kejadian.'); }
  if (a0 && !a0.sfx.length) a0.sfx = [/horor|misteri/.test(e.genre) ? 'deg' : 'whoosh'];
  const pc = d.adegan.filter(a => a.punchline); if (pc.length !== 1) { d.adegan.forEach(a => a.punchline = false); const i = Math.max(0, d.adegan.length - 2); d.adegan[i].punchline = true; warn.push(`Adegan punchline tidak ditandai tepat satu; dianggap adegan ${i + 1}.`); }
  const lain = [...bicara].filter(x => x !== nar());
  if (lebih.length) err.push(`Adegan ${lebih.join('; ')} berisi lebih dari 2 suara. AI Studio hanya bisa 2 suara sekali buat, jadi tiap adegan paling banyak 2 suara (termasuk ${tokohNama(nar())}).`);
  else if (lain.length > 1 && suara === 'dua') { if (paksaSuara) err.push(`Pembicara selain ${tokohNama(nar())} ada ${lain.length} (${lain.map(tokohNama).join(', ')}). AI Studio hanya mendukung 2 suara: narator + satu tamu.`); else { suara = 'adegan'; warn.push(`Ada ${lain.length} tokoh bersuara (${lain.map(tokohNama).join(', ')}), tiap adegan maks 2 suara. Suara episode ini otomatis dibuat per adegan.`); } }
  if (suara === 'dua' && lain.length === 1 && e.tamu && lain[0] !== e.tamu) warn.push(`Tamu di naskah ${tokohNama(lain[0])}, bukan ${tokohNama(e.tamu)}. Tamu episode disesuaikan.`);
  d.adegan.forEach((a, i) => { const bk = a._bicara || []; delete a._bicara; if (suara !== 'adegan') return; const luar = bk.filter(id => !a.tokoh.includes(id)); if (luar.length) { a.tokoh.push(...luar); warn.push(`Adegan ${i + 1}: ${luar.map(tokohNama).join(', ')} bicara tapi tidak tercantum di "tokoh"; ditambahkan. Pastikan wajahnya ada di gambar.`); } });
  const kata = d.adegan.reduce((n, a) => n + a.blok.reduce((m, b) => m + hitungKata(b.teks), 0), 0), dtk = perkiraanDurasi(d);
  if (dtk > MAKS_DTK) err.push(`Perkiraan ${Math.round(dtk)} detik (${kata} kata), melebihi batas ${MAKS_DTK} detik. Pangkas naskah dulu sebelum masuk AI Studio.`);
  else if (dtk > md.dtk[1]) warn.push(`Perkiraan ${Math.round(dtk)} detik; di atas target ${md.nama}.`);
  else if (dtk < md.dtk[0]) warn.push(`Perkiraan ${Math.round(dtk)} detik; di bawah target ${md.nama}.`);
  return { d, err, warn, kata, dtk, tamu: suara === 'adegan' ? '' : lain[0] || '', suara };
}
const perkiraanDurasi = d => d.adegan.reduce((n, a) => n + a.blok.reduce((m, b) => m + hitungKata(b.teks) / laju() + JEDA_BLOK, 0), 0) + EKOR;
const jumlahBlok = d => d.adegan.reduce((n, a) => n + a.blok.length, 0);
function promptPangkas(d, e) {
  const md = MODE[e.durasi || 'panjang'], dtk = perkiraanDurasi(d), kata = d.adegan.reduce((n, a) => n + a.blok.reduce((m, b) => m + hitungKata(b.teks), 0), 0);
  const target = md.dtk[1] - 10, maksKata = Math.max(60, Math.floor((target - EKOR - JEDA_BLOK * Math.min(jumlahBlok(d), md.adegan[1] * 2)) * laju()));
  return `Naskah JSON "${SR.nama}" di bawah terlalu panjang: ${kata} kata, perkiraan ${Math.round(dtk)} detik. Batas keras ${MAKS_DTK} detik, target paling lama ${target} detik.

Pangkas menjadi PALING BANYAK ${maksKata} kata total (hitung sendiri sebelum menjawab). Suara narator ±${laju().toFixed(1)} kata per detik.
Cara memangkas:
- Buang kalimat yang mengulang informasi, basa-basi, dan penjelasan lelucon.
- Gabungkan adegan yang isinya mirip; boleh mengurangi jumlah adegan (minimal ${md.adegan[0]}).
- Persingkat narasi, bukan leluconnya. Punchline, kejut, dan umpan penutup tetap ada.
- Pertahankan hook (kalimat pertama maks 8 kata), urutan cerita, "lokasi", "figuran", tag ekspresi, dan semua kolom JSON.
Jawab HANYA JSON utuh dengan format yang sama.

${JSON.stringify(d)}`;
}
/* v1.3: editor kejam per detik. Langkah 2 dikirim di percakapan AI yang sama; jawaban final wajib membawa "penilaian" dengan semua nilai ≥ SKOR_MIN. */
const promptEditorEp = e => { const md = MODE[e.durasi || 'panjang']; return promptEditor({ e, kodeEp: kode(e), novel: NOVEL, narator: tokohNama(nar()), laju: laju(), kataMaks: kataUntuk(MAKS_DTK, md.adegan[1]), dtkMaks: MAKS_DTK, adegan: `${md.adegan[0]}–${md.adegan[1]} adegan`, tag: daftarTag().map(t => '<' + t + '>').join(' ') }); };
$('btnEditor').onclick = () => { const e = ep(); if (!e) return alert('Pilih episode dulu.'); salin(promptEditorEp(e)); };
/* pemeriksaan per detik yang bisa dihitung dashboard sendiri (tidak bergantung pada nilai dari AI) */
function cekDetik(d) {
  const err = [], warn = [], b0 = d.adegan?.[0]?.blok?.[0];
  if (b0 && hitungKata(b0.teks) > 8) err.push(`Detik 0–3: kalimat pertama ${hitungKata(b0.teks)} kata, maksimal 8.`);
  let t = 0; (d.adegan || []).forEach((a, i) => { const dt = a.blok.reduce((x, b) => x + hitungKata(b.teks) / laju() + JEDA_BLOK, 0); if (dt > 10 && dt <= 13) warn.push(`Adegan ${i + 1} (detik ${Math.round(t)}–${Math.round(t + dt)}): ±${Math.round(dt)} detik dalam satu gambar. Pastikan ada kejutan di dalamnya, atau pecah jadi dua adegan.`); t += dt; });
  const j = String(d.judul || '').trim(); if (j.length > 45) warn.push(`Judul ${j.length} karakter; lebih jelas bila maks 45.`);
  return { err, warn };
}
const kotakSkor = v => `<span class="skor ${v >= SKOR_MIN ? 'b' : v >= 6 ? 's' : 'r'}">${v ?? '–'}</span>`;
const teksEditor = ed => !ed ? '' : `${Object.entries(ed.kriteria).map(([k, v]) => `${esc(LABEL_KRITERIA[k])} ${kotakSkor(v)}`).join(' ')} · adegan ${ed.adegan.map(x => kotakSkor(x?.skor)).join(' ')}`;
$('btnTerimaNaskah').onclick = async () => {
  const e = ep(); if (!e) return alert('Pilih episode dulu.');
  let d; try { d = jsonDari($('naskahJson').value); } catch { $('naskahHasil').innerHTML = '<p class="err">Jawaban bukan JSON yang valid.</p>'; return; }
  const pn = d.penilaian;
  const r = periksaNaskah(d, e), out = $('naskahHasil'); out.textContent = '';
  const pe = r.d ? periksaPenilaian(pn, r.d.adegan.length, { novel: NOVEL }) : { err: [], warn: [], hasil: null };
  const cd = r.d ? cekDetik(r.d) : { err: [], warn: [] };
  const errSemua = [...r.err, ...cd.err, ...pe.err];
  if (errSemua.length) {
    out.innerHTML = `<p class="err"><b>Naskah belum lolos:</b><br>${errSemua.map(esc).join('<br>')}</p>`;
    const lain = [...r.err.filter(x => !/melebihi batas/.test(x)), ...cd.err], b = el('div', { className: 'bar' }, out), info = el('span', { className: 'ket' });
    if (r.dtk > MAKS_DTK) btn('✂️ Salin prompt pangkas', () => salin(promptPangkas(r.d, e), info), b, 'utama');
    if (pe.err.length) {
      if (!pn || typeof pn !== 'object') btn('🔪 Salin prompt editor kejam', () => salin(promptEditorEp(e), info), b, 'utama');
      else btn('🔪 Salin permintaan tulis ulang (editor kejam)', () => salin(promptTulisUlang([...pe.err, ...lain]), info), b, 'utama');
    }
    if (lain.length && !(pe.err.length && pn && typeof pn === 'object')) { const fix = 'Perbaiki naskah JSON sebelumnya dan kirim HANYA JSON utuh (dalam satu blok kode ```json), lengkap dengan kolom "penilaian". Masalah: ' + lain.join(' '); btn('📋 Salin permintaan perbaikan untuk AI', () => salin(fix, info), b); }
    b.append(info); return;
  }
  const lama = !!e.naskah;
  if (lama && !confirm('Ganti naskah lama? Centang AI Studio dan penyelarasan akan diulang.')) return;
  delete r.d.penilaian;
  e.naskah = r.d; e.judul = r.d.judul || e.judul; e.ringkasan = r.d.ringkasan || e.ringkasan || ''; e.tamu = r.tamu; e.modeSuara = r.suara; e.cek = []; if (e.cadangan) delete e.cadangan;
  e.editor = { ...pe.hasil, tanggal: tgl(), sumber: 'naskah' };
  const akhir = r.d.adegan[r.d.adegan.length - 1].blok; e.umpanAkhir = String(r.d.umpan || '').trim() || bersihTag(akhir[akhir.length - 1]?.teks || '');
  e.status = 'naskah'; await simpan.eps();
  const m = await M(); if (m) { m.waktu = null; await simpanM(); } R = null;
  $('naskahJson').value = ''; epBar(); naskahUI(); $('naskahHasil').textContent = ''; ringkasNaskah(e, $('naskahHasil'), [...r.warn.filter(x => !/^Hook: kalimat pertama \d+ kata/.test(x)), ...cd.warn, ...pe.warn]);
};
function ringkasNaskah(e, out, warn) {
  const md = MODE[e.durasi || 'panjang'], d = e.naskah, dtk = perkiraanDurasi(d), kata = d.adegan.reduce((n, a) => n + a.blok.reduce((m, b) => m + hitungKata(b.teks), 0), 0), cls = dtk > MAKS_DTK ? 'merah' : dtk > md.dtk[1] || dtk < md.dtk[0] ? 'kuning' : 'hijau';
  const k = el('div', { className: 'kartu' }, out);
  k.innerHTML = `<p class="ok"><b>✓ Naskah tersimpan.</b> ${d.adegan.length} adegan · ${d.adegan.reduce((n, a) => n + a.blok.length, 0)} blok · ${kata} kata · <span class="durasi ${cls}">±${Math.round(dtk)} detik</span></p>
    <p class="ket">Perkiraan memakai kecepatan bicara ${esc(lajuTeks())}. Target ${md.nama}, batas keras ${MAKS_DTK} detik.</p>
    ${warn.length ? `<p class="ket">Catatan: ${warn.map(esc).join(' ')}</p>` : ''}${e.editor ? `<p><b>🔪 Editor kejam${e.editor.sumber === 'nilai_ulang' ? ' (nilai ulang sesudah tayang)' : ''}:</b> ${teksEditor(e.editor)}</p>` : `<p class="ket">🔪 Naskah ini disimpan sebelum ada editor kejam. Nilai ulang bisa dibuat di tab 📈 Hasil nyata.</p>`}<p><b>Hook layar:</b> ${esc(d.hook_layar)}<br><b>Ringkasan (masuk Kitab):</b> ${esc(d.ringkasan)}<br><b>Umpan (dibawa ke episode berikutnya):</b> ${esc(e.umpanAkhir || '—')}</p>`;
  if (dtk > MAKS_DTK) { const pb = el('div', { className: 'bar' }, k), info = el('span', { className: 'ket' }); el('span', { className: 'err', textContent: `Naskah ini melebihi ${MAKS_DTK} detik. Pangkas dulu sebelum membuat suara.` }, pb); btn('✂️ Salin prompt pangkas', () => salin(promptPangkas(d, e), info), pb, 'utama'); pb.append(info); }
  const nmLok = id => (d.lokasi || []).find(l => l.id === id)?.nama || id;
  d.adegan.forEach((a, i) => { el('div', { className: 'adegan', textContent: `Adegan ${i + 1}${a.punchline ? ' · 💥 PUNCHLINE' : ''}${a.kejut ? ' · 😱 KEJUT' : ''}${a.lokasi ? ' · 📍 ' + nmLok(a.lokasi) : ''} · ${KAMERA[a.kamera]}${a.teks_layar ? ' · "' + a.teks_layar + '"' : ''}${a.sfx.length ? ' · 🔊 ' + a.sfx.join(', ') : ''}` }, k); a.blok.forEach(b => el('div', { innerHTML: `<b>${esc(tokohNama(b.oleh))}:</b> ${esc(b.teks)}` }, k)); });
  const b = el('div', { className: 'bar' }, k); btn('Lanjut ke 🎙️ AI Studio →', () => tab('studio'), b, 'utama');
}

/* ======================= Kartu AI Studio ======================= */
const semuaBlok = e => { const r = []; (e?.naskah?.adegan || []).forEach((a, ai) => a.blok.forEach((b, bi) => r.push({ ...b, ai, bi, idx: r.length }))); return r; };
function gayaBlok(e, b) {
  const t = KITAB.tokoh[b.oleh] || {}, g = KITAB.genre[e.genre] || KITAB.genre.komedi, titik = s => s.trim().replace(/[.\s]+$/, '');
  return `${titik(t.gaya || '')}. ${titik(KITAB.tempo || TEMPO_AWAL)}. Suasana ${e.genre}: ${titik(g.suara || '')}.${b.catatan ? ' Khusus kalimat ini: ' + titik(b.catatan) + '.' : ''}`;
}
/* pasangan Speaker 1/2 satu adegan pada suara per adegan: narator selalu Speaker 1 bila ikut bicara */
function speakerAdegan(e, ai) {
  const ids = [...new Set(e.naskah.adegan[ai].blok.map(b => b.oleh))];
  const urut = ids.includes(nar()) ? [nar(), ...ids.filter(x => x !== nar())] : ids;
  return [urut[0] || nar(), urut[1] || null];
}
function studioUI() {
  const e = ep(), w = $('studioIsi'); w.textContent = '';
  if (!e?.naskah) { w.innerHTML = '<p class="ket">Simpan naskah dulu di tab 📝 Naskah.</p>'; return; }
  const perSuara = modeSuara(e) === 'adegan', mpa = $('modePerAdegan');
  if (perSuara) { if (!mpa.disabled) mpa.dataset.lama = mpa.checked ? '1' : ''; mpa.checked = true; mpa.disabled = true; } else if (mpa.disabled) { mpa.checked = mpa.dataset.lama === '1'; mpa.disabled = false; }
  const perAd = $('modePerAdegan').checked, pak = KITAB.tokoh[nar()], tamu = e.tamu ? KITAB.tokoh[e.tamu] : null;
  const semuaSuara = perSuara ? [...new Set(semuaBlok(e).map(b => b.oleh))].map(id => KITAB.tokoh[id]).filter(Boolean) : [pak, tamu];
  const kosong = semuaSuara.filter(t => t && !t.suara).map(t => t.nama);
  const p = el('div', { className: 'kartu' }, w); el('h4', { textContent: '⚙️ Persiapan (sekali per episode)' }, p);
  const ol = el('ol', { className: 'persiapan' }, p);
  [`Buka <b>aistudio.google.com</b> → menu kiri <b>Playground</b>.`,
    `Di panel kanan, klik kotak model paling atas → pilih model yang namanya berakhiran <b>TTS</b> (mis. Gemini 3.8 Flash TTS).`,
    `Di tengah layar, klik <b>Create new dialog</b>.`,
    ...(perSuara ? [`<b>Speaker settings</b> (panel kanan) diatur di awal <b>tiap adegan</b>, karena pasangan suaranya berganti. Lihat kotak 🎙️ di atas setiap adegan di bawah.`] : [`Panel kanan → <b>Speaker settings</b> → klik <b>Speaker 1</b> → pilih suara <b>${esc(pak.suara || '(isi di Kitab)')}</b> untuk ${esc(pak.nama)}.`,
    tamu ? `Klik <b>Speaker 2</b> → pilih suara <b>${esc(tamu.suara || '(isi di Kitab)')}</b> untuk ${esc(tamu.nama)}.` : 'Episode ini tanpa tamu: Speaker 2 tidak dipakai.']),
    `Matikan <b>Filler words</b> (panel kanan), supaya tidak ada "eh/hmm" tambahan yang membuat subtitle meleset.`,
    `Hapus blok contoh bila ada (tanda ✕ di kanan blok), sisakan satu blok kosong.`
  ].forEach(x => el('li', { innerHTML: x }, ol));
  if (kosong.length) el('p', { className: 'err', textContent: `Suara ${kosong.join(' & ')} belum diisi di 📖 Kitab seri.` }, p);
  if (perSuara) el('p', { className: 'ket', innerHTML: `<b>Suara per adegan:</b> tiap adegan dibuat sebagai satu file (maks 2 suara). Atur Speaker 1 dan 2 sesuai kotak 🎙️ adegan itu → isi blok → Run → unduh → hapus blok-bloknya → lanjut adegan berikutnya. Unggah ${e.naskah.adegan.length} file berurutan di tab 🎞️ Rakit.` }, p);
  else if (perAd) el('p', { className: 'ket', innerHTML: '<b>Mode per adegan:</b> isi blok satu adegan saja → Run → unduh → hapus blok-bloknya → lanjut adegan berikutnya. Unggah semua file berurutan di tab 🎞️ Rakit.' }, p);

  const cek = new Set(e.cek || []), bl = semuaBlok(e);
  let adeganLalu = -1, nomorDalam = 0;
  bl.forEach((b, n) => {
    if (b.ai !== adeganLalu) {
      if (perAd && adeganLalu >= 0) akhirAdegan(w, adeganLalu);
      adeganLalu = b.ai; nomorDalam = 0;
      const a = e.naskah.adegan[b.ai];
      el('div', { className: 'adegan', textContent: `ADEGAN ${b.ai + 1} · Gambar: ${a.gambar.slice(0, 90)}${a.gambar.length > 90 ? '…' : ''}` }, w);
      if (perSuara) {
        const sp = speakerAdegan(e, b.ai), ks = el('div', { className: 'kartu' }, w); el('b', { textContent: `🎙️ Speaker settings untuk adegan ${b.ai + 1}` }, ks);
        const ol2 = el('ol', {}, ks);
        sp.forEach((id, j) => el('li', { innerHTML: id ? `<b>Speaker ${j + 1}</b> → suara <b>${esc(KITAB.tokoh[id]?.suara || '(isi di Kitab)')}</b> untuk ${esc(tokohNama(id))}` : `<b>Speaker ${j + 1}</b> tidak dipakai di adegan ini` }, ol2));
      }
    }
    nomorDalam++;
    const s2 = perSuara ? speakerAdegan(e, b.ai).indexOf(b.oleh) === 1 : b.oleh !== nar(), k = el('div', { className: 'blokAI' + (s2 ? ' s2' : '') + (cek.has(n) ? ' selesai' : '') }, w);
    const h = el('div', { className: 'bar' }, k); h.style.margin = '0';
    const c = el('input', { type: 'checkbox', checked: cek.has(n) }, el('label', {}, h)); c.onchange = async () => { c.checked ? cek.add(n) : cek.delete(n); e.cek = [...cek]; await simpan.eps(); k.classList.toggle('selesai', c.checked); };
    el('b', { textContent: `Blok ${n + 1} · Speaker ${s2 ? 2 : 1} (${tokohNama(b.oleh)})` }, h);
    const pertama = perAd ? nomorDalam === 1 : n === 0;
    el('div', { className: 'langkah', textContent: pertama ? 'Pakai blok kosong yang sudah ada.' : 'Blok ini dibuat dari "+ Add speech block" di langkah sebelumnya.' }, k);
    el('div', { className: 'langkah', textContent: `Klik tombol Speaker di blok → pilih "Speaker ${s2 ? 2 : 1}".` }, k);
    const gaya = gayaBlok(e, b), r1 = el('div', { className: 'baris' }, k); el('b', { textContent: 'Style' }, r1); el('div', { className: 'isi', textContent: gaya }, r1); btn('📋', () => salin(gaya), r1, 'kecil');
    el('div', { className: 'langkah', textContent: 'Klik tombol Style → tempel di kolom "Describe the voice style".' }, k);
    const r2 = el('div', { className: 'baris' }, k); el('b', { textContent: 'Teks' }, r2); el('div', { className: 'isi', textContent: b.teks }, r2); btn('📋', () => salin(b.teks), r2, 'kecil');
    el('div', { className: 'langkah', textContent: 'Klik kolom teks blok → tempel. Tag dalam <…> adalah ekspresi dan ikut ditempel.' }, k);
    const akhir = n === bl.length - 1 || (perAd && bl[n + 1].ai !== b.ai);
    if (!akhir) el('div', { className: 'langkah', innerHTML: '<b>Klik "+ Add speech block"</b> untuk blok berikutnya.' }, k);
  });
  akhirAdegan(w, perAd ? adeganLalu : null);
  function akhirAdegan(par, ai) {
    const k = el('div', { className: 'kartu' }, par); el('h4', { textContent: ai == null ? '✅ Selesai: buat & unduh audio' : `✅ Selesai adegan ${ai + 1}: buat & unduh` }, k);
    const o = el('ol', {}, k);
    ['Klik <b>Run</b> (kanan bawah). Tunggu sampai pemutar di bawah aktif.', 'Dengarkan dengan tombol ▶ besar di kiri bawah.', 'Ada kalimat yang kurang pas? Ubah teks/style blok itu, coba dengan ▶ kecil di blok tersebut, lalu Run lagi.',
      'Klik ikon unduh (⤓) di bawah untuk menyimpan file audio.', ai == null ? 'Unggah file itu di tab <b>🎞️ Rakit</b>.' : 'Hapus blok adegan ini (✕), lalu lanjut ke adegan berikutnya. Unggah semua file berurutan di <b>🎞️ Rakit</b>.']
      .forEach(x => el('li', { innerHTML: x }, o));
  }
}
$('modePerAdegan').onchange = studioUI;

/* ======================= Gambar adegan ======================= */
const diLineup = id => KITAB.tokoh[id] && KITAB.tokoh[id].lineup !== false;
const lokasiAdegan = (e, a) => (e.naskah.lokasi || []).find(l => l.id === a.lokasi) || null;
/* adegan lain (sebelumnya) di lokasi yang sama, untuk acuan latar */
const adeganSeLokasi = (e, i) => { const a = e.naskah.adegan[i]; return a.lokasi ? e.naskah.adegan.map((x, j) => j).filter(j => j < i && e.naskah.adegan[j].lokasi === a.lokasi) : []; };
function promptGambar(e, a, i, m) {
  const g = KITAB.genre[e.genre] || KITAB.genre.komedi, lu = a.tokoh.filter(diLineup), bukanLu = a.tokoh.filter(id => !diLineup(id));
  const fig = (a.figuran || []).map(id => (e.naskah.figuran || []).find(f => f.id === id)).filter(Boolean);
  const lok = lokasiAdegan(e, a), sama = adeganSeLokasi(e, i), samaAda = sama.filter(j => m?.img?.[j]);
  const baru = [...bukanLu.map(id => ({ nama: tokohNama(id), ciri: KITAB.tokoh[id].tampilan, jangan: [], acuan: false })), ...fig.map(f => ({ nama: f.nama, ciri: f.ciri, jangan: f.jangan_mirip || [], acuan: !!m?.acuan?.[f.id] }))];
  const semuaLu = Object.keys(KITAB.tokoh).filter(diLineup);
  const t = [];
  t.push(NOVEL ? `Buat SATU ilustrasi vertikal rasio 9:16 untuk Shorts adaptasi novel "${KITAB.novel?.judul || SR.nama}". Gaya: ${KITAB.gaya_visual}.` : `Buat SATU ilustrasi kartun 2D vertikal rasio 9:16 untuk serial "Cerita Pak RT" (Kos Tanggal Tua).`);
  t.push(`Gambar line up terlampir HANYA acuan wajah, pakaian, dan gaya tokoh line up yang disebut di bawah. Gaya gambar sama persis dengan line up (${KITAB.gaya_visual}).`);
  t.push(`\nADEGAN: ${a.gambar}`);
  if (lok) t.push(`\nLATAR (wajib sama persis, jangan diubah): ${lok.nama}. ${lok.deskripsi}${lok.kondisi ? `\nKONDISI (wajib, berlaku di seluruh gambar): ${lok.kondisi}. Jangan menambah atau mengganti kondisi ini${/mati lampu|gelap|padam/i.test(lok.kondisi) ? '; tidak boleh ada lampu yang menyala selain sumber cahaya yang disebut' : ''}.` : ''}${sama.length ? `\nLatar ini juga dipakai di adegan ${sama.map(j => j + 1).join(', ')}: tata letak ruang, benda, warna dinding, dan arah cahaya harus identik.${samaAda.length ? ` Gambar adegan ${samaAda.map(j => j + 1).join(', ')} terlampir sebagai acuan latar: tiru latarnya persis, ganti hanya tokoh dan aksinya.` : ''}` : ''}`);
  else t.push(`\nLATAR: sesuai deskripsi adegan; jaga tetap sama dengan adegan lain di tempat yang sama.`);
  if (lu.length) t.push(`\nTOKOH LINE UP yang tampil (wajib persis seperti line up):\n${lu.map(id => `- ${tokohNama(id)}: ${KITAB.tokoh[id].tampilan}`).join('\n')}`);
  if (baru.length) t.push(`\nTOKOH BARU yang TIDAK ADA di line up (jangan memakai wajah, rambut, kumis, baju, atau warna tokoh line up mana pun):\n${baru.map(b => `- ${b.nama}: ${b.ciri || 'buat ciri yang jelas berbeda dari semua tokoh line up'}${b.jangan.length ? `. JANGAN mirip ${b.jangan.map(id => `${tokohNama(id)} (${KITAB.tokoh[id].tampilan})`).join(' maupun ')}` : ''}${b.acuan ? `. Gambar acuan ${b.nama} terlampir: tiru persis` : ''}`).join('\n')}`);
  t.push(`\nJumlah tokoh: hanya yang disebut di atas${lu.length + baru.length ? ` (${lu.length + baru.length} tokoh)` : ''}. Jangan menambahkan tokoh line up lain${semuaLu.length ? ` (mis. ${semuaLu.filter(id => !lu.includes(id)).slice(0, 3).map(tokohNama).join(', ')})` : ''}; orang di latar boleh ada tetapi kecil, samar, dan tidak mirip tokoh mana pun.`);
  t.push(`Suasana: ${g.visual || 'cerah'}; ${NOVEL ? 'sinematik dan emosional; adegan romantis tetap sopan (paling jauh pelukan atau ciuman singkat yang lembut, pakaian lengkap)' : 'tetap lucu dan ramah keluarga'}.${a.kejut ? ' Ini momen kaget: ekspresi terkejut berlebihan dan lucu, tanpa darah atau wajah menyeramkan.' : ''}`);
  const sus = susunanAdegan(a);
  if (gerakNyala() && sus.length >= 2) t.push(`Susunan tokoh dari KIRI ke KANAN: ${sus.map(tokohNama).join(', ')}. Wajah tiap tokoh terlihat jelas dan menghadap kamera (boleh sedikit miring); wajah tidak saling menutupi.`);
  t.push(`Komposisi: tokoh dan aksi utama di tengah; 25% bagian bawah gambar dibiarkan tenang (akan tertutup subtitle).${i === 0 ? ' Ini gambar PEMBUKA: buat paling mencolok dan dramatis (aksi besar, ekspresi ekstrem, kontras kuat) supaya penonton berhenti menggulir.' : ''}`);
  t.push(`Tanpa teks, tanpa balon kata, tanpa tanda air.`);
  return t.join('\n');
}
function promptAcuan(f) {
  return `Buat SATU gambar acuan tokoh baru untuk serial "${SR.nama}", gaya sama persis dengan gambar line up terlampir (${KITAB.gaya_visual}).
Tokoh ini BUKAN salah satu tokoh di line up dan tidak boleh mirip mereka.
Tokoh: ${f.nama}. Ciri: ${f.ciri || 'buat ciri yang jelas berbeda dari semua tokoh line up'}.${(f.jangan_mirip || []).length ? `\nJANGAN mirip ${f.jangan_mirip.map(id => `${tokohNama(id)} (${KITAB.tokoh[id]?.tampilan || ''})`).join(' maupun ')}.` : ''}
Tampilkan sendirian, berdiri seluruh badan tampak depan, ekspresi netral, latar polos putih. Tanpa teks, tanpa tanda air.`;
}
/* titik fokus: data lama [x,y] → [[x,y]] */
const daftarFokus = f => !f ? [] : typeof f[0] === 'number' ? [f] : f;
async function gambarUI() {
  const e = ep(), w = $('gambarIsi'); w.textContent = '';
  if (!e?.naskah) { w.innerHTML = '<p class="ket">Simpan naskah dulu di tab 📝 Naskah.</p>'; return; }
  const m = await M(); m.acuan ||= {}; e.naskah.lokasi ||= []; e.naskah.figuran ||= [];
  const ubah = async () => { await simpan.eps(); R = null; };
  /* latar episode */
  const lk = el('div', { className: 'kartu' }, w); el('h4', { textContent: '📍 Latar episode ini' }, lk);
  el('p', { className: 'ket', textContent: 'Deskripsi dan kondisi disalin apa adanya ke prompt setiap adegan di lokasi itu. Kalau kondisinya berubah di tengah cerita (lampu menyala lagi), buat lokasi baru.' }, lk);
  e.naskah.lokasi.forEach(l => {
    const r = el('div', { className: 'kartu' }, lk), h = el('div', { className: 'bar' }, r); el('b', { textContent: l.id }, h);
    const pakai = e.naskah.adegan.map((a, j) => a.lokasi === l.id ? j + 1 : 0).filter(Boolean); el('span', { className: 'ket', textContent: pakai.length ? 'adegan ' + pakai.join(', ') : 'belum dipakai' }, h);
    [['nama', 'Nama'], ['deskripsi', 'Deskripsi tetap'], ['kondisi', 'Kondisi (waktu, cahaya, cuaca)']].forEach(([f, lab]) => { const L = el('label', { className: 'blok' }, r); el('span', { className: 'ket', textContent: lab }, L); const inp = el('input', { value: l[f] || '' }, L); inp.onchange = async () => { l[f] = inp.value.trim(); await ubah(); gambarUI(); }; });
  });
  const lb = el('div', { className: 'bar' }, lk), ls = el('select', {}, lb); el('option', { value: '', textContent: '+ tambah lokasi…' }, ls);
  Object.entries(KITAB.lokasi || {}).filter(([id]) => !e.naskah.lokasi.some(l => l.id === id)).forEach(([id, l]) => el('option', { value: id, textContent: l.nama }, ls)); el('option', { value: '_baru', textContent: 'lokasi baru…' }, ls);
  ls.onchange = async () => { let id = ls.value, l; if (!id) return; if (id === '_baru') { const n = prompt('Nama lokasi:'); if (!n) return gambarUI(); id = slug(n); l = { id, nama: n, deskripsi: '', kondisi: '' }; } else l = { id, nama: KITAB.lokasi[id].nama, deskripsi: KITAB.lokasi[id].deskripsi, kondisi: '' }; if (!e.naskah.lokasi.some(x => x.id === id)) e.naskah.lokasi.push(l); await ubah(); gambarUI(); };
  /* tokoh baru (figuran) */
  if (e.naskah.figuran.length) {
    const fk = el('div', { className: 'kartu' }, w); el('h4', { textContent: '🧍 Tokoh baru (tidak ada di line up)' }, fk);
    el('p', { className: 'ket', textContent: 'Untuk tokoh baru yang muncul di 2 adegan atau lebih: buat gambar acuannya sekali (lampirkan line up juga), unggah di sini, lalu lampirkan bersama line up di adegan-adegannya.' }, fk);
    e.naskah.figuran.forEach(f => {
      const r = el('div', { className: 'kartu' }, fk), g2 = el('div', { className: 'grid2' }, r), ki = el('div', {}, g2), ka = el('div', {}, g2);
      const muncul = e.naskah.adegan.map((a, j) => (a.figuran || []).includes(f.id) ? j + 1 : 0).filter(Boolean);
      el('b', { textContent: `${f.nama} · muncul di adegan ${muncul.join(', ') || '—'}` }, ki);
      const L = el('label', { className: 'blok' }, ki); el('span', { className: 'ket', textContent: 'Ciri pembeda (umur, badan, wajah, rambut, baju & warna)' }, L); const ci = el('textarea', { rows: 2, value: f.ciri }, L); ci.onchange = async () => { f.ciri = ci.value.trim(); await ubah(); gambarUI(); };
      const b = el('div', { className: 'bar' }, ki), info = el('span', { className: 'ket' }); btn('📋 Salin prompt gambar acuan', () => salin(promptAcuan(f), info), b); b.append(info);
      const up = el('input', { type: 'file', accept: 'image/*' }, el('label', { textContent: 'Unggah acuan ' }, ka)); up.onchange = async () => { const fl = up.files[0]; if (!fl) return; m.acuan[f.id] = fl; await simpanM(); gambarUI(); };
      if (m.acuan[f.id]) { el('img', { src: URL.createObjectURL(m.acuan[f.id]), style: 'max-height:160px;border-radius:8px;display:block' }, ka); btn('Hapus acuan', async () => { delete m.acuan[f.id]; await simpanM(); gambarUI(); }, ka, 'kecil'); }
    });
  }
  e.naskah.adegan.forEach((a, i) => {
    const k = el('div', { className: 'kartu' }, w); el('div', { className: 'adegan', textContent: `Adegan ${i + 1}${a.kejut ? ' · 😱 kejut' : ''}` }, k);
    const g2 = el('div', { className: 'grid2' }, k), kiri = el('div', {}, g2), kanan = el('div', {}, g2);
    const lpb = el('div', { className: 'bar' }, kiri), lsel = el('select', {}, el('label', { textContent: '📍 Lokasi ' }, lpb)); el('option', { value: '', textContent: '— belum ditentukan —' }, lsel);
    e.naskah.lokasi.forEach(l => el('option', { value: l.id, textContent: l.nama + (l.kondisi ? ' (' + l.kondisi + ')' : '') }, lsel)); lsel.value = a.lokasi || ''; lsel.onchange = async () => { a.lokasi = lsel.value; await ubah(); gambarUI(); };
    const lamp = ['gambar line up'], fa = (a.figuran || []).map(id => e.naskah.figuran.find(f => f.id === id)).filter(Boolean), sl = adeganSeLokasi(e, i).filter(j => m.img[j]);
    fa.forEach(f => lamp.push(m.acuan[f.id] ? `acuan ${f.nama}` : `acuan ${f.nama} (belum dibuat; opsional)`)); if (sl.length) lamp.push(`gambar adegan ${sl.slice(-1)[0] + 1} (latar sama)`);
    el('div', { className: 'langkah', innerHTML: '<b>Lampirkan ke Gemini:</b> ' + lamp.map(esc).join(' + ') }, kiri);
    const pr = promptGambar(e, a, i, m); el('div', { className: 'isi', textContent: pr, style: 'white-space:pre-wrap;background:#F7F1E8;border-radius:6px;padding:6px 8px;font-size:12.5px' }, kiri);
    const b = el('div', { className: 'bar' }, kiri); const info = el('span', { className: 'ket' }); btn('📋 Salin prompt gambar', () => salin(pr, info), b, 'utama'); b.append(info);
    const kb = el('div', { className: 'bar' }, kiri);
    const tl = el('input', { value: a.teks_layar || '', placeholder: 'mis. TOK!', style: 'width:110px' }, el('label', { textContent: 'Teks hentakan ' }, kb)); tl.onchange = async () => { a.teks_layar = tl.value.trim().toUpperCase(); await simpan.eps(); R = null; };
    const pc = el('input', { type: 'checkbox', checked: !!a.punchline }, el('label', { textContent: ' 💥 Punchline' }, kb)); pc.onchange = async () => { e.naskah.adegan.forEach(x => x.punchline = false); a.punchline = pc.checked; await simpan.eps(); R = null; gambarUI(); };
    const kj = el('input', { type: 'checkbox', checked: !!a.kejut }, el('label', { textContent: ' 😱 Kejut' }, kb)); kj.onchange = async () => { e.naskah.adegan.forEach(x => x.kejut = false); a.kejut = kj.checked; await simpan.eps(); R = null; gambarUI(); };
    const ks = el('select', {}, el('label', { textContent: 'Kamera awal ' }, kb)); Object.entries(KAMERA).forEach(([v, n]) => el('option', { value: v, textContent: n }, ks)); ks.value = a.kamera; ks.onchange = async () => { a.kamera = ks.value; await simpan.eps(); R = null; };
    const sb = el('div', { className: 'bar' }, kiri); el('span', { textContent: 'Efek suara:' }, sb);
    a.sfx.forEach(s => { const c = el('span', { className: 'chip', textContent: s }, sb); btn('✕', async () => { a.sfx = a.sfx.filter(x => x !== s); await simpan.eps(); R = null; gambarUI(); }, c); });
    const ss = el('select', {}, sb); el('option', { value: '', textContent: '+ tambah' }, ss); SFX.forEach(s => el('option', { value: s, textContent: s }, ss));
    ss.onchange = async () => { if (ss.value && !a.sfx.includes(ss.value)) { a.sfx.push(ss.value); await simpan.eps(); R = null; gambarUI(); } };
    btn('▶', async () => { if (ss.value) new Audio(URL.createObjectURL(await sfx(ss.value))).play(); else if (a.sfx[0]) new Audio(URL.createObjectURL(await sfx(a.sfx[0]))).play(); }, sb, 'kecil');
    const up = el('input', { type: 'file', accept: 'image/*' }, el('label', { textContent: 'Unggah gambar ' }, kanan));
    up.onchange = async () => { const f = up.files[0]; if (!f) return; m.img[i] = f; delete m.fokus[i]; if (m.pemeran) delete m.pemeran[i]; await simpanM(); R = null; gambarUI(); };
    if (m.img[i]) {
      const box = el('div', { className: 'gbr' }, kanan), im = el('img', { src: URL.createObjectURL(m.img[i]) }, box), titik = [];
      const gambarTitik = () => { titik.forEach(x => x.remove()); titik.length = 0; daftarFokus(m.fokus[i]).forEach((p, n) => { const t = el('i', { className: 'titik', textContent: n + 1 }, box); t.style.cssText += `;left:${p[0] * 100}%;top:${p[1] * 100}%;color:#fff;font:bold 11px system-ui;text-align:center;line-height:12px;font-style:normal`; titik.push(t); }); };
      gambarTitik();
      im.onclick = async ev => { const r = im.getBoundingClientRect(), p = [(ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height], lama = daftarFokus(m.fokus[i]); m.fokus[i] = lama.length >= 3 ? [p] : lama.concat([p]); gambarTitik(); await simpanM(); R = null; };
      const fb = el('div', { className: 'bar' }, kanan); el('span', { className: 'ket', textContent: 'Ketuk hingga 3 titik fokus (wajah/benda penting). Ketukan ke-4 mengulang dari awal.' }, fb);
      btn('Hapus titik', async () => { delete m.fokus[i]; gambarTitik(); await simpanM(); R = null; }, fb, 'kecil');
      const gb = el('div', { className: 'bar' }, kanan), gi = el('span', { className: 'ket' }); gb.classList.add('hanyaGerak'); btn('✨ Lihat gerak', () => lihatGerak(m, i, kanan, gi, e), gb, 'kecil'); gb.append(gi);
    } else el('p', { className: 'ket', textContent: 'Belum ada gambar.' }, kanan);
  });
}

/* ✨ pratinjau gerak satu adegan (6 detik berulang, mulut digerakkan pola bicara contoh) */
let pratGerak = null;
async function lihatGerak(m, i, par, info, e = ep()) {
  if (pratGerak) pratGerak.henti = true;
  const ini = pratGerak = { henti: false };
  try {
    if (!gerakNyala()) { info.textContent = 'Gerak hidup sedang mati. Nyalakan di ⚙️ Pengaturan.'; return; }
    const bmp = await createImageBitmap(m.img[i]), fk = daftarFokus(m.fokus[i]);
    const an = await GERAK.analisis(m.img[i], bmp, fk, t => info.textContent = t), hd = GERAK.penggerak(bmp, an, { seed: i + 1, fokus: fk });
    /* mulut hanya pada pembicara: tunjukkan siapa di wajah mana, bisa dikoreksi */
    let urut = null, peta = {}, ketPemeran = '';
    if (SET.mulut === 'pembicara' && e?.naskah?.adegan[i]) {
      const acuan = await acuanPemeran(t => info.textContent = t), h = await pemeranAdegan(e, m, i, bmp, an, acuan, t => info.textContent = t);
      peta = h.peta; urut = h.bicara.filter(id => peta[id] !== undefined);
      ketPemeran = h.bicara.length ? ` · pembicara: ${h.bicara.map(id => `${tokohNama(id)} ${peta[id] !== undefined ? '→ wajah ' + (peta[id] + 1) : '(tidak ketemu, mulut diam)'}`).join(', ')}${Object.keys(acuan).length ? '' : ' · line up pemeran belum diunggah di 📖 Kitab seri'}` : ` · adegan ini hanya ${tokohNama(nar())} yang bicara: semua mulut diam`;
      pilihPemeran(e, m, i, par, bmp, an, h, info);
    } else par.querySelector('.pemeranPilih')?.remove();
    const gg = GERAK.modelGagal();
    info.textContent = `${an.sumber === 'ai' ? 'Kedalaman AI ✓' : 'Kedalaman perkiraan dari titik fokus' + (gg.dalam ? ' (model tidak bisa dimuat)' : '')} · ${an.wajah.length ? `${an.wajah.length} wajah ketemu (kedip${SET.mulut === 'mati' ? '' : SET.mulut === 'pembicara' ? '' : ' + mulut wajah utama'})` : 'wajah tidak ketemu: adegan tetap bergerak tanpa kedip dan mulut' + (gg.wajah ? ' (pendeteksi tidak bisa dimuat)' : '')}${ketPemeran}`;
    const c = par.querySelector('canvas.gerak') || el('canvas', { className: 'gerak', width: 540, height: 960, style: 'display:block;width:270px;height:480px;border-radius:8px;margin-top:6px;background:#000' }, par), x = c.getContext('2d');
    const t0 = performance.now(), ucap = t => { const u = t % 3; return u > 2.2 ? 0 : clamp(.55 + .45 * Math.sin(t * 17) * Math.sin(t * 5.3), 0, 1); };
    const step = () => {
      if (ini.henti || !c.isConnected) return; const t = ((performance.now() - t0) / 1000) % 6;
      let buka = SET.mulut === 'mati' ? 0 : ucap(t), wb, siapa = '';
      if (urut) { if (urut.length) { const id = urut[Math.floor(t / 3) % urut.length]; wb = peta[id]; siapa = tokohNama(id); } else { buka = 0; wb = -1; } }
      const fr = hd.frame(t, t / 6, buka, KEKUATAN[SET.gerak] ?? 1, SET.kedip !== false, wb), src = fr ? fr.c : bmp, sw = fr ? fr.w : bmp.width, sh = fr ? fr.h : bmp.height;
      const S = Math.max(c.width / bmp.width, c.height / bmp.height); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(src, 0, 0, sw, sh, (c.width - bmp.width * S) / 2, (c.height - bmp.height * S) / 2, bmp.width * S, bmp.height * S);
      if (siapa) { x.font = 'bold 30px system-ui'; x.lineWidth = 6; x.strokeStyle = '#000'; x.fillStyle = '#FFE066'; x.strokeText('🗣 ' + siapa, 20, 50); x.fillText('🗣 ' + siapa, 20, 50); }
      requestAnimationFrame(step);
    };
    step();
  } catch (err) { console.error(err); info.textContent = 'Gerak gagal: ' + (err.message || err); }
}
/* daftar wajah di satu adegan: potongan wajah + pilihan tokoh (otomatis, tokoh tertentu, atau bukan tokoh) */
function pilihPemeran(e, m, i, par, bmp, an, h, info) {
  par.querySelector('.pemeranPilih')?.remove();
  const W = an.wajah || []; if (!W.length) return;
  const k = el('div', { className: 'kartu pemeranPilih' }, par); el('b', { textContent: '🗣 Siapa di wajah mana' }, k);
  el('p', { className: 'ket', textContent: 'Kalau tebakannya keliru, pilih tokohnya. Pilihan disimpan untuk gambar ini.' }, k);
  const pusat = f => [(f.kotak[0] + f.kotak[2]) / 2, (f.kotak[1] + f.kotak[3]) / 2], manual = m.pemeran?.[i] || [];
  const ids = [...new Set([...susunanAdegan(e.naskah.adegan[i]), ...Object.keys(KITAB.tokoh)])];
  W.forEach((f, wi) => {
    const r = el('div', { className: 'bar' }, k), [x0, y0, x1, y1] = f.kotak, pw = (x1 - x0) * bmp.width, ph = (y1 - y0) * bmp.height, sx = Math.max(0, x0 * bmp.width - pw * .3), sy = Math.max(0, y0 * bmp.height - ph * .3);
    const cv2 = el('canvas', { width: 64, height: 64, style: 'border-radius:6px;background:#000' }, r);
    try { cv2.getContext('2d').drawImage(bmp, sx, sy, Math.min(bmp.width - sx, pw * 1.6), Math.min(bmp.height - sy, ph * 1.6), 0, 0, 64, 64); } catch { }
    const x = h.wajah[wi], [cx, cy] = pusat(f), pil = manual.find(p => (p.x - cx) ** 2 + (p.y - cy) ** 2 < .0001);
    const sel = el('select', {}, el('label', { textContent: `Wajah ${wi + 1} ` }, r));
    const tebak = x && x.cara !== 'manual' ? (x.id === '-' ? 'bukan tokoh' : `${tokohNama(x.id)} (${x.cara === 'lineup' ? 'dikenali dari line up' : 'dari posisi kiri–kanan'})`) : 'tidak dikenali';
    el('option', { value: '', textContent: `otomatis: ${pil ? '…' : tebak}` }, sel);
    ids.forEach(id => el('option', { value: id, textContent: tokohNama(id) }, sel)); el('option', { value: '-', textContent: 'bukan tokoh (abaikan)' }, sel);
    sel.value = pil ? pil.id : '';
    sel.onchange = async () => {
      m.pemeran ||= {}; const l = (m.pemeran[i] || []).filter(p => (p.x - cx) ** 2 + (p.y - cy) ** 2 >= .0001);
      if (sel.value) l.push({ x: cx, y: cy, id: sel.value });
      if (l.length) m.pemeran[i] = l; else delete m.pemeran[i];
      await simpanM(); R = null; lihatGerak(m, i, par, info, e);
    };
  });
}

/* ======================= Rakit: audio & penyelarasan ======================= */
let R = null; // hasil siap pratinjau
async function audioUI() {
  const e = ep(), m = await M(), w = $('audioDaftar'); w.textContent = '';
  if (!e?.naskah) { $('audioInfo').textContent = 'Simpan naskah dulu.'; return; }
  const n = e.naskah.adegan.length;
  $('audioInfo').textContent = modeSuara(e) === 'adegan' ? (m.audio.length === n ? `Suara per adegan (${n} file) ✓` : `Suara per adegan: unggah ${n} file, satu per adegan, berurutan${m.audio.length ? ` (sekarang ${m.audio.length})` : ''}.`) : m.audio.length ? (m.audio.length === 1 ? 'Mode satu file.' : m.audio.length === n ? `Mode per adegan (${n} file).` : `⚠ ${m.audio.length} file, padahal ada ${n} adegan. Unggah 1 file atau ${n} file.`) : '';
  m.audio.forEach((a, i) => {
    const r = el('div', { className: 'bar' }, w); el('span', { textContent: (m.audio.length > 1 ? `Adegan ${i + 1}: ` : '') + a.name }, r);
    btn('▶', () => new Audio(URL.createObjectURL(a.blob)).play(), r, 'kecil');
    if (i) btn('▲', async () => { [m.audio[i - 1], m.audio[i]] = [m.audio[i], m.audio[i - 1]]; m.waktu = null; await simpanM(); R = null; audioUI(); }, r, 'kecil');
    btn('✕', async () => { m.audio.splice(i, 1); m.waktu = null; await simpanM(); R = null; audioUI(); }, r, 'kecil');
  });
  waktuUI();
}
$('audioFile').onchange = async ev => {
  const m = await M(); if (!m) return; const fs = [...ev.target.files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  m.audio = m.audio.concat(fs.map(f => ({ name: f.name, blob: f }))); m.waktu = null; ev.target.value = ''; await simpanM(); R = null;
  await naikStatus(ep(), 'suara'); await audioUI(); if (cocokFile(ep(), m)) await jalankanPerkiraan();
};
const cocokFile = (e, m) => modeSuara(e) === 'adegan' ? m.audio.length === e.naskah.adegan.length : m.audio.length === 1 || (m.audio.length > 1 && m.audio.length === e.naskah.adegan.length);

/* suara digabung (mono 44.1 kHz) + amplop energi 100 Hz */
async function gabungSuara(m) {
  const ac = new AudioContext({ sampleRate: 44100 }), bufs = [];
  try { for (const a of m.audio) bufs.push(await ac.decodeAudioData(await a.blob.arrayBuffer())); } finally { ac.close(); }
  const jeda = Math.round(.3 * 44100), n = bufs.reduce((s, b) => s + b.length, 0) + jeda * (bufs.length - 1), data = new Float32Array(n), file = [];
  let o = 0; bufs.forEach((b, i) => { const ch = [...Array(b.numberOfChannels)].map((_, c) => b.getChannelData(c)); for (let k = 0; k < b.length; k++) { let v = 0; for (const c of ch) v += c[k]; data[o + k] = v / ch.length; } file.push([o / 44100, (o + b.length) / 44100]); o += b.length + (i < bufs.length - 1 ? jeda : 0); });
  const per = 441, env = new Float32Array(Math.ceil(n / per)); for (let i = 0; i < env.length; i++) { let q = 0; const a = i * per, b = Math.min(n, a + per); for (let k = a; k < b; k++) q += data[k] * data[k]; env[i] = Math.sqrt(q / Math.max(1, b - a)); }
  return { data, dur: n / 44100, file, env };
}
function wilayahBicara(env) {
  const urut = [...env].sort((a, b) => a - b), puncak = urut[Math.floor(urut.length * .95)] || .1, thr = Math.max(.004, puncak * .08), reg = [];
  let mulai = -1; for (let i = 0; i <= env.length; i++) { const on = i < env.length && env[i] > thr; if (on && mulai < 0) mulai = i; if (!on && mulai >= 0) { reg.push([mulai / 100, i / 100]); mulai = -1; } }
  const gab = []; for (const r of reg) { const p = gab[gab.length - 1]; if (p && r[0] - p[1] < .12) p[1] = r[1]; else gab.push([...r]); }
  return gab.filter(r => r[1] - r[0] >= .05);
}
const kataBlok = b => bersihTag(b.teks).split(' ').filter(Boolean);
const bobot = w => w.replace(/[^\p{L}\p{N}]/gu, '').length + 1;
/* petakan bobot kumulatif ke waktu bicara (melewati jeda) */
function petaBicara(regs, a, b) {
  const rr = regs.map(r => [Math.max(r[0], a), Math.min(r[1], b)]).filter(r => r[1] > r[0]), tot = rr.reduce((s, r) => s + r[1] - r[0], 0);
  return f => { if (!tot) return a + (b - a) * f; let x = f * tot; for (const r of rr) { const d = r[1] - r[0]; if (x <= d) return r[0] + x; x -= d; } return rr[rr.length - 1][1]; };
}
function perkiraan(e, sv) {
  const regs = wilayahBicara(sv.env), bl = semuaBlok(e), kata = [];
  const grup = sv.file.length > 1 ? sv.file.map((f, i) => [f, bl.filter(b => b.ai === i)]) : [[sv.file[0], bl]];
  for (const [[fa, fb], blok] of grup) {
    const rg = regs.map(r => [Math.max(r[0], fa), Math.min(r[1], fb)]).filter(r => r[1] > r[0]);
    const sa = rg.length ? rg[0][0] : fa, sb = rg.length ? rg[rg.length - 1][1] : fb, peta = petaBicara(rg, sa, sb);
    const jeda = []; for (let i = 1; i < rg.length; i++) if (rg[i][0] - rg[i - 1][1] >= .18) jeda.push([rg[i - 1][1], rg[i][0]]);
    const bw = blok.map(b => kataBlok(b).reduce((s, w) => s + bobot(w), 0)), tw = bw.reduce((s, x) => s + x, 0) || 1;
    const batas = [[sa, sa]]; let kum = 0, dipakai = new Set();
    for (let j = 1; j < blok.length; j++) {
      kum += bw[j - 1]; const harap = peta(kum / tw), lalu = batas[batas.length - 1][1], tol = Math.max(1.2, (sb - sa) * .06);
      let best = null, jarak = 1e9; jeda.forEach((p, k) => { if (dipakai.has(k) || p[0] <= lalu) return; const d = harap < p[0] ? p[0] - harap : harap > p[1] ? harap - p[1] : 0; if (d < jarak) { jarak = d; best = k; } });
      if (best != null && jarak <= tol) { dipakai.add(best); batas.push(jeda[best]); } else batas.push([harap, harap]);
    }
    batas.push([sb, sb]);
    blok.forEach((b, j) => {
      const a0 = batas[j][1], a1 = batas[j + 1][0], ws = kataBlok(b), wt = ws.map(bobot), t = wt.reduce((s, x) => s + x, 0) || 1, pp = petaBicara(rg, a0, Math.max(a0 + .1, a1));
      let c = 0; ws.forEach((w, k) => { const s = pp(c / t); c += wt[k]; kata.push({ w, s, e: Math.max(s + .06, pp(c / t)), oleh: b.oleh, ai: b.ai, bl: b.idx }); });
    });
  }
  return { kata, regs };
}
const norm = w => String(w).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
function mirip(a, b) {
  if (!a || !b) return 0; if (a === b) return 2; if (a.length >= 3 && b.length >= 3 && (a.startsWith(b) || b.startsWith(a))) return 1;
  if (Math.min(a.length, b.length) >= 4 && Math.abs(a.length - b.length) <= 1) { let i = 0; while (i < a.length && a[i] === b[i]) i++; let j = 0; while (j < a.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++; if (i + j >= Math.max(a.length, b.length) - 1) return 1; }
  return 0;
}
/* cocokkan kata naskah dengan kata dari Whisper, lalu isi sisanya dengan interpolasi */
function cocokkan(naskah, dengar) {
  const n = naskah.length, m = dengar.length, A_ = naskah.map(k => norm(k.w)), B_ = dengar.map(k => norm(k.w)), sc = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) { const s = mirip(A_[i], B_[j]); sc[i][j] = Math.max(sc[i + 1][j], sc[i][j + 1], s ? sc[i + 1][j + 1] + s : 0); }
  const pas = new Array(n).fill(null); let i = 0, j = 0;
  while (i < n && j < m) { const s = mirip(A_[i], B_[j]); if (s && sc[i][j] === sc[i + 1][j + 1] + s) { pas[i] = dengar[j]; i++; j++; } else if (sc[i + 1][j] >= sc[i][j + 1]) i++; else j++; }
  const hasil = naskah.map((k, x) => pas[x] ? { ...k, s: pas[x].s, e: pas[x].e } : { ...k, s: null, e: null });
  const cocok = hasil.filter(k => k.s != null).length;
  for (let x = 0; x < n;) {
    if (hasil[x].s != null) { x++; continue; }
    let y = x; while (y < n && hasil[y].s == null) y++;
    const kiri = x ? hasil[x - 1].e : Math.max(0, (hasil[y]?.s ?? .5) - (y - x) * .4), kanan = y < n ? hasil[y].s : kiri + (y - x) * .4;
    const wt = hasil.slice(x, y).map(k => bobot(k.w)), t = wt.reduce((s, v) => s + v, 0) || 1; let c = 0;
    for (let z = x; z < y; z++) { hasil[z].s = kiri + (kanan - kiri) * c / t; c += wt[z - x]; hasil[z].e = kiri + (kanan - kiri) * c / t; }
    x = y;
  }
  for (let z = 1; z < n; z++) { if (hasil[z].s < hasil[z - 1].s) hasil[z].s = hasil[z - 1].s + .02; if (hasil[z].e < hasil[z].s + .06) hasil[z].e = hasil[z].s + .06; }
  return { kata: hasil, cocok };
}
function adeganDariKata(e, kata) {
  const n = e.naskah.adegan.length, mulai = [0];
  for (let i = 1; i < n; i++) { const k = kata.find(x => x.ai === i); const lalu = mulai[i - 1] + .6; mulai.push(Math.max(lalu, k ? k.s - .15 : lalu)); }
  return mulai;
}
async function selaraskan(e, m) {
  const sv = await gabungSuara(m), { kata, regs } = perkiraan(e, sv);
  return m.waktu = { kata: kata.map(k => [k.s, k.e]), adegan: adeganDariKata(e, kata), regs, dur: sv.dur, sumber: 'perkiraan' };
}
async function jalankanPerkiraan() {
  const e = ep(), m = await M(); if (!e?.naskah || !m.audio.length) return alert('Unggah audio dulu.');
  if (!cocokFile(e, m)) return alert(modeSuara(e) === 'adegan' ? `Suara per adegan: jumlah file audio harus ${e.naskah.adegan.length} (satu per adegan).` : `Jumlah file audio harus 1 atau ${e.naskah.adegan.length} (sama dengan jumlah adegan).`);
  msg('Menyelaraskan…'); await selaraskan(e, m);
  await simpanM(); R = null; msg(''); $('selarasInfo').textContent = 'Selesai (perkiraan). Untuk subtitle lebih tepat, pakai 🎯 Whisper.'; waktuUI();
}
$('btnPerkiraan').onclick = jalankanPerkiraan;
$('btnWhisper').onclick = async () => {
  const e = ep(), m = await M(); if (!e?.naskah || !m.audio.length) return alert('Unggah audio dulu.');
  if (!cocokFile(e, m)) return alert(modeSuara(e) === 'adegan' ? `Suara per adegan: jumlah file audio harus ${e.naskah.adegan.length}.` : `Jumlah file audio harus 1 atau ${e.naskah.adegan.length}.`);
  const bar = $('wBar'), info = $('selarasInfo'), prog = (f, t) => { bar.style.width = Math.round(clamp(f, 0, 1) * 100) + '%'; info.textContent = t; };
  $('btnWhisper').disabled = true;
  try {
    const sv = await gabungSuara(m), oc = new OfflineAudioContext(1, Math.ceil(sv.dur * 16000), 16000), b = oc.createBuffer(1, sv.data.length, 44100);
    b.copyToChannel(sv.data, 0); const s = oc.createBufferSource(); s.buffer = b; s.connect(oc.destination); s.start(); const a16 = (await oc.startRendering()).getChannelData(0);
    const { dengarkan } = await import('./whisper.js'), out = await dengarkan(a16, prog), dasar = perkiraan(e, sv);
    if (!out.kata.length) throw new Error('Whisper tidak menangkap kata.');
    const { kata, cocok } = cocokkan(dasar.kata, out.kata), persen = Math.round(cocok / kata.length * 100);
    if (persen < 35) { info.textContent = `Hanya ${persen}% kata cocok; hasil perkiraan dipertahankan.`; return; }
    m.waktu = { kata: kata.map(k => [k.s, k.e]), adegan: adeganDariKata(e, kata), regs: dasar.regs, dur: sv.dur, sumber: out.jenis === 'kata' ? 'whisper' : 'whisper-segmen' };
    await simpanM(); R = null; prog(1, `Selesai: ${persen}% kata cocok dengan naskah${out.jenis === 'kata' ? '' : ' (waktu per kalimat, kata diratakan)'}.`); waktuUI();
  } catch (err) { console.error(err); info.textContent = 'Whisper gagal: ' + (err.message || err) + '. Perkiraan tetap bisa dipakai.'; }
  finally { $('btnWhisper').disabled = false; }
};
async function waktuUI() {
  const e = ep(), m = await M(), w = $('waktuAdegan'); w.textContent = '';
  if (!e?.naskah || !m?.waktu) return;
  el('p', { className: 'ket', textContent: `Sumber waktu: ${m.waktu.sumber} · durasi suara ${m.waktu.dur.toFixed(1)} detik. Geser awal adegan bila gambar berganti terlalu cepat atau lambat.` }, w);
  const t = el('table', { className: 'waktu' }, w), bl = semuaBlok(e);
  m.waktu.adegan.forEach((s, i) => {
    const r = el('tr', {}, t), pk = bl.find(b => b.ai === i);
    el('td', { innerHTML: `<b>Adegan ${i + 1}</b>` }, r);
    const td = el('td', {}, r);
    if (i === 0) td.textContent = '0.0 s';
    else { btn('−', () => geser(i, -.1), td, 'kecil'); const inp = el('input', { type: 'number', step: .1, value: s.toFixed(2), style: 'width:80px' }, td); inp.onchange = () => geser(i, +inp.value - m.waktu.adegan[i]); btn('+', () => geser(i, .1), td, 'kecil'); }
    el('td', { className: 'ket', textContent: pk ? '“' + bersihTag(pk.teks).slice(0, 60) + '…”' : '' }, r);
  });
  async function geser(i, d) { const a = m.waktu.adegan, lo = a[i - 1] + .4, hi = (a[i + 1] ?? m.waktu.dur) - .4; a[i] = clamp(a[i] + d, lo, hi); await simpanM(); R = null; waktuUI(); }
}

/* ======================= Rakit: campur & gambar ======================= */
async function siapkan() {
  const e = ep(), m = await M();
  if (!e?.naskah) throw new Error('Naskah belum ada.');
  if (!m.audio.length) throw new Error('Audio belum diunggah.');
  if (!m.waktu) await jalankanPerkiraan();
  if (!m.waktu) throw new Error('Penyelarasan belum berhasil; cek jumlah file audio.');
  msg('Mencampur audio…');
  R = await buatR(e, m, { kalibrasi: true });
  $('time').max = R.dur; await naikStatus(e, 'dirakit'); durasiInfo(); msg(''); $('gerakInfo').textContent = teksGerak(R.gerakInfo); gambar(0);
}
/* R = semua bahan satu video (audio campuran, gambar, shot, frasa subtitle). Dipakai juga oleh 📺 Video panjang
   dengan o.ekor lebih pendek dan episode semu untuk narasi pembuka/jembatan/penutup. */
async function buatR(e, m, o = {}) {
  await document.fonts.load('80px "Lilita One"'); await document.fonts.load('40px "Patrick Hand"');
  const ekor = o.ekor ?? EKOR;
  const sv = await gabungSuara(m), dur = sv.dur + ekor, sr = 44100, oc = new OfflineAudioContext(2, Math.ceil(sr * dur), sr);
  const vb = oc.createBuffer(1, sv.data.length, sr); vb.copyToChannel(sv.data, 0); const vs = oc.createBufferSource(); vs.buffer = vb; vs.connect(oc.destination); vs.start(0);
  const tmp = new AudioContext(), dek = async b => { try { return await tmp.decodeAudioData(await b.arrayBuffer()); } catch { return null; } };
  /* kalibrasi kecepatan bicara dari audio episode ini */
  const nKata = kataBlokSemua(e).length, nBlok = jumlahBlok(e.naskah), bersih = sv.dur - JEDA_BLOK * nBlok;
  if (o.kalibrasi && nKata > 30 && bersih > 10) { LAJU[e.no] = +(nKata / bersih).toFixed(3); await simpan.set(); }
  const ki = e.naskah.adegan.findIndex(a => a.kejut);
  for (const [i, a] of e.naskah.adegan.entries()) for (const s of [...new Set(((a.sfx || []).length ? a.sfx : a.punchline ? ['jreng'] : []).concat(a.kejut ? ['kejut'] : []))]) { const b = await dek(await sfx(s)); if (!b) continue; const src = oc.createBufferSource(), g = oc.createGain(); src.buffer = b; g.gain.value = SET.volSfx; src.connect(g).connect(oc.destination); src.start(m.waktu.adegan[i] + .05); }
  const mu = musikEpisode(e);
  if (mu) {
    const b = await dek(mu.blob);
    if (b) {
      const src = oc.createBufferSource(), g = oc.createGain(), v = SET.volMusik, naik = Math.min(.4, v * 2); src.buffer = b; src.loop = true;
      /* hening sebelum kejut: musik turun ke nol ±1,2 detik sebelumnya, kembali setelah hentakan */
      const gk = oc.createGain(); gk.gain.setValueAtTime(1, 0);
      if (ki > 0) { const tk = m.waktu.adegan[ki]; gk.gain.setValueAtTime(1, Math.max(0, tk - 1.5)); gk.gain.linearRampToValueAtTime(0, Math.max(.01, tk - 1.1)); gk.gain.setValueAtTime(0, tk + .9); gk.gain.linearRampToValueAtTime(1, tk + 1.6); }
      g.gain.setValueAtTime(v, 0); const regs = m.waktu.regs || [];
      for (let i = 1; i < regs.length; i++) { const a = regs[i - 1][1], z = regs[i][0]; if (z - a >= .7) { g.gain.setValueAtTime(v, a); g.gain.linearRampToValueAtTime(naik, a + .25); g.gain.setValueAtTime(naik, z - .25); g.gain.linearRampToValueAtTime(v, z); } }
      if (ekor >= 1.5) { g.gain.setValueAtTime(v, sv.dur); g.gain.linearRampToValueAtTime(naik, sv.dur + .3); g.gain.setValueAtTime(naik, dur - 1.1); g.gain.linearRampToValueAtTime(0, dur); }
      else if (o.musikSampaiAkhir) { g.gain.setValueAtTime(v, sv.dur); g.gain.linearRampToValueAtTime(naik, Math.min(dur - .1, sv.dur + .5)); g.gain.setValueAtTime(naik, Math.max(sv.dur + .5, dur - 2.5)); g.gain.linearRampToValueAtTime(0, dur); }
      else { g.gain.setValueAtTime(v, Math.max(0, dur - ekor - .3)); g.gain.linearRampToValueAtTime(0, dur); }
      src.connect(g).connect(gk).connect(oc.destination); src.start(0);
    }
  }
  tmp.close();
  const buf = await oc.startRendering();
  const bmp = {}; for (const [i, f] of Object.entries(m.img)) if (f) bmp[i] = await createImageBitmap(f);
  const bl = semuaBlok(e), kata = kataBlokSemua(e).map((k, i) => ({ ...k, s: m.waktu.kata[i]?.[0] ?? 0, e: m.waktu.kata[i]?.[1] ?? 0 }));
  const mulai = m.waktu.adegan, shot = e.naskah.adegan.map((a, i) => buatShot(a, i, kata, mulai[i], mulai[i + 1] ?? dur, daftarFokus(m.fokus[i])));
  const { hidup, peta, info: gerakInfo } = await siapkanGerak(m, bmp, e);
  return { buf, dur, suaraAkhir: sv.dur, mulai, bmp, shot, hidup, peta, gerakInfo, buka: kurvaMulut(sv.env), adegan: e.naskah.adegan, frasa: frasaDari(kata, bl), e, hook: e.naskah.hook_layar || e.hook || '', punch: e.naskah.adegan.findIndex(a => a.punchline), kejut: ki, musik: mu?.name || '' };
}
/* ✨ gerak hidup: analisis tiap gambar adegan (kedalaman + wajah, disimpan sekali) lalu buat penggeraknya */
async function siapkanGerak(m, bmp, e) {
  const hidup = {}, peta = {}, an = {}, info = { n: 0, ai: 0, wajah: 0, mati: !gerakNyala() };
  if (info.mati) return { hidup, peta, info };
  const idx = Object.keys(bmp).filter(i => bmp[i] && m.img[i]);
  for (const [n, i] of idx.entries()) {
    try {
      const pesan = t => msg(`${t} · adegan ${+i + 1} (${n + 1}/${idx.length})`); pesan('✨ Membaca kedalaman & wajah');
      const fk = daftarFokus(m.fokus[i]); an[i] = await GERAK.analisis(m.img[i], bmp[i], fk, pesan);
      hidup[i] = GERAK.penggerak(bmp[i], an[i], { seed: +i + 1, fokus: fk });
      info.n++; if (an[i].sumber === 'ai') info.ai++; if (an[i].wajah.length) info.wajah++;
    } catch (err) { console.warn('gerak adegan', i, err); }
  }
  /* mulut hanya pada pembicara: petakan tokoh → wajah per adegan */
  if (SET.mulut === 'pembicara' && e?.naskah) {
    const acuan = await acuanPemeran(); info.pemeran = { adegan: 0, lineup: 0, posisi: 0, sebagian: 0, diam: 0, acuan: Object.keys(acuan).length };
    for (const [n, i] of Object.keys(an).entries()) {
      const a = e.naskah.adegan[i]; if (!a || !pembicaraAdegan(a).length) continue;
      try {
        const h = await pemeranAdegan(e, m, +i, bmp[i], an[i], acuan, t => msg(`${t} · adegan ${+i + 1} (${n + 1}/${Object.keys(an).length})`));
        peta[i] = h.peta; info.pemeran.adegan++; info.pemeran[h.cara]++;
      } catch (err) { console.warn('pemeran adegan', i, err); info.pemeran.adegan++; info.pemeran.diam++; }
    }
  }
  info.gagal = GERAK.modelGagal(); msg('');
  return { hidup, peta, info };
}
/* ciri gambar line up semua tokoh (dihitung sekali, disimpan) */
async function acuanPemeran(pesan = msg) {
  const out = {};
  for (const id of Object.keys(PEMERAN).filter(id => KITAB.tokoh[id] && PEMERAN[id])) {
    try { const f = await GERAK.fiturAcuan(PEMERAN[id], t => pesan(`${t} · line up ${tokohNama(id)}`)); if (f?.length) out[id] = f; } catch (err) { console.warn('line up', id, err); }
  }
  return out;
}
/* siapa di wajah mana untuk satu adegan.
   Urutan: pilihan manual Bapak → dikenali dari line up (bila yakin) → cadangan posisi kiri–kanan (bila jumlahnya pas) → tidak dipetakan (mulut diam). */
async function pemeranAdegan(e, m, i, bmp, an, acuan, pesan = () => { }) {
  const a = e.naskah.adegan[i], W = an.wajah || [], bicara = pembicaraAdegan(a), wajah = W.map(() => null);
  const pusat = f => [(f.kotak[0] + f.kotak[2]) / 2, (f.kotak[1] + f.kotak[3]) / 2];
  /* 1. manual: titik pusat wajah yang Bapak pilih, dicocokkan ke wajah terdekat */
  for (const p of m.pemeran?.[i] || []) {
    let wi = -1, d = 1e9; W.forEach((f, k) => { const [x, y] = pusat(f), dd = (x - p.x) ** 2 + (y - p.y) ** 2; if (dd < d) { d = dd; wi = k; } });
    if (wi >= 0 && d < .01 && !wajah[wi]) wajah[wi] = { id: p.id, cara: 'manual' };
  }
  const dipakai = () => new Set(wajah.filter(x => x && x.id !== '-').map(x => x.id));
  /* 2. line up */
  let bebas = W.map((_, k) => k).filter(k => !wajah[k]);
  const kand = susunanAdegan(a).filter(id => acuan[id] && !dipakai().has(id));
  if (bebas.length && kand.length) {
    const fitur = await GERAK.fiturWajah(m.img[i], bmp, W, pesan);
    cocokPemeran(bebas.map(k => fitur[k]), acuan, kand).forEach((r, j) => { if (r?.yakin) wajah[bebas[j]] = { id: r.id, cara: 'lineup', skor: r.skor }; });
  }
  /* 3. posisi: tokoh manusia yang belum ketemu, kiri → kanan, hanya bila jumlah wajah sisa pas */
  bebas = W.map((_, k) => k).filter(k => !wajah[k]);
  const sisa = susunanAdegan(a).filter(id => !hewan(id) && !dipakai().has(id));
  if (bebas.length && bebas.length === sisa.length && sisa.some(id => bicara.includes(id))) {
    bebas.sort((p, q) => pusat(W[p])[0] - pusat(W[q])[0]).forEach((k, j) => wajah[k] = { id: sisa[j], cara: 'posisi' });
  }
  const peta = {}; wajah.forEach((x, k) => { if (x && bicara.includes(x.id) && peta[x.id] === undefined) peta[x.id] = k; });
  const ketemu = bicara.filter(id => peta[id] !== undefined), lewat = ketemu.map(id => wajah[peta[id]].cara);
  const cara = !ketemu.length ? 'diam' : ketemu.length < bicara.length ? 'sebagian' : lewat.includes('posisi') ? 'posisi' : 'lineup';
  return { peta, wajah, cara, bicara };
}
const teksPemeran = p => !p ? '' : !p.adegan ? '' : ` · mulut pembicara: ${p.lineup ? `${p.lineup} adegan dikenali` : ''}${p.posisi ? `${p.lineup ? ', ' : ''}${p.posisi} lewat posisi kiri–kanan` : ''}${p.sebagian ? `${p.lineup + p.posisi ? ', ' : ''}${p.sebagian} sebagian` : ''}${p.diam ? `${p.lineup + p.posisi + p.sebagian ? ', ' : ''}${p.diam} diam (tidak yakin)` : ''}${p.acuan ? '' : ' (line up pemeran belum diunggah)'}`;
const teksGerak = gi => !gi || gi.mati ? '' : `✨ Gerak hidup ${gi.n} adegan · kedalaman AI ${gi.ai}/${gi.n}${gi.ai < gi.n ? ' (sisanya perkiraan dari titik fokus)' : ''} · wajah ketemu di ${gi.wajah} adegan (kedip${SET.mulut === 'mati' ? '' : ' + mulut'})` + (gi.gagal?.dalam ? ' · ⚠ model kedalaman tidak bisa dimuat (cek internet)' : '') + (gi.gagal?.wajah ? ' · ⚠ pendeteksi wajah tidak bisa dimuat' : '') + teksPemeran(gi.pemeran) + (gi.pemeran && gi.gagal?.pemeran ? ' · ⚠ pengenal pemeran tidak bisa dimuat (dikenali dari warna saja)' : '');
const kataBlokSemua = e => semuaBlok(e).flatMap(b => kataBlok(b).map(w => ({ w, oleh: b.oleh, ai: b.ai, bl: b.idx })));
function frasaDari(kata, bl) {
  const out = []; let cur = null;
  kata.forEach((k, i) => {
    const baru = !cur || cur.bl !== k.bl || cur.kata.length >= 5 || cur.kata.map(x => x.w).join(' ').length > 26 || (/[.!?…,;:]$/.test(cur.kata[cur.kata.length - 1].w) && cur.kata.length >= 2);
    if (baru) { cur = { bl: k.bl, oleh: k.oleh, kata: [] }; out.push(cur); }
    cur.kata.push(k);
  });
  out.forEach((f, i) => { f.s = f.kata[0].s - .05; const nx = out[i + 1]; f.e = nx && nx.kata[0].s - f.kata[f.kata.length - 1].e < .8 ? nx.kata[0].s - .05 : f.kata[f.kata.length - 1].e + .35; });
  return out;
}
const cv = $('cv'), gUtama = cv.getContext('2d');
let g = gUtama; // diganti sementara saat menggambar ke kanvas lain (video panjang)
const halus = u => u * u * (3 - 2 * u);
/* shot otomatis: potong di akhir kalimat / pergantian blok, tiap shot 1,4–3,5 detik, framing berganti */
function buatShot(a, i, kata, s0, s1, F) {
  const kw = kata.filter(k => k.ai === i), cut = [];
  for (let n = 0; n < kw.length - 1; n++) if (/[.!?…]["')]*$/.test(kw[n].w) || kw[n + 1].bl !== kw[n].bl) cut.push((kw[n].e + kw[n + 1].s) / 2);
  const tt = [s0, ...cut.filter(c => c > s0 + .3 && c < s1 - .3), s1], seg = [];
  for (let n = 0; n < tt.length - 1; n++) { const x = tt[n], y = tt[n + 1], akhir = seg[seg.length - 1]; if (akhir && akhir[1] - akhir[0] < 1.4) akhir[1] = y; else seg.push([x, y]); }
  if (seg.length > 1 && seg[seg.length - 1][1] - seg[seg.length - 1][0] < 1.4) { const z = seg.pop(); seg[seg.length - 1][1] = z[1]; }
  const pecah = []; for (const [x, y] of seg) { const n = Math.max(1, Math.ceil((y - x) / 3.5)); for (let j = 0; j < n; j++) pecah.push([x + (y - x) * j / n, x + (y - x) * (j + 1) / n]); }
  const fokus = F.length ? F : [[.5, .42], [.5, .32]], pola = ['dekat', 'sedang', 'dekat', 'lebar'];
  return pecah.map(([x, y], n) => ({ a: x, b: y, jenis: n === 0 ? (a.kejut ? 'kejut' : a.punchline ? 'hentak' : 'awal') : pola[(n - 1) % pola.length], f: fokus[n === 0 ? 0 : (n - 1) % fokus.length], arah: n % 2 ? 1 : -1 }));
}
function gambarAdegan(i, t, alpha) {
  const a = R.adegan[i], b = R.bmp[i];
  g.save(); g.globalAlpha = alpha;
  if (!b) {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3E2D36'); gr.addColorStop(1, '#2A1D24'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = '#F3E6DA'; g.font = '56px "Lilita One"'; g.textAlign = 'center'; g.fillText(`Gambar adegan ${i + 1}`, W / 2, H * .4); g.font = '40px "Patrick Hand"'; g.fillText('belum diunggah', W / 2, H * .4 + 64); g.restore(); return;
  }
  const sh = R.shot[i], o = sh.find(x => t < x.b) || sh[sh.length - 1], u = Math.max(0, t - o.a), p = halus(clamp(u / Math.max(.5, o.b - o.a), 0, 1));
  const [fx, fy] = o.f, s0c = Math.max(W / b.width, H / b.height);
  let z = 1, cx = fx, cy = fy, dx = 0, dy = 0;
  if (o.jenis === 'awal') {
    const k = a.kamera;
    if (k === 'diam') z = 1 + .05 * p;
    else if (k === 'dorong') { z = 1 + .16 * p; cx = .5 + (fx - .5) * p; cy = .5 + (fy - .5) * p; }
    else if (k === 'tarik') { z = 1.16 - .16 * p; cx = fx + (.5 - fx) * p; cy = fy + (.5 - fy) * p; }
    else if (k === 'geser_kiri' || k === 'geser_kanan') { z = 1.18; const arah = k === 'geser_kiri' ? 1 : -1; cx = fx + arah * (.08 - .16 * p); }
    else if (k === 'guncang') { z = 1.1 + .04 * p; const q = u < .8 ? (.8 - u) / .8 : 0; dx = Math.sin(u * 55) * 22 * q; dy = Math.cos(u * 47) * 15 * q; }
  } else if (o.jenis === 'kejut') { const q = clamp(u / .09, 0, 1); z = u < .09 ? 1 + .55 * q : 1.55 - .2 * clamp((u - .09) / .9, 0, 1); const g2 = u < .6 ? (.6 - u) / .6 : 0; dx = Math.sin(u * 70) * 30 * g2; dy = Math.cos(u * 61) * 22 * g2; }
  else if (o.jenis === 'hentak') { const q = clamp(u / .3, 0, 1); z = 1.12 + .38 * (1 - (1 - q) ** 3) + .03 * p; const g2 = u < .45 ? (.45 - u) / .45 : 0; dx = Math.sin(u * 60) * 12 * g2; }
  else if (o.jenis === 'dekat') { z = 1.36 + .08 * p; cx = fx + o.arah * .012 * (p - .5); }
  else if (o.jenis === 'sedang') { z = 1.14 + .07 * p; cx = .5 + (fx - .5) * .6 + o.arah * .04 * (p - .5); cy = .5 + (fy - .5) * .6; }
  else { z = 1 + .06 * p; cx = .5; cy = .5 - .03 * p; }
  const S = s0c * z, vw = W / S, vh = H / S;
  let px = cx * b.width, py = cy * b.height;
  px = vw >= b.width ? b.width / 2 : clamp(px, vw / 2, b.width - vw / 2); py = vh >= b.height ? b.height / 2 : clamp(py, vh / 2, b.height - vh / 2);
  const hd = gerakNyala() ? R.hidup?.[i] : null;
  if (!hd) g.drawImage(b, W / 2 - px * S + dx, H / 2 - py * S + dy, b.width * S, b.height * S); /* gerak hidup mati: persis seperti sebelumnya */
  else {
    let src = b, sw = b.width, sh2 = b.height;
    const kuat = KEKUATAN[SET.gerak] ?? 1, lokal = t - R.mulai[i], panjang = (R.mulai[i + 1] ?? R.dur) - R.mulai[i];
    let buka = 0, wb;
    if (SET.mulut !== 'mati' && R.buka) {
      buka = R.buka[Math.floor(t * 100)] || 0;
      if (SET.mulut === 'tokoh' || SET.mulut === 'pembicara') { const f = R.frasa.find(x => t >= x.s && t < x.e); if (!f || f.oleh === nar()) buka = 0; else if (SET.mulut === 'pembicara') { wb = R.peta?.[i]?.[f.oleh]; if (wb === undefined) { buka = 0; wb = -1; } } }
    }
    const fr = hd.frame(lokal, lokal / Math.max(.5, panjang), buka, kuat, SET.kedip !== false, wb); if (fr) { src = fr.c; sw = fr.w; sh2 = fr.h; }
    g.drawImage(src, 0, 0, sw, sh2, W / 2 - px * S + dx, H / 2 - py * S + dy, b.width * S, b.height * S);
  }
  g.restore();
}
function teksTepi(t, x, y, ukuran, isi, tepi = '#2E1F28', lebar) { g.font = `${ukuran}px "Lilita One"`; g.lineJoin = 'round'; g.lineWidth = lebar ?? ukuran * .2; g.strokeStyle = tepi; g.strokeText(t, x, y); g.fillStyle = isi; g.fillText(t, x, y); }
function bungkus(teks, maks) { const out = []; let b = ''; for (const w of String(teks).split(/\s+/)) { const c = b ? b + ' ' + w : w; if (g.measureText(c).width > maks && b) { out.push(b); b = w; } else b = c; } if (b) out.push(b); return out; }
const SUB_POTRET = { cx: W / 2, y: H * .70, uk: 76, maks: W * .86, nama: 40 };
function subtitle(t, L = SUB_POTRET) {
  const f = R.frasa.find(x => t >= x.s && t < x.e); if (!f) return;
  const uk = L.uk, warna = KITAB.tokoh[f.oleh]?.warna || '#FFE066', spasi = uk * .29; g.font = `${uk}px "Lilita One"`; g.textBaseline = 'middle'; g.textAlign = 'left';
  const lebar = f.kata.map(k => g.measureText(k.w).width), maks = L.maks, baris = [[]]; let lb = 0;
  f.kata.forEach((k, i) => { if (lb + lebar[i] > maks && baris[baris.length - 1].length) { baris.push([]); lb = 0; } baris[baris.length - 1].push(i); lb += lebar[i] + spasi; });
  const y0 = L.y - (baris.length - 1) * uk * .58, cx = L.cx;
  if (f.oleh !== nar()) {
    const un = L.nama; g.save(); g.font = `${un}px "Lilita One"`; const nm = tokohNama(f.oleh), w = g.measureText(nm).width + un, yy = y0 - uk * .95;
    g.fillStyle = warna; g.strokeStyle = '#2E1F28'; g.lineWidth = un / 8; g.beginPath(); g.roundRect(cx - w / 2, yy - un * .75, w, un * 1.5, un * .75); g.fill(); g.stroke(); g.fillStyle = '#2E1F28'; g.textAlign = 'center'; g.fillText(nm, cx, yy + 2); g.restore();
  }
  baris.forEach((idx, r) => {
    const tot = idx.reduce((s, i) => s + lebar[i], 0) + spasi * (idx.length - 1); let x = cx - tot / 2; const y = y0 + r * uk * 1.16;
    idx.forEach(i => {
      const k = f.kata[i], aktif = t >= k.s && t < (f.kata[i + 1]?.s ?? k.e + .25), pop = aktif ? 1 + .1 * clamp(1 - (t - k.s) / .14, 0, 1) : 1;
      g.save(); g.translate(x + lebar[i] / 2, y); g.scale(pop, pop); g.textAlign = 'center';
      teksTepi(k.w, 0, 0, uk, aktif ? warna : '#FFFFFF', '#2E1F28', uk * .22); g.restore(); x += lebar[i] + spasi;
    });
  });
}
function watermark(skala, x, y, alpha) {
  const h = H * .042 * skala; g.save(); g.globalAlpha = alpha; g.textBaseline = 'middle'; g.textAlign = 'left';
  if (LOGO) { g.save(); g.beginPath(); g.arc(x + h / 2, y + h / 2, h / 2, 0, 7); g.clip(); g.drawImage(LOGO, x, y, h, h); g.restore(); g.lineWidth = 4 * skala; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x + h / 2, y + h / 2, h / 2, 0, 7); g.stroke(); }
  teksTepi(SET.akun, x + h * 1.18, y + h / 2, h * .62, '#fff', 'rgba(46,31,40,.85)', h * .14); g.restore();
}
const POS2 = [[.6, .42], [.06, .52], [.42, .3], [.56, .58], [.08, .36]];
/* o.ctx + o.q: gambar ke kanvas lain; o.R: bahan lain; o.polos: tanpa hook, label, subtitle, kartu akhir, watermark */
function gambar(t, o = {}) {
  if (o.ctx || o.R) { const lg = g, lR = R; g = o.ctx || g; R = o.R || R; try { return gambarIsi(t, o.q ?? +$('q').value, o.polos); } finally { g = lg; R = lR; } }
  if (!R) return;
  const q = +$('q').value; if (cv.width !== Math.round(W * q)) { cv.width = Math.round(W * q); cv.height = Math.round(H * q); }
  gambarIsi(t, q, false);
}
function gambarIsi(t, q, polos) {
  g.setTransform(q, 0, 0, q, 0, 0); g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  let i = 0; while (i < R.mulai.length - 1 && t >= R.mulai[i + 1]) i++;
  const u = t - R.mulai[i];
  if (i > 0 && u < .18) { gambarAdegan(i - 1, t, 1); gambarAdegan(i, t, halus(u / .18)); } else gambarAdegan(i, t, 1);
  if (i === R.punch && u < .25) { g.save(); g.globalAlpha = .85 * (1 - u / .25); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.restore(); }
  /* kejut: layar menggelap pelan sebelum hentakan, lalu kilat putih */
  if (R.kejut > 0 && i === R.kejut - 1) { const sisa = R.mulai[R.kejut] - t; if (sisa < 1.3) { g.save(); g.globalAlpha = .55 * clamp(1 - sisa / 1.3, 0, 1); g.fillStyle = '#05030a'; g.fillRect(0, 0, W, H); g.restore(); } }
  if (i === R.kejut && u < .2) { g.save(); g.globalAlpha = .95 * (1 - u / .2); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.restore(); }
  const gr = g.createLinearGradient(0, H * .52, 0, H); gr.addColorStop(0, 'rgba(20,12,18,0)'); gr.addColorStop(1, 'rgba(20,12,18,.5)'); g.fillStyle = gr; g.fillRect(0, H * .52, W, H * .48);
  // hook di 2 detik pertama + label seri
  if (!polos && R.hook && t < 2.4) {
    const a = clamp((2.4 - t) / .35, 0, 1); g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(20,12,18,.16)'; g.fillRect(0, 0, W, H);
    g.font = '104px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; const br = bungkus(R.hook, W - 140);
    br.forEach((b, n) => teksTepi(b, W / 2, H * .36 + (n - (br.length - 1) / 2) * 120, 104, '#FFE066', '#2E1F28', 22)); g.restore();
  }
  if (!polos && t > .2 && t < 3.4) {
    const a = clamp(Math.min((t - .2) / .25, (3.4 - t) / .25), 0, 1), lab = `${SR.nama} · ${kode(R.e)}`; g.save(); g.globalAlpha = a; g.font = '40px "Lilita One"'; const w = g.measureText(lab).width + 50;
    g.fillStyle = '#FFE066'; g.strokeStyle = '#2E1F28'; g.lineWidth = 5; g.beginPath(); g.roundRect(W / 2 - w / 2, H * .16, w, 70, 35); g.fill(); g.stroke(); g.fillStyle = '#2E1F28'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(lab, W / 2, H * .16 + 37); g.restore();
  }
  const tl = R.adegan[i].teks_layar;
  if (tl && u < 1.15 && !(!polos && i === 0 && R.hook && t < 2.4)) {
    const pop = 1 + .55 * clamp(1 - u / .16, 0, 1), a = clamp((1.15 - u) / .2, 0, 1); g.save(); g.globalAlpha = a; g.translate(W / 2, H * .3); g.rotate(-.08); g.scale(pop, pop); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '150px "Lilita One"'; let uk = 150; while (g.measureText(tl).width > W * .85 && uk > 70) { uk -= 10; g.font = uk + 'px "Lilita One"'; }
    teksTepi(tl, 10, 10, uk, '#E0405A', '#E0405A', uk * .22); teksTepi(tl, 0, 0, uk, '#FFFFFF', '#2E1F28', uk * .2); g.restore();
  }
  if (polos) { g.globalAlpha = 1; return; }
  /* v1.3: tulisan SUBSCRIBE di 3 detik terakhir sebelum kartu Bersambung (Cerita Pak RT) */
  if (!NOVEL && SET.ctaSub !== false && t > R.suaraAkhir - 3 && t <= R.suaraAkhir) {
    const u2 = t - (R.suaraAkhir - 3), a = clamp(Math.min(u2 / .25, (R.suaraAkhir - t) / .2 + .3), 0, 1), pop = 1 + .25 * clamp(1 - u2 / .2, 0, 1) + .04 * Math.sin(u2 * 9);
    g.save(); g.globalAlpha = a; g.translate(W / 2, H * .15); g.scale(pop, pop); g.font = '64px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lab = '🔔 SUBSCRIBE', w = g.measureText(lab).width + 90;
    g.fillStyle = '#E0405A'; g.strokeStyle = '#FFFFFF'; g.lineWidth = 8; g.beginPath(); g.roundRect(-w / 2, -56, w, 112, 56); g.fill(); g.stroke();
    g.fillStyle = '#FFFFFF'; g.fillText(lab, 0, 4);
    teksTepi('biar nggak ketinggalan episode berikutnya', 0, 112, 40, '#FFFFFF', '#2E1F28', 10); g.restore();
  }
  subtitle(t);
  if (t > R.suaraAkhir) {
    const a = clamp((t - R.suaraAkhir) / .4, 0, 1); g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(20,12,18,.55)'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (NOVEL) { teksTepi('Bersambung… 📖', W / 2, H * .42, 104, '#FFE066', '#2E1F28', 22); teksTepi('Baca lanjutannya di', W / 2, H * .5, 52, '#FFFFFF', '#2E1F28', 12); teksTepi(ajakanBaca().replace(' dan ', ' · '), W / 2, H * .545, 52, '#FFE066', '#2E1F28', 12); teksTepi('link di profil 👆', W / 2, H * .59, 46, '#FFFFFF', '#2E1F28', 11); }
    else { teksTepi('Bersambung… 🐾', W / 2, H * .44, 110, '#FFE066', '#2E1F28', 22); teksTepi(SET.ctaSub !== false ? 'Subscribe biar nggak ketinggalan 🔔' : 'Ikuti Pak RT biar nggak ketinggalan 🔔', W / 2, H * .52, 50, '#FFFFFF', '#2E1F28', 12); }
    g.restore();
  }
  watermark(1, W * .05, H * .085, .9);
  if (SET.wm2 && t < R.suaraAkhir) { const [px, py] = POS2[i % POS2.length]; watermark(.72, W * px, H * py, .26); }
  g.globalAlpha = 1;
}
function durasiInfo() {
  const d = $('durasi'); if (!R) { d.textContent = ''; return; }
  const md = MODE[R.e.durasi || 'panjang'], n = R.shot.reduce((x, s) => x + s.length, 0);
  d.className = 'durasi ' + (R.dur > MAKS_DTK ? 'merah' : R.dur < md.dtk[0] ? 'kuning' : 'hijau');
  d.textContent = `Durasi ${R.dur.toFixed(1)} detik · ${R.adegan.length} adegan · ${n} shot (±${(R.dur / n).toFixed(1)} dtk/shot) · musik: ${R.musik || 'tanpa'}` + (R.dur > BATAS_SHORTS ? ' · melebihi batas Shorts 3 menit!' : R.dur > MAKS_DTK ? ` · di atas batas ${MAKS_DTK} detik` : R.dur < md.dtk[0] ? ` · di bawah target ${md.nama}` : ' · pas');
}

/* pratinjau */
let main = null;
const seek = t => { $('time').value = t; $('tv').textContent = t.toFixed(1) + ' s'; gambar(t); };
const berhenti = () => { if (main) { main.src.stop(); main.ac.close(); main = null; } $('play').textContent = '▶ Putar'; };
$('btnSiapkan').onclick = async () => { try { berhenti(); await siapkan(); } catch (err) { console.error(err); msg(err.message || String(err)); } };
$('play').onclick = async () => {
  if (main) return berhenti();
  if (!R) { try { await siapkan(); } catch (err) { return msg(err.message || String(err)); } }
  const ac = new AudioContext(), src = ac.createBufferSource(), dari = +$('time').value >= R.dur - .1 ? 0 : +$('time').value; src.buffer = R.buf; src.connect(ac.destination); src.start(0, dari);
  const t0 = ac.currentTime - dari; main = { ac, src }; $('play').textContent = '⏸ Berhenti'; src.onended = () => berhenti();
  const step = () => { if (!main) return; const t = ac.currentTime - t0; seek(Math.min(t, R.dur)); requestAnimationFrame(step); }; step();
};
$('time').oninput = e => { if (R) seek(+e.target.value); };
$('q').onchange = () => { if (R) gambar(+$('time').value); };

/* ekspor */
function unduh(blob, name) { const a = el('a', { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); }
$('btnSampul').onclick = async () => { if (!R) try { await siapkan(); } catch (err) { return msg(err.message); } gambar(.9); unduh(await new Promise(r => cv.toBlob(r, 'image/png')), `sampul_${kode(R.e)}.png`); seek(+$('time').value); };
$('btnEkspor').onclick = async () => {
  berhenti();
  try { if (!R) await siapkan(); } catch (err) { return msg(err.message || String(err)); }
  if (R.dur > MAKS_DTK && !confirm(`Durasi ${R.dur.toFixed(0)} detik melebihi batas ${MAKS_DTK} detik${R.dur > BATAS_SHORTS ? ' dan batas Shorts 3 menit' : ''}. Tetap ekspor?`)) return;
  const kosong = R.adegan.map((_, i) => i).filter(i => !R.bmp[i]); if (kosong.length && !confirm(`Gambar adegan ${kosong.map(i => i + 1).join(', ')} belum diunggah. Tetap ekspor?`)) return;
  document.body.inert = true;
  try {
    const fps = 30; gambar(0); const Wc = cv.width, Hc = cv.height, audio = R.buf;
    let vcfg = null; if (window.VideoEncoder && window.Mp4Muxer) for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028', 'avc1.640032']) { try { const c = { codec, width: Wc, height: Hc, bitrate: Wc >= 1000 ? 8e6 : 5e6, framerate: fps }; if ((await VideoEncoder.isConfigSupported(c)).supported) { vcfg = c; break; } } catch { } }
    let acfg = null; if (vcfg && window.AudioEncoder) { try { const c = { codec: 'mp4a.40.2', sampleRate: 44100, numberOfChannels: 2, bitrate: 160000 }; if ((await AudioEncoder.isConfigSupported(c)).supported) acfg = c; } catch { } }
    let blob, ext = 'mp4';
    if (vcfg && acfg) {
      const mux = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: Wc, height: Hc, frameRate: fps }, audio: { codec: 'aac', numberOfChannels: 2, sampleRate: 44100 }, fastStart: 'in-memory' });
      let galat = null; const ve = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: e => galat = e }); ve.configure({ ...vcfg, avc: { format: 'avc' } });
      const ae = new AudioEncoder({ output: (c, m) => mux.addAudioChunk(c, m), error: e => galat = e }); ae.configure(acfg);
      const L = audio.getChannelData(0), Rr = audio.getChannelData(1), N = 1024;
      for (let i = 0; i < audio.length; i += N) { const n = Math.min(N, audio.length - i), data = new Float32Array(n * 2); data.set(L.subarray(i, i + n), 0); data.set(Rr.subarray(i, i + n), n); const ad = new AudioData({ format: 'f32-planar', sampleRate: 44100, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / 44100 * 1e6), data }); ae.encode(ad); ad.close(); }
      const total = Math.round(R.dur * fps);
      for (let f = 0; f < total; f++) {
        if (galat) throw galat; gambar(f / fps); const vf = new VideoFrame(cv, { timestamp: Math.round(f * 1e6 / fps), duration: Math.round(1e6 / fps) }); ve.encode(vf, { keyFrame: f % 60 === 0 }); vf.close();
        if (f % 15 === 0) { msg(`Merender ${Math.round(f / total * 100)}%`); if (ve.encodeQueueSize > 10) await new Promise(r => setTimeout(r, 20)); else await new Promise(r => setTimeout(r, 0)); }
      }
      await ve.flush(); await ae.flush(); mux.finalize(); blob = new Blob([mux.target.buffer], { type: 'video/mp4' });
    } else {
      msg('Browser ini tidak mendukung ekspor cepat; merekam waktu nyata…');
      const ac = new AudioContext(), dest = ac.createMediaStreamDestination(), src = ac.createBufferSource(); src.buffer = audio; src.connect(dest);
      const stream = new MediaStream([...cv.captureStream(fps).getVideoTracks(), ...dest.stream.getAudioTracks()]);
      const tipe = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) || '';
      const rec = new MediaRecorder(stream, { mimeType: tipe, videoBitsPerSecond: 8e6 }), pot = []; rec.ondataavailable = e => e.data.size && pot.push(e.data); const henti = new Promise(r => rec.onstop = r);
      rec.start(); src.start(); const t0 = performance.now();
      await new Promise(res => { const step = () => { const t = (performance.now() - t0) / 1000; if (t >= R.dur) return res(); gambar(t); msg(`Merekam ${Math.round(t / R.dur * 100)}%`); requestAnimationFrame(step); }; step(); });
      rec.stop(); await henti; ac.close(); ext = tipe.includes('mp4') ? 'mp4' : 'webm'; blob = new Blob(pot, { type: tipe || 'video/webm' });
    }
    unduh(blob, `${slug(SR.nama).replace(/_/g, '-')}_${kode(R.e)}_${slug(R.e.judul).slice(0, 30)}.${ext}`);
    await naikStatus(R.e, 'diekspor'); msg(ext === 'mp4' ? 'MP4 selesai ✓' : 'Selesai (WebM). Pakai Chrome/Edge untuk MP4.');
  } catch (err) { console.error(err); msg('Ekspor gagal: ' + (err.message || err)); }
  finally { document.body.inert = false; seek(+$('time').value || 0); }
};

/* ======================= Paket unggah ======================= */
function paketUI() {
  const e = ep(), w = $('paketIsi'); w.textContent = '';
  if (!e?.naskah) { w.innerHTML = '<p class="ket">Selesaikan naskah dan rakit video dulu.</p>'; return; }
  const m = KITAB.musim.find(x => x.no === e.musim) || musimAktif(), lalu = EPS.filter(x => x.musim === e.musim && x.eps === e.eps - 1)[0];
  if (NOVEL) return paketNovelUI(e, m, lalu, w);
  const tag = ['#CeritaPakRT', '#KosTanggalTua', '#shorts', '#komedi', '#' + e.genre, '#animasi', '#kartunindonesia'].concat((e.naskah.tag || []).map(t => '#' + String(t).replace(/^#/, '').replace(/\s+/g, ''))).filter((x, i, a) => x.length > 1 && a.indexOf(x) === i).slice(0, 12);
  const teks = {
    'Judul': `${e.judul} | Cerita Pak RT ${kode(e)} #shorts`.slice(0, 100),
    'Deskripsi': `${e.naskah.deskripsi || e.ringkasan || ''}\n\n🐾 Cerita Pak RT ${m.judul ? '· ' + m.judul + ' ' : ''}Episode ${e.eps}${lalu ? `\n⬅️ Episode sebelumnya: "${lalu.judul}" (ketuk tautan video di atas judul)` : ''}\nEpisode baru rutin tiap minggu. Ikuti biar nggak ketinggalan!\n\n🛍️ Komik, worksheet, dan permainan dari dunia Kos Tanggal Tua: link di profil (${SET.lynk})\n\n${tag.join(' ')}`,
    'Komentar sematan': `Menurut kalian, apa yang terjadi di episode berikutnya? 👀 Tulis tebakanmu!`,
    'Tagar': tag.join(' ')
  };
  Object.entries(teks).forEach(([k, v]) => { const d = el('div', { className: 'kartu' }, w), h = el('div', { className: 'bar' }, d); el('b', { textContent: k }, h); const ta = el('textarea', { rows: k === 'Deskripsi' ? 9 : 2, value: v }, d); btn('📋 Salin', () => salin(ta.value), h, 'kecil'); });
  const d = el('div', { className: 'kartu' }, w); el('b', { textContent: '✅ Daftar periksa unggah' }, d);
  el('ul', {
    innerHTML: `<li>Penonton: <b>Tidak, ini tidak dibuat untuk anak-anak</b> (sasaran keluarga & dewasa muda).</li>
    <li>Masukkan ke playlist <b>"Cerita Pak RT · ${esc(m.judul || 'Musim ' + m.no)}"</b> (urutkan dari episode 1).</li>
    ${lalu ? `<li>Di YouTube Studio versi <b>desktop</b> → Detail video → <b>Related video</b> → pilih episode sebelumnya "<b>${esc(lalu.judul)}</b>". Lalu buka episode sebelumnya dan pasang related video ke episode ini juga.</li>` : '<li>Episode pertama musim: pasang related video ke episode berikutnya setelah tayang.</li>'}
    <li>Tautan di deskripsi/komentar Shorts tidak bisa diklik; pastikan tautan lynk ada di <b>profil kanal</b>.</li>
    <li>Sampul: unduh dari tab 🎞️ Rakit (bingkai hook).</li>
    <li>Musik dari YouTube Audio Library aman dipakai; jika suatu saat memakai musik lain, video di atas 1 menit dengan klaim Content ID bisa diblokir.</li>`
  }, d);
  const b = el('div', { className: 'bar' }, d);
  btn(e.status === 'terbit' ? `✓ Terbit ${e.terbit || ''}` : 'Tandai sudah terbit', async () => { e.status = 'terbit'; e.terbit = tgl(); await simpan.eps(); epBar(); paketUI(); }, b, 'utama');
}

function paketNovelUI(e, m, lalu, w) {
  const n = KITAB.novel || { tautan: {} }, tagSeri = '#' + slug(SR.nama).replace(/_/g, '');
  const tag = [tagSeri, '#novel', '#ceritabersambung', '#shorts', '#' + e.genre, '#novelindonesia', '#byLia'].concat((e.naskah.tag || []).map(t => '#' + String(t).replace(/^#/, '').replace(/\s+/g, ''))).filter((x, i, a) => x.length > 1 && a.indexOf(x) === i).slice(0, 12);
  const baca = [n.tautan.karyakarsa && `📖 KaryaKarsa: ${n.tautan.karyakarsa}`, n.tautan.gpb && `📚 Google Play Books: ${n.tautan.gpb}`].filter(Boolean).join('\n');
  const teks = {
    'Judul': `${e.judul} | ${SR.nama} ${kode(e)} #shorts`.slice(0, 100),
    'Deskripsi': `${e.naskah.deskripsi || e.ringkasan || ''}\n\n📖 Adaptasi novel "${n.judul || SR.nama}" karya ${n.penulis || 'byLia'} · ${m.judul || 'Musim ' + m.no} episode ${e.eps}${lalu ? `\n⬅️ Episode sebelumnya: "${lalu.judul}"` : ''}\nLanjutan ceritanya bisa dibaca di ${ajakanBaca()}:\n${baca || '(isi tautan di 📖 Kitab seri → Sumber novel)'}\n\n${tag.join(' ')}`,
    'Komentar sematan': `Menurut kalian, apa yang terjadi selanjutnya? 👀 Lanjutannya sudah bisa dibaca, link di profil.`,
    'Tagar': tag.join(' ')
  };
  Object.entries(teks).forEach(([k, v]) => { const d = el('div', { className: 'kartu' }, w), h = el('div', { className: 'bar' }, d); el('b', { textContent: k }, h); const ta = el('textarea', { rows: k === 'Deskripsi' ? 9 : 2, value: v }, d); btn('📋 Salin', () => salin(ta.value), h, 'kecil'); });
  const d = el('div', { className: 'kartu' }, w); el('b', { textContent: '✅ Daftar periksa unggah' }, d);
  el('ul', {
    innerHTML: `<li>Penonton: <b>Tidak, ini tidak dibuat untuk anak-anak</b>.</li>
    <li>Masukkan ke playlist <b>"${esc(SR.nama)} · ${esc(m.judul || 'Musim ' + m.no)}"</b> (urutkan dari episode 1), terpisah dari playlist Cerita Pak RT.</li>
    ${lalu ? `<li>YouTube Studio desktop → Detail video → <b>Related video</b> → episode sebelumnya "<b>${esc(lalu.judul)}</b>".</li>` : ''}
    <li>Tautan di deskripsi Shorts tidak bisa diklik; pastikan tautan KaryaKarsa / Google Play Books ada di profil kanal atau lynk.</li>
    <li>Periksa sekali lagi: tidak ada bocoran akhir cerita di judul, deskripsi, atau komentar.</li>`
  }, d);
  const b = el('div', { className: 'bar' }, d);
  btn(e.status === 'terbit' ? `✓ Terbit ${e.terbit || ''}` : 'Tandai sudah terbit', async () => { e.status = 'terbit'; e.terbit = tgl(); await simpan.eps(); epBar(); paketUI(); }, b, 'utama');
}

/* ======================= 📈 Hasil nyata (v1.3) =======================
   e.hasil = { tayang, jam48, ditonton, apv, subs, catatan }. e.editor = nilai editor kejam (dari naskah, atau nilai ulang sesudah tayang).
   Tabel membandingkan nilai editor dengan angka YouTube; korelasi per kriteria menunjukkan kriteria mana yang benar-benar menentukan. */
const KR = () => Object.keys(kriteria(NOVEL));
const bobotKr = k => { const v = +SET.bobotEditor?.[k]; return Number.isFinite(v) && v >= 0 ? v : 1; };
const skorTimbang = ed => { if (!ed?.kriteria) return null; let a = 0, b = 0; KR().forEach(k => { const v = +ed.kriteria[k]; if (Number.isFinite(v)) { a += v * bobotKr(k); b += bobotKr(k); } }); return b ? Math.round(a / b * 10) / 10 : null; };
const fmt = (v, akhir = '') => v === null || v === undefined || v === '' ? '–' : (typeof v === 'number' ? v.toLocaleString('id-ID') : esc(v)) + akhir;
function hasilUI() {
  const w = $('hasilIsi'); w.textContent = ''; const e = ep();
  /* 1. angka 48 jam untuk episode terpilih */
  if (e) {
    const k = el('div', { className: 'kartu' }, w), h = e.hasil || {};
    el('h4', { textContent: `${kode(e)} · ${e.judul}` }, k);
    el('p', { className: 'ket', innerHTML: 'Buka <b>YouTube Studio → Konten → Shorts</b> → pilih video → <b>Analytics</b>, 48 jam setelah tayang. <b>% ditonton</b> = kartu "Ditonton vs. digeser" (bagian yang tidak langsung menggeser). <b>Rata-rata % dilihat</b> boleh di atas 100% bila ditonton ulang.' }, k);
    const g2 = el('div', { className: 'grid2' }, k), isian = {};
    [['tayang', 'Tanggal tayang', 'date', h.tayang || e.terbit || ''], ['jam48', 'Penayangan 48 jam', 'text', h.jam48 ?? ''], ['ditonton', '% ditonton (vs. digeser)', 'text', h.ditonton ?? ''], ['apv', 'Rata-rata % dilihat', 'text', h.apv ?? ''], ['subs', 'Subscriber didapat (48 jam)', 'text', h.subs ?? '']].forEach(([id, lab, type, v]) => { const l = el('label', { className: 'blok', textContent: lab }, g2); isian[id] = el('input', { type, value: v, inputMode: type === 'text' ? 'decimal' : undefined }, l); });
    const lc = el('label', { className: 'blok', textContent: 'Catatan (mis. pakai iklan, view dibeli, jam unggah)' }, k); isian.catatan = el('input', { value: h.catatan || '' }, lc);
    const b = el('div', { className: 'bar' }, k), info = el('span', { className: 'ket' });
    btn('Simpan angka', async () => {
      const baru = { tayang: isian.tayang.value, jam48: angka(isian.jam48.value), ditonton: angka(isian.ditonton.value), apv: angka(isian.apv.value), subs: angka(isian.subs.value), catatan: isian.catatan.value.trim(), diisi: tgl() };
      const salah = ['jam48', 'ditonton', 'apv', 'subs'].filter(x => isian[x].value.trim() && baru[x] === null);
      if (salah.length) { info.innerHTML = '<span class="err">Isi hanya angka (boleh pakai koma atau %).</span>'; return; }
      e.hasil = baru; await simpan.eps(); hasilUI(); msg('Angka tersimpan ✓');
    }, b, 'utama'); b.append(info);
    /* 2. nilai editor episode ini, atau nilai ulang untuk episode lama */
    const ke = el('div', { className: 'kartu' }, w); el('h4', { textContent: '🔪 Nilai editor kejam episode ini' }, ke);
    if (e.editor) el('p', { innerHTML: `${teksEditor(e.editor)}${e.editor.sumber === 'nilai_ulang' ? ' <span class="ket">(nilai ulang sesudah tayang)</span>' : ''}` }, ke);
    if (e.editor?.titik_rawan?.length) el('p', { className: 'ket', textContent: 'Titik rawan: ' + e.editor.titik_rawan.join(' · ') }, ke);
    if (!e.naskah) el('p', { className: 'ket', textContent: 'Episode ini belum punya naskah.' }, ke);
    else if (!e.editor || e.editor.sumber === 'nilai_ulang') {
      el('p', { className: 'ket', textContent: e.editor ? 'Bisa dinilai ulang bila perlu.' : 'Naskah ini dibuat sebelum ada editor kejam. Nilai ulang apa adanya (AI tidak menulis ulang), supaya episode lama ikut dibandingkan dengan angka YouTube.' }, ke);
      const bb = el('div', { className: 'bar' }, ke), inf = el('span', { className: 'ket' });
      btn('📋 Salin prompt nilai ulang', () => salin(promptNilaiUlang({ e, kodeEp: kode(e), novel: NOVEL, narator: tokohNama(nar()), laju: laju(), seri: SR.nama }), inf), bb, e.editor ? '' : 'utama'); bb.append(inf);
      const ta = el('textarea', { rows: 3, placeholder: 'Tempel jawaban AI (blok kode JSON berisi "penilaian")' }, ke), hs = el('div', {}, ke);
      btn('Simpan nilai', async () => {
        let d; try { d = jsonDari(ta.value); } catch { hs.innerHTML = '<p class="err">Jawaban bukan JSON yang valid.</p>'; return; }
        const r = periksaPenilaian(d.penilaian || d, e.naskah.adegan.length, { novel: NOVEL, wajib: false });
        if (r.err.length) { hs.innerHTML = `<p class="err">${r.err.map(esc).join('<br>')}</p>`; return; }
        e.editor = { ...r.hasil, tanggal: tgl(), sumber: 'nilai_ulang' }; await simpan.eps(); hasilUI(); msg('Nilai editor tersimpan ✓');
      }, el('div', { className: 'bar' }, ke));
    }
  } else el('p', { className: 'ket', textContent: 'Belum ada episode.' }, w);
  /* 3. tabel semua episode seri ini */
  const kt = el('div', { className: 'kartu' }, w); el('h4', { textContent: '📊 Nilai editor vs angka YouTube' }, kt);
  const ab = el('div', { className: 'bar' }, kt);
  const ik = el('input', { type: 'number', value: SET.ambangKuat, style: 'width:80px' }, el('label', { textContent: 'Kuat bila penayangan 48 jam ≥ ' }, ab));
  const il = el('input', { type: 'number', value: SET.ambangLemah, style: 'width:80px' }, el('label', { textContent: ' Lemah bila < ' }, ab));
  ik.onchange = il.onchange = async () => { SET.ambangKuat = +ik.value || 750; SET.ambangLemah = +il.value || 300; await simpan.set(); hasilUI(); };
  const urut = [...EPS].sort((a, b) => a.musim - b.musim || a.eps - b.eps);
  if (!urut.length) { el('p', { className: 'ket', textContent: 'Belum ada episode.' }, kt); return; }
  const kelasTayang = v => v === null || v === undefined ? '' : v >= SET.ambangKuat ? 'b' : v < SET.ambangLemah ? 'r' : 's';
  const tb = el('div', { style: 'overflow-x:auto' }, kt), t = el('table', { className: 'hasil' }, tb);
  t.innerHTML = `<tr><th class="kiri">Episode</th><th>Editor rata</th><th>Tertimbang</th>${KR().map(k => `<th>${esc(LABEL_KRITERIA[k])}</th>`).join('')}<th>Tayang 48 j</th><th>% ditonton</th><th>Rata % dilihat</th><th>Subs</th></tr>`;
  urut.forEach(x => {
    const ed = x.editor, h = x.hasil || {}, tr = el('tr', { className: x.no === pilih ? 'pilih' : '' }, t);
    tr.innerHTML = `<td class="kiri">${esc(kode(x))} · ${esc(String(x.judul || '').slice(0, 34))}${ed?.sumber === 'nilai_ulang' ? ' <span class="ket" title="nilai ulang sesudah tayang">*</span>' : ''}${h.catatan ? ` <span class="ket" title="${esc(h.catatan)}">📝</span>` : ''}</td><td>${ed ? kotakSkor(ed.rata) : '–'}</td><td>${ed ? fmt(skorTimbang(ed)) : '–'}</td>${KR().map(k => `<td>${ed ? kotakSkor(ed.kriteria[k]) : '–'}</td>`).join('')}<td>${h.jam48 !== null && h.jam48 !== undefined ? `<span class="skor ${kelasTayang(h.jam48)}">${fmt(h.jam48)}</span>` : '–'}</td><td>${fmt(h.ditonton, h.ditonton != null ? '%' : '')}</td><td>${fmt(h.apv, h.apv != null ? '%' : '')}</td><td>${fmt(h.subs)}</td>`;
    tr.onclick = () => { pilih = x.no; R = null; epBar(); hasilUI(); };
  });
  el('p', { className: 'ket', textContent: '* = dinilai ulang sesudah tayang. 📝 = ada catatan (arahkan kursor). Klik baris untuk membuka episodenya. Episode yang memakai iklan atau view dibeli sebaiknya diberi catatan dan dibaca terpisah.' }, kt);
  /* 4. korelasi dan bobot */
  const kk = el('div', { className: 'kartu' }, w); el('h4', { textContent: '🎯 Kriteria mana yang paling menentukan?' }, kk);
  const pasang = urut.filter(x => x.editor?.kriteria && x.hasil && (x.hasil.jam48 != null || x.hasil.ditonton != null));
  el('p', { className: 'ket', textContent: `Korelasi (r) antara nilai tiap kriteria dan angka YouTube, dari ${pasang.length} episode yang punya keduanya. r mendekati 1 = makin tinggi nilainya, makin bagus angkanya. Mulai bermakna setelah sekitar 6 episode; di bawah itu baca sebagai petunjuk saja. Bobot hanya dipakai untuk kolom "Tertimbang"; batas minimal ${SKOR_MIN} per kriteria tetap berlaku.` }, kk);
  const label = r => !r ? '<span class="ket">data kurang</span>' : `${r.r.toFixed(2).replace('.', ',')} <span class="ket">(${r.n} ep${Math.abs(r.r) >= .5 ? ', kuat' : Math.abs(r.r) >= .3 ? ', sedang' : ', lemah'})</span>`;
  const t2 = el('table', { className: 'hasil' }, el('div', { style: 'overflow-x:auto' }, kk));
  t2.innerHTML = '<tr><th class="kiri">Kriteria</th><th>r vs tayang 48 j</th><th>r vs % ditonton</th><th>r vs rata % dilihat</th><th>Bobot</th></tr>';
  const kol = f => pasang.map(f);
  [...KR().map(k => [k, LABEL_KRITERIA[k], x => +x.editor.kriteria[k]]), ['_timbang', 'Skor tertimbang', x => skorTimbang(x.editor)], ['_adegan', 'Nilai adegan terendah', x => x.editor.adeganMin || null]].forEach(([k, nama, f]) => {
    const tr = el('tr', { style: 'cursor:default' }, t2), xs = kol(f);
    tr.innerHTML = `<td class="kiri">${esc(nama)}</td><td>${label(korelasi(xs, kol(x => x.hasil.jam48 ?? NaN)))}</td><td>${label(korelasi(xs, kol(x => x.hasil.ditonton ?? NaN)))}</td><td>${label(korelasi(xs, kol(x => x.hasil.apv ?? NaN)))}</td><td></td>`;
    if (k.startsWith('_')) return;
    const inp = el('input', { type: 'number', min: 0, max: 5, step: .5, value: bobotKr(k), style: 'width:64px' }, tr.lastChild);
    inp.onchange = async () => { SET.bobotEditor = { ...(SET.bobotEditor || {}), [k]: clamp(+inp.value || 0, 0, 5) }; await simpan.set(); hasilUI(); };
  });
}

/* ======================= Pengaturan ======================= */
function aturUI() {
  $('setAkun').value = SET.akun; $('setLynk').value = SET.lynk; $('setWm2').checked = SET.wm2; $('setProduk').value = SET.produk; $('setVol').value = SET.volMusik; $('setVolSfx').value = SET.volSfx; $('setGerakAktif').checked = gerakNyala(); tandaiGerak(); $('setGerak').value = SET.gerak; $('setMulut').value = SET.mulut; $('setKedip').checked = SET.kedip !== false; $('setCtaSub').checked = SET.ctaSub !== false;
  $('logoPrev').src = A.logo ? URL.createObjectURL(A.logo) : (potretPakRT?.src || '');
  const m = $('musikDaftar'); m.textContent = ''; const e = ep();
  el('p', { className: 'ket', innerHTML: `Unggah banyak lagu sekaligus. ▶ untuk mendengar, ■ untuk berhenti. <b>Pilih</b> = dipakai untuk episode yang sedang dibuka${e ? ` (${kode(e)})` : ''} dan langsung terlihat di tab 🎞️ Rakit. <b>Jadikan bawaan</b> = dipakai episode yang belum memilih musik.` }, m);
  A.music.forEach(x => {
    const r = el('div', { className: 'bar' }, m), bawaan = x.id === SET.musikId, dipakai = e && e.musik === x.id;
    btn('▶', () => putarMusik(x), r, 'kecil').dataset.musik = x.id;
    el('span', { innerHTML: `${esc(x.name)}${bawaan ? ' <span class="chip">bawaan</span>' : ''}${dipakai ? ` <span class="chip">dipakai ${esc(kode(e))}</span>` : ''}` }, r);
    if (e) btn(dipakai ? '✓ Terpilih' : 'Pilih', async () => { e.musik = x.id; await simpan.eps(); R = null; aturUI(); msg(`Musik "${x.name}" dipakai untuk ${kode(e)} ✓`); }, r, dipakai ? 'kecil' : 'kecil utama');
    if (!bawaan) btn('Jadikan bawaan', async () => { SET.musikId = x.id; await simpan.set(); R = null; aturUI(); }, r, 'kecil');
    btn('✕', async () => { if (!confirm('Hapus musik ' + x.name + '?')) return; if (putar?.id === x.id) hentiMusik(); A.music = A.music.filter(y => y !== x); if (SET.musikId === x.id) SET.musikId = A.music[0]?.id || ''; await simpan.aset(); await simpan.set(); R = null; aturUI(); }, r, 'kecil');
  });
  if (e && e.musik) btn(e.musik === 'tanpa' ? `${kode(e)}: tanpa musik · kembalikan ke bawaan` : `${kode(e)}: kembalikan ke musik bawaan`, async () => { e.musik = ''; await simpan.eps(); R = null; aturUI(); }, el('div', { className: 'bar' }, m), 'kecil');
  if (!A.music.length) el('p', { className: 'ket', textContent: 'Belum ada musik. Video tetap bisa dibuat tanpa musik.' }, m);
  tombolMusik();
}
/* pemutar pratinjau musik: satu lagu sekaligus, ▶ ↔ ■ */
let putar = null;
function tombolMusik() { document.querySelectorAll('[data-musik]').forEach(b => { b.textContent = putar?.id === b.dataset.musik ? '■' : '▶'; b.title = putar?.id === b.dataset.musik ? 'Hentikan' : 'Dengarkan'; }); }
function hentiMusik() { if (putar) { putar.a.pause(); URL.revokeObjectURL(putar.url); putar = null; } tombolMusik(); }
function putarMusik(x) {
  const sama = putar?.id === x.id; hentiMusik(); if (sama || !x) return;
  const url = URL.createObjectURL(x.blob), a = new Audio(url); a.volume = .8; a.onended = hentiMusik; putar = { a, id: x.id, url };
  a.play().catch(hentiMusik); tombolMusik();
}
function musikEpUI() {
  const w = $('musikEp'); w.textContent = ''; const e = ep(); if (!e) return;
  const b = el('div', { className: 'bar' }, w), sel = el('select', {}, b), bawa = musikById(SET.musikId);
  el('option', { value: '', textContent: `Musik bawaan (${bawa ? bawa.name : 'tanpa musik'})` }, sel);
  A.music.forEach(x => el('option', { value: x.id, textContent: x.name }, sel)); el('option', { value: 'tanpa', textContent: 'Tanpa musik' }, sel);
  sel.value = e.musik === 'tanpa' || musikById(e.musik) ? e.musik : ''; 
  sel.onchange = async () => { e.musik = sel.value; await simpan.eps(); hentiMusik(); R = null; musikEpUI(); durasiInfo(); };
  const mu = musikEpisode(e); if (mu) btn('▶', () => putarMusik(mu), b, 'kecil').dataset.musik = mu.id;
  el('span', { className: 'ket', innerHTML: A.music.length ? 'Lagu baru diunggah di ⚙️ Pengaturan.' : 'Belum ada musik; unggah di ⚙️ Pengaturan.' }, b);
  tombolMusik();
}
const setDari = (id, k, f = v => v) => $(id).onchange = async e => { SET[k] = f(e.target.type === 'checkbox' ? e.target.checked : e.target.value); await simpan.set(); R = null; };
setDari('setAkun', 'akun', v => v.trim() || '@littlefindsbylia'); setDari('setLynk', 'lynk', v => v.trim()); setDari('setWm2', 'wm2'); setDari('setProduk', 'produk'); setDari('setVol', 'volMusik', v => clamp(+v, 0, 1)); setDari('setVolSfx', 'volSfx', v => clamp(+v, 0, 1.5)); setDari('setGerakAktif', 'gerakAktif'); $('setGerakAktif').addEventListener('change', tandaiGerak); setDari('setGerak', 'gerak'); setDari('setMulut', 'mulut'); setDari('setKedip', 'kedip'); setDari('setCtaSub', 'ctaSub');
$('music').onchange = async e => {
  const fs = [...e.target.files]; if (!fs.length) return;
  fs.forEach(f => A.music.push({ id: crypto.randomUUID(), name: f.name, blob: f })); if (!musikById(SET.musikId)) SET.musikId = A.music[0].id;
  await simpan.aset(); await simpan.set(); e.target.value = ''; R = null; aturUI(); msg(`${fs.length} musik masuk ✓`);
};
$('logoFile').onchange = async e => { A.logo = e.target.files[0] || null; await simpan.aset(); await muatLogo(); aturUI(); };
$('logoReset').onclick = async () => { A.logo = null; await simpan.aset(); await muatLogo(); aturUI(); };

/* ======================= tab ======================= */
/* ======================= 📺 Video panjang (src/animasi/panjang.js) ======================= */
const PANJANG = pasangPanjang({
  $, el, btn, esc, slug, tgl, msg, salin, jsonDari, clamp, idb, unduh, W, H, SR, NOVEL, KITAB, SET, A,
  eps: () => EPS, musikById, musikEpisode, mediaEp, simpanMediaEp: e => idb(kunciMedia(e.no), media[e.no]), cocokFile,
  kunci, kode, tokohNama, nar, bersihTag, teksKitab, ajakanBaca, daftarTag, semuaBlok, laju, EKOR,
  selaraskan, buatR, gambar, logo: () => LOGO,
  /* gambar dengan konteks lain: fn dijalankan saat g = ctx dan R = r */
  dengan: (ctx, r, fn) => { const lg = g, lR = R; g = ctx; R = r; try { return fn({ subtitle, teksTepi, bungkus, watermark }); } finally { g = lg; R = lR; } }
});
const TABS = ['ide', 'naskah', 'studio', 'gambar', 'rakit', 'paket', 'hasil', 'panjang', 'kitab', 'atur'];
let tabAktif = 'ide';
function tab(n) {
  tabAktif = n; berhenti(); hentiMusik();
  document.querySelectorAll('nav [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === n));
  TABS.forEach(id => $(id).style.display = n === id ? '' : 'none');
  ({ ide: ideUI, naskah: naskahUI, studio: studioUI, gambar: gambarUI, rakit: async () => { await audioUI(); musikEpUI(); durasiInfo(); if (R) seek(+$('time').value || 0); }, paket: paketUI, hasil: hasilUI, panjang: () => PANJANG.tampil(), kitab: kitabUI, atur: aturUI })[n]();
}
document.querySelectorAll('nav [data-tab]').forEach(b => b.onclick = () => tab(b.dataset.tab));
const ideIsuTampil = () => { $('ideIsu').style.display = $('ideSumber').value === 'tren_ketik' ? '' : 'none'; };
$('ideSumber').onchange = ideIsuTampil; ideIsuTampil();
function judulHalaman() { document.title = `Studio Animasi · ${SR.nama}`; document.querySelector('nav b.judul').textContent = (NOVEL ? '📖 ' : '🎬 ') + SR.nama; }
judulHalaman(); $('versiAnimasi').textContent = 'v' + VERSI_ANIMASI;
epBar(); tab(EPS.length ? 'naskah' : 'ide');
