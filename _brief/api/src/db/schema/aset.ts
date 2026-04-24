import { pgTable, text, boolean, timestamp, integer, date, numeric } from 'drizzle-orm/pg-core'

export const kategoriAset = pgTable('kategori_aset', {
  id: text('id').primaryKey(),
  kodeKategori: text('kode_kategori').notNull().unique(),
  nama: text('nama').notNull(),
  metodePenyusutan: text('metode_penyusutan').notNull().default('GARIS_LURUS'), // GARIS_LURUS | SALDO_MENURUN
  umurEkonomiTahun: integer('umur_ekonomi_tahun').notNull().default(5),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const aset = pgTable('aset', {
  id: text('id').primaryKey(),
  kodeAset: text('kode_aset').notNull().unique(), // auto-generated: [kodeKategori]-[seq]
  nama: text('nama').notNull(),
  kategoriId: text('kategori_id').notNull(),
  lokasi: text('lokasi'),
  tanggalPerolehan: date('tanggal_perolehan').notNull(),
  nilaiPerolehan: integer('nilai_perolehan').notNull().default(0),
  nilaiBuku: integer('nilai_buku').notNull().default(0),
  status: text('status').notNull().default('AKTIF'), // AKTIF | DALAM_PERBAIKAN | TIDAK_LAYAK | DIHAPUS
  kondisi: text('kondisi').notNull().default('BAIK'), // BAIK | CUKUP | RUSAK
  serialNumber: text('serial_number'),
  keterangan: text('keterangan'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const mutasiAset = pgTable('mutasi_aset', {
  id: text('id').primaryKey(),
  asetId: text('aset_id').notNull(),
  tipe: text('tipe').notNull(), // PEROLEHAN | PEMINDAHAN | PERBAIKAN | PENGHAPUSAN
  lokasiAsal: text('lokasi_asal'),
  lokasiTujuan: text('lokasi_tujuan'),
  keterangan: text('keterangan'),
  stafId: text('staf_id').notNull(),
  tanggal: date('tanggal').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const workOrderAset = pgTable('work_order_aset', {
  id: text('id').primaryKey(),
  asetId: text('aset_id').notNull(),
  judul: text('judul').notNull(),
  deskripsi: text('deskripsi').notNull(),
  prioritas: text('prioritas').notNull().default('SEDANG'), // RENDAH | SEDANG | TINGGI | DARURAT
  status: text('status').notNull().default('DIAJUKAN'), // DIAJUKAN | DITERIMA | DALAM_PERBAIKAN | DIVERIFIKASI | SELESAI | DIBATALKAN
  teknisiId: text('teknisi_id'),
  estimasiBiaya: integer('estimasi_biaya'),
  biayaAktual: integer('biaya_aktual'),
  tanggalMulai: date('tanggal_mulai'),
  tanggalSelesai: date('tanggal_selesai'),
  referensiLaporanBoardingId: text('referensi_laporan_boarding_id'), // cross-domain: laporanKerusakanBoarding
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const bookingFasilitas = pgTable('booking_fasilitas', {
  id: text('id').primaryKey(),
  asetId: text('aset_id').notNull(),
  peminjamNama: text('peminjam_nama').notNull(),
  peminjamId: text('peminjam_id'),
  keperluan: text('keperluan').notNull(),
  tanggalMulai: date('tanggal_mulai').notNull(),
  tanggalSelesai: date('tanggal_selesai').notNull(),
  status: text('status').notNull().default('MENUNGGU'), // MENUNGGU | DISETUJUI | DITOLAK | SELESAI | DIBATALKAN
  catatan: text('catatan'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const penyusutanAset = pgTable('penyusutan_aset', {
  id: text('id').primaryKey(),
  asetId: text('aset_id').notNull(),
  bulan: integer('bulan').notNull(),
  tahun: integer('tahun').notNull(),
  nilaiAwal: integer('nilai_awal').notNull(),
  bebanPenyusutan: integer('beban_penyusutan').notNull(),
  akumulasiPenyusutan: integer('akumulasi_penyusutan').notNull(),
  nilaiBuku: integer('nilai_buku').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
