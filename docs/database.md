# Desain Database — PSOIW Dashboard

> Versi 2.0 · 10 Desember 2026 · PostgreSQL 16 · Drizzle ORM + migrasi SQL eksplisit

**Dokumen terkait:**

| Dokumen | Peran terhadap dokumen ini |
|---|---|
| `prd.md` | Requirement FR/NFR |
| `security.md` | Akses, RLS, enkripsi |
| `implementation-plan.md` | Alur data dan SSE |

### Riwayat perubahan

| Versi | Perubahan |
|---|---|
| 2.0 | Disesuaikan dengan pivot ke dashboard |
| 2.0 | **Dihapus:** formulir peserta, revisi formulir, kunci bagian, penerima inject, keputusan cabang, RFI, artefak Sel Simulasi |
| 2.0 | **Ditambah:** `decisions` sebagai input operator, `checklist_items`, `display_devices`, `revisions` generik |
| 1.0 | Skema platform latihan (diarsipkan) |

---

## 1. Prinsip

1. **Satu sumber kebenaran.** Seluruh state ada di PostgreSQL. Tidak ada Redis.
2. **Struktur dari paket skenario, isi dari operator.** Babak, inject, kelompok, sektor, rubrik, dan checklist diimpor dari paket. Keputusan, koordinasi, indikator, skor, dan centang checklist diinput saat latihan.
3. **Append-only untuk jejak.** Audit log, riwayat koreksi (`revisions`), dan event stream tidak pernah di-UPDATE/DELETE.
4. **Transactional outbox.** Setiap input menulis baris domain, audit, dan event dalam satu transaksi. Server-Sent Events (SSE) hanya menyiarkan event yang sudah commit.
5. **Waktu ganda.** `real_at` (waktu sekarang) dan `game_at` (waktu skenario), ditampilkan dalam `Asia/Jayapura`.
6. **Pertahanan berlapis.** Otorisasi di aplikasi, ditambah Row Level Security sebagai lapis kedua.

## 2. ERD

```mermaid
erDiagram
  users ||--o{ exercise_members : ""
  users ||--o{ sessions : ""
  exercises ||--o{ exercise_members : ""
  exercises }o--|| scenario_packs : "memakai"
  exercises ||--o{ display_devices : ""
  exercises ||--o{ groups : ""
  groups ||--o{ group_sectors : ""
  sectors ||--o{ group_sectors : ""
  exercises ||--o{ phases : ""
  exercises ||--o{ injects : ""
  phases ||--o{ injects : ""
  exercises ||--o{ decisions : ""
  groups ||--o{ decisions : ""
  exercises ||--o{ coordination_items : ""
  provinces ||--o{ scenario_indicators : ""
  exercises ||--o{ iss_snapshots : ""
  exercises ||--o{ rubric_aspects : ""
  exercises ||--o{ scores : ""
  exercises ||--o{ eval_notes : ""
  exercises ||--o{ checklist_items : ""
  exercises ||--o{ priority_items : ""
  exercises ||--o{ revisions : ""
  exercises ||--o{ exercise_events : "outbox"
  exercises ||--o{ exports : ""
```

## 3. Enum

```sql
CREATE TYPE member_role     AS ENUM ('DIRECTOR','OPERATOR','EVALUATOR','ADMIN','VIEWER');
CREATE TYPE exercise_status AS ENUM ('PREPARATION','BRIEFING','RUNNING','PAUSED','HALTED','PRESENTATION','HOTWASH','ENDEX','AAR','ARCHIVED');
CREATE TYPE phase_kind      AS ENUM ('BRIEFING','ROUND','BREAK','PRESENTATION','HOTWASH','CLOSING');
CREATE TYPE phase_status    AS ENUM ('PLANNED','ACTIVE','DONE','SKIPPED');
CREATE TYPE inject_status   AS ENUM ('SCHEDULED','RELEASED','DISCUSSED');
CREATE TYPE urgency         AS ENUM ('TINGGI','SEDANG','RENDAH');
CREATE TYPE authority_domain AS ENUM ('LAW_ENFORCEMENT','OMSP_ASSISTANCE','STATE_POLITICAL_DECISION','NOT_APPLICABLE');
CREATE TYPE impact_answer   AS ENUM ('YA','TIDAK','BELUM');
CREATE TYPE coord_status    AS ENUM ('OPEN','ACCEPTED','REJECTED','DONE');
CREATE TYPE service_state   AS ENUM ('NORMAL','STRAINED','CRITICAL','NO_DATA');
CREATE TYPE checklist_kind  AS ENUM ('PREPARATION','FINAL_PRODUCT','SUCCESS_CRITERION');
CREATE TYPE priority_level  AS ENUM ('INFO','WARN','CRITICAL');
CREATE TYPE priority_status AS ENUM ('OPEN','SNOOZED','RESOLVED');
CREATE TYPE export_format   AS ENUM ('PDF','XLSX');
```

