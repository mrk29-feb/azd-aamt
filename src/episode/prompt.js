/* Studio Episode · pembangun prompt terkunci untuk Gemini / ChatGPT (salin-tempel, tanpa API).
   Tahap 1: 3 ide episode. Tahap 2: naskah lengkap JSON. Perbaikan: daftar masalah dari pemeriksa.
   Gambar: satu prompt pembuka (kunci gaya + tokoh) lalu satu prompt per halaman tanpa teks. */
import { GENRE, ATURAN_BETAH, PERAN, TATA, TATA_AWAL, SHOT, HAL_AI, MAKS_KATA_DIALOG, MAKS_BALON_PANEL, MAKS_KATA_KET, MAKS_KATA_HOOK, JENIS_BALON, ALUR_WAJIB, KRITERIA_EDITOR, SKOR_MIN } from './data.js?v=3';
import { BLOK_JSON, teksKombinasi } from './riset.js?v=2';

const s = v => String(v ?? '').trim();
const daftar = (arr, awal = '- ') => arr.filter(Boolean).map(x => awal + x).join('\n');

export const tokohAktif = seri => Object.entries(seri.kitab.tokoh).filter(([, t]) => t.aktif !== false);
export const genreDari = (seri, ep) => GENRE[(seri.volume.find(v => v.id === ep.volId) || {}).genre] || GENRE.komedi;
export const volumeDari = (seri, ep) => seri.volume.find(v => v.id === ep.volId) || { no: 1, judul: '', genre: 'komedi' };

export function teksLatar(l = {}) {
  const tempat = [s(l.lokasi), s(l.landmark), s(l.kota), s(l.negara)].filter(Boolean).join(', ');
  const bag = [];
  if (tempat) bag.push('Tempat: ' + tempat);
  if (s(l.waktu)) bag.push('Waktu: ' + s(l.waktu));
  if (s(l.cuaca)) bag.push('Cuaca: ' + s(l.cuaca));
  if (s(l.suasana)) bag.push('Suasana: ' + s(l.suasana));
  if (s(l.detail)) bag.push('Detail khas yang wajib tampil: ' + s(l.detail));
  return bag.join('\n');
}
const adaLatar = l => !!teksLatar(l);

export function teksKitab(seri, { visual = false } = {}) {
  const k = seri.kitab;
  const t = tokohAktif(seri).map(([id, x]) => {
    const bag = [`id "${id}" · ${s(x.nama)} (${s(x.peran) || 'pendukung'})${x.bicara === false ? ' · TIDAK BERBICARA, hanya balon pikiran pendek' : ''}`];
    if (visual) bag.push(`  tampilan: ${s(x.tampilan) || '(ikuti gambar acuan)'}`);
    if (s(x.sifat)) bag.push(`  sifat: ${s(x.sifat)}`);
    if (s(x.gaya_bicara)) bag.push(`  gaya bicara: ${s(x.gaya_bicara)}`);
    if (s(x.kebiasaan)) bag.push(`  kebiasaan khas: ${s(x.kebiasaan)}`);
    if (s(x.hubungan)) bag.push(`  hubungan: ${s(x.hubungan)}`);
    return bag.join('\n');
  }).join('\n');
  return [
    `Seri: ${s(seri.nama)}`,
    s(k.premis) && `Premis: ${s(k.premis)}`,
    s(k.nada) && `Nada cerita: ${s(k.nada)}`,
    s(k.latar_tetap) && `Dunia tetap seri (dipakai bila latar episode tidak menyebut tempat lain): ${s(k.latar_tetap)}`,
    `Bahasa dialog: ${s(seri.bahasa) || 'Indonesia sehari-hari, santai, tidak baku'}`,
    s(k.pagar) && `Larangan: ${s(k.pagar)}`,
    s(k.kata_terlarang) && `Kata yang tidak boleh muncul: ${s(k.kata_terlarang)}`,
    'Tokoh tetap (HANYA boleh memakai id ini, ditambah paling banyak 2 figuran baru yang kamu deklarasikan):',
    t
  ].filter(Boolean).join('\n');
}

