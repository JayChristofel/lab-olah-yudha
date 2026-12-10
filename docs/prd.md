# PRD — PSOIW Dashboard

> Product Requirements Document · Papua Strategic–Operational Integrated Wargame
> Versi 2.0 · 10 Desember 2026 · Status: **DRAFT untuk review**
> Pemilik produk: JC · Penyelenggara: Satuan Tugas Khusus Garuda

**Dokumen terkait:**

| Dokumen | Isi |
|---|---|
| `implementation-plan.md` | Cara membangun dan jadwal |
| `database.md` | Skema data |
| `security.md` | Kontrol keamanan |
| `ui-ux-design.md` | Desain antarmuka |
| `stitch-prompts.md` | Prompt Google Stitch |

ID requirement (`FR-*`, `NFR-*`, `CNT-*`) dipakai di seluruh dokumen.

### Riwayat perubahan

| Versi | Perubahan |
|---|---|
| 2.0 | **Pivot produk.** Dari platform yang menjalankan wargame (inject ke kelompok, formulir peserta, skenario bercabang, Sel Simulasi) menjadi **dashboard** yang menampilkan gambaran utuh latihan PSOIW. Peserta tidak memakai aplikasi untuk bekerja. Data diinput operator dan evaluator |
| 1.0 | Platform latihan lengkap (diarsipkan) |

---

## 1. Ringkasan

PSOIW Dashboard adalah dashboard situasi untuk latihan *Master Design Wargaming PSOIW Papua (Opsi B)*: tabletop exercise antarlembaga selama 1 hari, 4 babak, 7 kelompok, 28 sektor, enam provinsi.

Latihannya tetap berjalan seperti di deck: kartu inject, diskusi kelompok, formulir kertas, dan presentasi. Dashboard berfungsi sebagai **satu layar kebenaran** bagi pimpinan, pengendali, dan evaluator: babak yang sedang berjalan, inject yang sudah dirilis, kondisi enam provinsi dalam skenario, keputusan setiap kelompok, koordinasi lintas sektor, dampak terhadap masyarakat, nilai evaluasi, dan kesiapan produk akhir.

Data dimasukkan lewat **Panel Operator** (pengendali/sekretariat) dan **Panel Evaluator**. Struktur latihan (babak, inject, kelompok, sektor, rubrik) diimpor dari **paket skenario** yang dikonversi dari deck.

## 2. Masalah

Masalah yang dijawab, diturunkan dari deck:

| # | Masalah | Bukti di deck |
|---|---|---|
| M1 | Pimpinan tidak punya satu gambaran utuh selama latihan. Informasi tersebar di 7 meja kelompok dan lembar kertas | Slide 6, 20: keputusan mengalir lewat sekretariat |
| M2 | Status babak, inject, dan waktu tidak terlihat bersama | Slide 12, 21: rundown 14 baris dan 4 inject |
| M3 | Koordinasi lintas sektor dan dampak masyarakat baru terekap di akhir | Slide 28–29: Form 4 dan Form 5 |
| M4 | Nilai evaluasi dihitung manual di akhir hari | Slide 32–34: 7 aspek berbobot, rumus Σ |
| M5 | Kesiapan 10 produk akhir dan 10 kriteria keberhasilan tidak terpantau | Slide 37–38 |
| M6 | Persiapan H-7 sampai H tidak punya alat pantau | Slide 39–40 |

## 3. Tujuan dan non-tujuan

### 3.1 Tujuan

| ID | Tujuan | Ukuran |
|---|---|---|
| G1 | Pimpinan memahami situasi latihan dalam ≤ 30 detik dari layar Ringkasan | Uji tugas: 5/5 pimpinan menjawab "babak berapa, apa isu utamanya, keputusan apa yang menunggu" |
| G2 | Data di dashboard selalu segar | Data yang diinput operator tampil di semua layar ≤ 2 detik (p95) |
| G3 | Keputusan kelompok terekam terstruktur | ≥ 90% keputusan yang dipresentasikan tercatat dengan 5 unsur |
| G4 | Nilai evaluasi tersedia otomatis | Nilai akhir per kelompok muncul segera setelah skor terakhir diinput |
| G5 | Produk akhir siap saat penutupan | Ekspor ringkasan dan data ≤ 5 menit setelah latihan selesai |
| G6 | Mudah dipakai | SUS ≥ 80. Operator baru bisa input keputusan tanpa pelatihan > 15 menit |