`DISPLAY` bukan peran pengguna, melainkan perangkat (tabel `display_devices`). Dengan begitu layar besar tidak punya password atau sesi interaktif.

## 4. Referensi (di-seed)

```sql
CREATE TABLE sectors (
  id    smallint PRIMARY KEY CHECK (id BETWEEN 1 AND 28),
  name  text NOT NULL
);

CREATE TABLE provinces (
  id      smallint PRIMARY KEY,          -- kode wilayah 91..96
  name    text NOT NULL,
  geo_key text UNIQUE NOT NULL           -- kunci ke GeoJSON batas administrasi yang dibundel
);
```

**Seed provinsi:**

| id | Provinsi |
|---|---|
| 91 | Papua |
| 92 | Papua Barat |
| 93 | Papua Selatan |
| 94 | Papua Tengah |
| 95 | Papua Pegunungan |
| 96 | Papua Barat Daya |

Verifikasi kode terhadap Kepmendagri terbaru sebelum seed final.

**Seed sektor:** 28 sektor dari deck slide 8. Pemetaan default:

| Kelompok | Sektor |
|---|---|
| B | 1–3 |
| C | 4, 5, 6, 25, 27 |
| D | 7–12 |
| E | 13–18 |
| F | 19–24, 26 |
| G | 28 |

## 5. Identitas, sesi, perangkat layar

```sql
CREATE TABLE users (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username        citext UNIQUE NOT NULL,
  display_name    text NOT NULL,
  organization    text,
  password_hash   text NOT NULL,               -- argon2id
  must_change_pw  boolean NOT NULL DEFAULT true,
  pin_hash        text,                        -- kunci layar
  totp_secret_enc bytea,                       -- AES-256-GCM, kunci di Docker secret
  failed_attempts smallint NOT NULL DEFAULT 0,
  locked_until    timestamptz,
  disabled_at     timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  last_login_at   timestamptz
);

CREATE TABLE sessions (
  id_hash       bytea PRIMARY KEY,             -- SHA-256 token
  user_id       uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exercise_id   uuid,
  created_at    timestamptz NOT NULL DEFAULT now(),
  last_seen_at  timestamptz NOT NULL DEFAULT now(),
  expires_at    timestamptz NOT NULL,
  step_up_at    timestamptz,
  locked_at     timestamptz,
  revoked_at    timestamptz,
  ip inet, user_agent text
);

CREATE TABLE display_devices (                 -- FR-SET-05
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exercise_id   uuid NOT NULL,
  name          text NOT NULL,                 -- 'Proyektor ruang utama'
  token_hash    bytea UNIQUE NOT NULL,         -- token perangkat (cookie), SHA-256
  allowed_views text[] NOT NULL DEFAULT '{summary}',
  show_scores   boolean NOT NULL DEFAULT false,
  paired_by     uuid REFERENCES users(id),
  paired_at     timestamptz NOT NULL DEFAULT now(),
  last_seen_at  timestamptz,
  revoked_at    timestamptz
);
```

Kode pasangan 6 digit berlaku 5 menit. Kode ini disimpan di memori aplikasi, tidak di DB.

## 6. Domain latihan

### 6.1 Latihan, pack, kelompok, anggota

