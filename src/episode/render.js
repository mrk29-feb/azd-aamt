/* Studio Episode · penggambar halaman 1080×1350: gambar Gemini + balon, keterangan, SFX, judul sampul,
   banner ajakan, nomor halaman, dan slide ajakan (12). Tata letak balon otomatis dari naskah, lalu bisa digeser. */
import { W, H, TATA, TATA_AWAL, HAL_AI } from './data.js?v=3';

export const FONT = {
  patrick: { keluarga: '"Patrick Hand", "Comic Sans MS", cursive', tebal: '400', uk: 46, min: 38, garis: 1.12 },
  nunito: { keluarga: '"Nunito", system-ui, sans-serif', tebal: '800', uk: 40, min: 34, garis: 1.16 }
};
const JUDUL = '"Lilita One", "Arial Black", sans-serif';
const TINTA = '#1E1418';
/* huruf balon terkecil yang masih terbaca di layar HP (lebar 1080 dilihat ±390 px) */
export const minUk = seri => (FONT[seri?.font] || FONT.patrick).min;
export const MIN_UK_DIALOG = 38;
let nomor = 0; const uid = () => 'i' + Date.now().toString(36) + (nomor++).toString(36);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const kotakPanel = kode => (TATA[kode] || TATA['1-penuh']).kotak.map(([x, y, w, h]) => ({ x: x * W, y: y * H, w: w * W, h: h * H }));
export const tataHalaman = h => TATA[h?.tata] ? h.tata : TATA_AWAL[(h?.panel || []).length] || '1-penuh';

/* ---------- gaya per jenis ---------- */
function gaya(item, seri) {
  const f = FONT[seri?.font] || FONT.patrick;
  const dasar = { keluarga: f.keluarga, tebal: f.tebal, garis: f.garis, padX: 28, padY: 18, rata: 'center', kapital: false };
  switch (item.jenis) {
    case 'teriak': return { ...dasar, kapital: true, padX: 30, padY: 22 };
    case 'bisik': return { ...dasar, padX: 26 };
    case 'pikir': return { ...dasar, padX: 38, padY: 30 };
    case 'keterangan': return { ...dasar, rata: 'left', padX: 18, padY: 12 };
    case 'sfx': return { keluarga: JUDUL, tebal: '400', garis: 1, padX: 0, padY: 0, rata: 'center', kapital: true };
    case 'judul': return { keluarga: JUDUL, tebal: '400', garis: 1.02, padX: 0, padY: 0, rata: 'center', kapital: false };
    case 'hook': return { ...dasar, keluarga: '"Nunito", system-ui, sans-serif', tebal: '800', padX: 30, padY: 20 };
    case 'label': return { keluarga: '"Nunito", system-ui, sans-serif', tebal: '800', garis: 1.1, padX: 18, padY: 8, rata: 'center', kapital: true };
    case 'banner': return { keluarga: '"Nunito", system-ui, sans-serif', tebal: '800', garis: 1.15, padX: 30, padY: 18, rata: 'center', kapital: false };
    case 'teks': return { keluarga: '"Nunito", system-ui, sans-serif', tebal: '800', garis: 1.2, padX: 0, padY: 0, rata: 'center', kapital: false };
    default: return dasar;
  }
}
export const ukAwal = (jenis, seri) => ({ sfx: 88, judul: 92, hook: 40, label: 26, banner: 38, teks: 42, keterangan: 34 })[jenis] || (FONT[seri?.font] || FONT.patrick).uk;

function bungkus(ctx, teks, lebar) {
  const out = [];
  String(teks || '').split('\n').forEach(par => {
    const kata = par.split(/\s+/).filter(Boolean); let baris = '';
    kata.forEach(k => { const coba = baris ? baris + ' ' + k : k; if (ctx.measureText(coba).width <= lebar || !baris) baris = coba; else { out.push(baris); baris = k; } });
    out.push(baris);
  });
  return out;
}

/* ukur item: tinggi dari teks yang dibungkus ke lebar w */
export function ukur(ctx, item, seri) {
  const g = gaya(item, seri), uk = item.uk || ukAwal(item.jenis, seri);
  ctx.font = `${g.tebal} ${uk}px ${g.keluarga}`;
  const teks = g.kapital ? String(item.teks || '').toUpperCase() : String(item.teks || '');
  const dalam = Math.max(40, item.w - g.padX * 2);
  const baris = bungkus(ctx, teks, dalam);
  const tinggiBaris = uk * g.garis, h = Math.round(baris.length * tinggiBaris + g.padY * 2 + (item.jenis === 'judul' || item.jenis === 'sfx' ? uk * 0.15 : 0));
  return { g, uk, baris, tinggiBaris, h, lebarTeks: Math.max(0, ...baris.map(b => ctx.measureText(b).width)) };
}
/* lebar pas untuk teks sampai batas maks */
export function lebarPas(ctx, item, seri, maks) {
  const g = gaya(item, seri), uk = item.uk || ukAwal(item.jenis, seri);
  ctx.font = `${g.tebal} ${uk}px ${g.keluarga}`;
  const teks = g.kapital ? String(item.teks || '').toUpperCase() : String(item.teks || '');
  const satu = Math.max(...teks.split('\n').map(t => ctx.measureText(t).width)) + g.padX * 2 + 4;
  if (satu <= maks) return Math.max(item.jenis === 'keterangan' ? 120 : 150, Math.ceil(satu));
  // seimbangkan baris: cari lebar terkecil yang tetap memberi jumlah baris sama dengan lebar maks
  const target = bungkus(ctx, teks, maks - g.padX * 2).length;
  let lo = Math.max(150, satu / target), hi = maks;
  for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (bungkus(ctx, teks, m - g.padX * 2).length > target) lo = m; else hi = m; }
  return Math.ceil(hi + 6);
}

