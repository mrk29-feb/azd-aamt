/* 🎬 Studio Animasi v1.3 · editor kejam per detik, riset viral, undian kombinasi, kalender momen, hasil nyata.
   Dasbor tetap tanpa AI dan tanpa internet: modul ini hanya membuat prompt untuk Gemini/ChatGPT dan memeriksa jawabannya. */
import { periksaRiset, viralSegar, momenMendatang, selisihHari, BLOK_JSON } from '../episode/riset.js?v=2';
export { periksaRiset, viralSegar, momenMendatang, selisihHari, BLOK_JSON };

export const VERSI_ANIMASI = '1.3.0';
export const SKOR_MIN = 8;

/* 8 kriteria editor kejam untuk video. Kunci sama untuk semua seri supaya bisa dibandingkan; kata-katanya beda untuk seri novel. */
const KRITERIA_PAKRT = {
  hook: 'Detik 0–3: kalimat pertama (maks 8 kata) dan gambar adegan 1 langsung masuk ke momen paling aneh, heboh, atau soal uang. Tanpa salam, perkenalan, atau rekap',
  judul: 'Judul dan frame pembuka: jelas dalam sekejap tanpa konteks dan tanpa menonton episode lain (situasi dulu, bukan nama tokoh), maks 45 karakter, membuat orang berhenti menggulir',
  eskalasi: 'Naik setiap 8–10 detik: tiap adegan membawa kejutan, lelucon, atau masalah baru. Tidak ada bagian datar atau narasi yang menjelaskan',
  taruhan: 'Taruhan jelas: penonton tahu apa yang dipertaruhkan tokoh (uang, harga diri, diusir Bu Tagih, ketahuan) sejak detik-detik awal',
  relatable: 'Relatable: situasi anak kos, tanggal tua, kerja, atau kuliah yang benar-benar dialami penonton 18–34 tahun ("ini gue banget")',
  punchline: 'Punchline atau kejutan akhir tidak bisa ditebak di tengah video, tetapi adil karena sebabnya sudah ditanam',
  loop: 'Ujung yang mengulang: kalimat dan gambar terakhir menyambung ke detik pertama sehingga orang menonton ulang',
  cta: 'Detik terakhir: umpan episode berikutnya jelas dan memancing rasa penasaran. Tulisan SUBSCRIBE di layar pada 3 detik terakhir ditambahkan dashboard; ajakan lisan boleh, maks 5 kata, dan tidak merusak loop'
};
const KRITERIA_NOVEL = {
  hook: 'Detik 0–3: kalimat pertama (maks 8 kata) dan gambar adegan 1 langsung masuk ke momen paling menegangkan, manis, atau janggal. Tanpa salam, judul novel, atau rekap',
  judul: 'Judul dan frame pembuka: jelas dalam sekejap tanpa konteks, maks 45 karakter, membuat orang berhenti menggulir, tanpa bocoran',
  eskalasi: 'Naik setiap 8–10 detik: tiap adegan menambah ketegangan, rahasia, atau perasaan baru. Tidak ada bagian datar',
  taruhan: 'Taruhan jelas: penonton tahu apa yang bisa hilang dari tokoh (hubungan, rahasia, harga diri, kesempatan)',
  relatable: 'Emosi yang dikenali penonton (rindu, malu, salah paham, cinta diam-diam, takut kehilangan)',
  punchline: 'Momen puncak emosi tidak tertebak di tengah video dan terasa kuat',
  loop: 'Akhir menggantung: berhenti di pertanyaan yang memaksa penonton ingin tahu lanjutannya, tanpa membocorkan jawaban',
  cta: 'Ajakan membaca lanjutan di 3 detik terakhir singkat, jelas tempatnya, dan tidak memaksa'
};
export const LABEL_KRITERIA = { hook: '0–3 dtk', judul: 'Judul & frame', eskalasi: 'Naik 8–10 dtk', taruhan: 'Taruhan', relatable: 'Relatable', punchline: 'Punchline', loop: 'Loop', cta: 'Umpan & CTA' };
export const kriteria = novel => novel ? KRITERIA_NOVEL : KRITERIA_PAKRT;
const daftarKriteria = novel => Object.entries(kriteria(novel)).map(([k, v], i) => `${i + 1}. "${k}": ${v}`).join('\n');
const formatPenilaian = novel => `"penilaian":{"kriteria":{${Object.keys(kriteria(novel)).map(k => `"${k}":0`).join(',')}},"adegan":[{"adegan":1,"detik":"0–4","skor":0,"catatan":"kenapa penonton bertahan atau menggeser"}],"titik_rawan":["detik ke berapa penonton bisa menggeser dan kenapa"],"ditulis_ulang":["apa yang kamu ubah dan kenapa"]}`;

