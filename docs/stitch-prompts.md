# Prompt Google Stitch — PSOIW Dashboard (v2.0)

> Turunan dari `ui-ux-design.md` v2.0 · 10 Desember 2026
> Prompt dalam bahasa Inggris (Stitch paling akurat). Semua teks UI dalam Bahasa Indonesia.
> Arah visual: **dashboard modern bergaya floating**, sipil-antarlembaga. Bukan pusat komando.

### Riwayat perubahan

| Versi | Perubahan |
|---|---|
| 2.0 | Layar disesuaikan dengan pivot ke dashboard: 9 halaman dashboard, layar penuh, Panel Operator, Panel Evaluator |
| 1.2 | Floating modern untuk platform latihan (diarsipkan) |

---

## 0. Cara pakai

1. **Satu prompt per layar.** Setiap prompt berdiri sendiri.
2. **Tempel THEME-LIGHT (§1A) atau THEME-DARK (§1B)** di awal prompt. Setelah layar pertama boleh diganti dengan: `Use exactly the same theme, fonts, floating shell and components as the previous PSOIW screens.`
3. **Mode Web** untuk desktop, **mode Mobile** untuk S15.
4. **Urutan yang disarankan:** S01 → S03 Ringkasan → S12 Layar penuh → S13 Panel Operator → S06 Keputusan → sisanya.
5. **Perbaikan satu perubahan per prompt** (§4).
6. **Jangan unggah screenshot Pindai** sebagai referensi.
7. **Setelah ekspor,** jalankan checklist QA (§5).

---

## 1A. THEME-LIGHT

```
THEME — PSOIW Dashboard · LIGHT (apply exactly)
Product: a modern situation dashboard for a fictional, civilian-interagency tabletop exercise (local government, health, education, social, economy and security agencies). It DISPLAYS the exercise: rounds, released injects, scenario conditions of six provinces, group decisions, cross-sector coordination, community impact, evaluation scores. Feel: calm, premium SaaS analytics (like Linear, Vercel or Stripe dashboards). NOT military, NOT a command center, NOT a terminal. No HUD, no radar, no crosshairs, no camouflage, no stencil or monospace headings, no emoji, no photos, no stock illustrations, no real logos.

Floating design language: canvas #F4F6FB with two very soft radial glows in opposite corners (#E9ECFF, #E6F6FF, 60% opacity). Sidebar, top bar and any action dock FLOAT 12px from the screen edges with 24px radius, frosted glass (white 72% + 20px blur) and soft layered shadow. Content cards are solid white #FFFFFF, 20px radius, soft shadow (0 1px 2px rgba(15,23,42,.06), 0 4px 12px rgba(15,23,42,.06)), no visible borders. Nested cards #EEF1F7, 14px radius. Gradients only on the canvas, never behind text.

Colors (exact hex): text #0F172A; secondary #556072; primary indigo #4352D0 (main actions, focus, active round); success #047857; warning #A15C07; danger #C81E1E (only critical and "Hentikan latihan"); info #0369A1; evaluation accent purple #7E22CE. Status badges are pills with soft tinted background, strong-colored text and an icon. Inputs: border #7C8699, 10px radius. Buttons: 12px radius, min height 44px; primary filled #4352D0 with white text.

Typography: Plus Jakarta Sans for page titles and big numbers (700); Inter for body (15px), tables (13px) and labels (12px, sentence case, not all caps); tabular figures for all numbers; JetBrains Mono ONLY for IDs like "Kep-C-04" and hashes.

Charts: rounded bar ends, soft 12% area fills, 2px rounded lines, arcs with rounded caps, ultra-thin gridlines, direct labels instead of legends. Icons: Lucide rounded line icons, 1.75px stroke. Every colored status has an icon and a text label.

Language and formats: all UI text in Bahasa Indonesia; 24-hour time with "WIT"; Indonesian numbers (163.849 ; 13,4%).

Floating shell for desktop screens:
1) Floating top bar (glass, 64px, 24px radius): PSOIW logo mark (abstract rounded geometric shape, not an emblem) + "PSOIW"; pill "Latihan · Fiktif · Terbatas" (background #FEF3C7, text #A15C07); segmented pill stepper "Pembukaan · I · II · III · IV · Selesai" with I done, II active (indigo, white text) and the rest empty; text "Babak II · Tekanan lintas sektor"; time readouts "Skenario 10.51 WIT" and "Sekarang 10.51 WIT"; a "⌘K" search button; an avatar with role name.
2) Optional "Pulau Prioritas" when the screen prompt asks: a floating pill centered under the top bar with a colored dot, short text, time and one action — like a dynamic island.
3) Floating sidebar (glass, 248px, 24px radius) with three small group captions and nine items: SITUASI — Ringkasan, Skenario & Inject, Kelompok & Sektor; HASIL — Keputusan, Koordinasi, Dampak Masyarakat; MUTU — Evaluasi, Jadwal & Persiapan, Produk & Kriteria. Active item: indigo-tinted pill background with indigo text. Bottom: "● Tersambung · 1 dtk" in green.
All data is fictional exercise data.
```

