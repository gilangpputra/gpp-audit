import { pgTable, text, boolean, timestamp, integer, jsonb, date } from 'drizzle-orm/pg-core'

export const lembaga = pgTable('lembaga', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  kode: text('kode').notNull(),
  jenjang: text('jenjang').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const gelombang = pgTable('gelombang', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  tahun: integer('tahun').notNull(),
  lembagaId: text('lembaga_id').notNull(),
  kuota: integer('kuota').notNull(),
  tanggalBuka: date('tanggal_buka').notNull(),
  tanggalTutup: date('tanggal_tutup').notNull(),
  status: text('status').notNull().default('DRAFT'), // DRAFT | BUKA | TUTUP
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const jalur = pgTable('jalur', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  kode: text('kode').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const komponenUjian = pgTable('komponen_ujian', {
  id: text('id').primaryKey(),
  gelombangId: text('gelombang_id').notNull(),
  nama: text('nama').notNull(),
  bobot: integer('bobot').notNull(), // persen, total must = 100
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const assignPenguji = pgTable('assign_penguji', {
  id: text('id').primaryKey(),
  stafId: text('staf_id').notNull(),
  komponenId: text('komponen_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const calonSantri = pgTable('calon_santri', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  nik: text('nik'),
  email: text('email'),
  telepon: text('telepon'),
  tanggalLahir: date('tanggal_lahir'),
  jenisKelamin: text('jenis_kelamin'), // L | P
  asalSekolah: text('asal_sekolah'),
  alamat: text('alamat'),
  dataOrtu: jsonb('data_ortu'), // { nama, telepon, pekerjaan }
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const pendaftaran = pgTable('pendaftaran', {
  id: text('id').primaryKey(),
  nomorPendaftaran: text('nomor_pendaftaran'),  // PPSB-{tahun}-{gelombang}-{seq}
  calonSantriId: text('calon_santri_id').notNull(),
  gelombangId: text('gelombang_id').notNull(),
  jalurId: text('jalur_id').notNull(),
  lembagaId: text('lembaga_id').notNull(),
  // DRAFT|SUBMITTED|VERIFIKASI_DOKUMEN|LULUS_ADMINISTRASI|TERJADWAL_UJIAN
  // SELESAI_UJIAN|LULUS|TIDAK_LULUS|MENUNGGU_KONFIRMASI|DAFTAR_ULANG|AKTIF|DIBATALKAN
  status: text('status').notNull().default('DRAFT'),
  buktiBayarDp: text('bukti_bayar_dp'),
  nominalDp: integer('nominal_dp'),
  kelasId: text('kelas_id'),
  catatan: text('catatan'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const dokumenPendaftaran = pgTable('dokumen_pendaftaran', {
  id: text('id').primaryKey(),
  pendaftaranId: text('pendaftaran_id').notNull(),
  tipe: text('tipe').notNull(), // FOTO | AKTA | KK | RAPORT | SKHUN | dll
  url: text('url').notNull(),
  status: text('status').notNull().default('MENUNGGU'), // MENUNGGU | DITERIMA | DITOLAK | DISKUALIFIKASI
  catatan: text('catatan'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const hasilUjian = pgTable('hasil_ujian', {
  id: text('id').primaryKey(),
  pendaftaranId: text('pendaftaran_id').notNull(),
  nilaiTotal: text('nilai_total'), // numeric stored as text for precision
  status: text('status').notNull().default('DRAFT'), // DRAFT | FINAL | TIDAK_HADIR
  nilaiPerKomponen: jsonb('nilai_per_komponen').default([]), // [{komponen_id, nilai, penguji_id}]
  editLog: jsonb('edit_log').default([]),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const kelulusan = pgTable('kelulusan', {
  id: text('id').primaryKey(),
  pendaftaranId: text('pendaftaran_id').notNull(),
  status: text('status').notNull(), // LULUS | LULUS_BERSYARAT | TIDAK_LULUS
  catatan: text('catatan'),
  diumumkanAt: timestamp('diumumkan_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const waitingList = pgTable('waiting_list', {
  id: text('id').primaryKey(),
  calonSantriId: text('calon_santri_id').notNull(),
  gelombangId: text('gelombang_id').notNull(),
  posisi: integer('posisi').notNull(),
  status: text('status').notNull().default('MENUNGGU'), // MENUNGGU | DIPROMOSIKAN | DIBATALKAN
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const ppsbAuditLog = pgTable('ppsb_audit_log', {
  id: text('id').primaryKey(),
  pendaftaranId: text('pendaftaran_id'),
  stafId: text('staf_id').notNull(),
  aksi: text('aksi').notNull(),
  sebelum: jsonb('sebelum'),
  sesudah: jsonb('sesudah'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const supportTicket = pgTable('support_ticket', {
  id: text('id').primaryKey(),
  pendaftaranId: text('pendaftaran_id').notNull(),
  subjek: text('subjek').notNull(),
  status: text('status').notNull().default('BARU'), // BARU | DIPROSES | SELESAI | MENUNGGU_KONFIRMASI
  prioritas: text('prioritas').notNull().default('SEDANG'), // RENDAH | SEDANG | TINGGI
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const ticketPercakapan = pgTable('ticket_percakapan', {
  id: text('id').primaryKey(),
  ticketId: text('ticket_id').notNull(),
  pengirimTipe: text('pengirim_tipe').notNull(), // STAF | CALON_SANTRI
  pengirimId: text('pengirim_id').notNull(),
  pesan: text('pesan').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const taskAssignment = pgTable('task_assignment', {
  id: text('id').primaryKey(),
  judul: text('judul').notNull(),
  assigneeId: text('assignee_id').notNull(),
  status: text('status').notNull().default('DITUGASKAN'), // DITUGASKAN | DIKERJAKAN | SELESAI
  dueDate: date('due_date'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const taskSubtask = pgTable('task_subtask', {
  id: text('id').primaryKey(),
  taskId: text('task_id').notNull(),
  judul: text('judul').notNull(),
  selesai: boolean('selesai').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const pengajuanPembatalan = pgTable('pengajuan_pembatalan', {
  id: text('id').primaryKey(),
  pendaftaranId: text('pendaftaran_id').notNull(),
  alasan: text('alasan').notNull(),
  status: text('status').notNull().default('DIAJUKAN'), // DIAJUKAN | DISETUJUI | DITOLAK | SELESAI
  refundNominal: integer('refund_nominal'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const logEkspor = pgTable('log_ekspor', {
  id: text('id').primaryKey(),
  tipe: text('tipe').notNull(), // DAPODIK | EMIS | EXCEL
  tahunAjaranId: text('tahun_ajaran_id'),
  status: text('status').notNull().default('PROSES'), // PROSES | SUKSES | GAGAL
  fileUrl: text('file_url'),
  stafId: text('staf_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
