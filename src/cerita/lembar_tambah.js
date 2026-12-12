/* Pabrik Cerita · tambah lembar Warnai lalu Hidup dari file SVG.
   SVG diubah menjadi bagian-bagian (path absolut M/C/Z) yang muat di bidang gambar 100..900 x 200..1200,
   lalu gerak tiap bagian ditebak dari namanya dan bisa diubah di dashboard. Juga ada pratinjau gerak tanpa mencetak. */
(function (root) {
  'use strict';
  const GERAK = [['', 'Diam'], ['kibas', 'Kibas (ekor, api, bendera)'], ['kepak', 'Kepak (sayap)'], ['goyang', 'Goyang pelan'], ['lambai', 'Melambai (tangan)'], ['kedip', 'Berkedip (mata)'], ['naik', 'Naik terus (gelembung)'], ['melayang', 'Melayang (awan)'], ['gelinding', 'Menggelinding (bola, roda)']];
  const GERAK_TOKOH = [['goyang', 'Bergoyang di tempat'], ['lompat', 'Melompat'], ['renang', 'Berenang'], ['melayang', 'Melayang atau terbang'], ['', 'Diam']];
  const SUASANA = [['taman', 'Taman (kilau)'], ['kebun', 'Kebun (kilau)'], ['laut', 'Laut (gelembung)'], ['rumah', 'Rumah malam (bintang redup)'], ['angkasa', 'Angkasa (bintang dan bintang jatuh)'], ['', 'Tanpa efek']];
  // tebakan dari nama bagian: [kata, gerak, lepas]
  const TEBAK = [['gelembung', 'naik', true], ['awan', 'melayang', true], ['matahari', 'goyang', true], ['bulan', 'goyang', true], ['bintang', 'goyang', true], ['bola', 'gelinding', true], ['roda', 'gelinding', false],
    ['rumput', '', true], ['pasir', '', true], ['tanah', '', true], ['bukit', '', true], ['gunung', '', true], ['pohon', '', true], ['latar', '', true], ['ombak', 'melayang', true], ['bunga', 'goyang', true],
    ['ekor', 'kibas', false], ['api', 'kibas', false], ['bendera', 'kibas', false], ['lidah', 'kibas', false], ['sayap', 'kepak', false], ['mata', 'kedip', false],
    ['tangan', 'lambai', false], ['lengan', 'lambai', false], ['telinga', 'goyang', false], ['sirip', 'goyang', false], ['tentakel', 'goyang', false], ['belalai', 'goyang', false], ['daun', 'goyang', false], ['kuncir', 'goyang', false], ['jambul', 'goyang', false], ['layar', 'goyang', false]];

  // ---------- path SVG → subpath kubik absolut ----------
  function token(d) { return String(d).match(/[a-df-zA-DF-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g) || []; }
  function keKubik(d) {
    const T = token(d), sub = []; let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, cur = null, kx = null, ky = null, qx = null, qy = null;
    const n = () => parseFloat(T[i++]);
    const baru = () => { cur = { x0: x, y0: y, c: [] }; sub.push(cur); };
    const garisKe = (x2, y2) => { if (!cur) baru(); cur.c.push([x + (x2 - x) / 3, y + (y2 - y) / 3, x + (x2 - x) * 2 / 3, y + (y2 - y) * 2 / 3, x2, y2]); x = x2; y = y2; };
    while (i < T.length) {
      if (/[a-zA-Z]/.test(T[i])) cmd = T[i++];
      const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0;
      let ulangK = false, ulangQ = false;
      if (C === 'M') { x = n() + ox; y = n() + oy; sx = x; sy = y; baru(); cmd = rel ? 'l' : 'L'; }
      else if (C === 'L') garisKe(n() + ox, n() + oy);
      else if (C === 'H') garisKe(n() + ox, y);
      else if (C === 'V') garisKe(x, n() + oy);
      else if (C === 'C') { const a = [n() + ox, n() + oy, n() + ox, n() + oy, n() + ox, n() + oy]; if (!cur) baru(); cur.c.push(a); kx = a[2]; ky = a[3]; x = a[4]; y = a[5]; ulangK = true; }
      else if (C === 'S') { const c1x = kx != null ? 2 * x - kx : x, c1y = ky != null ? 2 * y - ky : y, a = [n() + ox, n() + oy, n() + ox, n() + oy]; if (!cur) baru(); cur.c.push([c1x, c1y, a[0], a[1], a[2], a[3]]); kx = a[0]; ky = a[1]; x = a[2]; y = a[3]; ulangK = true; }
      else if (C === 'Q' || C === 'T') {
        let px, py; if (C === 'Q') { px = n() + ox; py = n() + oy; } else { px = qx != null ? 2 * x - qx : x; py = qy != null ? 2 * y - qy : y; }
        const x2 = n() + ox, y2 = n() + oy; if (!cur) baru();
        cur.c.push([x + 2 / 3 * (px - x), y + 2 / 3 * (py - y), x2 + 2 / 3 * (px - x2), y2 + 2 / 3 * (py - y2), x2, y2]); qx = px; qy = py; x = x2; y = y2; ulangQ = true;
      }
      else if (C === 'A') { const rx = n(), ry = n(), rot = n(), fa = n(), fs = n(), x2 = n() + ox, y2 = n() + oy; if (!cur) baru(); busur(x, y, rx, ry, rot, fa, fs, x2, y2).forEach(c => cur.c.push(c)); x = x2; y = y2; }
      else if (C === 'Z') { if (cur) { if (Math.hypot(x - sx, y - sy) > 0.01) garisKe(sx, sy); cur.z = true; } x = sx; y = sy; cur = null; }
      else { i++; continue; }
      if (!ulangK) { kx = null; ky = null; } if (!ulangQ) { qx = null; qy = null; }
    }
    return sub.filter(s => s.c.length);
  }
  function busur(x1, y1, rx, ry, rot, fa, fs, x2, y2) {
    if (!rx || !ry || (x1 === x2 && y1 === y2)) return [[x1, y1, x2, y2, x2, y2]];
    const ph = rot * Math.PI / 180, co = Math.cos(ph), si = Math.sin(ph);
    const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, xp = co * dx + si * dy, yp = -si * dx + co * dy;
    rx = Math.abs(rx); ry = Math.abs(ry); const lam = xp * xp / (rx * rx) + yp * yp / (ry * ry); if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
    const num = rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp, den = rx * rx * yp * yp + ry * ry * xp * xp;
    let k = den ? Math.sqrt(Math.max(0, num / den)) : 0; if (+fa === +fs) k = -k;
    const cxp = k * rx * yp / ry, cyp = -k * ry * xp / rx, cx = co * cxp - si * cyp + (x1 + x2) / 2, cy = si * cxp + co * cyp + (y1 + y2) / 2;
    const sudut = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    const t1 = sudut(1, 0, (xp - cxp) / rx, (yp - cyp) / ry); let dt = sudut((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry);
    if (!+fs && dt > 0) dt -= 2 * Math.PI; if (+fs && dt < 0) dt += 2 * Math.PI;
    const n = Math.ceil(Math.abs(dt) / (Math.PI / 2)), d = dt / n, kap = 4 / 3 * Math.tan(d / 4), out = [];
    const titik = t => [cx + rx * Math.cos(t) * co - ry * Math.sin(t) * si, cy + rx * Math.cos(t) * si + ry * Math.sin(t) * co];
    const turunan = t => [-rx * Math.sin(t) * co - ry * Math.cos(t) * si, -rx * Math.sin(t) * si + ry * Math.cos(t) * co];
    for (let j = 0; j < n; j++) {
      const a = t1 + j * d, b = a + d, p0 = titik(a), p3 = titik(b), d0 = turunan(a), d3 = turunan(b);
      out.push([p0[0] + kap * d0[0], p0[1] + kap * d0[1], p3[0] - kap * d3[0], p3[1] - kap * d3[1], p3[0], p3[1]]);
    }
    return out;
  }
  // bentuk dasar → path
  function keD(e) {
    const a = k => parseFloat(e.getAttribute(k)) || 0, t = e.nodeName.toLowerCase();
    const elips = (cx, cy, rx, ry) => 'M' + (cx - rx) + ',' + cy + ' A' + rx + ',' + ry + ' 0 1,0 ' + (cx + rx) + ',' + cy + ' A' + rx + ',' + ry + ' 0 1,0 ' + (cx - rx) + ',' + cy + ' Z';
    if (t === 'path') return e.getAttribute('d');
    if (t === 'circle') return a('r') > 0 ? elips(a('cx'), a('cy'), a('r'), a('r')) : '';
    if (t === 'ellipse') return a('rx') > 0 && a('ry') > 0 ? elips(a('cx'), a('cy'), a('rx'), a('ry')) : '';
    if (t === 'rect') {
      const x = a('x'), y = a('y'), w = a('width'), h = a('height'); if (!(w > 0 && h > 0)) return '';
      let rx = Math.min(w / 2, e.hasAttribute('rx') ? a('rx') : a('ry')), ry = Math.min(h / 2, e.hasAttribute('ry') ? a('ry') : rx);
      if (!rx) return 'M' + x + ',' + y + ' H' + (x + w) + ' V' + (y + h) + ' H' + x + ' Z';
      return 'M' + (x + rx) + ',' + y + ' H' + (x + w - rx) + ' A' + rx + ',' + ry + ' 0 0,1 ' + (x + w) + ',' + (y + ry) + ' V' + (y + h - ry) + ' A' + rx + ',' + ry + ' 0 0,1 ' + (x + w - rx) + ',' + (y + h) +
        ' H' + (x + rx) + ' A' + rx + ',' + ry + ' 0 0,1 ' + x + ',' + (y + h - ry) + ' V' + (y + ry) + ' A' + rx + ',' + ry + ' 0 0,1 ' + (x + rx) + ',' + y + ' Z';
    }
    if (t === 'polygon' || t === 'polyline') { const p = (e.getAttribute('points') || '').trim().split(/[\s,]+/).map(Number); if (p.length < 4) return ''; let d = 'M' + p[0] + ',' + p[1]; for (let i = 2; i + 1 < p.length; i += 2) d += ' L' + p[i] + ',' + p[i + 1]; return d + (t === 'polygon' ? ' Z' : ''); }
    if (t === 'line') return 'M' + a('x1') + ',' + a('y1') + ' L' + a('x2') + ',' + a('y2');
    return '';
  }
  const bulat = v => String(Math.round(v * 10) / 10);
  function keTeks(sub) { return sub.map(s => 'M' + bulat(s.x0) + ',' + bulat(s.y0) + ' ' + s.c.map(c => 'C' + bulat(c[0]) + ',' + bulat(c[1]) + ' ' + bulat(c[2]) + ',' + bulat(c[3]) + ' ' + bulat(c[4]) + ',' + bulat(c[5])).join(' ') + (s.z ? ' Z' : '')).join(' '); }
  function petakan(sub, f) { return sub.map(s => { const [x0, y0] = f(s.x0, s.y0); return { x0, y0, z: s.z, c: s.c.map(c => { const a = f(c[0], c[1]), b = f(c[2], c[3]), d = f(c[4], c[5]); return [a[0], a[1], b[0], b[1], d[0], d[1]]; }) }; }); }
  function kotak(sub) { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; sub.forEach(s => { const p = [[s.x0, s.y0]]; s.c.forEach(k => p.push([k[0], k[1]], [k[2], k[3]], [k[4], k[5]])); p.forEach(([x, y]) => { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > d) d = y; }); }); return [a, b, c, d]; }
  const putih = w => /^(#fff(fff)?|white|rgb\(255,\s*255,\s*255\))$/i.test(String(w).trim());

  // ---------- SVG → lembar ----------
  function dariSvg(teks) {
    const doc = new DOMParser().parseFromString(teks, 'image/svg+xml'), akar = doc.documentElement;
    if (!akar || akar.nodeName.toLowerCase() !== 'svg' || doc.querySelector('parsererror')) throw new Error('Kode SVG tidak terbaca. Pastikan isinya dimulai dengan <svg dan diakhiri </svg>.');
    const wadah = document.createElement('div'); wadah.style.cssText = 'position:fixed;left:-99999px;top:0;width:1200px;height:1200px;visibility:hidden;pointer-events:none';
    const node = document.importNode(akar, true); wadah.appendChild(node); document.body.appendChild(wadah);
    const mentah = [], dipakai = {};
    try {
      node.querySelectorAll('path,circle,ellipse,rect,polygon,polyline,line').forEach((e, i) => {
        if (e.closest('defs,clipPath,mask,pattern,symbol,marker')) return;
        const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return;
        const d = keD(e); if (!d) return;
        let sub; try { sub = keKubik(d); } catch (er) { return; } if (!sub.length) return;
        const m = e.getCTM ? e.getCTM() : null;
        if (m) sub = petakan(sub, (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
        const tanpaIsi = cs.fill === 'none' || cs.fillOpacity === '0' || /rgba\([^)]*,\s*0\)$/.test(cs.fill) || e.nodeName.toLowerCase() === 'line' || e.nodeName.toLowerCase() === 'polyline';
        let id = String(e.id || e.getAttribute('data-name') || e.getAttribute('inkscape:label') || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || ('bagian_' + (i + 1));
        if (dipakai[id]) id = id + '_' + (++dipakai[id]); else dipakai[id] = 1;
        mentah.push({ id, sub, garis: tanpaIsi, putihLatar: putih(cs.fill) && e.nodeName.toLowerCase() === 'rect' });
      });
    } finally { wadah.remove(); }
    if (!mentah.length) throw new Error('Tidak ada bentuk yang bisa dipakai di SVG ini.');
    // buang persegi latar putih yang menutupi hampir seluruh gambar
    const semua = kotak([].concat(...mentah.map(b => b.sub))), luasSemua = (semua[2] - semua[0]) * (semua[3] - semua[1]);
    let bagian = mentah.filter(b => { if (!b.putihLatar) return true; const k = kotak(b.sub); return (k[2] - k[0]) * (k[3] - k[1]) < luasSemua * 0.8; });
    if (bagian.length > 60) throw new Error('SVG ini punya ' + bagian.length + ' bentuk. Batasnya 60 supaya HP anak tidak berat; minta versi yang lebih sederhana.');
    const k = kotak([].concat(...bagian.map(b => b.sub))), w = k[2] - k[0], h = k[3] - k[1];
    const sk = Math.min(760 / w, 960 / h), ox = 500 - (k[0] + w / 2) * sk, oy = 700 - (k[1] + h / 2) * sk;
    bagian = bagian.map(b => ({ id: b.id, sub: petakan(b.sub, (x, y) => [x * sk + ox, y * sk + oy]), garis: b.garis }));
    const out = bagian.map(b => { const o = { id: b.id, d: keTeks(b.sub) }; if (b.garis) o.garis = true; return o; });
    tebakSemua(out);
    return out;
  }
  // tebak gerak dan poros dari nama
  function tebakSemua(bagian) {
    bagian.forEach(b => { const t = TEBAK.find(([kata]) => b.id.includes(kata)); if (t && b.gerak === undefined) { if (t[1]) b.gerak = t[1]; if (t[2]) b.lepas = true; } });
    const tokoh = bagian.filter(b => !b.lepas), kt = tokoh.length ? kotak([].concat(...tokoh.map(b => keKubik(b.d)))) : [100, 200, 900, 1200];
    const pusat = [(kt[0] + kt[2]) / 2, (kt[1] + kt[3]) / 2];
    bagian.forEach(b => { if (b.gerak && !b.poros) b.poros = porosTebak(b, pusat); });
    return bagian;
  }
  function porosTebak(b, pusat) {
    const k = kotak(keKubik(b.d)), tengah = [Math.round((k[0] + k[2]) / 2), Math.round((k[1] + k[3]) / 2)];
    if (b.lepas || b.gerak === 'kedip' || b.gerak === 'naik' || b.gerak === 'melayang' || b.gerak === 'gelinding') return tengah;
    // bagian yang menempel ke tokoh berputar di titik terdekat ke tengah tokoh
    return [Math.round(Math.min(k[2], Math.max(k[0], pusat[0]))), Math.round(Math.min(k[3], Math.max(k[1], pusat[1])))];
  }
  function kotakBagian(b) { return kotak(keKubik(b.d)); }

  function prompt(tema) {
    return ['Buatkan kode SVG untuk lembar mewarnai anak usia 5 sampai 9 tahun bertema: ' + (tema || 'hewan lucu') + '.',
      'Aturan:',
      '1. viewBox="0 0 800 1000", tanpa persegi latar, tanpa teks, tanpa gradasi, tanpa gambar raster, tanpa transform.',
      '2. Garis hitam tebal: stroke="#000" stroke-width="6" stroke-linejoin="round". Semua bentuk yang diwarnai memakai fill="#ffffff".',
      '3. Setiap bagian yang diwarnai adalah satu <path> tertutup sendiri dengan id bahasa Indonesia, misalnya ekor, sayap_kiri, sayap_kanan, badan, kepala, mata, telinga_kiri, awan, matahari, rumput.',
      '4. Urutkan dari belakang ke depan (bagian yang tertutup ditulis lebih dulu).',
      '5. Garis detail yang tidak diwarnai (kumis, senyum, alis) memakai fill="none".',
      '6. Tokoh utama besar di tengah, ditambah 2 sampai 4 hiasan latar terpisah (awan, matahari, bintang, rumput, gelembung).',
      '7. Bentuk sederhana dan besar supaya mudah diwarnai krayon, 10 sampai 25 bagian.',
      'Jawab hanya dengan kode SVG lengkap dari <svg sampai </svg>.'].join('\n');
  }

  // ---------- pratinjau gerak tanpa mencetak ----------
  const WARNA = ['#FFB86B', '#7DD3C0', '#FF8FA3', '#9DB7FF', '#FFE070', '#B794F6', '#8FD16A', '#FF9F7A', '#6FC3F0', '#F4A6D7'];
  function pratinjauGerak(kanvas, lembar) {
    const L = root.LembarHidup, s = 0.6, c = document.createElement('canvas'); c.width = Math.round(L.LW * s); c.height = Math.round(L.LH * s);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.scale(s, s);
    x.fillStyle = '#E6F3FF'; x.fillRect(L.BIDANG[0], L.BIDANG[1], L.BIDANG[2] - L.BIDANG[0], L.BIDANG[3] - L.BIDANG[1]);
    lembar.bagian.forEach((b, i) => { if (!b.garis) { x.fillStyle = WARNA[i % WARNA.length]; x.fill(new Path2D(b.d)); } });
    x.strokeStyle = '#2A2024'; x.lineWidth = 7; x.lineJoin = 'round'; x.lineCap = 'round'; lembar.bagian.forEach(b => x.stroke(new Path2D(b.d)));
    const siap = L.siapkan(c, lembar), ctx = kanvas.getContext('2d'), t0 = performance.now(); let hidup = true;
    (function jalan(now) { if (!hidup || !kanvas.isConnected) return; L.gambarAnimasi(ctx, siap, (now - t0) / 1000); requestAnimationFrame(jalan); })(t0);
    return () => { hidup = false; };
  }

  root.LembarTambah = { GERAK, GERAK_TOKOH, SUASANA, dariSvg, tebakSemua, porosTebak, kotakBagian, prompt, pratinjauGerak, keKubik };
})(window);
