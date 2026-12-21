/* Studio Kos · prompt penulis (ChatGPT) dan juri (Gemini). Dasbor tidak memanggil AI: prompt disalin, jawaban JSON ditempel. */
import { PENONTON, POLA_JUDUL, CONTOH_JUDUL, KRITERIA_IDE, KRITERIA_PAKET, KRITERIA_IDE_PANJANG, KRITERIA_PAKET_PANJANG, NILAI_MIN, AKSI, SUASANA, MUSIK, SFX, PALET, ATURAN_WARNA } from './data.js?v=14';
import { fmt, targetKata } from './validasi.js?v=14';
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
/* v1.2: cerita sederhana yang ngena. Penonton menggulir layar, menonton sekali, tidak bisa mengulang, tidak membaca catatan
   penulis. Kalau dia bingung di satu baris, dia pergi. */
const ATURAN_CERITA = (kitab, F = fmt()) => `CARA BERPIKIR (baca dulu): kamu menulis untuk orang yang sedang menggulir layar dengan setengah perhatian, menonton SEKALI, tanpa mengulang, tanpa membaca catatan apa pun. Kalau dia bingung di satu kalimat saja, dia pergi dan tidak kembali. Cerita yang "pintar" tapi harus dipikir dua kali = gagal. Cerita yang sederhana tapi mengena = menang.

ATURAN CERITA (wajib):
1. SATU misteri saja. Rumusnya: "Semua orang mengira X, ternyata Y." X = tebakan jelek atau lucu yang wajar ditebak warga. Y = alasan manusiawi sehari-hari: merawat orang tua, menabung untuk anak, malu minta tolong, menolong diam-diam, menjaga perasaan orang, kangen rumah, takut mengecewakan.
2. Paham sekali tonton: tidak ada aturan, teknologi, istilah, kebetulan, atau latar dunia yang perlu dijelaskan. Kalau jawabannya butuh lebih dari SATU kalimat pendek untuk dijelaskan, idenya salah.
3. Jawaban adil: petunjuknya (satu benda atau kebiasaan sehari-hari) sudah terlihat sebelum jawaban dibuka. Bukan mimpi, bukan kebetulan, bukan twist di atas twist, bukan "ternyata dia baik" tanpa alasan konkret.
4. Momen "oh iya, bener juga ya": jawaban membuat penonton sadar ia ikut menebak yang jelek, lalu tersenyum atau tersentuh. Lucu boleh, tapi rasanya harus sampai.
5. Pola judul: "${POLA_JUDUL}" (tokoh + fakta + kejanggalan), contoh: ${CONTOH_JUDUL.map(x => `"${x}"`).join(', ')}. Kejanggalan di judul = kejanggalan yang terlihat di layar di detik pertama.
6. Tuntas satu episode, durasi ${F.durTeks}. Maksimal 3 tokoh tampil di layar per adegan, dan sebisa mungkin tokoh yang sama sepanjang episode.
7. Narator dominan: ${kitab.tokoh[kitab.narator]?.nama || 'Pak RT'} bercerita seperti teman di pos ronda, kalimat pendek (maks 12 kata per baris), satu gagasan per baris, dan selalu menyebut sebab-akibat dengan kata sehari-hari ("makanya", "karena itu", "ternyata"). Tokoh lain hanya menyela pendek, maksimal satu suara tamu per episode.
8. Penutup: satu kalimat ${kitab.tokoh[kitab.narator]?.nama || 'Pak RT'} yang ngena dan tidak menggurui (bukan "pesan moral"), lalu satu pertanyaan ke penonton yang mengajak menceritakan pengalamannya sendiri.
9. Tema volume aktif: Vol.${volumeAktif(kitab).no} "${volumeAktif(kitab).judul}" (${volumeAktif(kitab).isi}).

IDE YANG PASTI GAGAL (jangan ditulis): dua misteri sekaligus; jawaban yang butuh kilas balik panjang; jawaban dari kebetulan atau salah paham teknis; lelucon yang mengejek orang; tokoh baru yang muncul tiba-tiba sebagai jawaban; kejanggalan yang tidak bisa digambar dalam satu adegan; penutup yang berceramah.`;
/* v1.3: aturan kejelasan yang sama dengan yang dinilai tiga penonton (Raka, Sinta, Bu Rina), plus cek mandiri dan
   satu revisi sebelum paket dikirim. Dipakai di prompt naskah, revisi dari penonton, dan penyesuaian suara. */
