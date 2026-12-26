/* Studio Kos 3D · penutup wajib tiga bagian dan perkiraan waktu naskah.
   Penutup = pertanyaan untuk penonton, "Like dan subscribe", lalu satu lelucon yang nyambung ke cerita, semuanya DIUCAPKAN Pak RT. Hanya fungsi, tanpa halaman. */
const s = v => String(v ?? '').trim();
/* teks menjadi kalimat. Tanda baca di dalam kutipan ikut kalimat kutipannya */
export const kalimatDari = t => (s(t).replace(/\s+/g, ' ').replace(/(\d)\.(?=\d)/g, '$1\u2024').match(/["“][^"”]*["”][.!?…]*|[^.!?…"“”]+(?:["“][^"”]*["”][^.!?…"“”]*)*[.!?…]*|[.!?…]+/g) || []).map(x => s(x).replace(/\u2024/g, '.')).filter(x => /[\p{L}\p{N}]/u.test(x));
/* detik saat naskah dibacakan Achird lalu jedanya dirapatkan. Dicocokkan dengan tujuh Short yang sudah jadi (selisih rata-rata 1 detik).
   Video panjang dibacakan lebih lambat: "Kapan?", "Nggak Enak", dan "Mumpung" sekitar 17 persen lebih lama */
export function detikNaskah(teks, panjang = false) { const t = s(teks); if (!t) return 0; const k = t.split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x)), akhir = k.filter(x => /[.!?…]["”']*$/.test(x)).length, koma = k.filter(x => /[,;:]["”']*$/.test(x)).length; return (k.length * .285 + akhir * .615 + koma * .17) * (panjang ? 1.17 : 1); }

const LIKE = /\blike\b/i, SUBS = /\b(subscribe|subskraib|subscribnya|subscribe-nya)\b/i, KAMU = /\b(kamu|kalian|kau|lo|elo|gue|kita)\b|[a-z]{3,}mu\b/i, KUTIP = /^["“].*["”][.!?…]*$/;
const luar = t => t.replace(/["“][^"”]*["”]/g, m => /^.\S{1,3}.$/.test(m) ? m : ' '), bertanya = t => /\?/.test(luar(t)) && KAMU.test(luar(t)); /* ucapan tokoh bukan pertanyaan untuk penonton */
const BASI = new Set('like dan subscribe subskraib jangan lupa lupakan ya yah dulu juga dong yuk ayo mari video ini kanal channel kami kita teman teman-teman guys di sini sekarang untuk cerita lainnya lain lagi biar supaya agar tidak nggak ketinggalan kalau suka berikutnya yang seru sampai jumpa tulis komentar komen kolom bawah terima kasih sudah menonton nonton klik tombol tekan nyalakan lonceng notifikasi follow ikuti share bagikan'.split(' '));
const isiKata = t => s(t).toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, ' ').split(/\s+/).filter(w => w && !BASI.has(w));
/* unit = daftar baris atau paragraf. Hasil: tiap bagian (teksnya atau ''), yang kurang, dan unit tempat penutupnya mulai (-1 bila belum ada ajakan) */
export function bacaPenutup(unit, { panjang = false } = {}) {
  const K = []; unit.forEach((u, i) => kalimatDari(u).forEach(t => K.push({ t, i }))); const n = K.length, out = { tanya: '', ajak: '', lelucon: '', kurang: [], lengkap: false, mulai: -1 };
  let a = -1; for (let i = n - 1; i >= Math.max(0, n - 6); i--) if (SUBS.test(K[i].t) || (LIKE.test(K[i].t) && /\blike\b[^.]*\b(video|dan|dulu|ya)\b/i.test(K[i].t))) { a = i; break; }
  const tanya = (dari, ke) => { for (let i = dari; i >= ke; i--) if (bertanya(K[i].t)) return i; return -1; };
  if (a < 0) { const q = tanya(n - 1, Math.max(0, n - 3)); if (q >= 0) out.tanya = K[q].t; out.kurang = [...(out.tanya ? [] : ['pertanyaan']), 'ajakan', 'lelucon']; out.sisaMulai = q >= 0 ? K[q].i : unit.length; return out; }
  let q = tanya(a - 1, Math.max(0, a - 3)); if (q < 0) for (let i = a + 1; i < n && q < 0; i++) if (bertanya(K[i].t)) q = i;
  let sapa = -1; if (q < 0 && panjang) for (let i = a - 1; i >= Math.max(0, a - 3); i--) if (KAMU.test(luar(K[i].t))) { sapa = i; break; } /* video panjang boleh menyapa penonton tanpa tanda tanya, seperti "Kapan?" */
  const awal = q >= 0 && q < a ? q : sapa >= 0 ? sapa : a; if (q >= 0 || sapa >= 0) out.tanya = K[q >= 0 ? q : sapa].t; if (LIKE.test(K[a].t) && SUBS.test(K[a].t)) out.ajak = K[a].t;
  if (isiKata(K[a].t).length >= 2) out.lelucon = K[a].t; else for (let i = awal; i < n; i++) if (i !== a && i !== q && i !== sapa && isiKata(K[i].t).length >= (panjang && i < a ? 1 : 2) && !/\?/.test(K[i].t) && !KUTIP.test(K[i].t)) out.lelucon = K[i].t;
  out.kurang = [!out.tanya && 'pertanyaan', !out.ajak && 'ajakan', !out.lelucon && 'lelucon'].filter(Boolean); out.lengkap = !out.kurang.length; out.mulai = K[awal].i; out.sisaMulai = out.mulai; return out;
}
export const NAMA_BAGIAN = { pertanyaan: 'pertanyaan untuk penonton', ajakan: '"Like dan subscribe"', lelucon: 'lelucon yang nyambung ke ceritanya' };
export const pesanKurang = k => k.length === 3 ? 'Penutupnya belum ada: pertanyaan untuk penonton, "Like dan subscribe", lalu satu lelucon.' : `Penutupnya belum lengkap. Yang belum ada: ${k.map(x => NAMA_BAGIAN[x]).join(' dan ')}.`;
export const CONTOH_PENUTUP = ['Apa yang mau kamu mulai hari Senin? Like dan subscribe. Yang ini jangan tunggu Senin.', 'Siapa di kosmu yang menghilang tiap akhir bulan? Like dan subscribe, sebelum kamar tujuh mengetuk balik.', 'Piring siapa yang masih ada di rumahmu? Like dan subscribe. Piringnya jangan lupa dikembalikan.', 'Kalimat apa yang paling sering kamu bilang tahun ini? Like dan subscribe, sebelum Bu Tagih ikut menghitung.'];
export const ATURAN_PENUTUP = `PENUTUP (WAJIB, diucapkan Pak RT, satu napas, 13 sampai 22 kata). Tiga bagian, berurutan:
1. PERTANYAAN untuk penonton, memakai "kamu" atau "-mu". Menanyakan pengalaman mereka sendiri tentang kebiasaan di cerita ini. Bisa dijawab dalam satu kalimat.
2. "Like dan subscribe", persis tiga kata itu.
3. SATU LELUCON yang memakai benda, orang, atau ucapan DARI CERITA INI. Boleh menyambung ajakannya ("Like dan subscribe, sebelum ...") atau menjadi kalimat pendek sesudahnya.
Kuat:
${CONTOH_PENUTUP.map(x => `- "${x}"`).join('\n')}
Lemah: "Menurut kamu bagaimana? Jangan lupa like dan subscribe ya!" Pertanyaannya bisa untuk video apa saja, dan tidak ada leluconnya.
Jangan memakai kata-kata penutup di atas. Buat dari ceritamu sendiri.`;
export function promptPenutup({ judul, kalimat, panjang = false, ulangan = '', no = 1 }) { return `Cerita di bawah ini sudah jadi, tetapi penutupnya belum lengkap. Tulis TIGA PILIHAN PENUTUP. Ceritanya sendiri jangan diubah dan jangan ditulis ulang.

JUDUL: ${judul}
${(panjang ? kalimat.slice(-40) : kalimat).join('\n')}${ulangan ? `\nYang terulang di cerita ini: ${ulangan}` : ''}

${ATURAN_PENUTUP}
Ketiga pilihanmu berbeda pertanyaan dan berbeda lelucon.

JAWABAN dalam satu blok kode json, tanpa tulisan lain:
\`\`\`json
{"format":"penutup-kos","no":${no},"penutup":["...","...","..."]}
\`\`\``; }
