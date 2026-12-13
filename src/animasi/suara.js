/* Studio Animasi · suara buatan kode (tanpa file, tanpa lisensi): efek suara dan suasana latar.
   Semua dirender dengan OfflineAudioContext lalu disimpan sebagai WAV, sehingga bisa diputar, dicampur, dan diekspor. */
const SR = 22050;

export function wav(buf) {
  const n = buf.length, ch = buf.numberOfChannels, out = new DataView(new ArrayBuffer(44 + n * ch * 2)), tulis = (o, s) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
  tulis(0, 'RIFF'); out.setUint32(4, 36 + n * ch * 2, true); tulis(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, ch, true);
  out.setUint32(24, buf.sampleRate, true); out.setUint32(28, buf.sampleRate * ch * 2, true); out.setUint16(32, ch * 2, true); out.setUint16(34, 16, true); tulis(36, 'data'); out.setUint32(40, n * ch * 2, true);
  const data = [...Array(ch)].map((_, i) => buf.getChannelData(i));
  for (let i = 0, o = 44; i < n; i++) for (let c = 0; c < ch; c++, o += 2) out.setInt16(o, Math.max(-1, Math.min(1, data[c][i])) * 0x7fff, true);
  return new Blob([out], { type: 'audio/wav' });
}
const render = async (dur, isi) => { const ac = new OfflineAudioContext(1, Math.max(1, Math.ceil(SR * dur)), SR); isi(ac); return wav(await ac.startRendering()); };
function derau(ac, dur) { const b = ac.createBuffer(1, Math.ceil(SR * dur), SR), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; }

/* Efek suara */
export const SFX = ['boing', 'jreng', 'jangkrik', 'whoosh', 'ding', 'tada', 'ketuk', 'deg', 'angin', 'kriet', 'kejut'];
export async function sfx(nama) {
  const dur = { boing: .6, jreng: 1.4, jangkrik: 2.2, whoosh: .45, ding: .8, tada: 1.3, ketuk: 1.5, deg: 1.6, angin: 2.6, kriet: 1.2, kejut: 1.4 }[nama] || .5;
  /* jumpscare kocak: hentakan nada sumbang + ledakan derau + dentum rendah (tanpa jeritan) */
  if (nama === 'kejut') return render(dur, ac => {
    const out = ac.createGain(); out.gain.value = .9; out.connect(ac.destination);
    [233, 247, 349, 370, 494].forEach(f => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.04, 0); o.frequency.exponentialRampToValueAtTime(f * .97, .9); g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(.16, .008); g.gain.exponentialRampToValueAtTime(.001, 1.2); o.connect(g).connect(out); o.start(0); o.stop(1.25); });
    const s = derau(ac, .5), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'highpass'; f.frequency.value = 1800; g.gain.setValueAtTime(.9, 0); g.gain.exponentialRampToValueAtTime(.001, .35); s.connect(f).connect(g).connect(out); s.start(0);
    const b = ac.createOscillator(), bg = ac.createGain(); b.frequency.setValueAtTime(90, 0); b.frequency.exponentialRampToValueAtTime(32, .7); bg.gain.setValueAtTime(1.1, 0); bg.gain.exponentialRampToValueAtTime(.001, .9); b.connect(bg).connect(out); b.start(0); b.stop(.95);
  });
  if (['ketuk', 'deg', 'angin', 'kriet'].includes(nama)) return render(dur, ac => {
    const out = ac.createGain(); out.gain.value = .8; out.connect(ac.destination);
    if (nama === 'ketuk') for (let i = 0; i < 3; i++) { const t = i * .42, s = derau(ac, .12), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 520; g.gain.setValueAtTime(1.4, t); g.gain.exponentialRampToValueAtTime(.001, t + .11); s.connect(f).connect(g).connect(out); s.start(t); const o = ac.createOscillator(), og = ac.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(70, t + .1); og.gain.setValueAtTime(.7, t); og.gain.exponentialRampToValueAtTime(.001, t + .12); o.connect(og).connect(out); o.start(t); o.stop(t + .13); }
    else if (nama === 'deg') for (const t of [0, .32]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(t ? 58 : 66, t); o.frequency.exponentialRampToValueAtTime(38, t + .35); g.gain.setValueAtTime(t ? .7 : 1, t); g.gain.exponentialRampToValueAtTime(.001, t + .55); o.connect(g).connect(out); o.start(t); o.stop(t + .6); }
    else if (nama === 'angin') { const s = derau(ac, dur), f = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); f.type = 'bandpass'; f.Q.value = 4; f.frequency.value = 500; l.frequency.value = .35; lg.gain.value = 380; l.connect(lg).connect(f.frequency); g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(.55, .8); g.gain.linearRampToValueAtTime(0, dur); s.connect(f).connect(g).connect(out); s.start(0); l.start(0); }
    else { const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(95, 0); o.frequency.linearRampToValueAtTime(70, dur); l.type = 'square'; l.frequency.setValueAtTime(26, 0); l.frequency.linearRampToValueAtTime(14, dur); lg.gain.value = .5; f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 5; g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(.5, .15); g.gain.setValueAtTime(.5, dur - .25); g.gain.linearRampToValueAtTime(0, dur); l.connect(lg).connect(g.gain); o.connect(f).connect(g).connect(out); o.start(0); o.stop(dur); l.start(0); l.stop(dur); }
  });
  return render(dur, ac => {
    const out = ac.createGain(); out.gain.value = .6; out.connect(ac.destination);
    const nada = (f, t0, d, tipe, vol = .5, ke) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = tipe || 'sine'; o.frequency.setValueAtTime(f, t0); if (ke) o.frequency.exponentialRampToValueAtTime(ke, t0 + d); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + d); o.connect(g).connect(out); o.start(t0); o.stop(t0 + d); return o; };
    if (nama === 'boing') { const o = nada(180, 0, .6, 'sine', .8, 420); const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 18; lg.gain.value = 60; l.connect(lg).connect(o.frequency); l.start(0); l.stop(.6); }
    else if (nama === 'jreng') [196, 247, 294, 392].forEach((f, i) => nada(f, i * .02, 1.35, 'sawtooth', .18));
    else if (nama === 'jangkrik') for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) nada(4300, i * .36 + j * .045, .035, 'sine', .25);
    else if (nama === 'whoosh') { const s = derau(ac, .45), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(400, 0); f.frequency.exponentialRampToValueAtTime(3000, .3); g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(.8, .15); g.gain.linearRampToValueAtTime(0, .45); s.connect(f).connect(g).connect(out); s.start(0); }
    else if (nama === 'ding') { nada(1320, 0, .8, 'sine', .5); nada(1980, 0, .5, 'sine', .15); }
    else if (nama === 'tada') { nada(523, 0, .25, 'triangle', .4); nada(659, .12, .3, 'triangle', .4); [523, 659, 784].forEach(f => nada(f, .3, 1, 'triangle', .3)); }
  });
}

