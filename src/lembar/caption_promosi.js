/* Caption promosi produk lembar (tanpa AI): disusun dari judul, isi, usia, dan kata kunci paket.
   Menghasilkan berkas untuk feed IG, Reels (video tantangan), Threads, dan komentar pin. */
window.KTT = window.KTT || {};
(function () {
  const L = KTT.L;
  const tagAnak = ['#kostanggaltua', '#worksheetanak', '#aktivitasanak', '#belajarsambilbermain', '#printableanak'];
  const tagDewasa = ['#kostanggaltua', '#tanggaltua', '#hemat', '#keuanganpribadi', '#anakkos'];
  const tagEn = ['#printables', '#kidsactivities', '#worksheetsforkids', '#homeschool', '#kostanggaltua'];
  const pilih = (arr, s) => arr[Math.abs(s) % arr.length];

  L.captionPromosi = function (paket, ringkas, judul, adaVideo) {
    const en = paket.bahasa === 'en', dewasa = paket.lini === 'dewasa', gratis = !!paket.gratis;
    const kk = paket.kataKunci || 'MISI', n = ringkas.jumlah, s = Number(paket.seed) || 1, akun = KTT.merek.akun;
    const daftar = (ringkas.daftar || []).filter(d => !/kunci|answer|sertifikat|certificate|lisensi|license/i.test(d)).slice(0, 4)
      .map(d => d.replace(/^1 × /, '').replace(/^(\d+) × /, en ? '$1 pages of ' : '$1 lembar ').replace(/of (\w)/, (m, c) => 'of ' + c.toLowerCase()));
    const namaMesin = (ringkas.daftar || []).map(d => d.replace(/^\d+\s*×\s*/, '')).filter(d => !/kunci|answer|sertifikat|certificate/i.test(d));
    const duaMesin = namaMesin.length >= 2 ? [namaMesin[0], namaMesin[1]] : null;
    const tag = (en ? tagEn : dewasa ? tagDewasa : tagAnak);

    let hook, tanya, simpan, cta;
    if (en) {
      hook = gratis ? `FREE: ${judul} 🎁` : pilih([`${n} screen-free activity pages starring Pipit. Here's a peek 👇`, `Bored kids? Pipit has ${n} pages of fun for them.`], s);
      tanya = duaMesin ? `Which would your kid pick first: ${duaMesin[0].toLowerCase()} or ${duaMesin[1].toLowerCase()}?` : 'Which page would your kid try first?';
      simpan = 'Save this for the next rainy day.';
      cta = gratis ? `Comment ${kk} and I'll DM you the free download 🎁` : `Comment ${kk} and I'll DM you the link ✨`;
    } else if (dewasa) {
      hook = gratis ? `GRATIS: ${judul} 🎁` : pilih([`Tanggal tua datang lebih cepat dari gajian? Coba ini bareng Dodo.`, `Dodo lagi belajar bertahan sampai gajian. Kamu ikut?`], s);
      tanya = 'Kamu biasanya mulai irit di tanggal berapa?';
      simpan = 'Simpan dulu, cetak pas gajian berikutnya.';
      cta = gratis ? `Komen ${kk}, link download gratisnya aku kirim lewat DM 🎁` : `Komen ${kk}, link-nya aku kirim lewat DM ✨`;
    } else {
      hook = gratis ? `GRATIS: ${judul} 🎁` : pilih([`Satu PDF, ${n} lembar aktivitas tanpa layar bareng Pipit. Intip isinya 👇`, `Si kecil mulai bosan di rumah? Pipit punya ${n} lembar seru.`, `Dodo kalah lagi sama Pipit. Kali ini di lembar-lembar ini 😆`], s);
      tanya = duaMesin ? `Si kecil bakal pilih yang mana dulu: ${duaMesin[0].toLowerCase()} atau ${duaMesin[1].toLowerCase()}?` : 'Kira-kira si kecil bakal mulai dari lembar yang mana?';
      simpan = 'Simpan dulu biar nggak lupa pas liburan.';
      cta = gratis ? `Komen ${kk}, link download gratisnya aku kirim lewat DM 🎁` : `Komen ${kk}, link-nya aku kirim lewat DM ✨`;
    }
    const isiBaris = daftar.map(d => `• ${d}`).join('\n');
    const usia = paket.usia ? (en ? `Ages ${paket.usia}.` : `Untuk usia ${paket.usia}.`) : '';
    const bagi = gratis ? (en ? 'Free to share with friends, just keep the file whole.' : 'Boleh dibagikan ke teman, asal berkasnya utuh.') : '';
    const ig = [hook, '', (en ? "What's inside:" : 'Isinya:'), isiBaris, [usia, bagi].filter(Boolean).join(' '), '', tanya, simpan, '', cta, '', tag.join(' ')].join('\n').replace(/\n{3,}/g, '\n\n');

    const f = { 'caption_ig.txt': ig + '\n' };
    if (adaVideo) {
      f['caption_reels.txt'] = [en ? 'Can you solve it before the timer runs out? 👀 Answer in the comments!' : 'Bisa selesaikan sebelum waktunya habis? 👀 Jawab di komentar!', '', cta, '', tag.slice(0, 3).join(' ')].join('\n') + '\n';
    }
    const t1 = en ? `I make activity sheets starring the characters from my own comic: Pipit, Dodo and Pak RT the cat. This one is "${judul}", ${n} pages.`
      : `Aku bikin lembar aktivitas pakai tokoh dari komik buatan sendiri: Pipit, Dodo, dan Pak RT si kucing kos. Yang ini "${judul}", ${n} lembar.`;
    const t2 = (en ? 'Inside: ' : 'Isinya: ') + daftar.map(d => d.toLowerCase()).join(', ') + '.' + (bagi ? ' ' + bagi : '');
    const t3 = `${tanya} ${en ? '(link in the reply)' : '(link-nya di balasan ya)'}`;
    const t4 = en ? `Link: comment ${kk} on Instagram ${akun}` : `Link: komen ${kk} di Instagram ${akun}, nanti aku DM.`;
    f['threads.txt'] = [t1, t2, t3, t4].map((t, i, a) => `[${i + 1}/${a.length}]\n${t}`).join('\n\n') + '\n';
    f['komentar_pin.txt'] = `👉 ${cta}\n`;
    return f;
  };
})();
