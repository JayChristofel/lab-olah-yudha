# Security — PSOIW Dashboard

> Versi 2.0 · 10 Desember 2026 · Target: OWASP ASVS 4.0.3 Level 2 (area relevan)
> Klasifikasi dokumen: mengikuti klasifikasi latihan (default TERBATAS)

**Dokumen terkait:**

| Dokumen | Isi yang relevan |
|---|---|
| `prd.md` | NFR-06, CNT-01..04 |
| `database.md` | RLS, audit, role DB |
| `implementation-plan.md` | Deploy air-gap |
| `ui-ux-design.md` | §11 |

### Riwayat perubahan

| Versi | Perubahan |
|---|---|
| 2.0 | Disesuaikan dengan pivot ke dashboard: peran lebih sedikit, WebSocket diganti SSE (satu arah), ada perangkat layar besar, tanpa formulir peserta |
| 1.0 | Platform latihan (diarsipkan) |

---

## 1. Ruang lingkup

- **Sistem:** satu server (Docker Compose: Caddy, web, PostgreSQL, backup) di LAN tertutup tanpa internet.
- **Pengguna:** 5–10 operator/evaluator dan 10–40 penampil, ditambah 1–3 layar besar.
- **Masa pakai:** persiapan H-7, pelaksanaan H, AAR H+3..7, lalu arsip.
- **Di luar ruang lingkup:** keamanan fisik, perangkat pribadi di luar sesi, sistem lembaga asal.

## 2. Aset

| Aset | Klasifikasi | Kenapa penting |
|---|---|---|
| Paket skenario (inject babak berikutnya) | TERBATAS | Bocor ke kelompok sebelum waktunya → latihan tidak valid |
| Keputusan dan koordinasi yang diinput | TERBATAS | Bahan evaluasi dan produk akhir |
| Skor dan catatan evaluator | TERBATAS, akses sempit | Integritas penilaian |
| Audit log | Integritas kritis | Bukti jalannya latihan |
| Identitas pengguna | Data pribadi (UU 27/2022) | Privasi |
| Kredensial, sesi, token perangkat layar | Rahasia | Pengambilalihan akun atau tampilan |
| Kunci tanda tangan (pack, jangkar audit, rilis) | Rahasia | Pemalsuan |
| Ekspor PDF/XLSX | TERBATAS | Rawan bocor |

## 3. Arsitektur dan batas kepercayaan

```mermaid
flowchart LR
  subgraph TB1["TB1 · Perangkat pengguna & layar besar (tidak dipercaya)"]
    B[Browser]
    D[Layar besar · kiosk]
  end
  subgraph TB2["TB2 · Wi-Fi/LAN latihan"]
    AP[AP · client isolation]
  end
  subgraph TB3["TB3 · Server (LUKS)"]
    C[Caddy · TLS 1.3 · CA internal]
    W[web · Next.js · API + SSE]
    subgraph TB4["TB4 · Jaringan Docker internal"]
      P[(PostgreSQL 16)]
      BK[backup · pg_dump + age]
    end
  end
  B -- HTTPS + SSE --> AP --> C --> W --> P
  D -- kabel LAN --> C
  BK --> P
```

## 4. Aktor ancaman dan STRIDE

| Kode | Aktor |
|---|---|
| A1 | Penampil penasaran: ingin melihat inject babak berikutnya atau skor |
| A2 | Insider yang membocorkan ekspor atau tangkapan layar |
| A3 | Perangkat liar di Wi-Fi |
| A4 | Akun operator yang ditinggal dalam keadaan terbuka |
| A5 | Input di luar ruang lingkup (konten operasional nyata) |
| A6 | Rantai pasok |

