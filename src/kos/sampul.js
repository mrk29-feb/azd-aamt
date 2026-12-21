/* Studio Kos · pembuat sampul (v1.2.1)
   Rumus sampul kanal animasi yang memancing klik: wajah tokoh besar dengan ekspresi kuat, benda petunjuk di sampingnya,
   teks besar 3–5 kata dengan satu kata kunci kuning, latar terang dan kontras yang diburamkan. Tiga variasi tata letak,
   ukuran 1080×1920 (Shorts) atau 1280×720 (video panjang). Semua digambar dari aset Pustaka, tanpa layanan luar. */
import { bmp } from './simpan.js';
import { siapkanTokoh, gambarTokoh, hitungPose, tinggiRig } from './tokoh.js?v=12';

const s = v => String(v ?? '').trim();
const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const KATA_UMUM = new Set('yang di ke dari dan atau kok tiap setiap itu ini ada juga lagi sudah belum masih jadi untuk dengan pada sama aja saja kan dong nih tuh si sang para'.split(' '));
export const VARIAN = ['Wajah + benda', 'Teks bawah', 'Dua tokoh'];

/* teks sampul: 3–5 kata dari kejanggalan judul. Kata kunci = kata paling khas (panjang, bukan kata umum). */
export function teksSampul(paket) {
  const j = s(paket?.judul), f = s(paket?.teks_frame_pertama);
  let t = '';
  const kok = j.match(/\bkok\b(.+)$/i);
  if (kok) t = kok[1];
  else if (f) t = f;
  else t = j;
  let kata = t.replace(/[?!.,"“”]/g, ' ').split(/\s+/).filter(Boolean);
  if (kata.length > 5) kata = kata.slice(0, 5);
  if (kata.length < 3 && f) kata = f.replace(/[?!.,"“”]/g, ' ').split(/\s+/).filter(Boolean).slice(0, 5);
  const teks = kata.join(' ').toUpperCase() + (/\?/.test(j) || kok ? '?!' : '!');
  return { teks, kunci: kataKunci(teks) };
}
export function kataKunci(teks) {
  const kata = s(teks).replace(/[?!.,]/g, '').split(/\s+/).filter(Boolean);
  let best = '', skor = -1; kata.forEach((k, i) => { const n = k.toLowerCase(); if (KATA_UMUM.has(n)) return; const sk = n.length + i * 0.3; if (sk > skor) { skor = sk; best = k; } });
  return best;
}

/* tokoh utama: penutur pertama selain narator; tokoh kedua: tokoh manusia lain di adegan pertama, atau narator (kucing) */
function pilihTokoh(paket, kitab) {
  const nar = kitab.narator, ada = id => kitab.tokoh[id] && kitab.tokoh[id].aktif !== false;
  let utama = null; for (const a of paket.adegan || []) { for (const b of a.baris || []) if (b.oleh !== nar && ada(b.oleh)) { utama = b.oleh; break; } if (utama) break; }
  if (!utama) for (const a of paket.adegan || []) { const t = (a.tokoh || []).find(x => x.id !== nar && ada(x.id) && kitab.tokoh[x.id].jenis !== 'kucing'); if (t) { utama = t.id; break; } }
  let kedua = null; for (const a of paket.adegan || []) { const t = (a.tokoh || []).find(x => x.id !== utama && ada(x.id)); if (t) { kedua = t.id; break; } }
  return { utama, kedua: kedua || (ada(nar) ? nar : null) };
}
function pilihBenda(paket, kitab, ASET, sisipanPilih) {
  const adaG = b => !!ASET[`b:${b}`], A = paket.adegan || [];
  const pet = s(paket.inti?.petunjuk).toLowerCase();
  if (pet) for (const [id, b] of Object.entries(kitab.benda || {})) if (adaG(id) && (pet.includes(id.replace(/_/g, ' ')) || pet.includes(s(b.nama).toLowerCase()))) return id;
  if (Array.isArray(sisipanPilih)) for (const i of sisipanPilih) { const b = (A[i]?.sisipan || []).find(adaG); if (b) return b; }
  for (const a of A) { const b = (a.sisipan || []).find(adaG); if (b) return b; }
  return null;
}
export async function siapkanBahan({ paket, kitab, ASET, sisipanPilih }) {
  const { utama, kedua } = pilihTokoh(paket, kitab), A = paket.adegan || [];
  const adUtama = A.find(a => (a.tokoh || []).some(t => t.id === utama)) || A[0] || {};
  const w = adUtama.waktu === 'malam' ? 'malam' : 'siang', as = ASET[`l:${adUtama.lokasi}:${w}`] || ASET[`l:${adUtama.lokasi}:${w === 'siang' ? 'malam' : 'siang'}`];
  const latar = as ? await bmp(as.k) : null;
  const R1 = utama ? await siapkanTokoh(utama, kitab.tokoh[utama], ASET) : null, R2 = kedua ? await siapkanTokoh(kedua, kitab.tokoh[kedua], ASET) : null;
  const bId = pilihBenda(paket, kitab, ASET, sisipanPilih), benda = bId ? await bmp(ASET[`b:${bId}`].k) : null;
  const wajahKuat = R => !R ? 'biasa' : R.jenis === 'kucing' ? (R.sp.kaget ? 'kaget' : 'sinis') : ['kaget', 'curiga', 'senang'].find(f => R.kepala[f]) || 'biasa';
  return { utama, kedua, R1, R2, latar, benda, bendaId: bId, wajah1: wajahKuat(R1), wajah2: R2?.jenis === 'kucing' ? (R2.sp.sinis ? 'sinis' : 'santai') : (R2 && R2.kepala.curiga ? 'curiga' : 'biasa') };
}

/* ---------- gambar ---------- */
function latarCerah(c, W, H, im) {
  if (!im) { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#FFD166'); g.addColorStop(1, '#4CC9F0'); c.fillStyle = g; c.fillRect(0, 0, W, H); return; }
  const sk = Math.max(W / im.width, H / im.height) * 1.08, w = im.width * sk, h = im.height * sk;
  c.save(); c.filter = `blur(${Math.round(Math.min(W, H) * 0.012)}px) brightness(1.12) saturate(1.35)`; c.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); c.restore();
  if (typeof c.filter !== 'string') { c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(0, 0, W, H); } // browser tanpa filter: tetap cerah
}
function cahaya(c, x, y, r, warna = '255,236,170') {
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${warna},0.85)`); g.addColorStop(0.5, `rgba(${warna},0.35)`); g.addColorStop(1, `rgba(${warna},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
/* tokoh sebagai stiker: garis putih tebal di sekelilingnya supaya menonjol dari latar */
function stikerTokoh(R, wajah, tinggi, cermin = false) {
  if (!R) return null;
  const tr = tinggiRig(R), sk = tinggi / tr, lebar = (R.jenis === 'kucing' ? R.w : R.W) * sk, pad = Math.round(tinggi * 0.03);
  const k = kanvas(lebar + pad * 2, tinggi * 1.08 + pad * 2), x = k.getContext('2d');
  const P = hitungPose(R, { aksi: 'diam', t: 0 }); P.napas = 0; P.kepalaMiring = 0;
  gambarTokoh(x, R, P, { x: k.width / 2, y: k.height - pad, skala: sk, wajah, cermin, t: 0 });
  const out = kanvas(k.width, k.height), o = out.getContext('2d'), tb = Math.max(3, Math.round(tinggi * 0.012));
  for (let a = 0; a < 16; a++) { const dx = Math.cos(a * Math.PI / 8) * tb, dy = Math.sin(a * Math.PI / 8) * tb; o.drawImage(k, dx, dy); }
  o.globalCompositeOperation = 'source-in'; o.fillStyle = '#FFFFFF'; o.fillRect(0, 0, out.width, out.height); o.globalCompositeOperation = 'source-over';
  o.save(); o.shadowColor = 'rgba(0,0,0,0.35)'; o.shadowBlur = tb * 3; o.drawImage(k, 0, 0); o.restore();
  return out;
}
function kartuBenda(c, im, x, y, ukuran, sudut) {
  if (!im) return;
  const sk = ukuran / Math.max(im.width, im.height), w = im.width * sk, h = im.height * sk, pad = ukuran * 0.08;
  c.save(); c.translate(x, y); c.rotate(sudut);
  c.shadowColor = 'rgba(0,0,0,0.4)'; c.shadowBlur = ukuran * 0.08; c.shadowOffsetY = ukuran * 0.03;
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(-w / 2 - pad, -h / 2 - pad, w + pad * 2, h + pad * 2, ukuran * 0.06); c.fill();
  c.shadowColor = 'transparent'; c.drawImage(im, -w / 2, -h / 2, w, h);
  // lingkaran merah penanda petunjuk
  c.strokeStyle = '#E63946'; c.lineWidth = ukuran * 0.045; c.beginPath(); c.ellipse(0, 0, w / 2 + pad * 1.9, h / 2 + pad * 1.9, -0.08, 0.3, Math.PI * 2 - 0.15); c.stroke();
  c.restore();
}
/* teks besar: huruf tebal bergaris gelap, kata kunci kuning; ukuran dicari supaya muat di kotak */
function teksBesar(c, teks, kunci, x, y, w, h, rata = 'center') {
  const kata = s(teks).split(/\s+/).filter(Boolean), kk = s(kunci).toUpperCase().replace(/[?!.,]/g, '');
  let uk = h, baris = [];
  const susun = u => { c.font = `${u}px "Lilita One", sans-serif`; const out = []; let cur = ''; for (const k of kata) { const tes = cur ? cur + ' ' + k : k; if (c.measureText(tes).width > w && cur) { out.push(cur); cur = k; } else cur = tes; } if (cur) out.push(cur); return out; };
  for (; uk > 20; uk *= 0.94) { baris = susun(uk); if (baris.length * uk * 1.02 <= h && baris.every(b => c.measureText(b).width <= w)) break; }
  c.font = `${uk}px "Lilita One", sans-serif`; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const tinggi = baris.length * uk * 1.02, y0 = y + (h - tinggi) / 2 + uk * 0.51;
  baris.forEach((b, i) => {
    const lebarB = c.measureText(b).width; let cx = rata === 'left' ? x : rata === 'right' ? x + w - lebarB : x + (w - lebarB) / 2; const yy = y0 + i * uk * 1.02;
    for (const kt of b.split(' ')) {
      const isi = kt.replace(/[?!.,]/g, '') === kk && kk ? '#FFD60A' : '#FFFFFF', lw = c.measureText(kt + ' ').width;
      c.lineWidth = uk * 0.2; c.strokeStyle = '#1B1022'; c.strokeText(kt, cx, yy);
      c.fillStyle = isi; c.fillText(kt, cx, yy); cx += lw;
    }
  });
}
function lencana(c, teks, x, y, uk) {
  c.font = `${uk}px "Lilita One", sans-serif`; const w = c.measureText(teks).width + uk * 0.9, h = uk * 1.35;
  c.fillStyle = '#E63946'; c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill(); c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.fillText(teks, x + uk * 0.45, y + h / 2 + uk * 0.04);
}
export function gambarSampul(c, W, H, bahan, { varian = 0, teks = '', kunci = '', episode = '' } = {}) {
  const lebar = W > H, U = Math.min(W, H);
  c.save(); c.clearRect(0, 0, W, H);
  latarCerah(c, W, H, bahan.latar);
  const s1 = stikerTokoh(bahan.R1, bahan.wajah1, (lebar ? H * 1.25 : H * 0.95)), s2 = stikerTokoh(bahan.R2, bahan.wajah2, (lebar ? H * 0.9 : H * 0.62), true);
  const gelapAtas = (y0, y1, a = 0.55) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(10,8,25,${a})`); g.addColorStop(1, 'rgba(10,8,25,0)'); c.fillStyle = g; c.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)); };
  const taruh = (st, cx, bawah, potongBawah = true) => { if (!st) return; c.drawImage(st, cx - st.width / 2, bawah - st.height); };
  if (!lebar) {
    if (varian === 0) { // wajah besar kiri-tengah, benda kanan, teks atas
      cahaya(c, W * 0.42, H * 0.6, W * 0.75); taruh(s1, W * 0.4, H * 1.32);
      kartuBenda(c, bahan.benda, W * 0.76, H * 0.62, W * 0.34, 0.12);
      gelapAtas(0, H * 0.36); teksBesar(c, teks, kunci, W * 0.06, H * 0.05, W * 0.88, H * 0.25);
    } else if (varian === 1) { // tokoh tengah, teks besar di bawah, benda kecil kiri atas
      cahaya(c, W * 0.5, H * 0.42, W * 0.8); taruh(s1, W * 0.52, H * 1.12);
      kartuBenda(c, bahan.benda, W * 0.22, H * 0.2, W * 0.28, -0.14);
      gelapAtas(H, H * 0.6, 0.7); teksBesar(c, teks, kunci, W * 0.05, H * 0.7, W * 0.9, H * 0.25);
    } else { // dua tokoh berhadapan, teks atas, benda di tengah
      cahaya(c, W * 0.5, H * 0.65, W * 0.8); taruh(s2, W * 0.73, H * 1.02); taruh(s1, W * 0.3, H * 1.2);
      kartuBenda(c, bahan.benda, W * 0.2, H * 0.83, W * 0.24, -0.1);
      gelapAtas(0, H * 0.34); teksBesar(c, teks, kunci, W * 0.06, H * 0.05, W * 0.88, H * 0.24);
    }
  } else {
    if (varian === 0) { // wajah kiri, teks kanan, benda kanan bawah
      cahaya(c, W * 0.27, H * 0.55, H * 0.8); taruh(s1, W * 0.27, H * 1.5);
      const g = c.createLinearGradient(W * 0.45, 0, W, 0); g.addColorStop(0, 'rgba(10,8,25,0)'); g.addColorStop(0.35, 'rgba(10,8,25,0.55)'); c.fillStyle = g; c.fillRect(W * 0.45, 0, W * 0.55, H);
      teksBesar(c, teks, kunci, W * 0.5, H * 0.06, W * 0.46, H * 0.56);
      kartuBenda(c, bahan.benda, W * 0.78, H * 0.78, H * 0.3, 0.1);
    } else if (varian === 1) { // tokoh kanan, teks kiri besar
      cahaya(c, W * 0.72, H * 0.55, H * 0.8); taruh(s1, W * 0.72, H * 1.45);
      const g = c.createLinearGradient(0, 0, W * 0.6, 0); g.addColorStop(0, 'rgba(10,8,25,0.6)'); g.addColorStop(1, 'rgba(10,8,25,0)'); c.fillStyle = g; c.fillRect(0, 0, W * 0.6, H);
      teksBesar(c, teks, kunci, W * 0.04, H * 0.08, W * 0.5, H * 0.6, 'left');
      kartuBenda(c, bahan.benda, W * 0.2, H * 0.8, H * 0.28, -0.1);
    } else { // dua tokoh, teks atas
      cahaya(c, W * 0.5, H * 0.7, H); taruh(s2, W * 0.7, H * 1.18); taruh(s1, W * 0.3, H * 1.45);
      kartuBenda(c, bahan.benda, W * 0.5, H * 0.62, H * 0.26, 0.08);
      gelapAtas(0, H * 0.42); teksBesar(c, teks, kunci, W * 0.08, H * 0.04, W * 0.84, H * 0.3);
    }
  }
  if (episode) lencana(c, episode, U * 0.04, lebar ? H - U * 0.13 : H - U * 0.1, U * 0.045);
  c.restore();
}