/* ---------- bentuk ---------- */
function rrect(ctx, x, y, w, h, r, baru = true) { r = Math.min(r, w / 2, h / 2); if (baru) ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function ekorSegitiga(ctx, x, y, w, h, ex, ey, baru = true) {
  const cx = x + w / 2, cy = y + h / 2, dx = ex - cx, dy = ey - cy;
  // titik pangkal di tepi kotak menghadap ekor
  const sk = Math.min(Math.abs((w / 2 - 10) / (dx || 1e-6)), Math.abs((h / 2 - 6) / (dy || 1e-6)));
  const bx = cx + dx * sk, by = cy + dy * sk, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, lebar = clamp(Math.min(w, h) * 0.22, 16, 34);
  if (baru) ctx.beginPath(); ctx.moveTo(bx + nx * lebar, by + ny * lebar); ctx.lineTo(ex, ey); ctx.lineTo(bx - nx * lebar, by - ny * lebar); ctx.closePath();
}
function letusan(ctx, x, y, w, h, baru = true) {
  const cx = x + w / 2, cy = y + h / 2, rx = w / 2 * 1.16 + 12, ry = h / 2 * 1.3 + 12, n = Math.max(14, Math.round((w + h) / 38));
  if (baru) ctx.beginPath();
  for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, k = i % 2 ? 0.82 : 1.08; ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k); }
  ctx.closePath();
}
function awan(ctx, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2, rx = w / 2, ry = h / 2, n = Math.max(9, Math.round((w + h) / 55));
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = Math.min(rx, ry) * 0.38; ctx.moveTo(cx + Math.cos(a) * rx + r, cy + Math.sin(a) * ry); ctx.arc(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, r, 0, Math.PI * 2); }
}

function tulis(ctx, m, item, x, y, w, warna, garisLuar = 0, warnaGaris = TINTA) {
  ctx.font = `${m.g.tebal} ${m.uk}px ${m.g.keluarga}`; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const tinggiTeks = m.baris.length * m.tinggiBaris; let yy = y + (m.h - tinggiTeks) / 2 + m.tinggiBaris / 2;
  m.baris.forEach(b => {
    const xx = m.g.rata === 'left' ? x + m.g.padX : x + w / 2; ctx.textAlign = m.g.rata === 'left' ? 'left' : 'center';
    if (garisLuar) { ctx.lineWidth = garisLuar; ctx.strokeStyle = warnaGaris; ctx.strokeText(b, xx, yy); }
    ctx.fillStyle = warna; ctx.fillText(b, xx, yy); yy += m.tinggiBaris;
  });
}

export function gambarItem(ctx, item, seri) {
  const m = ukur(ctx, item, seri), { x, y, w } = item, h = m.h;
  ctx.save();
  const e = item.ekor;
  switch (item.jenis) {
    case 'bicara': case 'bisik': case 'teriak': {
      // garis tebal 2x lalu isi putih: garis dalam di pangkal ekor tertutup, garis luar tetap 5px
      const badan = baru => item.jenis === 'teriak' ? letusan(ctx, x, y, w, h, baru) : rrect(ctx, x, y, w, h, Math.min(h / 2, 70), baru);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = TINTA; ctx.lineWidth = 10; ctx.lineJoin = item.jenis === 'teriak' ? 'miter' : 'round';
      if (item.jenis === 'bisik') ctx.setLineDash([16, 12]);
      ctx.beginPath(); badan(false); if (e) ekorSegitiga(ctx, x, y, w, h, e.x, e.y, false); ctx.stroke();
      ctx.setLineDash([]); badan(true); ctx.fill(); if (e) { ekorSegitiga(ctx, x, y, w, h, e.x, e.y); ctx.fill(); }
      tulis(ctx, m, item, x, y, w, TINTA); break;
    }
    case 'pikir': {
      ctx.fillStyle = '#fff'; ctx.strokeStyle = TINTA; ctx.lineWidth = 9;
      if (e) { const cx = x + w / 2, cy = y + h, dx = e.x - cx, dy = e.y - cy; [0.35, 0.65, 0.92].forEach((t, i) => { ctx.beginPath(); ctx.arc(cx + dx * t, cy + dy * t, 16 - i * 4.5, 0, Math.PI * 2); ctx.lineWidth = 4.5; ctx.stroke(); ctx.fill(); }); ctx.lineWidth = 9; }
      awan(ctx, x, y, w, h); ctx.stroke(); ctx.fill();
      tulis(ctx, m, item, x, y, w, TINTA); break;
    }
    case 'keterangan': {
      ctx.fillStyle = '#FFF1B8'; ctx.strokeStyle = TINTA; ctx.lineWidth = 4; ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
      tulis(ctx, m, item, x, y, w, TINTA); break;
    }
    case 'sfx': {
      ctx.translate(x + w / 2, y + h / 2); ctx.rotate((item.rot ?? -8) * Math.PI / 180); ctx.translate(-(x + w / 2), -(y + h / 2));
      tulis(ctx, m, item, x, y, w, item.warna || '#FFE066', Math.max(8, m.uk * 0.14)); break;
    }
    case 'judul': tulis(ctx, m, item, x, y, w, item.warna || '#FFFFFF', Math.max(10, m.uk * 0.16)); break;
    case 'hook': {
      ctx.fillStyle = item.warna || '#FFE066'; ctx.strokeStyle = TINTA; ctx.lineWidth = 5; rrect(ctx, x, y, w, h, 22); ctx.fill(); ctx.stroke();
      tulis(ctx, m, item, x, y, w, TINTA); break;
    }
    case 'label': {
      ctx.fillStyle = item.warna || 'rgba(30,20,24,.86)'; rrect(ctx, x, y, w, h, h / 2); ctx.fill();
      tulis(ctx, m, item, x, y, w, item.warnaTeks || '#FFFFFF'); break;
    }
    case 'banner': {
      ctx.fillStyle = item.warna || '#C2412D'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; rrect(ctx, x, y, w, h, 18); ctx.fill(); ctx.stroke();
      tulis(ctx, m, item, x, y, w, '#FFFFFF'); break;
    }
    case 'teks': {
      ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
      tulis(ctx, m, item, x, y, w, item.warna || '#FFFFFF'); break;
    }
  }
  ctx.restore();
  return m;
}

