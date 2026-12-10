# UI/UX Design Spec — PSOIW Dashboard

> Versi 2.0 · 10 Desember 2026 · Status: **DRAFT untuk review**
> Bahasa visual: **PSOIW Floating**, dashboard modern, tenang, dan sipil-antarlembaga

**Dokumen terkait:**

| Dokumen | Isi |
|---|---|
| `prd.md` | Requirement `FR-*` |
| `database.md` | Entitas dan event |
| `security.md` | Matriks akses `SEC-*` |
| `implementation-plan.md` | Fase dan jadwal |
| `stitch-prompts.md` | Prompt Google Stitch |

### Riwayat perubahan

| Versi | Perubahan |
|---|---|
| 2.0 | **Pivot ke dashboard.** Layar kerja peserta (kotak masuk, lembar kerja, formulir, kolaborasi) dihapus |
| 2.0 | Arsitektur informasi baru: 9 halaman dashboard berbasis bagian deck + mode layar penuh + Panel Operator + Panel Evaluator |
| 2.0 | Bahasa visual PSOIW Floating v1.2 dipertahankan |
| 1.2 | Arah visual floating modern, istilah sipil |
| 1.1 | Traceability, login/setup, event realtime |
| 1.0 | Rilis awal |

---

## 0. Ringkasan

PSOIW Dashboard menampilkan gambaran utuh latihan *Master Design Wargaming PSOIW Papua (Opsi B)* di satu tempat:

- Babak yang berjalan
- Inject yang sudah dirilis
- Kondisi skenario enam provinsi
- Keputusan setiap kelompok
- Koordinasi lintas sektor
- Dampak terhadap masyarakat
- Nilai evaluasi
- Kesiapan produk akhir

Latihan tetap berjalan di meja dan kertas sesuai deck. Dashboard hanya **membaca dan menyajikan**. Data masuk lewat Panel Operator dan Panel Evaluator.

Benchmark visual: Pindai Command Center. Target dashboard ini melampauinya dalam empat hal:

1. **Lebih modern.** Panel melayang, kedalaman berlapis, dua tema yang sama matangnya.
2. **Berorientasi keputusan.** Setiap layar menjawab apa yang perlu diputuskan, oleh siapa, sampai kapan.
3. **Tenang.** Satu kanal prioritas, gerak hanya saat ada perubahan.
4. **Kontekstual.** Setiap angka membawa nilai, delta, jendela, sumber, dan kesegaran.

### Batas desain

Tidak ada simulasi serangan, sasaran, manuver, posisi satuan, atau peta taktis. Peta hanya batas administrasi. Semua data situasi fiktif dan selalu ditandai Fiktif.

---

## 1. Teardown benchmark: Pindai

Berdasarkan satu tangkapan layar mobile, 10 Desember 2026.

### 1.1 Diadopsi dan dikembangkan

| Pola Pindai | Versi PSOIW |
|---|---|
| Kartu melayang di latar gelap | Sistem elevasi 4 tingkat, kaca hanya di bingkai aplikasi, dua tema |
| Indeks "61 SIAGA" + 4 komponen | ISS dengan pita ambang, ruang naik, delta, jarak ke ambang, drill-down |
| Alur respons insiden | Alur inject per babak: Terjadwal → Dirilis → Dibahas → Keputusan tercatat |
| 4 tile KPI | 6 tile dengan konteks lengkap |
| Peta sebaran per provinsi | Peta enam provinsi 2D dengan pola + label, lapisan per sektor layanan |
| Brief AI pimpinan | Ringkasan Situasi templat dengan sitasi |
| Briefing, PDF, layar penuh | Ekspor snapshot, mode layar penuh dengan perangkat terpasang |
| Tambah widget / atur dashboard | Preset tata letak per peran |

### 1.2 Kelemahan yang dilampaui

| # | Temuan | Aturan PSOIW |
|---|---|---|
| P1 | Tiga kanal alarm bersaing | Satu Pulau Prioritas |
| P2 | Ticker marquee terpotong, tidak bisa dijeda | Tanpa marquee |
| P3 | Peta dunia 3D, label bertumpuk | Enam provinsi, 2D, label di luar |
| P4 | Jendela waktu bercampur (24 jam, 48 jam, 72 jam, 3 hari, 30 hari) | Satu jendela global per halaman ("Babak ini" / "Hari ini") |
| P5 | Kesegaran bertentangan (jam 21:40, sinkron 13:29) | Kesegaran per widget + Data lama |
| P6 | Komponen skor mentok (25/25) | Batas atas yang diskalakan ulang |
| P7 | Gauge tanpa pita | Pita tercetak + jarak ke ambang |
| P8 | Emoji dan ikon campur | Satu set ikon |
| P9 | 21 item navigasi datar | ≤ 9 item dalam 3 grup bernama |
| P10 | Desktop dipaksa di mobile | Layout ponsel khusus |
| P11 | Tanpa pemilik dan aksi | Item prioritas punya pemilik, tenggat, aksi |
| P12 | Estetika pusat komando | Dashboard rapat koordinasi yang tenang |

---

## 2. Prinsip desain

1. **Satu layar kebenaran.** Ringkasan menjawab "babak berapa, apa isu utama, keputusan apa yang menunggu" dalam ≤ 30 detik.
2. **Tenang, bukan tegang.** Warna netral dominan, sinyal hanya untuk status.
3. **Melayang dan berlapis.** Hierarki lewat elevasi dan jarak, bukan garis tebal.
4. **Keputusan dulu, data menyusul.**
5. **Satu kanal prioritas.**
6. **Setiap angka membawa konteks.**
7. **Dua waktu eksplisit:** *waktu skenario* dan *waktu sekarang*, dalam WIT.
8. **Fiktif selalu terlihat.**
9. **Input secepat mungkin.** Operator mencatat satu keputusan ≤ 90 detik.
10. **Modern tanpa mengorbankan keterbacaan.** Kaca hanya di bingkai, konten di permukaan padat.

