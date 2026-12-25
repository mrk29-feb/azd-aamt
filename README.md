# Kos Tanggal Tua Studio

Dashboard statis (tanpa AI, tanpa server) untuk merakit komik carousel Instagram seri **Kos Tanggal Tua** di akun @littlefindsbylia.

Alur singkatnya: skill **penulis-kos-tanggal-tua** menulis skrip KOMIK v1 dan membuat gambar adegan tanpa teks. Dashboard ini menempelkan balon, narasi, SFX, judul, dan CTA, lalu mengekspor PNG 1080×1350 siap unggah.

## Status

- **Fase 1, tahap 1: Mode Adegan Penuh.** Sudah bisa dipakai.
- **Fitur produk (opsional).** Aktif hanya bila skrip memuat `PRODUK_AKTIF`/`PRODUK:`. Post tanpa produk tidak berubah.
- Mode modular (aset karakter + latar dari Pabrik Aset) menyusul. Untuk sementara slide modular tampil sebagai placeholder.

## Cara pakai

1. **Tulis skrip.** Pakai skill *penulis-kos-tanggal-tua*, lalu salin blok skripnya ke kotak **Skrip KOMIK v1**. Tombol *Contoh skrip* memuat contoh "Payung Cuma Pajangan".
2. **Cek validasi.** Merah berarti harus diperbaiki, kuning disarankan diperbaiki, biru hanya info.
3. **Masukkan gambar adegan.** Seret gambar adegan ke kotak gambar. Nama file seperti `01.png`, `slide01.jpg`, atau `adegan01.png` otomatis dicocokkan ke `GAMBAR=01`; bila tidak, pilih nomornya dari menu di bawah gambar. Margin, bingkai tipis, dan pita kosong dipotong otomatis.
4. **Tandai wajah dan mulut.** Klik sebuah slide untuk membuka editor:
   - pilih pembicara, mode *Tandai wajah*, lalu tarik kotak di wajahnya;
   - mode *Klik mulut*, lalu klik mulutnya (ekor balon menunjuk ke sana);
   - bila posisi teks kurang pas, mode *Geser teks* untuk menggesernya.
5. **Produk (bila ada).** Buka panel **Produk**, lalu klik kotak foto, seret file, atau tekan Ctrl+V untuk menempel screenshot. Tarik kotak di sekitar produk, biarkan *Hapus latar putih* aktif, lalu **Simpan**. Isi nama singkat dan tautan affiliate. Produk tampil sesuai `wadah=`:
   - `kartu_melayang`: kartu di samping karakter;
   - `sorotan`: latar diredupkan, produk besar di tengah;
   - `gelembung_pikir`: produk di awan pikir.
   Slide CTA otomatis memuat foto produk. Di editor, produk bisa digeser dan diubah ukurannya.
6. **Ekspor.** *Ekspor ZIP* menghasilkan `01.png … NN.png` + `caption.txt`. Di HP yang mendukung, tombol *Bagikan* langsung membuka menu share. Bila ada tautan produk, ZIP juga berisi `tautan.txt` untuk membalas DM.
7. **Reel.** Tombol *Reel* membuka pratinjau video 9:16 (gambar 4:5 di tengah, pita judul di atas). Gerakan dibuat otomatis dari urutan dialog, tanda wajah, dan beat. *Ekspor Reel* mengunduh MP4 1080×1920 tanpa suara; tambahkan musik dari Instagram. Paling andal di Chrome atau Edge di laptop.
8. **Simpan.** Pekerjaan tersimpan otomatis di browser. *Simpan proyek* mengunduh file `.komik.json` sebagai cadangan, dan *Buka proyek* memuatnya kembali.

## Aturan seri yang dicek dashboard

- Maksimal 2 teks per slide; balon idealnya di bawah 60 karakter (maksimal 90).
- Pak RT tidak pernah bicara, dan setiap post ditutup reaksi Pak RT.
- Emosi intensitas 3 hanya sekali, di punchline.
- Hanya ID dari katalog v1 (ada saran ejaan bila salah ketik).

## Struktur

```
index.html            halaman utama
data/katalog_v1.js    daftar ID resmi (harus sama dengan skill penulis)
data/gaya.js          warna, ukuran huruf, tanda akun
src/                  parser, validator, balon, adegan, renderer, ekspor, proyek, app
contoh/               contoh skrip
fonts/                Patrick Hand + Lilita One (lisensi OFL)
vendor/jszip.min.js   pembuat ZIP
```

Semua berjalan di browser. Tidak ada data yang dikirim ke server.

## Pabrik Lembar (`lembar.html`)

Pembuat worksheet dan planner bermerek tanpa AI. Satu klik menghasilkan PDF siap jual dan bahan promosinya.

1. **Pustaka ilustrasi.** Buat 39 gambar dari prompt di panel *Kelola pustaka* (tombol *Salin prompt*), simpan dengan nama file sesuai ID, lalu seret semuanya ke panel itu. Latar putih dihapus dan lembar ikon dipotong otomatis. Unduh cadangannya sesekali.
2. **Resep.** Pilih resep (Misi Libur Pipit, 20 Labirin, 15 Cari Kata, Tantangan Hemat 30 Hari, Discover Indonesia), lalu *Terapkan resep*.
3. **Atur.** Ubah judul, lini, bahasa (Indonesia, English, Dwibahasa), kertas (A4 atau US Letter), dan halaman. Klik *Atur* pada halaman untuk mengganti tema, tingkat, cerita, tokoh, atau instruksi. *Acak* membuat semua teka-teki baru.
4. **Ekspor.** *Unduh PDF* (produk lengkap dengan kunci jawaban dan sertifikat), *Unduh sampel* (cover + 3 lembar + ajakan), *Bahan promosi* (cover 4:5, thumbnail 1:1, 3 pratinjau, gambar tantangan, deskripsi, video tantangan 9:16).
5. **Simpan resep** menyimpan paket sebagai `.lembar.json` agar bisa dicetak ulang persis atau dibuat edisi baru.

