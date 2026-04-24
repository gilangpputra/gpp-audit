import { pgTable, text, boolean, timestamp, jsonb, date } from 'drizzle-orm/pg-core'

export const masterSantri = pgTable('master_santri', {
  id: text('id').primaryKey(),
  nis: text('nis').notNull().unique(),
  nama: text('nama').notNull(),
  namaPanggilan: text('nama_panggilan'),
  nik: text('nik'),
  tanggalLahir: date('tanggal_lahir'),
  jenisKelamin: text('jenis_kelamin'), // L | P
  lembaga: text('lembaga'), // MTs | MA | MI | RA
  // AKTIF | ALUMNI | PINDAH | DIKELUARKAN | LULUS
  status: text('status').notNull().default('AKTIF'),
  pendaftaranId: text('pendaftaran_id'),
  // Fase 2 — onboarding
  fotoUrl: text('foto_url'),
  aktaVerified: boolean('akta_verified').default(false),
  kkVerified: boolean('kk_verified').default(false),
  dataWali: jsonb('data_wali'),
  // Fase 3 — masuk pesantren
  golonganDarah: text('golongan_darah'),
  alergi: text('alergi'),
  riwayatPenyakit: text('riwayat_penyakit'),
  kontakDarurat: jsonb('kontak_darurat'),
  // Dynamic fields
  dataOrtu: jsonb('data_ortu'),   // { ayah, ibu }
  prestasi: jsonb('prestasi').default([]),
  catatanKesehatan: jsonb('catatan_kesehatan').default([]),
  // Boarding ref (set when assigned)
  asramaId: text('asrama_id'),
  kamarId: text('kamar_id'),
  tanggalKeluar: date('tanggal_keluar'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const riwayatKelas = pgTable('riwayat_kelas', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  kelasId: text('kelas_id').notNull(),
  tahunAjaranId: text('tahun_ajaran_id').notNull(),
  status: text('status').notNull(), // NAIK | TINGGAL | PINDAH
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const auditLogMaster = pgTable('audit_log_master', {
  id: text('id').primaryKey(),
  targetTipe: text('target_tipe').notNull(),
  targetId: text('target_id').notNull(),
  aksi: text('aksi').notNull(),
  stafId: text('staf_id').notNull(),
  sebelum: jsonb('sebelum'),
  sesudah: jsonb('sesudah'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