/* ---------- v1.4: warna khas tokoh ----------
   Wajah dikenali dari warna kulit, tetapi tokoh seperti Pak RT (bulu oranye), Bu Tagih (baju ungu, rol pink),
   atau Tata (hijab tosca) sering lolos. Warna khas diambil dari kolom "tampilan" tiap tokoh di kitab seri.
   Rentang hue dalam derajat, s/v minimum 0–1. Bagian bawah badan (celana, sandal, sepatu, rok) diabaikan. */
const KATA_WARNA = [
  [/oranye|jingga/, { h0: 14, h1: 40, s: 0.55, v: 0.55 }],
  [/kuning|mustard/, { h0: 34, h1: 58, s: 0.55, v: 0.6 }],
  [/ungu|violet|lavender/, { h0: 255, h1: 310, s: 0.25, v: 0.25 }],
  [/pink|merah muda/, { h0: 315, h1: 350, s: 0.28, v: 0.55 }],
  [/tosca|toska|teal/, { h0: 160, h1: 196, s: 0.3, v: 0.3 }],
  [/hijau(?! tosca| toska)/, { h0: 85, h1: 160, s: 0.3, v: 0.3 }],
  [/biru/, { h0: 196, h1: 250, s: 0.35, v: 0.3 }],
  [/merah(?! muda)/, { h0: 352, h1: 12, s: 0.55, v: 0.35 }]
];
export function warnaKhas(seri, ids) {
  const out = [], kunci = new Set();
  for (const id of ids || []) {
    const t = seri?.kitab?.tokoh?.[id]; if (!t || !t.tampilan) continue;
    for (const bagian of String(t.tampilan).toLowerCase().split(/[,;]/)) {
      if (/celana|sandal|sepatu|\brok\b|kaus kaki/.test(bagian)) continue;
      for (const [re, r] of KATA_WARNA) if (re.test(bagian)) { const k = r.h0 + '-' + r.h1; if (!kunci.has(k)) { kunci.add(k); out.push({ ...r, tokoh: id }); } }
    }
  }
  return out;
}
const KULIT = { h0: 14, h1: 32, s: 0.27, smax: 0.52, v: 0.8 };
const cocokWarna = (r, g, b, w) => {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), v = mx / 255, sat = mx ? (mx - mn) / mx : 0;
  if (v < w.v || sat < w.s || (w.smax && sat > w.smax) || mx === mn) return false;
  let h = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4; h *= 60; if (h < 0) h += 360;
  return w.h0 <= w.h1 ? h >= w.h0 && h <= w.h1 : h >= w.h0 || h <= w.h1;
};

/* ---------- v1.1: baca gambar untuk tata balon otomatis ----------
   Peta biaya per sel 6 px: kerapatan garis (tepi) + warna kulit (wajah/tangan) + peta gelap untuk mencari garis panel.
   Biaya rendah = area polos (dinding, langit) yang aman ditutup balon. */