```sql
CREATE TABLE scenario_packs (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name           text NOT NULL,
  version        text NOT NULL,
  schema_version smallint NOT NULL,
  content        jsonb NOT NULL,
  sha256         bytea NOT NULL,
  signature      bytea,
  signer_key_id  text,
  imported_by    uuid REFERENCES users(id),
  imported_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (name, version)
);

CREATE TABLE exercises (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code              text UNIQUE NOT NULL,            -- 'PSOIW-2026-01'
  title             text NOT NULL,
  classification    text NOT NULL DEFAULT 'TERBATAS',
  timezone          text NOT NULL DEFAULT 'Asia/Jayapura',
  status            exercise_status NOT NULL DEFAULT 'PREPARATION',
  scenario_pack_id  uuid REFERENCES scenario_packs(id),
  config_locked_at  timestamptz,
  clock_running     boolean NOT NULL DEFAULT false,
  clock_anchor_real timestamptz,
  clock_anchor_game timestamptz,
  scores_visible    boolean NOT NULL DEFAULT false,  -- dibuka pimpinan (FR-DSH-07, Q4)
  situation_summary text,                            -- Ringkasan Situasi terbit (FR-DSH-13)
  created_at        timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE display_devices ADD FOREIGN KEY (exercise_id) REFERENCES exercises(id);

CREATE TABLE groups (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exercise_id uuid NOT NULL REFERENCES exercises(id),
  code        char(1) NOT NULL CHECK (code IN ('A','B','C','D','E','F','G')),
  name        text NOT NULL,                  -- 'Pemerintahan, hukum, diplomasi'
  is_player   boolean NOT NULL,
  UNIQUE (exercise_id, code)
);

CREATE TABLE group_sectors (
  exercise_id uuid NOT NULL REFERENCES exercises(id),
  sector_id   smallint NOT NULL REFERENCES sectors(id),
  group_id    uuid NOT NULL REFERENCES groups(id),
  PRIMARY KEY (exercise_id, sector_id)
);

CREATE TABLE exercise_members (
  exercise_id uuid NOT NULL REFERENCES exercises(id),
  user_id     uuid NOT NULL REFERENCES users(id),
  role        member_role NOT NULL,
  PRIMARY KEY (exercise_id, user_id)
);
```

### 6.2 Babak dan inject (struktur dari pack, status dari operator)

```sql
CREATE TABLE phases (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exercise_id   uuid NOT NULL REFERENCES exercises(id),
  seq           smallint NOT NULL,
  kind          phase_kind NOT NULL,
  label         text NOT NULL,                -- 'Babak II'
  round_no      smallint CHECK (round_no BETWEEN 1 AND 4),
  theme         text,                         -- 'Tekanan lintas sektor'
  planned_start timestamptz NOT NULL,
  planned_end   timestamptz NOT NULL,
  actual_start  timestamptz,
  actual_end    timestamptz,
  status        phase_status NOT NULL DEFAULT 'PLANNED',
  UNIQUE (exercise_id, seq)
);

CREATE TABLE injects (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exercise_id        uuid NOT NULL REFERENCES exercises(id),
  phase_id           uuid NOT NULL REFERENCES phases(id),
  pack_ref           text NOT NULL,           -- 'INJ-2'
  title              text NOT NULL,
  main_issue         text NOT NULL,           -- matriks slide 17
  tested_objective   text NOT NULL,
  dimensions         text[] NOT NULL,         -- dimensi slide 11
  body_md            text NOT NULL,
  responder_groups   char(1)[] NOT NULL,
  questions          jsonb NOT NULL,
  required_outputs   jsonb NOT NULL,
  indicator_deltas   jsonb NOT NULL DEFAULT '[]',
  iss_deltas         jsonb NOT NULL DEFAULT '{}',
  scheduled_game_at  timestamptz NOT NULL,
  status             inject_status NOT NULL DEFAULT 'SCHEDULED',
  released_at        timestamptz, released_by uuid REFERENCES users(id),
  discussed_at       timestamptz,
  UNIQUE (exercise_id, pack_ref)
);
```

### 6.3 Keputusan (input operator)