## 1B. THEME-DARK

```
THEME — PSOIW Dashboard · DARK (apply exactly)
Same product, same floating design language and the same rules (modern premium analytics, NOT military, NOT a command center, no HUD, no radar, no monospace headings, no emoji, no photos, no real logos), but dark:
Canvas #0A0F1C (deep navy) with two very soft radial glows (indigo #4352D0 10%, teal #0EA5A4 8%). Floating bars are dark frosted glass (rgba(22,30,48,.72), 24px blur, 24px radius, hairline rgba(255,255,255,.08), deep soft shadow). Cards #161E30 (20px radius), nested #1E2840.
Colors: text #E6EAF2; secondary #9AA4B8; primary #8B9BFF (dark #0A0F1C text on filled buttons); success #34D399; warning #FBBF24; danger #F87171; info #38BDF8; evaluation #C4A1FF; input borders #6B7894.
Typography, charts, icons, language, formats and the floating shell are identical to the light theme (classification pill: amber #FBBF24 text on dark amber tint).
All data is fictional exercise data.
```

---

## 2. Prompt per layar

### S01 — Lembar komponen

```
[THEME-LIGHT]

SCREEN: "Komponen PSOIW Dashboard" — 1440px component sheet, no sidebar, title "Komponen · PSOIW Floating". Masonry grid of floating cards with small captions:
1) StatTile ×3: label "Keputusan · babak ini" + freshness "● 40 dtk"; number "14"; delta pill "▲ +5"; soft area sparkline; source line "Sumber: input operator". Variant 2 stale: thin amber ring + chip "Data lama · 2 mnt". Variant 3 loading skeleton.
2) IndexGauge: 270° rounded arc with labelled bands "Terkendali 0–39", "Waspada 40–69", "Kritis 70–100"; "52", "Waspada", "▲ +6 dalam babak ini", "Ambang kritis di 70 (−18)".
3) Status pills with icon + text: NORMAL, TERTEKAN (diagonal hatch swatch), KRITIS (crosshatch), TANPA DATA (dots), Dirilis, Dibahas, Terjadwal, Perlu arahan, Terlambat, Fiktif, Ditandai.
4) DecisionRow: mono chip "Kep-C-04", group pill "C", round "Babak II", text "Juru bicara tunggal untuk informasi publik", PJ "Kominfo (sim)", time "14.00 WIT", urgency pill "TINGGI", small completeness ring "86%", authority chip "Tidak relevan".
5) ScoreBar: horizontal bar "Kelompok C · 84,0 · Baik" with thin category markers at 60, 70, 80, 90.
6) ImpactHeatmap mini (3 rows × 9 columns) with percentages and a dotted "Belum dinilai" cell.
7) PhaseStepper pill and compact one-line version.
8) Buttons: primary "Catat keputusan", secondary "Tandai dirilis", ghost "Batal", danger "Hentikan latihan" with "tahan 1,5 dtk", disabled with tooltip.
9) Pulau Prioritas: collapsed pill "● Kep-C-02 menunggu arahan pimpinan · 14.00 WIT · Lihat" and expanded card with 3 items (owner, deadline, action).
10) Toasts (bottom-right small floating cards with icons): "Keputusan Kep-D-02 tersimpan", "Tersambung kembali · 4 pembaruan diterapkan", "Gagal menyimpan · coba lagi", "Babak II dimulai".
11) Empty state: rounded icon in a soft indigo circle, "Belum ada keputusan di Babak II."
```

