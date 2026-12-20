/* Studio Kos · prompt penulis (ChatGPT) dan juri (Gemini). Dasbor tidak memanggil AI: prompt disalin, jawaban JSON ditempel. */
import { POLA_JUDUL, CONTOH_JUDUL, KRITERIA_IDE, KRITERIA_PAKET, NILAI_MIN, AKSI, SUASANA, MUSIK, SFX, PALET, ATURAN_WARNA } from './data.js';
export const BLOK_JSON = 'Tulis SELURUH jawabanmu di dalam SATU blok kode ```json ... ``` supaya bisa langsung disalin. Jangan menulis apa pun di luar blok kode itu.';
const s = v => String(v ?? '').trim();

export function teksKitab(kitab, { ringkas = false } = {}) {
  const tok = Object.entries(kitab.tokoh).filter(([, t]) => t.aktif !== false).map(([id, t]) =>
    `- id "${id}" · ${t.nama} (${t.peran}${t.jenis === 'kucing' ? ', kucing' : ''}): ${t.tampilan}.${ringkas ? '' : ` Ingin: ${t.watak.ingin}. Cela: ${t.watak.cela}. Sisi lembut: ${t.watak.lembut}. Gaya bicara: ${t.gaya_bicara}.`}`).join('\n');
  return `DUNIA: ${s(kitab.dunia)}
GANG: ${s(kitab.gang)}
NADA: ${s(kitab.nada)}
NARATOR: ${kitab.tokoh[kitab.narator]?.nama || 'Pak RT'} (id "${kitab.narator}") bercerita sebagai suara latar, seperti teman yang bercerita, bukan bapak-bapak menggurui.
PAGAR (wajib): ${s(kitab.pagar)} Kata terlarang: ${s(kitab.kata_terlarang)}.
TOKOH:
${tok}
${s(kitab.warga)}`;
}
const volumeAktif = kitab => kitab.volume.find(v => v.aktif) || kitab.volume[kitab.volume.length - 1];
const ATURAN_CERITA = (kitab) => `ATURAN CERITA (wajib):
1. SATU pertanyaan inti yang langsung muncul dari judul. Pola judul: "${POLA_JUDUL}" (tokoh + fakta + kejanggalan), contoh: ${CONTOH_JUDUL.map(x => `"${x}"`).join(', ')}.
2. Eskalasi 3–4 beat: tiap beat menaikkan taruhan atau menambah petunjuk janggal dari benda sehari-hari (bukan hantu atau kejadian besar). Warga ikut berspekulasi dan salah menebak.
3. Twist tiga lapis: lapis 1 membantah tebakan pertama, lapis 2 membuka alasan sebenarnya, lapis 3 (sering haru) membuat penonton malu sudah berprasangka.
4. Provokatif positif: kejanggalan boleh memancing prasangka atau debat ringan, tapi twist selalu memanusiakan, tidak pernah menyakiti siapa pun.
5. Tuntas dalam satu episode (bukan bersambung). Durasi 2–3 menit.
6. Tutup dengan satu pertanyaan pemancing komentar yang membuat penonton ingin menceritakan pengalamannya sendiri.
7. Narator dominan: cerita dituturkan narator seperti teman bercerita; tokoh lain hanya menyela sesekali dengan kalimat pendek, maksimal satu suara tamu per episode.
8. Tema volume aktif: Vol.${volumeAktif(kitab).no} "${volumeAktif(kitab).judul}" (${volumeAktif(kitab).isi}).`;

