/* Studio Kos 3D · alur cerita: adu premis, adu pembuka dan akhir, uji tebak, penjaga variasi, dan belajar dari hasil.
   Tiga tempelan untuk jalur biasa: 1) 15 premis  2) cerita + 3 pembuka + 5 akhir  3) paket adegan. Uji tebak menambah satu tempelan bila dipakai. */
import { BENTUK, NAMA_BENTUK, kenaliBentuk, AKHIR, namaAkhir, kenaliAkhir, GENRE, namaGenre, kenaliGenre, TARUHAN, namaTaruhan, kenaliTaruhan } from './ramu.js?v=22';
import { F3, KANAL, ATURAN_HOOK, ATURAN_AKHIR, aturanCerita, aturanLayar, kalimatRata, daftarTokoh, namaLokasi, namaDisebut, bahanAcak, serupa } from './naskah.js?v=22';
import { contohKuat, pilihTeladan } from './teladan.js?v=22';
const s = v => String(v ?? '').trim(), nk = t => s(t).split(/\s+/).filter(Boolean).length, kecil = v => s(v).toLowerCase();
const kutip = v => s(v).replace(/"/g, "'");

/* ---------- penjaga variasi ---------- */
export const BATAS = { tokoh: 3, akhir: 2, bentuk: 3, genre: 3, dari: 5 };
const kelompok = (l, k) => l.reduce((m, x) => { if (x[k]) m[x[k]] = (m[x[k]] || 0) + 1; return m; }, {});
/* lalu = catatan episode sebelumnya, terlama ke terbaru: { judul, tokoh, tempat, bentuk, genre, akhir, ingin, uang } */
export function periksaVariasi(kini, lalu, nama = id => id) {
  const l = lalu.slice(-(BATAS.dari - 1)), out = [], cek = (k, sebut) => { if (!kini[k]) return; const n = l.filter(x => x[k] === kini[k]).length + 1; if (n > BATAS[k]) out.push({ jenis: k, berat: k === 'akhir' || k === 'tokoh' ? 2 : 1, pesan: `${sebut} sudah dipakai ${n - 1} kali di ${l.length} episode terakhir. Dengan ini menjadi ${n}, batasnya ${BATAS[k]} dari ${BATAS.dari}.` }); };
  cek('tokoh', `Tokoh utama ${nama(kini.tokoh)}`); cek('akhir', `Jenis akhir "${namaAkhir(kini.akhir)}"`); cek('bentuk', `Bentuk "${NAMA_BENTUK[kini.bentuk]}"`); cek('genre', `Genre ${namaGenre(kini.genre)}`);
  for (const r of lalu.slice(-12).reverse()) { if (kini.ingin && r.ingin && serupa(kini.ingin, r.ingin) >= .67 && (r.tokoh === kini.tokoh || !r.tokoh)) { out.push({ jenis: 'ingin', berat: 2, pesan: `Keinginannya hampir sama dengan "${r.judul}" (${r.ingin}).` }); break; } if (kini.tokoh && kini.bentuk && kini.akhir && r.tokoh === kini.tokoh && r.bentuk === kini.bentuk && r.akhir === kini.akhir) { out.push({ jenis: 'pola', berat: 2, pesan: `Tokoh, bentuk, dan jenis akhirnya persis sama dengan "${r.judul}". Ganti salah satunya supaya tidak terasa cetakan.` }); break; } }
  return out;
}
export function saranVariasi(lalu, kitab) {
  const l = lalu.slice(-(BATAS.dari - 1)), t = kelompok(l, 'tokoh'), a = kelompok(l, 'akhir'), b = kelompok(lalu.slice(-9), 'bentuk'), g = kelompok(lalu.slice(-9), 'genre'), nm = id => kitab.tokoh[id]?.nama || id, semua = Object.keys(kitab.tokoh).filter(id => id !== kitab.narator && kitab.tokoh[id].aktif !== false && !/^tamu_/.test(id));
  return { tokohPenuh: Object.keys(t).filter(k => t[k] >= BATAS.tokoh).map(nm), tokohJarang: semua.filter(id => !t[id]).slice(0, 6).map(nm), akhirPenuh: Object.keys(a).filter(k => a[k] >= BATAS.akhir), akhirUrut: Object.keys(AKHIR).sort((x, y) => (a[x] || 0) - (a[y] || 0)), bentukUrut: Object.keys(BENTUK).sort((x, y) => (b[x] || 0) - (b[y] || 0)), genreUrut: Object.keys(GENRE).sort((x, y) => (g[x] || 0) - (g[y] || 0)) };
}

/* ---------- belajar dari hasil ---------- */
export const MIN_POLA = 6, MIN_AJAR = 10;
/* e = { judul, format, tokoh, bentuk, genre, akhir, pembuka, hasil: { views, tahan | ctr, persen, subs, iklan } } */
const angka = v => v === '' || v === null || v === undefined || isNaN(+v) ? null : +v;
export const hasilSah = (l, format) => l.filter(e => e.format === format && !e.hasil?.iklan && angka(e.hasil?.persen) !== null && angka(format === 'panjang' ? e.hasil?.ctr : e.hasil?.tahan) !== null);
export function beriNilai(l, format) { const k1 = format === 'panjang' ? 'ctr' : 'tahan', d = hasilSah(l, format), rank = f => { const u = d.map(f).slice().sort((a, b) => a - b), n = Math.max(1, d.length - 1); return e => { const v = f(e); return (u.indexOf(v) + u.lastIndexOf(v)) / 2 / n; }; }, r1 = rank(e => +e.hasil[k1]), r2 = rank(e => +e.hasil.persen), sb = e => angka(e.hasil.subs) !== null && angka(e.hasil.views) ? e.hasil.subs / e.hasil.views : null, adaS = d.filter(e => sb(e) !== null).length === d.length && d.length > 0, r3 = adaS ? rank(sb) : null; return d.map(e => ({ ...e, nilai: r3 ? r1(e) * .4 + r2(e) * .4 + r3(e) * .2 : (r1(e) + r2(e)) / 2 })).sort((a, b) => b.nilai - a.nilai); }
export function polaHasil(l, format) {
  const d = beriNilai(l, format); if (d.length < MIN_POLA) return { n: d.length, kurang: MIN_POLA - d.length, grup: [] }; const rata = (q, f) => q.reduce((a, e) => a + f(e), 0) / q.length, k1 = format === 'panjang' ? 'ctr' : 'tahan', grup = [];
  for (const [k, nm] of [['genre', 'Genre'], ['bentuk', 'Bentuk'], ['tokoh', 'Tokoh utama'], ['akhir', 'Jenis akhir']]) { const m = {}; d.forEach(e => { if (e[k]) (m[e[k]] = m[e[k]] || []).push(e); }); const isi = Object.entries(m).map(([id, q]) => ({ id, n: q.length, k1: rata(q, e => +e.hasil[k1]), persen: rata(q, e => +e.hasil.persen), nilai: rata(q, e => e.nilai) })).sort((a, b) => (b.n > 1) - (a.n > 1) || b.nilai - a.nilai); if (isi.length) grup.push({ k, nama: nm, isi }); }
  return { n: d.length, kurang: 0, grup, urut: d };
}
export function pelajaran(l, format) { const d = beriNilai(l, format); return d.length < MIN_AJAR ? null : { baik: d.slice(0, 2), lemah: d.slice(-2).reverse(), n: d.length }; }
const barisPelajaran = (e, format, nama) => `- "${e.judul}": ${[e.genre && 'genre ' + namaGenre(e.genre), e.bentuk && 'bentuk ' + NAMA_BENTUK[e.bentuk], e.tokoh && 'tokoh ' + nama(e.tokoh), e.akhir && 'akhir ' + namaAkhir(e.akhir)].filter(Boolean).join(', ')}. Kalimat pertama: "${s(e.pembuka)}". ${format === 'panjang' ? `Rasio klik ${e.hasil.ctr}%` : `Tidak menggeser ${e.hasil.tahan}%`}, rata-rata ditonton ${e.hasil.persen}%.`;

/* ---------- potongan prompt bersama ---------- */
const daftarGenre = (id = '') => Object.entries(GENRE).filter(([k]) => !id || k === id).map(([, g]) => `- ${g.nama}: ${g.cerita}`).join('\n');
const daftarAkhir = () => Object.entries(AKHIR).map(([, a]) => `- ${a[0].toLowerCase()}: ${a[1]}`).join('\n');
const pernah = r => r.slice(-25).map(x => `- ${x.judul}: ${x.ingin ? 'ingin ' + s(x.ingin).replace(/^ingin /i, '') + '. ' : ''}${x.akhir ? 'Akhirnya: ' + x.akhir : ''}`).join('\n');
const lama = F => `${F.dur[0]} sampai ${F.dur[1]} detik`;
/* orang di luar warga kos: { nama, siapa, tampilan }, paling banyak tiga, menjadi tamu_1 sampai tamu_3 di paket */
export const rapiOrang = v => (Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v) : []).map(x => typeof x === 'string' ? { nama: s(x), siapa: '', tampilan: '' } : { nama: s(x?.nama), siapa: s(x?.siapa || x?.peran), tampilan: s(x?.tampilan || x?.ciri) }).filter(x => x.nama || x.siapa).slice(0, 5);
const daftarTaruhan = () => Object.values(TARUHAN).map(([n, k]) => `${n.toUpperCase()} (${k})`).join(', ');

