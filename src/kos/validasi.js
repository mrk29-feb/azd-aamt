/* Studio Kos · pemeriksa paket episode. Merah memblokir, kuning disarankan, biru info. Aset yang belum ada ditandai sebelum produksi. */
import { AKSI, SUASANA, MUSIK, SFX, PALET, NILAI_MIN, KRITERIA_PAKET, KRITERIA_IDE, FORMAT, KRITERIA_IDE_PANJANG, KRITERIA_PAKET_PANJANG } from './data.js?v=14';
const s = v => String(v ?? '').trim();
const kata = t => s(t).split(/\s+/).filter(Boolean).length;
export const KPS = 1.95; // cadangan: kata per detik suara Gemini dengan arahan gaya (termasuk jeda di dalam kalimat)
const EKSPRESI = ['biasa', 'kaget', 'curiga', 'senang', 'santai', 'sinis', 'setengah', 'lebar', 'merem'];
const BEAT_BARU = ['kejanggalan', 'dugaan', 'petunjuk', 'jawaban', 'penutup'];
const BEAT = BEAT_BARU.concat(['pertanyaan', 'eskalasi', 'twist1', 'twist2', 'twist3']);
const SUASANA_KOSONG = ['kosong', 'tanpa', 'tidak ada', 'none', '-'];
export const fmt = f => FORMAT[f] || FORMAT.shorts;