/* ---------- ide ---------- */
export function promptIde({ kitab, sumber, masukan, viral = [], arsip = [], catatan = '' }) {
  const sumberTeks = {
    keresahan: `SUMBER IDE: KERESAHAN SEHARI-HARI (sumber utama). Berangkat dari keresahan nyata anak kos dan warga gang: ${s(masukan) || 'pilih sendiri yang paling relatable'}.`,
    tren: `SUMBER IDE: TREN VIRAL. Topik: ${viral.length ? viral.map(v => `"${v.judul}" (${v.ringkas}; sumber ${v.sumber}, ${v.tanggal})`).join('; ') : s(masukan)}.
WAJIB: tulis "jembatan_perilaku" = perilaku sehari-hari di balik tren itu (bukan trennya). Uji: kalau trennya dihapus, apakah cerita tetap jalan? Kalau tidak, TOLAK ide itu dan ganti. Jangan pakai tren SARA, politik, tragedi, atau yang menyerang orang sungguhan. Jangan memakai tokoh, nama, atau visual dari karya lain (Marvel, anime, film, game).`,
    tema: `SUMBER IDE: TEMA VOLUME. Turunkan dari tema Vol.${volumeAktif(kitab).no} "${volumeAktif(kitab).judul}". ${s(masukan)}`
  }[sumber] || '';
  return `Kamu penulis utama Shorts animasi "Kos Tanggal Tua" (YouTube Shorts, Instagram Reels, TikTok; penonton Indonesia 18–34). Buat 5 IDE episode.

${teksKitab(kitab)}

${sumberTeks}

${ATURAN_CERITA(kitab)}
${arsip.length ? `\nEPISODE YANG SUDAH ADA (jangan mengulang premis atau twist-nya):\n${arsip.map(a => `- ${a}`).join('\n')}\n` : ''}${s(catatan) ? `\nCATATAN SAYA: ${s(catatan)}\n` : ''}
${BLOK_JSON}
{"format":"ide-kos","ide":[{"judul":"pola [tokoh] [fakta], kok [kejanggalan]?","pertanyaan":"pertanyaan inti","sumber_ide":"${sumber}","keresahan":"","tren":"","jembatan_perilaku":"","tanpa_tren_tetap_jalan":true,"tokoh":["id"],"tamu":[{"nama":"","tampilan":""}],"lokasi":["id lokasi"],"beat":["beat 1","beat 2","beat 3"],"twist":["lapis 1","lapis 2","lapis 3 (haru)"],"teks_frame_pertama":"maks 6 kata","kalimat_pertama":"maks 8 kata","pertanyaan_penutup":""}]}
Lokasi hanya dari daftar id: ${Object.keys(kitab.lokasi).join(', ')}. Isi tepat 5 ide.`;
}
export function promptJuriIde({ ideList }) {
  return `Kamu editor kejam konten pendek viral Indonesia. Nilai ${ideList.length} ide Shorts "Kos Tanggal Tua" berikut. Jujur dan pelit nilai: 8 artinya layak tayang, 10 artinya pasti dibagikan.

KRITERIA (0–10):
${Object.entries(KRITERIA_IDE).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

IDE:
${ideList.map((x, i) => `${i + 1}. Judul: ${x.judul}\n   Pertanyaan: ${x.pertanyaan}\n   Sumber: ${x.sumber_ide}${x.tren ? ` (tren "${x.tren}", jembatan: ${x.jembatan_perilaku})` : ''}\n   Beat: ${(x.beat || []).join(' | ')}\n   Twist: ${(x.twist || []).join(' | ')}\n   Frame pertama: "${x.teks_frame_pertama}" · Kalimat pertama: "${x.kalimat_pertama}"\n   Penutup: ${x.pertanyaan_penutup}`).join('\n')}

Ide lolos bila SEMUA kriteria ≥ ${NILAI_MIN}. Untuk yang tidak lolos, tulis perbaikan konkret.
${BLOK_JSON}
{"format":"nilai-ide","nilai":[{"no":1,"kriteria":{${Object.keys(KRITERIA_IDE).map(k => `"${k}":0`).join(',')}},"lolos":false,"alasan":"1 kalimat","perbaikan":"apa yang harus diubah"}]}`;
}