/* ---------- 1. adu premis ---------- */
export function promptPremis({ format = 'shorts', kitab, riwayat = [], catatan = [], ide = '', genre = '', bentuk = '', ajar = null, layar = '' }) {
  const P = format === 'panjang', F = F3[format], v = saranVariasi(catatan, kitab), nm = id => kitab.tokoh[id]?.nama || id, u = v.bentukUrut, g = v.genreUrut, T = pilihTeladan(3);
  return `Kamu kepala penulis kanal YouTube animasi. Ajukan 15 PREMIS untuk ${P ? 'video panjang 4 sampai 6 menit' : `Shorts ${lama(F)}`}. Belum cerita, hanya premisnya. Pemilik kanal memilih yang paling membuatnya penasaran.

${KANAL}

${ATURAN_HOOK}

PREMIS YANG LOLOS
- Satu kejadian yang pernah dialami atau dilihat orang biasa, lalu dibelokkan satu langkah lebih jauh dari yang wajar.
- Orang yang membacanya langsung bertanya "kok bisa?".
- Tokohnya bisa kehilangan salah satu: ${daftarTaruhan()}.
- Masalahnya beranak: jalan keluarnya melahirkan masalah baru.${P ? ' Cukup untuk 4 sampai 5 bab, tiap bab disebabkan bab sebelumnya.' : ''}
- Paling sedikit satu warga kos terlibat. Orang lain (dosen, bos, mantan, satpam, teman kuliah, siapa saja) boleh ikut, bahkan boleh menjadi tokoh utamanya.
- Tempatnya bebas. Paling banyak 5 dari 15 premis terjadi di kos.
- Tanpa nasihat, saran kesehatan, saran keuangan, merek asli, atau hinaan.

TIGA CONTOH (tiru caranya, jangan dipakai lagi)
${T.map(c => `- "${c.hook}" Taruhan: ${c.taruhan}. Tempat: ${c.tempat}.`).join('\n')}
Yang ditolak: "Warga kos heran karena Bu Tagih tiba-tiba baik." Tidak ada yang menginginkan sesuatu, tidak ada yang bisa hilang, dan jawabannya bisa apa saja.

BENTUK CERITA
${Object.values(BENTUK).map(b => '- ' + b).join('\n')}
${bentuk ? `Semua premis berbentuk ${NAMA_BENTUK[bentuk].toUpperCase()}.` : `Pakai semua bentuk. Perbanyak: ${u.slice(0, 3).map(b => NAMA_BENTUK[b].toLowerCase()).join(', ')}.`}

GENRE (dimainkan serius di atas urusan sepele, itulah lucunya)
${daftarGenre(genre)}
${genre ? `Semua premis bergenre ${namaGenre(genre).toUpperCase()}.` : `Paling sedikit 6 genre, paling banyak 3 premis per genre. Utamakan: ${g.slice(0, 4).map(x => namaGenre(x).toLowerCase()).join(', ')}.`}

WARGA KOS
${daftarTokoh(kitab)}
Pak RT hanya pencerita.${v.tokohPenuh.length ? ` JANGAN memakai ${v.tokohPenuh.join(' atau ')} sebagai tokoh utama, sudah terlalu sering.` : ''}${v.tokohJarang.length ? ` Yang jarang tampil dan perlu dapat giliran: ${v.tokohJarang.join(', ')}.` : ''}
${aturanLayar(layar)}
${s(ide) ? `IDE DARI PEMILIK KANAL (semua premis berangkat dari sini, arahnya berbeda-beda):\n${s(ide)}` : `PEMANCING (boleh dipakai, dicampur, atau diganti yang lebih dekat dengan hidup orang): ${bahanAcak(14).join('; ')}.`}
${riwayat.length ? `\nSUDAH PERNAH TAYANG (jangan mengulang keinginan, situasi, atau akhirnya)\n${pernah(riwayat)}\n` : ''}${ajar ? `\nPELAJARAN DARI ${ajar.n} VIDEO KANAL INI (ambil polanya, jangan tiru plotnya)
Paling berhasil:
${ajar.baik.map(e => barisPelajaran(e, format, nm)).join('\n')}
Paling lemah:
${ajar.lemah.map(e => barisPelajaran(e, format, nm)).join('\n')}\n` : ''}
SEBELUM MENJAWAB: tulis 30 premis di kepalamu. Buang yang pernah kamu lihat di video lain, buang yang situasinya mirip satu sama lain, sisakan 15.

JAWABAN dalam SATU blok kode json, tanpa tulisan lain:
\`\`\`json
{"format":"premis-kos","jenis_video":"${format}","premis":[
 {"no":1,"hook":"kalimat pertama videonya, paling banyak 8 kata","tokoh":"tokoh utama","ingin":"paling banyak 6 kata","masalah":"satu kalimat pendek","jenis_taruhan":"uang, muka, atau hati","taruhan":"apa persisnya yang bisa hilang","tempat":"di mana","orang_lain":"siapa saja selain tokoh utama","bentuk":"${NAMA_BENTUK[bentuk || u[0]].toLowerCase()}","genre":"${namaGenre(genre || g[0]).toLowerCase()}"}
]}
\`\`\``;
}
export const barisPremis = p => `${p.hook ? `"${p.hook}" ` : ''}${p.tokoh} ingin ${s(p.ingin).replace(/^ingin /i, '')}${p.uang && !kecil(p.ingin + ' ' + p.masalah).includes(kecil(p.uang)) ? ` (${p.uang})` : ''}. ${s(p.masalah).replace(/^./, x => x.toUpperCase())}`;
export function rapiPremis(p, i) { return { no: +p.no || i + 1, hook: s(p.hook || p.kalimat_pertama).replace(/^["“]|["”]$/g, ''), tokoh: s(p.tokoh || p.tokoh_utama), ingin: s(p.ingin || p.keinginan), uang: s(p.uang || p.jumlah), masalah: s(p.masalah || p.premis), jenis_taruhan: kenaliTaruhan(p.jenis_taruhan), taruhan: s(p.taruhan || p.rugi), tempat: s(p.tempat), orang_lain: s([].concat(p.orang_lain || []).join(', ')), penasaran: s(p.penasaran || p.pertanyaan), bentuk: kenaliBentuk(p.bentuk), genre: kenaliGenre(p.genre) || s(p.genre) }; }

