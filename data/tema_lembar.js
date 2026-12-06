/* Tema Pabrik Lembar: daftar kata dua bahasa. Tema dari lembar ikon memakai ikon pustaka (ikon_<x>#<urutan>);
   tema kata-saja tidak memakai ikon. Kata ditulis per bahasa, bukan terjemahan mesin. */
window.KTT = window.KTT || {};
(function () {
  const L = (KTT.L = KTT.L || {});
  const namaEn = {
    ikon_buah: 'Fruits', ikon_hewan: 'Animals Around Us', ikon_satwa_id: 'Animals of Indonesia', ikon_kendaraan: 'Vehicles',
    ikon_sekolah: 'School Things', ikon_makanan: 'Indonesian Food', ikon_kos: 'Around the House', ikon_profesi: 'Jobs',
    ikon_alam: 'Weather and Nature', ikon_ramadan: 'Ramadan and Eid', ikon_agustusan: 'Independence Day Games',
    ikon_budaya: 'Indonesian Culture', ikon_mainan: 'Toys and Games', ikon_tempat: 'Famous Places in Indonesia', ikon_landmark: 'Landmarks of Indonesia', ikon_hiasan: 'Stars and Prizes'
  };
  const tema = [];
  (KTT.pustakaLembar || []).filter(e => e.jenis === 'ikon').forEach(e => {
    tema.push({
      id: e.id.replace(/^ikon_/, ''), nama: { id: e.nama, en: namaEn[e.id] || e.nama }, lembarIkon: e.id,
      kata: e.isi.map((x, i) => ({ id: x[0], en: x[1], ikon: `${e.id}#${i}` }))
    });
  });
  const kataSaja = (id, namaId, nameEn, pasangan) => tema.push({
    id, nama: { id: namaId, en: nameEn }, kata: pasangan.map(([a, b]) => ({ id: a, en: b }))
  });
  kataSaja('warna', 'Warna', 'Colors', [['merah', 'red'], ['biru', 'blue'], ['kuning', 'yellow'], ['hijau', 'green'], ['ungu', 'purple'], ['jingga', 'orange'], ['hitam', 'black'], ['putih', 'white'], ['cokelat', 'brown'], ['merah muda', 'pink'], ['abu-abu', 'gray'], ['emas', 'gold']]);
  kataSaja('keluarga', 'Keluarga', 'Family', [['ayah', 'father'], ['ibu', 'mother'], ['kakak', 'sister'], ['adik', 'brother'], ['nenek', 'grandma'], ['kakek', 'grandpa'], ['paman', 'uncle'], ['bibi', 'aunt'], ['sepupu', 'cousin'], ['bayi', 'baby'], ['keluarga', 'family'], ['rumah', 'home']]);
  kataSaja('tubuh', 'Anggota tubuh', 'Body Parts', [['kepala', 'head'], ['mata', 'eyes'], ['hidung', 'nose'], ['mulut', 'mouth'], ['telinga', 'ears'], ['tangan', 'hands'], ['kaki', 'feet'], ['jari', 'fingers'], ['rambut', 'hair'], ['bahu', 'shoulder'], ['lutut', 'knee'], ['gigi', 'teeth']]);
  kataSaja('hari', 'Nama hari', 'Days of the Week', [['senin', 'monday'], ['selasa', 'tuesday'], ['rabu', 'wednesday'], ['kamis', 'thursday'], ['jumat', 'friday'], ['sabtu', 'saturday'], ['minggu', 'sunday'], ['pagi', 'morning'], ['siang', 'noon'], ['sore', 'afternoon'], ['malam', 'night'], ['libur', 'holiday']]);
  kataSaja('hemat', 'Hidup hemat', 'Money Smart', [['tabung', 'save'], ['hemat', 'thrifty'], ['gaji', 'salary'], ['belanja', 'shopping'], ['diskon', 'discount'], ['celengan', 'piggy bank'], ['dompet', 'wallet'], ['struk', 'receipt'], ['anggaran', 'budget'], ['cicilan', 'installment'], ['bunga', 'interest'], ['investasi', 'investment']]);
  // tema kata untuk bingo pesta & acara keluarga
  kataSaja('arisan', 'Arisan', 'Arisan Gathering', [['kocokan', 'draw'], ['iuran', 'dues'], ['bendahara', 'treasurer'], ['tuan rumah', 'host'], ['teh manis', 'sweet tea'], ['kue', 'cake'], ['es buah', 'fruit ice'], ['lontong', 'rice cake'], ['undian', 'lottery'], ['nama keluar', 'name drawn'], ['amplop', 'envelope'], ['buku catatan', 'notebook'], ['foto bersama', 'group photo'], ['tertawa', 'laughing'], ['ngobrol', 'chatting'], ['pulang bawa kue', 'take-home snacks']]);
  kataSaja('bayi', 'Baby shower', 'Baby Shower', [['popok', 'diaper'], ['botol susu', 'baby bottle'], ['dot', 'pacifier'], ['selimut', 'blanket'], ['boneka', 'teddy'], ['kereta bayi', 'stroller'], ['bedak', 'baby powder'], ['minyak telon', 'baby oil'], ['gendongan', 'baby carrier'], ['kerincingan', 'rattle'], ['kaus kaki mungil', 'tiny socks'], ['topi bayi', 'baby hat'], ['ayunan', 'cradle'], ['buku cerita', 'storybook'], ['foto USG', 'scan photo'], ['kado', 'gift']]);
  kataSaja('lebaran', 'Lebaran', 'Eid Gathering', [['ketupat', 'ketupat'], ['opor', 'opor'], ['rendang', 'rendang'], ['nastar', 'pineapple tart'], ['kastengel', 'cheese cookie'], ['THR', 'Eid bonus'], ['mudik', 'homecoming'], ['takbiran', 'takbir night'], ['baju baru', 'new clothes'], ['salam tempel', 'Eid money'], ['sungkeman', 'sungkeman'], ['halalbihalal', 'halal bihalal'], ['maaf', 'forgiveness'], ['sarung', 'sarong'], ['peci', 'peci cap'], ['mukena', 'prayer robe']]);
  kataSaja('ultah', 'Ulang tahun', 'Birthday Party', [['kue', 'cake'], ['lilin', 'candles'], ['balon', 'balloons'], ['kado', 'presents'], ['topi pesta', 'party hat'], ['lagu', 'song'], ['tiup lilin', 'blow candles'], ['foto', 'photo'], ['permen', 'candy'], ['es krim', 'ice cream'], ['pita', 'ribbon'], ['kartu ucapan', 'card'], ['konfeti', 'confetti'], ['games', 'games'], ['teman', 'friends'], ['keluarga', 'family']]);
  // nama diri dalam bahasa Inggris ditulis dengan huruf kapital (Borobudur, Lake Toba, Monday, Sumatran tiger)
  const kapital = ['borobudur', 'prambanan', 'toba', 'raja ampat', 'bromo', 'tanah lot', 'jam gadang', 'sumatran', 'javan', 'bali', 'irrawaddy', 'eid', 'minang', 'toraja', 'honai', 'sasando', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday', 'indonesia', 'jakarta', 'komodo island', 'ijen', 'kelimutu', 'istiqlal', 'sate building', 'lawang sewu', 'ampera', 'tugu', 'ulun danu', 'derawan', 'rinjani', 'rotterdam'];
  const besar = s => s.replace(/(^|[\s-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
  const kapitalId = ['borobudur', 'prambanan', 'monas', 'toba', 'raja ampat', 'bromo', 'tanah lot', 'jam gadang', 'bali', 'komodo', 'ijen', 'kelimutu', 'istiqlal', 'gedung sate', 'lawang sewu', 'ampera', 'tugu jogja', 'ulun danu', 'derawan', 'rinjani', 'rotterdam', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu', 'minggu', 'lebaran'];
  tema.forEach(t => t.kata.forEach(k => {
    if (t.id !== 'satwa_id' || /bali/.test(k.id)) kapitalId.forEach(p => { const i = k.id.indexOf(p); if (i >= 0 && (t.id !== 'satwa_id' || p === 'bali')) k.id = k.id.slice(0, i) + besar(k.id.slice(i, i + p.length)) + k.id.slice(i + p.length); });
    if (/^(danau|gunung|pulau|kawah|masjid|jembatan|benteng|pura|candi) /i.test(k.id)) k.id = besar(k.id);
    kapital.forEach(p => { const i = k.en.toLowerCase().indexOf(p); if (i >= 0) k.en = k.en.slice(0, i) + besar(k.en.slice(i, i + p.length)) + k.en.slice(i + p.length); });
    if (/^(lake|mount) /i.test(k.en)) k.en = besar(k.en);
  }));
  // gabungan tempat terkenal: 8 landmark dari lembar "tempat" + lembar "landmark" (tanpa tempat umum seperti pantai/pasar)
  const tTempat = tema.find(t => t.id === 'tempat'), tLandmark = tema.find(t => t.id === 'landmark');
  if (tTempat && tLandmark) tema.push({ id: 'wisata_id', nama: { id: 'Tempat terkenal Indonesia', en: 'Famous Places in Indonesia' }, kata: tTempat.kata.slice(0, 8).concat(tLandmark.kata) });
  L.tema = tema;
  L.ambilTema = id => tema.find(t => t.id === id) || tema[0];
})();
