/* Tema Pabrik Lembar: daftar kata dua bahasa. Tema dari lembar ikon memakai ikon pustaka (ikon_<x>#<urutan>);
   tema kata-saja tidak memakai ikon. Kata ditulis per bahasa, bukan terjemahan mesin. */
window.KTT = window.KTT || {};
(function () {
  const L = (KTT.L = KTT.L || {});
  const namaEn = {
    ikon_buah: 'Fruits', ikon_hewan: 'Animals Around Us', ikon_satwa_id: 'Animals of Indonesia', ikon_kendaraan: 'Vehicles',
    ikon_sekolah: 'School Things', ikon_makanan: 'Indonesian Food', ikon_kos: 'Around the House', ikon_profesi: 'Jobs',
    ikon_alam: 'Weather and Nature', ikon_ramadan: 'Ramadan and Eid', ikon_agustusan: 'Independence Day Games',
    ikon_budaya: 'Indonesian Culture', ikon_mainan: 'Toys and Games', ikon_tempat: 'Famous Places in Indonesia', ikon_hiasan: 'Stars and Prizes'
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
  L.tema = tema;
  L.ambilTema = id => tema.find(t => t.id === id) || tema[0];
})();