```sql
CREATE TABLE decisions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  display_code    text NOT NULL,                  -- 'Kep-C-04' (dibuat server)
  exercise_id     uuid NOT NULL REFERENCES exercises(id),
  group_id        uuid NOT NULL REFERENCES groups(id),
  phase_id        uuid NOT NULL REFERENCES phases(id),
  inject_id       uuid REFERENCES injects(id),
  what            text NOT NULL,                  -- Apa
  why             text,                           -- Mengapa
  owner_org       text,                           -- Siapa (PJ)
  supporting_orgs text[] NOT NULL DEFAULT '{}',
  due_game_at     timestamptz,                    -- Kapan
  indicators      text,                           -- Ukuran
  legal_basis     text,
  urgency         urgency NOT NULL DEFAULT 'SEDANG',
  domain          authority_domain NOT NULL DEFAULT 'NOT_APPLICABLE',
  domain_authority text,
  impacts         jsonb NOT NULL,                 -- {safety:'YA', health:'BELUM', ...} 9 aspek (slide 29)
  completeness    numeric(5,2) NOT NULL,          -- dihitung server (implementation-plan §6.3)
  needs_direction boolean NOT NULL DEFAULT false, -- muncul di Pulau Prioritas
  flagged         boolean NOT NULL DEFAULT false, -- CNT-04
  version         integer NOT NULL DEFAULT 1,
  entered_by      uuid NOT NULL REFERENCES users(id),
  entered_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (exercise_id, display_code),
  CHECK (domain = 'NOT_APPLICABLE' OR domain_authority IS NOT NULL)
);
CREATE INDEX ON decisions (exercise_id, phase_id, group_id) WHERE NOT flagged;
```

### 6.4 Koordinasi, indikator, ISS, prioritas

```sql
CREATE TABLE coordination_items (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exercise_id   uuid NOT NULL REFERENCES exercises(id),
  phase_id      uuid REFERENCES phases(id),
  from_group_id uuid NOT NULL REFERENCES groups(id),
  to_group_id   uuid NOT NULL REFERENCES groups(id),
  problem       text NOT NULL,
  support_kind  text NOT NULL,
  due_game_at   timestamptz,
  status        coord_status NOT NULL DEFAULT 'OPEN',
  note          text,
  flagged       boolean NOT NULL DEFAULT false,
  version       integer NOT NULL DEFAULT 1,
  entered_by    uuid NOT NULL REFERENCES users(id),
  entered_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  CHECK (from_group_id <> to_group_id),
  CHECK (status <> 'REJECTED' OR note IS NOT NULL)
);

CREATE TABLE scenario_indicators (
  id                 bigserial PRIMARY KEY,
  exercise_id        uuid NOT NULL REFERENCES exercises(id),
  province_id        smallint NOT NULL REFERENCES provinces(id),
  key                text NOT NULL,         -- 'health.drug_stock_days'
  label              text NOT NULL,
  value              numeric NOT NULL,
  unit               text NOT NULL,
  state              service_state NOT NULL,
  source_ref         text NOT NULL,         -- 'INJ-1/Data 1.2' atau 'Operator'
  valid_from_game_at timestamptz NOT NULL,
  entered_by         uuid REFERENCES users(id),
  created_at         timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON scenario_indicators (exercise_id, province_id, key, valid_from_game_at DESC);

CREATE TABLE iss_snapshots (
  id              bigserial PRIMARY KEY,
  exercise_id     uuid NOT NULL REFERENCES exercises(id),
  game_at         timestamptz NOT NULL,
  total           smallint NOT NULL CHECK (total BETWEEN 0 AND 100),
  components      jsonb NOT NULL,           -- [{key,label,value,max}]
  cause_refs      text[] NOT NULL,
  formula_version smallint NOT NULL
);

CREATE TABLE priority_items (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exercise_id   uuid NOT NULL REFERENCES exercises(id),
  level         priority_level NOT NULL,
  title         text NOT NULL,
  owner_label   text NOT NULL,
  due_game_at   timestamptz,
  ref           jsonb,                      -- {type:'decision', id:'…'}
  dedupe_key    text NOT NULL,
  status        priority_status NOT NULL DEFAULT 'OPEN',
  snoozed_until timestamptz,
  created_by    uuid REFERENCES users(id),  -- NULL = dibuat sistem
  created_at    timestamptz NOT NULL DEFAULT now(),
  resolved_at   timestamptz,
  UNIQUE (exercise_id, dedupe_key)
);
```

### 6.5 Evaluasi

