/* Identitas merek dan kredit pencipta, dipakai dashboard komik dan Pabrik Lembar.
   Nilai bawaan di sini; perubahan dari panel Merek di Pabrik Lembar disimpan di browser (localStorage) dan berlaku di kedua halaman. */
window.KTT = window.KTT || {};
(function () {
  const bawaan = {
    toko: 'little finds by Lia',          // nama toko / merek
    kreator: 'Karunia Ayu Prilia',         // kredit pencipta lengkap: cover, sertifikat, lisensi, metadata PDF
    kreatorSingkat: 'K. A. Prilia',        // kredit di konten publik: komik, Reel, gambar promosi
    akun: '@littlefindsbylia',
    teksMikro: true                        // teks mikro pelindung di latar halaman PDF
  };
  let simpanan = {};
  try { simpanan = JSON.parse(localStorage.getItem('ktt-merek') || '{}'); } catch (e) { simpanan = {}; }
  KTT.merek = Object.assign({}, bawaan, simpanan);
  KTT.merekBawaan = bawaan;
  KTT.simpanMerek = function (baru) {
    Object.assign(KTT.merek, baru);
    try { localStorage.setItem('ktt-merek', JSON.stringify(KTT.merek)); } catch (e) { /* abaikan */ }
    if (KTT.gaya) { KTT.gaya.tandaAkun = KTT.merek.akun; KTT.gaya.tandaTangan = KTT.merek.toko; }
  };
  KTT.kredit = (lengkap) => `created by ${lengkap ? KTT.merek.kreator : KTT.merek.kreatorSingkat}`;
  if (KTT.gaya) { KTT.gaya.tandaAkun = KTT.merek.akun; KTT.gaya.tandaTangan = KTT.merek.toko; }
})();
