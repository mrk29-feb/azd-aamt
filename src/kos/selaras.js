/* Studio Kos · penyelarasan teks dengan suara (v1.2.1)
   Awal tiap baris diambil dari waktu kata yang benar-benar terdengar, bukan ditebak dari jeda. Pengenal suara Whisper
   (model "whisper-base", ±75 MB, diunduh sekali lalu disimpan browser) berjalan di laptop Bapak; suara tidak dikirim
   ke mana pun. Kata yang dikenali dicocokkan dengan teks naskah (boleh salah eja), lalu awal kalimat = awal kata
   pertamanya. Baris yang katanya tidak cukup cocok ditandai kuning dan memakai hasil pemotong lama. */
const LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
export const MODEL = 'Xenova/whisper-base';
let asrJanji = null;

export const normal = t => String(t || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
function lev(a, b) {
  if (a === b) return 0; const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let p = Array.from({ length: n + 1 }, (_, j) => j), q = new Array(n + 1);
  for (let i = 1; i <= m; i++) { q[0] = i; for (let j = 1; j <= n; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); [p, q] = [q, p]; }
  return p[n];
}
export const mirip = (a, b) => 1 - lev(a, b) / Math.max(a.length, b.length, 1);

/* kata dikenali: [{w, a, b}] (detik, waktu blok). baris: teks tiap baris. Hasil: per baris {mulai, akhir, cocok (0..1)} */
export function cocokkan(kata, baris) {
  const S = []; baris.forEach((t, li) => normal(t).forEach((w, k) => S.push({ w, li, k })));
  const Rw = []; kata.forEach(x => { const ws = normal(x.w); ws.forEach((w, k) => Rw.push({ w, a: x.a + (x.b - x.a) * k / ws.length, b: x.a + (x.b - x.a) * (k + 1) / ws.length })); });
  const n = S.length, m = Rw.length; if (!n) return baris.map(() => ({ mulai: null, akhir: null, cocok: 0 }));
  // penyelarasan global (Needleman-Wunsch): cocok = skor kemiripan, lewati kata = penalti kecil
  const G = -0.45, skor = (i, j) => { const r = mirip(S[i].w, Rw[j].w); return r >= 0.55 ? 1 + r : -0.8; };
  const D = Array.from({ length: n + 1 }, () => new Float32Array(m + 1)), T = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1));
  for (let i = 1; i <= n; i++) { D[i][0] = i * G; T[i][0] = 1; } for (let j = 1; j <= m; j++) { D[0][j] = j * G; T[0][j] = 2; }
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) { const d = D[i - 1][j - 1] + skor(i - 1, j - 1), u = D[i - 1][j] + G, l = D[i][j - 1] + G; if (d >= u && d >= l) { D[i][j] = d; T[i][j] = 0; } else if (u >= l) { D[i][j] = u; T[i][j] = 1; } else { D[i][j] = l; T[i][j] = 2; } }
  const pas = new Array(n).fill(-1); for (let i = n, j = m; i > 0 || j > 0;) { const t = i && j ? T[i][j] : i ? 1 : 2; if (t === 0) { if (mirip(S[i - 1].w, Rw[j - 1].w) >= 0.55) pas[i - 1] = j - 1; i--; j--; } else if (t === 1) i--; else j--; }
  // waktu per baris
  const hasil = baris.map(() => ({ mulai: null, akhir: null, cocok: 0 }));
  const perHuruf = (() => { const v = []; for (let i = 0; i < n; i++) if (pas[i] >= 0) { const r = Rw[pas[i]]; v.push((r.b - r.a) / Math.max(1, S[i].w.length)); } v.sort((a, b) => a - b); return v[Math.floor(v.length / 2)] || 0.07; })();
  let akhirLalu = -1; // indeks kata dikenali terakhir yang cocok di baris sebelumnya
  baris.forEach((_, li) => {
    const idx = S.map((x, i) => i).filter(i => S[i].li === li); if (!idx.length) return;
    const okL = idx.filter(i => pas[i] >= 0), jPertama = okL.length ? pas[okL[0]] : -1;
    const ok = idx.filter(i => pas[i] >= 0); hasil[li].cocok = ok.length / idx.length;
    if (!ok.length) return;
    const pertama = ok[0], sebelum = idx.slice(0, idx.indexOf(pertama)).reduce((x, i) => x + S[i].w.length + 1, 0);
    hasil[li].mulai = Math.max(0, Rw[pas[pertama]].a - sebelum * perHuruf);
    // kata awal yang salah dikenali tetap terdengar: bila ada kata dikenali di antara baris sebelumnya dan kata cocok pertama, mulai dari situ
    if (sebelum && akhirLalu + 1 < jPertama) hasil[li].mulai = Math.max(hasil[li].mulai, Rw[akhirLalu + 1].a);
    akhirLalu = pas[ok[ok.length - 1]];
    const akhir = ok[ok.length - 1], sesudah = idx.slice(idx.indexOf(akhir) + 1).reduce((x, i) => x + S[i].w.length + 1, 0);
    hasil[li].akhir = Rw[pas[akhir]].b + sesudah * perHuruf;
    hasil[li].awalCocok = idx.indexOf(pertama) <= 2; // kata pertama/kedua/ketiga dikenali → awal baris dapat dipercaya
  });
  return hasil;
}

