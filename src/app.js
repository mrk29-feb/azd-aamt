/* Antarmuka dashboard: menghubungkan skrip, gambar, pratinjau, editor, dan ekspor. */
(function () {
  const $ = id => document.getElementById(id);
  const G = KTT.gaya;
  let proyek = KTT.proyekBaru();
  let skrip = KTT.parse('');
  let masalah = [];
  let slideAktif = null;     // indeks slide di editor
  let elemenEditor = [];

  /* ---------- skrip & validasi ---------- */
  function prosesSkrip() {
    skrip = KTT.parse(proyek.skrip);
    masalah = KTT.validasi(skrip);
    tampilkanValidasi();
    $('infoSkrip').textContent = skrip.slides.length ? `${skrip.slides.length} slide` : '';
    renderGrid();
  }

  function tampilkanValidasi() {
    const ul = $('daftarValidasi');
    ul.innerHTML = '';
    const hit = { error: 0, peringatan: 0, info: 0 };
    masalah.forEach(m => {
      hit[m.tingkat]++;
      const li = document.createElement('li');
      li.className = m.tingkat;
      li.innerHTML = `<span class="lv">${m.tingkat === 'error' ? '!' : m.tingkat === 'peringatan' ? '?' : 'i'}</span><span>${m.no ? `<b>Baris ${m.no}.</b> ` : ''}${escapeHtml(m.pesan)}</span>`;
      if (m.no) li.onclick = () => lompatKeBaris(m.no);
      ul.appendChild(li);
    });
    if (!masalah.length && skrip.slides.length) ul.innerHTML = '<li class="info"><span class="lv">&#10003;</span><span>Skrip bersih, siap dirender.</span></li>';
    $('ringkasValidasi').textContent = `${hit.error} error · ${hit.peringatan} peringatan · ${hit.info} info`;
  }

  function lompatKeBaris(no) {
    const ta = $('skrip');
    const baris = ta.value.split('\n');
    let awal = 0;
    for (let i = 0; i < no - 1 && i < baris.length; i++) awal += baris[i].length + 1;
    ta.focus();
    ta.setSelectionRange(awal, awal + (baris[no - 1] || '').length);
    const tinggiBaris = parseFloat(getComputedStyle(ta).lineHeight) || 18;
    ta.scrollTop = Math.max(0, (no - 4) * tinggiBaris);
  }

  function escapeHtml(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  /* ---------- gambar adegan ---------- */
  async function muatCacheGambar() {
    KTT.cacheGambar = {};
    for (const [kode, g] of Object.entries(proyek.gambar)) {
      try { KTT.cacheGambar[kode] = await KTT.muatGambar(g.dataURL); } catch (e) { /* abaikan */ }
    }
  }

  function kodeKosong() {
    const dipakai = new Set(Object.keys(proyek.gambar));
    const dibutuhkan = skrip.slides.filter(s => s.mode === 'adegan' && s.gambar).map(s => s.gambar);
    const belum = dibutuhkan.find(k => !dipakai.has(k));
    if (belum) return belum;
    for (let i = 1; i < 100; i++) { const k = String(i).padStart(2, '0'); if (!dipakai.has(k)) return k; }
    return '99';
  }

  async function imporFile(files) {
    const daftar = Array.from(files).filter(f => f.type.startsWith('image/'));
    for (let i = 0; i < daftar.length; i++) {
      $('progres').textContent = `Memproses gambar ${i + 1}/${daftar.length}...`;
      try {
        const g = await KTT.imporAdegan(daftar[i]);
        const kode = g.kode && !proyek.gambar[g.kode] ? g.kode : kodeKosong();
        proyek.gambar[kode] = g;
        KTT.cacheGambar[kode] = await KTT.muatGambar(g.dataURL);
      } catch (e) { alert(`Gagal memproses ${daftar[i].name}: ${e.message}`); }
    }
    $('progres').textContent = '';
    simpan();
    tampilkanGambar();
    renderGrid();
  }

  function tampilkanGambar() {
    const wadah = $('daftarGambar');
    wadah.innerHTML = '';
    const kodeSlide = new Set(skrip.slides.filter(s => s.mode === 'adegan').map(s => s.gambar));
    const entri = Object.entries(proyek.gambar).sort((a, b) => a[0].localeCompare(b[0]));
    entri.forEach(([kode, g]) => {
      const div = document.createElement('div');
      div.className = 'item-gambar';
      const opsi = Array.from({ length: 20 }, (_, i) => String(i + 1).padStart(2, '0'))
        .map(k => `<option value="${k}" ${k === kode ? 'selected' : ''}>GAMBAR=${k}</option>`).join('');
      div.innerHTML = `<img src="${g.dataURL}" alt="">
        <div><select>${opsi}</select><div class="ringkas">${escapeHtml(g.nama)}${kodeSlide.has(kode) ? '' : ' · <i>tidak dipakai skrip</i>'}</div>
        ${g.peringatan.map(p => `<div class="pr">${escapeHtml(p)}</div>`).join('')}</div>
        <button title="Hapus">&times;</button>`;
      div.querySelector('select').onchange = e => {
        const baru = e.target.value;
        if (baru === kode) return;
        const lama = proyek.gambar[baru];
        proyek.gambar[baru] = g;
        if (lama) proyek.gambar[kode] = lama; else delete proyek.gambar[kode];
        const c = KTT.cacheGambar[baru]; KTT.cacheGambar[baru] = KTT.cacheGambar[kode]; if (c) KTT.cacheGambar[kode] = c; else delete KTT.cacheGambar[kode];
        simpan(); tampilkanGambar(); renderGrid();
      };
      div.querySelector('button').onclick = () => { delete proyek.gambar[kode]; delete KTT.cacheGambar[kode]; simpan(); tampilkanGambar(); renderGrid(); };
      wadah.appendChild(div);
    });
    const butuh = [...kodeSlide].filter(Boolean);
    const ada = butuh.filter(k => proyek.gambar[k]).length;
    $('infoGambar').textContent = butuh.length ? `${ada}/${butuh.length} terpasang` : '';
  }

  /* ---------- pratinjau grid ---------- */
  function statusTanda(sl) {
    if (sl.mode !== 'adegan') return null;
    const pembicara = [...new Set(KTT.semuaDialog(sl).map(d => d.alias))];
    const t = (proyek.tanda[sl.n]) || {};
    const kurang = pembicara.filter(a => !(t[a] && t[a].wajah && t[a].mulut));
    return { pembicara, kurang };
  }

  function renderGrid() {
    const grid = $('gridSlide');
    grid.innerHTML = '';
    if (!skrip.slides.length) {
      grid.innerHTML = '<div class="kosong">Tempel skrip KOMIK v1 di kiri, atau klik <b>Contoh skrip</b>.<br>Lalu seret gambar adegan dari Gemini ke kotak "Gambar adegan".</div>';
      $('btnZip').disabled = true;
      return;
    }
    $('btnZip').disabled = masalah.some(m => m.tingkat === 'error');
    skrip.slides.forEach((sl, i) => {
      const kartu = document.createElement('div');
      kartu.className = 'kartu-slide';
      const c = document.createElement('canvas');
      c.width = G.W; c.height = G.H;
      KTT.renderSlide(c.getContext('2d'), { slide: sl, skrip, proyek, overlay: false });
      c.onclick = () => bukaEditor(i);
      const st = statusTanda(sl);
      let chip = '';
      if (st && st.pembicara.length) chip = st.kurang.length ? `<span class="chip kurang">tandai: ${st.kurang.join(', ')}</span>` : '<span class="chip">wajah ditandai</span>';
      if (sl.mode === 'adegan' && !proyek.gambar[sl.gambar]) chip = `<span class="chip kurang">gambar ${sl.gambar} belum ada</span>`;
      const ket = document.createElement('div');
      ket.className = 'ket';
      ket.innerHTML = `<span><b>${sl.n}</b> · ${sl.tipe}${sl.beat ? ' · ' + sl.beat : ''}</span>${chip}`;
      kartu.append(c, ket);
      grid.appendChild(kartu);
    });
  }

  /* ---------- editor slide ---------- */
  const kanvas = $('kanvasEditor');
  const ctxE = kanvas.getContext('2d');

  function aliasSlide(sl) {
    const set = new Set();
    KTT.semuaDialog(sl).forEach(d => set.add(d.alias));
    sl.panels.forEach(p => { p.karakter.forEach(k => set.add(k.alias)); p.sfx.forEach(s => s.target && set.add(s.target)); });
    Object.keys(skrip.header.pemeran).forEach(a => set.add(a));
    return [...set].filter(a => skrip.header.pemeran[a]);
  }

  function bukaEditor(i) {
    slideAktif = i;
    const sl = skrip.slides[i];
    $('judulEditor').textContent = `Slide ${sl.n} · ${sl.tipe}${sl.mode === 'adegan' ? ' · GAMBAR=' + sl.gambar : ''}`;
    const pilih = $('pilihAlias');
    const sebelumnya = pilih.value;
    pilih.innerHTML = aliasSlide(sl).map(a => `<option value="${a}">${a} = ${KTT.katalog.pemeran[skrip.header.pemeran[a]].nama}</option>`).join('');
    if ([...pilih.options].some(o => o.value === sebelumnya)) pilih.value = sebelumnya;
    const st = statusTanda(sl);
    if (st && st.kurang.length) { pilih.value = st.kurang[0]; setMode('wajah'); }
    renderEditor();
    if (!$('editor').open) $('editor').showModal();
  }

  function setMode(m) { document.querySelectorAll('input[name=mode]').forEach(r => { r.checked = r.value === m; }); }
  function mode() { return document.querySelector('input[name=mode]:checked').value; }

  function renderEditor(sementara) {
    const sl = skrip.slides[slideAktif];
    elemenEditor = KTT.renderSlide(ctxE, { slide: sl, skrip, proyek, overlay: true });
    if (sementara) {
      ctxE.save(); ctxE.strokeStyle = '#E8455A'; ctxE.lineWidth = 4;
      ctxE.strokeRect(sementara.x, sementara.y, sementara.w, sementara.h); ctxE.restore();
    }
    const st = statusTanda(sl);
    $('statusTanda').textContent = !st ? 'Slide modular atau CTA: penandaan wajah tidak diperlukan.'
      : st.kurang.length ? `Belum lengkap (wajah + mulut): ${st.kurang.join(', ')}` : 'Semua pembicara sudah ditandai.';
  }

  function titikKanvas(e) {
    const r = kanvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (G.W / r.width), y: (e.clientY - r.top) * (G.H / r.height) };
  }

  let tarik = null;
  kanvas.addEventListener('pointerdown', e => {
    if (slideAktif === null) return;
    kanvas.setPointerCapture(e.pointerId);
    const p = titikKanvas(e);
    const sl = skrip.slides[slideAktif];
    const m = mode();
    if (m === 'geser') {
      const kena = elemenEditor.slice().reverse().find(el => p.x >= el.r.x && p.x <= el.r.x + el.r.w && p.y >= el.r.y && p.y <= el.r.y + el.r.h);
      if (kena) {
        const g = ((proyek.geser[sl.n] = proyek.geser[sl.n] || {})[kena.kunci] = proyek.geser[sl.n][kena.kunci] || { dx: 0, dy: 0 });
        tarik = { jenis: 'geser', g, awal: p, dx0: g.dx, dy0: g.dy };
      }
    } else if (m === 'wajah') {
      tarik = { jenis: 'wajah', awal: p };
    } else if (m === 'mulut') {
      const a = $('pilihAlias').value;
      const t = ((proyek.tanda[sl.n] = proyek.tanda[sl.n] || {})[a] = proyek.tanda[sl.n][a] || {});
      t.mulut = { x: Math.round(p.x), y: Math.round(p.y) };
      simpan(); renderEditor(); renderGrid();
    }
  });
  kanvas.addEventListener('pointermove', e => {
    if (!tarik) return;
    const p = titikKanvas(e);
    if (tarik.jenis === 'geser') {
      tarik.g.dx = Math.round(tarik.dx0 + p.x - tarik.awal.x);
      tarik.g.dy = Math.round(tarik.dy0 + p.y - tarik.awal.y);
      requestAnimationFrame(() => renderEditor());
    } else if (tarik.jenis === 'wajah') {
      const r = { x: Math.min(p.x, tarik.awal.x), y: Math.min(p.y, tarik.awal.y), w: Math.abs(p.x - tarik.awal.x), h: Math.abs(p.y - tarik.awal.y) };
      tarik.r = r;
      requestAnimationFrame(() => renderEditor(r));
    }
  });
  kanvas.addEventListener('pointerup', () => {
    if (!tarik) return;
    const sl = skrip.slides[slideAktif];
    if (tarik.jenis === 'wajah' && tarik.r && tarik.r.w > 20 && tarik.r.h > 20) {
      const a = $('pilihAlias').value;
      const t = ((proyek.tanda[sl.n] = proyek.tanda[sl.n] || {})[a] = proyek.tanda[sl.n][a] || {});
      t.wajah = { x: Math.round(tarik.r.x), y: Math.round(tarik.r.y), w: Math.round(tarik.r.w), h: Math.round(tarik.r.h) };
      setMode('mulut');
    }
    tarik = null;
    simpan(); renderEditor(); renderGrid();
  });

  $('btnHapusTanda').onclick = () => {
    const sl = skrip.slides[slideAktif];
    if (proyek.tanda[sl.n]) delete proyek.tanda[sl.n][$('pilihAlias').value];
    simpan(); renderEditor(); renderGrid();
  };
  $('btnResetGeser').onclick = () => { delete proyek.geser[skrip.slides[slideAktif].n]; simpan(); renderEditor(); renderGrid(); };
  $('btnPngSlide').onclick = async () => {
    const sl = skrip.slides[slideAktif];
    const b = await KTT.renderKeBlob(sl, skrip, proyek);
    KTT.unduh(b, `${KTT.slug(skrip.header.judul)}_slide${String(slideAktif + 1).padStart(2, '0')}.png`);
  };
  $('btnSebelum').onclick = () => { if (slideAktif > 0) bukaEditor(slideAktif - 1); };
  $('btnBerikut').onclick = () => { if (slideAktif < skrip.slides.length - 1) bukaEditor(slideAktif + 1); };
  $('btnTutup').onclick = () => { $('editor').close(); };
  $('editor').addEventListener('close', () => { slideAktif = null; renderGrid(); });
  $('pilihAlias').onchange = () => renderEditor();

  /* ---------- simpan, buka, ekspor ---------- */
  function simpan() { KTT.simpanOtomatis(proyek); }

  let timerSkrip = null;
  $('skrip').addEventListener('input', () => {
    proyek.skrip = $('skrip').value;
    clearTimeout(timerSkrip);
    timerSkrip = setTimeout(() => { prosesSkrip(); tampilkanGambar(); simpan(); }, 350);
  });

  $('btnContoh').onclick = () => {
    if (proyek.skrip.trim() && !confirm('Ganti skrip sekarang dengan skrip contoh?')) return;
    proyek.skrip = KTT.skripContoh; $('skrip').value = proyek.skrip;
    prosesSkrip(); tampilkanGambar(); simpan();
  };
  $('btnBaru').onclick = async () => {
    if (!confirm('Mulai proyek baru? Proyek sekarang akan diganti (simpan dulu bila perlu).')) return;
    proyek = KTT.proyekBaru(); KTT.cacheGambar = {}; $('skrip').value = '';
    prosesSkrip(); tampilkanGambar(); simpan();
  };
  $('btnSimpan').onclick = () => KTT.unduhProyek(proyek, skrip.header.judul);
  $('inBuka').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      proyek = await KTT.bukaProyek(f);
      $('skrip').value = proyek.skrip;
      await muatCacheGambar();
      prosesSkrip(); tampilkanGambar(); simpan();
    } catch (err) { alert('Gagal membuka proyek: ' + err.message); }
    e.target.value = '';
  };
  $('btnZip').onclick = async () => {
    if (masalah.some(m => m.tingkat === 'error')) { alert('Perbaiki error di daftar Validasi dulu.'); return; }
    const kurang = skrip.slides.filter(s => s.mode === 'adegan' && !proyek.gambar[s.gambar]).map(s => s.n);
    if (kurang.length && !confirm(`Slide ${kurang.join(', ')} belum punya gambar. Tetap ekspor?`)) return;
    const belumTanda = skrip.slides.map(sl => ({ n: sl.n, st: statusTanda(sl) })).filter(x => x.st && x.st.kurang.length).map(x => `${x.n} (${x.st.kurang.join(', ')})`);
    if (belumTanda.length && !confirm(`Pembicara belum ditandai di slide ${belumTanda.join('; ')}. Ekor balon hanya menebak posisi. Tetap ekspor?`)) return;
    $('btnZip').disabled = true;
    try { await KTT.eksporZip(skrip, proyek, (i, n) => { $('progres').textContent = `Merender slide ${i}/${n}...`; }); }
    catch (err) { alert('Ekspor gagal: ' + err.message); }
    $('progres').textContent = ''; $('btnZip').disabled = false;
  };
  if (KTT.bisaBagikan()) {
    $('btnBagikan').hidden = false;
    $('btnBagikan').onclick = async () => {
      try { await KTT.bagikan(skrip, proyek); } catch (err) { if (err.name !== 'AbortError') alert('Bagikan gagal: ' + err.message); }
    };
  }

  const zona = $('zonaDrop');
  zona.onclick = () => $('inGambar').click();
  $('inGambar').onchange = e => { imporFile(e.target.files); e.target.value = ''; };
  ['dragenter', 'dragover'].forEach(ev => zona.addEventListener(ev, e => { e.preventDefault(); zona.classList.add('aktif'); }));
  ['dragleave', 'drop'].forEach(ev => zona.addEventListener(ev, e => { e.preventDefault(); zona.classList.remove('aktif'); }));
  zona.addEventListener('drop', e => imporFile(e.dataTransfer.files));

  /* ---------- mulai ---------- */
  (async function mulai() {
    await Promise.all([document.fonts.load(`44px "Patrick Hand"`), document.fonts.load(`96px "Lilita One"`)]).catch(() => {});
    const tersimpan = await KTT.muatOtomatis();
    if (tersimpan) { proyek = Object.assign(KTT.proyekBaru(), tersimpan); await muatCacheGambar(); }
    $('skrip').value = proyek.skrip;
    prosesSkrip();
    tampilkanGambar();
  })();

  // untuk pengujian otomatis
  KTT._app = { get proyek() { return proyek; }, get skrip() { return skrip; }, imporFile, bukaEditor, prosesSkrip };
})();
