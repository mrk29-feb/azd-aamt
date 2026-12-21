/* Studio Kos · suara. AI Studio hanya bisa 2 suara per rekaman dan tidak bisa ganti suara di tengah file, jadi naskah
   suara dipecah jadi blok berurutan yang masing-masing berisi maksimal 2 penutur (biasanya narator + 1 tokoh = 1 blok).
   Antar adegan diberi penanda [jeda panjang] (±1,5 detik) supaya potongan adegan bisa ditemukan otomatis. */
const s = v => String(v ?? '').trim();
export const PENANDA_JEDA = '[jeda panjang]';

/* daftar baris berurutan: { a: indeks adegan, j: indeks baris, oleh, teks, gaya } */
export function barisRata(paket) {
  const out = [];
  (paket.adegan || []).forEach((a, ai) => (a.baris || []).forEach((b, j) => out.push({ a: ai, j, oleh: b.oleh, teks: s(b.teks), gaya: s(b.gaya), ekspresi: b.ekspresi })));
  return out;
}
/* blok rakus: tambah baris selama penutur dalam blok ≤ 2 */
export function susunBlok(paket) {
  const br = barisRata(paket), blok = []; let cur = null;
  br.forEach((b, i) => {
    if (!cur || (!cur.penutur.includes(b.oleh) && cur.penutur.length >= 2)) { cur = { penutur: [], baris: [] }; blok.push(cur); }
    if (!cur.penutur.includes(b.oleh)) cur.penutur.push(b.oleh);
    cur.baris.push(i);
  });
  return { baris: br, blok };
}
function suasanaAdegan(a) {
  const bagian = [];
  if (a.beat === 'twist3' || a.palet === 'haru') bagian.push('haru dan pelan');
  else if (a.beat === 'pertanyaan') bagian.push('penasaran, memancing rasa ingin tahu');
  else if (a.beat === 'eskalasi') bagian.push('makin tegang dan cepat');
  else if (a.beat && a.beat.startsWith('twist')) bagian.push('terkejut lalu mencerna');
  if (a.musik === 'lucu') bagian.push('jenaka');
  if (a.musik === 'misteri' || a.waktu === 'malam') bagian.push('agak berbisik, misterius');
  return bagian.join(', ');
}
/* kartu AI Studio untuk satu blok */
export function kartuBlok(paket, kitab, susun, bi) {
  const b = susun.blok[bi], br = susun.baris, nama = id => kitab.tokoh[id]?.nama || id;
  const pen = b.penutur.map(id => ({ id, nama: nama(id).replace(/\s+/g, ''), tampil: nama(id), suara: kitab.tokoh[id]?.suara || 'Achird', gaya: kitab.tokoh[id]?.gaya_bicara || '' }));
  const lines = []; let adeganLalu = null;
  b.baris.forEach((i, n) => {
    const x = br[i];
    if (adeganLalu !== null && x.a !== adeganLalu) lines.push(PENANDA_JEDA);
    adeganLalu = x.a;
    const p = pen.find(q => q.id === x.oleh);
    lines.push(`${p.nama}: ${x.gaya ? `[${x.gaya}] ` : ''}${x.teks}`);
  });
  const adeganDi = [...new Set(b.baris.map(i => br[i].a))];
  const gaya = `Bahasa Indonesia sehari-hari yang santai dan hidup, seperti cerita teman di tongkrongan, bukan pembaca berita. ${pen.map(p => `${p.nama}: ${p.gaya}.`).join(' ')} Ikuti arahan di dalam kurung siku di awal tiap baris (jangan dibacakan). Setiap tanda ${PENANDA_JEDA} berarti diam sekitar 1,5 detik sebelum lanjut. Suasana: ${adeganDi.map(ai => `adegan ${ai + 1} ${suasanaAdegan(paket.adegan[ai]) || 'santai'}`).join('; ')}.`;
  return { penutur: pen, gaya, naskah: lines.join('\n'), adegan: adeganDi, jumlahBaris: b.baris.length, mode: pen.length > 1 ? 'multi' : 'tunggal' };
}

