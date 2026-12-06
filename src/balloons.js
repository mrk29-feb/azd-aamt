/* Balon kata, narasi, judul, SFX: ukur, tata letak, gambar. */
window.KTT = window.KTT || {};

/* --- sorotan judul produk ---
   Frasa disorot bila: (a) diapit *...* di skrip, atau (b) cocok dengan nama produk (KTT.frasaSorot,
   diisi sebelum render). Kata generik di depan nama ("Novel", "Worksheet", ...) tidak ikut disorot. */
KTT.frasaSorot = [];
KTT.polos = t => String(t || '').replace(/\*/g, '');
KTT.siapkanFrasaSorot = function (nama) {
  const generik = /^(novel|buku|ebook|e-book|worksheet|lembar|paket|produk|planner|template|kalender|jurnal|stiker|printable|bundle)$/i;
  const out = [];
  (nama || []).forEach(n => {
    let k = String(n || '').trim().split(/\s+/).filter(Boolean);
    while (k.length > 2 && generik.test(k[0])) k = k.slice(1);
    if (k.length && k.join(' ').length >= 4) out.push(k.join(' '));
  });
  KTT.frasaSorot = [...new Set(out)].sort((a, b) => b.length - a.length);
};
// tanda sorot per kata untuk teks (setelah * dibuang); dipakai saat menggambar baris
KTT.benderaSorot = function (teks) {
  const t = String(teks || '');
  const kata = [], bendera = [];
  let dalam = false;
  t.split(/\s+/).filter(Boolean).forEach(w => {
    let s = dalam;
    if (w.startsWith('*')) { s = true; dalam = true; }
    if (w.replace(/[.,!?;:"')]+$/, '').endsWith('*')) dalam = false;
    const bersih = KTT.polos(w);
    if (bersih) { kata.push(bersih); bendera.push(s); }
  });
  // cocokkan nama produk (tidak peka huruf besar/kecil, abaikan tanda baca di ujung kata)
  const kunci = w => w.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
  const kk = kata.map(kunci);
  (KTT.frasaSorot || []).forEach(f => {
    const fk = f.split(/\s+/).map(kunci);
    for (let i = 0; i + fk.length <= kk.length; i++) {
      if (fk.every((w, j) => kk[i + j] === w)) for (let j = 0; j < fk.length; j++) bendera[i + j] = true;
    }
  });
  return { kata, bendera, ada: bendera.some(Boolean) };
};
// menggambar baris-baris hasil bungkusTeks dengan sorotan (stabilo + warna). Teks rata tengah/kiri.
KTT.tulisBarisSorot = function (ctx, baris, teksAsli, x, yAwal, tinggiBaris, opsi) {
  const G = KTT.gaya, o = opsi || {};
  const info = KTT.benderaSorot(teksAsli);
  if (!info.ada) {
    baris.forEach((b, i) => ctx.fillText(b, x, yAwal + i * tinggiBaris));
    return;
  }
  const rata = ctx.textAlign;
  const warnaBiasa = ctx.fillStyle;
  const spasi = ctx.measureText(' ').width;
  const ukuranFont = parseFloat(ctx.font) || 40;
  let p = 0;
  ctx.save();
  ctx.textAlign = 'left';
  baris.forEach((b, i) => {
    const kata = b.split(/\s+/).filter(Boolean);
    const lebar = kata.map(w => ctx.measureText(w).width);
    const total = lebar.reduce((a, c) => a + c, 0) + spasi * Math.max(0, kata.length - 1);
    let cx = rata === 'center' ? x - total / 2 : rata === 'right' ? x - total : x;
    const y = yAwal + i * tinggiBaris;
    const flag = kata.map((_, j) => !!info.bendera[p + j]);
    // stabilo: satu sapuan per rangkaian kata yang disorot
    let xx = cx;
    for (let j = 0; j < kata.length; j++) {
      if (flag[j] && (j === 0 || !flag[j - 1])) {
        let ujung = xx, k = j;
        while (k < kata.length && flag[k]) { ujung += lebar[k] + (k + 1 < kata.length && flag[k + 1] ? spasi : 0); k++; }
        const h = ukuranFont * 0.62, pad = ukuranFont * 0.16;
        ctx.save();
        ctx.fillStyle = o.stabilo || G.sorotStabilo || '#FFE066';
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        const y0 = y - h * 0.32, x0 = xx - pad, x1 = ujung + pad;
        ctx.moveTo(x0 + 6, y0); ctx.lineTo(x1, y0 - 3); ctx.lineTo(x1 - 4, y0 + h); ctx.lineTo(x0, y0 + h + 3); ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      xx += lebar[j] + spasi;
    }
    xx = cx;
    kata.forEach((w, j) => {
      ctx.fillStyle = flag[j] ? (o.warna || G.sorotTeks || '#C23B5E') : warnaBiasa;
      ctx.fillText(w, xx, y);
      xx += lebar[j] + spasi;
    });
    p += kata.length;
  });
  ctx.restore();
};

KTT.bungkusTeks = function (ctx, teks, lebarMaks) {
  const kata = KTT.polos(teks).split(/\s+/).filter(Boolean);
  const baris = [];
  let kini = '';
  kata.forEach(k => {
    const coba = kini ? kini + ' ' + k : k;
    if (ctx.measureText(coba).width <= lebarMaks || !kini) kini = coba;
    else { baris.push(kini); kini = k; }
  });
  if (kini) baris.push(kini);
  // Kata tunggal yang terlalu panjang dipotong paksa.
  const hasil = [];
  baris.forEach(b => {
    if (ctx.measureText(b).width <= lebarMaks) { hasil.push(b); return; }
    let s = '';
    for (const ch of b) {
      if (ctx.measureText(s + ch).width > lebarMaks && s) { hasil.push(s); s = ch; } else s += ch;
    }
    if (s) hasil.push(s);
  });
  return hasil;
};

KTT.ukurBalon = function (ctx, d) {
  const G = KTT.gaya;
  const ukuran = d.jenis === 'teriak' ? G.ukuranBalon + 4 : G.ukuranBalon;
  ctx.font = `${ukuran}px ${G.fontBalon}`;
  const baris = KTT.bungkusTeks(ctx, d.teks, G.lebarTeksBalon);
  const lebarTeks = Math.max(...baris.map(b => ctx.measureText(b).width), 60);
  const tinggiBaris = ukuran * 1.12;
  let padX = 36, padY = 26;
  if (d.jenis === 'teriak') { padX = 74; padY = 52; }
  if (d.jenis === 'pikir') { padX = 52; padY = 40; }
  return { w: lebarTeks + padX * 2, h: baris.length * tinggiBaris + padY * 2, baris, ukuran, tinggiBaris, padX, padY };
};

KTT.ukurNarasi = function (ctx, teks) {
  const G = KTT.gaya;
  ctx.font = `${G.ukuranNarasi}px ${G.fontBalon}`;
  const baris = KTT.bungkusTeks(ctx, teks, 620);
  const lebarTeks = Math.max(...baris.map(b => ctx.measureText(b).width), 60);
  const tb = G.ukuranNarasi * 1.15;
  return { w: lebarTeks + 44, h: baris.length * tb + 36, baris, tinggiBaris: tb, teks };
};

/* --- geometri bantu --- */
KTT.luasTumpang = function (a, b) {
  const x = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const y = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  return x * y;
};

/* Pilih posisi balon: dekat (di atas) mulut pembicara, tidak menutup wajah,
   tidak menimpa teks lain, dan mengikuti urutan baca (atas ke bawah, kiri ke kanan). */
KTT.posisikanBalon = function (ukuran, target, terlarang, terpakai, sebelumnya, jenis, batasBawah, condong, batasAtasY) {
  const G = KTT.gaya, W = G.W;
  const m = 28;
  if (jenis === 'luar_panel_kiri' || jenis === 'luar_panel_kanan') {
    const x = jenis === 'luar_panel_kiri' ? m : W - m - ukuran.w;
    let y = sebelumnya ? sebelumnya.y + sebelumnya.h + 24 : Math.max(120, (batasAtasY || 0));
    return { x, y };
  }
  let terbaik = null, skorTerbaik = Infinity;
  const yMin = Math.max(m, batasAtasY || 0);
  const yMaks = Math.max(yMin, batasBawah - ukuran.h);
  const idealX = target.x + (condong || 0) * ukuran.w * 0.35;
  for (let y = yMin; y <= yMaks; y += 12) {
    for (let x = m; x <= W - m - ukuran.w; x += 12) {
      const r = { x, y, w: ukuran.w, h: ukuran.h };
      let skor = 0;
      terlarang.forEach(f => { skor += KTT.luasTumpang(r, f) * 40; });
      terpakai.forEach(f => { skor += KTT.luasTumpang(r, f) * 60; });
      const cx = x + ukuran.w / 2, by = y + ukuran.h;
      skor += Math.hypot(cx - idealX, by - (target.y - 120)) * 1.0;
      if (by > target.y - 30) skor += (by - (target.y - 30)) * 3;   // balon sebaiknya di atas mulut
      if (sebelumnya) {
        const cyPrev = sebelumnya.y + sebelumnya.h / 2, cy = y + ukuran.h / 2;
        if (cy < cyPrev - 60) skor += 700;                 // jangan naik melewati balon sebelumnya
        if (Math.abs(cy - cyPrev) < 80 && x < sebelumnya.x) skor += 400; // sejajar: harus di kanan
      }
      if (skor < skorTerbaik) { skorTerbaik = skor; terbaik = { x, y }; }
    }
  }
  return terbaik || { x: m, y: m };
};

/* --- menggambar --- */
KTT.jalurBadanBalon = function (ctx, r, jenis) {
  const { x, y, w, h } = r;
  ctx.beginPath();
  if (jenis === 'teriak') {
    const cx = x + w / 2, cy = y + h / 2, rx = w / 2, ry = h / 2;
    const n = 22;
    for (let i = 0; i <= n * 2; i++) {
      const a = (Math.PI * i) / n;
      const k = i % 2 === 0 ? 1.0 : 0.84;
      const px = cx + Math.cos(a) * rx * k, py = cy + Math.sin(a) * ry * k;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (jenis === 'pikir') {
    const rr = Math.min(w, h) * 0.18;
    const cx = x + w / 2, cy = y + h / 2, rx = w / 2 - rr * 0.9, ry = h / 2 - rr * 0.9;
    const keliling = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
    const n = Math.max(8, Math.round(keliling / (rr * 1.5)));
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n;
      const px = cx + Math.cos(a) * rx, py = cy + Math.sin(a) * ry;
      ctx.moveTo(px + rr, py);
      ctx.arc(px, py, rr, 0, Math.PI * 2);
    }
    ctx.moveTo(cx + rx, cy);
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  } else {
    const rad = jenis === 'suara_hp' ? 10 : Math.min(h / 2, 70);
    ctx.roundRect(x, y, w, h, rad);
  }
};

KTT.titikEkor = function (r, target, wajah) {
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  const dx = target.x - cx, dy = target.y - cy;
  const jarak = Math.hypot(dx, dy) || 1;
  // pangkal ekor di tepi bawah atau samping, tergantung arah
  let bx, by;
  if (Math.abs(dy) * r.w > Math.abs(dx) * r.h) {
    by = dy > 0 ? r.y + r.h - 6 : r.y + 6;
    bx = Math.min(r.x + r.w - 50, Math.max(r.x + 50, cx + dx * 0.35));
  } else {
    bx = dx > 0 ? r.x + r.w - 6 : r.x + 6;
    by = Math.min(r.y + r.h - 30, Math.max(r.y + 30, cy + dy * 0.35));
  }
  const tx = target.x - bx, ty = target.y - by;
  const tj = Math.hypot(tx, ty) || 1;
  let panjang = Math.max(26, Math.min(tj - 50, 150));
  // ujung ekor berhenti sebelum masuk kotak wajah (tidak menusuk mata/hidung)
  if (wajah) {
    const ux = tx / tj, uy = ty / tj;
    let tMasuk = Infinity;
    const cek = (t) => { const px = bx + ux * t, py = by + uy * t;
      return px >= wajah.x && px <= wajah.x + wajah.w && py >= wajah.y && py <= wajah.y + wajah.h; };
    for (let t = 0; t <= panjang; t += 2) { if (cek(t)) { tMasuk = t; break; } }
    if (tMasuk < Infinity) panjang = Math.max(26, tMasuk - 10);
  }
  const ujung = { x: bx + (tx / tj) * panjang, y: by + (ty / tj) * panjang };
  const nx = -ty / tj, ny = tx / tj;
  const lebar = 22;
  return { a: { x: bx + nx * lebar, y: by + ny * lebar }, b: { x: bx - nx * lebar, y: by - ny * lebar }, ujung, pangkal: { x: bx, y: by }, jarak };
};

KTT.gambarBalon = function (ctx, d, r, uk, target, wajah) {
  const G = KTT.gaya;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineWidth = G.tebalGarisBalon;
  ctx.strokeStyle = G.garis;
  ctx.fillStyle = G.balonIsi;
  const pakaiEkor = target && d.jenis !== 'pikir';
  let ekor = null;
  if (pakaiEkor) {
    if (d.jenis === 'luar_panel_kiri' || d.jenis === 'luar_panel_kanan') {
      const kiri = d.jenis === 'luar_panel_kiri';
      const by = r.y + r.h * 0.6;
      const bx = kiri ? r.x + 6 : r.x + r.w - 6;
      ekor = { a: { x: bx, y: by - 20 }, b: { x: bx, y: by + 20 }, ujung: { x: kiri ? 0 : G.W, y: by + 30 } };
    } else {
      ekor = KTT.titikEkor(r, target, wajah);
    }
  }
  const gambarEkor = (isiSaja) => {
    if (!ekor) return;
    ctx.beginPath();
    if (d.jenis === 'suara_hp' && ekor.pangkal) {
      const p = ekor.pangkal, u = ekor.ujung;
      const mx = (p.x + u.x) / 2, my = (p.y + u.y) / 2;
      ctx.moveTo(ekor.a.x, ekor.a.y);
      ctx.lineTo(mx + 18, my - 10);
      ctx.lineTo(mx - 6, my + 4);
      ctx.lineTo(u.x, u.y);
      ctx.lineTo(mx - 22, my - 2);
      ctx.lineTo(mx + 2, my - 16);
      ctx.lineTo(ekor.b.x, ekor.b.y);
    } else {
      ctx.moveTo(ekor.a.x, ekor.a.y);
      ctx.lineTo(ekor.ujung.x, ekor.ujung.y);
      ctx.lineTo(ekor.b.x, ekor.b.y);
    }
    ctx.closePath();
    ctx.fill();
    if (!isiSaja) ctx.stroke();
  };
  gambarEkor(false);
  if (d.jenis === 'bisik') ctx.setLineDash([14, 10]);
  if (d.jenis === 'pikir') {
    // awan: garis tebal di semua lingkaran, lalu isi putih menutup garis bagian dalam
    ctx.lineWidth = G.tebalGarisBalon * 2;
    KTT.jalurBadanBalon(ctx, r, 'pikir'); ctx.stroke();
    KTT.jalurBadanBalon(ctx, r, 'pikir'); ctx.fill();
    ctx.lineWidth = G.tebalGarisBalon;
  } else {
    KTT.jalurBadanBalon(ctx, r, d.jenis);
    ctx.fill();
    ctx.stroke();
  }
  ctx.setLineDash([]);
  // tutup garis di sambungan ekor
  if (ekor) {
    // isi ulang ekor dekat pangkal agar garis badan terputus rapi
    ctx.save();
    ctx.beginPath();
    const pa = ekor.a, pb = ekor.b, u = ekor.ujung;
    const lerp = (p, t) => ({ x: p.x + (u.x - p.x) * t, y: p.y + (u.y - p.y) * t });
    const a1 = lerp(pa, 0.12), b1 = lerp(pb, 0.12);
    const c = { x: (pa.x + pb.x) / 2 - (u.x - (pa.x + pb.x) / 2) * 0.08, y: (pa.y + pb.y) / 2 - (u.y - (pa.y + pb.y) / 2) * 0.08 };
    ctx.moveTo(a1.x, a1.y); ctx.lineTo(c.x, c.y); ctx.lineTo(b1.x, b1.y); ctx.closePath();
    ctx.fillStyle = G.balonIsi;
    if (d.jenis !== 'suara_hp') ctx.fill();
    ctx.restore();
  }
  // gelembung pikiran
  if (d.jenis === 'pikir' && target) {
    // pangkal: titik tepi balon terdekat ke arah kepala pembicara
    const tujuan = wajah ? { x: wajah.x + wajah.w / 2, y: wajah.y } : target;
    const pcx = r.x + r.w / 2, pcy = r.y + r.h / 2;
    const ddx = tujuan.x - pcx, ddy = tujuan.y - pcy;
    const sk = Math.min(Math.abs(ddx) > 1 ? (r.w / 2) / Math.abs(ddx) : Infinity, Math.abs(ddy) > 1 ? (r.h / 2) / Math.abs(ddy) : Infinity, 1);
    const cx = pcx + ddx * sk * 0.92, cy = pcy + ddy * sk * 0.92;
    const dx = tujuan.x - cx, dy = tujuan.y - cy, j = Math.hypot(dx, dy) || 1;
    const jangkau = Math.max(40, Math.min(j - 20, 170));
    [[0.25, 18], [0.6, 12], [0.95, 8]].forEach(([f, rr]) => {
      const tt = jangkau * f;
      ctx.beginPath();
      ctx.arc(cx + (dx / j) * tt, cy + (dy / j) * tt, rr, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    });
  }
  // isi gambar (produk di gelembung pikir)
  if (uk.gambar) {
    const lw = r.w - uk.padX * 2, lh = r.h - uk.padY * 2;
    const s = Math.min(lw / uk.gambar.width, lh / uk.gambar.height);
    const w = uk.gambar.width * s, h = uk.gambar.height * s;
    ctx.drawImage(uk.gambar, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
    ctx.restore();
    return;
  }
  // teks
  ctx.fillStyle = G.tinta;
  ctx.font = `${uk.ukuran}px ${G.fontBalon}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const awalY = r.y + r.h / 2 - ((uk.baris.length - 1) * uk.tinggiBaris) / 2;
  KTT.tulisBarisSorot(ctx, uk.baris, d.teks, r.x + r.w / 2, awalY + 2, uk.tinggiBaris);
  ctx.restore();
};

KTT.gambarNarasi = function (ctx, r, uk) {
  const G = KTT.gaya;
  ctx.save();
  ctx.fillStyle = G.narasiIsi;
  ctx.strokeStyle = G.garis;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.fill(); ctx.stroke();
  ctx.fillStyle = G.tinta;
  ctx.font = `${G.ukuranNarasi}px ${G.fontBalon}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  KTT.tulisBarisSorot(ctx, uk.baris, uk.teks, r.x + 22, r.y + 18 + uk.tinggiBaris * 0.5, uk.tinggiBaris, { stabilo: '#FFFFFF' });
  ctx.restore();
};

KTT.ukurJudul = function (ctx, teks) {
  const G = KTT.gaya;
  ctx.font = `${G.ukuranJudul}px ${G.fontJudul}`;
  const baris = KTT.bungkusTeks(ctx, teks, 940);
  const tb = G.ukuranJudul * 1.05;
  const w = Math.max(...baris.map(b => ctx.measureText(b).width), 10) + 40;
  return { w, h: baris.length * tb + 30, baris, tinggiBaris: tb };
};

KTT.gambarJudul = function (ctx, r, uk) {
  const G = KTT.gaya;
  ctx.save();
  ctx.font = `${G.ukuranJudul}px ${G.fontJudul}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  uk.baris.forEach((b, i) => {
    const y = r.y + 15 + uk.tinggiBaris * (i + 0.5);
    ctx.lineWidth = 18; ctx.strokeStyle = G.garis; ctx.strokeText(b, r.x + r.w / 2, y);
    ctx.fillStyle = G.judulIsi; ctx.fillText(b, r.x + r.w / 2, y);
  });
  ctx.restore();
};

KTT.ukurSfx = function (ctx, teks) {
  const G = KTT.gaya;
  ctx.font = `${G.ukuranSfx}px ${G.fontJudul}`;
  return { w: ctx.measureText(teks).width + 40, h: G.ukuranSfx * 1.2 };
};

KTT.gambarSfx = function (ctx, r, teks) {
  const G = KTT.gaya;
  ctx.save();
  ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
  ctx.rotate(-0.17);
  ctx.font = `${G.ukuranSfx}px ${G.fontJudul}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 16; ctx.strokeStyle = G.garis; ctx.strokeText(teks, 0, 0);
  ctx.fillStyle = G.sfxIsi; ctx.fillText(teks, 0, 0);
  ctx.restore();
};

/* Hook: teks besar di slide pembuka (untuk menghentikan scroll), dengan subteks opsional di pita gelap. */
KTT.ukurHook = function (ctx, hook) {
  const G = KTT.gaya, u = Math.round(G.ukuranJudul * 1.1);
  ctx.font = `${u}px ${G.fontJudul}`;
  const baris = KTT.bungkusTeks(ctx, hook.teks.toUpperCase(), 1000);
  const tb = u * 1.0;
  let w = Math.max(...baris.map(b => ctx.measureText(b).width), 10) + 50;
  let h = baris.length * tb + 26;
  let sub = null;
  if (hook.sub) {
    ctx.font = `40px ${G.fontBalon}`;
    const sw = ctx.measureText(hook.sub).width + 56;
    sub = { w: sw, h: 66 }; w = Math.max(w, sw); h += 78;
  }
  return { w, h, baris, tinggiBaris: tb, u, sub, teksSub: hook.sub };
};
KTT.gambarHook = function (ctx, r, uk) {
  const G = KTT.gaya;
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = `${uk.u}px ${G.fontJudul}`;
  uk.baris.forEach((b, i) => {
    const y = r.y + 13 + uk.tinggiBaris * (i + 0.5), x = r.x + r.w / 2;
    ctx.lineWidth = 24; ctx.strokeStyle = G.garis; ctx.strokeText(b, x, y);
    ctx.fillStyle = i === uk.baris.length - 1 ? '#FFFFFF' : G.judulIsi; ctx.fillText(b, x, y);
  });
  if (uk.sub) {
    const y = r.y + 13 + uk.tinggiBaris * uk.baris.length + 8;
    const x = r.x + (r.w - uk.sub.w) / 2;
    ctx.beginPath(); ctx.roundRect(x, y, uk.sub.w, uk.sub.h, 33); ctx.fillStyle = G.garis; ctx.fill();
    ctx.font = `40px ${G.fontBalon}`; ctx.fillStyle = '#FFFFFF'; ctx.fillText(uk.teksSub, r.x + r.w / 2, y + uk.sub.h / 2 + 2);
  }
  ctx.restore();
};
