import { pgTable, text, boolean, timestamp, integer, jsonb, date, numeric } from 'drizzle-orm/pg-core'

export const outlet = pgTable('outlet', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  tipe: text('tipe').notNull(), // KANTIN | MART | KOPERASI
  alamat: text('alamat'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const produk = pgTable('produk', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  harga: integer('harga').notNull(),
  kategori: text('kategori').notNull(),
  outletId: text('outlet_id').notNull(),
  stok: integer('stok').notNull().default(0),
  satuan: text('satuan').notNull().default('pcs'),
  barcode: text('barcode'),
  isKonsinyasi: boolean('is_konsinyasi').notNull().default(false),
  mitraId: text('mitra_id'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const modifierProduk = pgTable('modifier_produk', {
  id: text('id').primaryKey(),
  produkId: text('produk_id').notNull(),
  nama: text('nama').notNull(),
  tipe: text('tipe').notNull(), // PILIHAN_SATU | PILIHAN_BANYAK
  opsi: jsonb('opsi').notNull().default([]), // [{nama, harga_tambah}]
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const produkBundling = pgTable('produk_bundling', {
  id: text('id').primaryKey(),
  produkIndukId: text('produk_induk_id').notNull(),
  produkKomponenId: text('produk_komponen_id').notNull(),
  qty: integer('qty').notNull().default(1),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const transaksiPOS = pgTable('transaksi_pos', {
  id: text('id').primaryKey(),
  outletId: text('outlet_id').notNull(),
  kasirId: text('kasir_id').notNull(),
  total: integer('total').notNull(),
  metodeBayar: text('metode_bayar').notNull(), // TUNAI | WALLET | QRIS | SPLIT
  status: text('status').notNull().default('SELESAI'), // SELESAI | VOID
  tipePesanan: text('tipe_pesanan').notNull().default('DINE_IN'),
  items: jsonb('items').notNull().default([]), // [{produk_id, qty, harga, modifier}]
  kdsDikirim: boolean('kds_dikirim').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const holdTransaksi = pgTable('hold_transaksi', {
  id: text('id').primaryKey(),
  outletId: text('outlet_id').notNull(),
  kasirId: text('kasir_id').notNull(),
  items: jsonb('items').notNull().default([]),
  expiredAt: timestamp('expired_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const mutasiStok = pgTable('mutasi_stok', {
  id: text('id').primaryKey(),
  produkId: text('produk_id').notNull(),
  qty: integer('qty').notNull(),
  tipe: text('tipe').notNull(), // MASUK | KELUAR | ADJUSTMENT
  keterangan: text('keterangan'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const wasteLog = pgTable('waste_log', {
  id: text('id').primaryKey(),
  produkId: text('produk_id').notNull(),
  qty: integer('qty').notNull(),
  alasan: text('alasan').notNull(),
  stafId: text('staf_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const promo = pgTable('promo', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  tipe: text('tipe').notNull(), // PERSEN | NOMINAL | BELI_X_GRATIS_Y
  nilai: integer('nilai').notNull(),
  produkIds: jsonb('produk_ids').notNull().default([]),
  tanggalMulai: date('tanggal_mulai').notNull(),
  tanggalSelesai: date('tanggal_selesai').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const pelanggan = pgTable('pelanggan', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  telepon: text('telepon'),
  email: text('email'),
  totalTransaksi: integer('total_transaksi').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const shiftKasir = pgTable('shift_kasir', {
  id: text('id').primaryKey(),
  outletId: text('outlet_id').notNull(),
  kasirId: text('kasir_id').notNull(),
  tanggal: date('tanggal').notNull(),
  saldoAwal: integer('saldo_awal').notNull().default(0),
  saldoAkhir: integer('saldo_akhir'),
  status: text('status').notNull().default('BUKA'), // BUKA | TUTUP
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const posCounter = pgTable('pos_counter', {
  id: text('id').primaryKey(),
  outletId: text('outlet_id').notNull(),
  tanggal: date('tanggal').notNull(),
  counter: integer('counter').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const templateOrderFavorit = pgTable('template_order_favorit', {
  id: text('id').primaryKey(),
  kasirId: text('kasir_id').notNull(),
  nama: text('nama').notNull(),
  items: jsonb('items').notNull().default([]), // [{produk_id, qty}]
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const notaKredit = pgTable('nota_kredit', {
  id: text('id').primaryKey(),
  transaksiPosId: text('transaksi_pos_id').notNull(),
  nominal: integer('nominal').notNull(),
  alasan: text('alasan').notNull(),
  status: text('status').notNull().default('PENDING_JURNAL'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

// Konsinyasi
export const mitraKonsinyasi = pgTable('mitra_konsinyasi', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  kontak: text('kontak'),
  komisiPersen: integer('komisi_persen').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const transaksiKonsinyasi = pgTable('transaksi_konsinyasi', {
  id: text('id').primaryKey(),
  mitraId: text('mitra_id').notNull(),
  produkId: text('produk_id').notNull(),
  qtyTitip: integer('qty_titip').notNull(),
  qtyTerjual: integer('qty_terjual').notNull().default(0),
  tanggal: date('tanggal').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const pembayaranKomisi = pgTable('pembayaran_komisi', {
  id: text('id').primaryKey(),
  mitraId: text('mitra_id').notNull(),
  nominal: integer('nominal').notNull(),
  status: text('status').notNull().default('BELUM_BAYAR'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

// Produksi
export const bahanBaku = pgTable('bahan_baku', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  satuan: text('satuan').notNull(),
  stok: integer('stok').notNull().default(0),
  hargaPerUnit: integer('harga_per_unit').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const mutasiBahanBaku = pgTable('mutasi_bahan_baku', {
  id: text('id').primaryKey(),
  bahanBakuId: text('bahan_baku_id').notNull(),
  qty: integer('qty').notNull(),
  tipe: text('tipe').notNull(), // MASUK | KELUAR
  keterangan: text('keterangan'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const resepProduksi = pgTable('resep_produksi', {
  id: text('id').primaryKey(),
  produkId: text('produk_id').notNull(),
  nama: text('nama').notNull(),
  komponen: jsonb('komponen').notNull().default([]), // [{bahan_baku_id, qty, satuan}]
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const batchProduksi = pgTable('batch_produksi', {
  id: text('id').primaryKey(),
  resepId: text('resep_id').notNull(),
  qtyProduksi: integer('qty_produksi').notNull(),
  status: text('status').notNull().default('DRAFT'), // DRAFT | PROSES | SELESAI
  stafId: text('staf_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const orderMTO = pgTable('order_mto', {
  id: text('id').primaryKey(),
  produkId: text('produk_id').notNull(),
  qty: integer('qty').notNull(),
  status: text('status').notNull().default('ANTRI'), // ANTRI | PROSES | SELESAI
  estimasiSelesai: timestamp('estimasi_selesai', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const wasteLogProduksi = pgTable('waste_log_produksi', {
  id: text('id').primaryKey(),
  tipe: text('tipe').notNull(), // PRODUK_GAGAL | BAHAN_KADALUARSA | SISA_PRODUKSI
  bahanBakuId: text('bahan_baku_id'),
  produkId: text('produk_id'),
  qty: integer('qty').notNull(),
  alasan: text('alasan'),
  status: text('status').notNull().default('PENDING'), // PENDING | APPROVED | REJECTED
  stafId: text('staf_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

// Procurement
export const supplier = pgTable('supplier', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  kontak: text('kontak'),
  alamat: text('alamat'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const purchaseRequest = pgTable('purchase_request', {
  id: text('id').primaryKey(),
  noPr: text('no_pr').notNull().unique(),
  keterangan: text('keterangan'),
  status: text('status').notNull().default('DRAFT'),
  dibuatOleh: text('dibuat_oleh').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const purchaseRequestItem = pgTable('purchase_request_item', {
  id: text('id').primaryKey(),
  prId: text('pr_id').notNull(),
  bahanBakuId: text('bahan_baku_id').notNull(),
  qty: integer('qty').notNull(),
  satuan: text('satuan').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const purchaseOrder = pgTable('purchase_order', {
  id: text('id').primaryKey(),
  noPo: text('no_po').notNull().unique(),
  prId: text('pr_id'),
  supplierId: text('supplier_id').notNull(),
  status: text('status').notNull().default('DRAFT'),
  total: integer('total').notNull().default(0),
  dibuatOleh: text('dibuat_oleh').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const purchaseOrderItem = pgTable('purchase_order_item', {
  id: text('id').primaryKey(),
  poId: text('po_id').notNull(),
  bahanBakuId: text('bahan_baku_id').notNull(),
  qty: integer('qty').notNull(),
  hargaSatuan: integer('harga_satuan').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const penerimaanBarang = pgTable('penerimaan_barang', {
  id: text('id').primaryKey(),
  poId: text('po_id').notNull(),
  status: text('status').notNull().default('DRAFT'),
  diterimaOleh: text('diterima_oleh').notNull(),
  invoiceUrl: text('invoice_url'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const penerimaanBarangItem = pgTable('penerimaan_barang_item', {
  id: text('id').primaryKey(),
  penerimaanId: text('penerimaan_id').notNull(),
  poItemId: text('po_item_id').notNull(),
  qtyDiterima: integer('qty_diterima').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const returSupplier = pgTable('retur_supplier', {
  id: text('id').primaryKey(),
  penerimaanId: text('penerimaan_id').notNull(),
  alasan: text('alasan').notNull(),
  status: text('status').notNull().default('DRAFT'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const returSupplierItem = pgTable('retur_supplier_item', {
  id: text('id').primaryKey(),
  returId: text('retur_id').notNull(),
  bahanBakuId: text('bahan_baku_id').notNull(),
  qty: integer('qty').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const hutangDagang = pgTable('hutang_dagang', {
  id: text('id').primaryKey(),
  poId: text('po_id').notNull(),
  supplierId: text('supplier_id').notNull(),
  nominal: integer('nominal').notNull(),
  sisa: integer('sisa').notNull(),
  status: text('status').notNull().default('BELUM_DIBAYAR'),
  jatuhTempo: date('jatuh_tempo'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const pembayaranSupplier = pgTable('pembayaran_supplier', {
  id: text('id').primaryKey(),
  supplierId: text('supplier_id').notNull(),
  total: integer('total').notNull(),
  metode: text('metode').notNull(),
  status: text('status').notNull().default('DRAFT'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const pembayaranSupplierDetail = pgTable('pembayaran_supplier_detail', {
  id: text('id').primaryKey(),
  pembayaranId: text('pembayaran_id').notNull(),
  hutangId: text('hutang_id').notNull(),
  nominal: integer('nominal').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const ratingSupplier = pgTable('rating_supplier', {
  id: text('id').primaryKey(),
  poId: text('po_id').notNull(),
  supplierId: text('supplier_id').notNull(),
  nilai: integer('nilai').notNull(), // 1-5
  catatan: text('catatan'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