### S02 — Masuk

```
[THEME-LIGHT — no sidebar, no top bar]

SCREEN: "Masuk" — 1440×900. Canvas with soft radial glows. Centered floating white card 440px, 24px radius, deep soft shadow: PSOIW logo mark + "PSOIW Dashboard"; subtitle "Papua Strategic–Operational Integrated Wargame · PSOIW-2026-01"; pill "Latihan · Fiktif · Terbatas"; fields "Username" and "Password" (with "Tampilkan"); full-width indigo pill button "Masuk"; example inline error with icon "Username atau password salah."; soft grey box "Sidik jari sertifikat server" with mono "SHA-256 4F:2A:91:…:9C" and helper "Cocokkan dengan kartu akun Anda." Footer text: "Aplikasi latihan. Seluruh data bersifat fiktif."
```

### S03 — Ringkasan (halaman utama)

```
[THEME-LIGHT]
Avatar role: "Pimpinan Latihan". Sidebar: Ringkasan active. Show Pulau Prioritas: "● Kep-C-02 menunggu arahan pimpinan · 14.00 WIT" with button "Lihat".

SCREEN: "Ringkasan" — 1440×900, everything visible without scrolling. Floating cards:
ROW 1 full width slim card: big pill stepper "Pembukaan ✓ · Babak I ✓ · Babak II ● 10.30–12.00 · Babak III · Babak IV · Selesai" and right side "Sisa babak 01:09".
ROW 2 two cards (4 : 8):
 LEFT "Indeks Situasi Skenario": rounded 270° gauge "52 · Waspada", "▲ +6 dalam babak ini", "Ambang kritis di 70 (−18)", labelled bands; component rows with small rounded progress bars "Layanan dasar 19/35 ▲", "Ketegangan sosial 12/25 ▲", "Informasi & hoaks 13/25 ■", "Tekanan eksternal 8/15 ■"; footnote "Nilai skenario fiktif — bukan kondisi nyata".
 RIGHT "Enam provinsi": segmented tabs Kesehatan (active), Pangan, Konektivitas, Pendidikan, Informasi; a simplified flat 2D map of six province shapes only (abstract, soft rounded edges, no other countries, no roads, no pins, no markers, no routes), pattern fills and outside labels with thin leader lines: "Papua · Kritis" (crosshatch), "Papua Barat Daya · Tertekan" (diagonal), "Papua Barat · Normal", "Papua Tengah · Tertekan", "Papua Pegunungan · Normal", "Papua Selatan · Normal"; footer "Sumber: paket skenario + operator · diperbarui 40 dtk lalu".
ROW 3 six StatTiles: "Inject · 2/4 dirilis · Inj 2 10.45"; "Keputusan · babak ini · 14 ▲ +5"; "Kelengkapan rata-rata · 78% ▲ +6"; "Koordinasi · 3 terbuka · 1 terlambat" (amber); "Dampak masyarakat · 6/9 aspek terjawab"; "Produk akhir · 4/10 siap".
ROW 4 two cards (7 : 5):
 "Keputusan terbaru": 3 rows "10.58 · Kep-D-02 · Posko layanan terpadu · TINGGI · 86%", "10.52 · Kep-F-03 · Jalur distribusi alternatif · 71%", "10.41 · Kep-C-02 · Juru bicara tunggal · Perlu arahan" (amber pill).
 "Ringkasan Situasi": 3 calm sentences, citation chips "Inj 2", "Kep-F-03", "Koor F→D", caption "Diterbitkan operator 10.55".
```