/* laju bicara yang dipelajari dari episode yang sudah bersuara (per penutur), dipakai semua perkiraan durasi */
let LAJU = { umum: KPS, per: {}, jedaAdegan: 1.5, n: 0 };
export function aturLaju(l) { LAJU = Object.assign({ umum: KPS, per: {}, jedaAdegan: 1.5, n: 0 }, l || {}); }
export const ambilLaju = () => LAJU;
/* pelajari dari daftar { paket, potong, dur }: potong = [t0,t1] per baris berurutan */
export function pelajariLaju(daftar) {
  const per = {}; let kataAll = 0, durAll = 0, sisa = 0, nAdegan = 0, n = 0;
  for (const { paket, potong, dur } of daftar) {
    const br = []; (paket?.adegan || []).forEach((a, ai) => (a.baris || []).forEach(b => br.push({ a: ai, oleh: b.oleh, n: kata(b.teks) })));
    if (!potong || potong.length !== br.length || !br.length) continue;
    let jumlahBaris = 0; n++;
    br.forEach((b, i) => { const d = Math.max(0.2, potong[i][1] - potong[i][0]); const x = per[b.oleh] || (per[b.oleh] = { kata: 0, dur: 0 }); x.kata += b.n; x.dur += d; kataAll += b.n; durAll += d; jumlahBaris += d; });
    const na = new Set(br.map(b => b.a)).size; sisa += Math.max(0, (dur || potong[potong.length - 1][1]) - jumlahBaris); nAdegan += na;
  }
  if (!n || durAll < 10) return null;
  const out = { umum: kataAll / durAll, per: {}, jedaAdegan: nAdegan ? Math.min(3, sisa / nAdegan) : 1.5, n };
  for (const [id, x] of Object.entries(per)) if (x.kata >= 20) out.per[id] = x.kata / x.dur;
  return out;
}
export function perkiraanDurasi(p, laju = LAJU) {
  let d = 0; for (const a of p.adegan || []) { d += laju.jedaAdegan; for (const b of a.baris || []) d += kata(b.teks) / (laju.per[b.oleh] || laju.umum); }
  return d;
}
/* jumlah kata ucapan yang pas untuk target durasi format (memakai laju yang dipelajari) */
export function targetKata(f, kitab) {
  const F = fmt(f), L = LAJU, nar = kitab?.narator, k = (nar && L.per[nar]) || L.umum, nA = (F.adegan[0] + F.adegan[1]) / 2;
  const a = Math.max(60, Math.round((F.target[0] - nA * L.jedaAdegan) * k / 10) * 10), b = Math.max(a + 30, Math.round((F.target[1] - nA * L.jedaAdegan) * k / 10) * 10);
  return [a, b];
}
export function cekJudul(j) {
  const t = s(j); const out = [];
  if (!/,\s*kok\s+/i.test(t)) out.push('Judul belum memakai pola "[tokoh] [fakta], kok [kejanggalan]?" (tidak ada ", kok").');
  if (!t.endsWith('?')) out.push('Judul harus diakhiri tanda tanya.');
  return out;
}
export function periksaPaket(p, kitab, aset, format = 'shorts') {
  const F = fmt(format);
  const merah = [], kuning = [], biru = [], kurang = new Set(), baru = !!(p && p.inti);
  if (!p || typeof p !== 'object' || Array.isArray(p)) return { merah: ['Bukan objek JSON.'], kuning, biru, kurang: [] };
  if (p.format !== 'paket-kos') merah.push('Kolom "format" harus "paket-kos".');
  cekJudul(p.judul).forEach(x => merah.push(x));
  if (s(p.judul).length > 90) kuning.push('Judul lebih dari 90 karakter; YouTube memotong judul yang panjang.');
  if (!s(p.teks_frame_pertama)) merah.push('"teks_frame_pertama" kosong.'); else if (kata(p.teks_frame_pertama) > 6) merah.push(`"teks_frame_pertama" ${kata(p.teks_frame_pertama)} kata (maks 6).`);
  const ad = Array.isArray(p.adegan) ? p.adegan : [];
  if (ad.length < F.adeganMin) merah.push(`Adegan hanya ${ad.length} (minimal ${F.adeganMin}, ideal ${F.adegan[0]}–${F.adegan[1]} untuk ${F.nama}).`); else if (ad.length > F.adeganMaks) kuning.push(`Adegan ${ad.length}, terlalu banyak untuk ${F.durTeks}.`);
  const tokohAda = new Set(Object.keys(kitab.tokoh)), narator = kitab.narator;
  const tamuBaru = new Set((p.label?.tamu_baru || []).map(t => t.id));
  const penutur = new Set(), paletDipakai = new Set();
  let pertama = true;
  ad.forEach((a, i) => {
    const n = `Adegan ${a.no ?? i + 1}`;
    if (!kitab.lokasi[a.lokasi]) merah.push(`${n}: lokasi "${s(a.lokasi)}" tidak ada di Kitab.`);
    else { const w = a.waktu === 'malam' ? 'malam' : 'siang'; if (!aset[`l:${a.lokasi}:${w}`]) { const lain = aset[`l:${a.lokasi}:${w === 'siang' ? 'malam' : 'siang'}`]; if (lain) kuning.push(`${n}: gambar ${kitab.lokasi[a.lokasi].nama} versi ${w} belum ada, dipakai versi lainnya.`); else kurang.add(`Lokasi ${kitab.lokasi[a.lokasi].nama} (${w})`); } }
    if (a.palet && !PALET[a.palet]) merah.push(`${n}: palet "${a.palet}" tidak dikenal.`); else if (a.palet) paletDipakai.add(a.palet);
    if (a.suasana && !SUASANA_KOSONG.includes(s(a.suasana).toLowerCase()) && !(a.suasana in SUASANA)) kuning.push(`${n}: suasana "${a.suasana}" tidak dikenal, diabaikan.`);
    if (a.musik && !MUSIK.includes(a.musik)) kuning.push(`${n}: musik "${a.musik}" tidak dikenal.`);
    (a.sfx || []).forEach(x => { if (!SFX.includes(x)) kuning.push(`${n}: sfx "${x}" tidak dikenal.`); });
    if (a.beat && !BEAT.includes(a.beat)) kuning.push(`${n}: beat "${a.beat}" tidak dikenal.`);
    const tk = Array.isArray(a.tokoh) ? a.tokoh : [];
    if (tk.length > 3) merah.push(`${n}: ${tk.length} tokoh di layar (maks 3).`);
    tk.forEach(t => {
      if (!tokohAda.has(t.id)) merah.push(`${n}: tokoh "${s(t.id)}" tidak ada di Kitab.`);
      else {
        const tt = kitab.tokoh[t.id], utama = tt.jenis === 'kucing' ? 'duduk' : 'pose';
        if (tt.aktif === false && !tamuBaru.has(t.id)) kuning.push(`${n}: ${tt.nama} belum aktif di Kitab.`);
        if (!aset[`t:${t.id}:${utama}`]) kurang.add(`Tokoh ${tt.nama} (paket gambar)`);
      }
      if (t.aksi && !(t.aksi in AKSI)) kuning.push(`${n}: aksi "${t.aksi}" tidak dikenal, dipakai "diam".`);
      if (t.ekspresi && !EKSPRESI.includes(t.ekspresi)) kuning.push(`${n}: ekspresi "${t.ekspresi}" tidak dikenal.`);
      if (t.posisi && !['kiri', 'tengah', 'kanan'].includes(t.posisi)) kuning.push(`${n}: posisi "${t.posisi}" tidak dikenal.`);
    });
    (a.sisipan || []).forEach(b => { if (!kitab.benda[b]) merah.push(`${n}: benda "${b}" tidak ada di Kitab.`); else if (!aset[`b:${b}`]) kurang.add(`Benda ${kitab.benda[b].nama}`); });
    const br = Array.isArray(a.baris) ? a.baris : [];
    if (!br.length) kuning.push(`${n}: tanpa ucapan.`);
    const pAdegan = new Set();
    br.forEach((b, j) => {
      if (!tokohAda.has(b.oleh)) merah.push(`${n} baris ${j + 1}: penutur "${s(b.oleh)}" tidak ada di Kitab.`);
      pAdegan.add(b.oleh); penutur.add(b.oleh);
      if (!s(b.teks)) merah.push(`${n} baris ${j + 1}: teks kosong.`);
      if (kata(b.teks) > 25) kuning.push(`${n} baris ${j + 1}: ${kata(b.teks)} kata (maks 25).`);
      else if (baru && b.oleh === narator && kata(b.teks) > 12) kuning.push(`${n} baris ${j + 1}: kalimat narator ${kata(b.teks)} kata (maks 12, pecah jadi dua baris).`);
      if (!s(b.gaya)) kuning.push(`${n} baris ${j + 1}: tanpa arahan gaya suara.`);
      if (pertama) { pertama = false; if (b.oleh !== narator) kuning.push('Baris pertama sebaiknya oleh narator.'); if (kata(b.teks) > 8) merah.push(`Kalimat pertama ${kata(b.teks)} kata (maks 8).`); }
      if (b.oleh !== narator && b.oleh && !tk.some(t => t.id === b.oleh)) biru.push(`${n}: ${kitab.tokoh[b.oleh]?.nama || b.oleh} bicara tapi tidak tampil di layar (suara dari luar).`);
    });
    if (pAdegan.size > 2) kuning.push(`${n}: ${pAdegan.size} penutur dalam satu adegan; AI Studio perlu rekaman tambahan.`);
  });
  { const ns = ad.filter(a => (a.sisipan || []).length).length; if (ns > 2) kuning.push(`Sisipan benda ada di ${ns} adegan; studio hanya menampilkan 2 (pilih di 🎬 Produksi). Untuk naskah baru, maksimal 2.`); }
  if (paletDipakai.size > 2) merah.push(`Palet yang dipakai ${[...paletDipakai].join(', ')} (maks 2 per episode).`);
  const lain = [...penutur].filter(x => x !== narator);
  const kataNar = ad.reduce((x, a) => x + (a.baris || []).filter(b => b.oleh === narator).reduce((y, b) => y + kata(b.teks), 0), 0), kataAll = ad.reduce((x, a) => x + (a.baris || []).reduce((y, b) => y + kata(b.teks), 0), 0);
  const porsi = kataAll ? kataNar / kataAll : 1;
  if (porsi < 0.75) kuning.push(`Narator hanya ${Math.round(porsi * 100)}% kata (target 80–90%, gaya Lorong Sebelas).`);
  if (lain.length > 1) kuning.push(`Selain narator ada ${lain.length} penutur (${lain.map(x => kitab.tokoh[x]?.nama || x).join(', ')}); aturan baru maksimal 1 suara tamu per episode. Masih bisa dirakit.`);
  ad.forEach((a, i) => (a.baris || []).forEach((b, j) => { if (b.oleh !== narator && kata(b.teks) > 10) kuning.push(`Adegan ${a.no ?? i + 1} baris ${j + 1}: sela tokoh ${kata(b.teks)} kata (idealnya maks 8).`); }));
  biru.push(`Porsi narator ${Math.round(porsi * 100)}%.`);
  const tw = Array.isArray(p.twist) ? p.twist.filter(s) : [];
  if (baru) { // paket v1.2: satu misteri, lima ketukan
    const it = p.inti || {};
    ['kejanggalan', 'semua_mengira', 'ternyata', 'oh_iya'].forEach(k => { if (!s(it[k])) merah.push(`inti.${k} kosong.`); });
    if (kata(it.ternyata) > 25) kuning.push(`inti.ternyata ${kata(it.ternyata)} kata: jawaban yang butuh banyak kata biasanya terlalu rumit untuk penonton.`);
    const urut = ad.map(a => BEAT_BARU.indexOf(a.beat));
    ['kejanggalan', 'jawaban', 'penutup'].forEach(b => { if (!ad.some(a => a.beat === b)) merah.push(`Tidak ada adegan ber-beat "${b}" (lima ketukan: kejanggalan, dugaan, petunjuk, jawaban, penutup).`); });
    ['dugaan', 'petunjuk'].forEach(b => { if (!ad.some(a => a.beat === b)) kuning.push(`Tidak ada adegan ber-beat "${b}".`); });
    if (urut.some((v, i) => v >= 0 && i && urut.slice(0, i).some(w => w > v && !(w === 2 && v === 1)))) kuning.push('Urutan ketukan tidak runtut (kejanggalan → dugaan → petunjuk → jawaban → penutup).');
    if (ad[0] && ad[0].beat !== 'kejanggalan') kuning.push('Adegan pertama sebaiknya ber-beat "kejanggalan".');
    // v1.3: kalimat jembatan saat pindah tempat, dan cek mandiri penulis
    ad.forEach((a, i) => { if (!i || a.lokasi === ad[i - 1].lokasi || !kitab.lokasi[a.lokasi]) return; const b0 = (a.baris || [])[0]; const kata2 = String(kitab.lokasi[a.lokasi].nama || a.lokasi).toLowerCase().split(/[^a-z0-9]+/).filter(k => k.length >= 4 && !['depan', 'dalam', 'bersama'].includes(k));
      if (b0 && kata2.length && !kata2.some(k => s(b0.teks).toLowerCase().includes(k)) && !/\b(ke|di|sampai|pindah|malamnya|paginya|sorenya|besoknya|lalu)\b/i.test(s(b0.teks))) kuning.push(`Adegan ${a.no ?? i + 1} pindah ke ${kitab.lokasi[a.lokasi].nama} tanpa kalimat jembatan (baris pertamanya tidak menyebut tempat baru).`); });
    if (!p.cek_mandiri) kuning.push('Paket tanpa "cek_mandiri": penulis belum mengecek naskah sebagai tiga penonton dan merevisi sekali.');
    const tokohUnik = new Set(ad.flatMap(a => (a.tokoh || []).map(t => t.id)).filter(x => x !== narator)); if (tokohUnik.size > 4) kuning.push(`${tokohUnik.size} tokoh tampil sepanjang episode; penonton sulit mengikuti lebih dari 3–4 wajah.`);
  } else if (tw.length < 1) kuning.push('Paket lama tanpa "inti" dan tanpa twist.');
  if (!s(p.pertanyaan_penutup).endsWith('?')) merah.push('"pertanyaan_penutup" harus berupa pertanyaan (diakhiri "?").');
  if (!baru) { const esk = ad.filter(a => a.beat === 'eskalasi').length; if (ad.length && esk < 3) kuning.push(`Beat eskalasi ${esk} (ideal 3–4).`); }
  const lb = p.label || {};
  if (!['keresahan', 'tren', 'tema'].includes(lb.sumber_ide)) merah.push('label.sumber_ide harus keresahan, tren, atau tema.');
  if (lb.sumber_ide === 'tren' && !s(lb.jembatan_perilaku)) merah.push('Ide dari tren wajib punya label.jembatan_perilaku.');
  const terlarang = s(kitab.kata_terlarang).split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  const semuaTeks = JSON.stringify(p).toLowerCase();
  terlarang.forEach(k => { if (new RegExp(`\\b${k}\\b`).test(semuaTeks)) merah.push(`Kata terlarang "${k}" muncul.`); });
  if (/marvel|avengers|spider-?man|naruto|one piece|doraemon|pokemon|upin|ipin/i.test(semuaTeks)) merah.push('Ada nama karya orang lain (Marvel, anime, kartun). Hapus.');
  if (!s(p.youtube?.judul)) merah.push('youtube.judul kosong.');
  if (!s(p.youtube?.deskripsi)) kuning.push('youtube.deskripsi kosong.');
  ['ig', 'tiktok', 'fb'].forEach(k => { if (!s(p.caption?.[k])) kuning.push(`caption.${k} kosong.`); });
  if (!p.komik || !Array.isArray(p.komik.beat) || p.komik.beat.length < 5) kuning.push('komik.beat kurang dari 5 halaman; adaptor komik akan meminta AI melengkapinya.');
  if (F.bab) { const nb = ad.filter(a => s(a.bab)).length; if (nb < 3) kuning.push(`Hanya ${nb} bab (video panjang idealnya ${F.bab[0]}–${F.bab[1]} bab, tulis "bab" di adegan pertama tiap bab).`); }
  const d = perkiraanDurasi(p);
  if (d > F.merah) merah.push(`Perkiraan durasi ${Math.round(d)} detik, lewat batas ${F.merah} detik untuk ${F.nama} (target ${F.target[0]}–${F.target[1]}). Pangkas adegan atau kalimat.`);
  else if (d > F.target[1]) kuning.push(`Perkiraan durasi ${Math.round(d)} detik, di atas target ${F.target[0]}–${F.target[1]} detik.`);
  else if (d < F.target[0] - 10) kuning.push(`Perkiraan durasi ${Math.round(d)} detik, di bawah target ${F.target[0]}–${F.target[1]} detik.`);
  biru.push(`Perkiraan durasi ${Math.round(d)} detik${LAJU.n ? ` (belajar dari ${LAJU.n} episode bersuara)` : ''} · ${ad.length} adegan · penutur: ${[...penutur].map(x => kitab.tokoh[x]?.nama || x).join(', ')}.`);
  return { merah, kuning, biru, kurang: [...kurang] };
}

