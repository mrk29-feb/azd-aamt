/* Pabrik Cerita · dapur Rumah Cerita di Taman Main: jilid cerita pilih jalur, gambar latar, produk lain, kode & rilis, kartu akses, promosi, cadangan.
   Tidak ada AI di sini: dasbor menulis prompt untuk disalin ke Gemini atau Claude, lalu memeriksa JSON yang ditempel kembali. */
(function () {
  'use strict';
  const ASET = 'https://raw.githubusercontent.com/littlefindsbylia/taman-main/main/';
  const REPO = 'littlefindsbylia/taman-main', KUNCI_TOKEN = 'rahasia_token_taman_main';
  const D = window.CERITA_BAWAAN, R = window.RilisCerita, V = window.ValidasiCerita, P = window.PromoCerita, L = window.LembarHidup, T = window.TokohCerita, LT = window.LembarTambah;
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
  const salinTeks = async (t, tombol) => { try { await navigator.clipboard.writeText(t); } catch (e) { const ta = el('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); } if (tombol) { const a = tombol.textContent; tombol.textContent = 'Tersalin ✓'; setTimeout(() => tombol.textContent = a, 1400); } };
  const rp = n => 'Rp' + Math.round(n || 0).toLocaleString('id-ID');

  // ---------- sumber ----------
  let S;
  function muat() {
    try { S = JSON.parse(localStorage.getItem('pc_sumber') || 'null'); } catch (e) { S = null; }
    S = S || {};
    S.harga = S.harga || {}; S.beli = S.beli || {}; S.versi = S.versi || {}; S.jilid = S.jilid || {}; S.gambarTerbit = S.gambarTerbit || {};
    S.tokohPose = S.tokohPose || {}; S.tautan = S.tautan || {}; S.alamat = S.alamat || 'https://main.littlefindsbylia.my.id/';
    if (!S.uji) { try { const pm = JSON.parse(localStorage.getItem('pm_sumber') || 'null'); if (pm && pm.uji) S.uji = pm.uji; if (pm && pm.tautan && pm.tautan.lynk && !S.tautan.lynk) S.tautan.lynk = pm.tautan.lynk; } catch (e) {} }
  }
  function simpan() { try { localStorage.setItem('pc_sumber', JSON.stringify(S)); } catch (e) { alert('Penyimpanan peramban penuh. Ekspor cadangan dulu.'); } }
  const jilidSemua = () => R.semuaJilid(S, D);
  const produkSemua = () => R.daftarProduk(S, D);
  const semuaLembar = () => D.warnai.lembar.concat(S.lembarTambahan || []);

  // ---------- gambar latar (IndexedDB) ----------
  let dbJanji = null;
  function db() {
    if (!dbJanji) dbJanji = new Promise((ok, gagal) => { const r = indexedDB.open('pabrik_cerita', 1); r.onupgradeneeded = () => r.result.createObjectStore('gambar'); r.onsuccess = () => ok(r.result); r.onerror = () => gagal(r.error); });
    return dbJanji;
  }
  async function gbrAmbil(k) { const d = await db(); return new Promise(ok => { const r = d.transaction('gambar').objectStore('gambar').get(k); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); }); }
  async function gbrTaruh(k, v) { const d = await db(); return new Promise(ok => { const t = d.transaction('gambar', 'readwrite'); v ? t.objectStore('gambar').put(v, k) : t.objectStore('gambar').delete(k); t.oncomplete = () => ok(); }); }
  async function gbrKunci() { const d = await db(); return new Promise(ok => { const r = d.transaction('gambar').objectStore('gambar').getAllKeys(); r.onsuccess = () => ok(r.result || []); r.onerror = () => ok([]); }); }
  async function keWebp(file) {
    const img = await new Promise((ok, gagal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = gagal; i.src = URL.createObjectURL(file); });
    const c = el('canvas'); c.width = 1600; c.height = 900; const x = c.getContext('2d');
    const r = Math.max(1600 / img.width, 900 / img.height); x.drawImage(img, (1600 - img.width * r) / 2, (900 - img.height * r) / 2, img.width * r, img.height * r);
    return new Promise(ok => c.toBlob(b => ok(b), 'image/webp', 0.82));
  }

  // ---------- daftar emoji Taman Main ----------
  let EMOJI = null;
  async function emoji() {
    if (EMOJI) return EMOJI;
    try { EMOJI = Object.keys(await (await fetch(ASET + 'aset/emoji/daftar.json', { cache: 'no-cache' })).json()); } catch (e) { EMOJI = []; }
    return EMOJI;
  }

  // ---------- prompt untuk AI ----------
  const TOKOH = 'pak_rt (kucing oranye pendongeng, hanya mengeong "Mrrp", "Mrreow", "Mrrr"), pipit (anak perempuan berkuncir dua, polos, suka bertanya), dodo (pemuda berhoodie kuning, panik, rencananya sering gagal, lucu), tata (perempuan berhijab hijau dan berkacamata, rapi, logis, suka menghitung), bu_sigap (ibu Dodo, celemek, cekatan memecahkan masalah), mbah_kapan (nenek berkebaya, penyayang, selalu bertanya "Kapan?"), pak_irit (ayah Dodo berkumis dan bersarung, super hemat, suka menawar), bu_tagih (ibu kos berol rambut pink, membawa buku tagihan, tegas, memanggil "Nak")';
  function promptJilid(n, ide, daftarEmoji) {
    const lalu = jilidSemua().filter(j => j.jilid < n);
    const ringkasLalu = lalu.length ? lalu.map(j => 'Jilid ' + j.jilid + ' "' + j.judul + '": ' + j.sinopsis.replace(/\{nama\}/g, 'tokoh utama') + ' Benda: ' + Object.values(j.benda || {}).map(b => b.nama).join(', ') + '.').join('\n') : '(belum ada)';
    const contoh = { v: 1, id: 'jld' + n, jilid: n, judul: 'Judul Jilid', sinopsis: 'Satu atau dua kalimat. Pakai {nama} untuk nama anak.', usia: '5 sampai 9 tahun', warna: ['#C0612B', '#FFC98A'],
      latar: { pasar_pagi: { nama: 'Pasar pagi', suasana: 'pagi', warna: ['#8FD3F4', '#E8F8FF', '#D9A066'], hiasan: ['apel', 'keranjang'], prompt: 'a busy traditional Indonesian morning market with fruit stalls, baskets, soft morning light' } },
      benda: { senter: { nama: 'Senter', ikon: 'lampu', ket: 'Terang untuk tempat gelap.' } },
      lencana: { l_p1: { nama: 'Penjelajah Pasar', ikon: 'bintang', ket: 'Menyelesaikan Petualangan 1', syarat: { jenis: 'petualangan', id: 'p1' } } },
      petualangan: [{ id: 'p1', judul: 'Judul Petualangan', ringkas: 'Satu kalimat.', ikon: 'toko', warna: ['#2F8F4E', '#A7E38E'], bab: [{ id: 'p1b1', judul: 'Judul Bab', mulai: 'a1', simpul: {
        a1: { latar: 'pasar_pagi', kamera: 'kanan', tokoh: ['hero', 'pipit', 'pak_rt'], dialog: [['narator', 'Kalimat narator.'], ['pipit', '{nama}, lihat itu!']], ke: 'a2' },
        a2: { latar: 'pasar_pagi', kamera: 'dekat', tokoh: ['hero', 'pipit'], dialog: [['pipit', 'Kita ke mana?']], pilihan: [{ teks: 'Ke kios buah', ikon: 'apel', ke: 'a3' }, { teks: 'Pakai senter', ikon: 'lampu', ke: 'a4', perlu: 'senter' }] },
        a3: { latar: 'pasar_pagi', kamera: 'jauh', tokoh: ['hero'], dialog: [['narator', '...']], rintangan: { mesin: 'tangkap', soal: 'Tangkap apelnya!', item: ['apel', 'jeruk', 'pisang'], opsi: {}, ke: 'a5' } },
        a9: { latar: 'pasar_pagi', kamera: 'jauh', tokoh: ['hero', 'pipit'], dialog: [['narator', '...']], akhir: { id: 'e1', judul: 'Judul Akhir', ikon: 'piala', jenis: 'emas', pesan: 'Satu kalimat pesan baik.' } } } }] }] };
    return [
      'Kamu penulis cerita anak berbahasa Indonesia untuk aplikasi Taman Main (little finds by Lia). Tulis SATU jilid "cerita pilih jalur" interaktif untuk anak 5 sampai 9 tahun. Anak menjadi tokoh utama (hero) dengan nama panggilannya sendiri, ditulis {nama}.',
      '',
      'IDE JILID INI: ' + (ide || 'bebas, tetap di dunia Kos Tanggal Tua, hangat, lucu, dan menyelipkan pelajaran kecil (berbagi, menabung, sabar, jujur, berani).'),
      'JILID SEBELUMNYA (jaga kesinambungan, jangan mengulang):', ringkasLalu,
      '',
      'TOKOH YANG BOLEH TAMPIL (pakai id ini persis): hero (si anak), ' + TOKOH + '. Penutur dialog boleh juga "narator".',
      '',
      'STRUKTUR WAJIB',
      '- Tepat 3 petualangan, masing-masing tepat 3 bab. Bab terbuka berurutan seperti level.',
      '- Setiap bab 8 sampai 12 simpul, minimal 2 akhir cerita (3 lebih baik), minimal 2 simpul pilihan, dan 1 rintangan.',
      '- Jalur terpendek dari mulai sampai akhir minimal 4 simpul. Tidak boleh ada jalan buntu: setiap simpul harus bisa mencapai akhir.',
      '- Setiap simpul punya TEPAT SATU dari: "ke" (lanjut otomatis), "pilihan" (2 atau 3 pilihan), "rintangan", atau "akhir".',
      '- Pilihan boleh punya "perlu": id benda. Simpul itu wajib punya minimal satu pilihan tanpa "perlu". Benda yang diperlukan harus bisa didapat lebih dulu (bab ini atau bab sebelumnya) lewat "dapat" di sebuah simpul.',
      '- Dialog maksimal 4 baris per simpul, setiap baris maksimal 160 huruf. Kalimat pendek, mudah dibaca anak. Teks pilihan maksimal 40 huruf.',
      '- id akhir unik di seluruh jilid (e1, e2, dan seterusnya). jenis akhir: "emas" (pilihan paling bijak), "perak", atau "lucu". Semua akhir tetap ramah anak, tidak ada yang menakutkan atau menghukum.',
      '- kamera: kiri, kanan, dekat, jauh, atau diam. efek (opsional): gelap, goyang, kilau, hujan, malam. tokoh di layar maksimal 4.',
      '- rintangan.mesin hanya boleh: cari (opsi.objek: 4 sampai 6 id gambar tempat Pak RT bersembunyi, item kosong), pancing (item: 4 sampai 6 id gambar), labirin (opsi.tujuan: id gambar, opsi.namaTujuan: teks, opsi.ronde: 1 atau 2, item kosong), balon, tangkap, pasangan, bayangan, dengar (item: 4 sampai 6 id gambar).',
      '- latar: 12 sampai 20 latar, id huruf kecil_garis_bawah. warna: 3 kode warna [langit atas, langit bawah, tanah] untuk cadangan bila gambar belum ada. hiasan: 2 sampai 4 id gambar. prompt: deskripsi pemandangan dalam BAHASA INGGRIS untuk dibuatkan gambar latar (tanpa tokoh, tanpa teks).',
      '- benda: 8 sampai 12 benda temuan. lencana: 5 sampai 7, syarat.jenis: "petualangan" (id petualangan), "akhir" (id akhir), "akhir_semua", atau "benda_semua".',
      '- ikon dan hiasan hanya boleh memakai id gambar dari daftar di bawah, atau satu emoji biasa (misalnya 🗺️) bila tidak ada yang cocok.',
      '- Jangan pakai tanda pisah panjang (— atau –). Pakai koma atau titik. Tanda hubung hanya untuk kata ulang (kupu-kupu).',
      '- Jangan menyebut merek, kekerasan, hantu menakutkan, atau hal yang tidak pantas untuk anak.',
      '- id jilid "jld' + n + '", "jilid": ' + n + '. id petualangan p1, p2, p3. id bab p1b1, p1b2, dan seterusnya. id simpul pendek dan unik di dalam bab.',
      '',
      'DAFTAR ID GAMBAR YANG TERSEDIA:', daftarEmoji.join(', '),
      '',
      'CONTOH BENTUK (hanya potongan, isi lengkapnya jauh lebih panjang):', JSON.stringify(contoh),
      '',
      'Keluarkan HANYA satu objek JSON yang valid, tanpa penjelasan, tanpa ```.'
    ].join('\n');
  }
  const GAYA_GAMBAR = "Children's storybook background illustration, flat 2D cartoon style with thick rounded dark plum outlines (#3A222E), warm cheerful soft colors, simple shapes, gentle shading, Indonesian setting. Wide 16:9 landscape, 1600x900. No characters, no people, no animals in the foreground, no text, no letters, no logos. Keep the lower third fairly simple so characters can stand there. Scene: ";
  const promptGambar = l => GAYA_GAMBAR + l.prompt + '. Mood: ' + (l.suasana || 'cheerful') + '.';

  // ---------- kata sandi utama ----------
  let MASTER = '';
  function mintaSandi(w, lanjut) {
    if (MASTER) return lanjut();
    const inp = el('input', { type: 'password', placeholder: 'kata sandi utama', autocomplete: 'off', style: 'min-width:240px' }), ps = el('div', { class: 'pesan' });
    const ok = async () => {
      const v = inp.value; if (v.length < 8) { ps.className = 'pesan galat'; ps.textContent = 'Minimal 8 karakter.'; return; }
      const u = await R.uji(v);
      if (S.uji && S.uji !== u) { ps.className = 'pesan galat'; ps.textContent = 'Kata sandi berbeda dengan yang dipakai di Pabrik Main atau rilis sebelumnya. Periksa lagi.'; return; }
      MASTER = v; S.uji = u; simpan(); lanjut();
    };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
    w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '🔑 Kata sandi utama' }),
      el('p', { class: 'ket', html: 'Pakai <b>kata sandi utama yang sama dengan Pabrik Main</b>. Kode akses produk cerita dihitung dari kata sandi ini dan <b>tidak disimpan</b> di mana pun. Kunci Induk tetap hanya membuka tiga gerbang, tidak membuka produk cerita.' }),
      el('div', { class: 'baris' }, [inp, el('button', { class: 'b', teks: 'Buka', onclick: ok })]), ps]));
    setTimeout(() => inp.focus(), 50);
  }

  // ---------- navigasi ----------
  const TAB = [['jilid', '📖 Jilid cerita'], ['gambar', '🖼️ Gambar latar'], ['tokoh', '🧑 Tokoh'], ['lain', '🧩 Kuis, warnai, suara'], ['kode', '🔑 Kode & Rilis'], ['kartu', '🪪 Kartu akses'], ['promosi', '📣 Promosi'], ['cadangan', '💾 Cadangan']];
  let tab = 'jilid', jilidAktif = 'jld1';
  function tampil() {
    const nav = $('#nav'); nav.innerHTML = '';
    TAB.forEach(([k, n]) => nav.appendChild(el('button', { class: tab === k ? 'aktif' : '', teks: n, onclick: () => { tab = k; tampil(); } })));
    const w = $('#isi'); w.innerHTML = '';
    ({ jilid: tabJilid, gambar: tabGambar, tokoh: tabTokoh, lain: tabLain, kode: tabKode, kartu: tabKartu, promosi: tabPromosi, cadangan: tabCadangan })[tab](w);
  }
  const pilihJilid = (onubah) => {
    const s = el('select', { onchange: e => { jilidAktif = e.target.value; onubah(); } }, jilidSemua().map(j => el('option', { value: j.id, teks: 'Jilid ' + j.jilid + ': ' + j.judul })));
    s.value = jilidAktif; if (!jilidSemua().some(j => j.id === jilidAktif)) jilidAktif = (jilidSemua()[0] || {}).id;
    return s;
  };

  // ---------- TAB: Jilid ----------
  function tabJilid(w) {
    const j = jilidSemua().find(x => x.id === jilidAktif) || jilidSemua()[0];
    w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '📖 Jilid cerita pilih jalur' }),
      el('p', { class: 'ket', teks: 'Setiap jilid berisi 3 petualangan, masing-masing 3 bab yang terbuka seperti level. Jilid 1 sudah tersedia. Untuk jilid berikutnya, salin prompt di bawah ke Gemini atau Claude, tempel hasil JSON-nya, lalu periksa.' }),
      el('div', { class: 'baris' }, [pilihJilid(tampil), j ? el('button', { class: 'b2', teks: 'Unduh JSON jilid ini', onclick: () => unduh(new Blob([JSON.stringify(j, null, 1)], { type: 'application/json' }), j.id + '.json') }) : null,
        j && S.jilid[j.id] ? el('button', { class: 'bahaya', teks: j.id === 'jld1' ? 'Kembali ke Jilid 1 bawaan' : 'Hapus jilid ini', onclick: () => { if (!confirm('Yakin?')) return; delete S.jilid[j.id]; simpan(); jilidAktif = 'jld1'; tampil(); } }) : null])]));
    if (j) laporanJilid(w, j);
    // buat jilid baru
    const n = Math.max(0, ...jilidSemua().map(x => x.jilid)) + 1;
    const nomor = el('input', { type: 'number', value: n, min: 1, style: 'width:70px' }), ide = el('textarea', { rows: 3, placeholder: 'Ide jilid (opsional), misalnya: warga kos berlibur ke kebun teh, belajar sabar dan berbagi.' });
    const tempel = el('textarea', { rows: 8, placeholder: 'Tempel JSON hasil AI di sini' }), hasil = el('div');
    w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '✨ Jilid baru dari AI' }),
      el('div', { class: 'baris' }, [el('label', {}, ['Nomor jilid', nomor]), el('button', { class: 'b', teks: 'Salin prompt jilid', onclick: async e => salinTeks(promptJilid(+nomor.value || n, ide.value.trim(), await emoji()), e.target) }),
        el('button', { class: 'b2', teks: 'Lihat prompt', onclick: async () => { hasil.innerHTML = ''; hasil.appendChild(el('pre', { class: 'teks', teks: promptJilid(+nomor.value || n, ide.value.trim(), await emoji()) })); } })]),
      ide, el('h3', { teks: 'Tempel hasil' }), tempel,
      el('div', { class: 'baris', style: 'margin-top:8px' }, [el('button', { class: 'b', teks: 'Periksa', onclick: async () => {
        hasil.innerHTML = '';
        let data; try { data = JSON.parse(tempel.value.trim().replace(/^```(json)?/i, '').replace(/```$/, '')); } catch (e) { hasil.appendChild(el('p', { class: 'galat', teks: 'JSON tidak valid: ' + e.message })); return; }
        const v = V.validasiJilid(data, { emoji: await emoji() });
        hasil.appendChild(daftarHasil(v));
        if (!v.galat.length) hasil.appendChild(el('button', { class: 'b', teks: 'Simpan sebagai Jilid ' + data.jilid, onclick: () => {
          if (S.jilid[data.id] && !confirm('Jilid ' + data.jilid + ' sudah ada. Timpa?')) return;
          S.jilid[data.id] = data; simpan(); jilidAktif = data.id; tampil();
        } }));
        else hasil.appendChild(el('p', { class: 'ket', teks: 'Salin daftar masalah di atas ke AI yang sama dan minta ia memperbaiki JSON-nya, lalu tempel lagi.' }));
      } })]), hasil]));
  }
  function daftarHasil(v) {
    return el('div', {}, [
      v.galat.length ? el('p', { class: 'galat', teks: '❌ ' + v.galat.length + ' masalah harus diperbaiki:' }) : el('p', { class: 'ok', teks: '✅ Lolos pemeriksaan: tidak ada jalan buntu, semua simpul terjangkau, semua akhir bisa dicapai.' }),
      v.galat.length ? el('ul', { class: 'galat-daftar' }, v.galat.slice(0, 60).map(g => el('li', { teks: g }))) : null,
      v.peringatan.length ? el('p', { class: 'ket', teks: '⚠️ Catatan (boleh dibiarkan):' }) : null,
      v.peringatan.length ? el('ul', { class: 'peringatan-daftar' }, v.peringatan.slice(0, 40).map(g => el('li', { teks: g }))) : null,
      v.ringkas && v.ringkas.bab ? el('p', { class: 'ket', teks: v.ringkas.petualangan + ' petualangan · ' + v.ringkas.bab + ' bab · ' + v.ringkas.simpul + ' simpul · ' + v.ringkas.akhir + ' akhir · ' + v.ringkas.rintangan + ' rintangan · ' + v.ringkas.benda + ' benda · ' + v.ringkas.lencana + ' lencana · ' + v.ringkas.latar + ' latar' }) : null]);
  }
  async function laporanJilid(w, j) {
    const k = el('div', { class: 'kartu' }, [el('h2', { teks: 'Jilid ' + j.jilid + ': ' + j.judul }), el('p', { class: 'ket', teks: j.sinopsis.replace(/\{nama\}/g, '(nama anak)') })]);
    w.appendChild(k);
    k.appendChild(daftarHasil(V.validasiJilid(j, { emoji: await emoji() })));
    j.petualangan.forEach((p, pi) => {
      k.appendChild(el('h3', { teks: 'Petualangan ' + (pi + 1) + ': ' + p.judul }));
      p.bab.forEach(b => {
        const det = el('details', {}, [el('summary', { teks: b.id + ' · ' + b.judul + ' (' + Object.keys(b.simpul).length + ' simpul, ' + Object.values(b.simpul).filter(s => s.akhir).length + ' akhir)' })]);
        const alur = el('div', { class: 'alur' });
        Object.entries(b.simpul).forEach(([id, s]) => {
          const ar = s.pilihan ? s.pilihan.map(o => '→ ' + o.ke + ' "' + o.teks + '"' + (o.perlu ? ' (perlu ' + o.perlu + ')' : '')).join('\n') : s.ke ? '→ ' + s.ke : s.rintangan ? '🎮 ' + s.rintangan.mesin + ' → ' + s.rintangan.ke : '';
          alur.appendChild(el('div', { class: 'simpul' }, [el('b', { teks: id + (id === b.mulai ? ' (mulai)' : '') }), ' · ' + s.latar + (s.dapat ? ' · 🎒 ' + s.dapat : ''), el('br'),
            el('span', { teks: s.dialog.map(d => d[0] + ': ' + d[1].replace(/\{nama\}/g, 'Lia')).join(' / ').slice(0, 220) }), el('br'),
            s.akhir ? el('span', { class: 'akhir', teks: '🏁 ' + s.akhir.id + ' ' + s.akhir.judul + ' (' + s.akhir.jenis + ')' }) : el('span', { class: s.rintangan ? 'rin' : '', style: 'white-space:pre-line', teks: ar })]));
        });
        det.appendChild(alur); k.appendChild(det);
      });
    });
  }

  // ---------- TAB: Gambar latar ----------
  async function tabGambar(w) {
    const j = jilidSemua().find(x => x.id === jilidAktif) || jilidSemua()[0];
    const semuaPrompt = () => Object.entries(j.latar).map(([id, l]) => id + '.webp\n' + promptGambar(l)).join('\n\n');
    const massal = el('input', { type: 'file', accept: 'image/*', multiple: true }), ps = el('div', { class: 'pesan' });
    massal.addEventListener('change', async () => {
      let n = 0;
      for (const f of massal.files) { const id = f.name.replace(/\.[^.]+$/, '').toLowerCase(); if (!j.latar[id]) continue; await gbrTaruh(j.id + '/' + id, await keWebp(f)); n++; }
      ps.className = 'pesan ok'; ps.textContent = n + ' gambar tersimpan. Nama file yang tidak cocok dengan id latar dilewati.'; tampil();
    });
    w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '🖼️ Gambar latar (Gemini)' }),
      el('p', { class: 'ket', teks: 'Salin prompt tiap latar ke Gemini, unduh gambarnya, lalu unggah di sini. Gambar otomatis dipotong 1600×900 dan diubah ke WebP. Latar yang belum punya gambar tetap tampil dengan langit warna dan hiasan, jadi cerita tetap bisa dimainkan.' }),
      el('div', { class: 'baris' }, [pilihJilid(tampil), el('button', { class: 'b2', teks: 'Salin semua prompt', onclick: e => salinTeks(semuaPrompt(), e.target) }),
        el('label', {}, ['Unggah banyak sekaligus (nama file = id latar, mis. kos_sore.png)', massal])]), ps]));
    const k = el('div', { class: 'kartu' }); w.appendChild(k);
    for (const [id, l] of Object.entries(j.latar)) {
      const blob = await gbrAmbil(j.id + '/' + id), terbit = S.gambarTerbit[j.id + '/' + id];
      const thumb = blob ? el('img', { class: 'thumb', src: URL.createObjectURL(blob) }) : el('div', { class: 'thumb', style: 'background:linear-gradient(180deg,' + l.warna[0] + ',' + l.warna[1] + ' 70%,' + l.warna[2] + ' 70%)' });
      const up = el('input', { type: 'file', accept: 'image/*' });
      up.addEventListener('change', async () => { if (!up.files[0]) return; await gbrTaruh(j.id + '/' + id, await keWebp(up.files[0])); tampil(); });
      k.appendChild(el('div', { class: 'latar-baris' }, [el('div', {}, [thumb, el('div', { class: 'ket', teks: blob ? (terbit ? 'tersimpan, sudah terbit' : 'tersimpan, belum didorong') : terbit ? 'sudah terbit (tidak ada di peramban ini)' : 'belum ada gambar' })]),
        el('div', {}, [el('b', { teks: id + ' · ' + l.nama }), el('div', { class: 'prompt', teks: promptGambar(l) }),
          el('div', { class: 'baris', style: 'margin-top:6px' }, [el('button', { class: 'b2', teks: 'Salin prompt', onclick: e => salinTeks(promptGambar(l), e.target) }), up,
            blob ? el('button', { class: 'bahaya', teks: 'Hapus', onclick: async () => { await gbrTaruh(j.id + '/' + id, null); tampil(); } }) : null])])]));
    }
  }

  // ---------- TAB: tokoh (avatar dari Pustaka ilustrasi Pabrik Lembar) ----------
  let PUSTAKA = null;
  async function pustaka(segar) { if (!PUSTAKA || segar) PUSTAKA = await T.bacaPustaka(); return PUSTAKA; }
  async function tabTokoh(w) {
    const data = await pustaka(true), petaKini = T.peta(data, S.tokohPose);
    const jumlah = Object.keys(petaKini).length;
    w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '🧑 Avatar tokoh di Rumah Cerita' }),
      el('p', { class: 'ket', html: 'Gambar tokoh diambil dari <b>Pustaka ilustrasi Pabrik Lembar</b> di browser ini (gambar berlatar transparan yang sudah Anda unggah di sana). Tiap tokoh bisa punya pose per suasana: tokoh yang sedang bicara berganti pose sesuai kalimatnya (tanda seru jadi senang, tanda tanya jadi berpikir, "Wah!" jadi kaget). Pose yang belum ada otomatis memakai pose Biasa. Tokoh tanpa gambar sama sekali tetap memakai gambar lama.' }),
      el('p', { class: 'ket', html: 'Pose yang belum dibuat: buka <a href="lembar.html" target="_blank">Pabrik Lembar</a>, tombol <b>Kelola pustaka</b>, salin prompt pose (misalnya <b>pakirit_senyum</b> atau <b>anak_perempuan_biasa</b>), buat di Gemini, lalu unggah dengan nama file sesuai ID. Setelah itu muat ulang halaman ini.' }),
      el('p', { class: 'ket', teks: jumlah ? jumlah + ' tokoh punya gambar dari pustaka.' : 'Belum ada gambar tokoh di pustaka browser ini. Pakai browser yang sama dengan Pabrik Lembar.' })]));
    const tabel = el('table', {}, [el('tr', {}, [el('th', { teks: 'Tokoh' }), ...T.SUASANA.map(([, n]) => el('th', { teks: n }))])]);
    T.TOKOH.forEach(([id, nama, pid]) => {
      const ps = T.pose(pid, data), auto = T.otomatis(ps), pilih = petaKini[id] || {};
      const belum = ps.filter(p => !p.ada).map(p => p.id);
      const baris = el('tr', {}, [el('td', {}, [el('b', { teks: nama }), el('div', { class: 'ket', teks: ps.length ? (ps.length - belum.length) + ' dari ' + ps.length + ' pose ada' + (belum.length ? '. Belum: ' + belum.join(', ') : '') : 'belum ada pose di pustaka' })])]);
      T.SUASANA.forEach(([su]) => {
        const nilai = (S.tokohPose[id] || {})[su];
        const sel = el('select', { onchange: e => { S.tokohPose[id] = S.tokohPose[id] || {}; if (e.target.value === '__auto') delete S.tokohPose[id][su]; else S.tokohPose[id][su] = e.target.value; simpan(); tampil(); } },
          [el('option', { value: '__auto', teks: 'otomatis' + (auto[su] ? ': ' + auto[su] : su === 'biasa' ? '' : ': pakai Biasa') }), el('option', { value: '', teks: 'jangan pakai' }), ...ps.filter(p => p.ada).map(p => el('option', { value: p.id, teks: p.id }))]);
        sel.value = nilai === undefined ? '__auto' : nilai;
        const gb = pilih[su] && data[pilih[su]] ? el('img', { src: data[pilih[su]], style: 'width:84px;height:84px;object-fit:contain;display:block;background:#F6F1E8;border-radius:10px;margin-bottom:4px' }) : el('div', { class: 'ket', teks: su === 'biasa' ? 'gambar lama' : 'pakai Biasa' });
        baris.appendChild(el('td', {}, [gb, sel]));
      });
      tabel.appendChild(baris);
    });
    w.appendChild(el('div', { class: 'kartu', style: 'overflow:auto' }, [tabel]));
    const ps = el('div', { class: 'pesan' });
    w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '🚀 Dorong avatar ke Taman Main' }),
      el('p', { class: 'ket', teks: 'Tidak perlu kata sandi utama: gambar tokoh tidak dikunci. Bangun & dorong di tab Kode & Rilis juga ikut mengirim avatar ini.' }),
      tokenGH() ? el('button', { class: 'b', teks: '🚀 Dorong avatar saja', onclick: async e => {
        if (!jumlah) return alert('Belum ada gambar tokoh di pustaka browser ini.');
        e.target.disabled = true; ps.className = 'pesan';
        try { const h = await dorong(t => ps.textContent = t, { hanyaTokoh: true }); ps.className = 'pesan ok'; ps.textContent = h.ubah ? 'Terkirim: ' + h.ubah + ' file. Avatar baru muncul di Rumah Cerita dalam 1 sampai 2 menit.' : 'Tidak ada perubahan.'; }
        catch (er) { ps.className = 'pesan galat'; ps.textContent = 'Gagal: ' + er.message; }
        e.target.disabled = false; } }) : el('p', { class: 'ket', teks: 'Isi token GitHub dulu di tab Kode & Rilis.' }), ps]));
  }
  async function fileTokoh(lapor) { const data = await pustaka(); return T.siapkanFile(data, S.tokohPose, lapor); }

  // ---------- TAB: produk lain ----------
  function tabLain(w) {
    const ka = D.kuisAnak, kd = D.kuisDewasa;
    w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '🔮 Kuis Kepribadian (KUIS1)' }),
      el('p', { class: 'ket', teks: 'Kuis tokoh Kos Tanggal Tua gratis untuk dicoba (bagus untuk dibagikan ke story). Kode KUIS1 membuka tiga kuis anak lainnya dan tiga kuis orang tua. Nama MBTI tidak dipakai. Butir soal orang tua memakai IPIP 50 butir (domain publik).' }),
      el('h3', { teks: ka.judul + ' (' + ka.soal.length + ' soal, ' + Object.keys(ka.hasil).length + ' hasil)' }),
      el('ol', {}, ka.soal.map(s => el('li', { teks: s.t + ' ' + s.o.map(o => '[' + o.t + ']').join(' ') }))),
      el('h3', { teks: kd.judul + ' (' + kd.butir.length + ' butir)' }), el('p', { class: 'ket', teks: kd.catatan }),
      ...(D.kuisLain || []).map(k => el('details', {}, [el('summary', { teks: (k.untuk === 'dewasa' ? 'Orang tua: ' : 'Anak: ') + k.judul + ' (' + k.soal.length + ' soal, ' + Object.keys(k.hasil).length + ' hasil: ' + Object.values(k.hasil).map(h => h.nama).join(', ') + ')' }),
        el('ol', {}, k.soal.map(s => el('li', { teks: s.t + ' ' + s.o.map(o => '[' + o.t + ']').join(' ') })))]))]));
    const kw = el('div', { class: 'kartu' }, [el('h2', { teks: '🖍️ Warnai lalu Hidup (HIDUP1) · ' + semuaLembar().length + ' lembar' }),
      el('p', { class: 'ket', teks: 'Lembar punya kotak hitam di keempat sudut supaya foto bisa diluruskan otomatis. Lembar ikan gratis dicoba, sisanya dibuka kode HIDUP1. Ketuk lembar untuk melihat pratinjau geraknya dengan warna contoh. Aplikasi juga bisa mencetak lembarnya sendiri, jadi PDF di bawah opsional (misalnya untuk bonus produk cetak).' }),
      el('div', { class: 'baris' }, [el('button', { class: 'b', teks: 'Unduh PDF semua lembar (A4)', onclick: pdfLembar })])]);
    const gerakan = el('div');
    const rak = el('div', { class: 'baris', style: 'align-items:flex-start;margin-top:10px' });
    semuaLembar().forEach(lb => {
      const c = el('canvas', { width: 180, height: 255, style: 'border:1px solid #E3D9C8;border-radius:8px;cursor:pointer', title: 'Lihat geraknya' });
      document.fonts.ready.then(() => L.gambarLembar(c.getContext('2d'), lb, { skala: 0.18, tebal: 10 }));
      c.addEventListener('click', () => pratinjauLembar(gerakan, lb));
      rak.appendChild(el('div', { style: 'width:180px' }, [c, el('div', { class: 'ket', teks: lb.nama + (lb.cicip ? ' (gratis)' : '') + (lb.tambahan ? ' · tambahan' : '') })]));
    });
    kw.appendChild(gerakan); kw.appendChild(rak); w.appendChild(kw);
    w.appendChild(kartuTambahLembar());
    w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '🎙️ Buku Suaraku (SUARA1)' }),
      el('p', { class: 'ket', teks: 'Anak merekam suaranya per halaman. Rekaman tersimpan di HP saja dan bisa dijadikan video untuk dikirim ke keluarga. Buku pertama gratis.' }),
      ...D.suara.buku.map(b => el('details', {}, [el('summary', { teks: b.judul + (b.cicip ? ' (gratis)' : '') + ' · ' + b.hal.length + ' halaman' }), el('ol', {}, b.hal.map(h => el('li', { teks: h.teks })))]))]));
    w.appendChild(el('div', { class: 'kartu' }, [el('p', { class: 'ket', teks: 'Isi kuis, lembar warnai, dan buku suara ada di data/cerita_lain.js. Ubah di sana bila ingin menambah soal, lembar, atau buku, lalu Bangun & dorong lagi.' })]));
  }
  // pratinjau gerak satu lembar dengan warna contoh
  let hentiGerak = null;
  function pratinjauLembar(wadah, lb) {
    if (hentiGerak) hentiGerak();
    wadah.innerHTML = '';
    const kv = el('canvas', { width: 480, height: 600, style: 'border-radius:14px;background:#fff;max-width:100%' });
    wadah.appendChild(el('div', { class: 'baris', style: 'align-items:flex-start;margin:8px 0' }, [kv,
      el('div', {}, [el('b', { teks: lb.nama }), el('p', { class: 'ket', teks: 'Warna di sini hanya contoh. Di Taman Main, warnanya diambil dari foto hasil mewarnai si kecil.' }),
        el('button', { class: 'b2', teks: 'Tutup pratinjau', onclick: () => { if (hentiGerak) hentiGerak(); wadah.innerHTML = ''; } })])]));
    try { hentiGerak = LT.pratinjauGerak(kv, lb); } catch (e) { wadah.appendChild(el('p', { class: 'ket', teks: 'Pratinjau gagal: ' + e.message })); }
  }

  // ---------- tambah lembar sendiri (SVG) ----------
  let draf = null, porosAktif = null;
  function kartuTambahLembar() {
    const k = el('div', { class: 'kartu' });
    const gambarUlang = () => { const baru = kartuTambahLembar(); k.replaceWith(baru); };
    k.appendChild(el('h2', { teks: '➕ Tambah lembar Warnai lalu Hidup' }));
    k.appendChild(el('p', { class: 'ket', teks: 'Lembar tambahan ikut masuk ke HIDUP1 setelah Bangun & dorong, jadi pembeli lama juga mendapatkannya. Caranya: salin prompt, minta Claude atau ChatGPT membuat SVG lembar mewarnai, lalu tempel kodenya atau unggah file .svg dari aplikasi gambar mana pun. Setiap bentuk tertutup menjadi bagian yang bisa diwarnai dan digerakkan.' }));
    const tema = el('input', { type: 'text', placeholder: 'Tema, misalnya: burung cendrawasih di hutan Papua', style: 'min-width:280px;flex:1' });
    const teks = el('textarea', { rows: 4, placeholder: 'Tempel kode SVG di sini (dimulai dengan <svg ...)', style: 'width:100%;font-family:monospace;font-size:12px' });
    const file = el('input', { type: 'file', accept: '.svg,image/svg+xml' });
    const muatSvg = t => { try { const bagian = LT.dariSvg(t); draf = { id: 'x' + Date.now().toString(36), nama: (tema.value || '').trim().replace(/^./, c => c.toUpperCase()).slice(0, 40) || 'Lembar baru', ikon: 'palet', gerakTokoh: 'goyang', suasana: 'taman', tambahan: true, bagian }; gambarUlang(); } catch (e) { alert(e.message); } };
    file.addEventListener('change', async () => { if (file.files[0]) muatSvg(await file.files[0].text()); });
    k.appendChild(el('div', { class: 'baris' }, [tema, el('button', { class: 'b2', teks: '📋 Salin prompt untuk AI', onclick: e => salinTeks(LT.prompt(tema.value.trim()), e.target) })]));
    k.appendChild(teks);
    k.appendChild(el('div', { class: 'baris' }, [el('button', { class: 'b', teks: 'Pakai kode SVG', onclick: () => teks.value.trim() ? muatSvg(teks.value) : alert('Tempel kode SVG dulu.') }), el('label', {}, ['atau unggah file .svg ', file])]));
    if (draf) k.appendChild(editorLembar(gambarUlang));
    const tambahan = S.lembarTambahan || [];
    if (tambahan.length) {
      k.appendChild(el('h3', { teks: 'Lembar tambahan (' + tambahan.length + ')' }));
      tambahan.forEach((lb, i) => k.appendChild(el('div', { class: 'baris' }, [el('span', { teks: lb.nama + ' · ' + lb.bagian.length + ' bagian' }),
        el('button', { class: 'b2', teks: 'Ubah', onclick: () => { draf = JSON.parse(JSON.stringify(lb)); gambarUlang(); } }),
        el('button', { class: 'b2', teks: 'Hapus', onclick: () => { if (!confirm('Hapus lembar "' + lb.nama + '"? Lembar hilang dari HIDUP1 pada Bangun & dorong berikutnya.')) return; S.lembarTambahan.splice(i, 1); simpan(); tampil(); } })])));
    }
    return k;
  }
  function editorLembar(gambarUlang) {
    const box = el('div', { style: 'border:2px dashed #E3B27A;border-radius:14px;padding:12px;margin-top:12px' });
    const pv = el('canvas', { width: 400, height: 566, style: 'border:1px solid #E3D9C8;border-radius:8px;cursor:crosshair;max-width:100%' });
    const gerakKv = el('canvas', { width: 400, height: 500, style: 'border-radius:8px;background:#fff;max-width:100%' });
    let pilih = null, henti = null;
    const gambarPv = () => {
      const c = pv.getContext('2d'); L.gambarLembar(c, draf, { skala: 0.4, tebal: 8 });
      c.save(); c.scale(0.4, 0.4);
      draf.bagian.forEach(b => { if (b.poros && b.gerak) { c.fillStyle = b === pilih ? '#E8574B' : 'rgba(76,164,165,.8)'; c.beginPath(); c.arc(b.poros[0], b.poros[1], b === pilih ? 14 : 9, 0, 7); c.fill(); } });
      if (pilih) { c.strokeStyle = '#E8574B'; c.lineWidth = 12; c.globalAlpha = 0.55; c.stroke(new Path2D(pilih.d)); }
      c.restore();
    };
    const mulaiGerak = () => { if (henti) henti(); try { henti = LT.pratinjauGerak(gerakKv, draf); } catch (e) { console.warn(e); } };
    pv.addEventListener('click', ev => {
      const r = pv.getBoundingClientRect(), x = (ev.clientX - r.left) * (400 / r.width) / 0.4, y = (ev.clientY - r.top) * (566 / r.height) / 0.4;
      if (porosAktif) { porosAktif.poros = [Math.round(x), Math.round(y)]; porosAktif = null; gambarPv(); mulaiGerak(); return; }
      const c = pv.getContext('2d'); pilih = draf.bagian.slice().reverse().find(b => c.isPointInPath(new Path2D(b.d), x, y) || c.isPointInStroke(new Path2D(b.d), x, y)) || null;
      gambarPv(); baris.forEach(([b, tr]) => tr.style.background = b === pilih ? '#FFF0D6' : '');
    });
    const opsi = (daftar, nilai, ubah) => { const s = el('select', { onchange: e => ubah(e.target.value) }, daftar.map(([v, n]) => el('option', { value: v, teks: n }))); s.value = nilai || ''; return s; };
    const nama = el('input', { type: 'text', value: draf.nama, oninput: e => { draf.nama = e.target.value; } });
    box.appendChild(el('div', { class: 'baris' }, [el('label', {}, ['Nama lembar ', nama]),
      el('label', {}, ['Gerak tokoh ', opsi(LT.GERAK_TOKOH, draf.gerakTokoh, v => { draf.gerakTokoh = v; mulaiGerak(); })]),
      el('label', {}, ['Suasana ', opsi(LT.SUASANA, draf.suasana, v => { draf.suasana = v; mulaiGerak(); })])]));
    box.appendChild(el('p', { class: 'ket', teks: 'Ketuk bagian di gambar kiri untuk menandainya. Bagian "latar" tidak ikut bergerak bersama tokoh (awan, matahari, rumput). Tombol 📍 lalu ketuk gambar untuk memindah titik putar (misalnya pangkal ekor atau pangkal sayap). Gambar kanan menunjukkan geraknya dengan warna contoh.' }));
    box.appendChild(el('div', { class: 'baris', style: 'align-items:flex-start' }, [pv, gerakKv]));
    const tabel = el('table'), baris = [];
    tabel.appendChild(el('tr', {}, ['Bagian', 'Gerak', 'Garis saja', 'Latar', 'Titik putar', ''].map(t => el('th', { teks: t }))));
    draf.bagian.forEach((b, i) => {
      const tr = el('tr', {}, [
        el('td', {}, el('input', { type: 'text', value: b.id, style: 'width:120px', oninput: e => { b.id = e.target.value.toLowerCase().replace(/[^a-z0-9_]+/g, '_') || ('bagian_' + (i + 1)); } })),
        el('td', {}, opsi(LT.GERAK, b.gerak, v => { if (v) { b.gerak = v; if (!b.poros) b.poros = LT.porosTebak(b, [500, 700]); } else { delete b.gerak; } gambarPv(); mulaiGerak(); })),
        el('td', {}, el('input', { type: 'checkbox', checked: !!b.garis, onchange: e => { if (e.target.checked) b.garis = true; else delete b.garis; gambarPv(); mulaiGerak(); } })),
        el('td', {}, el('input', { type: 'checkbox', checked: !!b.lepas, onchange: e => { if (e.target.checked) b.lepas = true; else delete b.lepas; mulaiGerak(); } })),
        el('td', {}, el('button', { class: 'b2', teks: '📍', title: 'Lalu ketuk gambar', onclick: () => { porosAktif = b; if (!b.gerak) { b.gerak = 'goyang'; } pilih = b; gambarPv(); } })),
        el('td', {}, el('button', { class: 'b2', teks: '✕', title: 'Buang bagian ini', onclick: () => { draf.bagian.splice(draf.bagian.indexOf(b), 1); gambarUlang(); } }))]);
      tr.addEventListener('click', ev => { if (ev.target.tagName === 'TD' || ev.target === tr) { pilih = b; gambarPv(); baris.forEach(([bb, t2]) => t2.style.background = bb === pilih ? '#FFF0D6' : ''); } });
      baris.push([b, tr]); tabel.appendChild(tr);
    });
    box.appendChild(el('div', { style: 'max-height:340px;overflow:auto;margin-top:8px' }, tabel));
    box.appendChild(el('div', { class: 'baris', style: 'margin-top:10px' }, [
      el('button', { class: 'b', teks: '💾 Simpan lembar', onclick: () => {
        if (!draf.nama.trim()) return alert('Isi nama lembar dulu.');
        if (!draf.bagian.some(b => !b.garis)) return alert('Belum ada bagian yang bisa diwarnai.');
        const ids = {}; draf.bagian.forEach((b, i) => { b.id = b.id || ('bagian_' + (i + 1)); if (ids[b.id]) b.id += '_' + i; ids[b.id] = 1; });
        S.lembarTambahan = S.lembarTambahan || []; const i = S.lembarTambahan.findIndex(l => l.id === draf.id);
        if (i >= 0) S.lembarTambahan[i] = draf; else S.lembarTambahan.push(draf);
        simpan(); if (henti) henti(); draf = null; alert('Tersimpan. Tekan Bangun & dorong di tab Kode & Rilis supaya lembar ini masuk ke Taman Main.'); tampil(); } }),
      el('button', { class: 'b2', teks: 'Batal', onclick: () => { if (henti) henti(); draf = null; gambarUlang(); } })]));
    document.fonts.ready.then(() => { gambarPv(); mulaiGerak(); });
    return box;
  }
  async function pdfLembar() {
    await document.fonts.ready;
    const { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4' });
    semuaLembar().forEach((lb, i) => {
      const c = el('canvas', { width: 2000, height: 2828 }); L.gambarLembar(c.getContext('2d'), lb, { skala: 2 });
      if (i) doc.addPage(); doc.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297);
    });
    doc.save('Warnai-lalu-Hidup-lembar.pdf');
  }

  // ---------- TAB: Kode & Rilis ----------
  function tabKode(w) {
    mintaSandi(w, async () => {
      w.innerHTML = '';
      const { produk, paket } = produkSemua();
      const tabel = el('table', {}, [el('tr', {}, ['Produk', 'Awalan', 'Kode aktif', 'Harga', 'Tautan beli (lynk)', ''].map(h => el('th', { teks: h })))]);
      for (const x of produk.concat(paket)) {
        const v = x.versi[x.versi.length - 1], kode = await R.kodeProduk(MASTER, x, v);
        const harga = el('input', { type: 'number', value: x.harga, style: 'width:100px', onchange: e => { S.harga[x.id] = +e.target.value || 0; simpan(); } });
        const beli = el('input', { value: x.beli, placeholder: 'https://lynk.id/kap29/…', style: 'min-width:220px', onchange: e => { S.beli[x.id] = e.target.value.trim(); simpan(); } });
        tabel.appendChild(el('tr', {}, [el('td', {}, [el('b', { teks: x.ikon + ' ' + x.nama }), x.isi ? el('div', { class: 'ket', teks: 'membuka: ' + x.isi.join(', ') }) : null]), el('td', { teks: x.prefix }),
          el('td', {}, [el('span', { class: 'kode', teks: kode }), x.versi.length > 1 ? el('div', { class: 'ket', teks: 'versi ' + v }) : null]), el('td', {}, harga), el('td', {}, beli),
          el('td', {}, el('button', { class: 'b2', teks: 'Kode baru', title: 'Pembeli baru memakai kode baru. Yang sudah membuka tidak terpengaruh.', onclick: () => {
            if (!confirm('Buat kode baru untuk ' + x.nama + '? Kode lama tidak bisa dipakai lagi oleh pembeli baru setelah Bangun & dorong. Yang sudah membuka tetap terbuka.')) return;
            S.versi[x.id] = x.versi.concat([v + 1]); simpan(); tampil(); } }))]));
      }
      const alamat = el('input', { value: S.alamat, style: 'min-width:300px', onchange: e => { S.alamat = e.target.value.trim(); simpan(); } });
      const lynk = el('input', { value: S.tautan.lynk || '', placeholder: 'https://lynk.id/kap29', style: 'min-width:260px', onchange: e => { S.tautan.lynk = e.target.value.trim(); simpan(); } });
      w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '🔑 Kode akses & harga' }),
        el('p', { class: 'ket', html: 'Satu kotak kode di Pojok Orang Tua Taman Main membuka semua produk: kodenya yang menentukan apa yang terbuka. Awalan baru (JLD1, KUIS1, HIDUP1, SUARA1, CERITA1) memakai angka sehingga tidak bentrok dengan kode Kotak Kado (NAMA-XXXX) maupun kode gerbang lama. <b>Harga masih contoh</b>, silakan ubah.' }),
        tabel, el('div', { class: 'baris', style: 'margin-top:10px' }, [el('label', {}, ['Alamat Taman Main', alamat]), el('label', {}, ['Tautan lynk umum', lynk])])]));
      w.appendChild(kartuDorong());
      w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '📦 Unduh rilis (ZIP)' }), el('p', { class: 'ket', teks: 'Isi yang sama dengan Bangun & dorong, untuk diunggah manual bila perlu: folder cerita/ dan halaman promo jilid-N/.' }),
        el('button', { class: 'b2', teks: 'Unduh ZIP', onclick: async e => { e.target.disabled = true; try { const z = new JSZip(); const h = await bangun(); Object.entries(h.file).forEach(([p, isi]) => z.file(p, isi)); unduh(await z.generateAsync({ type: 'blob' }), 'rilis-cerita-' + tgl() + '.zip'); } catch (er) { alert(er.message); } e.target.disabled = false; } })]));
    });
  }
  async function bangun(lapor) {
    const gambar = {};
    for (const k of await gbrKunci()) { const b = await gbrAmbil(k); if (b) gambar[k] = new Uint8Array(await b.arrayBuffer()); }
    const h = await R.bangun({ master: MASTER, S, D, gambar, promo: P.halaman, lapor });
    // avatar tokoh dari pustaka ikut terbit, hanya bila browser ini punya gambarnya (supaya tidak menghapus avatar yang sudah terbit)
    try { const t = await fileTokoh(lapor); if (t.jumlah) Object.assign(h.file, t.file); } catch (e) {}
    return h;
  }
  const tokenGH = () => { try { return localStorage.getItem(KUNCI_TOKEN) || ''; } catch (e) { return ''; } };
  async function shaBlob(u8) {
    const kepala = new TextEncoder().encode('blob ' + u8.length + '\0'), gab = new Uint8Array(kepala.length + u8.length);
    gab.set(kepala); gab.set(u8, kepala.length);
    return [...new Uint8Array(await crypto.subtle.digest('SHA-1', gab))].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  const b64gh = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  async function dorong(lapor, opsi) {
    const token = tokenGH(); if (!token) throw new Error('Token GitHub belum diisi.');
    const api = async (jalur, metode, isi) => {
      const r = await fetch('https://api.github.com/repos/' + REPO + jalur, { method: metode || 'GET', headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, body: isi ? JSON.stringify(isi) : undefined });
      if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(r.status === 401 ? 'Token ditolak (salah atau kedaluwarsa). Buat token baru.' : r.status === 403 || r.status === 404 ? 'Token tidak punya izin menulis ke ' + REPO + '.' : 'GitHub ' + r.status + ': ' + (j.message || '')); }
      return r.json();
    };
    const hanyaTokoh = opsi && opsi.hanyaTokoh;
    const h = hanyaTokoh ? await fileTokoh(lapor) : await bangun(lapor);
    lapor('Membaca isi repo…');
    const ref = await api('/git/ref/heads/main'), induk = await api('/git/commits/' + ref.object.sha);
    const pohon = await api('/git/trees/' + induk.tree.sha + '?recursive=1');
    const lama = {}; pohon.tree.forEach(x => { if (x.type === 'blob') lama[x.path] = x.sha; });
    const ubah = [];
    for (const [p, isi] of Object.entries(h.file)) {
      if (!p.startsWith('cerita/') && !/^jilid-\d+\/index\.html$/.test(p)) continue;    // hanya folder cerita dan halaman promo
      const u8 = typeof isi === 'string' ? new TextEncoder().encode(isi) : isi;
      if (lama[p] !== await shaBlob(u8)) ubah.push({ path: p, u8 });
    }
    if (!ubah.length) return { ubah: 0 };
    const isiPohon = [];
    for (let i = 0; i < ubah.length; i++) {
      lapor('Mengunggah ' + (i + 1) + '/' + ubah.length + ': ' + ubah[i].path);
      const bl = await api('/git/blobs', 'POST', { content: b64gh(ubah[i].u8), encoding: 'base64' });
      isiPohon.push({ path: ubah[i].path, mode: '100644', type: 'blob', sha: bl.sha });
    }
    lapor('Menyimpan commit…');
    const pohonBaru = await api('/git/trees', 'POST', { base_tree: induk.tree.sha, tree: isiPohon });
    const komit = await api('/git/commits', 'POST', { message: (hanyaTokoh ? 'Avatar tokoh Rumah Cerita ' : 'Rilis Rumah Cerita ') + tgl() + ' (Pabrik Cerita)', tree: pohonBaru.sha, parents: [ref.object.sha] });
    await api('/git/refs/heads/main', 'PATCH', { sha: komit.sha });
    Object.keys(h.file).filter(p => p.startsWith('cerita/latar/')).forEach(p => { const m = p.match(/^cerita\/latar\/([^/]+)\/(.+)\.webp$/); if (m) S.gambarTerbit[m[1] + '/' + m[2]] = 1; });
    simpan();
    return { ubah: ubah.length };
  }
  function kartuDorong() {
    const ps = el('div', { class: 'pesan' }), ada = !!tokenGH();
    const inp = el('input', { type: 'password', placeholder: 'github_pat_…', autocomplete: 'off', style: 'min-width:280px' });
    return el('div', { class: 'kartu' }, [el('h2', { teks: '🚀 Bangun & dorong ke Taman Main' }),
      el('p', { class: 'ket', teks: ada ? 'Memakai token GitHub yang sama dengan Pabrik Main (tersimpan di browser ini saja).' : 'Isi token GitHub sekali (fine-grained, hanya repo ' + REPO + ', izin Contents: Read and write). Token yang sama dipakai Pabrik Main.' }),
      ada ? null : el('div', { class: 'baris' }, [inp, el('button', { class: 'b2', teks: 'Simpan token', onclick: () => { const v = inp.value.trim(); if (!/^(github_pat_|ghp_)/.test(v)) return alert('Token GitHub biasanya diawali github_pat_'); localStorage.setItem(KUNCI_TOKEN, v); tampil(); } })]),
      ada ? el('button', { class: 'b', teks: '🚀 Bangun & dorong', onclick: async e => {
        if (!confirm('Kunci semua produk cerita dengan kode aktif, lalu terbitkan ke ' + REPO + '?')) return;
        e.target.disabled = true; ps.className = 'pesan';
        try { const h = await dorong(t => ps.textContent = t); ps.className = 'pesan ok'; ps.textContent = h.ubah ? 'Terkirim: ' + h.ubah + ' file. Rumah Cerita ter-update dalam 1 sampai 2 menit.' : 'Tidak ada perubahan.'; }
        catch (er) { ps.className = 'pesan galat'; ps.textContent = 'Gagal: ' + er.message; }
        e.target.disabled = false; } }) : null,
      el('p', { class: 'ket', teks: 'Yang diperbarui hanya folder cerita/ (katalog, isi terkunci, cicip gratis, gambar latar, avatar tokoh) dan halaman promo jilid-N/. Tema Pabrik Main dan kode aplikasi tidak disentuh, tidak ada file yang dihapus.' }), ps]);
  }

  // ---------- TAB: Kartu akses ----------
  function tabKartu(w) {
    mintaSandi(w, () => {
      w.innerHTML = '';
      const { produk, paket } = produkSemua(), semua = produk.concat(paket);
      const pilih = el('select', {}, semua.map(x => el('option', { value: x.id, teks: x.ikon + ' ' + x.nama })));
      const untuk = el('input', { placeholder: 'nama anak (kartu kado, opsional)', style: 'width:220px' });
      w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '🪪 Kartu akses PDF' }),
        el('p', { class: 'ket', teks: 'PDF A5 berisi kode aktif, QR, dan cara membuka. Unggah sebagai file produk digital di lynk. Buat ulang setiap kali menekan Kode baru.' }),
        el('div', { class: 'baris' }, [pilih, untuk, el('button', { class: 'b', teks: 'Unduh PDF', onclick: () => kartuPdf(semua.find(x => x.id === pilih.value), untuk.value.trim()) }),
          el('button', { class: 'b2', teks: 'Unduh semua', onclick: async () => { for (const x of semua) await kartuPdf(x); } })])]));
    });
  }
  async function kartuPdf(x, untuk) {
    const { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a5' });
    const W = 148, warna = hexRgb(x.warna[0]), kode = await R.kodeProduk(MASTER, x, x.versi[x.versi.length - 1]);
    const url = (S.alamat || 'https://main.littlefindsbylia.my.id/').replace(/\/?$/, '/') + (x.jenis === 'jilid' ? '?cerita=' + x.id : '?cerita=1');
    doc.setFillColor(...warna); doc.rect(0, 0, W, 40, 'F');
    doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(22); doc.text('Rumah Cerita', 12, 19);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(11); doc.text('Taman Main - little finds by Lia - Kartu Akses', 12, 28);
    let y0 = 54;
    if (untuk) { doc.setFillColor(232, 87, 75); doc.roundedRect(12, 43, W - 24, 9, 4, 4, 'F'); doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.text(('Hadiah untuk ' + untuk).slice(0, 60), W / 2, 49, { align: 'center' }); y0 = 58; }
    doc.setTextColor(59, 47, 47); doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.text(polos(x.nama), 12, y0);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.text(doc.splitTextToSize(polos(x.ket), W - 24).slice(0, 2), 12, y0 + 6);
    doc.setFillColor(255, 243, 214); doc.roundedRect(12, 70, W - 24, 26, 4, 4, 'F');
    doc.setFontSize(10); doc.text('KODE AKSES', 18, 78);
    doc.setFont('courier', 'bold'); doc.setFontSize(22); doc.setTextColor(38, 104, 106); doc.text(kode, 18, 90);
    const qr = qrcode(0, 'M'); qr.addData(url); qr.make();
    const n = qr.getModuleCount(), uk = 38, s = uk / n, qx = W - 12 - uk, qy = 104;
    doc.setFillColor(0, 0, 0); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) doc.rect(qx + c * s, qy + r * s, s, s, 'F');
    doc.setTextColor(59, 47, 47); doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text('Cara membuka', 12, 110);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    const langkah = ['1. Pindai QR atau buka ' + url.replace(/^https:\/\//, '').replace(/\?.*$/, '').replace(/\/$/, ''),
      '2. Ketuk tombol keluarga di pojok kanan atas, jawab soal perkalian, lalu masukkan kode di atas.',
      '3. Buka pintu Rumah Cerita di lobi Taman Main.', '4. Pasang di HP agar bisa dimainkan tanpa internet. Android: menu titik tiga di Chrome, "Tambahkan ke layar utama". iPhone: Safari, tombol Bagikan, "Tambahkan ke Layar Utama".'];
    let y = 117; langkah.forEach(l => { const b = doc.splitTextToSize(l, y > qy + uk ? W - 24 : W - 24 - uk - 5); doc.text(b, 12, y); y += b.length * 4 + 1.5; });
    y = Math.max(y, qy + uk + 4); doc.setDrawColor(227, 217, 200); doc.line(12, y, W - 12, y);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.text('Aman untuk anak', 12, y + 7);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    doc.text(doc.splitTextToSize('Tanpa iklan, tanpa login. Nama, kemajuan, foto, dan rekaman suara si kecil hanya tersimpan di HP itu. Simpan kartu ini untuk memasukkan kode lagi saat ganti HP. Kode untuk keluarga sendiri, mohon tidak disebarkan.', W - 24), 12, y + 13);
    doc.setFillColor(...warna); doc.rect(0, 196, W, 14, 'F'); doc.setTextColor(255, 255, 255); doc.setFontSize(9.5);
    doc.text('Instagram @littlefindsbylia  |  ' + (S.tautan.lynk || 'lynk.id/kap29').replace(/^https:\/\//, ''), W / 2, 204.5, { align: 'center' });
    doc.save((untuk ? 'Kartu-Kado-' : 'Kartu-Akses-') + x.nama.replace(/[^A-Za-z0-9]+/g, '-') + '.pdf');
  }
  const polos = t => String(t || '').replace(/[^\x20-\x7E]/g, '').replace(/\s+/g, ' ').trim();
  const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

  // ---------- TAB: Promosi ----------
  let promoPilih = 'jld1', varian = 0;
  async function tabPromosi(w) {
    const { produk, paket } = produkSemua(), semua = produk.concat(paket);
    const x = semua.find(p => p.id === promoPilih) || semua[0], isi = x.jenis === 'jilid' ? jilidSemua().find(j => j.id === x.id) : x.jenis === 'warnai' ? { lembar: semuaLembar() } : null;
    const pilih = el('select', { onchange: e => { promoPilih = e.target.value; tampil(); } }, semua.map(p => el('option', { value: p.id, teks: p.ikon + ' ' + p.nama })));
    pilih.value = x.id;
    w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '📣 Teks promosi otomatis' }),
      el('p', { class: 'ket', teks: 'Teks dibuat dari isi produk dan harga di tab Kode & Rilis. Ganti variasi untuk kalimat pembuka lain. Promosi tidak diunggah otomatis: salin lalu unggah sendiri.' }),
      el('div', { class: 'baris' }, [pilih, el('button', { class: 'b2', teks: '🔄 Variasi lain', onclick: () => { varian++; tampil(); } }), x.harga ? el('span', { class: 'lencana', teks: rp(x.harga) }) : null])]));
    P.KANAL.forEach(([k, n]) => {
      const t = P.teks(k, x, isi, { varian, alamat: S.alamat });
      w.appendChild(el('div', { class: 'kartu' }, [el('div', { class: 'baris' }, [el('h2', { teks: n, style: 'margin:0' }), el('button', { class: 'b2', teks: 'Salin', onclick: e => salinTeks(t, e.target) })]), el('pre', { class: 'teks', teks: t })]));
    });
    if (x.jenis === 'jilid') w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '🌐 Halaman promo' }),
      el('p', { class: 'ket', teks: 'Setiap Bangun & dorong juga memperbarui halaman ' + S.alamat.replace(/\/?$/, '/') + 'jilid-' + x.jilid + '/ (bisa dipasang di bio atau stiker tautan story).' }),
      el('button', { class: 'b2', teks: 'Pratinjau halaman', onclick: () => { const win = window.open(); win.document.write(P.halaman(isi, x, { alamat: S.alamat, tautan: S.tautan }).replace(/\.\.\/(fonts|cerita)\//g, ASET + '$1/')); } })]));
    // sampul
    const kv = el('canvas', { class: 'pratinjau', width: 1080, height: 1080 });
    // hanya jilid yang punya gambar latar; Warnai lalu Hidup, Kuis, Suara, dan paket memakai latar gradasi
    const kunciLatar = isi && isi.id && isi.latar ? Object.keys(isi.latar)[0] : null;
    let latarBlob = null; if (kunciLatar) { try { latarBlob = await gbrAmbil(isi.id + '/' + kunciLatar); } catch (e) {} }
    const muatImg = src => new Promise(ok => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
    const latar = latarBlob ? await muatImg(URL.createObjectURL(latarBlob)) : null;
    const tokoh = await tokohSampul(x, muatImg);
    await P.sampul(kv, x, isi, { latar, tokoh, harga: x.harga ? rp(x.harga) : '' });
    w.appendChild(el('div', { class: 'kartu' }, [el('div', { class: 'baris' }, [el('h2', { teks: '🖼️ Sampul 1080×1080', style: 'margin:0' }), el('button', { class: 'b', teks: 'Unduh PNG', onclick: () => kv.toBlob(b => unduh(b, 'Sampul-' + x.id + '.png')) })]),
      el('p', { class: 'ket', teks: 'Untuk foto produk lynk dan unggahan feed. Tokohnya gambar utuh dari Pustaka ilustrasi Pabrik Lembar (pose Senang bila ada, pilihan di tab Tokoh). Bila gambar latar pertama jilid sudah diunggah, sampul memakainya.' }), kv]));
  }
  // tokoh sampul: gambar utuh dari pustaka di browser ini, bila tidak ada pakai avatar yang sudah didorong ke Taman Main
  const PEMERAN = { jilid: ['hero_perempuan', 'pipit', 'pak_rt', 'dodo', 'tata'], kuis: ['pipit', 'tata', 'pak_rt', 'dodo', 'bu_sigap'], warnai: ['pipit', 'pak_rt', 'dodo'], suara: ['tata', 'pipit', 'mbah_kapan'], paket: ['pak_rt', 'pipit', 'dodo', 'tata', 'bu_sigap'] };
  async function tokohSampul(x, muatImg) {
    const ids = PEMERAN[x.jenis] || PEMERAN.paket, out = [];
    let data = {}, peta = {}, terbit = null;
    try { data = await T.bacaPustaka(); peta = T.peta(data, S.tokohPose); } catch (e) {}
    for (const id of ids) {
      const m = peta[id], pose = m && (m.senang || m.biasa);
      if (pose && data[pose]) { try { out.push(await T.potong(data[pose], 900)); continue; } catch (e) {} }
      if (terbit === null) { try { terbit = (await (await fetch(ASET + 'cerita/tokoh.json', { cache: 'no-cache' })).json()).tokoh || {}; } catch (e) { terbit = {}; } }
      const t = terbit[id], p2 = t && (t.senang || t.biasa);
      if (p2) { const im = await muatImg(ASET + 'cerita/tokoh/' + p2 + '.webp'); if (im) out.push(im); }
    }
    return out.slice(0, 5);
  }

  // ---------- TAB: Cadangan ----------
  function tabCadangan(w) {
    const inp = el('input', { type: 'file', accept: '.json' });
    inp.addEventListener('change', async () => {
      try { const o = JSON.parse(await inp.files[0].text()); if (!o || !o.pc) throw new Error('Bukan cadangan Pabrik Cerita.');
        const u = S.uji; S = o.pc; if (u && S.uji && u !== S.uji && !confirm('Tanda kata sandi di cadangan berbeda. Tetap pulihkan?')) return;
        for (const [k, b64] of Object.entries(o.gambar || {})) await gbrTaruh(k, new Blob([Uint8Array.from(atob(b64), c => c.charCodeAt(0))], { type: 'image/webp' }));
        simpan(); muat(); alert('Cadangan dipulihkan.'); tampil(); } catch (e) { alert(e.message); }
    });
    w.appendChild(el('div', { class: 'kartu' }, [el('h2', { teks: '💾 Cadangan Pabrik Cerita' }),
      el('p', { class: 'ket', teks: 'Berisi jilid tempelan, harga, tautan, versi kode, dan gambar latar. Kata sandi utama dan token GitHub tidak ikut.' }),
      el('div', { class: 'baris' }, [el('button', { class: 'b', teks: 'Unduh cadangan', onclick: async () => {
        const gambar = {}; for (const k of await gbrKunci()) { const b = await gbrAmbil(k); if (b) { const u8 = new Uint8Array(await b.arrayBuffer()); gambar[k] = b64gh(u8); } }
        unduh(new Blob([JSON.stringify({ pc: S, gambar, dibuat: new Date().toISOString() })], { type: 'application/json' }), 'cadangan-pabrik-cerita-' + tgl() + '.json'); } }),
        el('label', {}, ['Pulihkan dari file', inp])])]));
  }

  muat(); tampil();
  window.PC = { get S() { return S; }, bangun, promptJilid };
})();