/* gabungkan hasil Whisper ke potongan lama. potongLama: [[a,b]] per baris (waktu episode).
   perBlok: [{idx: indeks baris, t0: awal blok, h: hasil cocokkan, jeda: [{a,b}] jeda di blok (waktu episode)}].
   Awal baris yang dikenali ditempel ke awal suara terdekat setelah jeda (Whisper menentukan jeda yang mana, gelombang
   suara menentukan detiknya). */
export function terapkan(potongLama, perBlok) {
  const potong = potongLama.map(x => x.slice()), yakin = potongLama.map(() => false);
  perBlok.forEach(({ idx, t0, h, jeda = [] }) => {
    idx.forEach((bi, k) => {
      const x = h[k]; if (x.mulai == null || x.cocok < 0.4) return;
      if (k === 0) return; // baris pertama blok: awal suara blok dari pemotong lama sudah tepat
      // jeda yang paling meyakinkan di sekitar perkiraan: panjang jedanya dikurangi jaraknya dari perkiraan
      let t = t0 + x.mulai; const pilih = jeda.filter(j => j.b > t - 1.0 && j.b < t + 1.0).map(j => ({ j, sk: Math.min(j.dur, 0.6) - 0.3 * Math.abs(j.b - t) })).sort((p, q) => q.sk - p.sk)[0];
      if (pilih) t = pilih.j.b;
      potong[bi][0] = Math.max(0, t - 0.04); yakin[bi] = !!x.awalCocok && !!pilih; // awal kalimat tidak dikenali atau tanpa jeda: tetap dipakai, tapi ditandai kuning
    });
    for (let k = 0; k < idx.length; k++) {
      const bi = idx[k], nx = idx[k + 1];
      if (nx != null) { const lo = potong[bi][0] + 0.25; potong[nx][0] = Math.max(potong[nx][0], lo); potong[bi][1] = Math.max(lo, potong[nx][0] - 0.03); }
      else if (yakin[bi] && h[k].akhir != null) potong[bi][1] = Math.max(potong[bi][0] + 0.25, Math.min(t0 + h[k].akhir + 0.2, potongLama[bi][1] + 0.6));
    }
    if (idx.length) yakin[idx[0]] = yakin[idx[0]] || h[0]?.cocok >= 0.4; // baris pertama blok memakai awal suara blok
  });
  return { potong, yakin };
}
/* ubah sampel ke 16 kHz (rata-rata linear, cukup untuk ucapan) */
export function ke16k(data, sr) {
  if (sr === 16000) return data; const r = sr / 16000, n = Math.floor(data.length / r), out = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = i * r, a = Math.floor(x), f = x - a; out[i] = (data[a] || 0) * (1 - f) + (data[a + 1] || 0) * f; }
  return out;
}
export async function siapkanPengenal(kabar = () => { }) {
  if (!asrJanji) asrJanji = (async () => {
    const T = await import(LIB);
    T.env.allowLocalModels = false;
    const berkas = {};
    return await T.pipeline('automatic-speech-recognition', MODEL, {
      dtype: 'q8', device: 'wasm',
      progress_callback: p => { if (p.status === 'progress' && p.total) { berkas[p.file] = [p.loaded, p.total]; const v = Object.values(berkas), a = v.reduce((x, y) => x + y[0], 0), b = v.reduce((x, y) => x + y[1], 0); kabar(`Mengunduh pengenal suara (sekali saja): ${(a / 1048576).toFixed(0)} dari ${(b / 1048576).toFixed(0)} MB`); } }
    });
  })().catch(e => { asrJanji = null; throw e; });
  return asrJanji;
}
/* potong suara panjang di titik paling sunyi tiap ±25 detik (Whisper membaca 30 detik sekaligus; pemotongan bawaan
   pustaka dengan waktu per kata tidak andal, jadi studio memotong sendiri lalu menggeser waktunya) */