function teksArsip(arsip) {
  if (!arsip.length) return 'Belum ada episode sebelumnya di seri ini.';
  return arsip.slice(-20).map(e => `- Ep ${e.no} "${s(e.judul)}" (${s(e.genre)}): ${s(e.ringkasan)}${s(e.jawaban) ? ' Jawaban/twist: ' + s(e.jawaban) : ''}`).join('\n');
}

function teksIsu(isu) {
  if (!s(isu)) return '';
  return `=== ISU VIRAL YANG SEDANG RAMAI ===
"${s(isu)}"
Jadikan isu ini bumbu cerita lewat parodi atau plesetan yang langsung dikenali pembaca (pola, istilah, atau situasinya), supaya terasa kekinian. Aturan: jangan menyebut atau menyerang orang sungguhan, merek, atau institusi; jangan memakai tragedi, bencana, kematian, kasus kriminal sungguhan, atau isu SARA dan politik; jangan menyalin lagu, meme bergambar, atau kutipan berhak cipta. Bila isu itu termasuk yang dilarang, abaikan dan katakan di kolom "kaitan_viral".`;
}

function teksGenre(g, lengkap) {
  const beat = Object.entries(g.beat).map(([n, b]) => `Hal ${n}: ${b}`).join('\n');
  return [
    `Genre: ${g.nama}. ${g.ciri}`,
    `Gaya judul: ${g.judul}`,
    `Gaya hook sampul: ${g.hook}`,
    lengkap ? `Pola halaman genre ini (halaman 1 sampul, halaman 2 kilas depan, halaman 12 ajakan dibuat sistem):\n${beat}` : `Ringkas pola: pembuka cepat, ${Object.keys(g.beat).length} halaman cerita dengan taruhan yang naik, halaman 10 mengajak pembaca berkomentar, halaman 11 pengungkapan atau punchline.`,
    g.wajib.length ? `Wajib untuk genre ini:\n${daftar(g.wajib)}` : ''
  ].filter(Boolean).join('\n');
}

/* ================= Tahap 1: ide ================= */
export function promptIde({ seri, ep, arsip }) {
  const g = genreDari(seri, ep), v = volumeDari(seri, ep);
  return `Kamu penulis utama komik episodik ala Detective Conan untuk carousel Instagram (12 slide, dibaca dengan menggeser). Satu episode tuntas, tokohnya tetap, dan pembaca harus menggeser sampai slide terakhir. Tugasmu sekarang HANYA mengajukan 3 ide untuk Episode ${ep.no}.

=== KITAB SERI (WAJIB DIPATUHI) ===
${teksKitab(seri)}

=== VOLUME ===
Volume ${v.no}${s(v.judul) ? ` "${s(v.judul)}"` : ''}. Semua episode di volume ini bergenre ${g.nama.toUpperCase()}.${s(v.deskripsi) ? ' ' + s(v.deskripsi) : ''}
${teksGenre(g, false)}

=== LATAR EPISODE ===
${adaLatar(ep.latar) ? teksLatar(ep.latar) + '\nPakai detail nyata tempat itu (bangunan, jalan, makanan, kebiasaan, cuaca) supaya pembaca langsung mengenali lokasinya.' : 'Bebas, tetapi spesifik dan cocok dengan dunia seri. Setiap ide boleh berbeda lokasi.'}
${teksIsu(ep.isu)}
=== JANGAN MENGULANG ===
${teksArsip(arsip)}
Ide baru tidak boleh memakai kasus, twist, pelaku, atau lelucon utama yang sama dengan daftar di atas.
${s(ep.momen) ? `\n=== MOMEN YANG SEBENTAR LAGI DATANG ===\n${s(ep.momen)}. Kaitkan ceritanya dengan momen ini supaya terbit tepat waktu.\n` : ''}${(ep.kombo || []).length ? `\n=== KOMBINASI WAJIB (diundi dasbor supaya cerita selalu beda) ===\n${ep.kombo.map(k => teksKombinasi(k, seri)).join('\n')}\nIde 1 WAJIB memakai kombinasi A, ide 2 kombinasi B, ide 3 kombinasi C. Topik viral dijadikan pemicu atau bahan plesetan di dalam kasus, bukan tempelan. Tokoh fokus menjadi pusat masalah.\n` : ''}${s(ep.catatan) ? `\n=== CATATAN DARI SAYA ===\n${s(ep.catatan)}\n` : ''}
=== SYARAT IDE YANG MEMBUAT ORANG BETAH ===
1. Hook sampul berupa pertanyaan maksimal ${MAKS_KATA_HOOK} kata yang bikin penasaran dalam 2 detik.
2. Kilas depan: satu momen paling mengejutkan dari tengah atau akhir cerita, yang akan ditampilkan di halaman 2 tanpa konteks.
3. Premis dekat dengan keseharian pembaca Indonesia 18–34 tahun, tapi dengan sudut yang tidak terduga.
4. Twist atau jawaban yang tidak tertebak tapi adil, bisa dilacak dari petunjuk.
5. Ketiga ide harus berbeda tajam: beda jenis konflik, beda lokasi, beda tokoh sentral.
6. Tiap ide memberi peran berarti untuk minimal 2 tokoh tetap.

=== FORMAT JAWABAN ===
${BLOK_JSON}
{"format":"ide-episode","ide":[{"kombinasi":"A","judul":"","logline":"satu kalimat","hook_sampul":"pertanyaan","kilas_depan":"momen untuk halaman 2","konflik":"","tokoh":["id tokoh"],"figuran":[{"id":"huruf_kecil","nama":"","tampilan":""}],"lokasi":"","kaitan_viral":"","twist":"jawaban atau twist akhir","petunjuk":["petunjuk adil 1","petunjuk 2","petunjuk 3"],"kenapa_betah":"alasan pembaca menggeser sampai habis"}]}
Isi tepat 3 ide. "tokoh" hanya berisi id dari Kitab. "figuran" boleh kosong, maksimal 2.${(ep.kombo || []).length ? ' "kombinasi" diisi huruf kombinasi yang dipakai.' : ''}`;
}