export const ATURAN_JELAS = (F = fmt()) => `ATURAN KEJELASAN (inilah yang dinilai tiga penonton uji; patuhi semuanya):
A. SATU MOTIF, terlihat sebelum tengah cerita: alasan manusiawi di balik kejanggalan (Y) sudah DIPERLIHATKAN lewat satu petunjuk konkret sebelum ${F.bab ? 'pertengahan video' : 'adegan tengah'} (paling lambat adegan ke-${F.bab ? '½ jumlah adegan' : '4–5'}). Jangan ada motif kedua yang bersaing; tokoh lain tidak punya rahasia sendiri.
B. ISTILAH LANGSUNG DIJELASKAN: bila memakai istilah, singkatan, nama tempat, atau benda yang tidak semua orang tahu, jelaskan di kalimat yang sama atau tepat sesudahnya dengan kata sehari-hari (contoh: "uang kas, yaitu iuran bulanan warga").
C. KALIMAT JEMBATAN SAAT PINDAH TEMPAT: setiap kali lokasi berganti dari adegan sebelumnya, baris pertama adegan baru (oleh narator) menyebut tempat baru itu dan kenapa kita ke sana (contoh: "Malamnya, Dodo nekat ke minimarket buat ngintip."). Penonton tidak boleh menebak sedang di mana.
D. PENUTUP KEMBALI KE MISTERI PEMBUKA: adegan jawaban/penutup menyebut ulang kejanggalan dari kalimat pertama dengan kata yang mirip, lalu menjawabnya langsung ("Jadi itu sebabnya parkir Dodo nggak pernah ditagih: ..."). Penonton harus merasa lingkarannya tertutup.
E. CEK MANDIRI DAN SATU REVISI (wajib, sebelum menulis jawaban akhir): bacakan naskahmu dalam kepala sebagai tiga penonton yang menggulir sekali (anak kos, pekerja di angkot, ibu muda). Untuk tiap penonton tanyakan: apakah ia bisa menceritakan ulang inti dalam 2 kalimat, apakah ada baris yang membuatnya bingung siapa/apa/di mana/kenapa, dan apakah momen "oh iya" sampai. Periksa juga A–D satu per satu. Perbaiki SEMUA yang gagal dalam SATU kali revisi, lalu kirim hanya versi hasil revisi sebagai SATU paket. Catat ringkasannya di kolom "cek_mandiri" DI DALAM paket itu (bukan blok terpisah). Jangan menampilkan versi awal atau catatan cek di luar paket.`;
const CEK_JSON = `"cek_mandiri":{"motif_terlihat_di_adegan":0,"istilah_dijelaskan":["istilah: penjelasannya"],"jembatan_lokasi":"ya/tidak, sebut adegannya","penutup_kembali":"kalimat penutup yang menyebut ulang misteri","baris_rawan_bingung_diperbaiki":["apa yang diubah saat revisi"]}`;
const STRUKTUR = (F = fmt()) => F.bab ? `STRUKTUR VIDEO PANJANG (${F.bab[0]}–${F.bab[1]} bab, tetap SATU misteri):
- Bab 1: "kejanggalan" (0–30 detik, kejanggalan terlihat dan disebut narator) lalu "dugaan" pertama warga.
- Bab tengah: tiap bab menambah satu "dugaan" yang makin lucu dan satu "petunjuk" kecil (benda atau kebiasaan sehari-hari), ditutup pancingan ke bab berikutnya.
- Bab terakhir: "jawaban" (sederhana, satu kalimat sebab-akibat), lalu "penutup" (satu kalimat ngena + pertanyaan ke penonton).
- "beat" tiap adegan diisi salah satu: kejanggalan, dugaan, petunjuk, jawaban, penutup.` : `STRUKTUR SHORTS (lima ketukan, urutan tetap; isi "beat" tiap adegan dengan namanya):
1. "kejanggalan" (detik 0–5): satu hal aneh yang LANGSUNG terlihat di layar dan disebut narator di kalimat pertama.
2. "dugaan" (1–2 adegan): 2–3 tebakan warga yang lucu dan wajar, makin lama makin jauh.
3. "petunjuk" (1 adegan): satu benda atau kebiasaan sehari-hari yang diperlihatkan jelas, belum dijelaskan.
4. "jawaban" (1–2 adegan): jawaban sederhana dengan sebab-akibat yang diucapkan narator ("ternyata…, makanya…"). Tidak ada twist kedua.
5. "penutup" (1 adegan): satu kalimat narator yang ngena, lalu pertanyaan ke penonton.`;