| # | STRIDE | Skenario | Kontrol |
|---|---|---|---|
| T1 | Spoofing | Brute force akun operator | SEC-AUTH-01..04 |
| T2 | Spoofing | Memakai laptop operator yang ditinggal | SEC-SES-03, SEC-AUTH-04 (step-up) |
| T3 | Spoofing | Perangkat liar meniru layar besar | SEC-DSP-01..03 |
| T4 | Tampering | Penampil mengirim request tulis | SEC-AZ-01..03, RLS |
| T5 | Tampering | Mengubah keputusan tanpa jejak | SEC-AUD-01..03, riwayat koreksi |
| T6 | Tampering | MITM Wi-Fi | SEC-NET-02, SEC-WEB-01 |
| T7 | Repudiation | "Bukan saya yang mengubah skor" | SEC-AUD-01 |
| T8 | Info disclosure | Penampil membaca detail inject yang belum dirilis | SEC-AZ-04 |
| T9 | Info disclosure | Skor terlihat sebelum dibuka pimpinan | SEC-AZ-05 |
| T10 | Info disclosure | Kebocoran ekspor atau tangkapan layar | SEC-LEAK-01..03 |
| T11 | Info disclosure | Stream SSE memuat data di luar hak penonton | SEC-RT-02/03 |
| T12 | DoS | Banjir koneksi SSE | SEC-RT-04, SEC-NET-03 |
| T13 | DoS | Server mati atau listrik padam | NFR-02, SEC-HOST-04, playbook §8 P1 |
| T14 | Elevation | XSS lewat teks keputusan | SEC-IN-03, SEC-WEB-02 |
| T15 | Tampering | Paket skenario palsu | SEC-CRY-03 |
| T16 | Supply chain | Paket npm berbahaya | SEC-SC-01..05 |
| T17 | Misuse | Konten operasional nyata diinput | SEC-CNT-01..04 |
| T18 | Info disclosure | Formula injection di XLSX | SEC-IN-05 |

## 5. Matriks hak akses

Legenda: ✓ boleh · — tidak boleh · ⓢ wajib step-up TOTP · ◐ hanya jika `scores_visible` = true.

| Izin | DIRECTOR | OPERATOR | EVALUATOR | ADMIN | VIEWER | DISPLAY |
|---|---|---|---|---|---|---|
| `setup.manage`, `members.manage` | — | — | — | ✓ⓢ | — | — |
| `pack.import` | — | — | — | ✓ⓢ | — | — |
| `display.pair` / `display.revoke` | — | ✓ | — | ✓ | — | — |
| `config.lock` | ✓ⓢ | ✓ⓢ | — | ✓ⓢ | — | — |
| `exercise.transition`, `clock.control` | ✓ⓢ | ✓ⓢ | — | — | — | — |
| `exercise.halt` | ✓ | ✓ | — | — | — | — |
| `inject.mark` (dirilis/dibahas) | — | ✓ | — | — | — | — |
| `inject.read.released` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `inject.read.scheduled` (detail belum dirilis) | ✓ | ✓ | ✓ | ✓ | — | — |
| `indicator.write` | — | ✓ | — | — | — | — |
| `decision.write`, `coordination.write` | — | ✓ | — | — | — | — |
| `record.correct` (koreksi + alasan) | — | ✓ⓢ | — | ✓ⓢ | — | — |
| `content.flag` | ✓ | ✓ | ✓ | — | — | — |
| `priority.write` | ✓ | ✓ | — | — | — | — |
| `checklist.write` | — | ✓ | — | ✓ | — | — |
| `summary.publish` | ✓ | ✓ | — | — | — | — |
| `score.write`, `evalnote.write` | — | — | ✓ | — | — | — |
| `score.read` | ✓ | ✓ | ✓ | ✓ | ◐ | ◐ (dan `show_scores`) |
| `scores.visibility` | ✓ⓢ | — | — | — | — | — |
| `dashboard.read` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ (`allowed_views`) |
| `priority.read`, `checklist.read` | ✓ | ✓ | ✓ | ✓ | — | — |
| `audit.read` / `audit.verify` | ✓ | ✓ | — | ✓ | — | — |
| `export.create` | ✓ⓢ | ✓ⓢ | — | ✓ⓢ | — | — |

Matriks ini dikodekan di `src/server/authz/policy.ts` dan diuji dengan tes tabel. Setiap baris harus punya tes positif dan negatif.

## 6. Kontrol per domain

### 6.1 Autentikasi (SEC-AUTH)

