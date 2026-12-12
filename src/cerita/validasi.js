/* Pabrik Cerita · pemeriksa jilid cerita (bisa jalan di peramban dan node).
   validasiJilid(j, opsi) → { galat: [..], peringatan: [..], ringkas: {...} } */
(function (root) {
  'use strict';
  const MESIN = ['cari', 'pancing', 'labirin', 'balon', 'pasangan', 'tangkap', 'bayangan', 'dengar'];
  const PENUTUR = ['narator', 'hero', 'pak_rt', 'pipit', 'dodo', 'tata', 'bu_sigap', 'mbah_kapan', 'pak_irit', 'bu_tagih'];
  const KAMERA = ['kiri', 'kanan', 'dekat', 'jauh', 'diam'];
  const EFEK = ['gelap', 'goyang', 'kilau', 'hujan', 'malam'];
  const JENIS_AKHIR = ['emas', 'perak', 'lucu'];
  const SYARAT = ['petualangan', 'akhir', 'akhir_semua', 'benda_semua'];
  const MAKS_TEKS = 160;
  const DASH = /[–—―]/;

  function validasiJilid(j, opsi) {
    opsi = opsi || {};
    const emoji = opsi.emoji ? new Set(opsi.emoji) : null;
    const galat = [], peringatan = [];
    const G = (w, m) => galat.push((w ? w + ': ' : '') + m), P = (w, m) => peringatan.push((w ? w + ': ' : '') + m);
    if (!j || typeof j !== 'object') return { galat: ['Isi bukan objek JSON.'], peringatan, ringkas: {} };
    ['id', 'judul', 'sinopsis'].forEach(k => { if (!j[k] || typeof j[k] !== 'string') G('jilid', 'kolom "' + k + '" wajib berupa teks.'); });
    if (!Number.isInteger(j.jilid) || j.jilid < 1) G('jilid', 'kolom "jilid" wajib angka 1, 2, 3, dan seterusnya.');
    if (j.id && !/^jld\d+$/.test(j.id)) G('jilid', 'id harus seperti jld1, jld2.');
    if (j.id && j.jilid && j.id !== 'jld' + j.jilid) G('jilid', 'id "' + j.id + '" tidak cocok dengan jilid ' + j.jilid + '.');
    const latar = j.latar || {}, benda = j.benda || {}, lencana = j.lencana || {};
    if (!Object.keys(latar).length) G('latar', 'belum ada latar.');
    const cekIkon = (w, ik) => {
      if (!ik || typeof ik !== 'string') return G(w, 'ikon kosong.');
      if (/^[a-z0-9_]+$/.test(ik)) { if (emoji && !emoji.has(ik)) P(w, 'ikon "' + ik + '" tidak ada di daftar gambar Taman Main, akan tampil kosong.'); }
    };
    const cekTeks = (w, t, maks) => {
      if (typeof t !== 'string' || !t.trim()) return G(w, 'teks kosong.');
      if (t.length > (maks || MAKS_TEKS)) G(w, 'teks terlalu panjang (' + t.length + ' huruf, maksimal ' + (maks || MAKS_TEKS) + ').');
      if (DASH.test(t)) G(w, 'ada tanda pisah panjang (— atau –). Ganti dengan koma atau titik.');
    };
    for (const [id, l] of Object.entries(latar)) {
      const w = 'latar ' + id;
      if (!/^[a-z0-9_]+$/.test(id)) G(w, 'id hanya boleh huruf kecil, angka, dan garis bawah.');
      if (!l.nama) G(w, 'nama kosong.');
      if (!Array.isArray(l.warna) || l.warna.length !== 3 || !l.warna.every(c => /^#[0-9a-fA-F]{6}$/.test(c))) G(w, 'warna harus 3 kode warna seperti #FFB86B.');
      if (!l.prompt || l.prompt.length < 30) P(w, 'prompt gambar terlalu pendek.');
      (l.hiasan || []).forEach(h => cekIkon(w + ' hiasan', h));
    }
    for (const [id, b] of Object.entries(benda)) { cekTeks('benda ' + id, b.nama, 40); cekIkon('benda ' + id, b.ikon); if (b.ket) cekTeks('benda ' + id, b.ket); }
    const semuaAkhir = new Map(), akhirPer = {};
    const petualangan = Array.isArray(j.petualangan) ? j.petualangan : [];
    if (!petualangan.length) G('jilid', 'belum ada petualangan.');
    if (petualangan.length && petualangan.length !== 3) P('jilid', 'disarankan 3 petualangan per jilid (sekarang ' + petualangan.length + ').');
    const idP = new Set(), idBab = new Set(), dapatSemua = new Set();
    let totalSimpul = 0, totalRintangan = 0;
    petualangan.forEach((p, pi) => {
      const wp = 'petualangan ' + (p.id || pi + 1);
      if (!p.id) G(wp, 'id kosong.'); else if (idP.has(p.id)) G(wp, 'id ganda.'); else idP.add(p.id);
      cekTeks(wp, p.judul, 40); if (p.ringkas) cekTeks(wp, p.ringkas); cekIkon(wp, p.ikon);
      const bab = Array.isArray(p.bab) ? p.bab : [];
      if (!bab.length) G(wp, 'belum ada bab.');
      if (bab.length && bab.length !== 3) P(wp, 'disarankan 3 bab (sekarang ' + bab.length + ').');
      bab.forEach((b, bi) => {
        const wb = 'bab ' + (b.id || (pi + 1) + '.' + (bi + 1));
        if (!b.id) G(wb, 'id kosong.'); else if (idBab.has(b.id)) G(wb, 'id bab ganda.'); else idBab.add(b.id);
        cekTeks(wb, b.judul, 40);
        const S = b.simpul || {}, ids = Object.keys(S);
        totalSimpul += ids.length;
        if (!S[b.mulai]) { G(wb, 'simpul mulai "' + b.mulai + '" tidak ada.'); return; }
        if (ids.length < 7) G(wb, 'terlalu pendek: ' + ids.length + ' simpul (minimal 7).');
        const ke = {};
        let akhirBab = 0;
        for (const [sid, s] of Object.entries(S)) {
          const ws = wb + ' simpul ' + sid;
          ke[sid] = [];
          if (!latar[s.latar]) G(ws, 'latar "' + s.latar + '" belum didaftarkan.');
          if (s.kamera && !KAMERA.includes(s.kamera)) G(ws, 'kamera harus salah satu: ' + KAMERA.join(', ') + '.');
          if (s.efek && !EFEK.includes(s.efek)) G(ws, 'efek harus salah satu: ' + EFEK.join(', ') + '.');
          (s.tokoh || []).forEach(t => { if (!PENUTUR.includes(t) || t === 'narator') G(ws, 'tokoh "' + t + '" tidak dikenal.'); });
          if ((s.tokoh || []).length > 4) P(ws, 'lebih dari 4 tokoh di layar akan sesak.');
          const dlg = Array.isArray(s.dialog) ? s.dialog : [];
          if (!dlg.length) G(ws, 'dialog kosong.');
          if (dlg.length > 4) G(ws, 'dialog lebih dari 4 baris. Pecah jadi dua simpul.');
          dlg.forEach((d, di) => {
            if (!Array.isArray(d) || d.length !== 2) return G(ws, 'baris dialog ' + (di + 1) + ' harus [penutur, teks].');
            if (!PENUTUR.includes(d[0])) G(ws, 'penutur "' + d[0] + '" tidak dikenal.');
            cekTeks(ws + ' dialog ' + (di + 1), d[1]);
            if (d[0] !== 'narator' && d[0] !== 'hero' && s.tokoh && !s.tokoh.includes(d[0])) P(ws, d[0] + ' berbicara tapi tidak ada di daftar tokoh.');
          });
          if (s.dapat) { if (!benda[s.dapat]) G(ws, 'benda "' + s.dapat + '" belum didaftarkan.'); else dapatSemua.add(s.dapat); }
          const jenis = ['pilihan', 'ke', 'rintangan', 'akhir'].filter(k => s[k] !== undefined);
          if (jenis.length !== 1) { G(ws, 'harus punya tepat satu dari: pilihan, ke, rintangan, akhir (sekarang ' + (jenis.join(', ') || 'tidak ada') + ').'); continue; }
          if (s.pilihan) {
            if (!Array.isArray(s.pilihan) || s.pilihan.length < 2 || s.pilihan.length > 3) G(ws, 'pilihan harus 2 atau 3.');
            let bebas = 0;
            (s.pilihan || []).forEach((o, oi) => {
              const wo = ws + ' pilihan ' + (oi + 1);
              cekTeks(wo, o.teks, 40); cekIkon(wo, o.ikon);
              if (!S[o.ke]) G(wo, 'menuju simpul "' + o.ke + '" yang tidak ada.'); else ke[sid].push(o.ke);
              if (o.perlu) { if (!benda[o.perlu]) G(wo, 'syarat benda "' + o.perlu + '" belum didaftarkan.'); } else bebas++;
            });
            if (s.pilihan.length && !bebas) G(ws, 'semua pilihan butuh benda. Harus ada minimal satu pilihan tanpa syarat.');
          } else if (s.ke !== undefined) {
            if (!S[s.ke]) G(ws, 'ke "' + s.ke + '" tidak ada.'); else ke[sid].push(s.ke);
          } else if (s.rintangan) {
            const r = s.rintangan; totalRintangan++;
            if (!MESIN.includes(r.mesin)) G(ws, 'mesin rintangan "' + r.mesin + '" tidak dikenal. Pilih: ' + MESIN.join(', ') + '.');
            cekTeks(ws + ' rintangan', r.soal, 60);
            const item = r.item || [];
            if (['pancing', 'balon', 'pasangan', 'tangkap', 'bayangan', 'dengar'].includes(r.mesin) && item.length < 3) G(ws, 'rintangan ' + r.mesin + ' butuh minimal 3 item.');
            if (r.mesin === 'pasangan' && item.length < 3) G(ws, 'pasangan butuh minimal 3 item.');
            item.forEach(i => cekIkon(ws + ' item', i));
            const o = r.opsi || {};
            (o.objek || []).forEach(i => cekIkon(ws + ' objek', i));
            if (o.tujuan) cekIkon(ws + ' tujuan', o.tujuan);
            if (!S[r.ke]) G(ws, 'rintangan menuju "' + r.ke + '" yang tidak ada.'); else ke[sid].push(r.ke);
          } else if (s.akhir) {
            const a = s.akhir; akhirBab++;
            if (!a.id) G(ws, 'akhir tanpa id.');
            else if (semuaAkhir.has(a.id)) G(ws, 'id akhir "' + a.id + '" sudah dipakai di ' + semuaAkhir.get(a.id) + '.');
            else semuaAkhir.set(a.id, b.id);
            cekTeks(ws + ' akhir', a.judul, 40); cekTeks(ws + ' akhir', a.pesan); cekIkon(ws + ' akhir', a.ikon);
            if (!JENIS_AKHIR.includes(a.jenis)) G(ws, 'jenis akhir harus emas, perak, atau lucu.');
            (akhirPer[b.id] = akhirPer[b.id] || []).push(a.id);
          }
        }
        if (akhirBab < 2) G(wb, 'akhir cerita hanya ' + akhirBab + ' (minimal 2).');
        // terjangkau dari mulai
        const capai = new Set([b.mulai]), antre = [b.mulai];
        while (antre.length) { const x = antre.shift(); (ke[x] || []).forEach(y => { if (!capai.has(y)) { capai.add(y); antre.push(y); } }); }
        ids.filter(x => !capai.has(x)).forEach(x => G(wb, 'simpul "' + x + '" tidak bisa dicapai dari awal.'));
        // setiap simpul bisa mencapai akhir (tidak ada jalan buntu atau putaran tanpa jalan keluar)
        const balik = {}; ids.forEach(x => (ke[x] || []).forEach(y => (balik[y] = balik[y] || []).push(x)));
        const keAkhir = new Set(ids.filter(x => S[x].akhir)), q = [...keAkhir];
        while (q.length) { const x = q.shift(); (balik[x] || []).forEach(y => { if (!keAkhir.has(y)) { keAkhir.add(y); q.push(y); } }); }
        ids.filter(x => !keAkhir.has(x) && capai.has(x)).forEach(x => G(wb, 'simpul "' + x + '" buntu: tidak ada jalan menuju akhir cerita.'));
        // jalur terpendek ke akhir mana pun
        const jarak = { [b.mulai]: 1 }, q2 = [b.mulai];
        let terpendek = Infinity;
        while (q2.length) { const x = q2.shift(); if (S[x].akhir) { terpendek = Math.min(terpendek, jarak[x]); continue; } (ke[x] || []).forEach(y => { if (!(y in jarak)) { jarak[y] = jarak[x] + 1; q2.push(y); } }); }
        if (terpendek < 4) G(wb, 'ada jalur yang terlalu cepat selesai (' + terpendek + ' simpul, minimal 4).');
        // setiap akhir terjangkau tanpa benda dari bab lain? cukup peringatan bila semua jalur ke akhir butuh benda
        ids.filter(x => S[x].akhir && capai.has(x)).forEach(x => {
          const bebas = new Set([b.mulai]), q3 = [b.mulai];
          while (q3.length) { const y = q3.shift(); const s = S[y];
            const lanjut = s.pilihan ? s.pilihan.filter(o => !o.perlu).map(o => o.ke) : (ke[y] || []);
            lanjut.forEach(z => { if (S[z] && !bebas.has(z)) { bebas.add(z); q3.push(z); } }); }
          if (!bebas.has(x)) P(wb, 'akhir "' + S[x].akhir.id + '" hanya bisa dicapai dengan benda tertentu.');
        });
        if (!ids.some(x => S[x].pilihan)) G(wb, 'tidak ada pilihan sama sekali. Cerita harus interaktif.');
      });
    });
    // syarat benda di bab: benda harus bisa didapat di bab ini atau bab sebelumnya
    const urutanBab = []; petualangan.forEach(p => (p.bab || []).forEach(b => urutanBab.push(b)));
    const sudah = new Set();
    urutanBab.forEach(b => {
      const S = b.simpul || {};
      Object.entries(S).forEach(([sid, s]) => (s.pilihan || []).forEach(o => {
        if (o.perlu && !sudah.has(o.perlu) && !Object.values(S).some(x => x.dapat === o.perlu)) P('bab ' + b.id + ' simpul ' + sid, 'benda "' + o.perlu + '" belum bisa didapat sebelum bab ini.');
      }));
      Object.values(S).forEach(s => { if (s.dapat) sudah.add(s.dapat); });
    });
    Object.keys(benda).filter(k => !dapatSemua.has(k)).forEach(k => P('benda ' + k, 'tidak pernah didapat di cerita mana pun.'));
    for (const [id, l] of Object.entries(lencana)) {
      const w = 'lencana ' + id;
      cekTeks(w, l.nama, 40); cekIkon(w, l.ikon); if (l.ket) cekTeks(w, l.ket);
      const sy = l.syarat || {};
      if (!SYARAT.includes(sy.jenis)) G(w, 'syarat harus salah satu: ' + SYARAT.join(', ') + '.');
      if (sy.jenis === 'petualangan' && !idP.has(sy.id)) G(w, 'petualangan "' + sy.id + '" tidak ada.');
      if (sy.jenis === 'akhir' && !semuaAkhir.has(sy.id)) G(w, 'akhir "' + sy.id + '" tidak ada.');
    }
    if (DASH.test(j.judul || '') || DASH.test(j.sinopsis || '')) G('jilid', 'judul atau sinopsis memakai tanda pisah panjang.');
    return { galat, peringatan, ringkas: { petualangan: petualangan.length, bab: idBab.size, simpul: totalSimpul, akhir: semuaAkhir.size, rintangan: totalRintangan, benda: Object.keys(benda).length, lencana: Object.keys(lencana).length, latar: Object.keys(latar).length, akhirPer } };
  }
  const API = { validasiJilid, MESIN, PENUTUR, KAMERA, EFEK };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.ValidasiCerita = API;
})(typeof window !== 'undefined' ? window : globalThis);
