/* Validator KOMIK v1: error menghentikan render, peringatan tetap dirender, info sebagai catatan. */
window.KTT = window.KTT || {};

KTT.jarakEja = function (a, b) {
  const m = a.length, n = b.length;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return d[m][n];
};

KTT.cocokkan = function (kelompok, nilai) {
  // Kembalikan {ok, saran} untuk nilai terhadap daftar katalog.
  const K = KTT.katalog;
  const daftar = K[kelompok] || [];
  if (!nilai) return { ok: true };
  if (daftar.includes(nilai)) return { ok: true };
  const alias = (K.alias[kelompok] || {})[nilai];
  if (alias) return { ok: false, saran: alias, lewat: 'alias' };
  let terbaik = null, jarak = 99;
  daftar.forEach(d => { const j = KTT.jarakEja(nilai, d); if (j < jarak) { jarak = j; terbaik = d; } });
  if (jarak <= 2) return { ok: false, saran: terbaik, lewat: 'ejaan' };
  return { ok: false, saran: null };
};

KTT.validasi = function (s) {
  const K = KTT.katalog;
  const out = [];
  const tambah = (tingkat, no, pesan) => out.push({ tingkat, no, pesan });
  const cek = (kelompok, nilai, no, label) => {
    if (!nilai) return;
    const r = KTT.cocokkan(kelompok, nilai);
    if (r.ok) return;
    if (kelompok === 'latar' && K.latar_belum.includes(nilai)) {
      tambah('peringatan', no, `Latar "${nilai}" belum tersedia di Fase 1. Ganti ke latar lain atau jadikan slide MODE=adegan.`);
    } else if (r.saran) {
      tambah('peringatan', no, `${label} "${nilai}" tidak ada di katalog; dipakai "${r.saran}".`);
    } else {
      tambah('peringatan', no, `${label} "${nilai}" tidak ada di katalog dan tidak punya padanan; dicatat di Daftar Aset Diminta.`);
    }
  };

  if (s.kosong) { tambah('error', 0, 'Skrip masih kosong.'); return out; }
  if (!s.versiOk) tambah('error', 1, 'Baris pertama harus "#KOMIK v1".');
  s.masalahParse.forEach(m => tambah(m.ringan ? 'info' : 'peringatan', m.no, m.pesan));

  const h = s.header;
  if (!h.katalog) tambah('peringatan', 0, 'Header "KATALOG: v1" tidak ada.');
  else if (h.katalog !== K.versi) tambah('peringatan', 0, `Skrip ditulis untuk katalog ${h.katalog}, dashboard memakai ${K.versi}. Perbarui skill penulis.`);
  if (!Object.keys(h.pemeran).length) tambah('error', 0, 'Header PEMERAN kosong atau salah format (contoh: PEMERAN: A=dodo, B=tata).');
  Object.entries(h.pemeran).forEach(([a, id]) => { if (!K.pemeran[id]) tambah('error', 0, `Pemeran "${id}" (alias ${a}) tidak ada di katalog.`); });
  if (h.musim) cek('musim', h.musim, 0, 'Musim');
  if (!h.caption) tambah('info', 0, 'CAPTION belum diisi.');
  if (!h.hashtag) tambah('info', 0, 'HASHTAG belum diisi.');
  if (Object.keys(h.pemeran).length && !Object.values(h.pemeran).includes('pak_rt')) tambah('info', 0, 'Pak RT belum ada di PEMERAN. Aturan seri: setiap post ditutup reaksi Pak RT.');

  const n = s.slides.length;
  if (!n) tambah('error', 0, 'Belum ada [SLIDE n].');
  if (n && (n < 3 || n > 10)) tambah('peringatan', 0, `Jumlah slide ${n}; disarankan 3-10.`);
  else if (n > 8) tambah('info', 0, `Jumlah slide ${n}; standar baru 6-7 slide (termasuk CTA) agar pembaca sampai ke punchline.`);

  let jumlahIntensitas3 = 0;
  const pakRtAlias = Object.keys(h.pemeran).find(a => h.pemeran[a] === 'pak_rt');

  s.slides.forEach((sl, idx) => {
    const tag = `Slide ${sl.n}`;
    cek('tipe', sl.tipe, sl.no, `${tag}: TIPE`);
    cek('beat', sl.beat, sl.no, `${tag}: BEAT`);
    cek('shot', sl.shot, sl.no, `${tag}: SHOT`);
    cek('layout', sl.layout, sl.no, `${tag}: LAYOUT`);
    if (!K.mode.includes(sl.mode)) tambah('peringatan', sl.no, `${tag}: MODE "${sl.mode}" tidak dikenal; dianggap modular.`);
    if (sl.mode === 'adegan' && !sl.gambar) tambah('error', sl.no, `${tag}: MODE=adegan wajib punya GAMBAR=nomor.`);
    if (sl.tipe === 'cover' && idx !== 0) tambah('peringatan', sl.no, `${tag}: TIPE=cover sebaiknya di slide pertama.`);
    if (sl.tipe === 'cta' && idx !== n - 1) tambah('peringatan', sl.no, `${tag}: TIPE=cta sebaiknya di slide terakhir.`);
    if (sl.tipe === 'cta' && !sl.cta) tambah('peringatan', sl.no, `${tag}: slide CTA belum punya baris CTA.`);
    if (sl.tipe === 'produk' && !h.produk) tambah('error', sl.no, `${tag}: slide produk butuh PRODUK_AKTIF di header.`);
    if (sl.tipe === 'cover' && !sl.judulSlide && !sl.hook) tambah('info', sl.no, `${tag}: cover tanpa JUDUL_SLIDE atau HOOK.`);
    if (sl.n === 1 && !sl.hook) tambah('info', sl.no, `${tag}: belum ada HOOK (teks besar pembuka). Slide pertama yang kuat menaikkan jangkauan.`);
    if (sl.hook && sl.hook.teks.length > 48) tambah('peringatan', sl.hookNo, `${tag}: HOOK ${sl.hook.teks.length} karakter; usahakan di bawah 48 agar terbaca sekilas.`);
    // CTA & label produk: nama platform dibuang otomatis dari gambar
    if (sl.cta && KTT.buangPlatform && KTT.buangPlatform(sl.cta) !== sl.cta.trim()) tambah('info', sl.ctaNo, `${tag}: nama platform di CTA tidak ditulis di gambar (jadi "${KTT.buangPlatform(sl.cta)}"). Sebut platformnya di caption saja.`);
    sl.panels.forEach(p => { if (p.produk && p.produk.teks && KTT.buangPlatform && KTT.buangPlatform(p.produk.teks) !== p.produk.teks.trim()) tambah('info', p.produk.no, `${tag}: nama platform di label produk dibuang dari gambar.`); });
    // tata 2 panel
    if (sl.tata === 2) {
      if (sl.mode !== 'adegan') tambah('peringatan', sl.no, `${tag}: TATA=2 hanya berlaku untuk MODE=adegan.`);
      else {
        const p2 = sl.panels.filter(p => p.n >= 2);
        if (!p2.length || !p2.some(p => p.dialog.length || p.narasi.length || p.sfx.length)) tambah('peringatan', sl.no, `${tag}: TATA=2 tapi tidak ada isi [PANEL 2]. Tulis [PANEL 1] dan [PANEL 2] sebelum dialog masing-masing.`);
        if (sl.tipe === 'cover' || sl.beat === 'hook' || sl.tipe === 'produk') tambah('info', sl.no, `${tag}: slide ${sl.tipe === 'produk' ? 'produk' : 'pembuka'} lebih kuat sebagai 1 panel.`);
        sl.panels.forEach(p => {
          p.dialog.forEach(d => { if ((d.teks || '').length > 60) tambah('info', d.no, `${tag} panel ${p.n}: balon ${d.teks.length} karakter; di panel kecil usahakan di bawah 60.`); });
        });
      }
    } else if (sl.panels.some(p => p.n >= 2) && sl.mode === 'adegan') {
      tambah('info', sl.no, `${tag}: ada [PANEL 2] tapi slide tidak memakai TATA=2; semua isi digambar di satu panel.`);
    }

    let balonSlide = 0;
    sl.panels.forEach(p => {
      if (p.latar) {
        cek('latar', p.latar.id, p.latar.no, `${tag}: latar`);
        cek('waktu', p.latar.waktu, p.latar.no, `${tag}: WAKTU`);
        cek('cuaca', p.latar.cuaca, p.latar.no, `${tag}: CUACA`);
        cek('dekor', p.latar.dekor, p.latar.no, `${tag}: DEKOR`);
        if (sl.mode === 'adegan') tambah('info', p.latar.no, `${tag}: baris LATAR diabaikan pada slide adegan (latar ada di gambar).`);
      }
      if (p.latarEmosi) cek('latar_emosi', p.latarEmosi.id, p.latarEmosi.no, `${tag}: LATAR_EMOSI`);
      const unik = new Set(p.karakter.map(k => k.alias));
      if (unik.size > 3) tambah('error', p.karakter[0].no, `${tag}: lebih dari 3 karakter dalam satu panel.`);
      p.karakter.forEach(k => {
        if (!h.pemeran[k.alias]) tambah('error', k.no, `${tag}: alias ${k.alias} tidak ada di PEMERAN.`);
        cek('emosi', k.emosi, k.no, `${tag}: emosi`);
        if (k.intensitas === 3) {
          jumlahIntensitas3++;
          if (sl.beat !== 'punchline') tambah('peringatan', k.no, `${tag}: intensitas 3 hanya untuk BEAT=punchline.`);
        }
        if (k.intensitas < 1 || k.intensitas > 3) tambah('peringatan', k.no, `${tag}: intensitas harus 1-3.`);
      });
      if (p.dialog.length > 3) tambah('error', p.dialog[3].no, `${tag}: lebih dari 3 balon dalam satu panel.`);
      p.dialog.forEach(d => {
        balonSlide++;
        if (!h.pemeran[d.alias]) tambah('error', d.no, `${tag}: alias ${d.alias} tidak ada di PEMERAN.`);
        if (d.alias === pakRtAlias) tambah('error', d.no, `${tag}: Pak RT tidak pernah bicara. Hapus balonnya; tampilkan lewat ekspresi.`);
        cek('dialog', d.jenis, d.no, `${tag}: jenis dialog`);
        const pj = d.teks.length;
        if (pj > 90) tambah('peringatan', d.no, `${tag}: balon ${pj} karakter (maks. 90). Pecah atau pangkas.`);
        else if (pj > 60) tambah('info', d.no, `${tag}: balon ${pj} karakter; idealnya di bawah 60 agar enak dibaca di HP.`);
        if (!d.teks) tambah('peringatan', d.no, `${tag}: balon kosong.`);
      });
      p.narasi.forEach(x => { balonSlide++; if (x.teks.length > 90) tambah('peringatan', x.no, `${tag}: narasi ${x.teks.length} karakter (maks. 90).`); });
      if (p.efek.length > 2) tambah('peringatan', p.efek[2].no, `${tag}: lebih dari 2 efek dalam satu panel; hanya 2 pertama dipakai.`);
      p.efek.forEach(e => cek('efek', e.id, e.no, `${tag}: efek`));
      p.prop.forEach(e => cek('properti', e.id, e.no, `${tag}: properti`));
      if (p.produk) {
        cek('wadah', p.produk.wadah, p.produk.no, `${tag}: wadah`);
        if (sl.mode === 'adegan' && p.produk.wadah && !K.wadah_adegan.includes(p.produk.wadah)) {
          tambah('peringatan', p.produk.no, `${tag}: slide adegan hanya menerima wadah ${K.wadah_adegan.join(', ')}.`);
        }
      }
    });
    if (sl.tata === 2 && sl.mode === 'adegan') {
      // 2 panel: batasnya 2 teks per panel
      sl.panels.forEach(p => { const n = p.dialog.length + p.narasi.length; if (n > 2) tambah('peringatan', p.baris, `${tag} panel ${p.n}: ${n} teks (balon + narasi); maksimal 2 per panel.`); });
    } else if (balonSlide > 2) tambah('peringatan', sl.no, `${tag}: ${balonSlide} teks (balon + narasi) dalam satu slide; aturan seri maksimal 2 agar tidak sesak di HP.`);
  });

  if (jumlahIntensitas3 > 1) tambah('peringatan', 0, `Intensitas 3 dipakai ${jumlahIntensitas3} kali; aturan seri hanya sekali per post.`);
  s.asetDiminta.forEach(a => tambah('info', a.no, `Aset diminta: ${a.nama}.`));

  // kata ganti Dodo: gue/lo hanya ke teman kos, tidak ke keluarga
  const pem = s.header.pemeran || {};
  const aliasDodo = Object.keys(pem).find(a => pem[a] === 'dodo');
  const keluarga = Object.values(pem).filter(id => ['pipit', 'bu_sigap', 'mbah_kapan'].includes(id));
  if (aliasDodo && keluarga.length) {
    s.slides.forEach(sl => sl.panels.forEach(p => p.dialog.forEach(d => {
      if (d.alias === aliasDodo && /\b(gue|gua|gw|lo|lu|elo|elu)\b/i.test(d.teks)) {
        tambah('peringatan', d.no, `Slide ${sl.n}: Dodo memakai "gue/lo" di episode keluarga; ke Pipit pakai "Kakak/aku", ke Ibu dan Mbah pakai "aku".`);
      }
    })));
  }

  const urut = { error: 0, peringatan: 1, info: 2 };
  out.sort((a, b) => urut[a.tingkat] - urut[b.tingkat] || a.no - b.no);
  return out;
};