| ID | Kontrol |
|---|---|
| SEC-AUTH-01 | argon2id (m = 19 MiB, t = 2, p = 1) |
| SEC-AUTH-02 | Password awal berupa passphrase acak, wajib diganti saat login pertama. Minimal 12 karakter. Dicek terhadap daftar 100 ribu password bocor (offline) |
| SEC-AUTH-03 | Lockout: 5 kali gagal → 5 menit (berlipat sampai 1 jam). Rate limit per IP 20 percobaan/menit. Pesan error generik |
| SEC-AUTH-04 | TOTP (RFC 6238, tanpa pemakaian ulang kode) untuk DIRECTOR/OPERATOR/ADMIN. Step-up untuk aksi ⓢ, berlaku 15 menit |
| SEC-AUTH-05 | Reset password hanya oleh ADMIN dengan step-up, tercatat di audit |

### 6.2 Sesi (SEC-SES)

| ID | Kontrol |
|---|---|
| SEC-SES-01 | Token 256-bit di cookie `__Host-psoiw_session` (HttpOnly, Secure, SameSite=Strict). DB hanya menyimpan hash |
| SEC-SES-02 | Rotasi saat login, step-up, dan perubahan peran. Masa berlaku absolut 12 jam |
| SEC-SES-03 | Kunci layar setelah 15 menit idle untuk OPERATOR/EVALUATOR/ADMIN/DIRECTOR. Buka dengan PIN atau password |
| SEC-SES-04 | Maksimal 2 sesi aktif per pengguna |
| SEC-SES-05 | Pencabutan sesi langsung menutup stream SSE milik sesi itu |

### 6.3 Otorisasi (SEC-AZ)

| ID | Kontrol |
|---|---|
| SEC-AZ-01 | Setiap route handler/server action memanggil `authorize()` sebelum menyentuh data. Ditolak secara default |
| SEC-AZ-02 | Peran dan scope latihan diambil dari DB, bukan dari input klien |
| SEC-AZ-03 | RLS sebagai lapis kedua (database.md §10) |
| SEC-AZ-04 | VIEWER/DISPLAY hanya menerima inject berstatus `RELEASED`/`DISCUSSED`. Inject terjadwal hanya tampil sebagai judul + jam, tanpa isi |
| SEC-AZ-05 | Skor dan catatan evaluator tertutup bagi VIEWER/DISPLAY sampai pimpinan membuka `scores_visible` |
| SEC-AZ-06 | Input yang ditandai (CNT-04) tidak dikirim ke VIEWER/DISPLAY dan tidak diekspor |

### 6.4 Input/Output (SEC-IN)

| ID | Kontrol |
|---|---|
| SEC-IN-01 | Validasi Zod di server. Teks bebas maksimal 2.000 karakter per field |
| SEC-IN-02 | Query lewat Drizzle atau SQL berparameter |
| SEC-IN-03 | Teks inject dan keputusan dirender sebagai teks biasa atau markdown tersanitasi (`rehype-sanitize`, tanpa HTML mentah, tanpa gambar eksternal) |
| SEC-IN-04 | Impor pack: maksimal 2 MB, YAML safe schema, validasi `strict()`, tanda tangan diverifikasi. Impor CSV akun: maksimal 1 MB |
| SEC-IN-05 | Ekspor XLSX: sel yang diawali `= + - @ \t \r` diberi prefiks `'` |

### 6.5 Keamanan web (SEC-WEB)

| ID | Kontrol |
|---|---|
| SEC-WEB-01 | TLS 1.3 (1.2 dengan AEAD untuk perangkat lama). HSTS. HTTP hanya untuk redirect |
| SEC-WEB-02 | CSP: `default-src 'self'; script-src 'self' 'nonce-{n}' 'strict-dynamic'; style-src 'self' 'nonce-{n}'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'` |
| SEC-WEB-03 | `nosniff`, `Referrer-Policy: no-referrer`, COOP/CORP `same-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` |
| SEC-WEB-04 | CSRF: SameSite=Strict + pengecekan `Origin`/`Sec-Fetch-Site` untuk request non-GET |
| SEC-WEB-05 | Tanpa aset dari luar origin. Build gagal jika ada URL eksternal di bundle |
| SEC-WEB-06 | Error produksi tanpa stack trace |

### 6.6 Real-time / SSE (SEC-RT)