/* ---------- paket naskah ---------- */
export const CONTOH_PAKET = `{
 "format":"paket-kos","versi":1,
 "judul":"[tokoh] [fakta], kok [kejanggalan]?",
 "pertanyaan":"pertanyaan inti",
 "teks_frame_pertama":"maks 6 kata",
 "label":{"sumber_ide":"keresahan|tren|tema","tren":"","jembatan_perilaku":"","tema_volume":"","lokasi":["id"],"tamu":["id"]},
 "palet":["siang","haru"],
 "adegan":[
  {"no":1,"beat":"pertanyaan","lokasi":"id lokasi","waktu":"siang","palet":"siang","suasana":"","musik":"misteri","sfx":["ding"],
   "tokoh":[{"id":"dodo","posisi":"kiri","ekspresi":"curiga","aksi":"jalan_masuk"},{"id":"tata","posisi":"kanan","ekspresi":"biasa","aksi":"diam"}],
   "sisipan":["bakso"],
   "baris":[{"oleh":"pak_rt","teks":"maks 8 kata di baris pertama episode","gaya":"bisik penasaran"},{"oleh":"dodo","teks":"","gaya":"panik tertahan","ekspresi":"kaget"}]}
 ],
 "twist":["lapis 1","lapis 2","lapis 3"],
 "pertanyaan_penutup":"pertanyaan pemancing komentar",
 "youtube":{"judul":"sama dengan judul atau variasinya, maks 70 karakter","deskripsi":"2–3 kalimat tanpa bocoran","komentar_sematan":"pertanyaan penutup versi komentar","tagar":["kostanggaltua","shorts"]},
 "caption":{"ig":"","tiktok":"","fb":""},
 "komik":{"judul":"","logline":"","hook_sampul":"","beat":[{"hal":2,"isi":"kilas depan"},{"hal":3,"isi":""}],"twist":"","pertanyaan_penutup":""}
}`;
export function daftarAsetTersedia(kitab, aset) {
  const lok = Object.entries(kitab.lokasi).map(([id, l]) => `${id} (${l.nama}; ${['siang', 'malam'].filter(w => aset[`l:${id}:${w}`]).join('+') || 'BELUM ADA GAMBAR'})`);
  const tok = Object.entries(kitab.tokoh).filter(([, t]) => t.aktif !== false).map(([id, t]) => {
    const utama = t.jenis === 'kucing' ? 'duduk' : 'pose';
    return `${id} (${t.nama}${aset[`t:${id}:${utama}`] ? '' : ', BELUM ADA GAMBAR'})`;
  });
  const bnd = Object.keys(kitab.benda).filter(id => aset[`b:${id}`]);
  return { lok, tok, bnd };
}
export function promptNaskah({ kitab, aset, ide, catatan = '' }) {
  const t = daftarAsetTersedia(kitab, aset), nar = kitab.narator;
  return `Kamu penulis utama Shorts animasi 2D "Kos Tanggal Tua". Tulis PAKET EPISODE LENGKAP dari ide terpilih. Paket ini dirakit mesin menjadi video vertikal, teks unggah semua platform, dan komik, jadi patuhi format dengan tepat.

${teksKitab(kitab)}

IDE TERPILIH:
Judul: ${s(ide.judul)}
Pertanyaan: ${s(ide.pertanyaan)}
Sumber: ${s(ide.sumber_ide)}${ide.tren ? ` · tren "${s(ide.tren)}" · jembatan perilaku: ${s(ide.jembatan_perilaku)}` : ''}
Beat: ${(ide.beat || []).join(' | ')}
Twist: ${(ide.twist || []).join(' | ')}
Frame pertama: "${s(ide.teks_frame_pertama)}" · Kalimat pertama: "${s(ide.kalimat_pertama)}"
Penutup: ${s(ide.pertanyaan_penutup)}

${ATURAN_CERITA(kitab)}

ATURAN PRODUKSI (wajib, mesin menolak bila dilanggar):
- HANYA pakai aset yang ada. Lokasi: ${t.lok.join(', ')}. Tokoh: ${t.tok.join(', ')}. Benda sisipan: ${t.bnd.join(', ') || '(belum ada, kosongkan "sisipan")'}. Bila cerita butuh tokoh tamu, pakai slot tamu_1/tamu_2/tamu_3 dan isi "tamu_baru" di label: [{"id":"tamu_1","nama":"","tampilan":"","suara":"perempuan tua lembut"}].
- 8–14 adegan, total 2–3 menit (sekitar 300–420 kata ucapan). Tiap adegan 6–15 detik.
- Baris pertama episode: oleh narator "${nar}", maks 8 kata, langsung pada kejanggalan. "teks_frame_pertama" maks 6 kata.
- NARATOR DOMINAN (gaya Lorong Sebelas): narator "${nar}" menuturkan 80–90% kata ucapan, seperti teman yang bercerita. Tokoh lain HANYA menyela dengan kalimat pendek (maks 8 kata) yang paling lucu, paling menegangkan, atau paling menyentuh. Sepanjang episode hanya SATU tokoh selain narator yang bersuara (tokoh lain boleh tampil tapi diam; ucapan mereka diceritakan narator). Narator boleh menirukan atau mengutip tokoh lain dalam narasinya.
- Kalimat narasi pendek dan berirama (5–14 kata), satu gagasan per baris, supaya teks layar enak dibaca.
- Tiap baris punya "gaya" = arahan cara membaca yang pas dengan suasana adegan (mis. "bisik penasaran", "panik tertahan", "haru pelan", "sok berwibawa", "ketawa kecil"). Baris maks 25 kata.
- "aksi" tokoh hanya dari: ${Object.keys(AKSI).join(', ')}. "posisi": kiri, tengah, kanan (maks 3 tokoh per adegan). "ekspresi": biasa, kaget, curiga, senang (Pak RT: santai, sinis, kaget).
- Adegan berkelompok: 2–3 tokoh berjalan bersama sambil menebak pakai aksi "jalan_bersama".
- "suasana" dari: ${Object.keys(SUASANA).filter(Boolean).join(', ')} atau kosong. "musik" dari: ${MUSIK.join(', ')}. "sfx" dari: ${SFX.join(', ')}.
- WARNA: "palet" dari ${Object.keys(PALET).join(', ')}. ${ATURAN_WARNA} Isi "palet" di atas dengan 1–2 palet yang dipakai.
- "beat" adegan dari: pertanyaan, eskalasi, twist1, twist2, twist3, penutup.
- Caption: IG 2–4 kalimat + pertanyaan; TikTok 1–2 kalimat santai; FB 2–3 kalimat yang mengajak berbagi pengalaman. Tanpa bocoran twist. Tanpa jualan (mesin menambah ajakan sendiri).
- "komik": ringkasan untuk komik carousel 12 slide dari cerita yang sama (tempo komik berbeda dengan video): judul, logline, hook sampul, beat per halaman 2–11, twist, pertanyaan penutup.
${s(catatan) ? `\nCATATAN SAYA: ${s(catatan)}\n` : ''}
${BLOK_JSON}
${CONTOH_PAKET}`;
}
export function promptPerbaikan(galat) {
  return `Paket episode yang kamu kirim ditolak pemeriksa mesin. Perbaiki SEMUA masalah berikut, tanpa mengubah bagian yang tidak bermasalah:
${galat.map((g, i) => `${i + 1}. ${g}`).join('\n')}

Kembalikan PAKET LENGKAP yang sudah diperbaiki dalam format yang sama. ${BLOK_JSON}`;
}
export function promptJuriPaket({ paket, kitab }) {
  const ringkas = (paket.adegan || []).map(a => `Adegan ${a.no} [${a.beat}] ${a.lokasi}/${a.waktu}, palet ${a.palet}${a.suasana ? ', ' + a.suasana : ''}; tokoh: ${(a.tokoh || []).map(t => `${t.id}(${t.aksi},${t.ekspresi})`).join(' ')}\n${(a.baris || []).map(b => `   ${kitab.tokoh[b.oleh]?.nama || b.oleh} [${b.gaya}]: ${b.teks}`).join('\n')}`).join('\n');
  return `Kamu editor kejam Shorts viral Indonesia dan juri naskah. Nilai paket episode "Kos Tanggal Tua" ini sekali jalan. Pelit nilai: 8 artinya layak tayang.

JUDUL: ${s(paket.judul)}
FRAME PERTAMA: "${s(paket.teks_frame_pertama)}"
LABEL: ${JSON.stringify(paket.label || {})}
${ringkas}
TWIST: ${(paket.twist || []).join(' | ')}
PENUTUP: ${s(paket.pertanyaan_penutup)}
CAPTION IG: ${s(paket.caption?.ig)}

KRITERIA (0–10):
${Object.entries(KRITERIA_PAKET).map(([k, v]) => `- ${k}: ${v}`).join('\n')}
Uji 3 detik: bila orang hanya melihat judul dan frame pertama selama 3 detik, apakah dia tahu apa yang janggal dan ingin tahu jawabannya?

${BLOK_JSON}
{"format":"nilai-paket","kriteria":{${Object.keys(KRITERIA_PAKET).map(k => `"${k}":0`).join(',')}},"uji_3_detik":true,"adegan":[{"no":1,"skor":0,"catatan":""}],"perbaikan":["perbaikan konkret untuk tiap kriteria di bawah ${NILAI_MIN}"]}`;
}
export function promptRevisi(nilai) {
  return `Juri memberi nilai di bawah ${NILAI_MIN} untuk paket episodemu. Tulis ulang bagian yang lemah sesuai catatan berikut, pertahankan yang sudah kuat:
${Object.entries(nilai.kriteria || {}).filter(([, v]) => v < NILAI_MIN).map(([k, v]) => `- ${k}: ${v}/10`).join('\n')}
${(nilai.perbaikan || []).map(p => `- ${p}`).join('\n')}
${(nilai.adegan || []).filter(a => a.skor < NILAI_MIN).map(a => `- Adegan ${a.no} (${a.skor}): ${a.catatan}`).join('\n')}

Kembalikan PAKET LENGKAP dengan format yang sama. ${BLOK_JSON}`;
}