/* ---------- ide ---------- */
export function promptIde({ kitab, sumber, masukan, viral = [], arsip = [], catatan = '', format = 'shorts' }) {
  const F = fmt(format);
  const sumberTeks = {
    keresahan: `SUMBER IDE: KERESAHAN SEHARI-HARI (sumber utama). Berangkat dari keresahan nyata anak kos dan warga gang: ${s(masukan) || 'pilih sendiri yang paling relatable'}.`,
    tren: `SUMBER IDE: TREN VIRAL. Topik: ${viral.length ? viral.map(v => `"${v.judul}" (${v.ringkas}; sumber ${v.sumber}, ${v.tanggal})`).join('; ') : s(masukan)}.
WAJIB: tulis "jembatan_perilaku" = perilaku sehari-hari di balik tren itu (bukan trennya). Uji: kalau trennya dihapus, apakah cerita tetap jalan? Kalau tidak, TOLAK ide itu dan ganti. Jangan pakai tren SARA, politik, tragedi, atau yang menyerang orang sungguhan. Jangan memakai tokoh, nama, atau visual dari karya lain (Marvel, anime, film, game).`,
    tema: `SUMBER IDE: TEMA VOLUME. Turunkan dari tema Vol.${volumeAktif(kitab).no} "${volumeAktif(kitab).judul}". ${s(masukan)}`
  }[sumber] || '';
  return `Kamu penulis utama ${F.jenis} "Kos Tanggal Tua" (${F.platform}; penonton Indonesia 18–34). Buat 5 IDE episode berdurasi ${F.durTeks}.${F.bab ? ' Ide video panjang tetap SATU misteri sederhana; panjangnya datang dari dugaan warga yang bertingkat dan petunjuk yang bertambah, bukan dari misteri tambahan.' : ''} Tulis tiap ide sebagai satu cerita yang bisa diceritakan ulang orang lain dalam dua kalimat.

${teksKitab(kitab)}

${sumberTeks}

${ATURAN_CERITA(kitab, F)}
${arsip.length ? `\nEPISODE YANG SUDAH ADA (jangan mengulang premis atau jawabannya):\n${arsip.map(a => `- ${a}`).join('\n')}\n` : ''}${s(catatan) ? `\nCATATAN SAYA: ${s(catatan)}\n` : ''}
${BLOK_JSON}
{"format":"ide-kos","ide":[{"judul":"pola [tokoh] [fakta], kok [kejanggalan]?","pertanyaan":"pertanyaan inti","sumber_ide":"${sumber}","keresahan":"","tren":"","jembatan_perilaku":"","tanpa_tren_tetap_jalan":true,"tokoh":["id"],"tamu":[{"nama":"","tampilan":""}],"lokasi":["id lokasi"],"kejanggalan":"satu kalimat: hal aneh yang terlihat di layar","semua_mengira":"satu kalimat: tebakan warga (X)","ternyata":"satu kalimat pendek: jawaban sebenarnya (Y), manusiawi dan sehari-hari","petunjuk":"satu benda atau kebiasaan yang terlihat sebelum jawaban","oh_iya":"satu kalimat yang dibawa pulang penonton","cerita_dua_kalimat":"cerita utuh dalam 2 kalimat seperti diceritakan ulang penonton","dugaan":["tebakan warga 1","tebakan 2","tebakan 3"],"teks_frame_pertama":"maks 6 kata","kalimat_pertama":"maks 8 kata","pertanyaan_penutup":""}]}
Sebelum menulis JSON, uji sendiri tiap ide: kalau "ternyata" butuh lebih dari 20 kata, atau "cerita_dua_kalimat" tidak bisa dipahami orang yang belum tahu apa-apa, buang ide itu dan ganti.
Lokasi hanya dari daftar id: ${Object.keys(kitab.lokasi).join(', ')}. Isi tepat 5 ide.`;
}
export function promptJuriIde({ ideList, format = 'shorts' }) {
  const F = fmt(format), KR = F.bab ? KRITERIA_IDE_PANJANG : KRITERIA_IDE;
  return `Kamu editor kejam konten ${F.bab ? 'YouTube' : 'pendek'} viral Indonesia yang pernah melihat ribuan video gagal karena terlalu rumit. Nilai ${ideList.length} ide ${F.nama} (${F.durTeks}) "Kos Tanggal Tua" berikut dari sudut penonton yang menggulir layar, bukan juri festival. Ide pintar yang harus dipikir dua kali = nilai rendah. Ide sederhana yang langsung kena = nilai tinggi. Jujur dan pelit nilai: 8 artinya layak tayang, 10 artinya pasti dibagikan.

KRITERIA (0–10):
${Object.entries(KR).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

IDE:
${ideList.map((x, i) => `${i + 1}. Judul: ${x.judul}\n   Yang terlihat janggal: ${x.kejanggalan || x.pertanyaan}\n   Semua mengira: ${x.semua_mengira || (x.beat || []).join(' | ')}\n   Ternyata: ${x.ternyata || (x.twist || []).join(' | ')}\n   Petunjuk: ${x.petunjuk || '-'}\n   Oh iya: ${x.oh_iya || '-'}\n   Sumber: ${x.sumber_ide}${x.tren ? ` (tren "${x.tren}", jembatan: ${x.jembatan_perilaku})` : ''}\n   Frame pertama: "${x.teks_frame_pertama}" · Kalimat pertama: "${x.kalimat_pertama}"\n   Penutup: ${x.pertanyaan_penutup}`).join('\n')}

Ide lolos bila SEMUA kriteria ≥ ${NILAI_MIN}. Untuk tiap ide, tulis juga "kata_penonton": satu kalimat jujur yang akan dipikirkan penonton biasa setelah menonton (mis. "Lah, cuma gitu?" atau "Ya ampun, aku juga pernah"). Untuk yang tidak lolos, tulis perbaikan konkret yang MENYEDERHANAKAN, bukan menambah.
${BLOK_JSON}
{"format":"nilai-ide","nilai":[{"no":1,"kriteria":{${Object.keys(KR).map(k => `"${k}":0`).join(',')}},"lolos":false,"kata_penonton":"","alasan":"1 kalimat","perbaikan":"apa yang harus diubah"}]}`;
}