### S04 — Skenario & Inject

```
[THEME-LIGHT]
Sidebar: Skenario & Inject active.

SCREEN: "Skenario & Inject" — 1440px.
Card "Linimasa babak": horizontal rounded timeline 08.45–16.00 WIT with four round segments labelled "Babak I · Situasi awal dan konsolidasi", "Babak II · Tekanan lintas sektor", "Babak III · Dampak nasional dan eksternal", "Babak IV · Keputusan terpadu dan pemulihan"; inject markers "Inj 1 09.00 · Dibahas" (green), "Inj 2 10.45 · Dirilis" (indigo), "Inj 3 13.15 · Terjadwal" (outlined), "Inj 4 14.45 · Terjadwal"; vertical line "Sekarang 10.51".
Card "Matriks inject dan sasaran pengujian": soft table with columns Inject, Isu utama, Sasaran yang diuji, Kelompok responden, Status, Keputusan tercatat; rows: "1 · Konektivitas dan pelayanan · Koordinasi operasional dan kesinambungan layanan · C D E F · Dibahas · 9"; "2 · Ketegangan sosial · Perlindungan masyarakat dan legalitas keputusan · B C D · Dirilis · 5"; "3 · Informasi dan perhatian eksternal · Verifikasi, komunikasi, diplomasi · Terjadwal"; "4 · Ketahanan ekonomi dan kebijakan · Prioritas nasional dan keputusan terpadu · Terjadwal".
Card "Peta dimensi skenario": grid 7 rows (Keamanan, Pemerintahan, Sosial, Ekonomi, Infrastruktur, Informasi, Diplomasi) × 4 columns (Inj 1–4) with soft filled dots where a dimension is touched.
Right-side drawer open (e3 shadow) "Inject 2 · Ketegangan sosial dan kebutuhan perlindungan masyarakat": sections "Informasi situasi" (short paragraph with "Fiktif" pill), "Permintaan bantuan" (6 bullets), "Kelompok responden" chips, "Pertanyaan pengendali" (5 items), "Output wajib", "Keputusan terkait (5)".
```

### S05 — Kelompok & Sektor

```
[THEME-LIGHT]
Sidebar: Kelompok & Sektor active.

SCREEN: "Kelompok & Sektor" — 1440px.
Grid of 7 floating cards: "A · Pimpinan strategis", "B · Pertahanan, keamanan, intelijen" (sector chips 1 2 3), "C · Pemerintahan, hukum, diplomasi" (4 5 6 25 27), "D · Sosial dan pelayanan publik" (7–12), "E · Ekonomi dan pembangunan" (13–18), "F · Infrastruktur dan teknologi" (19–24, 26), "G · Pengendali dan evaluator" (28). Each card: decisions count "Keputusan 6", small completeness ring "81%", "Koordinasi terbuka 1", and a muted line "Nilai belum dibuka".
Full-width card "28 sektor terwakili": a compact grid of 28 numbered rounded chips, each with a tiny group letter, all marked with a green check; header pill "28/28 terwakili ✓".
Card "Perwakilan provinsi": six rows (Papua, Papua Barat, Papua Selatan, Papua Tengah, Papua Pegunungan, Papua Barat Daya) with "Penghubung hadir ✓" or "Belum hadir".
```

### S06 — Keputusan

```
[THEME-LIGHT]
Sidebar: Keputusan active.

SCREEN: "Keputusan" — 1440px.
Header row: title "Keputusan"; filter pills "Babak: Semua", "Kelompok: Semua", "Urgensi", "Ranah kewenangan", "Perlu arahan", "Belum ada PJ"; search field.
Summary row of three cards: "Jumlah per kelompok" (horizontal rounded bars A–F with direct labels), "Kelengkapan rata-rata 78%" (ring), "Ranah kewenangan" (small stacked bar: Tidak relevan 70%, Penegakan hukum 18%, OMSP perbantuan 9%, Keputusan politik negara 3%).
Main card: a soft table of decisions with columns ID (mono), Kelompok, Babak, Apa, Penanggung jawab, Kapan, Urgensi, Kelengkapan (ring), Ranah; 8 realistic fictional rows; one row with amber pill "Belum ada PJ", one with "Perlu arahan".
Right drawer open "Kep-C-04": five element blocks "Apa", "Mengapa", "Siapa", "Kapan", "Ukuran"; "Dasar hukum", "Risiko & mitigasi"; "Dampak masyarakat" 9 chips with Ya / Tidak / Belum; "Riwayat" (1 correction with reason "Salah ketik PJ" by "Operator 2 · 11.03").
```