/* ambil JSON dari jawaban AI (blok kode atau teks mentah) */
export function ambilJson(teks) {
  const t = String(teks || '').trim();
  const m = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const isi = (m ? m[1] : t).trim();
  try { return JSON.parse(isi); } catch (e) {
    const a = isi.indexOf('{'), b = isi.lastIndexOf('}');
    if (a >= 0 && b > a) { try { return JSON.parse(isi.slice(a, b + 1).replace(/,\s*([}\]])/g, '$1')); } catch (e2) { } }
    throw new Error('JSON tidak terbaca: ' + e.message);
  }
}

/* penyesuaian suara: ubah paket yang sudah ada menjadi narator dominan tanpa mengubah cerita */
export function promptSesuaikanNarator({ paket, kitab }) {
  const nar = kitab.narator, nn = kitab.tokoh[nar]?.nama || 'Pak RT';
  const kata = (paket.adegan || []).reduce((n, a) => n + (a.baris || []).reduce((m, b) => m + s(b.teks).split(/\s+/).filter(Boolean).length, 0), 0);
  return `Paket episode JSON "${s(paket.judul)}" di bawah sudah final. Ubah HANYA kolom "baris" di setiap adegan supaya gaya ceritanya narator dominan seperti kanal Lorong Sebelas.

Aturan:
- ${nn} (id "${nar}") menuturkan 80–90% kata ucapan, seperti teman yang bercerita. Ucapan tokoh lain yang tadinya panjang diceritakan atau dikutip oleh ${nn}.
- Sepanjang episode hanya SATU tokoh selain narator yang boleh bersuara. Pilih tokoh yang paling penting untuk cerita. Selanya pendek (maks 8 kata) dan dipakai di momen paling lucu, tegang, atau menyentuh.
- Maksimal 2 penutur per adegan (narator + tokoh itu).
- Jumlah dan urutan adegan tetap ${(paket.adegan || []).length}. Jangan mengubah kolom lain (judul, teks_frame_pertama, label, palet, lokasi, waktu, tokoh, aksi, ekspresi, sisipan, musik, sfx, twist, pertanyaan_penutup, youtube, caption, komik).
- Isi cerita, kalimat pertama (hook, maks 8 kata), lelucon, punchline, dan twist tetap. Panjang total kira-kira sama (±${kata} kata), panjang tiap adegan kira-kira sama.
- Tiap baris tetap punya "gaya" (arahan cara membaca yang pas dengan suasana adegan) dan maks 25 kata. Kalimat narasi pendek dan berirama.
${BLOK_JSON}

${JSON.stringify(paket)}`;
}
