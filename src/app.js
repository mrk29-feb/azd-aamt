/* Antarmuka dashboard: menghubungkan skrip, gambar, pratinjau, editor, dan ekspor. */
(function () {
  const $ = id => document.getElementById(id);
  const G = KTT.gaya;
  let proyek = KTT.proyekBaru();
  Object.defineProperty(KTT, 'dataProduk', { get: () => proyek.produk, configurable: true });
  let skrip = KTT.parse('');
  let masalah = [];
  let slideAktif = null;     // indeks slide di editor
  let elemenEditor = [];

  /* ---------- skrip & validasi ---------- */
  function prosesSkrip() {
    KTT.ctaKomen = proyek.ctaKomen !== false;
    if ($('cekCtaKomen')) $('cekCtaKomen').checked = KTT.ctaKomen;
    skrip = KTT.parse(proyek.skrip);
    masalah = KTT.validasi(skrip).concat(cekProduk());
    tampilkanValidasi();
    tampilkanProduk();
    $('infoSkrip').textContent = skrip.slides.length ? `${skrip.slides.length} slide` : '';
    tampilkanCaption();
    renderGrid();
  }

  /* ---------- caption multiplatform ---------- */
  let tabCaption = 'ig', dataCaption = null;
  function tampilkanCaption() {
    if (!skrip || !skrip.slides.length) { $('teksCaption').value = ''; $('cekCaption').innerHTML = ''; $('infoCaption').textContent = ''; return; }
    dataCaption = KTT.buatCaption(skrip);
    const v = tabCaption === 'threads' ? dataCaption.threads.map((t, i) => `[${i + 1}/${dataCaption.threads.length}]\n${t}`).join('\n\n') : (dataCaption[tabCaption] || '');
    $('teksCaption').value = v;
    $('infoCaption').textContent = v ? `${v.length} karakter` : 'kosong';
    $('cekCaption').innerHTML = dataCaption.cek.map(c => `<li class="${c.tingkat === 'ok' ? 'info' : c.tingkat}"><span class="lv">${c.tingkat === 'ok' ? '&#10003;' : c.tingkat === 'peringatan' ? '?' : 'i'}</span><span>${escapeHtml(c.pesan)}</span></li>`).join('');
  }
  $('tabCaption').querySelectorAll('button').forEach(b => b.onclick = () => {
    tabCaption = b.dataset.k; $('tabCaption').querySelectorAll('button').forEach(x => x.classList.toggle('aktif', x === b)); tampilkanCaption();
  });
  $('btnSalinCaption').onclick = async () => {
    const t = tabCaption === 'threads' && dataCaption ? dataCaption.threads.join('\n\n') : $('teksCaption').value;
    try { await navigator.clipboard.writeText(t); $('btnSalinCaption').textContent = 'Tersalin'; } catch (e) { $('teksCaption').select(); document.execCommand('copy'); $('btnSalinCaption').textContent = 'Tersalin'; }
    setTimeout(() => { $('btnSalinCaption').textContent = 'Salin'; }, 1500);
  };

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
    KTT.cacheProduk = {};
    for (const [id, pr] of Object.entries(proyek.produk || {})) {
      if (pr.hasil) { try { KTT.cacheProduk[id] = await KTT.muatGambar(pr.hasil); } catch (e) { /* abaikan */ } }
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

  /* ---------- produk (opsional) ---------- */
  let produkAktif = null;   // ID slot yang menerima tempel/seret berikutnya

  function cekProduk() {
    const out = [];
    KTT.produkDipakai(skrip).forEach(id => {
      const pr = (proyek.produk || {})[id];
      if (!pr || !pr.hasil) out.push({ tingkat: 'peringatan', no: 0, pesan: `Foto produk "${id}" belum diunggah (panel Produk).` });
      else if (!pr.tautan) out.push({ tingkat: 'info', no: 0, pesan: `Tautan produk "${id}" belum diisi; tautan.txt tidak ikut di ZIP.` });
    });
    return out;
  }

  function tampilkanProduk() {
    const wadah = $('daftarProduk');
    const dipakai = KTT.produkDipakai(skrip);
    const semua = [...new Set(dipakai.concat(Object.keys(proyek.produk || {})))];
    wadah.innerHTML = '';
    if (!semua.length) {
      wadah.innerHTML = '<div class="ringkas" style="margin-top:8px">Skrip ini tidak memakai produk. Panel ini bisa diabaikan.<br>Slot produk muncul otomatis bila skrip memuat <code>PRODUK_AKTIF</code> atau <code>PRODUK:</code>.</div>';
      $('infoProduk').textContent = '';
      return;
    }
    if (dipakai.length && !$('panelProduk').open && dipakai.some(id => !(proyek.produk[id] && proyek.produk[id].hasil))) $('panelProduk').open = true;
    const lengkap = dipakai.filter(id => proyek.produk[id] && proyek.produk[id].hasil).length;
    $('infoProduk').textContent = dipakai.length ? `${lengkap}/${dipakai.length} foto` : '';
    semua.forEach(id => {
      const pr = proyek.produk[id] || {};
      const div = document.createElement('div');
      div.className = 'item-produk';
      div.innerHTML = `
        <div class="foto-produk${produkAktif === id ? ' aktif' : ''}" tabindex="0" title="Klik untuk memilih, seret file ke sini, atau klik lalu Ctrl+V">
          ${pr.hasil ? `<img src="${pr.hasil}" alt="">` : 'Klik, seret,<br>atau Ctrl+V<br>foto produk'}
        </div>
        <div>
          <b>${escapeHtml(id)}</b> ${dipakai.includes(id) ? '<span class="chip">dipakai skrip</span>' : '<span class="chip kurang">tidak dipakai skrip</span>'}
          <input type="text" class="nama" placeholder="Nama singkat, mis. Botol lipat 600 ml" value="${escapeHtml(pr.nama || '')}">
          <input type="text" class="tautan" placeholder="Tautan produk: affiliate atau lynk (untuk dibalas lewat DM)" value="${escapeHtml(pr.tautan || '')}">
          <select class="jenis" title="Menentukan label kecil di slide penutup">
            <option value="auto"${!pr.jenis || pr.jenis === 'auto' ? ' selected' : ''}>Jenis: otomatis dari tautan (${KTT.jenisProduk(id) === 'sendiri' ? 'produk sendiri' : 'affiliate'})</option>
            <option value="affiliate"${pr.jenis === 'affiliate' ? ' selected' : ''}>Affiliate (label "link affiliate")</option>
            <option value="sendiri"${pr.jenis === 'sendiri' ? ' selected' : ''}>Produk sendiri (tanpa label)</option>
          </select>
          <div class="baris-tombol">
            ${pr.asli ? '<button class="potong">Potong &amp; latar</button>' : ''}
            <button class="pilih">${pr.asli ? 'Ganti foto' : 'Pilih foto'}</button>
            ${(pr.asli || pr.nama || pr.tautan) ? '<button class="hapus" title="Hapus produk ini">Hapus</button>' : ''}
          </div>
        </div>`;
      const kotak = div.querySelector('.foto-produk');
      const pilihFile = () => { produkAktif = id; $('inProduk').click(); };
      kotak.onclick = pilihFile;
      kotak.onfocus = () => { produkAktif = id; document.querySelectorAll('.foto-produk').forEach(k => k.classList.toggle('aktif', k === kotak)); };
      kotak.addEventListener('paste', e => { const f = fileDariClipboard(e); if (f) { e.preventDefault(); e.stopPropagation(); fotoProduk(id, f); } });
      ['dragenter', 'dragover'].forEach(ev => kotak.addEventListener(ev, e => { e.preventDefault(); kotak.classList.add('aktif'); }));
      kotak.addEventListener('dragleave', () => kotak.classList.remove('aktif'));
      kotak.addEventListener('drop', e => { e.preventDefault(); const f = [...e.dataTransfer.files].find(x => x.type.startsWith('image/')); if (f) fotoProduk(id, f); });
      div.querySelector('.pilih').onclick = pilihFile;
      const tPotong = div.querySelector('.potong'); if (tPotong) tPotong.onclick = () => bukaPotong(id);
      const tHapus = div.querySelector('.hapus');
      if (tHapus) tHapus.onclick = () => {
        if (!confirm(`Hapus foto, nama, dan tautan produk "${id}"?`)) return;
        delete proyek.produk[id]; delete KTT.cacheProduk[id];
        simpan(); prosesSkrip();
      };
      const ubah = (kelas, kunci) => div.querySelector(kelas).addEventListener('change', e => {
        (proyek.produk[id] = proyek.produk[id] || {})[kunci] = e.target.value.trim();
        simpan(); masalah = KTT.validasi(skrip).concat(cekProduk()); tampilkanValidasi();
        if (kunci !== 'nama') { prosesSkrip(); }
      });
      ubah('.nama', 'nama'); ubah('.tautan', 'tautan'); ubah('.jenis', 'jenis');
      wadah.appendChild(div);
    });
  }

  function fileDariClipboard(e) {
    const item = [...((e.clipboardData && e.clipboardData.items) || [])].find(i => i.type.startsWith('image/'));
    return item ? item.getAsFile() : null;
  }

  async function fotoProduk(id, file) {
    try {
      // simpan versi asli yang sudah diperkecil agar proyek tidak terlalu besar
      const img = await KTT.muatGambar(await KTT.bacaFile(file));
      const s = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const pr = (proyek.produk[id] = proyek.produk[id] || {});
      pr.asli = c.toDataURL('image/jpeg', 0.92);
      pr.potong = null;
      if (pr.hapusPutih === undefined) pr.hapusPutih = true;
      const asli = await KTT.muatGambar(pr.asli);
      pr.hasil = KTT.prosesProduk(asli, null, pr.hapusPutih);
      KTT.cacheProduk[id] = await KTT.muatGambar(pr.hasil);
      simpan(); prosesSkrip();
      bukaPotong(id);
    } catch (e) { alert('Gagal memproses foto produk: ' + e.message); }
  }

  /* dialog potong */
  const kp = $('kanvasPotong'), ckp = kp.getContext('2d');
  let potong = null;   // { id, img, rect }
  async function bukaPotong(id) {
    const pr = proyek.produk[id];
    if (!pr || !pr.asli) return;
    const img = await KTT.muatGambar(pr.asli);
    potong = { id, img, rect: pr.potong ? { ...pr.potong } : null };
    kp.width = img.width; kp.height = img.height;
    $('cekHapusPutih').checked = pr.hapusPutih !== false;
    $('judulPotong').textContent = `Potong foto produk "${id}"`;
    gambarPotong(); pratinjauPotong();
    if (!$('dlgPotong').open) $('dlgPotong').showModal();
  }
  function gambarPotong() {
    const { img, rect } = potong;
    ckp.drawImage(img, 0, 0);
    if (rect) {
      ckp.save();
      ckp.fillStyle = 'rgba(20,10,15,0.5)';
      ckp.beginPath(); ckp.rect(0, 0, kp.width, kp.height); ckp.rect(rect.x, rect.y, rect.w, rect.h); ckp.fill('evenodd');
      ckp.strokeStyle = '#489496'; ckp.lineWidth = Math.max(3, kp.width / 250); ckp.setLineDash([12, 8]);
      ckp.strokeRect(rect.x, rect.y, rect.w, rect.h);
      ckp.restore();
    }
  }
  let timerPratinjau = null;
  function pratinjauPotong() {
    clearTimeout(timerPratinjau);
    timerPratinjau = setTimeout(async () => {
      const url = KTT.prosesProduk(potong.img, potong.rect, $('cekHapusPutih').checked);
      const im = await KTT.muatGambar(url);
      const c = $('pratinjauProduk'), g = c.getContext('2d');
      g.clearRect(0, 0, c.width, c.height);
      const s = Math.min(200 / im.width, 200 / im.height);
      g.drawImage(im, (c.width - im.width * s) / 2, (c.height - im.height * s) / 2, im.width * s, im.height * s);
      potong.url = url;
    }, 120);
  }
  const titikPotong = e => { const r = kp.getBoundingClientRect(); return { x: (e.clientX - r.left) * kp.width / r.width, y: (e.clientY - r.top) * kp.height / r.height }; };
  let tarikPotong = null;
  kp.addEventListener('pointerdown', e => { kp.setPointerCapture(e.pointerId); tarikPotong = titikPotong(e); });
  kp.addEventListener('pointermove', e => {
    if (!tarikPotong) return;
    const p = titikPotong(e), a = tarikPotong;
    const cl = (v, m) => Math.max(0, Math.min(m, v));
    const x0 = cl(Math.min(a.x, p.x), kp.width), y0 = cl(Math.min(a.y, p.y), kp.height);
    const x1 = cl(Math.max(a.x, p.x), kp.width), y1 = cl(Math.max(a.y, p.y), kp.height);
    potong.rect = { x: Math.round(x0), y: Math.round(y0), w: Math.round(x1 - x0), h: Math.round(y1 - y0) };
    requestAnimationFrame(gambarPotong);
  });
  kp.addEventListener('pointerup', () => {
    if (!tarikPotong) return;
    tarikPotong = null;
    if (potong.rect && (potong.rect.w < 10 || potong.rect.h < 10)) potong.rect = null;
    gambarPotong(); pratinjauPotong();
  });
  $('cekHapusPutih').onchange = () => pratinjauPotong();
  $('btnSeluruh').onclick = () => { potong.rect = null; gambarPotong(); pratinjauPotong(); };
  $('btnBatalPotong').onclick = () => $('dlgPotong').close();
  $('btnSimpanPotong').onclick = async () => {
    const pr = proyek.produk[potong.id];
    pr.potong = potong.rect; pr.hapusPutih = $('cekHapusPutih').checked;
    pr.hasil = KTT.prosesProduk(potong.img, pr.potong, pr.hapusPutih);
    KTT.cacheProduk[potong.id] = await KTT.muatGambar(pr.hasil);
    $('dlgPotong').close();
    simpan(); prosesSkrip();
  };
  $('inProduk').onchange = e => { const f = e.target.files[0]; if (f && produkAktif) fotoProduk(produkAktif, f); e.target.value = ''; };
  // Ctrl+V di mana saja (kecuali saat mengetik) masuk ke slot produk aktif atau slot pertama yang belum ada fotonya
  document.addEventListener('paste', e => {
    if (/^(TEXTAREA|INPUT)$/.test(document.activeElement && document.activeElement.tagName)) return;
    const f = fileDariClipboard(e); if (!f) return;
    const dipakai = KTT.produkDipakai(skrip);
    const id = produkAktif || dipakai.find(x => !(proyek.produk[x] && proyek.produk[x].hasil)) || dipakai[0];
    if (!id) return;
    e.preventDefault();
    $('panelProduk').open = true;
    fotoProduk(id, f);
  });

  /* ---------- pratinjau grid ---------- */
  // kunci tanda: "A" untuk panel 1, "A#2" untuk panel 2 di slide TATA=2
  const kunciTanda = (sl, p, alias) => (sl.tata === 2 && p && p.n >= 2) ? alias + '#2' : alias;
  function statusTanda(sl) {
    if (sl.mode !== 'adegan') return null;
    const pembicara = [];
    sl.panels.forEach(p => p.dialog.forEach(d => { const k = kunciTanda(sl, p, d.alias); if (!pembicara.includes(k)) pembicara.push(k); }));
    const t = (proyek.tanda[sl.n]) || {};
    const kurang = pembicara.filter(a => !(t[a] && t[a].wajah && t[a].mulut));
    return { pembicara, kurang };
  }

  function renderGrid() {
    const grid = $('gridSlide');
    grid.innerHTML = '';
    if (!skrip.slides.length) {
      grid.innerHTML = '<div class="kosong">Tempel skrip KOMIK v1 di kiri, atau klik <b>Contoh skrip</b>.<br>Lalu seret gambar adegan ke kotak "Gambar adegan".</div>';
      $('btnZip').disabled = true;
      $('btnReel').disabled = true;
      return;
    }
    $('btnZip').disabled = masalah.some(m => m.tingkat === 'error');
    $('btnReel').disabled = $('btnZip').disabled;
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
      const idsProduk = sl.mode === 'adegan' ? sl.panels.filter(p => p.produk && p.produk.id).map(p => p.produk.id) : [];
      if (idsProduk.some(id => !KTT.cacheProduk[id])) chip = '<span class="chip kurang">foto produk belum ada</span>';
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
    const daftarA = aliasSlide(sl);
    const kunci = sl.tata === 2 ? daftarA.map(a => a).concat(daftarA.map(a => a + '#2')) : daftarA;
    pilih.innerHTML = kunci.map(k => { const a = k.replace('#2', ''); return `<option value="${k}">${a} = ${KTT.katalog.pemeran[skrip.header.pemeran[a]].nama}${sl.tata === 2 ? (k.endsWith('#2') ? ' (panel 2)' : ' (panel 1)') : ''}</option>`; }).join('');
    if ([...pilih.options].some(o => o.value === sebelumnya)) pilih.value = sebelumnya;
    const st = statusTanda(sl);
    if (st && st.kurang.length) { pilih.value = st.kurang[0]; setMode('wajah'); }
    renderEditor();
    if (!$('editor').open) $('editor').showModal();
  }

  function setMode(m) { document.querySelectorAll('input[name=mode]').forEach(r => { r.checked = r.value === m; }); }
  function mode() { return document.querySelector('input[name=mode]:checked').value; }

  function kunciProduk(sl) {
    if (sl.tipe === 'cta' && sl.mode !== 'adegan') return skrip.header.produk && KTT.cacheProduk[skrip.header.produk] ? 'produk-cta' : null;
    if (sl.mode === 'adegan' && sl.panels.some(p => p.produk && p.produk.id)) return 'produk-0';
    return null;
  }

  function renderEditor(sementara) {
    const sl = skrip.slides[slideAktif];
    elemenEditor = KTT.renderSlide(ctxE, { slide: sl, skrip, proyek, overlay: true });
    const kp0 = kunciProduk(sl);
    $('alatProduk').hidden = !kp0;
    if (kp0) {
      const g = (proyek.geser[sl.n] || {})[kp0] || {};
      const v = Math.round((g.s || 1) * 100);
      if (document.activeElement !== $('ukuranProduk')) $('ukuranProduk').value = v;
      $('nilaiUkuran').textContent = v + '%';
    }
    if (sementara) {
      ctxE.save(); ctxE.strokeStyle = '#E8455A'; ctxE.lineWidth = 4;
      ctxE.strokeRect(sementara.x, sementara.y, sementara.w, sementara.h); ctxE.restore();
    }
    $('alatPanel').hidden = !(sl.mode === 'adegan' && sl.tata === 2);
    if (!$('alatPanel').hidden) {
      const ps = KTT.posisiPisah(sl, proyek);
      const v = Math.round(ps.y / G.H * 100);
      if (document.activeElement !== $('geserPisah')) $('geserPisah').value = v;
      $('nilaiPisah').textContent = `${v}%${ps.manual ? ' (manual)' : ps.otomatis ? ' (terdeteksi)' : ' (tengah)'}`;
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
        tarik = { jenis: 'geser', g, awal: p, dx0: g.dx || 0, dy0: g.dy || 0 };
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
  $('ukuranProduk').oninput = e => {
    const sl = skrip.slides[slideAktif];
    const k = kunciProduk(sl); if (!k) return;
    const g = ((proyek.geser[sl.n] = proyek.geser[sl.n] || {})[k] = proyek.geser[sl.n][k] || { dx: 0, dy: 0 });
    g.s = Number(e.target.value) / 100;
    requestAnimationFrame(() => renderEditor());
  };
  $('ukuranProduk').onchange = () => { simpan(); renderGrid(); };
  $('geserPisah').oninput = e => {
    const sl = skrip.slides[slideAktif]; if (!sl) return;
    (proyek.pisah = proyek.pisah || {})[sl.n] = Number(e.target.value) / 100;
    requestAnimationFrame(() => renderEditor());
  };
  $('geserPisah').onchange = () => { simpan(); renderGrid(); };
  $('btnPisahOtomatis').onclick = () => {
    const sl = skrip.slides[slideAktif]; if (!sl || !proyek.pisah) return;
    delete proyek.pisah[sl.n]; simpan(); renderEditor(); renderGrid();
  };
  $('cekCtaKomen').onchange = e => { proyek.ctaKomen = e.target.checked; simpan(); prosesSkrip(); };

  /* ---------- perintah pembuka untuk Gemini ---------- */
  $('btnSalinMulai').onclick = async () => {
    const tata = $('mulaiTata').value, ide = $('mulaiIde').value.trim(), produk = $('mulaiProduk').value.trim();
    const teks = [
      'Buat skrip KOMIK v1 baru untuk Kos Tanggal Tua.',
      ide ? `Ide: ${ide}` : 'Ide: bebas, pilih dari situasi tanggal tua yang relevan minggu ini.',
      `TATA PANEL: ${tata === 'campur' ? 'campur (pilih 2–3 slide cerita yang cocok jadi 2 panel bertumpuk; cover, slide produk, dan CTA tetap 1 panel)' : tata === '2' ? '2 panel bertumpuk di semua slide cerita (cover, slide produk, dan CTA tetap 1 panel)' : '1 panel per slide'}`,
      produk ? `Produk: ${produk}` : 'Produk: tanpa produk, kecuali ada yang sangat cocok dari produk_saya.',
      `CTA: tanpa nama platform, arahkan ke link di bio${$('mulaiKomen').checked ? ', sertakan KATA_KUNCI' : ', tanpa KATA_KUNCI'}.`,
      'Sertakan prompt gambar per slide sesuai tata panelnya.'
    ].join('\n');
    try { await navigator.clipboard.writeText(teks); $('infoMulai').textContent = 'Tersalin. Tempel di Gemini.'; }
    catch (e) { prompt('Salin teks ini:', teks); }
  };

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
    proyek = KTT.proyekBaru(); KTT.cacheGambar = {}; KTT.cacheProduk = {}; $('skrip').value = '';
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
    const tanpaFoto = KTT.produkDipakai(skrip).filter(id => !(proyek.produk[id] && proyek.produk[id].hasil));
    if (tanpaFoto.length && !confirm(`Foto produk ${tanpaFoto.join(', ')} belum diunggah; slide akan memuat kotak kosong. Tetap ekspor?`)) return;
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
    if (tersimpan) { proyek = Object.assign(KTT.proyekBaru(), tersimpan); proyek.produk = proyek.produk || {}; await muatCacheGambar(); }
    $('skrip').value = proyek.skrip;
    prosesSkrip();
    tampilkanGambar();
  })();

  // untuk pengujian otomatis

  /* ---------- Reel 9:16 ---------- */
  let modelReel = null, putar = false, tReel = 0, tAwal = 0, rafReel = null, batalReel = false, sedangEkspor = false;
  const kr = $('kanvasReel'), ckr = kr.getContext('2d');
  const fmt = v => v.toFixed(1).replace('.', ',');
  function gambarReel() {
    if (!modelReel) return;
    ckr.save(); ckr.setTransform(kr.width / KTT.reelGaya.W, 0, 0, kr.height / KTT.reelGaya.H, 0, 0);
    KTT.gambarFrameReel(ckr, modelReel, tReel);
    ckr.restore();
    $('waktuReel').textContent = `${fmt(tReel)} / ${fmt(modelReel.durasi)} dtk`;
    if (document.activeElement !== $('geserWaktu')) $('geserWaktu').value = Math.round(tReel / modelReel.durasi * 1000);
  }
  function hentikanReel() { putar = false; cancelAnimationFrame(rafReel); $('btnPutarReel').textContent = 'Putar'; }
  function jalanReel(ts) {
    if (!putar) return;
    tReel = (ts - tAwal) / 1000;
    if (tReel >= modelReel.durasi) { tReel = modelReel.durasi; gambarReel(); hentikanReel(); return; }
    gambarReel();
    rafReel = requestAnimationFrame(jalanReel);
  }
  async function bangunReel() {
    hentikanReel();
    $('catatanReel').textContent = 'Menyiapkan lapisan...';
    const cupl = $('modeReel').value === 'cuplikan';
    $('barisHookReel').hidden = !cupl; $('btnSampulReel').hidden = !cupl;
    if (cupl && !$('hookReel').value.trim()) $('hookReel').value = (KTT.saranHookReel ? KTT.saranHookReel(skrip, proyek) : 'Tunggu bagian akhirnya…');
    modelReel = await KTT.siapkanReel(skrip, proyek, Number($('kecepatanReel').value), { mode: $('modeReel').value, bagian: $('bagianReel').value, hookReel: $('hookReel').value.trim(), brief: KTT.briefReel ? KTT.briefReel(skrip, proyek) : null });
    const kurangTanda = skrip.slides.map(sl => ({ n: sl.n, st: statusTanda(sl) })).filter(x => x.st && x.st.kurang.length).map(x => x.n);
    const kurangGambar = skrip.slides.filter(sl => sl.mode === 'adegan' && !proyek.gambar[sl.gambar]).map(sl => sl.n);
    const info = [`Durasi ${fmt(modelReel.durasi)} detik, ${modelReel.slides.length} bagian.`];
    if ($('modeReel').value === 'cepat' && $('bagianReel').value === 'semua' && modelReel.durasi > 32) info.push('Lebih dari 30 detik: coba bagi jadi Part 1 dan Part 2.');
    if (cupl && KTT.cekHookReel) { const ch = KTT.cekHookReel(skrip, proyek, $('hookReel').value.trim()); if (ch) info.push(ch); }
    if (kurangGambar.length) info.push(`Slide ${kurangGambar.join(', ')} belum punya gambar.`);
    if (kurangTanda.length) info.push(`Slide ${kurangTanda.join(', ')} belum ditandai, kamera tidak bisa mengikuti wajah di slide itu.`);
    const cfg = await KTT.bisaEksporMp4();
    if (!cfg) info.push('Browser ini tidak mendukung pembuatan MP4 cepat; ekspor akan merekam waktu nyata (WebM). Chrome atau Edge terbaru di laptop disarankan.');
    $('catatanReel').textContent = info.join(' ');
    tReel = 0; gambarReel();
  }
  $('btnReel').onclick = async () => {
    if (masalah.some(m => m.tingkat === 'error')) return;
    if (KTT.briefReel && KTT.briefReel(skrip, proyek)) $('modeReel').value = 'cuplikan';
    $('dlgReel').showModal();
    await bangunReel();
  };
  $('btnPutarReel').onclick = () => {
    if (!modelReel) return;
    if (putar) { hentikanReel(); return; }
    if (tReel >= modelReel.durasi - 0.05) tReel = 0;
    putar = true; $('btnPutarReel').textContent = 'Jeda';
    tAwal = performance.now() - tReel * 1000;
    rafReel = requestAnimationFrame(jalanReel);
  };
  $('geserWaktu').oninput = e => { if (!modelReel) return; hentikanReel(); tReel = Number(e.target.value) / 1000 * modelReel.durasi; gambarReel(); };
  $('kecepatanReel').oninput = e => { $('nilaiKecepatan').textContent = Number(e.target.value).toFixed(2).replace('.', ',') + '×'; };
  $('kecepatanReel').onchange = () => bangunReel();
  $('modeReel').onchange = () => bangunReel();
  $('bagianReel').onchange = () => bangunReel();
  $('hookReel').onchange = () => bangunReel();
  $('btnSampulReel').onclick = () => {
    if (!modelReel) return;
    const c = document.createElement('canvas'); c.width = KTT.reelGaya.W; c.height = KTT.reelGaya.H;
    KTT.gambarFrameReel(c.getContext('2d'), modelReel, 0.9);
    c.toBlob(b => KTT.unduh(b, `${KTT.slug(skrip.header.judul)}_${KTT.tanggal()}_sampul-reels.png`), 'image/png');
  };
  $('btnTutupReel').onclick = () => { if (sedangEkspor) { batalReel = true; return; } hentikanReel(); $('dlgReel').close(); modelReel = null; };
  $('dlgReel').addEventListener('cancel', e => { if (sedangEkspor) { e.preventDefault(); batalReel = true; } else { hentikanReel(); modelReel = null; } });
  $('btnEksporReel').onclick = async () => {
    if (!modelReel || sedangEkspor) return;
    hentikanReel();
    sedangEkspor = true; batalReel = false;
    $('btnEksporReel').disabled = true; $('btnTutupReel').textContent = 'Batal';
    $('bilahReel').hidden = false; $('isiBilahReel').style.width = '0';
    try {
      const hasil = await KTT.eksporReel(modelReel, p => { $('isiBilahReel').style.width = Math.round(p * 100) + '%'; }, () => batalReel);
      if (hasil) {
        const bg = $('bagianReel').value === 'semua' ? '' : `_part${$('bagianReel').value}`;
        KTT.unduh(hasil.blob, `${KTT.slug(skrip.header.judul)}_${KTT.tanggal()}_reel${$('modeReel').value === 'cepat' ? '_cepat' : $('modeReel').value === 'cuplikan' ? '_cuplikan' : ''}${bg}.${hasil.ekstensi}`);
        $('catatanReel').textContent = `Selesai: video ${hasil.ekstensi.toUpperCase()} 1080×1920 diunduh (${(hasil.blob.size / 1048576).toFixed(1).replace('.', ',')} MB).`;
      } else {
        $('catatanReel').textContent = 'Ekspor dibatalkan.';
      }
    } catch (e) {
      $('catatanReel').textContent = 'Gagal membuat video: ' + e.message;
    }
    sedangEkspor = false;
    $('btnEksporReel').disabled = false; $('btnTutupReel').textContent = 'Tutup';
    $('bilahReel').hidden = true;
    tReel = 0; gambarReel();
  };

  KTT._app = { get modelReel() { return modelReel; }, get proyek() { return proyek; }, get skrip() { return skrip; }, imporFile, bukaEditor, prosesSkrip, fotoProduk, get masalah() { return masalah; } };
})();