/* langkah 2 naskah: dikirim di percakapan AI yang sama, sesudah AI menulis naskah */
export function promptEditor({ e, kodeEp, novel, narator, laju, kataMaks, dtkMaks, adegan, tag }) {
  return `Sekarang berperanlah sebagai EDITOR KEJAM YouTube Shorts yang dibayar untuk menolak naskah membosankan. Penonton Shorts menggeser dalam 1–2 detik begitu bosan, jadi nilailah per detik, bukan per halaman. Nilai naskah ${kodeEp} "${e.judul}" yang baru kamu tulis dengan jujur, seolah naskah orang lain.

CARA MENILAI PER DETIK
- Suara ${narator} ±${laju.toFixed(1)} kata per detik termasuk jeda. Hitung detik mulai–selesai tiap adegan dari jumlah katanya (adegan 1 mulai di detik 0).
- Tonton di kepalamu detik demi detik seperti penonton yang tidak sabar. Catat setiap detik di mana penonton kemungkinan menggeser ke video lain.

1. Beri nilai 1–10 untuk 8 kriteria ini:
${daftarKriteria(novel)}
2. Beri nilai 1–10 untuk SETIAP adegan (${adegan}): apakah adegan itu menahan penonton sampai adegan berikutnya. Tulis rentang detiknya dan alasan singkat.
3. Setiap kriteria atau adegan yang nilainya di bawah ${SKOR_MIN} WAJIB kamu tulis ulang sampai benar-benar layak ${SKOR_MIN}+: pertajam hook, ganti lelucon atau kalimat basi, potong narasi yang menjelaskan, tambahkan kejutan atau masalah baru tiap 8–10 detik, perjelas taruhan, buat ${novel ? 'puncak emosi' : 'punchline'} tidak tertebak, ${novel ? 'akhiri di pertanyaan yang menggantung' : 'sambungkan kalimat terakhir ke kalimat pertama'}. Jangan menaikkan nilai tanpa menulis ulang. Setiap titik rawan juga harus diperbaiki, jadi "titik_rawan" akhirnya kosong.
4. Semua aturan naskah sebelumnya tetap berlaku: total kata paling banyak ${kataMaks} (lebih dari itu = lebih dari ${dtkMaks} detik = ditolak), kalimat pertama maks 8 kata, "hook_layar" maks 6 kata, "sfx" adegan 1 terisi, maks 2 suara per adegan, tag ekspresi hanya dari daftar ini: ${tag}, dan semua kolom JSON tetap ada.

Kembalikan NASKAH FINAL LENGKAP dalam format JSON yang sama, ditambah kolom:
${formatPenilaian(novel)}
Nilai di "penilaian" adalah nilai SETELAH ditulis ulang. Jumlah isi "adegan" di penilaian sama dengan jumlah adegan naskah.
${BLOK_JSON}`;
}

/* untuk episode lama yang sudah tayang: nilai apa adanya (tanpa menulis ulang) supaya bisa dibandingkan dengan angka YouTube */
export function promptNilaiUlang({ e, kodeEp, novel, narator, laju, seri }) {
  return `Berperanlah sebagai EDITOR KEJAM YouTube Shorts. Naskah JSON ${kodeEp} "${e.judul}" serial "${seri}" di bawah SUDAH TAYANG. Jangan menulis ulang apa pun. Nilai apa adanya dengan jujur dan pelit (nilai rendah justru berguna), karena nilai ini dibandingkan dengan angka penonton sungguhan untuk mencari tahu kriteria mana yang paling menentukan.

Suara ${narator} ±${laju.toFixed(1)} kata per detik termasuk jeda; hitung rentang detik tiap adegan dari jumlah katanya.

1. Nilai 1–10 untuk 8 kriteria ini:
${daftarKriteria(novel)}
2. Nilai 1–10 untuk setiap adegan (${e.naskah.adegan.length} adegan): seberapa kuat adegan itu menahan penonton.
3. "titik_rawan": detik-detik di mana penonton kemungkinan menggeser.

Jawab dengan format:
{${formatPenilaian(novel).replace(',"ditulis_ulang":["apa yang kamu ubah dan kenapa"]', '')}}
${BLOK_JSON}

NASKAH:
${JSON.stringify(e.naskah)}`;
}

