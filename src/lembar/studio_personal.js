/* Pabrik Lembar · 📚 Paket Latihan Besar, 🎁 Studio Personal (nama anak, daftar nama, pesta, pesanan, formulir WA),
   dan tambahan teks promosi (QR "kertas membuka HP", jumlah latihan unik, template WA untuk produk personal). */
(function () {
  const L = KTT.L;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const status = t => { const s = $('status'); if (s) s.textContent = t || ''; };
  const slug = s => (KTT.slug ? KTT.slug(s) : String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-'));
  const ambilLS = (k, b) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || b; } catch (e) { return b; } };
  const taruhLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  // tombol di kepala
  const kepala = $('btnPromosi').parentNode;
  const tombol = (id, teks, judul) => { const b = document.createElement('button'); b.id = id; b.textContent = teks; b.title = judul; kepala.insertBefore(b, $('btnPromosi')); return b; };
  const btnLatihan = tombol('btnLatihan', '📚 Latihan Besar', 'Paket latihan dengan halaman yang semuanya berbeda');
  const btnPersonal = tombol('btnPersonal', '🎁 Studio Personal', 'Produk bernama anak, pesanan, dan formulir WA');

  function dialog(id, html) {
    const d = document.createElement('dialog'); d.id = id; d.innerHTML = html; d.style.maxWidth = '860px'; d.style.width = '92vw';
    document.body.appendChild(d); return d;
  }

  /* ======================= 📚 PAKET LATIHAN BESAR ======================= */
  const JENIS = {
    labirin: { nama: 'Labirin', opsi: (i, t) => ({ tingkat: t, bentuk: ['kotak', 'hati', 'bintang', 'kucing', 'rumah'][i % 5] }) },
    carikata: { nama: 'Cari Kata', opsi: (i, t) => ({ tingkat: t, tema: L.tema[i % L.tema.length].id }) },
    tts: { nama: 'TTS Bergambar', opsi: (i, t) => ({ tingkat: t, tema: L.tema[i % L.tema.length].id }) },
    sudoku: { nama: 'Sudoku Bergambar', opsi: (i, t) => ({ tingkat: t, tema: L.tema[i % L.tema.length].id }) },
    tambah: { mesin: 'berhitung', nama: 'Latihan Penjumlahan', opsi: (i, t) => ({ format: 'latihan', operasi: 'tambah', tingkat: t }) },
    kurang: { mesin: 'berhitung', nama: 'Latihan Pengurangan', opsi: (i, t) => ({ format: 'latihan', operasi: 'kurang', tingkat: t }) },
    campur: { mesin: 'berhitung', nama: 'Latihan Tambah & Kurang', opsi: (i, t) => ({ format: 'latihan', operasi: 'campur', tingkat: t }) },
    kali: { mesin: 'berhitung', nama: 'Latihan Perkalian', opsi: (i, t) => ({ format: 'latihan', operasi: 'kali', tingkat: t }) },
    hitung_gambar: { mesin: 'berhitung', nama: 'Hitung Gambar (TK)', opsi: (i, t) => ({ format: 'gambar', operasi: i % 2 ? 'tambah' : 'hitung', tingkat: t, tema: L.tema[i % L.tema.length].id }) },
    sandi: { nama: 'Sandi Rahasia', opsi: i => ({ jenis: i % 2 ? 'angka' : 'simbol' }) },
    jam: { nama: 'Membaca Jam', opsi: (i, t) => ({ format: ['baca', 'gambar', 'campur'][i % 3], tingkat: t }) },
    uang: { nama: 'Mengenal Uang', opsi: (i, t) => ({ format: i % 2 ? 'kembalian' : 'hitung', tingkat: t, tema: 'makanan' }) },
    deduksi: { nama: 'Siapa Pelakunya? (logika)', opsi: (i, t) => ({ tingkat: t === 'mudah' ? 'mudah' : 'sedang' }) },
    pesanan: { mesin: 'alat_peran', nama: 'Kartu Pesanan Warung', opsi: (i, t) => ({ varian: 'pesanan', tingkat: t === 'mudah' ? 'mudah' : 'sulit' }) }
  };
  const dL = dialog('dlgLatihan', `
    <div class="baris-alat"><h3 style="margin:0">📚 Paket Latihan Besar</h3><span style="flex:1"></span><button id="lTutup">Tutup</button></div>
    <div class="ringkas" style="margin:6px 0 10px">Setiap halaman dibuat dari soal acak yang berbeda dan diperiksa satu per satu supaya tidak ada yang kembar. Kunci jawaban, sertifikat, dan QR stiker hadiah Taman Main ikut otomatis.</div>
    <div class="isian">
      <label>Jenis latihan<select id="lJenis">${Object.entries(JENIS).map(([k, j]) => `<option value="${k}">${j.nama}</option>`).join('')}</select></label>
      <label>Tingkat<select id="lTingkat"><option value="bertingkat">Bertingkat (mudah → sulit)</option><option value="mudah">Mudah</option><option value="sedang">Sedang</option><option value="sulit">Sulit</option></select></label>
      <label>Jumlah halaman<input id="lJumlah" type="number" min="5" max="400" value="100"></label>
      <label>Judul (kosong = otomatis)<input id="lJudul" placeholder="mis. 100 Labirin Pak RT"></label>
      <label>Usia<input id="lUsia" value="4–8"></label>
    </div>
    <div style="display:flex;gap:8px;margin-top:10px"><button id="lSusun" class="utama">Susun paket</button><span id="lPesan" class="ringkas" style="align-self:center"></span></div>`);
  $('lTutup').onclick = () => dL.close();
  btnLatihan.onclick = () => dL.showModal();
  $('lSusun').onclick = async () => {
    const jk = $('lJenis').value, j = JENIS[jk], N = Math.max(5, Math.min(400, Number($('lJumlah').value) || 50)), tg = $('lTingkat').value, mesin = j.mesin || jk;
    const tingkatKe = i => tg !== 'bertingkat' ? tg : i < N / 3 ? 'mudah' : i < 2 * N / 3 ? 'sedang' : 'sulit';
    const judul = $('lJudul').value.trim() || `${N} ${j.nama} Pak RT`;
    const paket = Object.assign(L.paketBaru(), {
      profil: 'lfl', lini: 'anak', judul: { id: judul, en: judul }, subjudul: { id: `${N} lembar, tidak ada yang sama · lengkap dengan kunci jawaban`, en: `${N} unique pages with answer key` },
      bingkai: 'biasa', usia: $('lUsia').value.trim(), kataKunci: 'LATIHAN', tokohCover: 'pipit_berpikir', palet: { id: 'mint' }, latihanBesar: { jumlah: N, jenis: j.nama },
      deskripsi: { id: `${N} lembar ${j.nama.toLowerCase()} untuk anak, setiap halaman berbeda (dibuat dan diperiksa satu per satu), ${tg === 'bertingkat' ? 'tingkat kesulitan naik bertahap dari mudah ke sulit, ' : ''}lengkap dengan kunci jawaban, sertifikat, dan QR stiker hadiah Taman Main.` }
    });
    paket.halaman = [];
    const sidik = new Set(); let ulang = 0;
    $('lPesan').textContent = 'Menyusun…';
    for (let i = 0; i < N; i++) {
      const hal = { mesin, opsi: j.opsi(i, tingkatKe(i)), seedTambah: i };
      for (let c = 0; c < 25; c++) {
        const siap = L.siapkanHalaman(paket, hal, i);
        const kunci = JSON.stringify(siap ? siap.data : i);
        if (!sidik.has(kunci)) { sidik.add(kunci); break; }
        hal.seedTambah += 1000; ulang++;
      }
      paket.halaman.push(hal);
      if (i % 25 === 0) { $('lPesan').textContent = `Memeriksa halaman ${i + 1}/${N}…`; await new Promise(r => setTimeout(r, 0)); }
    }
    paket.halaman.push({ mesin: 'sertifikat', opsi: { judul: { id: 'Juara Latihan', en: 'Practice Champion' } } }, { mesin: 'qr_hadiah', opsi: { hadiah: 'latihan', judul: 'Latihan Tuntas!' } });
    KTT._lembar.paket = paket;
    $('lPesan').textContent = `Selesai: ${N} halaman unik${ulang ? ` (${ulang} hasil kembar diganti)` : ''}. Lihat di pratinjau, lalu Unduh PDF.`;
  };

  /* ======================= 🎁 STUDIO PERSONAL ======================= */
  const resepPersonal = () => Object.entries(L.resep).sort((a, b) => (b[1].personal ? 1 : 0) - (a[1].personal ? 1 : 0));
  const namaResep = r => r.nama.replace(/\{nama\}/g, '(nama)');
  const dP = dialog('dlgPersonal', `
    <div class="baris-alat"><h3 style="margin:0">🎁 Studio Personal</h3><span style="flex:1"></span><button id="pTutup">Tutup</button></div>
    <div class="ringkas" style="margin:6px 0 10px">Nama anak muncul di sampul, kolom "Nama" setiap halaman, sertifikat, dan teks bertanda {nama}. Nama tidak disimpan kecuali di daftar pesanan, dan otomatis dihapus saat pesanan ditandai selesai.</div>
    <div class="isian">
      <label class="penuh">Produk<select id="pResep">${resepPersonal().map(([k, r]) => `<option value="${k}">${esc(namaResep(r))}</option>`).join('')}</select></label>
      <label>Mode<select id="pMode"><option value="satu">Satu anak</option><option value="daftar">Daftar nama (Paket Kelas)</option><option value="pesta">Pesta ulang tahun (tuan rumah + tamu)</option></select></label>
      <label>Nama anak<input id="pNama" placeholder="mis. Aisyah"></label>
      <label>Usia<input id="pUsia" placeholder="6"></label>
      <label>Dari (pemberi, opsional)<input id="pPemberi" placeholder="mis. Tante Rina"></label>
      <label class="penuh" id="pDaftarL" hidden>Daftar nama (satu per baris)<textarea id="pDaftar" rows="5" placeholder="Aisyah&#10;Bima&#10;Citra"></textarea></label>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
      <button id="pEditor">Lihat di editor</button>
      <button id="pSampul">Unduh pratinjau sampul (PNG)</button>
      <button id="pBuat" class="utama">Buat PDF / ZIP</button>
      <button id="pCatat">＋ Catat sebagai pesanan</button>
      <span id="pPesan" class="ringkas" style="align-self:center"></span>
    </div>
    <h3 style="margin:16px 0 6px">Pesanan</h3>
    <div id="pDaftarPesanan" class="ringkas"></div>
    <h3 style="margin:16px 0 6px">Formulir Data Anak (WA)</h3>
    <div class="ringkas" style="margin-bottom:6px">PDF satu halaman yang diunggah sebagai file produk di lynk. Pembeli menekan tombol atau memindai QR, lalu WA terbuka dengan pesan yang sudah terisi.</div>
    <div class="isian">
      <label>Nomor WA penjual (format 62…)<input id="pWa" placeholder="6281234567890"></label>
      <label>Janji waktu kirim<input id="pSla" value="maksimal 1×24 jam"></label>
    </div>
    <div style="margin-top:8px"><button id="pFormulir">Unduh Formulir Data Anak (PDF)</button></div>`);
  $('pTutup').onclick = () => dP.close();
  const cfg = ambilLS('lembar_wa', {}); $('pWa').value = cfg.wa || ''; $('pSla').value = cfg.sla || 'maksimal 1×24 jam';
  ['pWa', 'pSla'].forEach(id => $(id).addEventListener('change', () => taruhLS('lembar_wa', { wa: $('pWa').value.replace(/\D/g, ''), sla: $('pSla').value.trim() })));
  $('pMode').onchange = () => {
    const m = $('pMode').value; $('pDaftarL').hidden = m === 'satu';
    $('pDaftarL').firstChild.textContent = m === 'pesta' ? 'Daftar tamu (satu per baris)' : 'Daftar nama (satu per baris)';
    if (m === 'pesta') $('pResep').value = 'ps_ulang_tahun';
  };
  btnPersonal.onclick = () => { tampilPesanan(); dP.showModal(); };
  const data = () => ({ nama: $('pNama').value.trim(), usia: $('pUsia').value.trim(), pemberi: $('pPemberi').value.trim() });
  const daftarNama = () => $('pDaftar').value.split('\n').map(s => s.trim()).filter(Boolean);
  function paketUntuk(kunci, personal) { const p = L.terapkanResep(kunci, 'id'); p.personal = personal; return p; }

  $('pEditor').onclick = () => {
    const d = data(); KTT._lembar.paket = paketUntuk($('pResep').value, d.nama ? d : { nama: 'Aisyah', usia: '6' });
    $('pPesan').textContent = d.nama ? 'Dibuka di editor.' : 'Dibuka dengan nama contoh "Aisyah" (cocok untuk gambar promosi).'; dP.close();
  };
  $('pSampul').onclick = async () => {
    const d = data(); if (!d.nama) return ($('pPesan').textContent = 'Isi nama anak dulu.');
    await L.emojiTM.siap;
    const p = paketUntuk($('pResep').value, d), semua = L.susun(p), c = L.renderHalaman(p, semua, 0, 1080 / L.ukuranKertas(p).w);
    c.toBlob(b => KTT.unduh(b, `pratinjau-sampul_${slug(d.nama)}.png`), 'image/png');
    $('pPesan').textContent = 'Pratinjau sampul diunduh. Kirim ke pembeli untuk cek ejaan nama.';
  };
  $('pBuat').onclick = async () => {
    const m = $('pMode').value, d = data(), b = $('pBuat'); b.disabled = true;
    try {
      if (m === 'satu') {
        if (!d.nama) throw new Error('Isi nama anak dulu.');
        const p = paketUntuk($('pResep').value, d);
        KTT.unduh(await L.buatPdf(p, {}, x => $('pPesan').textContent = `Membuat PDF ${Math.round(x * 100)}%`), `${slug(p.judul.id.replace(/\{nama\}/g, d.nama))}.pdf`);
      } else {
        const nama = daftarNama(); if (!nama.length) throw new Error('Isi daftar nama dulu.');
        const zip = new JSZip();
        if (m === 'pesta') {
          if (!d.nama) throw new Error('Isi nama anak yang berulang tahun.');
          $('pPesan').textContent = 'Paket tuan rumah…';
          zip.file(`Pesta-${slug(d.nama)}/Undangan-Label-Topi_${slug(d.nama)}.pdf`, await L.buatPdf(paketUntuk('ps_ulang_tahun', d)));
          for (let i = 0; i < nama.length; i++) { $('pPesan').textContent = `Lembar tamu ${i + 1}/${nama.length}…`; zip.file(`Pesta-${slug(d.nama)}/Tamu/${String(i + 1).padStart(2, '0')}_${slug(nama[i])}.pdf`, await L.buatPdf(paketUntuk('ps_tamu', { nama: nama[i], usia: d.usia }))); }
        } else {
          for (let i = 0; i < nama.length; i++) { $('pPesan').textContent = `PDF ${i + 1}/${nama.length}: ${nama[i]}…`; zip.file(`${String(i + 1).padStart(2, '0')}_${slug(nama[i])}.pdf`, await L.buatPdf(paketUntuk($('pResep').value, { nama: nama[i], usia: d.usia, pemberi: d.pemberi }))); }
        }
        KTT.unduh(await zip.generateAsync({ type: 'blob' }), `${m === 'pesta' ? 'Pesta-' + slug(d.nama) : 'Paket-Kelas'}_${nama.length}-nama.zip`);
      }
      $('pPesan').textContent = 'Selesai.';
    } catch (e) { console.error(e); $('pPesan').textContent = 'Gagal: ' + e.message; }
    b.disabled = false;
  };

  // ---------- pesanan ----------
  const STATUS = ['menunggu data', 'pratinjau dikirim', 'selesai'];
  const pesanan = () => ambilLS('lembar_pesanan', []);
  function tampilPesanan() {
    const ps = pesanan(), w = $('pDaftarPesanan');
    if (!ps.length) { w.textContent = 'Belum ada pesanan.'; return; }
    w.innerHTML = `<table style="width:100%;border-collapse:collapse">${ps.map((o, i) => `<tr style="border-bottom:1px solid #eee">
      <td>${esc(o.tgl)}</td><td><b>${esc(o.pembeli || '-')}</b></td><td>${esc(namaResep(L.resep[o.resep] || { nama: o.resep }))}</td>
      <td>${o.status === 'selesai' ? '<i>(nama dihapus)</i>' : esc([o.nama, (o.daftar || []).length ? (o.daftar.length + ' nama') : ''].filter(Boolean).join(' · '))}</td>
      <td><select data-i="${i}" data-a="status">${STATUS.map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
      <td>${o.status !== 'selesai' ? `<button data-i="${i}" data-a="muat">Muat</button>` : ''} <button data-i="${i}" data-a="hapus">✕</button></td></tr>`).join('')}</table>`;
    w.querySelectorAll('[data-a]').forEach(e => {
      const i = Number(e.dataset.i), a = e.dataset.a;
      if (a === 'status') e.onchange = () => { const ps2 = pesanan(); ps2[i].status = e.value; if (e.value === 'selesai') { delete ps2[i].nama; delete ps2[i].usia; delete ps2[i].pemberi; delete ps2[i].daftar; } taruhLS('lembar_pesanan', ps2); tampilPesanan(); };
      else e.onclick = () => {
        const ps2 = pesanan(), o = ps2[i];
        if (a === 'hapus') { if (!confirm('Hapus pesanan ini?')) return; ps2.splice(i, 1); taruhLS('lembar_pesanan', ps2); tampilPesanan(); }
        if (a === 'muat') { $('pResep').value = o.resep; $('pMode').value = o.mode || 'satu'; $('pMode').onchange(); $('pResep').value = o.resep; $('pNama').value = o.nama || ''; $('pUsia').value = o.usia || ''; $('pPemberi').value = o.pemberi || ''; $('pDaftar').value = (o.daftar || []).join('\n'); }
      };
    });
  }
  $('pCatat').onclick = () => {
    const pembeli = prompt('Nama pembeli / nomor WA / nomor pesanan lynk:'); if (pembeli === null) return;
    const d = data(), ps = pesanan();
    ps.unshift({ tgl: new Date().toISOString().slice(0, 10), pembeli, resep: $('pResep').value, mode: $('pMode').value, nama: d.nama, usia: d.usia, pemberi: d.pemberi, daftar: $('pMode').value === 'satu' ? [] : daftarNama(), status: d.nama || daftarNama().length ? 'pratinjau dikirim' : 'menunggu data' });
    taruhLS('lembar_pesanan', ps); tampilPesanan();
  };

  // ---------- formulir WA ----------
  $('pFormulir').onclick = async () => {
    const wa = $('pWa').value.replace(/\D/g, ''); if (!/^62\d{8,13}$/.test(wa)) return ($('pPesan').textContent = 'Isi nomor WA dengan format 62… (tanpa +, tanpa spasi).');
    const r = L.resep[$('pResep').value], produk = namaResep(r).replace(/^🎁 Personal · /, '').replace(/^★ /, '').replace(/ \((tuan rumah|per nama)\)$/, ''), mode = $('pMode').value;
    const isian = mode === 'pesta' ? ['Nama anak yang berulang tahun:', 'Ulang tahun ke-:', 'Daftar nama tamu (satu per baris):'] : mode === 'daftar' ? ['Nama sekolah/kelas:', 'Daftar nama murid (satu per baris):'] : ['Nama anak (sesuai ejaan):', 'Usia:', 'Dari (opsional, untuk kado):'];
    const pesan = `Halo, saya sudah membeli "${produk}".\n` + isian.map(x => x + ' ').join('\n') + '\nNomor pesanan lynk: ';
    const url = 'https://wa.me/' + wa + '?text=' + encodeURIComponent(pesan);
    const doc = new jspdf.jsPDF({ unit: 'mm', format: 'a5' }), W = 148;
    doc.setFillColor(76, 164, 165); doc.rect(0, 0, W, 34, 'F');
    doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(20); doc.text('Formulir Data Anak', 12, 17);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); doc.text('little finds by Lia - produk personal', 12, 26);
    doc.setTextColor(59, 47, 47); doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text(doc.splitTextToSize('Terima kasih sudah membeli ' + produk + '!', W - 24), 12, 46);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
    const langkah = ['1. Tekan tombol hijau di bawah (atau pindai QR). WhatsApp terbuka dengan pesan yang sudah terisi.', '2. Lengkapi data berikut, lalu kirim:', ...isian.map(x => '     - ' + x.replace(/:$/, '')), '3. Kami kirim pratinjau sampul untuk dicek ejaan namanya.', '4. Setelah Anda setujui, PDF final dikirim ' + ($('pSla').value.trim() || 'maksimal 1x24 jam').replace('×', 'x') + '.'];
    let y = 60; langkah.forEach(l => { const b = doc.splitTextToSize(l, W - 24); doc.text(b, 12, y); y += b.length * 4.6 + 1.2; });
    y += 4; doc.setFillColor(37, 211, 102); doc.roundedRect(12, y, W - 24, 14, 5, 5, 'F');
    doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text('Kirim data lewat WhatsApp', W / 2, y + 9, { align: 'center' });
    doc.link(12, y, W - 24, 14, { url });
    const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(), uk = 40, s = uk / n, qx = W / 2 - uk / 2, qy = y + 22;
    doc.setFillColor(0, 0, 0); for (let r2 = 0; r2 < n; r2++) for (let c = 0; c < n; c++) if (q.isDark(r2, c)) doc.rect(qx + c * s, qy + r2 * s, s, s, 'F');
    doc.setTextColor(120, 110, 115); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.text('atau pindai QR ini dengan kamera HP', W / 2, qy + uk + 5, { align: 'center' });
    doc.text('Nama anak hanya dipakai untuk membuat file dan tidak disimpan setelah pesanan selesai.', W / 2, 200, { align: 'center', maxWidth: W - 24 });
    KTT.unduh(doc.output('blob'), `Formulir-Data-Anak_${slug(produk)}.pdf`);
    $('pPesan').textContent = 'Formulir diunduh. Unggah sebagai file produk di lynk.';
  };

  /* ======================= tambahan teks promosi ======================= */
  const GRATIS_TM = new Set(['buah', 'labirin', 'mewarnai']);
  L.infoQrPaket = function (paket) {
    const main = [], hadiah = [];
    paket.halaman.forEach(h => {
      if (h.qr && h.qr.jenis === 'main') main.push(h.qr.tema);
      if (h.mesin === 'qr_hadiah') hadiah.push(L.infoHadiah((h.opsi || {}).hadiah || 'detektif').nama);
    });
    return { main: [...new Set(main)], hadiah: [...new Set(hadiah)] };
  };
  L.teksQr = function (paket) {
    const q = L.infoQrPaket(paket); if (!q.main.length && !q.hadiah.length) return '';
    const baris = ['📱 KERTAS YANG BISA "MEMBUKA" HP'];
    q.main.forEach(t => baris.push(`• Pindai QR di halamannya → langsung main ${L.namaGameTM[t] || t} di Taman Main${GRATIS_TM.has(t) ? ' (gratis)' : ''}.`));
    q.hadiah.forEach(h => baris.push(`• Selesaikan semua misi → pindai QR terakhir untuk stiker eksklusif "${h}" di Buku Stiker Taman Main. Stiker ini hanya ada di buku ini!`));
    if (q.main.some(t => !GRATIS_TM.has(t))) baris.push('(Permainan berbayar terbuka dengan akses gerbang Taman Main; stiker hadiah gratis untuk semua pembeli buku.)');
    return baris.join('\n');
  };
  L.teksPersonal = function (paket) {
    const sla = (ambilLS('lembar_wa', {}).sla) || 'maksimal 1×24 jam';
    return ['✨ DIBUAT KHUSUS DENGAN NAMA ANAK ANDA', 'Nama si kecil muncul di sampul, di setiap halaman, dan di sertifikatnya.', '', 'CARA PESAN', '1. Beli di sini.', '2. Buka "Formulir Data Anak" yang Anda terima, tekan tombol WhatsApp, lalu isi nama anak.', '3. Kami kirim pratinjau sampul untuk dicek ejaannya.', `4. PDF final dikirim ${sla}.`, '', '🎁 Cocok untuk kado ulang tahun, kenaikan kelas, dan hadiah keponakan.'].join('\n');
  };
  const bahan0 = L.bahanPromosi;
  L.bahanPromosi = async function (paket) {
    const lama = L.personalAktif; L.personalAktif = paket.personal || null;
    let h; try { h = await bahan0.apply(this, arguments); } finally { L.personalAktif = lama; }
    const b = h.berkas, qr = L.teksQr(paket), pers = paket.personalProduk || paket.personal;
    const lb = paket.latihanBesar ? `✓ ${paket.latihanBesar.jumlah} lembar ${paket.latihanBesar.jenis.toLowerCase()}, tidak ada yang sama (dibuat dan diperiksa satu per satu) + kunci jawaban` : '';
    const tambah = (f, teks, depan) => { if (teks && b[f]) b[f] = depan ? teks + '\n\n' + b[f] : b[f].replace(/\n*$/, '') + '\n\n' + teks + '\n'; };
    tambah('deskripsi.txt', lb, true); tambah('deskripsi.txt', qr); if (pers) tambah('deskripsi.txt', L.teksPersonal(paket));
    if (b['caption_ig.txt']) {
      let c = b['caption_ig.txt'];
      if (lb) c = c.replace('\n\n', '\n\n' + lb + '\n\n');
      if (qr) c = c.replace(/\n\n(Link|Tautan)/, m => '\n\n📱 Bonus: ada QR yang membuka permainan & stiker hadiah di Taman Main!' + m);
      if (pers) c = '🥹 Bayangkan wajah si kecil waktu melihat namanya sendiri di buku ini.\n\n' + c.replace(/\n\n(Link|Tautan)/, m => '\n\n✨ Dibuat khusus dengan nama anak. Cara pesan ada di link.' + m);
      b['caption_ig.txt'] = c;
    }
    if (pers) {
      const judul = L.datar(L.tb(paket.judul, 'id'), '').replace(/Sahabat|Aisyah/g, '(nama anak)');
      b['wa_template.txt'] = ['STATUS / SIARAN WA', `Buku dengan nama si kecil di sampulnya 🥹 "${judul}". Nama anak muncul di setiap halaman dan sertifikat. Cocok untuk kado! Pesan lewat link di bio Instagram ${KTT.merek.akun} atau balas pesan ini.`, '',
        'BALASAN: CARA PESAN', `Caranya mudah, Kak: 1) beli di lynk (link di bio ${KTT.merek.akun}), 2) buka Formulir Data Anak dan kirim nama si kecil lewat WA, 3) kami kirim pratinjau sampul, 4) PDF final dikirim ${(ambilLS('lembar_wa', {}).sla) || 'maksimal 1×24 jam'}.`, '',
        'BALASAN: BERAPA LAMA?', `PDF dikirim ${(ambilLS('lembar_wa', {}).sla) || 'maksimal 1×24 jam'} setelah Kakak menyetujui pratinjau sampulnya.`, '',
        'BALASAN: CONTOH HASIL', 'Ini contoh hasilnya dengan nama "Aisyah" (kirim gambar pratinjau dari folder promosi). Nama si kecil akan muncul di tempat yang sama.', '',
        'BALASAN: BISA BANYAK NAMA?', 'Bisa, Kak! Untuk satu kelas atau tamu ulang tahun, kirim daftar namanya. Setiap anak mendapat file dengan namanya sendiri.'].join('\n') + '\n';
    }
    return h;
  };
})();
