/* Studio Kos 3D · penjaga kartu grafis. Satu-satunya tempat sambungan WebGL dibuat, diawasi, dan disambung lagi bila terputus.
   Tablet dan HP berbagi memori dengan aplikasi lain, jadi sambungannya bisa diputus browser kapan saja. */
import { T } from './bentuk.js?v=24';
const KUNCI = 'kos3d_tingkat', UJI = () => /[?&]tanpa3d\b/.test(globalThis.location?.search || '');
export const GPU = { putus: 0, waktu: [], nama: '', galat: '', tingkat: 0 }; // tingkat: 0 biasa, 1 ringan, 2 paling ringan (hanya pratinjau, bukan MP4)
let R = null, gl = null, kv = null, salin = null, pagar = null, pagarT = 0, sesudahPutus = () => { }; const pendengar = new Set();
/* tingkat 2 hanya selama halaman ini terbuka; yang diingat paling jauh tingkat 1. Putus saat tab di belakang itu wajar di tablet, jadi tidak dihitung berat */
const turunkanBeban = () => { if (globalThis.document?.hidden) return; GPU.tingkat = Math.min(2, GPU.tingkat + 1); try { localStorage.setItem(KUNCI, '1'); } catch { } };
export const perangkatSentuh = () => { try { const n = navigator; return /Android|HarmonyOS|Mobile|iPad|iPhone/i.test(n.userAgent || '') || (n.maxTouchPoints > 1 && !!globalThis.matchMedia?.('(pointer: coarse)').matches); } catch { return false; } };
const chipHp = s => /adreno|mali|immortalis|maleoon|powervr|xclipse|videocore|apple gpu/i.test(s);
{ let n = 0; try { n = +localStorage.getItem(KUNCI) || 0; } catch { } GPU.tingkat = n || perangkatSentuh() ? 1 : 0; }
/* yang harus dibersihkan saat sambungan hilang (diisi mesin3d.js) dan pemberitahuan untuk halaman */
export const saatPutus = f => { sesudahPutus = f; }; export const dengarPutus = f => { pendengar.add(f); return () => pendengar.delete(f); };
let pabrik = daya => { // membuat satu sambungan; daya: '' bawaan browser
  const k = document.createElement('canvas'); let ket = ''; k.addEventListener('webglcontextcreationerror', e => { ket = e.statusMessage || ''; });
  /* pendengar ini dipasang sebelum milik three.js: sambungan lama tidak dipulihkan browser, kita buat yang baru dan bersih */
  k.addEventListener('webglcontextlost', e => { e.stopImmediatePropagation(); if (kv === k) hilang(); });
  try { return { kanvas: k, r: new T.WebGLRenderer({ canvas: k, antialias: true, ...(daya ? { powerPreference: daya } : {}) }) }; } catch (e) { throw new Error(ket || e.message); }
};
export function aturPabrik(f) { pabrik = f; R = null; } // hanya untuk uji di luar browser: f(daya) → { kanvas, r, salin }
export function aturPenyalin(k, fn, siap) { pakai({ kanvas: k, r: siap, salin: fn }); }
function pakai(x) { R = x.r; kv = x.kanvas; gl = R.getContext?.() || null; pagar = null; salin = x.salin || ((c, W, H) => c.drawImage(R.domElement, 0, 0, W, H)); return R; }
export function perender() {
  if (R) return R; let galat = null;
  for (const daya of GPU.tingkat ? ['', 'low-power'] : ['high-performance', '', 'low-power']) try {
    const x = pabrik(daya); x.r.shadowMap.enabled = true; x.r.shadowMap.type = T.PCFShadowMap; x.r.setPixelRatio(1); pakai(x); GPU.galat = '';
    try { const e = gl.getExtension('WEBGL_debug_renderer_info'); GPU.nama = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ''); } catch { } if (!GPU.tingkat && chipHp(GPU.nama)) GPU.tingkat = 1; return R;
  } catch (e) { galat = e; }
  if (UJI()) { const u = new T.Vector2(); R = { getSize: v => v.copy(u), setSize: (a, b) => u.set(a, b), render: s => s.updateMatrixWorld(true) }; gl = kv = null; salin = (c, W, H) => { c.fillStyle = '#8fc7b0'; c.fillRect(0, 0, W, H); }; return R; } /* ?tanpa3d: alat uji alur di browser tanpa WebGL, gambarnya polos */
  GPU.galat = String(galat?.message || galat).slice(0, 200); throw salahGpu(GPU.galat);
}
const salahGpu = t => Object.assign(new Error(t || 'Gambar 3D terputus'), { gpu: true });
export const terputus = () => !R || !!gl?.isContextLost?.();
export function bisa3D() { if (R && terputus()) hilang(); try { perender(); return true; } catch { return false; } }
/* sambungan hilang: catat, turunkan beban pratinjau, lepaskan semua yang menempel, kabari halaman */
function hilang() {
  const r = R; if (!r) return; R = gl = kv = pagar = null; GPU.putus++; GPU.waktu = [...GPU.waktu.filter(t => Date.now() - t < 12e4), Date.now()]; turunkanBeban();
  try { sesudahPutus(); } catch (e) { console.warn(e); } try { r.dispose?.(); } catch { } console.warn('3D terputus ke', GPU.putus, GPU.nama); pendengar.forEach(f => { try { f(); } catch (e) { console.error(e); } });
}
/* satu bingkai 3D lalu disalin ke kanvas 2D. Melempar galat bertanda .gpu bila sambungan putus, jadi gambar rusak tidak pernah lolos */
export function tembak(set, cam, c, W, H, { pasti = false } = {}) {
  const r = R; if (!r || terputus()) { hilang(); throw salahGpu(); }
  r.render(set, cam); if (pasti && gl) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, titik); // menunggu kartu grafis benar-benar selesai
  salin(c, W, H); if (terputus()) { hilang(); throw salahGpu(); }
  if (!pasti && gl?.fenceSync) { if (pagar) gl.deleteSync(pagar); pagar = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); pagarT = performance.now(); gl.flush(); }
}
const titik = new Uint8Array(4);
/* true selama gambar sebelumnya belum selesai dikerjakan kartu grafis */
export function gpuSibuk() { if (!pagar || !gl || gl.isContextLost()) return false; const s = gl.clientWaitSync(pagar, 0, 0); if (s === gl.TIMEOUT_EXPIRED && performance.now() - pagarT < 1500) return true; gl.deleteSync(pagar); pagar = null; return false; }
const tidur = ms => new Promise(r => setTimeout(r, ms)); let JEDA = [400, 1000, 2000, 4000, 8000, 15000, 30000, 30000, 40000]; export const aturJeda = a => { JEDA = a; };
export const tungguTampak = async (batal = () => false) => { while (globalThis.document?.hidden && !batal()) await tidur(300); };
/* sambungkan lagi, makin lama makin jarang (sekitar dua menit: Chrome kadang menahan 3D selama itu). true bila berhasil */
export async function pulihkan3d({ batal = () => false, kabar = () => { } } = {}) { for (let i = 0; i < JEDA.length; i++) { await tidur(JEDA[i]); await tungguTampak(batal); if (batal()) return false; kabar(i + 1, JEDA.length); if (coba3d()) return true; } return false; }
function cobaGambar() { if (!gl) return true; try { R.setSize(4, 4, false); const s = new T.Scene(); s.background = new T.Color('#ff0000'); R.render(s, new T.PerspectiveCamera()); const p = new Uint8Array(4); gl.readPixels(1, 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); if (!terputus() && p[0] > 200 && p[1] < 60) return true; } catch { } hilang(); return false; }
export const coba3d = () => bisa3D() && cobaGambar(); // satu percobaan langsung, untuk tombol "Coba lagi"
/* ukuran dan irama pratinjau menurut kekuatan perangkat; MP4 dan sampul selalu penuh */
export const mutuPratinjau = () => [{ skala: 1, fps: 30, bayang: 1024 }, { skala: 2 / 3, fps: 20, bayang: 512 }, { skala: 1 / 2, fps: 12, bayang: 512 }][GPU.tingkat];
export const batasSimpan = () => GPU.tingkat ? { set: 3, orang: 8, barang: 14, alat: 10, pancar: 2 } : { set: 6, orang: 16, barang: 30, alat: 24, pancar: 3 };
export const kecilkan = () => { if (R && !terputus()) R.setSize(4, 4, false); };