| ID | Kontrol |
|---|---|
| SEC-RT-01 | Endpoint `/api/stream` hanya untuk sesi atau perangkat layar yang valid (cookie same-origin). Header `Origin` dicek |
| SEC-RT-02 | Server menyaring setiap event berdasarkan `visibility` dan izin peran **sebelum** mengirim |
| SEC-RT-03 | Payload event ringkas. Detail diambil lewat GET yang terotorisasi |
| SEC-RT-04 | Maksimal 3 stream per sesi dan 150 total. Heartbeat 25 detik. Stream tanpa aktivitas ditutup setelah 2 menit |

### 6.7 Perangkat layar besar (SEC-DSP)

| ID | Kontrol |
|---|---|
| SEC-DSP-01 | Pemasangan: perangkat membuka `/pasang` dan menampilkan kode 6 digit. Operator/Admin memasukkan kode itu di panel, lalu server memberi token perangkat 256-bit (cookie `__Host-psoiw_display`, HttpOnly) |
| SEC-DSP-02 | Token perangkat hanya berhak `dashboard.read` untuk `allowed_views`. Tidak ada akses API tulis atau ekspor |
| SEC-DSP-03 | Perangkat bisa dicabut kapan saja. Pencabutan langsung menutup stream. Panel menampilkan IP dan `last_seen_at` setiap perangkat |
| SEC-DSP-04 | Layar besar dihubungkan lewat kabel LAN, browser dalam mode kiosk, akun OS terbatas |

### 6.8 Jaringan dan host (SEC-NET, SEC-HOST)

| ID | Kontrol |
|---|---|
| SEC-NET-01 | SSID khusus, WPA3 (atau WPA2-AES), PSK acak ≥ 20 karakter diganti per latihan, client isolation aktif, tanpa uplink internet |
| SEC-NET-02 | Root CA internal dipasang di perangkat. Aturan briefing: jangan pernah mengabaikan peringatan sertifikat |
| SEC-NET-03 | Firewall host: masuk hanya 443/80 dari LAN latihan. SSH hanya dari port admin kabel. Rate limit koneksi di Caddy |
| SEC-NET-04 | DNS lokal `psoiw.lan`. Lease DHCP dicatat |
| SEC-HOST-01 | Debian 12/Ubuntu 24.04 minimal, LUKS2. Patch terakhir H-10, lalu dibekukan |
| SEC-HOST-02 | Container non-root, `read_only`, `no-new-privileges`, `cap_drop: ALL`, image dipin ke digest |
| SEC-HOST-03 | `auditd`, 2 admin bernama, login password SSH dimatikan |
| SEC-HOST-04 | UPS ≥ 30 menit + shutdown rapi otomatis |

### 6.9 Database (SEC-DB)

| ID | Kontrol |
|---|---|
| SEC-DB-01 | PostgreSQL hanya di jaringan Docker internal, SCRAM-SHA-256 |
| SEC-DB-02 | Role dengan hak minimum (database.md §11) |
| SEC-DB-03 | `statement_timeout = 5s`. Log koneksi dan query lambat |
| SEC-DB-04 | Backup dienkripsi `age`. Kunci privat disimpan offline |

### 6.10 Kriptografi dan kunci (SEC-CRY)

| ID | Kontrol |
|---|---|
| SEC-CRY-01 | Rahasia TOTP dienkripsi AES-256-GCM dengan kunci dari Docker secret |
| SEC-CRY-02 | Semua secret dibuat saat provisioning (H-7), diganti per latihan |
| SEC-CRY-03 | Paket skenario ditandatangani ed25519 (minisign). Server hanya menyimpan kunci publik |
| SEC-CRY-04 | Bundle rilis ditandatangani dan diverifikasi sebelum `docker load` |
| SEC-CRY-05 | Hanya primitif standar: `node:crypto`, argon2, pgcrypto, minisign |

| Kunci | Pemegang | Rotasi |
|---|---|---|
| Tanda tangan pack | Pengendali utama (offline) | Tahunan |
| Jangkar audit | Pengendali utama | Per latihan |
| Tanda tangan rilis | JC | Tahunan |
| Privat backup (`age`) | Pengendali utama + arsip | Per latihan |
| Root CA internal | Admin | Per latihan |

### 6.11 Audit (SEC-AUD)

