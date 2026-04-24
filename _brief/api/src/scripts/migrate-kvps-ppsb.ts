/**
 * One-time migration: fix PPSB tables in the `kvps` schema.
 *
 * The kvps schema was provisioned with an older TENANT_DDL that did not match
 * the Drizzle schema in db/schema/ppsb.ts. This script drops and recreates all
 * PPSB tables in kvps with the correct column names.
 *
 * ⚠️  All existing data in these tables will be lost. Run only on dev/staging.
 *
 * Usage: npx tsx src/scripts/migrate-kvps-ppsb.ts [--schema kvps]
 */
import { pool } from '../db/pool'

const args = process.argv.slice(2)
const schemaArg = args.indexOf('--schema')
const SCHEMA = schemaArg !== -1 ? args[schemaArg + 1] : 'kvps'

const SQL = `
SET search_path TO "${SCHEMA}";

-- Drop all PPSB tables in dependency order (children first)
DROP TABLE IF EXISTS log_ekspor              CASCADE;
DROP TABLE IF EXISTS pengajuan_pembatalan    CASCADE;
DROP TABLE IF EXISTS task_subtask            CASCADE;
DROP TABLE IF EXISTS task_assignment         CASCADE;
DROP TABLE IF EXISTS ticket_percakapan       CASCADE;
DROP TABLE IF EXISTS support_ticket          CASCADE;
DROP TABLE IF EXISTS ppsb_audit_log          CASCADE;
DROP TABLE IF EXISTS waiting_list            CASCADE;
DROP TABLE IF EXISTS kelulusan               CASCADE;
DROP TABLE IF EXISTS hasil_ujian             CASCADE;
DROP TABLE IF EXISTS dokumen_pendaftaran     CASCADE;
DROP TABLE IF EXISTS pendaftaran             CASCADE;
DROP TABLE IF EXISTS calon_santri            CASCADE;
DROP TABLE IF EXISTS assign_penguji          CASCADE;
DROP TABLE IF EXISTS komponen_ujian          CASCADE;
DROP TABLE IF EXISTS jalur                   CASCADE;
DROP TABLE IF EXISTS gelombang               CASCADE;
DROP TABLE IF EXISTS lembaga                 CASCADE;

-- Recreate PPSB tables matching Drizzle schema exactly
CREATE TABLE lembaga (
  id          TEXT PRIMARY KEY,
  nama        TEXT NOT NULL,
  kode        TEXT NOT NULL,
  jenjang     TEXT NOT NULL,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE gelombang (
  id            TEXT PRIMARY KEY,
  nama          TEXT NOT NULL,
  tahun         INTEGER NOT NULL DEFAULT 0,
  lembaga_id    TEXT NOT NULL,
  kuota         INTEGER NOT NULL DEFAULT 0,
  tanggal_buka  DATE NOT NULL,
  tanggal_tutup DATE NOT NULL,
  status        TEXT NOT NULL DEFAULT 'DRAFT',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE jalur (
  id          TEXT PRIMARY KEY,
  nama        TEXT NOT NULL,
  kode        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE komponen_ujian (
  id            TEXT PRIMARY KEY,
  gelombang_id  TEXT NOT NULL,
  nama          TEXT NOT NULL,
  bobot         INTEGER NOT NULL,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE assign_penguji (
  id            TEXT PRIMARY KEY,
  staf_id       TEXT NOT NULL,
  komponen_id   TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE calon_santri (
  id            TEXT PRIMARY KEY,
  nama          TEXT NOT NULL,
  nik           TEXT,
  email         TEXT,
  telepon       TEXT,
  tanggal_lahir DATE,
  jenis_kelamin TEXT,
  asal_sekolah  TEXT,
  alamat        TEXT,
  data_ortu     JSONB,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE pendaftaran (
  id               TEXT PRIMARY KEY,
  calon_santri_id  TEXT NOT NULL,
  gelombang_id     TEXT NOT NULL,
  jalur_id         TEXT NOT NULL,
  lembaga_id       TEXT NOT NULL,
  status           TEXT NOT NULL DEFAULT 'DRAFT',
  bukti_bayar_dp   TEXT,
  nominal_dp       INTEGER,
  catatan          TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE dokumen_pendaftaran (
  id               TEXT PRIMARY KEY,
  pendaftaran_id   TEXT NOT NULL,
  tipe             TEXT NOT NULL,
  url              TEXT NOT NULL,
  status           TEXT NOT NULL DEFAULT 'MENUNGGU',
  catatan          TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE hasil_ujian (
  id                  TEXT PRIMARY KEY,
  pendaftaran_id      TEXT NOT NULL,
  nilai_total         TEXT,
  status              TEXT NOT NULL DEFAULT 'DRAFT',
  nilai_per_komponen  JSONB DEFAULT '[]',
  edit_log            JSONB DEFAULT '[]',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE kelulusan (
  id               TEXT PRIMARY KEY,
  pendaftaran_id   TEXT NOT NULL,
  status           TEXT NOT NULL,
  catatan          TEXT,
  diumumkan_at     TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE waiting_list (
  id               TEXT PRIMARY KEY,
  calon_santri_id  TEXT NOT NULL,
  gelombang_id     TEXT NOT NULL,
  posisi           INTEGER NOT NULL,
  status           TEXT NOT NULL DEFAULT 'MENUNGGU',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE ppsb_audit_log (
  id               TEXT PRIMARY KEY,
  pendaftaran_id   TEXT,
  staf_id          TEXT NOT NULL,
  aksi             TEXT NOT NULL,
  sebelum          JSONB,
  sesudah          JSONB,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE support_ticket (
  id               TEXT PRIMARY KEY,
  pendaftaran_id   TEXT NOT NULL,
  subjek           TEXT NOT NULL,
  status           TEXT NOT NULL DEFAULT 'BARU',
  prioritas        TEXT NOT NULL DEFAULT 'SEDANG',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE ticket_percakapan (
  id             TEXT PRIMARY KEY,
  ticket_id      TEXT NOT NULL,
  pengirim_tipe  TEXT NOT NULL,
  pengirim_id    TEXT NOT NULL,
  pesan          TEXT NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE task_assignment (
  id          TEXT PRIMARY KEY,
  judul       TEXT NOT NULL,
  assignee_id TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'DITUGASKAN',
  due_date    DATE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE task_subtask (
  id          TEXT PRIMARY KEY,
  task_id     TEXT NOT NULL,
  judul       TEXT NOT NULL,
  selesai     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE pengajuan_pembatalan (
  id               TEXT PRIMARY KEY,
  pendaftaran_id   TEXT NOT NULL,
  alasan           TEXT NOT NULL,
  status           TEXT NOT NULL DEFAULT 'DIAJUKAN',
  refund_nominal   INTEGER,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE log_ekspor (
  id               TEXT PRIMARY KEY,
  tipe             TEXT NOT NULL,
  tahun_ajaran_id  TEXT,
  status           TEXT NOT NULL DEFAULT 'PROSES',
  file_url         TEXT,
  staf_id          TEXT NOT NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`

async function main() {
  console.log(`Migrating PPSB tables in schema: ${SCHEMA}`)
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query(SQL)
    await client.query('COMMIT')
    console.log('✓ PPSB migration selesai — semua tabel telah direkonstruksi')
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('✗ Migration gagal, rolled back:', err)
    process.exit(1)
  } finally {
    client.release()
    await pool.end()
  }
}

main()
