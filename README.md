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