/* Suasana latar (diulang sepanjang adegan) */
export function jenisSuasana(latar) { return /warung|pasar/.test(latar) ? 'ramai' : /kampung|teras|jalan|rumah_pipit/.test(latar) ? 'kampung' : /malam/.test(latar) ? 'malam' : 'kos'; }
export async function suasana(jenis, dur) {
  return render(dur, ac => {
    const out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination);
    const s = derau(ac, dur), f = ac.createBiquadFilter(), g = ac.createGain();
    if (jenis === 'kos') { f.type = 'lowpass'; f.frequency.value = 380; g.gain.value = .35; const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = .8; lg.gain.value = .08; l.connect(lg).connect(g.gain); l.start(0); }
    else if (jenis === 'ramai') { f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = .8; g.gain.value = .25; const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 2.3; lg.gain.value = .1; l.connect(lg).connect(g.gain); l.start(0); }
    else { f.type = 'lowpass'; f.frequency.value = 600; g.gain.value = .12; }
    s.connect(f).connect(g).connect(out); s.start(0);
    if (jenis === 'kampung') for (let t = .5; t < dur; t += 1.4 + Math.random() * 2) for (let j = 0; j < 3; j++) { const o = ac.createOscillator(), gg = ac.createGain(), tt = t + j * .12; o.frequency.setValueAtTime(2600 + Math.random() * 900, tt); o.frequency.linearRampToValueAtTime(3400, tt + .07); gg.gain.setValueAtTime(.08, tt); gg.gain.exponentialRampToValueAtTime(.001, tt + .09); o.connect(gg).connect(out); o.start(tt); o.stop(tt + .1); }
    if (jenis === 'malam') for (let t = .3; t < dur; t += .7) for (let j = 0; j < 3; j++) { const o = ac.createOscillator(), gg = ac.createGain(), tt = t + j * .05; o.frequency.value = 4200; gg.gain.setValueAtTime(.05, tt); gg.gain.exponentialRampToValueAtTime(.001, tt + .035); o.connect(gg).connect(out); o.start(tt); o.stop(tt + .04); }
  });
}
/* Perkiraan waktu baca balon (detik) */
export const waktuBaca = teks => { const k = String(teks).split(/\s+/).filter(Boolean).length; return Math.min(4.2, Math.max(1.3, .5 + k * .3)); };