/* ================= Tahap 2: naskah ================= */
export const CONTOH_SKEMA = `{
 "format":"naskah-episode","versi":1,"nomor":0,
 "judul":"","genre":"","hook_sampul":"",
 "ringkasan":"2 kalimat untuk arsip, sebutkan jawaban atau twist-nya",
 "alur":{"tujuan":"","rintangan":"","tenggat":"","pembalikan":{"hal":6,"isi":""},"solusi_palsu":{"hal":9,"isi":""},"kilas_depan_dari_hal":8,"bayar_kilas_depan":"bagaimana halaman 11 menjawab adegan halaman 2"},
 "figuran":[{"id":"huruf_kecil","nama":"","tampilan":"ciri fisik dan pakaian","bicara":true}],
 "solusi":{"jawaban":"","pelaku":"id tokoh/figuran atau kosong","cara":"","motif":""},
 "petunjuk":[{"hal":4,"panel":2,"isi":"apa yang terlihat di gambar"}],
 "pengalih":[{"hal":6,"isi":"","dibantah_hal":11}],
 "halaman":[
  {"no":1,"peran":"sampul","lokasi":"","gambar":"deskripsi poster sampul yang dramatis","tokoh":[{"id":"","ekspresi":"","posisi":"kiri"}]},
  {"no":2,"peran":"flash_forward","tata":"1-penuh","lokasi":"","panel":[
    {"no":1,"shot":"close-up","aksi":"apa yang terjadi di panel","tokoh":[{"id":"","ekspresi":"","posisi":"kiri"}],
     "dialog":[{"oleh":"id tokoh","teks":"maks 10 kata","jenis":"bicara"}],"keterangan":"","sfx":""}
  ],"hook_akhir":"alasan pembaca menggeser ke halaman berikutnya"},
  {"no":10,"peran":"ajak","tata":"","lokasi":"","panel":[],"hook_akhir":"","ajak_komentar":"ajakan berkomentar"},
  {"no":11,"peran":"penutup","tata":"","lokasi":"","panel":[]}
 ],
 "teaser_berikutnya":"1 kalimat menggoda tanpa bocoran untuk episode berikutnya",
 "caption":"caption feed 2–4 kalimat tanpa bocoran, diakhiri pertanyaan",
 "komentar_sematan":"komentar yang saya sematkan",
 "hashtag":["5 sampai 10 tagar tanpa spasi"]
}`;

