/* 📖 Kirim ke flipbook Kasus Kos (kos.littlefindsbylia.my.id/komik).
   Mengirim slide episode yang sudah dirakit, plus halaman bonus khusus flipbook, ke repo ceritapakrt/game-kos
   lewat GitHub API, lalu memperbarui komik/data/komik.json. Tanpa server: token disimpan di browser ini saja
   (kunci berawalan rahasia_ sehingga tidak ikut Cadangan semua) dan tidak pernah ditulis ke log atau berkas. */
const REPO = 'ceritapakrt/game-kos', KUNCI_TOKEN = 'rahasia_token_game_kos', MANIFEST = 'komik/data/komik.json';
const SITUS = 'https://kos.littlefindsbylia.my.id/komik/';
const nn = n => String(n).padStart(2, '0');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tokenGH = () => { try { return localStorage.getItem(KUNCI_TOKEN) || ''; } catch (e) { return ''; } };
const idEp = (vol, no) => `v${nn(vol)}e${nn(no)}`;
const folderEp = (vol, no) => `komik/vol-${nn(vol)}/ep-${nn(no)}/`;

async function shaBlob(u8) {
  const kepala = new TextEncoder().encode('blob ' + u8.length + '\0'), gab = new Uint8Array(kepala.length + u8.length);
  gab.set(kepala); gab.set(u8, kepala.length);
  return [...new Uint8Array(await crypto.subtle.digest('SHA-1', gab))].map(b => b.toString(16).padStart(2, '0')).join('');
}
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const dariB64 = s => { const bin = atob(s.replace(/\s/g, '')); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return new TextDecoder().decode(u8); };

function buatApi(token) {
  return async (jalur, metode, isi) => {
    const r = await fetch('https://api.github.com/repos/' + REPO + jalur, { method: metode || 'GET', cache: 'no-store',
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, body: isi ? JSON.stringify(isi) : undefined });
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      if (r.status === 401) throw new Error('Token ditolak (salah atau kedaluwarsa). Buat token baru lalu simpan lagi.');
      if (r.status === 403 || r.status === 404) throw new Error('Token tidak punya izin menulis ke ' + REPO + '. Periksa: repo yang dipilih ' + REPO + ' dan izin Contents: Read and write.');
      if (r.status === 409 || r.status === 422) throw new Error('Repo baru saja berubah di tempat lain. Tekan Kirim sekali lagi.');
      throw new Error('GitHub ' + r.status + ': ' + (j.message || ''));
    }
    return r.json();
  };
}

// ubah gambar jadi JPG untuk web (lebar maks 1080, kualitas 0,85 supaya cepat dibuka di HP)
async function jpgWeb(blob, lebarMaks = 1080, mutu = 0.85) {
  const bmp = await createImageBitmap(blob), s = Math.min(1, lebarMaks / bmp.width);
  const c = new OffscreenCanvas(Math.round(bmp.width * s), Math.round(bmp.height * s));
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(bmp, 0, 0, c.width, c.height);
  return new Uint8Array(await (await c.convertToBlob({ type: 'image/jpeg', quality: mutu })).arrayBuffer());
}