/* ---------- paket naskah ---------- */
export const contohPaket = (F = fmt()) => `{
 "format":"paket-kos","versi":1,
 "judul":"[tokoh] [fakta], kok [kejanggalan]?",
 "pertanyaan":"pertanyaan inti",
 "teks_frame_pertama":"maks 6 kata",
 "inti":{"kejanggalan":"satu kalimat","semua_mengira":"satu kalimat (X)","ternyata":"satu kalimat pendek (Y)","petunjuk":"benda atau kebiasaan","oh_iya":"satu kalimat yang dibawa pulang penonton","cerita_dua_kalimat":"cerita utuh dalam 2 kalimat"},
 "label":{"sumber_ide":"keresahan|tren|tema","tren":"","jembatan_perilaku":"","tema_volume":"","lokasi":["id"],"tamu":["id"]},
 "palet":["siang","haru"],
 "adegan":[
  {"no":1,${F.bab ? '"bab":"judul bab 1 (hanya di adegan pertama tiap bab)",' : ''}"beat":"kejanggalan","lokasi":"id lokasi","waktu":"siang","palet":"siang","suasana":"","musik":"misteri","sfx":["ding"],
   "tokoh":[{"id":"dodo","posisi":"kiri","ekspresi":"curiga","aksi":"jalan_masuk"},{"id":"tata","posisi":"kanan","ekspresi":"biasa","aksi":"diam"}],
   "sisipan":["bakso"],
   "baris":[{"oleh":"pak_rt","teks":"maks 8 kata di baris pertama episode","gaya":"bisik penasaran"},{"oleh":"dodo","teks":"","gaya":"panik tertahan","ekspresi":"kaget"}]}
 ],
 "pertanyaan_penutup":"pertanyaan pemancing komentar",
 "youtube":{"judul":"sama dengan judul atau variasinya, maks 70 karakter","deskripsi":"${F.bab ? '4–6 kalimat tanpa bocoran jawaban' : '2–3 kalimat tanpa bocoran jawaban'}","komentar_sematan":"pertanyaan penutup versi komentar","tagar":["kostanggaltua"${F.bab ? ',"animasiindonesia"' : ',"shorts"'}]},
 "caption":{"ig":"","tiktok":"","fb":""},
 "komik":{"judul":"","logline":"","hook_sampul":"","beat":[{"hal":2,"isi":"kilas depan"},{"hal":3,"isi":""}],"jawaban":"","pertanyaan_penutup":""},
 ${CEK_JSON}
}`;
export const CONTOH_PAKET = contohPaket();
export function daftarAsetTersedia(kitab, aset) {
  const lok = Object.entries(kitab.lokasi).map(([id, l]) => `${id} (${l.nama}; ${['siang', 'malam'].filter(w => aset[`l:${id}:${w}`]).join('+') || 'BELUM ADA GAMBAR'})`);
  const tok = Object.entries(kitab.tokoh).filter(([, t]) => t.aktif !== false).map(([id, t]) => {
    const utama = t.jenis === 'kucing' ? 'duduk' : 'pose';
    return `${id} (${t.nama}${aset[`t:${id}:${utama}`] ? '' : ', BELUM ADA GAMBAR'})`;
  });
  const bnd = Object.keys(kitab.benda).filter(id => aset[`b:${id}`]);
  return { lok, tok, bnd };
}
export function promptNaskah({ kitab, aset, ide, catatan = '', format = 'shorts' }) {
  const t = daftarAsetTersedia(kitab, aset), nar = kitab.narator, F = fmt(format), [k0, k1] = targetKata(format, kitab);
  return `Kamu penulis utama ${F.jenis} 2D "Kos Tanggal Tua". Tulis PAKET EPISODE LENGKAP dari ide terpilih. Paket ini dirakit mesin menjadi video ${F.ukuran === '16:9' ? 'horizontal 16:9' : 'vertikal 9:16'}, teks unggah semua platform, dan komik, jadi patuhi format dengan tepat.

${teksKitab(kitab)}

IDE TERPILIH:
Judul: ${s(ide.judul)}
Pertanyaan: ${s(ide.pertanyaan)}
Sumber: ${s(ide.sumber_ide)}${ide.tren ? ` · tren "${s(ide.tren)}" · jembatan perilaku: ${s(ide.jembatan_perilaku)}` : ''}
Yang terlihat janggal: ${s(ide.kejanggalan) || s(ide.pertanyaan)}
Semua mengira: ${s(ide.semua_mengira) || (ide.beat || []).join(' | ')}
Dugaan warga: ${(ide.dugaan || []).join(' | ')}
Ternyata: ${s(ide.ternyata) || (ide.twist || []).join(' | ')}
Petunjuk: ${s(ide.petunjuk)}
Oh iya: ${s(ide.oh_iya)}
Cerita dalam dua kalimat: ${s(ide.cerita_dua_kalimat)}
Frame pertama: "${s(ide.teks_frame_pertama)}" · Kalimat pertama: "${s(ide.kalimat_pertama)}"
Penutup: ${s(ide.pertanyaan_penutup)}

${ATURAN_CERITA(kitab, F)}

${STRUKTUR(F)}

${ATURAN_JELAS(F)}

ATURAN PRODUKSI (wajib, mesin menolak bila dilanggar):
- HANYA pakai aset yang ada. Lokasi: ${t.lok.join(', ')}. Tokoh: ${t.tok.join(', ')}. Benda sisipan: ${t.bnd.join(', ') || '(belum ada, kosongkan "sisipan")'}. Bila cerita butuh tokoh tamu, pakai slot tamu_1/tamu_2/tamu_3 dan isi "tamu_baru" di label: [{"id":"tamu_1","nama":"","tampilan":"","suara":"perempuan tua lembut"}].
- ${F.adegan[0]}–${F.adegan[1]} adegan, total ${F.durTeks} (sekitar ${k0}–${k1} kata ucapan; suara narator dibaca pelan dan ekspresif, jadi jangan lebih dari ${k1} kata). Tiap adegan ${F.durAdegan}.${F.bab ? ` Isi "bab" (judul bab pendek, 2–5 kata, tanpa bocoran) di adegan PERTAMA tiap bab; ${F.bab[0]}–${F.bab[1]} bab.` : ''}
- Baris pertama episode: oleh narator "${nar}", maks 8 kata, langsung pada kejanggalan. "teks_frame_pertama" maks 6 kata.
- NARATOR DOMINAN (gaya Lorong Sebelas): narator "${nar}" menuturkan 80–90% kata ucapan, seperti teman yang bercerita. Tokoh lain HANYA menyela dengan kalimat pendek (maks 8 kata) yang paling lucu, paling menegangkan, atau paling menyentuh. Sepanjang episode hanya SATU tokoh selain narator yang bersuara (tokoh lain boleh tampil tapi diam; ucapan mereka diceritakan narator). Narator boleh menirukan atau mengutip tokoh lain dalam narasinya.
- Kalimat narasi pendek dan berirama (paling panjang 12 kata), satu gagasan per baris, bahasa lisan sehari-hari. Hindari kalimat yang hanya bisa dipahami kalau penonton ingat detail adegan sebelumnya; sebut lagi nama tokoh atau bendanya.
- Isi "inti" persis sesuai cerita yang kamu tulis. Mesin dan juri penonton akan mencocokkan cerita ulang penonton dengan "inti" ini.
- Tiap baris punya "gaya" = arahan cara membaca yang pas dengan suasana adegan (mis. "bisik penasaran", "panik tertahan", "haru pelan", "sok berwibawa", "ketawa kecil"). Baris maks 25 kata.
- "aksi" tokoh hanya dari: ${Object.keys(AKSI).join(', ')}. "posisi": kiri, tengah, kanan (maks 3 tokoh per adegan). "ekspresi": biasa, kaget, curiga, senang (Pak RT: santai, sinis, kaget).
- Adegan berkelompok: 2–3 tokoh berjalan bersama sambil menebak pakai aksi "jalan_bersama".
- Tokoh di layar harus cocok dengan narasi adegan itu: tokoh yang diceritakan sedang di tempat lain (mis. "Pipit melihat dari balik kaca", "Bu Tagih di rumah") TIDAK ikut berdiri di adegan itu; tampilkan hanya yang benar-benar ada di lokasi tersebut, dan pilih lokasi tempat tokoh itu berada.
- "sisipan" (gambar dekat benda): MAKSIMAL 2 di seluruh episode, hanya di momen petunjuk penting atau kejutan; adegan lain isi []. Satu benda per adegan.
- "suasana" dari: ${Object.keys(SUASANA).filter(Boolean).join(', ')} atau kosong (""). Kosongkan untuk adegan biasa, termasuk malam biasa; "gelap" hanya bila cerita memang butuh remang (mati lampu, seram). "musik" dari: ${MUSIK.join(', ')}. "sfx" dari: ${SFX.join(', ')}.
- WARNA: "palet" dari ${Object.keys(PALET).join(', ')}. ${ATURAN_WARNA} Isi "palet" di atas dengan 1–2 palet yang dipakai.
- "beat" adegan dari: kejanggalan, dugaan, petunjuk, jawaban, penutup (lihat STRUKTUR).
- Caption: IG 2–4 kalimat + pertanyaan; TikTok 1–2 kalimat santai; FB 2–3 kalimat yang mengajak berbagi pengalaman. Tanpa bocoran jawaban. Tanpa jualan (mesin menambah ajakan sendiri).
- "komik": ringkasan untuk komik carousel 12 slide dari cerita yang sama (tempo komik berbeda dengan video): judul, logline, hook sampul, beat per halaman 2–11, jawaban, pertanyaan penutup.
${s(catatan) ? `\nCATATAN SAYA: ${s(catatan)}\n` : ''}
${BLOK_JSON}
${contohPaket(F)}`;
}
export function promptPerbaikan(galat) {
  return `Paket episode yang kamu kirim ditolak pemeriksa mesin. Perbaiki SEMUA masalah berikut, tanpa mengubah bagian yang tidak bermasalah:
${galat.map((g, i) => `${i + 1}. ${g}`).join('\n')}

Kembalikan PAKET LENGKAP yang sudah diperbaiki dalam format yang sama. ${BLOK_JSON}`;
}
export function promptJuriPaket({ paket, kitab, format = 'shorts' }) {
  const F = fmt(format), KR = F.bab ? KRITERIA_PAKET_PANJANG : KRITERIA_PAKET;
  const ringkas = (paket.adegan || []).map(a => `${a.bab ? `== BAB: ${a.bab} ==\n` : ''}Adegan ${a.no} [${a.beat}] ${a.lokasi}/${a.waktu}, palet ${a.palet}${a.suasana ? ', ' + a.suasana : ''}; tokoh: ${(a.tokoh || []).map(t => `${t.id}(${t.aksi},${t.ekspresi})`).join(' ')}\n${(a.baris || []).map(b => `   ${kitab.tokoh[b.oleh]?.nama || b.oleh} [${b.gaya}]: ${b.teks}`).join('\n')}`).join('\n');
  return `Kamu editor kejam ${F.bab ? 'video YouTube' : 'Shorts'} viral Indonesia dan juri naskah. Nilai paket episode ${F.nama} (${F.durTeks}) "Kos Tanggal Tua" ini sekali jalan. Pelit nilai: 8 artinya layak tayang.

JUDUL: ${s(paket.judul)}
FRAME PERTAMA: "${s(paket.teks_frame_pertama)}"
LABEL: ${JSON.stringify(paket.label || {})}
${ringkas}
TWIST: ${(paket.twist || []).join(' | ')}
PENUTUP: ${s(paket.pertanyaan_penutup)}
CAPTION IG: ${s(paket.caption?.ig)}

KRITERIA (0–10):
${Object.entries(KR).map(([k, v]) => `- ${k}: ${v}`).join('\n')}
Uji 3 detik: bila orang hanya melihat judul dan frame pertama selama 3 detik, apakah dia tahu apa yang janggal dan ingin tahu jawabannya?

${BLOK_JSON}
{"format":"nilai-paket","kriteria":{${Object.keys(KR).map(k => `"${k}":0`).join(',')}},"uji_3_detik":true,"adegan":[{"no":1,"skor":0,"catatan":""}],"perbaikan":["perbaikan konkret untuk tiap kriteria di bawah ${NILAI_MIN}"]}`;
}
export function promptRevisi(nilai) {
  return `Juri memberi nilai di bawah ${NILAI_MIN} untuk paket episodemu. Tulis ulang bagian yang lemah sesuai catatan berikut, pertahankan yang sudah kuat:
${Object.entries(nilai.kriteria || {}).filter(([, v]) => v < NILAI_MIN).map(([k, v]) => `- ${k}: ${v}/10`).join('\n')}
${(nilai.perbaikan || []).map(p => `- ${p}`).join('\n')}
${(nilai.adegan || []).filter(a => a.skor < NILAI_MIN).map(a => `- Adegan ${a.no} (${a.skor}): ${a.catatan}`).join('\n')}

Kembalikan PAKET LENGKAP dengan format yang sama. ${BLOK_JSON}`;
}