const SEL = 6, GW = W / SEL, GH = H / SEL;
export function bacaPeta(img, khas = []) {
  const d = img.data, lw = img.width, lum = new Float32Array(lw * img.height);
  for (let i = 0, p = 0; i < lum.length; i++, p += 4) lum[i] = 0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2];
  const tepi = new Float32Array(GW * GH), kulit = new Float32Array(GW * GH), gelap = new Float32Array(GW * GH), n = new Float32Array(GW * GH);
  const sel = khas.map(() => new Float32Array(GW * GH)), jumlahKhas = khas.map(() => 0); let sampel = 0;
  for (let y = 1; y < img.height - 1; y += 2) for (let x = 1; x < lw - 1; x += 2) {
    const i = y * lw + x, g = Math.abs(lum[i + 1] - lum[i - 1]) + Math.abs(lum[i + lw] - lum[i - lw]);
    const c = Math.min(GW - 1, (x / SEL) | 0) + Math.min(GH - 1, (y / SEL) | 0) * GW, p = i * 4, r = d[p], gg = d[p + 1], b = d[p + 2];
    // v1.4: kulit kartun = peach terang. Aturan lama (YCbCr) ikut menandai lantai kayu, meja, dan dinding krem,
    // sehingga 60–90% gambar dianggap "wajah" dan balon tidak lagi bisa membedakan wajah dari latar.
    tepi[c] += Math.min(1, g / 90); if (cocokWarna(r, gg, b, KULIT)) kulit[c]++; if (lum[i] < 42) gelap[c]++; n[c]++;
    for (let w = 0; w < khas.length; w++) if (cocokWarna(r, gg, b, khas[w])) { sel[w][c]++; jumlahKhas[w]++; }
    sampel++;
  }
  for (let c = 0; c < n.length; c++) { const m = n[c] || 1; for (let w = 0; w < khas.length; w++) sel[w][c] /= m; }
  // warna khas yang menutupi lebih dari 22% gambar hampir pasti latar (dinding kuning, langit biru): diabaikan
  const pakai = khas.map((_, w) => jumlahKhas[w] / (sampel || 1) <= 0.22);
  const khasSel = new Float32Array(GW * GH);
  for (let c = 0; c < khasSel.length; c++) { let t = 0; for (let w = 0; w < khas.length; w++) if (pakai[w]) t += sel[w][c]; khasSel[c] = Math.min(1, t); }
  const biaya = new Float32Array(GW * GH);
  for (let c = 0; c < biaya.length; c++) { const m = n[c] || 1; tepi[c] /= m; kulit[c] /= m; gelap[c] /= m; if (khasSel[c] > kulit[c]) kulit[c] = khasSel[c]; }
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
    let k = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = gx + dx, y = gy + dy; if (x >= 0 && y >= 0 && x < GW && y < GH) k = Math.max(k, kulit[y * GW + x]); }
    const c = gy * GW + gx; biaya[c] = Math.min(1, tepi[c] * 2.2) + (k > 0.25 ? 2.5 : k * 6);
  }
  // v1.3: area kepala = kulit diperlebar ke samping dan ke atas (rambut, kerudung, topi di atas wajah)
  const kepala = new Float32Array(GW * GH);
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
    let ada = 0; for (let dy = -2; dy <= 7 && !ada; dy++) for (let dx = -2; dx <= 2; dx++) { const x = gx + dx, y = gy + dy; if (x >= 0 && y >= 0 && x < GW && y < GH && kulit[y * GW + x] > 0.3) { ada = 1; break; } }
    kepala[gy * GW + gx] = ada;
  }
  const integralDari = arr => { const I = new Float64Array((GW + 1) * (GH + 1)); for (let y = 0; y < GH; y++) { let baris = 0; for (let x = 0; x < GW; x++) { baris += arr[y * GW + x]; I[(y + 1) * (GW + 1) + x + 1] = I[y * (GW + 1) + x + 1] + baris; } } return I; };
  return { integral: integralDari(biaya), integralKepala: integralDari(kepala), gelap };
}
export function biayaKotak(peta, x, y, w, h, I) {
  if (!peta) return 0;
  I ||= peta.integral; if (!I) return 0;
  const x0 = Math.max(0, Math.floor(x / SEL)), y0 = Math.max(0, Math.floor(y / SEL)), x1 = Math.min(GW, Math.ceil((x + w) / SEL)), y1 = Math.min(GH, Math.ceil((y + h) / SEL));
  if (x1 <= x0 || y1 <= y0) return 9;
  const L = GW + 1, sum = I[y1 * L + x1] - I[y0 * L + x1] - I[y1 * L + x0] + I[y0 * L + x0];
  return sum / ((x1 - x0) * (y1 - y0));
}
/* cari garis panel hitam dari gambar; dipakai bila jumlahnya cocok dengan naskah */
export function deteksiPanel(peta, n) {
  if (!peta) return null;
  const g = peta.gelap, AMB = 0.82;
  const ruas = (arr, minLen) => { const out = []; let a = -1; arr.forEach((v, i) => { if (!v && a < 0) a = i; if ((v || i === arr.length - 1) && a >= 0) { const b = v ? i : i + 1; if (b - a >= minLen) out.push([a, b]); a = -1; } }); return out; };
  const gutterBaris = Array.from({ length: GH }, (_, y) => { let s = 0; for (let x = 0; x < GW; x++) s += g[y * GW + x]; return s / GW > AMB; });
  const pita = ruas(gutterBaris, 10);
  const out = [];
  for (const [y0, y1] of pita) {
    const gutterKol = Array.from({ length: GW }, (_, x) => { let s = 0; for (let y = y0; y < y1; y++) s += g[y * GW + x]; return s / (y1 - y0) > AMB; });
    ruas(gutterKol, 10).forEach(([x0, x1]) => out.push({ x: x0 * SEL, y: y0 * SEL, w: (x1 - x0) * SEL, h: (y1 - y0) * SEL }));
  }
  return out.length === n && out.every(k => k.w > 150 && k.h > 150) ? out : null;
}

