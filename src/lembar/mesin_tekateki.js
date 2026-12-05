/* Mesin teka-teki: Labirin dan Cari Kata. Setiap mesin: buat() menghasilkan teka-teki + solusi dari rng ber-seed,
   gambar() menggambar ke area (mm), opsi kunci:true menggambar solusinya. */
window.KTT = window.KTT || {};
(function () {
  const L = KTT.L;
  L.mesin = L.mesin || {};

  /* ======================= LABIRIN ======================= */
  const bentukMasker = {
    kotak: () => true,
    hati: (x, y) => { const X = (x - 0.5) * 2.35, Y = (0.54 - y) * 2.35; const a = X * X + Y * Y - 1; return a * a * a - X * X * Y * Y * Y <= 0; },
    bintang: (x, y) => {
      const titik = []; for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.21 : 0.5; titik.push([0.5 + Math.cos(t) * r, 0.55 + Math.sin(t) * r]); }
      let dalam = false;
      for (let i = 0, j = titik.length - 1; i < titik.length; j = i++) {
        const [xi, yi] = titik[i], [xj, yj] = titik[j];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) dalam = !dalam;
      }
      return dalam;
    },
    kucing: (x, y) => {
      const X = x - 0.5, Y = y - 0.58;
      if (X * X / 0.2 + Y * Y / 0.15 <= 1) return true;              // kepala
      const telinga = (cx) => { const dx = x - cx, dy = y - 0.24; return dy >= -0.2 && dy <= 0.06 && Math.abs(dx) <= (dy + 0.2) * 0.75; };
      return telinga(0.27) || telinga(0.73);
    },
    rumah: (x, y) => {
      if (y >= 0.42 && x >= 0.12 && x <= 0.88) return true;          // badan
      return y >= 0.06 && y < 0.42 && Math.abs(x - 0.5) <= (y - 0.06) / 0.36 * 0.45; // atap
    }
  };

  const ceritaLabirin = [
    { judul: { id: 'Pulang sebelum hujan', en: 'Home before the rain' }, tokoh: 'dodo_bingung', mulaiIkon: 'dodo_kaget', tujuanIkon: 'ikon_kos#5',
      instruksi: { id: 'Hujan sebentar lagi! Bantu Kak Dodo menemukan jalan ke payungnya.', en: 'Rain is coming! Help Dodo find the way to his umbrella.' } },
    { judul: { id: 'Antar paket ke Tata', en: 'Deliver the parcel to Tata' }, tokoh: 'dodo_paket', mulaiIkon: 'dodo_paket', tujuanIkon: 'tata_membaca',
      instruksi: { id: 'Paket Tata sudah datang. Antarkan lewat jalan yang benar, ya!', en: "Tata's parcel is here. Find the right path to deliver it!" } },
    { judul: { id: 'Mencari Pak RT', en: 'Where is Pak RT?' }, tokoh: 'pipit_mencari', mulaiIkon: 'pipit_mencari', tujuanIkon: 'pakrt_tidur',
      instruksi: { id: 'Pak RT tidur di mana lagi? Bantu aku menemukannya!', en: 'Where is Pak RT napping now? Help me find him!' } },
    { judul: { id: 'Jalan ke warung', en: 'Off to the corner shop' }, tokoh: 'pipit_menunjuk', mulaiIkon: 'pipit_melambai', tujuanIkon: 'ikon_makanan#6',
      instruksi: { id: 'Aku haus! Tunjukkan jalan ke warung es teh, Kak.', en: "I'm thirsty! Show me the way to the iced tea stall." } },
    { judul: { id: 'Ke sekolah', en: 'Off to school' }, tokoh: 'pipit_menulis', mulaiIkon: 'pipit_melambai', tujuanIkon: 'ikon_sekolah#4',
      instruksi: { id: 'Tasku ketinggalan! Ayo cari jalan ke tas sekolahku.', en: 'I forgot my bag! Find the way to my school backpack.' } },
    { judul: { id: 'Hadiah untuk Bu Sigap', en: 'A gift for Mom' }, tokoh: 'pipit_menunjuk', mulaiIkon: 'pipit_melambai', tujuanIkon: 'busigap_tepuk',
      instruksi: { id: 'Aku mau kasih hadiah ke Ibu. Bantu aku sampai ke dapur!', en: 'I have a gift for Mom. Help me get to the kitchen!' } },
    { judul: { id: 'Menuju Borobudur', en: 'The way to Borobudur' }, tokoh: 'pipit_menunjuk', mulaiIkon: 'pipit_melambai', tujuanIkon: 'ikon_tempat#0',
      instruksi: { id: 'Kita jalan-jalan ke Borobudur! Temukan jalannya, yuk.', en: "We're visiting Borobudur, a huge old temple in Java! Help me find the way." } },
    { judul: { id: 'Bertemu komodo', en: 'Meet the Komodo dragon' }, tokoh: 'pipit_mencari', mulaiIkon: 'pipit_mencari', tujuanIkon: 'ikon_satwa_id#1',
      instruksi: { id: 'Komodo hanya ada di Indonesia. Cari jalan untuk melihatnya dari dekat!', en: 'Komodo dragons live only in Indonesia. Find the path to see one up close!' } }
  ];

  function buatLabirin(rng, opsi) {
    const ukuran = { mudah: 7, sedang: 11, sulit: 15 }[opsi.tingkat] || 11;
    const kol = ukuran + (opsi.bentuk === 'kotak' ? 0 : opsi.bentuk === 'bintang' ? 9 : 3), bar = Math.round(kol * 1.12);
    const f = bentukMasker[opsi.bentuk] || bentukMasker.kotak;
    const di = (c, r) => c >= 0 && r >= 0 && c < kol && r < bar && masker[r * kol + c];
    let masker = new Uint8Array(kol * bar);
    for (let r = 0; r < bar; r++) for (let c = 0; c < kol; c++) masker[r * kol + c] = f((c + 0.5) / kol, (r + 0.5) / bar) ? 1 : 0;
    // ambil komponen terhubung terbesar
    const lihat = new Int32Array(kol * bar).fill(-1); let terbesar = -1, ukTerbesar = 0, id = 0;
    for (let i = 0; i < kol * bar; i++) {
      if (!masker[i] || lihat[i] >= 0) continue;
      const antre = [i]; lihat[i] = id; let n = 0;
      while (antre.length) { const k = antre.pop(); n++; const c = k % kol, r = (k - c) / kol;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nc = c + dx, nr = r + dy; if (nc >= 0 && nr >= 0 && nc < kol && nr < bar) { const j = nr * kol + nc; if (masker[j] && lihat[j] < 0) { lihat[j] = id; antre.push(j); } } }); }
      if (n > ukTerbesar) { ukTerbesar = n; terbesar = id; } id++;
    }
    for (let i = 0; i < kol * bar; i++) if (lihat[i] !== terbesar) masker[i] = 0;
    // dinding: bit 1=atas 2=kanan 4=bawah 8=kiri
    const dinding = new Uint8Array(kol * bar).fill(15);
    const sel = []; for (let i = 0; i < kol * bar; i++) if (masker[i]) sel.push(i);
    const mulaiSel = sel[0];
    const kunj = new Uint8Array(kol * bar); const tumpuk = [mulaiSel]; kunj[mulaiSel] = 1;
    const arah = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
    while (tumpuk.length) {
      const k = tumpuk[tumpuk.length - 1], c = k % kol, r = (k - c) / kol;
      const calon = arah.filter(([dx, dy]) => di(c + dx, r + dy) && !kunj[(r + dy) * kol + c + dx]);
      if (!calon.length) { tumpuk.pop(); continue; }
      const [dx, dy, b, bl] = rng.pilih(calon); const j = (r + dy) * kol + c + dx;
      dinding[k] &= ~b; dinding[j] &= ~bl; kunj[j] = 1; tumpuk.push(j);
    }
    // titik mulai & selesai: kotak = kiri atas -> kanan bawah; bentuk = dua sel yang paling berjauhan
    let awal, akhir;
    const bfs = (dari) => {
      const jarak = new Int32Array(kol * bar).fill(-1), asal = new Int32Array(kol * bar).fill(-1); const q = [dari]; jarak[dari] = 0;
      for (let h = 0; h < q.length; h++) { const k = q[h], c = k % kol, r = (k - c) / kol;
        arah.forEach(([dx, dy, b]) => { if (!(dinding[k] & b)) { const j = (r + dy) * kol + c + dx; if (jarak[j] < 0) { jarak[j] = jarak[k] + 1; asal[j] = k; q.push(j); } } }); }
      return { jarak, asal };
    };
    if (opsi.bentuk === 'kotak') { awal = 0; akhir = kol * bar - 1; }
    else {
      const a = bfs(sel[0]); let far = sel[0]; sel.forEach(k => { if (a.jarak[k] > a.jarak[far]) far = k; });
      const b = bfs(far); let far2 = far; sel.forEach(k => { if (b.jarak[k] > b.jarak[far2]) far2 = k; });
      awal = Math.min(far, far2); akhir = Math.max(far, far2);
    }
    const { asal } = bfs(awal);
    const jalur = []; for (let k = akhir; k >= 0; k = asal[k]) { jalur.push(k); if (k === awal) break; }
    jalur.reverse();
    return { kol, bar, masker: Array.from(masker), dinding: Array.from(dinding), awal, akhir, jalur, bentuk: opsi.bentuk };
  }

  function gambarLabirin(ctx, area, d, og, konteks, opsi, cerita) {
    const bhs = konteks.bahasa;
    const ruangIkon = 14;
    const s = Math.min(area.w / d.kol, (area.h - ruangIkon) / d.bar);
    const ox = area.x + (area.w - s * d.kol) / 2, oy = area.y + (area.h - ruangIkon - s * d.bar) / 2 + 2;
    const di = i => d.masker[i];
    ctx.save();
    // latar sel bentuk
    if (d.bentuk !== 'kotak') {
      ctx.fillStyle = L.warna.muda;
      for (let i = 0; i < d.kol * d.bar; i++) if (di(i)) { const c = i % d.kol, r = (i - c) / d.kol; ctx.fillRect(ox + c * s - 0.05, oy + r * s - 0.05, s + 0.1, s + 0.1); }
    }
    // tanda mulai & selesai
    const pusat = i => { const c = i % d.kol, r = (i - c) / d.kol; return [ox + (c + 0.5) * s, oy + (r + 0.5) * s]; };
    const [ax, ay] = pusat(d.awal), [bx, by] = pusat(d.akhir);
    ctx.fillStyle = L.warna.sorot2; ctx.fillRect(ax - s / 2, ay - s / 2, s, s);
    ctx.fillStyle = L.warna.sorot1; ctx.fillRect(bx - s / 2, by - s / 2, s, s);
    // jalur solusi
    if (og.kunci) {
      ctx.strokeStyle = L.warna.jejak; ctx.lineWidth = Math.max(0.6, s * 0.28); ctx.globalAlpha = 0.85;
      ctx.beginPath(); d.jalur.forEach((k, i) => { const [x, y] = pusat(k); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // dinding
    ctx.strokeStyle = L.warna.garis; ctx.lineWidth = Math.max(0.45, Math.min(1.1, s * 0.12)); ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < d.kol * d.bar; i++) {
      if (!di(i)) continue;
      const c = i % d.kol, r = (i - c) / d.kol, x = ox + c * s, y = oy + r * s, w = d.dinding[i];
      const atasLuar = r === 0 || !di(i - d.kol), kiriLuar = c === 0 || !di(i - 1);
      const kananLuar = c === d.kol - 1 || !di(i + 1), bawahLuar = r === d.bar - 1 || !di(i + d.kol);
      const bukaAwal = d.bentuk === 'kotak' && i === d.awal, bukaAkhir = d.bentuk === 'kotak' && i === d.akhir;
      if ((w & 1) && !(bukaAwal && false)) { ctx.moveTo(x, y); ctx.lineTo(x + s, y); }
      if ((w & 8) && !(bukaAwal)) { ctx.moveTo(x, y); ctx.lineTo(x, y + s); }
      if (kananLuar && (w & 2) && !bukaAkhir) { ctx.moveTo(x + s, y); ctx.lineTo(x + s, y + s); }
      if (bawahLuar && (w & 4)) { ctx.moveTo(x, y + s); ctx.lineTo(x + s, y + s); }
      if (atasLuar && !(w & 1)) { ctx.moveTo(x, y); ctx.lineTo(x + s, y); }
    }
    ctx.stroke();
    // label & ikon
    const labelUk = Math.min(4.2, s * 0.9);
    const tulisLabel = (teks, x, y, warna) => {
      ctx.font = L.fontPx(labelUk, 'judul'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const w = ctx.measureText(teks).width + 4; L.kotakBulat(ctx, x - w / 2, y - labelUk * 0.75, w, labelUk * 1.5, labelUk * 0.7, warna, L.warna.garis, 0.35);
      ctx.fillStyle = L.warna.tinta; ctx.fillText(teks, x, y + 0.2);
    };
    const yI = oy + s * d.bar + 1.5;
    if (cerita) {
      L.gambarPustaka(ctx, cerita.mulaiIkon, area.x, yI, 20, ruangIkon - 1, 'kiri');
      L.gambarPustaka(ctx, cerita.tujuanIkon, area.x + area.w - 20, yI, 20, ruangIkon - 1, 'kanan');
    }
    const lm = L.datar(L.t('mulai', bhs === 'dwi' ? 'id' : bhs), ''), ls = L.datar(L.t('selesai', bhs === 'dwi' ? 'id' : bhs), '');
    if (d.bentuk === 'kotak') { tulisLabel(lm, ax, oy - labelUk, L.warna.sorot2); tulisLabel(ls, bx, oy + s * d.bar + labelUk, L.warna.sorot1); }
    else { tulisLabel(lm, ax, ay, L.warna.sorot2); tulisLabel(ls, bx, by, L.warna.sorot1); }
    ctx.restore();
  }

  L.mesin.labirin = {
    nama: { id: 'Labirin', en: 'Maze' }, kelompok: 'teka-teki',
    opsiBawaan: { tingkat: 'sedang', bentuk: 'kotak' },
    opsiUI: [
      { kunci: 'tingkat', label: 'Tingkat', jenis: 'pilih', pilihan: [['mudah', 'Mudah'], ['sedang', 'Sedang'], ['sulit', 'Sulit']] },
      { kunci: 'bentuk', label: 'Bentuk', jenis: 'pilih', pilihan: [['kotak', 'Kotak'], ['hati', 'Hati'], ['bintang', 'Bintang'], ['kucing', 'Kepala kucing'], ['rumah', 'Rumah']] },
      { kunci: 'cerita', label: 'Cerita', jenis: 'cerita' }
    ],
    cerita: ceritaLabirin,
    instruksi: (opsi, bhs, d, cerita) => cerita ? L.tb(cerita.instruksi, bhs) : L.tb({ id: 'Cari jalan dari MULAI ke SELESAI.', en: 'Find the way from START to FINISH.' }, bhs),
    buat: (rng, opsi) => buatLabirin(rng, opsi),
    gambar: gambarLabirin,
    ringkas: opsi => `${opsi.tingkat}, ${opsi.bentuk}`
  };

  /* ======================= CARI KATA ======================= */
  const terlarang = ['KONTOL', 'MEMEK', 'NGENTOT', 'JEMBUT', 'PEPEK', 'BANGSAT', 'GOBLOK', 'TOLOL', 'BEGO', 'KAMPRET', 'TAIK', 'LONTE', 'PELACUR', 'BABI', 'ANJING', 'ASU', 'SETAN', 'FUCK', 'SHIT', 'DICK', 'CUNT', 'PUSSY', 'SEX', 'SEXY', 'PORN', 'BITCH', 'DAMN', 'PENIS', 'NAZI', 'KILL', 'DIE', 'HELL'];
  const huruf = 'ABCDEFGHIJKLMNOPRSTUWY';
  const bersihkan = k => k.toUpperCase().replace(/[^A-Z]/g, '');

  function buatCariKata(rng, opsi, konteks) {
    const bhs = konteks.bahasa;
    const n = { mudah: 8, sedang: 11, sulit: 13 }[opsi.tingkat] || 11;
    const arahSemua = { mudah: [[1, 0], [0, 1]], sedang: [[1, 0], [0, 1], [1, 1]], sulit: [[1, 0], [0, 1], [1, 1], [-1, 0], [0, -1], [1, -1], [-1, 1], [-1, -1]] }[opsi.tingkat] || [[1, 0], [0, 1], [1, 1]];
    const tema = L.ambilTema(opsi.tema);
    const bahasaGrid = bhs === 'id' || L.kosakataAktif ? 'id' : 'en';
    let calon = rng.kocok(tema.kata).map(k => ({ ...k, isi: bersihkan(k[bahasaGrid]) })).filter(k => k.isi.length >= 3 && k.isi.length <= n);
    calon = calon.slice(0, Math.min(calon.length, opsi.jumlah || (n <= 8 ? 6 : n <= 11 ? 9 : 11)));
    calon.sort((a, b) => b.isi.length - a.isi.length);
    for (let ulang = 0; ulang < 30; ulang++) {
      const grid = Array(n * n).fill('');
      const letak = [];
      let gagal = false;
      for (const k of calon) {
        let ok = false;
        for (let coba = 0; coba < 300 && !ok; coba++) {
          const [dx, dy] = rng.pilih(arahSemua);
          const x0 = rng.int(0, n - 1), y0 = rng.int(0, n - 1);
          const x1 = x0 + dx * (k.isi.length - 1), y1 = y0 + dy * (k.isi.length - 1);
          if (x1 < 0 || y1 < 0 || x1 >= n || y1 >= n) continue;
          let muat = true;
          for (let i = 0; i < k.isi.length; i++) { const g = grid[(y0 + dy * i) * n + x0 + dx * i]; if (g && g !== k.isi[i]) { muat = false; break; } }
          if (!muat) continue;
          for (let i = 0; i < k.isi.length; i++) grid[(y0 + dy * i) * n + x0 + dx * i] = k.isi[i];
          letak.push({ kata: k, x0, y0, dx, dy }); ok = true;
        }
        if (!ok) { gagal = true; break; }
      }
      if (gagal) continue;
      const tetap = grid.map(g => !!g);
      for (let i = 0; i < n * n; i++) if (!grid[i]) grid[i] = huruf[Math.floor(rng() * huruf.length)];
      // buang kata terlarang yang muncul tidak sengaja
      const boleh = new Set(calon.map(k => k.isi));
      for (let putaran = 0; putaran < 200; putaran++) {
        const temu = cariTerlarang(grid, n, boleh);
        if (!temu) break;
        const ganti = temu.filter(i => !tetap[i]);
        if (!ganti.length) break;
        ganti.forEach(i => { grid[i] = huruf[Math.floor(rng() * huruf.length)]; });
      }
      return { n, grid, letak, kata: calon, tema: tema.id };
    }
    // cadangan: kurangi kata
    return buatCariKata(rng, Object.assign({}, opsi, { jumlah: Math.max(3, (opsi.jumlah || calon.length) - 2) }), konteks);
  }

  function cariTerlarang(grid, n, boleh) {
    const arah = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (const [dx, dy] of arah) {
      let s = '', idx = [];
      for (let i = 0; i < 8; i++) {
        const cx = x + dx * i, cy = y + dy * i; if (cx < 0 || cy < 0 || cx >= n || cy >= n) break;
        s += grid[cy * n + cx]; idx.push(cy * n + cx);
        if (s.length >= 3 && terlarang.includes(s) && !boleh.has(s)) return idx.slice();
      }
    }
    return null;
  }

  const warnaKapsul = ['#F7B2B7', '#B5E0D6', '#FFE08A', '#C9C3F2', '#F9C99A', '#BDE3A1', '#A9D3F5', '#F5B8DD'];

  function gambarCariKata(ctx, area, d, og, konteks) {
    const bhs = konteks.bahasa;
    const kolomDaftar = d.kata.length > 8 ? 3 : 2;
    const barisDaftar = Math.ceil(d.kata.length / kolomDaftar);
    const tinggiDaftar = barisDaftar * 13 + 4;
    const s = Math.min(area.w / d.n, (area.h - tinggiDaftar - 4) / d.n);
    const ox = area.x + (area.w - s * d.n) / 2, oy = area.y;
    ctx.save();
    L.kotakBulat(ctx, ox - 2, oy - 2, s * d.n + 4, s * d.n + 4, 3, '#FFFFFF', L.warna.garis, 0.6);
    // kapsul jawaban
    if (og.kunci) {
      d.letak.forEach((l, i) => {
        const x0 = ox + (l.x0 + 0.5) * s, y0 = oy + (l.y0 + 0.5) * s;
        const x1 = x0 + l.dx * (l.kata.isi.length - 1) * s, y1 = y0 + l.dy * (l.kata.isi.length - 1) * s;
        ctx.strokeStyle = warnaKapsul[i % warnaKapsul.length]; ctx.lineWidth = s * 0.78; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      });
    }
    ctx.fillStyle = L.warna.tinta; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = L.fontPx(s * 0.6, 'judul');
    for (let y = 0; y < d.n; y++) for (let x = 0; x < d.n; x++) ctx.fillText(d.grid[y * d.n + x], ox + (x + 0.5) * s, oy + (y + 0.55) * s);
    // daftar kata
    const yD = oy + s * d.n + 6, lebarKol = area.w / kolomDaftar;
    d.kata.forEach((k, i) => {
      const kx = area.x + (i % kolomDaftar) * lebarKol, ky = yD + Math.floor(i / kolomDaftar) * 13;
      const adaIkon = k.ikon && L.gambarPustaka(ctx, k.ikon, kx, ky, 11, 11, 'kiri');
      const tx = kx + (adaIkon ? 13 : 0);
      ctx.save();
      ctx.strokeStyle = L.warna.garis; ctx.lineWidth = 0.35; ctx.strokeRect(tx, ky + 3.2, 3.6, 3.6); // kotak centang
      ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = L.warna.tinta;
      ctx.font = L.fontPx(4.6, 'judul');
      const utama = bhs === 'id' || L.kosakataAktif ? k.id : k.en;
      ctx.fillText(utama.toUpperCase(), tx + 5.4, ky + 2.2);
      const kedua = L.kosakataAktif ? k.en : bhs === 'dwi' ? k.id : '';
      if (kedua) { ctx.font = L.fontPx(3.4, 'isi'); ctx.fillStyle = '#7A6A72'; ctx.fillText(kedua, tx + 5.4, ky + 7.4); }
      ctx.restore();
    });
    ctx.restore();
  }

  L.mesin.carikata = {
    nama: { id: 'Cari Kata', en: 'Word Search' }, kelompok: 'teka-teki', tokoh: 'pipit_mencari',
    opsiBawaan: { tingkat: 'sedang', tema: 'buah' },
    opsiUI: [
      { kunci: 'tema', label: 'Tema', jenis: 'tema' },
      { kunci: 'tingkat', label: 'Tingkat', jenis: 'pilih', pilihan: [['mudah', 'Mudah (8×8, mendatar & menurun)'], ['sedang', 'Sedang (11×11, + diagonal)'], ['sulit', 'Sulit (13×13, semua arah)']] }
    ],
    judul: (opsi, bhs) => L.tb(L.ambilTema(opsi.tema).nama, bhs),
    instruksi: (opsi, bhs) => {
      const t = L.ambilTema(opsi.tema).nama;
      return L.tb({ id: `Temukan semua kata bertema ${t.id.toLowerCase()}. Centang kotaknya kalau sudah ketemu!`, en: L.kosakataAktif ? 'Find all the Indonesian words hidden in the grid. The English meaning is under each word. Tick each box when you find one!' : 'Find all the hidden words in the grid. Tick each box when you find one!' }, bhs);
    },
    buat: (rng, opsi, konteks) => buatCariKata(rng, opsi, konteks),
    gambar: gambarCariKata,
    ringkas: opsi => `${L.ambilTema(opsi.tema).nama.id}, ${opsi.tingkat}`
  };
})();