/* ambil JSON dari jawaban AI (blok kode atau teks mentah).
   v1.3.2: semua blok kode dan semua objek {...} di teks dicoba, bukan hanya blok pertama. */
function segmenObjek(t) {
  const out = []; let d = 0, mulai = -1, str = false, esc = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (d > 0 && str) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') str = false; continue; }
    if (d > 0 && c === '"') { str = true; continue; }
    if (c === '{' || (d > 0 && c === '[')) { if (d === 0) mulai = i; d++; }
    else if (d > 0 && (c === '}' || c === ']')) { d--; if (d === 0) out.push(t.slice(mulai, i + 1)); }
  }
  return out;
}
export function kandidatJson(teks) {
  const t = String(teks || '').replace(/^\uFEFF/, '').trim(), out = [];
  const coba = x => { const y = String(x || '').trim(); if (!y) return; try { out.push(JSON.parse(y)); } catch (e) { try { out.push(JSON.parse(y.replace(/,\s*([}\]])/g, '$1'))); } catch (e2) { } } };
  for (const m of t.matchAll(/```[a-zA-Z]*\s*([\s\S]*?)```/g)) coba(m[1]);
  coba(t);
  for (const seg of segmenObjek(t)) coba(seg);
  return out;
}
export function ambilJson(teks) {
  const c = kandidatJson(teks);
  if (c.length) return c[0];
  const t = String(teks || '').trim();
  if (!t) throw new Error('Kotak masih kosong. Tempel jawaban AI dulu.');
  throw new Error('JSON tidak terbaca. Pastikan seluruh blok kode dari AI ikut tersalin (jawaban yang terpotong tidak bisa dibaca).');
}
/* paket episode: cari objek paket di jawaban (boleh terbungkus, boleh ada beberapa blok; yang terakhir = hasil revisi) */
const miripPaket = v => v && typeof v === 'object' && !Array.isArray(v) && Array.isArray(v.adegan) && v.adegan.length && (v.format === 'paket-kos' || (v.format == null && s(v.judul) && v.adegan.some(a => a && a.lokasi)));
export function ambilPaket(teks) {
  const c = kandidatJson(teks), temu = []; let cek = null;
  const jelajah = (v, d) => {
    if (!v || typeof v !== 'object' || d > 4) return;
    if (Array.isArray(v)) return v.forEach(x => jelajah(x, d + 1));
    if (miripPaket(v)) { temu.push(v); return; }
    if (!cek && v.cek_mandiri && typeof v.cek_mandiri === 'object') cek = v.cek_mandiri;
    else if (!cek && 'motif_terlihat_di_adegan' in v) cek = v;
    Object.values(v).forEach(x => jelajah(x, d + 1));
  };
  c.forEach(x => jelajah(x, 0));
  const kuat = temu.filter(v => v.format === 'paket-kos'), pilih = (kuat.length ? kuat : temu).slice(-1)[0];
  if (pilih) {
    const p = JSON.parse(JSON.stringify(pilih));
    if (p.format == null) p.format = 'paket-kos';
    if (!p.cek_mandiri && cek) p.cek_mandiri = cek;
    return p;
  }
  const t = String(teks || '').trim();
  if (!t) throw new Error('Paket tidak terbaca: kotak masih kosong. Tempel jawaban ChatGPT dulu.');
  if (!c.length) throw new Error('Paket tidak terbaca: tidak ada JSON utuh di teks yang ditempel. Biasanya jawaban ChatGPT terpotong atau hanya sebagian yang tersalin. Klik "Salin permintaan kirim ulang" lalu tempel jawaban barunya.');
  const f = c.map(x => x && x.format).find(Boolean);
  if (f === 'baris-narator') throw new Error('Paket tidak terbaca: yang ditempel adalah jawaban Penyesuaian suara. Tempel jawaban itu di kotak 🔁 Penyesuaian suara di bawah, bukan di kotak paket.');
  if (f) throw new Error(`Paket tidak terbaca: yang ditempel adalah jawaban "${f}", bukan paket episode.`);
  const kunci = [...new Set(c.flatMap(x => x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x) : []))].slice(0, 6);
  throw new Error(`Paket tidak terbaca: JSON yang ditempel tidak berisi paket episode${kunci.length ? ` (isinya hanya: ${kunci.join(', ')})` : ''}. Klik "Salin permintaan kirim ulang" lalu tempel jawaban barunya.`);
}
export const PROMPT_KIRIM_ULANG = `Jawabanmu tadi tidak bisa dibaca mesin sebagai paket episode. Kirim ulang PAKET LENGKAP dalam format yang sama ("format":"paket-kos", dengan "cek_mandiri" di DALAM paket itu), hanya versi hasil revisi, tanpa versi awal dan tanpa blok lain. ${BLOK_JSON}`;

