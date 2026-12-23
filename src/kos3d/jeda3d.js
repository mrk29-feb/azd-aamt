/* Studio Kos 3D · jeda komedi: diam sebentar sebelum baris lucu. Disisipkan SESUDAH perapat jeda dan percepatan bekerja, jadi tidak pernah ikut terpotong.
   Berlaku sama untuk suara API, suara manual, dan pratinjau tanpa suara. Suara asli tidak diubah. */
import { SR, amplop, barisRata } from '../kos/audio.js?v=14';
export const tahanBaris = paket => barisRata(paket).map(b => { const v = +paket.adegan[b.a].baris[b.j].tahan; return v > 0 ? Math.min(1.5, v) : 0; });
/* titik paling hening tepat sebelum baris mulai */
function titikHening(env, s, prev) { const hz = 100, a = Math.max(0, Math.floor(Math.max(prev - .12, s - .6) * hz)), b = Math.min(env.length - 1, Math.ceil((s + .06) * hz)); let k = -1, m = Infinity; for (let i = b; i >= a; i--) { const v = Math.max(env[i - 1] || 0, env[i], env[i + 1] || 0); if (v < .012) return i / hz; if (v < m - 1e-4) { m = v; k = i; } } return (k < 0 ? Math.round(s * hz) : k) / hz; }
export function sisipJeda({ data, env, potong }, tahan) {
  const sisip = []; potong.forEach(([s], i) => { if (tahan[i] > 0 && i) sisip.push({ i, t: titikHening(env, s, potong[i - 1][1]), d: tahan[i] }); }); if (!sisip.length) return { data, env, potong, dur: data.length / SR, jeda: [] };
  const tot = sisip.reduce((a, x) => a + Math.round(x.d * SR), 0), out = new Float32Array(data.length + tot), F = 128; let o = 0, p = 0; const jeda = [];
  const salin = (a, b) => { if (b <= a) return; out.set(data.subarray(a, b), o); o += b - a; }, pudar = (at, arah) => { for (let i = 0; i < F; i++) { const j = arah < 0 ? at - 1 - i : at + i; if (j >= 0 && j < out.length) out[j] *= i / F; } };
  for (const x of sisip) { const q = Math.min(data.length, Math.round(x.t * SR)); salin(p, q); pudar(o, -1); jeda.push({ i: x.i, a: o / SR, b: o / SR + x.d }); o += Math.round(x.d * SR); x.o = o; p = q; } salin(p, data.length); sisip.forEach(x => pudar(x.o, 1));
  const geser = i => sisip.reduce((a, x) => a + (i >= x.i ? x.d : 0), 0), baru = potong.map(([a, b], i) => { const g = geser(i); return [a + g, b + g]; }); sisip.forEach(x => { const g = geser(x.i); baru[x.i][0] = Math.max(baru[x.i][0], x.t + g); const y = baru[x.i - 1], batas = x.t + g - x.d; if (y[1] > batas) y[1] = Math.max(y[0] + .15, batas); });
  return { data: out, env: amplop(out), potong: baru, dur: out.length / SR, jeda };
}
/* rencana waktu perkiraan (tanpa suara): geser semua yang terjadi sesudah titik jeda */
export function geserRencana(r, tahan) { let g = 0; const titik = []; r.baris.forEach((b, i) => { if (tahan[i] > 0 && i) titik.push([b.t0, tahan[i]]); }); if (!titik.length) return r; const f = t => t + titik.reduce((a, [q, d]) => a + (t >= q - .005 ? d : 0), 0), z = t => t + titik.reduce((a, [q, d]) => a + (t > q + .005 ? d : 0), 0); r.adegan.forEach(a => { a.a = f(a.a); a.b = f(a.b); }); r.baris.forEach(b => { b.t0 = f(b.t0); b.t1 = z(b.t1); b.tampilSampai = z(b.tampilSampai); b.kata.forEach(k => { k.a = f(k.a); k.b = z(k.b); }); }); r.baris.forEach((b, i) => { const n = r.baris[i + 1]; if (n) b.tampilSampai = Math.min(b.tampilSampai, b.t1 + .25, n.t0 - .03); }); r.durCerita = f(r.durCerita); r.dur = r.durCerita + r.penutup; return r; }
/* musik berhenti dari awal jeda sampai baris lucunya selesai diucapkan */
export const waktuHenti = (r, tahan) => r.baris.map((b, i) => tahan[i] > 0 && i ? { a: Math.max(r.baris[i - 1].t1, b.t0 - tahan[i] - .05), b: b.t1 + .08 } : null).filter(Boolean);