export function promptNaskah({ seri, ep, arsip }) {
  const g = genreDari(seri, ep), v = volumeDari(seri, ep), ide = ep.ideDipilih || {};
  const kodeTata = Object.entries(TATA).map(([k, t]) => `"${k}" (${t.n} panel: ${t.nama})`).join(', ');
  const peran = Object.entries(PERAN).filter(([n]) => +n <= HAL_AI).map(([n, p]) => `${n}=${p.id}`).join(', ');
  const misteri = g === GENRE.misteri;
  return `Kamu penulis utama komik episodik ala Detective Conan untuk carousel Instagram. Tulis NASKAH LENGKAP Episode ${ep.no} dari ide terpilih di bawah. Naskah ini akan diperiksa mesin, jadi patuhi format dan aturan dengan tepat.

=== KITAB SERI (WAJIB DIPATUHI) ===
${teksKitab(seri)}

=== VOLUME ${v.no}: GENRE ${g.nama.toUpperCase()} ===
${teksGenre(g, true)}

=== IDE TERPILIH ===
Judul: ${s(ide.judul)}
Logline: ${s(ide.logline)}
Hook sampul: ${s(ide.hook_sampul)}
Kilas depan (halaman 2): ${s(ide.kilas_depan)}
Konflik: ${s(ide.konflik)}
Tokoh: ${[ide.tokoh].flat().filter(Boolean).join(', ')}
Figuran: ${[ide.figuran].flat().filter(f => f && f.id).map(f => `${f.id} (${s(f.nama)}: ${s(f.tampilan)})`).join('; ') || '-'}
Lokasi: ${s(ide.lokasi)}
Twist/jawaban: ${s(ide.twist)}
${[ide.petunjuk].flat().filter(Boolean).length ? 'Petunjuk: ' + [ide.petunjuk].flat().filter(Boolean).join(' | ') : ''}
${s(ide.kaitan_viral) ? 'Kaitan viral: ' + s(ide.kaitan_viral) : ''}

=== LATAR EPISODE ===
${adaLatar(ep.latar) ? teksLatar(ep.latar) : 'Ikuti lokasi di ide terpilih dan dunia seri.'}
${teksIsu(ep.isu)}${s(ep.momen) ? `\n=== MOMEN ===\n${s(ep.momen)}\n` : ''}${ep.komboDipilih ? `\n=== KOMBINASI TERPILIH ===\n${teksKombinasi(ep.komboDipilih, seri)}\n` : ''}
=== JANGAN MENGULANG ===
${teksArsip(arsip)}

=== STRUKTUR 11 HALAMAN (slide 12 ajakan dibuat sistem) ===
Peran halaman wajib sesuai nomor: ${peran}.
- Halaman 1 (sampul): tanpa panel. Isi "gambar" dengan deskripsi poster dramatis yang memancing tanpa membocorkan jawaban. Judul dan hook ditempel sistem.
- Halaman 2 (kilas depan): 1–3 panel, momen paling mengejutkan dari halaman 7–9 tanpa konteks.
- Halaman 3 dibuka dengan keterangan waktu di panel 1 (misalnya "Pagi itu, enam jam sebelumnya").
- Halaman 10: wajib isi "ajak_komentar" (contoh untuk genre ini: "${g.ajak}").
- Halaman 11: pengungkapan atau punchline, tanpa "hook_akhir".

=== ALUR WAJIB (DIPERIKSA MESIN, isi juga kolom "alur") ===
${daftar(ALUR_WAJIB)}

=== ATURAN DAYA PIKAT (WAJIB) ===
${daftar(ATURAN_BETAH)}

=== ATURAN TEKNIS (DIPERIKSA MESIN) ===
1. Halaman 2–11 masing-masing 1–4 panel. Pilih jumlah panel sesuai tempo: 1 panel untuk momen besar, 2–3 untuk adegan penting, 4 untuk percakapan cepat. Minimal satu halaman 1 panel di halaman 4–11.
2. Kolom "tata" wajib salah satu kode ini dan cocok dengan jumlah panel: ${kodeTata}. Variasikan tata antarhalaman.
3. Kolom "shot" wajib salah satu: ${Object.keys(SHOT).map(x => `"${x}"`).join(', ')}.
4. Setiap panel punya "aksi" yang jelas dan bisa digambar. "tokoh" berisi id, ekspresi spesifik (bukan sekadar "senang"), dan posisi "kiri", "tengah", atau "kanan".
5. Dialog maksimal ${MAKS_BALON_PANEL} balon per panel, tiap balon maksimal ${MAKS_KATA_DIALOG} kata. "jenis" salah satu: ${JENIS_BALON.map(x => `"${x}"`).join(', ')}. Panel tanpa dialog boleh (dialog: []).
6. Urutan dialog = urutan baca. Tokoh yang bicara lebih dulu di panel itu ditempatkan lebih ke kiri.
7. Tokoh yang TIDAK BERBICARA hanya boleh memakai jenis "pikir".
8. Tidak ada narator. "keterangan" hanya untuk waktu atau tempat, maksimal ${MAKS_KATA_KET} kata. "sfx" satu kata bunyi (misalnya "BRAK!"), boleh kosong.
9. Halaman 2–10 wajib punya "hook_akhir".
10. Id di "tokoh" dan "oleh" hanya dari Kitab atau "figuran" yang kamu deklarasikan (maksimal 2, bukan orang sungguhan).
11. Hook sampul maksimal ${MAKS_KATA_HOOK} kata, berbentuk pertanyaan.
12. Tanpa tanda pisah panjang (—). Tanpa emoji di dialog.
${misteri ? '13. Misteri: isi "solusi" (jawaban, pelaku, cara, motif), minimal 3 "petunjuk" dengan hal dan panel tempat petunjuk itu terlihat (minimal 2 di halaman 4–6, semua sebelum halaman 9), dan minimal 1 "pengalih" dengan halaman tempat ia dibantah. Pelaku wajib tampil di gambar sebelum halaman 10.' : '13. Isi "solusi.jawaban" dengan twist atau penyelesaian akhir (untuk arsip). "petunjuk" dan "pengalih" boleh kosong.'}

=== FORMAT JAWABAN ===
${BLOK_JSON}
Strukturnya seperti contoh ini (halaman 3–9 dan isi panel halaman 10–11 ditulis lengkap seperti halaman 2):
${CONTOH_SKEMA}
"nomor" = ${ep.no}. "genre" = "${(v.genre || 'komedi')}". Array "halaman" berisi tepat ${HAL_AI} objek, no 1 sampai ${HAL_AI}.`;
}

