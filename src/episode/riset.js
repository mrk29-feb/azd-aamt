/* Studio Episode v1.1 · riset topik viral (lewat Gemini/ChatGPT yang bisa mencari di internet), undian kombinasi ide,
   dan kalender momen. Dasbor tetap tanpa internet: ia hanya membuat prompt dan memeriksa jawabannya. */
import { VIRAL_MAKS_HARI, JENIS_KEJUTAN, BANK_LATAR, MOMEN_TAHUNAN, MOMEN_BULANAN, MOMEN_PERKIRAAN } from './data.js?v=2';

const s = v => String(v ?? '').trim();
const hariIni = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
export const selisihHari = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
const tambahHari = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const BLOK_JSON = 'Tulis SELURUH jawabanmu di dalam SATU blok kode berformat ```json ... ``` supaya bisa langsung disalin. Jangan menulis apa pun di luar blok kode itu.';

/* ================= riset viral ================= */
export function promptRisetViral({ seri, tanggal = hariIni() }) {
  const dari = tambahHari(tanggal, -7);
  return `Kamu periset tren konten untuk komik Instagram berbahasa Indonesia "${s(seri.nama)}" (pembaca 18–34 tahun). Hari ini ${tanggal}.

TUGAS: CARI DI INTERNET SEKARANG (pakai fitur pencarian web, jangan dari ingatan) 10 topik yang sedang ramai dibicarakan di Indonesia antara ${dari} dan ${tanggal}. Sumber yang dicek: TikTok (FYP, tren suara, tantangan), X/Twitter (trending topic Indonesia), Google Trends Indonesia, dan berita hiburan atau gaya hidup Indonesia.

Pilih topik yang bisa jadi bahan cerita lucu, misteri ringan, atau relatable: tren, istilah gaul baru, kebiasaan yang lagi ramai, drama kecil di medsos, harga yang naik, momen musiman, tantangan TikTok, kejadian unik.
JANGAN pilih: bencana, kecelakaan, kematian, kriminal sungguhan, politik, SARA, isu yang menyerang orang tertentu, atau gosip pribadi orang sungguhan. Bila ragu, tandai "aman": false.

Untuk setiap topik wajib ada tautan sumber yang benar-benar kamu buka (URL lengkap) dan tanggal topik itu ramai (YYYY-MM-DD). Topik tanpa sumber atau lebih tua dari ${VIRAL_MAKS_HARI} hari akan ditolak otomatis.

${BLOK_JSON}
Format:
{"format":"riset-viral","dicari_pada":"${tanggal}","topik":[{"judul":"nama tren singkat","ringkas":"apa yang terjadi, 1–2 kalimat","platform":"TikTok/X/Google Trends/berita","sumber":"https://...","tanggal":"YYYY-MM-DD","kenapa_ramai":"","sudut_cerita":"ide plesetan atau situasi yang bisa dipakai di komik, tanpa menyebut orang sungguhan","aman":true}]}
Isi tepat 10 topik.`;
}

export function periksaRiset(d, tanggal = hariIni()) {
  const arr = [d?.topik].flat().filter(x => x && typeof x === 'object');
  if (!arr.length) throw new Error('JSON tidak berisi daftar "topik".');
  const terima = [], tolak = [];
  arr.forEach((x, i) => {
    const nama = s(x.judul) || `Topik ${i + 1}`, t = s(x.tanggal).slice(0, 10), url = s(x.sumber);
    let alasan = '';
    if (!s(x.judul)) alasan = 'tanpa judul';
    else if (!/^https?:\/\/[^\s/]+\.[^\s]+/i.test(url)) alasan = 'tanpa tautan sumber yang sah';
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(t) || isNaN(Date.parse(t))) alasan = 'tanggal tidak jelas';
    else if (selisihHari(tanggal, t) > 1) alasan = `tanggal ${t} ada di masa depan`;
    else if (selisihHari(t, tanggal) > VIRAL_MAKS_HARI) alasan = `sudah ${selisihHari(t, tanggal)} hari (maks ${VIRAL_MAKS_HARI})`;
    else if (x.aman === false) alasan = 'ditandai tidak aman';
    if (alasan) tolak.push(`${nama}: ${alasan}`);
    else terima.push({ id: 'v' + Math.random().toString(36).slice(2, 9), judul: s(x.judul), ringkas: s(x.ringkas), platform: s(x.platform), sumber: url, tanggal: t, kenapa_ramai: s(x.kenapa_ramai), sudut_cerita: s(x.sudut_cerita || x.sudut_komedi), disimpan: tanggal });
  });
  return { terima, tolak };
}
export const viralSegar = (daftar = [], tanggal = hariIni()) => daftar.filter(v => selisihHari(v.tanggal, tanggal) <= VIRAL_MAKS_HARI);

