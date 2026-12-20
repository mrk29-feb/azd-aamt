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
/* potong otomatis: tiap blok punya N baris; pilih N−1 jeda terpanjang (jeda antar adegan diutamakan). Hasil: [t0,t1] per baris global */
export function potongOtomatis(env, susun, awalBlok, durBlok, hz = 100) {
  const potong = new Array(susun.baris.length);
  susun.blok.forEach((b, bi) => {
    const t0 = awalBlok[bi], t1 = t0 + durBlok[bi], n = b.baris.length;
    // batas awal & akhir suara di blok
    let s0 = t0, s1 = t1; const amb = 0.02;
    for (let k = Math.floor(t0 * hz); k < t1 * hz; k++) if (env[k] > amb) { s0 = k / hz; break; }
    for (let k = Math.floor(t1 * hz) - 1; k > t0 * hz; k--) if (env[k] > amb) { s1 = (k + 1) / hz; break; }
    const jeda = cariJeda(env, s0, s1, hz);
    const kebutuhan = n - 1, batasAdegan = [];
    for (let i = 1; i < n; i++) batasAdegan.push(susun.baris[b.baris[i]].a !== susun.baris[b.baris[i - 1]].a);
    let terpilih = [...jeda].sort((x, y) => y.dur - x.dur).slice(0, kebutuhan).sort((x, y) => x.a - y.a);
    let batas;
    if (terpilih.length === kebutuhan) batas = terpilih.map(j => [j.a, j.b]);
    else {
      // kurang jeda: bagi sisa menurut panjang teks
      const panjang = b.baris.map(i => Math.max(4, susun.baris[i].teks.length)), total = panjang.reduce((x, y) => x + y, 0);
      let acc = 0; batas = [];
      for (let i = 0; i < n - 1; i++) { acc += panjang[i]; const t = s0 + (s1 - s0) * acc / total; batas.push([t - 0.05, t + 0.05]); }
    }
    for (let i = 0; i < n; i++) potong[b.baris[i]] = [i === 0 ? s0 : batas[i - 1][1], i === n - 1 ? s1 : batas[i][0]];
  });
  return potong;
}
/* waktu kata per baris (sebanding jumlah huruf) */
export function waktuKata(teks, t0, t1) {
  const w = s(teks).split(/\s+/).filter(Boolean), bobot = w.map(x => x.replace(/[^\p{L}\p{N}]/gu, '').length + 1.5), tot = bobot.reduce((a, b) => a + b, 0) || 1;
  let acc = 0; return w.map((x, i) => { const a = t0 + (t1 - t0) * acc / tot; acc += bobot[i]; return { w: x, a, b: t0 + (t1 - t0) * acc / tot }; });
}
/* WAV 16-bit dari Float32 mono */
export function keWav(data, sr = SR) {
  const buf = new ArrayBuffer(44 + data.length * 2), v = new DataView(buf), tulis = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  tulis(0, 'RIFF'); v.setUint32(4, 36 + data.length * 2, true); tulis(8, 'WAVE'); tulis(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); tulis(36, 'data'); v.setUint32(40, data.length * 2, true);
  for (let i = 0; i < data.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, data[i])) * 0x7fff, true);
  return new Blob([buf], { type: 'audio/wav' });
}