### S07 — Koordinasi

```
[THEME-LIGHT]
Sidebar: Koordinasi active.

SCREEN: "Koordinasi lintas sektor" — 1440px, two cards (5 : 7).
LEFT "Matriks koordinasi": 6×6 grid (rows "Dari A–F", columns "Ke A–F"), rounded cells with counts and tiny status text; diagonal disabled; cell F→D with amber ring "Terlambat 7 mnt".
RIGHT "Permintaan dukungan": list sorted by delay, each item "F → D · Logistik obat ke Kab. X (fiktif) · Bentuk: kesinambungan layanan · Tenggat 10.50 · Terlambat" (amber pill); "C → B · Verifikasi informasi lapangan · Diterima" (green pill); "E → F · Akses jalur distribusi · Terbuka"; "D → C · Mekanisme dialog tokoh adat · Selesai".
```

### S08 — Dampak Masyarakat

```
[THEME-LIGHT]
Sidebar: Dampak Masyarakat active.

SCREEN: "Dampak masyarakat" — 1440px.
Header: filter pill "Babak: Semua"; caption "Persentase keputusan yang menjawab 'Ya' per aspek".
Main card heatmap: rows Kelompok A–F, columns Keselamatan, Kesehatan, Pendidikan, Pangan, Ekonomi, Masyarakat adat, Kelompok rentan, HAM, Informasi; rounded cells with percentages and indigo intensity; a few dotted cells "Belum dinilai".
Side card "Perlu perhatian": "Masyarakat adat · 38% keputusan menjawab", "HAM · 44%", each with a small bar and link "Lihat keputusan".
```

### S09 — Evaluasi

```
[THEME-LIGHT — accent for this screen: purple #7E22CE]
Sidebar: Evaluasi active. Avatar role: "Pimpinan Latihan".

SCREEN: "Evaluasi" — 1440px.
Top banner card: "Nilai masih tertutup untuk peninjau dan layar besar" with purple button "Buka nilai" and caption "Perlu konfirmasi autentikator".
Card "Bobot aspek": a 100% stacked rounded bar with labels "Analisis 15%", "Kecepatan 15%", "Koordinasi 20%", "Kewenangan 15%", "Perlindungan & HAM 15%", "Sumber daya 10%", "Rekomendasi 10%".
Card "Nilai akhir per kelompok": horizontal bars with thin category markers at 60/70/80/90 and labels "A · 86,0 · Baik", "B · 78,0 · Cukup", "C · 84,0 · Baik", "D · 91,0 · Sangat baik", "E · 72,0 · Cukup", "F · 69,0 · Kurang".
Card "Matriks skor": groups × 7 aspects with 1–5 values; one cell with amber chip "Perlu kalibrasi".
Card "Tren antarbabak": small line per group across Babak I–II.
Tooltip example visible: "(4 / 5) × 20 = 16".
```

### S10 — Jadwal & Persiapan

