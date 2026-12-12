/* Pabrik Reseller: pembuat teka-teki acak ber-seed (labirin, sudoku, teka-teki silang, logika, suku kata). */
window.KTT = window.KTT || {};
(function () {
  'use strict';
  const R = (KTT.R = KTT.R || {});

  /* ---------- labirin (backtracker), bisa dibentuk dengan topeng ---------- */
  R.topeng = {
    persegi: () => true,
    lingkaran: (k, b, K, B) => { const dx = (k + 0.5) / K - 0.5, dy = (b + 0.5) / B - 0.5; return dx * dx + dy * dy <= 0.25; },
    hati: (k, b, K, B) => { const x = ((k + 0.5) / K - 0.5) * 2.4, y = -(((b + 0.5) / B - 0.45) * 2.4); const a = x * x + y * y - 1; return a * a * a - x * x * y * y * y <= 0; },
    berlian: (k, b, K, B) => Math.abs((k + 0.5) / K - 0.5) + Math.abs((b + 0.5) / B - 0.5) <= 0.5,
    segienam: (k, b, K, B) => { const x = Math.abs((k + 0.5) / K - 0.5), y = Math.abs((b + 0.5) / B - 0.5); return y <= 0.5 && x <= 0.5 - y * 0.5; },
    bintang: (k, b, K, B) => { const x = (k + 0.5) / K - 0.5, y = (b + 0.5) / B - 0.52, t = Math.atan2(y, x), r = Math.sqrt(x * x + y * y); const f = 0.5 * (0.62 + 0.38 * Math.cos(5 * (t + Math.PI / 2))); return r <= Math.max(0.22, f); }
  };
  R.labirin = function (kol, bar, rng, topeng) {
    const aktif = (k, b) => k >= 0 && b >= 0 && k < kol && b < bar && (!topeng || topeng(k, b, kol, bar));
    const sel = []; for (let b = 0; b < bar; b++) for (let k = 0; k < kol; k++) sel.push({ k, b, a: aktif(k, b), n: false, e: false, s: false, w: false, lihat: false });
    const at = (k, b) => sel[b * kol + k];
    const aktifList = sel.filter(s => s.a);
    if (!aktifList.length) return null;
    // ambil komponen terbesar dari sel pertama yang aktif
    const awal = aktifList[0];
    const tumpuk = [awal]; awal.lihat = true;
    const arah = [['n', 0, -1, 's'], ['e', 1, 0, 'w'], ['s', 0, 1, 'n'], ['w', -1, 0, 'e']];
    while (tumpuk.length) {
      const c = tumpuk[tumpuk.length - 1];
      const tetangga = arah.map(([d, dk, db, lawan]) => ({ d, lawan, t: aktif(c.k + dk, c.b + db) ? at(c.k + dk, c.b + db) : null })).filter(x => x.t && !x.t.lihat);
      if (!tetangga.length) { tumpuk.pop(); continue; }
      const p = tetangga[Math.floor(rng() * tetangga.length)];
      c[p.d] = true; p.t[p.lawan] = true; p.t.lihat = true; tumpuk.push(p.t);
    }
    sel.forEach(s => { if (s.a && !s.lihat) s.a = false; });
    const ada = sel.filter(s => s.a);
    // mulai: sel paling kiri-atas, selesai: paling kanan-bawah
    const mulai = ada.reduce((a, s) => (s.k + s.b < a.k + a.b ? s : a), ada[0]);
    const akhir = ada.reduce((a, s) => (s.k + s.b > a.k + a.b ? s : a), ada[0]);
    // jalur solusi (BFS)
    const asal = new Map(); asal.set(mulai, null); const q = [mulai];
    while (q.length) {
      const c = q.shift(); if (c === akhir) break;
      for (const [d, dk, db] of arah) { if (!c[d]) continue; const t = at(c.k + dk, c.b + db); if (!asal.has(t)) { asal.set(t, c); q.push(t); } }
    }
    const jalur = []; for (let c = akhir; c; c = asal.get(c)) jalur.unshift(c);
    return { kol, bar, sel, at, mulai, akhir, jalur, aktif: (k, b) => aktif(k, b) && at(k, b).a };
  };
  R.gambarLabirin = function (ctx, mz, x, y, w, h, opsi) {
    const o = Object.assign({ warna: '#2E3236', tebal: 0.6, kunci: false, warnaJalur: '#D1495B', ikonMulai: null, ikonAkhir: null }, opsi || {});
    const uk = Math.min(w / mz.kol, h / mz.bar), ox = x + (w - uk * mz.kol) / 2, oy = y + (h - uk * mz.bar) / 2;
    const ada = (k, b) => k >= 0 && b >= 0 && k < mz.kol && b < mz.bar && mz.at(k, b).a;
    ctx.save(); ctx.strokeStyle = o.warna; ctx.lineWidth = o.tebal; ctx.lineCap = 'round'; ctx.beginPath();
    // pintu masuk: sisi luar sel mulai (atas, lalu kiri); pintu keluar: sisi luar sel akhir (bawah, lalu kanan)
    const bukaMulai = !ada(mz.mulai.k, mz.mulai.b - 1) ? 'n' : !ada(mz.mulai.k - 1, mz.mulai.b) ? 'w' : 'n';
    const bukaAkhir = !ada(mz.akhir.k, mz.akhir.b + 1) ? 's' : !ada(mz.akhir.k + 1, mz.akhir.b) ? 'e' : 's';
    mz.pintu = { mulai: bukaMulai, akhir: bukaAkhir };
    for (const s of mz.sel) {
      if (!s.a) continue;
      const X = ox + s.k * uk, Y = oy + s.b * uk;
      const buka = d => (s === mz.mulai && d === bukaMulai) || (s === mz.akhir && d === bukaAkhir);
      // tiap dinding digambar sekali: atas & kiri selalu oleh sel ini, bawah & kanan hanya bila tetangga tidak aktif
      if (!s.n && !buka('n')) { ctx.moveTo(X, Y); ctx.lineTo(X + uk, Y); }
      if (!s.w && !buka('w')) { ctx.moveTo(X, Y); ctx.lineTo(X, Y + uk); }
      if (!s.s && !ada(s.k, s.b + 1) && !buka('s')) { ctx.moveTo(X, Y + uk); ctx.lineTo(X + uk, Y + uk); }
      if (!s.e && !ada(s.k + 1, s.b) && !buka('e')) { ctx.moveTo(X + uk, Y); ctx.lineTo(X + uk, Y + uk); }
    }
    ctx.stroke(); ctx.restore();
    // tanda masuk (lingkaran) dan keluar (bintang) di luar pintu
    if (o.tandai !== false) {
      const posisi = (sel, d, jauh) => { const c = { x: ox + (sel.k + 0.5) * uk, y: oy + (sel.b + 0.5) * uk }; const v = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }[d]; return { x: c.x + v[0] * uk * jauh, y: c.y + v[1] * uk * jauh }; };
      const r = o.gambarMulai ? Math.max(3, Math.min(8, uk * 0.9)) : Math.max(1.4, Math.min(3.2, uk * 0.42)), bw = o.bw;
      const jauh = 0.5 + (r + 0.8) / uk;
      const pm = posisi(mz.mulai, mz.pintu.mulai, jauh), pa = posisi(mz.akhir, mz.pintu.akhir, jauh);
      if (o.gambarMulai) { o.gambarMulai(ctx, pm.x - r, pm.y - r, 2 * r); o.gambarAkhir(ctx, pa.x - r, pa.y - r, 2 * r); }
      else {
        R.bulat(ctx, pm.x, pm.y, r, bw ? '#FFFFFF' : (o.warnaMulai || '#7E9C78'), '#3B4045', 0.35);
        R.gambarBentuk(ctx, 'bintang', pa.x, pa.y, r * 1.2, bw ? '#FFFFFF' : (o.warnaAkhir || '#E8B84A'), '#3B4045', 0.35);
      }
    }
    if (o.kunci && mz.jalur.length) {
      ctx.save(); ctx.strokeStyle = o.warnaJalur; ctx.lineWidth = Math.max(0.6, uk * 0.22); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
      mz.jalur.forEach((s, i) => { const cx = ox + (s.k + 0.5) * uk, cy = oy + (s.b + 0.5) * uk; i ? ctx.lineTo(cx, cy) : ctx.moveTo(cx, cy); });
      ctx.stroke(); ctx.restore();
    }
    return { ox, oy, uk, pusat: s => ({ x: ox + (s.k + 0.5) * uk, y: oy + (s.b + 0.5) * uk }) };
  };

  /* ---------- sudoku 4x4, 6x6, 9x9 ---------- */
  const kotakSudoku = { 4: [2, 2], 6: [2, 3], 9: [3, 3] };
  function bolehIsi(g, n, i, v) {
    const r = Math.floor(i / n), c = i % n, [br, bc] = kotakSudoku[n];
    for (let k = 0; k < n; k++) { if (g[r * n + k] === v || g[k * n + c] === v) return false; }
    const r0 = Math.floor(r / br) * br, c0 = Math.floor(c / bc) * bc;
    for (let a = 0; a < br; a++) for (let b = 0; b < bc; b++) if (g[(r0 + a) * n + c0 + b] === v) return false;
    return true;
  }
  function isiPenuh(g, n, rng) {
    const i = g.indexOf(0); if (i < 0) return true;
    const calon = Array.from({ length: n }, (_, k) => k + 1); for (let k = calon.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); [calon[k], calon[j]] = [calon[j], calon[k]]; }
    for (const v of calon) { if (bolehIsi(g, n, i, v)) { g[i] = v; if (isiPenuh(g, n, rng)) return true; g[i] = 0; } }
    return false;
  }
  function hitungSolusi(g, n, batas) {
    let jumlah = 0;
    (function rek() {
      if (jumlah >= batas) return;
      let terbaik = -1, calonT = null;
      for (let i = 0; i < g.length; i++) {
        if (g[i]) continue;
        const c = []; for (let v = 1; v <= n; v++) if (bolehIsi(g, n, i, v)) c.push(v);
        if (!c.length) return;
        if (!calonT || c.length < calonT.length) { terbaik = i; calonT = c; if (c.length === 1) break; }
      }
      if (terbaik < 0) { jumlah++; return; }
      for (const v of calonT) { g[terbaik] = v; rek(); g[terbaik] = 0; if (jumlah >= batas) return; }
    })();
    return jumlah;
  }
  R.sudoku = function (n, rng, petunjuk) {
    const penuh = new Array(n * n).fill(0); isiPenuh(penuh, n, rng);
    const soal = penuh.slice();
    const urutan = Array.from({ length: n * n }, (_, i) => i); for (let k = urutan.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); [urutan[k], urutan[j]] = [urutan[j], urutan[k]]; }
    const target = petunjuk || { 4: 6, 6: 14, 9: 34 }[n];
    let tersisa = n * n;
    for (const i of urutan) {
      if (tersisa <= target) break;
      const v = soal[i]; soal[i] = 0;
      if (hitungSolusi(soal.slice(), n, 2) !== 1) soal[i] = v; else tersisa--;
    }
    return { n, soal, penuh, kotak: kotakSudoku[n] };
  };
  R.gambarSudoku = function (ctx, sd, x, y, s, opsi) {
    const o = Object.assign({ kunci: false, warna: '#2E3236', isi: null, simbol: null }, opsi || {});
    const n = sd.n, u = s / n, [br, bc] = sd.kotak;
    if (o.isi) R.kotak(ctx, x, y, s, s, 1.5, o.isi);
    for (let i = 0; i <= n; i++) {
      R.garis(ctx, x + i * u, y, x + i * u, y + s, o.warna, i % bc === 0 ? 0.7 : 0.25);
      R.garis(ctx, x, y + i * u, x + s, y + i * u, o.warna, i % br === 0 ? 0.7 : 0.25);
    }
    for (let i = 0; i < n * n; i++) {
      const r = Math.floor(i / n), c = i % n, cx = x + (c + 0.5) * u, cy = y + (r + 0.5) * u;
      if (sd.soal[i]) R.tengah(ctx, o.simbol ? o.simbol[sd.soal[i] - 1] : sd.soal[i], cx, cy, u * 0.55, 800, o.warna);
      else if (o.kunci) R.tengah(ctx, o.simbol ? o.simbol[sd.penuh[i] - 1] : sd.penuh[i], cx, cy, u * 0.5, 800, R.merahKunci);
    }
  };

  /* ---------- teka-teki silang ---------- */
  R.tts = function (daftar, rng, maks) {
    const kata = daftar.map(x => ({ w: x.w.toUpperCase().replace(/[^A-Z]/g, ''), c: x.c })).filter(x => x.w.length >= 2 && x.w.length <= 12);
    for (let k = kata.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); [kata[k], kata[j]] = [kata[j], kata[k]]; }
    kata.sort((a, b) => b.w.length - a.w.length > 3 ? 1 : 0);
    const grid = new Map(), key = (r, c) => r + ',' + c, taruh = [];
    const dapat = (r, c) => grid.get(key(r, c));
    const bisa = (w, r, c, dir) => {
      const dr = dir === 'v' ? 1 : 0, dc = dir === 'h' ? 1 : 0; let silang = 0;
      if (dapat(r - dr, c - dc) || dapat(r + dr * w.length, c + dc * w.length)) return -1;
      for (let i = 0; i < w.length; i++) {
        const rr = r + dr * i, cc = c + dc * i, ada = dapat(rr, cc);
        if (ada) { if (ada !== w[i]) return -1; silang++; continue; }
        // sisi tidak boleh bersentuhan
        if (dapat(rr + dc, cc + dr) || dapat(rr - dc, cc - dr)) return -1;
      }
      return silang;
    };
    const pasang = (w, r, c, dir, item) => { const dr = dir === 'v' ? 1 : 0, dc = dir === 'h' ? 1 : 0; for (let i = 0; i < w.length; i++) grid.set(key(r + dr * i, c + dc * i), w[i]); taruh.push({ w, r, c, dir, c2: item.c }); };
    for (const it of kata) {
      if (taruh.length >= maks) break;
      const w = it.w;
      if (!taruh.length) { pasang(w, 0, 0, 'h', it); continue; }
      let terbaik = null;
      for (const [k, h] of grid) {
        const [r0, c0] = k.split(',').map(Number);
        for (let i = 0; i < w.length; i++) {
          if (w[i] !== h) continue;
          for (const dir of ['h', 'v']) {
            const r = dir === 'v' ? r0 - i : r0, c = dir === 'h' ? c0 - i : c0;
            const s = bisa(w, r, c, dir);
            if (s > 0) {
              // jaga ukuran tetap ringkas
              let rMin = Infinity, rMax = -Infinity, cMin = Infinity, cMax = -Infinity;
              for (const kk of grid.keys()) { const [a, b] = kk.split(',').map(Number); rMin = Math.min(rMin, a); rMax = Math.max(rMax, a); cMin = Math.min(cMin, b); cMax = Math.max(cMax, b); }
              const r2 = dir === 'v' ? r + w.length - 1 : r, c2 = dir === 'h' ? c + w.length - 1 : c;
              const lebar = Math.max(cMax, c2) - Math.min(cMin, c) + 1, tinggi = Math.max(rMax, r2) - Math.min(rMin, r) + 1;
              if (lebar > 15 || tinggi > 15) continue;
              const skor = s * 10 - Math.max(lebar, tinggi) + rng();
              if (!terbaik || skor > terbaik.skor) terbaik = { r, c, dir, skor };
            }
          }
        }
      }
      if (terbaik) pasang(w, terbaik.r, terbaik.c, terbaik.dir, it);
    }
    let rMin = Infinity, rMax = -Infinity, cMin = Infinity, cMax = -Infinity;
    for (const k of grid.keys()) { const [a, b] = k.split(',').map(Number); rMin = Math.min(rMin, a); rMax = Math.max(rMax, a); cMin = Math.min(cMin, b); cMax = Math.max(cMax, b); }
    const bar = rMax - rMin + 1, kol = cMax - cMin + 1;
    const huruf = Array.from({ length: bar }, (_, r) => Array.from({ length: kol }, (_, c) => dapat(r + rMin, c + cMin) || null));
    // penomoran
    const awal = taruh.map(t => ({ ...t, r: t.r - rMin, c: t.c - cMin }));
    const posisi = [...new Set(awal.map(t => t.r * 100 + t.c))].sort((a, b) => a - b);
    awal.forEach(t => { t.no = posisi.indexOf(t.r * 100 + t.c) + 1; });
    return { bar, kol, huruf, kata: awal };
  };

  /* ---------- teka-teki logika (siapa memiliki apa) ---------- */
  const permutasi = arr => arr.length <= 1 ? [arr] : arr.flatMap((x, i) => permutasi(arr.slice(0, i).concat(arr.slice(i + 1))).map(p => [x].concat(p)));
  R.logika = function (n, rng) {
    const idx = Array.from({ length: n }, (_, i) => i);
    const semua = permutasi(idx);
    const jawab = semua[Math.floor(rng() * semua.length)];
    const fakta = [];
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) fakta.push({ a, b, ya: jawab[a] === b });
    for (let k = fakta.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); [fakta[k], fakta[j]] = [fakta[j], fakta[k]]; }
    // utamakan petunjuk "tidak" agar perlu berpikir; satu "ya" boleh
    fakta.sort((p, q) => (p.ya === q.ya ? 0 : p.ya ? 1 : -1));
    const cocok = (perm, pet) => pet.every(f => (perm[f.a] === f.b) === f.ya);
    const petunjuk = [];
    for (const f of fakta) {
      if (semua.filter(p => cocok(p, petunjuk)).length === 1) break;
      const sebelum = semua.filter(p => cocok(p, petunjuk)).length;
      if (semua.filter(p => cocok(p, petunjuk.concat([f]))).length < sebelum) petunjuk.push(f);
    }
    // buang yang berlebih
    for (let i = petunjuk.length - 1; i >= 0; i--) { const tanpa = petunjuk.filter((_, j) => j !== i); if (semua.filter(p => cocok(p, tanpa)).length === 1) petunjuk.splice(i, 1); }
    return { n, jawab, petunjuk };
  };

  /* ---------- suku kata bahasa Indonesia (sederhana) ---------- */
  R.sukuKata = function (kata) {
    const w = String(kata).toLowerCase();
    const vokal = ch => 'aiueo'.includes(ch);
    const satuan = []; for (let i = 0; i < w.length; i++) {
      const dua = w.slice(i, i + 2);
      if (['ng', 'ny', 'kh', 'sy'].includes(dua) && !(dua === 'ng' && vokal(w[i + 2] || '') === false && false)) { satuan.push(dua); i++; } else satuan.push(w[i]);
    }
    const isV = s => s.length === 1 && vokal(s);
    const hasil = []; let cur = '';
    for (let i = 0; i < satuan.length; i++) {
      const s = satuan[i], next = satuan[i + 1], next2 = satuan[i + 2];
      cur += s;
      const adaV = [...cur].some(vokal);
      if (!adaV || next == null) continue;
      if (isV(s)) {
        if (next && isV(next)) { if (!((s === 'a' && (next === 'i' || next === 'u') && next2 == null) || (s === 'o' && next === 'i' && next2 == null))) { hasil.push(cur); cur = ''; } }
        else if (next && next2 && isV(next2)) { hasil.push(cur); cur = ''; }
      } else {
        // konsonan setelah vokal: potong bila konsonan berikutnya diikuti vokal
        if (next && !isV(next) && next2 && isV(next2)) { hasil.push(cur); cur = ''; }
      }
    }
    if (cur) hasil.push(cur);
    return hasil;
  };

  R.acakDari = (rng, arr, n) => { const b = arr.slice(); for (let k = b.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); [b[k], b[j]] = [b[j], b[k]]; } return n == null ? b : b.slice(0, n); };
})();
