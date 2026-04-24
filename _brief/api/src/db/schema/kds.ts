import { pgTable, text, boolean, timestamp, integer, jsonb, date } from 'drizzle-orm/pg-core'

export const stasiunDapur = pgTable('stasiun_dapur', {
  id: text('id').primaryKey(),
  outletId: text('outlet_id').notNull(),
  nama: text('nama').notNull(),
  tipe: text('tipe').notNull(), // PRODUKSI | PACKING | MINUMAN | DESSERT
  status: text('status').notNull().default('AKTIF'), // AKTIF | NONAKTIF
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const konfigurasiKDS = pgTable('konfigurasi_kds', {
  id: text('id').primaryKey(),
  outletId: text('outlet_id').notNull().unique(),
  ukuranFont: text('ukuran_font').notNull().default('large'), // small | medium | large
  urutanOrder: text('urutan_order').notNull().default('FIFO'), // FIFO | PRIORITAS
  suaraAktif: boolean('suara_aktif').notNull().default(true),
  batasWaktuMenitMerah: integer('batas_waktu_menit_merah').notNull().default(15),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const orderKDS = pgTable('order_kds', {
  id: text('id').primaryKey(),
  outletId: text('outlet_id').notNull(),
  stasiunId: text('stasiun_id'),
  nomorAntrian: integer('nomor_antrian').notNull(),
  tipeOrder: text('tipe_order').notNull().default('DINE_IN'), // DINE_IN | TAKE_AWAY | DELIVERY | MTO
  status: text('status').notNull().default('PENDING'), // PENDING | COOKING | READY | COMPLETED | CANCELLED
  refTransaksiPosId: text('ref_transaksi_pos_id'), // cross-domain: transaksiPOS
  kasirId: text('kasir_id'),
  catatanKhusus: text('catatan_khusus'),
  pendingSync: boolean('pending_sync').notNull().default(false), // true = belum dikirim dari POS
  waktuMulai: timestamp('waktu_mulai', { withTimezone: true }),
  waktuSelesai: timestamp('waktu_selesai', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const itemOrderKDS = pgTable('item_order_kds', {
  id: text('id').primaryKey(),
  orderKDSId: text('order_kds_id').notNull(),
  produkId: text('produk_id').notNull(),
  namaProduk: text('nama_produk').notNull(),
  qty: integer('qty').notNull().default(1),
  modifier: jsonb('modifier').default([]), // [{nama, nilai}]
  status: text('status').notNull().default('PENDING'), // PENDING | COOKING | COMPLETED
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const logAktivitasKDS = pgTable('log_aktivitas_kds', {
  id: text('id').primaryKey(),
  orderKDSId: text('order_kds_id').notNull(),
  tipe: text('tipe').notNull(), // ORDER_MASUK | MULAI_MASAK | SELESAI_MASAK | COMPLETE | CANCEL
  stafId: text('staf_id'),
  keterangan: text('keterangan'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