```sql
CREATE TABLE rubric_aspects (
  exercise_id uuid NOT NULL REFERENCES exercises(id),
  code        smallint NOT NULL CHECK (code BETWEEN 1 AND 7),
  name        text NOT NULL,
  weight      numeric(5,2) NOT NULL CHECK (weight > 0),   -- 15/15/20/15/15/10/10
  descriptors jsonb NOT NULL,
  PRIMARY KEY (exercise_id, code)
);

CREATE TABLE eval_notes (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exercise_id   uuid NOT NULL REFERENCES exercises(id),
  evaluator_id  uuid NOT NULL REFERENCES users(id),
  group_id      uuid NOT NULL REFERENCES groups(id),
  phase_id      uuid REFERENCES phases(id),
  aspect_code   smallint NOT NULL CHECK (aspect_code BETWEEN 1 AND 7),
  note          text NOT NULL,
  observed_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE scores (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exercise_id   uuid NOT NULL REFERENCES exercises(id),
  evaluator_id  uuid NOT NULL REFERENCES users(id),
  group_id      uuid NOT NULL REFERENCES groups(id),
  phase_id      uuid NOT NULL REFERENCES phases(id),
  aspect_code   smallint NOT NULL,
  score         smallint NOT NULL CHECK (score BETWEEN 1 AND 5),
  evidence_ids  uuid[] NOT NULL DEFAULT '{}',
  scored_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (exercise_id, evaluator_id, group_id, phase_id, aspect_code),
  FOREIGN KEY (exercise_id, aspect_code) REFERENCES rubric_aspects(exercise_id, code),
  CHECK (score BETWEEN 3 AND 4 OR cardinality(evidence_ids) >= 1)       -- FR-EVL-01
);

CREATE VIEW group_final_scores AS
WITH per_aspect AS (
  SELECT exercise_id, group_id, aspect_code, AVG(score)::numeric AS avg_score
  FROM scores GROUP BY 1,2,3
)
SELECT p.exercise_id, p.group_id,
       round(SUM((p.avg_score / 5) * r.weight), 2) AS final_score,
       CASE
         WHEN SUM((p.avg_score / 5) * r.weight) >= 90 THEN 'Sangat baik'
         WHEN SUM((p.avg_score / 5) * r.weight) >= 80 THEN 'Baik'
         WHEN SUM((p.avg_score / 5) * r.weight) >= 70 THEN 'Cukup'
         WHEN SUM((p.avg_score / 5) * r.weight) >= 60 THEN 'Kurang'
         ELSE 'Perlu perbaikan menyeluruh' END AS category
FROM per_aspect p
JOIN rubric_aspects r ON r.exercise_id = p.exercise_id AND r.code = p.aspect_code
GROUP BY p.exercise_id, p.group_id;
```

Skor dirata-rata lintas babak dan lintas evaluator per aspek. Bobot dan kategori diambil dari deck slide 32 dan 34.

### 6.6 Checklist (persiapan, produk akhir, kriteria)

```sql
CREATE TABLE checklist_items (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exercise_id  uuid NOT NULL REFERENCES exercises(id),
  kind         checklist_kind NOT NULL,
  seq          smallint NOT NULL,
  label        text NOT NULL,        -- 'H-5 · Finalisasi skenario dan inject'
  due_label    text,                 -- 'H-5' atau '16.30 WIT'
  expected     text,                 -- 'Paket skenario'
  done_at      timestamptz,
  done_by      uuid REFERENCES users(id),
  note         text,
  UNIQUE (exercise_id, kind, seq)
);
```

Isi default berasal dari pack:

| Kind | Isi dari deck |
|---|---|
| `PREPARATION` | 8 baris H-7..H (slide 39) |
| `FINAL_PRODUCT` | 10 produk (slide 37) |
| `SUCCESS_CRITERION` | 10 kriteria (slide 38) |

### 6.7 Riwayat koreksi dan ekspor

```sql
CREATE TABLE revisions (                        -- FR-OPS-08 (append-only)
  id           bigserial PRIMARY KEY,
  exercise_id  uuid NOT NULL REFERENCES exercises(id),
  entity_type  text NOT NULL,                     -- 'decision' | 'coordination' | 'indicator' | ...
  entity_id    text NOT NULL,
  version      integer NOT NULL,
  before       jsonb NOT NULL,
  after        jsonb NOT NULL,
  reason       text NOT NULL CHECK (length(trim(reason)) >= 5),
  edited_by    uuid NOT NULL REFERENCES users(id),
  edited_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE exports (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exercise_id  uuid NOT NULL REFERENCES exercises(id),
  kind         text NOT NULL,                     -- 'SUMMARY_PDF' | 'DATA_XLSX'
  format       export_format NOT NULL,
  scope        text NOT NULL,                     -- 'Babak II' | 'Akhir hari'
  storage_path text NOT NULL,
  sha256       bytea NOT NULL,
  watermark_id text NOT NULL,
  exported_by  uuid NOT NULL REFERENCES users(id),
  exported_at  timestamptz NOT NULL DEFAULT now()
);
```

