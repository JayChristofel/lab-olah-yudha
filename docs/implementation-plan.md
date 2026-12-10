# Implementation Plan — PSOIW Dashboard

> Versi 2.0 · 10 Desember 2026 · Pelaksana: JC (pengembang tunggal, dibantu AI)

**Dokumen terkait:**

| Dokumen | Peran terhadap rencana ini |
|---|---|
| `prd.md` | Apa yang dibangun |
| `database.md` | Skema |
| `security.md` | Kontrol keamanan |
| `ui-ux-design.md` | Antarmuka |
| `stitch-prompts.md` | Referensi visual |

### Riwayat perubahan

| Versi | Perubahan |
|---|---|
| 2.0 | Pivot ke dashboard |
| 2.0 | Arsitektur dipangkas dari 3 layanan Node + Socket.io menjadi **1 aplikasi Next.js + SSE** |
| 2.0 | Jadwal dari ±10 minggu menjadi **±5 minggu** |
| 1.0 | Platform latihan (diarsipkan) |

---

## 1. Ringkasan

Dibangun dalam **4 fase, ±5 minggu**: fondasi, dashboard inti + panel operator, halaman pelengkap + evaluasi + ekspor, lalu hardening dan gladi. Hasilnya bundle Docker bertanda tangan untuk satu server LAN tanpa internet.

**Asumsi:**

- Tanggal latihan belum ada. Jalur cepat 3 minggu tersedia (§8.5).
- Pengembang ±25 jam/minggu.
- Laptop dev hanya untuk pengembangan, bukan server hari-H.

## 2. Arsitektur

```mermaid
flowchart TB
  subgraph Clients["Browser · laptop, tablet, ponsel, layar besar"]
    UI[Next.js app · React 19 · TanStack Query · EventSource]
  end
  subgraph Server["Server · Docker Compose"]
    CAD[Caddy · TLS CA internal · rate limit]
    WEB[web · Next.js 16<br/>Route Handlers + Server Actions + /api/stream SSE]
    PG[(PostgreSQL 16)]
    BK[backup · cron pg_dump + age]
  end
  UI -- HTTPS --> CAD --> WEB
  UI -- SSE /api/stream --> CAD
  WEB -- tx: domain + audit + outbox --> PG
  PG -- NOTIFY psoiw_events --> WEB
  BK --> PG
```

### 2.1 Alur input standar

Contoh: operator mencatat keputusan.

```mermaid
sequenceDiagram
  participant O as Operator
  participant W as web
  participant P as PostgreSQL
  participant V as Layar lain (SSE)
  O->>W: POST /api/decisions (Zod, authorize OPERATOR)
  W->>P: BEGIN; SET LOCAL app.*; INSERT decisions (completeness dihitung);<br/>upsert priority_items jika needs_direction; audit_append(); INSERT exercise_events; COMMIT
  P-->>W: NOTIFY psoiw_events(id)
  W->>W: hub SSE: ambil event, saring visibilitas per koneksi
  W-->>V: event: decision.upserted {id, group, phase}
  V->>W: GET /api/decisions/:id (TanStack Query invalidation)
```

Aturan arsitektur:

1. **Satu proses Next.js** melayani UI, API, dan SSE. Hub SSE in-memory berlangganan `LISTEN psoiw_events` lewat satu koneksi PG khusus.
2. **Satu transaksi per input:** baris domain + audit + event outbox.
3. **Event ringkas.** Klien melakukan invalidasi query lalu mengambil data lewat GET terotorisasi.
4. **Tersambung ulang memakai `Last-Event-ID`.** Server mengirim event yang terlewat dari outbox.

Kenapa SSE, bukan WebSocket: alur datanya hampir seluruhnya server → layar. Input tetap lewat HTTP biasa. SSE lebih sederhana, berjalan di proses Next.js tanpa layanan tambahan, dan tersambung ulang otomatis di browser.

## 3. Stack