---

## 3. Design tokens — PSOIW Floating

### 3.1 Tema terang (default laptop dan tablet)

| Token | Nilai | Peran |
|---|---|---|
| `--canvas` | `#F4F6FB` | Latar |
| `--canvas-glow` | `#E9ECFF` dan `#E6F6FF` | 2 gradien radial halus di sudut kanvas, opasitas 60%, tidak pernah di belakang teks |
| `--surface` | `#FFFFFF` | Kartu |
| `--surface-2` | `#EEF1F7` | Kartu bersarang, hover, latar input |
| `--glass` | `rgba(255,255,255,.72)` + blur 20px | Sidebar, bilah atas, dock, Pulau Prioritas |
| `--hairline` | `rgba(15,23,42,.08)` | Garis dekoratif |
| `--border-input` | `#7C8699` | Batas input (≥ 3:1) |
| `--text` | `#0F172A` | Teks utama |
| `--muted` | `#556072` | Teks sekunder |
| `--primary` | `#4352D0` | Aksi utama, fokus, babak aktif |
| `--success` | `#047857` | Normal |
| `--warning` | `#A15C07` | Waspada, data lama |
| `--danger` | `#C81E1E` | Kritis, hentikan latihan |
| `--info` | `#0369A1` | Informasi |
| `--accent-eval` | `#7E22CE` | Evaluasi dan nilai |

Setiap sinyal punya pasangan `-soft` (terang 95%) untuk latar badge.

### 3.2 Tema gelap (default layar besar)

| Token | Nilai |
|---|---|
| `--canvas` | `#0A0F1C` + glow indigo `#4352D0` 10% dan teal `#0EA5A4` 8% |
| `--surface` / `--surface-2` | `#161E30` / `#1E2840` |
| `--glass` | `rgba(22,30,48,.72)` + blur 24px |
| `--hairline` | `rgba(255,255,255,.08)` |
| `--border-input` | `#6B7894` |
| `--text` / `--muted` | `#E6EAF2` / `#9AA4B8` |
| `--primary` | `#8B9BFF` |
| `--success` | `#34D399` |
| `--warning` | `#FBBF24` |
| `--danger` | `#F87171` |
| `--info` | `#38BDF8` |
| `--accent-eval` | `#C4A1FF` |

### 3.3 Kontras (WCAG 2.2, sudah dihitung)

| Warna | Terang di `#FFFFFF` | Terang di `#F4F6FB` | Gelap di `#0A0F1C` | Gelap di `#161E30` |
|---|---|---|---|---|
| Text | 17.85 | 16.51 | 15.86 | 13.79 |
| Muted | 6.36 | 5.88 | 7.63 | 6.63 |
| Primary | 6.26 | 5.79 | 7.50 | 6.52 |
| Success | 5.48 | 5.07 | 9.95 | 8.65 |
| Warning | 5.19 | 4.80 | 11.46 | 9.96 |
| Danger | 5.74 | 5.31 | 6.91 | 6.01 |
| Info | 5.93 | 5.49 | 8.93 | 7.76 |
| Accent-eval | 6.98 | 6.46 | 9.01 | 7.83 |
| Border input | 3.67 | 3.39 | 4.32 | 3.75 |

Semua teks lolos AA, dan batas input lolos ≥ 3:1 (WCAG 1.4.11).

**Aturan kaca:** teks di atas `--glass` hanya boleh jika latar di belakangnya kanvas. Dengan `prefers-reduced-transparency`, atau jika `backdrop-filter` tidak didukung, kaca diganti permukaan padat.

### 3.4 Visualisasi data

| Status layanan | Warna | Pola |
|---|---|---|
| NORMAL | `--success` | Solid |
| TERTEKAN | `--warning` | Diagonal |
| KRITIS | `--danger` | Silang |
| TANPA DATA | `--muted` | Titik |

- **Heatmap** (dampak, kesiapan): 4 tingkat dari `--surface-2` ke `--primary`, dengan angka atau ikon di setiap sel.
- **Nilai evaluasi:** batang horizontal `--accent-eval` + garis ambang kategori 60/70/80/90.
- **Gaya chart:** ujung batang membulat 4px, area lembut 12%, garis 2px, gauge dengan ujung bulat, grid hairline. Tidak ada warna kategorikal per kelompok: pembedanya label langsung.

### 3.5 Tipografi

| Token | Font | Ukuran | Bobot | Pemakaian |
|---|---|---|---|---|
| `display` | Plus Jakarta Sans | 40/48 | 700 | Angka ISS, judul layar penuh |
| `h1` | Plus Jakarta Sans | 28/36 | 700 | Judul halaman |
| `h2` | Plus Jakarta Sans | 20/28 | 600 | Judul kartu |
| `h3` | Inter | 16/24 | 600 | Subjudul |
| `body` | Inter | 15/24 | 400 | Isi |
| `body-sm` | Inter | 13/20 | 400 | Tabel |
| `caption` | Inter | 12/16 | 500 | Label, kapitalisasi kalimat |
| `data-xl` | Inter `tnum` | 36/40 | 700 | Tile |
| `data-m` | Inter `tnum` | 18/24 | 600 | Angka di tabel |
| `code` | JetBrains Mono | 13/20 | 500 | Hanya ID (`Kep-C-04`) dan hash |

- **Mode layar penuh:** semua token ×1.75, body minimum 24px.
- Format angka `id-ID`, waktu 24 jam WIT.
- Font dibundel lokal (OFL).

### 3.6 Bentuk, elevasi, spasi

| Elemen | Radius |
|---|---|
| Bingkai | 24px |
| Kartu | 20px |
| Kartu bersarang | 14px |
| Tombol | 12px (pill untuk aksi utama besar) |
| Input | 10px |
| Badge | pill |