/* penyesuaian suara: ubah paket yang sudah ada menjadi narator dominan tanpa mengubah cerita */
export function promptSesuaikanNarator({ paket, kitab }) {
  const nar = kitab.narator, nn = kitab.tokoh[nar]?.nama || 'Pak RT';
  const kata = (paket.adegan || []).reduce((n, a) => n + (a.baris || []).reduce((m, b) => m + s(b.teks).split(/\s+/).filter(Boolean).length, 0), 0);
  // v1.3: hanya ucapan yang dikirim dan diminta kembali. Jawaban jauh lebih pendek, jadi ChatGPT tidak mengubahnya jadi
  // file unduhan, dan kolom lain paket tidak mungkin ikut berubah. Studio menyisipkan "baris" baru ke paket yang ada.
  const ringkas = (paket.adegan || []).map((a, i) => ({ no: i + 1, beat: a.beat || '', lokasi: kitab.lokasi[a.lokasi]?.nama || a.lokasi, tokoh_di_layar: (a.tokoh || []).map(t => kitab.tokoh[t.id]?.nama || t.id), baris: (a.baris || []).map(b => ({ oleh: b.oleh, teks: s(b.teks), gaya: s(b.gaya) })) }));
  return `Naskah episode "${s(paket.judul)}" di bawah sudah final. Tulis ulang HANYA ucapannya supaya gaya ceritanya narator dominan seperti kanal Lorong Sebelas.

Aturan:
- ${nn} (id "${nar}") menuturkan 80–90% kata ucapan, seperti teman yang bercerita. Ucapan tokoh lain yang tadinya panjang diceritakan atau dikutip oleh ${nn}.
- Sepanjang episode hanya SATU tokoh selain narator yang boleh bersuara. Pilih tokoh yang paling penting untuk cerita. Selanya pendek (maks 8 kata) dan dipakai di momen paling lucu, tegang, atau menyentuh.
- Maksimal 2 penutur per adegan (narator + tokoh itu). Pakai id penutur yang sama seperti di naskah ("oleh").
- Jumlah dan urutan adegan tetap ${(paket.adegan || []).length}. Isi cerita, kalimat pertama (hook, maks 8 kata), lelucon, punchline, dan twist tetap. Panjang total kira-kira sama (±${kata} kata), panjang tiap adegan kira-kira sama.
- Tiap baris tetap punya "gaya" (arahan cara membaca yang pas dengan suasana adegan) dan maks 25 kata. Kalimat narasi pendek dan berirama (maks 12 kata).
- Saat lokasi berganti dari adegan sebelumnya, baris pertama adegan itu menyebut tempat baru. Istilah yang tidak umum langsung dijelaskan. Penutup menyebut ulang misteri pembuka lalu menjawabnya.

Jawab HANYA dengan JSON berikut di dalam SATU blok kode \`\`\`json, tanpa teks lain, tanpa file unduhan (tulis langsung di jawaban):
{"format":"baris-narator","adegan":[{"no":1,"baris":[{"oleh":"${nar}","teks":"","gaya":""}]}]}

NASKAH SEKARANG:
${JSON.stringify(ringkas)}`;
}
/* hasil penyesuaian: jawaban "baris-narator" (v1.3) atau paket lengkap (cara lama). Hasilnya selalu paket utuh baru:
   paket lama dengan kolom "baris" tiap adegan diganti. */