/* ---------- 2. cerita + 3 pembuka + 5 akhir ---------- */
export function promptCeritaPilihan({ premis = [], cerita = null, format = 'shorts', kitab, catatan = [], layar = '' }) {
  const F = F3[format], P = format === 'panjang', v = saranVariasi(catatan, kitab), n = cerita ? 1 : premis.length;
  const asal = cerita ? `CERITA DARI PEMILIK KANAL (pertahankan tokoh, keinginan, dan jalan ceritanya. Rapikan supaya mengikuti aturan)\nJUDUL: ${cerita.judul}\n${kalimatRata(cerita).map((x, i) => `${i + 1}. ${x.teks}`).join('\n')}` : `PREMIS PILIHAN PEMILIK KANAL\n${premis.map((p, i) => `${i + 1}. ${barisPremis(p)} | taruhan: ${[namaTaruhan(p.jenis_taruhan).toLowerCase(), p.taruhan || p.uang].filter(Boolean).join(', ') || 'tentukan sendiri'}${p.tempat ? ` | tempat: ${p.tempat}` : ''}${p.orang_lain ? ` | orang lain: ${p.orang_lain}` : ''} | bentuk: ${NAMA_BENTUK[p.bentuk] || p.bentuk || 'bebas'} | genre: ${namaGenre(p.genre) || 'bebas'}`).join('\n')}`;
  const bk = premis.length ? [...new Set(premis.map(p => p.bentuk).filter(Boolean))] : [], gn = premis.length ? [...new Set(premis.map(p => p.genre).filter(g => GENRE[g]))] : [];
  return `Kamu penulis cerita pendek untuk kanal YouTube animasi. ${cerita ? 'Rapikan cerita di bawah ini' : `Tulis ${n === 1 ? 'premis di bawah ini menjadi SATU CERITA' : `${n} premis di bawah ini menjadi ${n} CERITA`}`} untuk ${P ? 'video panjang 4 sampai 6 menit' : `Shorts ${lama(F)}`}. Belum naskah, belum adegan: ceritanya saja, seperti kamu menceritakannya ke teman.

${KANAL}

${asal}
${bk.length ? `\nBENTUK\n${bk.map(b => '- ' + (BENTUK[b] || b)).join('\n')}\n` : ''}${gn.length ? `\nGENRE\n${gn.map(g => `- ${GENRE[g].nama}: ${GENRE[g].cerita}`).join('\n')}\n` : ''}
${aturanCerita(F, P)}

${contohKuat(P ? 2 : 3)}
(Tiru cara kerjanya. Dilarang memakai lagi plot, benda, atau akhirnya.)
${aturanLayar(layar)}
${P ? `SUSUNAN VIDEO PANJANG
- ${F.bab[0]} sampai ${F.bab[1]} bab, tiap bab ${F.kalimatBab[0]} atau ${F.kalimatBab[1] - 1} kalimat. Satu keinginan dari awal sampai akhir, bukan cerita-cerita yang ditempel.
- PETA PENASARAN: pertanyaan utama muncul di 3 kalimat pertama. Tiap bab MENJAWAB satu pertanyaan dan MEMBUKA satu pertanyaan baru di kalimat terakhirnya. Bab terakhir menjawab pertanyaan utama.
- Tanam SATU petunjuk yang tampak sepele di bab 1, bayar di bab terakhir.
- Paling sedikit satu bab tetap lucu bila ditonton sendirian sebagai Shorts.` : `PANJANG: ceritanya yang menentukan. "isi" ${Math.max(3, F.kalimat[0] - 2)} sampai ${Math.max(4, F.kalimat[1] - 3)} kalimat, seluruh cerita ${F.kataCerita[0]} sampai ${F.kataCerita[1]} kata. Berhenti begitu lucunya kena. Jangan mengulur, jangan menambah kejadian supaya panjang.`}

TIGA PEMBUKA UNTUK TIAP CERITA
Masing-masing mengikuti aturan KALIMAT PERTAMA, dan ketiganya berbeda cara: (1) langsung ke keganjilannya, (2) akibatnya dulu, sebabnya belakangan, (3) ucapan tokoh yang aneh. Ketiganya nyambung ke kalimat pertama "isi".

LIMA AKHIR UNTUK TIAP CERITA
${ATURAN_AKHIR}
- Kelimanya BERBEDA JENIS, dan semuanya cocok dengan "isi" yang sama tanpa mengubah satu kalimat pun:
${daftarAkhir()}${v.akhirPenuh.length ? `\n- Jenis ${v.akhirPenuh.map(x => namaAkhir(x).toLowerCase()).join(' dan ')} sudah terlalu sering dipakai kanal ini. Lewati.` : ''}

WARGA KOS (paling sedikit satu harus ikut)
${daftarTokoh(kitab)}
Orang lain dijelaskan di "tokoh_lain" supaya bisa digambar. "tampilan" menyebut berurutan: laki-laki atau perempuan, umur, rambut atau penutup kepala, baju dan warnanya, satu ciri yang mudah dikenali.
TEMPAT: bebas. Yang sudah ada di studio: ${namaLokasi(kitab)}. Tempat lain dirakit studio.

SEBELUM MENJAWAB, baca tiap cerita sebagai orang yang sedang menggeser video. Tulis ulang bila ada jawaban "tidak" (jangan tunjukkan ujinya):
- Apakah kalimat pertama membuatmu berhenti?
- Bisakah anak SMP menceritakan ulang setelah mendengar sekali?
- Kalau satu kalimat dihapus, apakah ceritanya putus?
- Apakah akhirnya belum tertebak dari tengah cerita?

JAWABAN dalam SATU blok kode json, tanpa tulisan lain. ${P ? 'Pembuka TIDAK ditulis lagi di bab 1, akhir dan sindiran TIDAK ditulis di bab terakhir.' : '"isi" TIDAK memuat pembuka, akhir, atau sindiran.'}
\`\`\`json
{"format":"cerita-pilihan","jenis_video":"${format}","cerita":[
 {"no":1,"judul":"paling banyak 5 kata","bentuk":"...","genre":"...","tokoh_utama":"nama","ingin":"paling banyak 6 kata","jenis_taruhan":"uang, muka, atau hati","taruhan":"apa persisnya yang bisa hilang","tempat_utama":"...",
  "tokoh_lain":[{"nama":"Gilang","siapa":"teman sekelompok","tampilan":"laki-laki muda, rambut keriting, jaket hijau, ransel"}],
  "pembuka":["...","...","..."],
${P ? `  "bab":[{"judul":"paling banyak 4 kata","kalimat":["...","...","..."]}],
  "peta":{"pertanyaan":"pertanyaan utama penonton","petunjuk":{"apa":"benda atau ucapan yang ditanam","ditanam":"bab 1","dibayar":"bab terakhir"},"bab":[{"no":1,"jawab":"pertanyaan yang dijawab","buka":"pertanyaan baru yang dibuka"}]},` : `  "isi":["...","...","...","..."],`}
  "akhir":[{"jenis":"${namaAkhir(v.akhirUrut[0]).toLowerCase()}","teks":"...","sindiran":"..."},{"jenis":"...","teks":"...","sindiran":"..."},{"jenis":"...","teks":"...","sindiran":"..."},{"jenis":"...","teks":"...","sindiran":"..."},{"jenis":"...","teks":"...","sindiran":"..."}]}
]}
\`\`\`${n > 1 ? `\nTulis lengkap ke-${n} ceritanya, "no" sesuai nomor premis.` : ''}`;
}
/* susun kalimat = pembuka terpilih + isi + akhir terpilih. Isi disimpan apa adanya, jadi pilihan bisa diganti kapan saja */
const bersihSama = (t, l) => l.some(x => { const a = kecil(x).replace(/[^a-z0-9 ]/g, ''), b = kecil(t).replace(/[^a-z0-9 ]/g, ''); return a === b || (nk(t) > 3 && serupa(t, x) > .85); });
export function rapiCeritaPilihan(c, i) {
  const lar = v => (Array.isArray(v) ? v : s(v).split(/\n+/)).map(x => s(typeof x === 'object' ? x?.teks || x?.kalimat : x).replace(/^\d+[.)]\s*/, '')).filter(Boolean);
  const o = { no: +c.no || i + 1, judul: s(c.judul) || 'Tanpa judul', bentuk: NAMA_BENTUK[kenaliBentuk(c.bentuk)]?.toLowerCase() || s(c.bentuk), genre: kenaliGenre(c.genre) || s(c.genre), tokoh_utama: s(c.tokoh_utama || c.tokoh), ingin: s(c.ingin), uang: s(c.uang), jenis_taruhan: kenaliTaruhan(c.jenis_taruhan), taruhan: s(c.taruhan), tokoh_lain: rapiOrang(c.tokoh_lain), tempat_utama: s(c.tempat_utama || c.tempat), pembuka: lar(c.pembuka || []).slice(0, 5), akhirPilihan: rapiAkhir(c.akhir), pilihBuka: 0, pilihAkhir: -1 };
  if (Array.isArray(c.bab) && c.bab.length) { o.badanBab = c.bab.map((b, k) => ({ judul: s(b.judul) || `Bab ${k + 1}`, kalimat: lar(b.kalimat || b.isi || []) })); const p = o.badanBab[0].kalimat, z = o.badanBab[o.badanBab.length - 1].kalimat; if (p.length > 1 && bersihSama(p[0], o.pembuka)) p.shift(); if (z.length > 1 && bersihSama(z[z.length - 1], o.akhirPilihan.map(a => a.teks))) z.pop(); if (c.peta && typeof c.peta === 'object') o.peta = { pertanyaan: s(c.peta.pertanyaan || c.peta.pertanyaan_utama), petunjuk: { apa: s(c.peta.petunjuk?.apa || (typeof c.peta.petunjuk === 'string' ? c.peta.petunjuk : '')), ditanam: s(c.peta.petunjuk?.ditanam), dibayar: s(c.peta.petunjuk?.dibayar) }, bab: (Array.isArray(c.peta.bab) ? c.peta.bab : []).map((b, k) => ({ no: +b.no || k + 1, jawab: s(b.jawab), buka: s(b.buka) })) }; }
  else { o.badan = lar(c.isi || c.kalimat || c.badan || []); if (o.badan.length > 2 && bersihSama(o.badan[0], o.pembuka)) o.badan.shift(); if (o.badan.length > 2 && bersihSama(o.badan[o.badan.length - 1], o.akhirPilihan.map(a => a.teks))) o.badan.pop(); }
  return pasang(o);
}
export const rapiAkhir = v => (Array.isArray(v) ? v : []).map(a => typeof a === 'string' ? { jenis: '', teks: s(a) } : { jenis: kenaliAkhir(a?.jenis), teks: s(a?.teks || a?.kalimat || a?.akhir), ...(s(a?.sindiran || a?.penutup) ? { sindiran: s(a.sindiran || a.penutup) } : {}) }).filter(a => a.teks).slice(0, 8);
export const punyaPilihan = c => !!(c?.akhirPilihan?.length);
export const siapPaket = c => !punyaPilihan(c) || c.pilihAkhir >= 0;
export function pasang(c) {
  if (!punyaPilihan(c)) return c; const a = c.akhirPilihan[c.pilihAkhir], b = c.pembuka?.[c.pilihBuka]; c.akhir = a?.teks || ''; c.jenis_akhir = a?.jenis || ''; c.sindiran = a?.sindiran || ''; const ekor = a ? [a.teks, ...(a.sindiran ? [a.sindiran] : [])] : [];
  if (c.badanBab) { c.bab = c.badanBab.map(x => ({ judul: x.judul, kalimat: x.kalimat.slice() })); if (b) c.bab[0].kalimat.unshift(b); c.bab[c.bab.length - 1].kalimat.push(...ekor); } else { c.kalimat = [...(b ? [b] : []), ...c.badan, ...ekor]; } return c;
}
/* ganti satu kalimat (nomor pada susunan yang tampil) sampai ke sumbernya */
export function gantiKalimatPilihan(c, no, teks) {
  if (!punyaPilihan(c)) return false; const b = c.pembuka?.[c.pilihBuka] ? 1 : 0; let i = no - 1; if (b && i === 0) { c.pembuka[c.pilihBuka] = teks; pasang(c); return true; } i -= b;
  const L = c.badanBab ? c.badanBab.map(x => x.kalimat) : [c.badan]; for (const k of L) { if (i < k.length) { k[i] = teks; pasang(c); return true; } i -= k.length; } if (i === 0 && c.pilihAkhir >= 0) { c.akhirPilihan[c.pilihAkhir].teks = teks; pasang(c); return true; } if (i === 1 && c.pilihAkhir >= 0 && c.sindiran) { c.akhirPilihan[c.pilihAkhir].sindiran = teks; pasang(c); return true; } return false;
}