### 3.2 Non-tujuan

- **Tidak** menjalankan wargame di dalam aplikasi: tidak ada inject yang dikirim ke kelompok, formulir peserta, kolaborasi kelompok, skenario bercabang otomatis, atau Sel Simulasi.
- **Bukan** simulasi kinetik. Tidak ada serangan, sasaran, manuver, posisi satuan, atau peta taktis.
- **Bukan** pemantauan dunia nyata. Semua data situasi berasal dari skenario fiktif.
- Bukan aplikasi mobile native.

## 4. Pengguna dan peran

| Peran (enum) | Label UI | Kebutuhan | Perangkat |
|---|---|---|---|
| `DIRECTOR` | Pimpinan Latihan | Membaca gambaran utuh, menandai hal yang perlu arahan | Laptop/tablet |
| `OPERATOR` | Operator (pengendali/sekretariat) | Memperbarui babak, mencatat inject dirilis, keputusan, koordinasi, indikator, checklist | Laptop |
| `EVALUATOR` | Evaluator | Memberi skor 1–5 per aspek dengan catatan bukti | Tablet/laptop |
| `ADMIN` | Sekretariat | Menyiapkan latihan, akun, paket skenario, ekspor | Laptop |
| `VIEWER` | Peninjau | Melihat dashboard tanpa skor evaluasi (perwakilan kelompok, tamu) | Laptop/ponsel |
| `DISPLAY` | Layar besar | Mode layar penuh tanpa login interaktif (perangkat terpasang) | Proyektor/TV |

Perkiraan pengguna serentak: 5–10 operator/evaluator dan 10–40 penampil. Desain kapasitas: 80 koneksi.

## 5. Ruang lingkup rilis

| Rilis | Isi |
|---|---|
| **R1 (MVP)** | Semua `Must`: Ringkasan, Skenario & Inject, Keputusan, Koordinasi, Evaluasi, Panel Operator, Panel Evaluator, layar penuh, ekspor dasar |
| **R2** | `Should`: Dampak Masyarakat lengkap, Jadwal & Persiapan, Produk & Kriteria, Ringkasan Situasi otomatis, kustomisasi tata letak |
| **R3** | `Could`: replay linimasa, perbandingan antarlatihan, ringkasan berbasis LLM lokal |

Prioritas: **M** = Must, **S** = Should, **C** = Could.

## 6. Requirement fungsional

### 6.1 Persiapan (Sekretariat)

| ID | Requirement | P | Kriteria penerimaan |
|---|---|---|---|
| FR-SET-01 | Buat latihan: kode, judul, klasifikasi, tanggal, zona waktu (default `Asia/Jayapura`) | M | Kode unik. Status `PREPARATION` |
| FR-SET-02 | Impor paket skenario (YAML/JSON): babak, rundown, inject, dimensi skenario, kelompok, sektor, rubrik, checklist, indikator awal provinsi | M | Divalidasi skema `strict()`, checksum SHA-256, tanda tangan diverifikasi. Pack yang sudah dipakai tidak bisa diubah |
| FR-SET-03 | Kelola akun dan peran per latihan, termasuk impor CSV | M | Satu peran per pengguna per latihan |
| FR-SET-04 | Pemetaan 28 sektor ke 7 kelompok (default dari deck, Komunikasi strategis di C) | M | Setiap sektor tepat satu kelompok |
| FR-SET-05 | Pasangkan perangkat layar besar (`DISPLAY`) dengan kode pasangan 6 digit | M | Perangkat hanya bisa membaca mode layar penuh. Bisa dicabut |
| FR-SET-06 | Kunci konfigurasi saat latihan dimulai | M | Setelah dikunci, struktur tidak bisa diubah kecuali lewat koreksi yang tercatat |

