/* Pabrik Main · dapur Taman Main: editor tema, kode & rilis, kartu akses, sampul, suara, Pak RT, pratinjau */
(function () {
  'use strict';
  const ASET = 'https://raw.githubusercontent.com/littlefindsbylia/taman-main/main/';
  const MESIN = {
    pasangan: 'Cari Pasangan', bayangan: 'Tebak Bayangan', siapa: 'Siapa Aku?', dengar: 'Dengar & Tunjuk', kelompok: 'Kelompokkan',
    puzzle: 'Puzzle', hitung: 'Hitung & Pilih', layangan: 'Layangan Angka', tangkap: 'Tangkap!', balon: 'Letus Balon', warung: 'Warung Kecil'
  };
  const MESIN2 = { labirin: 'Labirin Pak RT', cari: 'Cari Pak RT', pancing: 'Kolam Pancing', gelembung: 'Gelembung & Kembang Api', pola: 'Pola & Urutan', susunkata: 'Susun Kata', musik: 'Musik Kos', tempel: 'Tempel Stiker',
    mewarnai: 'Mewarnai', dandani: 'Dandani Pak RT', rawat: 'Rawat Pak RT', dapur: 'Dapur Bu Sigap', dapurbebas: 'Dapur Bebas', mandikan: 'Mandikan Hewan', jejak: 'Jejak Huruf & Angka', jam: 'Jam Pak RT', berpakaian: 'Berpakaian' };
  const $ = (s, r) => (r || document).querySelector(s);
  function el(tag, atr, isi) {
    const e = document.createElement(tag);
    for (const k in (atr || {})) {
      const v = atr[k]; if (v == null || v === false) continue;
      if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k === 'teks') e.textContent = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
    }
    [].concat(isi == null ? [] : isi).forEach(c => { if (c != null && c !== false) e.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c))); });
    return e;
  }
  const unduh = (blob, nama) => { const a = el('a', { href: URL.createObjectURL(blob), download: nama }); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); };
  const tgl = () => new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const salin = o => JSON.parse(JSON.stringify(o));

  // ---------- sumber (tersimpan di peramban ini) ----------
  let S;
  function muatSumber() {
    try { S = JSON.parse(localStorage.getItem('pm_sumber') || 'null'); } catch (e) { S = null; }
    if (!S) S = salin(window.TM_SUMBER);
    S.emojiBaru = S.emojiBaru || {};
    S.asetBaru = S.asetBaru || {};
    S.versiSemua = S.versiSemua || [1];
    S.versiInduk = S.versiInduk || [1];
    S.versiDunia = S.versiDunia || { 2: [1], 3: [1] };
    // tema/permainan baru dari pembaruan dasbor ikut masuk tanpa menghapus perubahan Anda
    window.TM_SUMBER.tema.forEach(t => { if (!S.tema.some(x => x.id === t.id)) S.tema.push(salin(t)); });
    S.dunia = S.dunia || salin(window.TM_SUMBER.dunia || {});
    S.tautan = S.tautan || {}; if (S.tautan.induk == null) S.tautan.induk = '';
    S.tema.forEach(t => { if (!t.gratis && !t.versiKode) t.versiKode = [1]; });
    S.modeJual = S.modeJual || 'gerbang';
    S.harga = Object.assign({ SEMUA: 39000, DUNIA2: 39000, DUNIA3: 39000, INDUK: 99000 }, S.harga || {});
    S.bundling = S.bundling || [];
    S.hadiah = S.hadiah || [
      { id: 'warung', nama: 'Juragan Warung', ikon: 'toko', sumber: 'Warung Pak RT' },
      { id: 'paspor', nama: 'Penjelajah Nusantara', ikon: 'pesawat', sumber: 'Paspor Keliling Nusantara' },
      { id: 'detektif', nama: 'Lencana Detektif', ikon: 'kacamata', sumber: 'Misi Rahasia Pak RT Detektif' },
      { id: 'kebun', nama: 'Penjelajah Kebun', ikon: 'tanaman', sumber: 'Jurnal Penjelajah Kebun' },
      { id: 'koki', nama: 'Koki Cilik', ikon: 'koki', sumber: 'Dapur Kecil Bu Sigap' },
      { id: 'rumahkertas', nama: 'Arsitek Cilik', ikon: 'rumah', sumber: 'Rumah Kertas Pak RT' },
      { id: 'komik', nama: 'Komikus Cilik', ikon: 'palet', sumber: 'Bikin Komikmu Sendiri' },
      { id: 'surat', nama: 'Sahabat Pak RT', ikon: 'hadiah', sumber: 'Kotak Surat Pak RT' },
      { id: 'latihan', nama: 'Juara Latihan', ikon: 'piala', sumber: 'Paket Latihan Besar' }
    ];
    if (!S.hadiah.some(h => h.id === 'kado')) S.hadiah.push({ id: 'kado', nama: 'Penerima Kado Pak RT', ikon: 'hadiah', sumber: 'Kotak Kado Pak RT' });
  }
  function simpan() {
    try { localStorage.setItem('pm_sumber', JSON.stringify(S)); }
    catch (e) { alert('Penyimpanan peramban penuh. Ekspor cadangan sumber, lalu hapus beberapa emoji baru.'); }
  }

  // ---------- gambar (sama dengan Taman Main) ----------
  const WARNA = { merah: '#EF4444', kuning: '#FACC15', hijau: '#22C55E', biru: '#3B82F6', ungu: '#A855F7', oranye: '#F97316' };
  const WA = ['#EF4444', '#F97316', '#EAB308', '#22C55E', '#14B8A6', '#3B82F6', '#8B5CF6', '#EC4899', '#F43F5E', '#0EA5E9'];
  function genSvg(gen) {
    const [j, a, b] = gen.split(':'); let isi = '';
    const f = w => `fill="${w}" stroke="rgba(0,0,0,.22)" stroke-width="5" stroke-linejoin="round"`;
    if (j === 'bentuk') {
      const w = WARNA[b] || b;
      isi = ({ lingkaran: `<circle cx="100" cy="100" r="78" ${f(w)}/>`, persegi: `<rect x="28" y="28" width="144" height="144" rx="14" ${f(w)}/>`,
        segitiga: `<path d="M100 22 L180 168 L20 168 Z" ${f(w)}/>`, bintang: `<path d="M100 18 L122 74 L182 76 L134 112 L152 172 L100 136 L48 172 L66 112 L18 76 L78 74 Z" ${f(w)}/>`,
        hati: `<path d="M100 172 C40 128 16 96 22 66 C28 34 70 26 100 58 C130 26 172 34 178 66 C184 96 160 128 100 172 Z" ${f(w)}/>`,
        persegi_panjang: `<rect x="14" y="56" width="172" height="92" rx="12" ${f(w)}/>`, oval: `<ellipse cx="100" cy="100" rx="86" ry="58" ${f(w)}/>`,
        belah_ketupat: `<path d="M100 16 L176 100 L100 184 L24 100 Z" ${f(w)}/>`, segi_lima: `<path d="M100 20 L180 80 L150 172 L50 172 L20 80 Z" ${f(w)}/>`,
        bulan_sabit: `<path d="M128 20 A82 82 0 1 0 128 180 A64 64 0 1 1 128 20 Z" ${f(w)}/>` })[a] || '';
    } else if (j === 'angka') isi = `<text x="100" y="150" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="${+a >= 10 ? 110 : 140}" fill="${WA[(+a - 1) % 10]}" stroke="#fff" stroke-width="10" paint-order="stroke">${a}</text>`;
    else if (j === 'titik') { for (let k = 0; k < +a; k++) isi += `<circle cx="${40 + (k % 4) * 40}" cy="${60 + Math.floor(k / 4) * 40}" r="15" fill="${WA[(+a - 1) % 10]}"/>`; }
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${isi}</svg>`);
  }
  function srcItem(it) {
    if (it.gen) return genSvg(it.gen);
    if (!it.img) return '';
    if (S.emojiBaru[it.img]) return S.emojiBaru[it.img].data;
    return ASET + (it.img.includes('/') ? it.img : 'aset/emoji/' + it.img + '.webp');
  }
  const srcIkon = t => t.ikon.includes('/') ? ASET + t.ikon : (S.emojiBaru[t.ikon] ? S.emojiBaru[t.ikon].data : ASET + 'aset/emoji/' + t.ikon + '.webp');
  function muatGambar(src) {
    return new Promise(res => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  }

  // ---------- kripto (kunci tema & kode) ----------
  const enc = new TextEncoder();
  const b64 = u8 => { let s = ''; new Uint8Array(u8).forEach(b => s += String.fromCharCode(b)); return btoa(s); };
  const ABJAD = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const normal = k => String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  async function hmac(master, pesan) {
    const k = await crypto.subtle.importKey('raw', enc.encode(master), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(pesan)));
  }
  const kunciTema = (m, id) => hmac(m, 'tema|' + id);
  async function kode(m, prefix, id, versi) {
    const h = await hmac(m, 'kode|' + id + '|' + versi); let s = '';
    for (let i = 0; i < 6; i++) s += ABJAD[h[i] % 32];
    return prefix + '-' + s;
  }
  const kodeSemua = (m, v) => kode(m, 'SEMUA', 'SEMUA', v);
  const kodeDunia = (m, n, v) => kode(m, ((S.dunia[n] && S.dunia[n].prefix) || 'DUNIA' + n).toUpperCase(), 'DUNIA' + n, v);
  const kodeInduk = (m, v) => kode(m, 'INDUK', 'INDUK', v);
  const kodeTema = (m, t, v) => kode(m, (t.prefix || t.id).toUpperCase(), t.id, v);
  const duniaDari = t => t.dunia || 1;
  const NAMA_DUNIA = n => n === 1 ? 'Taman Main' : (S.dunia[n] && S.dunia[n].nama) || 'Gerbang ' + n;
  async function uji(m) { const h = await hmac(m, 'uji'); return [...h.slice(0, 5)].map(b => b.toString(16).padStart(2, '0')).join(''); }
  async function bungkus(kodeTeks, kunciRaw) {
    const garam = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const bahan = await crypto.subtle.importKey('raw', enc.encode(normal(kodeTeks)), 'PBKDF2', false, ['deriveKey']);
    const kek = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: garam, iterations: 60000, hash: 'SHA-256' }, bahan, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
    const d = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, kek, kunciRaw);
    return { s: b64(garam), i: b64(iv), d: b64(d) };
  }
  async function enkrip(objek, kunciRaw) {
    const k = await crypto.subtle.importKey('raw', kunciRaw, 'AES-GCM', false, ['encrypt']);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const d = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(objek)));
    return { i: b64(iv), d: b64(d) };
  }
  // kata sandi utama hanya diingat selama tab ini terbuka
  let MASTER = '';
  async function mintaSandi(wadah, lanjut) {
    if (MASTER) return lanjut();
    const inp = el('input', { type: 'password', placeholder: 'kata sandi utama', autocomplete: 'off', style: 'min-width:240px' });
    const ps = el('div', { class: 'pesan' });
    const ok = async () => {
      const v = inp.value; if (v.length < 8) { ps.className = 'pesan galat'; ps.textContent = 'Minimal 8 karakter.'; return; }
      const u = await uji(v);
      if (S.uji && S.uji !== u) { ps.className = 'pesan galat'; ps.textContent = 'Kata sandi berbeda dengan yang dipakai di rilis sebelumnya. Kode pembeli lama tidak akan cocok. Periksa lagi.'; return; }
      MASTER = v; lanjut();
    };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
    wadah.appendChild(el('div', { class: 'kartu' }, [
      el('h2', { teks: '🔑 Kata sandi utama' }),
      el('p', { class: 'ket', html: 'Semua kode akses dan kunci tema dihitung dari kata sandi ini. <b>Tidak disimpan di mana pun</b> (tidak di repo, tidak di peramban). Pakai kata sandi yang sama setiap kali, dan catat di tempat aman. Kalau hilang, kode pembeli lama tidak bisa dibuat ulang.' + (S.uji ? '' : '<br><b>Rilis pertama:</b> buat kata sandi baru, minimal 8 karakter.') }),
      el('div', { class: 'baris' }, [inp, el('button', { class: 'b', teks: 'Lanjut', onclick: ok })]), ps
    ]));
    setTimeout(() => inp.focus(), 50);
  }

  // ---------- navigasi ----------
  const TAB = [['tema', '🎨 Tema'], ['rilis', '🔐 Kode & Rilis'], ['kartu', '🪪 Kartu Akses'], ['sampul', '🖼️ Sampul Produk'], ['suara', '🎙️ Suara AI Studio'], ['pakrt', '🐱 Pak RT & Aset'], ['promosi', '📣 Promosi'], ['pratinjau', '📱 Pratinjau & Rekam'], ['cadangan', '💾 Cadangan']];
  let tab = 'tema', temaPilih = null;
  function gambarNav() {
    const n = $('#nav'); n.innerHTML = '';
    TAB.forEach(([id, nama]) => n.appendChild(el('button', { class: tab === id ? 'aktif' : '', teks: nama, onclick: () => { tab = id; tampil(); } })));
  }
  function tampil() {
    gambarNav();
    const w = $('#isi'); w.innerHTML = '';
    ({ promosi: w2 => window.PM_promosi ? window.PM_promosi(w2) : w2.appendChild(el('p', { teks: 'Modul promosi belum termuat.' })), tema: tabTema, rilis: tabRilis, kartu: tabKartu, sampul: tabSampul, suara: tabSuara, pakrt: tabPakrt, pratinjau: tabPratinjau, cadangan: tabCadangan })[tab](w);
  }
  const temaById = id => S.tema.find(t => t.id === id);

  // ---------- TAB: Tema ----------
  function tabTema(w) {
    if (temaPilih !== '__gerbang' && (!temaPilih || !temaById(temaPilih))) temaPilih = S.tema[0].id;
    const t = temaById(temaPilih);
    const kiri = el('div', { class: 'daftar-tema' });
    [1, 2, 3].forEach(n => {
      const isi = S.tema.filter(x => duniaDari(x) === n); if (!isi.length) return;
      kiri.appendChild(el('div', { class: 'ket', style: 'margin:8px 0 4px;font-weight:700', teks: (n === 1 ? '🌳 ' : n === 2 ? '🏕️ ' : '🏠 ') + NAMA_DUNIA(n) }));
      isi.forEach(x => kiri.appendChild(el('button', { class: x.id === temaPilih ? 'aktif' : '', onclick: () => { temaPilih = x.id; tampil(); } },
        [el('img', { src: srcIkon(x) }), el('span', { teks: x.nama }), el('span', { class: 'lencana', teks: x.gratis ? 'gratis' : x.rak === 'ktt' ? 'KTT' : '' })])));
    });
    kiri.appendChild(el('button', { teks: '⚙️ Pengaturan gerbang', onclick: () => { temaPilih = '__gerbang'; tampil(); } }));
    if (temaPilih === '__gerbang') { w.appendChild(el('div', { class: 'dua' }, [kiri, pengaturanGerbang()])); return; }
    kiri.appendChild(el('button', { teks: '＋ Tema baru (salin tema ini)', onclick: () => {
      const id = prompt('ID tema baru (huruf kecil, tanpa spasi), mis. "ramadan":'); if (!id || temaById(id) || !/^[a-z0-9_]+$/.test(id)) return;
      const b = salin(t); b.id = id; b.nama = 'Tema baru'; b.gratis = false; b.prefix = id.toUpperCase().slice(0, 6); b.versiKode = [1]; b.beli = ''; b.cetak = '';
      S.tema.push(b); simpan(); temaPilih = id; tampil();
    } }));
    const f = (lbl, kunci, atr) => el('label', {}, [lbl, el('input', Object.assign({ value: t[kunci] == null ? '' : t[kunci], onchange: e => { t[kunci] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; simpan(); if (kunci === 'nama' || kunci === 'ikon') tampil(); } }, atr || {}))]);
    const warna = i => el('label', {}, ['Warna ' + (i + 1), el('input', { type: 'color', value: t.warna[i], onchange: e => { t.warna[i] = e.target.value; simpan(); } })]);
    const kanan = el('div');
    kanan.appendChild(el('div', { class: 'kartu' }, [
      el('h2', { teks: t.nama }),
      f('Nama tema', 'nama'), f('Ikon (id emoji atau path aset)', 'ikon', { list: 'daftarEmoji' }),
      el('label', {}, ['Rak', (() => { const s = el('select', { onchange: e => { t.rak = e.target.value; simpan(); } }, duniaDari(t) === 1 ? [el('option', { value: 'umum', teks: 'Rak Umum' }), el('option', { value: 'ktt', teks: 'Seri Kos Tanggal Tua' })] : [el('option', { value: 'belajar', teks: 'Main sambil belajar' }), el('option', { value: 'bebas', teks: 'Bermain bebas' })]); s.value = t.rak || (duniaDari(t) === 1 ? 'umum' : 'belajar'); return s; })()]),
      warna(0), warna(1),
      el('label', { class: 'cek' }, [el('input', { type: 'checkbox', checked: !!t.gratis, onchange: e => { t.gratis = e.target.checked; if (!t.gratis && !t.versiKode) t.versiKode = [1]; simpan(); tampil(); } }), 'Gratis']),
      t.gratis ? null : f('Awalan kode', 'prefix', { style: 'width:100px;text-transform:uppercase' }),
      el('br'),
      f('Tautan beli (produk lynk)', 'beli', { style: 'width:320px', placeholder: 'https://lynk.id/kap29/...' }),
      f('Tautan lembar cetak (opsional)', 'cetak', { style: 'width:320px', placeholder: 'https://lynk.id/kap29/...' }),
      duniaDari(t) > 1 ? el('p', { class: 'ket', teks: 'Permainan ' + (MESIN2[t.mesin] || t.mesin) + ' di ' + NAMA_DUNIA(duniaDari(t)) + '. Isi permainan (resep, kegiatan, gambar, dll.) diatur di bagian Opsi.' }) : null,
      duniaDari(t) > 1 ? null : el('h3', { teks: 'Permainan aktif' }),
      duniaDari(t) > 1 ? null : el('div', {}, Object.keys(MESIN).map(id => el('label', { class: 'cek' }, [el('input', { type: 'checkbox', checked: t.permainan.includes(id), onchange: e => {
        if (e.target.checked) t.permainan.push(id); else t.permainan = t.permainan.filter(x => x !== id); simpan(); } }), MESIN[id]]))),
      duniaDari(t) > 1 ? null : el('p', { class: 'ket', teks: 'Hitung, Layangan & Letus Balon urut cocok untuk tema angka. Warung butuh benda yang punya harga. Kelompokkan, Tangkap & Balon (tingkat Sedang) butuh pengelompokan.' })
    ]));
    // butir
    const tb = el('tbody');
    const KOL = [['gambar', ''], ['id', 'ID'], ['nama', 'Nama (diucapkan)'], ['img', 'Gambar (emoji/aset)'], ['petunjuk', 'Petunjuk "Siapa Aku?"'], ['kel', 'Kelompok (kunci=nilai)'], ['grup', 'Grup'], ['harga', 'Harga'], ['x', '']];
    const kelTeks = k => k ? Object.entries(k).map(([a, b]) => a + '=' + b).join(', ') : '';
    const kelDari = s => { const o = {}; s.split(',').map(x => x.trim()).filter(Boolean).forEach(p => { const [a, b] = p.split('=').map(z => z.trim()); if (a && b) o[a] = b; }); return Object.keys(o).length ? o : undefined; };
    t.item.forEach((it, i) => {
      const inp = (k, val, set, lebar) => el('input', { value: val == null ? '' : val, style: lebar ? 'min-width:' + lebar + 'px' : '', list: k === 'img' ? 'daftarEmoji' : null, onchange: e => { set(e.target.value); simpan(); if (k === 'img') tampil(); } });
      tb.appendChild(el('tr', {}, [
        el('td', {}, el('img', { src: srcItem(it), loading: 'lazy' })),
        el('td', {}, inp('id', it.id, v => it.id = v, 80)),
        el('td', {}, inp('nama', it.nama, v => it.nama = v, 110)),
        el('td', {}, it.gen ? el('span', { class: 'ket', teks: it.gen }) : inp('img', it.img, v => it.img = v, 110)),
        el('td', {}, inp('petunjuk', it.petunjuk, v => it.petunjuk = v || undefined, 220)),
        el('td', {}, inp('kel', kelTeks(it.kel), v => it.kel = kelDari(v), 130)),
        el('td', {}, inp('grup', it.grup, v => it.grup = v || undefined, 60)),
        el('td', {}, inp('harga', it.harga, v => it.harga = v ? +v : undefined, 60)),
        el('td', {}, el('button', { class: 'b2', teks: '✕', title: 'Hapus', onclick: () => { t.item.splice(i, 1); simpan(); tampil(); } }))
      ]));
    });
    kanan.appendChild(el('div', { class: 'kartu' }, [
      el('h2', { teks: 'Isi tema (' + t.item.length + ' benda)' }),
      el('p', { class: 'ket', teks: 'Nama ditulis huruf kecil, persis seperti diucapkan. Gambar memakai ID emoji (lihat daftar saat mengetik) atau path aset seperti aset/warga/dodo.webp. Kolom Kelompok contohnya: habitat=darat.' }),
      el('div', { style: 'overflow:auto' }, el('table', {}, [el('thead', {}, el('tr', {}, KOL.map(k => el('th', { teks: k[1] })))), tb])),
      el('div', { class: 'baris', style: 'margin-top:8px' }, [el('button', { class: 'b2', teks: '＋ Tambah benda', onclick: () => { t.item.push({ id: 'baru' + (t.item.length + 1), nama: '', img: '' }); simpan(); tampil(); } })])
    ]));
    // emoji baru
    const nm = el('input', { placeholder: 'nama Fluent, mis. Hedgehog', style: 'min-width:200px' }), idb = el('input', { placeholder: 'id, mis. landak', style: 'width:120px' });
    const kulit = el('label', { class: 'cek' }, [el('input', { type: 'checkbox' }), 'orang (kulit sawo matang)']);
    const ps = el('div', { class: 'pesan' });
    kanan.appendChild(el('div', { class: 'kartu' }, [
      el('h2', { teks: '➕ Ambil emoji baru' }),
      el('p', { class: 'ket', html: 'Cari namanya di <a href="https://github.com/microsoft/fluentui-emoji/tree/main/assets" target="_blank">daftar Fluent Emoji</a> (nama folder, mis. "Hedgehog"). Emoji baru ikut masuk ZIP rilis.' }),
      el('div', { class: 'baris' }, [nm, idb, kulit, el('button', { class: 'b', teks: 'Ambil', onclick: async () => {
        const nama = nm.value.trim(), id = idb.value.trim(); if (!nama || !/^[a-z0-9_]+$/.test(id)) { ps.textContent = 'Isi nama dan id (huruf kecil).'; return; }
        const f = nama.toLowerCase().replace(/ /g, '_'), orang = kulit.querySelector('input').checked;
        const url = 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/' + encodeURIComponent(nama) + (orang ? '/Medium/3D/' + f + '_3d_medium.png' : '/3D/' + f + '_3d.png');
        ps.textContent = 'Mengambil…';
        const img = await muatGambar(url);
        if (!img) { ps.className = 'pesan galat'; ps.textContent = 'Tidak ketemu. Periksa ejaan nama folder.'; return; }
        const c = el('canvas'); c.width = c.height = 192; c.getContext('2d').drawImage(img, 0, 0, 192, 192);
        S.emojiBaru[id] = { nama, data: c.toDataURL('image/webp', .88) }; simpan();
        ps.className = 'pesan ok'; ps.textContent = 'Tersimpan sebagai "' + id + '". Pakai di kolom Gambar.'; tampil();
      } })]), ps,
      Object.keys(S.emojiBaru).length ? el('div', {}, Object.entries(S.emojiBaru).map(([id, e]) => el('span', { class: 'seg' }, [el('img', { src: e.data, style: 'width:22px' }), id]))) : null
    ]));
    // lanjutan
    const ta = (judul, kunci, ket) => {
      const a = el('textarea', { rows: 8 }); a.value = JSON.stringify(t[kunci] || (kunci === 'opsi' ? {} : []), null, 1);
      const p = el('div', { class: 'pesan' });
      return el('div', {}, [el('h3', { teks: judul }), el('p', { class: 'ket', teks: ket }), a,
        el('button', { class: 'b2', teks: 'Simpan ' + judul.toLowerCase(), onclick: () => { try { t[kunci] = JSON.parse(a.value); simpan(); p.className = 'pesan ok'; p.textContent = 'Tersimpan.'; } catch (e) { p.className = 'pesan galat'; p.textContent = 'Format JSON salah: ' + e.message; } } }), p]);
    };
    kanan.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '⚙️ Lanjutan' }),
      ta('Pengelompokan', 'kelompok', 'Dipakai Kelompokkan, Tangkap, dan Letus Balon. Setiap kategori punya id, nama, dan ikon (id emoji) atau warna.'),
      ta('Opsi', 'opsi', 'grup: benda mana yang dipakai tiap permainan · balon: "urut" untuk angka · hitungObjek: daftar emoji untuk Hitung · awalan: kata sebelum nama ("angka ").'),
      el('h3', { teks: 'Hapus tema' }),
      el('button', { class: 'bahaya', teks: 'Hapus tema ' + t.nama, onclick: () => { if (confirm('Hapus tema ' + t.nama + ' dari sumber? (Tidak menghapus di Taman Main sampai rilis berikutnya)')) { S.tema = S.tema.filter(x => x !== t); simpan(); temaPilih = null; tampil(); } } })
    ]));
    w.appendChild(el('div', { class: 'dua' }, [kiri, kanan]));
    w.appendChild(daftarEmoji());
  }
  function pengaturanGerbang() {
    const kanan = el('div');
    [2, 3].forEach(n => {
      const d = S.dunia[n] = S.dunia[n] || { nama: 'Gerbang ' + n, warna: ['#4CA4A5', '#8FD3D4'], ikon: 'pintu', prefix: 'GERBANG' + n, beli: '' };
      const f = (lbl, k, atr) => el('label', {}, [lbl, el('input', Object.assign({ value: d[k] || '', onchange: e => { d[k] = e.target.value; simpan(); } }, atr || {}))]);
      kanan.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: (n === 2 ? '🏕️ ' : '🏠 ') + 'Gerbang ' + n }),
        f('Nama', 'nama'), f('Keterangan', 'ket', { style: 'width:280px' }), f('Ikon pintu', 'ikon', { list: 'daftarEmoji' }),
        el('label', {}, ['Warna 1', el('input', { type: 'color', value: d.warna[0], onchange: e => { d.warna[0] = e.target.value; simpan(); } })]),
        el('label', {}, ['Warna 2', el('input', { type: 'color', value: d.warna[1], onchange: e => { d.warna[1] = e.target.value; simpan(); } })]),
        f('Awalan kode akses gerbang', 'prefix', { style: 'width:120px;text-transform:uppercase' }),
        f('Tautan beli akses gerbang (lynk)', 'beli', { style: 'width:320px', placeholder: 'https://lynk.id/kap29/...' })]));
    });
    kanan.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '🗝️ Kunci Induk & Akses Semua' }),
      el('label', {}, ['Tautan beli Kunci Induk (lynk)', el('input', { value: S.tautan.induk || '', style: 'width:320px', onchange: e => { S.tautan.induk = e.target.value; simpan(); } })]),
      el('label', {}, ['Tautan beli Akses Taman Main · Gerbang 1 (lynk)', el('input', { value: S.tautan.semua || '', style: 'width:320px', onchange: e => { S.tautan.semua = e.target.value; simpan(); } })]),
      el('p', { class: 'ket', teks: 'Tautan kosong diarahkan ke halaman utama lynk. Setelah mengubah, bangun rilis lagi.' })]));
    kanan.appendChild(daftarEmoji());
    return kanan;
  }
  let cacheDaftar = null;
  function daftarEmoji() {
    const dl = el('datalist', { id: 'daftarEmoji' });
    const isi = ids => ids.forEach(id => dl.appendChild(el('option', { value: id })));
    isi(Object.keys(S.emojiBaru));
    if (cacheDaftar) isi(cacheDaftar);
    else fetch(ASET + 'aset/emoji/daftar.json').then(r => r.json()).then(d => { cacheDaftar = Object.keys(d); isi(cacheDaftar); }).catch(() => {});
    return dl;
  }

  // ---------- TAB: Kode & Rilis ----------
  // paket akses gabungan: Akses Semua (Gerbang 1), akses tiap gerbang, Kunci Induk
  function paketAkses() {
    S.versiDunia[2] = S.versiDunia[2] || [1]; S.versiDunia[3] = S.versiDunia[3] || [1];
    return [
      { id: 'SEMUA', ikon: '🌳', nama: 'Akses Taman Main', ket: 'semua tema Gerbang 1, termasuk tema baru di dalamnya', versi: S.versiSemua, kode: v => kodeSemua(MASTER, v), cakup: t => duniaDari(t) === 1 },
      { id: 'DUNIA2', ikon: '🏕️', nama: 'Akses ' + NAMA_DUNIA(2), ket: 'semua permainan Gerbang 2', versi: S.versiDunia[2], kode: v => kodeDunia(MASTER, 2, v), cakup: t => duniaDari(t) === 2 },
      { id: 'DUNIA3', ikon: '🏠', nama: 'Akses ' + NAMA_DUNIA(3), ket: 'semua permainan Gerbang 3', versi: S.versiDunia[3], kode: v => kodeDunia(MASTER, 3, v), cakup: t => duniaDari(t) === 3 },
      { id: 'INDUK', ikon: '🗝️', nama: 'Kunci Induk', ket: 'ketiga gerbang sekaligus', versi: S.versiInduk, kode: v => kodeInduk(MASTER, v), cakup: () => true }
    ];
  }
  function tabRilis(w) {
    mintaSandi(w, async () => {
      w.innerHTML = '';
      const tb = el('tbody');
      const barisKode = async (ikon, nama, ket, versi, buatKode, gaya) => {
        const v = versi[versi.length - 1], kini = await buatKode(v), lama = [];
        for (const x of versi.slice(0, -1)) lama.push(await buatKode(x));
        tb.appendChild(el('tr', { style: gaya || '' }, [el('td', {}, typeof ikon === 'string' && ikon.length < 4 ? ikon : el('img', { src: ikon })), el('td', {}, gaya ? el('b', { teks: nama }) : nama), el('td', {}, el('span', { class: 'kode', teks: kini })),
          el('td', { class: 'ket', teks: [ket, lama.length ? 'masih berlaku: ' + lama.join(', ') : ''].filter(Boolean).join(' · ') }),
          el('td', {}, el('button', { class: 'b2', teks: '＋ Kode baru', title: 'Untuk pembeli berikutnya bila kode lama tersebar', onclick: () => { versi.push(v + 1); simpan(); tampil(); } }))]));
      };
      for (const pk of paketAkses()) await barisKode(pk.ikon, pk.nama, pk.ket, pk.versi, pk.kode, 'background:#FFF8E8');
      if (S.modeJual === 'gerbang') tb.appendChild(el('tr', {}, el('td', { colspan: 5, class: 'ket', teks: 'Mode jual per gerbang: kode per tema/permainan disembunyikan (tetap berlaku di sistem).' })));
      else for (const n of [1, 2, 3]) {
        const isi = S.tema.filter(t => !t.gratis && duniaDari(t) === n); if (!isi.length) continue;
        tb.appendChild(el('tr', {}, el('td', { colspan: 5, style: 'padding-top:12px;font-weight:700;color:#26686A', teks: NAMA_DUNIA(n) + (n === 1 ? ' · per tema' : ' · per permainan') })));
        for (const t of isi) await barisKode(srcIkon(t), t.nama, '', t.versiKode, v => kodeTema(MASTER, t, v));
      }
      const ps = el('div', { class: 'pesan' });
      w.appendChild(kartuModeHarga());
      w.appendChild(kartuHadiah());
      w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '🔐 Kode akses' }),
        el('p', { class: 'ket', teks: 'Setiap kode sama untuk semua pembeli produk itu. Kode lama tetap berlaku; "Kode baru" dipakai untuk pembeli berikutnya bila kode tersebar. Setelah menambah kode baru, bangun rilis lagi.' }),
        el('table', {}, [el('thead', {}, el('tr', {}, ['', 'Produk', 'Kode aktif', '', ''].map(h => el('th', { teks: h })))), tb])]));
      w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '📦 Bangun rilis (ZIP, cara manual)' }),
        el('p', { class: 'ket', html: 'Menghasilkan ZIP berisi <code>tema/</code> (katalog, tema gratis, tema berbayar terenkripsi), emoji & aset baru, dan tautan beli/cetak terbaru.<br>Cara unggah: ekstrak ZIP → buka repo <b>littlefindsbylia/taman-main</b> di GitHub → <b>Add file › Upload files</b> → seret folder <code>tema</code> (dan <code>aset</code> bila ada) → <b>Commit changes</b>. Taman Main di HP pembeli ikut diperbarui otomatis.' }),
        el('button', { class: 'b', teks: 'Bangun rilis (ZIP)', onclick: async e => { e.target.disabled = true; ps.textContent = 'Mengunci tema…'; try { await bangunRilis(); ps.className = 'pesan ok'; ps.textContent = 'Selesai. ZIP sudah diunduh.'; } catch (er) { ps.className = 'pesan galat'; ps.textContent = 'Gagal: ' + er.message; } e.target.disabled = false; } }), ps,
        el('p', { class: 'ket', html: 'Alamat Taman Main: <input id="alamat" style="width:360px" value="' + (S.alamat || '') + '">' })
      ]));
      w.appendChild(kartuDorong());
      $('#alamat').addEventListener('change', e => { S.alamat = e.target.value.trim(); if (!/\/$/.test(S.alamat)) S.alamat += '/'; simpan(); });
    });
  }
  function kartuModeHarga() {
    const mode = el('select', { onchange: e => { S.modeJual = e.target.value; simpan(); tampil(); } }, [el('option', { value: 'gerbang', teks: 'Per gerbang (disarankan)' }), el('option', { value: 'item', teks: 'Per tema / per permainan' })]);
    mode.value = S.modeJual;
    const hg = (id, n) => el('label', {}, [n, el('input', { type: 'number', step: 1000, value: S.harga[id], style: 'width:110px', onchange: e => { S.harga[id] = +e.target.value; simpan(); } })]);
    return el('div', { class: 'kartu' }, [el('h2', { teks: '🏷️ Mode jual & harga' }),
      el('label', {}, ['Mode jual', mode]),
      hg('SEMUA', 'Akses Taman Main'), hg('DUNIA2', 'Akses ' + NAMA_DUNIA(2)), hg('DUNIA3', 'Akses ' + NAMA_DUNIA(3)), hg('INDUK', 'Kunci Induk'),
      el('p', { class: 'ket', teks: 'Mode jual menentukan tampilan "Beli" di Pojok Orang Tua Taman Main (berlaku setelah bangun rilis) dan pilihan di Kartu Akses, Sampul, dan Promosi. Harga dipakai di teks & gambar promosi.' })]);
  }
  function kartuHadiah() {
    const alamat = S.alamat || 'https://main.littlefindsbylia.my.id/';
    const tb = el('tbody');
    S.hadiah.forEach((h, i) => {
      const inp = (k, lebar) => el('input', { value: h[k], style: 'width:' + lebar, onchange: e => { h[k] = e.target.value.trim(); simpan(); } });
      tb.appendChild(el('tr', {}, [el('td', {}, el('img', { src: srcIkon(h), style: 'width:34px' })), el('td', {}, inp('nama', '150px')), el('td', {}, inp('ikon', '110px')), el('td', {}, inp('sumber', '210px')),
        el('td', {}, el('code', { teks: alamat + '?hadiah=' + h.id })),
        el('td', {}, el('button', { class: 'b2', teks: '✕', onclick: () => { if (confirm('Hapus stiker hadiah ' + h.nama + '?')) { S.hadiah.splice(i, 1); simpan(); tampil(); } } }))]));
    });
    return el('div', { class: 'kartu' }, [el('h2', { teks: '🎁 Stiker hadiah buku cetak' }),
      el('p', { class: 'ket', teks: 'Stiker yang hanya didapat dengan memindai QR di worksheet. Tautan dipakai otomatis oleh Pabrik Lembar. Ikon = id emoji Taman Main (mis. piala, koki, toko). Berlaku setelah bangun rilis.' }),
      el('table', {}, [el('thead', {}, el('tr', {}, ['', 'Nama stiker', 'Ikon', 'Dari buku', 'Tautan QR', ''].map(x => el('th', { teks: x })))), tb]),
      el('button', { class: 'b2', teks: '＋ Stiker hadiah', onclick: () => { S.hadiah.push({ id: 'h' + Date.now().toString(36), nama: 'Stiker baru', ikon: 'bintang', sumber: '' }); simpan(); tampil(); } })]);
  }
  async function bangunRilis(opsiR) {
    const zip = new JSZip();
    S.uji = await uji(MASTER);
    const dunia = {};
    [2, 3].forEach(n => { const d = S.dunia[n]; if (d) dunia[n] = { nama: d.nama, ket: d.ket || '', warna: d.warna, ikon: d.ikon, beli: d.beli || '' }; });
    const katalog = { versi: Date.now(), dibuat: new Date().toISOString().slice(0, 10), tautan: S.tautan, uji: S.uji, modeJual: S.modeJual, dunia, hadiah: S.hadiah, tema: [] };
    const paket = paketAkses(), kodePaket = {};
    for (const pk of paket) { kodePaket[pk.id] = []; for (const v of pk.versi) kodePaket[pk.id].push(await pk.kode(v)); }
    for (const t of S.tema) {
      const isi = { nama: t.nama, warna: t.warna, permainan: t.permainan, kelompok: t.kelompok || [], opsi: t.opsi || {}, item: t.item };
      const entri = { id: t.id, nama: t.nama, rak: t.rak || (duniaDari(t) === 1 ? 'umum' : 'belajar'), warna: t.warna, ikon: t.ikon, gratis: !!t.gratis, permainan: t.permainan, beli: t.beli || '', cetak: t.cetak || '', suara: !!t.suara };
      if (duniaDari(t) > 1) { entri.dunia = duniaDari(t); entri.mesin = t.mesin; }
      if (t.gratis) zip.file('tema/' + t.id + '.json', JSON.stringify(isi));
      else {
        const k = await kunciTema(MASTER, t.id);
        zip.file('tema/' + t.id + '.enc', JSON.stringify(await enkrip(isi, k)));
        entri.kunci = [];
        for (const v of t.versiKode) entri.kunci.push(await bungkus(await kodeTema(MASTER, t, v), k));
        for (const pk of paket) if (pk.cakup(t)) for (const ks of kodePaket[pk.id]) entri.kunci.push(await bungkus(ks, k));
      }
      katalog.tema.push(entri);
    }
    zip.file('tema/katalog.json', JSON.stringify(katalog, null, 1));
    for (const [id, e] of Object.entries(S.emojiBaru)) zip.file('aset/emoji/' + id + '.webp', e.data.split(',')[1], { base64: true });
    for (const [jalur, data] of Object.entries(S.asetBaru || {})) zip.file(jalur, data.split(',')[1], { base64: true });
    simpan();
    if (opsiR && opsiR.zipSaja) return zip;
    unduh(await zip.generateAsync({ type: 'blob' }), 'rilis-taman-main-' + tgl() + '.zip');
  }

  // ---------- dorong langsung ke GitHub ----------
  const REPO = 'littlefindsbylia/taman-main', KUNCI_TOKEN = 'rahasia_token_taman_main';
  const tokenGH = () => { try { return localStorage.getItem(KUNCI_TOKEN) || ''; } catch (e) { return ''; } };
  async function shaBlob(u8) {
    const kepala = new TextEncoder().encode('blob ' + u8.length + '\0'), gab = new Uint8Array(kepala.length + u8.length);
    gab.set(kepala); gab.set(u8, kepala.length);
    return [...new Uint8Array(await crypto.subtle.digest('SHA-1', gab))].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  const b64gh = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  async function dorongRilis(lapor) {
    const token = tokenGH(); if (!token) throw new Error('Token GitHub belum diisi.');
    const api = async (jalur, metode, isi) => {
      const r = await fetch('https://api.github.com/repos/' + REPO + jalur, { method: metode || 'GET', headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, body: isi ? JSON.stringify(isi) : undefined });
      if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(r.status === 401 ? 'Token ditolak (salah atau kedaluwarsa). Buat token baru.' : r.status === 403 || r.status === 404 ? 'Token tidak punya izin menulis ke ' + REPO + '. Periksa izin Contents: Read and write.' : 'GitHub ' + r.status + ': ' + (j.message || '')); }
      return r.json();
    };
    lapor('Mengunci tema…');
    const zip = await bangunRilis({ zipSaja: true });
    lapor('Membaca isi repo…');
    const ref = await api('/git/ref/heads/main'), induk = await api('/git/commits/' + ref.object.sha);
    const pohon = await api('/git/trees/' + induk.tree.sha + '?recursive=1');
    const lama = {}; pohon.tree.forEach(x => { if (x.type === 'blob') lama[x.path] = x.sha; });
    const file = Object.values(zip.files).filter(f => !f.dir), ubah = [], ada = new Set();
    for (const f of file) { const u8 = await f.async('uint8array'); ada.add(f.name); if (lama[f.name] !== await shaBlob(u8)) ubah.push({ path: f.name, u8 }); }
    const hapus = Object.keys(lama).filter(p => p.startsWith('tema/') && !ada.has(p));
    if (!ubah.length && !hapus.length) return { ubah: 0, hapus: 0 };
    const isiPohon = [];
    for (let i = 0; i < ubah.length; i++) {
      lapor('Mengunggah ' + (i + 1) + '/' + ubah.length + ': ' + ubah[i].path);
      const bl = await api('/git/blobs', 'POST', { content: b64gh(ubah[i].u8), encoding: 'base64' });
      isiPohon.push({ path: ubah[i].path, mode: '100644', type: 'blob', sha: bl.sha });
    }
    hapus.forEach(p => isiPohon.push({ path: p, mode: '100644', type: 'blob', sha: null }));
    lapor('Menyimpan commit…');
    const pohonBaru = await api('/git/trees', 'POST', { base_tree: induk.tree.sha, tree: isiPohon });
    const komit = await api('/git/commits', 'POST', { message: 'Rilis Taman Main ' + tgl() + ' (Pabrik Main)', tree: pohonBaru.sha, parents: [ref.object.sha] });
    await api('/git/refs/heads/main', 'PATCH', { sha: komit.sha });
    return { ubah: ubah.length, hapus: hapus.length };
  }
  function kartuDorong() {
    const ps = el('div', { class: 'pesan' }), ada = !!tokenGH();
    const inp = el('input', { type: 'password', placeholder: 'github_pat_…', autocomplete: 'off', style: 'min-width:280px' });
    const k = el('div', { class: 'kartu' }, [el('h2', { teks: '🚀 Dorong langsung ke Taman Main' }),
      el('p', { class: 'ket', teks: ada ? 'Token GitHub tersimpan di browser ini saja (tidak ikut Cadangan).' : 'Isi token GitHub sekali (fine-grained, hanya repo ' + REPO + ', izin Contents: Read and write). Token disimpan di browser ini saja dan tidak ikut Cadangan.' }),
      ada ? null : el('div', { class: 'baris' }, [inp, el('button', { class: 'b2', teks: 'Simpan token', onclick: () => { const v = inp.value.trim(); if (!/^(github_pat_|ghp_)/.test(v)) return alert('Token GitHub biasanya diawali github_pat_'); localStorage.setItem(KUNCI_TOKEN, v); tampil(); } })]),
      ada ? el('div', { class: 'baris' }, [
        el('button', { class: 'b', teks: '🚀 Bangun & dorong', onclick: async e => {
          if (!confirm('Bangun rilis lalu langsung terbitkan ke ' + REPO + '?')) return;
          e.target.disabled = true; ps.className = 'pesan';
          try { const h = await dorongRilis(t => ps.textContent = t); ps.className = 'pesan ok';
            ps.textContent = h.ubah || h.hapus ? 'Terkirim: ' + h.ubah + ' file diperbarui, ' + h.hapus + ' file lama dihapus. Taman Main ter-update dalam 1–2 menit.' : 'Tidak ada perubahan. Taman Main sudah sama dengan rilis ini.'; }
          catch (er) { ps.className = 'pesan galat'; ps.textContent = 'Gagal: ' + er.message; }
          e.target.disabled = false; } }),
        el('button', { class: 'b2', teks: 'Lupakan token', onclick: () => { if (confirm('Hapus token dari browser ini?')) { localStorage.removeItem(KUNCI_TOKEN); tampil(); } } })]) : null,
      el('p', { class: 'ket', teks: 'Yang diperbarui hanya tema/ (katalog & tema) dan aset baru buatan Pabrik Main. File di tema/ yang tidak ada lagi di rilis ikut dihapus. Kode aplikasi tidak disentuh.' }), ps]);
    return k;
  }

  // ---------- TAB: Kartu Akses ----------
  function tabKartu(w) {
    mintaSandi(w, () => {
      w.innerHTML = '';
      const pilih = el('select', {}, paketAkses().map(pk => el('option', { value: pk.id, teks: pk.ikon + ' ' + pk.nama }))
        .concat(S.modeJual === 'item' ? S.tema.filter(t => !t.gratis).map(t => el('option', { value: t.id, teks: NAMA_DUNIA(duniaDari(t)) + ' · ' + t.nama })) : []));
      const ps = el('div', { class: 'pesan' });
      w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '🪪 Kartu akses PDF' }),
        el('p', { class: 'ket', teks: 'PDF A5 berisi tautan, QR, kode, dan cara memasang. Unggah PDF ini sebagai file produk digital di lynk. Buat ulang setiap kali kode aktif berganti.' }),
        el('div', { class: 'baris' }, [pilih, el('button', { class: 'b', teks: 'Unduh PDF', onclick: async () => { try { await buatKartu(pilih.value); ps.className = 'pesan ok'; ps.textContent = 'Tersimpan.'; } catch (e) { ps.className = 'pesan galat'; ps.textContent = e.message; } } }),
          el('button', { class: 'b2', teks: 'Unduh semua', onclick: async () => { for (const o of pilih.options) await buatKartu(o.value); } })]), ps]));
      const untuk = el('input', { placeholder: 'nama anak', style: 'width:150px' }), dari = el('input', { placeholder: 'nama pemberi (opsional)', style: 'width:180px' });
      w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '🎁 Kartu kado (produk personal)' }),
        el('p', { class: 'ket', teks: 'Kartu akses yang sama, ditambah pita "Hadiah untuk (nama) dari (pemberi)". Pilih paketnya di atas. Nama tidak disimpan.' }),
        el('div', { class: 'baris' }, [el('label', {}, ['Untuk', untuk]), el('label', {}, ['Dari', dari]),
          el('button', { class: 'b', teks: 'Unduh kartu kado', onclick: async () => { if (!untuk.value.trim()) return alert('Isi nama anak.'); await buatKartu(pilih.value, { untuk: untuk.value.trim(), dari: dari.value.trim() }); } })])]));
    });
  }
  async function buatKartu(id, opsiK) {
    const { jsPDF } = window.jspdf;
    const pk = paketAkses().find(p => p.id === id), t = pk ? null : temaById(id), semua = !!pk;
    const v = semua ? pk.versi[pk.versi.length - 1] : t.versiKode[t.versiKode.length - 1];
    const k = semua ? await pk.kode(v) : await kodeTema(MASTER, t, v);
    const judul = semua ? pk.nama : (duniaDari(t) === 1 ? 'Tema: ' + t.nama : t.nama);
    const sub = semua ? ({ SEMUA: 'Semua tema Taman Main (Gerbang 1), termasuk tema barunya.', DUNIA2: 'Membuka semua permainan di ' + NAMA_DUNIA(2) + ' (Gerbang 2).', DUNIA3: 'Membuka semua permainan di ' + NAMA_DUNIA(3) + ' (Gerbang 3).', INDUK: 'Membuka ketiga gerbang Taman Main sekaligus.' })[id]
      : duniaDari(t) === 1 ? t.permainan.length + ' permainan untuk anak usia 4-7 tahun.' : 'Permainan di ' + NAMA_DUNIA(duniaDari(t)) + ' (Gerbang ' + duniaDari(t) + ').';
    const url = S.alamat || 'https://main.littlefindsbylia.my.id/';
    const doc = new jsPDF({ unit: 'mm', format: 'a5' });
    const W = 148, teal = [76, 164, 165], tua = [38, 104, 106];
    doc.setFillColor(...teal); doc.rect(0, 0, W, 40, 'F');
    const pak = await muatGambar(ASET + 'aset/pakrt/sapa.webp');
    if (pak) { const c = el('canvas'); c.width = c.height = 240; c.getContext('2d').drawImage(pak, 0, 0, 240, 240); doc.addImage(c.toDataURL('image/jpeg', .9), 'JPEG', W - 44, 4, 34, 34); }
    doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(24); doc.text('Taman Main', 12, 20);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(11); doc.text('little finds by Lia - Kartu Akses', 12, 29);
    if (opsiK && opsiK.untuk) {
      doc.setFillColor(232, 87, 75); doc.roundedRect(12, 43, W - 24, 9, 4, 4, 'F');
      doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5);
      doc.text(('Hadiah untuk ' + opsiK.untuk + (opsiK.dari ? ' dari ' + opsiK.dari : '')).slice(0, 60), W / 2, 49, { align: 'center' });
    }
    doc.setTextColor(59, 47, 47); doc.setFont('helvetica', 'bold'); doc.setFontSize(16);
    doc.text(judul, 12, opsiK && opsiK.untuk ? 58 : 54);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
    doc.text(doc.splitTextToSize(sub, W - 24)[0], 12, opsiK && opsiK.untuk ? 64 : 61);
    // kotak kode
    doc.setFillColor(255, 243, 214); doc.roundedRect(12, 68, W - 24, 26, 4, 4, 'F');
    doc.setFontSize(10); doc.text('KODE AKSES', 18, 76);
    doc.setFont('courier', 'bold'); doc.setFontSize(22); doc.setTextColor(...tua); doc.text(k, 18, 88);
    // QR
    const qr = qrcode(0, 'M'); qr.addData(url); qr.make();
    const n = qr.getModuleCount(), ukuran = 38, s = ukuran / n, qx = W - 12 - ukuran, qy = 102;
    doc.setFillColor(0, 0, 0);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) doc.rect(qx + c * s, qy + r * s, s, s, 'F');
    doc.setTextColor(59, 47, 47); doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text('Cara membuka', 12, 108);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    // hanya karakter yang didukung font PDF standar (tanpa emoji/simbol khusus)
    const lebar = W - 24 - ukuran - 5;
    const langkah = [
      '1. Pindai QR atau buka ' + url.replace(/^https:\/\//, '').replace(/\/$/, ''),
      '2. Pasang di HP agar bisa main tanpa internet (opsional). Android: menu titik tiga di Chrome, pilih "Tambahkan ke layar utama". iPhone: Safari, tombol Bagikan, pilih "Tambahkan ke Layar Utama".',
      '3. Ketuk tombol keluarga di pojok kanan atas, jawab soal perkalian, lalu masukkan kode di atas.',
      '4. Selesai! Tema terbuka dan tersimpan di HP itu.'
    ];
    let y = 115;
    langkah.forEach(l => { const b = doc.splitTextToSize(l, l.startsWith('1.') ? lebar : (y > qy + ukuran ? W - 24 : lebar)); doc.text(b, 12, y); y += b.length * 4 + 1.5; });
    y = Math.max(y, qy + ukuran + 4);
    doc.setDrawColor(227, 217, 200); doc.line(12, y, W - 12, y);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.text('Aman untuk anak', 12, y + 7);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    doc.text(doc.splitTextToSize('Tanpa iklan, tanpa login, tanpa mengumpulkan data anak. Simpan kartu ini: kode bisa dimasukkan lagi kalau ganti HP. Kode untuk dipakai keluarga sendiri, mohon tidak disebarkan.', W - 24), 12, y + 13);
    doc.setFillColor(...teal); doc.rect(0, 196, W, 14, 'F');
    doc.setTextColor(255, 255, 255); doc.setFontSize(9.5);
    doc.text('Instagram @littlefindsbylia  |  ' + (S.tautan.lynk || '').replace(/^https:\/\//, ''), W / 2, 204.5, { align: 'center' });
    const namaPdf = (opsiK && opsiK.untuk ? 'Kartu-Kado-' + opsiK.untuk.replace(/[^A-Za-z0-9]+/g, '-') + '-' : 'Kartu-Akses-') + (semua ? pk.nama : t.nama).replace(/[^A-Za-z0-9]+/g, '-') + '.pdf';
    if (opsiK && opsiK.blob) return { blob: doc.output('blob'), nama: namaPdf };
    doc.save(namaPdf);
  }

  // ---------- TAB: Sampul produk ----------
  function tabSampul(w) {
    const pilih = el('select', {}, [['SEMUA', '🌳 Akses Taman Main'], ['DUNIA2', '🏕️ Akses ' + NAMA_DUNIA(2)], ['DUNIA3', '🏠 Akses ' + NAMA_DUNIA(3)], ['INDUK', '🗝️ Kunci Induk']].map(([v, n]) => el('option', { value: v, teks: n }))
      .concat(S.modeJual === 'item' ? S.tema.map(t => el('option', { value: t.id, teks: NAMA_DUNIA(duniaDari(t)) + ' · ' + t.nama })) : []));
    const harga = el('input', { placeholder: 'teks harga (opsional), mis. Rp19.000', style: 'width:220px' });
    const kv = el('canvas', { class: 'pratinjau', width: 1080, height: 1080 });
    const gambar = () => buatSampul(kv, pilih.value, harga.value);
    pilih.addEventListener('change', gambar); harga.addEventListener('change', gambar);
    w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '🖼️ Sampul produk 1080×1080' }),
      el('p', { class: 'ket', teks: 'Untuk foto produk di lynk dan unggahan Instagram.' }),
      el('div', { class: 'baris' }, [pilih, harga, el('button', { class: 'b', teks: 'Unduh PNG', onclick: () => kv.toBlob(b => unduh(b, 'Sampul-Taman-Main-' + pilih.value + '.png')) })]),
      el('div', { style: 'margin-top:10px' }, kv)]));
    gambar();
  }
  async function buatSampul(kv, id, harga) {
    await document.fonts.load('80px "Lilita One"'); await document.fonts.load('40px "Patrick Hand"');
    const x = kv.getContext('2d'), W = 1080;
    const PAKET = { SEMUA: 1, DUNIA2: 2, DUNIA3: 3, INDUK: 0 };
    const semua = id in PAKET, t = semua ? null : temaById(id), dn = semua ? PAKET[id] : duniaDari(t);
    const cakup = semua ? S.tema.filter(x => !PAKET[id] || duniaDari(x) === PAKET[id]) : [];
    const w = semua ? (dn > 1 && S.dunia[dn] ? S.dunia[dn].warna : ['#4CA4A5', '#8FD3D4']) : t.warna;
    const g = x.createLinearGradient(0, 0, W, W); g.addColorStop(0, w[1]); g.addColorStop(1, w[0]); x.fillStyle = g; x.fillRect(0, 0, W, W);
    x.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 18; i++) { x.beginPath(); x.arc((i * 211) % W, (i * 137) % W, 30 + (i % 4) * 14, 0, 7); x.fill(); }
    x.textAlign = 'center'; x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.18)'; x.shadowOffsetY = 6;
    x.font = '120px "Lilita One"'; x.fillText(dn > 1 ? NAMA_DUNIA(dn) : 'Taman Main', W / 2, 170, W - 80);
    const sub = semua ? ({ SEMUA: 'Akses Semua Tema', DUNIA2: 'Akses Semua Permainan', DUNIA3: 'Akses Semua Permainan', INDUK: 'Kunci Induk · 3 Gerbang' })[id] : t.nama;
    x.font = '74px "Lilita One"'; x.fillStyle = '#FFF6D0'; x.fillText(sub, W / 2, 265, W - 80);
    x.shadowColor = 'transparent';
    let butir = semua ? cakup.map(t => ({ src: srcIkon(t) })) : t.item.slice(0, 40).filter(it => it.img || it.gen).map(it => ({ src: srcItem(it) }));
    if (!butir.length && t) butir = [{ src: srcIkon(t) }].concat(S.tema.filter(x => duniaDari(x) === dn && x !== t).map(x => ({ src: srcIkon(x) })));
    const pilihB = butir.sort(() => Math.random() - .5).slice(0, 6);
    const imgs = await Promise.all(pilihB.map(b => muatGambar(b.src)));
    imgs.forEach((im, i) => {
      const cx = 220 + (i % 3) * 320, cy = 430 + Math.floor(i / 3) * 250;
      x.fillStyle = '#fff'; x.beginPath(); x.roundRect(cx - 115, cy - 105, 230, 210, 36); x.fill();
      if (im) x.drawImage(im, cx - 85, cy - 85, 170, 170);
    });
    const pak = await muatGambar(ASET + 'aset/pakrt/sapa.webp');
    if (pak) { x.save(); x.beginPath(); x.arc(150, 930, 105, 0, 7); x.clip(); x.drawImage(pak, 45, 825, 210, 210); x.restore(); x.lineWidth = 10; x.strokeStyle = '#fff'; x.beginPath(); x.arc(150, 930, 105, 0, 7); x.stroke(); }
    x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '50px "Lilita One"';
    const n = semua ? (id === 'SEMUA' ? cakup.filter(t => !t.gratis).length + ' tema · semua permainan' : cakup.length + ' permainan seru') : duniaDari(t) === 1 ? t.permainan.length + ' permainan seru' : (MESIN2[t.mesin] || 'Permainan seru');
    x.fillText(n, 290, 905);
    x.font = '40px "Patrick Hand"'; x.fillText('Usia 4–7 tahun · bisa main tanpa internet', 290, 960);
    x.fillText('Tanpa iklan · tanpa login', 290, 1008);
    if (harga) { x.textAlign = 'right'; x.fillStyle = '#FFD678'; x.beginPath(); x.roundRect(W - 330, 40, 290, 90, 45); x.fill(); x.fillStyle = '#3B2F2F'; x.font = '50px "Lilita One"'; x.textAlign = 'center'; x.fillText(harga, W - 185, 103); }
    x.textAlign = 'center'; x.fillStyle = 'rgba(255,255,255,.9)'; x.font = '30px "Patrick Hand"'; x.fillText('@littlefindsbylia', W / 2, 1062);
  }

  // ---------- TAB: Suara AI Studio ----------
  function tabSuara(w) {
    const pilih = el('select', {}, S.tema.map(t => el('option', { value: t.id, teks: t.nama + (t.suara ? ' ✓' : '') })));
    if (temaPilih) pilih.value = temaPilih;
    const kata = () => { const t = temaById(pilih.value); const u = []; t.item.forEach(it => { if (it.nama && !u.includes(it.nama)) u.push(it.nama); }); return u; };
    const naskah = el('textarea', { rows: 6 });
    const isiNaskah = () => { naskah.value = 'Bacakan setiap kata berikut dengan suara hangat dan ceria untuk anak-anak, jeda dua detik di antara setiap kata:\n\n' + kata().join('.\n\n') + '.'; };
    pilih.addEventListener('change', () => { isiNaskah(); hasil.innerHTML = ''; });
    isiNaskah();
    const berkas = el('input', { type: 'file', accept: 'audio/*' });
    const ambang = el('input', { type: 'range', min: 1, max: 40, value: 8 });
    const hasil = el('div'); let potong = null, buf = null;
    const ps = el('div', { class: 'pesan' });
    async function proses() {
      if (!berkas.files[0]) return;
      ps.textContent = 'Membaca rekaman…';
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      buf = await ac.decodeAudioData(await berkas.files[0].arrayBuffer());
      potong = pisahHening(buf, +ambang.value / 1000);
      const k = kata();
      ps.className = 'pesan ' + (potong.length === k.length ? 'ok' : 'galat');
      ps.textContent = 'Ditemukan ' + potong.length + ' potongan untuk ' + k.length + ' kata.' + (potong.length === k.length ? ' Cocok! Dengarkan sebentar, lalu unduh.' : ' Geser penggeser kepekaan, atau rekam ulang dengan jeda lebih panjang.');
      hasil.innerHTML = '';
      potong.forEach((p, i) => hasil.appendChild(el('span', { class: 'seg' }, [el('button', { teks: '▶', onclick: () => putar(ac, buf, p) }), k[i] || '(lebih)'])));
    }
    berkas.addEventListener('change', proses); ambang.addEventListener('change', proses);
    w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '🎙️ Suara AI Studio' }),
      el('p', { class: 'ket', html: 'Opsional. Tanpa langkah ini, Taman Main memakai suara bawaan HP.<br>1. Pilih tema, salin naskah. 2. Buka <a href="https://aistudio.google.com/" target="_blank">Google AI Studio</a> › <b>Generate speech</b>, pilih suara yang hangat, tempel naskah, unduh audionya. 3. Unggah di sini, periksa potongannya, lalu unduh ZIP. 4. Unggah folder <code>suara</code> ke repo taman-main, lalu bangun rilis lagi agar tema ditandai bersuara.<br><b>Sebelum dijual:</b> pastikan ketentuan layanan yang dipakai mengizinkan pemakaian komersial hasil suaranya.' }),
      el('div', { class: 'baris' }, [pilih, el('button', { class: 'b2', teks: 'Salin naskah', onclick: () => { navigator.clipboard.writeText(naskah.value); } })]),
      naskah,
      el('h3', { teks: 'Unggah rekaman' }),
      el('div', { class: 'baris' }, [berkas, el('label', {}, ['Kepekaan jeda', ambang])]), ps, hasil,
      el('button', { class: 'b', style: 'margin-top:8px', teks: 'Unduh ZIP suara', onclick: async () => {
        if (!potong) return; const t = temaById(pilih.value), k = kata();
        if (potong.length !== k.length && !confirm('Jumlah potongan tidak sama dengan jumlah kata. Tetap unduh?')) return;
        const zip = new JSZip(), daftar = {}, peta = {};
        for (let i = 0; i < Math.min(potong.length, k.length); i++) { const nama = 'k' + (i + 1) + '.wav'; zip.file('suara/' + t.id + '/' + nama, await keWav(buf, potong[i])); peta[k[i]] = nama; }
        t.item.forEach(it => { if (peta[it.nama]) daftar[it.id] = peta[it.nama]; });
        zip.file('suara/' + t.id + '/daftar.json', JSON.stringify(daftar));
        t.suara = true; simpan();
        unduh(await zip.generateAsync({ type: 'blob' }), 'suara-' + t.id + '.zip');
      } })]));
  }
  function pisahHening(buf, ambang) {
    const d = buf.getChannelData(0), sr = buf.sampleRate, blok = Math.floor(sr * .02), hening = Math.floor(.35 / .02);
    const aktif = []; for (let i = 0; i < d.length; i += blok) { let s = 0; for (let j = i; j < Math.min(i + blok, d.length); j++) s += d[j] * d[j]; aktif.push(Math.sqrt(s / blok) > ambang); }
    const seg = []; let mulai = -1, diam = 0;
    aktif.forEach((a, i) => {
      if (a) { if (mulai < 0) mulai = i; diam = 0; }
      else if (mulai >= 0 && ++diam >= hening) { seg.push([mulai, i - diam + 1]); mulai = -1; diam = 0; }
    });
    if (mulai >= 0) seg.push([mulai, aktif.length]);
    return seg.filter(([a, b]) => b - a >= 4).map(([a, b]) => [Math.max(0, (a - 4) * blok / sr), Math.min(buf.duration, (b + 6) * blok / sr)]);
  }
  function putar(ac, buf, [a, b]) { const s = ac.createBufferSource(); s.buffer = buf; s.connect(ac.destination); s.start(0, a, b - a); }
  async function keWav(buf, [a, b]) {
    const sr = 22050, n = Math.ceil((b - a) * sr);
    const oc = new OfflineAudioContext(1, n, sr), s = oc.createBufferSource(); s.buffer = buf; s.connect(oc.destination); s.start(0, a, b - a);
    const r = (await oc.startRendering()).getChannelData(0);
    const v = new DataView(new ArrayBuffer(44 + r.length * 2)); const tulis = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    tulis(0, 'RIFF'); v.setUint32(4, 36 + r.length * 2, true); tulis(8, 'WAVE'); tulis(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); tulis(36, 'data'); v.setUint32(40, r.length * 2, true);
    r.forEach((x, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 32767, true));
    return v.buffer;
  }

  // ---------- TAB: Pak RT ----------
  const POSE = [
    ['sapa', 'Menyapa', 'melambaikan satu kaki depan sambil tersenyum tipis, mata setengah tertutup yang ramah'],
    ['senang', 'Senang (jawaban benar)', 'bertepuk kaki depan dengan mata berbinar dan bintang-bintang kecil di sekelilingnya'],
    ['pikir', 'Menyemangati (jawaban salah)', 'memegang dagu dengan satu kaki, alis terangkat, wajah lembut menyemangati, tanpa ekspresi marah'],
    ['tunjuk', 'Menunjuk (memberi petunjuk)', 'menunjuk ke samping dengan satu kaki depan sambil memegang kaca pembesar']
  ];
  function tabPakrt(w) {
    const dasar = 'Ilustrasi kartun gaya komik flat yang sama persis dengan karakter Pak RT: kucing oranye belang yang gemuk, perut krem, mata setengah tertutup, garis luar cokelat tua tebal. Latar polos warna teal #4CA4A5. Komposisi persegi 1:1, karakter di tengah, dari dada ke atas, tanpa teks.';
    const simpanan = {};
    w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '🐱 Pose Pak RT' }),
      el('p', { class: 'ket', teks: 'Lampirkan foto profil Pak RT sebagai referensi di Gemini, pakai prompt di bawah, lalu unggah hasilnya. Selama belum ada, Taman Main memakai foto profil Pak RT.' }),
      ...POSE.map(([id, nama, aksi]) => {
        const f = el('input', { type: 'file', accept: 'image/*', onchange: async e => {
          const im = await muatGambar(URL.createObjectURL(e.target.files[0])); if (!im) return;
          const s = Math.min(im.width, im.height), c = el('canvas'); c.width = c.height = 512;
          c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 512, 512);
          simpanan[id] = c.toDataURL('image/webp', .88); pv.src = simpanan[id];
        } });
        const pv = el('img', { src: ASET + 'aset/pakrt/' + id + '.webp', style: 'width:70px;height:70px;border-radius:50%;object-fit:cover;background:#4CA4A5', onerror: function () { this.src = ASET + 'aset/pakrt/sapa.webp'; this.onerror = null; } });
        const pr = dasar + ' Pose: Pak RT ' + aksi + '.';
        return el('div', { style: 'border-top:1px solid #EFE8DC;padding:10px 0' }, [el('div', { class: 'baris' }, [pv, el('b', { teks: nama }), el('button', { class: 'b2', teks: 'Salin prompt', onclick: () => navigator.clipboard.writeText(pr) }), f]),
          el('p', { class: 'ket', teks: pr })]);
      }),
      el('button', { class: 'b', teks: 'Unduh ZIP pose', onclick: async () => {
        const zip = new JSZip(); let n = 0;
        for (const [id, d] of Object.entries(simpanan)) { zip.file('aset/pakrt/' + id + '.webp', d.split(',')[1], { base64: true }); n++; }
        if (!n) return alert('Belum ada gambar yang diunggah.');
        unduh(await zip.generateAsync({ type: 'blob' }), 'pose-pak-rt.zip');
      } }),
      el('p', { class: 'ket', teks: 'Unggah folder aset dari ZIP ke repo taman-main (Add file › Upload files). Pose "sapa" juga menjadi foto Pak RT di lobi.' })]));
    w.appendChild(asetGerbang());
  }
  // aset gambar untuk permainan Gerbang 2 & 3 (ikut masuk ZIP rilis)
  function asetGerbang() {
    const wadah = el('div', { class: 'kartu' }, [el('h2', { teks: '🖼️ Aset gambar Gerbang 2 & 3' }),
      el('p', { class: 'ket', teks: 'Opsional. Tanpa gambar ini, permainan memakai versi sederhana bawaan. Gambar yang diunggah di sini ikut masuk ZIP rilis berikutnya (tab Kode & Rilis). Simpan sedikit saja: penyimpanan peramban terbatas.' })]);
    const kecilkan = (file, lebar, tinggi) => new Promise(res => { const im = new Image(); im.onload = () => {
      const c = el('canvas'); c.width = lebar; c.height = tinggi; const x = c.getContext('2d');
      const sk = Math.max(lebar / im.width, tinggi / im.height), w2 = im.width * sk, h2 = im.height * sk;
      x.fillStyle = '#fff'; x.fillRect(0, 0, lebar, tinggi); x.drawImage(im, (lebar - w2) / 2, (tinggi - h2) / 2, w2, h2);
      res(c.toDataURL('image/webp', .82)); }; im.src = URL.createObjectURL(file); });
    const bagian = (judul, prompt, temaId, kunciOpsi, lebar, tinggi, buatEntri, awalan) => {
      const t = temaById(temaId); if (!t) return null;
      t.opsi = t.opsi || {}; t.opsi[kunciOpsi] = t.opsi[kunciOpsi] || [];
      const daftar = el('div', { class: 'baris' });
      const segar = () => { daftar.innerHTML = ''; t.opsi[kunciOpsi].forEach((e, i) => { const jalur = typeof e === 'string' ? e : e.img; if (!jalur) return;
        daftar.appendChild(el('span', { class: 'seg' }, [el('img', { src: S.asetBaru[jalur] || ASET + jalur, style: 'width:40px;height:40px;object-fit:cover' }), typeof e === 'string' ? '' : e.nama,
          el('button', { teks: '✕', onclick: () => { t.opsi[kunciOpsi].splice(i, 1); delete S.asetBaru[jalur]; simpan(); segar(); } })])); }); };
      const nama = el('input', { placeholder: 'nama gambar', style: 'width:140px' });
      const f = el('input', { type: 'file', accept: 'image/*', onchange: async e => {
        const file = e.target.files[0]; if (!file) return;
        const slug = (nama.value || 'gambar').toLowerCase().replace(/[^a-z0-9]+/g, '_') + '_' + Date.now().toString(36).slice(-4);
        const jalur = 'aset/dunia/' + awalan + slug + '.webp';
        S.asetBaru[jalur] = await kecilkan(file, lebar, tinggi);
        t.opsi[kunciOpsi].push(buatEntri(jalur, nama.value || 'Gambar')); simpan(); segar(); e.target.value = ''; nama.value = '';
      } });
      segar();
      return el('div', { style: 'border-top:1px solid #EFE8DC;padding:10px 0' }, [el('b', { teks: judul }),
        el('div', { class: 'baris', style: 'margin:6px 0' }, [el('button', { class: 'b2', teks: 'Salin prompt', onclick: () => navigator.clipboard.writeText(prompt) }), nama, f]),
        el('p', { class: 'ket', teks: prompt }), daftar]);
    };
    wadah.appendChild(bagian('Latar "Cari Pak RT" (rasio 3:4)',
      'Ilustrasi kartun flat penuh warna, gaya komik anak, halaman depan rumah kos Indonesia yang ramai: pot tanaman, sepeda, jemuran, kursi, kardus, pohon, warung kecil. Banyak benda kecil untuk tempat bersembunyi. Tanpa tokoh manusia atau kucing, tanpa teks. Rasio 3:4 potret.',
      'cari', 'latar', 900, 1200, j => j, 'cari_'));
    wadah.appendChild(bagian('Gambar "Mewarnai" (persegi)',
      'Halaman mewarnai untuk anak 4-7 tahun: garis luar hitam tebal dan rapi, latar putih polos, tanpa arsiran, tanpa warna, bidang-bidang besar yang tertutup rapat. Objek: [tulis objeknya, mis. Pak RT kucing gemuk memegang kaca pembesar]. Rasio 1:1.',
      'mewarnai', 'gambar', 800, 800, (j, n) => ({ nama: n, img: j }), 'warna_'));
    return wadah;
  }

  // ---------- TAB: Pratinjau & Rekam ----------
  function tabPratinjau(w) {
    const url = S.alamat || 'https://main.littlefindsbylia.my.id/';
    w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '📱 Pratinjau & mode rekam Reel' }),
      el('p', { class: 'ket', html: 'Pratinjau memuat Taman Main yang sudah online. Untuk membuka tema berbayar, masukkan kode dari tab Kode & Rilis di Pojok Orang Tua.<br><b>Mode rekam</b> membuka jendela seukuran HP: ketukan terlihat sebagai lingkaran, tombol orang tua disembunyikan. Rekam layar jendela itu untuk Reel.' }),
      el('div', { class: 'baris' }, [el('a', { href: url, target: '_blank' }, el('button', { class: 'b2', teks: 'Buka di tab baru' })),
        el('button', { class: 'b', teks: '🎬 Buka mode rekam', onclick: () => window.open(url + '?rekam=1', 'rekamTM', 'width=405,height=760') })]),
      el('div', { style: 'margin-top:14px' }, el('div', { class: 'hp' }, el('iframe', { src: url, allow: 'autoplay' })))]));
  }

  // ---------- TAB: Cadangan ----------
  function tabCadangan(w) {
    const f = el('input', { type: 'file', accept: '.json', onchange: async e => {
      try { const d = JSON.parse(await e.target.files[0].text()); if (!d.tema) throw new Error('bukan berkas sumber'); localStorage.setItem('pm_sumber', JSON.stringify(d)); muatSumber(); alert('Sumber dipulihkan.'); tampil(); }
      catch (er) { alert('Gagal: ' + er.message); }
    } });
    w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '💾 Cadangan sumber' }),
      el('p', { class: 'ket', teks: 'Semua perubahan tema tersimpan di peramban ini saja. Ekspor cadangan secara berkala dan simpan di Drive, terutama sebelum ganti laptop atau membersihkan peramban.' }),
      el('div', { class: 'baris' }, [el('button', { class: 'b', teks: 'Ekspor sumber (JSON)', onclick: () => unduh(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }), 'sumber-taman-main-' + tgl() + '.json') }),
        el('label', {}, ['Impor sumber', f])]),
      el('h3', { teks: 'Kembalikan ke bawaan' }),
      el('p', { class: 'ket', teks: 'Mengganti semua perubahan dengan isi bawaan batch 1. Tanda uji kata sandi tetap dipertahankan.' }),
      el('button', { class: 'bahaya', teks: 'Kembalikan ke bawaan', onclick: () => { if (!confirm('Semua perubahan tema akan hilang. Lanjut?')) return; const u = S.uji, vs = S.versiSemua, vk = {}; S.tema.forEach(t => vk[t.id] = t.versiKode); S = salin(window.TM_SUMBER); S.uji = u; S.versiSemua = vs; S.tema.forEach(t => { if (vk[t.id]) t.versiKode = vk[t.id]; }); simpan(); muatSumber(); tampil(); } })]));
  }

  window.PM = {
    get S() { return S; }, el, ASET, srcIkon, srcItem, muatGambar, unduh, tgl, temaById, duniaDari, NAMA_DUNIA, MESIN, MESIN2, simpan,
    paketAkses, buatKartu, mintaSandi: (w, f) => mintaSandi(w, f), segar: () => tampil(), keTab: id => { tab = id; tampil(); }
  };
  muatSumber(); tampil();
})();