## 7. Audit log berantai hash (FR-AUD-01)

Tidak berubah dari v1.0:

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE audit_head (id boolean PRIMARY KEY DEFAULT true CHECK (id),
                         last_seq bigint NOT NULL, last_hash bytea NOT NULL);
INSERT INTO audit_head VALUES (true, 0, decode(repeat('00', 32), 'hex'));

CREATE TABLE audit_log (
  seq bigint PRIMARY KEY, at_us bigint NOT NULL, exercise_id uuid,
  actor_user_id uuid, actor_role member_role, action text NOT NULL,
  entity_type text NOT NULL, entity_id text NOT NULL, payload jsonb NOT NULL,
  prev_hash bytea NOT NULL, hash bytea NOT NULL
);

CREATE FUNCTION audit_append(p_exercise uuid, p_actor uuid, p_role member_role,
  p_action text, p_entity_type text, p_entity_id text, p_payload jsonb)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE h audit_head%ROWTYPE; v_seq bigint;
        v_at bigint := (extract(epoch FROM clock_timestamp()) * 1000000)::bigint;
        v_body jsonb; v_hash bytea;
BEGIN
  SELECT * INTO h FROM audit_head WHERE id FOR UPDATE;
  v_seq  := h.last_seq + 1;
  v_body := jsonb_build_object('seq',v_seq,'at_us',v_at,'exercise',p_exercise,'actor',p_actor,
            'role',p_role,'action',p_action,'entity_type',p_entity_type,'entity_id',p_entity_id,'payload',p_payload);
  v_hash := digest(h.last_hash || convert_to(v_body::text,'UTF8'), 'sha256');
  INSERT INTO audit_log VALUES (v_seq,v_at,p_exercise,p_actor,p_role,p_action,p_entity_type,p_entity_id,p_payload,h.last_hash,v_hash);
  UPDATE audit_head SET last_seq = v_seq, last_hash = v_hash WHERE id;
  RETURN v_seq;
END $$;

CREATE FUNCTION forbid_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'append-only table: % on %', TG_OP, TG_TABLE_NAME; END $$;
CREATE TRIGGER audit_log_immutable BEFORE UPDATE OR DELETE ON audit_log FOR EACH ROW EXECUTE FUNCTION forbid_mutation();
CREATE TRIGGER revisions_immutable BEFORE UPDATE OR DELETE ON revisions FOR EACH ROW EXECUTE FUNCTION forbid_mutation();
```

- Aksi untuk pengguna tampilan (`DISPLAY`) dicatat dengan `actor_user_id = NULL` dan `entity_type = 'display'` (pasang/cabut).
- `audit_verify(from, to)` mengembalikan `seq` pertama yang tidak cocok.
- Di akhir setiap babak, `(last_seq, last_hash)` ditandatangani sebagai jangkar (security.md SEC-AUD-03).
- Latihan tidak pernah di-DELETE. Statusnya diubah ke `ARCHIVED`, lalu dimusnahkan dengan crypto-erase volume (§12).

## 8. Event stream untuk SSE (outbox)

```sql
CREATE TABLE exercise_events (
  id           bigserial PRIMARY KEY,
  exercise_id  uuid NOT NULL REFERENCES exercises(id),
  type         text NOT NULL,
  visibility   text NOT NULL DEFAULT 'all',   -- 'all' | 'staff' (tanpa VIEWER/DISPLAY) | 'eval'
  payload      jsonb NOT NULL,                -- ringkas; detail diambil lewat HTTP
  real_at      timestamptz NOT NULL DEFAULT now(),
  game_at      timestamptz
);
CREATE INDEX ON exercise_events (exercise_id, id);

