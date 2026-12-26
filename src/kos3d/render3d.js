/* Studio Kos 3D · pembuat MP4 yang tahan putus. Gambar dan suaranya sama dengan renderMp4 di produksi.js (tetap dipakai studio 2D);
   bedanya: tiap bingkai dipastikan selesai digambar sebelum masuk video, dan bila 3D atau penyandi video putus,
   pekerjaan mundur ke potongan 2 detik terakhir yang utuh lalu diteruskan. File yang tidak utuh tidak pernah diberikan. */
import { campurAudio, cariCodec, KUALITAS } from '../kos/produksi.js?v=16';
import { SR } from '../kos/audio.js?v=14';
import { pulihkan3d, terputus, bisa3D, GPU, tungguTampak } from './gpu3d.js?v=25';
const tidur = ms => new Promise(r => setTimeout(r, ms));
const samaIsi = (a, b) => { const u = x => x ? new Uint8Array(x.buffer || x, x.byteOffset || 0, x.byteLength) : new Uint8Array(0), p = u(a), q = u(b); return p.length === q.length && p.every((v, i) => v === q[i]); };
const batalkan = () => Object.assign(new Error('dibatalkan'), { batal: true });
export async function buatMp4(P, { fps = 30, setelan, kualitas = 'hemat', sampul = null, kabar = () => { }, batal = () => false, maksUlang = 6 }) {
  const K = KUALITAS[kualitas] || KUALITAS.hemat, sk = K.skala, W = Math.round(P.W * sk / 2) * 2, H = Math.round(P.H * sk / 2) * 2, cfg = await cariCodec(W, H, fps, K.bitrate); if (!cfg) return { gagalCodec: true };
  const cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), c = cv.getContext('2d'), nSampul = sampul ? Math.round(fps * .5) : 0, G = fps * 2, us = f => Math.round(f * 1e6 / fps);
  kabar({ siapkanSuara: true }); const audio = await campurAudio(P, setelan, nSampul / fps); if (batal()) throw batalkan();
  const potSuara = []; let galatSuara = null, acfg = null; if (window.AudioEncoder) try { const x = { codec: 'mp4a.40.2', sampleRate: SR, numberOfChannels: 2, bitrate: 160000 }; if ((await AudioEncoder.isConfigSupported(x)).supported) acfg = x; } catch { }
  if (acfg) {
    const ae = new AudioEncoder({ output: (ch, m) => potSuara.push([ch, m]), error: e => galatSuara = e }); ae.configure(acfg); const L = audio.getChannelData(0), Rr = audio.getChannelData(1), N = 1024, tot = audio.length;
    for (let i = 0; i < tot; i += N) { const n = Math.min(N, tot - i), data = new Float32Array(n * 2); data.set(L.subarray(i, i + n)); data.set(Rr.subarray(i, i + n), n); const ad = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / SR * 1e6), data }); ae.encode(ad); ad.close(); if (galatSuara) break; }
    if (!galatSuara) await ae.flush(); try { ae.close(); } catch { } if (galatSuara) throw galatSuara;
  }
  const total = Math.round(P.rencana.dur * fps) + nSampul; let pot = [], ket = null, ve = null, galat = null, f = 0, ulang = 0, maju = 0;
  /* penyandi baru; keterangan video (ukuran, profil) harus sama persis dengan potongan yang sudah ada, kalau tidak mulai dari awal */
  let beda = false; const mulaiVe = () => { galat = null; const v = new VideoEncoder({ output: (ch, m) => { if (ve !== v) return; const d = m?.decoderConfig?.description; if (d) { if (!ket) ket = m; else if (!samaIsi(ket.decoderConfig.description, d)) beda = true; } pot.push(ch); }, error: e => { if (ve === v) galat = e; } }); v.configure({ ...cfg, avc: { format: 'avc' } }); ve = v; };
  const tutupVe = () => { const v = ve; ve = null; try { v?.close(); } catch { } };
  /* mundur ke batas potongan utuh terakhir sebelum bingkai `aman` */
  const mundur = aman => { tutupVe(); if (beda) { pot = []; ket = null; beda = false; f = 0; return; } const akhir = pot.length ? Math.round(pot[pot.length - 1].timestamp * fps / 1e6) + 1 : 0; f = Math.floor(Math.max(0, Math.min(akhir, aman)) / G) * G; pot = pot.filter(x => x.timestamp < us(f - .5)); if (!f) { pot = []; ket = null; } };
  let kunci = null; const jaga = async () => { try { if (!document.hidden && (!kunci || kunci.released)) kunci = await navigator.wakeLock?.request('screen'); } catch { } }; await jaga(); document.addEventListener?.('visibilitychange', jaga);
  try {
    for (; ;) try {
      if (!ve) mulaiVe();
      for (; f < total; f++) {
        if (batal()) throw batalkan(); if (galat) throw galat; if (beda) throw new Error('keterangan video berubah'); if (GPU.tingkat && document.hidden) { kabar({ tunggu: 'Berhenti sejenak karena tab ini tidak di depan…', persen: f / total }); await tungguTampak(batal); }
        const t = Math.max(0, f - nSampul) / fps; if (f >= nSampul && P.siapBingkai) await P.siapBingkai(t, 4); if (f < nSampul) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(sampul, 0, 0, W, H); } else { c.setTransform(sk, 0, 0, sk, 0, 0); P.gambar(c, P, t, { skala: sk, pasti: true }); c.setTransform(1, 0, 0, 1, 0, 0); }
        if (c.isContextLost?.() || (f >= nSampul && terputus())) throw Object.assign(new Error('Gambar terputus'), { gpu: true });
        const vf = new VideoFrame(cv, { timestamp: us(f), duration: us(1) }); try { ve.encode(vf, { keyFrame: f % G === 0 }); } finally { vf.close(); }
        while (ve.encodeQueueSize > 4 && !galat && !batal()) await tidur(6); if (f % 5 === 0) { kabar({ persen: f / total }); await tidur(0); } if (f - maju > G * 3) { maju = f; ulang = Math.max(0, ulang - 1); }
      }
      await ve.flush(); if (galat) throw galat; if (beda) throw new Error('keterangan video berubah'); break;
    } catch (e) {
      if (e.batal) throw e; if (!(e.gpu || galat || beda || terputus() || ve?.state === 'closed')) throw e; console.warn('render mundur di bingkai', f, e); if (++ulang > maksUlang) throw Object.assign(new Error('terlalu sering terputus'), { macet: true, sebab: e.message });
      const di = f; if (!galat && ve?.state === 'configured') try { await Promise.race([ve.flush(), tidur(4000)]); } catch { } mundur(di - 3); maju = f;
      kabar({ tunggu: 'Gambar 3D terputus. Menyambung lagi, hasil yang sudah jadi disimpan…', persen: f / total });
      if (e.gpu || terputus()) { if (!await pulihkan3d({ batal })) { if (batal()) throw batalkan(); throw Object.assign(new Error('3D tidak bisa disambung lagi'), { macet: true, sebab: GPU.galat }); } } else await tidur(300 * ulang);
      for (let i = 0; c.isContextLost?.() && i < 100; i++) await tidur(100); if (c.isContextLost?.()) throw Object.assign(new Error('kanvas tidak pulih'), { macet: true }); if (!bisa3D()) throw Object.assign(new Error('3D tidak bisa disambung lagi'), { macet: true });
    }
  } finally { tutupVe(); document.removeEventListener?.('visibilitychange', jaga); try { await kunci?.release(); } catch { } }
  /* periksa sebelum dibungkus: berurutan, lengkap, sampai bingkai terakhir */
  let lalu = -1, urut = true; for (const x of pot) { if (x.timestamp <= lalu) urut = false; lalu = x.timestamp; }
  if (!ket || !urut || pot[0]?.type !== 'key' || pot[0].timestamp > us(.5) || pot.length < total * .99 || lalu < us(total - 1) - 1e5) throw Object.assign(new Error(`video tidak lengkap (${pot.length} dari ${total} gambar)`), { macet: true });
  const mux = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: W, height: H, frameRate: fps }, ...(acfg ? { audio: { codec: 'aac', numberOfChannels: 2, sampleRate: SR } } : {}), fastStart: 'in-memory', firstTimestampBehavior: 'offset' });
  const nPot = pot.length; /* potongan dilepas begitu tersalin, supaya video 8 menit tidak tersimpan dua kali di memori */ potSuara.forEach(([ch, m]) => mux.addAudioChunk(ch, m)); pot.forEach((ch, i) => { const d = new Uint8Array(ch.byteLength); ch.copyTo(d); mux.addVideoChunkRaw(d, ch.type, ch.timestamp, ch.duration ?? us(1), i ? undefined : ket); pot[i] = null; }); mux.finalize();
  return { blob: new Blob([mux.target.buffer], { type: 'video/mp4' }), tanpaSuara: !acfg, W, H, bingkai: nPot, total };
}