/* ================= undian kombinasi ================= */
const acak = arr => arr[Math.floor(Math.random() * arr.length)];
const kocok = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* tiga kombinasi berbeda: topik viral × latar × jenis kejutan × tokoh fokus, tidak sama dengan 5 episode terakhir */
export function undiKombinasi({ seri, eps, ep, viral, tanggal = hariIni() }) {
  const lima = eps.filter(e => e !== ep && e.komboDipilih).sort((a, b) => b.no - a.no).slice(0, 5).map(e => e.komboDipilih);
  const dipakai = k => new Set(lima.map(x => x[k]).filter(Boolean));
  const segar = viralSegar(viral, tanggal).filter(v => !dipakai('viral').has(v.judul));
  const latar = kocok(BANK_LATAR.filter(l => !dipakai('latar').has(l)));
  const kejutan = kocok(JENIS_KEJUTAN.filter(k => !dipakai('kejutan').has(k)));
  const tokohAll = Object.entries(seri.kitab.tokoh).filter(([, t]) => t.aktif !== false && t.bicara !== false);
  const tokoh = kocok(tokohAll.filter(([id]) => !dipakai('tokoh').has(id)));
  const vir = kocok(segar);
  return ['A', 'B', 'C'].map((huruf, i) => ({
    huruf,
    viral: vir[i]?.judul || '', viralRingkas: vir[i] ? `${vir[i].ringkas}${vir[i].sudut_cerita ? ' Sudut cerita: ' + vir[i].sudut_cerita : ''}` : '', viralSumber: vir[i]?.sumber || '', viralTanggal: vir[i]?.tanggal || '',
    latar: latar[i % Math.max(1, latar.length)] || acak(BANK_LATAR),
    kejutan: kejutan[i % Math.max(1, kejutan.length)] || acak(JENIS_KEJUTAN),
    tokoh: (tokoh[i % Math.max(1, tokoh.length)] || tokohAll[i % Math.max(1, tokohAll.length)] || [''])[0]
  }));
}
export function teksKombinasi(k, seri) {
  const t = seri.kitab.tokoh[k.tokoh];
  return `KOMBINASI ${k.huruf}: ${k.viral ? `topik viral "${k.viral}" (${k.viralRingkas}; sumber ${k.viralSumber}, ${k.viralTanggal})` : 'tanpa topik viral (ambil dari keseharian yang sangat relatable)'} × latar ${k.latar} × jenis kejutan "${k.kejutan}" × tokoh fokus ${t ? t.nama + ` (id "${k.tokoh}")` : k.tokoh}`;
}

/* ================= kalender momen ================= */
export function momenMendatang(tanggal = hariIni(), hari = 14) {
  const out = [], tambah = (iso, nama) => { const n = selisihHari(tanggal, iso); if (n >= 0 && n <= hari) out.push({ tanggal: iso, nama, lagi: n }); };
  const th = +tanggal.slice(0, 4);
  for (const y of [th, th + 1]) {
    MOMEN_TAHUNAN.forEach(([m, d, nama]) => tambah(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, nama));
    for (let m = 1; m <= 10; m++) tambah(`${y}-${String(m).padStart(2, '0')}-${String(m).padStart(2, '0')}`, `Tanggal kembar ${m}.${m} (promo belanja)`);
    for (let m = 1; m <= 12; m++) MOMEN_BULANAN.forEach(([d, nama]) => tambah(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, nama));
  }
  MOMEN_PERKIRAAN.forEach(([iso, nama]) => tambah(iso, nama));
  const lihat = new Set();
  return out.sort((a, b) => a.lagi - b.lagi).filter(x => { const k = x.tanggal + x.nama; if (lihat.has(k)) return false; lihat.add(k); return true; });
}
