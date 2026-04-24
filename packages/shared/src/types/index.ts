// ─── ENUMS ───────────────────────────────────────────────────────────────────

export type LembagaId = 'MI' | 'MTs' | 'MA' | 'SMK'
export type JalurId = 'REGULER' | 'BEASISWA' | 'PRESTASI' | 'MANDIRI'

export type StatusPendaftaran =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'DOKUMEN_LENGKAP'
  | 'DOKUMEN_KURANG'
  | 'UJIAN_DIJADWALKAN'
  | 'UJIAN_SELESAI'
  | 'LULUS'
  | 'TIDAK_LULUS'
  | 'CADANGAN'
  | 'DAFTAR_ULANG'
  | 'AKTIF'
  | 'MENGUNDURKAN_DIRI'

export type StatusDokumen = 'PENDING' | 'APPROVED' | 'REJECTED'
export type StatusTagihan = 'UNPAID' | 'PARTIAL' | 'PAID' | 'OVERDUE' | 'WAIVED'
export type MetodePembayaran = 'QRIS' | 'VA' | 'TRANSFER_MANUAL' | 'TUNAI' | 'WALLET'
export type TipeTagihan = 'FORMULIR' | 'UANG_PANGKAL' | 'SPP' | 'SERAGAM' | 'LAINNYA'
export type StatusWallet = 'AKTIF' | 'SUSPENDED'

// ─── AUTH ─────────────────────────────────────────────────────────────────────

export type RoleStaf =
  // ─── Sistem & Manajemen
  | 'SUPER_ADMIN'
  | 'PIMPINAN'
  | 'KEPALA_PESANTREN'
  // ─── PPSB
  | 'KOORDINATOR_PPSB'
  | 'PANITIA_PPSB'
  | 'TIM_VALIDASI'
  | 'PENGUJI'
  // ─── Keuangan
  | 'BENDAHARA'
  | 'TELLER'
  | 'AKUNTAN'
  | 'ADMIN_KEUANGAN'
  // ─── Commerce & Unit Usaha
  | 'KASIR_POS'
  | 'MANAJER_PRODUKSI'
  | 'KEPALA_UNIT_USAHA'
  // ─── Akademik
  | 'GURU'
  | 'WALI_KELAS'
  | 'GURU_TAHFIDZ'
  | 'ADMIN_AKADEMIK'
  | 'KEPALA_SEKOLAH'
  | 'PEMBINA_EKSKUL'
  // ─── Boarding & Asrama
  | 'MUSYRIF'
  | 'KEPALA_ASRAMA'
  | 'SATPAM'
  | 'PETUGAS_UKS'
  // ─── HR/SDM
  | 'ADMIN_HR'
  // ─── CMS & Komunikasi
  | 'HUMAS'
  | 'ADMIN_CMS'

export interface UserStaf {
  id: string
  nama: string
  email: string
  role: RoleStaf[]
  lembaga_ids: LembagaId[] // lembaga yang bisa diakses
  aktif: boolean
  created_at: string
}

export interface SessionStaf {
  user: UserStaf
  token: string // mock token, nanti ganti JWT
  expires_at: string
}

// Akun terpisah untuk calon santri — tidak campur dengan UserStaf
export interface AkunCalonSantri {
  id: string
  email: string
  nama_lengkap: string
  no_hp: string
  email_verified: boolean
  created_at: string
}

export interface SessionCalonSantri {
  akun: AkunCalonSantri
  token: string
}

// ─── PPSB ─────────────────────────────────────────────────────────────────────

export interface Lembaga {
  id: LembagaId
  nama: string // 'Madrasah Ibtidaiyah', dst
  singkatan: LembagaId
  aktif: boolean
}

export interface Jalur {
  id: string
  jalur_id: JalurId
  lembaga_id: LembagaId
  nama: string
  kuota: number
  biaya_formulir: number
  biaya_uang_pangkal: number
  aktif: boolean
}

export interface KonfigurasiGelombang {
  id: string
  nama: string // 'Gelombang 1 2026/2027'
  tahun_ajaran: string // '2026/2027'
  tanggal_buka: string
  tanggal_tutup: string
  status: 'BELUM_BUKA' | 'BUKA' | 'TUTUP' | 'SELESAI'
}

export interface CalonSantri {
  id: string
  akun_id: string // FK ke AkunCalonSantri
  // Data diri
  nama_lengkap: string
  nik: string
  tempat_lahir: string
  tanggal_lahir: string
  jenis_kelamin: 'L' | 'P'
  asal_sekolah: string
  kelas_asal: string // 'Kelas 6 SD', 'Kelas 9 SMP'
  // Data orang tua
  nama_ayah: string
  nama_ibu: string
  no_hp_ortu: string
  email_ortu: string
  alamat: string
  // Pilihan
  lembaga_id: LembagaId
  jalur_id: string // FK ke Jalur
  gelombang_id: string // FK ke KonfigurasiGelombang
}

export interface Pendaftaran {
  id: string
  calon_santri_id: string // FK ke CalonSantri
  gelombang_id: string
  lembaga_id: LembagaId
  jalur_id: string
  status: StatusPendaftaran
  nomor_pendaftaran: string // 'PPSB-2026-0001'
  tanggal_daftar: string
  catatan_panitia?: string
  // Onboarding fields (diisi saat commit ke buku induk)
  nis?: string
  kelas?: string
  tanggal_masuk?: string
  kamar_asrama?: string
}

export interface DokumenPendaftaran {
  id: string
  pendaftaran_id: string
  nama_dokumen: string // 'Akta Kelahiran', 'Ijazah', dst
  file_url: string // mock: nama file
  status: StatusDokumen
  catatan_reviewer?: string
  reviewed_by?: string // FK ke UserStaf
  reviewed_at?: string
}

export interface NilaiKomponen {
  nilai: number
  savedAt: string
  editLog: { nilaiLama: number; nilaiBaru: number; editedAt: string }[]
}

export interface KomponenUjian {
  id: string
  gelombangId: string
  nama: string
  bobot: number // total semua komponen per gelombang = 100
}

export interface AssignPenguji {
  id: string
  pengujId: string // FK ke UserStaf
  komponenId: string // FK ke KomponenUjian
}

export interface HasilUjian {
  id: string
  pendaftaran_id: string
  tanggal_ujian: string
  nilai_akademik?: number
  nilai_membaca_quran?: number
  nilai_wawancara?: number
  nilai_akhir?: number // dihitung otomatis
  penguji_id?: string // FK ke UserStaf
  catatan?: string
  status?: 'DRAFT' | 'FINAL'
  nilaiPerKomponen?: Record<string, NilaiKomponen>
}

export interface Kelulusan {
  id: string
  pendaftaran_id: string
  status: 'LULUS' | 'TIDAK_LULUS' | 'CADANGAN'
  ranking: number
  is_override: boolean
  alasan_override?: string
  diumumkan_at?: string
}

// ─── MASTER SANTRI (Buku Induk) ──────────────────────────────────────────────

export type GolonganDarah = 'A' | 'B' | 'AB' | 'O' | 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-'
export type StatusMasterSantri =
  | 'AKTIF'
  | 'CUTI'
  | 'DISKORSING'
  | 'DITANGGUHKAN'
  | 'LULUS'
  | 'ALUMNI'
  | 'PINDAH'
  | 'DIKELUARKAN'

export interface MasterSantri {
  id: string
  pendaftaran_id: string          // traceability ke asal PPSB
  nis: string                     // Nomor Induk Santri — unique
  nisn?: string                   // Nomor Induk Siswa Nasional — diisi setelah diterima
  nama_lengkap: string
  nama_panggilan?: string
  nik: string
  tempat_lahir: string
  tanggal_lahir: string
  jenis_kelamin: 'L' | 'P'
  lembaga_id: LembagaId
  kelas: string
  tanggal_masuk: string
  tanggal_keluar?: string
  kamar_asrama?: string           // display string, backward compat
  asrama_id?: string              // FK ke db.asrama
  kamar_id?: string               // FK ke db.kamar
  status: StatusMasterSantri
  // Relasi orang tua (Fase 1 — Pendaftaran)
  nama_ayah: string
  nama_ibu: string
  no_hp_ortu: string
  email_ortu: string
  alamat: string
  // Fase 2 — Onboarding (setelah diterima, staf yang isi)
  foto?: string
  akta_kelahiran?: string         // nama file / URL
  kartu_keluarga?: string         // nama file / URL
  data_wali?: string              // nama wali jika bukan ortu kandung
  // Fase 3 — Masuk Pesantren (saat check-in)
  riwayat_penyakit?: string
  golongan_darah?: GolonganDarah
  alergi?: string
  kontak_darurat?: string         // nama + no hp
  ukuran_seragam?: string         // misal: "Baju M, Celana 29"
  // Data dinamis (diisi sepanjang aktif)
  prestasi?: string[]
  catatan_kesehatan?: string[]
  created_at: string
}

export interface RiwayatKelas {
  id: string
  santri_id: string           // FK ke MasterSantri
  kelas_lama: string
  lembaga_id_lama: LembagaId
  kelas_baru: string
  lembaga_id_baru: LembagaId
  tanggal: string             // ISO date
  diubah_oleh: string         // staf id
  alasan?: string
}

// ─── FINANCE ─────────────────────────────────────────────────────────────────

export interface Tagihan {
  id: string
  santri_id: string // FK ke MasterSantri
  tipe: TipeTagihan
  nama_tagihan: string // 'SPP Januari 2027'
  nominal: number
  nominal_dibayar: number
  status: StatusTagihan
  jatuh_tempo: string
  periode?: string // 'Januari 2027' untuk SPP
  jenisTagihanId?: string // FK ke JenisTagihan
  proRataPersentase?: 100 | 66 | 33
  created_at: string
  created_by: string // FK ke UserStaf atau 'SYSTEM'
  buktiTransfer?: {
    status: 'tidak_ada' | 'menunggu_konfirmasi' | 'dikonfirmasi' | 'ditolak'
    fileDummy?: string
    nominalDiterima?: number
    catatanTolak?: string
    dikonfirmasiOleh?: string
    dikonfirmasiAt?: string
  }
}

export interface Pembayaran {
  id: string
  tagihan_id: string
  nominal: number
  metode: MetodePembayaran
  referensi?: string // nomor VA, kode QRIS, dst
  verified_by?: string // FK ke UserStaf
  created_at: string
}

export interface MutasiWallet {
  id: string
  walletId: string
  tanggal: string
  nominal: number
  tipe: 'masuk' | 'keluar'
  label: string
  refId?: string
  isVerified?: boolean
}

export interface WalletSantri {
  id: string
  santri_id: string // FK ke MasterSantri — one-to-one
  saldo: number
  status: StatusWallet
  alasan_blokir?: 'CUTI' | 'TUNGGAKAN' | 'PELANGGARAN'
  updated_at: string
  mutasi?: MutasiWallet[]
}