/* ---------- olah audio ---------- */
export const SR = 44100;
export async function dekode(blob) {
  const ac = new OfflineAudioContext(1, 1, SR);
  return await ac.decodeAudioData(await blob.arrayBuffer());
}
/* gabung beberapa AudioBuffer jadi satu Float32Array mono 44,1 kHz */
export function gabungMono(buffers, jedaDetik = 0.25) {
  const parts = buffers.map(b => {
    const n = Math.round(b.duration * SR), out = new Float32Array(n), ch = b.numberOfChannels, r = b.sampleRate / SR;
    const data = Array.from({ length: ch }, (_, c) => b.getChannelData(c));
    for (let i = 0; i < n; i++) { const x = i * r, j = Math.min(b.length - 1, Math.floor(x)), j2 = Math.min(b.length - 1, j + 1), f = x - j; let v = 0; for (let c = 0; c < ch; c++) v += data[c][j] * (1 - f) + data[c][j2] * f; out[i] = v / ch; }
    return out;
  });
  // jeda boleh satu angka untuk semua sambungan, atau larik per sambungan (mis. 1,5 detik antar adegan)
  const jd = i => Math.round((Array.isArray(jedaDetik) ? (jedaDetik[i] ?? 0.25) : jedaDetik) * SR);
  const total = parts.reduce((a, p, i) => a + p.length + (i < parts.length - 1 ? jd(i) : 0), 0);
  const out = new Float32Array(total), awal = []; let o = 0;
  parts.forEach((p, i) => { awal.push(o / SR); out.set(p, o); o += p.length + (i < parts.length - 1 ? jd(i) : 0); });
  return { data: out, awal, dur: total / SR };
}
/* susunan untuk suara lewat API: satu potongan = baris-baris berurutan dalam SATU adegan dengan maksimal 2 penutur.
   Batas adegan selalu jadi batas potongan, jadi jeda 1,5 detik antar adegan dipasang dasbor sendiri (tepat). */
export function susunPerAdegan(paket) {
  const br = barisRata(paket), blok = []; let cur = null;
  br.forEach((b, i) => {
    if (!cur || br[i - 1].a !== b.a || (!cur.penutur.includes(b.oleh) && cur.penutur.length >= 2)) { cur = { penutur: [], baris: [], adegan: b.a }; blok.push(cur); }
    if (!cur.penutur.includes(b.oleh)) cur.penutur.push(b.oleh);
    cur.baris.push(i);
  });
  const jeda = blok.slice(0, -1).map((b, i) => blok[i + 1].adegan !== b.adegan ? 1.5 : 0.35);
  return { baris: br, blok, jeda, mode: 'api' };
}
/* samakan keras suara: RMS bagian bersuara ke sekitar −18 dBFS, puncak dibatasi −1 dBFS */
export function normalkan(data) {
  let jum = 0, n = 0, puncak = 0;
  for (let i = 0; i < data.length; i += 4) { const v = Math.abs(data[i]); if (v > puncak) puncak = v; if (v > 0.02) { jum += v * v; n++; } }
  for (let i = 1; i < data.length; i += 4) { const v = Math.abs(data[i]); if (v > puncak) puncak = v; }
  if (!n) return 1;
  const rms = Math.sqrt(jum / n), target = 0.126; // −18 dBFS
  let g = target / rms; if (puncak * g > 0.89) g = 0.89 / puncak;
  for (let i = 0; i < data.length; i++) data[i] *= g;
  return g;
}
/* amplop 100 Hz */
export function amplop(data, hz = 100) {
  const step = Math.round(SR / hz), n = Math.ceil(data.length / step), out = new Float32Array(n);
  for (let k = 0; k < n; k++) { let m = 0; const a = k * step, b = Math.min(data.length, a + step); for (let i = a; i < b; i++) { const v = Math.abs(data[i]); if (v > m) m = v; } out[k] = m; }
  return out;
}
/* cari jeda (diam) dalam rentang [t0,t1], kembalikan [{a,b,dur}] */
export function cariJeda(env, t0, t1, hz = 100, minDur = 0.18) {
  const a0 = Math.floor(t0 * hz), a1 = Math.min(env.length, Math.ceil(t1 * hz));
  const urut = Array.from(env.slice(a0, a1)).sort((x, y) => x - y), p95 = urut[Math.floor(urut.length * 0.95)] || 0;
  const amb = Math.max(0.012, p95 * 0.08), out = []; let mulai = -1;
  for (let k = a0; k <= a1; k++) {
    const diam = k < a1 && env[k] < amb;
    if (diam && mulai < 0) mulai = k;
    if (!diam && mulai >= 0) { const dur = (k - mulai) / hz; if (dur >= minDur && mulai > a0 && k < a1) out.push({ a: mulai / hz, b: k / hz, dur }); mulai = -1; }
  }
  return out;
}
/* potong otomatis v3.
   1) Batas blok (potongan API per adegan, atau file WAV per blok) sudah pasti dari penggabungan: tidak ditebak ulang.
   2) Di dalam satu blok yang berisi beberapa adegan (cara manual satu WAV), jangkar adegan dipilih SEKALIGUS dengan
      pemrograman dinamis: kumpulan jeda yang panjang DAN letaknya cocok dengan perkiraan durasi tiap adegan dari
      jumlah hurufnya. Jeda di tengah adegan tidak bisa "mencuri" batas adegan karena urutan dan posisinya dinilai bersama.
   3) Di dalam adegan, waktu dibagi menurut jumlah huruf tiap baris, lalu tiap batas ditempelkan ke jeda terdekat
      (perkiraan dihitung ulang dari sisa waktu setelah tiap tempelan, jadi salah satu batas tidak menyeret yang lain). */
