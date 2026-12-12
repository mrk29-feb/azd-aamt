/* Pabrik Cerita · daftar produk, kode akses, dan bangun rilis folder cerita/ untuk Taman Main.
   Jalan di peramban (window.RilisCerita) dan node (module.exports). Tidak menyimpan kata sandi. */
(function (root) {
  'use strict';
  const enc = new TextEncoder();
  const b64 = u8 => { let s = ''; const a = new Uint8Array(u8); for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
  const ABJAD = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const normal = k => String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const sc = () => (root.crypto || globalThis.crypto).subtle;
  const acak = n => (root.crypto || globalThis.crypto).getRandomValues(new Uint8Array(n));

  async function hmac(master, pesan) {
    const k = await sc().importKey('raw', enc.encode(master), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return new Uint8Array(await sc().sign('HMAC', k, enc.encode(pesan)));
  }
  // sama persis dengan Pabrik Main, supaya satu kata sandi utama untuk semua produk
  async function uji(m) { const h = await hmac(m, 'uji'); return [...h.slice(0, 5)].map(b => b.toString(16).padStart(2, '0')).join(''); }
  async function kode(m, prefix, id, versi) {
    const h = await hmac(m, 'kode|CERITA_' + id + '|' + versi); let s = '';
    for (let i = 0; i < 6; i++) s += ABJAD[h[i] % 32];
    return prefix + '-' + s;
  }
  const kunciProduk = (m, id) => hmac(m, 'cerita|' + id);
  async function bungkus(kodeTeks, kunciRaw) {
    const garam = acak(16), iv = acak(12);
    const bahan = await sc().importKey('raw', enc.encode(normal(kodeTeks)), 'PBKDF2', false, ['deriveKey']);
    const kek = await sc().deriveKey({ name: 'PBKDF2', salt: garam, iterations: 60000, hash: 'SHA-256' }, bahan, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
    const d = await sc().encrypt({ name: 'AES-GCM', iv }, kek, kunciRaw);
    return { s: b64(garam), i: b64(iv), d: b64(d) };
  }
  async function enkrip(objek, kunciRaw) {
    const k = await sc().importKey('raw', kunciRaw, 'AES-GCM', false, ['encrypt']);
    const iv = acak(12);
    const d = await sc().encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(objek)));
    return { i: b64(iv), d: b64(d) };
  }

  // ---------- produk ----------
  const HARGA_AWAL = { jilid: 29000, kuis: 19000, warnai: 25000, suara: 19000, paket: 59000 };
  const salin = o => JSON.parse(JSON.stringify(o));
  // S = sumber Pabrik Cerita, D = isi bawaan + jilid tempelan
  function daftarProduk(S, D) {
    S = S || {}; const harga = S.harga || {}, beli = S.beli || {}, versi = S.versi || {};
    const jilid = semuaJilid(S, D);
    const p = jilid.map(j => ({ id: j.id, jenis: 'jilid', jilid: j.jilid, prefix: 'JLD' + j.jilid, nama: 'Cerita Petualangan Jilid ' + j.jilid, judul: j.judul,
      ket: j.sinopsis.replace(/\{nama\}/g, 'si kecil'), ikon: '📖', warna: j.warna || ['#C0612B', '#FFC98A'] }));
    p.push({ id: 'kuis1', jenis: 'kuis', prefix: 'KUIS1', nama: 'Kuis Kepribadian', judul: 'Kamu tokoh yang mana?', ket: 'Empat kuis seru untuk anak (tokoh Kos Tanggal Tua, hewan, cita-cita, kekuatan super) dan tiga kuis untuk Ayah Bunda, termasuk Kuis Lima Sifat (Big Five).', ikon: '🔮', warna: ['#7A4EA8', '#D9C2F0'] });
    p.push({ id: 'hidup1', jenis: 'warnai', prefix: 'HIDUP1', nama: 'Warnai lalu Hidup', judul: 'Gambarmu bisa bergerak!', ket: 'Cetak lembarnya, warnai, foto, lalu lihat gambar si kecil bergerak di layar.', ikon: '🖍️', warna: ['#E8574B', '#FFC2A8'] });
    p.push({ id: 'suara1', jenis: 'suara', prefix: 'SUARA1', nama: 'Buku Suaraku', judul: 'Buku cerita dengan suara si kecil', ket: 'Si kecil membaca dan merekam suaranya sendiri, lalu bisa dikirim ke kakek dan nenek.', ikon: '🎙️', warna: ['#1E6FA8', '#A8D8F0'] });
    p.forEach(x => { x.harga = harga[x.id] != null ? harga[x.id] : HARGA_AWAL[x.jenis]; x.beli = beli[x.id] || ''; x.versi = versi[x.id] || [1]; });
    const paket = [{ id: 'paket1', jenis: 'paket', prefix: 'CERITA1', nama: 'Paket Rumah Cerita', ket: 'Jilid 1, Kuis Kepribadian, Warnai lalu Hidup, dan Buku Suaraku sekaligus.', ikon: '🏡',
      isi: ['jld1', 'kuis1', 'hidup1', 'suara1'].filter(id => p.some(x => x.id === id)), harga: harga.paket1 != null ? harga.paket1 : HARGA_AWAL.paket, beli: beli.paket1 || '', versi: versi.paket1 || [1], warna: ['#C0612B', '#FFD678'] }];
    return { produk: p, paket };
  }
  function semuaJilid(S, D) {
    const peta = {};
    if (D && D.jilid1) peta.jld1 = D.jilid1;
    Object.entries((S && S.jilid) || {}).forEach(([id, j]) => { if (j) peta[id] = j; });
    return Object.values(peta).sort((a, b) => a.jilid - b.jilid);
  }
  const kodeProduk = (m, x, v) => kode(m, x.prefix, x.id, v);

  // ---------- isi & cicip ----------
  function isiPenuh(x, S, D) {
    if (x.jenis === 'jilid') return semuaJilid(S, D).find(j => j.id === x.id);
    if (x.jenis === 'kuis') return { anak: D.kuisAnak, lain: D.kuisLain || [], dewasa: D.kuisDewasa };
    if (x.jenis === 'warnai') return { lembar: D.warnai.lembar.concat((S && S.lembarTambahan) || []) };
    if (x.jenis === 'suara') return { buku: D.suara.buku };
  }
  function isiCicip(x, S, D) {
    const P = salin(isiPenuh(x, S, D));
    if (x.jenis === 'jilid') {
      P.petualangan.forEach((p, pi) => { p.bab = p.bab.map((b, bi) => (pi === 0 && bi === 0) ? b : { id: b.id, judul: b.judul, terkunci: true }); });
      P.cicip = true; return P;
    }
    if (x.jenis === 'kuis') return { anak: P.anak, daftar: (P.lain || []).map(k => ({ id: k.id, judul: k.judul, ikon: k.ikon, untuk: k.untuk, warna: k.warna, jumlah: k.soal.length })), cicip: true };
    if (x.jenis === 'warnai') return { lembar: P.lembar.filter(l => l.cicip), kunci: P.lembar.filter(l => !l.cicip).map(l => l.nama), cicip: true };
    if (x.jenis === 'suara') return { buku: P.buku.filter(b => b.cicip), cicip: true };
  }

  // ---------- bangun rilis ----------
  // gambar: { 'jld1/kos_sore': Uint8Array(webp) }  promo: fungsi (jilid, produk) → html halaman promo
  async function bangun(opsi) {
    const { master, S, D, gambar, promo, lapor } = opsi;
    const L = lapor || (() => {});
    const { produk, paket } = daftarProduk(S, D);
    const file = {};
    const katalog = { versi: Date.now(), dibuat: new Date().toISOString().slice(0, 10), uji: master ? await uji(master) : (S.uji || ''), alamat: S.alamat || '',
      tautan: Object.assign({ lynk: 'https://lynk.id/kap29' }, S.tautan || {}), produk: [], paket: [] };
    const gbr = gambar || {};
    for (const x of produk) {
      L('Menyiapkan ' + x.nama + '…');
      const isi = isiPenuh(x, S, D);
      if (x.jenis === 'jilid') {
        const ada = Object.keys(isi.latar).filter(l => gbr[x.id + '/' + l] || (S.gambarTerbit && S.gambarTerbit[x.id + '/' + l]));
        isi.gambar = ada;
        ada.forEach(l => { if (gbr[x.id + '/' + l]) file['cerita/latar/' + x.id + '/' + l + '.webp'] = gbr[x.id + '/' + l]; });
      }
      const k = { id: x.id, jenis: x.jenis, nama: x.nama, judul: x.judul, ket: x.ket, ikon: x.ikon, warna: x.warna, harga: x.harga, beli: x.beli, cicip: true, kunci: [] };
      if (x.jenis === 'jilid') { k.jilid = x.jilid; k.gambar = isi.gambar; }
      const cicip = isiCicip(x, S, D); if (cicip.gambar === undefined && isi.gambar) cicip.gambar = isi.gambar;
      file['cerita/' + x.id + '.cicip.json'] = JSON.stringify(cicip);
      if (master) {
        const kunci = await kunciProduk(master, x.id);
        file['cerita/' + x.id + '.enc'] = JSON.stringify(await enkrip(isi, kunci));
        const aktif = x.versi[x.versi.length - 1];
        k.kunci.push(await bungkus(await kodeProduk(master, x, aktif), kunci));
        for (const pk of paket) if (pk.isi.includes(x.id)) k.kunci.push(await bungkus(await kodeProduk(master, pk, pk.versi[pk.versi.length - 1]), kunci));
      }
      katalog.produk.push(k);
    }
    paket.forEach(pk => katalog.paket.push({ id: pk.id, nama: pk.nama, ket: pk.ket, ikon: pk.ikon, isi: pk.isi, harga: pk.harga, beli: pk.beli }));
    file['cerita/katalog.json'] = JSON.stringify(katalog, null, 1);
    if (promo) produk.filter(x => x.jenis === 'jilid').forEach(x => { file['jilid-' + x.jilid + '/index.html'] = promo(semuaJilid(S, D).find(j => j.id === x.id), x, katalog); });
    return { file, katalog, produk, paket };
  }

  const API = { uji, kode, kodeProduk, kunciProduk, bungkus, enkrip, daftarProduk, semuaJilid, isiPenuh, isiCicip, bangun, normal, HARGA_AWAL };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.RilisCerita = API;
})(typeof window !== 'undefined' ? window : globalThis);