### 6.2 Dashboard (baca)

| ID | Requirement | P | Kriteria penerimaan |
|---|---|---|---|
| FR-DSH-01 | **Ringkasan**: stepper babak + waktu skenario/sekarang, Indeks Situasi Skenario (ISS), 6 tile KPI, peta enam provinsi, keputusan terbaru, item prioritas, Ringkasan Situasi | M | Semua elemen dalam satu layar 1440×900 tanpa gulir pada mode standar |
| FR-DSH-02 | **Skenario & Inject**: linimasa 4 babak, matriks inject dan sasaran pengujian (slide 17), peta dimensi skenario (slide 11), detail inject (informasi, kelompok responden, pertanyaan pengendali, output wajib) | M | Status inject: Terjadwal / Dirilis / Selesai dibahas |
| FR-DSH-03 | **Kelompok & Sektor**: 7 kelompok, 28 sektor, perwakilan provinsi. Kartu status per kelompok (jumlah keputusan, kelengkapan rata-rata, koordinasi terbuka) | M | Klik kelompok → keputusan dan koordinasinya |
| FR-DSH-04 | **Keputusan**: daftar keputusan dengan 5 unsur (Apa, Mengapa, Siapa, Kapan, Ukuran), kelengkapan, urgensi, ranah kewenangan; filter babak/kelompok/urgensi | M | Keputusan tanpa PJ ditandai "Belum ada PJ" |
| FR-DSH-05 | **Koordinasi**: matriks kelompok × kelompok dan daftar permintaan dukungan dengan status | M | Item melewati tenggat ditandai Terlambat |
| FR-DSH-06 | **Dampak Masyarakat**: heatmap 9 aspek (slide 29) per kelompok dan babak dari keputusan yang tercatat | S | Aspek tanpa jawaban tampil sebagai "Belum dinilai" |
| FR-DSH-07 | **Evaluasi**: bobot 7 aspek, skor per kelompok per aspek, nilai akhir Σ, kategori (slide 34), tren antarbabak | M | Disembunyikan dari `VIEWER` dan `DISPLAY` sampai pimpinan membukanya |
| FR-DSH-08 | **Jadwal & Persiapan**: rundown hari H dengan posisi waktu sekarang (slide 21), checklist H-7..H (slide 39), kebutuhan personel (slide 40) | S | Item terlambat ditandai |
| FR-DSH-09 | **Produk & Kriteria**: status 10 produk akhir (slide 37) dan 10 kriteria keberhasilan (slide 38) | S | Persentase kesiapan + item yang belum |
| FR-DSH-10 | **Mode layar penuh**: tata letak khusus layar besar (×1.75), satu halaman tetap atau rotasi terjadwal yang bisa dijeda | M | Rotasi default mati. Tombol jeda selalu tersedia (WCAG 2.2.2) |
| FR-DSH-11 | Setiap angka membawa label, jendela waktu, nilai, delta, sumber, dan kesegaran | M | Ditegakkan di komponen |
| FR-DSH-12 | **Pulau Prioritas**: item yang memerlukan perhatian pimpinan (keputusan butuh arahan, koordinasi terlambat, inject jatuh tempo) | M | Satu kanal prioritas per layar |
| FR-DSH-13 | **Ringkasan Situasi** otomatis berbasis templat dengan sitasi ke data | S | Operator bisa mengedit sebelum tampil |
| FR-DSH-14 | Kustomisasi ringan: pimpinan memilih preset tata letak dan menyembunyikan widget | C | Preset tersimpan per pengguna |
| FR-DSH-15 | Replay linimasa satu hari | C | Rekonstruksi dari event |

### 6.3 Panel Operator (input)