```
[THEME-LIGHT]
Sidebar: Jadwal & Persiapan active.

SCREEN: "Jadwal & persiapan" — 1440px, two columns (7 : 5).
LEFT "Rundown hari H": vertical timeline with rounded nodes: 08.00 Registrasi ✓, 08.20 Pembukaan ✓, 08.40 Penjelasan aturan ✓, 09.00 Kondisi awal ✓, 09.15 Babak I ✓ ("selesai 10.21 · +6 mnt" amber), 10.15 Istirahat ✓, 10.30 Babak II ● (highlighted, "sekarang 10.51"), 12.00 Ishoma, 13.00 Babak III, 14.30 Istirahat, 14.45 Babak IV, 16.00 Presentasi, 16.30 Tinjauan, 16.50 Penutupan.
RIGHT stacked cards: "Persiapan H-7 sampai H" progress ring "8/8 selesai" with list (H-7 Penetapan pimpinan ✓ … H-1 Briefing pengendali ✓); "Personel" rows "Pimpinan latihan 2/2", "Pengendali utama 4/5" (amber), "Evaluator 6/7", "Sekretariat 4/5", "Perwakilan kelompok 38/42".
```

### S11 — Produk & Kriteria

```
[THEME-LIGHT]
Sidebar: Produk & Kriteria active.

SCREEN: "Produk & kriteria" — 1440px, two cards.
"Produk akhir (4/10 siap)": list of 10 items with status pills Siap / Sedang / Belum and a small "Ekspor" link where ready: "Penilaian situasi strategis · Siap", "Analisis enam provinsi · Sedang", "Analisis 28 sektor · Sedang", "Matriks keputusan · Siap", "Matriks koordinasi · Siap", "Matriks dampak masyarakat · Sedang", "Matriks risiko · Belum", "Rencana tindak lanjut · Belum", "Laporan evaluasi · Belum", "Rekomendasi strategis · Siap".
"Kriteria keberhasilan": 10 rows, some auto-measured with small bars: "Seluruh 28 sektor terwakili ✓ 28/28", "Setiap rekomendasi memiliki penanggung jawab · 92%", "Enam provinsi memperoleh perhatian · 6/6 ✓", "Dampak terhadap masyarakat dianalisis · 67%", others with manual check boxes.
```

### S12 — Layar penuh (layar besar)

```
[THEME-DARK — full-screen mode: scale all type ×1.75, minimum body 24px, no sidebar, no hover]

SCREEN: "Layar penuh" — 1920×1080. Floating top bar: "PSOIW", classification pill, large stepper with "Babak II · Tekanan lintas sektor", big times "Skenario 10.51 WIT" and "Sekarang 10.51 WIT"; small badge in the corner "Layar: Proyektor utama".
Cards: LEFT large ISS gauge "52 · Waspada · ▲ +6" with component bars; RIGHT the six-province map with pattern fills and outside labels (no markers, no other countries); BELOW four large StatTiles "Inject 2/4", "Keputusan 14", "Kelengkapan 78%", "Koordinasi terlambat 1"; BOTTOM "Keputusan terbaru" (3 large rows) and "Ringkasan Situasi" (3 sentences). Small pill bottom-right "Rotasi: mati".
```

### S13 — Panel Operator + drawer "Catat keputusan" (1366px)

```
[THEME-LIGHT]
Avatar role: "Operator". Top bar includes a segmented switch "Dashboard | Input" with "Input" active. Sidebar collapsed to a 76px icon rail.

SCREEN: "Panel operator" — 1366×768.
Card "Kendali babak": "Status: Babak II · berjalan"; buttons "Jeda waktu", "Setel waktu", "Babak berikutnya", and a separated danger button "Hentikan latihan".
Card "Inject": rows "Inj 1 · 09.00 · Dibahas ✓", "Inj 2 · 10.45 · Dirilis" with button "Tandai dibahas", "Inj 3 · 13.15 · Terjadwal" with indigo button "Tandai dirilis".
Card "Aksi cepat": large pill buttons with keyboard hints "+ Keputusan  D", "+ Koordinasi  K", "Indikator  I", "Perlu perhatian  P", "Ringkasan  R".
Card "Input terakhir": 3 rows with "Koreksi" links.
Right drawer open (520px, floating, e3): title "Catat keputusan"; group chips A B C D E F (D selected); auto fields "Babak II" and "Inject 2" (editable); fields "Apa (wajib)", "Mengapa", "Penanggung jawab" (autocomplete) + "Pendukung" chips, "Kapan" (time 15.00 WIT), "Ukuran keberhasilan"; urgency segmented "Tinggi / Sedang / Rendah"; segmented "Ranah kewenangan": Tidak relevan (selected) / Penegakan hukum / OMSP perbantuan / Keputusan politik negara; "Dampak masyarakat" nine small three-state chips (Ya / Tidak / Belum); switch "Perlu arahan pimpinan"; live completeness ring "71%"; buttons "Simpan" and indigo "Simpan & baru" with hint "Ctrl+Enter".
```

