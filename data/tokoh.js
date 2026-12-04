/* Tokoh tambahan: ditambahkan lewat menu Pustaka tokoh, tanpa mengubah kode.
   Disimpan di browser (localStorage 'ktt-tokoh') dan dibaca oleh dashboard komik dan Pabrik Lembar. */
window.KTT = window.KTT || {};
(function () {
  const KUNCI = 'ktt-tokoh';
  const bawaanId = new Set(['dodo', 'tata', 'pak_rt', 'pak_irit', 'bu_sigap', 'pipit', 'bu_tagih', 'mbah_kapan', 'bu_warung', 'kurir', 'bos', 'teman', 'pak_dhani']);

  // pose awal yang ditawarkan saat membuat tokoh baru (deskripsi dalam bahasa Inggris untuk prompt gambar)
  KTT.poseAwal = [
    ['melambai', 'waving happily with one hand, big smile, full body, facing the viewer'],
    ['menunjuk', 'pointing to the right side with one arm stretched out, excited open-mouth smile, full body'],
    ['berpikir', 'thinking with one finger on the chin, eyes looking up, small curious mouth, full body'],
    ['menang', 'cheering with both arms raised high, eyes closed with joy, full body'],
    ['kaget', 'surprised with both hands up near the face, wide eyes, small round open mouth, full body'],
    ['jempol', 'giving a big thumbs up with one hand, confident wink, full body']
  ];

  KTT.kodeTokoh = s => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24);

  KTT.tokohTambahan = {
    bawaanId,
    daftar() { try { return JSON.parse(localStorage.getItem(KUNCI)) || []; } catch (e) { return []; } },
    simpanSemua(list) { localStorage.setItem(KUNCI, JSON.stringify(list)); terapkan(); },
    simpan(t) {
      const list = this.daftar().filter(x => x.id !== t.id);
      list.push(t); list.sort((a, b) => a.nama.localeCompare(b.nama));
      this.simpanSemua(list);
    },
    hapus(id) { this.simpanSemua(this.daftar().filter(x => x.id !== id)); },
    ambil(id) { return this.daftar().find(x => x.id === id) || null; },
    // teks untuk ditempel ke Gemini (awal percakapan) atau ke berkas referensi skill
    profil(t) {
      return [
        '=== PROFIL TOKOH TAMBAHAN ===',
        `ID: ${t.id}`,
        `Nama: ${t.nama}`,
        `Peran: ${({ penuh: 'utama', ringan: 'pendukung', figuran: 'figuran' })[t.tier] || t.tier} (tier: ${t.tier})${t.bicara ? '' : '; tidak pernah bicara, tampil lewat ekspresi'}`,
        t.sifat ? `Sifat & cara bicara: ${t.sifat}` : '',
        `Tampilan (EN): ${t.tampilan}`,
        `Lembar karakter: sheet_${t.id}.jpg (lampirkan saat membuat gambar adegan yang memuat tokoh ini)`,
        '=== AKHIR PROFIL ==='
      ].filter(Boolean).join('\n');
    },
    // prompt untuk membuat lembar karakter (character sheet) tokoh baru
    promptSheet(t) {
      return `Create a character reference sheet for a NEW character in the same series as the attached character sheets (attach sheet_pipit.jpg and sheet_dodo.jpg as style references).
STYLE: exactly the same flat 2D cartoon style as the attached sheets: thick rounded outlines in dark brown-purple (#3A222E), flat colors with one level of cel shading, no gradients, no textures, simple vertical oval eyes with one highlight, mitten-like hands with four rounded fingers, same head-to-body proportions.
CHARACTER: ${t.nama}. ${t.tampilan}
LAYOUT: landscape 16:9, pure white background. Show the same character four times in a row: front view, three-quarter view, side view, and back view, all full body and the same size. Below them, a row of 4 head close-ups with expressions: happy, surprised, sad, annoyed.
Keep the outfit, colors and hairstyle identical in every view. No text, no labels, no names, no logos.`;
    }
  };

  function terapkan() {
    const list = KTT.tokohTambahan.daftar();
    if (KTT.katalog && KTT.katalog.pemeran) {
      Object.keys(KTT.katalog.pemeran).forEach(k => { if (KTT.katalog.pemeran[k].tambahan) delete KTT.katalog.pemeran[k]; });
      list.forEach(t => { if (!bawaanId.has(t.id)) KTT.katalog.pemeran[t.id] = { nama: t.nama, tier: t.tier, bicara: t.bicara !== false, tambahan: true }; });
    }
    if (KTT.pustakaLembar) {
      for (let i = KTT.pustakaLembar.length - 1; i >= 0; i--) if (KTT.pustakaLembar[i].tambahan) KTT.pustakaLembar.splice(i, 1);
      list.forEach(t => (t.pose || []).forEach(p => KTT.pustakaLembar.push({ id: `${t.id}_${p[0]}`, jenis: 'tokoh', tokoh: t.id, pose: p[1], tambahan: true })));
    }
  }
  KTT.terapkanTokoh = terapkan;
  terapkan();
  // tab lain (mis. Pabrik Lembar) menambah tokoh: perbarui tanpa muat ulang
  window.addEventListener('storage', e => { if (e.key === KUNCI) terapkan(); });
})();