| Elevasi | Bayangan (tema terang) | Dipakai untuk |
|---|---|---|
| e1 | `0 1px 2px rgba(15,23,42,.06), 0 4px 12px rgba(15,23,42,.06)` | Kartu |
| e2 | `0 2px 4px rgba(15,23,42,.06), 0 12px 32px rgba(15,23,42,.10)` | Bingkai, dock, hover |
| e3 | `0 8px 16px rgba(15,23,42,.10), 0 24px 64px rgba(15,23,42,.18)` | Pulau Prioritas, drawer, modal |

Tema gelap memakai bayangan lebih pekat ditambah hairline terang.

**Spasi:** kelipatan 4. Bingkai berjarak 12px dari tepi layar. Antarkartu 20px (32px di layar penuh). Padding kartu 20–24px.

### 3.7 Gerak

| Token | Nilai | Pemakaian |
|---|---|---|
| `spring-soft` | stiffness 260, damping 30 | Drawer, Pulau Prioritas mengembang |
| `dur-fast` | 120ms | Hover, tekan |
| `dur-base` | 220ms | Tab, filter |
| `value-change` | 600ms, sekali | Angka berubah: hitung naik/turun + kilau 10% |
| `island-attention` | 2 denyut, lalu diam | Item prioritas baru |
| `view-rotate` | Opsional, interval ≥ 30 detik | Rotasi halaman di layar penuh, default mati, dengan tombol jeda |

Tidak ada animasi yang berjalan terus. Reduced-motion: semua durasi 0, rotasi dimatikan.

### 3.8 Breakpoint

| Breakpoint | Lebar | Pemakaian utama |
|---|---|---|
| `sm` | 360–599 | Peninjau, evaluator di ponsel |
| `md` | 600–1023 | Evaluator di tablet |
| `lg` | 1024–1439 | Laptop operator (acuan 1366) |
| `xl` | 1440–1919 | Pimpinan |
| `wall` | ≥ 1920 | Layar besar |

### 3.9 Implementasi token (Tailwind 4)

```css
@theme {
  --font-display: "Plus Jakarta Sans", system-ui, sans-serif;
  --font-sans: "Inter", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
  --radius-frame: 24px; --radius-card: 20px; --radius-nested: 14px;
  --radius-btn: 12px; --radius-input: 10px;
}
:root, [data-theme="light"] {
  --canvas:#F4F6FB; --surface:#FFFFFF; --surface-2:#EEF1F7; --glass:rgba(255,255,255,.72);
  --hairline:rgba(15,23,42,.08); --border-input:#7C8699; --text:#0F172A; --muted:#556072;
  --primary:#4352D0; --success:#047857; --warning:#A15C07; --danger:#C81E1E;
  --info:#0369A1; --accent-eval:#7E22CE;
}
[data-theme="dark"] {
  --canvas:#0A0F1C; --surface:#161E30; --surface-2:#1E2840; --glass:rgba(22,30,48,.72);
  --hairline:rgba(255,255,255,.08); --border-input:#6B7894; --text:#E6EAF2; --muted:#9AA4B8;
  --primary:#8B9BFF; --success:#34D399; --warning:#FBBF24; --danger:#F87171;
  --info:#38BDF8; --accent-eval:#C4A1FF;
}
@media (prefers-reduced-transparency: reduce) { :root { --glass: var(--surface); } }
```

---

## 4. Arsitektur informasi

### 4.1 Halaman dashboard (berbasis bagian deck)

| Grup | Halaman | Rute | Isi utama | Sumber deck |
|---|---|---|---|---|
| **Situasi** | Ringkasan | `/ringkasan` | Stepper babak, ISS, 6 KPI, peta, keputusan terbaru, Ringkasan Situasi | I, III, XII |
| | Skenario & Inject | `/skenario` | Linimasa 4 babak, matriks inject, dimensi skenario, detail inject | III, IV |
| | Kelompok & Sektor | `/kelompok` | 7 kelompok, 28 sektor, perwakilan provinsi, status per kelompok | II |
| **Hasil** | Keputusan | `/keputusan` | Daftar keputusan dengan 5 unsur + kelengkapan | V (aturan keputusan), VIII |
| | Koordinasi | `/koordinasi` | Matriks 6×6 + daftar permintaan dukungan | VIII (Form 4) |
| | Dampak Masyarakat | `/dampak` | Heatmap 9 aspek | VIII (Form 5) |
| **Mutu** | Evaluasi | `/evaluasi` | Bobot, skor, nilai akhir, kategori, tren | IX |
| | Jadwal & Persiapan | `/jadwal` | Rundown hari H, checklist H-7..H, personel | VI, XI |
| | Produk & Kriteria | `/produk` | 10 produk akhir, 10 kriteria keberhasilan | X |

Ditambah:

- **Layar penuh** `/layar` (perangkat terpasang)
- **Panel Operator** `/operator`
- **Panel Evaluator** `/evaluator`
- **Persiapan** `/persiapan` (Sekretariat)

### 4.2 Akses per peran

| Peran | Label | Melihat | Ruang kerja tambahan | Tema default |
|---|---|---|---|---|
| `DIRECTOR` | Pimpinan Latihan | Semua halaman | Tombol "Buka nilai", item prioritas | Terang |
| `OPERATOR` | Operator | Semua halaman | Sakelar **Dashboard / Input** di bilah atas → Panel Operator | Terang |
| `EVALUATOR` | Evaluator | Semua halaman | Sakelar **Dashboard / Penilaian** → Panel Evaluator | Terang |
| `ADMIN` | Sekretariat | Semua halaman | Persiapan, akun, layar, keamanan, ekspor | Terang |
| `VIEWER` | Peninjau | Situasi + Hasil. Evaluasi hanya jika nilai dibuka | — | Terang |
| `DISPLAY` | Layar besar | Halaman di `allowed_views` | — | Gelap |

