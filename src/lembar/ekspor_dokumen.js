/* Berkas tambahan paket: template Excel (.xlsx, dengan rumus) dan Word (.docx), serta kumpulan PNG
   (stiker, bingkai foto, wallpaper). Pustaka ExcelJS dan docx dimuat hanya saat dibutuhkan. */
window.KTT = window.KTT || {};
(function () {
  const L = KTT.L;
  const t = (id, en) => ({ id, en: en || id });

  const dimuat = {};
  L.muatSkrip = src => dimuat[src] || (dimuat[src] = new Promise((ok, gagal) => {
    const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => gagal(new Error('Gagal memuat ' + src)); document.head.appendChild(s);
  }));

  /* ---------- gaya Excel bersama ---------- */
  const RP = '"Rp"#,##0;[Red]-"Rp"#,##0;"–"';
  function warnaArgb(hex) { return 'FF' + String(hex || '#489496').replace('#', '').toUpperCase(); }
  function siapkanGaya(paket) {
    L.terapkanPalet(paket);
    return { aksen: warnaArgb(L.warna.aksen), muda: warnaArgb(L.warna.sorot1), latar: warnaArgb(L.warna.muda), font: L.byLia() ? 'Georgia' : 'Calibri' };
  }
  function kepalaTabel(ws, baris, judul, G) {
    const r = ws.getRow(baris);
    judul.forEach((j, i) => { const c = r.getCell(i + 1); c.value = j; c.font = { bold: true, color: { argb: 'FFFFFFFF' }, name: G.font }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: G.aksen } }; c.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }; });
    r.height = 22;
  }
  function judulLembar(ws, teks, sub, G, lebarKolom) {
    ws.getCell('A1').value = teks; ws.getCell('A1').font = { bold: true, size: 16, name: G.font, color: { argb: G.aksen } };
    if (sub) { ws.getCell('A2').value = sub; ws.getCell('A2').font = { italic: true, size: 10, name: G.font, color: { argb: 'FF7A6A72' } }; }
    (lebarKolom || []).forEach((w, i) => { ws.getColumn(i + 1).width = w; });
  }
  const validasiDaftar = (ws, rentang, rumus) => ws.dataValidations.add(rentang, { type: 'list', allowBlank: true, formulae: [rumus], showErrorMessage: true, errorTitle: 'Pilih dari daftar', error: 'Pilih salah satu pilihan di daftar.' });
  const isiKosong = (ws, dari, sampai, kolom, gaya) => { for (let r = dari; r <= sampai; r++) kolom.forEach(([k, fmt]) => { const c = ws.getCell(`${k}${r}`); if (fmt) c.numFmt = fmt; if (gaya && r % 2 === 0) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: gaya } }; }); };
  const kredit = () => `${L.byLia() ? 'byLia' : KTT.merek.toko} · ${KTT.merek.akun} · © ${new Date().getFullYear()} ${KTT.merek.kreator}. Untuk dipakai sendiri; dilarang dijual ulang.`;

  /* ======================= EXCEL: KEUANGAN USAHA & AFFILIATE ======================= */
  async function xlsxUmkm(paket) {
    await L.muatSkrip('vendor/exceljs.min.js');
    const G = siapkanGaya(paket), wb = new ExcelJS.Workbook();
    wb.creator = KTT.merek.kreator; wb.created = new Date();
    const N = 400;
    // Petunjuk
    const p = wb.addWorksheet('Petunjuk', { properties: { tabColor: { argb: G.aksen } } });
    judulLembar(p, 'Template Keuangan Usaha & Affiliate', kredit(), G, [4, 110]);
    // lembar dibuat sesuai urutan tampil
    const st = wb.addWorksheet('Pengaturan');
    const tr = wb.addWorksheet('Transaksi', { views: [{ state: 'frozen', ySplit: 4 }] });
    const km = wb.addWorksheet('Komisi', { views: [{ state: 'frozen', ySplit: 4 }] });
    const rk = wb.addWorksheet('Rekap', { properties: { tabColor: { argb: G.aksen } } });
    const dft = wb.addWorksheet('Daftar');
    ['1. Isi lembar Pengaturan: nama usaha, tahun, saldo awal, dan tarif estimasi pajak.',
      '2. Catat setiap uang masuk dan keluar di lembar Transaksi (satu baris satu transaksi). Kolom Bulan terisi otomatis.',
      '3. Affiliate: catat komisi per konten di lembar Komisi, ubah Status menjadi "Cair" saat masuk rekening dan isi tanggal cairnya.',
      '4. Lembar Rekap terisi otomatis: omzet, biaya, laba, komisi cair, dan estimasi pajak per bulan.',
      '5. Pilihan Jenis, Kategori, dan Platform ada di daftar tarik-turun. Ubah isi daftarnya di lembar Daftar bila perlu.',
      '',
      'Catatan pajak: kolom estimasi memakai tarif di Pengaturan (bawaan 0,5% dari omzet, skema PPh final UMKM orang pribadi).',
      'Ini hanya perkiraan untuk berjaga-jaga. Cek aturan terbaru di pajak.go.id atau tanyakan ke konsultan pajak.',
      'Komisi affiliate dari platform kadang sudah dipotong pajak oleh platformnya; simpan bukti potongnya.'
    ].forEach((s, i) => { const c = p.getCell(`B${4 + i}`); c.value = s; c.alignment = { wrapText: true }; c.font = { name: G.font, size: 11 }; });
    // Daftar
    judulLembar(dft, 'Daftar pilihan', 'Boleh ditambah atau diganti. Jangan ubah judul kolom.', G, [22, 26, 22, 14]);
    kepalaTabel(dft, 4, ['Jenis', 'Kategori', 'Platform / sumber', 'Status'], G);
    const kategori = ['Penjualan produk', 'Komisi affiliate', 'Jasa', 'Pemasukan lain', 'Bahan / stok', 'Ongkir', 'Iklan & promosi', 'Biaya admin platform', 'Peralatan', 'Internet & pulsa', 'Upah / gaji', 'Pengeluaran lain'];
    const platform = ['Shopee', 'TikTok Shop', 'Tokopedia', 'Lazada', 'Instagram', 'WhatsApp', 'Website / lynk', 'Offline', 'Lainnya'];
    ['Pemasukan', 'Pengeluaran'].forEach((v, i) => { dft.getCell(`A${5 + i}`).value = v; });
    kategori.forEach((v, i) => { dft.getCell(`B${5 + i}`).value = v; });
    platform.forEach((v, i) => { dft.getCell(`C${5 + i}`).value = v; });
    ['Pending', 'Cair', 'Batal'].forEach((v, i) => { dft.getCell(`D${5 + i}`).value = v; });
    // Pengaturan
    judulLembar(st, 'Pengaturan', 'Isi kolom kuning.', G, [34, 26]);
    [['Nama usaha', ''], ['Tahun', 2027], ['Saldo awal kas (Rp)', 0], ['Tarif estimasi pajak dari omzet', 0.005], ['Target omzet setahun (Rp)', 0]].forEach(([k, v], i) => {
      st.getCell(`A${4 + i}`).value = k; st.getCell(`A${4 + i}`).font = { bold: true, name: G.font };
      const c = st.getCell(`B${4 + i}`); c.value = v; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF1B8' } };
      if (i === 2 || i === 4) c.numFmt = RP; if (i === 3) c.numFmt = '0.0%';
    });
    // Transaksi
    judulLembar(tr, 'Transaksi', 'Satu baris satu transaksi. Contoh di baris 5–7 boleh dihapus.', G, [13, 14, 24, 18, 40, 16, 8]);
    kepalaTabel(tr, 4, ['Tanggal', 'Jenis', 'Kategori', 'Platform / sumber', 'Keterangan', 'Jumlah (Rp)', 'Bulan'], G);
    isiKosong(tr, 5, N + 4, [['A', 'dd/mm/yyyy'], ['F', RP]], G.latar);
    for (let r = 5; r <= N + 4; r++) tr.getCell(`G${r}`).value = { formula: `IF(A${r}="","",MONTH(A${r}))` };
    [[new Date(Date.UTC(2027, 0, 3)), 'Pemasukan', 'Komisi affiliate', 'Shopee', 'Contoh: komisi video review botol minum', 85000],
      [new Date(Date.UTC(2027, 0, 5)), 'Pengeluaran', 'Internet & pulsa', 'Lainnya', 'Contoh: paket data bulanan', 100000],
      [new Date(Date.UTC(2027, 0, 9)), 'Pemasukan', 'Penjualan produk', 'Website / lynk', 'Contoh: 3 paket worksheet', 105000]].forEach((row, i) => row.forEach((v, j) => { const c = tr.getCell(5 + i, j + 1); c.value = v; c.font = { italic: true, color: { argb: 'FF8A7D84' }, name: G.font }; }));
    validasiDaftar(tr, `B5:B${N + 4}`, '=Daftar!$A$5:$A$6');
    validasiDaftar(tr, `C5:C${N + 4}`, '=Daftar!$B$5:$B$30');
    validasiDaftar(tr, `D5:D${N + 4}`, '=Daftar!$C$5:$C$30');
    // Komisi
    judulLembar(km, 'Komisi affiliate', 'Status "Cair" + tanggal cair akan masuk ke Rekap.', G, [13, 16, 40, 16, 12, 13, 8]);
    kepalaTabel(km, 4, ['Tanggal', 'Platform', 'Produk / konten', 'Komisi (Rp)', 'Status', 'Tanggal cair', 'Bulan cair'], G);
    isiKosong(km, 5, 304, [['A', 'dd/mm/yyyy'], ['D', RP], ['F', 'dd/mm/yyyy']], G.latar);
    for (let r = 5; r <= 304; r++) km.getCell(`G${r}`).value = { formula: `IF(OR(E${r}<>"Cair",F${r}=""),"",MONTH(F${r}))` };
    validasiDaftar(km, 'B5:B304', '=Daftar!$C$5:$C$30'); validasiDaftar(km, 'E5:E304', '=Daftar!$D$5:$D$7');
    // Rekap
    judulLembar(rk, 'Rekap Bulanan', 'Terisi otomatis dari Transaksi dan Komisi.', G, [14, 18, 18, 18, 18, 20, 18]);
    kepalaTabel(rk, 4, ['Bulan', 'Omzet', 'Biaya', 'Laba', 'Komisi cair', 'Estimasi pajak', 'Saldo kas'], G);
    L.namaBulan.id.forEach((b, i) => {
      const r = 5 + i;
      rk.getCell(`A${r}`).value = b;
      rk.getCell(`B${r}`).value = { formula: `SUMIFS(Transaksi!$F:$F,Transaksi!$B:$B,"Pemasukan",Transaksi!$G:$G,${i + 1})` };
      rk.getCell(`C${r}`).value = { formula: `SUMIFS(Transaksi!$F:$F,Transaksi!$B:$B,"Pengeluaran",Transaksi!$G:$G,${i + 1})` };
      rk.getCell(`D${r}`).value = { formula: `B${r}-C${r}` };
      rk.getCell(`E${r}`).value = { formula: `SUMIFS(Komisi!$D:$D,Komisi!$G:$G,${i + 1})` };
      rk.getCell(`F${r}`).value = { formula: `B${r}*Pengaturan!$B$7` };
      rk.getCell(`G${r}`).value = { formula: i === 0 ? `Pengaturan!$B$6+D${r}` : `G${r - 1}+D${r}` };
      ['B', 'C', 'D', 'E', 'F', 'G'].forEach(k => { rk.getCell(`${k}${r}`).numFmt = RP; if (i % 2) rk.getCell(`${k}${r}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: G.latar } }; });
    });
    rk.getCell('A17').value = 'Total'; rk.getCell('A17').font = { bold: true, name: G.font };
    ['B', 'C', 'D', 'E', 'F'].forEach(k => { const c = rk.getCell(`${k}17`); c.value = { formula: `SUM(${k}5:${k}16)` }; c.numFmt = RP; c.font = { bold: true, name: G.font }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: G.muda } }; });
    rk.getCell('A19').value = 'Capaian target omzet'; rk.getCell('B19').value = { formula: 'IF(Pengaturan!$B$8>0,B17/Pengaturan!$B$8,"isi target di Pengaturan")' }; rk.getCell('B19').numFmt = '0%';
    rk.getCell('A20').value = 'Bulan paling ramai'; rk.getCell('B20').value = { formula: 'IF(MAX(B5:B16)=0,"-",INDEX(A5:A16,MATCH(MAX(B5:B16),B5:B16,0)))' };
    const buf = await wb.xlsx.writeBuffer();
    return [{ nama: 'Template_Keuangan_Usaha_Affiliate.xlsx', blob: new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }) }];
  }

  /* ======================= EXCEL: ARISAN & KAS ======================= */
  async function xlsxArisan(paket) {
    await L.muatSkrip('vendor/exceljs.min.js');
    const G = siapkanGaya(paket), wb = new ExcelJS.Workbook(); wb.creator = KTT.merek.kreator;
    const MAKS = 40, PUTARAN = 24;
    const p = wb.addWorksheet('Petunjuk', { properties: { tabColor: { argb: G.aksen } } });
    judulLembar(p, 'Pencatat Arisan & Kas', kredit(), G, [4, 110]);
    ['1. Pengaturan: nama arisan, iuran per putaran, tanggal mulai, dan saldo awal kas.',
      '2. Anggota: tulis nama dan nomor HP (maks. 40). Jumlah anggota dihitung otomatis.',
      '3. Jadwal: tanggal kocokan dan penerima tiap putaran. Jumlah yang diterima terhitung otomatis.',
      '4. Setoran: ketik 1 di kotak saat anggota sudah membayar iuran putaran itu. Kotak berubah hijau.',
      '5. Kas: catat pemasukan dan pengeluaran kas bersama (arisan, RT, komunitas). Saldo berjalan otomatis.',
      '6. Rekap: ringkasan untuk dibagikan ke grup setiap bulan.'].forEach((s, i) => { const c = p.getCell(`B${4 + i}`); c.value = s; c.font = { name: G.font, size: 11 }; });
    const st = wb.addWorksheet('Pengaturan');
    judulLembar(st, 'Pengaturan', 'Isi kolom kuning.', G, [30, 26]);
    [['Nama arisan / kelompok', ''], ['Iuran per putaran (Rp)', 100000], ['Tanggal mulai', new Date(Date.UTC(2027, 0, 10))], ['Saldo awal kas (Rp)', 0], ['Jumlah anggota', { formula: `COUNTA(Anggota!B5:B${4 + MAKS})` }]].forEach(([k, v], i) => {
      st.getCell(`A${4 + i}`).value = k; st.getCell(`A${4 + i}`).font = { bold: true, name: G.font };
      const c = st.getCell(`B${4 + i}`); c.value = v; if (i < 4) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF1B8' } };
      if (i === 1 || i === 3) c.numFmt = RP; if (i === 2) c.numFmt = 'dd/mm/yyyy';
    });
    const ag = wb.addWorksheet('Anggota', { views: [{ state: 'frozen', ySplit: 4 }] });
    judulLembar(ag, 'Anggota', '', G, [6, 30, 18, 30]);
    kepalaTabel(ag, 4, ['No', 'Nama', 'No. HP', 'Catatan'], G);
    for (let i = 1; i <= MAKS; i++) { ag.getCell(`A${4 + i}`).value = i; if (i % 2 === 0) ['A', 'B', 'C', 'D'].forEach(k => { ag.getCell(`${k}${4 + i}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: G.latar } }; }); }
    const jd = wb.addWorksheet('Jadwal', { views: [{ state: 'frozen', ySplit: 4 }] });
    judulLembar(jd, 'Jadwal & Penerima', '', G, [10, 16, 30, 20, 14]);
    kepalaTabel(jd, 4, ['Putaran', 'Tanggal kocokan', 'Penerima', 'Jumlah diterima', 'Sudah diterima'], G);
    for (let i = 1; i <= PUTARAN; i++) {
      const r = 4 + i; jd.getCell(`A${r}`).value = i; jd.getCell(`B${r}`).numFmt = 'dd/mm/yyyy';
      jd.getCell(`D${r}`).value = { formula: `IF(C${r}="","",Pengaturan!$B$5*Pengaturan!$B$8)` }; jd.getCell(`D${r}`).numFmt = RP;
    }
    validasiDaftar(jd, `C5:C${4 + PUTARAN}`, `=Anggota!$B$5:$B$${4 + MAKS}`); validasiDaftar(jd, `E5:E${4 + PUTARAN}`, '"Ya,Belum"');
    const sp = wb.addWorksheet('Setoran', { views: [{ state: 'frozen', xSplit: 2, ySplit: 4 }] });
    judulLembar(sp, 'Setoran Iuran', 'Ketik 1 bila sudah bayar.', G, [6, 26]);
    kepalaTabel(sp, 4, ['No', 'Nama', ...Array.from({ length: PUTARAN }, (_, i) => `P${i + 1}`), 'Total setor', 'Jumlah (Rp)'], G);
    const kolom = n => { let s = ''; n++; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
    const kAwal = kolom(2), kAkhir = kolom(1 + PUTARAN), kTot = kolom(2 + PUTARAN), kRp = kolom(3 + PUTARAN);
    for (let c = 3; c <= 2 + PUTARAN; c++) sp.getColumn(c).width = 5;
    sp.getColumn(3 + PUTARAN).width = 12; sp.getColumn(4 + PUTARAN).width = 16;
    for (let i = 1; i <= MAKS; i++) {
      const r = 4 + i;
      sp.getCell(`A${r}`).value = i; sp.getCell(`B${r}`).value = { formula: `IF(Anggota!B${r}="","",Anggota!B${r})` };
      sp.getCell(`${kTot}${r}`).value = { formula: `IF(B${r}="","",SUM(${kAwal}${r}:${kAkhir}${r}))` };
      sp.getCell(`${kRp}${r}`).value = { formula: `IF(B${r}="","",${kTot}${r}*Pengaturan!$B$5)` }; sp.getCell(`${kRp}${r}`).numFmt = RP;
    }
    const rT = 5 + MAKS;
    sp.getCell(`B${rT}`).value = 'Terkumpul per putaran (Rp)'; sp.getCell(`B${rT}`).font = { bold: true, name: G.font };
    for (let c = 3; c <= 2 + PUTARAN; c++) { const k = kolom(c - 1), cell = sp.getCell(`${k}${rT}`); cell.value = { formula: `SUM(${k}5:${k}${4 + MAKS})*Pengaturan!$B$5` }; cell.numFmt = '#,##0'; cell.alignment = { textRotation: 90 }; }
    sp.addConditionalFormatting({ ref: `${kAwal}5:${kAkhir}${4 + MAKS}`, rules: [{ type: 'cellIs', operator: 'equal', formulae: [1], style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFBFE3C5' } } } }] });
    const ks = wb.addWorksheet('Kas', { views: [{ state: 'frozen', ySplit: 4 }] });
    judulLembar(ks, 'Buku Kas', 'Saldo dihitung otomatis.', G, [13, 40, 16, 16, 18]);
    kepalaTabel(ks, 4, ['Tanggal', 'Uraian', 'Pemasukan', 'Pengeluaran', 'Saldo'], G);
    for (let r = 5; r <= 304; r++) {
      ks.getCell(`A${r}`).numFmt = 'dd/mm/yyyy'; ['C', 'D', 'E'].forEach(k => { ks.getCell(`${k}${r}`).numFmt = RP; });
      ks.getCell(`E${r}`).value = { formula: r === 5 ? 'IF(AND(C5="",D5=""),"",Pengaturan!$B$7+N(C5)-N(D5))' : `IF(AND(C${r}="",D${r}=""),"",LOOKUP(2,1/(E$5:E${r - 1}<>""),E$5:E${r - 1})+N(C${r})-N(D${r}))` };
    }
    const rk = wb.addWorksheet('Rekap', { properties: { tabColor: { argb: G.aksen } } });
    judulLembar(rk, 'Rekap', 'Bagikan ke grup setiap bulan.', G, [36, 22]);
    [['Jumlah anggota', { formula: 'Pengaturan!B8' }], ['Total iuran masuk (Rp)', { formula: `SUM(Setoran!${kRp}5:${kRp}${4 + MAKS})` }], ['Putaran sudah dikocok', { formula: `COUNTIF(Jadwal!E5:E${4 + PUTARAN},"Ya")` }],
      ['Kas: total pemasukan (Rp)', { formula: 'SUM(Kas!C5:C304)' }], ['Kas: total pengeluaran (Rp)', { formula: 'SUM(Kas!D5:D304)' }], ['Kas: saldo saat ini (Rp)', { formula: 'Pengaturan!B7+SUM(Kas!C5:C304)-SUM(Kas!D5:D304)' }]].forEach(([k, v], i) => {
      rk.getCell(`A${4 + i}`).value = k; rk.getCell(`A${4 + i}`).font = { bold: true, name: G.font }; const c = rk.getCell(`B${4 + i}`); c.value = v; if (/Rp/.test(k)) c.numFmt = RP;
    });
    const buf = await wb.xlsx.writeBuffer();
    return [{ nama: 'Pencatat_Arisan_dan_Kas.xlsx', blob: new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }) }];
  }

  /* ======================= WORD: CV & SURAT LAMARAN ======================= */
  async function docxCv(paket) {
    await L.muatSkrip('vendor/docx.min.js');
    const D = window.docx, FONT = 'Calibri';
    const run = (text, o) => new D.TextRun(Object.assign({ text, font: FONT, size: 22 }, o || {}));
    const para = (anak, o) => new D.Paragraph(Object.assign({ children: Array.isArray(anak) ? anak : [anak], spacing: { after: 80 } }, o || {}));
    const judulBagian = teks => new D.Paragraph({ children: [run(teks.toUpperCase(), { bold: true, size: 24, color: '2E1F28' })], spacing: { before: 240, after: 100 }, border: { bottom: { style: D.BorderStyle.SINGLE, size: 6, color: '999999', space: 2 } }, keepNext: true });
    const poin = teks => new D.Paragraph({ children: [run(teks)], bullet: { level: 0 }, spacing: { after: 40 } });
    // lebar area teks A4 dengan margin 1100 twip = 11906 − 2200 = 9706
    const baris2 = (kiri, kanan, tebal) => new D.Paragraph({ tabStops: [{ type: D.TabStopType.RIGHT, position: 9700 }], children: [run(kiri, { bold: !!tebal }), new D.TextRun({ children: [new D.Tab(), kanan], font: FONT, size: 22 })], spacing: { after: 40 } });
    const halaman = { page: { size: { width: 11906, height: 16838 }, margin: { top: 1000, bottom: 1000, left: 1100, right: 1100 } } };
    const gaya = { default: { document: { run: { font: FONT, size: 22 } } } };
    const buat = async (anak) => D.Packer.toBlob(new D.Document({ creator: KTT.merek.kreator, title: 'Template', styles: gaya, numbering: { config: [] }, sections: [{ properties: halaman, children: anak }] }));
    const cv = (en) => {
      const T = (a, b) => en ? b : a;
      return [
        new D.Paragraph({ children: [run(T('[NAMA LENGKAP]', '[FULL NAME]'), { bold: true, size: 40 })], spacing: { after: 40 } }),
        para(run(T('[Posisi yang dilamar, mis. Staf Administrasi Keuangan]', '[Target role, e.g. Finance Administrator]'), { size: 24, color: '555555' })),
        para(run(T('[Kota] · [email@contoh.com] · [0812-xxxx-xxxx] · linkedin.com/in/[nama]', '[City] · [email@example.com] · [+62 812-xxxx-xxxx] · linkedin.com/in/[name]'), { size: 20 })),
        judulBagian(T('Ringkasan', 'Summary')),
        para(run(T('[2–3 kalimat: siapa kamu, pengalaman paling relevan, dan nilai yang kamu bawa. Pakai kata kunci dari iklan lowongan.]', '[2–3 sentences: who you are, your most relevant experience and the value you bring. Use keywords from the job advert.]'))),
        judulBagian(T('Pengalaman', 'Experience')),
        baris2(T('[Jabatan] — [Nama Perusahaan], [Kota]', '[Job title] — [Company], [City]'), T('[Bln Thn – Bln Thn]', '[Mon YYYY – Mon YYYY]'), true),
        poin(T('[Kata kerja aktif + apa yang dikerjakan + hasil terukur, mis. "Menyusun laporan kas mingguan sehingga selisih turun 15%."]', '[Action verb + what you did + measurable result, e.g. "Built a weekly cash report that cut discrepancies by 15%."]')),
        poin(T('[Pencapaian kedua dengan angka]', '[Second achievement with a number]')),
        poin(T('[Tanggung jawab penting yang sesuai lowongan]', '[Key responsibility relevant to the role]')),
        baris2(T('[Jabatan] — [Nama Perusahaan / Organisasi / Magang]', '[Job title] — [Company / Organisation / Internship]'), T('[Bln Thn – Bln Thn]', '[Mon YYYY – Mon YYYY]'), true),
        poin(T('[Pencapaian dengan angka]', '[Achievement with a number]')),
        poin(T('[Pencapaian kedua]', '[Second achievement]')),
        judulBagian(T('Pendidikan', 'Education')),
        baris2(T('[S1 Jurusan] — [Nama Universitas]', '[Degree, Major] — [University]'), '[YYYY]', true),
        para(run(T('[IPK bila di atas 3,00 · judul skripsi atau prestasi yang relevan]', '[GPA if strong · thesis title or relevant awards]'))),
        judulBagian(T('Keahlian', 'Skills')),
        poin(T('Teknis: [mis. Microsoft Excel (pivot table, VLOOKUP), akuntansi dasar, Canva]', 'Technical: [e.g. Microsoft Excel (pivot tables, VLOOKUP), basic accounting, Canva]')),
        poin(T('Bahasa: [Indonesia (asli), Inggris (menengah)]', 'Languages: [Indonesian (native), English (professional)]')),
        poin(T('Lainnya: [komunikasi, kerja tim, manajemen waktu — pilih yang ada di iklan]', 'Other: [communication, teamwork, time management — pick ones in the advert]')),
        judulBagian(T('Sertifikat & Pelatihan', 'Certificates & Training')),
        baris2(T('[Nama sertifikat / pelatihan] — [Penyelenggara]', '[Certificate / course] — [Provider]'), '[YYYY]'),
        para(run(T('Tips: hapus semua tanda kurung siku, simpan sebagai PDF, beri nama file Nama_Posisi_CV.pdf.', 'Tip: remove every square bracket, save as PDF and name the file Name_Role_CV.pdf.'), { italics: true, size: 18, color: '888888' }), { spacing: { before: 360 } })
      ];
    };
    const surat = en => {
      const T = (a, b) => en ? b : a;
      const p = (s, o) => para(run(s), Object.assign({ spacing: { after: 200 }, alignment: D.AlignmentType.JUSTIFIED }, o || {}));
      return [
        para(run(T('[Kota], [tanggal bulan tahun]', '[City], [date]')), { alignment: D.AlignmentType.RIGHT, spacing: { after: 300 } }),
        ...(en ? [] : [para(run('Hal: Lamaran Pekerjaan – [Posisi]')), para(run('Lampiran: [jumlah] berkas'), { spacing: { after: 300 } })]),
        para(run(T('Yth. [Nama / Bagian HRD]', '[Hiring Manager Name]'))), para(run(T('[Nama Perusahaan]', '[Company Name]'))), para(run(T('[Alamat perusahaan]', '[Company address]')), { spacing: { after: 300 } }),
        para(run(T('Dengan hormat,', 'Dear [Name],')), { spacing: { after: 200 } }),
        p(T('Saya [Nama Lengkap], lulusan [Jurusan] [Universitas], bermaksud melamar posisi [Posisi] di [Nama Perusahaan] sesuai informasi yang saya peroleh dari [sumber lowongan].', 'I am writing to apply for the [Role] position at [Company], which I found on [source]. I am a [degree/major] graduate from [University].')),
        p(T('[Satu paragraf: pengalaman atau keahlian paling relevan dengan bukti angka, dan apa yang bisa kamu kerjakan untuk perusahaan.]', '[One paragraph: your most relevant experience or skills, with numbers, and what you can do for the company.]')),
        p(T('[Satu kalimat: kenapa kamu tertarik pada perusahaan ini secara khusus.]', '[One sentence: why this company in particular.]')),
        ...(en ? [] : [para(run('Bersama surat ini saya lampirkan:'), { spacing: { after: 80 } }), poin('Curriculum vitae'), poin('[Fotokopi ijazah dan transkrip nilai]'), poin('[Dokumen lain yang diminta]')]),
        p(T('Besar harapan saya untuk dapat mengikuti tahap seleksi berikutnya. Atas perhatian Bapak/Ibu, saya ucapkan terima kasih.', 'I would welcome the chance to discuss how I can contribute. Thank you for your time and consideration.'), { spacing: { before: 200, after: 300 } }),
        para(run(T('Hormat saya,', 'Sincerely,')), { spacing: { after: 700 } }),
        para(run(T('[Nama Lengkap]', '[Full Name]'), { bold: true })),
        para(run(T('[Nomor HP] · [Email]', '[Phone] · [Email]'), { size: 20 }))
      ];
    };
    return [
      { nama: 'CV_ATS_Indonesia.docx', blob: await buat(cv(false)) },
      { nama: 'CV_ATS_English.docx', blob: await buat(cv(true)) },
      { nama: 'Surat_Lamaran_Kerja.docx', blob: await buat(surat(false)) },
      { nama: 'Cover_Letter_English.docx', blob: await buat(surat(true)) }
    ];
  }

  L.berkasInfo = {
    xlsx_umkm: { nama: t('Template Excel keuangan usaha & affiliate (.xlsx)', 'Business & affiliate spreadsheet (.xlsx)'), buat: xlsxUmkm },
    xlsx_arisan: { nama: t('Template Excel arisan & kas (.xlsx)', 'Arisan & cash spreadsheet (.xlsx)'), buat: xlsxArisan },
    docx_cv: { nama: t('4 template Word: CV ATS (ID & EN), surat lamaran, cover letter (.docx)', '4 Word templates: ATS CV (ID & EN), application letters (.docx)'), buat: docxCv }
  };
  L.buatBerkasTambahan = async function (paket) {
    const out = [];
    for (const b of paket.berkasTambahan || []) { const info = L.berkasInfo[b]; if (info) out.push(...await info.buat(paket)); }
    L.terapkanPalet(paket);
    return out;
  };

  /* ---------- PNG dari halaman (stiker, bingkai, wallpaper) ---------- */
  L.adaPng = paket => (paket.halaman || []).some(h => L.mesin[h.mesin] && L.mesin[h.mesin].png);
  L.kumpulkanPng = function (paket) {
    L.terapkanPalet(paket);
    const semua = L.susun(paket), out = [], nama = new Set();
    semua.forEach(x => {
      if (x.jenis !== 'isi' || !x.siap.mesin.png) return;
      x.siap.mesin.png(x.siap, x.siap.konteks).forEach(f => { let n = f.nama, i = 2; while (nama.has(n)) n = f.nama.replace(/\.png$/, `_${i++}.png`); nama.add(n); out.push({ nama: n, kanvas: f.kanvas }); });
    });
    return out;
  };
})();
