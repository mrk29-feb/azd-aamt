/* Parser KOMIK v1: mengubah teks skrip menjadi objek adegan.
   Toleran: huruf besar/kecil, kutip lengkung, pemisah | atau , */
window.KTT = window.KTT || {};

KTT.parse = function (teks) {
  const hasil = {
    header: { pemeran: {}, judul: '', katalog: '', musim: '', produk: '', caption: '', hashtag: '', seed: 0, captionIg: '', captionReels: '', threads: [], komentarPin: '', story: '' },
    slides: [],
    asetDiminta: [],
    baris: [],          // {no, isi, jenis} untuk pesan validator
    versiOk: false,
    masalahParse: []    // {no, pesan}
  };
  const norm = s => (s || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  const bersihKutip = s => (s || '').trim().replace(/^[“”"']+|[“”"']+$/g, '').trim();
  const pecahAtribut = s => {
    // "TIPE=cover | BEAT=hook" atau "emosi=kaget:2, aksi=lari"
    const out = {};
    (s || '').split(/[|,]/).forEach(bag => {
      const m = bag.match(/^\s*([A-Za-z_]+)\s*=\s*(.+?)\s*$/);
      if (m) out[m[1].toLowerCase()] = bersihKutip(m[2]);
    });
    return out;
  };

  // TATA=2 → satu gambar berisi dua panel bertumpuk; selain itu 1 panel
  const tataDari = a => (String(a.tata || '').replace(/\D/g, '') === '2' ? 2 : 1);

  const lines = (teks || '').replace(/\r/g, '').split('\n');
  let slide = null, panel = null, adaBarisIsi = false, sambung = null;

  const panelBaru = (n, attrs, no) => {
    panel = { n, attrs: attrs || {}, latar: null, latarEmosi: null, karakter: [], dialog: [], narasi: [], sfx: [], efek: [], prop: [], produk: null, baris: no };
    slide.panels.push(panel);
    return panel;
  };
  const pastikanPanel = no => panel || panelBaru(1, {}, no);

  lines.forEach((raw, i) => {
    const no = i + 1;
    const line = raw.trim();
    if (!line) return;
    adaBarisIsi = true;

    if (/^#\s*KOMIK\s+v1/i.test(line)) { hasil.versiOk = true; hasil.baris.push({ no, jenis: 'versi' }); return; }
    if (line.startsWith('//')) {
      const m = line.match(/ASET\s+DIMINTA\s*:\s*(.+)$/i);
      if (m) hasil.asetDiminta.push({ no, nama: m[1].trim(), slide: slide ? slide.n : null });
      return;
    }
    if (/^```/.test(line) || /^---+$/.test(line)) return;

    // [SLIDE n] ... / [PANEL n] ...
    let m = line.match(/^\[\s*SLIDE\s+(\d+)\s*\]\s*(.*)$/i);
    if (m) {
      sambung = null;
      const attrs = pecahAtribut(m[2]);
      slide = {
        n: parseInt(m[1], 10), no,
        tipe: norm(attrs.tipe || 'cerita'),
        mode: norm(attrs.mode || 'modular'),
        gambar: attrs.gambar ? String(attrs.gambar).replace(/\D/g, '').padStart(2, '0') : '',
        beat: norm(attrs.beat || ''),
        shot: norm(attrs.shot || ''),
        layout: norm(attrs.layout || ''),
        tata: tataDari(attrs),
        atributLain: attrs,
        panels: [], judulSlide: '', cta: '', kataKunci: ''
      };
      hasil.slides.push(slide);
      panel = null;
      return;
    }
    // atribut slide yang ditulis di baris tersendiri setelah [SLIDE n]
    // (mis. "MODE=adegan | GAMBAR=01 | TIPE=cover | BEAT=hook")
    if (slide && /^(MODE|GAMBAR|TIPE|BEAT|SHOT|LAYOUT|TATA)\s*=/i.test(line)) {
      const a = pecahAtribut(line);
      if (a.tipe) slide.tipe = norm(a.tipe);
      if (a.mode) slide.mode = norm(a.mode);
      if (a.gambar) slide.gambar = String(a.gambar).replace(/\D/g, '').padStart(2, '0');
      if (a.beat) slide.beat = norm(a.beat);
      if (a.shot) slide.shot = norm(a.shot);
      if (a.layout) slide.layout = norm(a.layout);
      if (a.tata) slide.tata = tataDari(a);
      Object.assign(slide.atributLain, a);
      return;
    }
    m = line.match(/^\[\s*PANEL\s+(\d+)\s*\]\s*(.*)$/i);
    if (m) {
      if (!slide) { hasil.masalahParse.push({ no, pesan: '[PANEL] muncul sebelum [SLIDE].' }); return; }
      const attrs = pecahAtribut(m[2]);
      panelBaru(parseInt(m[1], 10), { shot: norm(attrs.shot || '') }, no);
      return;
    }

    // Dialog: A (bicara): "teks"
    m = line.match(/^([A-Z])\s*\(\s*([^)]+?)\s*\)\s*:\s*(.+)$/);
    if (m && slide) {
      const p = pastikanPanel(no);
      p.dialog.push({ no, alias: m[1], jenis: norm(m[2]), teks: bersihKutip(m[3]) });
      return;
    }
    // Penempatan karakter: A: emosi=kaget:2, aksi=lari
    m = line.match(/^([A-Z])\s*:\s*(.+)$/);
    if (m && slide && /=/.test(m[2])) {
      const p = pastikanPanel(no);
      const a = pecahAtribut(m[2]);
      const k = { no, alias: m[1], emosi: '', intensitas: 2, aksi: norm(a.aksi || ''), pose: norm(a.pose || ''), ekspresi: '', posisi: norm(a.posisi || ''), hadap: norm(a.hadap || '') };
      const emo = a.ekspresi || a.emosi || '';
      if (emo) {
        const [e, lvl] = emo.split(':');
        k.emosi = norm(e);
        if (lvl) k.intensitas = parseInt(lvl, 10) || 2;
        k.eksplisit = !!a.ekspresi;
      }
      p.karakter.push(k);
      return;
    }

    // KUNCI: nilai
    m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(.*)$/);
    if (m) {
      const kunci = m[1].toUpperCase();
      const nilai = m[2].trim();
      if (!slide) {
        sambung = null;
        const panjang = { CAPTION: 'caption', CAPTION_IG: 'captionIg', CAPTION_REELS: 'captionReels', KOMENTAR_PIN: 'komentarPin', STORY: 'story' };
        if (panjang[kunci]) { hasil.header[panjang[kunci]] = bersihKutip(nilai); sambung = { k: panjang[kunci] }; return; }
        const mt = kunci.match(/^THREADS?_?(\d*)$/);
        if (mt) { const i = hasil.header.threads.length; hasil.header.threads.push(bersihKutip(nilai)); sambung = { k: 'threads', i }; return; }
        switch (kunci) {
          case 'KATALOG': hasil.header.katalog = norm(nilai); break;
          case 'BRIEF': { const mb = nilai.match(/^\s*([^|]+?)\s*(?:\|\s*EP\s*:?\s*(\S+))?\s*$/i); hasil.header.brief = mb ? { id: mb[1].trim().toUpperCase().replace(/-R\d+$/, ''), idPenuh: mb[1].trim().toUpperCase(), ep: String(mb[2] || '').replace(/\D/g, '') } : null; break; }
          case 'JUDUL': hasil.header.judul = bersihKutip(nilai); break;
          case 'MUSIM': hasil.header.musim = norm(nilai); break;
          case 'PRODUK_AKTIF': hasil.header.produk = norm(nilai); break;
          case 'CAPTION': hasil.header.caption = bersihKutip(nilai); break;
          case 'HASHTAG': hasil.header.hashtag = nilai; break;
          case 'SEED': hasil.header.seed = parseInt(nilai, 10) || 0; break;
          case 'PEMERAN':
            nilai.split(/[|,]/).forEach(b => {
              const mm = b.match(/^\s*([A-Za-z])\s*=\s*([A-Za-z_\- ]+?)\s*$/);
              if (mm) hasil.header.pemeran[mm[1].toUpperCase()] = norm(mm[2]);
              else if (b.trim()) hasil.masalahParse.push({ no, pesan: `PEMERAN "${b.trim()}" tidak memakai format A=id.` });
            });
            break;
          default: hasil.masalahParse.push({ no, pesan: `Kunci header "${kunci}" tidak dikenal.`, ringan: true });
        }
        return;
      }
      const p = pastikanPanel(no);
      const [isi, ...sisa] = nilai.split('|');
      const attrs = pecahAtribut(sisa.join('|'));
      switch (kunci) {
        case 'LATAR': p.latar = { no, id: norm(isi), waktu: norm(attrs.waktu || ''), cuaca: norm(attrs.cuaca || ''), dekor: norm(attrs.dekor || '') }; break;
        case 'LATAR_EMOSI': p.latarEmosi = { no, id: norm(isi) }; break;
        case 'NARASI': p.narasi.push({ no, teks: bersihKutip(nilai) }); break;
        case 'JUDUL_SLIDE': slide.judulSlide = bersihKutip(nilai); slide.judulNo = no; break;
        case 'HOOK': { const ms = sisa.join('|').match(/sub\s*=\s*(.+)$/i); slide.hook = { teks: bersihKutip(isi), sub: ms ? bersihKutip(ms[1]) : '' }; slide.hookNo = no; break; }
        case 'SFX': {
          const mm = nilai.match(/^(.*?)(?:@\s*([A-Za-z_]+))?\s*$/);
          p.sfx.push({ no, teks: bersihKutip(mm[1]), target: mm[2] || '' });
          break;
        }
        case 'EFEK':
          nilai.split(',').forEach(e => { const [id, t] = e.split('@'); if (id.trim()) p.efek.push({ no, id: norm(id), target: (t || '').trim() }); });
          break;
        case 'PROP':
          nilai.split(',').forEach(e => { const [id, t] = e.split('@'); if (id.trim()) p.prop.push({ no, id: norm(id), target: (t || '').trim() }); });
          break;
        case 'PRODUK': p.produk = { no, id: norm(isi), wadah: norm(attrs.wadah || ''), dipegang: (attrs.dipegang || '').toUpperCase(), fokus: norm(attrs.fokus || ''), teks: attrs.teks || '' }; break;
        case 'CTA': slide.cta = bersihKutip(isi); slide.kataKunci = (attrs.kata_kunci || '').toUpperCase().trim(); slide.ctaNo = no; break;
        default: hasil.masalahParse.push({ no, pesan: `Baris "${kunci}:" tidak dikenal di dalam slide.` });
      }
      return;
    }
    if (!slide && sambung) {
      // lanjutan teks panjang di header (caption beberapa baris)
      if (sambung.k === 'threads') hasil.header.threads[sambung.i] += '\n' + bersihKutip(line);
      else hasil.header[sambung.k] += '\n' + bersihKutip(line);
      return;
    }
    hasil.masalahParse.push({ no, pesan: `Baris tidak dikenali: "${line.slice(0, 50)}"` });
  });

  hasil.kosong = !adaBarisIsi;
  return hasil;
};
