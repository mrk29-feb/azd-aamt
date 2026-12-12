/* Pabrik Cerita · teks promosi (lynk, IG feed, story, reels, Threads), halaman promo /jilid-N/, dan sampul 1080. */
(function (root) {
  'use strict';
  const rp = n => 'Rp' + Math.round(n || 0).toLocaleString('id-ID');
  const ALAMAT = 'https://main.littlefindsbylia.my.id/';
  const pendek = u => String(u || ALAMAT).replace(/^https?:\/\//, '').replace(/\/$/, '');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const KANAL = [['lynk', 'Deskripsi lynk'], ['feed', 'Caption IG feed'], ['story', 'Story (teks per slide)'], ['reels', 'Reels (naskah + caption)'], ['threads', 'Threads']];
  const TAGAR = ['#littlefindsbylia', '#ceritaanak', '#mainsambilbelajar', '#edukasianak', '#bukuceritaanak', '#anakkreatif'];

  function hitungJilid(j) {
    let bab = 0, akhir = 0, rintangan = 0;
    j.petualangan.forEach(p => p.bab.forEach(b => { bab++; Object.values(b.simpul || {}).forEach(s => { if (s.akhir) akhir++; if (s.rintangan) rintangan++; }); }));
    return { petualangan: j.petualangan.length, bab, akhir, rintangan, benda: Object.keys(j.benda || {}).length, lencana: Object.keys(j.lencana || {}).length };
  }
  // x = produk (dari RilisCerita.daftarProduk), isi = data penuh jilid (opsional), opsi = { alamat, varian, lynk }
  function info(x, isi) {
    if (x.jenis === 'jilid' && isi) {
      const h = hitungJilid(isi);
      return { judul: x.nama + ': ' + isi.judul, hook: ['Anakmu jadi tokoh utama ceritanya sendiri ✨', 'Cerita yang berubah sesuai pilihan si kecil 🗺️', 'Bukan sekadar dibaca, tapi dimainkan bersama Pak RT 🐱'],
        isi: ['• ' + h.petualangan + ' petualangan, ' + h.bab + ' bab yang terbuka satu per satu seperti level', '• Nama panggilan si kecil muncul di dalam cerita', '• ' + h.akhir + ' akhir cerita untuk dikoleksi, lengkap dengan galeri bayangan', '• ' + h.rintangan + ' rintangan mini: memancing, labirin, mencari Pak RT, dan lainnya', '• Ransel berisi ' + h.benda + ' benda temuan yang bisa membuka jalan pintas', '• ' + h.lencana + ' lencana dan peta petualangan', '• Dialog muncul huruf demi huruf, pilihan besar mudah diketuk, ada mode dibacakan'],
        pendek: h.bab + ' bab, ' + h.akhir + ' akhir cerita, dan nama si kecil di dalam cerita', cicip: 'Bab 1 bisa dicoba gratis.' };
    }
    if (x.jenis === 'kuis') return { judul: x.nama, hook: ['Kamu tokoh Kos Tanggal Tua yang mana? 🔮', 'Tujuh kuis seru untuk anak dan Ayah Bunda 💛', 'Kenali sifat si kecil lewat permainan 🧩'],
      isi: ['• 4 kuis anak bergambar: tokoh Kos Tanggal Tua, hewan Indonesia, cita-cita, dan kekuatan super', '• Setiap kuis punya 8 hasil berbeda, lengkap dengan kartu hasil yang bisa disimpan dan dibagikan', '• 3 kuis untuk Ayah Bunda: Lima Sifat (Big Five, 50 pernyataan dari IPIP), gaya mengatur uang keluarga, dan gaya menemani anak bermain', '• Hasil berupa gambaran ringan untuk bahan obrolan, bukan diagnosis'],
      pendek: '4 kuis untuk anak dan 3 kuis untuk orang tua', cicip: 'Kuis anak bisa dicoba gratis.' };
    if (x.jenis === 'warnai') return { judul: x.nama, hook: ['Gambar si kecil bisa bergerak! 🖍️✨', 'Warnai di kertas, hidup di layar 🐟', 'Kertas mewarnai yang ajaib 🦋'],
      isi: ['• 4 lembar mewarnai siap cetak: ikan, kupu-kupu, Pak RT, dan Pipit', '• Foto hasil mewarnai dengan HP, warnanya langsung dipakai', '• Ikan berenang, sayap kupu-kupu mengepak, Pipit melompat', '• Simpan sebagai video pendek untuk dikirim ke keluarga', '• Semua diproses di HP, foto tidak dikirim ke mana pun'],
      pendek: 'lembar mewarnai yang hidup di layar setelah difoto', cicip: 'Lembar ikan bisa dicoba gratis.' };
    if (x.jenis === 'suara') return { judul: x.nama, hook: ['Buku cerita yang dibacakan suara si kecil sendiri 🎙️', 'Kado suara untuk kakek dan nenek 💌', 'Latihan membaca jadi seru 📖'],
      isi: ['• 3 buku cerita pendek bergambar bersama warga Kos Tanggal Tua', '• Si kecil merekam suaranya di setiap halaman', '• Putar ulang buku dengan suara si kecil', '• Simpan jadi video untuk dikirim ke kakek dan nenek', '• Rekaman tersimpan di HP saja'],
      pendek: 'buku cerita yang dibacakan dengan suara si kecil', cicip: 'Satu buku bisa dicoba gratis.' };
    return { judul: x.nama, hook: ['Semua produk Rumah Cerita sekaligus 🏡', 'Paling hemat untuk si kecil 💛', 'Cerita, kuis, mewarnai, dan rekam suara 🎁'],
      isi: ['• Cerita Petualangan Jilid 1', '• Kuis Kepribadian', '• Warnai lalu Hidup', '• Buku Suaraku'], pendek: 'empat produk Rumah Cerita sekaligus', cicip: 'Setiap produk punya bagian gratis untuk dicoba.' };
  }
  function teks(kanal, x, isi, opsi) {
    opsi = opsi || {};
    const I = info(x, isi), v = (opsi.varian || 0) % 3, hook = I.hook[v], alamat = pendek(opsi.alamat), harga = x.harga ? rp(x.harga) : '(harga belum diisi)';
    const tagar = TAGAR.join(' ');
    const langkah = '1. Setelah membeli, unduh Kartu Akses (PDF).\n2. Buka ' + alamat + ' atau pindai QR di kartu.\n3. Ketuk 👪 di pojok kanan atas, jawab soal perkalian, lalu masukkan kode.\n4. Buka pintu Rumah Cerita di lobi. Selesai! 🎉';
    const aman = '✓ Tanpa iklan, tanpa login\n✓ Bisa dimainkan tanpa internet setelah dibuka sekali\n✓ Data anak tidak dikirim ke mana pun';
    if (kanal === 'lynk') return [I.judul.toUpperCase(), 'Untuk anak 5 sampai 9 tahun · ' + harga, '', hook, '', 'ISINYA', I.isi.join('\n'), '', 'KENAPA ORANG TUA SUKA', aman, '', 'CARA MEMBUKA (± 1 MENIT)', langkah, '', I.cicip + ' Coba dulu di ' + alamat + ' sebelum membeli.'].join('\n');
    if (kanal === 'feed') return [hook, '', I.judul + ' sudah bisa dimainkan di Taman Main!', '', I.isi.slice(0, 5).join('\n'), '', aman, '', harga + ' · ' + I.cicip, 'Link-nya ada di bio ✨', '', tagar].join('\n');
    if (kanal === 'story') return ['Slide 1: ' + hook, 'Slide 2: ' + I.judul, 'Slide 3: ' + I.isi[0].replace('• ', ''), 'Slide 4: ' + (I.isi[2] || I.isi[1]).replace('• ', ''), 'Slide 5: ' + I.cicip + ' Cobain dulu!', 'Slide 6: ' + harga + ' · Link di bio ✨ (pasang stiker tautan ke lynk)'].join('\n');
    if (kanal === 'reels') return ['NASKAH (15 sampai 20 detik)', '0 sampai 3 detik: ' + hook + ' (tampilkan layar pembuka)', '3 sampai 8 detik: rekam layar si kecil memilih atau memainkan ' + x.nama, '8 sampai 13 detik: tunjukkan hasil (akhir cerita, kartu hasil, gambar bergerak, atau suara si kecil)', '13 sampai 18 detik: teks "' + I.cicip + ' Link di bio"', '', 'CAPTION', hook + ' ' + I.judul + ': ' + I.pendek + '. ' + harga + ', link di bio ✨', '', tagar].join('\n');
    if (kanal === 'threads') return [hook, '', 'Baru di Taman Main: ' + I.judul + '. Isinya ' + I.pendek + '.', '', I.cicip + ' Coba di ' + alamat + ', harganya ' + harga + '.'].join('\n');
    return '';
  }

  // ---------- halaman promo /jilid-N/ ----------
  function halaman(j, x, katalog) {
    const h = hitungJilid(j), gbr = j.gambar || [], alamat = (katalog && katalog.alamat) || ALAMAT;
    const beli = x.beli || (katalog && katalog.tautan && katalog.tautan.lynk) || 'https://lynk.id/kap29';
    const latar0 = gbr[0] ? '../cerita/latar/' + j.id + '/' + gbr[0] + '.webp' : '';
    const kartuP = j.petualangan.map((p, i) => {
      const lat = Object.values(p.bab[0].simpul || {})[0];
      const g = lat && gbr.includes(lat.latar) ? '../cerita/latar/' + j.id + '/' + lat.latar + '.webp' : '';
      return '<div class="p" style="background:linear-gradient(160deg,' + p.warna[1] + ',' + p.warna[0] + ')' + (g ? ';background-image:linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.55)),url(' + g + ');background-size:cover' : '') + '">' +
        '<b>Petualangan ' + (i + 1) + '</b><h3>' + esc(p.judul) + '</h3><p>' + esc(p.ringkas || '') + '</p><ol>' + p.bab.map(b => '<li>' + esc(b.judul) + '</li>').join('') + '</ol></div>';
    }).join('');
    const sin = esc(j.sinopsis.replace(/\{nama\}/g, 'si kecil'));
    return '<!DOCTYPE html>\n<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<title>' + esc(x.nama + ': ' + j.judul) + ' · Taman Main</title>\n<meta name="description" content="' + sin + '">\n' +
      '<meta property="og:title" content="' + esc(x.nama + ': ' + j.judul) + '"><meta property="og:description" content="' + sin + '">' + (latar0 ? '<meta property="og:image" content="' + esc(alamat.replace(/\/$/, '') + '/cerita/latar/' + j.id + '/' + gbr[0] + '.webp') + '">' : '') + '\n' +
      '<style>@font-face{font-family:"Lilita One";src:url(../fonts/LilitaOne.woff2) format("woff2")}@font-face{font-family:"Patrick Hand";src:url(../fonts/PatrickHand.woff2) format("woff2")}\n' +
      'body{margin:0;font-family:"Patrick Hand",system-ui,sans-serif;font-size:19px;color:#3B2F2F;background:#FFF6E4}a{color:inherit}\n' +
      '.hero{min-height:72vh;display:flex;flex-direction:column;justify-content:flex-end;padding:28px 22px 34px;color:#fff;background:linear-gradient(160deg,' + (j.warna || ['#C0612B', '#FFC98A'])[1] + ',' + (j.warna || ['#C0612B', '#FFC98A'])[0] + ')' + (latar0 ? ';background-image:linear-gradient(180deg,rgba(0,0,0,0) 30%,rgba(0,0,0,.65)),url(' + latar0 + ');background-size:cover;background-position:center' : '') + '}\n' +
      '.hero small{letter-spacing:2px;text-transform:uppercase;opacity:.9}.hero h1{font-family:"Lilita One",sans-serif;font-weight:normal;font-size:44px;line-height:1.05;margin:6px 0 10px;text-shadow:0 3px 0 rgba(0,0,0,.25)}\n' +
      '.tombol{display:inline-block;margin:6px 8px 0 0;padding:14px 22px;border-radius:999px;background:#FFD678;color:#3B2F2F;text-decoration:none;font-family:"Lilita One",sans-serif;font-size:20px;box-shadow:0 5px 0 #D9A63F}.tombol.dua{background:#fff;box-shadow:0 5px 0 #D6CBB8}\n' +
      'main{max-width:760px;margin:0 auto;padding:20px}h2{font-family:"Lilita One",sans-serif;font-weight:normal;color:#C0612B;font-size:30px;margin:28px 0 10px}\n' +
      '.angka{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.angka div{background:#fff;border-radius:18px;padding:12px;text-align:center;box-shadow:0 3px 0 #EADFCB}.angka b{display:block;font-family:"Lilita One",sans-serif;font-size:34px;color:#4CA4A5}\n' +
      '.p{color:#fff;border-radius:22px;padding:18px;margin:12px 0;box-shadow:0 4px 0 rgba(0,0,0,.12)}.p h3{font-family:"Lilita One",sans-serif;font-weight:normal;font-size:28px;margin:4px 0}.p ol{margin:6px 0 0 20px;padding:0}\n' +
      'ul.fitur{padding-left:22px}ul.fitur li{margin:6px 0}.harga{background:#fff;border-radius:22px;padding:20px;text-align:center;box-shadow:0 4px 0 #EADFCB}.harga b{font-family:"Lilita One",sans-serif;font-size:40px;color:#C0612B;display:block}\n' +
      'footer{text-align:center;padding:30px 20px 50px;color:#8A7E72;font-size:16px}</style></head><body>\n' +
      '<section class="hero"><small>Taman Main · little finds by Lia</small><h1>' + esc(x.nama) + '<br>' + esc(j.judul) + '</h1><p>' + sin + '</p>' +
      '<div><a class="tombol" href="' + esc(alamat.replace(/\/?$/, '/') + '?cerita=' + j.id) + '">Coba Bab 1 gratis</a><a class="tombol dua" href="' + esc(beli) + '">Beli jilid ini</a></div></section>\n' +
      '<main><div class="angka"><div><b>' + h.bab + '</b>bab</div><div><b>' + h.akhir + '</b>akhir cerita</div><div><b>' + h.lencana + '</b>lencana</div></div>\n' +
      '<h2>Si kecil jadi tokoh utama</h2><ul class="fitur"><li>Pilih tokoh laki-laki atau perempuan, lalu tulis nama panggilannya. Nama itu muncul di dalam cerita.</li><li>Setiap pilihan membawa ke jalan yang berbeda. Ada akhir emas, perak, dan lucu untuk dikoleksi.</li><li>Rintangan mini di tengah cerita: memancing di sumur, labirin, mencari Pak RT di rumah cermin.</li><li>Benda temuan masuk ransel dan bisa membuka jalan pintas di bab berikutnya.</li><li>Dialog muncul huruf demi huruf, bisa dibacakan dengan suara HP.</li></ul>\n' +
      '<h2>Isi jilid ini</h2>' + kartuP + '\n<h2>Aman untuk anak</h2><ul class="fitur"><li>Tanpa iklan dan tanpa login.</li><li>Bisa dimainkan tanpa internet setelah dibuka sekali.</li><li>Nama dan kemajuan si kecil tersimpan di HP saja.</li></ul>\n' +
      '<h2>Harga</h2><div class="harga"><b>' + (x.harga ? rp(x.harga) : 'Segera') + '</b>Sekali beli, untuk dipakai keluarga sendiri.<br><a class="tombol" href="' + esc(beli) + '">Beli sekarang</a></div>\n' +
      '<p style="text-align:center;margin-top:18px">Jilid berikutnya akan menyusul. Setiap jilid berisi petualangan baru.</p></main>\n' +
      '<footer>Instagram @littlefindsbylia · <a href="' + esc(alamat) + '">' + esc(pendek(alamat)) + '</a></footer></body></html>\n';
  }

  // ---------- sampul 1080 ----------
  async function sampul(kv, x, isi, opsi) {
    opsi = opsi || {};
    if (document.fonts) { try { await document.fonts.load('80px "Lilita One"'); await document.fonts.load('40px "Patrick Hand"'); } catch (e) {} }
    const c = kv.getContext('2d'), W = kv.width, H = kv.height, w = x.warna || ['#C0612B', '#FFC98A'];
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, w[1]); g.addColorStop(1, w[0]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (opsi.latar) { c.globalAlpha = 1; const r = Math.max(W / opsi.latar.width, H / opsi.latar.height); c.drawImage(opsi.latar, (W - opsi.latar.width * r) / 2, (H - opsi.latar.height * r) / 2, opsi.latar.width * r, opsi.latar.height * r);
      const g2 = c.createLinearGradient(0, H * .35, 0, H); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,.7)'); c.fillStyle = g2; c.fillRect(0, 0, W, H); }
    if (opsi.tokoh) opsi.tokoh.forEach((im, i) => { if (im) c.drawImage(im, W * 0.08 + i * W * 0.2, H * 0.36 + (i % 2) * 30, W * 0.24, W * 0.24); });
    c.fillStyle = '#fff'; c.textAlign = 'left'; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowOffsetY = 5;
    c.font = '44px "Patrick Hand", sans-serif'; c.fillText('Taman Main · Rumah Cerita', 70, 110);
    c.font = '96px "Lilita One", sans-serif';
    const judul = x.jenis === 'jilid' && isi ? ['Jilid ' + x.jilid, isi.judul] : [x.nama, x.judul || ''];
    let y = H - 330; baris(c, judul[0], 70, y, W - 140, 100).forEach(l => { c.fillText(l, 70, y); y += 100; });
    c.font = '64px "Lilita One", sans-serif'; baris(c, judul[1], 70, y, W - 140, 70).slice(0, 2).forEach(l => { c.fillText(l, 70, y); y += 72; });
    c.shadowColor = 'transparent';
    if (opsi.harga) { c.fillStyle = '#FFD678'; c.beginPath(); c.roundRect ? c.roundRect(W - 380, 60, 320, 96, 48) : c.rect(W - 380, 60, 320, 96); c.fill(); c.fillStyle = '#3B2F2F'; c.textAlign = 'center'; c.font = '50px "Lilita One", sans-serif'; c.fillText(opsi.harga, W - 220, 126); }
    c.fillStyle = 'rgba(255,255,255,.9)'; c.textAlign = 'left'; c.font = '36px "Patrick Hand", sans-serif'; c.fillText('@littlefindsbylia', 70, H - 50);
  }
  function baris(c, t, x, y, maks) { const kata = String(t).split(' '), out = []; let l = ''; kata.forEach(k => { const u = l ? l + ' ' + k : k; if (c.measureText(u).width > maks && l) { out.push(l); l = k; } else l = u; }); if (l) out.push(l); return out; }

  const API = { KANAL, teks, info, halaman, sampul, hitungJilid, rp };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.PromoCerita = API;
})(typeof window !== 'undefined' ? window : globalThis);
