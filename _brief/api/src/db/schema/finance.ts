import { pgTable, text, boolean, timestamp, integer, jsonb, date, numeric } from 'drizzle-orm/pg-core'

export const jenisTagihan = pgTable('jenis_tagihan', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  kode: text('kode').notNull(),
  nominalDefault: integer('nominal_default').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const tagihan = pgTable('tagihan', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  jenisTagihanId: text('jenis_tagihan_id').notNull(),
  tahunAjaranId: text('tahun_ajaran_id'),
  nominal: integer('nominal').notNull(),
  status: text('status').notNull().default('BELUM_BAYAR'), // BELUM_BAYAR | PARTIAL | LUNAS | DIBATALKAN
  dueDate: date('due_date'),
  buktiBayar: text('bukti_bayar'),
  keterangan: text('keterangan'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const pembayaran = pgTable('pembayaran', {
  id: text('id').primaryKey(),
  tagihanId: text('tagihan_id').notNull(),
  nominal: integer('nominal').notNull(),
  metode: text('metode').notNull(), // TUNAI | TRANSFER | WALLET | QRIS
  stafId: text('staf_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const wallet = pgTable('wallet', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull().unique(),
  saldo: integer('saldo').notNull().default(0),
  isBlokir: boolean('is_blokir').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const transaksiWallet = pgTable('transaksi_wallet', {
  id: text('id').primaryKey(),
  walletId: text('wallet_id').notNull(),
  nominal: integer('nominal').notNull(),
  tipe: text('tipe').notNull(), // MASUK | KELUAR
  keterangan: text('keterangan'),
  refId: text('ref_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const limitWallet = pgTable('limit_wallet', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull().unique(),
  limitHarian: integer('limit_harian').notNull().default(50000),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const chartOfAccounts = pgTable('chart_of_accounts', {
  id: text('id').primaryKey(),
  kodeAkun: text('kode_akun').notNull().unique(),
  nama: text('nama').notNull(),
  tipe: text('tipe').notNull(), // ASET | LIABILITAS | EKUITAS | PENDAPATAN | BEBAN
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const periodeAkuntansi = pgTable('periode_akuntansi', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  bulan: integer('bulan').notNull(),
  tahun: integer('tahun').notNull(),
  status: text('status').notNull().default('BUKA'), // BUKA | DITUTUP
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const jurnalAkuntansi = pgTable('jurnal_akuntansi', {
  id: text('id').primaryKey(),
  tanggal: date('tanggal').notNull(),
  keterangan: text('keterangan').notNull(),
  refTipe: text('ref_tipe'),
  refId: text('ref_id'),
  entries: jsonb('entries').notNull().default([]), // [{kode_akun, debit, kredit}]
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const jurnalManual = pgTable('jurnal_manual', {
  id: text('id').primaryKey(),
  tanggal: date('tanggal').notNull(),
  keterangan: text('keterangan').notNull(),
  stafId: text('staf_id').notNull(),
  periodeId: text('periode_id').notNull(),
  entries: jsonb('entries').notNull().default([]),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const anggaranTahunan = pgTable('anggaran_tahunan', {
  id: text('id').primaryKey(),
  tahunAjaranId: text('tahun_ajaran_id').notNull(),
  status: text('status').notNull().default('DRAFT'), // DRAFT | FINAL
  items: jsonb('items').notNull().default([]), // [{kategori, nominal}]
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const anggaranOperasional = pgTable('anggaran_operasional', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  tahunAjaranId: text('tahun_ajaran_id').notNull(),
  status: text('status').notNull().default('DRAFT'), // DRAFT | AKTIF | SELESAI
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const posAnggaranOps = pgTable('pos_anggaran_ops', {
  id: text('id').primaryKey(),
  anggaranId: text('anggaran_id').notNull(),
  nama: text('nama').notNull(),
  nominal: integer('nominal').notNull(),
  terealisasi: integer('terealisasi').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const programWakaf = pgTable('program_wakaf', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  target: integer('target').notNull(),
  terkumpul: integer('terkumpul').notNull().default(0),
  status: text('status').notNull().default('AKTIF'), // AKTIF | SELESAI
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const donasiWakaf = pgTable('donasi_wakaf', {
  id: text('id').primaryKey(),
  programId: text('program_id').notNull(),
  nominal: integer('nominal').notNull(),
  donaturNama: text('donatur_nama').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const programDonasi = pgTable('program_donasi', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  target: integer('target').notNull().default(0),
  status: text('status').notNull().default('AKTIF'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const donatur = pgTable('donatur', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  tipe: text('tipe').notNull(), // PERORANGAN | LEMBAGA
  kontak: text('kontak'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const transaksiDonasi = pgTable('transaksi_donasi', {
  id: text('id').primaryKey(),
  programId: text('program_id').notNull(),
  donaturId: text('donatur_id').notNull(),
  nominal: integer('nominal').notNull(),
  status: text('status').notNull().default('MENUNGGU_KONFIRMASI'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const kategoriPengeluaran = pgTable('kategori_pengeluaran', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const pengeluaran = pgTable('pengeluaran', {
  id: text('id').primaryKey(),
  kategoriId: text('kategori_id').notNull(),
  nominal: integer('nominal').notNull(),
  keterangan: text('keterangan'),
  bukti: text('bukti'),
  stafId: text('staf_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const pengisianKasKecil = pgTable('pengisian_kas_kecil', {
  id: text('id').primaryKey(),
  nominal: integer('nominal').notNull(),
  keterangan: text('keterangan'),
  status: text('status').notNull().default('DRAFT'),
  stafId: text('staf_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const pengeluaranKasKecil = pgTable('pengeluaran_kas_kecil', {
  id: text('id').primaryKey(),
  nominal: integer('nominal').notNull(),
  keterangan: text('keterangan').notNull(),
  stafId: text('staf_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const programBeasiswa = pgTable('program_beasiswa', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  tipe: text('tipe').notNull(),
  nominalPerBulan: integer('nominal_per_bulan').default(0),
  kuota: integer('kuota').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const pengajuanBeasiswaFinance = pgTable('pengajuan_beasiswa_finance', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  programId: text('program_id').notNull(),
  status: text('status').notNull().default('MENUNGGU_REVIEW'),
  stafReviewerId: text('staf_reviewer_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const penerimaanBeasiswaFinance = pgTable('penerimaan_beasiswa_finance', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  programId: text('program_id').notNull(),
  status: text('status').notNull().default('AKTIF'),
  tanggalMulai: date('tanggal_mulai').notNull(),
  tanggalSelesai: date('tanggal_selesai'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const piutangNonSantri = pgTable('piutang_non_santri', {
  id: text('id').primaryKey(),
  debiturNama: text('debitur_nama').notNull(),
  nominal: integer('nominal').notNull(),
  sisa: integer('sisa').notNull(),
  status: text('status').notNull().default('BELUM_LUNAS'),
  jatuhTempo: date('jatuh_tempo'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const pembayaranPiutang = pgTable('pembayaran_piutang', {
  id: text('id').primaryKey(),
  piutangId: text('piutang_id').notNull(),
  nominal: integer('nominal').notNull(),
  metode: text('metode').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const aturanDenda = pgTable('aturan_denda', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  nominalPerHari: integer('nominal_per_hari').notNull().default(0),
  tipe: text('tipe').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const dendaTagihan = pgTable('denda_tagihan', {
  id: text('id').primaryKey(),
  tagihanId: text('tagihan_id').notNull(),
  aturanDendaId: text('aturan_denda_id').notNull(),
  jumlahHari: integer('jumlah_hari').notNull(),
  nominal: integer('nominal').notNull(),
  status: text('status').notNull().default('AKTIF'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const mutasiBankDummy = pgTable('mutasi_bank_dummy', {
  id: text('id').primaryKey(),
  tanggal: date('tanggal').notNull(),
  nominal: integer('nominal').notNull(),
  keterangan: text('keterangan'),
  bank: text('bank').notNull(),
  status: text('status').notNull().default('UNMATCHED'),
  jurnalId: text('jurnal_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const rekonException = pgTable('rekon_exception', {
  id: text('id').primaryKey(),
  mutasiId: text('mutasi_id').notNull(),
  alasan: text('alasan'),
  status: text('status').notNull().default('OPEN'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const jadwalLaporan = pgTable('jadwal_laporan', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  tipeLaporan: text('tipe_laporan').notNull(),
  format: text('format').notNull().default('PDF'),
  frekuensi: text('frekuensi').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const logPengirimanLaporan = pgTable('log_pengiriman_laporan', {
  id: text('id').primaryKey(),
  jadwalId: text('jadwal_id').notNull(),
  status: text('status').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const auditTrailKeuangan = pgTable('audit_trail_keuangan', {
  id: text('id').primaryKey(),
  aksi: text('aksi').notNull(),
  stafId: text('staf_id').notNull(),
  nominal: integer('nominal'),
  keterangan: text('keterangan'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const metodePembayaranPg = pgTable('metode_pembayaran_pg', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  tipe: text('tipe').notNull(), // VA | QRIS | EWALLET
  provider: text('provider').notNull(),
  config: jsonb('config').default({}),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const transaksiPg = pgTable('transaksi_pg', {
  id: text('id').primaryKey(),
  tagihanId: text('tagihan_id').notNull(),
  metodeId: text('metode_id').notNull(),
  nominal: integer('nominal').notNull(),
  status: text('status').notNull().default('MENUNGGU'),
  expiredAt: timestamp('expired_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const reconciliationLog = pgTable('reconciliation_log', {
  id: text('id').primaryKey(),
  transaksiId: text('transaksi_id').notNull(),
  status: text('status').notNull(),
  keterangan: text('keterangan'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