/* ---------- 3. uji tebak akhir ---------- */
/* bagian yang boleh dilihat penguji: tanpa dua kalimat terakhir, atau tanpa bab terakhir */
export function bagianUji(c) { const k = kalimatRata(c); if (c.bab?.length > 1) { const z = c.bab.length; return { lihat: k.filter(x => x.bab < z), sembunyi: k.filter(x => x.bab === z) }; } return (n => ({ lihat: k.slice(0, -n), sembunyi: k.slice(-n) }))(c.sindiran ? 3 : 2); }
export function promptTebak(daftar, format = 'shorts') { // daftar: [{ no, cerita }]
  const P = format === 'panjang'; return `Kamu penonton biasa berumur 23 tahun yang sering menonton video lucu di HP. Di bawah ini ada ${daftar.length > 1 ? daftar.length + ' cerita' : 'satu cerita'}. Akhirnya SENGAJA DISEMBUNYIKAN, jadi jangan heran bila ceritanya terputus${P ? ' sebelum bab terakhir' : ''}. Jangan memuji dan jangan memperbaiki ceritanya.

${daftar.map(({ no, cerita }) => { const b = bagianUji(cerita); return `CERITA ${no}: ${cerita.judul}\n${b.lihat.map((x, i) => `${P && (i === 0 || b.lihat[i - 1].bab !== x.bab) ? `Bab ${x.bab}\n` : ''}${i + 1}. ${x.teks}`).join('\n')}\n(akhirnya disembunyikan)`; }).join('\n\n')}

UNTUK TIAP CERITA, JAWAB JUJUR:
1. Tiga tebakanmu tentang akhirnya, masing-masing satu kalimat yang jelas: siapa, melakukan atau mengatakan apa, hasilnya apa. Tebakan pertama adalah yang paling kamu yakini. Jangan menulis "sesuatu yang mengejutkan terjadi".
2. Nomor kalimat yang membuatmu berpikir "maksudnya gimana?". Kosongkan bila tidak ada.
3. Nomor kalimat tempat kamu ingin menggeser ke video lain. Kosongkan bila tidak ada.

JAWABAN dalam satu blok kode json, tanpa tulisan lain:
\`\`\`json
{"format":"tebak-kos","uji":[${daftar.map(d => `{"no":${d.no},"tebakan":["tebakan paling yakin","tebakan kedua","tebakan ketiga"],"bingung":[],"geser":[]}`).join(',')}]}
\`\`\``;
}
/* saran saja: seberapa mirip tebakan pertama dengan akhir asli */
export const miripTebakan = (c, uji) => Math.max(serupa(uji?.tebakan?.[0] || '', c.akhir || bagianUji(c).sembunyi.map(x => x.teks).join(' ')), 0);
/* satu prompt untuk akhir baru dan/atau kalimat yang membingungkan, supaya tidak dua kali salin tempel */
export function promptPerbaikanUji({ cerita, no = 1, akhirBaru = false, nomor = [], tebakan = [], format = 'shorts', catatan = [], kitab }) {
  const k = kalimatRata(cerita), v = kitab ? saranVariasi(catatan, kitab) : { akhirPenuh: [] }; return `Perbaiki cerita pendek ini HANYA di bagian yang diminta. Kalimat lain jangan diubah.

JUDUL: ${cerita.judul}
${k.map((x, i) => `${nomor.includes(i + 1) ? '>>> ' : '    '}${i + 1}. ${x.teks}`).join('\n')}

YANG DIMINTA:
${nomor.length ? `- Tulis ulang kalimat bertanda >>> (nomor ${nomor.join(', ')}) supaya langsung dimengerti saat didengar sekali. Tetap disebabkan kalimat sebelumnya dan tetap menyebabkan kalimat sesudahnya. Sebut jelas siapa melakukan apa dengan benda apa. Paling banyak 16 kata. Jangan menambah tokoh, tempat, atau informasi baru.\n` : ''}${akhirBaru ? `- Akhir yang sekarang TERTEBAK. Penguji menebak: ${tebakan.filter(Boolean).map(t => `"${kutip(t)}"`).join('; ')}. Tulis 5 AKHIR BARU yang bukan salah satu tebakan itu, masing-masing dengan sindiran Pak RT, kelimanya berbeda jenis:
${daftarAkhir()}${v.akhirPenuh?.length ? `\n  Lewati jenis ${v.akhirPenuh.map(x => namaAkhir(x).toLowerCase()).join(' dan ')}, sudah terlalu sering.` : ''}
${ATURAN_AKHIR}\n` : ''}
JAWABAN dalam satu blok kode json, tanpa tulisan lain:
\`\`\`json
{"format":"perbaikan-kos","no":${no}${nomor.length ? `,"kalimat":[${nomor.map(n => `{"no":${n},"teks":"..."}`).join(',')}]` : ''}${akhirBaru ? `,"akhir":[{"jenis":"...","teks":"...","sindiran":"..."},{"jenis":"...","teks":"...","sindiran":"..."},{"jenis":"...","teks":"...","sindiran":"..."},{"jenis":"...","teks":"...","sindiran":"..."},{"jenis":"...","teks":"...","sindiran":"..."}]` : ''}}
\`\`\``;
}