export const bobotTeks = t => s(t).replace(/[^\p{L}\p{N}]/gu, '').length + 3;
function batasSuara(env, t0, t1, hz) {
  let s0 = t0, s1 = t1; const amb = 0.02;
  for (let k = Math.floor(t0 * hz); k < t1 * hz; k++) if (env[k] > amb) { s0 = k / hz; break; }
  for (let k = Math.floor(t1 * hz) - 1; k > t0 * hz; k--) if (env[k] > amb) { s1 = (k + 1) / hz; break; }
  return [s0, s1];
}
/* pilih K jeda berurutan dari kandidat, memaksimalkan jumlah nilai (panjang jeda × kecocokan posisi) */
function jangkarDp(kand, harapan, sigma) {
  const K = harapan.length, C = kand.length; if (!K) return []; if (C < K) return null;
  const nilai = (j, c) => { const m = (kand[c].a + kand[c].b) / 2, z = (m - harapan[j]) / sigma; return Math.pow(kand[c].dur, 1.5) * Math.exp(-z * z / 2) + 1e-6; };
  const dp = Array.from({ length: K }, () => new Float64Array(C).fill(-Infinity)), dari = Array.from({ length: K }, () => new Int32Array(C).fill(-1));
  for (let c = 0; c < C; c++) dp[0][c] = Math.log(nilai(0, c));
  for (let j = 1; j < K; j++) { let best = -Infinity, bi = -1; for (let c = 0; c < C; c++) { if (c > 0 && dp[j - 1][c - 1] > best) { best = dp[j - 1][c - 1]; bi = c - 1; } if (bi >= 0) { dp[j][c] = best + Math.log(nilai(j, c)); dari[j][c] = bi; } } }
  let c = -1, m = -Infinity; for (let x = 0; x < C; x++) if (dp[K - 1][x] > m) { m = dp[K - 1][x]; c = x; }
  if (c < 0 || m === -Infinity) return null;
  const out = new Array(K); for (let j = K - 1; j >= 0; j--) { out[j] = kand[c]; c = dari[j][c]; }
  return out;
}
/* batas baris di dalam satu adegan: teks dipecah per kalimat (titik, tanya, seru), lalu deretan jeda dicocokkan ke
   batas kalimat dengan pemrograman dinamis supaya panjang tiap kalimat sebanding jumlah hurufnya. Jeda yang tidak
   terpakai (koma, napas) dilewati. Hasil: batas antarbaris [a,b] sebanyak jumlah baris − 1. */
