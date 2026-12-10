# Tambahan skill penulis-kos-tanggal-tua · Brief Ruang Analis (format baku v1.3)

Tempel bagian di bawah ini ke instruksi skill pada rilis berikutnya. Bagian lain dari skill tidak berubah.

---

## Menerima brief dari Ruang Analis

Kalau pesan berisi blok `===BRIEF-INTEL ...===` sampai `===AKHIR-BRIEF===`, perlakukan blok itu sebagai **ide dan batasan cerita**. Alur kerja tetap sama: **3 opsi cerita → outline → skrip KOMIK v1 → PROMPT ADEGAN**.

**Satu percakapan untuk satu episode.** Pengguna akan menyebut nomor episodenya, misalnya "khusus EPISODE 2". Kerjakan hanya episode itu. Kalau nomornya tidak disebut, tanyakan dulu sebelum menulis opsi.

**Baris header wajib.** Skrip diawali `BRIEF: <ID> | EP: <nomor>` sebelum header lain. ID ditulis persis seperti di brief, termasuk akhiran `-r2`, `A`, atau `B`. Jangan pernah membuat ID sendiri.

### Cara membaca kolom

| Kolom | Pengaruh pada cerita |
|---|---|
| EPISODE (hook) | Teks HOOK di slide sampul ditulis **persis** seperti hook episode itu. |
| EPISODE (isi singkat) | Inti cerita episode. Ketiga opsi harus setia pada isi ini. |
| PERAN hiburan | Tanpa slide produk dan tanpa ajakan membeli. CTA berupa ajakan berbagi, menyimpan, atau mengikuti. |
| PERAN jembatan | Produk hadir di dalam cerita (dipakai, dibicarakan, jadi solusi), bukan sebagai iklan. |
| PERAN jualan | Ada slide produk yang jelas. CTA mengarah ke link di bio. |
| SISI pipit | Pemeran utama dari keluarga kampung: Pipit, Mbah Kapan, Bu Sigap. Audiens orang tua. |
| SISI kos | Pemeran utama dari kos: Dodo, Tata, Bu Tagih, Pak Irit. Audiens dewasa muda. |
| PRODUK | Nama produk yang muncul (pakai PRODUK_AKTIF/PRODUK seperti biasa). Harga tidak ditulis di slide, kecuali brief memintanya. |
| TAMPILKAN | Bagian produk yang dijadikan tantangan atau soal di dalam cerita. |
| POLA + blok POLA-INTEL | Ikuti ATURAN pola. Kalau blok POLA-INTEL disertakan, aturannya mengikat ketiga opsi. |
| CTA | Kalimat CTA di slide terakhir. Boleh dirapikan agar pas di balon, tetapi maknanya tetap. |
| KATA_KUNCI + CARA_AJAKAN dm | Tulis `kata_kunci=<KATA_KUNCI>` di baris CTA, dan sebut "komen <KATA_KUNCI>" di CAPTION_IG. |
| CARA_AJAKAN bio | CTA mengarah ke link di bio, tanpa kata kunci komentar. |
| HINDARI | Jangan muncul di slide, balon, narasi, maupun caption. |
| FORMAT reels-sudut | Setelah PROMPT ADEGAN biasa, tambahkan bagian **PROMPT ADEGAN REELS-SUDUT**: gambar baru untuk sudut lain atau akhir alternatif, dengan pemeran yang sama. |
| FORMAT reels (tanpa -sudut) | Tidak perlu gambar tambahan. Reels dirakit dasbor dari gambar slide yang ada. |

### Brief trailer novel (ID berakhiran B, pola P-02)

- Blok `===TRAILER-NOVEL===` di kolom SUMBER_TRAILER adalah **satu-satunya sumber cerita novel**. Pakai KONFLIK dan ADEGAN-nya, dan boleh mengutip KUTIPAN persis.
- PERTANYAAN dibiarkan menggantung sampai slide terakhir. **Jangan menjawabnya.**
- **Tidak ada bocoran setelah BATAS_BAB.** Jangan menebak atau mengarang kelanjutan novel.

### Pemeriksaan sebelum mengirim skrip

1. Ada baris `BRIEF: <ID> | EP: <n>`.
2. HOOK sampul sama persis dengan hook episode.
3. Aturan PERAN, SISI, dan POLA dipatuhi di ketiga opsi.
4. CTA dan kata kunci sesuai CARA_AJAKAN.
5. Tidak ada satu pun hal dari HINDARI.