| ID | Requirement | P | Kriteria penerimaan |
|---|---|---|---|
| FR-OPS-01 | Ubah status latihan dan babak. Jalankan, jeda, atau setel waktu skenario | M | Semua layar diperbarui ≤ 2 detik |
| FR-OPS-02 | Tandai inject dirilis/selesai dibahas. Pelepasan inject menerapkan perubahan indikator dan ISS dari paket skenario | M | Nilai sebelum/sesudah tercatat |
| FR-OPS-03 | Input atau perbarui indikator provinsi (nilai, status layanan, sumber) | M | Sumber wajib diisi |
| FR-OPS-04 | Input keputusan kelompok cepat (dari presentasi atau Form B kertas): 5 unsur, urgensi, ranah kewenangan, 9 aspek dampak | M | Satu keputusan bisa diinput ≤ 90 detik. Kelengkapan dihitung otomatis |
| FR-OPS-05 | Input dan perbarui permintaan koordinasi lintas kelompok (dari, ke, masalah, bentuk dukungan, tenggat, status) | M | Status: Terbuka / Diterima / Ditolak / Selesai |
| FR-OPS-06 | Buat item prioritas atau catatan untuk pimpinan | M | Muncul di Pulau Prioritas |
| FR-OPS-07 | Centang checklist persiapan, produk akhir, dan kriteria keberhasilan | S | Pencentang dan waktu tercatat |
| FR-OPS-08 | Koreksi data yang sudah dipublikasikan dengan alasan wajib | M | Versi lama tersimpan di riwayat |
| FR-OPS-09 | Tandai data di luar ruang lingkup (CNT-04) | M | Disembunyikan dari dashboard dan ekspor |

### 6.4 Panel Evaluator

| ID | Requirement | P | Kriteria penerimaan |
|---|---|---|---|
| FR-EVL-01 | Skor 1–5 per aspek per kelompok per babak, dengan deskriptor | M | Skor ≤ 2 atau 5 wajib punya catatan bukti |
| FR-EVL-02 | Nilai akhir = Σ(skor/5 × bobot) dan kategori | M | Cocok dengan contoh deck: (4/5) × 20 = 16 |
| FR-EVL-03 | Catatan observasi cepat bertimestamp | S | ≤ 5 detik per entri |
| FR-EVL-04 | Penanda kalibrasi jika skor antarevaluator berselisih > 1 | C | — |

### 6.5 Ekspor, platform, keamanan

| ID | Requirement | P | Kriteria penerimaan |
|---|---|---|---|
| FR-EXP-01 | Ekspor PDF ringkasan dashboard (snapshot per babak dan akhir hari) | M | Penanda klasifikasi, watermark, SHA-256 |
| FR-EXP-02 | Ekspor XLSX data: keputusan, koordinasi, dampak, nilai, checklist (bahan 10 produk akhir) | M | Proteksi formula injection |
| FR-PLT-01 | Pembaruan real-time ke semua layar | M | ≤ 2 detik p95. Klien menyusul pembaruan yang terlewat setelah tersambung ulang |
| FR-PLT-02 | Tema terang dan gelap | M | Default: terang untuk laptop, gelap untuk layar besar |
| FR-PLT-03 | Indikator kesegaran dan status Data lama | M | Lihat ui-ux-design §8 |
| FR-AUTH-01 | Login, sesi, kunci layar idle 15 menit, ganti password saat login pertama | M | Lihat security.md |
| FR-AUTH-02 | TOTP untuk `OPERATOR`, `ADMIN`, `DIRECTOR` | S | Step-up untuk aksi sensitif |
| FR-AUD-01 | Audit log append-only berantai hash untuk setiap input dan koreksi | M | Lihat database.md §7 |
| FR-AUD-02 | Penampil log + verifikasi rantai | S | Melaporkan titik putus pertama |

## 7. Requirement nonfungsional