function potongRuas(jeda, teks, rA, rB) {
  const n = teks.length; if (n < 2) return [];
  const unit = []; teks.forEach((t, li) => { const pc = s(t).split(/(?<=[.?!…])\s+/).filter(Boolean); pc.forEach((x, k) => unit.push({ li, w: bobotTeks(x), akhirBaris: k === pc.length - 1 })); });
  const kand = jeda.filter(j => j.a > rA + 0.15 && j.b < rB - 0.15 && j.dur >= 0.12);
  const coba = (U) => {
    const K = U.length - 1, C = kand.length; if (C < K) return null;
    const totW = U.reduce((x, u) => x + u.w, 0), laju = Math.max(0.01, (rB - rA - 0.45 * K) / totW);
    const biaya = (u, mulai, akhir) => { const d = Math.max(0.05, akhir - mulai), r = Math.log(d / (U[u].w * laju)); return r * r * (U[u].akhirBaris ? 1 : 0.8); };
    const lewati = (c0, c1) => { let x = 0; for (let c = c0; c < c1; c++) x += Math.max(0, kand[c].dur - 0.2) * 6; return x; };
    const f = Array.from({ length: K }, () => new Float64Array(C).fill(Infinity)), dari = Array.from({ length: K }, () => new Int32Array(C).fill(-1));
    for (let c = 0; c < C; c++) f[0][c] = biaya(0, rA, kand[c].a) + lewati(0, c);
    for (let u = 1; u < K; u++) for (let c = u; c < C; c++) for (let p = u - 1; p < c; p++) { if (f[u - 1][p] === Infinity) continue; const v = f[u - 1][p] + biaya(u, kand[p].b, kand[c].a) + lewati(p + 1, c); if (v < f[u][c]) { f[u][c] = v; dari[u][c] = p; } }
    let best = Infinity, bc = -1; for (let c = K - 1; c < C; c++) { const v = f[K - 1][c] + biaya(K, kand[c].b, rB) + lewati(c + 1, C); if (v < best) { best = v; bc = c; } }
    if (bc < 0) return null;
    const pilih = new Array(K); for (let u = K - 1, c = bc; u >= 0; u--) { pilih[u] = kand[c]; c = dari[u][c]; }
    return U.map((u, i) => i < K && u.akhirBaris ? [pilih[i].a, pilih[i].b] : null).filter(Boolean);
  };
  let hasil = coba(unit);
  if (!hasil) hasil = coba(teks.map((t, li) => ({ li, w: bobotTeks(t), akhirBaris: true }))); // tidak cukup jeda: pakai baris utuh
  if (hasil && hasil.length === n - 1) return hasil;
  // cadangan terakhir: bagi menurut huruf
  const w = teks.map(bobotTeks), tot = w.reduce((x, y) => x + y, 0), out = []; let acc = 0;
  for (let i = 0; i < n - 1; i++) { acc += w[i]; const t = rA + (rB - rA) * acc / tot; out.push([t - 0.05, t + 0.05]); }
  return out;
}
export function potongOtomatis(env, susun, awalBlok, durBlok, hz = 100) {
  const potong = new Array(susun.baris.length);
  susun.blok.forEach((b, bi) => {
    const t0 = awalBlok[bi], t1 = t0 + durBlok[bi], idx = b.baris, n = idx.length, B = i => susun.baris[idx[i]];
    const [s0, s1] = batasSuara(env, t0, t1, hz);
    if (n === 1) { potong[idx[0]] = [s0, s1]; return; }
    const jeda = cariJeda(env, s0, s1, hz, 0.1), w = idx.map(i => bobotTeks(susun.baris[i].teks));
    // kelompok adegan di dalam blok
    const grup = []; idx.forEach((_, i) => { if (!i || B(i).a !== B(i - 1).a) grup.push([]); grup[grup.length - 1].push(i); });
    let ruas = [[s0, s1]];
    if (grup.length > 1) {
      const wg = grup.map(g => g.reduce((x, i) => x + w[i], 0)), totW = wg.reduce((x, y) => x + y, 0), K = grup.length - 1;
      const laju = Math.max(0.01, (s1 - s0 - K * 1.2) / totW), harapan = []; let t = s0;
      for (let j = 0; j < K; j++) { t += wg[j] * laju; harapan.push(t + 0.6); t += 1.2; }
      const kand = jeda.filter(j => j.dur >= 0.3);
      const pilih = jangkarDp(kand, harapan, Math.max(1.5, (s1 - s0) * 0.08)) || jangkarDp(jeda, harapan, Math.max(1.5, (s1 - s0) * 0.08));
      ruas = []; let a = s0;
      for (let j = 0; j < K; j++) { const x = pilih ? pilih[j] : { a: harapan[j] - 0.5, b: harapan[j] + 0.5 }; ruas.push([a, x.a]); a = x.b; }
      ruas.push([a, s1]);
    }
    grup.forEach((g, gi) => {
      const [rA, rB] = ruas[gi], bt = potongRuas(jeda, g.map(i => B(i).teks), rA, rB);
      g.forEach((i, k) => { potong[idx[i]] = [k === 0 ? rA : bt[k - 1][1], k === g.length - 1 ? rB : bt[k][0]]; });
    });
  });
  return potong;
}
/* tanda baris yang terlalu pendek ATAU terlalu panjang dibanding laju bicara median seluruh episode */
export function cekPotong(susun, potong) {
  const laju = susun.baris.map((b, i) => (potong[i][1] - potong[i][0]) / bobotTeks(b.teks)).filter(x => x > 0).sort((x, y) => x - y);
  const med = laju[Math.floor(laju.length / 2)] || 0.07;
  return susun.baris.map((b, i) => { const d = potong[i][1] - potong[i][0], rasio = d / Math.max(0.05, bobotTeks(b.teks) * med); return { rasio, aneh: rasio < 0.7 || rasio > 1.45 || d < 0.35 }; });
}
/* blok AI Studio (Playground baru: satu "speech block" per giliran, pilihan Speaker dan Style di tiap blok).
   Baris berurutan dari penutur yang sama dalam satu adegan digabung jadi satu blok. Akhir adegan diberi <long pause>. */