### S14 — Panel Evaluator (tablet)

```
[THEME-LIGHT — tablet 1024×768 landscape; no sidebar; top bar with segmented switch "Dashboard | Penilaian" (Penilaian active); accent purple #7E22CE]
Avatar role: "Evaluator".

SCREEN: "Penilaian · Kelompok C · Babak II" — group chips A–F (C selected) and round select. Seven rows, one per aspect with weight ("Kualitas analisis situasi · 15%", "Kecepatan dan ketepatan keputusan · 15%", "Koordinasi lintas sektor · 20%", "Kejelasan kewenangan dan legalitas · 15%", "Perlindungan masyarakat dan HAM · 15%", "Pengelolaan sumber daya dan prioritas · 10%", "Kualitas rekomendasi dan rencana tindak lanjut · 10%"), each with a segmented 1–5 control (48px). The "Koordinasi" row is expanded showing descriptor for score 4 and "Bukti: 2 catatan". Right column card "Catatan cepat" (textarea, aspect chips 1–7, "Simpan", hint "Pintasan 1–7 · N · Enter") and card "Nilai sementara · 84,0 · Baik".
```

### S15 — Ringkasan di ponsel (Peninjau)

```
[THEME-LIGHT — MOBILE 390×844; compact floating header with logo, classification pill and "Babak II · 10.51 WIT"; floating bottom dock with 4 items: Ringkasan (active), Keputusan, Koordinasi, Lainnya; no floating button over content]
Avatar role: "Peninjau".

SCREEN: "Ringkasan" single column: stepper pill; ISS card (compact gauge "52 Waspada"); six-province map card (simplified shapes, labels under the map as a list with status pills); 2×2 StatTiles; "Keputusan terbaru" list; Evaluation card shows muted text "Nilai belum dibuka oleh pimpinan".
```

### S16 — Sekretariat: Layar besar & Keamanan

```
[THEME-LIGHT]
Avatar role: "Sekretariat". Sidebar replaced by admin items: Latihan, Paket Skenario, Akun, Layar Besar (active), Keamanan, Ekspor.

SCREEN: "Layar besar" — 1440px. Button "Pasang layar baru" opens a small card "Masukkan kode yang tampil di layar" with six digit boxes. Table of devices: "Proyektor utama · 10.20.0.31 · terlihat 3 dtk lalu · Tampilan: Ringkasan, Keputusan · Tampilkan nilai: mati · Cabut"; "TV ruang pimpinan · 10.20.0.32 · Tampilan: Ringkasan · Tampilkan nilai: hidup · Cabut".
Below, card "Keamanan" with six small StatTiles: "Login gagal / menit 0", "Akun terkunci 0", "Sesi aktif 14", "Stream aktif 31", "Ekspor terakhir 12.02 WIT", "Verifikasi audit ✓ Utuh".
```

### S17 — Overlay (buat sebagai 4 layar terpisah)

```
[THEME-DARK]
SCREEN A: "Pasang layar" — 1920×1080 kiosk screen: centered large text "Kode pemasangan", huge digits "482 913", helper "Masukkan kode ini di Panel Sekretariat › Layar besar · berlaku 4:52".
```

```
[THEME-DARK]
SCREEN B: "Latihan dihentikan" — Ringkasan blurred behind a dim overlay; centered floating card with red-tinted icon circle: "Latihan dihentikan", "Ini bukan bagian dari skenario.", "Dihentikan oleh Operator · 11.02 WIT".
```