export interface TransaksiWallet {
  id: string
  wallet_id: string
  tipe: 'TOPUP' | 'DEBIT' | 'REFUND'
  nominal: number
  keterangan: string
  referensi_pos?: string // FK ke TransaksiPOS
  created_by: string
  created_at: string
}

// ─── COMMERCE ────────────────────────────────────────────────────────────────

export type KategoriProduk = 'MAKANAN' | 'MINUMAN' | 'KEBERSIHAN' | 'ALAT_TULIS' | 'LAINNYA'
export type TipeOutlet = 'KANTIN' | 'KOPERASI' | 'WARUNG' | 'LAINNYA'
export type MetodeBayarPOS = 'TUNAI' | 'WALLET' | 'QRIS'
export type StatusTransaksiPOS = 'SELESAI' | 'DIBATALKAN'

export interface Outlet {
  id: string
  nama: string
  tipe: TipeOutlet
  lokasi: string
  aktif: boolean
  status?: 'BUKA' | 'TUTUP'
  kasirAktif?: string
  deskripsi?: string
  allowedKategoriSantri?: string[] // G33 — jika diisi, santri dari lembaga/kelas lain mendapat soft warning
  createdAt?: string
}

export interface Produk {
  id: string
  outlet_id: string
  nama: string
  harga_beli?: number
  harga_jual: number
  hargaPokok?: number
  stok: number
  stok_minimum?: number
  kategori: string
  satuan?: 'PCS' | 'KG' | 'LITER' | 'LUSIN'
  aktif: boolean
  isConsignment?: boolean
  mitraId?: string
  komisiPersen?: number
  stok_titip?: number
  stok_terjual?: number
  stok_ditarik?: number
  resepProduksiId?: string
  created_at?: string
  barcode?: string
  isFavorit?: boolean       // G01b — pin di bagian favorit POS
  favoritOrder?: number     // G01b — urutan tampil di favorit
}

export interface ItemTransaksi {
  produk_id: string
  nama: string
  harga: number
  qty: number
  subtotal?: number
  isConsignment?: boolean
  isBundling?: boolean
  mitraId?: string        // konsinyasi — id mitra pemilik produk
  komisiPersen?: number   // konsinyasi — override komisi per item
  modifiers?: string[]    // G04 — nama modifier terpilih (e.g. ['Extra Keju', 'Tanpa Bawang'])
  catatanItem?: string    // G04 — catatan bebas per item
}

export interface PosCounter {
  outlet_id: string
  date: string        // 'YYYY-MM-DD'
  seqTrx: number     // last used transaction sequence
  seqAntrian: number // last used queue number (reset daily)
}

export interface TransaksiKonsinyasi {
  id: string
  mitraId: string
  produkId: string
  transaksiId: string
  tanggal: string
  jumlah: number
  totalHarga: number
  komisi: number
  statusBayar: boolean
}

export interface TransaksiPOS {
  id: string
  outlet_id: string
  kasir_id: string // FK ke UserStaf
  items: ItemTransaksi[]
  total: number
  metode_bayar: MetodePembayaran
  santri_id?: string // jika bayar pakai wallet
  created_at: string
  tipePesanan?: 'MAKAN_DI_TEMPAT' | 'BUNGKUS' | 'DIANTAR'
  splitPayment?: { metode: string; nominal: number }[]
  promoId?: string
  nominalDiskon?: number
  catatanPengiriman?: string
  pelangganId?: string
  // G3 / G12 — queue & readable ID
  nomorAntrian?: string  // e.g. '#042' — reset daily per outlet
  nomorUrut?: string     // e.g. 'KNT-20260415-0042' — permanent
  // G8 — void support
  status?: StatusTransaksiPOS
  alasanVoid?: string
  voidedAt?: string
  voidedBy?: string
  // Q15 — offline mode simulation: flagged saat kasir mode offline, perlu sync jurnal
  offline_origin?: boolean
  // H+1 — void lintas hari: true = sudah dimasukkan ke koreksiItems hari berikutnya
  koreksiDimasukkan?: boolean
}

// ─── FINANCE EXTENDED ────────────────────────────────────────────────────────

export interface KategoriPengeluaran {
  id: string
  nama: string
  isDefault: boolean
}

export interface Pengeluaran {
  id: string
  tanggal: string
  kategoriId: string
  nominal: number
  keterangan: string
  metodeBayar: 'Tunai' | 'Transfer' | 'QRIS'
  dicatatOleh: string
  buktiDummy?: string
}

export interface JurnalAkuntansi {
  id: string
  tanggal: string
  keterangan: string
  debit: string
  kredit: string
  nominal: number
  refId: string
  refType: 'pembayaran_tagihan' | 'topup_wallet' | 'pengeluaran' | 'donasi_wakaf' | 'penjualan_pos' | 'produksi_batch' | 'waste_produksi' | 'komisi_konsinyasi' | 'komisi_harian' | 'pembayaran_komisi' | 'void_pos' | 'biaya_formulir_ppsb' | 'refund_pembatalan'
}

export interface ProgramWakaf {
  id: string
  nama: string
  deskripsi: string
  target: number
  terkumpul: number
  status: 'aktif' | 'selesai'
  createdAt: string
}

export interface DonasiWakaf {
  id: string
  programId: string
  namaDonatur: string
  nominal: number
  tanggal: string
  metodeBayar: 'Tunai' | 'Transfer' | 'QRIS'
  catatan?: string
}

export interface AnggaranBulanan {
  id: string
  periode: string // format: '2026-03'
  kategoriId: string
  anggaran: number
}

export interface Beasiswa {
  id: string
  santriId: string // FK ke MasterSantri
  jenisTagihanId: string // FK ke JenisTagihan
  tipe: 'Penuh' | 'Sebagian'
  nominalPotongan: number // 0 = penuh (100%)
  alasan: string
  disetujuiOleh: string // FK ke UserStaf
  berlakuMulai: string // format: 'YYYY-MM'
  berlakuHingga?: string // format: 'YYYY-MM' — kosong = permanen
  status: 'Aktif' | 'Nonaktif'
  createdAt: string
}

export interface JenisTagihan {
  id: string
  nama: string
  frekuensi: 'Bulanan' | 'Tahunan' | 'Insidental'
  nominalDefault: number
  wajibSemua: boolean
  keterangan?: string
  status: 'Aktif' | 'Nonaktif'
  createdAt: string
}

export interface ChartOfAccount {
  id: string
  kode: string
  nama: string
  tipe: 'Aset' | 'Kewajiban' | 'Ekuitas' | 'Pendapatan' | 'Beban' | 'Dana Khusus'
  level: 'Header' | 'Detail'
  saldoNormal: 'Debit' | 'Kredit'
  isDefault: boolean
  keterangan?: string
}

export interface PeriodeAkuntansi {
  id: string
  nama: string
  tanggalMulai: string
  tanggalSelesai: string
  status: 'Buka' | 'Tutup'
  closedAt?: string
  closedBy?: string
  snapshotSaldo?: Record<string, number> // kode COA → saldo saat closing
}

export interface LimitWallet {
  id: string
  santriId: string
  limitHarian?: number
  limitPerTransaksi?: number
  berlakuMulai: string
  catatan?: string
  createdBy: string
  createdAt: string
}

export interface JurnalBaris {
  id: string
  akunId: string
  kodeAkun: string
  namaAkun: string
  posisi: 'Debit' | 'Kredit'
  nominal: number
}

export interface AuditEntry {
  id: string
  aksi: string
  oleh: string
  waktu: string
  detail?: string
}

export interface JurnalManual {
  id: string
  nomorJurnal: string
  tanggal: string
  deskripsi: string
  baris: JurnalBaris[]
  status: 'Draft' | 'Posted'
  createdBy: string
  createdAt: string
  postedAt?: string
  postedBy?: string
  auditLog: AuditEntry[]
}

export interface AuditTrailKeuangan {
  id: string
  tipe: 'Pembayaran' | 'JurnalOtomatis' | 'JurnalManual' | 'TopUp' | 'ClosingPeriod' | 'UpdateTagihan' | 'Pengeluaran'
  deskripsi: string
  oleh: string
  waktu: string
  nilaiSebelum?: string
  nilaiSesudah?: string
  referensiId: string
}

export interface AnggaranItem {
  kategoriId: string
  anggaran: number
}

export interface AnggaranTahunan {
  id: string
  tahunAjaran: string        // e.g. '2025/2026'
  status: 'Draft' | 'Final'
  items: AnggaranItem[]
  createdBy: string
  createdAt: string
  finalizedAt?: string
}

export interface MutasiBank {
  id: string
  tanggal: string
  deskripsi: string
  nominal: number
  tipe: 'Kredit' | 'Debit'
  saldoAkhir?: number
  referensi?: string
  bankKode: string           // 'BCA' | 'BSI' | 'Mandiri' | 'BNI' | 'Umum'
  matchStatus: 'matched' | 'unmatched' | 'exception'
  matchedToId?: string       // ref ke pembayaran/pengeluaran id
}

export interface RekonException {
  id: string
  mutasiBankId: string
  tipe: 'NominalBeda' | 'TidakDitemukan' | 'Duplikat' | 'TidakRelevan'
  penyebab: string
  status: 'Open' | 'InReview' | 'Resolved' | 'Diabaikan'
  catatan?: string
  ditanganiOleh?: string
  createdAt: string
  resolvedAt?: string
}

// ─── COMMERCE — STOK & MUTASI ────────────────────────────────────────────────

export type JenisMutasiStok = 'MASUK' | 'KELUAR' | 'PENYESUAIAN'

export interface MutasiStok {
  id: string
  produkId: string
  outletId: string
  jenis: JenisMutasiStok
  jumlah: number
  stokSebelum: number
  stokSesudah: number
  keterangan: string
  dicatatOleh: string
  tanggal: string
}

// ─── COMMERCE — KONSINYASI ───────────────────────────────────────────────────

export interface MitraKonsinyasi {
  id: string
  nama: string
  noHp: string
  alamat: string
  persentaseBagiHasil: number
  produkIds: string[]
  totalHutangKomisi: number
  isActive: boolean
  createdAt: string
}

export interface PembayaranKomisi {
  id: string
  mitraId: string
  nominal: number
  tanggal: string
  metode: 'TUNAI' | 'TRANSFER'
  nomorReferensi?: string
  keterangan: string
  dicatatOleh: string
}

// ─── COMMERCE — PENERIMAAN KONSINYASI ────────────────────────────────────────

export type StatusPenerimaanKonsinyasi = 'DRAFT' | 'SELESAI' | 'DIBATALKAN'

export interface PenerimaanKonsinyasiItem {
  produkId: string
  namaProduk: string
  jumlah: number
  hargaTitip?: number
}