/* ================= Perbaikan ================= */
export function promptPerbaikan(masalah, ep) {
  const daftarM = masalah.map((m, i) => `${i + 1}. ${m.lokasi ? m.lokasi + ': ' : ''}${m.pesan}`).join('\n');
  return `Naskah JSON Episode ${ep.no} yang kamu kirim belum lolos pemeriksaan. Perbaiki SEMUA masalah berikut:
${daftarM}

Aturan perbaikan:
- Ubah hanya bagian yang bermasalah. Bagian lain yang sudah benar jangan diubah.
- Bila dialog terlalu panjang, pendekkan tanpa mengubah maksud, atau pecah menjadi dua balon (maksimal ${MAKS_BALON_PANEL} balon per panel, maksimal ${MAKS_KATA_DIALOG} kata per balon).
- Aturan dan format tetap sama seperti perintah sebelumnya.
- Kirim ulang JSON LENGKAP (semua ${HAL_AI} halaman, termasuk "alur" dan "penilaian" bila sudah ada).
${BLOK_JSON}`;
}

/* ================= Gambar ================= */
export const LARANGAN_TEKS = 'ABSOLUTELY NO TEXT IN THE IMAGE: tanpa teks, tanpa huruf, tanpa angka, tanpa balon dialog, tanpa gelembung pikiran, tanpa kotak narasi, tanpa efek suara tertulis, tanpa papan nama yang terbaca, tanpa logo, tanpa tanda tangan, tanpa watermark. Papan, layar HP, dan kertas boleh ada tetapi kosong atau buram.';

export function tokohEpisode(seri, naskah) {
  const ids = new Set();
  (naskah?.halaman || []).forEach(h => { (h.tokoh || []).forEach(t => ids.add(t.id)); (h.panel || []).forEach(p => (p.tokoh || []).forEach(t => ids.add(t.id))); });
  return [...ids];
}
const figuranDari = naskah => Object.fromEntries((naskah?.figuran || []).filter(f => f && f.id).map(f => [f.id, f]));
function deskTokoh(seri, naskah, id) {
  const t = seri.kitab.tokoh[id], f = figuranDari(naskah)[id];
  if (t) return `${s(t.nama)} = ${s(t.tampilan) || 'sesuai gambar acuan'}`;
  if (f) return `${s(f.nama)} (figuran) = ${s(f.tampilan)}`;
  return id;
}
const namaTokoh = (seri, naskah, id) => s(seri.kitab.tokoh[id]?.nama) || s(figuranDari(naskah)[id]?.nama) || id;
export const acuanTokoh = (seri, naskah) => tokohEpisode(seri, naskah).filter(id => seri.kitab.tokoh[id]);