async function bacaRepo(api, lapor) {
  lapor('Membaca repo…');
  const info = await api(''), cabang = info.default_branch;
  const ref = await api('/git/ref/heads/' + encodeURIComponent(cabang)), induk = await api('/git/commits/' + ref.object.sha);
  const pohon = await api('/git/trees/' + induk.tree.sha + '?recursive=1');
  const lama = {}; pohon.tree.forEach(x => { if (x.type === 'blob') lama[x.path] = x.sha; });
  let man = { versi: 1, judul: 'Kasus Kos', diperbarui: '', volume: [] };
  if (lama[MANIFEST]) { const bl = await api('/git/blobs/' + lama[MANIFEST]); try { man = JSON.parse(dariB64(bl.content)); } catch (e) { throw new Error('komik.json di repo rusak, jadi tidak ditimpa. Kabari Claude.'); } }
  if (!Array.isArray(man.volume)) man.volume = [];
  return { cabang, ref, induk, lama, man };
}
async function simpanKomit(api, repo, ubah, hapus, pesan, lapor) {
  const isiPohon = [];
  for (let i = 0; i < ubah.length; i++) {
    lapor('Mengunggah ' + (i + 1) + '/' + ubah.length + ': ' + ubah[i].path.replace('komik/', ''));
    const bl = await api('/git/blobs', 'POST', { content: b64(ubah[i].u8), encoding: 'base64' });
    isiPohon.push({ path: ubah[i].path, mode: '100644', type: 'blob', sha: bl.sha });
  }
  hapus.forEach(p => isiPohon.push({ path: p, mode: '100644', type: 'blob', sha: null }));
  if (!isiPohon.length) return 0;
  lapor('Menyimpan…');
  const pohonBaru = await api('/git/trees', 'POST', { base_tree: repo.induk.tree.sha, tree: isiPohon });
  const komit = await api('/git/commits', 'POST', { message: pesan, tree: pohonBaru.sha, parents: [repo.ref.object.sha] });
  await api('/git/refs/heads/' + encodeURIComponent(repo.cabang), 'PATCH', { sha: komit.sha });
  return isiPohon.length;
}
const keluarkanEp = (man, id) => { man.volume.forEach(v => { v.episode = (v.episode || []).filter(e => e.id !== id); }); man.volume = man.volume.filter(v => (v.episode || []).length); };
const jsonU8 = man => new TextEncoder().encode(JSON.stringify(man, null, 1) + '\n');