Mesin saat ini (12): Labirin, Cari Kata, TTS bergambar, Sudoku bergambar, Sandi Rahasia, Berhitung, Menebalkan, Mengenal uang, Membaca jam, Pelacak (tabel bintang, jadwal, kebiasaan, Tantangan Hemat, anggaran), Bingo, Sertifikat.

Resep: Misi Libur Pipit, 20 Labirin, 15 Cari Kata, Siap Masuk SD, Kumpulan Teka-teki Pak RT, Tantangan Hemat 30 Hari, Discover Indonesia with Pipit.

## Studio Animasi (`animasi.html`)
Shorts 9:16 bersambung per musim (src/animasi/cerita.js), suara dari AI Studio, gambar dari Gemini.

- **Seri.** Pemilih *Seri* di bilah atas. Cerita Pak RT adalah seri pertama dan tetap memakai kunci penyimpanan lama (`c_kitab`, `c_eps`, `cm_<no>`), jadi data lama tidak dipindah. Tiap novel byLia bisa jadi seri sendiri lewat 📖 Kitab seri → *+ Seri novel (impor paket adegan)*; datanya di kunci `…__novel_<id>` dan `cm_novel_<id>_<no>`. Seri novel punya narator, gaya gambar, tingkat konten "Manis", adegan kunci di tab Ide, dan Shorts yang berhenti sebelum akhir cerita dengan ajakan membaca di KaryaKarsa / Google Play Books.
- **Format paket adegan** (ekspor Novela Studio): `/mnt/project-files/shared/format-paket-adegan-novel.md`. Impor menyaring adegan di luar `batas_aman`.
- **✨ Gerak hidup** (src/animasi/gerak.js): setiap gambar adegan bergerak otomatis. Kedalaman dibaca Depth Anything V2 (transformers.js), lalu shader WebGL membengkokkan gambar: paralaks kamera, tokoh latar depan bernapas dan bergoyang. Wajah dicari MediaPipe Face Landmarker (gambar penuh + potongan); bila ketemu, mata berkedip acak dan mulut wajah utama membuka mengikuti amplop suara. Hasil baca disimpan per gambar (`gerak_<sha1>` di IndexedDB). Tanpa model, kedalaman diperkirakan dari titik fokus. Bisa dinyalakan/dimatikan di ⚙️ Pengaturan (bawaan mati, video persis seperti sebelumnya). Saat nyala: kekuatan (halus/sedang/kuat), mulut (ikuti suara/hanya tokoh/mati), kedip. Tombol ✨ Lihat gerak di tab Gambar.
- **🗣 Mulut pembicara & suara per adegan** (v1.2): di 📖 Kitab seri tiap tokoh bisa diberi gambar line up pemeran (disimpan di browser, `c_pemeran`). Saat gerak hidup nyala dengan mulut "hanya tokoh yang sedang bicara", wajah di tiap gambar adegan dikenali dengan CLIP (`Xenova/clip-vit-base-patch32`) + warna, cadangannya urutan kiri–kanan dari prompt gambar, dan bisa dikoreksi manual di ✨ Lihat gerak (`m.pemeran`). Hanya mulut wajah pembicara yang bergerak; kalimat narator membuat semua mulut diam. Episode bisa memakai suara per adegan (`e.modeSuara = 'adegan'`, tiap adegan maks 2 suara, satu file audio per adegan). Episode lama bisa diubah ke per adegan tanpa mengulang gambar (naskah & audio lama dicadangkan di `e.cadangan`, bisa dikembalikan).
- **🔪 Editor kejam per detik** (v1.3, src/animasi/editor.js): tab 📝 Naskah punya langkah *2. Salin prompt editor kejam* (dikirim di percakapan AI yang sama). AI menilai naskah per detik dengan 8 kriteria (`hook` 0–3 detik, `judul` & frame pembuka, `eskalasi` tiap 8–10 detik, `taruhan`, `relatable`, `punchline`, `loop`, `cta` umpan + subscribe) dan nilai tiap adegan, lalu menulis ulang yang di bawah 8. Naskah yang ditempel tanpa `penilaian`, atau dengan nilai < 8, ditolak; dashboard juga menolak kalimat pertama > 8 kata dan memperingatkan adegan > 10 detik. Nilai disimpan di `e.editor` (bukan di `e.naskah`). Seri novel memakai kata-kata kriteria versi novel dengan kunci yang sama.
- **Riset viral, undian, kalender momen** (v1.3): di tab 💡 Ide, sama seperti Studio Episode (`periksaRiset`, `momenMendatang` diambil dari src/episode/riset.js). Topik viral per seri di `c_viral`, kombinasi A–C (topik viral × latar × jenis kejutan × tokoh fokus, tidak sama dengan 5 episode terakhir) di `c_kombo`; ide 1–3 wajib memakai kombinasi, pilihannya ikut ke episode (`e.komboDipilih`).
- **📈 Hasil nyata** (v1.3): angka 48 jam dari YouTube Studio per episode (`e.hasil`: penayangan, % ditonton vs digeser, rata-rata % dilihat, subscriber, catatan). Episode lama bisa *dinilai ulang* tanpa ditulis ulang (`e.editor.sumber = 'nilai_ulang'`). Tabel membandingkan nilai editor dengan angka, korelasi per kriteria, bobot per kriteria (`SET.bobotEditor`) untuk skor tertimbang, ambang kuat/lemah (`SET.ambangKuat`, `SET.ambangLemah`).
- **🔔 SUBSCRIBE 3 detik terakhir** (v1.3, Cerita Pak RT): tulisan SUBSCRIBE muncul sebelum kartu Bersambung, bisa dimatikan di ⚙️ Pengaturan (`SET.ctaSub`).
- Semua data baru ada di IndexedDB `kos-animasi`, jadi ikut *Cadangan semua*.
- **📺 Video panjang** (src/animasi/panjang.js): satu musim jadi satu video YouTube 1920×1080 dengan sisi kabur, narasi pembuka/jembatan/penutup, daftar bab, thumbnail 16:9, dan teks unggah. Render di Chrome laptop dalam dua tahap: tiap bagian ditulis ke folder kerja (`seg-<id>.v.bin`, `.a.bin`, `.json`; bagian yang tidak berubah dilewati), lalu *Satukan* menulis MP4 langsung ke file. Mode "cerita panjang baru" disiapkan di `MODE.cerita`, belum dibangun.

