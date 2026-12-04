/* Ekspor: PNG per slide, ZIP semua slide + caption.txt, dan Share di HP. */
window.KTT = window.KTT || {};

KTT.slug = s => (s || 'komik').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'komik';
KTT.tanggal = () => { const d = new Date(); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; };

KTT.renderKeBlob = function (slide, skrip, proyek) {
  const G = KTT.gaya;
  const c = document.createElement('canvas');
  c.width = G.W; c.height = G.H;
  KTT.renderSlide(c.getContext('2d'), { slide, skrip, proyek, overlay: false });
  return new Promise(ok => c.toBlob(b => ok(b), 'image/png'));
};

KTT.teksCaption = function (skrip) {
  if (KTT.buatCaption) return KTT.buatCaption(skrip).ig + '\n';
  const h = skrip.header;
  const bagian = [];
  if (h.caption) bagian.push(h.caption);
  if (h.hashtag) bagian.push(h.hashtag);
  if (h.produk) bagian.push('(link affiliate) Komen kata kunci di slide terakhir untuk dapat link via DM.');
  return bagian.join('\n\n') + '\n';
};

// daftar tautan produk (affiliate atau milik sendiri) untuk dibalas lewat DM (tidak tampil di gambar)
KTT.teksTautan = function (skrip, proyek) {
  const ids = KTT.produkDipakai ? KTT.produkDipakai(skrip) : [];
  const kk = (skrip.slides.find(s => s.tipe === 'cta') || {}).kataKunci;
  const baris = ids.map(id => {
    const p = (proyek.produk || {})[id] || {};
    return p.tautan ? `${id}${p.nama ? ' - ' + p.nama : ''}\n${p.tautan}` : null;
  }).filter(Boolean);
  if (!baris.length) return '';
  return (kk ? `Kata kunci komentar: ${kk}\n\n` : '') + baris.join('\n\n') + '\n';
};

KTT.unduh = function (blob, nama) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nama;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
};

KTT.eksporZip = async function (skrip, proyek, laporProgres) {
  const zip = new JSZip();
  for (let i = 0; i < skrip.slides.length; i++) {
    laporProgres && laporProgres(i + 1, skrip.slides.length);
    const blob = await KTT.renderKeBlob(skrip.slides[i], skrip, proyek);
    zip.file(String(i + 1).padStart(2, '0') + '.png', blob);
  }
  if (KTT.berkasCaption) { const f = KTT.berkasCaption(skrip); Object.keys(f).forEach(n => zip.file(n, f[n])); }
  else zip.file('caption.txt', KTT.teksCaption(skrip));
  const tautan = KTT.teksTautan(skrip, proyek);
  if (tautan) zip.file('tautan.txt', tautan);
  const isi = await zip.generateAsync({ type: 'blob' });
  KTT.unduh(isi, `${KTT.slug(skrip.header.judul)}_${KTT.tanggal()}.zip`);
};

KTT.bisaBagikan = function () {
  try {
    const f = new File([new Blob(['x'])], 'x.png', { type: 'image/png' });
    return !!(navigator.canShare && navigator.canShare({ files: [f] }));
  } catch (e) { return false; }
};

KTT.bagikan = async function (skrip, proyek) {
  const files = [];
  for (let i = 0; i < skrip.slides.length; i++) {
    const blob = await KTT.renderKeBlob(skrip.slides[i], skrip, proyek);
    files.push(new File([blob], String(i + 1).padStart(2, '0') + '.png', { type: 'image/png' }));
  }
  await navigator.share({ files, title: skrip.header.judul || 'Komik', text: KTT.teksCaption(skrip) });
};