export interface PenerimaanKonsinyasi {
  id: string
  mitraId: string
  tanggal: string
  items: PenerimaanKonsinyasiItem[]
  catatanPenerimaan?: string
  dicatatOleh: string
  status: StatusPenerimaanKonsinyasi
}

// ─── COMMERCE — REKON KOMISI HARIAN (H+1) ─────────────────────────────────────

export type StatusRekonsKomisi = 'MENUNGGU_APPROVAL' | 'DISETUJUI' | 'DITOLAK' | 'DIBAYAR'

export interface KoreksiKomisiItem {
  transaksiVoidId: string
  produkId: string
  jumlah: number
  komisiDikurangi: number
  tanggalVoid: string
}

export interface RekonsKomisiItem {
  transaksiId: string
  produkId: string
  namaProduk: string
  mitraId: string
  jumlah: number
  totalHarga: number
  komisi: number
}

export interface RekonsKomisiHarian {
  id: string
  outletId: string
  tanggal: string
  items: RekonsKomisiItem[]
  koreksiItems: KoreksiKomisiItem[]
  totalKomisi: number
  status: StatusRekonsKomisi
  approvedBy?: string
  approvedAt?: string
  rejectedReason?: string
  createdAt: string
  shiftKasirId?: string
}

// ─── COMMERCE — TEMPLATE PRODUKSI HARIAN (C) ─────────────────────────────────

export interface TemplateProduksiItem {
  resepId: string
  namaResep: string
  quantity: number
}

export interface TemplateProduksiHarian {
  id: string
  nama: string
  outletId: string
  items: TemplateProduksiItem[]
  isActive: boolean
  createdAt: string
  createdBy: string
}

export interface LogEksekusiTemplate {
  id: string
  templateId: string
  tanggal: string
  batchIdsCreated: string[]
  executedBy: string
  executedAt: string
  notes?: string
}

// ─── COMMERCE — POS Extended ─────────────────────────────────────────────────

export interface HoldTransaksi {
  id: string
  outletId: string
  kasirNama: string
  items: { produkId: string; nama: string; harga: number; qty: number }[]
  total: number
  createdAt: string
  expiredAt: string
}

// ─── COMMERCE — Promo & Diskon ────────────────────────────────────────────────

export type TipePromo = 'PERSEN' | 'NOMINAL' | 'VOUCHER'

export interface Promo {
  id: string
  nama: string
  tipe: TipePromo
  nilai: number
  kodeVoucher: string | null
  berlakuDari: string
  berlakuSampai: string
  produkIds: string[]
  minPembelian: number
  isActive: boolean
  createdAt: string
}

// ─── COMMERCE — Waste Log ─────────────────────────────────────────────────────

export type AlasanWaste = 'KADALUARSA' | 'TIDAK_TERJUAL' | 'RUSAK' | 'LAINNYA'

export interface WasteLog {
  id: string
  produkId: string
  outletId: string
  jumlah: number
  alasan: AlasanWaste
  keterangan: string
  dicatatOleh: string
  tanggal: string
}

// ─── COMMERCE — Produk Bundling ───────────────────────────────────────────────

export interface KomponenBundle {
  produkId: string
  nama: string
  qty: number
}

export interface ProdukBundling {
  id: string
  nama: string
  hargaPaket: number
  komponen: KomponenBundle[]
  isActive: boolean
  createdAt: string
}

// ─── COMMERCE — Shift Kasir ──────────────────────────────────────────────────

export type StatusShift = 'AKTIF' | 'SELESAI'

export interface ShiftKasir {
  id: string
  outletId: string
  kasirId: string
  kasirNama: string
  waktuBuka: string
  waktuTutup: string | null
  saldoAwal: number
  totalTunai: number
  totalQris: number
  totalWallet: number
  jumlahTransaksi: number
  uangFisikAkhir: number | null
  selisih: number | null
  catatanSelisih: string | null
  status: StatusShift
  createdAt: string
}

// ─── COMMERCE — Pelanggan ────────────────────────────────────────────────────

export type TipePelanggan = 'SANTRI' | 'GURU' | 'UMUM'
export type SegmenHarga = 'REGULER' | 'SANTRI' | 'GURU' | 'VIP'

export interface Pelanggan {
  id: string
  nama: string
  tipe: TipePelanggan
  noHp: string
  email: string
  segmenHarga: SegmenHarga
  totalPembelian: number
  terakhirBeli: string | null
  isActive: boolean
  createdAt: string
}

// ─── AUDIT LOG ───────────────────────────────────────────────────────────────

export interface AuditLog {
  id: string
  aktor_id: string
  aktor_tipe: 'STAF' | 'CALON_SANTRI' | 'SYSTEM'
  aksi: string // 'COMMIT_SANTRI', 'APPROVE_DOKUMEN', dst
  target_id: string
  target_tipe: string
  detail?: Record<string, unknown>
  created_at: string
}

// ─── D4 AKADEMIK ─────────────────────────────────────────────────────────────

export type StatusTahunAjaran = 'AKTIF' | 'SELESAI' | 'DRAFT'
export type TipeSemester = 'GANJIL' | 'GENAP'
export type StatusSemester = 'AKTIF' | 'SELESAI'
export type TipeEvent = 'LIBUR' | 'UJIAN' | 'KEGIATAN' | 'LAINNYA'
export type JenisKelaminKelas = 'PUTRA' | 'PUTRI' | 'CAMPURAN'
export type KomponenNilaiType = 'TUGAS' | 'UTS' | 'UAS' | 'PRAKTIK'

export interface Semester {
  id: string
  tahunAjaranId: string
  nama: string
  tipe: TipeSemester
  tanggalMulai: string
  tanggalSelesai: string
  status: StatusSemester
}

export interface TahunAjaran {
  id: string
  nama: string
  tanggalMulai: string
  tanggalSelesai: string
  status: StatusTahunAjaran
  semesters: Semester[]
  createdAt: string
}

export interface EventKalender {
  id: string
  tahunAjaranId: string
  semesterId?: string
  nama: string
  tipe: TipeEvent
  tanggalMulai: string
  tanggalSelesai: string
  isLibur: boolean
  keterangan?: string
  createdAt: string
}

export interface Kelas {
  id: string
  nama: string
  lembagaId: string
  tingkat: number
  tahunAjaranId: string
  waliKelasId?: string
  jenisKelamin: JenisKelaminKelas
  kapasitas: number
  isActive: boolean
  createdAt: string
}

export interface KomponenNilai {
  tipe: KomponenNilaiType
  bobot: number
  label: string
}

export interface MataPelajaran {
  id: string
  nama: string
  kode: string
  lembagaId: string
  kkm: number
  komponenNilai: KomponenNilai[]
  isActive: boolean
  createdAt: string
}

export interface PengajaranAssignment {
  id: string
  semesterId: string
  kelasId: string
  mataPelajaranId: string
  guruId: string
  jamPerMinggu: number
  isActive: boolean
  createdAt: string
}

// ─── D4 JADWAL & ABSENSI ─────────────────────────────────────────────────────

export type HariKerja = 'SENIN' | 'SELASA' | 'RABU' | 'KAMIS' | 'JUMAT' | 'SABTU'
export type StatusAbsensi = 'HADIR' | 'SAKIT' | 'IZIN' | 'ALPHA' | 'TERLAMBAT'
export type TipeKoreksiAbsensi = 'GURU' | 'WALI_KELAS' | 'ADMIN'

export interface SlotJadwal {
  id: string
  semesterId: string
  kelasId: string
  pengajaranAssignmentId: string
  hari: HariKerja
  jamKe: number
  jamMulai: string
  jamSelesai: string
  ruangan?: string
  isActive: boolean
  createdAt: string
}