## Pabrik Cerita (`cerita.html`)

Dapur produk interaktif anak di pintu **Rumah Cerita** Taman Main. Tidak ada AI di dalam dasbor: prompt disalin ke Gemini atau Claude, hasil JSON ditempel kembali dan diperiksa.

Produk dan awalan kode (semua memakai angka sehingga tidak bentrok dengan kode Kotak Kado `NAMA-XXXX` maupun kode gerbang):

| Produk | Awalan | Isi |
|---|---|---|
| Cerita Petualangan Jilid 1 | `JLD1` | 3 petualangan × 3 bab, 20 akhir cerita, 12 benda, 6 lencana. Jilid berikutnya `JLD2`, `JLD3`, dan seterusnya |
| Kuis Kepribadian | `KUIS1` | kuis tokoh untuk anak (gratis dicoba) + Kuis Lima Sifat IPIP 50 butir untuk orang tua |
| Warnai lalu Hidup | `HIDUP1` | 4 lembar bertanda sudut, difoto lalu bergerak (lembar ikan gratis) |
| Buku Suaraku | `SUARA1` | 3 buku, anak merekam suaranya per halaman (buku pertama gratis) |
| Paket Rumah Cerita | `CERITA1` | semua di atas |

1. **Jilid cerita.** Jilid 1 bawaan ada di `data/cerita_jilid1.js`. Jilid baru: *Salin prompt jilid*, tempel hasil AI, *Periksa* (tidak ada jalan buntu, semua simpul terjangkau, benda didapat sebelum dipakai, tanpa tanda pisah panjang), lalu simpan.
2. **Gambar latar.** Salin prompt tiap latar ke Gemini, unggah hasilnya (otomatis 1600×900 WebP). Tanpa gambar, latar tampil dengan langit warna dan hiasan.
3. **Kode & Rilis.** Masukkan kata sandi utama yang sama dengan Pabrik Main, atur harga dan tautan lynk, lalu *Bangun & dorong*. Hanya folder `cerita/` dan `jilid-N/` di repo Taman Main yang diperbarui. Kunci Induk tetap hanya membuka tiga gerbang.
4. **Kartu akses, Promosi, Cadangan.** PDF A5 berisi kode dan QR, teks promosi lima kanal plus sampul 1080, dan cadangan JSON.

Isi kuis, lembar warnai, dan buku suara ada di `data/cerita_lain.js`. Mesin pelurus foto lembar warnai (`src/cerita/lembar_hidup.js`) disalin sama persis ke `taman-main/js/cerita_lembar.js`.

### Avatar tokoh
Tab **🧑 Tokoh** membaca Pustaka ilustrasi Pabrik Lembar di browser yang sama, memilih pose per suasana (biasa, senang, berpikir, kaget, bingung) untuk tiap tokoh dan si kecil (anak perempuan dan laki-laki), lalu mendorong `cerita/tokoh/` ke Taman Main. Tombol **Dorong avatar saja** tidak butuh kata sandi utama; Bangun & dorong juga ikut mengirimnya. Pose baru untuk Pak Irit, Bu Tagih, dan si kecil sudah ada di daftar pustaka (ID `pakirit_*`, `butagih_*`, `anak_perempuan_*`, `anak_laki_*`).

### Warnai lalu Hidup dan sampul
- Ada 14 lembar bawaan (data/cerita_lain.js), termasuk suasana baru `angkasa`. Ketuk lembar di tab Lainnya untuk melihat geraknya dengan warna contoh.
- Lembar tambahan: tab Lainnya > Tambah lembar. Salin prompt untuk AI atau unggah SVG sendiri, atur gerak tiap bagian dan titik putarnya, lalu Simpan. Lembar tersimpan di `S.lembarTambahan` (ikut cadangan) dan masuk ke HIDUP1 pada Bangun & dorong berikutnya (src/cerita/lembar_tambah.js).
- Sampul 1080 di tab Promosi memakai gambar tokoh utuh dari Pustaka ilustrasi Pabrik Lembar (pose Senang bila ada), dengan cadangan avatar yang sudah didorong ke Taman Main. Halaman /jilid-N/ membaca cerita/tokoh.json untuk menampilkan tokohnya.

### Kuis
KUIS1 berisi 4 kuis anak (tokoh Kos Tanggal Tua gratis dicoba, hewan Indonesia, cita-cita, kekuatan super) dan 3 kuis orang tua (Lima Sifat IPIP, gaya mengatur uang, gaya menemani bermain). Isinya di `data/cerita_lain.js` (`kuisAnak`, `kuisLain`, `kuisDewasa`).

## Studio Episode (`episode.html`)

Komik episodik ala Detective Conan untuk **carousel foto** (IG, FB, TikTok mode foto). Struktur: **Seri** (dunia + tokoh tetap) → **Volume** (satu genre) → **Episode** (tuntas, 12 slide 1080×1350). Tanpa AI di dalam dasbor: prompt disalin ke Gemini atau ChatGPT, jawaban JSON ditempel kembali dan diperiksa. Data di IndexedDB `kos-episode` (ikut 💾 Cadangan semua).

