/* Studio Kos · suara lewat Gemini API (text-to-speech). Kunci API milik Bapak disimpan hanya di browser ini
   (localStorage "rahasia_gemini_key"; awalan rahasia_ tidak ikut Cadangan semua maupun cadangan Studio Kos). */
const KUNCI = 'rahasia_gemini_key', MODEL = 'rahasia_gemini_model_tts';
export const MODEL_BAWAAN = 'gemini-3.8-flash-tts';
export const ambilKunci = () => localStorage.getItem(KUNCI) || '';
export const simpanKunci = k => localStorage.setItem(KUNCI, String(k || '').trim());
export const hapusKunci = () => localStorage.removeItem(KUNCI);
export const ambilModel = () => localStorage.getItem(MODEL) || MODEL_BAWAAN;
export const simpanModel = m => localStorage.setItem(MODEL, String(m || MODEL_BAWAAN).trim());
export const samarkan = k => k ? k.slice(0, 4) + '••••••••' + k.slice(-4) : '';
const s = v => String(v ?? '').trim();

/* bagian permintaan: satu "part" per baris, penutur dan gaya di speech_metadata */
export function badanPermintaan(blok, susun, kitab, paket, bentuk = 'baru') {
  const nama = id => (kitab.tokoh[id]?.nama || id).replace(/\s+/g, '');
  const a = paket.adegan[blok.adegan ?? susun.baris[blok.baris[0]].a] || {};
  const suasana = a.palet === 'haru' || a.beat === 'twist3' ? 'pelan dan haru' : a.waktu === 'malam' || a.musik === 'misteri' ? 'agak berbisik, misterius' : a.musik === 'lucu' ? 'jenaka' : '';
  // v1.2.1, hanya naskah baru (punya "inti"): minta jeda jelas antar kalimat supaya batas baris mudah dikenali.
  // Naskah lama (Ep1/Ep2) tidak berubah sama sekali, jadi suara lamanya tidak dianggap usang.
  const jedaJelas = !!paket.inti, JEDA = 'beri jeda diam yang jelas sekitar setengah detik setelah kalimat ini, jangan menyambung ke kalimat berikutnya';
  const gayaBaris = x => [s(x.gaya), suasana, jedaJelas ? JEDA : ''].filter(Boolean).join(', ');
  const multi = blok.penutur.length > 1;
  const voice = id => kitab.tokoh[id]?.suara || 'Achird';
  let parts;
  if (bentuk === 'baru') parts = blok.baris.map(i => { const x = susun.baris[i]; return { text: s(x.teks), speech_metadata: multi ? { speaker: nama(x.oleh), style: gayaBaris(x) } : { style: gayaBaris(x) } }; });
  else { // bentuk lama: satu teks bergaya naskah "Nama: (arahan) ucapan"
    const arah = blok.penutur.map(id => `${nama(id)}: ${s(kitab.tokoh[id]?.gaya_bicara)}`).join('. ');
    parts = [{ text: `Bacakan dalam bahasa Indonesia sehari-hari yang santai. ${arah}. Ikuti arahan dalam kurung, jangan dibacakan.${jedaJelas ? ' Setiap baris adalah kalimat tersendiri: diam sejenak sekitar setengah detik di antara baris, dan jangan berhenti lama di tengah kalimat.' : ''}\n\n` + blok.baris.map(i => { const x = susun.baris[i]; return `${multi ? nama(x.oleh) + ': ' : ''}(${gayaBaris(x)}) ${s(x.teks)}`; }).join('\n') }];
  }
  const speechConfig = multi
    ? { multiSpeakerVoiceConfig: { speakerVoiceConfigs: blok.penutur.map(id => ({ speaker: nama(id), voiceConfig: { prebuiltVoiceConfig: { voiceName: voice(id) } } })) } }
    : (bentuk === 'baru' ? { voiceConfig: { voice: voice(blok.penutur[0]) } } : { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice(blok.penutur[0]) } } });
  return { contents: [{ role: 'user', parts }], generationConfig: { responseModalities: ['AUDIO'], speechConfig } };
}
export async function sidikBlok(blok, susun, kitab, paket, model) {
  const isi = JSON.stringify([model, badanPermintaan(blok, susun, kitab, paket)]);
  const h = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(isi));
  return [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 20);
}
function wavDariPcm(bytes, sr = 24000) {
  const buf = new ArrayBuffer(44 + bytes.length), v = new DataView(buf), t = (o, x) => { for (let i = 0; i < x.length; i++) v.setUint8(o + i, x.charCodeAt(i)); };
  t(0, 'RIFF'); v.setUint32(4, 36 + bytes.length, true); t(8, 'WAVE'); t(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); t(36, 'data'); v.setUint32(40, bytes.length, true);
  new Uint8Array(buf, 44).set(bytes); return new Blob([buf], { type: 'audio/wav' });
}
export class GalatTts extends Error { constructor(pesan, jenis, tunggu = 0) { super(pesan); this.jenis = jenis; this.tunggu = tunggu; } }
async function panggil(badan, kunci, model) {
  let r;
  try { r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': kunci }, body: JSON.stringify(badan) }); }
  catch (e) { throw new GalatTts('Tidak bisa terhubung ke Gemini. Cek internet lalu coba lagi.', 'jaringan'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const m = j.error?.message || r.statusText, st = j.error?.status || '';
    if (r.status === 400 && /API key|API_KEY/i.test(m)) throw new GalatTts('Kunci API tidak sah. Salin ulang dari AI Studio (menu Get API key) lalu simpan lagi.', 'kunci');
    if (r.status === 403) throw new GalatTts('Kunci API ditolak untuk model ini (403). Pastikan kuncinya dari AI Studio dan Generative Language API aktif. Pesan Google: ' + m, 'kunci');
    if (r.status === 429 || st === 'RESOURCE_EXHAUSTED') {
      const det = (j.error?.details || []).find(d => d.retryDelay), tunggu = det ? parseFloat(det.retryDelay) : 0;
      const harian = /per ?day|PerDay|daily/i.test(m);
      throw new GalatTts(harian ? 'Jatah harian model suara gratis sudah habis. Coba lagi besok, atau aktifkan penagihan di AI Studio.' : `Terlalu banyak permintaan per menit${tunggu ? ` (Google minta tunggu ${Math.ceil(tunggu)} detik)` : ''}.`, harian ? 'kuota' : 'laju', tunggu);
    }
    if (r.status === 404) throw new GalatTts(`Model "${model}" tidak ditemukan. Ganti nama model di setelan suara.`, 'model');
    throw new GalatTts(`Gemini menolak permintaan (${r.status}): ${m}`, r.status === 400 ? 'format' : 'lain');
  }
  const part = j.candidates?.[0]?.content?.parts?.find(p => p.inlineData?.data);
  if (!part) throw new GalatTts('Gemini tidak mengirim audio' + (j.candidates?.[0]?.finishReason ? ` (alasan: ${j.candidates[0].finishReason})` : '') + '. Coba lagi potongan ini.', 'kosong');
  const bin = atob(part.inlineData.data), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const mime = String(part.inlineData.mimeType || '').toLowerCase();
  if (bin.slice(0, 4) === 'RIFF' || /wav/.test(mime)) return new Blob([bytes], { type: 'audio/wav' });
  const sr = +(mime.match(/rate=(\d+)/) || [])[1] || 24000;
  return wavDariPcm(bytes, sr);
}
/* buat suara satu potongan. Bila bentuk permintaan terbaru ditolak (400), coba bentuk lama sekali. */
export async function buatSuaraBlok(blok, susun, kitab, paket, { kunci = ambilKunci(), model = ambilModel(), kabar = () => { } } = {}) {
  if (!kunci) throw new GalatTts('Kunci API belum diisi.', 'kunci');
  for (let coba = 0; coba < 4; coba++) {
    try {
      try { return await panggil(badanPermintaan(blok, susun, kitab, paket, 'baru'), kunci, model); }
      catch (e) { if (e.jenis !== 'format') throw e; return await panggil(badanPermintaan(blok, susun, kitab, paket, 'lama'), kunci, model); }
    } catch (e) {
      if (e.jenis === 'laju' && coba < 3) { const t = Math.max(8, Math.min(65, e.tunggu || 20 * (coba + 1))); kabar(`Batas per menit, menunggu ${Math.round(t)} detik…`); await new Promise(r => setTimeout(r, t * 1000)); continue; }
      if ((e.jenis === 'kosong' || e.jenis === 'jaringan') && coba < 2) { await new Promise(r => setTimeout(r, 2000)); continue; }
      throw e;
    }
  }
}