/* periksa kolom penilaian. wajib = true: semua kriteria dan adegan minimal SKOR_MIN (naskah baru). */
export function periksaPenilaian(pn, nAdegan, { novel = false, wajib = true } = {}) {
  const err = [], warn = [];
  if (!pn || typeof pn !== 'object') return { err: ['Naskah belum dinilai editor kejam (kolom "penilaian" tidak ada).'], warn, hasil: null };
  const kr = pn.kriteria || {}, out = { kriteria: {}, adegan: [], titik_rawan: [], ditulis_ulang: [] };
  Object.entries(kriteria(novel)).forEach(([k, nama]) => {
    const v = +kr[k];
    if (!(v >= 1 && v <= 10)) { err.push(`Editor kejam: nilai kriteria "${k}" tidak ada.`); return; }
    out.kriteria[k] = v;
    if (wajib && v < SKOR_MIN) err.push(`Editor kejam: kriteria ${LABEL_KRITERIA[k]} bernilai ${v} (${nama.split(':')[0]}); tulis ulang sampai ${SKOR_MIN}+.`);
  });
  const arr = [pn.adegan].flat().filter(x => x && typeof x === 'object');
  for (let i = 1; i <= nAdegan; i++) {
    const x = arr.find(y => +(y.adegan ?? y.no) === i) || (arr.length === nAdegan ? arr[i - 1] : null);
    if (!x || !(+x.skor >= 1)) { err.push(`Editor kejam: nilai adegan ${i} tidak ada.`); out.adegan.push(null); continue; }
    out.adegan.push({ skor: +x.skor, detik: String(x.detik ?? ''), catatan: String(x.catatan ?? '').trim() });
    if (wajib && +x.skor < SKOR_MIN) err.push(`Editor kejam: adegan ${i}${x.detik ? ` (detik ${x.detik})` : ''} bernilai ${x.skor}${x.catatan ? ' · ' + String(x.catatan).slice(0, 80) : ''}; tulis ulang sampai ${SKOR_MIN}+.`);
  }
  out.titik_rawan = [pn.titik_rawan].flat().map(x => String(x ?? '').trim()).filter(Boolean);
  out.ditulis_ulang = [pn.ditulis_ulang].flat().map(x => String(x ?? '').trim()).filter(Boolean);
  if (wajib && out.titik_rawan.length) warn.push(`Editor kejam masih mencatat titik rawan: ${out.titik_rawan.join(' · ')}`);
  const nilai = Object.values(out.kriteria);
  out.rata = nilai.length ? Math.round(nilai.reduce((a, b) => a + b, 0) / nilai.length * 10) / 10 : 0;
  const sa = out.adegan.filter(Boolean).map(x => x.skor); out.adeganMin = sa.length ? Math.min(...sa) : 0;
  return { err, warn, hasil: err.length && wajib ? null : out };
}

export function promptTulisUlang(err) {
  return `Editor kejam belum puas. Masalah yang masih ada:\n${err.map(x => '- ' + x.replace(/^Editor kejam: /, '')).join('\n')}\n\nTulis ulang bagian itu sampai benar-benar layak ${SKOR_MIN}+ (jangan hanya menaikkan angka), lalu kirim NASKAH FINAL LENGKAP dengan kolom "penilaian" yang baru. Semua aturan naskah dan format JSON tetap berlaku.\n${BLOK_JSON}`;
}

/* ================= riset viral untuk Shorts ================= */
const hariIni = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const tambahHari = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export function promptRisetViral({ seri, tanggal = hariIni() }) {
  return `Kamu periset tren konten untuk YouTube Shorts komedi animasi berbahasa Indonesia "${seri}" (penonton 18–34 tahun: anak kos, mahasiswa, pekerja muda). Hari ini ${tanggal}.

TUGAS: CARI DI INTERNET SEKARANG (pakai fitur pencarian web, jangan dari ingatan) 10 topik yang sedang ramai dibicarakan di Indonesia antara ${tambahHari(tanggal, -7)} dan ${tanggal}. Sumber yang dicek: TikTok (FYP, tren suara, tantangan), YouTube Shorts yang sedang naik, X/Twitter (trending Indonesia), Google Trends Indonesia, dan berita gaya hidup Indonesia.

Pilih topik yang bisa jadi situasi lucu atau relatable untuk anak kos dan tanggal tua: harga yang naik, kebiasaan baru, istilah gaul, promo, drama kecil di medsos, tantangan TikTok, kejadian unik sehari-hari, momen musiman.
JANGAN pilih: bencana, kecelakaan, kematian, kriminal sungguhan, politik, SARA, isu yang menyerang orang tertentu, atau gosip pribadi orang sungguhan. Bila ragu, tandai "aman": false.

Untuk setiap topik wajib ada tautan sumber yang benar-benar kamu buka (URL lengkap) dan tanggal topik itu ramai (YYYY-MM-DD). Topik tanpa sumber atau lebih tua dari 14 hari ditolak otomatis.

${BLOK_JSON}
Format:
{"format":"riset-viral","dicari_pada":"${tanggal}","topik":[{"judul":"nama tren singkat","ringkas":"apa yang terjadi, 1–2 kalimat","platform":"TikTok/YouTube/X/Google Trends/berita","sumber":"https://...","tanggal":"YYYY-MM-DD","kenapa_ramai":"","sudut_cerita":"situasi atau plesetan yang bisa dialami warga kos, tanpa menyebut orang sungguhan","aman":true}]}
Isi tepat 10 topik.`;
}