| ID | Kontrol |
|---|---|
| SEC-AUD-01 | Semua input, koreksi, aksi ⓢ, login, pasang/cabut layar, dan ekspor dicatat lewat `audit_append()` |
| SEC-AUD-02 | Append-only: trigger, `TRUNCATE` di-revoke, app hanya punya `EXECUTE` |
| SEC-AUD-03 | Jangkar bertanda tangan di akhir setiap babak dan saat latihan selesai. Verifikasi penuh sebelum AAR |
| SEC-AUD-04 | Log keamanan JSON dipisah dari audit domain, dirotasi |

### 6.12 Kebocoran (SEC-LEAK)

| ID | Kontrol |
|---|---|
| SEC-LEAK-01 | Watermark dinamis (nama/perangkat + waktu, 4%) di dashboard dan ekspor |
| SEC-LEAK-02 | Ekspor membawa `watermark_id` dan SHA-256 yang tercatat |
| SEC-LEAK-03 | Unduhan ekspor lewat tautan sekali pakai, berlaku 5 menit, hanya untuk peran ⓢ |

### 6.13 Konten (SEC-CNT)

| ID | Kontrol |
|---|---|
| SEC-CNT-01 | Skema pack `strict()` tanpa field koordinat/posisi/sasaran/rute |
| SEC-CNT-02 | Peta hanya GeoJSON batas provinsi yang dibundel |
| SEC-CNT-03 | Penandaan input di luar ruang lingkup (CNT-04) tercatat dan menyaring tampilan + ekspor |
| SEC-CNT-04 | Briefing operator: dashboard hanya untuk latihan fiktif. Input operasional nyata ditandai dan dilaporkan ke pengendali utama |

### 6.14 Rantai pasok (SEC-SC)

| ID | Kontrol |
|---|---|
| SEC-SC-01 | `pnpm install --frozen-lockfile` + allowlist install script |
| SEC-SC-02 | CI: osv-scanner, Semgrep, Trivy. Build gagal pada High/Critical yang sudah ada perbaikannya |
| SEC-SC-03 | SBOM CycloneDX per rilis |
| SEC-SC-04 | Image dipin ke digest. Freeze dependensi H-14 |
| SEC-SC-05 | Transfer lewat bundle bertanda tangan. Tidak ada `npm install` di server |

## 7. Privasi (UU 27/2022)

- Data minimal: nama tampilan, instansi, peran.
- Pemberitahuan privasi dan pernyataan kerahasiaan saat login pertama.
- Nilai evaluasi menilai **proses latihan kelompok**, bukan kinerja individu.
- Anonimisasi 90 hari setelah AAR (database.md §12).

## 8. Respons insiden

Henti latihan (`exercise.halt`) selalu tersedia bagi pimpinan dan operator tanpa step-up.

| Kode | Pemicu | Langkah |
|---|---|---|
| P1 | Server down | 1. Latihan tetap berjalan manual (deck tidak bergantung pada dashboard). 2. Restart/restore ≤ 5 menit. 3. Operator menginput susulan dari catatan kertas. 4. Verifikasi audit |
| P2 | Akun operator diduga diambil alih | Cabut sesi → reset password + TOTP → tinjau audit 30 menit terakhir → koreksi data dengan alasan |
| P3 | Peringatan sertifikat / rogue AP | Hentikan akses perangkat → cocokkan sidik jari → pindai SSID → ganti PSK |
| P4 | Layar besar menampilkan hal tak semestinya | Cabut token perangkat → periksa `allowed_views`/`show_scores` → pasang ulang |
| P5 | Ekspor atau foto layar beredar | Telusuri lewat `watermark_id` / watermark visual → laporkan |
| P6 | Verifikasi audit gagal | Snapshot volume → bandingkan dengan jangkar → pencatatan manual paralel → investigasi |

## 9. Pemantauan

Panel Keamanan Admin menampilkan:

- Login gagal per menit
- Akun terkunci
- Sesi aktif
- Stream SSE aktif
- Layar terpasang (IP, terakhir terlihat)
- Ekspor terakhir
- Status verifikasi audit

Item prioritas otomatis untuk Admin muncul jika ada > 10 login gagal per menit, perangkat layar tidak dikenal mencoba memasang, atau verifikasi audit gagal.

## 10. Rencana pengujian keamanan

