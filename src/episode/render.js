/* Studio Episode · penggambar halaman 1080×1350: gambar Gemini + balon, keterangan, SFX, judul sampul,
   banner ajakan, nomor halaman, dan slide ajakan (12). Tata letak balon otomatis dari naskah, lalu bisa digeser. */
import { W, H, TATA, TATA_AWAL, HAL_AI } from './data.js?v=1';

export const FONT = {
  patrick: { keluarga: '"Patrick Hand", "Comic Sans MS", cursive', tebal: '400', uk: 44, garis: 1.12 },
  nunito: { keluarga: '"Nunito", system-ui, sans-serif', tebal: '800', uk: 38, garis: 1.16 }
};
const JUDUL = '"Lilita One", "Arial Black", sans-serif';
const TINTA = '#1E1418', MIN_UK = 32;
export const MIN_UK_DIALOG = MIN_UK;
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

/* ---------- tata letak otomatis dari naskah ---------- */
const FX = { kiri: 0.26, tengah: 0.5, kanan: 0.74 };
export function bangunItem(ctx, { seri, ep, no }) {
  const n = ep.naskah, items = [];
  if (+no === 12) return itemAjakan(ctx, { seri, ep });
  const h = n?.halaman?.find(x => +x.no === +no);
  if (!h) return items;
  if (+no === 1) {
    const vol = seri.volume.find(v => v.id === ep.volId) || { no: 1 };
    const lab = { id: uid(), jenis: 'label', teks: `${seri.nama} · Vol. ${vol.no}`, x: 40, y: 38, w: 400, uk: 26 }; lab.w = lebarPas(ctx, lab, seri, 700); items.push(lab);
    const eps = { id: uid(), jenis: 'label', teks: `Episode ${String(ep.no).padStart(2, '0')}`, x: 0, y: 34, w: 300, uk: 34, warna: '#FFE066', warnaTeks: TINTA }; eps.w = lebarPas(ctx, eps, seri, 400); eps.x = W - 40 - eps.w; items.push(eps);
    const hook = { id: uid(), jenis: 'hook', teks: n.hook_sampul || '', x: 90, y: 0, w: 900, uk: 42 }; hook.w = lebarPas(ctx, hook, seri, 900); hook.x = (W - hook.w) / 2;
    const jd = { id: uid(), jenis: 'judul', teks: n.judul || '', x: 50, y: 0, w: W - 100, uk: 96 };
    let mj = ukur(ctx, jd, seri); while (mj.baris.length > 3 && jd.uk > 64) { jd.uk -= 6; mj = ukur(ctx, jd, seri); }
    const mh = ukur(ctx, hook, seri);
    hook.y = H - 70 - mh.h; jd.y = hook.y - 24 - mj.h;
    items.push(jd, hook);
    return items;
  }
  const kotak = kotakPanel(tataHalaman(h));
  (h.panel || []).forEach((p, i) => {
    const k = kotak[i]; if (!k) return;
    let atas = k.y + 16;
    if (p.keterangan) {
      const it = { id: uid(), jenis: 'keterangan', teks: p.keterangan, x: k.x + 14, y: k.y + 14, w: 300, uk: ukAwal('keterangan', seri) };
      it.w = lebarPas(ctx, it, seri, Math.min(k.w * 0.75, 560)); items.push(it); atas = it.y + ukur(ctx, it, seri).h + 14;
    }
    const dlg = p.dialog || [], maksW = clamp(k.w * (dlg.length > 1 ? 0.56 : 0.72), 250, 560);
    let uk = (FONT[seri?.font] || FONT.patrick).uk, susun;
    for (let coba = 0; coba < 6; coba++) {
      susun = []; let y0 = atas, kananSebelum = null;
      dlg.forEach((d, j) => {
        const tk = (p.tokoh || []).find(t => t.id === String(d.oleh));
        const it = { id: uid(), jenis: d.jenis || 'bicara', teks: d.teks, x: 0, y: 0, w: 300, uk, oleh: d.oleh };
        it.w = lebarPas(ctx, it, seri, maksW);
        const fx = tk ? FX[tk.posisi] ?? 0.5 : (j === 0 ? 0.3 : 0.7), tengahX = k.x + fx * k.w;
        it.x = clamp(tengahX - it.w / 2, k.x + 14, k.x + k.w - 14 - it.w);
        const tinggi = ukur(ctx, it, seri).h;
        if (j > 0 && kananSebelum && it.x >= kananSebelum.x2 + 10) it.y = kananSebelum.y + Math.min(40, tinggi * 0.3);
        else if (j > 0 && kananSebelum) { it.y = kananSebelum.y2 + 14; }
        else it.y = y0;
        if (j > 0 && kananSebelum && it.x < kananSebelum.x2 + 10 && it.x + it.w > kananSebelum.x && it.y < kananSebelum.y2 + 14) it.y = kananSebelum.y2 + 14;
        it.ekor = tk ? { x: clamp(tengahX, k.x + 30, k.x + k.w - 30), y: Math.min(k.y + k.h - 24, Math.max(it.y + tinggi + 46, k.y + k.h * 0.46)) } : null;
        if (it.ekor && Math.abs(it.ekor.x - (it.x + it.w / 2)) > it.w * 0.45) it.ekor.x = clamp(it.ekor.x, it.x + 24, it.x + it.w - 24);
        kananSebelum = { x: it.x, x2: it.x + it.w, y: it.y, y2: it.y + tinggi };
        susun.push(it);
      });
      const bawah = Math.max(0, ...susun.map(it => it.y + ukur(ctx, it, seri).h));
      if (bawah - k.y <= k.h * 0.58 || uk <= MIN_UK) break;
      uk = Math.max(MIN_UK, uk - 3);
    }
    items.push(...susun);
    if (p.sfx) {
      const uk2 = Math.round(clamp(Math.min(k.w, k.h) * 0.2, 56, 96));
      const it = { id: uid(), jenis: 'sfx', teks: p.sfx, x: 0, y: 0, w: 300, uk: uk2, rot: -8 }; it.w = lebarPas(ctx, it, seri, k.w * 0.8);
      it.x = clamp(k.x + k.w * 0.64 - it.w / 2, k.x + 10, k.x + k.w - 10 - it.w); it.y = k.y + k.h * 0.66 - uk2 / 2; items.push(it);
    }
  });
  if (+no === 10 && h.ajak_komentar) {
    const it = { id: uid(), jenis: 'banner', teks: h.ajak_komentar + ' 👉', x: 60, y: 0, w: W - 120, uk: 38 }; it.w = lebarPas(ctx, it, seri, W - 120); it.x = (W - it.w) / 2;
    it.y = H - 74 - ukur(ctx, it, seri).h; items.push(it);
  }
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
export function gambarHalaman(ctx, { seri, ep, no, gambar, items, pilih, total, untukEkspor }) {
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
  (items || []).forEach(it => gambarItem(ctx, it, seri));
  // nomor halaman & akun
  if (seri.tampilNomor !== false && total) {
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
export function kenaItem(ctx, items, seri, x, y, pilih) {
  const sel = items.find(i => i.id === pilih);
  if (sel) {
    if (sel.ekor && Math.hypot(sel.ekor.x - x, sel.ekor.y - y) < 34) return { item: sel, bagian: 'ekor' };
    const m = ukur(ctx, sel, seri);
    if (x >= sel.x + sel.w - 18 && x <= sel.x + sel.w + 26 && Math.abs(y - (sel.y + m.h / 2)) < 36) return { item: sel, bagian: 'lebar' };
  }
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i], m = ukur(ctx, it, seri);
    if (x >= it.x - 10 && x <= it.x + it.w + 10 && y >= it.y - 10 && y <= it.y + m.h + 10) return { item: it, bagian: 'badan' };
  }
  return null;
}
export const itemBaru = (jenis, seri, x = 200, y = 200) => ({ id: uid(), jenis, teks: { sfx: 'BRAK!', keterangan: 'Keesokan harinya', banner: 'Tulis jawabanmu di komentar 👉', label: 'Label', teks: 'Teks', judul: 'Judul' }[jenis] || 'Teks balon', x, y, w: jenis === 'sfx' ? 300 : 360, uk: ukAwal(jenis, seri), ekor: ['bicara', 'teriak', 'bisik', 'pikir'].includes(jenis) ? { x: x + 180, y: y + 220 } : null, rot: jenis === 'sfx' ? -8 : undefined });
export const totalSlide = seri => HAL_AI + (seri.cta?.aktif ? 1 : 0);