export function promptPembukaGambar({ seri, ep }) {
  const n = ep.naskah, ids = tokohEpisode(seri, n);
  const acuan = acuanTokoh(seri, n).map(id => seri.kitab.tokoh[id]).map(t => s(t.nama));
  return `Kita akan membuat ${HAL_AI} gambar halaman komik untuk satu episode berjudul "${s(n.judul)}", satu gambar per pesan, di percakapan ini. Pegang aturan berikut untuk SEMUA gambar berikutnya:

GAYA: ${s(seri.kitab.gaya_visual)}
GAMBAR ACUAN TERLAMPIR: ${seri.lineup ? 'gambar line up semua tokoh' : ''}${seri.lineup && acuan.length ? ' dan ' : ''}${acuan.length ? 'gambar acuan ' + acuan.join(', ') : ''}. Wajah, rambut, warna kulit, pakaian, dan proporsi tiap tokoh WAJIB sama persis dengan acuan di setiap gambar.
TOKOH DI EPISODE INI:
${daftar(ids.map(id => deskTokoh(seri, n, id)))}
LATAR UTAMA: ${adaLatar(ep.latar) ? teksLatar(ep.latar).replace(/\n/g, '; ') : s(seri.kitab.latar_tetap)}

FORMAT HALAMAN: gambar vertikal rasio 4:5 (1080×1350). Satu gambar = satu halaman komik penuh berisi beberapa panel sesuai perintah tiap halaman. Garis tepi panel hitam tegas, jarak antarpanel (gutter) hitam rata kira-kira 2% lebar halaman, margin luar hitam tipis. Isi setiap panel penuh sampai garisnya.
RUANG BALON: di setiap panel yang berdialog, sisakan area polos dan tenang (dinding, langit, plafon, atau latar sederhana tanpa pola) setinggi kira-kira 30% panel di bagian ATAS panel. Bingkai kamera sedikit lebih jauh supaya kepala tokoh berada di bawah area itu: wajah, tangan, dan benda penting hanya di 70% bagian bawah panel. Area kosong itu untuk balon dialog yang ditempel belakangan.
KOMPOSISI: tokoh ditempatkan sesuai posisi kiri, tengah, atau kanan yang saya sebutkan. Ekspresi besar dan jelas terbaca dari layar HP.
${LARANGAN_TEKS}

Balas "Siap" saja. Jangan membuat gambar dulu.`;
}

function teksTokohPanel(seri, n, arr) {
  return (arr || []).map(t => `${namaTokoh(seri, n, t.id)} di ${s(t.posisi) || 'tengah'}${s(t.ekspresi) ? ' (' + s(t.ekspresi) + ')' : ''}`).join(', ');
}

