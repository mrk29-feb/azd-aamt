/* Studio Kos · teks unggah semua platform dengan kuota promosi otomatis.
   Aturan: produk digital hanya di IG, maksimal 1 dari 5 unggahan IG; game/komik maksimal 1 dari 3 unggahan di tiap platform;
   selebihnya murni cerita dengan ajakan menonton di YouTube. */
const s = v => String(v ?? '').trim();
export const PLATFORM = { yt: 'YouTube Shorts', ig: 'Instagram Reels', tt: 'TikTok', fb: 'Facebook Reels' };
export const PLATFORM_PANJANG = { yt: 'YouTube (video panjang)', ig: 'Instagram (cuplikan Reels)', tt: 'TikTok', fb: 'Facebook (video)' };
const jam = t => { t = Math.max(0, Math.round(t)); const m = Math.floor(t / 60), d = t % 60; return `${String(m).padStart(2, '0')}:${String(d).padStart(2, '0')}`; };
/* daftar bab YouTube: mulai 00:00, minimal 3 bab, tiap bab minimal 10 detik */
export function teksBab(bab) {
  const b = (bab || []).filter(x => x && String(x.judul || '').trim()).map(x => ({ t: x.t, judul: String(x.judul).trim() })).sort((a, c) => a.t - c.t);
  if (b.length < 3) return '';
  b[0].t = 0; const ok = b.filter((x, i) => i === 0 || x.t - b[i - 1].t >= 10);
  return ok.length >= 3 ? ok.map(x => `${jam(x.t)} ${x.judul}`).join('\n') : '';
}
export const JENIS_PROMO = { cerita: 'Cerita saja', game: 'Game / komik', produk: 'Produk digital' };

export function bolehPromo(log, platform, jenis) {
  const riwayat = log.filter(x => x.platform === platform).sort((a, b) => (a.waktu < b.waktu ? 1 : -1));
  if (jenis === 'produk') return platform === 'ig' && !riwayat.slice(0, 4).some(x => x.promo === 'produk');
  if (jenis === 'game') return !riwayat.slice(0, 2).some(x => x.promo === 'game');
  return true;
}
export function pilihPromo(log, platform, mau, set) {
  if (mau && mau !== 'otomatis') return bolehPromo(log, platform, mau) ? mau : 'cerita';
  if ((set.tautanGame || set.tautanKomik) && bolehPromo(log, platform, 'game')) return 'game';
  if (platform === 'ig' && s(set.produk) && bolehPromo(log, platform, 'produk')) return 'produk';
  return 'cerita';
}
const tagar = (p, ekstra = []) => ['#kostanggaltua', '#anakkos', '#ceritapendek', '#animasiindonesia'].concat((p.youtube?.tagar || []).map(t => '#' + String(t).replace(/^#/, '').replace(/\s+/g, ''))).concat(ekstra).filter((x, i, a) => x.length > 1 && a.indexOf(x) === i);
export function teksPlatform(p, platform, promo, set, info = {}) {
  const panjang = info.format === 'panjang';
  const ajakYT = set.namaKanal ? `Episode lain ada di YouTube "${set.namaKanal}".` : 'Episode lain ada di YouTube, cari "Kos Tanggal Tua".';
  // pertanyaan A/B yang sama dengan kotak "TULIS DI KOMENTAR" di akhir video (v1.3: ikut di semua caption)
  const tanya = s(p.pertanyaan_penutup), mirip = t => tanya && s(t).toLowerCase().includes(tanya.toLowerCase().slice(0, 25));
  const kode = s(info.kode).toUpperCase(), barisKode = kode ? `🎮 Kode game Short ini: ${kode} (ketik di game "Bertahan Sampai Gajian", link di profil)` : '';
  const ctaPromo = promo === 'game' ? (set.tautanGame ? `🎮 Main game "Bertahan Sampai Gajian" gratis: link di profil.` : `📖 Baca komiknya: link di profil.`) : promo === 'produk' ? `🛍️ ${s(set.produk).split('\n')[0]}: link di profil.` : '';
  if (platform === 'yt') {
    const judul = s(p.youtube?.judul || p.judul).slice(0, 100);
    const bab = panjang ? teksBab(info.bab) : '';
    const desk = `${s(p.youtube?.deskripsi)}\n\n${bab ? bab + '\n\n' : ''}${s(p.pertanyaan_penutup)} Tulis jawabanmu di komentar 👇\n\n${barisKode ? barisKode + '\n\n' : promo === 'game' ? ctaPromo + '\n\n' : ''}${tagar(p, panjang ? [] : ['#shorts']).filter(x => !(panjang && x === '#shorts')).slice(0, 8).join(' ')}`;
    const sematan = s(p.youtube?.komentar_sematan || p.pertanyaan_penutup), sematanTanya = sematan && !mirip(sematan) && tanya ? `${sematan}\n\n${tanya}` : sematan;
    return { 'Judul': judul, 'Deskripsi': desk, 'Komentar sematan': `${sematanTanya}${kode ? `\n\n🎮 Kode game Short ini: ${kode}\nKetik di menu 🔑 Kode Pak RT di game "Bertahan Sampai Gajian" (link di profil kanal).` : ''}`, 'Teks frame pertama': s(p.teks_frame_pertama) };
  }
  const isi = s(platform === 'ig' ? p.caption?.ig : platform === 'tt' ? p.caption?.tiktok : p.caption?.fb);
  const ajak = promo === 'cerita' ? ajakYT : ctaPromo;
  const tg = tagar(p, platform === 'tt' ? ['#fyp', '#komedi'] : platform === 'ig' ? ['#reels'] : []).slice(0, platform === 'tt' ? 6 : 8).join(' ');
  const kaki = platform === 'fb' ? '\n\nIkuti Halaman ini, episode baru tiap hari.' : '';
  const tgBersih = panjang ? tg.split(' ').filter(x => x !== '#shorts').join(' ') : tg;
  const ajakPanjang = panjang && platform !== 'fb' ? `\n\nVersi lengkapnya ada di YouTube "${set.namaKanal || 'Kos Tanggal Tua'}".` : '';
  const tanyaCap = tanya && !mirip(isi) ? `\n\n${tanya} Tulis di komentar 👇` : '';
  const ajak2 = barisKode && promo === 'game' ? barisKode : ajak; // kode game menggantikan ajakan game umum
  return { 'Caption': `${isi}${tanyaCap}${ajakPanjang}\n\n${ajak2}${kaki}\n\n${tgBersih}`, 'Teks frame pertama': s(p.teks_frame_pertama) };
}