export function periksaNilaiIde(d, n, format = 'shorts') {
  const KR = format === 'panjang' ? KRITERIA_IDE_PANJANG : KRITERIA_IDE;
  const arr = Array.isArray(d?.nilai) ? d.nilai : [];
  if (!arr.length) throw new Error('JSON tidak berisi "nilai".');
  return arr.map(x => {
    const kr = x.kriteria || {}, vals = Object.keys(KR).map(k => +kr[k]).filter(v => !isNaN(v));
    const min = vals.length ? Math.min(...vals) : 0, rata = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    return { no: +x.no, kriteria: kr, min, rata: Math.round(rata * 10) / 10, lolos: min >= NILAI_MIN, alasan: s(x.alasan), perbaikan: s(x.perbaikan) };
  }).filter(x => x.no >= 1 && x.no <= n);
}
export function periksaNilaiPaket(d, format = 'shorts') {
  const KR = format === 'panjang' ? KRITERIA_PAKET_PANJANG : KRITERIA_PAKET;
  if (d?.format !== 'nilai-paket' && !d?.kriteria) throw new Error('Bukan jawaban nilai paket.');
  const kr = d.kriteria || {}, vals = Object.keys(KR).map(k => +kr[k]).filter(v => !isNaN(v));
  const min = vals.length ? Math.min(...vals) : 0, rata = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  return { kriteria: kr, min, rata: Math.round(rata * 10) / 10, lolos: min >= NILAI_MIN && d.uji_3_detik !== false, uji3: d.uji_3_detik !== false, adegan: d.adegan || [], perbaikan: d.perbaikan || [] };
}
export function periksaIde(d) {
  const arr = Array.isArray(d?.ide) ? d.ide : [];
  if (!arr.length) throw new Error('JSON tidak berisi daftar "ide".');
  return arr.map((x, i) => {
    const catat = [];
    if (!/,\s*kok\s+/i.test(s(x.judul)) || !s(x.judul).endsWith('?')) catat.push('judul belum memakai pola kejanggalan');
    if (x.sumber_ide === 'tren' && (!s(x.jembatan_perilaku) || x.tanpa_tren_tetap_jalan === false)) catat.push('ide tren tanpa jembatan perilaku atau tidak jalan tanpa tren: ditolak');
    if (kata(x.teks_frame_pertama) > 6) catat.push('frame pertama > 6 kata');
    if (kata(x.kalimat_pertama) > 8) catat.push('kalimat pertama > 8 kata');
    if (!s(x.ternyata) || !s(x.kejanggalan) || !s(x.oh_iya)) catat.push('kejanggalan, jawaban, atau kalimat "oh iya" kosong: ditolak');
    else if (kata(x.ternyata) > 20) catat.push(`jawaban ${kata(x.ternyata)} kata, kemungkinan terlalu rumit`);
    return { ...x, no: i + 1, catatan: catat, tolak: catat.some(c => c.includes('ditolak')) };
  });
}

