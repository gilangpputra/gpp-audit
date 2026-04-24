import { pgTable, text, boolean, timestamp, integer, jsonb, date } from 'drizzle-orm/pg-core'

export const asrama = pgTable('asrama', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  kapasitas: integer('kapasitas').notNull(),
  musyrifId: text('musyrif_id'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const kamar = pgTable('kamar', {
  id: text('id').primaryKey(),
  asramaId: text('asrama_id').notNull(),
  nomor: text('nomor').notNull(),
  kapasitas: integer('kapasitas').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const inventarisKamar = pgTable('inventaris_kamar', {
  id: text('id').primaryKey(),
  kamarId: text('kamar_id').notNull(),
  namaBarang: text('nama_barang').notNull(),
  jumlah: integer('jumlah').notNull().default(1),
  kondisi: text('kondisi').notNull().default('BAIK'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const alokasiKamar = pgTable('alokasi_kamar', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  kamarId: text('kamar_id').notNull(),
  tanggalMasuk: date('tanggal_masuk').notNull(),
  tanggalKeluar: date('tanggal_keluar'),
  isAktif: boolean('is_aktif').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const izinSantri = pgTable('izin_santri', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  tipe: text('tipe').notNull(), // PULANG | SAKIT | KEGIATAN
  keperluan: text('keperluan'),
  tanggalKeluar: timestamp('tanggal_keluar', { withTimezone: true }).notNull(),
  tanggalKembali: timestamp('tanggal_kembali', { withTimezone: true }).notNull(),
  status: text('status').notNull().default('MENUNGGU'),
  pengajuTipe: text('pengaju_tipe').notNull().default('ORANG_TUA'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const qrGatePass = pgTable('qr_gate_pass', {
  id: text('id').primaryKey(),
  izinId: text('izin_id').notNull(),
  qrToken: text('qr_token').notNull().unique(),
  status: text('status').notNull().default('AKTIF'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const scanLog = pgTable('scan_log', {
  id: text('id').primaryKey(),
  gatePassId: text('gate_pass_id').notNull(),
  waktuScan: timestamp('waktu_scan', { withTimezone: true }).notNull(),
  petugasId: text('petugas_id').notNull(),
  tipe: text('tipe').notNull(), // KELUAR | MASUK
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const kategoriPelanggaranConfig = pgTable('kategori_pelanggaran_config', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  poin: integer('poin').notNull(),
  kategori: text('kategori').notNull(), // RINGAN | SEDANG | BERAT
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const catatanPelanggaran = pgTable('catatan_pelanggaran', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  kategoriId: text('kategori_id').notNull(),
  poin: integer('poin').notNull(),
  keterangan: text('keterangan'),
  musyrifId: text('musyrif_id').notNull(),
  tanggal: date('tanggal').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const catatanReward = pgTable('catatan_reward', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  poin: integer('poin').notNull(),
  keterangan: text('keterangan').notNull(),
  musyrifId: text('musyrif_id').notNull(),
  tanggal: date('tanggal').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const kegiatanAsrama = pgTable('kegiatan_asrama', {
  id: text('id').primaryKey(),
  asramaId: text('asrama_id').notNull(),
  nama: text('nama').notNull(),
  tanggal: date('tanggal').notNull(),
  waktuMulai: text('waktu_mulai').notNull(),
  waktuSelesai: text('waktu_selesai').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const presensiKegiatan = pgTable('presensi_kegiatan', {
  id: text('id').primaryKey(),
  kegiatanId: text('kegiatan_id').notNull(),
  santriId: text('santri_id').notNull(),
  status: text('status').notNull().default('HADIR'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const kunjunganUKS = pgTable('kunjungan_uks', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  tanggal: date('tanggal').notNull(),
  keluhan: text('keluhan'),
  diagnosis: text('diagnosis'),
  tindakan: text('tindakan'),
  petugasId: text('petugas_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const stokObat = pgTable('stok_obat', {
  id: text('id').primaryKey(),
  namaObat: text('nama_obat').notNull(),
  jumlah: integer('jumlah').notNull().default(0),
  satuan: text('satuan').notNull(),
  expired: date('expired'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const dataKesehatanSantri = pgTable('data_kesehatan_santri', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull().unique(),
  golonganDarah: text('golongan_darah'),
  alergi: text('alergi'),
  riwayatPenyakit: text('riwayat_penyakit'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const paketKiriman = pgTable('paket_kiriman', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  pengirim: text('pengirim').notNull(),
  keterangan: text('keterangan'),
  tanggalTerima: date('tanggal_terima').notNull(),
  status: text('status').notNull().default('DITERIMA'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const sinkronisasiNilaiSikap = pgTable('sinkronisasi_nilai_sikap', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  semesterId: text('semester_id').notNull(),
  totalPoinPelanggaran: integer('total_poin_pelanggaran').notNull().default(0),
  status: text('status').notNull().default('DRAFT'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const laporanDarurat = pgTable('laporan_darurat', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  tipe: text('tipe').notNull(),
  keterangan: text('keterangan').notNull(),
  status: text('status').notNull().default('BARU'),
  musyrifId: text('musyrif_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const tamuAsrama = pgTable('tamu_asrama', {
  id: text('id').primaryKey(),
  santriId: text('santri_id').notNull(),
  namaTamu: text('nama_tamu').notNull(),
  hubungan: text('hubungan').notNull(),
  tujuan: text('tujuan'),
  tanggal: date('tanggal').notNull(),
  status: text('status').notNull().default('MENUNGGU'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const migrasiTahunAjaran = pgTable('migrasi_tahun_ajaran', {
  id: text('id').primaryKey(),
  tahunAjaranId: text('tahun_ajaran_id').notNull(),
  status: text('status').notNull().default('PROSES'),
  stafId: text('staf_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const konfigurasiBoarding = pgTable('konfigurasi_boarding', {
  id: text('id').primaryKey(),
  namaConfig: text('nama_config').notNull(),
  nilai: text('nilai').notNull(),
  keterangan: text('keterangan'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const laporanKerusakanBoarding = pgTable('laporan_kerusakan_boarding', {
  id: text('id').primaryKey(),
  kamarId: text('kamar_id').notNull(),
  deskripsi: text('deskripsi').notNull(),
  status: text('status').notNull().default('MENUNGGU'),
  workOrderId: text('work_order_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})