export function titikPotong(d, sr = 16000, maks = 27, min = 18) {
  const hop = Math.round(sr * 0.05), e = []; for (let i = 0; i + hop <= d.length; i += hop) { let x = 0; for (let k = i; k < i + hop; k++) x += d[k] * d[k]; e.push(x); }
  const out = []; let mulai = 0; const n = d.length / sr;
  while (n - mulai > maks) {
    let best = -1, bv = Infinity; for (let t = mulai + min; t <= mulai + maks; t += 0.05) { const j = Math.round(t / 0.05); const v = (e[j - 2] || 0) + (e[j - 1] || 0) + (e[j] || 0) + (e[j + 1] || 0) + (e[j + 2] || 0); if (v < bv) { bv = v; best = t; } }
    out.push(best); mulai = best;
  }
  return out;
}
/* kenali satu potongan suara 16 kHz (waktu relatif awal potongan). Whisper memberi waktu per frasa (biasanya per kalimat
   atau anak kalimat); kata di dalam frasa dibagi menurut panjang hurufnya. Ketepatannya disempurnakan di terapkan(),
   yang menempelkan awal baris ke awal suara terdekat setelah jeda. (Mode waktu per kata dicoba saat uji: pada suara
   Indonesia kadang berhenti di tengah, jadi tidak dipakai.) */
export async function kenali(asr, data16, kabar = () => { }) {
  const cut = [0, ...titikPotong(data16), data16.length / 16000], kata = [];
  for (let i = 0; i + 1 < cut.length; i++) {
    const a = Math.round(cut[i] * 16000), b = Math.round(cut[i + 1] * 16000), seg = data16.subarray(a, b), dur = (b - a) / 16000;
    kabar(i, cut.length - 1);
    const r = await asr(seg, { language: 'indonesian', task: 'transcribe', return_timestamps: true });
    for (const c of r.chunks || []) {
      const t0 = c.timestamp?.[0]; if (t0 == null || t0 > dur + 0.2) continue;
      const t1 = Math.min(dur, c.timestamp?.[1] ?? dur), ws = String(c.text || '').split(/\s+/).filter(w => /[a-z0-9]/i.test(w)); if (!ws.length) continue;
      const tot = ws.reduce((x, w) => x + w.length + 1, 0); let acc = 0;
      ws.forEach(w => { const wa = t0 + (t1 - t0) * acc / tot; acc += w.length + 1; kata.push({ w, a: cut[i] + wa, b: cut[i] + t0 + (t1 - t0) * acc / tot }); });
    }
  }
  return kata;
}