/* ---------- pemeriksa tambahan ---------- */
/* janji kanal: paling sedikit satu warga kos, dan taruhannya jelas */
export function periksaNiche(c, kitab, { belumAkhir = false } = {}) {
  const out = [], k = kalimatRata(c); if (!k.length) return out; const teks = [c.tokoh_utama, ...k.map(x => x.teks), ...(belumAkhir ? c.akhirPilihan.map(a => a.teks) : [])].join(' '); if (kitab && !namaDisebut(teks, kitab).length) out.push({ berat: 2, pesan: 'Belum ada warga kos di cerita ini. Paling sedikit satu, supaya tetap terasa kanalnya.' });
  if (punyaPilihan(c) && !c.jenis_taruhan && !c.uang) out.push({ berat: 1, pesan: 'Belum jelas apa yang bisa hilang: uang, muka, atau hati.' }); if (punyaPilihan(c) && !belumAkhir && !c.sindiran) out.push({ berat: 1, pesan: 'Akhir ini belum punya sindiran penutup Pak RT. AI akan menuliskannya di paket adegan.' }); return out;
}
export function periksaPeta(c) { const p = c.peta, out = []; if (!c.bab?.length || !punyaPilihan(c)) return out; if (!p?.pertanyaan) out.push({ berat: 1, pesan: 'Peta penasaran belum ada pertanyaan utamanya.' }); else { if (!p.petunjuk?.apa) out.push({ berat: 1, pesan: 'Belum ada petunjuk yang ditanam di awal dan dibayar di akhir.' }); const t = p.bab.filter(b => b.jawab && b.buka).length; if (t < c.bab.length - 1) out.push({ berat: 1, pesan: 'Tidak semua bab menjawab satu pertanyaan dan membuka yang baru.' }); } return out; }