| Lapisan | Pilihan |
|---|---|
| Runtime | Node.js 22 LTS |
| Web | Next.js 16 (App Router, runtime Node, `output: 'standalone'`), React 19 |
| Bahasa | TypeScript strict |
| Styling | Tailwind CSS 4 + token PSOIW Floating |
| Komponen | Radix primitives + komponen sendiri (`src/components/ui`) |
| Data klien | TanStack Query + EventSource |
| Animasi | Motion (Framer Motion), dengan dukungan reduced-motion |
| Validasi | Zod (skema dibagi klien–server) |
| DB | PostgreSQL 16 + pgcrypto, Drizzle ORM + SQL tulis tangan |
| Auth | Modul sesi sendiri + `@node-rs/argon2` + `otpauth` |
| Peta | SVG dari GeoJSON batas provinsi (d3-geo) di sisi server. Tanpa tile |
| Chart | visx |
| Ekspor | Playwright Chromium (PDF snapshot), exceljs (XLSX) |
| Tes | Vitest, Playwright, k6 |
| Proxy | Caddy 2 (`tls internal`) |

## 4. Keputusan arsitektur (ADR)

| ADR | Keputusan | Alasan |
|---|---|---|
| 001 | Satu repo, satu app Next.js | Dashboard + panel input kecil. Monorepo multi-app berlebihan |
| 002 | PostgreSQL saja + outbox + LISTEN/NOTIFY | Satu server, < 100 koneksi |
| 003 | SSE, bukan WebSocket | Aliran satu arah, lebih sederhana, tanpa layanan realtime terpisah |
| 004 | Drizzle + SQL tangan untuk trigger/RLS | Kontrol penuh |
| 005 | Sesi buatan sendiri + token perangkat layar | Offline, mudah diaudit, kebutuhan kiosk spesifik |
| 006 | Paket skenario YAML → Zod `strict()` + minisign | Struktur latihan dari deck. Skema jadi pagar batas desain |
| 007 | Peta sebagai SVG statis dari GeoJSON | Hanya 6 poligon. Ringan, tajam di layar besar, tanpa library peta berat |
| 008 | Backup lewat container cron terpisah | Tidak membebani proses web |
| 009 | Tanpa LLM di R1. Ringkasan Situasi berbasis templat | Offline, deterministik |

## 5. Struktur repo

```
psoiw-dashboard/
├─ src/
│  ├─ app/
│  │  ├─ (auth)/masuk, pasang          login, kunci layar, pemasangan layar besar
│  │  ├─ (dashboard)/ringkasan, skenario, kelompok, keputusan, koordinasi,
│  │  │                dampak, evaluasi, jadwal, produk
│  │  ├─ layar/                        mode layar penuh
│  │  ├─ (operator)/operator/...       panel input
│  │  ├─ (evaluator)/evaluator/...     panel skor
│  │  ├─ (admin)/persiapan/...         wizard, akun, layar, keamanan, ekspor
│  │  └─ api/                          route handlers + stream/route.ts (SSE)
│  ├─ components/ui/                   StatTile, IndexGauge, PhaseStepper, ProvinceMap, …
│  ├─ server/
│  │  ├─ authz/                        policy.ts (security.md §5)
│  │  ├─ commands/                     input operator/evaluator (tx + audit + outbox)
│  │  ├─ queries/                      read model per halaman
│  │  ├─ sse/                          hub LISTEN + filter visibilitas
│  │  └─ export/                       PDF/XLSX + watermark
│  ├─ domain/                          murni: completeness, ISS, nilai Σ, kategori, clock
│  ├─ db/                              schema Drizzle, migrations/*.sql, seed
│  └─ scenario/                        skema Zod pack, loader YAML, CLI sign/verify
├─ scenario-packs/psoiw-papua-default/ pack.yaml, provinces.geojson
├─ infra/                              docker-compose.yml, Caddyfile, backup/
├─ docs/                               prd, implementation-plan, database, security, ui-ux-design, stitch-prompts
└─ tests/                              e2e, load, rls
```

`src/domain` tidak boleh mengimpor framework.

## 6. Desain modul kunci

### 6.1 Paket skenario dari deck