const FX = { kiri: 0.26, tengah: 0.5, kanan: 0.74 };
const tabrak = (a, b, m = 12) => a.x < b.x + b.w + m && a.x + a.w + m > b.x && a.y < b.y + b.h + m && a.y + a.h + m > b.y;
const kotakItem = (ctx, it, seri) => ({ x: it.x, y: it.y, w: it.w, h: ukur(ctx, it, seri).h });
/* cari posisi terbaik untuk kotak w×h di dalam panel: area kosong, dekat sisi pembicara, atas dulu, tidak menabrak */
function cariTempat(k, w, h, { peta, halang, prefX, prefAtas = true, sebelum, bobotKosong = 2.4, semua }) {
  let best = null; const langkah = 10, pad = 12;
  for (let y = k.y + pad; y + h <= k.y + k.h - pad; y += langkah) for (let x = k.x + pad; x + w <= k.x + k.w - pad; x += langkah) {
    const b = { x, y, w, h }; if (halang.some(o => tabrak(b, o))) continue;
    let skor = bobotKosong * biayaKotak(peta, x, y, w, h);
    const kp = peta?.integralKepala ? biayaKotak(peta, x, y, w, h, peta.integralKepala) : 0;
    if (kp > 0.03) skor += 3 + 8 * kp; // jangan menutup wajah dan kepala
    skor += 1.0 * (prefAtas ? (y - k.y) / k.h : (k.y + k.h - y - h) / k.h);
    if (prefX != null) skor += 0.45 * Math.abs(x + w / 2 - prefX) / k.w;
    if (sebelum) { if (y + 10 < sebelum.y && x < sebelum.x + sebelum.w - 10) skor += 3; else if (y + 10 < sebelum.y) skor += 0.15; }
    if (semua) semua.push({ ...b, skor });
    if (!best || skor < best.skor) best = { ...b, skor, kosong: biayaKotak(peta, x, y, w, h) };
  }
  return best;
}
function arahEkor(b, tx, ty, k) {
  if (tx > b.x - 20 && tx < b.x + b.w + 20 && ty > b.y - 20 && ty < b.y + b.h + 20) ty = b.y + b.h + 60;
  ty = Math.min(ty, k.y + k.h - 14); if (ty < b.y + b.h + 30 && ty > b.y - 30) ty = b.y + b.h + 40;
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2, dx = tx - cx, dy = ty - cy, L = Math.hypot(dx, dy) || 1;
  const tepi = Math.min(Math.abs((b.w / 2) / (dx || 1e-6)), Math.abs((b.h / 2) / (dy || 1e-6))) * L, panjang = clamp(L - tepi, 45, 190);
  return { x: clamp(cx + dx / L * (tepi + panjang), k.x + 8, k.x + k.w - 8), y: clamp(cy + dy / L * (tepi + panjang), k.y + 8, k.y + k.h - 8) };
}

