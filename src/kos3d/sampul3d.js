/* Studio Kos 3D · gambar sampul: wajah besar dengan ekspresi kuat, bendanya terlihat, 2 sampai 4 kata besar. Tegak dan lebar punya tata letak sendiri. */
import { potret3d, teksTebal } from './mesin3d.js?v=24';
import { kenaliBenda } from './benda3d.js?v=24';
const s = v => String(v ?? '').trim();
export const VARIAN3 = ['Wajah dan benda', 'Di tempat kejadian', 'Berdua'];
/* pilihan bawaan dari isi paket: tokoh yang paling sering disorot, benda paling penting, momen paling kuat */
export function bahanSampul(paket, kitab) {
  const n = {}, b = {}; let kuat = null; const NIL = { kaget: 5, panik: 5, tumbang: 4, marah: 4, nangis: 4, sedih: 3, bingung: 2, malu: 2 }; paket.adegan.forEach(a => a.baris.forEach(x => { const f = x.fokus || a.tokoh[0]?.id; if (f && f !== kitab.narator) n[f] = (n[f] || 0) + 1; if (x.benda) b[x.benda] = (b[x.benda] || 0) + 1; const v = NIL[x.ekspresi] || NIL[x.jenis] || 0; if (v > (kuat?.v || 0)) kuat = { v, eks: x.ekspresi || x.jenis, a }; }));
  const utama = Object.keys(n).sort((x, y) => n[y] - n[x])[0] || paket.adegan[0]?.tokoh?.[0]?.id || kitab.narator, kedua = Object.keys(n).sort((x, y) => n[y] - n[x])[1] || '', benda = Object.keys(b).sort((x, y) => b[y] - b[x])[0] || ''; const t = paket.teks_sampul || {}; const teks = s(t.teks || paket.teks_frame_pertama || paket.judul).toUpperCase().replace(/[.]/g, ''), kunci = s(t.kata_kuning).toUpperCase() || teks.split(/\s+/).pop();
  return { utama, kedua, benda, teks, kunci, lokasi: paket.adegan[0]?.lokasi || 'kamar', waktu: paket.adegan[0]?.waktu || 'siang' };
}
export function gambarSampul3d(c, W, H, P, { varian = 0, teks = '', kunci = '', benda = '', utama = '', ekspresi = '' } = {}) {
  const B = bahanSampul(P.paket, P.kitab), lebar = W > H, bd = benda || B.benda, F = utama || B.utama, tx = s(teks || B.teks).toUpperCase(), kn = s(kunci || B.kunci).toUpperCase(), eks = ekspresi || (varian === 1 ? 'panik' : 'kaget'); const wn = P.paket.judul.length % 5;
  const dasar = { W, H, lokasi: B.lokasi, waktu: B.waktu === 'malam' ? 'malam' : 'siang', fokus: F, eks };
  if (varian === 2 && B.kedua) potret3d(c, P, { ...dasar, lawan: B.kedua, jenis: 'dengar', ukuran: 'badan', zoom: lebar ? .98 : .86, naik: lebar ? .02 : -.13, geser: lebar ? .235 : 0, sinarKe: wn });
  else potret3d(c, P, { ...dasar, jenis: bd && kenaliBenda(bd) ? 'benda' : 'kaget', benda: bd, ukuran: 'sedang', zoom: lebar ? .82 : .92, geser: lebar ? .21 : 0, naik: lebar ? .03 : -.15, sinarKe: varian === 0 ? wn : -1 });
  if (varian === 1) { c.save(); const g = lebar ? c.createLinearGradient(0, 0, W * .62, 0) : c.createLinearGradient(0, 0, 0, H * .5); g.addColorStop(0, 'rgba(20,10,30,.72)'); g.addColorStop(1, 'rgba(20,10,30,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
  const kt = tx.split(/\s+/).filter(Boolean), kns = kn.replace(/[^A-Z0-9 ]/g, '').split(' '), kuning = w => kns.includes(w.replace(/[^A-Z0-9]/g, '')); let uk = lebar ? H * .255 : W * .235; c.font = `${uk}px "Lilita One", sans-serif`; const maks = lebar ? (varian === 2 && B.kedua ? W * .42 : W * .5) : W * .9, brs = lebar ? 3 : 2; const baris = u => { c.font = `${u}px "Lilita One", sans-serif`; let n = 1, l = 0; kt.forEach(k => { const w = c.measureText(k + ' ').width; if (l + w > maks && l) { n++; l = 0; } l += w; }); return n; }; while (uk > 40 && (baris(uk) > brs || Math.max(...kt.map(k => c.measureText(k).width)) > maks)) uk *= .95;
  c.save(); c.translate(lebar ? (varian === 2 && B.kedua ? W * .235 : W * .285) : W / 2, lebar ? H * .5 : H * .2); c.rotate(-.035); teksTebal(c, kt, 0, 0, uk, maks, { kuning, tepi: '#1c0f1a', rapat: 1.0 }); c.restore();
}
