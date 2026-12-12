/* Antarmuka Pabrik Lembar. */
(function () {
  const L = KTT.L;
  const $ = id => document.getElementById(id);
  let paket = L.paketBaru();
  let semua = [], ringkas = null, terbuka = -1, halBesar = 0;

  const status = t => { $('status').textContent = t || ''; };
  const simpan = () => L.simpanKv('paket', paket).catch(() => {});

  /* ---------- isian paket ---------- */
  const isiTokoh = () => KTT.pustakaLembar.filter(e => e.jenis === 'tokoh');
  function isiForm() {
    $('judulId').value = paket.judul.id || ''; $('judulEn').value = paket.judul.en || '';
    $('subId').value = (paket.subjudul && paket.subjudul.id) || ''; $('subEn').value = (paket.subjudul && paket.subjudul.en) || '';
    $('profil').value = paket.profil || 'lfl'; $('lini').value = paket.lini; $('bahasa').value = paket.bahasa === 'en' && paket.kosakata ? 'en_kosakata' : paket.bahasa; $('kertas').value = paket.kertas;
    $('usia').value = paket.usia || ''; $('bingkai').value = paket.bingkai; $('kataKunci').value = paket.kataKunci || '';
    $('cekGratis').checked = !!paket.gratis; const lj = paket.lanjutan || {}; $('lanjutJudul').value = lj.judul ? lj.judul.id : ''; $('lanjutKk').value = lj.kataKunci || '';
    document.querySelectorAll('.baris-gratis').forEach(e => { e.hidden = !paket.gratis; });
    $('tokohCover').innerHTML = '<option value="">(otomatis)</option>' + isiTokoh().map(e => `<option value="${e.id}">${e.id}</option>`).join('');
    $('tokohCover').value = paket.tokohCover || '';
    $('seed').value = paket.seed;
    $('palet').innerHTML = Object.entries(L.paletSiap).map(([k, p]) => `<option value="${k}">${p.nama}</option>`).join('') + '<option value="bebas">Warna bebas…</option>';
    const pl = paket.palet || { id: 'krem' };
    $('palet').value = pl.id; if (pl.warna) $('warnaBebas').value = pl.warna;
    $('warnaBebas').disabled = pl.id !== 'bebas';
    contohPalet();
  }
  function contohPalet() {
    const p = L.ambilPalet(paket);
    $('contohPalet').innerHTML = ['latar', 'aksen', 'kuning', 'sorot1', 'sorot2', 'sorot3'].map(k => `<span title="${k}" style="width:26px;height:26px;border-radius:7px;border:1.5px solid #3A222E;background:${p[k]}"></span>`).join('') + `<span class="ringkas" style="align-self:center">${p.nama}</span>`;
  }
  function bacaForm() {
    paket.judul = { id: $('judulId').value.trim(), en: $('judulEn').value.trim() || $('judulId').value.trim() };
    const si = $('subId').value.trim(), se = $('subEn').value.trim();
    paket.subjudul = si || se ? { id: si || se, en: se || si } : null;
    const bahasaLama = paket.bahasa;
    paket.profil = $('profil').value; paket.lini = $('lini').value; paket.kosakata = $('bahasa').value === 'en_kosakata'; paket.bahasa = paket.kosakata ? 'en' : $('bahasa').value;
    if (bahasaLama !== paket.bahasa) { paket.kertas = paket.bahasa === 'en' ? 'letter' : 'a4'; $('kertas').value = paket.kertas; }
    else paket.kertas = $('kertas').value;
    paket.usia = $('usia').value.trim(); paket.bingkai = $('bingkai').value;
    paket.kataKunci = $('kataKunci').value.trim().toUpperCase(); paket.tokohCover = $('tokohCover').value;
    paket.gratis = $('cekGratis').checked;
    if (paket.gratis) { const lj = paket.lanjutan || {}, jd = $('lanjutJudul').value.trim(); paket.lanjutan = { judul: jd ? { id: jd, en: lj.judul && lj.judul.id === jd ? lj.judul.en : jd } : null, kataKunci: $('lanjutKk').value.trim().toUpperCase() }; }
    document.querySelectorAll('.baris-gratis').forEach(e => { e.hidden = !paket.gratis; });
    paket.seed = Number($('seed').value) || 1;
    paket.palet = $('palet').value === 'bebas' ? { id: 'bebas', warna: $('warnaBebas').value } : { id: $('palet').value };
    $('warnaBebas').disabled = $('palet').value !== 'bebas';
    contohPalet();
  }
  $('cekGratis').addEventListener('change', () => { bacaForm(); jadwalRender(); });
  ['judulId', 'judulEn', 'subId', 'subEn', 'usia', 'kataKunci', 'seed', 'lanjutJudul', 'lanjutKk'].forEach(id => $(id).addEventListener('input', () => { bacaForm(); jadwalRender(); }));
  ['profil', 'lini', 'bahasa', 'kertas', 'bingkai', 'tokohCover', 'palet'].forEach(id => $(id).addEventListener('change', () => { bacaForm(); jadwalRender(); }));
  $('warnaBebas').addEventListener('input', () => { bacaForm(); jadwalRender(); });
  $('btnAcak').onclick = () => { paket.seed = L.seedBaru(); $('seed').value = paket.seed; jadwalRender(); };

  /* ---------- daftar halaman ---------- */
  $('pilihMesin').innerHTML = Object.entries(L.mesin).map(([k, m]) => `<option value="${k}">${m.nama.id}</option>`).join('');
  $('btnTambah').onclick = () => { paket.halaman.push({ mesin: $('pilihMesin').value, opsi: {} }); terbuka = paket.halaman.length - 1; tampilkanDaftar(); jadwalRender(); };

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function tampilkanDaftar() {
    const ul = $('daftarHal'); ul.innerHTML = '';
    $('jumlahHal').textContent = `${paket.halaman.length} halaman isi`;
    paket.halaman.forEach((hal, i) => {
      const m = L.mesin[hal.mesin]; if (!m) return;
      const opsi = Object.assign({}, m.opsiBawaan || {}, hal.opsi || {});
      const li = document.createElement('li');
      li.innerHTML = `<div class="baris"><span class="nm"><b>${i + 1}. ${esc(m.nama.id)}</b> <span class="ringkas">${esc(m.ringkas ? m.ringkas(opsi) : '')}</span></span>
        <button data-a="atur" title="Atur">${terbuka === i ? 'Tutup' : 'Atur'}</button><button data-a="naik" title="Naik">▲</button><button data-a="turun" title="Turun">▼</button>
        <button data-a="salin" title="Gandakan">⧉</button><button data-a="hapus" title="Hapus">✕</button></div>`;
      li.querySelector('.baris').onclick = e => {
        const a = e.target.dataset.a; if (!a) return;
        if (a === 'atur') terbuka = terbuka === i ? -1 : i;
        if (a === 'naik' && i > 0) { [paket.halaman[i - 1], paket.halaman[i]] = [paket.halaman[i], paket.halaman[i - 1]]; terbuka = -1; }
        if (a === 'turun' && i < paket.halaman.length - 1) { [paket.halaman[i + 1], paket.halaman[i]] = [paket.halaman[i], paket.halaman[i + 1]]; terbuka = -1; }
        if (a === 'salin') { const b = JSON.parse(JSON.stringify(hal)); b.seedTambah = (b.seedTambah || 0) + 1; paket.halaman.splice(i + 1, 0, b); terbuka = -1; }
        if (a === 'hapus') { paket.halaman.splice(i, 1); terbuka = -1; }
        tampilkanDaftar(); jadwalRender();
      };
      if (terbuka === i) li.appendChild(formOpsi(hal, m, opsi));
      ul.appendChild(li);
    });
  }

  function formOpsi(hal, m, opsi) {
    const f = document.createElement('div'); f.className = 'opsi';
    const ubah = (kunci, nilai) => { hal.opsi = hal.opsi || {}; hal.opsi[kunci] = nilai; jadwalRender(); tampilkanRingkasSaja(); };
    (m.opsiUI || []).forEach(u => {
      const lab = document.createElement('label');
      if (u.jenis === 'teks-panjang') lab.className = 'penuh';
      if (u.jenis === 'centang') lab.className = 'centang';
      let el;
      if (u.jenis === 'pilih') { el = document.createElement('select'); el.innerHTML = u.pilihan.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join(''); el.value = String(opsi[u.kunci]); el.onchange = () => ubah(u.kunci, el.value); }
      else if (u.jenis === 'tema') { el = document.createElement('select'); el.innerHTML = (u.boleh_kosong ? '<option value="">(tidak ada)</option>' : '') + L.tema.map(t => `<option value="${t.id}">${esc(t.nama.id)}</option>`).join(''); el.value = opsi[u.kunci] || ''; el.onchange = () => ubah(u.kunci, el.value); }
      else if (u.jenis === 'cerita') { el = document.createElement('select'); el.innerHTML = '<option value="">(acak)</option>' + (m.cerita || []).map((c, i) => `<option value="${i}">${esc(c.judul.id)}</option>`).join(''); el.value = opsi.cerita === undefined || opsi.cerita === '' ? '' : String(opsi.cerita); el.onchange = () => ubah('cerita', el.value === '' ? undefined : Number(el.value)); }
      else if (u.jenis === 'angka') { el = document.createElement('input'); el.type = 'number'; el.value = opsi[u.kunci] === undefined ? '' : opsi[u.kunci]; el.oninput = () => ubah(u.kunci, el.value === '' ? '' : Number(el.value)); }
      else if (u.jenis === 'centang') { el = document.createElement('input'); el.type = 'checkbox'; el.checked = !!opsi[u.kunci]; el.onchange = () => ubah(u.kunci, el.checked); }
      else if (u.jenis === 'teks-panjang') { el = document.createElement('textarea'); el.rows = 4; el.value = opsi[u.kunci] || ''; el.oninput = () => ubah(u.kunci, el.value); }
      else { el = document.createElement('input'); const v = opsi[u.kunci]; el.value = v && typeof v === 'object' ? (paket.bahasa === 'en' ? v.en : v.id) || '' : v || ''; el.oninput = () => ubah(u.kunci, el.value); }
      if (u.jenis === 'centang') { lab.appendChild(el); lab.appendChild(document.createTextNode(u.label)); }
      else { lab.appendChild(document.createTextNode(u.label)); lab.appendChild(el); }
      f.appendChild(lab);
    });
    // judul, instruksi, tokoh
    const tambahIsian = (label, nilai, cb, penuh) => { const lab = document.createElement('label'); if (penuh) lab.className = 'penuh'; lab.appendChild(document.createTextNode(label)); const el = document.createElement('input'); el.value = nilai || ''; el.oninput = () => cb(el.value); lab.appendChild(el); f.appendChild(lab); };
    tambahIsian('Judul halaman (kosong = otomatis)', hal.judul ? hal.judul.id : '', v => { hal.judul = v ? { id: v, en: v } : undefined; jadwalRender(); }, true);
    tambahIsian('Instruksi di balon (kosong = otomatis)', hal.instruksi ? hal.instruksi.id : '', v => { hal.instruksi = v ? { id: v, en: v } : undefined; jadwalRender(); }, true);
    const lab = document.createElement('label'); lab.appendChild(document.createTextNode('Tokoh di kepala lembar'));
    const sel = document.createElement('select'); sel.innerHTML = '<option value="">(otomatis)</option>' + isiTokoh().map(e => `<option value="${e.id}">${e.id}</option>`).join('');
    sel.value = hal.tokoh || ''; sel.onchange = () => { hal.tokoh = sel.value || undefined; jadwalRender(); };
    lab.appendChild(sel); f.appendChild(lab);
    const b = document.createElement('button'); b.textContent = 'Acak ulang halaman ini'; b.type = 'button';
    b.onclick = () => { hal.seedTambah = (hal.seedTambah || 0) + 1; jadwalRender(); };
    const lb = document.createElement('label'); lb.appendChild(document.createTextNode(' ')); lb.appendChild(b); f.appendChild(lb);
    return f;
  }
  function tampilkanRingkasSaja() {
    [...$('daftarHal').children].forEach((li, i) => {
      const hal = paket.halaman[i], m = L.mesin[hal.mesin]; const opsi = Object.assign({}, m.opsiBawaan || {}, hal.opsi || {});
      const r = li.querySelector('.nm .ringkas'); if (r) r.textContent = m.ringkas ? m.ringkas(opsi) : '';
    });
  }

  /* ---------- pratinjau ---------- */
  let timer = null;
  function jadwalRender() { clearTimeout(timer); timer = setTimeout(render, 250); simpanTunda(); }
  let timerSimpan = null;
  function simpanTunda() { clearTimeout(timerSimpan); timerSimpan = setTimeout(simpan, 600); }

  function render() {
    try {
      semua = L.susun(paket); ringkas = L.ringkasan(paket, semua);
    } catch (e) { status('Gagal menyusun: ' + e.message); console.error(e); return; }
    const grid = $('gridHal'); grid.innerHTML = '';
    semua.forEach((x, i) => {
      const d = document.createElement('div'); d.className = 'kartu-hal';
      const c = L.renderHalaman(paket, semua, i, 0.95, ringkas);
      d.appendChild(c);
      const lbl = document.createElement('div'); lbl.className = 'lbl';
      lbl.textContent = `${i + 1} · ${x.jenis === 'cover' ? 'Cover' : x.jenis === 'petunjuk' ? 'Petunjuk' : x.jenis === 'kunci' ? 'Kunci jawaban' : x.jenis === 'lisensi' ? 'Lisensi' : x.jenis === 'ajakan' ? 'Ajakan' : L.mesin[x.hal.mesin].nama.id}`;
      d.appendChild(lbl);
      d.onclick = () => bukaBesar(i);
      grid.appendChild(d);
    });
    $('btnBerkas').hidden = !(paket.berkasTambahan && paket.berkasTambahan.length);
    $('btnPngPaket').hidden = !L.adaPng(paket);
    status(`${semua.length} halaman · ${L.kertas[paket.kertas].nama} · ${{ id: 'Indonesia', en: paket.kosakata ? 'English + kosakata Indonesia' : 'English', dwi: 'Dwibahasa' }[paket.bahasa]}`);
  }

  function gambarBesar() {
    const c = L.renderHalaman(paket, semua, halBesar, 3.2, ringkas, { kunci: $('cekKunci').checked });
    const k = $('kanvasBesar'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0);
  }
  function bukaBesar(i) { halBesar = i; gambarBesar(); if (!$('dlgBesar').open) $('dlgBesar').showModal(); }
  $('btnSebelum').onclick = () => { if (halBesar > 0) bukaBesar(halBesar - 1); };
  $('btnBerikut').onclick = () => { if (halBesar < semua.length - 1) bukaBesar(halBesar + 1); };
  $('cekKunci').onchange = gambarBesar;
  $('btnTutupBesar').onclick = () => $('dlgBesar').close();
  $('btnPngHal').onclick = () => { const c = L.renderHalaman(paket, semua, halBesar, 300 / 25.4, ringkas, { kunci: $('cekKunci').checked }); c.toBlob(b => KTT.unduh(b, `${KTT.slug(paket.judul.id)}_hal${halBesar + 1}.png`)); };

  /* ---------- resep ---------- */
  $('pilihResep').innerHTML = Object.entries(L.resep).map(([k, r]) => `<option value="${k}">${esc(r.nama)}</option>`).join('');
  $('btnResep').onclick = () => {
    if (paket.halaman.length && !confirm('Ganti paket sekarang dengan resep ini? Simpan resep dulu bila ingin menyimpan yang sekarang.')) return;
    paket = L.terapkanResep($('pilihResep').value, paket.bahasa);
    terbuka = -1; isiForm(); tampilkanDaftar(); jadwalRender();
  };
  $('btnSimpanResep').onclick = () => KTT.unduh(new Blob([JSON.stringify(paket, null, 1)], { type: 'application/json' }), `${KTT.slug(paket.judul.id)}.lembar.json`);
  $('inResep').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try { paket = Object.assign(L.paketBaru(), JSON.parse(await f.text())); terbuka = -1; isiForm(); tampilkanDaftar(); jadwalRender(); }
    catch (err) { alert('File resep tidak bisa dibaca: ' + err.message); }
  };

  /* ---------- ekspor ---------- */
  async function unduhPdf(sampel) {
    const tombol = sampel ? $('btnSampel') : $('btnPdf');
    tombol.disabled = true;
    try {
      const lisensiUntuk = sampel ? '' : $('lisensi').value.trim();
      const blob = await L.buatPdf(paket, { sampel, lisensiUntuk }, p => status(`Membuat PDF ${Math.round(p * 100)}%`));
      const bhs = paket.bahasa === 'en' ? (paket.kosakata ? 'EN-kosakata' : 'EN') : paket.bahasa === 'dwi' ? 'ID-EN' : 'ID';
      const dasar = `${KTT.slug(paket.judul.id)}_${bhs}_${L.kertas[paket.kertas].nama.replace(/\s/g, '')}${lisensiUntuk ? '_' + KTT.slug(lisensiUntuk) : ''}`;
      KTT.unduh(blob, `${dasar}${sampel ? '_SAMPEL' : ''}.pdf`);
      if (!sampel && $('cekHemat').checked && (paket.palet || {}).id !== 'hemat') {
        const salinan = Object.assign({}, paket, { palet: { id: 'hemat' } });
        const b2 = await L.buatPdf(salinan, { lisensiUntuk }, p => status(`Versi hemat tinta ${Math.round(p * 100)}%`));
        await new Promise(r => setTimeout(r, 600));
        KTT.unduh(b2, `${dasar}_HEMAT-TINTA.pdf`);
        L.terapkanPalet(paket);
      }
      if (!sampel && $('cekDuaKertas').checked) {
        const lain = paket.kertas === 'a4' ? 'letter' : 'a4';
        const salinan = Object.assign({}, paket, { kertas: lain });
        const b3 = await L.buatPdf(salinan, { lisensiUntuk }, p => status(`Versi ${L.kertas[lain].nama} ${Math.round(p * 100)}%`));
        await new Promise(r => setTimeout(r, 600));
        KTT.unduh(b3, `${dasar.replace(L.kertas[paket.kertas].nama.replace(/\s/g, ''), L.kertas[lain].nama.replace(/\s/g, ''))}.pdf`);
      }
      status(`PDF selesai (${(blob.size / 1048576).toFixed(1).replace('.', ',')} MB)`);
    } catch (e) { console.error(e); status('Gagal membuat PDF: ' + e.message); }
    tombol.disabled = false;
  }
  $('btnPdf').onclick = () => unduhPdf(false);
  $('btnBerkas').onclick = async () => {
    $('btnBerkas').disabled = true; status('Menyiapkan template...');
    try {
      const f = await L.buatBerkasTambahan(paket);
      if (f.length === 1) KTT.unduh(f[0].blob, f[0].nama);
      else { const zip = new JSZip(); f.forEach(x => zip.file(x.nama, x.blob)); KTT.unduh(await zip.generateAsync({ type: 'blob' }), `${KTT.slug(paket.judul.id)}_template.zip`); }
      status(`${f.length} berkas template diunduh.`);
    } catch (e) { console.error(e); status('Gagal membuat template: ' + e.message); }
    $('btnBerkas').disabled = false;
  };
  $('btnPngPaket').onclick = async () => {
    $('btnPngPaket').disabled = true; status('Menyiapkan PNG...');
    try {
      const f = L.kumpulkanPng(paket), zip = new JSZip();
      for (const x of f) zip.file(x.nama, await new Promise(ok => x.kanvas.toBlob(ok, 'image/png')));
      KTT.unduh(await zip.generateAsync({ type: 'blob' }), `${KTT.slug(paket.judul.id)}_png.zip`);
      status(`${f.length} PNG diunduh.`);
    } catch (e) { console.error(e); status('Gagal membuat PNG: ' + e.message); }
    $('btnPngPaket').disabled = false;
  };
  $('btnSampel').onclick = () => unduhPdf(true);

  let promosi = null;
  $('btnPromosi').onclick = async () => {
    $('dlgPromosi').showModal(); $('pesanPromosi').textContent = 'Menyiapkan gambar...';
    promosi = await L.bahanPromosi(paket);
    $('pesanPromosi').textContent = `${Object.keys(promosi.berkas).length} berkas siap.${promosi.tantangan ? '' : ' Tambahkan halaman Labirin atau Cari Kata agar ada gambar dan video tantangan.'}`;
    $('btnVideo').disabled = !promosi.tantangan;
  };
  $('btnTutupPromosi').onclick = () => $('dlgPromosi').close();
  $('btnZipPromosi').onclick = async () => {
    if (!promosi) return;
    const zip = new JSZip();
    for (const [nama, isi] of Object.entries(promosi.berkas)) {
      if (typeof isi === 'string') zip.file(nama, isi);
      else zip.file(nama, await new Promise(ok => isi.toBlob(ok, 'image/png')));
    }
    KTT.unduh(await zip.generateAsync({ type: 'blob' }), `${KTT.slug(paket.judul.id)}_promosi.zip`);
  };
  $('btnVideo').onclick = async () => {
    if (!promosi || !promosi.tantangan) return;
    $('btnVideo').disabled = true; $('bilahPromosi').hidden = false;
    try {
      const model = L.modelVideoTantangan(paket, promosi.tantangan);
      const hasil = await KTT.eksporReel(model, p => { $('isiBilahPromosi').style.width = Math.round(p * 100) + '%'; });
      KTT.unduh(hasil.blob, `${KTT.slug(paket.judul.id)}_tantangan.${hasil.ekstensi}`);
      $('pesanPromosi').textContent = `Video ${hasil.ekstensi.toUpperCase()} 1080×1920 diunduh.`;
    } catch (e) { $('pesanPromosi').textContent = 'Gagal membuat video: ' + e.message; }
    $('btnVideo').disabled = false; $('bilahPromosi').hidden = true;
  };

  /* ---------- pustaka ---------- */
  function infoPustaka() {
    const t = `${L.pustaka.jumlahAda()} / ${KTT.pustakaLembar.length} gambar`;
    $('infoPustaka').textContent = t; $('infoPustaka2').textContent = t;
  }
  function tampilkanPustaka() {
    const g = $('gridPustaka'); g.innerHTML = '';
    [...KTT.pustakaLembar].sort((a, b) => (b.tambahan ? 1 : 0) - (a.tambahan ? 1 : 0)).forEach(e => {
      const ada = L.pustaka.ada(e.id);
      const d = document.createElement('div'); d.className = 'item-pus' + (ada ? ' ada' : '');
      const img = L.pustaka.ambil(e.jenis === 'ikon' ? e.id + '#0' : e.id);
      d.innerHTML = `<div class="gb">${img ? `<img src="${img.src}" alt="">` : ''}</div>
        <div class="tx"><b>${e.id}</b><span class="ringkas">${e.jenis === 'tokoh' ? 'tokoh · lampirkan ' + KTT.promptPustaka(e).lampiran[0] : e.jenis === 'ilustrasi' ? 'ilustrasi byLia · ' + e.nama : e.jenis === 'sampul' ? e.nama : 'lembar ikon · ' + e.nama}</span><br>
        <button data-a="salin">Salin prompt</button> <button data-a="pilih">Pilih file</button>${ada ? ' <button data-a="hapus">Hapus</button>' : ''}</div>`;
      d.onclick = async ev => {
        const a = ev.target.dataset.a; if (!a) return;
        if (a === 'salin') { await navigator.clipboard.writeText(KTT.promptPustaka(e).teks); ev.target.textContent = 'Tersalin'; setTimeout(() => { ev.target.textContent = 'Salin prompt'; }, 1500); }
        if (a === 'pilih') { idTarget = e.id; $('inPustaka').click(); }
        if (a === 'hapus' && confirm(`Hapus ${e.id} dari pustaka?`)) { await L.pustaka.hapus(e.id); tampilkanPustaka(); infoPustaka(); jadwalRender(); }
      };
      g.appendChild(d);
    });
  }
  let idTarget = null;
  async function imporBanyak(files) {
    const pesan = [];
    for (const f of files) {
      try { const r = await L.pustaka.impor(f, files.length === 1 ? idTarget : null); pesan.push(r.pesan); }
      catch (e) { pesan.push(`${f.name}: gagal (${e.message})`); }
    }
    idTarget = null;
    $('pesanPustaka').textContent = pesan.join(' · ');
    tampilkanPustaka(); infoPustaka(); jadwalRender();
  }
  $('btnPustaka').onclick = () => { tampilkanPustaka(); infoPustaka(); tampilkanTokoh(); $('dlgPustaka').showModal(); };
  $('btnTutupPustaka').onclick = () => $('dlgPustaka').close();
  $('zonaPustaka').onclick = () => { idTarget = null; $('inPustaka').click(); };
  $('inPustaka').onchange = e => { const fs = [...e.target.files]; e.target.value = ''; if (fs.length) imporBanyak(fs); };
  ['dragenter', 'dragover'].forEach(ev => $('zonaPustaka').addEventListener(ev, e => { e.preventDefault(); $('zonaPustaka').classList.add('aktif'); }));
  $('zonaPustaka').addEventListener('dragleave', () => $('zonaPustaka').classList.remove('aktif'));
  $('zonaPustaka').addEventListener('drop', e => { e.preventDefault(); $('zonaPustaka').classList.remove('aktif'); idTarget = null; imporBanyak([...e.dataTransfer.files].filter(f => f.type.startsWith('image/'))); });
  $('btnCadangan').onclick = async () => KTT.unduh(await L.pustaka.cadangan(), `pustaka-lembar_${KTT.tanggal()}.zip`);
  $('inCadangan').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const n = await L.pustaka.pulihkan(f); $('pesanPustaka').textContent = `${n} gambar dipulihkan.`; tampilkanPustaka(); infoPustaka(); jadwalRender(); };

  /* ---------- tokoh tambahan ---------- */
  const TT = KTT.tokohTambahan;
  let tokohEdit = null;
  function tampilkanTokoh() {
    const list = TT.daftar();
    $('daftarTokoh').innerHTML = list.length ? list.map(t => `<span class="chip-tokoh" data-id="${t.id}" title="Klik untuk mengubah">${t.nama}</span>`).join('') : 'belum ada';
    $('daftarTokoh').querySelectorAll('.chip-tokoh').forEach(c => c.onclick = () => bukaTokoh(c.dataset.id));
  }
  function bukaTokoh(id) {
    const t = id ? TT.ambil(id) : null; tokohEdit = t ? t.id : null;
    $('judulTokoh').textContent = t ? `Ubah tokoh: ${t.nama}` : 'Tokoh baru';
    $('tNama').value = t ? t.nama : ''; $('tKode').value = t ? t.id : ''; $('tKode').disabled = !!t;
    $('tTier').value = t ? t.tier : 'ringan'; $('tBicara').checked = t ? t.bicara !== false : true;
    $('tSifat').value = t ? (t.sifat || '') : ''; $('tTampilan').value = t ? t.tampilan : '';
    $('tPose').value = (t ? t.pose : KTT.poseAwal).map(p => `${p[0]} | ${p[1]}`).join('\n');
    $('btnHapusTokoh').hidden = !t; $('pesanTokoh').textContent = '';
    if (!$('dlgTokoh').open) $('dlgTokoh').showModal();
  }
  function bacaTokoh() {
    const nama = $('tNama').value.trim(), id = KTT.kodeTokoh($('tKode').value || nama), tampilan = $('tTampilan').value.trim();
    if (!nama || !id) throw new Error('Isi nama tokoh dulu.');
    if (!tampilan) throw new Error('Isi deskripsi tampilan (bahasa Inggris) untuk prompt gambar.');
    if (!tokohEdit && (TT.bawaanId.has(id) || TT.ambil(id))) throw new Error(`Kode "${id}" sudah dipakai. Pakai kode lain.`);
    const pose = $('tPose').value.split('\n').map(b => b.split('|')).filter(x => x.length >= 2 && x[1].trim())
      .map(x => [KTT.kodeTokoh(x[0]), x.slice(1).join('|').trim()]).filter(x => x[0]);
    return { id: tokohEdit || id, nama, tier: $('tTier').value, bicara: $('tBicara').checked, sifat: $('tSifat').value.trim(), tampilan, pose };
  }
  $('tNama').addEventListener('input', () => { if (!tokohEdit) $('tKode').value = KTT.kodeTokoh($('tNama').value); });
  $('btnTokohBaru').onclick = () => bukaTokoh(null);
  $('btnTokohBaru2').onclick = () => bukaTokoh(null);
  $('btnTutupTokoh').onclick = () => $('dlgTokoh').close();
  $('btnSimpanTokoh').onclick = () => {
    try {
      const t = bacaTokoh(); TT.simpan(t); tokohEdit = t.id; $('tKode').value = t.id; $('tKode').disabled = true;
      $('btnHapusTokoh').hidden = false; $('judulTokoh').textContent = `Ubah tokoh: ${t.nama}`;
      $('pesanTokoh').textContent = `Tersimpan. ${t.pose.length} pose muncul di Kelola pustaka; kode "${t.id}" juga dikenali dashboard komik.`;
      isiForm(); tampilkanTokoh(); if ($('dlgPustaka').open) tampilkanPustaka(); infoPustaka();
    } catch (e) { $('pesanTokoh').textContent = e.message; }
  };
  const salin = async (teks, tombol) => { await navigator.clipboard.writeText(teks); const a = tombol.textContent; tombol.textContent = 'Tersalin'; setTimeout(() => { tombol.textContent = a; }, 1500); };
  $('btnSalinSheet').onclick = e => { try { salin(TT.promptSheet(bacaTokoh()), e.target); } catch (x) { $('pesanTokoh').textContent = x.message; } };
  $('btnSalinProfil').onclick = e => { try { salin(TT.profil(bacaTokoh()), e.target); } catch (x) { $('pesanTokoh').textContent = x.message; } };
  $('btnHapusTokoh').onclick = async () => {
    const t = TT.ambil(tokohEdit); if (!t || !confirm(`Hapus tokoh ${t.nama} beserta gambar posenya di pustaka?`)) return;
    for (const p of t.pose || []) await L.pustaka.hapus(`${t.id}_${p[0]}`).catch(() => {});
    TT.hapus(t.id); $('dlgTokoh').close(); isiForm(); tampilkanTokoh(); if ($('dlgPustaka').open) tampilkanPustaka(); infoPustaka(); jadwalRender();
  };

  /* ---------- merek (tersembunyi; buka dengan menambahkan #atur di alamat) ---------- */
  const cekAtur = () => { $('kartuMerek').hidden = location.hash !== '#atur'; };
  window.addEventListener('hashchange', cekAtur); cekAtur();
  function isiMerek() {
    const m = KTT.merek;
    $('mToko').value = m.toko; $('mAkun').value = m.akun; $('mKreator').value = m.kreator; $('mSingkat').value = m.kreatorSingkat; $('mMikro').checked = !!m.teksMikro;
  }
  $('btnSimpanMerek').onclick = () => {
    KTT.simpanMerek({ toko: $('mToko').value.trim() || KTT.merekBawaan.toko, akun: $('mAkun').value.trim() || KTT.merekBawaan.akun, kreator: $('mKreator').value.trim() || KTT.merekBawaan.kreator, kreatorSingkat: $('mSingkat').value.trim() || KTT.merekBawaan.kreatorSingkat, teksMikro: $('mMikro').checked });
    $('infoMerek').textContent = 'Tersimpan, juga berlaku di dashboard komik.'; render();
  };
  $('btnBawaanMerek').onclick = () => { KTT.simpanMerek(Object.assign({}, KTT.merekBawaan)); isiMerek(); render(); $('infoMerek').textContent = 'Kembali ke bawaan.'; };

  /* ---------- kolom lisensi: selalu mulai kosong ----------
     Peramban (pengelola kata sandi Chrome/Edge) bisa mengisi nama pengguna tersimpan, mis. "mrk", ke kolom teks ini
     karena halaman yang sama punya kolom kata sandi (Kotak Kado). Isian yang tidak diketik sendiri dihapus. */
  (function jagaLisensi() {
    const inp = $('lisensi'); if (!inp) return;
    let diketik = false;
    ['keydown', 'paste', 'drop', 'cut'].forEach(ev => inp.addEventListener(ev, () => { diketik = true; }));
    const bersihkan = () => { if (!diketik && inp.value) inp.value = ''; };
    bersihkan();
    [150, 600, 1500, 3000, 6000].forEach(ms => setTimeout(bersihkan, ms));
    inp.addEventListener('animationstart', e => { if (e.animationName === 'kttIsiOtomatis') setTimeout(bersihkan, 0); });
    window.addEventListener('pageshow', () => { diketik = false; setTimeout(bersihkan, 100); });
  })();

  /* ---------- mulai ---------- */
  (async () => {
    if (document.fonts && document.fonts.load) { await Promise.all(['20px "Lilita One"', '20px "Patrick Hand"', '700 20px "Playfair Display"', 'italic 20px "Playfair Display"', '20px "Playfair Display"', '20px "Lora"', 'italic 20px "Lora"', '20px "Amiri"'].map(f => document.fonts.load(f, f.includes('Amiri') ? 'بسم' : 'Aa'))).catch(() => {}); }
    await L.pustaka.muatSemua().catch(() => {});
    const tersimpan = await L.ambilKv('paket').catch(() => null);
    paket = tersimpan ? Object.assign(L.paketBaru(), tersimpan) : L.terapkanResep('misi_libur', 'id');
    if (!paket.palet) paket.palet = { id: 'krem' };
    isiForm(); isiMerek(); tampilkanDaftar(); infoPustaka(); render();
  })();

  KTT._lembar = { get paket() { return paket; }, set paket(p) { paket = p; isiForm(); tampilkanDaftar(); render(); }, get semua() { return semua; }, render };
})();