CREATE FUNCTION notify_event() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN PERFORM pg_notify('psoiw_events', NEW.id::text); RETURN NEW; END $$;
CREATE TRIGGER exercise_events_notify AFTER INSERT ON exercise_events FOR EACH ROW EXECUTE FUNCTION notify_event();
CREATE TRIGGER exercise_events_immutable BEFORE UPDATE OR DELETE ON exercise_events FOR EACH ROW EXECUTE FUNCTION forbid_mutation();
```

Klien SSE mengirim header `Last-Event-ID` saat tersambung ulang, lalu server mengirim event dengan `id >` nilai itu sesuai visibilitasnya.

### 8.1 Katalog event

| Type | Visibilitas | Sumber |
|---|---|---|
| `exercise.state_changed`, `phase.changed`, `clock.updated` | all | FR-OPS-01 |
| `exercise.halted` / `exercise.resumed` | all | FR-OPS-01 |
| `inject.status_changed` | all | FR-OPS-02 |
| `indicator.updated`, `iss.updated` | all | FR-OPS-02/03 |
| `decision.upserted` | all (kecuali yang ditandai) | FR-OPS-04 |
| `coordination.upserted` | all | FR-OPS-05 |
| `priority.upserted` / `priority.resolved` | staff | FR-OPS-06, FR-DSH-12 |
| `checklist.updated` | staff | FR-OPS-07 |
| `summary.published` | all | FR-DSH-13 |
| `score.updated`, `evalnote.created` | eval (+ all jika `scores_visible`) | FR-EVL-* |
| `scores.visibility_changed` | all | FR-DSH-07 |

## 9. Waktu skenario

```
game_now = clock_running ? anchor_game + (now_real − anchor_real) : anchor_game
```

Operator bisa menjalankan, menjeda, atau menyetel waktu skenario. Setiap perubahan menulis anchor baru dan memancarkan `clock.updated`. Klien menghitung offset terhadap server dengan median 5 ping.

## 10. Row Level Security (lapis kedua)

Aplikasi menjalankan di awal setiap transaksi:

```sql
SET LOCAL app.exercise_id = '…'; SET LOCAL app.role = 'VIEWER'; SET LOCAL app.user_id = '…';
```

```sql
ALTER TABLE scores ENABLE ROW LEVEL SECURITY; ALTER TABLE scores FORCE ROW LEVEL SECURITY;
CREATE POLICY scores_read ON scores FOR SELECT USING (
  exercise_id = current_setting('app.exercise_id')::uuid AND (
    current_setting('app.role') IN ('DIRECTOR','EVALUATOR','ADMIN','OPERATOR')
    OR (SELECT scores_visible FROM exercises e WHERE e.id = scores.exercise_id)
  ));
CREATE POLICY scores_write ON scores FOR INSERT WITH CHECK (
  current_setting('app.role') = 'EVALUATOR' AND evaluator_id = current_setting('app.user_id')::uuid);
```

Pola lain:

| Tabel | Aturan |
|---|---|
| `decisions`, `coordination_items` | Baris `flagged` tidak terlihat oleh `VIEWER` |
| `priority_items`, `checklist_items`, `revisions`, `audit_log` | Tidak terlihat oleh `VIEWER` |
| Semua tabel | Tulis hanya untuk `OPERATOR`/`ADMIN` (`EVALUATOR` untuk `scores`/`eval_notes`) |
| `DISPLAY` | Memakai role sesi `VIEWER` ditambah filter `allowed_views` di aplikasi |

## 11. Role database

| Role | Hak |
|---|---|
| `psoiw_owner` | DDL (migrasi saja) |
| `psoiw_app` | DML domain + `EXECUTE audit_append` + `LISTEN`. Tanpa `BYPASSRLS` |
| `psoiw_backup` | `pg_read_all_data` |

Login SCRAM-SHA-256, hanya dari jaringan Docker internal.

## 12. Migrasi, ukuran, backup, retensi

- **Migrasi:** SQL bernomor. Trigger/fungsi/policy ditulis tangan. Rollback dilakukan lewat restore backup.
- **Seed:** sektor, provinsi, 7 kelompok, rubrik (15/15/20/15/15/10/10), checklist dari pack.
- **Volume satu latihan:** < 500 keputusan, < 300 koordinasi, < 5.000 event, < 5.000 audit. Total < 100 MB.
- **Backup:** `pg_dump -Fc` setiap 15 menit dan di setiap akhir babak, dienkripsi `age`. Saat latihan selesai, disalin ke 2 USB terenkripsi.
- **Retensi:** arsip terenkripsi (default 1 tahun). Data pribadi dianonimkan 90 hari setelah AAR. Pemusnahan dengan crypto-erase dan berita acara.