Navigasi: **≤ 9 item dalam 3 grup bernama** (Situasi, Hasil, Mutu). Halaman tanpa izin disembunyikan.

### 4.3 Status latihan (label UI)

| Enum | Label |
|---|---|
| `PREPARATION` | Persiapan |
| `BRIEFING` | Pengarahan |
| `RUNNING` | (nama babak) |
| `PAUSED` | Dijeda |
| `HALTED` | Latihan dihentikan |
| `PRESENTATION` | Presentasi kelompok |
| `HOTWASH` | Evaluasi cepat |
| `ENDEX` | Latihan selesai |
| `AAR` | Tinjauan pascalatihan |

### 4.4 Kamus istilah

| Istilah | Dipakai di UI |
|---|---|
| Ruang komando / war room | **Tidak dipakai**. Pakai "Dashboard" atau "Layar penuh" |
| Inject | "Inject" (istilah deck) + subjudul "Perkembangan situasi" |
| ISS | "Indeks Situasi Skenario" |
| Waktu | "Waktu skenario" / "Waktu sekarang" |
| Prioritas | "Pulau Prioritas" (nama komponen); di UI cukup "Perlu perhatian" |
| PJ | "Penanggung jawab" (singkatan PJ di tabel sempit) |

---

## 5. Bingkai aplikasi

```
  ╭──────────────────────────────────────────────────────────────────────────────────────╮
  │ ◉ PSOIW  [Latihan · Fiktif · Terbatas]  ( Pembukaan · I · ●II · III · IV · Selesai )  │ ← bilah atas melayang
  │          Babak II · Tekanan lintas sektor   Skenario 10.51 │ Sekarang 10.51  [Dashboard|Input]  ⌘K  (OP)│
  ╰──────────────────────────────────────────────────────────────────────────────────────╯
                       ╭────────────────────────────────────────────────╮
                       │ ● Kep-C-04 menunggu arahan pimpinan · 14.00 WIT │ [Lihat]   ← Pulau Prioritas
                       ╰────────────────────────────────────────────────╯
  ╭────────────╮  ╭──── kartu ────╮ ╭──── kartu ────╮ ╭──── kartu ────╮
  │ SITUASI    │  │               │ │               │ │               │
  │ Ringkasan  │  ╰───────────────╯ ╰───────────────╯ ╰───────────────╯
  │ Skenario   │
  │ Kelompok   │
  │ HASIL      │
  │ Keputusan  │
  │ Koordinasi │
  │ Dampak     │
  │ MUTU       │
  │ Evaluasi   │
  │ Jadwal     │
  │ Produk     │
  │ ● Tersam-  │
  │ bung 1 dtk │
  ╰────────────╯
```

### 5.1 Penanda klasifikasi

Pill `Latihan · Fiktif · Terbatas` (latar `--warning-soft`, teks `--warning`) selalu ada di bilah atas. Di setiap ekspor, penanda ini dicetak sebagai header dan footer.

### 5.2 Bilah atas

- Stepper babak berbentuk pill tersegmentasi, ditambah tema babak dari deck.
- Waktu skenario dan waktu sekarang. Saat dijeda muncul chip "Dijeda".
- Sakelar peran (Dashboard / Input / Penilaian) untuk operator dan evaluator.
- ⌘K (cari halaman, keputusan, inject, aksi).
- Avatar dengan menu tema (terang / gelap / sistem).

### 5.3 Pulau Prioritas

- Pill melayang di tengah atas, mengembang saat diklik (spring) menjadi daftar item. Setiap item berisi level, judul, pemilik, tenggat, dan aksi.
- Sumber item: keputusan yang menunggu arahan, koordinasi terlambat, inject jatuh tempo belum dirilis, dan item manual dari operator/pimpinan.
- Hanya terlihat oleh staf (tidak untuk `VIEWER` dan `DISPLAY`, kecuali `allowed_views` memuatnya).
- Denyut 2× lalu diam. Bisa ditunda maksimal 5 menit, dan penundaan tercatat.

### 5.4 Sidebar dan status koneksi

- Sidebar melayang 248px (ciut 76px), dengan 3 grup bernama.
- Di bagian bawah: `● Tersambung · 1 dtk` / `● Lambat` / `● Terputus`.
- Saat terputus, semua angka diberi status Data lama.

---

## 6. Halaman

### 6.1 Ringkasan (`/ringkasan`) — FR-DSH-01

```
  ╭ Babak II · Tekanan lintas sektor ─────────────────────────────────────────────────────────╮
  │ ( Pembukaan ✓ · I ✓ · II ● 10.30–12.00 · III · IV · Selesai )   sisa babak 01:09            │
  ╰───────────────────────────────────────────────────────────────────────────────────────────╯
  ╭ Indeks Situasi Skenario ──────╮ ╭ Enam provinsi · lapisan Kesehatan ─────────────────────────╮
  │   ╭ busur, ujung bulat ─╮      │ │ [Kesehatan] Pangan  Konektivitas  Pendidikan  Informasi    │
  │   │  52  Waspada        │      │ │                                                            │
  │   │  ▲ +6 dalam babak   │      │ │  Papua Barat Daya ─┐                 ┌─ Papua · Kritis      │
  │   ╰ 0–39 · 40–69 · 70+ ╯      │ │  Tertekan           │                 │                      │
  │ Ambang kritis di 70 (−18)     │ │        Papua Barat ─┘  Papua Tengah  Papua Pegunungan      │
  │ Layanan dasar      19/35 ▲    │ │                      Papua Selatan · Normal                │
  │ Ketegangan sosial  12/25 ▲    │ │ Sumber: paket skenario + operator · diperbarui 40 dtk lalu │
  │ Informasi & hoaks  13/25 ■    │ ╰────────────────────────────────────────────────────────────╯
  │ Tekanan eksternal   8/15 ■    │
  ╰───────────────────────────────╯
  ╭ Inject ─────╮╭ Keputusan ──╮╭ Kelengkapan ╮╭ Koordinasi ─╮╭ Dampak ─────╮╭ Produk akhir ╮
  │ 2/4 dirilis ││ 14 · babak  ││ 78%  ▲ +6   ││ 3 terbuka   ││ 6/9 aspek   ││ 4/10 siap     │
  │ Inj 2 10.45 ││ ini ▲ +5    ││ rata-rata   ││ 1 terlambat ││ terjawab    ││               │
  ╰─────────────╯╰─────────────╯╰─────────────╯╰─────────────╯╰─────────────╯╰───────────────╯
  ╭ Keputusan terbaru ─────────────────────────────────╮ ╭ Ringkasan Situasi ─────────────────╮
  │ 10.58 Kep-D-02 Posko layanan terpadu · TINGGI · 86% │ │ Babak II menekan distribusi obat … │
  │ 10.52 Kep-F-03 Jalur distribusi alternatif · 71%    │ │ [Inj 2] [Kep-F-03] [Koor F→D]      │
  │ 10.41 Kep-C-02 Juru bicara tunggal · Perlu arahan   │ │ diterbitkan operator 10.55         │
  ╰─────────────────────────────────────────────────────╯ ╰────────────────────────────────────╯
```