/* ---------- tata letak otomatis dari naskah ---------- */
export function bangunItem(ctx, { seri, ep, no, peta, lindung = [] }) {
  const n = ep.naskah, items = [];
  if (+no === 12) return itemAjakan(ctx, { seri, ep });
  const h = n?.halaman?.find(x => +x.no === +no);
  if (!h) return items;
  const halang = [...(seri.tampilNomor !== false ? [{ x: 0, y: H - 56, w: 330, h: 56 }, { x: W - 140, y: H - 56, w: 140, h: 56 }] : []), ...lindung.map(r => ({ ...r }))];
  if (+no === 1) {
    const vol = seri.volume.find(v => v.id === ep.volId) || { no: 1 };
    const lab = { id: uid(), jenis: 'label', teks: `${seri.nama} · Vol. ${vol.no}`, x: 40, y: 38, w: 400, uk: 26 }; lab.w = lebarPas(ctx, lab, seri, 700); items.push(lab);
    const eps = { id: uid(), jenis: 'label', teks: `Episode ${String(ep.no).padStart(2, '0')}`, x: 0, y: 34, w: 300, uk: 34, warna: '#FFE066', warnaTeks: TINTA }; eps.w = lebarPas(ctx, eps, seri, 400); eps.x = W - 40 - eps.w; items.push(eps);
    const hook = { id: uid(), jenis: 'hook', teks: n.hook_sampul || '', x: 90, y: 0, w: 900, uk: 42 }; hook.w = lebarPas(ctx, hook, seri, 900); hook.x = (W - hook.w) / 2;
    const jd = { id: uid(), jenis: 'judul', teks: n.judul || '', x: 50, y: 0, w: W - 100, uk: 96 };
    let mj = ukur(ctx, jd, seri); while (mj.baris.length > 3 && jd.uk > 64) { jd.uk -= 6; mj = ukur(ctx, jd, seri); }
    const mh = ukur(ctx, hook, seri), tinggi = mj.h + 24 + mh.h;
    const yBawah = H - 70 - tinggi, yAtas = 120;
    const atas = peta && biayaKotak(peta, 50, yAtas, W - 100, tinggi) + 0.15 < biayaKotak(peta, 50, yBawah, W - 100, tinggi);
    jd.y = atas ? yAtas : yBawah; hook.y = jd.y + mj.h + 24;
    items.push(jd, hook);
    return items;
  }
  const P = h.panel || [];
  const kotak = deteksiPanel(peta, P.length) || kotakPanel(tataHalaman(h));
  if (+no === 10 && h.ajak_komentar) {
    const it = { id: uid(), jenis: 'banner', teks: h.ajak_komentar + ' 👉', x: 60, y: 0, w: W - 120, uk: 38, sosmed: true }; it.w = lebarPas(ctx, it, seri, W - 120); it.x = (W - it.w) / 2;
    it.y = H - 74 - ukur(ctx, it, seri).h; items.push(it); halang.push(kotakItem(ctx, it, seri));
  }
  const baseUk = (FONT[seri?.font] || FONT.patrick).uk;
  P.forEach((p, i) => {
    const k = kotak[i]; if (!k) return;
    if (p.keterangan) {
      const it = { id: uid(), jenis: 'keterangan', teks: p.keterangan, x: 0, y: 0, w: 300, uk: ukAwal('keterangan', seri) };
      it.w = lebarPas(ctx, it, seri, Math.min(k.w * 0.75, 560)); const th = ukur(ctx, it, seri).h;
      const sudut = [[k.x + 12, k.y + 12], [k.x + k.w - 12 - it.w, k.y + 12], [k.x + 12, k.y + k.h - 12 - th], [k.x + k.w - 12 - it.w, k.y + k.h - 12 - th]];
      let pilih = sudut[0], terbaik = Infinity;
      sudut.forEach(([x, y], r) => { const b = { x, y, w: it.w, h: th }; if (halang.some(o => tabrak(b, o, 6))) return; const sk = biayaKotak(peta, x, y, it.w, th) + r * 0.12; if (sk < terbaik) { terbaik = sk; pilih = [x, y]; } });
      [it.x, it.y] = pilih; items.push(it); halang.push({ x: it.x, y: it.y, w: it.w, h: th });
    }
    let sebelum = null;
    (p.dialog || []).forEach((d, j) => {
      const tk = (p.tokoh || []).find(t => t.id === String(d.oleh));
      const fx = tk ? FX[tk.posisi] ?? 0.5 : (j === 0 ? 0.3 : 0.7), prefX = k.x + fx * k.w;
      const maksW = Math.min(k.w - 30, clamp(k.w * ((p.dialog || []).length > 1 ? 0.6 : 0.74), 240, 600));
      // balon teriak berbentuk letusan yang melebar keluar kotak teks: cari tempat untuk kotak luarnya
      const luar = (jenis, w, bh) => jenis === 'teriak' ? [Math.round(w * 0.13 + 16), Math.round(bh * 0.21 + 16)] : [0, 0];
      let pilihan = null; const MIN = minUk(seri);
      // v1.4: coba semua pasangan ukuran huruf (terbesar sampai batas terbaca di HP) dan lebar balon (sempit-tinggi sampai lebar-pendek),
      // lalu pilih yang paling sedikit menutupi gambar. Huruf besar tetap diutamakan bila sama-sama aman.
      const lebarCoba = [...new Set([0.46, 0.58, 0.7, 0.84].map(f => Math.round(clamp(k.w * f, 220, k.w - 24))).concat([Math.round(maksW), k.w - 24]))].sort((a, b) => a - b);
      for (const lebar of lebarCoba) {
        for (let uk = baseUk; uk >= MIN; uk -= 2) {
          const it = { id: uid(), jenis: d.jenis || 'bicara', teks: d.teks, x: 0, y: 0, w: 300, uk, oleh: d.oleh };
          it.w = Math.min(lebarPas(ctx, it, seri, lebar), k.w - 24); const bh = ukur(ctx, it, seri).h, [ox, oy] = luar(it.jenis, it.w, bh);
          if (bh + 2 * oy > k.h * 0.7) continue; // balon setinggi panel menutupi semuanya
          const t = cariTempat(k, it.w + 2 * ox, bh + 2 * oy, { peta, halang, prefX, sebelum });
          if (!t) continue;
          const luasPanel = (it.w + 2 * ox) * (bh + 2 * oy) / (k.w * k.h);
          const skor = t.skor + 0.08 * (baseUk - uk) / 2 + ((t.y + t.h - k.y) > k.h * 0.62 ? 0.3 : 0) + 0.6 * luasPanel * (t.kosong || 0);
          if (!pilihan || skor < pilihan.skor) pilihan = { it, t: { x: t.x + ox, y: t.y + oy, w: it.w, h: bh, luar: t }, skor };
        }
      }
      let { it, t } = pilihan || {};
      if (!it) { // panel terlalu sempit atau penuh: huruf batas terbaca, selebar panel, ditaruh di bawah balon sebelumnya walau menabrak
        it = { id: uid(), jenis: d.jenis === 'teriak' ? 'bicara' : (d.jenis || 'bicara'), teks: d.teks, x: 0, y: 0, w: 300, uk: MIN, oleh: d.oleh };
        it.w = Math.min(lebarPas(ctx, it, seri, k.w - 24), k.w - 24);
        const bh = ukur(ctx, it, seri).h;
        t = { x: clamp(prefX - it.w / 2, k.x + 12, Math.max(k.x + 12, k.x + k.w - 12 - it.w)), y: Math.min(sebelum ? sebelum.y + sebelum.h + 10 : k.y + 12, Math.max(k.y + 12, k.y + k.h - 12 - bh)), w: it.w, h: bh };
      }
      it.x = t.x; it.y = t.y;
      const b = { x: t.x, y: t.y, w: it.w, h: ukur(ctx, it, seri).h };
      it.ekor = tk ? arahEkor(t.luar || b, prefX, k.y + k.h * 0.6, k) : null;
      items.push(it); halang.push(t.luar || b); sebelum = t.luar || b;
    });
    if (p.sfx) {
      const uk2 = Math.round(clamp(Math.min(k.w, k.h) * 0.2, 56, 96));
      const it = { id: uid(), jenis: 'sfx', teks: p.sfx, x: 0, y: 0, w: 300, uk: uk2, rot: -8 }; it.w = lebarPas(ctx, it, seri, k.w * 0.8);
      const sh = ukur(ctx, it, seri).h, t = cariTempat(k, it.w, sh, { peta, halang, prefX: k.x + k.w * 0.68, prefAtas: false, bobotKosong: 0.9 });
      if (t) { it.x = t.x; it.y = t.y; } else { it.x = clamp(k.x + k.w * 0.64 - it.w / 2, k.x + 10, k.x + k.w - 10 - it.w); it.y = k.y + k.h * 0.66 - uk2 / 2; }
      items.push(it); halang.push({ x: it.x, y: it.y, w: it.w, h: sh });
    }
  });
  return items;
}