| Jenis | Alat | Kapan | Lolos jika |
|---|---|---|---|
| Authz | Tes tabel matriks §5 | Setiap commit | 100% baris punya tes positif dan negatif |
| RLS | Tes SQL per peran | CI | Tanpa kebocoran skor/flag ke VIEWER |
| SSE | Tes integrasi | CI | VIEWER tidak menerima event `staff`/`eval` |
| SAST / dependensi | Semgrep, osv-scanner, Trivy | CI | Tanpa High |
| DAST | OWASP ZAP (authenticated) | Akhir Fase 2 | Tanpa High |
| Beban | k6 (80 stream SSE + operator input) | Fase 3 | NFR-01 |
| Pentest manual | ASVS L2 (V2, V3, V4, V5, V8, V9, V13, V14) | H-14 | High/Critical ditutup |
| Purple team | §10.1 | Gladi H-7 | Terdeteksi atau tercegah |

### 10.1 Skenario purple team (MITRE ATT&CK)

| Uji | Teknik | Ekspektasi |
|---|---|---|
| Brute force operator | T1110.001 | Lockout + peringatan di panel |
| Memakai laptop operator yang ditinggal | T1078 | Kunci idle + step-up |
| VIEWER memanggil API tulis keputusan | T1565.001 | 403, RLS menolak, tercatat |
| VIEWER meminta detail inject terjadwal | T1213 | Hanya judul + jam |
| Perangkat liar mencoba memasang sebagai layar | T1200 | Tanpa kode → ditolak. Percobaan tercatat |
| MITM Wi-Fi | T1557 | TLS + HSTS menggagalkan |
| XSS di teks keputusan | T1059.007 | Disanitasi + CSP |
| Formula injection XLSX | T1204.002 | Prefiks `'` |
| Ubah baris audit via SQL | T1565.001 | Trigger menolak. Verifikasi mendeteksi |

## 11. Pemetaan ASVS L2

| Bab | Kontrol |
|---|---|
| V2 Authentication | SEC-AUTH-01..05 |
| V3 Session | SEC-SES-01..05, SEC-DSP-01..03 |
| V4 Access Control | §5, SEC-AZ-01..06 |
| V5 Validation | SEC-IN-01..05 |
| V6 Cryptography | SEC-CRY-01..05 |
| V7 Logging | SEC-AUD-01..04, §9 |
| V8 Data Protection | SEC-LEAK-01..03, §7 |
| V9 Communications | SEC-WEB-01, SEC-NET-02 |
| V10 Malicious Code | SEC-SC-01..05 |
| V12 Files | SEC-IN-04 |
| V13 API | SEC-RT-01..04 |
| V14 Configuration | SEC-WEB-02..06, SEC-HOST-01..04 |

## 12. Checklist pra-produksi (H-7)

- [ ] Semua secret baru, tanpa nilai default.
- [ ] TOTP terdaftar untuk DIRECTOR/OPERATOR/ADMIN.
- [ ] Root CA dibuat, sidik jari dicetak.
- [ ] Paket skenario final ditandatangani dan diverifikasi saat impor.
- [ ] Bundle rilis terverifikasi sebelum `docker load`.
- [ ] Firewall, client isolation, dan LAN tanpa internet diverifikasi dari perangkat pengguna.
- [ ] CSP/header dicek. Tidak ada request ke luar origin.
- [ ] Layar besar dipasang dengan kabel LAN, `allowed_views` dan `show_scores` sudah diperiksa.
- [ ] Uji restore backup berhasil.
- [ ] Verifikasi audit pada gladi lolos.
- [ ] Temuan High/Critical ditutup. Risiko sisa ditandatangani penyelenggara.

## 13. Risiko sisa yang diterima

| Risiko | Kompensasi |
|---|---|
| Foto/tangkapan layar dashboard | Watermark, aturan, pernyataan kerahasiaan |
| Superuser host bisa memanipulasi DB | Jangkar audit bertanda tangan di luar server, 2 admin, auditd |
| PSK Wi-Fi diketahui banyak orang | Client isolation, TLS wajib, PSK per latihan |
| Layar besar di ruang publik terlihat tamu | Default `allowed_views` = Ringkasan saja, skor tertutup |