- **ISS:** keterangan "Nilai skenario fiktif — bukan kondisi nyata". Klik komponen untuk melihat inject dan indikator penyebabnya.
- **6 tile KPI:** setiap tile wajib punya label, jendela ("babak ini" / "hari ini"), nilai, delta, sumber, dan kesegaran.
- Pada 1440×900, semua elemen muat tanpa gulir. Pada 1366, Ringkasan Situasi turun ke bawah.

### 6.2 Skenario & Inject (`/skenario`) — FR-DSH-02

- **Linimasa 4 babak** (pill horizontal) berisi jam, tema babak, dan marker inject dengan status Terjadwal (garis), Dirilis (`--primary`), atau Dibahas (`--success`).
- **Matriks inject dan sasaran pengujian** (deck slide 17) dengan kolom: Inject · Isu utama · Sasaran yang diuji · Kelompok responden · Status · Keputusan tercatat.
- **Peta dimensi skenario** (slide 11): 7 baris dimensi × 4 inject, sel bertanda ● jika dimensi disentuh inject itu.
- **Drawer detail inject:** informasi situasi, dampak yang dilaporkan, kelompok responden, pertanyaan pengendali, output wajib, serta keputusan yang mengacu ke inject ini. Untuk `VIEWER`, inject yang belum dirilis hanya tampil sebagai "Inject 3 · 13.15 WIT · belum dirilis".

### 6.3 Kelompok & Sektor (`/kelompok`) — FR-DSH-03

- Grid 7 kartu kelompok (A–G). Setiap kartu berisi nama fungsi, sektor-sektor (chip bernomor), jumlah keputusan, kelengkapan rata-rata (cincin kecil), koordinasi terbuka, dan nilai (jika dibuka).
- **Pita 28 sektor:** daftar ringkas 1–28 dengan kelompoknya, sehingga terlihat semua sektor terwakili (kriteria keberhasilan slide 38).
- Klik kartu → drawer berisi keputusan dan koordinasi kelompok tersebut.

### 6.4 Keputusan (`/keputusan`) — FR-DSH-04

- **Filter pill:** Babak · Kelompok · Urgensi · Ranah kewenangan · "Perlu arahan" · "Belum ada PJ".
- **Tabel/kartu** per keputusan: `Kep-C-04` · kelompok · babak · Apa · PJ · Kapan · urgensi · cincin kelengkapan · chip ranah.
- **Drawer detail:** 5 unsur (Apa, Mengapa, Siapa, Kapan, Ukuran), dasar hukum, risiko, 9 aspek dampak, riwayat koreksi.
- **Ringkasan atas:** jumlah per kelompok (batang horizontal), rata-rata kelengkapan, distribusi ranah kewenangan.

### 6.5 Koordinasi (`/koordinasi`) — FR-DSH-05

- **Matriks 6×6** (dari → ke), sel membulat berisi jumlah + label status dominan. Sel terlambat diberi ring warning + teks "Terlambat".
- **Daftar permintaan:** dari → ke, masalah, bentuk dukungan, tenggat, status. Default diurutkan berdasarkan keterlambatan.

### 6.6 Dampak Masyarakat (`/dampak`) — FR-DSH-06

- **Heatmap:** baris kelompok A–F × kolom 9 aspek (Keselamatan, Kesehatan, Pendidikan, Pangan, Ekonomi, Masyarakat adat, Kelompok rentan, HAM, Informasi).
- **Isi sel:** persentase keputusan yang menjawab "Ya", ditambah ikon. Sel tanpa data tampil "Belum dinilai" dengan pola titik.
- **Sorotan:** aspek dengan cakupan terendah, misalnya "Masyarakat adat · 38% keputusan menjawab".

### 6.7 Evaluasi (`/evaluasi`) — FR-DSH-07

- **Status nilai:** "Nilai tertutup untuk peninjau" atau "Nilai dibuka pimpinan 16.35". Pimpinan punya tombol "Buka nilai" (step-up).
- **Bobot 7 aspek:** batang tumpuk 100% berlabel.
- **Nilai akhir per kelompok:** batang horizontal dengan garis kategori 60/70/80/90 dan label kategori ("Baik · 84,0").
- **Matriks skor:** kelompok × aspek (1–5), sel bertanda jika perlu kalibrasi.
- **Tren antarbabak** per kelompok (garis kecil).
- **Contoh hitung** tampil di tooltip: "(4 / 5) × 20 = 16".

### 6.8 Jadwal & Persiapan (`/jadwal`) — FR-DSH-08