export function itemAjakan(ctx, { seri, ep }) {
  const c = seri.cta || {}, n = ep.naskah || {}, items = [];
  const judul = { id: uid(), jenis: 'hook', teks: c.judul || 'EPISODE BERIKUTNYA', x: 0, y: 150, w: 600, uk: 44 }; judul.w = lebarPas(ctx, judul, seri, 900); judul.x = (W - judul.w) / 2; items.push(judul);
  const teaser = { id: uid(), jenis: 'teks', teks: ep.teaser ?? n.teaser_berikutnya ?? '', x: 80, y: 290, w: W - 160, uk: 56 }; items.push(teaser);
  let y = 290 + ukur(ctx, teaser, seri).h + 120;
  (c.baris || []).filter(Boolean).forEach((b, i) => {
    const it = { id: uid(), jenis: i === 0 ? 'banner' : 'teks', teks: b, x: 90, y, w: W - 180, uk: i === 0 ? 42 : 40, warna: i === 0 ? '#489496' : (i === 1 ? '#FFE066' : '#FFFFFF') };
    if (i === 0) { it.w = lebarPas(ctx, it, seri, W - 180); it.x = (W - it.w) / 2; }
    items.push(it); y += ukur(ctx, it, seri).h + 34;
  });
  return items;
}

