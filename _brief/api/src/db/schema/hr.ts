import { pgTable, text, boolean, timestamp, integer, jsonb, date } from 'drizzle-orm/pg-core'

export const karyawan = pgTable('karyawan', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  nik: text('nik'),
  jabatan: text('jabatan').notNull(),
  departemen: text('departemen').notNull(),
  tipeKontrak: text('tipe_kontrak').notNull(), // TETAP | KONTRAK | HONORER | MAGANG
  status: text('status').notNull().default('AKTIF'), // AKTIF | NONAKTIF | RESIGN | CUTI_PANJANG
  tanggalMasuk: date('tanggal_masuk').notNull(),
  golongan: text('golongan'), // I | II | III | IV
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const riwayatJabatan = pgTable('riwayat_jabatan', {
  id: text('id').primaryKey(),
  karyawanId: text('karyawan_id').notNull(),
  jabatan: text('jabatan').notNull(),
  tanggalMulai: date('tanggal_mulai').notNull(),
  tanggalSelesai: date('tanggal_selesai'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const dokumenKaryawan = pgTable('dokumen_karyawan', {
  id: text('id').primaryKey(),
  karyawanId: text('karyawan_id').notNull(),
  tipe: text('tipe').notNull(), // KTP | IJAZAH | SK | KONTRAK
  url: text('url').notNull(),
  status: text('status').notNull().default('PENDING'), // LENGKAP | PENDING | KADALUARSA
  expired: date('expired'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const pelatihanKaryawan = pgTable('pelatihan_karyawan', {
  id: text('id').primaryKey(),
  karyawanId: text('karyawan_id').notNull(),
  nama: text('nama').notNull(),
  tanggal: date('tanggal').notNull(),
  sertifikatUrl: text('sertifikat_url'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const absensiKaryawan = pgTable('absensi_karyawan', {
  id: text('id').primaryKey(),
  karyawanId: text('karyawan_id').notNull(),
  tanggal: date('tanggal').notNull(),
  jamMasuk: text('jam_masuk'),
  jamKeluar: text('jam_keluar'),
  status: text('status').notNull().default('HADIR'), // HADIR | TERLAMBAT | IZIN | SAKIT | ALPHA
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const pengajuanIzinKaryawan = pgTable('pengajuan_izin_karyawan', {
  id: text('id').primaryKey(),
  karyawanId: text('karyawan_id').notNull(),
  tanggal: date('tanggal').notNull(),
  alasan: text('alasan').notNull(),
  status: text('status').notNull().default('MENUNGGU'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const jenisCuti = pgTable('jenis_cuti', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  kuotaHari: integer('kuota_hari').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const saldoCuti = pgTable('saldo_cuti', {
  id: text('id').primaryKey(),
  karyawanId: text('karyawan_id').notNull(),
  jenisCutiId: text('jenis_cuti_id').notNull(),
  tahun: integer('tahun').notNull(),
  sisaHari: integer('sisa_hari').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const pengajuanCuti = pgTable('pengajuan_cuti', {
  id: text('id').primaryKey(),
  karyawanId: text('karyawan_id').notNull(),
  jenisCutiId: text('jenis_cuti_id').notNull(),
  tanggalMulai: date('tanggal_mulai').notNull(),
  tanggalSelesai: date('tanggal_selesai').notNull(),
  alasan: text('alasan'),
  status: text('status').notNull().default('MENUNGGU'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const komponenGaji = pgTable('komponen_gaji', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  tipe: text('tipe').notNull(), // TUNJANGAN | POTONGAN
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const gajiPokokGolongan = pgTable('gaji_pokok_golongan', {
  id: text('id').primaryKey(),
  golongan: text('golongan').notNull(),
  nominalMin: integer('nominal_min').notNull(),
  nominalMax: integer('nominal_max').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const komponenGajiKaryawan = pgTable('komponen_gaji_karyawan', {
  id: text('id').primaryKey(),
  karyawanId: text('karyawan_id').notNull(),
  komponenId: text('komponen_id').notNull(),
  nominal: integer('nominal').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const payrollPeriode = pgTable('payroll_periode', {
  id: text('id').primaryKey(),
  bulan: integer('bulan').notNull(),
  tahun: integer('tahun').notNull(),
  status: text('status').notNull().default('DRAFT'), // DRAFT | DIBAYAR
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const slipGaji = pgTable('slip_gaji', {
  id: text('id').primaryKey(),
  karyawanId: text('karyawan_id').notNull(),
  periodeId: text('periode_id').notNull(),
  gajiPokok: integer('gaji_pokok').notNull(),
  totalTunjangan: integer('total_tunjangan').notNull().default(0),
  totalPotongan: integer('total_potongan').notNull().default(0),
  gajiBersih: integer('gaji_bersih').notNull(),
  status: text('status').notNull().default('DRAFT'), // DRAFT | FINAL
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const pengajuanResign = pgTable('pengajuan_resign', {
  id: text('id').primaryKey(),
  karyawanId: text('karyawan_id').notNull(),
  tanggalPengajuan: date('tanggal_pengajuan').notNull(),
  tanggalEfektif: date('tanggal_efektif').notNull(),
  alasan: text('alasan').notNull(),
  status: text('status').notNull().default('DIPROSES'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})
