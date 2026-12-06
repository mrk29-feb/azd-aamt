/* Caption multiplatform tanpa AI: merapikan caption dari skrip (ditulis Gemini) dan menambahkan bagian yang
   harus konsisten (kata kunci, akun, label affiliate, hashtag), lalu memeriksa kualitasnya. */
window.KTT = window.KTT || {};
(function () {
  const KAMPUNG = ['pipit', 'bu_sigap', 'pak_irit', 'mbah_kapan'];
  const bank = {
    dasar: ['#kostanggaltua'],
    kos: ['#anakkos', '#tanggaltua', '#komikstrip', '#relatable', '#komikindonesia'],
    kampung: ['#aktivitasanak', '#worksheetanak', '#ibumuda', '#komikkeluarga', '#belajarsambilbermain'],
    musim: {
      libur_sekolah: ['#liburansekolah'], hari_ibu: ['#hariibu'], ramadan: ['#ramadan'], lebaran: ['#lebaran'], mudik: ['#mudik'],
      tanggal_tua: ['#tanggaltua'], gajian: ['#gajian'], musim_hujan: ['#musimhujan'], agustusan: ['#17agustus'], spt: ['#laporspt', '#pajak'],
      tahun_ajaran_baru: ['#tahunajaranbaru']
    }
  };
  // frasa yang dicari orang di Instagram (dipakai di caption Reels untuk pencarian)
  const frasaCari = { kampung: 'aktivitas anak di rumah, worksheet anak', kos: 'komik anak kos, cerita tanggal tua' };
  const pancingan = /(tag\s*\d*\s*(teman|temen|orang)|komen\s+(ya|yes|setuju|amin|aamiin)\b|like\s+kalau|like\s+jika|share\s+kalau|bagikan\s+kalau|ketik\s+(ya|yes|amin))/i;

  KTT.panggung = function (skrip) {
    const ids = Object.values(skrip.header.pemeran || {});
    return ids.some(id => KAMPUNG.includes(id)) ? 'kampung' : 'kos';
  };
  function hashtag(skrip, batas) {
    const h = skrip.header, pg = KTT.panggung(skrip);
    const dari = (h.hashtag || '').split(/\s+/).filter(t => t.startsWith('#'));
    const semua = [...bank.dasar, ...dari, ...(bank.musim[h.musim] || []), ...bank[pg]];
    const unik = []; semua.forEach(t => { const k = t.toLowerCase(); if (!unik.some(u => u.toLowerCase() === k)) unik.push(t); });
    return unik.slice(0, batas);
  }
  const ctaSlide = skrip => skrip.slides.find(s => s.kataKunci && s.tipe === 'cta') || skrip.slides.find(s => s.kataKunci);
  const adaAffiliate = skrip => (KTT.produkDipakai ? KTT.produkDipakai(skrip) : []).some(id => KTT.jenisProduk && KTT.jenisProduk(id) !== 'sendiri');
  const adaProduk = skrip => (KTT.produkDipakai ? KTT.produkDipakai(skrip) : []).length > 0;
  const kalimatPertama = t => { const m = (t || '').match(/^.*?[.!?](\s|$)/); return (m ? m[0] : (t || '')).trim(); };

  KTT.buatCaption = function (skrip) {
    const h = skrip.header, akun = (KTT.merek && KTT.merek.akun) || '@littlefindsbylia';
    const cta = ctaSlide(skrip);
    const aff = adaAffiliate(skrip), produk = adaProduk(skrip), pg = KTT.panggung(skrip);
    // produk: arahkan ke link di bio; kata kunci komen hanya bila diaktifkan
    const kk = cta && (!produk || KTT.ctaKomen !== false) ? cta.kataKunci : '';
    const kalimatCta = produk
      ? (kk ? `Link-nya ada di bio ✨ Atau komen ${kk}, nanti aku kirim lewat DM.` : 'Link-nya ada di bio ✨')
      : (kk ? `Komen ${kk}, nanti aku kirim link-nya lewat DM ✨` : '');
    const label = aff ? '(link affiliate)' : '';
    const pakaiCta = (teks, kalimat) => (kalimat && !/link-?nya ada di bio/i.test(teks) && !(kk && new RegExp(`\\b${kk}\\b`).test(teks))) ? `${teks}\n\n${kalimat}` : teks;

    const igDasar = (h.captionIg || h.caption || h.judul || '').trim();
    let ig = pakaiCta(igDasar, kalimatCta);
    if (label) ig += `\n${label}`;
    ig += '\n\n' + hashtag(skrip, 5).join(' ');

    let reelsDasar = (h.captionReels || '').trim() || kalimatPertama(igDasar);
    let reels = pakaiCta(reelsDasar, kalimatCta);
    if (!h.captionReels && produk) reels += `\n${frasaCari[pg]}.`;
    if (label) reels += `\n${label}`;
    reels += '\n\n' + hashtag(skrip, 3).join(' ');

    let threads = (h.threads || []).filter(Boolean);
    if (!threads.length && igDasar) threads = [igDasar.replace(/#\S+/g, '').trim()];
    if (produk) threads = threads.concat([`(balasan) Yang nanya link-nya: ada di bio ${akun}${kk ? ` — atau komen ${kk} di postingan IG-nya` : ''}.`]);

    const pin = (h.komentarPin || '').trim() || (produk ? `👉 Link-nya ada di bio ${akun}${kk ? `, atau komen ${kk} biar aku kirim lewat DM` : ''}.${label ? ' ' + label : ''}` : (kk ? `👉 Komen ${kk}, link-nya aku kirim lewat DM.${label ? ' ' + label : ''}` : ''));
    let story = (h.story || '').trim();
    if (!story && KTT.timReel) { const t = KTT.timReel(skrip); story = `Polling: Tim ${t[0].nama} atau Tim ${t[1].nama}?`; }

    return { ig, reels, threads, pin, story, cek: KTT.cekCaption({ ig, igDasar, reels, threads, kk, h }) };
  };

  KTT.cekCaption = function ({ ig, igDasar, reels, threads, kk, h }) {
    const out = [];
    const tambah = (tingkat, pesan) => out.push({ tingkat, pesan });
    if (!igDasar) tambah('peringatan', 'Caption feed kosong. Minta Gemini menulis CAPTION_IG.');
    const baris1 = (igDasar.split('\n')[0] || '');
    if (baris1.length > 125) tambah('peringatan', `Baris pertama ${baris1.length} karakter; Instagram memotongnya di sekitar 125 karakter sebelum "selengkapnya". Taruh hook di awal.`);
    if (igDasar && !/\?/.test(igDasar)) tambah('info', 'Caption feed belum punya pertanyaan untuk pembaca.');
    if (pancingan.test(ig + '\n' + reels + '\n' + threads.join('\n'))) tambah('peringatan', 'Ada kalimat pancingan ("tag teman", "komen ya", "like kalau..."). Meta menurunkan jangkauan post seperti ini; ganti dengan pertanyaan yang alami.');
    if (/https?:\/\/|lynk\.id|shopee\.|s\.id\//i.test(igDasar + (h.captionReels || ''))) tambah('peringatan', 'Ada tautan di caption Instagram; tautan di sana tidak bisa diklik. Arahkan ke link di bio.');
    threads.forEach((t, i) => { if (t.length > 500) tambah('peringatan', `Threads ${i + 1}: ${t.length} karakter (batas 500).`); });
    const jmlTag = (h.hashtag || '').split(/\s+/).filter(t => t.startsWith('#')).length;
    if (jmlTag > 8) tambah('info', `HASHTAG dari skrip ${jmlTag} buah; caption memakai 5 yang paling relevan.`);
    if (!out.length) tambah('ok', 'Caption siap dipakai.');
    return out;
  };

  KTT.berkasCaption = function (skrip) {
    const c = KTT.buatCaption(skrip);
    const f = { 'caption.txt': c.ig + '\n', 'caption_reels.txt': c.reels + '\n' };
    if (c.threads.length) f['threads.txt'] = c.threads.map((t, i) => `[${i + 1}/${c.threads.length}]\n${t}`).join('\n\n') + '\n';
    if (c.pin) f['komentar_pin.txt'] = c.pin + '\n';
    if (c.story) f['story.txt'] = c.story + '\n';
    return f;
  };
})();