- **Rundown hari H** (deck slide 21) berbentuk linimasa vertikal dengan garis "sekarang". Baris yang sedang berjalan disorot. Ada selisih rencana vs aktual per babak ("Babak I selesai 10.21, +6 mnt").
- **Checklist H-7..H** (slide 39): progres per hari + penanggung jawab.
- **Personel** (slide 40): kebutuhan vs terisi per fungsi.

### 6.9 Produk & Kriteria (`/produk`) — FR-DSH-09

- **10 produk akhir** (slide 37): status Belum / Sedang / Siap, sumber data di dashboard, tombol ekspor terkait.
- **10 kriteria keberhasilan** (slide 38): dinilai otomatis jika bisa diukur dari data (misalnya "Seluruh 28 sektor terwakili ✓", "Setiap rekomendasi memiliki PJ: 92%"), selebihnya dicentang manual.

### 6.10 Layar penuh (`/layar`) — FR-DSH-10

- Tema gelap, skala ×1.75, tanpa sidebar, tanpa hover.
- **Tata letak:** stepper + waktu besar di atas; ISS dan peta berdampingan; 4 KPI; keputusan terbaru; Ringkasan Situasi.
- **Rotasi halaman** opsional (Ringkasan → Keputusan → Koordinasi) dengan interval ≥ 30 detik, default mati. Saat aktif, tombol "Jeda rotasi" selalu terlihat di pojok.
- Nilai evaluasi hanya muncul jika perangkat punya `show_scores` **dan** nilai sudah dibuka.

### 6.11 Panel Operator (`/operator`) — FR-OPS-01..09

```
  ╭ Kendali babak ─────────────────────────────╮ ╭ Inject ─────────────────────────────────╮
  │ Status: Babak II · berjalan                │ │ Inj 1 · 09.00 · Dibahas ✓               │
  │ [Jeda waktu] [Setel waktu] [Babak berikut] │ │ Inj 2 · 10.45 · Dirilis   [Tandai dibahas]│
  │ [Hentikan latihan]                         │ │ Inj 3 · 13.15 · Terjadwal [Tandai dirilis]│
  ╰────────────────────────────────────────────╯ ╰─────────────────────────────────────────╯
  ╭ Aksi cepat ─────────────────────────────────────────────────────────────────────────────╮
  │ [+ Keputusan  D]  [+ Koordinasi  K]  [Indikator  I]  [Perlu perhatian  P]  [Ringkasan  R] │
  ╰─────────────────────────────────────────────────────────────────────────────────────────╯
  ╭ Input terakhir (bisa dikoreksi) ────────────────────────────────────────────────────────╮
  │ 10.58 Kep-D-02 · oleh Operator 2      [Koreksi]                                         │
  ╰─────────────────────────────────────────────────────────────────────────────────────────╯
```

**Drawer "Catat keputusan"** (pintasan `D`, target ≤ 90 detik):

1. Pilih kelompok dengan chip A–F (babak dan inject terisi otomatis dari status saat ini, bisa diubah).
2. **Apa** (wajib), **Mengapa**, **Siapa/PJ** (autocomplete instansi + pendukung), **Kapan** (pemilih jam), **Ukuran**.
3. Urgensi (Tinggi/Sedang/Rendah). Ranah kewenangan (segmented, wajib otoritas jika bukan "Tidak relevan").
4. **Dampak masyarakat:** 9 chip tiga-status (Ya / Tidak / Belum). Default "Belum".
5. Sakelar "Perlu arahan pimpinan".
6. Cincin kelengkapan langsung terhitung. Tombol "Simpan" dan "Simpan & baru" (Ctrl+Enter).

**Drawer "Catat koordinasi"** (`K`): dari, ke, masalah, bentuk dukungan, tenggat, status.

**Indikator** (`I`): pilih provinsi + indikator, nilai, status layanan, sumber (wajib).

**Koreksi:** buka data → ubah → **alasan wajib** → step-up (jika masanya habis) → versi lama masuk riwayat.

**Tandai di luar ruang lingkup:** menu ⋯ pada setiap data.

### 6.12 Panel Evaluator (`/evaluator`) — FR-EVL-01..03

- **Pemilih:** kelompok (chip A–F) dan babak.
- **Tujuh baris aspek** dengan bobot. Setiap baris berisi segmented 1–5 dan deskriptor perilaku yang muncul saat dipilih.
- Skor ≤ 2 atau 5 wajib dilampiri minimal satu catatan bukti (tautan ke catatan observasi).
- **Catatan cepat:** pintasan 1–7, N, Enter. Waktu otomatis.
- **Nilai sementara kelompok:** Σ + kategori, langsung terhitung.
- **Tablet dan ponsel:** satu kolom, tombol skor 48px.

### 6.13 Masuk, kunci layar, pemasangan layar besar

- **Masuk:** kartu melayang 440px (e3), logo PSOIW (tanda geometris membulat, bukan emblem), username, password, tombol pill "Masuk", sidik jari sertifikat server, pesan error generik.
- **Login pertama:** ganti password → buat PIN → TOTP (Pimpinan/Operator/Sekretariat) → pemberitahuan privasi.
- **Kunci layar** setelah 15 menit idle: konten diburamkan, bilah atas tetap tajam, kartu PIN.
- **Pemasangan layar** (`/pasang` di perangkat): kode 6 digit besar + "Masukkan kode ini di Panel Sekretariat › Layar". Setelah berhasil, layar langsung beralih ke `/layar`.

### 6.14 Persiapan dan keamanan (Sekretariat)

- **Wizard 5 langkah:** Latihan → Paket skenario (validasi + status tanda tangan + ringkasan isi) → Akun → Sektor → Tinjau & kunci (step-up).
- **Layar besar:** daftar perangkat dengan nama, IP, terakhir terlihat, `allowed_views`, sakelar "Tampilkan nilai", dan tombol Cabut.
- **Keamanan:** tile login gagal, akun terkunci, sesi, stream aktif, layar terpasang, ekspor terakhir, verifikasi audit, ditambah tabel sesi dan tombol "Verifikasi sekarang".
- **Ekspor:** "Snapshot PDF · Babak II" dan "Data XLSX · hari ini", dengan riwayat ekspor (waktu, oleh, hash).