/* ---------- halaman utuh ---------- */
/* item khusus media sosial (ajakan komentar, ajakan geser) tidak ikut di versi bersih (flipbook, PDF, unggahan lain) */
export const khususSosmed = it => it.sosmed ?? it.jenis === 'banner';
export function gambarHalaman(ctx, { seri, ep, no, gambar, items, pilih, total, untukEkspor, bersih, lindung }) {
  ctx.save(); ctx.clearRect(0, 0, W, H);
  const h = ep.naskah?.halaman?.find(x => +x.no === +no);
  if (+no === 12) {
    const sampul = gambar;
    ctx.fillStyle = (seri.tema && seri.tema.gelap) || '#2E1F28'; ctx.fillRect(0, 0, W, H);
    if (sampul) { pasGambar(ctx, sampul, 'penuh'); ctx.fillStyle = 'rgba(18,10,14,.80)'; ctx.fillRect(0, 0, W, H); }
    else { ctx.fillStyle = 'rgba(255,255,255,.05)'; for (let i = -H; i < W; i += 60) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + H, H); ctx.lineTo(i + H + 24, H); ctx.lineTo(i + 24, 0); ctx.fill(); } }
  } else if (gambar) {
    ctx.fillStyle = '#111'; ctx.fillRect(0, 0, W, H); pasGambar(ctx, gambar, ep.fit?.[no] || 'penuh');
  } else {
    ctx.fillStyle = '#F4EBDD'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#B9A893'; ctx.lineWidth = 4; ctx.setLineDash([16, 12]);
    const kotak = +no === 1 ? [{ x: 40, y: 40, w: W - 80, h: H - 80 }] : kotakPanel(tataHalaman(h));
    ctx.font = `800 34px "Nunito", system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    kotak.forEach((k, i) => { ctx.strokeRect(k.x, k.y, k.w, k.h); ctx.fillStyle = '#A8967F'; ctx.fillText(+no === 1 ? 'Sampul' : `Panel ${i + 1}`, k.x + k.w / 2, k.y + k.h / 2); });
    ctx.setLineDash([]);
    ctx.fillStyle = '#8A7862'; ctx.font = `800 28px "Nunito", system-ui, sans-serif`; ctx.fillText(`Halaman ${no} · unggah gambar dari Gemini`, W / 2, H - 22);
  }
  (items || []).filter(it => !(bersih && khususSosmed(it))).forEach(it => gambarItem(ctx, it, seri));
  if (!untukEkspor && lindung?.length) { ctx.save(); ctx.fillStyle = 'rgba(224,64,90,.22)'; ctx.strokeStyle = '#E0405A'; ctx.lineWidth = 4; ctx.setLineDash([14, 8]); lindung.forEach(r => { ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeRect(r.x, r.y, r.w, r.h); }); ctx.restore(); }
  // nomor halaman & akun
  if (seri.tampilNomor !== false && total && !bersih) {
    ctx.font = `800 24px "Nunito", system-ui, sans-serif`; ctx.textBaseline = 'middle';
    const t = `${no}/${total}`, lw = ctx.measureText(t).width + 26;
    ctx.fillStyle = 'rgba(30,20,24,.82)'; rrect(ctx, W - 22 - lw, H - 50, lw, 34, 17); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(t, W - 22 - lw / 2, H - 33);
    if (seri.akun) { const a = seri.akun, aw = ctx.measureText(a).width + 26; ctx.fillStyle = 'rgba(30,20,24,.82)'; rrect(ctx, 22, H - 50, aw, 34, 17); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(a, 22 + aw / 2, H - 33); }
  }
  if (!untukEkspor && pilih) {
    const it = (items || []).find(x => x.id === pilih);
    if (it) {
      const m = ukur(ctx, it, seri); ctx.strokeStyle = '#1E90FF'; ctx.lineWidth = 4; ctx.setLineDash([12, 8]); ctx.strokeRect(it.x - 8, it.y - 8, it.w + 16, m.h + 16); ctx.setLineDash([]);
      if (it.ekor) { ctx.fillStyle = '#1E90FF'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(it.ekor.x, it.ekor.y, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#1E90FF'; ctx.fillRect(it.x + it.w - 4, it.y + m.h / 2 - 22, 16, 44); // pegangan lebar
    }
  }
  ctx.restore();
}

export function pasGambar(ctx, img, fit) {
  const iw = img.width || img.naturalWidth, ih = img.height || img.naturalHeight; if (!iw || !ih) return;
  const s = fit === 'utuh' ? Math.min(W / iw, H / ih) : Math.max(W / iw, H / ih), w = iw * s, h = ih * s;
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
}

/* ---------- uji klik ---------- */
export function kenaItem(ctx, items, seri, x, y, pilih, r = 34) {
  const sel = items.find(i => i.id === pilih);
  if (sel) {
    if (sel.ekor && Math.hypot(sel.ekor.x - x, sel.ekor.y - y) < r) return { item: sel, bagian: 'ekor' };
    const m = ukur(ctx, sel, seri);
    if (x >= sel.x + sel.w - r * 0.6 && x <= sel.x + sel.w + r * 0.8 && Math.abs(y - (sel.y + m.h / 2)) < r) return { item: sel, bagian: 'lebar' };
  }
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i], m = ukur(ctx, it, seri);
    if (x >= it.x - 10 && x <= it.x + it.w + 10 && y >= it.y - 10 && y <= it.y + m.h + 10) return { item: it, bagian: 'badan' };
  }
  return null;
}
export const itemBaru = (jenis, seri, x = 200, y = 200) => ({ id: uid(), jenis, teks: { sfx: 'BRAK!', keterangan: 'Keesokan harinya', banner: 'Tulis jawabanmu di komentar 👉', label: 'Label', teks: 'Teks', judul: 'Judul' }[jenis] || 'Teks balon', x, y, w: jenis === 'sfx' ? 300 : 360, uk: ukAwal(jenis, seri), ekor: ['bicara', 'teriak', 'bisik', 'pikir'].includes(jenis) ? { x: x + 180, y: y + 220 } : null, rot: jenis === 'sfx' ? -8 : undefined });
export const totalSlide = seri => HAL_AI + (seri.cta?.aktif ? 1 : 0);

/* v1.3: "Cari tempat lain" untuk satu balon: kandidat ke-n terbaik di panelnya, menghindari balon lain dan area penting */
export function cariTempatLain(ctx, { seri, ep, no, items, it, peta, lindung = [], ke = 1 }) {
  const h = ep.naskah?.halaman?.find(x => +x.no === +no);
  const kotak = (+no >= 2 && +no <= 11 && h ? (deteksiPanel(peta, (h.panel || []).length) || kotakPanel(tataHalaman(h))) : [{ x: 0, y: 0, w: W, h: H }]);
  const m = ukur(ctx, it, seri), cx = it.x + it.w / 2, cy = it.y + m.h / 2;
  const acuan = it.ekor || { x: cx, y: cy };
  const k = kotak.find(r => acuan.x >= r.x && acuan.x <= r.x + r.w && acuan.y >= r.y && acuan.y <= r.y + r.h) || kotak.find(r => cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h) || { x: 0, y: 0, w: W, h: H };
  const halang = [...items.filter(x => x !== it).map(x => kotakItem(ctx, x, seri)), ...lindung];
  const semua = [];
  cariTempat(k, Math.min(it.w, k.w - 24), m.h, { peta, halang, prefX: acuan.x, semua });
  semua.sort((a, b) => a.skor - b.skor);
  const pilih = [];
  for (const c of semua) { if (pilih.every(p => Math.hypot(p.x - c.x, p.y - c.y) > 90)) pilih.push(c); if (pilih.length > ke) break; }
  if (!pilih.length) return false;
  const c = pilih[Math.min(ke, pilih.length - 1)] || pilih[0];
  it.x = c.x; it.y = c.y; if (it.w > k.w - 24) it.w = k.w - 24;
  if (it.ekor) it.ekor = arahEkor({ x: c.x, y: c.y, w: it.w, h: m.h }, acuan.x, acuan.y, k);
  return true;
}