| Bagian pack | Sumber di deck |
|---|---|
| `meta` | Slide 1 (judul, tema, durasi) |
| `phases` | Slide 12 + 21 (rundown; Babak I disamakan menjadi 09.15–10.15) |
| `injects` | Slide 13–16 (informasi, dampak, kelompok responden, pertanyaan, output) + slide 17 (isu utama, sasaran diuji) |
| `dimensions` | Slide 11 (7 dimensi) |
| `groups`, `sectors` | Slide 7–8 (Komunikasi strategis dipindah ke C) |
| `rubric` | Slide 32–34 (bobot, skala, kategori) |
| `checklists` | Slide 37 (produk), 38 (kriteria), 39 (persiapan), 40 (personel) |
| `provinces.baseline` + `injects[].indicator_deltas` | Dibuat penyusun skenario (fiktif) agar peta dan ISS punya isi |

```yaml
schema_version: 2
meta: { name: psoiw-papua-default, version: 1.0.0, classification: TERBATAS, fictional: true }
phases:
  - { seq: 4, kind: ROUND, round_no: 1, label: Babak I, theme: Situasi awal dan konsolidasi, start: "09:15", end: "10:15" }
injects:
  - ref: INJ-1
    round: 1
    at: "09:00"
    title: Gangguan pelayanan dan konektivitas
    main_issue: Konektivitas dan pelayanan
    tested_objective: Koordinasi operasional dan kesinambungan layanan
    dimensions: [Infrastruktur, Pemerintahan, Ekonomi]
    responders: [C, D, E, F]
    indicator_deltas: [ { province: 91, key: health.drug_stock_days, to: 6, state: STRAINED } ]
    iss_deltas: { services: +6 }
```

### 6.2 Waktu skenario

Rumus ada di database.md §9. Klien menyinkronkan offset dengan median 5 ping, lalu merender per detik dari `serverNow()`.

### 6.3 Kelengkapan keputusan (FR-OPS-04)

```
completeness = 70 × (unsur terisi / 7) + 30 × (aspek dampak dijawab YA/TIDAK / 9)
unsur = Apa, Mengapa, Siapa (PJ), Kapan, Ukuran, Dasar hukum, Risiko/catatan
```

Jika `domain ≠ NOT_APPLICABLE` tapi otoritasnya kosong, unsur "Dasar hukum" dianggap belum terisi.

### 6.4 ISS (FR-DSH-01)

- Komponen dari pack, misalnya Layanan dasar /35, Ketegangan sosial /25, Informasi /25, Eksternal /15. Batas atas dipilih supaya nilai tipikal ≤ 70%.
- Saat operator menandai inject dirilis, `iss_deltas` dan `indicator_deltas` diterapkan. Operator juga bisa menyetel komponen manual dengan alasan.
- Fungsi murni `iss(events[]) → snapshot`, sehingga hasilnya sama saat replay.

### 6.5 Pulau Prioritas otomatis (FR-DSH-12)

Item dibuat atau ditutup oleh command handler, tanpa worker terpisah:

| Pemicu | Item |
|---|---|
| Keputusan `needs_direction` | "Kep-C-04 menunggu arahan pimpinan" |
| Koordinasi melewati `due_game_at` (dicek saat ada event dan setiap 30 detik oleh timer ringan di hub SSE) | "Koordinasi F → D terlambat 7 mnt" |
| Inject jatuh tempo tapi belum ditandai dirilis | "Inject 3 dijadwalkan 13.15, belum dirilis" |

### 6.6 Ekspor

- **PDF snapshot:** Playwright membuka rute `/layar?export=1` dengan token internal sekali pakai, lalu mencetak ke A4 landscape. Ada header/footer klasifikasi, watermark, dan hash.
- **XLSX:** sheet Keputusan, Koordinasi, Dampak, Nilai, Checklist. Ini bahan langsung untuk 10 produk akhir deck.

## 7. Strategi pengujian

| Lapisan | Alat | Cakupan wajib |
|---|---|---|
| Domain | Vitest | Kelengkapan, ISS, nilai Σ + kategori (termasuk contoh deck (4/5) × 20 = 16), waktu skenario. Target ≥ 90% |
| Authz | Vitest (tes tabel) | Semua baris matriks security.md §5 |
| DB/RLS | Vitest + Postgres container | Skor tersembunyi untuk VIEWER, flag, trigger append-only, verifikasi audit |
| SSE | Vitest | Filter visibilitas, `Last-Event-ID` menyusul event tanpa celah |
| E2E | Playwright | Alur emas: impor pack → kunci → mulai babak → tandai inject → input keputusan → layar besar berubah ≤ 2 dtk → skor → ekspor |
| Beban | k6 | 80 stream SSE + 2 operator input 1 keputusan/10 dtk. p95 ≤ 2 dtk |
| Aksesibilitas | axe-core | Halaman inti, kedua tema |

