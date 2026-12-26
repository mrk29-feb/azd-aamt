/* Studio Kos 3D · alur cerita: adu premis, adu pembuka dan akhir, uji tebak, penjaga variasi, dan belajar dari hasil.
   Tiga tempelan untuk jalur biasa: 1) 15 premis  2) cerita + 3 pembuka + 5 akhir  3) paket adegan. Uji tebak menambah satu tempelan bila dipakai. */
import { BENTUK, NAMA_BENTUK, kenaliBentuk, AKHIR, namaAkhir, kenaliAkhir, GENRE, namaGenre, kenaliGenre, TARUHAN, namaTaruhan, kenaliTaruhan } from './ramu.js?v=25';
import { F3, KANAL, ATURAN_HOOK, aturanAkhir, aturanCerita, aturanLayar, kalimatRata, daftarTokoh, namaLokasi, namaDisebut, bahanAcak, serupa, naskahUtuh } from './naskah.js?v=25';
import { contohKuat, contohPanjang, pilihTeladan } from './teladan.js?v=25';
import { RIWAYAT_CLAUDE } from './riwayat3d.js?v=25';
import { bacaPenutup, kalimatDari, ATURAN_PENUTUP } from './penutup.js?v=25';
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
/* semua video buatan Claude selalu disebut, ditambah 25 cerita terakhir Bapak. Satu baris satu cerita */
const pernah = r => { const b = x => `- ${x.judul}: ${x.kebiasaan || (x.ingin ? 'ingin ' + s(x.ingin).replace(/^ingin /i, '') : 'cerita lain')}${x.ulangan ? `. Yang terulang: ${s(x.ulangan).replace(/\.+(["”]?)$/, '$1')}` : ''}${x.akhir ? `. Akhirnya: ${s(x.akhir).slice(0, 140)}` : ''}`; return [...r.filter(x => x.claude), ...r.filter(x => !x.claude).slice(-25)].map(b).join('\n'); };
const lama = F => `${F.dur[0]} sampai ${F.dur[1]} detik`;
/* orang di luar warga kos: { nama, siapa, tampilan }, paling banyak tiga, menjadi tamu_1 sampai tamu_3 di paket */
export const rapiOrang = v => (Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v) : []).map(x => typeof x === 'string' ? { nama: s(x), siapa: '', tampilan: '' } : { nama: s(x?.nama), siapa: s(x?.siapa || x?.peran), tampilan: s(x?.tampilan || x?.ciri) }).filter(x => x.nama || x.siapa).slice(0, 5);
/* hal kecil yang terus muncul: { apa, akhir } */
export const rapiUlangan = v => { const o = v && typeof v === 'object' ? { apa: s(v.apa || v.teks), akhir: s(v.akhir || v.arti_akhir || v.arti) } : { apa: s(v), akhir: '' }; return o.apa && !/^\.*$/.test(o.apa) ? { apa: o.apa.slice(0, 120), akhir: /^\.*$/.test(o.akhir) ? '' : o.akhir.slice(0, 200) } : null; };
const daftarTaruhan = () => Object.values(TARUHAN).map(([n, k]) => `${n.toUpperCase()} (${k})`).join(', ');

/* ---------- 1. adu premis ---------- */
export function promptPremis({ format = 'shorts', kitab, riwayat = RIWAYAT_CLAUDE, catatan = [], ide = '', genre = '', bentuk = '', ajar = null, layar = '' }) {
  const P = format === 'panjang', F = F3[format], v = saranVariasi(catatan, kitab), nm = id => kitab.tokoh[id]?.nama || id, u = v.bentukUrut, g = v.genreUrut, T = pilihTeladan(4);
  return `Kamu kepala penulis kanal YouTube animasi. Ajukan 15 IDE untuk ${P ? 'video panjang 4 sampai 8 menit' : `Shorts ${lama(F)}`}. Belum cerita, hanya idenya. Pemilik kanal memilih yang paling "ini aku banget".

${KANAL}

CARA MENCARI IDE (urutannya jangan dibalik)
1. Mulai dari KEBIASAAN yang hampir semua orang pernah lakukan sendiri, sering tanpa sadar. Jangan mulai dari tokoh, dari masalah, atau dari topik. "Orang suka menunda" itu topik. "Berjanji mulai olahraga hari Senin" itu kebiasaan.
2. Ambil SATU HAL KECIL yang terulang di kebiasaan itu: satu ucapan, satu benda, atau satu perbuatan.
3. Cari BALIKANNYA: di akhir, hal kecil yang sama muncul lagi, tetapi artinya lain. Diucapkan orang lain, kena ke dirinya sendiri, atau ternyata selama ini maksudnya bukan itu.
4. Baru pilih siapa yang mengalaminya dan di mana.
Bila langkah 3 tidak ketemu, buang idenya dan cari kebiasaan lain.

${T.length} VIDEO YANG SUDAH BERHASIL (tiru cara berpikirnya, idenya jangan dipakai lagi)
${T.map(c => `- "${c.judul}". Kebiasaan: ${c.kebiasaan}. Yang terulang: ${c.ulangan}. Balikannya: ${c.arti}. Kalimat pertama: ${c.paragraf[0].startsWith('"') ? c.paragraf[0] : `"${c.paragraf[0]}"`}`).join('\n')}
Yang ditolak karena RUMIT: "Jam berhenti di malam tahun baru karena semua warga punya janji yang belum lunas." Aturannya harus dihafal.
Yang ditolak karena DATAR: "Warga kos heran karena Bu Tagih tiba-tiba baik." Tidak ada kebiasaan yang kita kenali, tidak ada yang terulang, tidak ada yang berbalik.

IDE YANG LOLOS
- Orang yang membacanya langsung bilang "ini aku banget", tanpa diterangkan apa pun dulu.
- Tokohnya bisa kehilangan salah satu: ${daftarTaruhan()}.${P ? '\n- Cukup untuk 4 sampai 5 babak hidup. Tiap babak punya kejadian lucunya sendiri, dan hal yang terulang itu muncul di tiap babak.' : '\n- Selesai dalam 110 sampai 130 kata.'}
- Paling sedikit satu warga kos terlibat. Orang lain (ibu, dosen, bos, teman kuliah, siapa saja) boleh ikut, bahkan boleh menjadi tokoh utamanya.
- Tempatnya bebas. Paling banyak 5 dari 15 ide terjadi di kos.
- Tanpa aturan main, rencana berlapis, nasihat, saran kesehatan, saran keuangan, merek asli, atau hinaan. Paling banyak satu ide memakai hantu, dan masalahnya tetap masalah sehari-hari.

${ATURAN_HOOK}

BENTUK CERITA (hanya bantuan, ceritanya tetap sederhana)
${Object.values(BENTUK).map(b => '- ' + b).join('\n')}
${bentuk ? `Semua ide berbentuk ${NAMA_BENTUK[bentuk].toUpperCase()}.` : `Sekitar sepertiga berbentuk hal yang terus terulang. Sisanya bebas, perbanyak: ${u.filter(b => b !== 'ulang').slice(0, 3).map(b => NAMA_BENTUK[b].toLowerCase()).join(', ')}.`}

GENRE (hanya rasa. Kejadiannya tetap kejadian sehari-hari)
${daftarGenre(genre)}
${genre ? `Semua ide bergenre ${namaGenre(genre).toUpperCase()}.` : `Paling sedikit setengahnya komedi hangat atau komedi. Genre lain hanya bila cocok dengan sendirinya, coba: ${g.filter(x => !['hangat', 'komedi'].includes(x)).slice(0, 3).map(x => namaGenre(x).toLowerCase()).join(', ')}.`}

WARGA KOS
${daftarTokoh(kitab)}
Pak RT hanya pencerita.${v.tokohPenuh.length ? ` JANGAN memakai ${v.tokohPenuh.join(' atau ')} sebagai tokoh utama, sudah terlalu sering.` : ''}${v.tokohJarang.length ? ` Yang jarang tampil dan perlu dapat giliran: ${v.tokohJarang.join(', ')}.` : ''}
${aturanLayar(layar)}
${s(ide) ? `IDE DARI PEMILIK KANAL (semua ide berangkat dari sini. Cari kebiasaan yang berbeda-beda di dalamnya):\n${s(ide)}` : `PEMANCING KEBIASAAN (boleh dipakai, dicampur, atau diganti yang lebih dekat dengan hidup orang): ${bahanAcak(14).join('; ')}.`}
${riwayat.length ? `\nSUDAH PERNAH DIBUAT. Jangan mengulang kebiasaannya, hal yang terulang, atau akhirnya, walaupun tokoh dan tempatnya diganti:\n${pernah(riwayat)}\n` : ''}${ajar ? `\nPELAJARAN DARI ${ajar.n} VIDEO KANAL INI (ambil polanya, jangan tiru plotnya)
Paling berhasil:
${ajar.baik.map(e => barisPelajaran(e, format, nm)).join('\n')}
Paling lemah:
${ajar.lemah.map(e => barisPelajaran(e, format, nm)).join('\n')}\n` : ''}
SEBELUM MENJAWAB: tulis 30 ide di kepalamu. Buang yang harus diterangkan dulu, buang yang pernah kamu lihat di video lain, buang yang balikannya bisa ditebak dari kalimat pertama, buang yang mirip satu sama lain atau mirip daftar "sudah pernah dibuat". Sisakan 15.

JAWABAN dalam SATU blok kode json, tanpa tulisan lain:
\`\`\`json
{"format":"premis-kos","jenis_video":"${format}","premis":[
 {"no":1,"kebiasaan":"yang semua orang pernah lakukan, paling banyak 10 kata","ulangan":"hal kecil yang terulang, dalam kutipan bila berupa ucapan","balik":"artinya di akhir, satu kalimat pendek","hook":"kalimat pertama videonya, paling banyak 8 kata","tokoh":"tokoh utama","ingin":"paling banyak 6 kata","masalah":"apa yang terjadi, satu kalimat pendek","jenis_taruhan":"uang, muka, atau hati","taruhan":"apa persisnya yang bisa hilang","tempat":"di mana","orang_lain":"siapa saja selain tokoh utama","bentuk":"${NAMA_BENTUK[bentuk || u[0]].toLowerCase()}","genre":"${namaGenre(genre || g[0]).toLowerCase()}"}
]}
\`\`\``;
}
export const barisPremis = p => `${p.hook ? `"${p.hook}" ` : ''}${p.tokoh} ingin ${s(p.ingin).replace(/^ingin /i, '')}${p.uang && !kecil(p.ingin + ' ' + p.masalah).includes(kecil(p.uang)) ? ` (${p.uang})` : ''}. ${s(p.masalah).replace(/^./, x => x.toUpperCase())}`;
export function rapiPremis(p, i) { return { no: +p.no || i + 1, ...(s(p.kebiasaan) ? { kebiasaan: s(p.kebiasaan) } : {}), ...(s(p.balik || p.balikan) ? { balik: s(p.balik || p.balikan) } : {}), hook: s(p.hook || p.kalimat_pertama).replace(/^["“]|["”]$/g, ''), tokoh: s(p.tokoh || p.tokoh_utama), ingin: s(p.ingin || p.keinginan), uang: s(p.uang || p.jumlah), masalah: s(p.masalah || p.premis), ...(rapiUlangan(p.ulangan) ? { ulangan: rapiUlangan(p.ulangan).apa } : {}), jenis_taruhan: kenaliTaruhan(p.jenis_taruhan), taruhan: s(p.taruhan || p.rugi), tempat: s(p.tempat), orang_lain: s([].concat(p.orang_lain || []).join(', ')), penasaran: s(p.penasaran || p.pertanyaan), bentuk: kenaliBentuk(p.bentuk), genre: kenaliGenre(p.genre) || s(p.genre) }; }

/* ---------- 2. cerita + 3 pembuka + 5 akhir ---------- */
export function promptCeritaPilihan({ premis = [], cerita = null, format = 'shorts', kitab, catatan = [], layar = '' }) {
  const F = F3[format], P = format === 'panjang', v = saranVariasi(catatan, kitab), n = cerita ? 1 : premis.length, isiKata = [Math.round(F.kataNaskah[0] * .64), Math.round(F.kataNaskah[1] * .64)];
  const asal = cerita ? `CERITA DARI PEMILIK KANAL (pertahankan tokoh, keinginan, dan jalan ceritanya. Rapikan supaya mengikuti aturan)\nJUDUL: ${cerita.judul}\n${kalimatRata(cerita).map((x, i) => `${i + 1}. ${x.teks}`).join('\n')}` : `IDE PILIHAN PEMILIK KANAL\n${premis.map((p, i) => `${i + 1}. ${p.kebiasaan ? `Kebiasaannya: ${p.kebiasaan}. ` : ''}${barisPremis(p)} | taruhan: ${[namaTaruhan(p.jenis_taruhan).toLowerCase(), p.taruhan || p.uang].filter(Boolean).join(', ') || 'tentukan sendiri'}${p.tempat ? ` | tempat: ${p.tempat}` : ''}${p.orang_lain ? ` | orang lain: ${p.orang_lain}` : ''}${p.ulangan ? ` | yang terulang: ${p.ulangan}` : ''}${p.balik ? ` | balikannya: ${p.balik}` : ''} | bentuk: ${NAMA_BENTUK[p.bentuk] || p.bentuk || 'bebas'} | genre: ${namaGenre(p.genre) || 'bebas'}`).join('\n')}`;
  const bk = premis.length ? [...new Set(premis.map(p => p.bentuk).filter(Boolean))] : [], gn = premis.length ? [...new Set(premis.map(p => p.genre).filter(g => GENRE[g]))] : [];
  return `Kamu penulis cerita pendek untuk kanal YouTube animasi. ${cerita ? 'Rapikan cerita di bawah ini' : `Tulis ${n === 1 ? 'ide di bawah ini menjadi SATU CERITA' : `${n} ide di bawah ini menjadi ${n} CERITA`}`} untuk ${P ? 'video panjang 4 sampai 8 menit' : `Shorts ${lama(F)}`}. Tulis UTUH, kata per kata seperti yang akan dibacakan Pak RT dari awal sampai habis, bukan ringkasan. Belum adegan.

${KANAL}

${asal}
${bk.length ? `\nBENTUK\n${bk.map(b => '- ' + (BENTUK[b] || b)).join('\n')}\n` : ''}${gn.length ? `\nGENRE\n${gn.map(g => `- ${GENRE[g].nama}: ${GENRE[g].cerita}`).join('\n')}\n` : ''}
${aturanCerita(F, P)}

${P ? contohPanjang() : contohKuat(3)}
(Tiru cara kerjanya. Dilarang memakai lagi plot, hal yang terulang, atau akhirnya.)
${aturanLayar(layar)}
${P ? `SUSUNAN VIDEO PANJANG
- ${F.bab[0]} sampai ${F.bab[1]} bab, tiap bab ${F.kataBab[0]} sampai ${F.kataBab[1]} kata. Seluruhnya ${F.kataCerita[0]} sampai ${F.kataCerita[1]} kata, yaitu 4 sampai 8 menit. Isi ceritanya yang menentukan, jangan mengulur.
- Satu tokoh dan satu keinginan dari awal sampai akhir. Tiap bab satu babak hidup atau satu keadaan yang berbeda, bukan cerita-cerita yang ditempel.
- TIAP BAB: buka langsung dengan keadaannya yang baru, 2 atau 3 kejadian nyata yang lucu dengan detail yang tepat, lalu hal yang terulang itu muncul, dan ditutup satu kejadian yang membuat orang ingin tahu bab berikutnya.
- MENJELANG AKHIR hal yang terulang itu berhenti, atau tidak datang seperti biasanya, dan tokohnya mulai merasa kehilangan. Perlihatkan lewat perbuatan kecil, jangan diterangkan.
- BAB TERAKHIR lebih pelan. Di "bab" ia berhenti tepat sebelum hal yang terulang itu muncul untuk terakhir kali. Adegan terakhirnya ditulis di "akhir".
- Di "kalimat", satu isi = satu gambar: satu kalimat, atau dua sampai tiga kalimat sangat pendek yang diucapkan satu napas. Paling banyak 16 kata per isi, ${F.kalimatBab[0]} sampai ${F.kalimatBab[1]} isi per bab.
- Paling sedikit satu bab tetap lucu bila ditonton sendirian sebagai Shorts.` : `SUSUNAN DAN PANJANG
- Seluruh naskah (pembuka + isi + satu akhir + penutupnya) ${F.kataNaskah[0]} sampai ${F.kataNaskah[1]} kata. Hitung sebelum menjawab.
- "isi" ${isiKata[0]} sampai ${isiKata[1]} kata, dibagi menjadi 9 sampai 14 paragraf. Satu paragraf 1 sampai 3 kalimat sangat pendek, sama seperti di contoh.
- Paragraf 1 dan 2 memperlihatkan kebiasaannya. Lalu kebiasaan itu terulang, tiap kali sedikit lebih parah.
- Sebelum detik ${F.balik}, yaitu paling lambat di kata ke-${Math.round(F.balik * 2.2)}, terjadi satu hal yang membuat keadaannya berbalik. Salin kalimat itu persis ke "balik".
- Sesudahnya 2 sampai 4 paragraf menuju akhir. "isi" berhenti tepat SEBELUM kejutan terakhir, karena kejutan itu ditulis di "akhir".`}

TIGA PEMBUKA UNTUK TIAP CERITA
Masing-masing mengikuti aturan KALIMAT PERTAMA, dan ketiganya berbeda cara: (1) kalimat polos tentang kebiasaannya yang segera dibantah kalimat berikutnya, (2) keganjilan atau akibatnya dulu, sebabnya belakangan, (3) ucapan yang semua orang pernah dengar, dalam tanda kutip. Ketiganya nyambung ke kalimat pertama ${P ? 'bab 1' : '"isi"'}.

LIMA AKHIR UNTUK TIAP CERITA
${aturanAkhir(P)}
- Kelimanya BERBEDA JENIS, semuanya cocok dengan ${P ? 'bab-bab' : '"isi"'} yang sama tanpa mengubah satu kalimat pun, di kelimanya hal yang terulang itu muncul sekali lagi, dan masing-masing punya "penutup" sendiri:
${daftarAkhir()}${v.akhirPenuh.length ? `\n- Jenis ${v.akhirPenuh.map(x => namaAkhir(x).toLowerCase()).join(' dan ')} sudah terlalu sering dipakai kanal ini. Lewati.` : ''}

WARGA KOS (paling sedikit satu harus ikut)
${daftarTokoh(kitab)}
Orang lain dijelaskan di "tokoh_lain" supaya bisa digambar. "tampilan" menyebut berurutan: laki-laki atau perempuan, umur, rambut atau penutup kepala, baju dan warnanya, satu ciri yang mudah dikenali.
TEMPAT: bebas. Yang sudah ada di studio: ${namaLokasi(kitab)}. Tempat lain dirakit studio.

SEBELUM MENJAWAB, baca tiap cerita sebagai orang yang sedang menggeser video. Tulis ulang bila ada jawaban "tidak" (jangan tunjukkan ujinya):
- Apakah kalimat pertama membuatmu berhenti?
- Bisakah anak SMP menceritakan ulang setelah mendengar sekali?
- Apakah penonton biasa akan bilang "ini aku banget" paling lambat di ${P ? 'bab 1' : 'paragraf ketiga'}?
- Apakah tidak ada satu pun bagian yang harus diterangkan dulu?
- Apakah hal yang terulang memakai kata yang hampir sama setiap kali, dan artinya berubah di akhir?
- Apakah akhirnya belum tertebak dari tengah cerita?${P ? '' : `\n- Apakah seluruhnya ${F.kataNaskah[0]} sampai ${F.kataNaskah[1]} kata, dan berbalik sebelum detik ${F.balik}?`}
- Apakah tiap "penutup" punya pertanyaan memakai "kamu" atau "-mu", kata "Like dan subscribe", dan lelucon dari cerita ini?

JAWABAN dalam SATU blok kode json, tanpa tulisan lain. ${P ? 'Pembuka TIDAK ditulis lagi di bab 1. Akhir dan penutup TIDAK ditulis di bab terakhir.' : '"isi" TIDAK memuat pembuka, akhir, atau penutup.'}
\`\`\`json
{"format":"cerita-pilihan","jenis_video":"${format}","cerita":[
 {"no":1,"judul":"paling banyak 5 kata","kebiasaan":"yang semua orang pernah lakukan","bentuk":"...","genre":"...","tokoh_utama":"nama","ingin":"paling banyak 6 kata","jenis_taruhan":"uang, muka, atau hati","taruhan":"apa persisnya yang bisa hilang","tempat_utama":"...",
  "ulangan":{"apa":"ucapan atau kebiasaan yang terulang, dengan kata yang dipakai di cerita","akhir":"artinya di akhir, paling banyak 8 kata"},
  "tokoh_lain":[{"nama":"Gilang","siapa":"teman sekelompok","tampilan":"laki-laki muda, rambut keriting, jaket hijau, ransel"}],
  "pembuka":["...","...","..."],
${P ? `  "bab":[{"judul":"paling banyak 4 kata","kalimat":["...","...","..."]}],
  "peta":{"pertanyaan":"pertanyaan utama penonton","bab":[{"no":1,"buka":"yang ingin diketahui penonton sesudah bab ini"}]},` : `  "isi":["...","...","...","...","...","...","...","...","..."],
  "balik":"satu kalimat dari isi tempat ceritanya berbalik, disalin persis",`}
  "akhir":[{"jenis":"${namaAkhir(v.akhirUrut[0]).toLowerCase()}","teks":"...","penutup":"..."},{"jenis":"...","teks":"...","penutup":"..."},{"jenis":"...","teks":"...","penutup":"..."},{"jenis":"...","teks":"...","penutup":"..."},{"jenis":"...","teks":"...","penutup":"..."}]}
]}
\`\`\`${n > 1 ? `\nTulis lengkap ke-${n} ceritanya, "no" sesuai nomor premis.` : ''}`;
}
/* susun kalimat = pembuka terpilih + isi + akhir terpilih. Isi disimpan apa adanya, jadi pilihan bisa diganti kapan saja */
const bersihSama = (t, l) => l.some(x => { const a = kecil(x).replace(/[^a-z0-9 ]/g, ''), b = kecil(t).replace(/[^a-z0-9 ]/g, ''); return a === b || (nk(t) > 3 && serupa(t, x) > .85); });
export function rapiCeritaPilihan(c, i) {
  const lar = v => (Array.isArray(v) ? v : s(v).split(/\n+/)).map(x => s(typeof x === 'object' ? x?.teks || x?.kalimat : x).replace(/^\d+[.)]\s*/, '')).filter(Boolean);
  const o = { versi: 24, kebiasaan: s(c.kebiasaan), balik: s(c.balik), ...(rapiUlangan(c.ulangan) ? { ulangan: rapiUlangan(c.ulangan) } : {}), no: +c.no || i + 1, judul: s(c.judul) || 'Tanpa judul', bentuk: NAMA_BENTUK[kenaliBentuk(c.bentuk)]?.toLowerCase() || s(c.bentuk), genre: kenaliGenre(c.genre) || s(c.genre), tokoh_utama: s(c.tokoh_utama || c.tokoh), ingin: s(c.ingin), uang: s(c.uang), jenis_taruhan: kenaliTaruhan(c.jenis_taruhan), taruhan: s(c.taruhan), tokoh_lain: rapiOrang(c.tokoh_lain), tempat_utama: s(c.tempat_utama || c.tempat), pembuka: lar(c.pembuka || []).slice(0, 5), akhirPilihan: rapiAkhir(c.akhir, c.penutup), pilihBuka: 0, pilihAkhir: -1 };
  if (Array.isArray(c.bab) && c.bab.length) { o.badanBab = c.bab.map((b, k) => ({ judul: s(b.judul) || `Bab ${k + 1}`, kalimat: lar(b.kalimat || b.isi || []) })); const p = o.badanBab[0].kalimat, z = o.badanBab[o.badanBab.length - 1].kalimat; if (p.length > 1 && bersihSama(p[0], o.pembuka)) p.shift(); if (z.length > 1 && bersihSama(z[z.length - 1], o.akhirPilihan.map(a => a.teks))) z.pop(); if (c.peta && typeof c.peta === 'object') o.peta = { pertanyaan: s(c.peta.pertanyaan || c.peta.pertanyaan_utama), petunjuk: { apa: s(c.peta.petunjuk?.apa || (typeof c.peta.petunjuk === 'string' ? c.peta.petunjuk : '')), ditanam: s(c.peta.petunjuk?.ditanam), dibayar: s(c.peta.petunjuk?.dibayar) }, bab: (Array.isArray(c.peta.bab) ? c.peta.bab : []).map((b, k) => ({ no: +b.no || k + 1, jawab: s(b.jawab), buka: s(b.buka) })) }; }
  else { o.badan = lar(c.isi || c.kalimat || c.badan || []); if (o.badan.length > 2 && bersihSama(o.badan[0], o.pembuka)) o.badan.shift(); if (o.badan.length > 2 && bersihSama(o.badan[o.badan.length - 1], o.akhirPilihan.map(a => a.teks))) o.badan.pop(); }
  const z = o.badanBab ? o.badanBab[o.badanBab.length - 1].kalimat : o.badan; if (z.length > 2 && /subscribe/i.test(z[z.length - 1])) { const x = z.pop(); o.akhirPilihan.forEach(a => { if (!a.penutup) a.penutup = x; }); } /* AI kadang menulis penutupnya di isi */
  return pasang(o);
}
const satuTeks = v => (Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v) : [v]).map(s).filter(Boolean).join(' ');
export const rapiAkhir = (v, bersama = '') => (Array.isArray(v) ? v : []).map(a => { if (typeof a === 'string') a = { teks: a }; let teks = satuTeks(a?.teks || a?.kalimat || a?.akhir), penutup = satuTeks(a?.penutup) || satuTeks(bersama); const sd = s(a?.sindiran); if (!penutup && /subscribe/i.test(teks)) { const k = kalimatDari(teks), p = bacaPenutup(k); if (p.mulai > 0) { penutup = k.slice(p.mulai).join(' '); teks = k.slice(0, p.mulai).join(' '); } } return { jenis: kenaliAkhir(a?.jenis), teks, ...(sd ? { sindiran: sd } : {}), ...(penutup ? { penutup } : {}) }; }).filter(a => a.teks).slice(0, 8);
export const punyaPilihan = c => !!(c?.akhirPilihan?.length);
export const siapPaket = c => !punyaPilihan(c) || c.pilihAkhir >= 0;
/* akhir video panjang boleh satu adegan utuh: tiap kalimatnya menjadi satu nomor. Akhir Shorts tetap satu */
export const potongAkhir = (c, a) => c.badanBab && nk(a.teks) > 16 ? (s(a.teks).match(/(?:[^.!?"“”]|["“][^"”]*["”])+(?:[.!?]+|$)/g) || [a.teks]).map(s).filter(Boolean) : [a.teks];
export function pasang(c) {
  if (!punyaPilihan(c)) return c; const a = c.akhirPilihan[c.pilihAkhir], b = c.pembuka?.[c.pilihBuka]; c.akhir = a?.teks || ''; c.jenis_akhir = a?.jenis || ''; c.sindiran = a?.sindiran || ''; const ekor = a ? [...potongAkhir(c, a), ...(a.sindiran ? [a.sindiran] : []), ...(a.penutup ? [a.penutup] : [])] : []; if (naskahUtuh(c)) c.penutup = a?.penutup || '';
  if (c.badanBab) { c.bab = c.badanBab.map(x => ({ judul: x.judul, kalimat: x.kalimat.slice() })); if (b) c.bab[0].kalimat.unshift(b); c.bab[c.bab.length - 1].kalimat.push(...ekor); } else { c.kalimat = [...(b ? [b] : []), ...c.badan, ...ekor]; } return c;
}
/* ganti satu kalimat (nomor pada susunan yang tampil) sampai ke sumbernya */
export function gantiKalimatPilihan(c, no, teks) {
  if (!punyaPilihan(c)) return false; const b = c.pembuka?.[c.pilihBuka] ? 1 : 0; let i = no - 1; if (b && i === 0) { c.pembuka[c.pilihBuka] = teks; pasang(c); return true; } i -= b;
  const L = c.badanBab ? c.badanBab.map(x => x.kalimat) : [c.badan]; for (const k of L) { if (i < k.length) { k[i] = teks; pasang(c); return true; } i -= k.length; } if (c.pilihAkhir < 0) return false; const z = potongAkhir(c, c.akhirPilihan[c.pilihAkhir]); if (i < z.length) { z[i] = teks; c.akhirPilihan[c.pilihAkhir].teks = z.join(' '); pasang(c); return true; } if (i === z.length && c.sindiran) { c.akhirPilihan[c.pilihAkhir].sindiran = teks; pasang(c); return true; } if (i === z.length + (c.sindiran ? 1 : 0) && c.akhirPilihan[c.pilihAkhir].penutup) { c.akhirPilihan[c.pilihAkhir].penutup = teks; pasang(c); return true; } return false;
}

/* pasang penutup tiga bagian yang baru: pengganti yang lama bila ada sebagian, atau tambahan di ujung */
function gantiEkor(L, teks, panjang) { const q = bacaPenutup(L, { panjang }), i = q.sisaMulai ?? q.mulai; if (i < 0 || i >= L.length) return [...L, teks]; const t0 = q.tanya && L[i].includes(q.tanya) ? L[i].indexOf(q.tanya) : kalimatDari(L[i]).reduce((v, k) => v >= 0 ? v : /subscribe/i.test(k) ? L[i].indexOf(k) : -1, -1), sisa = t0 > 0 ? s(L[i].slice(0, t0)) : ''; return [...L.slice(0, i), ...(sisa ? [sisa] : []), teks]; }
export function pasangPenutup(c, teks) {
  teks = s(teks); if (!teks) return c; const P = !!c.bab?.length; if (punyaPilihan(c)) { if (c.pilihAkhir < 0) return c; c.akhirPilihan[c.pilihAkhir].penutup = teks; return pasang(c); }
  if (P) { const b = c.bab[c.bab.length - 1]; b.kalimat = gantiEkor(b.kalimat, teks, true); } else c.kalimat = gantiEkor(c.kalimat || [], teks, false); return c;
}
/* yang sama untuk paket adegan: baris penutup lama diganti, yang baru menjadi satu baris tiap kalimat di adegan terakhir */
export function pasangPenutupPaket(p, teks, nar = 'pak_rt') {
  const L = p.adegan.flatMap(a => a.baris), q = bacaPenutup(L.map(b => b.teks), { panjang: p.jenis_video === 'panjang' }), i = q.sisaMulai ?? q.mulai, buang = new Set(i >= 0 && i < L.length ? L.slice(i) : []), contoh = L[Math.max(0, i - 1)] || L[L.length - 1];
  p.adegan.forEach(a => { a.baris = a.baris.filter(b => !buang.has(b)); }); p.adegan = p.adegan.filter(a => a.baris.length); p.adegan.forEach((a, k) => { a.no = k + 1; }); const z = p.adegan[p.adegan.length - 1], K = kalimatDari(teks); K.forEach((t, k) => z.baris.push({ oleh: nar, teks: t, gaya: 'ramah dan ringan', jenis: k || contoh?.jenis === 'pakrt' ? 'pakrt' : 'benda', ekspresi: '' })); z.baris.forEach(b => { if (b.jenis === 'benda' && !b.benda && K.includes(b.teks)) { const w = L.slice().reverse().find(x => x.benda)?.benda; if (w) b.benda = w; else b.jenis = 'pakrt'; } }); p.pertanyaan_penutup = bacaPenutup([teks]).tanya || p.pertanyaan_penutup; return p;
}

/* ---------- 3. uji tebak akhir ---------- */
/* bagian yang boleh dilihat penguji: tanpa dua kalimat terakhir, atau tanpa bab terakhir */
export function bagianUji(c) { const k = kalimatRata(c); if (c.bab?.length > 1) { const z = c.bab.length; return { lihat: k.filter(x => x.bab < z), sembunyi: k.filter(x => x.bab === z) }; } return (n => ({ lihat: k.slice(0, -n), sembunyi: k.slice(-n) }))(naskahUtuh(c) ? (c.penutup || /subscribe/i.test(k[k.length - 1]?.teks || '') ? 1 : 0) + (c.sindiran ? 1 : 0) + (punyaPilihan(c) ? 1 : 2) : c.sindiran ? 3 : 2); }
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
${nomor.length ? `- Tulis ulang kalimat bertanda >>> (nomor ${nomor.join(', ')}) supaya langsung dimengerti saat didengar sekali. Tetap nyambung dengan kalimat sebelum dan sesudahnya. Sebut jelas siapa melakukan apa dengan benda apa. Paling banyak 16 kata. Jangan menambah tokoh, tempat, atau informasi baru.\n` : ''}${akhirBaru ? `- Akhir yang sekarang TERTEBAK. Penguji menebak: ${tebakan.filter(Boolean).map(t => `"${kutip(t)}"`).join('; ')}. Tulis 5 AKHIR BARU yang bukan salah satu tebakan itu, masing-masing dengan "penutup" tiga bagian, kelimanya berbeda jenis:${cerita.ulangan?.apa ? ` Yang terulang di cerita ini: ${kutip(cerita.ulangan.apa)}.` : ''}
${daftarAkhir()}${v.akhirPenuh?.length ? `\n  Lewati jenis ${v.akhirPenuh.map(x => namaAkhir(x).toLowerCase()).join(' dan ')}, sudah terlalu sering.` : ''}
${aturanAkhir(format === 'panjang')}

${ATURAN_PENUTUP}\n` : ''}
JAWABAN dalam satu blok kode json, tanpa tulisan lain:
\`\`\`json
{"format":"perbaikan-kos","no":${no}${nomor.length ? `,"kalimat":[${nomor.map(n => `{"no":${n},"teks":"..."}`).join(',')}]` : ''}${akhirBaru ? `,"akhir":[{"jenis":"...","teks":"...","penutup":"..."},{"jenis":"...","teks":"...","penutup":"..."},{"jenis":"...","teks":"...","penutup":"..."},{"jenis":"...","teks":"...","penutup":"..."},{"jenis":"...","teks":"...","penutup":"..."}]` : ''}}
\`\`\``;
}

/* ---------- pemeriksa tambahan ---------- */
/* janji kanal: paling sedikit satu warga kos, dan taruhannya jelas */
export function periksaNiche(c, kitab, { belumAkhir = false } = {}) {
  const out = [], k = kalimatRata(c); if (!k.length) return out; const teks = [c.tokoh_utama, ...k.map(x => x.teks), ...(belumAkhir ? c.akhirPilihan.map(a => a.teks) : [])].join(' '); if (kitab && !namaDisebut(teks, kitab).length) out.push({ berat: 2, pesan: 'Belum ada warga kos di cerita ini. Paling sedikit satu, supaya tetap terasa kanalnya.' });
  if (punyaPilihan(c) && !c.jenis_taruhan && !c.uang) out.push({ berat: 1, pesan: 'Belum jelas apa yang bisa hilang: uang, muka, atau hati.' }); if (punyaPilihan(c) && !naskahUtuh(c) && !belumAkhir && !c.sindiran) out.push({ berat: 1, pesan: 'Akhir ini belum punya lelucon penutup Pak RT. AI akan menuliskannya di paket adegan.' }); return out;
}
export function periksaPeta(c) { const p = c.peta, out = []; if (!c.bab?.length || !punyaPilihan(c)) return out; if (!p?.pertanyaan) out.push({ berat: 1, pesan: 'Peta penasaran belum ada pertanyaan utamanya.' }); else { if (!p.petunjuk?.apa && !c.ulangan?.apa) out.push({ berat: 1, pesan: 'Belum ada petunjuk yang ditanam di awal dan dibayar di akhir.' }); const t = p.bab.filter(b => b.buka).length; if (t < c.bab.length - 1) out.push({ berat: 1, pesan: 'Tidak semua bab ditutup dengan sesuatu yang membuat penasaran.' }); } return out; }
