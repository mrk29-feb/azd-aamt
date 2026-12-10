/* 📥 Terima Brief · modul bersama dasbor komik, Pabrik Lembar, dan Pabrik Main (tanpa AI).
   Membaca FORMAT BAKU RUANG ANALIS (BRIEF-INTEL v1–v1.3, POLA-INTEL v1, TRAILER-NOVEL v1/v1.1),
   menyimpan riwayat per ID + status per episode, dan menyusun LAPOR-INTEL v1.2.
   Halaman pemakai mendaftarkan adaptor: KTT.briefAdapter = { segmen, nama, terapkan(b, ep), alat(b, ep, wadah) }. */
window.KTT = window.KTT || {};
(function () {
  const KB = 'intel_brief', KP = 'intel_pola', KL = 'intel_lapor';
  const ambil = (k, b) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || b; } catch (e) { return b; } };
  const taruh = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { alert('Penyimpanan peramban penuh: ' + e.message); } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hariIni = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  const kosong = v => v == null || /^\s*-?\s*$/.test(String(v));
  const SEGMEN = ['komik', 'lembar', 'main', 'novel'], PERAN = ['hiburan', 'jembatan', 'jualan'];
  const FORMAT_OK = ['carousel', 'reels', 'reels-sudut', 'story', 'threads'];
  const HALAMAN = { komik: 'index.html', lembar: 'lembar.html', main: 'main.html' };
  const NAMA_SEG = { komik: 'Studio Komik', lembar: 'Pabrik Lembar', main: 'Pabrik Main', novel: 'Novela Studio' };
  const POLA_AWAL = {
    'P-01': { kode: 'P-01', nama: 'Produk sebagai tantangan', berlaku: ['komik', 'lembar', 'main'], aturan: 'Produk muncul sebagai soal atau tantangan di dalam cerita, bukan iklan. Slide akhir mengajak pembaca menjawab di komentar dengan KATA_KUNCI.', contoh: '' },
    'P-02': { kode: 'P-02', nama: 'Komik sebagai trailer', berlaku: ['komik'], aturan: 'Komik membawakan konflik inti dan satu adegan kunci novel, berhenti tepat sebelum jawaban. Pertanyaan dibiarkan menggantung; tidak ada bocoran setelah BATAS_BAB.', contoh: '' }
  };

  /* ======================= pembaca blok ======================= */
  function potongBlok(teks, awal, akhir) {
    const re = new RegExp('===\\s*' + awal + '\\s*(v[\\d.]+)?\\s*===([\\s\\S]*?)===\\s*' + akhir + '\\s*===', 'gi'), out = [];
    let m; while ((m = re.exec(teks))) out.push({ versi: (m[1] || 'v1').toLowerCase(), isi: m[2], mentah: m[0] });
    return out;
  }
  function bacaKolom(isi) {
    const kol = {}, urut = []; let akhir = null;
    isi.replace(/\r/g, '').split('\n').forEach(baris => {
      const m = baris.match(/^\s*([A-Za-z_][A-Za-z0-9_ ]*?)\s*:\s?(.*)$/);
      if (m && /^[A-Z_ 0-9]+$/.test(m[1].trim().toUpperCase()) && m[1].trim() === m[1].trim().toUpperCase()) {
        const k = m[1].trim().replace(/\s+/g, '_').toUpperCase(), v = m[2].replace(/\s*\((segmen|khusus|opsional|bawaan|novel)[^)]*\)\s*$/i, '').trim();
        if (k === 'EPISODE' || k === 'POSTING') { (kol[k] = kol[k] || []).push(v); } else kol[k] = v;
        urut.push(k); akhir = k;
      } else if (akhir && baris.trim() && akhir !== 'EPISODE') {
        kol[akhir] = (kol[akhir] ? kol[akhir] + ' ' : '') + baris.trim();
      }
    });
    return { kol, urut };
  }
  const daftar = v => kosong(v) ? [] : String(v).split(';').map(s => s.trim()).filter(Boolean);
  const kolomBar = v => String(v || '').split('|').map(s => s.trim());

  KTT.bacaPola = function (teks) {
    return potongBlok(teks, 'POLA-INTEL', 'AKHIR-POLA').map(b => {
      const { kol } = bacaKolom(b.isi);
      return { kode: (kol.KODE || '').toUpperCase(), nama: kol.NAMA || '', berlaku: daftar(kol.BERLAKU).map(s => s.toLowerCase()), aturan: kol.ATURAN || '', contoh: kosong(kol.CONTOH) ? '' : kol.CONTOH, mentah: b.mentah };
    }).filter(p => p.kode);
  };
  function bacaTrailer(teks) {
    const b = potongBlok(teks, 'TRAILER-NOVEL', 'AKHIR-TRAILER')[0]; if (!b) return null;
    const { kol } = bacaKolom(b.isi), nv = kolomBar(kol.NOVEL);
    const angka = s => { const m = String(s || '').match(/\d+/); return m ? Number(m[0]) : null; };
    return { versi: b.versi, id: kol.ID || '', novel: { judul: nv[0] || '', platform: nv[1] || '', tautan: nv[2] || '' }, novelId: (kol.NOVEL_ID || '').toUpperCase(), konflik: kol.KONFLIK || '', adegan: kol.ADEGAN || '', kutipan: kol.KUTIPAN || '', pertanyaan: kol.PERTANYAAN || '', terjawabDi: angka(kol.TERJAWAB_DI), mentah: b.mentah };
  }

  KTT.bacaBrief = function (teks) {
    teks = String(teks || '').replace(/\r/g, '');
    return potongBlok(teks, 'BRIEF-INTEL', 'AKHIR-BRIEF').map(blok => {
      const trailer = bacaTrailer(blok.isi);
      const isiTanpaTrailer = blok.isi.replace(/===\s*TRAILER-NOVEL[\s\S]*?===\s*AKHIR-TRAILER\s*===/i, '');
      const { kol, urut } = bacaKolom(isiTanpaTrailer);
      const pesan = [], P = (tingkat, p) => pesan.push({ tingkat, pesan: p });
      const idPenuh = (kol.ID || '').trim().toUpperCase(), mId = idPenuh.match(/^(.+?)(?:-R(\d+))?$/);
      const pr = kolomBar(kol.PRODUK), nv = kolomBar(kol.NOVEL);
      const b = {
        versi: blok.versi, mentah: blok.mentah, idPenuh, id: mId ? mId[1] : idPenuh, rev: mId && mId[2] ? Number(mId[2]) : 1,
        tanggal: kol.TANGGAL || '', segmen: (kol.SEGMEN || '').toLowerCase().trim(), peran: (kol.PERAN || '').toLowerCase().trim(), sisi: kosong(kol.SISI) ? '' : kol.SISI.toLowerCase().trim(),
        kampanye: kol.KAMPANYE || '', tujuan: kol.TUJUAN || '',
        produk: kosong(pr.join('')) || kosong(pr[0]) ? null : { nama: pr[0], harga: kosong(pr[1]) ? '' : pr[1], tautan: kosong(pr[2]) ? '' : pr[2] },
        tampilkan: kosong(kol.TAMPILKAN) ? '' : kol.TAMPILKAN,
        novel: kosong(kol.NOVEL) ? null : { judul: nv[0], platform: nv[1] || '', tautan: kosong(nv[2]) ? '' : nv[2] },
        novelId: kosong(kol.NOVEL_ID) ? '' : kol.NOVEL_ID.toUpperCase(), statusNovel: kosong(kol.STATUS_NOVEL) ? '' : kol.STATUS_NOVEL, babSumber: kosong(kol.BAB_SUMBER) ? '' : kol.BAB_SUMBER,
        batasBab: kosong(kol.BATAS_BAB) ? null : Number((kol.BATAS_BAB.match(/\d+/) || [0])[0]),
        pola: (() => { const m = String(kol.POLA || '').trim().match(/^(P-?\d+)\s*(.*)$/i); return m ? { kode: m[1].toUpperCase().replace(/^P(\d)/, 'P-$1'), nama: m[2] } : { kode: '', nama: kol.POLA || '' }; })(),
        format: daftar(kol.FORMAT).map(s => s.toLowerCase()),
        episode: (kol.EPISODE || []).map(e => { const c = kolomBar(e); return { no: (c[0] || '').replace(/\D/g, '') || c[0], tanggal: c[1] || '', hook: c[2] || '', isi: c[3] || '', format: kosong(c[4]) ? '' : c[4].toLowerCase() }; }),
        cta: kol.CTA || '', kataKunci: kosong(kol.KATA_KUNCI) ? '' : kol.KATA_KUNCI.trim(),
        caraAjakan: kosong(kol.CARA_AJAKAN) ? '' : kol.CARA_AJAKAN.toLowerCase().trim(),
        jam: kol.JAM || '', ukur: daftar(kol.UKUR), hindari: daftar(kol.HINDARI), trailer, pesan
      };
      // konversi format lama
      if (kol.REELS_VARIAN) {
        const v = kol.REELS_VARIAN.toLowerCase(), baru = /sudut/.test(v) ? 'reels-sudut' : 'reels';
        b.format = b.format.filter(f => f !== 'reels' && f !== 'reels-sudut').concat([baru]);
        P('peringatan', `Format lama REELS_VARIAN "${kol.REELS_VARIAN}" sudah dikonversi ke FORMAT ${baru}.`);
      }
      if (!b.caraAjakan) b.caraAjakan = b.kataKunci ? 'dm' : 'bio';
      // ---------- pemeriksaan ----------
      if (!b.idPenuh) P('error', 'ID kosong. ID hanya diterbitkan Ruang Analis.');
      if (!SEGMEN.includes(b.segmen)) P('error', `SEGMEN "${kol.SEGMEN || ''}" tidak dikenal (komik, lembar, main, novel).`);
      if (b.segmen === 'novel') P('error', 'Segmen novel diproses di Novela Studio, bukan di dasbor ini.');
      if (!b.peran) P('peringatan', 'PERAN kosong (format v1). Isi hiburan, jembatan, atau jualan; sementara dianggap ' + (b.produk ? 'jembatan' : 'hiburan') + '.'), b.peran = b.produk ? 'jembatan' : 'hiburan';
      else if (!PERAN.includes(b.peran)) P('error', `PERAN "${b.peran}" tidak dikenal.`);
      if (b.sisi && !['pipit', 'kos'].includes(b.sisi)) P('peringatan', `SISI "${b.sisi}" tidak dikenal (pipit atau kos).`);
      const trailerB = /B$/.test(b.id);
      if (b.peran !== 'hiburan' && !b.produk && !trailerB) P('error', `PERAN ${b.peran} membutuhkan PRODUK (nama | harga | tautan lynk).`);
      if (b.produk && b.produk.tautan && !/^https?:\/\/(www\.)?lynk\.id\//i.test(b.produk.tautan)) P('peringatan', 'Tautan produk bukan tautan lynk.id.');
      if (b.peran === 'jualan' && b.produk && !b.produk.tautan) P('error', 'PERAN jualan membutuhkan tautan lynk di kolom PRODUK.');
      if (b.peran === 'hiburan' && b.produk) P('info', 'PERAN hiburan: produk tidak ditonjolkan.');
      if (b.peran === 'hiburan' && /\b(beli|harga|diskon|lynk|checkout|promo)\b/i.test(b.cta)) P('peringatan', 'PERAN hiburan, tetapi CTA berisi ajakan membeli. Ruang Analis meminta ajakan berbagi/ikuti.');
      if (!b.episode.length) P('error', 'Tidak ada baris EPISODE.');
      b.episode.forEach(e => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(e.tanggal)) P('error', `EPISODE ${e.no}: tanggal "${e.tanggal}" harus berformat TTTT-BB-HH.`);
        else if (e.tanggal < hariIni()) P('peringatan', `EPISODE ${e.no}: tanggal terbit ${e.tanggal} sudah lewat.`);
        if (!e.hook) P('error', `EPISODE ${e.no}: hook kosong.`);
        if (e.format && !FORMAT_OK.includes(e.format)) P('peringatan', `EPISODE ${e.no}: format "${e.format}" tidak dikenal.`);
      });
      if (new Set(b.episode.map(e => e.no)).size !== b.episode.length) P('error', 'Nomor EPISODE ada yang kembar.');
      b.format.forEach(f => { if (!FORMAT_OK.includes(f)) P('peringatan', `FORMAT "${f}" tidak dikenal (carousel; reels; reels-sudut; story; threads).`); });
      if (b.kataKunci) {
        if (!/^[A-Z0-9_]+$/.test(b.kataKunci)) { P('peringatan', `KATA_KUNCI "${b.kataKunci}" dirapikan menjadi satu kata huruf besar.`); b.kataKunci = b.kataKunci.toUpperCase().replace(/[^A-Z0-9_]/g, ''); }
        const lain = Object.values(ambil(KB, {})).find(x => x.data && x.data.kataKunci === b.kataKunci && x.data.id !== b.id);
        if (lain) P('peringatan', `KATA_KUNCI ${b.kataKunci} sudah dipakai brief ${lain.data.id}: hasil kampanye tidak bisa dipisahkan.`);
      }
      if (b.caraAjakan === 'dm' && !b.kataKunci) P('peringatan', 'CARA_AJAKAN dm tanpa KATA_KUNCI.');
      if (b.pola.kode && !KTT.kamusPola()[b.pola.kode]) P('peringatan', `Pola ${b.pola.kode} belum ada di kamus. Tempel blok POLA-INTEL-nya.`);
      if (trailerB) {
        if (!b.trailer) P('error', `Brief ${b.id} membutuhkan blok TRAILER-NOVEL di kolom SUMBER_TRAILER.`);
        else {
          if (b.novelId && b.trailer.novelId && b.novelId !== b.trailer.novelId) P('error', `NOVEL_ID brief (${b.novelId}) berbeda dengan NOVEL_ID trailer (${b.trailer.novelId}).`);
          if (b.batasBab && b.trailer.terjawabDi && b.trailer.terjawabDi > b.batasBab) P('error', `TERJAWAB_DI bab ${b.trailer.terjawabDi} melebihi BATAS_BAB ${b.batasBab}.`);
          if (!b.batasBab) P('peringatan', 'BATAS_BAB kosong; larangan bocoran tidak bisa ditegakkan.');
        }
      }
      // cocokkan dengan Pabrik Main (harga & tautan)
      if (b.segmen === 'main' && b.produk) {
        try {
          const S = JSON.parse(localStorage.getItem('pm_sumber') || 'null');
          if (S) {
            const pk = KTT.cocokPaketMain(b.produk, S);
            if (pk) {
              const h = Number(String(b.produk.harga).replace(/\D/g, '')), hs = S.harga && S.harga[pk.id];
              if (h && hs && h !== hs) P('peringatan', `Harga di brief (Rp${h.toLocaleString('id-ID')}) berbeda dengan harga ${pk.nama} di Pabrik Main (Rp${hs.toLocaleString('id-ID')}).`);
              if (b.produk.tautan && pk.tautan && b.produk.tautan.replace(/\/$/, '') !== pk.tautan.replace(/\/$/, '')) P('peringatan', `Tautan di brief berbeda dengan tautan ${pk.nama} di Pengaturan gerbang.`);
            } else P('peringatan', `Produk "${b.produk.nama}" belum cocok dengan paket Pabrik Main mana pun.`);
          }
        } catch (e) {}
      }
      const dikenal = ['ID', 'TANGGAL', 'SEGMEN', 'PERAN', 'SISI', 'KAMPANYE', 'TUJUAN', 'PRODUK', 'TAMPILKAN', 'NOVEL', 'NOVEL_ID', 'STATUS_NOVEL', 'BAB_SUMBER', 'BATAS_BAB', 'POLA', 'FORMAT', 'EPISODE', 'CTA', 'KATA_KUNCI', 'CARA_AJAKAN', 'JAM', 'UKUR', 'HINDARI', 'SUMBER_TRAILER', 'REELS_VARIAN'];
      [...new Set(urut)].filter(k => !dikenal.includes(k)).forEach(k => P('info', `Kolom ${k} belum dikenal dasbor; dilewati.`));
      b.lolos = !pesan.some(p => p.tingkat === 'error');
      return b;
    });
  };
  KTT.cocokPaketMain = function (produk, S) {
    const t = (produk.tautan || '').replace(/\/$/, ''), n = (produk.nama || '').toLowerCase(), D = S.dunia || {};
    const cal = [
      { id: 'INDUK', nama: 'Kunci Induk', tautan: (S.tautan || {}).induk, kata: /induk|3 dunia|tiga dunia|semua gerbang/ },
      { id: 'DUNIA2', nama: 'Akses ' + ((D[2] || {}).nama || 'Gerbang 2'), tautan: (D[2] || {}).beli, kata: /petualangan|gerbang 2/ },
      { id: 'DUNIA3', nama: 'Akses ' + ((D[3] || {}).nama || 'Gerbang 3'), tautan: (D[3] || {}).beli, kata: /rumah pak rt|gerbang 3/ },
      { id: 'SEMUA', nama: 'Akses Taman Main', tautan: (S.tautan || {}).semua, kata: /taman main|gerbang 1/ }
    ];
    return cal.find(c => t && c.tautan && c.tautan.replace(/\/$/, '') === t) || cal.find(c => c.kata.test(n)) || null;
  };

  /* ======================= penyimpanan ======================= */
  KTT.kamusPola = () => Object.assign({}, POLA_AWAL, ambil(KP, {}));
  KTT.semuaBrief = () => ambil(KB, {});
  KTT.briefDenganId = id => (ambil(KB, {})[id] || null);
  function simpanBrief(b) {
    const semua = ambil(KB, {}), lama = semua[b.id];
    const status = {};
    b.episode.forEach(e => { status[e.no] = (lama && lama.status && lama.status[e.no]) || { status: 'antre', posting: [] }; });
    const riwayat = lama ? (lama.riwayat || []).concat([{ idPenuh: lama.data.idPenuh, mentah: lama.data.mentah, diganti: hariIni() }]) : [];
    semua[b.id] = { data: Object.assign({}, b, { pesan: undefined }), status, riwayat, diterima: lama ? lama.diterima : hariIni(), diperbarui: hariIni() };
    taruh(KB, semua);
    return { revisi: !!lama };
  }
  KTT.setStatusEpisode = function (id, no, status) {
    const semua = ambil(KB, {}), x = semua[id]; if (!x || !x.status[no]) return;
    if (x.status[no].status === 'terbit' && status === 'diproduksi') return; // jangan turunkan status
    x.status[no].status = status; taruh(KB, semua);
  };

  /* ======================= antarmuka ======================= */
  const CSS = `
  .br-dlg{width:min(980px,95vw);max-height:92vh;border:none;border-radius:14px;padding:0;font:14px/1.45 system-ui,sans-serif;color:#2E1F28}
  .br-dlg::backdrop{background:rgba(30,18,26,.45)}
  .br-kepala{display:flex;align-items:center;gap:8px;padding:12px 16px;background:#2A1D24;color:#F3E6DA;position:sticky;top:0;z-index:2}
  .br-kepala h3{margin:0;font-size:17px}.br-kepala button{margin-left:auto}
  .br-tab{display:flex;gap:4px;padding:8px 16px 0;border-bottom:1px solid #E6D9CC;background:#FBF6EF;position:sticky;top:46px;z-index:2;flex-wrap:wrap}
  .br-tab button{border:none;background:none;padding:8px 12px;border-radius:8px 8px 0 0;cursor:pointer;font:inherit}
  .br-tab button.aktif{background:#fff;border:1px solid #E6D9CC;border-bottom-color:#fff;font-weight:700;margin-bottom:-1px}
  .br-isi{padding:14px 16px 18px;overflow:auto}
  .br-dlg button{font:inherit;padding:6px 11px;border-radius:8px;border:1px solid #CDBFB2;background:#fff;cursor:pointer}
  .br-dlg button.utama{background:#489496;border-color:#489496;color:#fff;font-weight:600}
  .br-dlg textarea,.br-dlg input,.br-dlg select{font:inherit;padding:5px 7px;border-radius:7px;border:1px solid #CDBFB2;box-sizing:border-box}
  .br-dlg textarea{width:100%}
  .br-ket{color:#7A6A72;font-size:12.5px}
  .br-val{list-style:none;padding:0;margin:8px 0}.br-val li{padding:4px 8px;border-radius:6px;margin:2px 0;font-size:13px}
  .br-val .error{background:#FDE3E1}.br-val .peringatan{background:#FFF3CD}.br-val .info{background:#E6F1F1}.br-val .ok{background:#E3F2DA}
  .br-kartu{border:1px solid #E6D9CC;border-radius:10px;padding:10px 12px;margin:10px 0;background:#fff}
  .br-kartu h4{margin:0 0 6px}
  .br-chip{display:inline-block;padding:1px 8px;border-radius:99px;font-size:12px;font-weight:600;background:#EEE;margin-right:4px}
  .br-chip.komik{background:#FFE6A8}.br-chip.lembar{background:#E3F2DA}.br-chip.main{background:#DCEBF7}.br-chip.novel{background:#F3DCEB}
  .br-chip.antre{background:#EEE}.br-chip.diproduksi{background:#FFF3CD}.br-chip.terbit{background:#C9EBCB}
  .br-tbl{width:100%;border-collapse:collapse;font-size:13px}.br-tbl td,.br-tbl th{border-bottom:1px solid #F0E6DC;padding:5px 6px;text-align:left;vertical-align:top}
  .br-hari{background:#FFF8E1}
  .br-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}
  .br-grid label{display:flex;flex-direction:column;font-size:12.5px;color:#5B4A53}
  .br-baris{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0}`;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const dlg = document.createElement('dialog'); dlg.className = 'br-dlg';
  dlg.innerHTML = `<div class="br-kepala"><h3>📥 Brief Ruang Analis</h3><span class="br-ket" id="brSeg" style="color:#F3E6DA"></span><button id="brTutup">Tutup</button></div>
    <div class="br-tab" id="brTab"><button data-t="terima" class="aktif">Terima brief</button><button data-t="jadwal">Jadwal & riwayat</button><button data-t="pola">Kamus pola</button><button data-t="lapor">LAPOR</button></div>
    <div class="br-isi" id="brIsi"></div>`;
  document.body.appendChild(dlg);
  const $b = s => dlg.querySelector(s);
  let tab = 'terima', pilihId = null, pilihEp = null;
  $b('#brTutup').onclick = () => dlg.close();
  $b('#brTab').querySelectorAll('button').forEach(t => t.onclick = () => { tab = t.dataset.t; $b('#brTab').querySelectorAll('button').forEach(x => x.classList.toggle('aktif', x === t)); tampil(); });
  const A = () => KTT.briefAdapter || { segmen: '', nama: 'dasbor ini' };
  KTT.bukaBrief = (t, id, ep) => { if (t) { tab = t; $b('#brTab').querySelectorAll('button').forEach(x => x.classList.toggle('aktif', x.dataset.t === t)); } if (id) { pilihId = id; pilihEp = ep || null; } $b('#brSeg').textContent = A().nama ? '· ' + A().nama : ''; tampil(); if (!dlg.open) dlg.showModal(); };
  // tombol di kepala halaman
  KTT.pasangTombolBrief = function (sebelum) {
    const b = document.createElement('button'); b.textContent = '📥 Brief'; b.title = 'Terima brief dari Ruang Analis, jadwal, dan LAPOR';
    b.onclick = () => KTT.bukaBrief();
    if (sebelum && sebelum.parentNode) sebelum.parentNode.insertBefore(b, sebelum); else (document.querySelector('header') || document.body).appendChild(b);
    return b;
  };

  const daftarPesan = ps => `<ul class="br-val">${ps.map(p => `<li class="${p.tingkat}">${p.tingkat === 'error' ? '✕' : p.tingkat === 'peringatan' ? '!' : p.tingkat === 'ok' ? '✓' : 'i'} ${esc(p.pesan)}</li>`).join('')}</ul>`;
  const chip = (t, k) => `<span class="br-chip ${esc(k || t)}">${esc(t)}</span>`;

  function tampil() {
    const w = $b('#brIsi'); w.innerHTML = '';
    ({ terima: tabTerima, jadwal: tabJadwal, pola: tabPola, lapor: tabLapor })[tab](w);
  }

  /* ---------- Terima ---------- */
  function tabTerima(w) {
    w.innerHTML = `<div class="br-ket">Tempel blok <b>===BRIEF-INTEL===</b> (boleh beberapa sekaligus) atau <b>===POLA-INTEL===</b> dari Ruang Analis.</div>
      <textarea id="brTeks" rows="10" placeholder="===BRIEF-INTEL v1.3===&#10;ID: 001&#10;..."></textarea>
      <div class="br-baris"><button class="utama" id="brPeriksa">Periksa & simpan</button><span class="br-ket" id="brHasilRingkas"></span></div>
      <div id="brHasil"></div><div id="brDetail"></div>`;
    $b('#brPeriksa').onclick = () => {
      const teks = $b('#brTeks').value, pola = KTT.bacaPola(teks), brief = KTT.bacaBrief(teks), out = [];
      if (pola.length) { const k = ambil(KP, {}); pola.forEach(p => { k[p.kode] = p; }); taruh(KP, k); out.push(`<div class="br-kartu">${daftarPesan(pola.map(p => ({ tingkat: 'ok', pesan: `Pola ${p.kode} ${p.nama} disimpan ke kamus.` })))}</div>`); }
      if (!pola.length && !brief.length) out.push(daftarPesan([{ tingkat: 'error', pesan: 'Tidak ada blok ===BRIEF-INTEL=== atau ===POLA-INTEL=== yang lengkap (penanda awal dan akhir).' }]));
      brief.forEach(b => {
        let simpanInfo = '';
        if (b.lolos) { const r = simpanBrief(b); simpanInfo = r.revisi ? `Revisi ${b.idPenuh} menggantikan versi sebelumnya; status episode dipertahankan.` : 'Tersimpan di riwayat.'; }
        const ps = b.pesan.slice(); if (b.lolos) ps.unshift({ tingkat: 'ok', pesan: simpanInfo });
        const salahDasbor = b.lolos && A().segmen && b.segmen !== A().segmen;
        out.push(`<div class="br-kartu"><h4>${chip(b.segmen || '?', b.segmen)}${chip(b.peran || '?', '')} ${esc(b.idPenuh)} · ${esc(b.kampanye)}</h4>${daftarPesan(ps)}
          ${b.lolos ? (salahDasbor ? `<div class="br-ket">Brief ini untuk <b>${esc(NAMA_SEG[b.segmen])}</b>. <a href="${HALAMAN[b.segmen]}">Buka ${esc(NAMA_SEG[b.segmen])} →</a></div>` : `<button data-buka="${esc(b.id)}">Buka brief ini</button>`) : '<b>Brief ditolak.</b> Perbaiki di Ruang Analis lalu tempel ulang.'}</div>`);
      });
      $b('#brHasil').innerHTML = out.join('');
      $b('#brHasilRingkas').textContent = `${brief.filter(b => b.lolos).length} brief diterima, ${brief.filter(b => !b.lolos).length} ditolak, ${pola.length} pola.`;
      $b('#brHasil').querySelectorAll('[data-buka]').forEach(x => x.onclick = () => { pilihId = x.dataset.buka; pilihEp = null; detail($b('#brDetail')); });
    };
    if (pilihId) detail($b('#brDetail'));
  }

  /* ---------- detail satu brief ---------- */
  function detail(w) {
    const x = KTT.briefDenganId(pilihId); if (!x) { w.innerHTML = ''; return; }
    const b = x.data, pola = KTT.kamusPola()[b.pola.kode];
    if (!pilihEp || !b.episode.find(e => e.no === pilihEp)) pilihEp = (b.episode.find(e => x.status[e.no].status !== 'terbit') || b.episode[0] || {}).no;
    const ep = b.episode.find(e => e.no === pilihEp);
    w.innerHTML = `<div class="br-kartu"><h4>${chip(b.segmen, b.segmen)}${chip(b.peran)}${b.sisi ? chip('sisi ' + b.sisi) : ''} ${esc(b.idPenuh)} · ${esc(b.kampanye)}</h4>
      <div>${esc(b.tujuan)}</div>
      <table class="br-tbl" style="margin-top:6px">
        ${b.produk ? `<tr><th>Produk</th><td>${esc(b.produk.nama)} · ${esc(b.produk.harga)} · ${b.produk.tautan ? `<a href="${esc(b.produk.tautan)}" target="_blank">${esc(b.produk.tautan)}</a>` : '-'}</td></tr>` : ''}
        ${b.novel ? `<tr><th>Novel</th><td>${esc(b.novel.judul)} · ${esc(b.novel.platform)} · ${esc(b.novelId)} · batas bab ${esc(b.batasBab || '-')}</td></tr>` : ''}
        ${b.tampilkan ? `<tr><th>Tampilkan</th><td>${esc(b.tampilkan)}</td></tr>` : ''}
        <tr><th>Pola</th><td>${esc(b.pola.kode)} ${esc(b.pola.nama)}${pola ? `<div class="br-ket">${esc(pola.aturan)}</div>` : ''}</td></tr>
        <tr><th>Format</th><td>${esc(b.format.join('; '))}</td></tr>
        <tr><th>CTA</th><td>${esc(b.cta)} · ${b.kataKunci ? 'kata kunci <b>' + esc(b.kataKunci) + '</b>' : 'tanpa kata kunci'} · ajakan lewat <b>${esc(b.caraAjakan)}</b></td></tr>
        <tr><th>Jam</th><td>${esc(b.jam)}</td></tr>
        <tr><th>Ukur</th><td>${esc(b.ukur.join('; '))}</td></tr>
        <tr><th>Hindari</th><td>${esc(b.hindari.join('; '))}</td></tr>
      </table>
      ${b.trailer ? `<div class="br-kartu" style="background:#FBF6EF"><h4>🎬 Rujukan trailer novel (${esc(b.trailer.id)})</h4><div><b>Konflik:</b> ${esc(b.trailer.konflik)}</div><div><b>Adegan:</b> ${esc(b.trailer.adegan)}</div><div><b>Kutipan:</b> “${esc(b.trailer.kutipan)}”</div><div><b>Pertanyaan:</b> ${esc(b.trailer.pertanyaan)} <span class="br-ket">(terjawab di bab ${esc(b.trailer.terjawabDi || '?')})</span></div></div>` : ''}
      <h4 style="margin-top:10px">Episode</h4>
      <table class="br-tbl">${b.episode.map(e => `<tr${e.no === pilihEp ? ' style="background:#E6F1F1"' : ''}><td><b>${esc(e.no)}</b></td><td>${esc(e.tanggal)}</td><td>“${esc(e.hook)}”<div class="br-ket">${esc(e.isi)}</div></td><td>${esc(e.format || b.format.join('; '))}${(e.format || b.format.join(';')).includes('reels-sudut') ? '<div class="br-ket" style="color:#C0612B">butuh gambar baru</div>' : ''}</td><td>${chip(x.status[e.no].status)}</td><td><button data-ep="${esc(e.no)}">Pilih</button></td></tr>`).join('')}</table>
      <div id="brAlat"></div></div>`;
    w.querySelectorAll('[data-ep]').forEach(t => t.onclick = () => { pilihEp = t.dataset.ep; detail(w); });
    const alat = w.querySelector('#brAlat');
    if (ep && A().segmen === b.segmen && A().alat) A().alat(b, ep, alat, () => detail(w));
    else if (ep && A().segmen !== b.segmen) alat.innerHTML = `<div class="br-ket" style="margin-top:8px">Brief ini diproduksi di <a href="${HALAMAN[b.segmen] || '#'}">${esc(NAMA_SEG[b.segmen])}</a>.</div>`;
  }

  /* ---------- Jadwal & riwayat ---------- */
  function tabJadwal(w) {
    const semua = ambil(KB, {}), baris = [];
    Object.values(semua).forEach(x => x.data.episode.forEach(e => baris.push({ x, e, s: x.status[e.no] || { status: 'antre', posting: [] } })));
    baris.sort((a, b) => (a.e.tanggal || '').localeCompare(b.e.tanggal || '') || a.x.data.id.localeCompare(b.x.data.id));
    const hi = hariIni();
    w.innerHTML = `<div class="br-baris"><label><input type="checkbox" id="brHanyaIni" ${A().segmen ? 'checked' : ''}> Hanya segmen ${esc(A().segmen || '-')}</label><label><input type="checkbox" id="brSembunyiTerbit"> Sembunyikan yang sudah terbit</label></div>
      <table class="br-tbl" id="brTblJadwal"><tr><th>Tanggal</th><th>Jam</th><th>Brief</th><th>Ep</th><th>Hook</th><th>Status</th><th>Posting</th><th></th></tr></table>
      <div id="brDetail"></div>`;
    const isi = () => {
      const tbl = w.querySelector('#brTblJadwal'); tbl.querySelectorAll('tr:not(:first-child)').forEach(r => r.remove());
      baris.filter(r => (!w.querySelector('#brHanyaIni').checked || r.x.data.segmen === A().segmen) && !(w.querySelector('#brSembunyiTerbit').checked && r.s.status === 'terbit')).forEach(r => {
        const tr = document.createElement('tr'); if (r.e.tanggal === hi) tr.className = 'br-hari';
        tr.innerHTML = `<td>${esc(r.e.tanggal)}${r.e.tanggal === hi ? ' <b>hari ini</b>' : ''}</td><td>${esc(r.x.data.jam)}</td><td>${chip(r.x.data.segmen, r.x.data.segmen)}${esc(r.x.data.idPenuh)}</td><td>${esc(r.e.no)}</td><td>${esc(r.e.hook)}</td>
          <td><select>${['antre', 'diproduksi', 'terbit'].map(s => `<option ${s === r.s.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
          <td>${(r.s.posting || []).map(p => `<div><a href="${esc(p.tautan)}" target="_blank">${esc(p.platform)}</a> <span class="br-ket">${esc(p.tanggal)}</span></div>`).join('')}<button data-tambah>＋ posting</button></td><td><button data-buka>Buka</button></td>`;
        tr.querySelector('select').onchange = e => { KTT.setStatusEpisode(r.x.data.id, r.e.no, e.target.value); r.s.status = e.target.value; };
        tr.querySelector('[data-tambah]').onclick = () => tambahPosting(r.x.data.id, r.e.no, () => { const s2 = ambil(KB, {})[r.x.data.id].status[r.e.no]; r.s = s2; isi(); });
        tr.querySelector('[data-buka]').onclick = () => { pilihId = r.x.data.id; pilihEp = r.e.no; detail(w.querySelector('#brDetail')); w.querySelector('#brDetail').scrollIntoView({ behavior: 'smooth' }); };
        tbl.appendChild(tr);
      });
      if (!baris.length) tbl.insertAdjacentHTML('beforeend', '<tr><td colspan="8" class="br-ket">Belum ada brief. Tempel di tab Terima brief.</td></tr>');
    };
    w.querySelector('#brHanyaIni').onchange = isi; w.querySelector('#brSembunyiTerbit').onchange = isi; isi();
    // riwayat revisi
    const rev = Object.values(semua).filter(x => (x.riwayat || []).length);
    if (rev.length) w.insertAdjacentHTML('beforeend', `<div class="br-kartu"><h4>Riwayat revisi</h4>${rev.map(x => `<div>${esc(x.data.id)}: ${x.riwayat.map(r => esc(r.idPenuh) + ' (diganti ' + esc(r.diganti) + ')').join(', ')} → sekarang ${esc(x.data.idPenuh)}</div>`).join('')}</div>`);
  }
  function tambahPosting(id, no, selesai) {
    const pf = prompt('Platform (ig, threads, tiktok, fb, yt):', 'ig'); if (!pf) return;
    const url = prompt('Tautan posting:', 'https://'); if (!url || url === 'https://') return;
    const tgl = prompt('Tanggal terbit (TTTT-BB-HH):', hariIni()) || hariIni();
    const semua = ambil(KB, {}), s = semua[id].status[no];
    s.posting = (s.posting || []).concat([{ platform: pf.trim().toLowerCase(), tautan: url.trim(), tanggal: tgl.trim() }]); s.status = 'terbit';
    taruh(KB, semua); selesai && selesai();
  }
  KTT.tambahPostingBrief = tambahPosting;

  /* ---------- Kamus pola ---------- */
  function tabPola(w) {
    const k = KTT.kamusPola();
    w.innerHTML = `<div class="br-ket">Pola datang dari Ruang Analis lewat blok ===POLA-INTEL===. Tempel di tab Terima brief untuk menambah atau memperbarui.</div>
      ${Object.values(k).sort((a, b) => a.kode.localeCompare(b.kode)).map(p => `<div class="br-kartu"><h4>${esc(p.kode)} · ${esc(p.nama)} ${p.berlaku.map(s => chip(s, s)).join('')}</h4><div>${esc(p.aturan)}</div>${p.contoh ? `<div class="br-ket">Contoh: ${esc(p.contoh)}</div>` : ''}${POLA_AWAL[p.kode] && !ambil(KP, {})[p.kode] ? '<div class="br-ket">(isi awal dasbor; akan diganti bila Ruang Analis menerbitkan POLA-INTEL untuk kode ini)</div>' : ''}</div>`).join('')}`;
  }

  /* ---------- LAPOR ---------- */
  const METRIK = ['TAYANGAN', 'JANGKAUAN', 'SIMPAN', 'BAGIKAN', 'KOMENTAR_KATA_KUNCI', 'KUNJUNGAN_PROFIL', 'KLIK_TAUTAN', 'PENGIKUT_BARU'];
  function tabLapor(w) {
    const semua = ambil(KB, {}), ids = Object.keys(semua).filter(id => !A().segmen || semua[id].data.segmen === A().segmen || true);
    if (!ids.length) { w.innerHTML = '<div class="br-ket">Belum ada brief.</div>'; return; }
    if (!pilihId || !semua[pilihId]) pilihId = ids[0];
    const x = semua[pilihId], b = x.data;
    const posting = []; b.episode.forEach(e => (x.status[e.no].posting || []).forEach(p => posting.push({ ep: e.no, ...p })));
    w.innerHTML = `<div class="br-baris"><label>Brief <select id="brLId">${ids.map(id => `<option value="${esc(id)}" ${id === pilihId ? 'selected' : ''}>${esc(semua[id].data.idPenuh)} · ${esc(semua[id].data.kampanye)}</option>`).join('')}</select></label>
        <label>Waktu ukur <select id="brLW"><option>48 jam</option><option>7 hari</option></select></label>
        <label>Tanggal data <input id="brLTgl" value="${hariIni()}" style="width:110px"></label></div>
      <div class="br-ket">Satu LAPOR untuk satu waktu ukur. Posting yang diukur 48 jam dan 7 hari dilaporkan terpisah.</div>
      <div class="br-grid" style="margin:8px 0"><label>Penjualan (jumlah)<input id="brLJ" value="0"></label><label>Penjualan (nominal Rp)<input id="brLN" value="0"></label><label style="grid-column:span 2">Catatan<input id="brLC" placeholder="bebas"></label></div>
      ${posting.length ? '' : '<div class="br-val"><li class="peringatan">! Belum ada posting tercatat untuk brief ini. Tambahkan di tab Jadwal & riwayat (＋ posting).</li></div>'}
      <div id="brLPost">${posting.map((p, i) => `<div class="br-kartu" data-i="${i}"><label><input type="checkbox" checked data-pakai> <b>Episode ${esc(p.ep)}</b> · ${esc(p.platform)} · ${esc(p.tanggal)} · <a href="${esc(p.tautan)}" target="_blank">tautan</a></label>
        <div class="br-grid" style="margin-top:6px">${METRIK.map(m => `<label>${m.replace(/_/g, ' ').toLowerCase()}<input data-m="${m}" inputmode="numeric" placeholder="${m === 'PENGIKUT_BARU' && b.peran !== 'hiburan' ? 'opsional' : ''}"></label>`).join('')}</div></div>`).join('')}</div>
      <div class="br-baris"><button class="utama" id="brLBuat">Buat & salin LAPOR</button><span class="br-ket" id="brLInfo"></span></div>
      <textarea id="brLHasil" rows="12" readonly></textarea>
      <div class="br-kartu"><h4>LAPOR tersimpan</h4>${(ambil(KL, []).filter(l => l.id === b.id)).map(l => `<details><summary>${esc(l.tanggal)} · ${esc(l.waktu)}</summary><pre style="white-space:pre-wrap">${esc(l.teks)}</pre></details>`).join('') || '<span class="br-ket">belum ada</span>'}</div>`;
    w.querySelector('#brLId').onchange = e => { pilihId = e.target.value; tampil(); };
    w.querySelector('#brLBuat').onclick = async () => {
      const angka = v => String(v || '').replace(/[^\d]/g, '') || '0', kurang = [];
      const L1 = ['===LAPOR-INTEL v1.2===', 'ID: ' + b.idPenuh, 'TANGGAL_DATA: ' + w.querySelector('#brLTgl').value.trim(), 'WAKTU_UKUR: ' + w.querySelector('#brLW').value, 'BAB_TERBIT: -', 'PEMBACA_PER_BAB: -',
        'PENJUALAN: ' + angka(w.querySelector('#brLJ').value) + ' | ' + angka(w.querySelector('#brLN').value), 'CATATAN: ' + (w.querySelector('#brLC').value.trim().replace(/\|/g, '/') || '-')];
      w.querySelectorAll('#brLPost .br-kartu').forEach(k => {
        if (!k.querySelector('[data-pakai]').checked) return;
        const p = posting[Number(k.dataset.i)];
        L1.push('POSTING: ' + [p.ep, p.tanggal, p.platform, p.tautan].join(' | '));
        METRIK.forEach(m => { const v = k.querySelector(`[data-m="${m}"]`).value.trim(); if (!v) kurang.push(`ep ${p.ep} ${p.platform}: ${m}`); L1.push(m + ': ' + (v ? angka(v) : '-')); });
      });
      L1.push('===AKHIR-LAPOR===');
      const teks = L1.join('\n'); w.querySelector('#brLHasil').value = teks;
      try { await navigator.clipboard.writeText(teks); } catch (e) { w.querySelector('#brLHasil').select(); document.execCommand('copy'); }
      const arsip = ambil(KL, []); arsip.unshift({ id: b.id, tanggal: w.querySelector('#brLTgl').value.trim(), waktu: w.querySelector('#brLW').value, teks }); taruh(KL, arsip.slice(0, 200));
      w.querySelector('#brLInfo').textContent = 'Tersalin. Tempel di Ruang Analis.' + (kurang.length ? ` ${kurang.length} angka kosong diisi "-".` : '');
    };
  }

  /* ======================= perintah Gemini (komik) ======================= */
  const PEMERAN = { pipit: 'Pipit, Mbah Kapan, Bu Sigap (sisi keluarga kampung, audiens orang tua)', kos: 'Dodo, Tata, Bu Tagih, Pak Irit (sisi kos, audiens dewasa muda)' };
  KTT.perintahGeminiBrief = function (b, ep) {
    const pola = KTT.kamusPola()[b.pola.kode], fmt = (ep.format || b.format.join('; '));
    const L = [
      'Buat skrip KOMIK v1 dari BRIEF berikut, khusus EPISODE ' + ep.no + '.',
      'Tulis baris header: BRIEF: ' + b.idPenuh + ' | EP: ' + ep.no,
      '', b.mentah, '',
      pola ? `===POLA-INTEL v1===\nKODE: ${pola.kode}\nNAMA: ${pola.nama}\nBERLAKU: ${pola.berlaku.join('; ')}\nATURAN: ${pola.aturan}${pola.contoh ? '\nCONTOH: ' + pola.contoh : ''}\n===AKHIR-POLA===\n` : '',
      'Aturan dari dasbor:',
      `- HOOK di slide sampul ditulis persis: "${ep.hook}"`,
      `- Isi episode: ${ep.isi}`,
      `- PERAN ${b.peran}: ` + ({ hiburan: 'tanpa slide produk; CTA berupa ajakan berbagi/ikuti.', jembatan: 'produk hadir di dalam cerita, bukan iklan.', jualan: 'tampilkan produk dan arahkan ke tautan di bio.' })[b.peran],
      b.sisi ? `- Pemeran utama: ${PEMERAN[b.sisi]}.` : '',
      b.produk && b.peran !== 'hiburan' ? `- Produk: ${b.produk.nama}${b.produk.harga ? ' (' + b.produk.harga + ')' : ''}.` : '',
      `- CTA: ${b.cta}` + (b.caraAjakan === 'dm' && b.kataKunci ? ` Pakai kata_kunci=${b.kataKunci} di baris CTA dan sebut "komen ${b.kataKunci}" di caption.` : ' Arahkan ke link di bio, tanpa kata kunci komentar.'),
      b.hindari.length ? `- HINDARI: ${b.hindari.join('; ')}.` : '',
      fmt.includes('reels-sudut') ? '- FORMAT reels-sudut: setelah PROMPT ADEGAN biasa, tambahkan bagian "PROMPT ADEGAN REELS-SUDUT" berisi gambar baru untuk sudut lain atau akhir alternatif.' : '',
      b.trailer ? `- Trailer novel: pakai blok TRAILER-NOVEL di atas sebagai sumber; jangan membocorkan apa pun setelah bab ${b.batasBab || b.trailer.terjawabDi}. Pertanyaan "${b.trailer.pertanyaan}" dibiarkan tanpa jawaban.` : '',
      '- Alur tetap: 3 opsi cerita → outline → skrip → PROMPT ADEGAN.'
    ];
    return L.filter(s => s !== '').join('\n');
  };
})();