/* ================= undian kombinasi ================= */
export const JENIS_KEJUTAN = ['salah paham yang makin parah', 'rencana hemat jadi bumerang', 'pola tiga: dua kali normal, ketiga melenceng', 'logika ngawur yang ternyata berhasil', 'ketahuan di saat paling salah', 'tokoh paling polos ternyata paling licik', 'benda sepele ternyata kunci', 'niat baik malah bikin kacau', 'jumpscare kocak yang ternyata sepele', 'yang dikira untung ternyata rugi', 'tukar peran: yang biasanya hemat jadi boros', 'tamu tak diundang datang di detik terburuk'];
const LATAR_TAMBAHAN = ['minimarket 24 jam', 'warung kopi atau angkringan', 'stasiun atau gerbong kereta', 'pasar malam', 'resepsi pernikahan', 'mal saat diskon besar', 'bengkel motor', 'kafe estetik', 'pos ronda', 'ojek online di jalan'];
const kocok = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* tiga kombinasi: topik viral × latar × jenis kejutan × tokoh fokus, tidak sama dengan 5 episode terakhir */
export function undiKombinasi({ kitab, narator, eps, viral, tanggal = hariIni() }) {
  const lima = [...eps].filter(e => e.komboDipilih).sort((a, b) => b.no - a.no).slice(0, 5).map(e => e.komboDipilih);
  const dipakai = k => new Set(lima.map(x => x[k]).filter(Boolean));
  const latarAll = [...new Set(Object.values(kitab.lokasi || {}).map(l => l.nama).concat(LATAR_TAMBAHAN))];
  const tokohAll = Object.keys(kitab.tokoh).filter(id => id !== narator);
  const pilihDari = (all, k) => { const sisa = kocok(all.filter(x => !dipakai(k).has(x))); return sisa.length >= 3 ? sisa : sisa.concat(kocok(all)); };
  const vir = kocok(viralSegar(viral, tanggal).filter(v => !dipakai('viral').has(v.judul)));
  const latar = pilihDari(latarAll, 'latar'), kejutan = pilihDari(JENIS_KEJUTAN, 'kejutan'), tokoh = pilihDari(tokohAll, 'tokoh');
  return ['A', 'B', 'C'].map((huruf, i) => ({
    huruf, viral: vir[i]?.judul || '', viralRingkas: vir[i] ? `${vir[i].ringkas}${vir[i].sudut_cerita ? ' Sudut cerita: ' + vir[i].sudut_cerita : ''}` : '', viralTanggal: vir[i]?.tanggal || '',
    latar: latar[i] || '', kejutan: kejutan[i] || '', tokoh: tokoh[i] || ''
  }));
}
export const teksKombinasi = (k, nama) => `KOMBINASI ${k.huruf}: ${k.viral ? `topik viral "${k.viral}" (${k.viralRingkas}; ramai ${k.viralTanggal})` : 'tanpa topik viral (keseharian yang sangat relatable)'} × latar ${k.latar} × jenis kejutan "${k.kejutan}" × tokoh fokus ${nama(k.tokoh)} (id "${k.tokoh}")`;

/* ================= hasil nyata ================= */
export function korelasi(xs, ys) {
  const p = xs.map((x, i) => [x, ys[i]]).filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
  if (p.length < 3) return null;
  const n = p.length, mx = p.reduce((a, [x]) => a + x, 0) / n, my = p.reduce((a, [, y]) => a + y, 0) / n;
  let sxy = 0, sx = 0, sy = 0; p.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sx += (x - mx) ** 2; sy += (y - my) ** 2; });
  return sx && sy ? { r: sxy / Math.sqrt(sx * sy), n } : { r: 0, n };
}
export const angka = v => { const t = String(v ?? '').replace(/[%\s]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'); return t === '' ? null : Number.isFinite(+t) ? +t : null; };
