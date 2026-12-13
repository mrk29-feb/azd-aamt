/* Pabrik Reseller: halaman dashboard (pilihan resep, pratinjau, unduhan). */
(function () {
  'use strict';
  const R = KTT.R, P = R.produk, L = KTT.L;
  const $ = id => document.getElementById(id);
  const KUNCI_ATUR = 'ktt-reseller-atur';
  const D = (v, bhs) => R.datar(v, bhs);
  let atur = { jenis: 'paket', format: 'busy', paket: 'rumah', bhs: 'id', kertas: 'a4', hal: '0', dpi: '150', seed: 1 + Math.floor(Math.random() * 99999), edisi: 'reseller', kunci: true };
  try { Object.assign(atur, JSON.parse(localStorage.getItem(KUNCI_ATUR) || '{}')); } catch (e) { /* abaikan */ }
  const simpanAtur = () => { try { localStorage.setItem(KUNCI_ATUR, JSON.stringify(atur)); } catch (e) { /* abaikan */ } };
  const status = t => { $('status').textContent = t || ''; };

  // resep saat ini
  const resep = () => ({ jenis: atur.jenis, format: atur.format, paket: atur.paket, bhs: atur.bhs, kertas: atur.kertas, hal: +atur.hal || 0, dpi: +atur.dpi || 150, seed: +atur.seed || 1, edisi: atur.edisi, kunci: !!atur.kunci });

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
    $('jenis').querySelector('option[value="kombo"]').textContent = `Paket Lengkap ${P.jumlahKombo()} in 1`;
  }
  function tulisKeForm() {
    ['jenis', 'format', 'paket', 'bhs', 'kertas', 'hal', 'dpi', 'seed', 'edisi'].forEach(k => { if ($(k)) $(k).value = atur[k]; });
    $('kunci').checked = !!atur.kunci;
    const h = P.harga;
    $('hSatuan').value = h.satuan; $('hPaket').value = h.paket; $('hKombo').value = h.kombo; $('hLisensi').value = h.lisensi;
    $('uSatuan').value = h.usdSatuan; $('uPaket').value = h.usdPaket; $('uKombo').value = h.usdKombo;
  }
  function tampilkanBagian() {
    const j = atur.jenis;
    $('lblFormat').hidden = j !== 'satuan'; $('lblPaket').hidden = j !== 'paket';
    $('lblHal').style.visibility = j === 'sampler' ? 'hidden' : '';
    ['btnProduk', 'btnKit', 'btnBahan'].forEach(id => { $(id).hidden = j === 'sampler'; });
    $('btnSampler').classList.toggle('utama', j === 'sampler');
    const r = resep();
    if (j === 'sampler') { $('ringkasResep').textContent = `Paket gratis berisi sampul, katalog tiga paket, ${P.formatSampler().length} contoh kegiatan, dan halaman tawaran produk serta lisensi reseller dengan kode QR ke Instagram ${P.akun()}.`; return; }
    const d = P.daftarResep(r), n = d.reduce((a, f) => a + (r.hal || f.hal || 40), 0);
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
      if (r.jenis !== 'sampler') ['tumpukan', 'grid', 'kunci'].forEach(m => kanvas.push(P.mockup(r, contoh, m)));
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
    if (r.jenis === 'sampler') t = k === 'lisensi' ? P.lisensiReseller() : k === 'lisensiJual' ? P.teksLisensiJual() : teksSampler(r);
    else t = { reseller: () => P.teksReseller(r), promosi: () => P.captionReseller(r), lynk: () => P.teksLynkPemilik(r), etsy: () => P.teksEtsy(r), lisensiJual: () => P.teksLisensiJual(), lisensi: () => P.lisensiReseller() }[k]();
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
    const tombol = ['btnProduk', 'btnKit', 'btnBahan', 'btnSampul', 'btnSampler'].map($); tombol.forEach(b => { b.disabled = true; });
    const lapor = (t, p) => { $('progres').textContent = t; $('bilah').style.width = Math.round(Math.max(0, Math.min(1, p || 0)) * 100) + '%'; };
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

  /* ---------- pasang ---------- */
  function pasang() {
    ['jenis', 'format', 'paket', 'bhs', 'kertas', 'hal', 'dpi', 'edisi'].forEach(k => { $(k).onchange = () => { atur[k] = $(k).value; segarkan(); }; });
    $('seed').onchange = () => { atur.seed = Math.max(1, Math.round(+$('seed').value || 1)); segarkan(); };
    $('btnAcak').onclick = () => { atur.seed = 1 + Math.floor(Math.random() * 999999); $('seed').value = atur.seed; segarkan(); };
    $('kunci').onchange = () => { atur.kunci = $('kunci').checked; segarkan(); };
    $('lihatKunci').onchange = () => renderPratinjau();
    $('btnSemua').onclick = () => { semua = true; renderPratinjau(); };
    $('pilihTeks').onchange = renderTeks;
    $('btnSalin').onclick = async () => { try { await navigator.clipboard.writeText($('teks').value); status('Teks disalin.'); } catch (e) { $('teks').select(); document.execCommand('copy'); status('Teks disalin.'); } };
    const harga = () => { P.simpanHarga({ satuan: +$('hSatuan').value || 0, paket: +$('hPaket').value || 0, kombo: +$('hKombo').value || 0, lisensi: +$('hLisensi').value || 0, usdSatuan: +$('uSatuan').value || 0, usdPaket: +$('uPaket').value || 0, usdKombo: +$('uKombo').value || 0 }); renderTeks(); };
    ['hSatuan', 'hPaket', 'hKombo', 'hLisensi', 'uSatuan', 'uPaket', 'uKombo'].forEach(id => { $(id).onchange = harga; });
    // nama anak hanya untuk file produk pesanan custom; kit, bahan jualan, sampul, dan sampler selalu tanpa nama
    const tanpaNama = fn => async l => { const n = P.namaAnak; P.namaAnak = ''; try { return await fn(l); } finally { P.namaAnak = n; } };
    $('namaAnak').value = ''; P.namaAnak = '';
    $('namaAnak').oninput = () => { P.namaAnak = $('namaAnak').value.trim(); segarkan(); };
    $('btnProduk').onclick = () => jalankan(P.namaAnak ? `Membuat produk custom untuk ${P.namaAnak}` : 'Membuat produk', l => P.unduhProduk(resep(), l));
    $('btnKit').onclick = () => jalankan('Membuat kit reseller', tanpaNama(l => P.unduhKitReseller(resep(), l)));
    $('btnBahan').onclick = () => jalankan('Membuat bahan jualan', tanpaNama(l => P.unduhBahanPemilik(resep(), l)));
    $('btnSampul').onclick = () => jalankan('Membuat sampul', tanpaNama(() => P.unduhSampul(resep())));
    $('btnSampler').onclick = () => jalankan('Membuat paket gratis', tanpaNama(l => P.unduhSampler(resep(), l)));
    $('btnPrev').onclick = () => bukaBesar(idxBesar - 1); $('btnNext').onclick = () => bukaBesar(idxBesar + 1);
    $('btnTutupBesar').onclick = () => $('dlgBesar').close();
    $('btnKata').onclick = () => { tampilKata(); $('dlgKata').showModal(); };
    $('pilihKata').onchange = tampilKata;
    $('btnKataBawaan').onclick = () => { R.kembalikanKata($('pilihKata').value); tampilKata(); segarkan(); };
    $('btnSimpanKata').onclick = () => { const k = $('pilihKata').value, v = $('isiKata').value; if (v.trim()) R.simpanKata({ [k]: v }); else R.kembalikanKata(k); $('dlgKata').close(); segarkan(); status('Bank kata disimpan.'); };
    $('btnTutupKata').onclick = () => $('dlgKata').close();
  }
  function infoPustaka() {
    const p = R.item.filter(x => x.sumber === 'pustaka').length, k = R.item.filter(x => x.sumber === 'kode').length;
    $('infoPustaka').innerHTML = p
      ? `${p} gambar dari Pustaka ilustrasi <a href="lembar.html">Pabrik Lembar</a> ikut dipakai, ditambah ${k} ikon garis buatan kode.`
      : `Saat ini memakai ${k} ikon garis buatan kode. Bila lembar ikon (buah, hewan, kendaraan, sekolah, alam, mainan, makanan, dan lainnya) sudah diunggah di Pustaka ilustrasi <a href="lembar.html">Pabrik Lembar</a> pada browser ini, gambarnya ikut dipakai otomatis.`;
  }

  async function mulai() {
    status('Memuat...');
    try { if (L && L.pustaka) await L.pustaka.muatSemua(); } catch (e) { console.warn('pustaka', e); }
    R.susunItem(); infoPustaka();
    await R.siapFont();
    isiPilihan(); isiKataDialog(); tulisKeForm(); pasang(); segarkan(true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})();
