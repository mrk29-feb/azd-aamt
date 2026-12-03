/* Mode Adegan Penuh: impor gambar Gemini, potong margin dan bingkai otomatis, deteksi artefak. */
window.KTT = window.KTT || {};

KTT.muatGambar = function (src) {
  return new Promise((ok, gagal) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => gagal(new Error('Gambar tidak bisa dibaca.'));
    img.src = src;
  });
};

KTT.bacaFile = function (file) {
  return new Promise((ok, gagal) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = () => gagal(r.error);
    r.readAsDataURL(file);
  });
};

/* Hitung berapa piksel tepi yang berupa margin polos atau garis bingkai gelap. */
KTT.hitungPotong = function (img) {
  const A = 360;
  const skala = A / img.width;
  const w = A, h = Math.round(img.height * skala);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  const luma = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) luma[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];

  const statBaris = y => { let s = 0, s2 = 0, gelap = 0; for (let x = 0; x < w; x++) { const v = luma[y * w + x]; s += v; s2 += v * v; if (v < 90) gelap++; } const m = s / w; return { m, sd: Math.sqrt(Math.max(0, s2 / w - m * m)), gelap: gelap / w }; };
  const statKolom = x => { let s = 0, s2 = 0, gelap = 0; for (let y = 0; y < h; y++) { const v = luma[y * w + x]; s += v; s2 += v * v; if (v < 90) gelap++; } const m = s / h; return { m, sd: Math.sqrt(Math.max(0, s2 / h - m * m)), gelap: gelap / h }; };

  const telusuri = (jumlah, stat, maksRasio) => {
    let i = 0;
    const maks = Math.floor(jumlah * maksRasio);
    for (let putaran = 0; putaran < 4; putaran++) {
      const awal = i;
      while (i < maks && stat(i).sd < 9) i++;            // margin polos
      while (i < maks && stat(i).gelap > 0.55) i++;      // garis bingkai
      if (i === awal) break;
    }
    return i > 0 ? Math.min(maks, i + 1) : 0;
  };
  const atas = telusuri(h, y => statBaris(y), 0.35);
  const bawah = telusuri(h, y => statBaris(h - 1 - y), 0.2);
  const kiri = telusuri(w, x => statKolom(x), 0.2);
  const kanan = telusuri(w, x => statKolom(w - 1 - x), 0.2);

  // Deteksi sambungan tajam (pita latar berulang): satu baris yang berubah hampir di seluruh lebar,
  // sementara baris di sekitarnya tidak (garis kabel atau atap hanya mengenai sebagian lebar).
  let sambungan = null;
  const x0 = kiri, x1 = w - kanan, lebar = Math.max(1, x1 - x0);
  const frac = y => { let n = 0; for (let x = x0; x < x1; x++) if (Math.abs(luma[y * w + x] - luma[(y - 1) * w + x]) > 12) n++; return n / lebar; };
  for (let y = atas + 6; y < Math.floor(h * 0.45) - 5; y++) {
    const f = frac(y);
    if (f < 0.68) continue;
    const sekitar = (frac(y - 4) + frac(y - 3) + frac(y + 3) + frac(y + 4)) / 4;
    if (sekitar < 0.45) { sambungan = Math.round(y / skala); break; }
  }
  return {
    atas: Math.round(atas / skala), bawah: Math.round(bawah / skala),
    kiri: Math.round(kiri / skala), kanan: Math.round(kanan / skala),
    sambungan
  };
};

/* Impor satu file: potong otomatis, kembalikan dataURL bersih + peringatan. */
KTT.imporAdegan = async function (file) {
  const src = await KTT.bacaFile(file);
  const img = await KTT.muatGambar(src);
  const p = KTT.hitungPotong(img);
  const sisip = Math.round(img.width * 0.004);
  const x = p.kiri ? p.kiri + sisip : 0, y = p.atas ? p.atas + sisip : 0;
  const w = img.width - x - (p.kanan ? p.kanan + sisip : 0);
  const h = img.height - y - (p.bawah ? p.bawah + sisip : 0);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h);
  const peringatan = [];
  const pAtas = p.atas / img.height;
  if (pAtas > 0.12) peringatan.push(`Pita polos ${Math.round(pAtas * 100)}% di atas sudah dipotong; komposisi mungkin bergeser. Pertimbangkan buat ulang.`);
  if (p.atas || p.kiri || p.kanan || p.bawah) peringatan.push('Margin atau bingkai di tepi dipotong otomatis.');
  if (p.sambungan) peringatan.push('Terdeteksi sambungan tajam di bagian atas (kemungkinan pita latar berulang). Periksa dan buat ulang bila perlu.');
  const rasio = w / h;
  if (Math.abs(rasio - 0.8) > 0.03) peringatan.push(`Rasio ${rasio.toFixed(2)} bukan 4:5; sisi berlebih dipotong saat render.`);
  const cocok = file.name.match(/(?:slide|gambar|adegan)[\s_-]*(\d{1,2})/i) || file.name.match(/^(\d{1,2})[\s_.-]/);
  const kode = cocok ? cocok[1].padStart(2, '0') : '';
  return { nama: file.name, kode, dataURL: c.toDataURL('image/jpeg', 0.92), w, h, peringatan };
};