export function gabungSesuaian(paket, jawaban) {
  const d = jawaban || {}, A = paket.adegan || [];
  const daftar = Array.isArray(d.adegan) ? d.adegan : Array.isArray(d) ? d : null;
  if (!daftar) throw new Error('Jawaban tidak berisi daftar "adegan". Salin ulang prompt penyesuaian dan tempel seluruh blok JSON dari ChatGPT.');
  if (daftar.length !== A.length) throw new Error(`Jawaban berisi ${daftar.length} adegan, naskah ini ${A.length} adegan. Minta ChatGPT mempertahankan jumlah adegan.`);
  const baru = JSON.parse(JSON.stringify(paket));
  baru.adegan.forEach((a, i) => {
    const x = daftar[i] || {}, br = Array.isArray(x.baris) ? x.baris : null;
    if (!br || !br.length) throw new Error(`Adegan ${i + 1} di jawaban tidak punya baris ucapan.`);
    const lama = new Map((a.baris || []).map(b => [b.oleh, b.ekspresi]));
    a.baris = br.map(b => ({ oleh: s(b.oleh), teks: s(b.teks), gaya: s(b.gaya), ...(b.ekspresi || lama.get(s(b.oleh)) ? { ekspresi: b.ekspresi || lama.get(s(b.oleh)) } : {}) }));
  });
  return baru;
}

/* ---------- juri penonton (v1.2) ----------
   Gemini membaca naskah sebagai tiga penonton yang menggulir sekali. Yang diberikan hanya apa yang dilihat dan didengar
   penonton (judul, teks layar, tokoh di layar, ucapan bernomor), tanpa catatan ide, beat, inti, atau arahan gaya. */