## 8. Fase dan jadwal

### 8.1 Fase 0 — Fondasi (M1)

| Tugas | Output |
|---|---|
| Repo, lint, tsconfig strict, CI (lint, typecheck, test, Semgrep, osv) | Repo `psoiw-dashboard` |
| Token PSOIW Floating + font lokal + tema terang/gelap | ui-ux-design §3 |
| Migrasi `0001_init.sql` dari database.md + seed | DB jalan di container |
| Skema pack + konversi deck → `pack.yaml` + CLI sign/verify | Pack v1.0.0 bertanda tangan |
| Domain murni (completeness, ISS, nilai, clock) + tes | Tes hijau |
| Auth: login, sesi, kunci layar, TOTP, step-up | FR-AUTH-01/02 |

**Kriteria keluar:** login bekerja, pack terimpor, tes domain ≥ 90%.

### 8.2 Fase 1 — Dashboard inti + panel operator (M2–M3)

| Minggu | Tugas | FR |
|---|---|---|
| M2 | Wizard persiapan (latihan, pack, akun, sektor, kunci). Pasang layar besar | FR-SET-01..06 |
| M2 | Hub SSE + outbox + bingkai aplikasi (stepper, waktu, Pulau Prioritas, kesegaran) | FR-PLT-01/03, FR-DSH-11/12 |
| M2 | Panel Operator: status/babak/waktu, tandai inject, indikator | FR-OPS-01..03 |
| M3 | Ringkasan (ISS, KPI, peta, keputusan terbaru) + mode layar penuh | FR-DSH-01, FR-DSH-10 |
| M3 | Input keputusan cepat + halaman Keputusan. Input koordinasi + halaman Koordinasi | FR-OPS-04/05, FR-DSH-04/05 |
| M3 | Skenario & Inject, Kelompok & Sektor. Item prioritas, koreksi + riwayat, penandaan | FR-DSH-02/03, FR-OPS-06/08/09 |

**Kriteria keluar:** E2E alur emas sampai keputusan tampil di layar besar ≤ 2 detik. Demo 1 babak dengan 2 operator.

### 8.3 Fase 2 — Pelengkap, evaluasi, ekspor (M4)

| Tugas | FR |
|---|---|
| Panel Evaluator + halaman Evaluasi + buka/tutup skor | FR-EVL-01..03, FR-DSH-07 |
| Dampak Masyarakat, Jadwal & Persiapan, Produk & Kriteria, checklist | FR-DSH-06/08/09, FR-OPS-07 |
| Ringkasan Situasi templat | FR-DSH-13 |
| Ekspor PDF + XLSX, audit viewer + verifikasi | FR-EXP-01/02, FR-AUD-01/02 |

**Kriteria keluar:** ekspor ≤ 5 menit setelah latihan selesai. ZAP tanpa temuan High.

### 8.4 Fase 3 — Hardening dan gladi (M5)

| Tugas | Output |
|---|---|
| Uji beban k6 + optimasi | Laporan NFR-01 |
| Pentest manual + purple team (security.md §10.1) | Temuan ditutup |
| Aksesibilitas + uji keterbacaan layar besar 5 m | Laporan NFR-04 |
| Bundle air-gap bertanda tangan + SBOM | `psoiw-dashboard-1.0.0.bundle` |
| Panduan operator 1 halaman + gladi dengan operator nyata | Daftar perbaikan ditutup sebelum H-7 |

### 8.5 Jalur cepat (3 minggu)

| Minggu | Cakupan |
|---|---|
| 1 | Fase 0 dipadatkan |
| 2 | Ringkasan, Keputusan, Koordinasi, Panel Operator, layar penuh |
| 3 | Evaluasi + ekspor XLSX + hardening minimum + gladi |

Yang ditunda: Dampak, Jadwal, Produk, Ringkasan Situasi, PDF.

## 9. CI/CD dan rilis air-gap