export function promptHalaman({ seri, ep, no }) {
  const n = ep.naskah, h = n.halaman.find(x => +x.no === +no);
  if (!h) return '';
  const lat = [s(h.lokasi), adaLatar(ep.latar) ? teksLatar(ep.latar).replace(/\n/g, '; ') : ''].filter(Boolean).join(' · ');
  const ids = new Set([...(h.tokoh || []).map(t => t.id), ...(h.panel || []).flatMap(p => (p.tokoh || []).map(t => t.id))]);
  const pengingat = [...ids].map(id => deskTokoh(seri, n, id));
  const petunjuk = (n.petunjuk || []).filter(p => +p.hal === +no);
  if (+no === 1) {
    return `HALAMAN 1 dari ${HAL_AI} · SAMPUL EPISODE "${s(n.judul)}"
Buat ilustrasi poster satu panel penuh yang dramatis, vertikal 4:5, tanpa garis panel.
Isi: ${s(h.gambar)}
Tokoh: ${teksTokohPanel(seri, n, h.tokoh) || '-'}
Latar: ${lat || '-'}
Komposisi: sisakan area agak gelap dan polos di 35% bagian bawah untuk judul dan pertanyaan, serta 12% bagian atas untuk label seri. Pencahayaan sinematik dengan kontras kuat supaya mencolok di beranda Instagram.
Tokoh tampil persis seperti acuan: ${pengingat.join('; ') || '-'}.
${LARANGAN_TEKS}`;
  }
  const kodeT = TATA[h.tata] ? h.tata : TATA_AWAL[(h.panel || []).length] || '1-penuh', t = TATA[kodeT];
  const panel = (h.panel || []).map((p, i) => {
    const bicara = (p.dialog || []).length;
    return `Panel ${i + 1} · shot ${s(p.shot) || 'medium'} (${SHOT[p.shot] || ''}): ${s(p.aksi)}${(p.tokoh || []).length ? '\n  Tokoh: ' + teksTokohPanel(seri, n, p.tokoh) : ''}${bicara ? `\n  RUANG BALON: sisakan pita polos selebar panel di 30% bagian atas panel (dinding, langit, atau latar kosong tanpa benda, tanpa wajah, tanpa tangan) untuk ${bicara} balon dialog. Puncak kepala semua tokoh berada di bawah pita itu dan tidak terpotong tepi panel.` : (p.keterangan ? '\n  Sisakan sudut kiri atas panel polos untuk kotak keterangan.' : '')}${s(p.sfx) ? `\n  Tunjukkan bunyi "${s(p.sfx)}" lewat gerak, garis aksi, atau benda (tanpa tulisan).` : ''}`;
  }).join('\n');
  return `HALAMAN ${no} dari ${HAL_AI} · "${s(n.judul)}"
Tata panel: ${t.gemini}.
Latar: ${lat || 'sama dengan halaman sebelumnya'}
${panel}
${petunjuk.length ? `Petunjuk tersembunyi yang HARUS terlihat jelas bila diperhatikan, tetapi tidak ditonjolkan: ${petunjuk.map(p => `panel ${p.panel || '?'}: ${s(p.isi).replace(/[.\s]+$/, '')}`).join('; ')}.\n` : ''}Tokoh tampil persis seperti acuan: ${pengingat.join('; ') || '-'}.
Pencahayaan, pakaian, dan latar konsisten dengan halaman sebelumnya kecuali disebut berubah.
${LARANGAN_TEKS}`;
}

/* ================= v1.1: editor kejam ================= */
export function promptEditor({ ep }) {
  const kr = Object.entries(KRITERIA_EDITOR).map(([k, v], i) => `${i + 1}. "${k}": ${v}`).join('\n');
  return `Sekarang berperanlah sebagai EDITOR KEJAM komik Instagram yang dibayar untuk menolak naskah membosankan. Nilai naskah Episode ${ep.no} yang baru kamu tulis dengan jujur, seolah naskah orang lain.

1. Beri nilai 1–10 untuk 8 kriteria ini:
${kr}
2. Beri nilai 1–10 untuk daya tarik setiap halaman 1–${HAL_AI}: apakah halaman itu membuat pembaca ingin menggeser.
3. Setiap kriteria atau halaman yang nilainya di bawah ${SKOR_MIN} WAJIB kamu tulis ulang sampai benar-benar layak ${SKOR_MIN}+ (pertajam konflik, ganti lelucon basi, potong dialog yang menjelaskan, perkuat pembalikan, solusi palsu, dan hook akhir). Jangan menaikkan nilai tanpa menulis ulang.
4. Semua aturan dan format naskah sebelumnya tetap berlaku (11 halaman, panel 1–4, dialog maks ${MAKS_KATA_DIALOG} kata, maks ${MAKS_BALON_PANEL} balon per panel, kolom "alur" lengkap).

Kembalikan NASKAH FINAL LENGKAP dalam format yang sama, ditambah kolom:
"penilaian":{"kriteria":{${Object.keys(KRITERIA_EDITOR).map(k => `"${k}":0`).join(',')}},"halaman":[{"hal":1,"skor":0,"catatan":""}],"ditulis_ulang":["apa yang kamu ubah dan kenapa"]}
Nilai di kolom "penilaian" adalah nilai SETELAH ditulis ulang.
${BLOK_JSON}`;
}
