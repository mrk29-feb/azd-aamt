/* Adaptor 📥 Brief untuk Pabrik Lembar: cocokkan produk ke resep, isi hook/CTA/kata kunci bahan promosi,
   dan buat slide tantangan + slide jawaban (pola P-01) dari satu halaman worksheet. */
(function () {
  const L = KTT.L, $ = id => document.getElementById(id);
  const norm = s => String(s || '').toLowerCase().replace(/[★🎁]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  KTT.pasangTombolBrief($('btnPromosi'));
  const lembar = () => KTT._lembar;

  function cocokResep(nama) {
    const n = norm(nama); if (!n) return '';
    let terbaik = '', skor = 0;
    Object.entries(L.resep).forEach(([k, r]) => {
      const rn = norm(r.nama.replace(/\{nama\}/g, '')), kata = n.split(' ').filter(w => w.length > 2);
      const s = rn === n ? 100 : rn.includes(n) || n.includes(rn) ? 80 : kata.filter(w => rn.includes(w)).length * 10;
      if (s > skor) { skor = s; terbaik = k; }
    });
    return skor >= 20 ? terbaik : '';
  }
  const judulHal = (x, i) => `${i + 1}. ${L.datar(L.tb(L.infoHalaman ? L.infoHalaman(lembar().paket, x.hal, x.siap).judul : x.siap.mesin.nama, 'id'), '')}`;

  async function slide(paket, entri, idx, jenis, b, ep) {
    await (L.emojiTM ? L.emojiTM.siap : Promise.resolve());
    await document.fonts.load('60px "Lilita One"').catch(() => {});
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#FBF3E6'; x.fillRect(0, 0, W, H);
    const pita = jenis === 'jawaban' ? '#489496' : '#E8574B';
    x.fillStyle = pita; x.fillRect(0, 0, W, 200);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#FFFFFF';
    x.font = '64px "Lilita One", sans-serif'; x.fillText(jenis === 'jawaban' ? 'JAWABAN' : 'TANTANGAN', W / 2, 62);
    const teks = jenis === 'jawaban' ? 'Sudah ketemu? Cocokkan jawabanmu di sini!' : ep.hook;
    let u = 44; x.font = `${u}px "Lilita One", sans-serif`;
    const bungkus = t => { const kata = String(t).split(/\s+/), out = []; let br = ''; kata.forEach(k => { const cc = br ? br + ' ' + k : k; if (x.measureText(cc).width > W - 120 && br) { out.push(br); br = k; } else br = cc; }); if (br) out.push(br); return out; };
    let baris = bungkus(teks); while (baris.length > 2 && u > 30) { u -= 4; x.font = `${u}px "Lilita One", sans-serif`; baris = bungkus(teks); }
    baris.slice(0, 2).forEach((t, i) => x.fillText(t, W / 2, 128 + i * u * 1.15 - (baris.length > 1 ? u * 0.4 : 0)));
    const semua = lembar().semua, hal = L.renderHalaman(paket, semua, idx, 4, null, jenis === 'jawaban' ? { kunci: true } : {});
    const lebar = 700, tinggi = lebar * hal.height / hal.width, px = (W - lebar) / 2, py = 222;
    x.save(); x.shadowColor = 'rgba(0,0,0,.25)'; x.shadowBlur = 24; x.shadowOffsetY = 8; x.fillStyle = '#fff'; x.fillRect(px, py, lebar, tinggi); x.restore();
    x.drawImage(hal, px, py, lebar, tinggi);
    const yb = Math.min(H - 70, py + tinggi + 46);
    x.fillStyle = '#2E1F28'; x.font = '40px "Lilita One", sans-serif';
    const kk = b.caraAjakan === 'dm' ? b.kataKunci : '';
    x.fillText(jenis === 'jawaban' ? (kk ? `Mau lembar lengkapnya? Komen ${kk} ✨` : 'Lembar lengkapnya: link di bio ✨') : (kk ? `Jawab di komentar + tulis ${kk} 👇` : 'Jawabannya di slide berikutnya 👉'), W / 2, yb);
    x.font = '28px "Patrick Hand", sans-serif'; x.fillStyle = '#7A6A72'; x.fillText(KTT.merek && KTT.merek.akun ? KTT.merek.akun : '@littlefindsbylia', W / 2, H - 22);
    return c;
  }

  KTT.briefAdapter = {
    segmen: 'lembar', nama: 'Pabrik Lembar',
    alat(b, ep, w, segar) {
      const paket = lembar().paket, saran = b.produk ? cocokResep(b.produk.nama) : '';
      const isi = lembar().semua.map((x, i) => ({ x, i })).filter(o => o.x.jenis === 'isi');
      const t = norm(b.tampilkan);
      const pilihAwal = (t && isi.find(o => norm(judulHal(o.x, o.i)).includes(t) || norm(o.x.siap.mesin.nama && o.x.siap.mesin.nama.id).includes(t))) || isi.find(o => !o.x.siap.mesin.tanpaKunci) || isi[0];
      w.innerHTML = `<div class="br-kartu" style="background:#FBF6EF"><h4>Episode ${ep.no} di Pabrik Lembar</h4>
        <div class="br-baris"><label>Resep produk <select data-resep><option value="">(pakai paket yang sedang dibuka)</option>${Object.entries(L.resep).map(([k, r]) => `<option value="${k}" ${k === saran ? 'selected' : ''}>${r.nama.replace(/\{nama\}/g, '(nama)')}</option>`).join('')}</select></label>
          <button class="utama" data-a="pakai">Pakai brief untuk promosi</button></div>
        <div class="br-ket">Mengisi hook, CTA, dan kata kunci di <b>Bahan promosi</b> paket ini. ${saran ? '' : (b.produk ? 'Produk brief belum cocok dengan resep mana pun; pilih manual atau pakai paket yang sedang dibuka.' : '')}</div>
        <h4 style="margin-top:10px">Slide tantangan (pola P-01)</h4>
        <div class="br-baris"><label>Halaman <select data-hal>${isi.map(o => `<option value="${o.i}" ${pilihAwal && o.i === pilihAwal.i ? 'selected' : ''}>${judulHal(o.x, o.i).replace(/</g, '')}</option>`).join('')}</select></label>
          <button data-a="tantangan">Unduh slide tantangan</button><button data-a="jawaban">Unduh slide jawaban</button></div>
        <div class="br-ket">1080×1350 untuk carousel: slide tantangan tanpa jawaban, slide jawaban dari kunci halaman yang sama.${b.tampilkan ? ' TAMPILKAN di brief: "' + b.tampilkan + '".' : ''}</div>
        <div class="br-baris"><button data-a="posting">＋ posting (tandai terbit)</button><span class="br-ket" data-info></span></div></div>`;
      const info = w.querySelector('[data-info]');
      w.querySelector('[data-a="pakai"]').onclick = () => {
        const k = w.querySelector('[data-resep]').value;
        if (k && !confirm('Muat resep ini ke editor? Paket yang sedang dibuka akan diganti (simpan dulu bila perlu).')) return;
        const p = k ? L.terapkanResep(k, 'id') : paket;
        p.promosi = Object.assign({}, p.promosi || {}, { hook: [ep.hook] });
        p.kataKunci = b.caraAjakan === 'dm' ? b.kataKunci : '';
        p.brief = { id: b.id, idPenuh: b.idPenuh, ep: ep.no, cta: b.cta, caraAjakan: b.caraAjakan, kataKunci: b.kataKunci, tautan: b.produk ? b.produk.tautan : '' };
        lembar().paket = p; KTT.setStatusEpisode(b.id, ep.no, 'diproduksi');
        info.textContent = 'Siap. Buka 📣 Bahan promosi untuk caption dan gambar.'; segar();
      };
      const unduhSlide = async jenis => {
        const idx = Number(w.querySelector('[data-hal]').value), c = await slide(lembar().paket, lembar().semua[idx], idx, jenis, b, ep);
        c.toBlob(bl => KTT.unduh(bl, `brief-${b.idPenuh}_ep${ep.no}_${jenis}.png`), 'image/png');
        KTT.setStatusEpisode(b.id, ep.no, 'diproduksi');
      };
      w.querySelector('[data-a="tantangan"]').onclick = () => unduhSlide('tantangan');
      w.querySelector('[data-a="jawaban"]').onclick = () => unduhSlide('jawaban');
      w.querySelector('[data-a="posting"]').onclick = () => KTT.tambahPostingBrief(b.id, ep.no, segar);
    }
  };

  // CTA brief menggantikan CTA bawaan di caption bahan promosi
  const bahan0 = L.bahanPromosi;
  L.bahanPromosi = async function (paket) {
    const h = await bahan0.apply(this, arguments), br = paket && paket.brief;
    if (!br || !h || !h.berkas) return h;
    const ajakan = br.cta + (br.caraAjakan === 'dm' && br.kataKunci ? ` Komen ${br.kataKunci}, nanti aku kirim lewat DM.` : '');
    Object.keys(h.berkas).filter(f => /caption|threads|reels/i.test(f) && typeof h.berkas[f] === 'string').forEach(f => {
      h.berkas[f] = h.berkas[f].replace(/(Link-nya ada di bio ✨|Link download gratisnya ada di bio 🎁)( Bisa juga komen \S+, nanti aku kirim lewat DM\.)?/g, ajakan);
    });
    h.berkas['brief.txt'] = `Brief ${br.idPenuh} · episode ${br.ep}\nCTA: ${br.cta}\nKata kunci: ${br.kataKunci || '-'} (ajakan lewat ${br.caraAjakan})\nTautan produk: ${br.tautan || '-'}\n`;
    return h;
  };
})();