---

## 7. Pustaka komponen

| Komponen | Anatomi |
|---|---|
| **StatTile** | Label + jendela · indikator kesegaran · angka `data-xl` · pill delta · sparkline area · ambang · sumber. Field wajib ditegakkan di tipe. State Data lama: ring warning + chip |
| **IndexGauge** | Busur 270° ujung bulat, pita berlabel, angka, level, delta, jarak ke ambang. Di < 320px menjadi bullet bar |
| **PhaseStepper** | Pill tersegmentasi + tema babak + sisa waktu |
| **ProvinceMap** | SVG dari GeoJSON, isian pola + label di luar, tab lapisan, tanpa marker |
| **InjectTimeline** | Linimasa babak dengan marker status |
| **DecisionCard / Row** | Chip ID mono, kelompok, Apa, PJ, Kapan, urgensi, cincin kelengkapan, chip ranah, chip "Perlu arahan" |
| **CoordMatrix** | Grid 6×6, angka + label |
| **ImpactHeatmap** | Grid kelompok × 9 aspek, persentase + ikon, pola untuk "Belum dinilai" |
| **ScoreBar** | Batang nilai + garis kategori + label kategori |
| **ChecklistCard** | Progres + item dengan centang, PJ, waktu |
| **PriorityIsland** | §5.3 |
| **QuickEntryDrawer** | Drawer kanan 520px (e3), pintasan keyboard, cincin kelengkapan, Simpan & baru |
| **StatusBadge** | Pill ikon + teks + latar lembut |
| **Toast** | Kartu kecil e3 di kanan bawah: "Keputusan Kep-D-02 tersimpan" |
| **EmptyState** | Ikon dalam lingkaran lembut + kalimat + aksi. Contoh: "Belum ada keputusan di Babak II." |

**Ikon:** Lucide versi membulat, stroke 1.75px. Tanpa emoji. Setiap ikon status didampingi teks.

---

## 8. State dan pembaruan real-time

### 8.1 Semantik

| Kejadian | Umpan balik |
|---|---|
| Data berubah dari operator lain | Kartu terkait memakai `value-change` sekali. Baris baru di daftar mendapat titik "Baru" selama 60 detik |
| Input operator tersimpan | Toast + drawer siap untuk input berikutnya |
| Gagal simpan | Pesan inline + "Coba lagi". Isian tidak hilang |

### 8.2 Kesegaran

| Kondisi | Tampilan |
|---|---|
| Normal | Titik + "diperbarui N dtk lalu" |
| > 60 detik tanpa update saat latihan berjalan | Ring warning + "Data lama · 2 mnt" |
| > 5 menit | Konten diredupkan 40% + "Data lama · jangan dipakai untuk keputusan" |
| Stream terputus | Semua kartu langsung masuk status Data lama |

### 8.3 State standar

`loading` (skeleton) · `empty` · `partial` · `stale` · `error` · `hidden-scores` · `paused` · `halted`.

### 8.4 Event (database.md §8.1) ke UI

| Event | Perilaku |
|---|---|
| `exercise.state_changed` / `phase.changed` | Stepper + toast "Babak II dimulai" |
| `clock.updated` | Anchor waktu diganti, tanpa animasi |
| `exercise.halted` | Overlay "Latihan dihentikan · ini bukan bagian dari skenario" |
| `inject.status_changed` | Linimasa, matriks, tile Inject |
| `indicator.updated` / `iss.updated` | Peta, ISS, StatTile |
| `decision.upserted` | Keputusan terbaru, halaman Keputusan, tile, heatmap Dampak |
| `coordination.upserted` | Matriks + daftar |
| `priority.upserted` / `priority.resolved` | Pulau Prioritas |
| `checklist.updated` | Jadwal & Persiapan, Produk & Kriteria |
| `summary.published` | Kartu Ringkasan Situasi |
| `score.updated` / `scores.visibility_changed` | Halaman Evaluasi, layar penuh (jika diizinkan) |

Setelah tersambung ulang (`Last-Event-ID`), muncul toast "Tersambung kembali · 4 pembaruan diterapkan".

---

## 9. Aksesibilitas

- WCAG 2.2 AA di kedua tema (§3.3).
- Warna tidak pernah satu-satunya penanda. Peta dan heatmap memakai pola.
- Rotasi layar penuh punya tombol jeda (WCAG 2.2.2) dan mati secara default.
- Ring fokus 2px `--primary`. Seluruh Panel Operator bisa dijalankan dengan keyboard (pintasan D/K/I/P/R, Ctrl+Enter).
- `aria-live="polite"` untuk Keputusan terbaru dan Pulau Prioritas.
- Target sentuh ≥ 44px.

---

## 10. UX writing

- **Nada:** ramah-profesional, istilah sipil, waktu dengan WIT.
- **Tombol:** kata kerja + objek ("Catat keputusan", "Tandai dirilis", "Buka nilai").
- **Konfirmasi:** sebutkan akibat ("Buka nilai untuk peninjau dan layar besar? Nilai akan terlihat oleh semua yang menonton.").
- **Error:** apa yang terjadi + apa yang harus dilakukan.

---

## 11. Keamanan dalam UX

| Kontrol | Perilaku UI |
|---|---|
| Penanda klasifikasi | Pill tetap + header/footer ekspor |
| Watermark | Nama atau nama perangkat + waktu, opasitas 4% |
| Kunci layar | 15 menit idle |
| Step-up TOTP | Modal 6 digit untuk aksi ⓢ. Chip "Terverifikasi · 12:40". Hentikan latihan tanpa step-up |
| Nilai tertutup | Kartu Evaluasi untuk peninjau menampilkan "Nilai belum dibuka oleh pimpinan" |
| Inject belum dirilis | Peninjau hanya melihat judul + jam |
| Data ditandai | Hilang dari dashboard peninjau. Staf melihat versi terlipat "Ditandai · tidak diekspor" |
| Layar besar | Badge kecil "Layar: Proyektor utama" di pojok untuk identifikasi |

