/* Studio Animasi · suara buatan kode (tanpa file, tanpa lisensi): gumaman tokoh, efek suara, dan suasana latar.
   Semua dirender dengan OfflineAudioContext lalu disimpan sebagai WAV, sehingga bisa diputar, dicampur, dan diekspor. */
const SR = 22050;
export const GUMAM = {
  pak_rt: { jenis: 'kucing', f0: 520 }, dodo: { f0: 150, gel: 'sawtooth', cepat: 1.1 }, tata: { f0: 255, gel: 'triangle', cepat: 1.05 },
  pipit: { f0: 380, gel: 'triangle', cepat: 1.25 }, bu_tagih: { f0: 235, gel: 'square', cepat: 1.15 }, mbah_kapan: { f0: 205, gel: 'triangle', cepat: .8, getar: 1 },
  bu_sigap: { f0: 245, gel: 'sawtooth', cepat: 1.2 }, pak_irit: { f0: 108, gel: 'sawtooth', cepat: .9 }, figuran: { f0: 175, gel: 'triangle', cepat: 1 },
  bu_warung: { f0: 225, gel: 'square', cepat: 1.1 }, kurir: { f0: 140, gel: 'sawtooth', cepat: 1.15 }, teman: { f0: 165, gel: 'triangle', cepat: 1.05 }
};
const EMOSI = { netral: [1, 1, 1], senang: [1.15, 1.1, 1.05], sedih: [.85, .8, .8], marah: [.92, 1.2, 1.3], kaget: [1.25, 1.15, 1.2] }; // nada, cepat, keras
function acak(seed) { let s = 0; for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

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

/* Gumaman: suku kata buatan dengan nada naik-turun khas tokoh, ditambah "pop" saat balon muncul. */
export async function gumam(id, teks, emosi, durasi) {
  const p = GUMAM[id] || GUMAM.figuran, [kn, kc, kk] = EMOSI[emosi] || EMOSI.netral, rnd = acak(id + teks);
  const kata = String(teks).replace(/[()]/g, '').split(/\s+/).filter(Boolean).length || 2;
  return render(durasi, ac => {
    const out = ac.createGain(); out.gain.value = .5 * kk; out.connect(ac.destination);
    // pop
    const po = ac.createOscillator(), pg = ac.createGain(); po.frequency.setValueAtTime(700, 0); po.frequency.exponentialRampToValueAtTime(1400, .06); pg.gain.setValueAtTime(.25, 0); pg.gain.exponentialRampToValueAtTime(.001, .08); po.connect(pg).connect(ac.destination); po.start(0); po.stop(.09);
    if (p.jenis === 'kucing') {
      const n = Math.max(1, Math.min(3, Math.round(kata / 3)));
      for (let i = 0; i < n; i++) {
        const t0 = .1 + i * (durasi - .2) / n, d = Math.min(.55, (durasi - .2) / n - .05), o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
        o.type = 'sawtooth'; const f0 = p.f0 * kn * (.9 + rnd() * .2);
        o.frequency.setValueAtTime(f0 * .8, t0); o.frequency.linearRampToValueAtTime(f0 * 1.25, t0 + d * .35); o.frequency.linearRampToValueAtTime(f0 * .7, t0 + d);
        f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(900, t0); f.frequency.linearRampToValueAtTime(1800, t0 + d * .4); f.frequency.linearRampToValueAtTime(700, t0 + d);
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.7, t0 + .04); g.gain.setValueAtTime(.7, t0 + d * .7); g.gain.linearRampToValueAtTime(0, t0 + d);
        o.connect(f).connect(g).connect(out); o.start(t0); o.stop(t0 + d + .02);
      }
      return;
    }
    let t = .08; const akhir = durasi - .1;
    while (t < akhir) {
      const d = Math.min(akhir - t, (.09 + rnd() * .08) / ((p.cepat || 1) * kc));
      if (d < .04) break;
      const o = ac.createOscillator(), f1 = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(), g = ac.createGain();
      o.type = p.gel || 'sawtooth';
      const nada = p.f0 * kn * (.85 + rnd() * .35) * (emosi === 'kaget' ? 1 + (t / durasi) * .3 : 1);
      o.frequency.setValueAtTime(nada, t); o.frequency.linearRampToValueAtTime(nada * (.9 + rnd() * .25), t + d);
      if (p.getar) { const v = ac.createOscillator(), vg = ac.createGain(); v.frequency.value = 6; vg.gain.value = nada * .04; v.connect(vg).connect(o.frequency); v.start(t); v.stop(t + d); }
      const vokal = [[730, 1090], [270, 2290], [530, 1840], [570, 840], [300, 870]][Math.floor(rnd() * 5)];
      f1.type = f2.type = 'bandpass'; f1.Q.value = f2.Q.value = 6; f1.frequency.value = vokal[0]; f2.frequency.value = vokal[1];
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.9, t + .015); g.gain.setValueAtTime(.9, t + d * .7); g.gain.linearRampToValueAtTime(0, t + d);
      o.connect(f1).connect(g); o.connect(f2).connect(g); g.connect(out); o.start(t); o.stop(t + d + .01);
      t += d + (rnd() < .18 ? .08 : .015);
    }
  });
}

/* Efek suara */
export const SFX = ['boing', 'jreng', 'jangkrik', 'whoosh', 'ding', 'tada'];
export async function sfx(nama) {
  const dur = { boing: .6, jreng: 1.4, jangkrik: 2.2, whoosh: .45, ding: .8, tada: 1.3 }[nama] || .5;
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
