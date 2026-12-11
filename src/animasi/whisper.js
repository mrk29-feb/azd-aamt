/* 🎯 Penyelarasan akurat: Whisper (transformers.js) berjalan di browser.
   Model diunduh otomatis sekali dari Hugging Face lalu disimpan di cache browser.
   Mengembalikan daftar kata yang dikenali beserta waktunya; teks subtitle tetap diambil dari naskah. */
const CDN = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3';
const MODEL_KATA = 'onnx-community/whisper-base_timestamped', MODEL_SEGMEN = 'Xenova/whisper-tiny';
let lib = null, asr = null, jenis = null;

async function siapkan(progres) {
  lib ||= await import(CDN);
  lib.env.allowLocalModels = false;
  const total = {}, cb = p => { if (p.status === 'progress' && p.total) { total[p.file] = [p.loaded, p.total]; const v = Object.values(total), a = v.reduce((n, x) => n + x[0], 0), b = v.reduce((n, x) => n + x[1], 0); progres(a / b, `Mengunduh model ${(a / 1e6).toFixed(0)}/${(b / 1e6).toFixed(0)} MB`); } };
  for (const [model, j, opsi] of [[MODEL_KATA, 'kata', { dtype: 'q8' }], [MODEL_KATA, 'kata', {}], [MODEL_SEGMEN, 'segmen', {}]]) {
    try { asr = await lib.pipeline('automatic-speech-recognition', model, { ...opsi, progress_callback: cb }); jenis = j; return; } catch (e) { console.warn('Model gagal dimuat', model, e); }
  }
  throw new Error('Model Whisper tidak bisa dimuat (cek koneksi internet).');
}

/* audio: Float32Array mono 16 kHz. Hasil: [{w, s, e}] */
export async function dengarkan(audio, progres = () => { }) {
  if (!asr) { progres(0, 'Menyiapkan Whisper…'); await siapkan(progres); }
  progres(1, 'Mendengarkan audio… (bisa 1–3 menit)');
  const opsi = { language: 'indonesian', task: 'transcribe', chunk_length_s: 30, stride_length_s: 5 };
  let out;
  if (jenis === 'kata') {
    try { out = await asr(audio, { ...opsi, return_timestamps: 'word' }); } catch (e) { console.warn('Waktu per kata gagal, pakai segmen', e); jenis = 'segmen-darurat'; }
  }
  if (!out) out = await asr(audio, { ...opsi, return_timestamps: true });
  const hasil = [];
  for (const c of out.chunks || []) {
    const [s, e] = c.timestamp || [];
    if (s == null) continue;
    const ws = String(c.text || '').trim().split(/\s+/).filter(Boolean);
    if (!ws.length) continue;
    const akhir = e ?? s + ws.length * .4, d = (akhir - s) / ws.length;
    ws.forEach((w, i) => hasil.push({ w, s: s + i * d, e: s + (i + 1) * d, perkiraan: ws.length > 1 }));
  }
  return { kata: hasil, jenis };
}