---

## 12. Scorecard: PSOIW Dashboard vs Pindai

| Dimensi | Pindai | PSOIW Dashboard |
|---|---|---|
| Estetika | Kartu melayang di navy | Floating dua tema, kaca hanya di bingkai, elevasi 4 tingkat |
| Kesan | Pusat komando | Dashboard rapat koordinasi |
| Kanal prioritas | 3 bersaing | 1 |
| Konteks angka | Jendela campur | 6 field wajib, satu jendela per halaman |
| Kesegaran | Bertentangan | Per widget + Data lama berjenjang |
| Peta | Dunia 3D | Enam provinsi 2D, pola + label |
| Indeks | Mentok, tanpa pita | Pita, ruang naik, drill-down |
| Navigasi | 21 item | 9 item dalam 3 grup |
| Gerak | Marquee | Spring saat berubah, reduced-motion |
| Mobile | Desktop dipaksa | Layout khusus |
| Orientasi | Pemantauan | Keputusan: PJ, tenggat, perlu arahan |
| Layar besar | Tombol layar penuh | Perangkat terpasang aman, rotasi bisa dijeda, kontrol nilai |
| Aksesibilitas | Belum terverifikasi | AA dua tema |

---

## 13. Metrik keberhasilan UX

| Metrik | Target |
|---|---|
| Pimpinan menjawab 3 pertanyaan inti dari Ringkasan | ≤ 30 detik, 5/5 |
| Input 1 keputusan oleh operator | ≤ 90 detik (p90) |
| Keterlambatan tampil di layar lain | ≤ 2 detik (p95) |
| SUS | ≥ 80 |
| Kesan "nyaman, tidak mengintimidasi" (peserta sipil) | ≥ 4,0 / 5 |
| Keterbacaan layar besar dari 5 m | 100% label |

---

## 14. Validasi desain

1. **H-21:** uji tugas Ringkasan dengan 2 calon pimpinan (prototipe Stitch).
2. **H-14:** uji input keputusan dengan 2 operator (prototipe klik).
3. **H-7:** gladi 1 babak penuh di LAN.
4. **H-2:** uji layar besar di ruangan.
5. **H+1:** SUS + survei kesan.

---

## 15. Definition of Done (UI)

- [ ] Hanya token §3, di kedua tema.
- [ ] Kaca hanya di bingkai. Fallback padat diuji.
- [ ] Semua state §8.3 diimplementasikan.
- [ ] StatTile lolos validasi field.
- [ ] Kontras lolos (axe) di kedua tema. Keyboard penuh di Panel Operator.
- [ ] Penanda klasifikasi + Fiktif di semua layar dan ekspor.
- [ ] Nilai dan inject terjadwal tidak bocor ke peninjau/layar besar (uji e2e).
- [ ] Tanpa internet.
- [ ] Diuji di 390, 1024, 1366, 1440, 1920px.
- [ ] Tanpa animasi berjalan terus. Rotasi bisa dijeda.

---

## 16. Traceability

| Layar | Bagian | Requirement |
|---|---|---|
| Bingkai aplikasi | §5 | FR-DSH-11, FR-DSH-12, FR-PLT-01..03 |
| Ringkasan | §6.1 | FR-DSH-01, FR-DSH-13 |
| Skenario & Inject | §6.2 | FR-DSH-02 |
| Kelompok & Sektor | §6.3 | FR-DSH-03 |
| Keputusan | §6.4 | FR-DSH-04 |
| Koordinasi | §6.5 | FR-DSH-05 |
| Dampak Masyarakat | §6.6 | FR-DSH-06 |
| Evaluasi | §6.7 | FR-DSH-07 |
| Jadwal & Persiapan | §6.8 | FR-DSH-08 |
| Produk & Kriteria | §6.9 | FR-DSH-09 |
| Layar penuh | §6.10 | FR-DSH-10 |
| Panel Operator | §6.11 | FR-OPS-01..09 |
| Panel Evaluator | §6.12 | FR-EVL-01..03 |
| Masuk, kunci, pasang layar | §6.13 | FR-AUTH-01/02, FR-SET-05 |
| Persiapan & keamanan | §6.14 | FR-SET-01..06, FR-EXP-01/02, FR-AUD-02 |
| Kustomisasi, replay | — | FR-DSH-14, FR-DSH-15 (R3) |

---

## Lampiran A: Deck ke halaman

| Bagian deck | Halaman |
|---|---|
| I. Kerangka umum (tujuan, sasaran, prinsip) | Ringkasan (subjudul), Produk & Kriteria |
| II. Organisasi & 28 sektor | Kelompok & Sektor |
| III. Skenario induk, kondisi awal, dimensi, empat babak | Ringkasan, Skenario & Inject |
| IV. Inject 1–4 + matriks | Skenario & Inject |
| V. Aturan keputusan (5 unsur), ranah OMSP–OMP | Keputusan, drawer Catat keputusan |
| VI. Rundown & waktu babak | Bilah atas, Jadwal & Persiapan |
| VII. Bahan & perangkat | Jadwal & Persiapan (checklist) |
| VIII. Form A–7 | Keputusan, Koordinasi, Dampak (data dari input operator) |
| IX. Evaluasi, skala, rumus, kategori, AAR | Evaluasi, Panel Evaluator |
| X. Produk akhir & kriteria | Produk & Kriteria |
| XI. Persiapan, personel, tata ruang | Jadwal & Persiapan, Layar penuh |
| XII. Rangkuman | Ringkasan |
