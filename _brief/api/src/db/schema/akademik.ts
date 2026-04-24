import { pgTable, text, boolean, timestamp, integer, jsonb, date, numeric } from 'drizzle-orm/pg-core'

export const tahunAjaran = pgTable('tahun_ajaran', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  tahunMulai: integer('tahun_mulai').notNull(),
  tahunSelesai: integer('tahun_selesai').notNull(),
  isAktif: boolean('is_aktif').notNull().default(false),
  semester: jsonb('semester').notNull().default([]), // [{id, nama, urutan}]
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const eventKalender = pgTable('event_kalender', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  tanggalMulai: date('tanggal_mulai').notNull(),
  tanggalSelesai: date('tanggal_selesai'),
  tipe: text('tipe').notNull(), // LIBUR | UJIAN | KEGIATAN
  isLibur: boolean('is_libur').notNull().default(false),
  tahunAjaranId: text('tahun_ajaran_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const kelas = pgTable('kelas', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  lembaga: text('lembaga').notNull(),
  waliKelasId: text('wali_kelas_id'),
  tahunAjaranId: text('tahun_ajaran_id').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const mataPelajaran = pgTable('mata_pelajaran', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  kode: text('kode').notNull(),
  lembaga: text('lembaga').notNull(),
  kkm: integer('kkm').notNull().default(75),
  komponenNilai: jsonb('komponen_nilai').notNull().default([]), // [{nama, bobot}] total=100
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const pengajaranAssignment = pgTable('pengajaran_assignment', {
  id: text('id').primaryKey(),
  guruId: text('guru_id').notNull(),
  mapelId: text('mapel_id').notNull(),
  kelasId: text('kelas_id').notNull(),
  semesterId: text('semester_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const slotJadwal = pgTable('slot_jadwal', {
  id: text('id').primaryKey(),
  kelasId: text('kelas_id').notNull(),
  mapelId: text('mapel_id').notNull(),
  guruId: text('guru_id').notNull(),
  hari: text('hari').notNull(),
  jamMulai: text('jam_mulai').notNull(),
  jamSelesai: text('jam_selesai').notNull(),
  semesterId: text('semester_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const absensiRecord = pgTable('absensi_record', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  slotJadwalId: text('slot_jadwal_id').notNull(),
  tanggal: date('tanggal').notNull(),
  status: text('status').notNull(), // HADIR | SAKIT | IZIN | ALPHA | TERLAMBAT
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const koreksiAbsensi = pgTable('koreksi_absensi', {
  id: text('id').primaryKey(),
  absensiId: text('absensi_id').notNull(),
  statusLama: text('status_lama').notNull(),
  statusBaru: text('status_baru').notNull(),
  alasan: text('alasan').notNull(),
  stafId: text('staf_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const nilaiSantri = pgTable('nilai_santri', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  mapelId: text('mapel_id').notNull(),
  semesterId: text('semester_id').notNull(),
  komponen: jsonb('komponen').notNull().default([]), // [{nama, nilai}]
  nilaiAkhir: text('nilai_akhir'),
  nilaiHuruf: text('nilai_huruf'),
  status: text('status').notNull().default('DRAFT'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const remedialRecord = pgTable('remedial_record', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  mapelId: text('mapel_id').notNull(),
  semesterId: text('semester_id').notNull(),
  status: text('status').notNull().default('PERLU_REMEDIAL'),
  tanggalUjian: date('tanggal_ujian'),
  nilaiRemedial: text('nilai_remedial'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const jurnalKelas = pgTable('jurnal_kelas', {
  id: text('id').primaryKey(),
  kelasId: text('kelas_id').notNull(),
  mapelId: text('mapel_id').notNull(),
  guruId: text('guru_id').notNull(),
  tanggal: date('tanggal').notNull(),
  materi: text('materi').notNull(),
  kehadiranCount: integer('kehadiran_count').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const catatanAnekdot = pgTable('catatan_anekdot', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  tipe: text('tipe').notNull(), // POSITIF | NEGATIF | NETRAL
  catatan: text('catatan').notNull(),
  stafId: text('staf_id').notNull(),
  tanggal: date('tanggal').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const statusRaporSantri = pgTable('status_rapor_santri', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  semesterId: text('semester_id').notNull(),
  status: text('status').notNull().default('DRAFT'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const bankSoal = pgTable('bank_soal', {
  id: text('id').primaryKey(),
  mapelId: text('mapel_id').notNull(),
  pertanyaan: text('pertanyaan').notNull(),
  tipe: text('tipe').notNull(), // PG | ESSAY
  tingkatKesulitan: text('tingkat_kesulitan').notNull(),
  jawabanBenar: text('jawaban_benar'),
  pilihan: jsonb('pilihan').default([]),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const ujianAkademik = pgTable('ujian_akademik', {
  id: text('id').primaryKey(),
  mapelId: text('mapel_id').notNull(),
  kelasId: text('kelas_id').notNull(),
  semesterId: text('semester_id').notNull(),
  tipe: text('tipe').notNull(), // UTS | UAS
  status: text('status').notNull().default('DRAFT'),
  soalIds: jsonb('soal_ids').notNull().default([]),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const setoranHafalan = pgTable('setoran_hafalan', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  juz: integer('juz').notNull(),
  ayatMulai: integer('ayat_mulai'),
  ayatSelesai: integer('ayat_selesai'),
  nilai: integer('nilai'),
  status: text('status').notNull().default('PENDING'),
  guruId: text('guru_id').notNull(),
  tanggal: date('tanggal').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const ekskul = pgTable('ekskul', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  pembinaId: text('pembina_id').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const nilaiEkskul = pgTable('nilai_ekskul', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  ekskulId: text('ekskul_id').notNull(),
  semesterId: text('semester_id').notNull(),
  kehadiranPersen: integer('kehadiran_persen').notNull().default(0),
  nilai: integer('nilai').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const rekorKenaikanKelas = pgTable('rekor_kenaikan_kelas', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  kelasAsalId: text('kelas_asal_id').notNull(),
  kelasTujuanId: text('kelas_tujuan_id'),
  tahunAjaranId: text('tahun_ajaran_id').notNull(),
  status: text('status').notNull(), // NAIK | TINGGAL
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const jobEkspor = pgTable('job_ekspor', {
  id: text('id').primaryKey(),
  tipe: text('tipe').notNull(), // DAPODIK | EMIS
  status: text('status').notNull().default('PROSES'),
  fileUrl: text('file_url'),
  stafId: text('staf_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