export interface AbsensiRecord {
  id: string
  slotJadwalId: string
  santriId: string
  tanggal: string
  status: StatusAbsensi
  menitTerlambat?: number
  catatan?: string
  isFromIzinBoarding: boolean
  isKoreksi: boolean
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface KoreksiAbsensi {
  id: string
  absensiRecordId: string
  statusSebelum: StatusAbsensi
  statusSesudah: StatusAbsensi
  alasan: string
  tipe: TipeKoreksiAbsensi
  createdBy: string
  createdAt: string
}

export interface RekapAbsensi {
  santriId: string
  semesterId: string
  bulan: number
  tahun: number
  totalHadir: number
  totalSakit: number
  totalIzin: number
  totalAlpha: number
  totalTerlambat: number
  persentaseKehadiran: number
}

// ─── D4 NILAI ────────────────────────────────────────────────────────────────

export type TipeKomponenNilaiSantri = 'TUGAS' | 'UTS' | 'UAS' | 'PRAKTIK'
export type StatusNilaiSantri = 'DRAFT' | 'FINAL'
export type StatusRemedial = 'PERLU_REMEDIAL' | 'REMEDIAL_DIJADWALKAN' | 'REMEDIAL_SELESAI' | 'LULUS'

export interface NilaiKomponenSantri {
  tipe: TipeKomponenNilaiSantri
  nilai: number
  bobot: number
}

export interface NilaiSantri {
  id: string
  santriId: string
  kelasId: string
  mataPelajaranId: string
  semesterId: string
  komponenNilai: NilaiKomponenSantri[]
  nilaiAkhir: number
  nilaiHuruf: string
  predikat: string
  statusNilai: StatusNilaiSantri
  keteranganGuru?: string
  inputBy: string
  createdAt: string
  updatedAt: string
}

export interface RemedialRecord {
  id: string
  nilaiSantriId: string
  santriId: string
  kelasId: string
  mataPelajaranId: string
  semesterId: string
  nilaiSebelumRemedial: number
  nilaiSetelahRemedial?: number
  tanggalRemedial?: string
  bentukRemedial: string
  status: StatusRemedial
  catatanGuru?: string
  createdBy: string
  createdAt: string
  updatedAt: string
}

// ─── D4 JURNAL KELAS ─────────────────────────────────────────────────────────

export interface JurnalKelas {
  id: string
  slotJadwalId: string
  tanggal: string
  materiDiajarkan: string
  kegiatanPembelajaran: string
  catatanKelas?: string
  jumlahHadir: number
  jumlahAbsen: number
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface CatatanAnekdot {
  id: string
  santriId: string
  kelasId: string
  tanggal: string
  kategori: 'POSITIF' | 'NEGATIF' | 'NETRAL'
  deskripsi: string
  tindakLanjut?: string
  createdBy: string
  createdAt: string
}

// ─── D4 RAPOR ────────────────────────────────────────────────────────────────

export type StatusRaporSantri = 'BELUM_GENERATE' | 'DRAFT' | 'SIAP' | 'DIBLOKIR'

export interface StatusRaporRecord {
  id: string
  santriId: string
  kelasId: string
  semesterId: string
  status: StatusRaporSantri
  alasanBlokir?: string
  nilaiSikapBoarding?: number
  catatanWaliKelas?: string
  generatedAt?: string
  generatedBy?: string
  createdAt: string
  updatedAt: string
}

// ─── D4 UJIAN ────────────────────────────────────────────────────────────────

export type TipeSoal = 'PILIHAN_GANDA' | 'ESSAY'
export type TingkatKesulitan = 'MUDAH' | 'SEDANG' | 'SULIT'
export type StatusUjian = 'DRAFT' | 'AKTIF' | 'SELESAI' | 'DIBATALKAN'

export interface BankSoal {
  id: string
  mataPelajaranId: string
  pertanyaan: string
  tipe: TipeSoal
  tingkatKesulitan: TingkatKesulitan
  pilihan?: string[]
  jawabanBenar: string
  poin: number
  createdBy: string
  createdAt: string
}

export interface Ujian {
  id: string
  nama: string
  mataPelajaranId: string
  kelasId: string
  semesterId: string
  tanggal: string
  durasi: number
  soalIds: string[]
  totalPoin: number
  status: StatusUjian
  createdBy: string
  createdAt: string
  updatedAt: string
}

// ─── D4 TAHFIDZ ──────────────────────────────────────────────────────────────

export type StatusSetoran = 'PENDING' | 'DISETUJUI' | 'DITOLAK' | 'PERLU_PERBAIKAN'
export type TipeSetoran = 'ZIYADAH' | 'MUROJAAH'

export interface SetoranHafalan {
  id: string
  santriId: string
  kelasId: string
  semesterId: string
  tipe: TipeSetoran
  surah: string
  ayatMulai: number
  ayatSelesai: number
  jumlahAyat: number
  nilaiTajwid: number
  nilaiKelancaran: number
  nilaiMakhraj: number
  nilaiRata: number
  status: StatusSetoran
  catatanGuru?: string
  tanggalSetoran: string
  createdBy: string
  createdAt: string
}

// ─── D4 EKSKUL ───────────────────────────────────────────────────────────────

export type StatusEkskul = 'AKTIF' | 'NONAKTIF'

export interface Ekskul {
  id: string
  nama: string
  deskripsi?: string
  pembina: string
  jadwal: string
  kapasitas: number
  status: StatusEkskul
  createdAt: string
}

export interface NilaiEkskul {
  id: string
  santriId: string
  ekskulId: string
  semesterId: string
  kehadiran: number
  nilaiAkhir: number
  predikat: string
  keterangan?: string
  createdBy: string
  createdAt: string
}

// ─── D4 KENAIKAN KELAS & EKSPOR ──────────────────────────────────────────────
export type StatusKenaikanKelas = 'NAIK' | 'TINGGAL' | 'LULUS' | 'MUTASI' | 'KELUAR'

export interface RekorKenaikanKelas {
  id: string
  santriId: string
  kelasAsal: string
  kelasTujuan?: string
  tahunAjaranId: string
  status: StatusKenaikanKelas
  alasan?: string
  diputuskanOleh: string
  diputuskanAt: string
  createdAt: string
}

export type StatusJobEkspor = 'PENDING' | 'SUCCESS' | 'FAILED'
export type FormatEksporDapodik = 'DAPODIK' | 'EMIS'

export interface JobEkspor {
  id: string
  format: FormatEksporDapodik
  periode: string
  jumlahRecord: number
  status: StatusJobEkspor
  errorMessage?: string
  createdBy: string
  createdAt: string
}

// ─── D6 PROCUREMENT ──────────────────────────────────────────────────────────
export type StatusSupplier = 'AKTIF' | 'NONAKTIF'
export interface Supplier {
  id: string; nama: string; alamat: string; telepon: string; email: string
  npwp?: string; kontakPerson: string; noRekening?: string; namaBank?: string
  keterangan?: string; status: StatusSupplier; createdAt: string; updatedAt: string
  ratingRataRata?: number   // G07 — rata-rata rating 1–5, computed dari ratingSupplier
  catatanInternal?: string  // G07 — catatan internal procurement
}

export type StatusPR = 'DRAFT' | 'MENUNGGU_PERSETUJUAN' | 'DISETUJUI' | 'DITOLAK' | 'DIPROSES' | 'SELESAI' | 'DIBATALKAN'
export interface PurchaseRequest {
  id: string; noPR: string; tanggal: string; pemohon: string; keterangan?: string
  status: StatusPR; alasanTolak?: string; disetujuiOleh?: string; disetujuiAt?: string
  isAutomatic: boolean; createdAt: string; updatedAt: string
}
export interface PurchaseRequestItem {
  id: string; prId: string; bahanBakuId: string; jumlah: number; satuan: string; keterangan?: string
}

export type StatusPO = 'MENUNGGU_APPROVAL' | 'DRAFT' | 'DIKIRIM' | 'DIKONFIRMASI' | 'DITERIMA_SEBAGIAN' | 'SELESAI' | 'DIBATALKAN' // G30
export interface PurchaseOrder {
  id: string; noPO: string; tanggal: string; supplierId: string; prId?: string
  termin: number; estimasiKirim: number; keterangan?: string; status: StatusPO
  alasanBatal?: string; createdAt: string; updatedAt: string
}
export interface PurchaseOrderItem {
  id: string; poId: string; bahanBakuId: string; jumlah: number
  hargaSatuan: number; satuan: string; keterangan?: string
}

// ─── D6 PROCUREMENT BATCH 2 ──────────────────────────────────────────────────
export type StatusPenerimaan = 'DRAFT' | 'SELESAI'
export interface PenerimaanBarang {
  id: string; noPenerimaan: string; tanggal: string; poId?: string; supplierId: string
  noSuratJalan?: string; keterangan?: string; status: StatusPenerimaan
  createdAt: string; createdBy: string
  nomorInvoice?: string   // G31 — nomor invoice dari supplier
  invoiceFile?: string    // G31 — nama file invoice (simulasi upload)
  tanggalInvoice?: string // G31 — tanggal pada invoice
}
export interface PenerimaanBarangItem {
  id: string; penerimaanId: string; bahanBakuId: string; jumlahPesan: number
  jumlahTerima: number; kondisi: 'BAIK' | 'RUSAK'; hargaSatuan: number; satuan: string; keterangan?: string
  qcStatus?: 'LULUS' | 'DITOLAK' | 'PENDING'  // G08 — hasil quality check
  qtyDitolak?: number                           // G08 — jumlah yang ditolak saat QC
  catatanQC?: string                            // G08 — catatan hasil QC
}

export type StatusRetur = 'DRAFT' | 'SELESAI' | 'DIBATALKAN'
export interface ReturSupplier {
  id: string; noRetur: string; tanggal: string; penerimaanId: string; supplierId: string
  keterangan?: string; status: StatusRetur; createdAt: string
}
export interface ReturSupplierItem {
  id: string; returId: string; bahanBakuId: string; jumlah: number
  alasan: string; hargaSatuan: number; satuan: string
}

export type StatusHutang = 'BELUM_DIBAYAR' | 'DIBAYAR_SEBAGIAN' | 'LUNAS'
export interface HutangDagang {
  id: string; noHutang: string; supplierId: string; penerimaanId: string; poId?: string
  tanggal: string; jatuhTempo: string; jumlah: number; sisa: number
  status: StatusHutang; createdAt: string
}

export type StatusPembayaranSupplier = 'SELESAI' | 'DIBATALKAN'
export type MetodePembayaranSupplier = 'TUNAI' | 'TRANSFER' | 'CEK'
export interface PembayaranSupplier {
  id: string; noPembayaran: string; tanggal: string; supplierId: string; total: number
  metode: MetodePembayaranSupplier; noReferensi?: string; keterangan?: string
  status: StatusPembayaranSupplier; createdAt: string; createdBy: string
}
export interface PembayaranSupplierDetail {
  id: string; pembayaranId: string; hutangId: string; jumlah: number
}

// G38 — Nota Kredit dari retur supplier (cross-domain bridge ke Finance)
export type StatusNotaKredit = 'PENDING_JURNAL' | 'SUDAH_DIJURNAL' | 'DIABAIKAN'
export interface NotaKredit {
  id: string
  retur_id: string
  supplier_id: string
  nominalKredit: number
  tanggal: string
  status: StatusNotaKredit
  catatanFinance?: string
}

// ─── D6 PRODUKSI ─────────────────────────────────────────────────────────────

export type StatusBahanBaku = 'AKTIF' | 'NONAKTIF'
export type SatuanBahan = 'KG' | 'GRAM' | 'LITER' | 'ML' | 'PCS' | 'BUTIR' | 'SACHET' | 'BUNGKUS'
export type TipeMutasiBahan = 'MASUK' | 'KELUAR' | 'PENYESUAIAN'

export interface BahanBaku {
  id: string
  nama: string
  satuan: SatuanBahan
  stok: number
  stokMinimum: number
  reorderPoint?: number   // G06 — titik reorder (stok trigger beli lagi)
  leadTimeDays?: number   // G06 — estimasi hari pengiriman dari supplier
  hargaBeli: number
  riwayatHarga?: { tanggal: string; hargaBeli: number; sumber: string }[] // G43
  supplier?: string
  keterangan?: string
  status: StatusBahanBaku
  createdAt: string
  updatedAt: string
}

export interface MutasiBahanBaku {
  id: string
  bahanBakuId: string
  tipe: TipeMutasiBahan
  jumlah: number
  stokSebelum: number
  stokSesudah: number
  keterangan?: string
  referensiId?: string
  createdBy: string
  createdAt: string
}

export interface KomponenResep {
  bahanBakuId: string
  namaBahan: string
  jumlah: number
  satuan: SatuanBahan
}

export interface ResepProduksi {
  id: string
  produkId: string
  namaProduk: string
  komponenBahan: KomponenResep[]
  hasilPerBatch: number
  hppPerUnit: number
  waktuProduksiMenit?: number // G32 — estimasi durasi produksi per order MTO
  versi: number
  isAktif: boolean
  catatan?: string
  createdBy: string
  createdAt: string
  updatedAt: string
}

export type StatusBatchProduksi = 'DRAFT' | 'PROSES' | 'SELESAI' | 'DIBATALKAN'
export type StatusOrderMTO = 'PENDING' | 'PROSES' | 'SELESAI' | 'DIBATALKAN'
export type TipeWasteProduksi = 'PRODUK_GAGAL' | 'BAHAN_KADALUARSA' | 'SISA_PRODUKSI' | 'LAINNYA'
export type StatusWasteProduksi = 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED'

export interface BatchProduksi {
  id: string
  resepId: string
  namaProduk: string
  jumlahBatch: number
  jumlahProdukJadi: number
  bahanTerpakai: { bahanBakuId: string; namaBahan: string; jumlah: number; satuan: string }[]
  hppBatch: number
  hppPerUnit: number
  status: StatusBatchProduksi
  catatanProduksi?: string
  outletTujuanId?: string
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface OrderMTO {
  id: string
  resepId: string
  namaProduk: string
  jumlah: number
  catatan?: string
  status: StatusOrderMTO
  estimasiSelesai?: string // G32 — datetime ISO, diset saat status → PROSES
  hppOrder: number
  bahanTerpakai: { bahanBakuId: string; namaBahan: string; jumlah: number; satuan: string }[]
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface WasteLogProduksi {
  id: string
  tipe: TipeWasteProduksi
  bahanBakuId?: string
  produkId?: string
  namaItem: string
  jumlah: number
  satuan: string
  nilaiKerugian: number
  alasan: string
  batchProduksiId?: string
  status: StatusWasteProduksi
  approvedBy?: string
  approvedAt?: string
  createdBy: string
  createdAt: string
}

// ─── PAYMENT GATEWAY ─────────────────────────────────────────────────────────

export type MetodePembayaranPG =
  | 'VA_BCA' | 'VA_MANDIRI' | 'VA_BRI'
  | 'QRIS'
  | 'GOPAY' | 'OVO' | 'DANA'

export interface MetodePembayaranPGConfig {
  id: string
  nama: string
  kode: MetodePembayaranPG
  tipe: 'VA' | 'QRIS' | 'EWALLET'
  isAktif: boolean
  sortOrder: number
  simulasiParams: {
    durasiMenit: number
    prefixNomor?: string
    instruksi: string
  }
  createdAt: string
  updatedAt: string
}

export type StatusTransaksiPG =
  | 'MENUNGGU'
  | 'DIBAYAR'
  | 'GAGAL'
  | 'KADALUARSA'
  | 'DIBATALKAN'

export interface TransaksiPG {
  id: string
  noTransaksi: string
  tagihanId: string
  metodeId: string
  kode: MetodePembayaranPG
  nominal: number
  nomorVA?: string
  batasWaktu: string
  status: StatusTransaksiPG
  catatanKonfirmasi?: string
  dikonfirmasiOleh?: string
  dikonfirmasiAt?: string
  createdAt: string
}

export type StatusReconciliation = 'SUKSES' | 'GAGAL' | 'PENDING_RETRY'

export interface ReconciliationLog {
  id: string
  transaksiId: string
  tagihanId: string
  status: StatusReconciliation
  pesanError?: string
  retryCount: number
  createdAt: string
  updatedAt: string
}

// ─── D2 PPSB BACKLOG ─────────────────────────────────────────────────────────

export type StatusWaitingList = 'MENUNGGU' | 'DIPROMOSIKAN' | 'DIBATALKAN' | 'KADALUARSA'
export type PriorityWaitingList = 'REGULAR' | 'PRESTASI' | 'BEASISWA'

export interface WaitingList {
  id: string
  calonSantriId: string
  namaCalonSantri: string
  lembaga: string
  gelombang: string
  tanggalDaftar: string
  prioritas: PriorityWaitingList
  status: StatusWaitingList
  nomorAntrian: number
  promosiAt?: string
  promosiOleh?: string
  keterangan?: string
  createdAt: string
}

export type AksiAuditPPSB = 'APPROVE_DOKUMEN' | 'REJECT_DOKUMEN' | 'INPUT_NILAI' | 'UBAH_STATUS' | 'PROMOSI_WAITING_LIST' | 'BUAT_PENGAJUAN_BEASISWA' | 'AKSI_MASSAL'

export interface PPSBAuditLog {
  id: string
  userId: string
  namaUser: string
  timestamp: string
  aksi: AksiAuditPPSB
  targetType: 'PENDAFTARAN' | 'DOKUMEN' | 'NILAI' | 'WAITING_LIST'
  targetId: string
  namaCalonSantri: string
  detail: string
  dataLama?: string
  dataBaru?: string
  isMassal: boolean
  jumlahMassal?: number
}

// ─── D2 PPSB HELPDESK ────────────────────────────────────────────────────────

export type KategoriTiket = 'TEKNIS_PENDAFTARAN' | 'PEMBAYARAN' | 'DOKUMEN' | 'LAINNYA'
export type StatusTiket = 'BARU' | 'DIBACA' | 'DIPROSES' | 'MENUNGGU_KONFIRMASI' | 'DIESKALASI' | 'SELESAI' | 'DITUTUP'

export interface SupportTicket {
  id: string
  noTiket: string
  calonSantriId: string
  namaPengaju: string
  kategori: KategoriTiket
  subjek: string
  status: StatusTiket
  ditugaskanKe?: string
  createdAt: string
  updatedAt: string
  closedAt?: string
}

export interface TicketPercakapan {
  id: string
  tiketId: string
  pengirimType: 'CALON' | 'PANITIA'
  pengirimNama: string
  pesan: string
  lampiran?: string
  createdAt: string
}

export type StatusTask = 'DITUGASKAN' | 'DIKERJAKAN' | 'SELESAI' | 'DIBATALKAN' | 'DIREVISI'

export interface TaskAssignment {
  id: string
  judul: string
  deskripsi: string
  koordinatorId: string
  koordinatorNama: string
  panitiaId: string
  panitiaName: string
  deadline: string
  status: StatusTask
  catatan?: string
  catatanSelesai?: string
  createdAt: string
  updatedAt: string
}

export interface TaskSubtask {
  id: string
  taskId: string
  deskripsi: string
  selesai: boolean
  selesaiAt?: string
}

// ─── D2 PPSB PEMBATALAN & EKSPOR ─────────────────────────────────────────────

export type AlasanPembatalan = 'PINDAH_SEKOLAH' | 'ALASAN_EKONOMI' | 'DITERIMA_PESANTREN_LAIN' | 'TIDAK_BERMINAT' | 'MENINGGAL_DUNIA' | 'LAINNYA'
export type StatusPembatalan = 'DIAJUKAN' | 'DISETUJUI' | 'DITOLAK' | 'DIPROSES' | 'SELESAI' | 'DIBATALKAN_CALON'

export interface PengajuanPembatalan {
  id: string
  pendaftaranId: string
  namaCalonSantri: string
  pengaju: 'CALON' | 'PANITIA'
  alasan: AlasanPembatalan
  keteranganAlasan?: string
  dokumen?: string
  status: StatusPembatalan
  catatanPanitia?: string
  alasanTolak?: string
  perluRefund: boolean
  nominalRefund?: number
  statusRefund?: 'PENDING' | 'DIPROSES' | 'SELESAI' | 'DITOLAK_FINANCE'
  createdAt: string
  updatedAt: string
}

export type FormatEkspor = 'EXCEL' | 'XML_DAPODIK' | 'EXCEL_EMIS'

export interface LogEkspor {
  id: string
  jenisData: string
  periode: string
  format: FormatEkspor
  jumlahRecord: number
  userId: string
  namaUser: string
  status: 'SUKSES' | 'GAGAL'
  createdAt: string
}

// ─── D9 PORTAL ORTU ──────────────────────────────────────────────────────────

export interface AkunOrtu {
  id: string
  email: string
  namaLengkap: string
  noHp: string
  santriIds: string[]
  isAktif: boolean
  createdAt: string
  updatedAt: string
}

export interface SessionOrtu {
  akun: AkunOrtu
  token: string
}

export interface PengajuanBeasiswa {
  id: string
  santriId: string
  ortuId: string
  jenisBeasiswa: string
  alasan: string
  dokumenUrl?: string
  status: 'MENUNGGU' | 'DISETUJUI' | 'DITOLAK'
  catatanAdmin?: string
  createdAt: string
  updatedAt: string
}

// ─── D9 STUDENT PORTAL ───────────────────────────────────────────────────────

export interface AkunSantri {
  id: string
  santriId: string
  nis: string
  email?: string
  password: string
  isAktif: boolean
  createdAt: string
}

export interface SessionSantri {
  akun: AkunSantri
  santri: MasterSantri
  token: string
}

// ─── BEASISWA (Finance) ──────────────────────────────────────────────────────

export type JenisBeasiswa = 'POTONGAN_TAGIHAN' | 'BANTUAN_DANA'
export type StatusProgramBeasiswa = 'DRAFT' | 'AKTIF' | 'NONAKTIF'
export type StatusPengajuanBeasiswaFinance =
  | 'MENUNGGU_REVIEW'
  | 'PERLU_REVIEW_ULANG'
  | 'DISETUJUI'
  | 'DITOLAK'
  | 'DIBATALKAN'
export type StatusPenerimaanBeasiswaFinance = 'AKTIF' | 'NONAKTIF' | 'BERAKHIR'

export interface ProgramBeasiswa {
  id: string
  nama: string
  deskripsi: string
  jenis: JenisBeasiswa
  besaranPersen?: number
  besaranNominal?: number
  sumberDana: string
  tglMulai: string
  tglSelesai?: string
  kuota?: number
  kriteria: string
  status: StatusProgramBeasiswa
  createdAt: string
  updatedAt: string
}

export interface PengajuanBeasiswaFinance {
  id: string
  santriId: string
  namaSantri: string
  programId: string
  alasan: string
  dokumen?: string
  status: StatusPengajuanBeasiswaFinance
  catatan?: string
  alasanTolak?: string
  dibuatOleh: 'PORTAL' | 'ADMIN'
  direviewOleh?: string
  direviewAt?: string
  createdAt: string
  updatedAt: string
}

export interface PenerimaanBeasiswaFinance {
  id: string
  santriId: string
  namaSantri: string
  programId: string
  pengajuanId?: string
  tglMulai: string
  tglSelesai?: string
  status: StatusPenerimaanBeasiswaFinance
  keterangan?: string
  createdAt: string
}

// ─── PIUTANG NON-SANTRI ───────────────────────────────────────────────────────
export type JenisPiutang = 'PIUTANG_USAHA' | 'PIUTANG_KARYAWAN'
export type StatusPiutang = 'BELUM_LUNAS' | 'LUNAS' | 'MENUNGGU_HAPUS' | 'DIHAPUSKAN'

export interface PiutangNonSantri {
  id: string
  jenis: JenisPiutang
  namaDebitur: string
  karyawanId?: string
  noReferensi?: string
  tanggal: string
  jatuhTempo: string
  jumlah: number
  sisa: number
  keterangan?: string
  status: StatusPiutang
  alasanHapus?: string
  createdAt: string
  updatedAt: string
}

export interface PembayaranPiutang {
  id: string
  piutangId: string
  tanggal: string
  jumlah: number
  metode: 'TUNAI' | 'TRANSFER' | 'POTONG_GAJI'
  keterangan?: string
  createdAt: string
}

// ─── DENDA KETERLAMBATAN ──────────────────────────────────────────────────────
export type MetodeDenda = 'PERSEN_PER_HARI' | 'NOMINAL_PER_HARI' | 'NOMINAL_SEKALI'
export type StatusAturanDenda = 'DRAFT' | 'AKTIF' | 'NONAKTIF'

export interface AturanDenda {
  id: string
  nama: string
  jenisTagihan?: string
  metode: MetodeDenda
  besaran: number
  maksimumDenda?: number
  tglMulai: string
  tglSelesai?: string
  status: StatusAturanDenda
  createdAt: string
  updatedAt: string
}

export interface DendaTagihan {
  id: string
  tagihanId: string
  santriId: string
  namaSantri: string
  aturanId: string
  jumlahHariTerlambat: number
  jumlahDenda: number
  tanggalHitung: string
  isBatalkan: boolean
  alasanBatal?: string
  createdAt: string
}

export interface AturanNotifikasiWallet {
  id: string
  nama: string
  ambangBatas: number
  pesanNotifikasi: string
  isAktif: boolean
  createdAt: string
  updatedAt: string
}

// ─── JADWAL LAPORAN ───────────────────────────────────────────────────────────
export type FrekuensiLaporan = 'HARIAN' | 'MINGGUAN' | 'BULANAN' | 'TANGGAL_TERTENTU'

export interface JadwalLaporan {
  id: string
  nama: string
  jenisLaporan: string
  frekuensi: FrekuensiLaporan
  waktuKirim: string
  tanggalTertentu?: number
  penerima: string[]
  format: 'PDF' | 'EXCEL'
  isAktif: boolean
  createdAt: string
  updatedAt: string
}

export interface LogPengirimanLaporan {
  id: string
  jadwalId: string
  namaJadwal: string
  tglKirim: string
  status: 'SUKSES' | 'GAGAL'
  pesanError?: string
  createdAt: string
}

// ─── ANGGARAN OPERASIONAL (dengan pos pendapatan/pengeluaran) ─────────────────
export type StatusAnggaranOps = 'DRAFT' | 'MENUNGGU_PERSETUJUAN' | 'AKTIF' | 'DITUTUP'
export type TipePosAnggaranOps = 'PENDAPATAN' | 'PENGELUARAN'

export interface AnggaranOperasional {
  id: string
  nama: string
  tahun: number
  status: StatusAnggaranOps
  disetujuiOleh?: string
  disetujuiAt?: string
  createdAt: string
  updatedAt: string
}

export interface PosAnggaranOps {
  id: string
  anggaranId: string
  nama: string
  tipe: TipePosAnggaranOps
  jumlahAnggaran: number
  keterangan?: string
}

// ─── DONASI TERSTRUKTUR (dengan donatur & workflow konfirmasi) ────────────────
export type JenisProgDonasi = 'DONASI' | 'WAKAF'
export type StatusProgDonasi = 'DRAFT' | 'AKTIF' | 'NONAKTIF'
export type StatusTrxDonasi = 'MENUNGGU_KONFIRMASI' | 'LUNAS' | 'DIBATALKAN'
export type JenisDonaturType = 'PERORANGAN' | 'LEMBAGA'

export interface ProgramDonasi {
  id: string
  nama: string
  deskripsi: string
  jenis: JenisProgDonasi
  targetDana?: number
  totalTerkumpul: number
  status: StatusProgDonasi
  createdAt: string
  updatedAt: string
}

export interface Donatur {
  id: string
  nama: string
  jenis: JenisDonaturType
  telepon?: string
  email?: string
  alamat?: string
  npwp?: string
  isAktif: boolean
  createdAt: string
}

export interface TransaksiDonasi {
  id: string
  donaturId: string
  namaDonatur: string
  programId?: string
  tanggal: string
  jumlah: number
  metode: 'TUNAI' | 'TRANSFER'
  bukti?: string
  keterangan?: string
  status: StatusTrxDonasi
  dikonfirmasiOleh?: string
  dikonfirmasiAt?: string
  createdAt: string
}

// ─── KAS KECIL ────────────────────────────────────────────────────────────────
export type StatusKasKecilRecord = 'DRAFT' | 'DISETUJUI' | 'DIBATALKAN'
export type KategoriKasKecil = 'ATK' | 'KONSUMSI' | 'TRANSPORT' | 'KOMUNIKASI' | 'LAINNYA'

export interface PengisianKasKecil {
  id: string
  tanggal: string
  jumlah: number
  keterangan: string
  status: StatusKasKecilRecord
  disetujuiOleh?: string
  createdAt: string
}

export interface PengeluaranKasKecil {
  id: string
  tanggal: string
  jumlah: number
  kategori: KategoriKasKecil
  penerima: string
  bukti?: string
  keterangan: string
  status: 'DRAFT' | 'TERCATAT' | 'DIBATALKAN'
  disetujuiOleh?: string
  createdAt: string
}

// ─── D5 BOARDING ─────────────────────────────────────────────────────────────

export interface Asrama {
  id: string
  nama: string
  gender: 'PUTRA' | 'PUTRI'
  kapasitas: number
  musyrifId: string
  musyrifNama: string
  lokasi: string
  fasilitas?: string
  isAktif: boolean
  createdAt: string
  updatedAt: string
}

export interface Kamar {
  id: string
  asramaId: string
  namaKamar: string
  lantai: number
  kapasitas: number
  jumlahIsi: number
  isAktif: boolean
  createdAt: string
}

export type KondisiBarang = 'BAIK' | 'RUSAK_RINGAN' | 'RUSAK_BERAT'

export interface InventarisKamar {
  id: string
  kamarId: string
  namaBarang: string
  jumlah: number
  kondisi: KondisiBarang
  keterangan?: string
  updatedAt: string
  updatedBy: string
}

export type StatusAlokasi = 'AKTIF' | 'PINDAH' | 'KELUAR'

export interface AlokasiKamar {
  id: string
  santriId: string
  kamarId: string
  asramaId: string
  tanggalMasuk: string
  tanggalKeluar?: string
  status: StatusAlokasi
  keterangan?: string
  createdBy: string
  createdAt: string
  updatedAt: string
}

// ─── D5 BOARDING — IZIN & GATE PASS ──────────────────────────────────────────

export type JenisIzin = 'PULANG' | 'KELUAR_SEBENTAR' | 'SAKIT' | 'KEPERLUAN_LAIN'
export type PengajuIzin = 'SANTRI' | 'ORANG_TUA' | 'MUSYRIF'
export type StatusIzin = 'MENUNGGU' | 'DISETUJUI' | 'DITOLAK' | 'DIBATALKAN' | 'KELUAR' | 'KEMBALI' | 'OVERDUE'

export interface IzinSantri {
  id: string
  santriId: string
  asramaId: string
  jenis: JenisIzin
  pengaju: PengajuIzin
  tujuan: string
  keterangan?: string
  tanggalKeluar: string
  tanggalKembali: string
  aktualKembali?: string
  status: StatusIzin
  disetujuiOleh?: string
  disetujuiAt?: string
  alasanTolak?: string
  createdAt: string
  updatedAt: string
}

export interface QRGatePass {
  id: string
  izinId: string
  santriId: string
  kode: string
  tipe: 'KELUAR' | 'MASUK'
  isUsed: boolean
  usedAt?: string
  createdAt: string
}

export interface ScanLog {
  id: string
  gatePassId: string
  santriId: string
  tipe: 'KELUAR' | 'MASUK'
  waktu: string
  petugas: string
  keterangan?: string
}

// ─── D5 BOARDING — KEDISIPLINAN ───────────────────────────────────────────────

export type KategoriPelanggaran = 'RINGAN' | 'SEDANG' | 'BERAT'
export type StatusSanksi = 'AKTIF' | 'SELESAI' | 'DIBATALKAN'

export interface KategoriPelanggaranConfig {
  id: string
  nama: string
  deskripsi: string
  kategori: KategoriPelanggaran
  poin: number
  isAktif: boolean
}

export interface CatatanPelanggaran {
  id: string
  santriId: string
  asramaId: string
  kategoriId: string
  deskripsi: string
  poin: number
  tanggal: string
  musyrifId: string
  sanksi?: string
  statusSanksi: StatusSanksi
  createdAt: string
}

export interface CatatanReward {
  id: string
  santriId: string
  asramaId: string
  deskripsi: string
  poin: number
  tanggal: string
  musyrifId: string
  createdAt: string
}

export type StatusKegiatan = 'DIJADWALKAN' | 'BERLANGSUNG' | 'SELESAI' | 'DIBATALKAN'
export type TipeKegiatan = 'WAJIB' | 'OPSIONAL' | 'RUTIN'

export interface KegiatanAsrama {
  id: string
  asramaId: string
  nama: string
  deskripsi?: string
  tipe: TipeKegiatan
  tanggal: string
  jamMulai: string
  jamSelesai: string
  tempatPelaksanaan: string
  picId: string
  status: StatusKegiatan
  createdAt: string
}

export interface PresensiKegiatan {
  id: string
  kegiatanId: string
  santriId: string
  status: 'HADIR' | 'TIDAK_HADIR' | 'IZIN'
  keterangan?: string
  createdAt: string
}

// ─── D5 BOARDING — KESEHATAN UKS ─────────────────────────────────────────────

export type StatusKunjunganUKS = 'SEDANG_DITANGANI' | 'DIRUJUK' | 'SUDAH_PULANG'
export type KategoriSakit = 'RINGAN' | 'SEDANG' | 'BERAT'

export interface KunjunganUKS {
  id: string
  santriId: string
  asramaId: string
  tanggal: string
  keluhan: string
  diagnosa?: string
  penanganan: string
  kategori: KategoriSakit
  petugasId: string
  status: StatusKunjunganUKS
  rujukanKe?: string
  createdAt: string
  updatedAt: string
}

export interface StokObat {
  id: string
  namaObat: string
  satuan: string
  stok: number
  stokMinimum: number
  kadaluarsa?: string
  updatedAt: string
  updatedBy: string
}

export interface DataKesehatanSantri {
  id: string
  santriId: string
  golonganDarah?: string
  alergi?: string
  riwayatPenyakit?: string
  catatanKhusus?: string
  updatedAt: string
  updatedBy: string
}

// ─── D5 BOARDING — PAKET KIRIMAN ─────────────────────────────────────────────

export type StatusPaket = 'MENUNGGU_PENGAMBILAN' | 'SUDAH_DIAMBIL' | 'DIKEMBALIKAN'

export interface PaketKiriman {
  id: string
  santriId: string
  asramaId: string
  pengirim: string
  deskripsi: string
  tanggalTiba: string
  tanggalDiambil?: string
  diambilOleh?: string
  status: StatusPaket
  keterangan?: string
  petugasId: string
  createdAt: string
  updatedAt: string
}

// ─── D5 BOARDING — CROSS DOMAIN (Nilai Sikap ke Akademik) ───────────────────

export type StatusSinkronisasi = 'DRAFT' | 'DIKIRIM' | 'DITERIMA'

export interface SinkronisasiNilaiSikap {
  id: string
  asramaId: string
  santriId: string
  semester: string
  tahunAjaran: string
  poinPelanggaran: number
  poinReward: number
  poinNet: number
  nilaiSikap: number        // 0–100 skala linear dari poinNet
  predikat: 'A' | 'B' | 'C' | 'D'
  catatan?: string
  dikirimOleh: string
  status: StatusSinkronisasi
  createdAt: string
  updatedAt: string
}

// ─── D5 BOARDING — LAPORAN DARURAT ───────────────────────────────────────────

export type TingkatDarurat = 'INFO' | 'WASPADA' | 'KRITIS'
export type StatusLaporan = 'OPEN' | 'DITANGANI' | 'SELESAI'

export interface LaporanDarurat {
  id: string
  asramaId: string
  judul: string
  deskripsi: string
  tingkat: TingkatDarurat
  status: StatusLaporan
  pelaporId: string
  penangananOleh?: string
  catatanPenanganan?: string
  createdAt: string
  updatedAt: string
}

// ─── D5 BOARDING — BATCH 6 ────────────────────────────────────────────────────

export type StatusTamu = 'DALAM_KUNJUNGAN' | 'SUDAH_SELESAI'

export interface TamuAsrama {
  id: string
  asramaId: string
  santriId: string
  namaTamu: string
  hubungan: string
  tujuan: string
  tanggalKunjungan: string
  jamMasuk: string
  jamKeluar?: string
  status: StatusTamu
  petugasId: string
  createdAt: string
  updatedAt: string
}

export interface MigrasiTahunAjaran {
  id: string
  dariTahunAjaranId: string
  keTahunAjaranId: string
  opsi: 'COPY' | 'RESET'
  jumlahSantriMigrasi: number
  status: 'PENDING' | 'SELESAI' | 'GAGAL'
  errorMessage?: string
  createdBy: string
  createdAt: string
  selesaiAt?: string
}

export interface KonfigurasiBoarding {
  id: string
  thresholdTeguran: number
  thresholdPanggilOrtu: number
  thresholdSkorsing: number
  maxIzinPerBulan: number
  maxDurasiIzin: number
  alergiUmum: string[]
  updatedAt: string
  updatedBy: string
}

// ─── D6 HR/SDM ───────────────────────────────────────────────────────────────

export type StatusKaryawan = 'AKTIF' | 'NONAKTIF' | 'CUTI_PANJANG' | 'RESIGN'
export type StatusKontrak = 'TETAP' | 'KONTRAK' | 'HONORER' | 'MAGANG'
export type GolonganKaryawan = 'I' | 'II' | 'III' | 'IV'
export type StatusDokumenKaryawan = 'MENUNGGU' | 'TERVERIFIKASI' | 'DITOLAK'

export interface Karyawan {
  id: string
  nip: string
  nama: string
  tempatLahir: string
  tanggalLahir: string
  jenisKelamin: 'L' | 'P'
  alamat: string
  nomorTelpon: string
  email: string
  jabatan: string
  departemen: string
  unitKerja: string
  statusKontrak: StatusKontrak
  statusKaryawan: StatusKaryawan
  golongan: GolonganKaryawan
  tanggalMasuk: string
  gajiPokok: number
  stafId?: string
  createdAt: string
  updatedAt: string
}

export interface RiwayatJabatan {
  id: string
  karyawanId: string
  jabatan: string
  departemen: string
  unitKerja: string
  tanggalMulai: string
  tanggalSelesai?: string
  keterangan?: string
}

export interface DokumenKaryawan {
  id: string
  karyawanId: string
  jenisDokumen: string
  namaFile: string
  status: StatusDokumenKaryawan
  catatan?: string
  uploadedAt: string
  verifiedAt?: string
}

export interface PelatihanKaryawan {
  id: string
  karyawanId: string
  namaPelatihan: string
  penyelenggara: string
  tanggal: string
  durasi: number
  sertifikat?: string
  keterangan?: string
}

export interface AkunKaryawan {
  id: string
  karyawanId: string
  email: string
  isAktif: boolean
}

export interface SessionKaryawan {
  akun: AkunKaryawan
  karyawan: Karyawan
  token: string
}

// ─── D6 HR/SDM — BATCH 2: ABSENSI + CUTI ─────────────────────────────────────

export type StatusAbsensiKaryawan = 'HADIR' | 'TERLAMBAT' | 'TIDAK_HADIR' | 'IZIN' | 'SAKIT' | 'CUTI'
export type StatusPengajuanIzin = 'MENUNGGU' | 'DISETUJUI' | 'DITOLAK'
export type StatusPengajuanCuti = 'MENUNGGU' | 'DISETUJUI' | 'DITOLAK'

export interface AbsensiKaryawan {
  id: string
  karyawanId: string
  tanggal: string
  jamMasuk?: string
  jamKeluar?: string
  status: StatusAbsensiKaryawan
  keterangan?: string
  dicatatOleh: string
  createdAt: string
}

export interface PengajuanIzinKaryawan {
  id: string
  karyawanId: string
  tanggal: string
  alasan: string
  status: StatusPengajuanIzin
  disetujuiOleh?: string
  catatanApproval?: string
  createdAt: string
  updatedAt: string
}

export interface JenisCuti {
  id: string
  nama: string
  deskripsi?: string
  maxHariPerTahun: number
  isAktif: boolean
}

export interface SaldoCuti {
  id: string
  karyawanId: string
  jenisCutiId: string
  tahun: number
  sisaSaldo: number
  terpakai: number
  total: number
}

export interface PengajuanCuti {
  id: string
  karyawanId: string
  jenisCutiId: string
  tanggalMulai: string
  tanggalSelesai: string
  jumlahHari: number
  alasan: string
  status: StatusPengajuanCuti
  disetujuiOleh?: string
  catatanApproval?: string
  createdAt: string
  updatedAt: string
}

// ─── D6 HR/SDM — BATCH 3: PAYROLL ────────────────────────────────────────────

export type TipeKomponenGaji = 'TUNJANGAN' | 'POTONGAN'
export type StatusPayroll = 'DRAFT' | 'DIPROSES' | 'DIBAYAR'

export interface KomponenGaji {
  id: string
  nama: string
  tipe: TipeKomponenGaji
  isAktif: boolean
  deskripsi?: string
}

export interface GajiPokokGolongan {
  id: string
  golongan: GolonganKaryawan
  nominalMinimum: number
  nominalMaksimum: number
}

export interface KomponenGajiKaryawan {
  id: string
  karyawanId: string
  komponenGajiId: string
  nominal: number
  keterangan?: string
}

export interface PayrollPeriode {
  id: string
  bulan: number
  tahun: number
  status: StatusPayroll
  totalGaji: number
  jumlahKaryawan: number
  dibayarOleh?: string
  dibayarAt?: string
  createdAt: string
}

export interface SlipGaji {
  id: string
  payrollPeriodeId: string
  karyawanId: string
  gajiPokok: number
  totalTunjangan: number
  totalPotongan: number
  gajiBersih: number
  komponen: { komponenGajiId: string; nominal: number; tipe: TipeKomponenGaji }[]
  status: 'DRAFT' | 'FINAL'
  createdAt: string
}

// D6 HR/SDM — Batch 4: Resign & Laporan
export type StatusResign = 'DIAJUKAN' | 'DIPROSES' | 'DISETUJUI' | 'DITOLAK'

export interface PengajuanResign {
  id: string
  karyawanId: string
  tanggalPengajuan: string
  tanggalEfektif: string
  alasan: string
  catatan?: string
  status: StatusResign
  diprosesOleh?: string
  catatanHR?: string
  createdAt: string
  updatedAt: string
}

// ─── MANAJEMEN ASET ───────────────────────────────────────────────────────────

export type StatusAset = 'AKTIF' | 'DALAM_PERBAIKAN' | 'TIDAK_LAYAK' | 'DIHAPUSKAN'
export type SumberPerolehanAset = 'PEMBELIAN' | 'HIBAH' | 'WAKAF' | 'PRODUKSI_SENDIRI'
export type MetodePenyusutan = 'GARIS_LURUS' | 'SALDO_MENURUN'

export interface KategoriAset {
  id: string
  nama: string
  kodeKategori: string
  deskripsi?: string
  parentId?: string
  masaManfaatDefault: number // tahun
  metodePenyusutan: MetodePenyusutan
  akunAsetCOA?: string
  akunPenyusutanCOA?: string
  isAktif: boolean
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface Aset {
  id: string
  namaAset: string
  kodeAset: string
  kategoriId: string
  status: StatusAset
  sumberPerolehan: SumberPerolehanAset
  tanggalPerolehan: string
  nilaiPerolehan: number
  masaManfaat: number // tahun
  nilaiSisa: number
  lokasi: string
  penanggungJawab: string
  nomorSeri?: string
  deskripsi?: string
  fotoUrl?: string
  refProcurementPOId?: string
  refBoardingInventarisId?: string
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface MutasiAset {
  id: string
  asetId: string
  lokasiLama: string
  lokasiBaru: string
  penanggungJawabLama: string
  penanggungJawabBaru: string
  alasan: string
  tanggalMutasi: string
  createdBy: string
  createdAt: string
}

// ─── MANAJEMEN ASET — WORK ORDER ─────────────────────────────────────────────

export type StatusWorkOrder = 'DIAJUKAN' | 'DITERIMA' | 'DALAM_PERBAIKAN' | 'SELESAI' | 'DIVERIFIKASI' | 'DIBATALKAN'
export type TipeWorkOrder = 'KOREKTIF' | 'PREVENTIF'
export type PrioritasWorkOrder = 'RENDAH' | 'SEDANG' | 'TINGGI'

export interface WorkOrderAset {
  id: string
  asetId: string
  tipe: TipeWorkOrder
  prioritas: PrioritasWorkOrder
  status: StatusWorkOrder
  judulKerusakan: string
  deskripsiKerusakan: string
  teknisiId?: string
  tanggalMulai?: string
  tanggalSelesai?: string
  catatanTeknisi?: string
  biayaPerbaikan?: number
  refLaporanBoardingId?: string
  createdBy: string
  createdAt: string
  updatedAt: string
}

// ─── BOARDING — LAPORAN KERUSAKAN (dependency asset) ─────────────────────────

export type StatusLaporanKerusakanBoarding = 'MENUNGGU' | 'DALAM_PERBAIKAN' | 'SELESAI' | 'DIBATALKAN'

export interface LaporanKerusakanBoarding {
  id: string
  asramaId: string
  kamarId?: string
  namaBarang: string
  deskripsi: string
  lokasi: string
  status: StatusLaporanKerusakanBoarding
  asetId?: string
  pelaporId: string
  createdAt: string
  updatedAt: string
}

// ─── MANAJEMEN ASET — BOOKING FASILITAS ──────────────────────────────────────

export type StatusBooking = 'MENUNGGU' | 'DISETUJUI' | 'DITOLAK' | 'BERJALAN' | 'SELESAI' | 'DIBATALKAN'

export interface BookingFasilitas {
  id: string
  asetId: string
  pemohonId: string
  keperluan: string
  jumlahPeserta: number
  tanggal: string
  jamMulai: string
  jamSelesai: string
  status: StatusBooking
  alasanTolak?: string
  catatanAdmin?: string
  createdBy: string
  createdAt: string
  updatedAt: string
}

// ─── MANAJEMEN ASET — PENYUSUTAN ─────────────────────────────────────────────

export interface PenyusutanAset {
  id: string
  asetId: string
  periode: string // format: 'YYYY-MM'
  nilaiPenyusutan: number
  akumulasiPenyusutan: number
  nilaiBuku: number
  status: 'DIHITUNG' | 'DIPOSTING'
  createdAt: string
}

// ─── KDS — Kitchen Display System ────────────────────────────────────────────

export type StatusOrderKDS = 'PENDING' | 'COOKING' | 'READY' | 'COMPLETED' | 'CANCELED'
export type StatusItemKDS = 'PENDING' | 'COOKING' | 'READY' | 'COMPLETED' | 'CANCELED'
export type TipeOrderKDS = 'DINE_IN' | 'TAKE_AWAY'
export type StatusStasiunKDS = 'AKTIF' | 'OFFLINE' | 'TUTUP'

export interface StasiunDapur {
  id: string
  outletId: string
  nama: string
  kodeStasiun: string
  tipeStasiun: 'PRODUKSI' | 'PACKING' | 'BAR'
  isAktif: boolean
  status: StatusStasiunKDS
  createdAt: string
  updatedAt: string
}

export interface KonfigurasiKDS {
  id: string
  outletId: string
  stasiunDapurId?: string
  displayLayout: {
    ukuranFont: 'KECIL' | 'SEDANG' | 'BESAR'
    urutan: 'WAKTU_MASUK' | 'PRIORITAS'
    warnaStatus: Record<StatusOrderKDS, string>
  }
  notifikasiSuara: boolean
  isAktif: boolean
  createdAt: string
  updatedAt: string
}

export interface OrderKDS {
  id: string
  idOrderPOS?: string
  outletId: string
  stasiunDapurId: string
  tipeOrder: TipeOrderKDS
  nomorAntrian?: number
  waktuMasuk: string
  waktuSelesai?: string
  status: StatusOrderKDS
  pendingSync: boolean
  catatanKasir?: string
  dibatalkanOleh?: string
  alasanBatal?: string
  createdAt: string
  updatedAt: string
}

export interface ItemOrderKDS {
  id: string
  orderKDSId: string
  produkId: string
  namaProduk: string
  jumlah: number
  catatan?: string
  modifiers?: string[]  // G04 — modifier terpilih (tampil di tampilan koki)
  status: StatusItemKDS
  waktuMulai?: string
  waktuSelesai?: string
  createdAt: string
  updatedAt: string
}

export interface LogAktivitasKDS {
  id: string
  waktu: string
  aktorId: string
  aksi: 'ORDER_MASUK' | 'START_COOK' | 'FINISH_COOK' | 'COMPLETE_ORDER' | 'CANCEL_ORDER'
      | 'ADD_ITEM' | 'SETUP_KDS' | 'RESET_CONFIG' | 'NONAKTIF_KDS'
  orderKDSId?: string
  itemOrderKDSId?: string
  stasiunId?: string
  keterangan?: string
  dataLama?: string
  dataBaru?: string
}

// ─── G04 — ITEM MODIFIER (POS + KDS) ─────────────────────────────────────────
export type TipeModifier = 'PILIHAN_SATU' | 'PILIHAN_BANYAK' | 'TEKS_BEBAS'

export interface ModifierProduk {
  id: string
  produkId: string        // FK ke Produk — modifier mana yang berlaku untuk produk ini
  nama: string            // e.g. 'Level Pedas', 'Topping Tambahan', 'Catatan Khusus'
  tipe: TipeModifier
  pilihan: string[]       // untuk PILIHAN_SATU/BANYAK — list opsi; kosong jika TEKS_BEBAS
  isWajib: boolean
  aktif: boolean
  createdAt: string
}

// ─── G07 — SUPPLIER RATING ────────────────────────────────────────────────────
export interface RatingSupplier {
  id: string
  supplierId: string
  poId: string            // FK ke PurchaseOrder — satu rating per PO selesai
  penilaiId: string
  penilaiNama: string
  tanggal: string
  skorKetepatan: number   // 1–5 — ketepatan waktu kirim
  skorKualitas: number    // 1–5 — kualitas barang
  skorHarga: number       // 1–5 — kesesuaian harga
  rataRata: number        // computed: (ketepatan+kualitas+harga) / 3
  catatan?: string
  createdAt: string
}

// ─── G01 — TEMPLATE ORDER FAVORIT (POS) ──────────────────────────────────────
export interface TemplateOrderFavorit {
  id: string
  outletId: string
  nama: string            // e.g. 'Set Sarapan A', 'Combo Siang'
  items: { produkId: string; nama: string; harga: number; qty: number }[]
  totalNominal: number
  dibuatOleh: string
  aktif: boolean
  createdAt: string
}

// ─── CMS ─────────────────────────────────────────────────────────────────────

export type StatusKontenCMS = 'draft' | 'waiting_approval' | 'scheduled' | 'published' | 'archived' | 'deleted'
export type StatusPengumumanCMS = 'draft' | 'waiting_approval' | 'scheduled' | 'published' | 'expired' | 'archived'
export type TipeMenuNavigasi = 'halaman_statis' | 'url_eksternal' | 'url_custom'
export type TipeMedia = 'gambar' | 'dokumen'

export interface KategoriKonten {
  id: string
  nama: string
  slug: string
  deskripsi?: string
  isAktif: boolean
  created_at: string
}

export interface TagKonten {
  id: string
  nama: string
  slug: string
  created_at: string
}

export interface MediaLibrary {
  id: string
  nama_file: string
  url: string
  tipe: TipeMedia
  ukuran_kb: number
  dimensi?: string
  uploaded_by: string
  uploaded_at: string
  deleted_at?: string
  used_by: string[]
}

export interface Artikel {
  id: string
  judul: string
  slug: string
  konten: string
  excerpt?: string
  kategori_id: string
  tag_ids: string[]
  gambar_sampul?: string
  penulis_id: string
  status: StatusKontenCMS
  is_featured: boolean
  views: number
  meta_title?: string
  meta_desc?: string
  og_image_url?: string
  catatan_approval?: string
  scheduled_time?: string
  published_at?: string
  archived_at?: string
  deleted_at?: string
  created_at: string
  updated_at: string
}

export interface PengumumanCMS {
  id: string
  judul: string
  konten: string
  target_audiens: 'umum' | 'santri' | 'orang_tua'
  lampiran_url?: string
  lampiran_nama?: string
  tanggal_berlaku?: string
  status: StatusPengumumanCMS
  catatan_approval?: string
  scheduled_time?: string
  published_at?: string
  created_by: string
  created_at: string
  updated_at: string
}

export interface MenuNavigasi {
  id: string
  label: string
  tipe: TipeMenuNavigasi
  url?: string
  page_id?: string
  parent_id?: string
  urutan: number
  created_at: string
}

export interface KeunggulanPesantren {
  id: string
  judul: string
  deskripsi: string
  icon_name: string
  urutan: number
  aktif: boolean
}

export interface StatistikPesantren {
  id: string
  label: string
  nilai: string
  icon_name: string
  urutan: number
  aktif: boolean
}

export interface TestimoniPesantren {
  id: string
  nama: string
  peran: string
  kutipan: string
  foto_url?: string
  urutan: number
  aktif: boolean
}

export interface RekeningBank {
  bank: string
  noRekening: string
  atasNama: string
  isUtama?: boolean
}

export interface SiteConfig {
  id: string
  nama_pesantren: string
  logo_url?: string
  alamat: string
  telp: string
  email: string
  facebook_url?: string
  instagram_url?: string
  youtube_url?: string
  copyright_text: string
  show_views_counter: boolean
  updated_at: string
  rekeningBank?: RekeningBank[]
}

// ─── CMS BATCH 2 ─────────────────────────────────────────────────────────────

export type StatusAlbum = 'aktif' | 'nonaktif' | 'arsip'
export type StatusBanner = 'draft' | 'scheduled' | 'active' | 'inactive' | 'archived'
export type StatusHalaman = 'draft' | 'published' | 'archived'
export type TipeBanner = 'pendaftaran' | 'umum' | 'event'
export type TemplateHalaman = 'default' | 'full-width' | 'landing'

export interface Album {
  id: string
  nama: string
  deskripsi?: string
  cover_photo_id?: string
  status: StatusAlbum
  created_by: string
  created_at: string
  updated_at: string
}

export interface FotoGaleri {
  id: string
  album_id: string
  url: string
  nama_file: string
  urutan: number
  deleted_at?: string
  uploaded_at: string
}

export interface Banner {
  id: string
  judul?: string
  gambar_url: string
  teks?: string
  label_tombol?: string
  link_tujuan?: string
  tipe?: TipeBanner
  tanggal_mulai?: string
  tanggal_selesai?: string
  status: StatusBanner
  created_by: string
  created_at: string
  updated_at: string
}

export interface HalamanStatis {
  id: string
  judul: string
  slug: string
  konten: string
  template: TemplateHalaman
  parent_id?: string
  meta_title?: string
  meta_desc?: string
  status: StatusHalaman
  published_at?: string
  created_by: string
  created_at: string
  updated_at: string
}

export interface Redirect {
  id: string
  from_url: string
  to_url: string
  tipe: '301' | '302'
  created_at: string
}

export interface RevisiHalaman {
  id: string
  halaman_id: string
  konten: string
  created_by: string
  created_at: string
  catatan?: string
}

export type AksiLogCMS = 'PUBLISH' | 'UNPUBLISH' | 'APPROVE' | 'REJECT' | 'SUBMIT' | 'EDIT' | 'DELETE' | 'ARCHIVE' | 'SCHEDULE' | 'UPLOAD'
export type TipeKontenLogCMS = 'artikel' | 'pengumuman' | 'galeri' | 'banner' | 'halaman' | 'media' | 'navigasi'

export interface LogAktivitasCMS {
  id: string
  tipe_konten: TipeKontenLogCMS
  konten_id: string
  judul_konten: string
  aksi: AksiLogCMS
  dilakukan_oleh: string
  catatan?: string
  created_at: string
}
