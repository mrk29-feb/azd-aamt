/* Adaptor 📥 Brief untuk Studio Komik: perintah Gemini per episode, pemeriksaan skrip terhadap brief,
   hook ke skrip, cek caption, dan data untuk Reels cuplikan. Tidak mengubah alur yang sudah ada. */
(function () {
  const $ = id => document.getElementById(id);
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9à-ÿ ]+/gi, ' ').replace(/\s+/g, ' ').trim();
  const app = () => KTT._app || null;
  KTT.pasangTombolBrief($('btnReel'));

  // brief yang tertaut: dari baris "BRIEF: 001 | EP: 2" di skrip, atau dari proyek
  function tautan(skrip, proyek) {
    const h = skrip && skrip.header && skrip.header.brief, p = proyek && proyek.brief;
    const id = (h && h.id) || (p && p.id), ep = (h && h.ep) || (p && p.ep);
    if (!id) return null;
    const x = KTT.briefDenganId(id);
    return { id, ep, x, b: x && x.data, e: x && x.data.episode.find(e => e.no === ep) };
  }
  KTT.briefReel = (skrip, proyek) => { const t = tautan(skrip, proyek); return t && t.b ? { kataKunci: t.b.kataKunci, caraAjakan: t.b.caraAjakan, cta: t.b.cta, hook: t.e && t.e.hook } : null; };
  const SARAN = ['Tunggu bagian akhirnya…', 'Kok bisa jadi begini? 👀', 'Ini awal mulanya…', 'Endingnya nggak ketebak', 'Pernah ngalamin ini?'];
  KTT.saranHookReel = (skrip, proyek) => {
    const t = tautan(skrip, proyek), hindari = norm(t && t.e ? t.e.hook : ((skrip.slides[0] || {}).hook || {}).teks);
    const n = (skrip.header.judul || '').length;
    return SARAN.map((_, i) => SARAN[(n + i) % SARAN.length]).find(s => norm(s) !== hindari) || SARAN[0];
  };
  KTT.cekHookReel = (skrip, proyek, teks) => {
    const t = tautan(skrip, proyek), carousel = norm(t && t.e ? t.e.hook : ((skrip.slides.find(s => s.hook) || {}).hook || {}).teks);
    if (!teks) return 'Teks hook Reels kosong.';
    if (carousel && norm(teks) === carousel) return 'Hook Reels sama dengan hook carousel. Ruang Analis meminta keduanya berbeda.';
    return '';
  };

  // pemeriksaan skrip terhadap brief (ditambahkan ke validasi yang sudah ada)
  function cekBrief(skrip) {
    const a = app(), t = tautan(skrip, a && a.proyek), out = [];
    if (!t || !skrip.slides.length) return out;
    if (!t.b) return [{ tingkat: 'peringatan', pesan: `Skrip tertaut ke brief ${t.id}, tetapi brief itu belum ada di dasbor. Tempel dulu di 📥 Brief.` }];
    if (!t.e) return [{ tingkat: 'peringatan', pesan: `Episode ${t.ep || '?'} tidak ada di brief ${t.b.idPenuh}.` }];
    const b = t.b, e = t.e;
    out.push({ tingkat: 'info', pesan: `Mengikuti brief ${b.idPenuh} episode ${e.no} (${b.peran}${b.sisi ? ', sisi ' + b.sisi : ''}).` });
    const sampul = skrip.slides.find(s => s.hook) || skrip.slides[0];
    const hk = sampul && sampul.hook ? sampul.hook.teks : '';
    if (!hk) out.push({ tingkat: 'peringatan', pesan: `Slide sampul belum punya HOOK. Brief meminta: "${e.hook}".` });
    else if (norm(hk) !== norm(e.hook)) out.push({ tingkat: 'peringatan', no: sampul.hookNo, pesan: `HOOK sampul berbeda dari brief. Brief: "${e.hook}". Pakai tombol "Terapkan hook brief" di 📥 Brief.` });
    const cta = skrip.slides.find(s => s.cta), kk = cta ? cta.kataKunci : '';
    if (b.caraAjakan === 'dm' && b.kataKunci && kk !== b.kataKunci) out.push({ tingkat: 'peringatan', no: cta && cta.ctaNo, pesan: `Kata kunci CTA ${kk ? '"' + kk + '"' : 'kosong'}; brief meminta ${b.kataKunci}.` });
    if (b.caraAjakan === 'bio' && kk) out.push({ tingkat: 'info', no: cta && cta.ctaNo, pesan: `Brief memakai ajakan lewat bio; kata kunci ${kk} tidak diperlukan.` });
    const pakaiProduk = KTT.produkDipakai ? KTT.produkDipakai(skrip).length : 0;
    if (b.peran !== 'hiburan' && b.produk && !pakaiProduk) out.push({ tingkat: 'peringatan', pesan: `PERAN ${b.peran}: produk "${b.produk.nama}" belum muncul di skrip.` });
    if (b.peran === 'hiburan' && pakaiProduk) out.push({ tingkat: 'peringatan', pesan: 'PERAN hiburan, tetapi skrip memuat slide produk.' });
    const teksSemua = norm(skrip.slides.map(s => (s.panels || []).map(p => (p.narasi || []).map(n => n.teks).join(' ')).join(' ')).join(' ') + ' ' + skrip.header.captionIg);
    b.hindari.forEach(h => { const k = norm(h); if (k && k.length > 3 && teksSemua.includes(k)) out.push({ tingkat: 'peringatan', pesan: `Skrip menyebut "${h}", padahal brief meminta dihindari.` }); });
    if (b.trailer && b.trailer.pertanyaan) out.push({ tingkat: 'info', pesan: `Trailer: pastikan tidak ada bocoran setelah bab ${b.batasBab || b.trailer.terjawabDi}.` });
    // status otomatis
    if (t.x.status[e.no] && t.x.status[e.no].status === 'antre') KTT.setStatusEpisode(b.id, e.no, 'diproduksi');
    return out;
  }
  const v0 = KTT.validasi;
  KTT.validasi = function (skrip) { return v0.apply(this, arguments).concat(cekBrief(skrip)); };
  const c0 = KTT.buatCaption;
  KTT.buatCaption = function (skrip) {
    const r = c0.apply(this, arguments), a = app(), t = tautan(skrip, a && a.proyek);
    if (t && t.b && r && r.cek) {
      const ig = r.ig || '';
      if (t.b.caraAjakan === 'dm' && t.b.kataKunci && !ig.includes(t.b.kataKunci)) r.cek.push({ tingkat: 'peringatan', pesan: `Caption feed belum memuat kata kunci ${t.b.kataKunci} dari brief.` });
      if (t.b.caraAjakan === 'bio' && !/bio/i.test(ig)) r.cek.push({ tingkat: 'peringatan', pesan: 'Brief meminta ajakan lewat bio; caption feed belum menyebut "bio".' });
      if (t.b.produk && t.b.produk.tautan) r.cek.push({ tingkat: 'ok', pesan: `Tautan produk brief: ${t.b.produk.tautan} (pasang di bio / lynk).` });
    }
    return r;
  };

  KTT.briefAdapter = {
    segmen: 'komik', nama: 'Studio Komik',
    alat(b, ep, w, segar) {
      const a = app(), p = a && a.proyek, terikat = p && p.brief && p.brief.id === b.id && p.brief.ep === ep.no;
      w.innerHTML = `<div class="br-kartu" style="background:#FBF6EF"><h4>Episode ${ep.no} di Studio Komik</h4>
        <div class="br-baris"><button class="utama" data-a="gemini">Salin perintah Gemini (episode ${ep.no})</button>
        <button data-a="tautkan">${terikat ? '✓ Tertaut ke proyek ini' : 'Tautkan ke proyek ini'}</button>
        <button data-a="hook">Terapkan hook brief ke skrip</button>
        <button data-a="posting">＋ posting (tandai terbit)</button></div>
        <div class="br-ket" data-info>Perintah berisi brief lengkap, aturan pola, dan baris header <code>BRIEF: ${b.idPenuh} | EP: ${ep.no}</code>, jadi skrip dari Gemini otomatis tertaut ke episode ini.</div></div>`;
      const info = w.querySelector('[data-info]');
      const tautkan = () => { if (!p) return; p.brief = { id: b.id, ep: ep.no }; KTT.simpanOtomatis && KTT.simpanOtomatis(p); KTT.setStatusEpisode(b.id, ep.no, 'diproduksi'); a.prosesSkrip(); };
      w.querySelector('[data-a="gemini"]').onclick = async () => {
        const t = KTT.perintahGeminiBrief(b, ep);
        try { await navigator.clipboard.writeText(t); info.textContent = 'Tersalin. Tempel di Gemini (skill penulis-kos-tanggal-tua), satu percakapan untuk episode ini.'; } catch (e) { prompt('Salin teks ini:', t); }
        tautkan(); if ($('mulaiIde')) { $('mulaiIde').value = `${b.kampanye}: ${ep.isi}`; $('mulaiProduk').value = b.produk ? b.produk.nama : ''; $('mulaiKomen').checked = b.caraAjakan === 'dm'; }
      };
      w.querySelector('[data-a="tautkan"]').onclick = () => { tautkan(); segar(); };
      w.querySelector('[data-a="hook"]').onclick = () => {
        if (!p || !p.skrip) { info.textContent = 'Skrip masih kosong. Tempel skrip dari Gemini dulu.'; return; }
        const baris = p.skrip.split('\n'), sk = a.skrip, sampul = sk.slides.find(s => s.hook) || null;
        if (!sampul || !sampul.hookNo) {
          const s1 = sk.slides[0]; if (!s1) { info.textContent = 'Skrip belum punya slide.'; return; }
          baris.splice(s1.no, 0, 'HOOK: ' + ep.hook);
        } else {
          const i = sampul.hookNo - 1;
          baris[i] = baris[i].replace(/(HOOK\s*:\s*)(.*?)(\s*\|\s*sub\s*=.*)?$/i, (m, k, isi, sub) => k + ep.hook + (sub || ''));
        }
        p.skrip = baris.join('\n'); $('skrip').value = p.skrip; KTT.simpanOtomatis && KTT.simpanOtomatis(p); a.prosesSkrip();
        info.textContent = 'Hook sampul diganti sesuai brief.';
      };
      w.querySelector('[data-a="posting"]').onclick = () => KTT.tambahPostingBrief(b.id, ep.no, segar);
    }
  };
})();
if (KTT._app) KTT._app.prosesSkrip();