export function blokAIStudio(paket, kitab, susun, bi) {
  const b = susun.blok[bi], br = susun.baris, nama = id => kitab.tokoh[id]?.nama || id;
  const penutur = b.penutur.map((id, k) => ({ id, label: `Speaker ${k + 1}`, nama: nama(id), suara: kitab.tokoh[id]?.suara || 'Achird' }));
  const adegan = [];
  b.baris.forEach((i, n) => {
    const x = br[i], a = paket.adegan[x.a] || {};
    let ad = adegan[adegan.length - 1]; if (!ad || ad.no !== x.a) { ad = { no: x.a, suasana: suasanaAdegan(a) || 'santai', lokasi: kitab.lokasi[a.lokasi]?.nama || a.lokasi, blok: [] }; adegan.push(ad); }
    const p = penutur.find(q => q.id === x.oleh), akhir = ad.blok[ad.blok.length - 1];
    if (akhir && akhir.id === x.oleh) { akhir.teks += ' ' + x.teks; if (x.gaya && !akhir.gaya.includes(x.gaya)) akhir.gaya.push(x.gaya); akhir.baris.push(i); }
    else ad.blok.push({ id: x.oleh, label: p.label, nama: p.nama, suara: p.suara, teks: x.teks, gaya: x.gaya ? [x.gaya] : [], baris: [i] });
  });
  adegan.forEach((ad, k) => { ad.blok.forEach(q => q.style = q.gaya.join(', lalu ')); if (k < adegan.length - 1) { const q = ad.blok[ad.blok.length - 1]; q.teks += ' <long pause>'; } });
  return { penutur, adegan, jumlah: adegan.reduce((x, a) => x + a.blok.length, 0) };
}
/* waktu kata per baris (sebanding jumlah huruf) */
export function waktuKata(teks, t0, t1) {
  const w = s(teks).split(/\s+/).filter(Boolean), bobot = w.map(x => x.replace(/[^\p{L}\p{N}]/gu, '').length + 1.5), tot = bobot.reduce((a, b) => a + b, 0) || 1;
  let acc = 0; return w.map((x, i) => { const a = t0 + (t1 - t0) * acc / tot; acc += bobot[i]; return { w: x, a, b: t0 + (t1 - t0) * acc / tot }; });
}
/* waktu kata mengikuti suara asli (v1.3): di dalam satu baris, jeda yang benar-benar diam (koma, titik, napas) tidak
   diberi kata. Batas frasa (tanda baca) ditempelkan ke jeda yang paling cocok dengan pemrograman dinamis, lalu kata
   di tiap frasa dibagi hanya ke bagian yang bersuara. Tanpa amplop suara: sama seperti waktuKata (sebanding huruf). */