/* ---------- juri penonton (v1.2) ---------- */
export function periksaPenonton(d, jumlahBaris = 999) {
  const arr = Array.isArray(d?.penonton) ? d.penonton : null;
  if (d?.format !== 'nilai-penonton' && !arr) throw new Error('Bukan jawaban juri penonton (format "nilai-penonton").');
  if (!arr || arr.length < 3) throw new Error(`Jawaban berisi ${arr ? arr.length : 0} penonton, seharusnya 3.`);
  const angka = v => { const n = parseInt(v, 10); return isNaN(n) ? null : n; };
  const penonton = arr.slice(0, 3).map(p => ({
    nama: s(p.nama) || 'Penonton', cerita_ulang: s(p.cerita_ulang), momen: s(p.momen), komentar: s(p.komentar),
    oh_iya: p.oh_iya === true || p.oh_iya === 'true' || p.oh_iya === 'ya',
    pergi_di_baris: angka(p.pergi_di_baris) && angka(p.pergi_di_baris) >= 1 ? Math.min(jumlahBaris, angka(p.pergi_di_baris)) : null,
    baris_bingung: (Array.isArray(p.baris_bingung) ? p.baris_bingung : []).map(b => typeof b === 'object' ? { no: angka(b.no), kenapa: s(b.kenapa) } : { no: angka(b), kenapa: '' }).filter(b => b.no >= 1 && b.no <= jumlahBaris)
  }));
  if (penonton.some(p => !p.cerita_ulang)) throw new Error('Ada penonton tanpa cerita ulang.');
  return { penonton, saran: (Array.isArray(d.saran) ? d.saran : []).map(s).filter(Boolean) };
}
export function periksaCocok(d) {
  const arr = Array.isArray(d?.cocok) ? d.cocok : null;
  if (!arr || !arr.length) throw new Error('Bukan jawaban cek inti (format "cocok-inti").');
  return { cocok: arr.map(c => ({ nama: s(c.nama), cocok: c.cocok === true || c.cocok === 'true' || c.cocok === 'ya', alasan: s(c.alasan) })) };
}
/* v1.3: lolos bila minimal 2 dari 3 penonton MENANGKAP INTI (cek inti cocok) DAN merasakan momen "oh iya".
   Baris membingungkan dan penonton yang pergi tidak lagi menggagalkan: jadi saran perbaikan (boleh diabaikan). */
