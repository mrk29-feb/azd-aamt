/* Studio Episode · pemeriksa jawaban AI. Merah (error) wajib diperbaiki lewat prompt perbaikan,
   kuning (peringatan) disarankan, biru (info) hanya catatan. Juga menghitung "Uji daya pikat". */
import { GENRE, PERAN, TATA, TATA_AWAL, SHOT, HAL_AI, MAKS_KATA_DIALOG, MAKS_BALON_PANEL, MAKS_KATA_KET, MAKS_KATA_HOOK, JENIS_BALON, POSISI, KRITERIA_EDITOR, SKOR_MIN } from './data.js?v=3';

const s = v => String(v ?? '').trim();
export const hitungKata = t => s(t).split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
const potong = (t, n = 60) => { t = s(t); return t.length > n ? t.slice(0, n - 1) + '…' : t; };

/* ambil JSON dari jawaban AI: buang ``` , kutip lengkung, koma menggantung */
export function bacaJson(raw) {
  let t = String(raw || '').replace(/```(?:json)?/gi, '');
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a < 0 || b < a) throw new Error('Tidak ada JSON di teks yang ditempel. Pastikan seluruh jawaban AI tersalin.');
  t = t.slice(a, b + 1);
  try { return JSON.parse(t); } catch (e1) {
    const rapi = t.replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/,\s*([}\]])/g, '$1').replace(/\u00A0/g, ' ');
    try { return JSON.parse(rapi); } catch (e2) {
      const m = /position (\d+)/.exec(e2.message), pos = m ? +m[1] : -1;
      throw new Error('JSON rusak' + (pos >= 0 ? ` di sekitar: "${rapi.slice(Math.max(0, pos - 40), pos + 20).replace(/\s+/g, ' ')}"` : '') + '. Biasanya jawaban AI terpotong. Minta AI: "Kirim ulang JSON lengkap, hanya JSON."');
    }
  }
}

const idDikenal = (seri, naskah) => {
  const k = new Set(Object.keys(seri.kitab.tokoh));
  (naskah?.figuran || []).forEach(f => f && f.id && k.add(String(f.id)));
  return k;
};
const diamDari = (seri, naskah) => {
  const d = new Set(Object.entries(seri.kitab.tokoh).filter(([, t]) => t.bicara === false).map(([id]) => id));
  (naskah?.figuran || []).forEach(f => f && f.id && f.bicara === false && d.add(String(f.id)));
  return d;
};

/* ================= ide ================= */
export function periksaIde(d, seri) {
  const masalah = [];
  const arr = [d?.ide].flat().filter(x => x && typeof x === 'object');
  if (!arr.length) throw new Error('JSON tidak berisi daftar "ide".');
  if (arr.length !== 3) masalah.push({ tingkat: 'peringatan', pesan: `AI memberi ${arr.length} ide, bukan 3.` });
  const kenal = new Set(Object.keys(seri.kitab.tokoh));
  const ide = arr.map((x, i) => {
    const lok = `Ide ${i + 1}`;
    if (!s(x.judul)) masalah.push({ tingkat: 'peringatan', lokasi: lok, pesan: 'tanpa judul.' });
    if (!s(x.hook_sampul)) masalah.push({ tingkat: 'peringatan', lokasi: lok, pesan: 'tanpa hook sampul.' });
    else if (hitungKata(x.hook_sampul) > MAKS_KATA_HOOK) masalah.push({ tingkat: 'peringatan', lokasi: lok, pesan: `hook sampul ${hitungKata(x.hook_sampul)} kata (maks ${MAKS_KATA_HOOK}).` });
    const tokoh = [x.tokoh].flat().filter(Boolean).map(String);
    const asing = tokoh.filter(t => !kenal.has(t) && ![x.figuran].flat().some(f => f && f.id === t));
    if (asing.length) masalah.push({ tingkat: 'peringatan', lokasi: lok, pesan: `tokoh tidak dikenal: ${asing.join(', ')}.` });
    return { ...x, tokoh: tokoh.filter(t => kenal.has(t)), figuran: [x.figuran].flat().filter(f => f && f.id).slice(0, 2), petunjuk: [x.petunjuk].flat().filter(Boolean) };
  });
  return { ide, masalah };
}

/* ================= naskah ================= */
const ALIAS_PERAN = { flashforward: 'flash_forward', 'flash-forward': 'flash_forward', kilas_depan: 'flash_forward', cover: 'sampul', opening: 'pembuka', story: 'cerita', ajakan: 'ajak', tebak: 'ajak', pengungkapan: 'penutup', reveal: 'penutup', punchline: 'penutup' };

export function periksaNaskah(n, { seri, ep, arsip = [], genre, wajibEditor = true }) {
  const out = [], tambah = (tingkat, lokasi, pesan) => out.push({ tingkat, lokasi, pesan });
  const g = GENRE[genre] || GENRE.komedi, misteri = genre === 'misteri';
  if (!n || typeof n !== 'object') return { masalah: [{ tingkat: 'error', pesan: 'Bukan objek JSON.' }], uji: [] };
  if (n.format && n.format !== 'naskah-episode') tambah('peringatan', '', `"format" berisi "${n.format}", seharusnya "naskah-episode".`);
  if (+n.nomor !== +ep.no) { tambah('info', '', `Nomor episode di naskah ${n.nomor ?? '(kosong)'} disesuaikan menjadi ${ep.no}.`); n.nomor = ep.no; }
  if (s(n.genre) && s(n.genre) !== genre) tambah('peringatan', '', `Genre naskah "${n.genre}", padahal volume ini ${g.nama}.`);
  if (!s(n.judul)) tambah('error', '', 'Judul episode kosong.');
  if (!s(n.hook_sampul)) tambah('error', 'Sampul', 'hook_sampul kosong.');
  else {
    const k = hitungKata(n.hook_sampul);
    if (k > MAKS_KATA_HOOK) tambah('error', 'Sampul', `hook_sampul ${k} kata (maks ${MAKS_KATA_HOOK}): "${potong(n.hook_sampul)}".`);
    if (!/\?\s*$/.test(s(n.hook_sampul))) tambah('peringatan', 'Sampul', 'hook_sampul sebaiknya berbentuk pertanyaan (diakhiri tanda tanya).');
  }
  if (!s(n.ringkasan)) tambah('peringatan', '', 'ringkasan kosong (dipakai supaya episode berikutnya tidak mengulang).');

  // figuran
  const fig = [n.figuran].flat().filter(Boolean); n.figuran = fig;
  if (fig.length > 2) tambah('error', 'Figuran', `${fig.length} figuran, maksimal 2.`);
  fig.forEach((f, i) => {
    if (!s(f.id) || !s(f.nama) || !s(f.tampilan)) tambah('error', `Figuran ${i + 1}`, 'wajib punya id, nama, dan tampilan.');
    if (seri.kitab.tokoh[f.id]) tambah('error', `Figuran ${i + 1}`, `id "${f.id}" sudah dipakai tokoh tetap. Pakai id lain.`);
  });
  const kenal = idDikenal(seri, n), diam = diamDari(seri, n);
  const larang = s(seri.kitab.kata_terlarang).toLowerCase().split(/[,;\n]+/).map(x => x.trim()).filter(x => x.length > 1);

  // halaman
  const H = [n.halaman].flat().filter(h => h && typeof h === 'object');
  if (H.length !== HAL_AI) tambah('error', '', `Array "halaman" berisi ${H.length} halaman, seharusnya tepat ${HAL_AI} (no 1 sampai ${HAL_AI}).`);
  const per = {}; H.forEach(h => { const no = +h.no; if (per[no]) tambah('error', `Halaman ${no}`, 'nomor halaman ganda.'); per[no] = h; });
  for (let no = 1; no <= HAL_AI; no++) if (!per[no]) tambah('error', `Halaman ${no}`, 'tidak ada.');
  H.forEach(h => { if (!(+h.no >= 1 && +h.no <= HAL_AI)) tambah('error', `Halaman ${h.no}`, `nomor di luar 1–${HAL_AI}.`); });
  n.halaman = H.filter(h => +h.no >= 1 && +h.no <= HAL_AI).sort((a, b) => a.no - b.no);

  const shotDipakai = new Set(); let satuPanel = 0; const tampil = {}; // id -> halaman pertama tampil
  const catatTampil = (id, no) => { if (!(id in tampil) || no < tampil[id]) tampil[id] = no; };
  n.halaman.forEach(h => {
    const no = +h.no, lok = `Halaman ${no}`, harus = PERAN[no];
    const peran = ALIAS_PERAN[s(h.peran).toLowerCase()] || s(h.peran).toLowerCase();
    if (peran !== harus.id) { if (peran) tambah('peringatan', lok, `peran "${h.peran}" disesuaikan menjadi "${harus.id}".`); }
    h.peran = harus.id;
    if (no === 1) {
      if (!s(h.gambar)) tambah('error', lok, 'deskripsi "gambar" sampul kosong.');
      (h.tokoh || []).forEach(t => { if (!kenal.has(String(t.id))) tambah('error', lok, `tokoh "${t.id}" tidak ada di Kitab maupun figuran.`); else catatTampil(String(t.id), 1); });
      if ((h.panel || []).length) tambah('info', lok, 'sampul tidak memakai panel; isi panel diabaikan.');
      return;
    }
    const P = [h.panel].flat().filter(p => p && typeof p === 'object'); h.panel = P;
    const [mn, mx] = harus.panel;
    if (P.length < mn || P.length > mx) tambah('error', lok, `${P.length} panel; halaman ini harus ${mn}–${mx} panel.`);
    if (P.length === 1 && no >= 4) satuPanel++;
    if (!s(h.tata)) { if (TATA_AWAL[P.length]) { h.tata = TATA_AWAL[P.length]; tambah('info', lok, `tata panel kosong, dipakai "${h.tata}".`); } }
    else if (!TATA[h.tata]) tambah('error', lok, `kode tata "${h.tata}" tidak dikenal. Pilih salah satu: ${Object.keys(TATA).join(', ')}.`);
    else if (TATA[h.tata].n !== P.length) tambah('error', lok, `tata "${h.tata}" untuk ${TATA[h.tata].n} panel, padahal halaman ini ${P.length} panel.`);
    if (no <= 10 && !s(h.hook_akhir)) tambah('error', lok, '"hook_akhir" kosong. Panel terakhir harus memancing pembaca menggeser.');
    if (no === 10 && !s(h.ajak_komentar)) tambah('error', lok, `"ajak_komentar" kosong (contoh: "${g.ajak}").`);
    let kataHal = 0;
    P.forEach((p, i) => {
      const lp = `${lok} panel ${i + 1}`;
      if (!s(p.aksi)) tambah('error', lp, '"aksi" kosong.');
      const shot = s(p.shot).toLowerCase();
      if (shot && SHOT[shot]) { p.shot = shot; shotDipakai.add(shot); } else tambah('peringatan', lp, `shot "${p.shot || ''}" tidak dikenal; dianggap "medium".`);
      p.tokoh = [p.tokoh].flat().filter(t => t && t.id);
      p.tokoh.forEach(t => {
        t.id = String(t.id);
        if (!kenal.has(t.id)) tambah('error', lp, `tokoh "${t.id}" tidak ada di Kitab maupun figuran.`); else catatTampil(t.id, no);
        const pos = s(t.posisi).toLowerCase(); if (!POSISI.includes(pos)) { if (pos) tambah('info', lp, `posisi "${t.posisi}" dianggap "tengah".`); t.posisi = 'tengah'; } else t.posisi = pos;
      });
      p.dialog = [p.dialog].flat().filter(Boolean);
      if (p.dialog.length > MAKS_BALON_PANEL) tambah('error', lp, `${p.dialog.length} balon, maksimal ${MAKS_BALON_PANEL}.`);
      p.dialog.forEach((d, j) => {
        const ld = `${lp} balon ${j + 1}`, oleh = String(d.oleh || '');
        if (!s(d.teks)) { tambah('error', ld, 'teks kosong.'); return; }
        const k = hitungKata(d.teks); kataHal += k;
        if (k > MAKS_KATA_DIALOG) tambah('error', ld, `dialog ${namaId(seri, n, oleh)} ${k} kata (maks ${MAKS_KATA_DIALOG}): "${potong(d.teks, 80)}".`);
        if (!kenal.has(oleh)) tambah('error', ld, `pembicara "${oleh}" tidak dikenal.`);
        const jenis = s(d.jenis).toLowerCase();
        if (!JENIS_BALON.includes(jenis)) { if (jenis) tambah('info', ld, `jenis "${d.jenis}" dianggap "bicara".`); d.jenis = 'bicara'; } else d.jenis = jenis;
        if (diam.has(oleh) && d.jenis !== 'pikir') tambah('error', ld, `${namaId(seri, n, oleh)} tidak berbicara; ubah jenis menjadi "pikir" atau pindahkan dialognya ke tokoh lain.`);
        if (kenal.has(oleh) && !p.tokoh.some(t => t.id === oleh)) tambah('peringatan', ld, `${namaId(seri, n, oleh)} bicara tetapi tidak ada di "tokoh" panel ini (balon tanpa arah ekor).`);
        if (/—/.test(d.teks)) tambah('peringatan', ld, 'ada tanda pisah panjang (—).');
        const kecil = s(d.teks).toLowerCase(); larang.forEach(w => { if (new RegExp(`(^|[^\\p{L}])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'u').test(kecil)) tambah('error', ld, `memuat kata terlarang "${w}".`); });
      });
      // urutan baca: pembicara pertama tidak boleh lebih kanan dari pembicara kedua
      if (p.dialog.length === 2) {
        const pos = d => POSISI.indexOf((p.tokoh.find(t => t.id === String(d.oleh)) || {}).posisi);
        const a = pos(p.dialog[0]), b = pos(p.dialog[1]);
        if (a > b && a >= 0 && b >= 0 && p.dialog[0].oleh !== p.dialog[1].oleh) tambah('peringatan', lp, 'pembicara pertama berada di kanan pembicara kedua; urutan baca jadi terbalik.');
      }
      if (s(p.keterangan) && hitungKata(p.keterangan) > MAKS_KATA_KET) tambah('peringatan', lp, `keterangan ${hitungKata(p.keterangan)} kata (maks ${MAKS_KATA_KET}).`);
      if (s(p.sfx) && hitungKata(p.sfx) > 2) tambah('peringatan', lp, 'sfx sebaiknya satu kata bunyi.');
    });
    if (kataHal > 70) tambah('error', lok, `${kataHal} kata dialog dalam satu halaman. Terlalu padat untuk dibaca di HP (usahakan di bawah 45).`);
    else if (kataHal > 45) tambah('peringatan', lok, `${kataHal} kata dialog; usahakan di bawah 45 supaya tidak melelahkan.`);
  });

  // solusi, petunjuk, pengalih
  const sol = n.solusi || {}; n.solusi = sol;
  n.petunjuk = [n.petunjuk].flat().filter(p => p && s(p.isi));
  n.pengalih = [n.pengalih].flat().filter(p => p && s(p.isi));
  if (misteri) {
    if (!s(sol.jawaban)) tambah('error', 'Solusi', '"solusi.jawaban" kosong.');
    if (s(sol.pelaku)) {
      if (!kenal.has(s(sol.pelaku))) tambah('error', 'Solusi', `pelaku "${sol.pelaku}" bukan id tokoh atau figuran.`);
      else if (!(s(sol.pelaku) in tampil) || tampil[s(sol.pelaku)] >= 10) tambah('error', 'Solusi', `pelaku ${namaId(seri, n, s(sol.pelaku))} belum tampil di gambar sebelum halaman 10. Tampilkan dia di halaman 3–9.`);
    }
    if (n.petunjuk.length < 3) tambah('error', 'Petunjuk', `${n.petunjuk.length} petunjuk, minimal 3.`);
    n.petunjuk.forEach((p, i) => {
      const hal = +p.hal;
      if (!(hal >= 3 && hal <= 9)) tambah('error', `Petunjuk ${i + 1}`, `ditanam di halaman ${p.hal ?? '?'}; harus di halaman 3–9 sebelum tebakan.`);
      const hh = n.halaman.find(h => +h.no === hal);
      if (hh && p.panel && !(hh.panel || [])[+p.panel - 1]) tambah('peringatan', `Petunjuk ${i + 1}`, `panel ${p.panel} tidak ada di halaman ${hal}.`);
    });
    if (n.petunjuk.filter(p => +p.hal >= 4 && +p.hal <= 6).length < 2) tambah('error', 'Petunjuk', 'minimal 2 petunjuk harus ditanam di halaman 4–6.');
    if (!n.pengalih.length) tambah('error', 'Pengalih', 'belum ada pengalih (red herring).');
    n.pengalih.forEach((p, i) => { if (p.dibantah_hal && +p.dibantah_hal <= +p.hal) tambah('peringatan', `Pengalih ${i + 1}`, 'dibantah sebelum atau di halaman yang sama dengan kemunculannya.'); });
  } else if (!s(sol.jawaban)) tambah('peringatan', 'Solusi', '"solusi.jawaban" kosong (dipakai supaya twist tidak terulang).');

  // alur wajib (v1.1)
  const al = n.alur && typeof n.alur === 'object' ? n.alur : null;
  if (!al) tambah('error', 'Alur', 'kolom "alur" tidak ada. Isi tujuan, rintangan, tenggat, pembalikan (hal 6), solusi_palsu (hal 9), kilas_depan_dari_hal, dan bayar_kilas_depan.');
  else {
    ['tujuan', 'rintangan', 'tenggat', 'bayar_kilas_depan'].forEach(k => { if (!s(al[k])) tambah('error', 'Alur', `"${k}" kosong.`); });
    const pb = al.pembalikan || {}, sp = al.solusi_palsu || {};
    if (!s(pb.isi)) tambah('error', 'Alur', '"pembalikan.isi" kosong.'); else if (+pb.hal !== 6) tambah('error', 'Alur', `pembalikan harus di halaman 6, bukan ${pb.hal ?? '?'}.`);
    if (!s(sp.isi)) tambah('error', 'Alur', '"solusi_palsu.isi" kosong.'); else if (+sp.hal !== 9) tambah('error', 'Alur', `solusi palsu harus di halaman 9, bukan ${sp.hal ?? '?'}.`);
    if (!(+al.kilas_depan_dari_hal >= 7 && +al.kilas_depan_dari_hal <= 9)) tambah('error', 'Alur', `adegan kilas depan halaman 2 harus diambil dari halaman 7–9 (sekarang ${al.kilas_depan_dari_hal ?? 'kosong'}).`);
  }
  // editor kejam (v1.1)
  const pn = n.penilaian && typeof n.penilaian === 'object' ? n.penilaian : null;
  if (!pn) { if (wajibEditor) tambah('error', 'Editor kejam', 'naskah belum dinilai. Salin "Prompt editor kejam", tempel di percakapan AI yang sama, lalu periksa jawaban barunya.'); }
  else {
    const kr = pn.kriteria || {};
    Object.entries(KRITERIA_EDITOR).forEach(([k, nama]) => { const v = +kr[k]; if (!(v >= 1)) tambah('error', 'Editor kejam', `nilai kriteria "${k}" tidak ada.`); else if (v < SKOR_MIN) tambah('error', 'Editor kejam', `kriteria "${nama}" bernilai ${v}; tulis ulang sampai ${SKOR_MIN}+.`); });
    const ph = [pn.halaman].flat().filter(Boolean);
    for (let no = 1; no <= HAL_AI; no++) { const x = ph.find(y => +y.hal === no); if (!x) tambah('error', 'Editor kejam', `nilai halaman ${no} tidak ada.`); else if (+x.skor < SKOR_MIN) tambah('error', 'Editor kejam', `halaman ${no} bernilai ${x.skor}${s(x.catatan) ? ' (' + potong(x.catatan, 60) + ')' : ''}; tulis ulang sampai ${SKOR_MIN}+.`); }
  }

  // anti-pengulangan
  const kataInti = t => new Set(s(t).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 3));
  const rk = kataInti(n.ringkasan + ' ' + (sol.jawaban || ''));
  arsip.forEach(a => {
    if (s(a.judul).toLowerCase() === s(n.judul).toLowerCase()) tambah('error', '', `Judul sama dengan Episode ${a.no}.`);
    const b = kataInti(a.ringkasan + ' ' + (a.jawaban || '')); if (!rk.size || !b.size) return;
    const irisan = [...rk].filter(w => b.has(w)).length, sim = irisan / Math.min(rk.size, b.size);
    if (sim > 0.55) tambah('peringatan', '', `Ringkasan mirip Episode ${a.no} "${a.judul}". Pastikan kasusnya benar-benar berbeda.`);
  });
  if (!s(n.caption)) tambah('peringatan', 'Caption', 'caption kosong.');
  if (!s(n.teaser_berikutnya)) tambah('peringatan', 'Ajakan', 'teaser_berikutnya kosong (dipakai di slide 12).');
  n.hashtag = [n.hashtag].flat().filter(Boolean).map(x => '#' + String(x).replace(/^#+/, '').replace(/\s+/g, ''));

  // uji daya pikat
  const hal = no => n.halaman.find(h => +h.no === no) || {};
  const totalKata = n.halaman.reduce((a, h) => a + (h.panel || []).reduce((b, p) => b + (p.dialog || []).reduce((c, d) => c + hitungKata(d.teks), 0), 0), 0);
  const uji = [
    { ok: hitungKata(n.hook_sampul) > 0 && hitungKata(n.hook_sampul) <= MAKS_KATA_HOOK && /\?\s*$/.test(s(n.hook_sampul)), teks: 'Hook sampul berupa pertanyaan pendek' },
    { ok: (hal(2).panel || []).length >= 1 && (hal(2).panel || []).length <= 3, teks: 'Halaman 2 langsung kilas depan yang mengejutkan' },
    { ok: n.halaman.filter(h => +h.no >= 2 && +h.no <= 10).every(h => s(h.hook_akhir)), teks: 'Setiap halaman 2–10 ditutup hook' },
    { ok: satuPanel >= 1, teks: 'Ada halaman 1 panel untuk momen besar' },
    { ok: shotDipakai.size >= 5, teks: `Variasi shot (${shotDipakai.size} jenis, target 5+)` },
    { ok: n.halaman.every(h => (h.panel || []).reduce((b, p) => b + (p.dialog || []).reduce((c, d) => c + hitungKata(d.teks), 0), 0) <= 45), teks: 'Tiap halaman ringan dibaca (maks 45 kata)' },
    { ok: new Set(n.halaman.filter(h => +h.no > 1).map(h => h.tata)).size >= 4, teks: 'Tata panel bervariasi (4+ macam)' },
    { ok: !!s(hal(10).ajak_komentar), teks: 'Halaman 10 mengajak berkomentar' },
    { ok: !!(al && +al.pembalikan?.hal === 6 && +al.solusi_palsu?.hal === 9 && s(al.tenggat)), teks: 'Alur: tenggat, pembalikan hal 6, solusi palsu hal 9' },
    { ok: !!pn && Object.keys(KRITERIA_EDITOR).every(k => +pn.kriteria?.[k] >= SKOR_MIN), teks: `Lolos editor kejam (semua ${SKOR_MIN}+)` }
  ];
  if (misteri) uji.push({ ok: n.petunjuk.length >= 3 && n.petunjuk.filter(p => +p.hal >= 4 && +p.hal <= 6).length >= 2 && n.pengalih.length >= 1, teks: 'Petunjuk adil dan ada pengalih' });
  return { masalah: out, uji, statistik: { kata: totalKata, panel: n.halaman.reduce((a, h) => a + (h.panel || []).length, 0), shot: shotDipakai.size } };
}
function namaId(seri, n, id) { return s(seri.kitab.tokoh[id]?.nama) || s((n.figuran || []).find(f => f.id === id)?.nama) || id || '?'; }