```
[push] → CI: lint · typecheck · unit · RLS · SSE · e2e · Semgrep · osv · build image · Trivy · SBOM
[tag]  → docker save + SHA256SUMS + minisign → bundle
[USB]  → server: minisign -V → sha256sum -c → docker load → compose up → migrasi → smoke test
```

Freeze dependensi H-14. Bundle versi sebelumnya disimpan untuk rollback.

## 10. Deploy

| Komponen | Minimum |
|---|---|
| Server | 4 core, RAM 8 GB, SSD 128 GB, LUKS2 |
| Cadangan | Laptop setara dengan bundle + backup terbaru |
| Jaringan | 1 AP Wi-Fi 6 khusus, switch, kabel untuk server, operator, dan layar besar |
| Daya | UPS ≥ 30 menit |
| Layar | Proyektor/TV ≥ 1080p, browser mode kiosk |

```yaml
services:
  web:
    image: psoiw/dashboard@sha256:<digest>
    read_only: true
    user: "10001:10001"
    security_opt: ["no-new-privileges:true"]
    cap_drop: ["ALL"]
    tmpfs: ["/tmp"]
    secrets: [db_app_password, totp_kek, session_pepper]
    networks: [edge, internal]
  postgres:
    image: postgres:16-alpine@sha256:<digest>
    networks: [internal]
  backup:
    image: psoiw/backup@sha256:<digest>      # cron pg_dump + age
    networks: [internal]
networks: { edge: {}, internal: { internal: true } }
```

## 11. Runbook

Diselaraskan dengan deck slide 21 dan 39.

| Waktu | Aktivitas | PIC |
|---|---|---|
| H-10 | Patch host, LUKS, Root CA | Admin |
| H-7 | Deploy bundle, secret, impor pack bertanda tangan, akun + TOTP | Admin + pengendali utama |
| H-5 | Pack final disahkan | Pengendali utama |
| H-3 | Uji restore, checklist security §12 | Admin |
| H-2 | Pasang jaringan + layar besar (kabel), uji keterbacaan, gladi operator | Admin + JC |
| H-1 | Briefing operator/evaluator, pasang Root CA, kunci konfigurasi | Sekretariat |
| H 07.00 | Server menyala, smoke test, setel waktu skenario | Admin |
| H 09.00 | Mulai latihan (operator ubah status) | Operator |
| H setiap babak | Tandai inject, input keputusan/koordinasi, skor. Di akhir babak: backup + jangkar audit + ekspor PDF snapshot | Operator, evaluator |
| H 16.30 | Latihan selesai: verifikasi audit, ekspor PDF + XLSX, salin backup ke 2 USB | Operator + Admin |
| H+3..7 | AAR memakai data dashboard | Evaluator |
| H+90 | Anonimisasi | Admin |

## 12. Register risiko

| # | Risiko | Mitigasi |
|---|---|---|
| R1 | Pengembang tunggal | Jalur cepat, MoSCoW ketat |
| R2 | Tanggal maju | Putuskan PRD Q1 di M1 |
| R3 | Operator kewalahan saat presentasi | Input ≤ 90 dtk, 2 operator, input susulan diizinkan |
| R4 | Wi-Fi buruk | Server, operator, dan layar besar memakai kabel |
| R5 | Pack telat disahkan | Pack default dari deck sejak M1 |
| R6 | Lingkup melebar kembali menjadi platform latihan | PRD §3.2 non-tujuan |

## 13. Definition of Done

- [ ] FR lolos kriteria penerimaan.
- [ ] Tes unit/integrasi + tes authz positif dan negatif.
- [ ] Input menulis audit + outbox dalam satu transaksi.
- [ ] UI memenuhi ui-ux-design §15.
- [ ] Tanpa request ke luar origin.
- [ ] Dokumen diperbarui bila kontrak berubah.

## 14. Langkah berikutnya

1. Jawab PRD Q1–Q5.
2. Buat repo `psoiw-dashboard`, commit keenam dokumen ke `docs/`.
3. Konversi deck → `pack.yaml` (termasuk indikator awal fiktif enam provinsi).
4. Generate layar S01–S04 di Stitch sebagai referensi visual sebelum Fase 1.