/* D: { sr(), ep(), eps(), totalEp(), slideBlob(no), idb(k[,v]), idbHapus(k), simpanGambar(k, file, maks), urlGambar(k), simpanEps(), genreNama(id), tgl(), msg(t) } */
export function tabFlipbook(wadah, D) {
  const SR = D.sr(), EP = D.ep();
  if (SR.mode !== 'ktt') { wadah.innerHTML = '<div class="kartu"><h4>📖 Flipbook Kasus Kos</h4><p class="ket">Flipbook ini khusus seri Kos Tanggal Tua. Pilih seri Kos Tanggal Tua di bilah atas.</p></div>'; return; }
  const total = D.totalEp(), volSr = SR.volume.find(v => v.id === EP.volId) || SR.volume[0];
  const urutDiVol = D.eps().filter(e => e.volId === EP.volId).sort((a, b) => a.no - b.no).indexOf(EP) + 1;
  const F = EP.flipbook ||= {};
  F.vol ??= volSr?.no || 1; F.no ??= urutDiVol || 1; F.judulVol ??= volSr?.judul || ''; F.judul ??= EP.naskah?.judul || '';
  F.teaser ??= EP.naskah?.hook_sampul || ''; F.tanggal ??= D.tgl();
  // samakan daftar halaman dengan jumlah slide sekarang (slide ajakan bisa dinyalakan/dimatikan)
  F.halaman = (F.halaman || []).filter(h => h.jenis !== 'slide' || h.no <= total);
  for (let no = 1; no <= total; no++) if (!F.halaman.some(h => h.jenis === 'slide' && h.no === no)) {
    const sesudah = F.halaman.findIndex(h => h.jenis === 'slide' && h.no > no); const baru = { jenis: 'slide', no, ikut: no <= 11, bonus: false }; // slide 12 ajakan media sosial: bawaan tidak ikut ke flipbook
    sesudah < 0 ? (() => { const akhirSlide = F.halaman.map(h => h.jenis).lastIndexOf('slide'); F.halaman.splice(akhirSlide + 1, 0, baru); })() : F.halaman.splice(sesudah, 0, baru);
  }
  const labelSlide = no => no > 11 ? 'ajakan' : String(EP.naskah?.halaman?.find(h => +h.no === no)?.peran || (no === 1 ? 'sampul' : '')).replace(/_/g, ' ');
  const ada = !!tokenGH(), id = idEp(F.vol, F.no);
  const genre = D.genreNama(volSr?.genre);

  wadah.innerHTML = `<div class="kartu" id="fbKartu"><h4>📖 Kirim ke flipbook Kasus Kos</h4>
    <p class="ket">Episode ini tampil di <b>${esc(SITUS)}</b>, dikelompokkan per volume. Gratis untuk pembaca. Halaman bonus hanya ada di flipbook, tidak di Instagram.</p>
    ${ada ? `<div class="bar"><span class="ket">🔑 Token GitHub tersimpan di browser ini saja (tidak ikut Cadangan).</span><button class="kecil" id="fbLupa">Lupakan token</button></div>`
      : `<div class="kartu" style="background:#FFFDF8"><b>Pasang token sekali</b>
        <ol class="ket" style="margin:6px 0 8px 18px;padding:0;line-height:1.6">
          <li>Buka github.com, masuk dengan akun yang memiliki repo <code>${REPO}</code>. Klik foto profil → <b>Settings</b> → <b>Developer settings</b> → <b>Personal access tokens</b> → <b>Fine-grained tokens</b> → <b>Generate new token</b>.</li>
          <li>Token name: <code>Studio Episode flipbook</code>. Expiration: pilih <b>1 tahun</b> (atau sesuai selera).</li>
          <li>Resource owner: <b>ceritapakrt</b>. Repository access: <b>Only select repositories</b> → pilih <code>game-kos</code> saja.</li>
          <li>Permissions → Repository permissions → <b>Contents: Read and write</b>. Yang lain biarkan (Metadata otomatis Read-only).</li>
          <li>Klik <b>Generate token</b>, salin token yang diawali <code>github_pat_</code>, tempel di bawah, lalu Simpan token. Kalau ceritapakrt adalah organisasi dan token berstatus menunggu, setujui dulu di pengaturan organisasi → Personal access tokens → Pending requests.</li></ol>
        <div class="bar"><input type="password" id="fbToken" placeholder="github_pat_…" autocomplete="off" style="min-width:280px"><button id="fbSimpanToken">Simpan token</button></div>
        <p class="ket">Token hanya bisa mengubah repo game-kos dan disimpan di browser ini saja.</p></div>`}
    <div class="grid3">
      <label class="blok">Volume (01, 02, …)<input type="number" min="1" max="99" id="fbVol" value="${+F.vol}"></label>
      <label class="blok">Episode ke- di dalam volume<input type="number" min="1" max="99" id="fbNo" value="${+F.no}"></label>
      <label class="blok">Tanggal tayang<input type="date" id="fbTgl" value="${esc(F.tanggal)}"></label></div>
    <div class="grid2">
      <label class="blok">Judul volume (boleh kosong)<input id="fbJudulVol" value="${esc(F.judulVol)}"></label>
      <label class="blok">Judul episode<input id="fbJudul" value="${esc(F.judul)}"></label></div>
    <label class="blok">Teaser di daftar episode (jangan bocorkan jawaban)<input id="fbTeaser" value="${esc(F.teaser)}"></label>
    <p class="ket" id="fbAlamat">Alamat episode: <code>${esc(SITUS + '#' + id)}</code>${F.terkirim ? ` · terakhir dikirim sebagai Volume ${nn(F.terkirim.vol)} Episode ${nn(F.terkirim.no)} (${esc(F.terkirim.waktu)})` : ' · belum pernah dikirim'}</p>
    <h4 style="margin-top:10px">Halaman di flipbook</h4>
    <p class="ket">Centang "tampil" untuk halaman yang ikut. Tandai "bonus" untuk halaman yang hanya ada di flipbook (pembaca melihat pita BONUS). Urutan bisa digeser dengan ▲▼.</p>
    <div id="fbHal"></div>
    <div class="bar"><label class="tombol">＋ Halaman bonus (gambar 4:5) <input type="file" accept="image/*" multiple id="fbTambah"></label>
      <span class="ket">Misalnya catatan detektif Tata, petunjuk yang terlewat, atau adegan setelah kasus selesai.</span></div>
    <div class="bar"><button class="utama" id="fbKirim"${ada ? '' : ' disabled'}>📤 Kirim ke flipbook</button>
      ${F.terkirim ? '<button class="bahaya" id="fbTarik">Tarik dari flipbook</button>' : ''}
      <span id="fbInfo" class="ket"></span></div>
    <p class="ket">Flipbook ter-update 1–2 menit setelah terkirim. Kirim ulang kapan saja untuk memperbaiki; halaman lama di folder episode itu ikut diganti. Volume ${genre ? '(genre ' + esc(genre) + ') ' : ''}mengikuti nomor yang Bapak isi di atas.</p></div>`;

  const $ = i => wadah.querySelector('#' + i), info = t => { $('fbInfo').textContent = t; };
  const simpan = () => D.simpanEps();
  const ikatIsi = (elId, kunci, angka) => { const el = $(elId); el.oninput = el.onchange = () => { F[kunci] = angka ? Math.max(1, Math.min(99, +el.value || 1)) : el.value; simpan(); if (angka) $('fbAlamat').querySelector('code').textContent = SITUS + '#' + idEp(F.vol, F.no); }; };
  ikatIsi('fbVol', 'vol', true); ikatIsi('fbNo', 'no', true); ikatIsi('fbTgl', 'tanggal'); ikatIsi('fbJudulVol', 'judulVol'); ikatIsi('fbJudul', 'judul'); ikatIsi('fbTeaser', 'teaser');

  if (!ada) $('fbSimpanToken').onclick = () => { const v = $('fbToken').value.trim(); if (!/^(github_pat_|ghp_)/.test(v)) return alert('Token GitHub biasanya diawali github_pat_'); localStorage.setItem(KUNCI_TOKEN, v); tabFlipbook(wadah, D); };
  else $('fbLupa').onclick = () => { if (confirm('Hapus token GitHub flipbook dari browser ini?')) { localStorage.removeItem(KUNCI_TOKEN); tabFlipbook(wadah, D); } };

  async function gambarDaftar() {
    const box = $('fbHal');
    box.innerHTML = F.halaman.map((h, i) => `<div class="barisGbr" data-i="${i}" style="grid-template-columns:60px 1fr">
      ${h.jenis === 'tambah' ? `<img data-thumb="${esc(h.kunci)}" style="width:60px;height:75px" alt="">` : `<div class="kosong" style="width:60px;height:75px">Slide ${nn(h.no)}</div>`}
      <div class="bar" style="margin:0"><b>${h.jenis === 'tambah' ? 'Halaman tambahan' : 'Slide ' + nn(h.no)}</b> <span class="ket">${esc(h.jenis === 'tambah' ? (h.nama || '') : labelSlide(h.no))}</span>
        <label><input type="checkbox" data-f="ikut"${h.ikut !== false ? ' checked' : ''}> tampil</label>
        <label><input type="checkbox" data-f="bonus"${h.bonus ? ' checked' : ''}> bonus</label>
        <button class="kecil" data-geser="-1"${i ? '' : ' disabled'}>▲</button><button class="kecil" data-geser="1"${i < F.halaman.length - 1 ? '' : ' disabled'}>▼</button>
        ${h.jenis === 'tambah' ? '<button class="kecil bahaya" data-hapus>Hapus</button>' : ''}</div></div>`).join('');
    box.querySelectorAll('[data-i]').forEach(r => {
      const i = +r.dataset.i, h = F.halaman[i];
      r.querySelectorAll('[data-f]').forEach(c => c.onchange = () => { h[c.dataset.f] = c.checked; simpan(); });
      r.querySelectorAll('[data-geser]').forEach(b => b.onclick = () => { const j = i + +b.dataset.geser; [F.halaman[i], F.halaman[j]] = [F.halaman[j], F.halaman[i]]; simpan(); gambarDaftar(); });
      const hp = r.querySelector('[data-hapus]'); if (hp) hp.onclick = async () => { if (!confirm('Hapus halaman tambahan ini?')) return; await D.idbHapus(h.kunci); F.halaman.splice(i, 1); await simpan(); gambarDaftar(); };
    });
    for (const im of box.querySelectorAll('[data-thumb]')) { const u = await D.urlGambar(im.dataset.thumb); if (u) im.src = u; }
  }
  gambarDaftar();

  $('fbTambah').onchange = async e => {
    for (const f of e.target.files) {
      const kunci = `flipbonus__${EP.id}__${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
      await D.simpanGambar(kunci, f, 1700);
      F.halaman.push({ jenis: 'tambah', kunci, nama: f.name.slice(0, 40), ikut: true, bonus: true });
    }
    await simpan(); e.target.value = ''; gambarDaftar(); D.msg('Halaman bonus ditambahkan.');
  };

  const kunciTombol = mati => wadah.querySelectorAll('#fbKirim, #fbTarik').forEach(b => { b.disabled = mati; });

  $('fbKirim').onclick = async () => {
    const ikut = F.halaman.filter(h => h.ikut !== false);
    if (!ikut.length) return alert('Belum ada halaman yang dicentang "tampil".');
    if (!F.judul.trim()) return alert('Isi judul episode dulu.');
    const id = idEp(F.vol, F.no), folder = folderEp(F.vol, F.no), sumber = `${SR.id}:${EP.id}`;
    kunciTombol(true); info('Menyiapkan…');
    try {
      const api = buatApi(tokenGH()), repo = await bacaRepo(api, info), man = repo.man;
      const lain = man.volume.flatMap(v => v.episode || []).find(e => e.id === id && e.sumber && e.sumber !== sumber);
      if (lain && !confirm(`Volume ${nn(F.vol)} Episode ${nn(F.no)} di flipbook sudah berisi "${lain.judul}" dari episode lain. Timpa?`)) { info('Dibatalkan.'); kunciTombol(false); return; }
      // berkas gambar
      const berkas = [], halaman = [];
      for (let i = 0; i < ikut.length; i++) {
        const h = ikut[i]; info('Menggambar halaman ' + (i + 1) + '/' + ikut.length + '…');
        const blob = h.jenis === 'slide' ? await D.slideBlob(h.no, { bersih: true }) : await D.idb(h.kunci); // versi bersih: tanpa ajakan media sosial dan nomor slide
        if (!blob) throw new Error('Gambar halaman tambahan "' + (h.nama || '') + '" hilang dari browser ini. Hapus lalu tambahkan lagi.');
        const u8 = await jpgWeb(blob), nama = nn(i + 1) + '.jpg';
        berkas.push({ path: folder + nama, u8 }); halaman.push(h.bonus ? { src: folder.replace('komik/', '') + nama, bonus: true } : { src: folder.replace('komik/', '') + nama });
        if (i === 0) berkas.push({ path: folder + 'sampul.jpg', u8: await jpgWeb(blob, 360, 0.8) });
      }
      // pindah alamat: keluarkan yang lama
      const hapus = new Set();
      const lamaId = F.terkirim ? idEp(F.terkirim.vol, F.terkirim.no) : null;
      if (lamaId && lamaId !== id) {
        const punyaLama = man.volume.flatMap(v => v.episode || []).find(e => e.id === lamaId);
        if (!punyaLama || !punyaLama.sumber || punyaLama.sumber === sumber) {
          keluarkanEp(man, lamaId);
          const fl = folderEp(F.terkirim.vol, F.terkirim.no); Object.keys(repo.lama).filter(p => p.startsWith(fl)).forEach(p => hapus.add(p));
        }
      }
      const baru = new Set(berkas.map(b => b.path));
      Object.keys(repo.lama).filter(p => p.startsWith(folder) && !baru.has(p)).forEach(p => hapus.add(p));
      // manifest
      keluarkanEp(man, id);
      let vol = man.volume.find(v => +v.no === +F.vol);
      if (!vol) { vol = { no: +F.vol, judul: '', genre: '', deskripsi: '', episode: [] }; man.volume.push(vol); }
      if (F.judulVol.trim()) vol.judul = F.judulVol.trim();
      if (!vol.genre && genre) vol.genre = genre;
      vol.episode = vol.episode || [];
      vol.episode.push({ id, no: +F.no, judul: F.judul.trim(), teaser: F.teaser.trim(), tanggal: F.tanggal || D.tgl(), rev: Date.now().toString(36),
        sampul: folder.replace('komik/', '') + 'sampul.jpg', halaman, sumber });
      vol.episode.sort((a, b) => a.no - b.no); man.volume.sort((a, b) => a.no - b.no);
      man.diperbarui = new Date().toISOString();
      berkas.push({ path: MANIFEST, u8: jsonU8(man) });
      const ubah = [];
      for (const b of berkas) if (repo.lama[b.path] !== await shaBlob(b.u8)) ubah.push(b);
      await simpanKomit(api, repo, ubah, [...hapus], `Flipbook: Volume ${nn(F.vol)} Episode ${nn(F.no)} ${F.judul.trim()} (Studio Episode)`, info);
      F.terkirim = { vol: +F.vol, no: +F.no, waktu: new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) };
      await simpan();
      tabFlipbook(wadah, D);
      wadah.querySelector('#fbInfo').innerHTML = `✓ Terkirim (${ikut.length} halaman${halaman.filter(h => h.bonus).length ? ', ' + halaman.filter(h => h.bonus).length + ' bonus' : ''}). Tayang dalam 1–2 menit di <a href="${esc(SITUS + '#' + id)}" target="_blank" rel="noopener">${esc(SITUS + '#' + id)}</a>`;
    } catch (er) { info('Gagal: ' + er.message); kunciTombol(false); }
  };

  const tarik = $('fbTarik');
  if (tarik) tarik.onclick = async () => {
    const t = F.terkirim; if (!confirm(`Tarik Volume ${nn(t.vol)} Episode ${nn(t.no)} dari flipbook? Gambarnya di flipbook ikut dihapus; data di Studio Episode tetap ada.`)) return;
    kunciTombol(true);
    try {
      const api = buatApi(tokenGH()), repo = await bacaRepo(api, info), id = idEp(t.vol, t.no), fl = folderEp(t.vol, t.no);
      const e = repo.man.volume.flatMap(v => v.episode || []).find(x => x.id === id);
      if (e && e.sumber && e.sumber !== `${SR.id}:${EP.id}`) throw new Error('Alamat itu sekarang berisi episode lain, jadi tidak ditarik.');
      keluarkanEp(repo.man, id); repo.man.diperbarui = new Date().toISOString();
      await simpanKomit(api, repo, [{ path: MANIFEST, u8: jsonU8(repo.man) }], Object.keys(repo.lama).filter(p => p.startsWith(fl)), `Flipbook: tarik Volume ${nn(t.vol)} Episode ${nn(t.no)} (Studio Episode)`, info);
      delete F.terkirim; await simpan(); tabFlipbook(wadah, D); wadah.querySelector('#fbInfo').textContent = '✓ Episode ditarik dari flipbook.';
    } catch (er) { info('Gagal: ' + er.message); kunciTombol(false); }
  };
}

/* 📕 Dorong sampul volume ke rak Kasus Kos.
   v: { no, judul, genre (nama), deskripsi }. blob: gambar sampul (boleh null = hanya judul/genre/deskripsi;
   rak lalu memakai sampul otomatis dari episode pertama). */
export const adaTokenFlipbook = () => !!tokenGH();
export async function dorongVolume(v, blob, lapor = () => {}) {
  if (!tokenGH()) throw new Error('Token GitHub flipbook belum dipasang. Pasang dulu di tab Ekspor → Kirim ke flipbook.');
  const api = buatApi(tokenGH()), repo = await bacaRepo(api, lapor), man = repo.man;
  let vol = man.volume.find(x => +x.no === +v.no);
  if (!vol) { vol = { no: +v.no, judul: '', genre: '', deskripsi: '', episode: [] }; man.volume.push(vol); man.volume.sort((a, b) => a.no - b.no); }
  vol.judul = String(v.judul || '').trim(); if (v.genre) vol.genre = v.genre; vol.deskripsi = String(v.deskripsi || '').trim();
  const ubah = [], jalur = `komik/vol-${nn(v.no)}/sampul.jpg`;
  if (blob) {
    lapor('Menyiapkan gambar sampul…');
    const u8 = await jpgWeb(blob, 900, 0.86);
    if (repo.lama[jalur] !== await shaBlob(u8)) ubah.push({ path: jalur, u8 });
    vol.sampul = `vol-${nn(v.no)}/sampul.jpg`; vol.rev = Date.now().toString(36);
  }
  man.diperbarui = new Date().toISOString();
  ubah.push({ path: MANIFEST, u8: jsonU8(man) });
  await simpanKomit(api, repo, ubah, [], `Flipbook: sampul dan info Volume ${nn(v.no)} (Studio Episode)`, lapor);
  return { url: SITUS + '#vol-' + nn(v.no), adaEpisode: (vol.episode || []).length };
}