export function teksTontonan(paket, kitab) {
  let no = 0; const nar = kitab.narator;
  const adegan = (paket.adegan || []).map((a, i) => {
    const lok = kitab.lokasi[a.lokasi]?.nama || a.lokasi, tampil = (a.tokoh || []).map(t => `${kitab.tokoh[t.id]?.nama || t.id}${t.aksi && t.aksi !== 'diam' ? ` (${String(t.aksi).replace(/_/g, ' ')})` : ''}`).join(', ');
    const sis = (a.sisipan || []).map(b => kitab.benda[b]?.nama || b).join(', ');
    const baris = (a.baris || []).map(b => `${++no}. ${b.oleh === nar ? `${kitab.tokoh[nar]?.nama || 'Narator'} (suara narator)` : kitab.tokoh[b.oleh]?.nama || b.oleh}: "${s(b.teks)}"`).join('\n');
    return `[Gambar ${i + 1}: ${lok}, ${a.waktu === 'malam' ? 'malam' : 'siang'}. Di layar: ${tampil || 'tidak ada tokoh'}${sis ? `. Gambar dekat: ${sis}` : ''}]\n${baris}`;
  }).join('\n');
  return { teks: `JUDUL VIDEO: ${s(paket.judul)}\nTEKS BESAR DI DETIK PERTAMA: "${s(paket.teks_frame_pertama)}"\n${adegan}\n[Akhir video, teks di layar: "${s(paket.pertanyaan_penutup)}"]`, jumlahBaris: no };
}
export function promptJuriPenonton({ paket, kitab, format = 'shorts' }) {
  const F = fmt(format), t = teksTontonan(paket, kitab);
  return `Ini simulasi penonton, bukan penilaian kritikus. Perankan TIGA penonton Indonesia yang sedang menggulir ${F.bab ? 'YouTube' : 'Shorts/Reels/TikTok'} dan menemukan video animasi di bawah. Masing-masing menonton SEKALI, tanpa mengulang, tanpa tahu maksud penulis, dengan perhatian setengah seperti orang sungguhan.

${PENONTON.map((p, i) => `${i + 1}. ${p.nama}: ${p.siapa}.`).join('\n')}

Aturan main (jujur, jangan sopan):
- Baca baris demi baris seolah mendengar dan melihatnya untuk pertama kali. Kalau di satu baris kamu bingung siapa, apa, atau kenapa, catat nomornya. Kalau kamu bosan atau bingung sampai mau menggulir pergi, catat di baris berapa kamu pergi; sesudah itu kamu tidak tahu lanjutan ceritanya.
- Ceritakan ulang apa yang kamu tangkap dalam 2 kalimat dengan bahasamu sendiri (apa yang janggal, dan apa jawabannya menurutmu). Kalau kamu pergi sebelum jawaban, tulis apa yang kamu kira.
- Sebut momen yang paling terasa (lucu, haru, atau "oh iya, bener juga ya"), atau tulis "tidak ada" kalau memang tidak ada.
- Tulis komentar yang benar-benar akan kamu ketik di kolom komentar (boleh pendek, boleh tidak berkomentar sama sekali).
- Jangan memuji karena sopan. Penonton sungguhan tidak sopan: mereka pergi.

VIDEO:
${t.teks}

${BLOK_JSON}
{"format":"nilai-penonton","penonton":[{"nama":"${PENONTON[0].nama}","cerita_ulang":"2 kalimat","baris_bingung":[{"no":0,"kenapa":""}],"pergi_di_baris":null,"momen":"","oh_iya":false,"komentar":""}],"saran":["perbaikan dari sudut penonton: apa yang disederhanakan atau dibuat lebih jelas"]}
Isi tepat 3 penonton. "pergi_di_baris" = null kalau menonton sampai habis. Nomor baris 1–${t.jumlahBaris}.`;
}
export function promptCocokInti({ paket, hasil }) {
  const i = paket.inti || {};
  return `Sekarang kamu bukan penonton lagi, tapi pemeriksa. Ini inti cerita yang DIMAKSUD penulis:
- Yang janggal: ${s(i.kejanggalan) || s(paket.pertanyaan)}
- Semua mengira: ${s(i.semua_mengira) || '-'}
- Ternyata: ${s(i.ternyata) || (paket.twist || []).slice(-1)[0] || '-'}
- Oh iya: ${s(i.oh_iya) || '-'}

Cerita ulang ketiga penonton tadi:
${(hasil.penonton || []).map(p => `- ${p.nama}: ${p.cerita_ulang}`).join('\n')}

Untuk tiap penonton, apakah ia menangkap JAWABAN yang dimaksud ("ternyata") dengan benar? Ketat: menangkap sebagian atau salah menangkap alasannya = tidak cocok.
${BLOK_JSON}
{"format":"cocok-inti","cocok":[{"nama":"","cocok":false,"alasan":"1 kalimat"}]}`;
}
export function promptRevisiPenonton({ hasil, cocok, paket, kitab }) {
  const t = teksTontonan(paket, kitab).teks.split('\n');
  const cari = no => t.find(x => x.startsWith(no + '. ')) || '';
  const bingung = (hasil.penonton || []).flatMap(p => (p.baris_bingung || []).map(b => `- Baris ${b.no} (${p.nama}): ${b.kenapa}\n  ${cari(b.no)}`));
  const pergi = (hasil.penonton || []).filter(p => p.pergi_di_baris).map(p => `- ${p.nama} pergi di baris ${p.pergi_di_baris}: ${cari(p.pergi_di_baris)}`);
  const tanpaOh = (hasil.penonton || []).filter(p => !p.oh_iya).map(p => p.nama);
  const salah = (cocok?.cocok || []).filter(c => !c.cocok).map(c => `- ${c.nama} salah menangkap jawaban: ${c.alasan}`);
  return `Tiga penonton uji menonton naskahmu. Hasilnya jujur dan harus diperbaiki. Perbaiki dengan MENYEDERHANAKAN dan memperjelas, bukan menambah cerita atau twist baru.
${bingung.length ? `\nBARIS YANG MEMBINGUNGKAN:\n${bingung.join('\n')}` : ''}${pergi.length ? `\n\nPENONTON PERGI DI SINI:\n${pergi.join('\n')}` : ''}${salah.length ? `\n\nJAWABAN TIDAK SAMPAI:\n${salah.join('\n')}` : ''}${tanpaOh.length ? `\n\nTIDAK MERASAKAN MOMEN "OH IYA": ${tanpaOh.join(', ')}. Buat jawaban lebih dekat dengan hidup sehari-hari dan ucapkan sebab-akibatnya dengan jelas lewat narator.` : ''}
${(hasil.saran || []).length ? `\nSARAN PENONTON:\n${hasil.saran.map(x => `- ${x}`).join('\n')}` : ''}

Inti cerita tetap: ${s(paket.inti?.cerita_dua_kalimat) || s(paket.inti?.ternyata)}. Jaga lima ketukan, kalimat narator maks 12 kata, maks 3 tokoh di layar.

${ATURAN_JELAS()}

Kembalikan PAKET LENGKAP dengan format yang sama (termasuk "inti" dan "cek_mandiri" yang diperbarui). ${BLOK_JSON}`;
}