export function waktuKataSuara(teks, t0, t1, env, hz = 100) {
  const w = s(teks).split(/\s+/).filter(Boolean); if (!env || !w.length || t1 - t0 < 0.3) return waktuKata(teks, t0, t1);
  const bobot = w.map(x => x.replace(/[^\p{L}\p{N}]/gu, '').length + 1.5);
  // jeda diam di dalam baris (ambang dari puncak suara baris itu sendiri)
  const a0 = Math.max(0, Math.floor(t0 * hz)), a1 = Math.min(env.length, Math.ceil(t1 * hz)); if (a1 - a0 < 5) return waktuKata(teks, t0, t1);
  const urut = Array.from(env.slice(a0, a1)).sort((x, y) => x - y), p90 = urut[Math.floor(urut.length * 0.9)] || 0, amb = Math.max(0.01, p90 * 0.1);
  const jeda = []; let m = -1;
  for (let k = a0; k <= a1; k++) { const diam = k < a1 && env[k] < amb; if (diam && m < 0) m = k; if (!diam && m >= 0) { const a = m / hz, b = k / hz; if (b - a >= 0.12 || (b - a >= 0.03 && (a <= t0 + 0.011 || b >= t1 - 0.011))) jeda.push({ a, b, dur: b - a }); m = -1; } }
  // awal dan akhir suara sesungguhnya di dalam baris
  let s0 = t0, s1 = t1; const kepala = jeda.find(j => j.a <= t0 + 0.011), ekor = jeda.find(j => j.b >= t1 - 0.011);
  if (kepala) s0 = Math.min(kepala.b, t1 - 0.2); if (ekor && ekor !== kepala) s1 = Math.max(ekor.a, s0 + 0.2);
  const dalam = jeda.filter(j => j.dur >= 0.12 && j.a > s0 + 0.05 && j.b < s1 - 0.05);
  // frasa: dipisah setelah kata bertanda baca
  const fr = []; let cur = [];
  w.forEach((x, i) => { cur.push(i); if (/[.,!?;:…]["')]*$/.test(x) && i < w.length - 1) { fr.push(cur); cur = []; } }); if (cur.length) fr.push(cur);
  const wf = fr.map(f => f.reduce((x, i) => x + bobot[i], 0));
  // pilih jeda untuk tiap batas frasa (boleh tidak ada jeda: batas jatuh di tengah suara)
  const K = fr.length - 1, batas = [];
  if (K > 0 && dalam.length) {
    const totW = wf.reduce((x, y) => x + y, 0), harap = []; let acc = 0; const bersih = s1 - s0 - dalam.reduce((x, j) => x + j.dur, 0);
    for (let k = 0; k < K; k++) { acc += wf[k]; harap.push(acc / totW); }
    // posisi jeda dalam "waktu bersuara" kumulatif
    const posJ = dalam.map(j => { let v = j.a - s0; for (const q of dalam) if (q.b <= j.a) v -= q.dur; return Math.max(0, v) / Math.max(0.1, bersih); });
    const C = dalam.length, INF = 1e9, f = Array.from({ length: K + 1 }, () => new Float64Array(C + 1).fill(INF)), dari = Array.from({ length: K + 1 }, () => new Int32Array(C + 1).fill(-1));
    // f[k][c]: k batas pertama sudah ditempatkan, memakai jeda < c. Batas boleh "tanpa jeda" (biaya tetap).
    for (let c = 0; c <= C; c++) f[0][c] = 0;
    for (let k = 1; k <= K; k++) for (let c = 0; c <= C; c++) {
      if (c > 0 && f[k][c - 1] < f[k][c]) { f[k][c] = f[k][c - 1]; dari[k][c] = -2; } // jeda c-1 tidak dipakai
      const tanpa = f[k - 1][c] + 0.06; if (tanpa < f[k][c]) { f[k][c] = tanpa; dari[k][c] = -3; }
      if (c > 0) { const d = posJ[c - 1] - harap[k - 1], v = f[k - 1][c - 1] + d * d * 3 - Math.min(0.6, dalam[c - 1].dur) * 0.4; if (v < f[k][c]) { f[k][c] = v; dari[k][c] = c - 1; } }
    }
    const pakai = new Array(K).fill(null); for (let k = K, c = C; k > 0;) { const d = dari[k][c]; if (d === -2) c--; else if (d === -3) k--; else { pakai[k - 1] = dalam[d]; k--; c = d; } if (c < 0) break; }
    for (let k = 0; k < K; k++) batas.push(pakai[k]);
  } else for (let k = 0; k < K; k++) batas.push(null);
  // ruas waktu tiap frasa; frasa tanpa jeda di batasnya dibagi menurut huruf di ruas bersama
  const ruas = []; let mulai = s0, kel = [];
  const tutupKel = (akhir) => { const tot = kel.reduce((x, i) => x + wf[i], 0) || 1; let t = mulai; kel.forEach(i => { const d = (akhir - mulai) * wf[i] / tot; ruas[i] = [t, t + d]; t += d; }); kel = []; };
  fr.forEach((_, i) => { kel.push(i); if (i < K && batas[i]) { tutupKel(batas[i].a); mulai = batas[i].b; } }); tutupKel(s1);
  // kata di tiap frasa: hanya di bagian bersuara (jeda diam lain di dalam frasa dilewati)
  const out = new Array(w.length);
  fr.forEach((f, i) => {
    const [ra, rb] = ruas[i], diam = dalam.filter(j => j.a >= ra + 0.02 && j.b <= rb - 0.02 && !batas.includes(j)), bag = []; let t = ra;
    diam.forEach(j => { if (j.a > t) bag.push([t, j.a]); t = j.b; }); if (rb > t) bag.push([t, rb]);
    const panjang = bag.reduce((x, [a, b]) => x + b - a, 0) || (rb - ra), tot = f.reduce((x, k) => x + bobot[k], 0) || 1;
    const peta = u => { let sisa = u * panjang; for (const [a, b] of bag) { if (sisa <= b - a + 1e-9) return a + sisa; sisa -= b - a; } return rb; };
    let acc = 0; f.forEach(k => { const a = peta(acc / tot); acc += bobot[k]; out[k] = { w: w[k], a, b: peta(acc / tot) }; });
  });
  return out;
}
/* WAV 16-bit dari Float32 mono */
export function keWav(data, sr = SR) {
  const buf = new ArrayBuffer(44 + data.length * 2), v = new DataView(buf), tulis = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  tulis(0, 'RIFF'); v.setUint32(4, 36 + data.length * 2, true); tulis(8, 'WAVE'); tulis(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); tulis(36, 'data'); v.setUint32(40, data.length * 2, true);
  for (let i = 0; i < data.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, data[i])) * 0x7fff, true);
  return new Blob([buf], { type: 'audio/wav' });
}

/* ---------- rapatkan suara & lewati adegan (tidak merusak: suara asli tetap tersimpan, hasil dihitung ulang tiap kali) ----------
   rencanaRapat menghitung bagian yang dibuang (adegan yang dilewati, jeda panjang yang dipendekkan) pada garis waktu asli;
   terapkanRapat menyusun suara baru, memetakan ulang garis potong (teks layar ikut), lalu bila diminta mempercepat
   tanpa mengubah nada (WSOLA). */
export const RAPAT = { jedaDalam: 0.5, jedaDalamJadi: 0.45, jedaAdegan: 0.8, awal: 0.25, akhir: 0.4 };
export function rencanaRapat({ env, dur, potong, baris, opsi = {} }) {
  const hz = 100, lewati = new Set(opsi.lewati || []), buang = [];
  const awalAdegan = new Map(); baris.forEach((b, i) => { if (!awalAdegan.has(b.a)) awalAdegan.set(b.a, i); });
  const urutA = [...awalAdegan.keys()].sort((x, y) => x - y);
  // 1) adegan dilewati: dari awal baris pertamanya sampai awal adegan berikutnya
  urutA.forEach((ai, k) => {
    if (!lewati.has(ai)) return;
    const a = k === 0 ? 0 : potong[awalAdegan.get(ai)][0], b = k < urutA.length - 1 ? potong[awalAdegan.get(urutA[k + 1])][0] : dur;
    buang.push([a, b]);
  });
  // 2) jeda panjang dipendekkan (hanya di bagian yang tidak dibuang)
  if (opsi.jeda) {
    const urut = Array.from(env).sort((x, y) => x - y), p95 = urut[Math.floor(urut.length * 0.95)] || 0.3, amb = Math.max(0.012, p95 * 0.08);
    const batasAdegan = urutA.slice(1).map(ai => potong[awalAdegan.get(ai)][0]);
    const kosong = []; let m = -1;
    for (let k = 0; k <= env.length; k++) { const diam = k < env.length && env[k] < amb; if (diam && m < 0) m = k; if (!diam && m >= 0) { kosong.push([m / hz, k / hz]); m = -1; } }
    for (const [a, b] of kosong) {
      const d = b - a; if (d < RAPAT.jedaDalam) continue;
      if (a <= 0.01) { if (d > RAPAT.awal) buang.push([0, b - RAPAT.awal]); continue; }
      if (b >= dur - 0.02) { if (d > RAPAT.akhir) buang.push([a + RAPAT.akhir, dur]); continue; }
      const antar = batasAdegan.some(t => t >= a - 0.05 && t <= b + 0.35), target = antar ? RAPAT.jedaAdegan : RAPAT.jedaDalamJadi;
      if (d > target + 0.05) buang.push([a + target / 2, b - target / 2]);
    }
  }
  // gabung & rapikan
  buang.sort((x, y) => x[0] - y[0]); const g = [];
  for (const [a, b] of buang) { const a2 = Math.max(0, a), b2 = Math.min(dur, b); if (b2 - a2 < 0.01) continue; if (g.length && a2 <= g[g.length - 1][1]) g[g.length - 1][1] = Math.max(g[g.length - 1][1], b2); else g.push([a2, b2]); }
  const simpan = []; let t = 0; for (const [a, b] of g) { if (a > t) simpan.push([t, a]); t = b; } if (t < dur) simpan.push([t, dur]);
  const cepat = opsi.cepat > 1 ? opsi.cepat : 1;
  const panjang = simpan.reduce((x, [a, b]) => x + b - a, 0);
  const peta = tt => { let o = 0; for (const [a, b] of simpan) { if (tt < a) return o / cepat; if (tt <= b) return (o + tt - a) / cepat; o += b - a; } return o / cepat; };
  const barisSimpan = baris.map((b, i) => i).filter(i => !lewati.has(baris[i].a));
  return { simpan, dibuang: g, dur: panjang / cepat, cepat, peta, barisSimpan, potong: barisSimpan.map(i => [peta(potong[i][0]), peta(potong[i][1])]) };
}
export function terapkanRapat(data, r) {
  const seg = r.simpan.map(([a, b]) => [Math.round(a * SR), Math.min(data.length, Math.round(b * SR))]);
  const n = seg.reduce((x, [a, b]) => x + Math.max(0, b - a), 0), out = new Float32Array(n), F = 96; let o = 0;
  for (const [a, b] of seg) {
    if (b <= a) continue; out.set(data.subarray(a, b), o);
    const m = Math.min(F, (b - a) >> 1); for (let i = 0; i < m; i++) { const g = i / m; out[o + i] *= g; out[o + (b - a) - 1 - i] *= g; } // sambungan halus (di dalam jeda)
    o += b - a;
  }
  return r.cepat > 1 ? percepat(out, r.cepat) : out;
}
/* WSOLA: percepat tanpa mengubah nada. Bingkai 40 ms, tumpang 50%, cari sambungan paling mirip ±7 ms. */
export function percepat(x, f) {
  if (!(f > 1)) return x;
  const N = Math.round(SR * 0.04) & ~1, Hs = N / 2, Ha = Hs * f, tol = Math.round(SR * 0.007), win = new Float32Array(N);
  for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
  const outLen = Math.floor((x.length - N) / Ha) * Hs + N, out = new Float32Array(Math.max(N, outLen));
  const L = Math.round(SR * 0.012), langkahK = 3, langkahD = 4; // panjang pembanding, jarang-sampel untuk kecepatan
  let prev = 0;
  for (let k = 0; ; k++) {
    const nom = Math.round(k * Ha); if (nom + N + tol >= x.length) break;
    let pos = nom;
    if (k > 0) {
      const acuan = prev + Hs; let e = 0; for (let i = 0; i < L; i += langkahK * 2) e += Math.abs(x[acuan + i] || 0);
      if (e > 1e-3 * L / (langkahK * 2)) {
        let best = -Infinity, bd = 0;
        const cari = (d0, d1, st) => { for (let d = d0; d <= d1; d += st) { const p = nom + d; if (p < 0) continue; let c = 0; for (let i = 0; i < L; i += langkahK) c += x[p + i] * x[acuan + i]; if (c > best) { best = c; bd = d; } } };
        cari(-tol, tol, langkahD); const kasar = bd; cari(kasar - langkahD + 1, kasar + langkahD - 1, 1);
        pos = nom + bd;
      }
    }
    const o = k * Hs; for (let i = 0; i < N; i++) out[o + i] += (x[pos + i] || 0) * win[i];
    prev = pos;
  }
  return out;
}