export const LOLOS_MIN = 2;
export function nilaiPenonton(h, c) {
  if (!h) return null;
  const bingung = h.penonton.reduce((x, p) => x + p.baris_bingung.length, 0), habis = h.penonton.filter(p => !p.pergi_di_baris).length, oh = h.penonton.filter(p => p.oh_iya).length;
  const cocokNama = c ? new Set(c.cocok.filter(x => x.cocok).map(x => x.nama.toLowerCase())) : null;
  const cocok = c ? c.cocok.filter(x => x.cocok).length : null;
  // penonton yang menangkap inti dan merasakan "oh iya" sekaligus (dicocokkan lewat nama; bila nama tidak cocok, lewat urutan)
  const tangkap = c ? h.penonton.filter((p, i) => p.oh_iya && (cocokNama.has(p.nama.toLowerCase()) || (!c.cocok.some(x => x.nama.toLowerCase() === p.nama.toLowerCase()) && c.cocok[i]?.cocok))).length : null;
  const alasan = [], saran = [];
  if (c && tangkap < LOLOS_MIN) alasan.push(`baru ${tangkap} dari 3 penonton yang menangkap inti sekaligus merasakan momen "oh iya" (minimal ${LOLOS_MIN})`);
  if (bingung) saran.push(`${bingung} baris membingungkan`);
  if (habis < 3) saran.push(`${3 - habis} penonton pergi sebelum habis`);
  if (oh < 3) saran.push(`${3 - oh} penonton tidak merasakan momen "oh iya"`);
  if (c && cocok < h.penonton.length) saran.push(`${h.penonton.length - cocok} penonton salah menangkap jawabannya`);
  return { bingung, habis, oh, cocok, tangkap, lolos: c ? tangkap >= LOLOS_MIN : false, tungguCocok: !c, alasan, saran };
}
