/* Adaptor 📥 Brief untuk Pabrik Main: memilih paket yang sesuai PRODUK, lalu tab 📣 Promosi memakai hook, CTA,
   dan kata kunci dari brief (teks, gambar carousel, dan video). */
(function () {
  const PM = window.PM;
  const tombol = document.querySelector('header a[href="index.html"]');
  KTT.pasangTombolBrief(tombol);
  KTT.briefAdapter = {
    segmen: 'main', nama: 'Pabrik Main',
    alat(b, ep, w, segar) {
      const S = PM.S, pk = b.produk ? KTT.cocokPaketMain(b.produk, S) : null, daftar = PM.paketAkses();
      w.innerHTML = `<div class="br-kartu" style="background:#FBF6EF"><h4>Episode ${ep.no} di Pabrik Main</h4>
        <div class="br-baris"><label>Paket <select data-pk>${daftar.map(p => `<option value="${p.id}" ${pk && pk.id === p.id ? 'selected' : ''}>${p.nama}</option>`).join('')}</select></label>
          <button class="utama" data-a="pakai">Pakai brief di 📣 Promosi</button><button data-a="posting">＋ posting (tandai terbit)</button></div>
        <div class="br-ket">${pk ? 'Produk brief cocok dengan ' + pk.nama + '.' : 'Produk brief belum cocok otomatis; pilih paketnya.'} Hook, CTA, dan kata kunci brief dipakai di teks, carousel, dan video. Tombol "Lepas brief" ada di tab Promosi.</div></div>`;
      w.querySelector('[data-a="pakai"]').onclick = () => {
        window.PM_brief = { paket: w.querySelector('[data-pk]').value, id: b.id, idPenuh: b.idPenuh, ep: ep.no, hook: ep.hook, cta: b.cta, kataKunci: b.kataKunci, caraAjakan: b.caraAjakan, tautan: b.produk ? b.produk.tautan : '' };
        KTT.setStatusEpisode(b.id, ep.no, 'diproduksi');
        document.querySelector('.br-dlg').close();
        if (window.PM_pilihPaket) window.PM_pilihPaket(window.PM_brief.paket);
        PM.keTab('promosi');
      };
      w.querySelector('[data-a="posting"]').onclick = () => KTT.tambahPostingBrief(b.id, ep.no, segar);
    }
  };
})();
