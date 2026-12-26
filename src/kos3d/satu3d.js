/* Studio Kos 3D · satu pendongeng. Seluruh naskah dibacakan Pak RT dalam satu WAV (video panjang: satu WAV per bab), ucapan tokoh ikut di dalamnya.
   Di paket, semua baris ber-"oleh" Pak RT. Baris yang isinya ucapan tokoh diberi "ucap" = id tokohnya, supaya mulut dia yang bergerak di gambar. */
import { barisRata, potongOtomatis, cariJeda } from '../kos/audio.js?v=14';
import { kalimatRata } from './naskah.js?v=25';
import { bacaPenutup, kalimatDari } from './penutup.js?v=25';
const s = v => String(v ?? '').trim(), kata = t => s(t).split(/\s+/).filter(Boolean), polos = w => s(w).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
const UTUH = /^["“][^"”]*["”]$/, semuaBaris = p => (p?.adegan || []).flatMap(a => a.baris);

/* ---------- ubah paket bolak-balik. Teks ucapan yang utuh kembali persis seperti semula ---------- */
export const paketSatu = (p, nar = 'pak_rt') => !!p && semuaBaris(p).length > 0 && semuaBaris(p).every(b => b.oleh === nar);
export function jadikanSatu(p, nar = 'pak_rt') { semuaBaris(p).forEach(b => { if (b.oleh !== nar) { b.ucap = b.oleh; b.oleh = nar; if (!/^["“]/.test(b.teks)) b.teks = `"${b.teks}"`; } }); return p; }
export function jadikanBanyak(p, nar = 'pak_rt') { semuaBaris(p).forEach(b => { if (b.ucap && b.ucap !== nar && UTUH.test(b.teks)) { b.oleh = b.ucap; b.teks = b.teks.replace(/^["“]|["”]$/g, ''); delete b.ucap; } }); return p; }

/* ---------- kata di paket = kata di cerita yang disetujui ----------
   AI kadang mengubah atau meringkas satu dua kata saat memotong naskah menjadi baris. Batas barisnya dipakai, kata-katanya diambil dari ceritanya. */
export function samakanKata(p, c) {
  const L = semuaBaris(p), S = kalimatRata(c).flatMap(x => kata(x.teks)), P = []; L.forEach((b, i) => kata(b.teks).forEach(w => P.push({ w: polos(w), i }))); const a = S.map(polos), n = a.length, m = P.length, out = { mirip: 0, berubah: 0, sama: false }; if (!n || !m || n * m > 4e6) return out;
  const W = m + 1, D = new Uint16Array((n + 1) * W); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i * W + j] = a[i] === P[j].w && a[i] ? D[(i + 1) * W + j + 1] + 1 : Math.max(D[(i + 1) * W + j], D[i * W + j + 1]);
  out.mirip = 2 * D[0] / (n + m); if (out.mirip < .82) return out; const ke = new Int32Array(m).fill(-1); for (let i = 0, j = 0; i < n && j < m;) { if (a[i] === P[j].w && a[i]) { ke[j] = i; i++; j++; } else if (D[(i + 1) * W + j] >= D[i * W + j + 1]) i++; else j++; }
  const akhirKal = i => i > 0 && /[.!?…]["”']*$/.test(S[i - 1]), mulai = [0]; let lalu = 0;
  for (let b = 1; b < L.length; b++) { const j0 = P.findIndex(x => x.i >= b); let x = n; if (j0 >= 0) { let j = j0; while (j < m && ke[j] < 0) j++; x = j < m ? ke[j] - (j - j0) : n; let z = j0 - 1; while (z >= 0 && ke[z] < 0) z--; const bawah = z >= 0 ? ke[z] + 1 : 0; x = Math.max(x, bawah); if (!akhirKal(x)) for (const d of [1, -1, 2, -2, 3, -3]) if (x + d > bawah - 1 && x + d <= n && akhirKal(x + d)) { x += d; break; } } x = Math.max(lalu, Math.min(n, x)); mulai.push(x); lalu = x; }
  L.forEach((b, i) => { const t = S.slice(mulai[i], mulai[i + 1] ?? n).join(' '); if (t !== b.teks) { if (kata(t).map(polos).join() !== kata(b.teks).map(polos).join()) out.berubah++; b.teks = t; } }); p.adegan.forEach(x => { x.baris = x.baris.filter(b => s(b.teks)); }); p.adegan = p.adegan.filter(x => x.baris.length); p.adegan.forEach((x, i) => { x.no = i + 1; }); out.sama = true; return out;
}

/* ---------- blok suara: satu untuk Shorts, satu per bab untuk video panjang ---------- */
export function susunSatu(p) { const br = barisRata(p), blok = []; let lalu = null; br.forEach((b, i) => { const n = p.jenis_video === 'panjang' ? +p.adegan[b.a].bab || 1 : 1; if (n !== lalu) { blok.push({ penutur: [b.oleh], baris: [], bab: p.jenis_video === 'panjang' ? n : 0 }); lalu = n; } blok[blok.length - 1].baris.push(i); }); return { baris: br, blok, jeda: blok.slice(1).map(() => .7), mode: 'satu' }; }
/* potong satu WAV menjadi baris. Pembacaan sekali jalan tidak punya jeda panjang antar adegan, jadi seluruh blok dicocokkan sekaligus:
   tiap penggal (sampai titik atau koma) diperkirakan lamanya dari jumlah suku katanya, lalu dicari pasangan penggal dan jeda yang paling masuk akal.
   Diuji pada suara Achird asli: 8 Shorts dan 10 bab video panjang, sekitar 670 kalimat. Lebih dari 97 persen tepat dalam 0,3 detik, sisanya meleset paling jauh 1,2 detik.
   Titik suka jeda 0,4 sampai 0,9 detik, koma boleh pendek atau tanpa jeda, dan jeda panjang yang tidak terpakai mendapat nilai buruk. */
export const sukuKata = t => Math.max(1, s(t).split(/\s+/).reduce((n, w) => { const b = w.replace(/[^\p{L}\p{N}]/gu, ''); if (!b) return n; const d = b.replace(/\D/g, ''); if (d) return n + (d.replace(/0+$/, '').length * 2 + 2); if (b.length > 1 && b.length < 5 && b === b.toUpperCase()) return n + b.length; return n + Math.max(1, (b.toLowerCase().normalize('NFKD').match(/[aeiou]+/g) || []).length); }, 0));
const AKHIR_KAL = /[.!?…:]["”'’)]*$/, KOMA = /[,;]["”'’)]*$/;
function penggal(teks) { const U = []; teks.forEach((t, i) => { let k = []; const w = kata(t); w.forEach((x, z) => { k.push(x); const j = AKHIR_KAL.test(x) ? 2 : KOMA.test(x) ? 1 : 0; if (z === w.length - 1 || j) { U.push({ i, n: sukuKata(k.join(' ')), j, akhir: z === w.length - 1 }); k = []; } }); }); return U; }
export function cocokJeda(env, teks, t0, t1, hz = 100) {
  const U = penggal(teks), n = U.length, amb = .02; let s0 = t0, s1 = t1; for (let k = Math.floor(t0 * hz); k < t1 * hz; k++) if (env[k] > amb) { s0 = k / hz; break; } for (let k = Math.min(env.length, Math.floor(t1 * hz)) - 1; k > t0 * hz; k--) if (env[k] > amb) { s1 = (k + 1) / hz; break; }
  const J = [{ a: s0, b: s0, dur: 0 }, ...cariJeda(env, s0, s1, hz, .05).filter(x => x.a > s0 + .1 && x.b < s1 - .1), { a: s1, b: s1, dur: 0 }], m = J.length; if (!n) return [];
  const diam = new Float64Array(m + 1), beban = new Float64Array(m + 1); for (let j = 0; j < m; j++) { diam[j + 1] = diam[j] + J[j].dur; beban[j + 1] = beban[j] + Math.max(0, J[j].dur - .1) * 14; }
  const sk = [0]; U.forEach(u => sk.push(sk[sk.length - 1] + u.n)); let laju = Math.max(.07, Math.min(.2, (s1 - s0 - diam[m]) / sk[n])), hasil = null;
  const lewat = u => u.j === 2 ? 2.4 : u.j === 1 ? .7 : .25, pakai = (u, d) => u.j === 2 ? (d < .6 ? ((d - .6) / .22) ** 2 / 2 : ((d - .6) / .6) ** 2 / 2) : u.j === 1 ? (d < .45 ? 0 : ((d - .45) / .25) ** 2 / 2) : (.3 + (d < .3 ? 0 : ((d - .3) / .2) ** 2 / 2));
  for (let ul = 0; ul < 2; ul++) {
    const D = Array.from({ length: n + 1 }, () => new Float64Array(m).fill(Infinity)), P = Array.from({ length: n + 1 }, () => new Int32Array(m).fill(-1)); D[0][0] = 0;
    for (let u = 0; u < n; u++) for (let j = 0; j < m - 1; j++) { const c0 = D[u][j]; if (c0 === Infinity) continue; let lw = 0; for (let k = 1; k <= 6 && u + k <= n; k++) { if (k > 1) lw += lewat(U[u + k - 2]); const e = .06 + (sk[u + k] - sk[u]) * laju, ujung = u + k === n; for (let q = ujung ? m - 1 : j + 1; q < m; q++) { const bic = J[q].a - J[j].b - (diam[q] - diam[j + 1]); if (bic <= .05) continue; if (bic > e * 3 + .4) break; if ((q === m - 1) !== ujung) continue; const l = Math.log(bic / e), sd = .17 + .3 / Math.sqrt(sk[u + k] - sk[u]), c = c0 + lw + (l / sd) ** 2 / 2 + (beban[q] - beban[j + 1]) + (ujung ? 0 : pakai(U[u + k - 1], J[q].dur)); if (c < D[u + k][q]) { D[u + k][q] = c; P[u + k][q] = (u * m + j); } } } }
    if (D[n][m - 1] === Infinity) return hasil; const seg = []; let u = n, q = m - 1; while (u > 0) { const z = P[u][q], u0 = Math.floor(z / m), j0 = z % m; seg.unshift([u0, u, j0, q]); u = u0; q = j0; } hasil = { seg, biaya: D[n][m - 1] / n };
    let tb = 0, ts = 0; seg.forEach(([a, b, x, y]) => { tb += J[y].a - J[x].b - (diam[y] - diam[x + 1]); ts += sk[b] - sk[a]; }); laju = Math.max(.07, Math.min(.2, tb / ts * .97));
  }
  const W = new Array(n); hasil.seg.forEach(([a, b, x, y]) => { const A = J[x].b, Z = J[y].a; if (b - a === 1) { W[a] = [A, Z]; return; } const dal = J.slice(x + 1, y), bic = Z - A - dal.reduce((v, d) => v + d.dur, 0); let lalu = A; for (let u = a; u < b; u++) { let t = Z; if (u < b - 1) { const tuju = bic * (sk[u + 1] - sk[a]) / (sk[b] - sk[a]); let v = 0, pos = A; for (const d of dal) { if (v + d.a - pos >= tuju) break; v += d.a - pos; pos = d.b; } t = pos + tuju - v; let kc = 9; for (let k = Math.floor((t - .12) * hz); k <= (t + .12) * hz; k++) { const g = (env[k] ?? 9) + Math.abs(k / hz - t) * .3; if (g < kc && k / hz > lalu + .08 && k / hz < Z - .08) { kc = g; t = k / hz; } } } W[u] = [lalu, t]; lalu = t; } });
  const out = teks.map(() => [Infinity, 0]); U.forEach((u, x) => { out[u.i][0] = Math.min(out[u.i][0], W[x][0]); out[u.i][1] = Math.max(out[u.i][1], W[x][1]); }); out.biaya = hasil.biaya; return out;
}
export function potongSatu(env, sb, awal, durBlok) {
  const out = new Array(sb.baris.length); sb.blok.forEach((bl, bi) => { const T = bl.baris.map(i => sb.baris[i].teks), a = awal[bi], d = durBlok[bi];
    const p = cocokJeda(env, T, a, a + d) || potongOtomatis(env, { baris: T.map(t => ({ a: 0, teks: t })), blok: [{ baris: T.map((_, i) => i) }] }, [a], [d]); bl.baris.forEach((x, i) => { out[x] = [p[i][0], p[i][1]]; }); }); return out;
}
/* hasil pengenal suara dipakai untuk memeriksa: pemotong jeda biasanya sudah tepat, jadi hanya baris yang berselisih jauh dan dikenali jelas yang digeser */
export function padukan(lama, r, batas = .95) { const potong = lama.map(x => x.slice()), yakin = r.yakin.slice(); let geser = 0; r.potong.forEach((x, i) => { if (Math.abs(x[0] - lama[i][0]) <= batas) { yakin[i] = true; return; } if (r.yakin[i]) { potong[i][0] = x[0]; geser++; } }); for (let i = 0; i + 1 < potong.length; i++) { potong[i + 1][0] = Math.max(potong[i + 1][0], potong[i][0] + .25); if (potong[i][1] > potong[i + 1][0] - .02) potong[i][1] = Math.max(potong[i][0] + .2, potong[i + 1][0] - .03); } const z = potong[potong.length - 1]; if (z && z[1] < z[0] + .2) z[1] = z[0] + .5; return { potong, yakin, geser }; }

/* ---------- dua kotak salin untuk AI Studio ---------- */
export const GAYA_AWAL = 'Kamu adalah Pak RT, kucing oren penjaga kos yang mendongeng. Bahasa Indonesia santai, datar, sedikit judes. Tempo agak cepat dan jelas, tanpa terdengar seperti iklan.', GAYA_AKHIR = 'Ajakan terakhir ramah dan ringan. Baca persis sesuai naskah, jangan menambah kata.';
export const rapiGaya = v => (Array.isArray(v) ? v : s(v).split(/\n+/)).map(x => s(x).replace(/^[-•\d.)\s]+/, '')).filter(x => x && !/^kamu adalah pak rt/i.test(x) && !/^(ajakan terakhir|baca(kan)? persis)/i.test(x)).map(x => /[.!?"”]$/.test(x) ? x : x + '.');
export function gayaSatu(p, sb, bi) {
  const bab = sb.blok[bi].bab, b = bab && (p.bab || []).find(x => +x.no === bab); let g = rapiGaya(b?.gaya_suara?.length ? b.gaya_suara : p.gaya_suara || []); const akhir = bi === sb.blok.length - 1;
  if (!g.length) { const L = sb.blok[bi].baris.map(i => p.adegan[sb.baris[i].a].baris[sb.baris[i].j]), th = L.findIndex(x => x.tahan > 0); g = ['Kalimat pertama datar, seperti menyampaikan kabar biasa.', 'Ucapan tokoh dalam tanda kutip sedikit berubah nada, lalu langsung kembali datar.', ...(th > 0 ? [`Beri jeda satu detik sebelum "${L[th].teks.replace(/["“”]/g, '')}", karena itu punchline-nya, ucapkan datar.`] : [])]; }
  return [GAYA_AWAL, ...g, akhir ? GAYA_AKHIR : 'Baca persis sesuai naskah, jangan menambah kata.'].join('\n');
}
/* paragrafnya mengikuti cerita bila kata-katanya sama, supaya jedanya wajar. Bila tidak, satu kalimat satu paragraf */
export function naskahSatu(p, sb, bi, c) {
  const bl = sb.blok[bi], B = bl.baris.map(i => sb.baris[i].teks), utuh = kata(B.join(' ')); const q = c ? kalimatRata(c).filter(x => !bl.bab || x.bab === bl.bab).map(x => x.teks) : [];
  if (q.length && kata(q.join(' ')).map(polos).join() === utuh.map(polos).join()) { let k = 0; return q.map(x => { const n = kata(x).length, t = utuh.slice(k, k + n).join(' '); k += n; return t; }).join('\n\n'); }
  const out = []; B.forEach(t => { const z = out[out.length - 1]; if (z && !/[.!?…]["”']*$/.test(z)) out[out.length - 1] += ' ' + t; else out.push(t); }); return out.join('\n\n');
}
/* suara yang panjangnya jauh dari naskahnya hampir pasti suara cerita lain */
export function cocokPanjang(dur, teks) { const n = kata(teks).length, l = n / Math.max(.1, dur); return l > 3.6 ? 'pendek' : l < 1.05 ? 'panjang' : ''; }
export { bacaPenutup, kalimatDari };
