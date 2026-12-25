/* Pabrik Reseller: halaman dashboard (pilihan resep, pratinjau, unduhan). */
(function () {
  'use strict';
  const R = KTT.R, P = R.produk, L = KTT.L, H = R.riwayat, Q = R.promosi;
  const $ = id => document.getElementById(id);
  const KUNCI_ATUR = 'ktt-reseller-atur';
  const D = (v, bhs) => R.datar(v, bhs);
  let atur = { jenis: 'kombo', format: 'busy', paket: 'rumah', musim: 'musim-ramadan', bhs: 'id', kertas: 'a4', hal: '0', dpi: '150', seed: 1 + Math.floor(Math.random() * 99999), edisi: 'toko', kunci: true, palet: 0, sampul: 0, bingkai: 0, toko: '', ig: '' };
  try { Object.assign(atur, JSON.parse(localStorage.getItem(KUNCI_ATUR) || '{}')); } catch (e) { /* abaikan */ }
  if (atur.edisi === 'reseller') atur.edisi = 'netral';
  let edisiAktif = null; // edisi lama yang sedang dimuat ulang dari riwayat
  const simpanAtur = () => { try { localStorage.setItem(KUNCI_ATUR, JSON.stringify(atur)); } catch (e) { /* abaikan */ } };
  const status = t => { $('status').textContent = t || ''; };

  // resep saat ini
  const rapiIg = s => { const k = String(s || '').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/[@\s]/g, '').replace(/[/?].*$/, ''); return k ? '@' + k : ''; };
  const resep = () => { const m = atur.jenis === 'musim', toko = atur.edisi === 'toko' ? String(atur.toko || '').trim().replace(/\s+/g, ' ') : '';
    return { jenis: m ? 'paket' : atur.jenis, format: atur.format, paket: m ? (R.paket[atur.musim] ? atur.musim : 'musim-ramadan') : atur.paket, bhs: atur.bhs, kertas: atur.kertas, hal: +atur.hal || 0, dpi: +atur.dpi || 150, seed: +atur.seed || 1, edisi: atur.edisi, kunci: !!atur.kunci, palet: +atur.palet || 0, sampul: +atur.sampul || 0, bingkai: +atur.bingkai || 0, toko, ig: toko ? rapiIg(atur.ig) : '', no: edisiAktif ? edisiAktif.no : 0 }; };

  /* ---------- isi pilihan ---------- */
  function isiPilihan() {
    const sf = $('format'); sf.innerHTML = '';
    P.urutPaket.forEach(k => {
      const g = document.createElement('optgroup'); g.label = D(R.paket[k].nama, 'id');
      P.formatPaket(k).forEach(f => { const o = document.createElement('option'); o.value = f.id; o.textContent = `${D(f.nama, 'id')} (usia ${f.usia})`; g.appendChild(o); });
      sf.appendChild(g);
    });
    const sp = $('paket'); sp.innerHTML = '';
    P.urutPaket.forEach(k => { const o = document.createElement('option'); o.value = k; o.textContent = `${D(R.paket[k].nama, 'id')} (usia ${R.paket[k].usia})`; sp.appendChild(o); });
    isiMusim(); $('palet').innerHTML = '';
    R.gayaSampul.forEach((n, i) => $('sampul').add(new Option(n, i))); R.gayaBingkai.forEach((n, i) => $('bingkai').add(new Option(n, i)));
    $('jenis').querySelector('option[value="kombo"]').textContent = `Paket Lengkap ${P.jumlahKombo()} in 1`;
  }
  function isiMusim() { ['musim', 'pMusim'].forEach(id => { const s = $(id); s.innerHTML = ''; R.daftarMusim().forEach(p => s.add(new Option(`${D(p.nama, 'id')} ${P.formatPaket(p.id).length} in 1`, p.id))); }); $('musim').value = R.paket[atur.musim] ? atur.musim : 'musim-ramadan'; $('pMusim').value = R.paket[Q.atur.musim] ? Q.atur.musim : 'musim-ramadan'; }
  function isiPalet() { const m = atur.jenis === 'musim' ? R.paket[resep().paket].palet : null, s = $('palet'); s.innerHTML = ''; (m || R.palet).forEach((p, i) => s.add(new Option(m ? `Warna ${i + 1}` : p.nama, i))); if (+atur.palet >= s.options.length) atur.palet = 0; s.value = atur.palet; }
  const HARGA = [['perintis', 'Nama Toko, harga perintis'], ['toko', 'Reseller Nama Toko'], ['standar', 'Reseller Standar'], ['musimJual', 'Musiman, hak jual ulang'], ['musimToko', 'Musiman untuk pemilik Nama Toko'], ['musim', 'Musiman, pakai sendiri'], ['satuan', 'Satuan'], ['paket', 'Paket 8 atau 10 in 1'], ['kombo', '26 in 1, pakai sendiri'], ['usdSatuan', 'Satuan (USD)'], ['usdPaket', 'Paket (USD)'], ['usdKombo', '26 in 1 (USD)'], ['usdMusim', 'Musiman (USD)'], ['komisi', 'Komisi afiliasi Nama Toko (%)']];
  function tulisKeForm() {
    ['jenis', 'format', 'paket', 'bhs', 'kertas', 'hal', 'dpi', 'seed', 'edisi', 'sampul', 'bingkai', 'toko', 'ig'].forEach(k => { if ($(k)) $(k).value = atur[k]; }); $('musim').value = resep().jenis === 'paket' && atur.jenis === 'musim' ? resep().paket : $('musim').value;
    $('kunci').checked = !!atur.kunci;
    const g = $('gridHarga'); g.innerHTML = ''; HARGA.forEach(([k, n]) => { const l = document.createElement('label'), i = document.createElement('input'), usd = /^usd/.test(k); const ps = k === 'komisi'; l.textContent = n + (usd || ps ? '' : ' (Rp)'); i.type = 'number'; i.step = usd ? 0.5 : ps ? 1 : 1000; if (ps) { i.min = 0; i.max = 100; } i.value = P.harga[k]; i.onchange = () => { P.simpanHarga({ [k]: +i.value || 0 }); renderTeks(); renderDM(); }; l.appendChild(i); g.appendChild(l); });
  }
  function tampilkanBagian() {
    const j = atur.jenis;
    const ed = atur.edisi, sm = j === 'sampler';
    $('lblFormat').hidden = j !== 'satuan'; $('lblPaket').hidden = j !== 'paket'; $('lblMusim').hidden = j !== 'musim'; isiPalet();
    $('lblToko').hidden = $('lblIg').hidden = ed !== 'toko'; $('lblAnak').hidden = ed !== 'pribadi'; if (ed !== 'pribadi' && P.namaAnak) { P.namaAnak = ''; $('namaAnak').value = ''; }
    $('kartuKit').hidden = ed === 'pribadi' || sm; ['lblPerintis', 'lblIzin', 'lblKitDwi'].forEach(k => { $(k).hidden = ed !== 'toko'; }); $('lblBonus').hidden = ed !== 'toko' || j === 'musim';
    $('ketKit').textContent = ed === 'toko' ? `Edisi${edisiAktif ? ' lama yang sama persis' : ' baru bernomor'}, dibagi menjadi beberapa ZIP: file produk tiap bahasa, lalu panduan dan bahan jualan` : 'File netral untuk diunggah ke lynk. Satu file dipakai semua pembeli bulan ini';
    const rr = resep(), dp = H.dipakai(rr), sisa = H.sisa(rr);
    $('infoTampilan').textContent = sm ? '' : dp ? `Tampilan ini sudah dipakai ${H.kode(dp)}${dp.toko ? ` (${dp.toko})` : ''}.${edisiAktif ? '' : ' Tekan tombol di atas untuk tampilan baru.'}` : `Tampilan ini belum pernah dipakai. Tersisa ${sisa} dari ${H.jumlahTampilan(rr)} tampilan.`;
    $('infoEdisiLama').hidden = !edisiAktif; if (edisiAktif) $('infoEdisiLama').innerHTML = `Membuka ${H.kode(edisiAktif)}. Hasilnya sama dengan yang dulu dikirim${edisiAktif.kata !== H.sidikKata() ? ', kecuali beberapa soal, karena bank kata sudah diubah sejak itu' : ''}. Pilih "Buat tampilan dan isi baru" untuk pesanan berikutnya.`;
    const mm = j === 'musim' && R.paket[rr.paket].musim; const pr = mm && mm.periksa, tahan = pr && P.ditahan(rr.paket); $('awasPeriksa').hidden = $('lblPeriksa').hidden = !pr; if (pr) { $('awasPeriksa').textContent = `${tahan ? 'Ditahan, belum bisa dibuat kit. Minta orang yang paham memeriksa' : 'Sudah ditandai diperiksa'}: ${mm.periksa.charAt(0).toLowerCase() + mm.periksa.slice(1)}.`; $('sudahPeriksa').checked = !tahan; }
    const tb = P.ditahan('musim-ramadan'); $('kitBonus').disabled = tb; if (tb) $('kitBonus').checked = false; $('ketBonus').textContent = tb ? ' (ditahan sampai paket Ramadan diperiksa)' : '';
    $('lblHal').hidden = sm || j === 'musim';
    ['btnProduk', 'btnBahan'].forEach(id => { $(id).hidden = j === 'sampler'; });
    $('btnSampler').classList.toggle('utama', j === 'sampler');
    const r = resep();
    if (j === 'sampler') { $('ringkasResep').textContent = `Paket gratis berisi sampul, katalog tiga paket, ${P.formatSampler().length} contoh kegiatan, dan halaman tawaran produk serta lisensi reseller dengan kode QR ke Instagram ${P.akun()}.`; return; }
    const d = P.daftarResep(r), n = d.reduce((a, f) => a + P.jumlahHal(f, r), 0);
    const nKertas = r.kertas === 'keduanya' ? 2 : 1;
    $('ringkasResep').textContent = `${P.namaAnak ? `Pesanan custom untuk ${P.namaAnak}: nama tercetak di sampul dan di kolom nama setiap lembar kerja. ` : ''}${D(P.judul(r), 'id')}: ${d.length} file kegiatan, sekitar ${n} halaman soal${r.kunci ? ' ditambah kunci jawaban' : ''}${nKertas > 1 ? ', untuk dua ukuran kertas' : ''}.${n * nKertas > 600 ? ' File besar: pembuatannya bisa memakan beberapa menit. Pilih kualitas Ringan bila browser terasa berat.' : ''}`;
  }

  /* ---------- pratinjau ---------- */
  let tokenRender = 0, berkas = [], berkasAktif = 0, semua = false, daftarKanvas = [];
  function susunBerkas() {
    const r = resep(), K = R.kertas[r.kertas === 'letter' ? 'letter' : 'a4'];
    if (r.jenis === 'sampler') return [{ nama: 'Paket gratis', item: () => P.dokumenSampler(r, K) }];
    const d = P.daftarResep(r), out = [];
    if (d.length > 1) out.push({ nama: 'Mulai di sini', item: () => P.dokumenPembuka(r, d, K) });
    d.forEach((f, i) => out.push({ nama: `${d.length > 1 ? i + 1 + '. ' : ''}${D(f.nama, r.bhs === 'en' ? 'en' : 'id')}`, item: () => P.dokumenFormat(f, r, i, K, true) }));
    return out;
  }
  function tabBerkas() {
    const t = $('tabFile'); t.innerHTML = '';
    if (berkas.length < 2) return;
    berkas.forEach((b, i) => { const bt = document.createElement('button'); bt.textContent = b.nama; bt.className = i === berkasAktif ? 'aktif' : ''; bt.onclick = () => { berkasAktif = i; semua = false; tabBerkas(); renderPratinjau(); }; t.appendChild(bt); });
  }
  const jeda = () => new Promise(ok => setTimeout(ok, 0));
  let itemAktif = [];
  async function renderPratinjau() {
    const tk = ++tokenRender, grid = $('gridHal'); grid.innerHTML = ''; daftarKanvas = [];
    const b = berkas[berkasAktif]; if (!b) return;
    let item; try { item = b.item(); } catch (e) { console.error(e); grid.textContent = 'Gagal menyusun halaman: ' + e.message; return; }
    itemAktif = item;
    const batas = semua ? item.length : Math.min(item.length, 16);
    $('btnSemua').hidden = batas >= item.length; $('btnSemua').textContent = `Tampilkan semua ${item.length} halaman`;
    const kunciLihat = $('lihatKunci').checked;
    for (let i = 0; i < batas; i++) {
      if (tk !== tokenRender) return;
      const it = item[i], o = Object.assign({}, it.o, { nomor: it.hal.polos ? 0 : i + 1 }, kunciLihat && it.hal.adaKunci ? { kunci: true } : null);
      const c = R.renderHal(it.hal, o, 0.9);
      const kartu = document.createElement('div'); kartu.className = 'kartu-hal';
      const lbl = document.createElement('div'); lbl.className = 'lbl'; lbl.textContent = `${i + 1}. ${D(it.hal.judul || (it.hal.polos ? 'Sampul atau penutup' : ''), 'id') || ''}${it.o.kunci ? ' (kunci)' : ''}`;
      kartu.appendChild(c); kartu.appendChild(lbl); kartu.onclick = () => bukaBesar(i); grid.appendChild(kartu); daftarKanvas.push(c);
      if (i % 2 === 1) await jeda();
    }
    status(`${item.length} halaman di file ini`);
  }
  let idxBesar = 0;
  function bukaBesar(i) {
    idxBesar = Math.max(0, Math.min(itemAktif.length - 1, i));
    const it = itemAktif[idxBesar], kunciLihat = $('lihatKunci').checked;
    const o = Object.assign({}, it.o, { nomor: it.hal.polos ? 0 : idxBesar + 1 }, kunciLihat && it.hal.adaKunci ? { kunci: true } : null);
    const c = R.renderHal(it.hal, o, 4), kb = $('kanvasBesar');
    kb.width = c.width; kb.height = c.height; kb.getContext('2d').drawImage(c, 0, 0);
    $('lblBesar').textContent = `Halaman ${idxBesar + 1} dari ${itemAktif.length}`;
    if (!$('dlgBesar').open) $('dlgBesar').showModal();
  }
  let tokenBahan = 0;
  async function renderBahan() {
    const tk = ++tokenBahan, g = $('gridBahan'); g.innerHTML = '';
    const r = resep(); await jeda(); if (tk !== tokenBahan) return;
    try {
      const contoh = P.contohHal(r, 6);
      const kanvas = [P.sampul1024(r, contoh)];
      if (r.jenis !== 'sampler') ['tumpukan', 'grid', 'kunci'].forEach(m => kanvas.push(P.mockup(r, contoh, m))); if (r.edisi === 'toko' && r.toko) kanvas.push(P.sertifikat(r, edisiAktif || { no: Math.max(0, ...H.semua().filter(e => e.edisi === 'toko').map(e => +e.no)) + 1, tgl: new Date().toISOString().slice(0, 10) }));
      if (tk !== tokenBahan) return;
      kanvas.forEach(c => g.appendChild(c));
    } catch (e) { console.error(e); g.textContent = 'Gagal membuat sampul: ' + e.message; }
  }
  function teksSampler(r) {
    const en = r.bhs === 'en';
    return en ? `Free printable pack for ages 3 to 10: ${P.formatSampler().length} sample activities from every set, ready to print at home.\n\nSave this post and print it tonight.` : `Paket lembar gratis untuk usia 3 sampai 10 tahun: ${P.formatSampler().length} contoh kegiatan dari setiap paket, siap dicetak di rumah.\n\nSimpan postingan ini dan cetak malam ini.`;
  }
  function renderTeks() {
    const r = resep(), k = $('pilihTeks').value;
    let t = '';
    const umum = { perintis: () => P.teksLynkToko(true), toko: () => P.teksLynkToko(false), standar: P.teksLynkStandar, musimJual: () => P.teksLynkMusim(r), form: P.teksFormulir, afUndang: P.teksUndanganAfiliasi, afSyarat: P.teksSyaratAfiliasi };
    if (umum[k]) t = umum[k](); else if (r.jenis === 'sampler') t = teksSampler(r);
    else t = { reseller: () => P.teksReseller(r), promosi: () => P.captionReseller(r), lynk: () => P.teksLynkPemilik(r), etsy: () => P.teksEtsy(r), lisensi: () => P.lisensiReseller(r, edisiAktif) }[k]();
    $('teks').value = t;
  }
  let tunda = null;
  function segarkan(cepat) {
    simpanAtur(); tampilkanBagian();
    clearTimeout(tunda);
    tunda = setTimeout(() => { berkas = susunBerkas(); if (berkasAktif >= berkas.length) berkasAktif = 0; semua = false; tabBerkas(); renderPratinjau(); renderBahan(); renderTeks(); }, cepat ? 0 : 250);
  }

  /* ---------- unduhan ---------- */
  let sibuk = false;
  async function jalankan(nama, fn) {
    if (sibuk) return; sibuk = true;
    const tombol = ['btnProduk', 'btnKit', 'btnKitContoh', 'btnBahan', 'btnSampul', 'btnSampler', 'btnCarousel', 'btnReel', 'btnProfil', 'btnKilatGambar', 'btnKilatVideo', 'btnContoh', 'btnPakai1', 'btnPakai2'].map($), pr = !$('mPromosi').hidden; tombol.forEach(b => { b.disabled = true; });
    const kit = nama === 'Membuat kit', akhir = pr ? 'P' : kit ? 'Kit' : ''; if (kit) $('kotakKit').hidden = false;
    const lapor = (t, p) => { $('progres' + akhir).textContent = t; $('bilah' + akhir).style.width = Math.round(Math.max(0, Math.min(1, p || 0)) * 100) + '%'; };
    lapor(nama + '...', 0); tokenRender++;
    try { await fn(lapor); lapor(nama + ' selesai.', 1); }
    catch (e) { console.error(e); lapor('Gagal: ' + e.message, 0); alert('Gagal membuat file: ' + e.message); }
    tombol.forEach(b => { b.disabled = false; }); sibuk = false;
  }

  /* ---------- bank kata ---------- */
  const namaKata = {
    fonik_id: 'Fonik Indonesia (huruf | kata, kata)', fonik_en: 'Fonik English (letter | sound | words)', keluarga_kata_en: 'Keluarga kata English (at | cat, hat)',
    kata_sering_id: 'Kata yang sering dipakai (Indonesia)', kata_sering_en: 'Sight words (English)', kalimat_id: 'Kalimat membaca (Indonesia)', kalimat_en: 'Reading sentences (English)',
    tts_id: 'Teka-teki silang Indonesia (KATA | petunjuk)', tts_en: 'Crossword English (WORD | clue)', pesan_id: 'Pesan rahasia (Indonesia)', pesan_en: 'Secret messages (English)',
    ngobrol_id: 'Kartu ngobrol keluarga (Indonesia)', ngobrol_en: 'Family talk cards (English)', gaya_id: 'Kartu gaya (Indonesia)', gaya_en: 'Movement cards (English)',
    nama_id: 'Nama anak (Indonesia)', nama_en: 'Child names (English)'
  };
  function isiKataDialog() {
    const s = $('pilihKata'); s.innerHTML = '';
    Object.keys(R.kataBawaan).forEach(k => { const o = document.createElement('option'); o.value = k; o.textContent = namaKata[k] || k; s.appendChild(o); });
  }
  function tampilKata() { const k = $('pilihKata').value; $('isiKata').value = R.kataMentah(k); $('ketKata').textContent = 'Satu baris satu isian. Kosongkan lalu simpan untuk kembali ke isi bawaan.'; }

  /* ---------- kit ---------- */
  function lepasEdisi() { if (!edisiAktif) return; edisiAktif = null; R.lembarDipakai = null; R.susunItem(); P.lupakanContoh(); }
  function acakBaru() { lepasEdisi(); const a = H.acak(resep()); Object.assign(atur, { palet: a.palet, sampul: a.sampul, bingkai: a.bingkai, seed: a.seed }); tulisKeForm(); segarkan(true); if (a.semuaTerpakai) status('Semua tampilan sudah pernah dipakai. Isi soalnya tetap baru.'); }
  // daftar file kit: menunggu, dibuat, atau siap diunduh ulang selama halaman ini terbuka
  function daftarFileKit(daftar, siap) {
    const w = $('daftarKit'); w.innerHTML = '';
    daftar.forEach((f, i) => { const d = document.createElement('div'), t = document.createElement('div'), b = document.createElement('b'), k = document.createElement('div'); d.className = 'file-kit'; b.textContent = `${i + 1}. ${f.isi}`; k.className = 'ringkas'; k.textContent = f.nama; t.append(b, k); d.appendChild(t);
      if (f.blob) { const u = document.createElement('button'); u.type = 'button'; u.textContent = `Unduh lagi (${Math.max(1, Math.round(f.blob.size / 1048576))} MB)`; u.onclick = () => KTT.unduh(f.blob, f.nama); d.appendChild(u); } else { const s = document.createElement('span'); s.className = 'ringkas'; s.textContent = i === siap ? 'Sedang dibuat' : 'Menunggu'; d.appendChild(s); }
      w.appendChild(d); });
  }
  async function buatKit() {
    const r = resep();
    if (r.edisi === 'toko' && !r.toko) { $('toko').focus(); alert('Isi nama toko pembeli dulu.'); return; }
    if (atur.jenis === 'musim' && P.ditahan(r.paket)) { alert(`Paket ini masih ditahan. Minta orang yang paham memeriksa: ${P.isiPeriksa(r.paket)}. Setelah benar, centang "Sudah diperiksa" di kartu Produk.`); return; }
    const dp = H.dipakai(r); if (dp && !edisiAktif && H.sisa(r) > 0 && !(dp.toko === r.toko && +dp.seed === r.seed)) { alert(`Tampilan ini sudah dipakai ${H.kode(dp)}. Tekan "Buat tampilan dan isi baru" dulu.`); return; }
    const toko = r.edisi === 'toko', bahasa = [$('kitId').checked && 'id', toko && $('kitDwi').checked && 'dwi'].filter(Boolean);
    if (!bahasa.length) { alert('Pilih paling sedikit satu bahasa.'); return; }
    await jalankan('Membuat kit', async l => { $('daftarKit').innerHTML = ''; const h = await P.unduhKit(Object.assign({}, r, { bhs: 'id' }), { kabar: daftarFileKit, bahasa, bonus: toko && atur.jenis !== 'musim' && $('kitBonus').checked, catatan: toko ? { perintis: $('kitPerintis').checked, izin: $('kitIzin').checked } : {} }, l);
      edisiAktif = h.e; tampilkanBagian(); setTimeout(() => { $('progresKit').textContent = `Selesai. ${H.kode(h.e)} tercatat di Riwayat. Kirim ${h.file.length} file di bawah ini. Kalau ada yang belum terunduh, izinkan unduhan di Chrome atau tekan Unduh lagi.`; }, 50); });
  }

  /* ---------- riwayat ---------- */
  async function renderRiwayat() {
    const a = H.semua().slice().reverse(), w = $('daftarRiwayat'); w.innerHTML = '';
    $('infoRiwayat').textContent = `${a.filter(e => e.edisi === 'toko').length} edisi toko tercatat. Perintis ${H.perintis()} dari ${P.BATAS_PERINTIS}. Riwayat tersimpan di browser ini dan ikut tombol Cadangan semua. Buat cadangan setelah ada pesanan baru.`;
    if (!a.length) { w.textContent = 'Belum ada edisi. Edisi tercatat otomatis saat kit dibuat.'; return; }
    for (const e of a) {
      const d = document.createElement('div'), kv = document.createElement('canvas'), tx = document.createElement('div'), al = document.createElement('div'); d.className = 'edisi'; al.className = 'alat'; kv.width = kv.height = 192;
      const p = R.paket[e.paket], nm = e.jenis === 'satuan' ? (R.formatK[e.format] || {}).nama : e.jenis === 'kombo' ? { id: `Paket Lengkap ${P.jumlahKombo()} in 1` } : p && p.nama;
      const b1 = document.createElement('b'); b1.textContent = `${H.kode(e)}${e.toko ? ' · ' + e.toko : ''}`; const b2 = document.createElement('div'); b2.className = 'ringkas'; b2.textContent = `${nm ? D(nm, 'id') : 'Produk sudah dihapus'} · ${e.tgl.split('-').reverse().join('-')} · ${p && p.musim ? `Warna ${+e.palet + 1}` : R.palet[+e.palet || 0].nama}, ${R.gayaSampul[+e.sampul || 0]}, ${R.gayaBingkai[+e.bingkai || 0]}, acak ${e.seed}${e.ig ? ' · ' + e.ig : ''}`;
      tx.append(b1, b2); if (e.edisi === 'toko') [['perintis', 'Perintis'], ['izin', 'Boleh dipajang di Rak Edisi']].forEach(([k, n]) => { const l = document.createElement('label'), c = document.createElement('input'); l.className = 'ringkas'; l.style.cssText = 'display:inline-flex;gap:5px;align-items:center;margin:6px 12px 0 0'; c.type = 'checkbox'; c.checked = !!e[k]; c.onchange = () => { H.ubah(e.id, { [k]: c.checked }); renderRiwayat(); }; l.append(c, n); tx.appendChild(l); });
      const tb = (n, f) => { const b = document.createElement('button'); b.textContent = n; b.onclick = f; al.appendChild(b); };
      if (nm) { tb('Buka lagi', () => muatEdisi(e)); if (e.edisi === 'toko') tb('Sertifikat', async () => KTT.unduh(await P.kePng(P.sertifikat(Object.assign({}, e, { bhs: 'id' }), e)), `sertifikat-edisi-${String(e.no).padStart(3, '0')}.png`)); }
      tb('Hapus', () => { if (confirm(`Hapus ${H.kode(e)} dari riwayat? Tampilannya bisa terpakai lagi untuk toko lain.`)) { H.hapus(e.id); if (edisiAktif && edisiAktif.id === e.id) lepasEdisi(); renderRiwayat(); tampilkanBagian(); } });
      d.append(kv, tx, al); w.appendChild(d); if (nm) try { const r = Object.assign({}, e, { bhs: 'id' }); await jeda(); kv.getContext('2d').drawImage(P.sampul1024(r, P.contohHal(r, 3), 384), 0, 0, 192, 192); } catch (x) { console.warn(x); }
    }
  }
  function muatEdisi(e) {
    edisiAktif = e; const m = R.paket[e.paket] && R.paket[e.paket].musim;
    Object.assign(atur, { jenis: m ? 'musim' : e.jenis, musim: m ? e.paket : atur.musim, paket: !m && e.paket ? e.paket : atur.paket, format: e.format || atur.format, bhs: 'id', kertas: e.kertas, hal: String(e.hal || 0), dpi: String(e.dpi || 150), seed: e.seed, edisi: e.edisi, kunci: e.kunci, palet: e.palet, sampul: e.sampul, bingkai: e.bingkai, toko: e.toko, ig: e.ig });
    R.lembarDipakai = e.lembar || null; R.susunItem(); P.lupakanContoh(); tulisKeForm(); bukaMenu('produksi'); segarkan(true); window.scrollTo(0, 0);
  }

  /* ---------- menu dan promosi ---------- */
  function bukaMenu(m) { document.querySelectorAll('#menu button').forEach(b => b.classList.toggle('aktif', b.dataset.m === m)); $('mProduksi').hidden = m !== 'produksi'; $('mRiwayat').hidden = m !== 'riwayat'; $('mPromosi').hidden = m !== 'promosi'; berhentiReel(); if (m === 'riwayat') renderRiwayat(); if (m === 'promosi') { Q.lupakan(); renderPromosi(); } }
  let tkP = 0, putar = 0;
  const berhentiReel = () => { cancelAnimationFrame(putar); putar = 0; $('btnPutar').textContent = 'Putar pratinjau reels'; $('kvReel').hidden = true; };
  const KANAL = [['ig', 'Instagram dan Facebook'], ['pin', 'Komentar pertama, lalu dipin'], ['threads', 'Threads'], ['tiktok', 'TikTok']];
  async function renderPromosi() {
    const tk = ++tkP, id = Q.atur.tema; berhentiReel(); $('pGuna').textContent = Q.tema[id].guna; renderDM(); renderContoh();
    $('infoSisa').textContent = Q.atur.tahap === 'perintis' ? `Tempat perintis tersisa ${Math.max(0, P.BATAS_PERINTIS - H.perintis())} dari ${P.BATAS_PERINTIS}, dihitung dari Riwayat. ${Q.sisaTampil() ? 'Angka ini sekarang ikut tampil di materi.' : 'Angka ini baru ikut tampil di materi setelah ada pembeli pertama.'}` : 'Materi tidak lagi menyebut harga perintis.';
    const w = $('teksKanal'); w.innerHTML = ''; KANAL.forEach(([k, n]) => { const d = document.createElement('div'), h = document.createElement('h3'), b = document.createElement('button'), t = document.createElement('textarea'), a = document.createElement('p'); d.className = 'kanal'; h.textContent = n; b.textContent = 'Salin'; b.style.cssText = 'padding:3px 10px;font-size:13px'; t.className = 'teks'; t.style.minHeight = k === 'ig' ? '210px' : k === 'threads' ? '150px' : '84px'; t.value = Q.teks(id, k); a.className = 'awas'; const cek = () => { const x = Q.cekKata(t.value), pj = k === 'threads' && t.value.length > 500 ? [`panjang ${t.value.length} dari 500 huruf`] : []; a.hidden = !(x.length + pj.length); a.textContent = 'Periksa lagi: ' + x.concat(pj).join(', ') + '.'; }; t.oninput = cek; cek(); b.onclick = () => salin(t, b); h.appendChild(b); d.append(h, t, a); w.appendChild(d); });
    const g = $('gridSlide'); g.innerHTML = ''; await jeda(); await Q.carousel(id, 432, 540, c => { if (tk !== tkP) return false; g.appendChild(c); }); if (tk === tkP) renderKilat();
  }
  // naskah DM: satu kotak dan satu tombol salin untuk setiap pesan
  function renderDM() {
    const w = $('daftarDM'); w.innerHTML = '';
    Q.dm().forEach(([j, t]) => { const d = document.createElement('div'), h = document.createElement('h3'), n = document.createElement('span'), b = document.createElement('button'), a = document.createElement('textarea'); d.className = 'kanal'; n.textContent = j; b.type = 'button'; b.textContent = 'Salin'; b.style.cssText = 'padding:3px 10px;font-size:13px'; a.className = 'teks'; a.value = t; a.rows = Math.min(12, t.split('\n').reduce((x, y) => x + Math.max(1, Math.ceil(y.length / 44)), 0)); a.style.minHeight = '0'; b.onclick = () => salin(a, b); h.append(n, b); d.append(h, a); w.appendChild(d); });
  }
  // Paket contoh: empat gambar untuk satu nama toko
  let contohAktif = null, tkC = 0;
  async function renderContoh(tiap) {
    const tk = ++tkC, w = $('gridContoh'), c = contohAktif; $('hasilContoh').hidden = !c; w.innerHTML = ''; if (!c) return;
    $('infoContoh').textContent = `Contoh untuk ${c.toko}, dibuat ${c.tgl.split('-').reverse().join('-')}. Ketuk gambarnya untuk mengunduh satu saja.`;
    const f = Q.berkasContoh(c);
    for (let i = 0; i < f.length; i++) { const b = f[i]; await jeda(); if (tk !== tkC) return; const k = b.buat(), v = document.createElement('canvas'); v.width = 432; v.height = 540; v.getContext('2d').drawImage(k, 0, 0, 432, 540); v.style.cursor = 'pointer'; v.onclick = async () => KTT.unduh(await Q.keJpg(b.buat()), b.nama); w.appendChild(v); if (tiap) await tiap(k, b.nama, i, f.length); k.width = k.height = 1; }
  }
  async function buatContoh() {
    if (!Q.atur.calon) { $('pToko').focus(); alert('Isi nama toko calon pembeli dulu.'); return; }
    const t = $('btnContoh'), tulis = t.textContent;
    await jalankan('Paket contoh', async l => { contohAktif = Q.contoh(Q.atur.calon); await renderContoh(async (k, nama, i, n) => { t.textContent = `Gambar ${i + 1} dari ${n}...`; l(`Gambar ${i + 1} dari ${n}`, i / n); KTT.unduh(await Q.keJpg(k), nama); await new Promise(ok => setTimeout(ok, 700)); }); isiNamaLama(); });
    t.textContent = tulis;
  }
  const isiNamaLama = () => { const d = $('namaLama'); d.innerHTML = ''; Q.semuaContoh().slice(-60).reverse().forEach(x => { const o = document.createElement('option'); o.value = x.toko; d.appendChild(o); }); };
  // pindah ke menu Produksi dengan tampilan yang sama persis seperti contoh yang dipilih pembeli
  function pakaiContoh(i) {
    const c = contohAktif; if (!c) return; const p = c.pilihan[i], dp = H.dipakai(Q.resepContoh(c, i));
    if (dp && String(dp.toko).toLowerCase() !== c.toko.toLowerCase()) { alert(`Tampilan ini baru saja dipakai ${H.kode(dp)}. Tekan Unduh paket contoh lagi untuk mendapat pengganti.`); return; }
    lepasEdisi(); Object.assign(atur, { jenis: 'kombo', edisi: 'toko', toko: c.toko, ig: '', bhs: 'id', kertas: 'a4', hal: '0', kunci: true, palet: p.palet, sampul: p.sampul, bingkai: p.bingkai, seed: p.seed });
    tulisKeForm(); bukaMenu('produksi'); segarkan(true); status(`${c.toko}, pilihan ${i + 1}. Isi Instagram tokonya bila ada, lalu buat kit.`); $('toko').scrollIntoView({ block: 'center' });
  }
  function renderKilat() { const c = Q.kilatGambar(), k = $('kvKilat').getContext('2d'); k.drawImage(c, 0, 0, 540, 675); }
  async function salin(t, b) { try { await navigator.clipboard.writeText(t.value); } catch (e) { t.select(); document.execCommand('copy'); } const l = b.textContent; b.textContent = 'Tersalin'; setTimeout(() => { b.textContent = l; }, 1200); }
  async function salinTeks(s, b) { const t = document.createElement('textarea'); t.value = s; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); await salin(t, b); t.remove(); }
  function pasangPromosi() {
    Object.entries(Q.tema).forEach(([k, v]) => $('pTema').add(new Option(v.nama, k))); $('pTema').value = Q.atur.tema; $('pTahap').value = Q.atur.tahap; $('pToko').value = Q.atur.calon; $('pTesti').value = Q.atur.testimoni; $('pJam').value = Q.atur.jam; $('pKembali').checked = !!Q.atur.uangKembali; isiNamaLama(); const cl = Q.atur.calon.toLowerCase(); contohAktif = cl && Q.semuaContoh().some(x => x.toko.toLowerCase() === cl) ? Q.contoh(Q.atur.calon) : null;
    let td = 0; const ubah = (k, v, lama) => { Q.atur[k] = v; Q.simpan(); clearTimeout(td); td = setTimeout(renderPromosi, lama || 0); };
    $('pTema').onchange = e => ubah('tema', e.target.value); $('pTahap').onchange = e => ubah('tahap', e.target.value); $('pMusim').onchange = e => ubah('musim', e.target.value); $('pTesti').onchange = e => ubah('testimoni', e.target.value);
    $('pJam').onchange = e => { ubah('jam', e.target.value.trim() || Q.JAM); e.target.value = Q.atur.jam; }; $('pKembali').onchange = e => { ubah('uangKembali', e.target.checked); renderTeks(); };
    let tc = 0; $('pToko').oninput = e => { Q.atur.calon = e.target.value.trim().replace(/\s+/g, ' '); Q.simpan(); clearTimeout(tc); tc = setTimeout(() => { const n = Q.atur.calon.toLowerCase(), a = n && Q.semuaContoh().find(x => x.toko.toLowerCase() === n); contohAktif = a ? Q.contoh(Q.atur.calon) : null; renderContoh(); renderDM(); renderKilat(); }, 500); };
    $('btnContoh').onclick = buatContoh; $('btnPakai1').onclick = () => pakaiContoh(0); $('btnPakai2').onclick = () => pakaiContoh(1); $('btnDMSampul').onclick = e => salinTeks(Q.dm()[2][1], e.target); $('btnDMHalaman').onclick = e => salinTeks(Q.dm()[3][1], e.target); $('btnKilatGaya').onclick = () => { Q.atur.gaya = ((+Q.atur.gaya || 0) + 1) % 8; Q.simpan(); renderKilat(); };
    const slug = () => KTT.slug(Q.atur.calon || Q.atur.toko);
    $('btnKilatGambar').onclick = () => jalankan('Sampul Kilat', async () => KTT.unduh(await P.kePng(Q.kilatGambar()), `sampul-kilat-${slug()}.png`));
    const video = (m, n) => jalankan('Membuat video', async l => { berhentiReel(); const h = await Q.video(m, l); KTT.unduh(h.blob, `${n}.${h.ext}`); });
    $('btnKilatVideo').onclick = () => video(Q.kilat, `sampul-kilat-${slug()}`); $('btnReel').onclick = () => video(Q.reel(Q.atur.tema), `reels-${Q.atur.tema}`);
    $('btnCarousel').onclick = () => jalankan('Membuat carousel', l => Q.unduhSemua(Q.atur.tema, l)); $('btnProfil').onclick = () => jalankan('Membuat bahan profil', l => Q.unduhProfil(l)); $('btnSalinDM').onclick = e => salinTeks(Q.skripDM(), e.target);
    $('btnPutar').onclick = () => { if (putar) { berhentiReel(); return; } const m = Q.reel(Q.atur.tema), k = $('kvReel'), x = k.getContext('2d'); k.hidden = false; $('btnPutar').textContent = 'Berhenti'; const a = performance.now(); const l = () => { const t = ((performance.now() - a) / 1000) % (m.durasi + 0.6); x.setTransform(0.4, 0, 0, 0.4, 0, 0); m.gambar(x, Math.min(t, m.durasi - 0.01)); putar = requestAnimationFrame(l); }; l(); };
    document.querySelectorAll('#menu button').forEach(b => { b.onclick = () => bukaMenu(b.dataset.m); });
  }

  /* ---------- musim buatan sendiri ---------- */
  const CONTOH_MUSIM = { id: '', nama: '17 Agustus', en: 'Independence Day', ucapan: 'Dirgahayu Indonesia', ucapanEn: 'Happy Independence Day', pesan: 'Merdeka! Terus rukun dan semangat', pesanEn: 'Happy birthday, Indonesia', usia: '4-9', warna1: '#C8372D', warna2: '#E9A92B', lembar: 'ikon_agustusan', ikon: '', kata: 'MERDEKA | FREEDOM\nBENDERA | FLAG\nPAHLAWAN | HERO\nLOMBA | CONTEST\nKERUPUK | CRACKER\nKARUNG | SACK\nTAMBANG | ROPE\nPIALA | TROPHY\nMERAH | RED\nPUTIH | WHITE\nGAPURA | GATE\nUPACARA | CEREMONY' };
  const MU = { nama: 'muNama', en: 'muEn', ucapan: 'muUcapan', ucapanEn: 'muUcapanEn', pesan: 'muPesan', pesanEn: 'muPesanEn', usia: 'muUsia', warna1: 'muW1', warna2: 'muW2', kata: 'muKata', lembar: 'muLembar', ikon: 'muIkon' };
  function isiDlgMusim(id) { const a = R.musimSendiri(), s = $('muPilih'); s.innerHTML = ''; s.add(new Option('Musim baru (contoh: 17 Agustus)', '')); a.forEach(m => s.add(new Option(m.nama, m.id))); s.value = id || ''; const m = a.find(x => x.id === id) || CONTOH_MUSIM, l = $('muLembar'); l.innerHTML = ''; l.add(new Option('Pakai 12 gambar baru di bawah', 'baru')); KTT.pustakaLembar.filter(e => e.jenis === 'ikon' && !/^ikon_musim_/.test(e.id)).forEach(e => l.add(new Option(e.nama + (L.pustaka.ada(e.id) ? '' : ' (gambar belum diunggah)'), e.id))); Object.entries(MU).forEach(([k, el]) => { $(el).value = m[k] || ''; }); if (/^ikon_musim_/.test(m.lembar || '')) l.value = 'baru'; $('lblMuIkon').hidden = l.value !== 'baru'; $('btnMuHapus').hidden = !id; }
  function simpanMusim() {
    const m = {}; Object.entries(MU).forEach(([k, el]) => { m[k] = $(el).value.trim(); }); const kata = m.kata.split('\n').filter(x => x.trim());
    if (!m.nama || kata.length < 10) { alert(!m.nama ? 'Isi nama musim dulu.' : 'Daftar kata paling sedikit 10 baris.'); return; }
    const a = R.musimSendiri(), id = $('muPilih').value || KTT.slug(m.nama).slice(0, 24) + '-' + Date.now().toString(36).slice(-4); m.id = id;
    if (m.lembar === 'baru') { if (m.ikon.split('\n').filter(x => x.trim()).length !== 12) { alert('Isi tepat 12 baris gambar, atau pilih lembar ikon yang sudah ada.'); return; } m.lembar = 'ikon_musim_' + id; }
    const i = a.findIndex(x => x.id === id); if (i >= 0) a[i] = m; else a.push(m); R.simpanMusimSendiri(a);
    if (m.ikon && !KTT.pustakaLembar.some(e => e.id === m.lembar)) KTT.pustakaLembar.push({ id: m.lembar, jenis: 'ikon', nama: 'Musim: ' + m.nama, isi: m.ikon.split('\n').filter(x => x.trim()).map(b => b.split('|').map(x => x.trim())).map(b => [b[0], b[1] || b[0], b[2] || b[1] || b[0]]) });
    P.lupakanContoh(); atur.jenis = 'musim'; atur.musim = 'musim-x-' + id; lepasEdisi(); isiMusim(); tulisKeForm(); $('dlgMusim').close(); segarkan(true); status('Musim disimpan.');
  }

  /* ---------- pasang ---------- */
  function pasang() {
    ['bhs', 'kertas', 'hal', 'dpi'].forEach(k => { $(k).onchange = () => { atur[k] = $(k).value; segarkan(); }; });
    // mengubah produk, edisi, atau tampilan berarti bukan lagi edisi lama yang sedang dibuka
    ['jenis', 'format', 'paket', 'musim', 'edisi', 'palet', 'sampul', 'bingkai'].forEach(k => { $(k).onchange = () => { lepasEdisi(); atur[k] = $(k).value; segarkan(); }; });
    let tt = 0; ['toko', 'ig'].forEach(k => { $(k).oninput = () => { lepasEdisi(); atur[k] = $(k).value; clearTimeout(tt); tt = setTimeout(() => segarkan(true), 500); }; }); $('ig').onblur = () => { atur.ig = rapiIg($('ig').value); $('ig').value = atur.ig; };
    $('kitBonus').checked = P.bonusAktif(); $('sudahPeriksa').onchange = e => { const k = resep().paket; P.tandaiPeriksa(k, e.target.checked); if (k === 'musim-ramadan') $('kitBonus').checked = P.bonusAktif(); segarkan(true); }; $('kitPerintis').checked = H.perintis() < P.BATAS_PERINTIS;
    pasangPromosi(); $('btnMusim').onclick = () => { isiDlgMusim(''); $('dlgMusim').showModal(); }; $('muPilih').onchange = e => isiDlgMusim(e.target.value); $('muLembar').onchange = e => { $('lblMuIkon').hidden = e.target.value !== 'baru'; }; $('btnMuTutup').onclick = () => $('dlgMusim').close(); $('btnMuSimpan').onclick = simpanMusim;
    $('btnMuHapus').onclick = () => { const id = $('muPilih').value; if (id && confirm('Hapus musim ini?')) { R.simpanMusimSendiri(R.musimSendiri().filter(m => m.id !== id)); isiMusim(); atur.musim = 'musim-ramadan'; isiDlgMusim(''); segarkan(); } };
    $('seed').onchange = () => { lepasEdisi(); atur.seed = Math.max(1, Math.round(+$('seed').value || 1)); segarkan(); };
    $('btnAcak').onclick = acakBaru;
    $('kunci').onchange = () => { atur.kunci = $('kunci').checked; segarkan(); };
    $('lihatKunci').onchange = () => renderPratinjau();
    $('btnSemua').onclick = () => { semua = true; renderPratinjau(); };
    $('pilihTeks').onchange = renderTeks;
    $('btnSalin').onclick = async () => { try { await navigator.clipboard.writeText($('teks').value); status('Teks disalin.'); } catch (e) { $('teks').select(); document.execCommand('copy'); status('Teks disalin.'); } };
    // nama anak hanya untuk file produk pesanan custom; kit, bahan jualan, sampul, dan sampler selalu tanpa nama
    const tanpaNama = fn => async l => { const n = P.namaAnak; P.namaAnak = ''; try { return await fn(l); } finally { P.namaAnak = n; } };
    $('namaAnak').value = ''; P.namaAnak = '';
    $('namaAnak').oninput = () => { P.namaAnak = $('namaAnak').value.trim(); segarkan(); };
    $('btnProduk').onclick = () => jalankan(P.namaAnak ? `Membuat produk custom untuk ${P.namaAnak}` : 'Membuat produk', l => P.unduhProduk(resep(), l));
    $('btnKit').onclick = buatKit; $('btnKitContoh').onclick = () => jalankan('Membuat kit contoh', l => P.unduhKitContoh(resep(), l));
    $('btnBahan').onclick = () => jalankan('Membuat bahan jualan', tanpaNama(l => P.unduhBahanPemilik(resep(), l)));
    $('btnSampul').onclick = () => jalankan('Membuat sampul', tanpaNama(() => P.unduhSampul(resep())));
    $('btnSampler').onclick = () => jalankan('Membuat paket gratis', tanpaNama(l => P.unduhSampler(resep(), l)));
    $('btnPrev').onclick = () => bukaBesar(idxBesar - 1); $('btnNext').onclick = () => bukaBesar(idxBesar + 1);
    $('btnTutupBesar').onclick = () => $('dlgBesar').close();
    $('btnKata').onclick = () => { tampilKata(); $('dlgKata').showModal(); };
    $('pilihKata').onchange = tampilKata;
    $('btnKataBawaan').onclick = () => { R.kembalikanKata($('pilihKata').value); tampilKata(); P.lupakanContoh(); segarkan(); };
    $('btnSimpanKata').onclick = () => { const k = $('pilihKata').value, v = $('isiKata').value; if (v.trim()) R.simpanKata({ [k]: v }); else R.kembalikanKata(k); $('dlgKata').close(); P.lupakanContoh(); segarkan(); status('Bank kata disimpan.'); };
    $('btnTutupKata').onclick = () => $('dlgKata').close();
  }
  function infoPustaka() {
    const p = R.item.filter(x => x.sumber === 'pustaka').length, ada = e => L.pustaka.ada(e.id), semua = KTT.pustakaLembar.filter(e => R.lembarPustaka[e.id] || ['ikon_ramadan', 'ikon_imlek', 'ikon_iduladha', 'reseller_meja'].includes(e.id) || /^ikon_musim_/.test(e.id)), kurang = semua.filter(e => !ada(e));
    $('infoPustaka').innerHTML = `${semua.length - kurang.length} dari ${semua.length} lembar gambar sudah diunggah${p ? `, ${p} gambar berwarna ikut dipakai` : ''}.${kurang.length ? ' Sisanya memakai ikon garis. Untuk melengkapi: buka Pustaka ilustrasi di <a href="lembar.html">Pabrik Lembar</a>, salin prompt tiap lembar ke Gemini, lalu unggah hasilnya satu kali.<br><b>Belum ada:</b> ' : ''}`;
    kurang.forEach((e, i) => { const s = document.createElement('span'); s.textContent = (i ? ', ' : '') + e.nama; $('infoPustaka').appendChild(s); });
  }

  async function mulai() {
    status('Memuat...');
    try { if (L && L.pustaka) await L.pustaka.muatSemua(); } catch (e) { console.warn('pustaka', e); }
    R.susunItem(); infoPustaka();
    await R.siapFont(); await R.siapFontMusim();
    isiPilihan(); isiKataDialog(); tulisKeForm(); pasang(); segarkan(true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})();