| ID | Kategori | Requirement |
|---|---|---|
| NFR-01 | Kinerja | 80 koneksi serentak. Pembaruan sampai ke layar ≤ 2 detik p95. Halaman Ringkasan siap ≤ 2,5 detik di laptop kelas menengah |
| NFR-02 | Keandalan | Input operator memakai commit sinkron. Restart ≤ 5 menit. Backup tiap 15 menit dan di setiap akhir babak |
| NFR-03 | Offline | Berjalan penuh di LAN tanpa internet |
| NFR-04 | Aksesibilitas | WCAG 2.2 AA di kedua tema |
| NFR-05 | Kompatibilitas | Chrome/Edge/Firefox ≥ 120, Chrome Android ≥ 120. 360–3840 px |
| NFR-06 | Keamanan | OWASP ASVS 4.0.3 Level 2 untuk area relevan |
| NFR-07 | Lokalisasi | Bahasa Indonesia, `id-ID`, WIT 24 jam |
| NFR-08 | Observability | Health/readiness, log JSON, jumlah koneksi aktif |
| NFR-09 | Maintainability | TypeScript strict, cakupan tes domain ≥ 70% |
| NFR-10 | Perangkat | Server 4 core, RAM 8 GB, SSD, UPS. Laptop dev tidak dipakai sebagai server hari-H |
| NFR-11 | Privasi | Data pribadi minimal (nama, instansi, peran) |

## 8. Konten dan batas desain

| ID | Aturan |
|---|---|
| CNT-01 | Semua data situasi fiktif dan selalu ditandai Fiktif di layar dan ekspor |
| CNT-02 | Peta hanya batas administrasi enam provinsi. Tidak ada lapisan lain |
| CNT-03 | Skema paket skenario tidak menyediakan field koordinat, posisi, sasaran, atau rute, dan menolak field tak dikenal |
| CNT-04 | Operator/pimpinan bisa menandai input di luar ruang lingkup. Data yang ditandai tidak tampil dan tidak diekspor |

## 9. Asumsi dan ketergantungan

- Latihan tetap berjalan sesuai deck (kartu inject cetak, formulir kertas, presentasi). Dashboard tidak menggantikan alur itu.
- Minimal 2 operator di meja pengendali: satu untuk babak/inject/indikator, satu untuk keputusan/koordinasi.
- Paket skenario dikonversi dari deck dan disahkan pengendali utama paling lambat H-5.
- Tanggal latihan belum ditetapkan (Q1).

## 10. Risiko produk

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Operator kewalahan menginput keputusan saat presentasi | Dashboard tertinggal | Form input cepat ≤ 90 detik, 2 operator, input pascapresentasi diperbolehkan |
| Data di dashboard dianggap kondisi nyata | Salah tafsir | Penanda Fiktif di setiap angka, catatan "bukan kondisi nyata" pada ISS |
| Wi-Fi tidak stabil | Layar tidak segar | Status Data lama, layar besar memakai kabel LAN |
| Dashboard melebar menjadi alat operasional | Melanggar batas desain | CNT-01..04 |

## 11. Pertanyaan terbuka

| # | Pertanyaan | Pemilik |
|---|---|---|
| Q1 | Tanggal dan lokasi latihan? | Penyelenggara |
| Q2 | Klasifikasi resmi dokumen latihan? | Penyelenggara |
| Q3 | Apakah perwakilan kelompok boleh melihat dashboard (`VIEWER`) selama latihan? | Pengendali utama |
| Q4 | Kapan nilai evaluasi boleh tampil di layar besar? | Pimpinan latihan |
| Q5 | Siapa pemegang kunci tanda tangan paket skenario? | Penyelenggara |

## 12. Kriteria rilis R1

- Semua `Must` lolos uji penerimaan.
- Uji beban 80 koneksi lolos NFR-01.
- Checklist pra-produksi security.md lolos tanpa temuan High/Critical terbuka.
- Gladi 1 babak dengan 2 operator, 1 evaluator, dan layar besar berjalan tanpa blocker.

## 13. Glosarium

| Istilah | Arti |
|---|---|
| Babak | Periode perkembangan situasi (I–IV) |
| Inject | Informasi perkembangan situasi yang dirilis pengendali |
| ISS | Indeks Situasi Skenario, indeks fiktif 0–100 dari indikator skenario |
| Paket skenario | Berkas terstruktur hasil konversi deck |
| Pulau Prioritas | Satu-satunya kanal yang meminta perhatian di layar |
| PJ | Penanggung jawab |
| Ranah kewenangan | Penegakan hukum / OMSP perbantuan / memerlukan keputusan politik negara / tidak relevan |