```
[THEME-LIGHT]
SCREEN C: "Layar terkunci" — Panel operator blurred; top bar stays sharp; centered card: avatar "OP", "Operator 2", "Layar terkunci setelah 15 menit tidak aktif", six rounded PIN boxes, indigo pill "Buka", link "Bukan Anda? Keluar".
```

```
[THEME-LIGHT]
SCREEN D: "Konfirmasi autentikator" — Evaluasi page behind a floating modal 420px: "Konfirmasi dengan kode autentikator", context "Aksi: Buka nilai untuk peninjau dan layar besar", six digit boxes, buttons "Batal" and indigo "Konfirmasi".
```

---

## 3. Prompt tambahan

- **Ringkasan versi gelap:** jalankan ulang S03 dengan THEME-DARK.
- **Data lama:** `[THEME-LIGHT] Ringkasan with connection lost: sidebar status "● Terputus" in red, every card shows a thin amber ring and chip "Data lama · 3 mnt", and a soft inline notice at the top "Koneksi terputus. Angka mungkin tidak terbaru."`
- **Empty state awal hari:** `[THEME-LIGHT] Ringkasan before the exercise starts: stepper shows "Persiapan", tiles show "—" with captions "Belum ada data", and the decisions card shows the empty state "Keputusan akan muncul setelah Babak I dimulai."`

---

## 4. Prompt perbaikan (satu perubahan per prompt)

| Masalah | Prompt |
|---|---|
| Terasa militer/HUD | `Remove all HUD, tactical, radar and command-center styling. Make it feel like a calm modern SaaS analytics dashboard with floating cards and soft shadows.` |
| Panel tidak melayang | `Detach the sidebar and top bar 12px from the screen edges, 24px radius, frosted glass (72% opacity, 20px blur), soft layered shadow.` |
| Kaca di kartu konten | `Make all content cards solid (#FFFFFF light / #161E30 dark); keep glass only on the sidebar, top bar, dock and Pulau Prioritas.` |
| Navigasi kepanjangan | `Reduce the sidebar to nine items in three captioned groups: SITUASI, HASIL, MUTU.` |
| Font mono di mana-mana | `Use Plus Jakarta Sans for titles and big numbers and Inter elsewhere; JetBrains Mono only for IDs like "Kep-C-04".` |
| Label huruf kapital semua | `Change labels and headers to sentence case; keep all-caps only for short status pills.` |
| Status hanya warna | `Add an icon and a text label to every colored status.` |
| Angka tanpa konteks | `For every stat tile add the time window in the label, a delta pill, a source line and a freshness indicator "● N dtk".` |
| Peta jadi peta dunia | `Replace the map with six simplified flat province shapes only, pattern fills and outside labels; no other countries, roads, pins or markers.` |
| Teks bahasa Inggris | `Translate all UI text to Bahasa Indonesia; keep IDs as is.` |
| Ringkasan perlu digulir | `Fit all Ringkasan content into 1440×900 without scrolling by reducing card padding to 20px and tile height to 112px.` |
| Emoji/ilustrasi | `Remove every emoji, illustration and photo; use rounded line icons only where needed.` |

---

## 5. Checklist QA setelah ekspor (bandingkan dengan `ui-ux-design.md` v2.0)

- [ ] Terasa seperti dashboard analitik modern, bukan pusat komando.
- [ ] Warna hanya dari token §3.1/§3.2. Kaca hanya di bingkai.
- [ ] Plus Jakarta Sans + Inter. Mono hanya untuk ID/hash. Google Fonts diganti font lokal.
- [ ] Navigasi 9 item dalam 3 grup.
- [ ] Penanda klasifikasi di semua layar. Cap Fiktif di data skenario.
- [ ] Status selalu ikon + teks. Peta dan heatmap memakai pola.
- [ ] Peta hanya enam provinsi, tanpa marker.
- [ ] Ringkasan muat di 1440×900 tanpa gulir. Panel Operator lolos di 1366px.
- [ ] Nilai tampak tertutup di layar peninjau (S15) dan layar besar (S12).
- [ ] Hasil Stitch diperlakukan sebagai referensi visual, bukan kode produksi.
