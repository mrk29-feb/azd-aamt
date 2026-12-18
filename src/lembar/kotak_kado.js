/* Pabrik Lembar · 🎁 Kotak Kado: kado digital bernama penerima untuk promosi.
   Isi kado (worksheet bernama N halaman, stiker "Penerima Kado Pak RT", satu gerbang Taman Main) dikunci dengan kode unik NAMA-XXXX
   lalu disimpan sebagai berkas terenkripsi di repo taman-main (kado/k/<sidik>.bin). Halaman pembuka: main.littlefindsbylia.my.id/kado/.
   Nama anak tidak pernah tersimpan terbuka di repo. Semua kado draf dikirim dalam SATU kali dorong. */
(function () {
  const L = KTT.L;
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const slug = s => (KTT.slug ? KTT.slug(s) : String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-'));
  const ambilLS = (k, b) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || b; } catch (e) { return b; } };
  const taruhLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const enc = new TextEncoder();
  const ALAMAT = 'https://main.littlefindsbylia.my.id/', HAL_KADO = ALAMAT + 'kado/';
  const REPO = 'littlefindsbylia/taman-main', KUNCI_TOKEN = 'rahasia_token_taman_main';
  const ABJAD = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const YT = 'https://www.youtube.com/@littlefindsbylia';
  const normal = k => String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const tgl = () => new Date().toISOString().slice(0, 10);
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const daftar = () => ambilLS('lembar_kado', []);
  const simpanDaftar = d => taruhLS('lembar_kado', d);

  /* ---------- IndexedDB untuk berkas draf (PDF bisa beberapa MB) ---------- */
  const dbP = new Promise((ok, no) => { const q = indexedDB.open('kotak-kado', 1); q.onupgradeneeded = () => q.result.createObjectStore('b'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
  const idb = async (k, v, hapus) => { const db = await dbP; return new Promise((ok, no) => { const s = db.transaction('b', v !== undefined || hapus ? 'readwrite' : 'readonly').objectStore('b'), q = hapus ? s.delete(k) : v !== undefined ? s.put(v, k) : s.get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };

  /* ---------- kripto ---------- */
  async function sidik(kode) { const h = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode('kado|' + normal(kode)))); return [...h.slice(0, 16)].map(b => b.toString(16).padStart(2, '0')).join(''); }
  async function kunciKode(kode, objek) {
    const garam = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const bahan = await crypto.subtle.importKey('raw', enc.encode(normal(kode)), 'PBKDF2', false, ['deriveKey']);
    const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: garam, iterations: 60000, hash: 'SHA-256' }, bahan, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
    const d = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(objek))));
    const out = new Uint8Array(28 + d.length); out.set(garam); out.set(iv, 16); out.set(d, 28); return out;
  }
  async function hmac(master, pesan) { const k = await crypto.subtle.importKey('raw', enc.encode(master), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(pesan))); }
  let MASTER = ''; // hanya di memori tab ini, tidak disimpan

  /* ---------- katalog Taman Main (gerbang & tautan) ---------- */
  let KATALOG = null;
  async function katalog() { if (KATALOG) return KATALOG; const r = await fetch(ALAMAT + 'tema/katalog.json', { cache: 'no-cache' }); KATALOG = await r.json(); return KATALOG; }
  const lynk = () => (KATALOG && KATALOG.tautan && KATALOG.tautan.lynk) || 'https://lynk.id/kap29';

  /* ---------- kode unik ---------- */
  async function kodeBaru(untuk) {
    const nm = String(untuk).normalize('NFD').replace(/[^A-Za-z ]/g, '').trim().split(/\s+/)[0].toUpperCase().slice(0, 8) || 'KADO', ada = new Set(daftar().map(x => normal(x.kode)));
    for (let c = 0; c < 30; c++) {
      const r = crypto.getRandomValues(new Uint8Array(4)), kode = nm + '-' + [...r].map(b => ABJAD[b % 32]).join('');
      if (ada.has(normal(kode))) continue;
      try { const h = await fetch(HAL_KADO + 'k/' + await sidik(kode) + '.bin', { method: 'HEAD', cache: 'no-store' }); if (h.ok) continue; } catch (e) { /* luring: cukup cek daftar lokal; dicek lagi saat dorong */ }
      return kode;
    }
    throw new Error('Gagal membuat kode unik, coba lagi.');
  }

  /* ---------- UI ---------- */
  const kepala = $('btnPromosi').parentNode, tbl = document.createElement('button');
  tbl.id = 'btnKado'; tbl.textContent = '🎁 Kotak Kado'; tbl.title = 'Kado digital bernama penerima untuk promosi'; kepala.insertBefore(tbl, $('btnPromosi'));
  const namaResep = r => r.nama.replace(/\{nama\}/g, '(nama)');
  const resepUrut = () => Object.entries(L.resep).sort((a, b) => (b[1].personal ? 1 : 0) - (a[1].personal ? 1 : 0) || namaResep(a[1]).localeCompare(namaResep(b[1])));
  const d = document.createElement('dialog'); d.id = 'dlgKado'; d.style.maxWidth = '900px'; d.style.width = '94vw';
  d.innerHTML = `
    <div class="baris-alat"><h3 style="margin:0">🎁 Kotak Kado</h3><span style="flex:1"></span><button id="kTutup">Tutup</button></div>
    <div class="ringkas" style="margin:6px 0 10px">Buat satu atau beberapa kado (status <b>draf</b>), lalu kirim semuanya sekali dengan <b>🚀 Dorong semua kado</b>. Penerima membuka di <b>${HAL_KADO.replace('https://', '')}</b> dengan kodenya masing-masing. Kado permanen.</div>
    <div class="isian">
      <label>Nama penerima<input id="kUntuk" placeholder="mis. Alya"></label>
      <label>Dari (pengirim)<input id="kDari" value="@littlefindsbylia"></label>
      <label class="penuh">Pesan<textarea id="kPesan" rows="2">Semoga suka dan seru belajarnya, ya! Salam hangat dari Pak RT dan warga Kos Tanggal Tua.</textarea></label>
    </div>
    <h4 style="margin:12px 0 4px">📄 Worksheet (edisi hadiah)</h4>
    <div id="kLembar"></div><button id="kTambahLembar" style="margin-top:4px">＋ Worksheet</button>
    <h4 style="margin:12px 0 4px">⭐ Stiker & 🎮 Taman Main</h4>
    <div class="isian">
      <label class="penuh"><span><input type="checkbox" id="kStiker" checked> Stiker "Penerima Kado Pak RT" di Buku Stiker Taman Main</span></label>
      <label>Hadiah gerbang Taman Main<select id="kTema"><option value="">— tanpa hadiah permainan —</option></select></label>
      <label id="kSandiL" hidden>Kata sandi utama (tidak disimpan)<input type="text" name="username" autocomplete="username" value="pabrik-main" tabindex="-1" aria-hidden="true" style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none"><input id="kSandi" type="password" autocomplete="new-password" placeholder="kata sandi utama Pabrik Main"></label>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button id="kBuat" class="utama">Buat kado (draf)</button><span id="kPesanInfo" class="ringkas" style="align-self:center"></span></div>
    <div id="kUndangan" style="margin-top:10px"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:16px 0 6px"><h3 style="margin:0">Daftar kado</h3><span style="flex:1"></span><button id="kDorong" class="utama">🚀 Dorong semua kado</button></div>
    <div id="kDorongInfo" class="ringkas"></div>
    <div id="kDaftar" class="ringkas"></div>`;
  document.body.appendChild(d);
  $('kTutup').onclick = () => d.close();

  function barisLembar(resep, jml) {
    const r = document.createElement('div'); r.style.cssText = 'display:flex;gap:6px;align-items:center;margin:4px 0';
    r.innerHTML = `<select class="kResep" style="flex:1">${resepUrut().map(([k, x]) => `<option value="${k}">${esc(namaResep(x))}</option>`).join('')}</select>
      <label style="white-space:nowrap">Halaman <input class="kJml" type="number" min="1" max="40" value="${jml || 5}" style="width:64px"></label><button class="kHapus" title="hapus">✕</button>`;
    if (resep) r.querySelector('.kResep').value = resep;
    r.querySelector('.kHapus').onclick = () => r.remove();
    $('kLembar').appendChild(r);
  }
  $('kTambahLembar').onclick = () => barisLembar();
  $('kTema').onchange = () => { $('kSandiL').hidden = !$('kTema').value || !!MASTER; };
  tbl.onclick = async () => {
    if (!$('kLembar').children.length) barisLembar();
    tampilDaftar(); d.showModal();
    try {
      const k = await katalog(), s = $('kTema'), pilih = s.value; s.length = 1;
      k.tema.filter(t => !t.gratis).forEach(t => { const o = document.createElement('option'); o.value = t.id; o.textContent = t.nama; s.appendChild(o); });
      s.value = pilih;
    } catch (e) { $('kPesanInfo').textContent = 'Katalog Taman Main tidak terbaca (cek internet); hadiah permainan belum bisa dipilih.'; }
  };

  /* ---------- halaman penutup PDF kado ---------- */
  function qrKe(doc, url, x, y, uk) { const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(), s = uk / n; doc.setFillColor(255, 255, 255); doc.rect(x - 2, y - 2, uk + 4, uk + 4, 'F'); doc.setFillColor(46, 31, 40); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) doc.rect(x + c * s, y + r * s, s, s, 'F'); }
  const penutup = (judul, nHal, untuk, dari) => async (pdf, K) => {
    pdf.addPage([K.w, K.h], 'portrait'); const W = K.w, Hh = K.h, m = W * .08;
    pdf.setFillColor(255, 224, 102); pdf.rect(0, 0, W, Hh * .2, 'F');
    pdf.setTextColor(46, 31, 40); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(W > 180 ? 26 : 20);
    pdf.text(`Suka kadonya, ${untuk}?`, W / 2, Hh * .1, { align: 'center', maxWidth: W - 2 * m });
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(W > 180 ? 12 : 10);
    pdf.text(`Ini edisi hadiah: ${nHal} halaman dari "${judul}".`, W / 2, Hh * .155, { align: 'center', maxWidth: W - 2 * m });
    const uk = Math.min(W * .3, 52), y = Hh * .3, x1 = W * .27 - uk / 2, x2 = W * .73 - uk / 2;
    qrKe(pdf, lynk(), x1, y, uk); qrKe(pdf, YT, x2, y, uk);
    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(W > 180 ? 13 : 11);
    pdf.text('Versi lengkap & koleksi lain', W * .27, y + uk + 9, { align: 'center', maxWidth: W * .42 });
    pdf.text('Cerita Pak RT di YouTube', W * .73, y + uk + 9, { align: 'center', maxWidth: W * .42 });
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(W > 180 ? 11 : 9);
    pdf.text(lynk().replace('https://', ''), W * .27, y + uk + 15, { align: 'center' }); pdf.text('youtube.com/@littlefindsbylia', W * .73, y + uk + 15, { align: 'center' });
    pdf.link(x1, y, uk, uk, { url: lynk() }); pdf.link(x2, y, uk, uk, { url: YT });
    pdf.setFontSize(W > 180 ? 12 : 10); pdf.setTextColor(90, 75, 82);
    pdf.text('Pindai QR dengan kamera HP. Cerita kocak (kadang seram!) dari Kos Tanggal Tua, didongengkan Pak RT, tayang di YouTube.', W / 2, y + uk + 30, { align: 'center', maxWidth: W - 2 * m });
    pdf.setFontSize(W > 180 ? 11 : 9); pdf.text(`Kado dari ${dari} - little finds by Lia - @littlefindsbylia`, W / 2, Hh - m, { align: 'center', maxWidth: W - 2 * m });
  };

  /* ---------- buat kado ---------- */
  $('kBuat').onclick = async () => {
    const info = $('kPesanInfo'), b = $('kBuat'), untuk = $('kUntuk').value.trim(), dari = $('kDari').value.trim() || '@littlefindsbylia', pesan = $('kPesan').value.trim();
    const baris = [...$('kLembar').children].map(r => ({ resep: r.querySelector('.kResep').value, n: Math.max(1, Math.min(40, Number(r.querySelector('.kJml').value) || 5)) }));
    const temaId = $('kTema').value, stiker = $('kStiker').checked;
    if (!untuk) return (info.textContent = 'Isi nama penerima dulu.');
    if (!baris.length && !temaId && !stiker) return (info.textContent = 'Kado masih kosong. Pilih worksheet, stiker, atau permainan.');
    b.disabled = true;
    try {
      let tema = null;
      if (temaId) {
        const k = await katalog();
        if (!MASTER) {
          const v = $('kSandi').value; if (v.length < 8) throw new Error('Isi kata sandi utama untuk hadiah permainan.');
          const u = [...(await hmac(v, 'uji')).slice(0, 5)].map(x => x.toString(16).padStart(2, '0')).join('');
          if (k.uji && k.uji !== u) throw new Error('Kata sandi utama tidak cocok dengan rilis Taman Main.');
          MASTER = v; $('kSandi').value = ''; $('kSandiL').hidden = true;
        }
        const t = k.tema.find(x => x.id === temaId);
        tema = { id: temaId, nama: t ? t.nama : temaId, kunci: b64(await hmac(MASTER, 'tema|' + temaId)) };
      }
      info.textContent = 'Membuat kode…'; const kode = await kodeBaru(untuk);
      await katalog().catch(() => null); if (L.emojiTM) await L.emojiTM.siap;
      const lembar = [];
      for (let i = 0; i < baris.length; i++) {
        const x = baris[i], p = L.terapkanResep(x.resep, 'id'); p.personal = { nama: untuk, pemberi: dari };
        const judul = L.datar ? L.datar(L.tb(p.judul, 'id'), '').replace(/\{nama\}/g, untuk) : String(p.judul.id || '').replace(/\{nama\}/g, untuk);
        let nyata = 0;
        const blob = await L.buatPdf(p, {
          dpi: 150,
          indeks: semua => { const isi = semua.map((s, j) => s.jenis === 'isi' && !['qr_hadiah', 'sertifikat', 'pelacak'].includes(s.hal && s.hal.mesin) ? j : -1).filter(j => j >= 0).slice(0, x.n); nyata = isi.length; return [0, ...isi]; },
          tambahan: (pdf, K) => penutup(judul, nyata, untuk, dari)(pdf, K)
        }, f => info.textContent = `Worksheet ${i + 1}/${baris.length}: ${Math.round(f * 100)}%`);
        lembar.push({ judul, halaman: nyata, file: `Kado-${slug(untuk)}_${slug(judul).slice(0, 40)}.pdf`, pdf: b64(new Uint8Array(await blob.arrayBuffer())) });
      }
      info.textContent = 'Mengunci kado…';
      const data = await kunciKode(kode, { v: 1, untuk, dari, pesan, dibuat: tgl(), lembar, stiker, tema });
      const id = await sidik(kode); await idb(id, data);
      const ds = daftar(); ds.unshift({ kode, id, untuk, dari, tgl: tgl(), isi: [...lembar.map(l => `${l.judul} (${l.halaman} hlm)`), stiker ? 'stiker' : '', tema ? '🎮 ' + tema.nama : ''].filter(Boolean), ukuran: data.length, status: 'draf' });
      simpanDaftar(ds);
      info.textContent = `Draf kado untuk ${untuk} siap: ${kode} (${(data.length / 1e6).toFixed(1)} MB). Dorong dulu sebelum mengirim gambar ke penerima.`;
      $('kUntuk').value = ''; tampilDaftar(); undangan(ds[0]);
    } catch (e) { console.error(e); info.textContent = 'Gagal: ' + (e.message || e); }
    b.disabled = false;
  };

  /* ---------- gambar & pesan undangan WA ---------- */
  const muat = src => new Promise(ok => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  async function gambarUndangan(k) {
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    await document.fonts.load('80px "Lilita One"'); await document.fonts.load('40px "Patrick Hand"');
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#FFE9B8'); gr.addColorStop(1, '#F7A986'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { g.fillStyle = ['#FFE066', '#E0405A', '#2F8F8C', '#fff'][i % 4]; g.save(); g.translate((i * 397) % W, (i * 613) % H); g.rotate(i); g.fillRect(-8, -4, 16, 8); g.restore(); }
    const tepi = (t, x, y, uk, isi, lebar) => { g.font = uk + 'px "Lilita One"'; g.lineJoin = 'round'; g.lineWidth = lebar || uk * .18; g.strokeStyle = '#2E1F28'; g.strokeText(t, x, y); g.fillStyle = isi; g.fillText(t, x, y); };
    g.textAlign = 'center'; g.textBaseline = 'middle';
    tepi('Ada kado untuk', W / 2, 120, 84, '#FFE066', 18); tepi(k.untuk + '! 🎁', W / 2, 225, 100, '#FFE066', 20);
    g.fillStyle = '#2E1F28'; g.font = '46px "Patrick Hand"'; g.fillText('dari ' + k.dari, W / 2, 310);
    const pk = await muat(ALAMAT + 'aset/pakrt/senang.webp'); if (pk) g.drawImage(pk, 60, 360, 330, 330 * pk.height / pk.width);
    g.lineWidth = 9; g.strokeStyle = '#2E1F28'; g.fillStyle = '#E0405A'; g.beginPath(); g.roundRect(120, 640, 240, 190, 18); g.fill(); g.stroke(); g.fillStyle = '#FFE066'; g.fillRect(222, 645, 36, 180); g.strokeRect(222, 640, 36, 190);
    const url = HAL_KADO + '?k=' + encodeURIComponent(k.kode), q = qrcode(0, 'M'); q.addData(url); q.make();
    const n = q.getModuleCount(), uk = 470, s = uk / n, qx = 520, qy = 380; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(qx - 24, qy - 24, uk + 48, uk + 48, 28); g.fill(); g.lineWidth = 8; g.stroke();
    g.fillStyle = '#2E1F28'; for (let r = 0; r < n; r++) for (let cc = 0; cc < n; cc++) if (q.isDark(r, cc)) g.fillRect(qx + cc * s, qy + r * s, Math.ceil(s), Math.ceil(s));
    g.font = '36px "Patrick Hand"'; g.fillText('pindai untuk membuka', qx + uk / 2, qy + uk + 52);
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(90, 960, W - 180, 300, 36); g.fill(); g.lineWidth = 8; g.stroke();
    g.fillStyle = '#2E1F28'; g.font = '40px "Patrick Hand"'; g.fillText('atau buka ' + HAL_KADO.replace('https://', '') + ' dan ketik kode:', W / 2, 1020);
    tepi(k.kode, W / 2, 1120, 120, '#2F8F8C', 20);
    g.fillStyle = '#6a5560'; g.font = '32px "Patrick Hand"'; g.fillText('Kode ini khusus untuk ' + k.untuk + '. Jangan dibagikan, ya.', W / 2, 1215);
    return new Promise(r => c.toBlob(r, 'image/png'));
  }
  const teksPesan = k => `Halo! Ada kado kecil untuk ${k.untuk} dari ${k.dari} 🎁\n\nBuka di sini: ${HAL_KADO}?k=${encodeURIComponent(k.kode)}\nKode kado: ${k.kode}\n\nIsinya bisa diunduh dan dimainkan. Kode ini khusus untuk ${k.untuk}, jangan dibagikan ya. Selamat bersenang-senang! 😊`;
  function undangan(k) {
    const w = $('kUndangan'); w.innerHTML = '';
    const box = document.createElement('div'); box.className = 'ringkas'; box.style.cssText = 'border:1px solid #ddd;border-radius:10px;padding:10px';
    box.innerHTML = `<b>📨 Kirim ke penerima: ${esc(k.untuk)} · ${esc(k.kode)}</b>${k.status === 'draf' ? '<div style="color:#b3123a">⚠ Masih draf: dorong dulu, baru kirim (sebelum itu kodenya belum aktif).</div>' : ''}<pre style="white-space:pre-wrap;background:#f7f1e8;padding:8px;border-radius:8px;margin:6px 0"></pre>`;
    box.querySelector('pre').textContent = teksPesan(k);
    const bar = document.createElement('div'); bar.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';
    const b1 = document.createElement('button'); b1.textContent = '⬇️ Unduh gambar undangan'; b1.onclick = async () => KTT.unduh(await gambarUndangan(k), `undangan-kado_${slug(k.untuk)}.png`);
    const b2 = document.createElement('button'); b2.textContent = '📋 Salin pesan'; b2.onclick = async () => { try { await navigator.clipboard.writeText(teksPesan(k)); b2.textContent = 'Tersalin ✓'; } catch (e) { prompt('Salin pesan:', teksPesan(k)); } };
    bar.append(b1, b2); box.appendChild(bar); w.appendChild(box);
  }

  /* ---------- daftar kado ---------- */
  const LABEL = { draf: '📝 draf', aktif: '✅ aktif', tarik: '⏳ akan ditarik', ditarik: '🚫 ditarik' };
  function tampilDaftar() {
    const ds = daftar(), w = $('kDaftar'), draf = ds.filter(x => x.status === 'draf' || x.status === 'tarik').length;
    $('kDorong').textContent = '🚀 Dorong semua kado' + (draf ? ` (${draf})` : '');
    if (!ds.length) { w.textContent = 'Belum ada kado.'; return; }
    w.innerHTML = `<table style="width:100%;border-collapse:collapse">${ds.map((k, i) => `<tr style="border-bottom:1px solid #eee">
      <td>${esc(k.tgl)}</td><td><b>${esc(k.untuk)}</b><br><code>${esc(k.kode)}</code></td><td>${k.isi.map(esc).join('<br>')}</td><td>${LABEL[k.status] || k.status}</td>
      <td style="white-space:nowrap">${k.status !== 'ditarik' ? `<button data-i="${i}" data-a="kirim">📨 Kirim</button> ` : ''}${k.status === 'draf' ? `<button data-i="${i}" data-a="hapus">Hapus draf</button>` : k.status === 'aktif' ? `<button data-i="${i}" data-a="tarik">Tarik</button>` : k.status === 'tarik' ? `<button data-i="${i}" data-a="batal">Batal tarik</button>` : `<button data-i="${i}" data-a="buang">✕</button>`}</td></tr>`).join('')}</table>`;
    w.querySelectorAll('[data-a]').forEach(e => e.onclick = async () => {
      const ds2 = daftar(), k = ds2[+e.dataset.i], a = e.dataset.a;
      if (a === 'kirim') return undangan(k);
      if (a === 'hapus') { if (!confirm(`Hapus draf kado ${k.kode}?`)) return; await idb(k.id, undefined, true); ds2.splice(+e.dataset.i, 1); }
      if (a === 'tarik') { if (!confirm(`Tarik kado ${k.kode}? Setelah dorong berikutnya, kode ini tidak bisa dibuka lagi (yang sudah diunduh penerima tetap ada).`)) return; k.status = 'tarik'; }
      if (a === 'batal') k.status = 'aktif';
      if (a === 'buang') ds2.splice(+e.dataset.i, 1);
      simpanDaftar(ds2); tampilDaftar();
    });
  }

  /* ---------- dorong sekali ---------- */
  $('kDorong').onclick = async () => {
    const info = $('kDorongInfo'), b = $('kDorong'), ds = daftar(), baru = ds.filter(x => x.status === 'draf'), tarik = ds.filter(x => x.status === 'tarik');
    if (!baru.length && !tarik.length) return (info.textContent = 'Tidak ada kado draf atau kado yang ditarik.');
    let token = ''; try { token = localStorage.getItem(KUNCI_TOKEN) || ''; } catch (e) {}
    if (!token) return (info.innerHTML = 'Token GitHub belum ada di browser ini. Isi sekali di <b>Pabrik Main → 🚀 Dorong langsung ke Taman Main</b>.');
    const api = async (jalur, metode, isi) => {
      const r = await fetch('https://api.github.com/repos/' + REPO + jalur, { method: metode || 'GET', headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, body: isi ? JSON.stringify(isi) : undefined });
      if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(r.status === 401 ? 'Token ditolak (salah atau kedaluwarsa).' : r.status === 403 || r.status === 404 ? 'Token tidak punya izin menulis ke ' + REPO + '.' : 'GitHub ' + r.status + ': ' + (j.message || '')); }
      return r.json();
    };
    b.disabled = true;
    try {
      info.textContent = 'Membaca repo…';
      const ref = await api('/git/ref/heads/main'), induk = await api('/git/commits/' + ref.object.sha), pohon = await api('/git/trees/' + induk.tree.sha + '?recursive=1');
      const ada = new Set(pohon.tree.filter(x => x.type === 'blob').map(x => x.path));
      const isi = [];
      for (let i = 0; i < baru.length; i++) {
        const k = baru[i], jalur = 'kado/k/' + k.id + '.bin';
        if (ada.has(jalur)) throw new Error(`Kode ${k.kode} bentrok dengan kado yang sudah ada. Hapus draf ini lalu buat ulang.`);
        const data = await idb(k.id); if (!(data instanceof Uint8Array)) throw new Error(`Berkas draf ${k.kode} tidak ditemukan atau rusak di browser ini. Hapus draf lalu buat ulang.`);
        info.textContent = `Mengunggah kado ${i + 1}/${baru.length}: ${k.kode}…`;
        const bl = await api('/git/blobs', 'POST', { content: b64(data), encoding: 'base64' });
        isi.push({ path: jalur, mode: '100644', type: 'blob', sha: bl.sha });
      }
      tarik.forEach(k => { const jalur = 'kado/k/' + k.id + '.bin'; if (ada.has(jalur)) isi.push({ path: jalur, mode: '100644', type: 'blob', sha: null }); });
      if (isi.length) {
        info.textContent = 'Menyimpan commit…';
        const pb = await api('/git/trees', 'POST', { base_tree: induk.tree.sha, tree: isi });
        const km = await api('/git/commits', 'POST', { message: `Kotak Kado: +${baru.length} kado${tarik.length ? `, -${tarik.length} ditarik` : ''} (Pabrik Lembar)`, tree: pb.sha, parents: [ref.object.sha] });
        await api('/git/refs/heads/main', 'PATCH', { sha: km.sha });
      }
      const ds2 = daftar();
      for (const k of ds2) { if (baru.some(x => x.id === k.id)) { k.status = 'aktif'; await idb(k.id, undefined, true); } if (tarik.some(x => x.id === k.id)) k.status = 'ditarik'; }
      simpanDaftar(ds2); tampilDaftar();
      info.textContent = `Selesai ✓ ${baru.length} kado aktif${tarik.length ? `, ${tarik.length} ditarik` : ''}. Halaman kado biasanya siap dalam 1–2 menit (GitHub Pages memperbarui situs). Setelah itu kirim gambar undangan ke penerima.`;
    } catch (e) { console.error(e); info.textContent = 'Gagal: ' + (e.message || e); }
    b.disabled = false;
  };
})();