- **Mode seri.** *Kos Tanggal Tua* (Kitab bawaan Dodo, Tata, Bu Tagih, Pak Irit, Pak RT sebagai tokoh yang hanya punya balon pikiran, plus tamu) atau *Bebas* (6 slot tokoh kosong untuk seri sendiri). Latar episode bebas: kota lain, luar negeri, landmark.
- **Struktur 12 slide.** 1 sampul (judul, nomor episode, hook pertanyaan ditempel dasbor) · 2 kilas depan · 3 pembuka · 4–9 cerita · 10 ajak berkomentar ("Tebak pelakunya" untuk misteri) · 11 pengungkapan/punchline · 12 ajakan (dibuat dasbor, bisa dimatikan per seri). Halaman 2–11 berisi 1–4 panel dengan 9 kode tata panel (`src/episode/data.js` → `TATA`).
- **Genre berpola** (misteri, komedi, romansa, horor ringan, slice of life, petualangan, aksi): tiap genre punya pola per halaman dan aturan wajib (misteri: ≥3 petunjuk adil, ≥2 di halaman 4–6, ≥1 pengalih, pelaku tampil sebelum halaman 10).
- **Prompt terkunci** (`src/episode/prompt.js`): Kitab seri, volume/genre, latar, isu viral (diolah jadi parodi aman), arsip ringkasan episode sebelumnya (anti-pengulangan), aturan daya pikat, dan skema JSON tetap. Tahap 1: 3 ide → pilih. Tahap 2: naskah JSON.
- **Pemeriksa** (`src/episode/validasi.js`): jumlah halaman dan panel, kode tata, tokoh tak dikenal, dialog >10 kata, >2 balon per panel, tokoh diam yang bicara, hook akhir halaman, ajakan halaman 10, urutan petunjuk, kata terlarang, kemiripan dengan episode lama, kepadatan kata. Merah memblokir simpan dan dirangkum jadi **prompt perbaikan**. Ditambah *Uji daya pikat* (hook, splash, variasi shot dan tata).
- **Gambar.** Prompt pembuka (kunci gaya + tokoh + aturan tanpa teks) lalu 11 prompt halaman. Satu gambar Gemini = satu halaman penuh tanpa teks/balon. Unggah per baris atau seret banyak (angka di nama berkas = nomor halaman).
- **Rakit** (`src/episode/render.js`): balon bicara/teriak/bisik/pikir, keterangan, SFX, judul sampul, banner ajakan, nomor slide dan akun. Tata otomatis dari posisi tokoh di naskah; di editor bisa digeser, ekor dipindah, lebar/ukuran diubah (peringatan bila huruf < 32 px).
- **Ekspor.** ZIP `epNN-judul/01.jpg…12.jpg` + `caption.txt` + `naskah.json`, atau *Bagikan* langsung di HP.
- **Volume.** PDF 4:5 (sampul volume, daftar isi, halaman episode tercentang) untuk diproses di LARAYA, plus sampul volume JPG 1600×2000.
- **Flipbook (v1.2).** Tab ⬆️ Ekspor → *Kirim ke flipbook* (`src/episode/flipbook.js`, khusus seri Kos Tanggal Tua): mengirim slide yang dicentang plus halaman bonus khusus flipbook ke repo `ceritapakrt/game-kos` (folder `komik/vol-NN/ep-NN/`, data `komik/data/komik.json`), tampil di kos.littlefindsbylia.my.id/komik. Nomor volume dan nomor episode di dalam volume dipilih sendiri; kirim ulang mengganti isi episode itu, *Tarik dari flipbook* menghapusnya. Token GitHub fine-grained (hanya repo game-kos, Contents: Read and write) disimpan di `localStorage` kunci `rahasia_token_game_kos`, tidak ikut Cadangan. Pengaturan per episode di `ep.flipbook`, gambar bonus di IndexedDB `flipbonus__<episode>__<acak>`.
- **Contoh.** Tombol *Muat contoh naskah* di tab Naskah (`src/episode/contoh.js`, "Kasus Rendang yang Menghilang").
- **v1.1.** *Riset viral*: prompt menyuruh Gemini/ChatGPT mencari 10 topik ramai 7 hari terakhir (dengan tautan sumber dan tanggal); topik tanpa sumber atau lebih dari 14 hari ditolak, disimpan per seri (`seri.viral`). *Kombinasi wajib*: tiap ide diundi dari topik viral × latar × jenis kejutan × tokoh fokus, tidak sama dengan 5 episode terakhir (`ep.kombo`, `ep.komboDipilih`; `src/episode/riset.js`). *Kalender momen* 14 hari ke depan. *Alur wajib* di naskah (`alur`: tujuan, rintangan, tenggat, pembalikan hal 6, solusi palsu hal 9, kilas depan dari hal 7–9) dan langkah *Editor kejam* (`penilaian`: 8 kriteria + nilai per halaman, semua ≥ 8). Semua jawaban AI diminta dalam satu blok kode ```json. *Balon otomatis* membaca gambar (`bacaPeta`: kerapatan garis + warna kulit, `deteksiPanel`: garis panel hitam), memilih area paling kosong, huruf sebesar mungkin, urutan baca, ekor ke sisi pembicara, tanpa tumpang tindih; slide yang digeser manual ditandai `ep.manual` dan tidak ditimpa saat gambar diganti.
- **v1.3.** *Versi bersih*: item khusus media sosial (banner ajakan komentar, ditandai `sosmed`; banner lama dianggap sosmed) dan nomor slide tidak ikut di versi bersih. Flipbook dan PDF volume selalu bersih; Ekspor punya ZIP carousel dan ZIP bersih; Rakit bisa melihat kedua versi; slide 12 bawaan tidak ikut flipbook. *Balon fleksibel*: peta kepala (kulit diperlebar ke atas untuk rambut/kerudung) dijauhi tata otomatis; mode 🛡️ *Tandai area penting* per slide (`ep.lindung[no]`) dihindari tata otomatis; tombol 🔀 *Cari tempat lain*, A−/A＋, pegangan sentuh lebih besar di HP; prompt gambar meminta wajah dan benda penting hanya di 70% bawah panel.

## Studio Kos (`kos.html`) · v2.3

Studio video 3D membulat untuk niche "Drama sehari-hari, diceritakan kucing paling judes se-kos", empat langkah: **Cerita**, **Suara** (Gemini), **Video** (adegan 3D dipilih otomatis, pratinjau, MP4), **Kirim**. Shorts 9:16 dan video panjang 16:9 memakai tata kamera masing-masing dari data adegan yang sama.

**v2.3 (24 Des 2026), patokan cerita "Kapan?"**

- **Patokan:** naskah "Kapan?" ada di `patokan.js`. Bab 1 dan 5 ikut utuh di prompt video panjang, ringkasannya di prompt Shorts. Tiap cerita: satu hal yang semua orang alami, satu hal kecil yang terulang (`ulangan`: apa, akhir) dan berubah arti di akhir, akhir boleh menyentuh, lalu satu lelucon pendek. Contoh di `teladan.js` diganti semuanya; "Tahun Baru Menolak Datang" menjadi contoh yang ditolak.
- **Baru di `ramu.js`:** bentuk `ulang`, jenis akhir `arti`, genre `hangat`, `nilaiRumit` (kejadian mustahil, aturan yang harus dihafal, terlalu banyak menerangkan) dan `hitungUlang`.
- **Video panjang 4 sampai 8 menit:** naskahnya ditulis utuh di langkah cerita (450 sampai 920 kata, 4 sampai 5 bab), akhirnya boleh satu adegan beberapa kalimat. Paket adegan datang satu blok JSON per bab dan digabung `gabungBagian`. Jawaban yang terpotong disimpan di `EP.bagianPaket` dan bisa dilanjutkan. Paket satu blok cara lama tetap diterima.
- **Pemeriksa:** "lalu" sesekali tidak ditegur, kemiripan hanya dibandingkan dengan naskah yang sepadan panjangnya. Cerita panjang gaya lama (kerangka) tetap dipanjangkan di paket.
- Contoh baru: "Kapan?" (naskah) dan "Mulai Senin" (Shorts). Gambar paket lama sama persis. Kembali ke v2.2: ambil `src/kos3d` dari commit `14be11c`, lalu naikkan `?v=` app3d.js di `kos.html`.

**v2.2 (24 Des 2026), cerita sehari-hari**

- **Cerita:** uang tidak lagi wajib. Tiap cerita punya taruhan (uang, muka, atau hati), kalimat pertama paling banyak 8 kata dengan satu hal ganjil (`nilaiHook` di `ramu.js`), paling sedikit satu warga kos, dan ditutup satu sindiran Pak RT. Tiap akhir datang bersama sindirannya. Enam cerita teladan di `teladan.js` diacak di prompt.
- **Tokoh acak:** tamu di paket baru (`versi` 22) digambar dari kolom `tampilan`: rambut, penutup kepala, baju, badan, dan ciri (`TamuRinci`). Tamu di paket lama tetap memakai gambar lama.
- **Tempat bebas:** kampus, pasar, kantor, halte, perumahan, mal (`tempat3d.js`). Tempat lain dirakit dari kolom `tempat_baru` (`rakit3d.js`) dan disimpan di paket dengan id `x_...`.
- **14 benda baru:** laptop, undangan, sandal sebelah, tiket, tugas yang dijilid, dan lainnya.
- **Ajakan:** "Like & subscribe" atau "Like & ikuti" di atas kalimat terakhir, mengikuti tujuan unggah per akun. Bisa diubah di Pengaturan dan dimatikan per video.
- **Panjang Shorts:** rentang di Pengaturan (bawaan 35 sampai 70 detik) ikut mengatur prompt dan pemeriksa.
- **Sisipan layar** (`layar3d.js`): jenis adegan `layar` memutar rekaman layar HP. Rekaman dipecah menjadi gambar saat dimasukkan dan disimpan di `layar__<ep>__<r>`, ikut cadangan.
- Paket lama digambar persis sama. Kembali ke v2.1.1: commit `ea3fe5a`.

**v2.1.1 (23 Des 2026), tahan putus di tablet**

- `gpu3d.js` menjaga sambungan kartu grafis: pratinjau diringankan di tablet dan HP (gambar lebih kecil, 20 per detik), memori yang tidak dipakai dilepas, dan bila 3D terputus disambung lagi sendiri dari detik yang sama.
- `render3d.js` membuat MP4: bila terputus, mundur ke potongan 2 detik terakhir yang utuh lalu lanjut. File yang tidak utuh tidak pernah diunduhkan. Mutu gambar MP4 dan sampul tetap.

**v2.1 (23 Des 2026)**
- **Cerita, tiga kali tempel:** 15 premis (klik sampai 3), cerita lengkap dengan 3 pembuka dan 5 akhir, lalu paket adegan. Satu prompt paket untuk semua cerita Shorts, jawabannya otomatis menjadi episode masing-masing. Video panjang satu prompt per cerita, dengan peta penasaran per bab. Uji tebak akhir tidak wajib untuk Shorts, disarankan untuk video panjang. Cerita sendiri tetap bisa langsung ditempel.
- **8 genre dan 6 bentuk cerita** (`ramu.js`), **penjaga variasi** (tokoh utama maks 3 dari 5, jenis akhir maks 2 dari 5, `alur3d.js`).
- **Jeda komedi** (`jeda3d.js`): diam 0,6 detik sebelum baris lucu terakhir, sama untuk suara API, manual, dan pratinjau. Kolom `tahan` di paket. Musik berhenti di titik itu saja.
- **Kode dua game** (`kode3d.js`): kode didaftarkan ke `kode/daftar.json` di repo `ceritapakrt/game-kos`, dibaca Bertahan Sampai Gajian dan Mampir Dulu!. Kode yang belum terdaftar tidak ditampilkan di video. Pendaftaran baru diterima bila daftar di repo bertanda `siap`, yaitu setelah game v1.5 tayang. Token GitHub disimpan di localStorage `rahasia_token_game_kos` (sama dengan flipbook Studio Episode), tidak ikut cadangan atau ZIP.
- **Kirim:** kartu penutup terpisah untuk Shorts (bawaan mati) dan video panjang (bawaan nyala), daftar periksa unggah, penanda barang, bukti karya ZIP (`bukti.js`), angka setelah 7 hari. Tiap bab yang dipotong menjadi Shorts punya sampul, teks, centang, dan angkanya sendiri.
- **Pengaturan:** Hasil dan pola (tampil dari 6 video, masuk prompt dari 10), Penjaga variasi, Barang. Studio mengingatkan bila cadangan terakhir lebih dari 7 hari.

- Kode ada di `src/kos3d/`: `tokoh3d.js`, `benda3d.js`, `set3d.js` (pustaka 3D), `adegan3d.js` (32 jenis adegan dan kamera), `mesin3d.js` (gambar tiap detik), `naskah.js` dan `alur3d.js` (prompt dan pemeriksa), `app3d.js` (halaman). Suara, sinkron, musik, dan MP4 memakai mesin di `src/kos/`.
- Data memakai kunci `eps3d`, `kitab3d`, `set3d`, `aktif3d` di basis data `studio-kos` yang sama, jadi cadangan lama dan baru tetap kompatibel.
- Setelah mengubah modul, naikkan angka `?v=` di semua yang mengimpornya.
- `kos.html?tanpa3d` menjalankan seluruh alur dengan gambar polos di browser tanpa WebGL, hanya untuk uji.
- Pustaka: three.js r188 (`vendor/three-kos.min.js`, lisensi MIT di `vendor/three.LICENSE`).

## Pabrik Reseller (`reseller.html`) · v2.2.1

**v2.2.1 (25 Des 2026)**
- **Sisa coretan di pinggir ikon pustaka** dibersihkan saat menggambar (`R.bersihkanIkon`, `R.ikonPustaka` di `dasar.js`). Pustaka yang sudah diunggah tidak diubah dan tidak perlu diunggah ulang. Berlaku hanya di Pabrik Reseller.
- **Lembar Mengenal uang:** Ayo belanja, kembalian, dan label harga hanya memakai barang di `HARGA_WAJAR` (`format_b.js`) dengan rentang harga rupiah dan dolar masing-masing. Pilihan uang di Ayo belanja selalu punya satu jawaban pas.

**v2.2 (25 Des 2026), siap peluncuran 28 Desember**
- **Ajakan komentar:** semua slide, reels, pin, bio, dan teks mengajak "tulis nama tokomu di komentar"; DM kata TOKO menjadi cadangan. Jam balas diatur di menu Promosi → Tahap dan bahan.
- **Paket contoh** (`Q.contoh`, `Q.contohSampul`, `Q.contohHalaman` di `promosi.js`): satu nama toko menjadi empat JPG, yaitu dua sampul dan dua lembar halaman dalam. Pilihannya dicatat di localStorage `ktt-reseller-contoh`, jadi nama yang sama selalu mendapat tampilan yang sama, dan tombol Kit pilihan 1 atau 2 mengisi menu Produksi dengan tampilan itu.
- **Nama calon pembeli tidak pernah masuk ke slide.** Slide dan reels memakai nama karangan (`Q.atur.toko`), Paket contoh dan Sampul Kilat memakai `Q.atur.calon`.
- **Sisa tempat perintis** baru tampil di materi setelah ada edisi perintis pertama di Riwayat (`Q.sisaTampil`).
- **Standar dibuka.** Paket musiman bawaan (Ramadan, Imlek, Iduladha) ditahan sampai kotak "Sudah diperiksa" dicentang di menu Produksi (`P.ditahan`, localStorage `ktt-reseller-diperiksa`). Selama ditahan: tidak bisa dibuat kit, tidak menjadi bonus, dan teks jualannya tertutup.
- **MULAI-30-MENIT.pdf** (`P.dokumenMulai`) ikut di ZIP panduan setiap kit.
- Jaminan uang kembali sebelum kit dibuat hanya muncul di teks lynk.id bila dicentang (bawaan: mati). 
- **Lisensi Standar dan musiman tanpa nama toko:** boleh dijual ke pemakai dengan harga bebas, hak jual ulangnya tidak lagi diteruskan ke pembeli (`P.kalimatPemakai`). Lisensi Nama Toko dan kit contoh gratis tidak berubah.
- Kembali ke v2.1: ambil `reseller.html` dan `src/reseller` dari commit `b3aeb40`.

## Studio Kos lama, arsip 2D (`kos-arsip.html`) · v1.3.2

**v1.3.0 (21 Des 2026):** watermark atas lebih tembus pandang dan lebih tinggi (atur di 🏷️ Watermark), judul detik pertama selalu di bawah watermark; kartu penutup 3 detik (IKUTI/SUBSCRIBE + kode game episode, teks + efek, tanpa suara baru; kode per episode di 🎬 Produksi, daftar `KODE_GAME` di src/kos/data.js sama dengan js/kode.js di repo game-kos); kata subtitle mengikuti suara asli (jeda diam di dalam baris dilewati, `waktuKataSuara` di audio.js); efek pembuka di detik 0 (efek bawaan sintetis bila file efek belum diunggah); caption semua platform memuat pertanyaan A/B penutup dan kode game; uji tiga penonton lolos bila ≥2 penonton menangkap inti + "oh iya" (baris bingung jadi saran); prompt naskah memuat aturan kejelasan + cek mandiri dan satu revisi; 🔁 Penyesuaian suara hanya meminta ucapan (bisa dari file jawaban) dan tidak terhalang masalah lama naskah.

Konsep baru Kos Tanggal Tua (kanal YouTube "Kos Tanggal Tua"): **satu naskah → Shorts vertikal 1080×1920 2–3 menit dengan animasi 2D bergerak + teks semua platform + episode komik**. Tanpa AI di dalam dasbor (prompt disalin ke ChatGPT/Gemini/AI Studio). Data di IndexedDB `studio-kos` (ikut 💾 Cadangan semua). Studio Animasi lama tetap ada sebagai arsip.

- **📖 Kitab** (src/kos/data.js): dunia, Gang Kenanga, tokoh dengan watak (ingin/cela/sisi lembut), suara terkunci (Pak RT narator Achird, Dodo Puck, Tata Leda, Bu Tagih Kore, Pak Irit Gacrux, Mbah Kapan Vindemiatrix; bisa diubah), figuran + 3 slot tamu, 13 lokasi, 20 benda, volume (Vol.2 "Rahasia Tetangga" aktif), kitab warna 5 palet (maks 2 per episode).
- **🧩 Pustaka aset** (src/kos/aset.js): paket tokoh = pose A + 7 wajah (biasa = pose A, setengah, lebar, merem, kaget, curiga, senang) dengan posisi kepala sama; kucing punya paket sendiri; lokasi 16:9 siang+malam; benda latar hijau. Prompt per **gelombang maks 10 gambar**; seret semua hasil sekaligus, nama otomatis menurut urutan, kisi bisa digeser untuk menukar. Latar hijau dihapus, ukuran disamakan dengan pose A, posisi kepala dicek dan digeser otomatis, sendi dihitung otomatis (bisa diatur: 🦴 Atur sendi), ▶ Lihat gerak. ZIP aset bernama + impor. *Muat aset awal* memuat Dodo (5 gambar), Pak RT (3), dan 8 latar lama tegak dari `contoh/kos/`.
- **💡 Ide**: tiga sumber (keresahan sehari-hari = utama, tren viral dengan jembatan perilaku wajib + uji "tetap jalan tanpa tren", tema volume), pola judul "[tokoh] [fakta], kok [kejanggalan]?", juri Gemini (min 8 tiap kriteria), gerbang **uji 3 detik**.
- **📝 Naskah & suara** (src/kos/prompt.js, validasi.js, audio.js): satu paket JSON (`format: paket-kos`) berisi adegan, ucapan dengan arahan gaya per baris, judul/deskripsi/komentar YouTube, caption IG/TikTok/FB, beat komik, label. Pemeriksa + prompt perbaikan; aset yang belum ada ditandai sebelum produksi; juri paket Gemini + prompt revisi. Suara dipecah jadi blok ≤ 2 penutur (biasanya 1 blok), `[jeda panjang]` antar adegan; WAV digabung, disamakan keras suaranya, dipotong otomatis di jeda, garis potong bisa digeser.
- **🎙️ Suara lewat API (v1.1.1, src/kos/tts.js)**: kunci API Gemini milik Bapak ditempel sekali (localStorage `rahasia_gemini_key`, tidak ikut cadangan), tombol 🎙️ Buat suara memanggil `gemini-3.8-flash-tts` per adegan (maks 2 suara per potongan, `speech_metadata` penutur + gaya per baris), menyimpan tiap potongan (`tts__<ep>__<i>`, bisa dibuat ulang satu per satu, sidik naskah mendeteksi perubahan), menggabung dengan jeda 1,5 detik antar adegan, lalu memotong otomatis. Batas per menit ditunggu otomatis; kunci salah, kuota harian, dan model tidak ditemukan diberi pesan jelas. Cara manual tetap ada (dilipat). `EP.audio.mode` = `api` atau `manual`; data lama tetap terbaca.
- **v1.1.3**: cara manual mengikuti Playground AI Studio baru (dikelompokkan per adegan, tiap speech block punya label Speaker, tombol salin Style dan Teks, baris narator berurutan digabung, `<long pause>` di akhir adegan, satu WAV); naskah narator dominan (80–90% kata, maks 1 suara tamu, sela ≤ 8 kata) di prompt, pemeriksa, dan juri (`porsi_narator`); mulut mengikuti amplop rata-rata 1/6 detik (maks 6 ganti per detik) dan gerak bicara lebih pelan; pemotong suara v2 (jeda antar adegan sebagai jangkar, batas baris dicari di dekat posisi harapan dari panjang teks, jeda tengah kalimat diabaikan) + panel cek potongan (▶, −0,1/+0,1 detik, tanda kuning bila durasi tidak cocok) dan tombol Potong ulang suara.
- **v1.1.4**: pemotong suara v3 (batas blok/potongan API pasti dari penggabungan; adegan di dalam satu WAV dipilih sekaligus dengan pemrograman dinamis dari jeda panjang + perkiraan durasi; di dalam adegan teks dipecah per kalimat lalu dicocokkan ke deretan jeda), tanda kuning dua arah terhadap laju median episode (< 70% atau > 145%), mode 👆 Ketuk saat kalimat mulai (Spasi, per adegan), dan 🔁 Penyesuaian suara (prompt ubah paket lama jadi narator dominan; naskah, nilai, dan suara lama dicadangkan di `EP.cadangan` + blob `bak__<cap>__…`, bisa dikembalikan).
- **v1.1.5**: pilihan format per episode (📱 Shorts 9:16, target 90–150 detik, merah di atas 170; 🖥️ video panjang 16:9, 4–8 menit dengan bab) yang ikut mengatur prompt ide, naskah, juri, ukuran video, dan teks unggah (YouTube panjang memuat daftar bab bertanda waktu); kunci 16:9 dibuka dengan tata letak lebar; latar tegak di video lebar otomatis dipotong tengah dan diperbesar, versi lebar dari slot yang sama langsung dipakai, plus prompt Gemini untuk memperlebar latar lama; ⏱️ Durasi video di Produksi: rapatkan jeda (dalam adegan > 0,5 detik jadi 0,45; antar adegan 0,8), kecepatan 1,05×/1,1× tanpa ubah nada (WSOLA), dan lewati adegan, semuanya dihitung ulang dari suara asli (`EP.rapat`) sehingga bisa dimatikan lagi, garis potong dan teks layar ikut dipetakan; perkiraan durasi belajar kecepatan bicara per penutur dari episode yang sudah bersuara.
- **v1.1.6**: tanpa remang bawaan (latar malam tampil apa adanya, tokoh hanya diberi cahaya lampu hangat; efek gelap hanya untuk suasana `gelap` di naskah, atau bila adegan malam terpaksa memakai latar siang); 🎨 Tampilan di Produksi: kecerahan per episode (`EP.terang`) dan sisipan benda maksimal 2 otomatis (twist dulu, lalu eskalasi, yang gambarnya ada), bisa dipilih per adegan (`EP.sisipanPilih`); sisipan baru: latar sedikit buram tanpa lapisan putih, sorot cahaya lembut, benda muncul halus; buram latar memakai filter blur kanvas (cadangan: perkecil bertahap) sehingga tidak pecah kotak-kotak; prompt naskah dan juri membatasi sisipan 2 per episode.
- **v1.1.7**: tokoh berbawahan rok/daster/sarung memakai kaki dari gambar asli (betis di bawah rok tidak hilang; pilihan Bawahan dan Tinggi per tokoh di 🧩 Pustaka aset, anak otomatis 76%); tangan membawa barang yang dipegangnya (piksel yang menyambung ke telapak, dibuang dari badan supaya tidak dobel); panjang lengan dikunci ≤ 32% tinggi dan tunjukan dibatasi ruang ke tokoh sebelah; jarak minimum antar-tokoh sesuai lebar badan (diperkecil bila tidak muat), shot sedang 3 tokoh lebih lebar; teks kata per kata pindah ke bawah kaki tokoh (lantai 76% tinggi layar, teks 80,5%); latar selalu menutup layar (tidak ada pinggiran gelap); pose diam santai (siku sedikit menekuk, ayunan pelan beda tiap tokoh); prompt naskah: tokoh di layar harus cocok dengan narasi.
- **v1.1.8**: sendi otomatis dibaca dari bentuk tiap tokoh (lengan = bagian terluar yang terpisah dari badan, ujungnya = ujung telapak), jadi lengan anak atau tokoh berkepala besar sesuai gambarnya; sendi otomatis lama dibaca ulang saat dimuat, geseran manual tidak disentuh (`rig.manual`); lengan baju pendek dikenali dari warna dan digambar sampai ujung lengan baju dengan garis ujungnya; isi tabung lengan/kaki dikurangi tebal garis (tidak lagi setebal tabung); tokoh berpijak di garis telapak sepatu (bayangan tipis di gambar diabaikan) dengan bayangan kontak lembut; garis lantai per gambar latar (bawaan 78% latar tegak, 84% latar lebar, bisa digeser lewat ↕ lantai di Pustaka aset), latar diposisikan/diperbesar sedikit supaya garis itu jatuh di garis pijak layar; kamera tidak terseret tokoh yang sedang masuk; shot sedang 3 tokoh lebih lebar.
- **v1.2.0**: alur cerita baru untuk episode berikutnya (Ep1/Ep2 tidak diubah): ide wajib punya "yang janggal, semua mengira, ternyata, momen oh iya"; naskah lima ketukan (kejanggalan, dugaan, petunjuk, jawaban, penutup), satu misteri, narator maks 12 kata per kalimat, kolom `inti`; juri diganti uji tiga penonton (Raka, Sinta, Bu Rina) yang menceritakan ulang, menandai baris membingungkan, dan dicek cocok dengan inti; suara baru terbuka setelah Bapak mencentang cek terakhir. Gerak aman: berdiri, bicara, dan tokoh berok/daster/sarung bergeser memakai gambar asli utuh (kaki tidak bergelombang, rok tidak terbelah); tangan hanya tiga keadaan (di samping, menunjuk setinggi dada, dua tangan sedikit terbuka saat kaget), tidak ada tangan di atas kepala; lengan dan kaki yang bergerak adalah potongan gambar asli yang diputar pada sendinya (tidak ada lengan/kaki vektor), bekas potongan diberi garis tepi, tepi rok yang tertutup tangan disambung; tangan yang memegang barang besar tidak dipakai menunjuk.
- **v1.2.1**: pilihan ukuran file render: 1080p hemat (bawaan, ± 25–30 MB per menit), 720p (± 16–20 MB per menit), 1080p kualitas tinggi (seperti sebelumnya); pembuat sampul tiga variasi (wajah tokoh utama dengan ekspresi kuat sebagai stiker, benda petunjuk berbingkai dengan lingkaran merah, teks 3–5 kata dari kejanggalan judul dengan satu kata kuning, latar adegan diburamkan dan dicerahkan), 1080×1920 untuk Shorts dan 1280×720 untuk video panjang, bisa disisipkan 0,5 detik di awal video; teks selaras suara: pengenal suara Whisper (whisper-base, ±75 MB sekali unduh, berjalan di browser) mengenali kalimat, studio mencocokkan kata dengan naskah lalu menempel awal baris ke jeda terdekat; baris yang tidak yakin ditandai kuning; otomatis untuk naskah baru, tombol 🎯 untuk episode lain; permintaan suara Gemini untuk naskah baru meminta jeda jelas antar kalimat (naskah lama tidak berubah).
- **v1.2.2**: watermark seperti Studio Animasi: logo bulat (bawaan wajah Pak RT dari sprite narator, bisa diganti) dan @littlefindsbylia di kiri atas sepanjang video, memudar saat kotak "TULIS DI KOMENTAR" muncul; tanda samar kecil (26%) yang pindah tempat tiap adegan, dipilih yang tidak mengenai kepala tokoh dan tidak muncul di shot dekat/sisipan; sampul tanpa watermark; pengaturan di 🎨 Tampilan → 🏷️ Watermark, berlaku untuk semua episode.
- **🎬 Produksi** (src/kos/tokoh.js, produksi.js): tokoh gabungan (kepala komik raster dengan wajah ditukar, badan komik raster, lengan/kaki vektor warna sampel), kaki terkunci di lantai (IK, fase dari jarak tempuh), easing, rambut/tali hoodie bergoyang, mulut hanya pada penutur; adegan berkelompok jalan bersama; latar berlapis dengan kamera lebar/sedang/dekat (latar buram), sisipan benda, kabut/partikel/kedip/hujan, kitab warna, teks besar kata per kata, teks frame pertama, pertanyaan penutup; musik per suasana (turun saat ada ucapan) dan efek. Render MP4 dengan satu VideoEncoder untuk seluruh video (v1.1.2; versi sebelumnya menyambung potongan per adegan dari encoder berbeda dan rusak di sambungan), cadangan WebM. Pratinjau menggambar tokoh di kanvas seukuran pratinjau (sekitar 3,5 kali lebih ringan); waktu teks, mulut, dan suara sama persis dengan render. Kanvas 16:9 disiapkan, opsinya masih terkunci.
- **⬆️ Kirim** (src/kos/kirim.js): teks per platform, kuota promosi otomatis (produk digital hanya IG maks 1 dari 5, game/komik maks 1 dari 3 per platform), log unggahan.
- **📚 Komik** (src/kos/komik.js): beat komik → episode baru di Studio Episode (seri Kos Tanggal Tua, IndexedDB `kos-episode`), lanjut ke flipbook seperti biasa.
- **🗂️ Cadangan** (src/kos/cadangan.js): ekspor/impor ZIP Studio Kos, dipecah otomatis per ±380 MB.
- Tidak ada tab Hasil: tiap episode menyimpan label (sumber ide, tamu, lokasi) untuk evaluasi dari data platform.
