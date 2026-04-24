/**
 * MOCK DATABASE — Pesantren OS
 *
 * Satu sumber data untuk semua domain.
 * Foreign key konsisten antar tabel.
 * Nanti swap ini dengan Supabase calls — logic store tidak perlu berubah.
 */

import type {
  UserStaf, AkunCalonSantri,
  Lembaga, Jalur, KonfigurasiGelombang,
  CalonSantri, Pendaftaran, DokumenPendaftaran, HasilUjian, Kelulusan,
  KomponenUjian, AssignPenguji,
  MasterSantri,
  Tagihan, Pembayaran, WalletSantri, TransaksiWallet, MutasiWallet,
  Outlet, Produk, TransaksiPOS, TransaksiKonsinyasi,
  AuditLog,
  KategoriPengeluaran, Pengeluaran, JurnalAkuntansi,
  ProgramWakaf, DonasiWakaf, AnggaranBulanan,
  JenisTagihan, ChartOfAccount, PeriodeAkuntansi, Beasiswa,
  LimitWallet, JurnalManual, AuditTrailKeuangan,
  AnggaranTahunan, MutasiBank, RekonException,
  MutasiStok, MitraKonsinyasi, PembayaranKomisi,
  PenerimaanKonsinyasi, RekonsKomisiHarian,
  TemplateProduksiHarian, LogEksekusiTemplate,
  HoldTransaksi, Promo, WasteLog, ProdukBundling,
  ShiftKasir, Pelanggan,
  SlotJadwal, AbsensiRecord, KoreksiAbsensi,
  BahanBaku, MutasiBahanBaku, ResepProduksi,
  BatchProduksi, OrderMTO, WasteLogProduksi,
  NilaiSantri, RemedialRecord,
  JurnalKelas, CatatanAnekdot, StatusRaporRecord,
  BankSoal, Ujian, SetoranHafalan, Ekskul, NilaiEkskul,
  RekorKenaikanKelas, JobEkspor,
  Supplier, PurchaseRequest, PurchaseRequestItem, PurchaseOrder, PurchaseOrderItem,
  PenerimaanBarang, PenerimaanBarangItem, ReturSupplier, ReturSupplierItem,
  HutangDagang, PembayaranSupplier, PembayaranSupplierDetail,
  MetodePembayaranPGConfig, TransaksiPG, ReconciliationLog,
  WaitingList, PPSBAuditLog, SupportTicket, TicketPercakapan,
  TaskAssignment, TaskSubtask, PengajuanPembatalan, LogEkspor,
  AkunOrtu, PengajuanBeasiswa,
  AkunSantri, ProgramBeasiswa, PengajuanBeasiswaFinance, PenerimaanBeasiswaFinance,
  PiutangNonSantri, PembayaranPiutang, AturanDenda, DendaTagihan, AturanNotifikasiWallet,
  JadwalLaporan, LogPengirimanLaporan,
  AnggaranOperasional, PosAnggaranOps,
  ProgramDonasi, Donatur, TransaksiDonasi,
  PengisianKasKecil, PengeluaranKasKecil,
  Asrama, Kamar, InventarisKamar, AlokasiKamar,
  IzinSantri, QRGatePass, ScanLog,
  KategoriPelanggaranConfig, CatatanPelanggaran, CatatanReward,
  KegiatanAsrama, PresensiKegiatan,
  KunjunganUKS, StokObat, DataKesehatanSantri,
  PaketKiriman,
  SinkronisasiNilaiSikap, LaporanDarurat,
  TamuAsrama, MigrasiTahunAjaran, KonfigurasiBoarding,
  Karyawan, RiwayatJabatan, DokumenKaryawan, PelatihanKaryawan, AkunKaryawan,
  AbsensiKaryawan, PengajuanIzinKaryawan, JenisCuti, SaldoCuti, PengajuanCuti,
  KomponenGaji, GajiPokokGolongan, KomponenGajiKaryawan, PayrollPeriode, SlipGaji,
  PengajuanResign,
  KategoriAset, Aset, MutasiAset, WorkOrderAset, LaporanKerusakanBoarding,
  BookingFasilitas, PenyusutanAset,
  StasiunDapur, KonfigurasiKDS, OrderKDS, ItemOrderKDS, LogAktivitasKDS,
  RiwayatKelas,
  ModifierProduk, RatingSupplier, TemplateOrderFavorit,
  KategoriKonten, TagKonten, MediaLibrary, Artikel, PengumumanCMS, MenuNavigasi, SiteConfig,
  Album, FotoGaleri, Banner, HalamanStatis, Redirect, RevisiHalaman, LogAktivitasCMS,
} from '../types'

// ─── STAF ─────────────────────────────────────────────────────────────────────

export const staf: UserStaf[] = [
  {
    id: 'staf-001',
    nama: 'Ahmad Fauzi',
    email: 'admin@madinatunnajah.ac.id',
    role: ['SUPER_ADMIN'],
    lembaga_ids: ['MI', 'MTs', 'MA', 'SMK'],
    aktif: true,
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'staf-002',
    nama: 'Ustazah Siti Rahmah',
    email: 'ppsb@madinatunnajah.ac.id',
    role: ['KOORDINATOR_PPSB'],
    lembaga_ids: ['MI', 'MTs', 'MA'],
    aktif: true,
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'staf-003',
    nama: 'Budi Santoso',
    email: 'bendahara@madinatunnajah.ac.id',
    role: ['BENDAHARA', 'TELLER'],
    lembaga_ids: ['MI', 'MTs', 'MA', 'SMK'],
    aktif: true,
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'staf-004',
    nama: 'Dewi Kusuma',
    email: 'validasi@madinatunnajah.ac.id',
    role: ['TIM_VALIDASI'],
    lembaga_ids: ['MTs', 'MA'],
    aktif: true,
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'staf-005',
    nama: 'Ustaz Mansur',
    email: 'penguji@madinatunnajah.ac.id',
    role: ['PENGUJI'],
    lembaga_ids: ['MTs'],
    aktif: true,
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'staf-006',
    nama: 'Pak Kiai Abdurrahman',
    email: 'pimpinan@madinatunnajah.ac.id',
    role: ['PIMPINAN'],
    lembaga_ids: ['MI', 'MTs', 'MA', 'SMK'],
    aktif: true,
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'staf-007',
    nama: 'Rina Agustina',
    email: 'kasir@madinatunnajah.ac.id',
    role: ['KASIR_POS'],
    lembaga_ids: ['MI', 'MTs', 'MA', 'SMK'],
    aktif: true,
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'staf-008',
    nama: 'Ustaz Rasyid',
    email: 'penguji.akademik@madinatunnajah.ac.id',
    role: ['PENGUJI'],
    lembaga_ids: ['MTs', 'MA'],
    aktif: true,
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'staf-009',
    nama: 'Ustaz Hambali',
    email: 'penguji.wawancara@madinatunnajah.ac.id',
    role: ['PENGUJI'],
    lembaga_ids: ['MTs', 'MA'],
    aktif: true,
    created_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'staf-010',
    nama: 'Ustaz Hendra Gunawan',
    email: 'hendra.gunawan@madinatunnajah.ac.id',
    role: ['GURU', 'WALI_KELAS'],
    lembaga_ids: ['MTs'],
    aktif: true,
    created_at: '2025-07-14T00:00:00Z',
  },
  {
    id: 'staf-011',
    nama: 'Ustazah Nisa Fauziah',
    email: 'nisa.fauziah@madinatunnajah.ac.id',
    role: ['GURU'],
    lembaga_ids: ['MTs', 'MA'],
    aktif: true,
    created_at: '2025-07-14T00:00:00Z',
  },
  {
    id: 'staf-012',
    nama: 'Ustaz Ridwan Hakim',
    email: 'ridwan.hakim@madinatunnajah.ac.id',
    role: ['GURU', 'GURU_TAHFIDZ'],
    lembaga_ids: ['MTs', 'MA'],
    aktif: true,
    created_at: '2025-07-14T00:00:00Z',
  },
  {
    id: 'staf-013',
    nama: 'Ustaz Fajar Ramadhan',
    email: 'musyrif.putra@madinatunnajah.ac.id',
    role: ['MUSYRIF'],
    lembaga_ids: ['MTs', 'MA'],
    aktif: true,
    created_at: '2025-07-01T00:00:00Z',
  },
  {
    id: 'staf-014',
    nama: 'Ustazah Halimah Sadiyah',
    email: 'musyrif.putri@madinatunnajah.ac.id',
    role: ['MUSYRIF'],
    lembaga_ids: ['MTs', 'MA'],
    aktif: true,
    created_at: '2025-07-01T00:00:00Z',
  },
  {
    id: 'staf-015',
    nama: 'Ustaz Zainul Abidin',
    email: 'kepala.asrama@madinatunnajah.ac.id',
    role: ['KEPALA_ASRAMA'],
    lembaga_ids: ['MI', 'MTs', 'MA', 'SMK'],
    aktif: true,
    created_at: '2025-07-01T00:00:00Z',
  },
  {
    id: 'staf-016',
    nama: 'Pak Slamet Riyadi',
    email: 'satpam@madinatunnajah.ac.id',
    role: ['SATPAM'],
    lembaga_ids: ['MI', 'MTs', 'MA', 'SMK'],
    aktif: true,
    created_at: '2025-07-01T00:00:00Z',
  },
  {
    id: 'staf-017',
    nama: 'Bu Nurul Hidayati',
    email: 'uks@madinatunnajah.ac.id',
    role: ['PETUGAS_UKS'],
    lembaga_ids: ['MI', 'MTs', 'MA', 'SMK'],
    aktif: true,
    created_at: '2025-07-01T00:00:00Z',
  },
  {
    id: 'staf-018',
    nama: 'Pak Heru Prasetyo',
    email: 'produksi@madinatunnajah.ac.id',
    role: ['MANAJER_PRODUKSI'],
    lembaga_ids: ['MI', 'MTs', 'MA', 'SMK'],
    aktif: true,
    created_at: '2025-07-01T00:00:00Z',
  },
  {
    id: 'staf-019',
    nama: 'Pak Wahyu Santoso',
    email: 'unit.usaha@madinatunnajah.ac.id',
    role: ['KEPALA_UNIT_USAHA'],
    lembaga_ids: ['MI', 'MTs', 'MA', 'SMK'],
    aktif: true,
    created_at: '2025-07-01T00:00:00Z',
  },
  {
    id: 'staf-020',
    nama: 'Bu Dina Pertiwi',
    email: 'hr@madinatunnajah.ac.id',
    role: ['ADMIN_HR'],
    lembaga_ids: ['MI', 'MTs', 'MA', 'SMK'],
    aktif: true,
    created_at: '2025-07-01T00:00:00Z',
  },
  {
    id: 'staf-021',
    nama: 'Bu Rini Wulandari',
    email: 'keuangan@madinatunnajah.ac.id',
    role: ['ADMIN_KEUANGAN'],
    lembaga_ids: ['MI', 'MTs', 'MA', 'SMK'],
    aktif: true,
    created_at: '2025-07-01T00:00:00Z',
  },
]

// ─── AKUN CALON SANTRI ────────────────────────────────────────────────────────

export const akunCalonSantri: AkunCalonSantri[] = [
  {
    id: 'akun-cs-001',
    email: 'ortu.ali@gmail.com',
    nama_lengkap: 'Muhamad Ali Akbar',
    no_hp: '08123456789',
    email_verified: true,
    created_at: '2026-01-10T08:00:00Z',
  },
  {
    id: 'akun-cs-002',
    email: 'ortu.sari@gmail.com',
    nama_lengkap: 'Sari Dewi Rahayu',
    no_hp: '08234567890',
    email_verified: true,
    created_at: '2026-01-12T09:00:00Z',
  },
  {
    id: 'akun-cs-003',
    email: 'ortu.budi@gmail.com',
    nama_lengkap: 'Budi Hasan Prasetyo',
    no_hp: '08345678901',
    email_verified: false,
    created_at: '2026-02-01T10:00:00Z',
  },
  { id: 'akun-cs-004', email: 'rizky.pratama@gmail.com',    nama_lengkap: 'Muhammad Rizky Pratama',   no_hp: '08111234001', email_verified: true,  created_at: '2026-01-08T08:00:00Z' },
  { id: 'akun-cs-005', email: 'zaki.maulana@yahoo.com',     nama_lengkap: 'Ahmad Zaki Maulana',       no_hp: '08111234002', email_verified: true,  created_at: '2026-01-09T09:00:00Z' },
  { id: 'akun-cs-006', email: 'wahyu.eko@gmail.com',        nama_lengkap: 'Wahyu Eko Santoso',        no_hp: '08111234003', email_verified: true,  created_at: '2026-01-10T10:00:00Z' },
  { id: 'akun-cs-007', email: 'ortu.fatimah@gmail.com',     nama_lengkap: 'Siti Fatimah Wulandari',   no_hp: '08111234004', email_verified: true,  created_at: '2026-01-12T08:00:00Z' },
  { id: 'akun-cs-008', email: 'aisyah.rahma@gmail.com',     nama_lengkap: 'Aisyah Nur Rahmawati',     no_hp: '08111234005', email_verified: true,  created_at: '2026-01-13T09:30:00Z' },
  { id: 'akun-cs-009', email: 'hasan.dwi@yahoo.com',        nama_lengkap: 'Hasan Dwi Putranto',       no_hp: '08111234006', email_verified: true,  created_at: '2026-01-15T07:00:00Z' },
  { id: 'akun-cs-010', email: 'reza.farhan@gmail.com',      nama_lengkap: 'Reza Farhan Hakim',        no_hp: '08111234007', email_verified: true,  created_at: '2026-01-16T11:00:00Z' },
  { id: 'akun-cs-011', email: 'ortu.nayla@gmail.com',       nama_lengkap: 'Nayla Putri Handayani',    no_hp: '08111234008', email_verified: true,  created_at: '2026-01-18T10:00:00Z' },
  { id: 'akun-cs-012', email: 'ilham.budi@gmail.com',       nama_lengkap: 'Ilham Budi Setiawan',      no_hp: '08111234009', email_verified: true,  created_at: '2026-02-28T14:00:00Z' },
  { id: 'akun-cs-013', email: 'ortu.zahra@yahoo.com',       nama_lengkap: 'Zahra Khadijah Putri',     no_hp: '08111234010', email_verified: true,  created_at: '2026-03-01T09:00:00Z' },
  { id: 'akun-cs-014', email: 'umar.tri@gmail.com',         nama_lengkap: 'Umar Tri Wibowo',          no_hp: '08111234011', email_verified: true,  created_at: '2026-03-01T11:00:00Z' },
  { id: 'akun-cs-015', email: 'agus.slamet@yahoo.com',      nama_lengkap: 'Agus Slamet Riyadi',       no_hp: '08111234012', email_verified: true,  created_at: '2026-03-02T08:00:00Z' },
  { id: 'akun-cs-016', email: 'nadia.salma@gmail.com',      nama_lengkap: 'Nadia Salma Azzahra',      no_hp: '08111234013', email_verified: true,  created_at: '2026-03-02T13:00:00Z' },
  { id: 'akun-cs-017', email: 'ortu.maryam@gmail.com',      nama_lengkap: 'Maryam Husna Rahayu',      no_hp: '08111234014', email_verified: true,  created_at: '2026-03-03T08:30:00Z' },
  { id: 'akun-cs-018', email: 'farhan.hafiz@gmail.com',     nama_lengkap: 'Farhan Hafiz Ramadhan',    no_hp: '08111234015', email_verified: true,  created_at: '2026-03-03T10:00:00Z' },
  { id: 'akun-cs-019', email: 'tri.wahyu@yahoo.com',        nama_lengkap: 'Tri Wahyu Nugroho',        no_hp: '08111234016', email_verified: false, created_at: '2026-03-04T09:00:00Z' },
  { id: 'akun-cs-020', email: 'dinda.safira@gmail.com',     nama_lengkap: 'Dinda Safira Maharani',    no_hp: '08111234017', email_verified: true,  created_at: '2026-03-04T14:00:00Z' },
  { id: 'akun-cs-021', email: 'husain.firdaus@gmail.com',   nama_lengkap: 'Husain Ahmad Firdaus',     no_hp: '08111234018', email_verified: true,  created_at: '2026-03-05T08:00:00Z' },
  { id: 'akun-cs-022', email: 'rizky.dwi@yahoo.com',        nama_lengkap: 'Rizky Dwi Kurniawan',      no_hp: '08111234019', email_verified: true,  created_at: '2026-03-06T09:00:00Z' },
  { id: 'akun-cs-023', email: 'sri.mulyani@gmail.com',      nama_lengkap: 'Sri Mulyani Rahayu',       no_hp: '08111234020', email_verified: true,  created_at: '2026-03-07T10:00:00Z' },
]

// ─── KONFIGURASI PPSB ─────────────────────────────────────────────────────────

export const lembaga: Lembaga[] = [
  { id: 'MI',  nama: 'Madrasah Ibtidaiyah',     singkatan: 'MI',  aktif: true },
  { id: 'MTs', nama: 'Madrasah Tsanawiyah',      singkatan: 'MTs', aktif: true },
  { id: 'MA',  nama: 'Madrasah Aliyah',          singkatan: 'MA',  aktif: true },
  { id: 'SMK', nama: 'Sekolah Menengah Kejuruan', singkatan: 'SMK', aktif: false },
]

export const gelombang: KonfigurasiGelombang[] = [
  {
    id: 'gel-001',
    nama: 'Gelombang 1',
    tahun_ajaran: '2026/2027',
    tanggal_buka: '2026-01-01',
    tanggal_tutup: '2026-02-28',
    status: 'TUTUP',
  },
  {
    id: 'gel-002',
    nama: 'Gelombang 2',
    tahun_ajaran: '2026/2027',
    tanggal_buka: '2026-03-01',
    tanggal_tutup: '2026-04-30',
    status: 'BUKA',
  },
]

export const komponenUjian: KomponenUjian[] = [
  { id: 'komp-quran-g1',      gelombangId: 'gel-001', nama: 'Baca Quran',  bobot: 40 },
  { id: 'komp-akademik-g1',   gelombangId: 'gel-001', nama: 'Akademik',    bobot: 40 },
  { id: 'komp-wawancara-g1',  gelombangId: 'gel-001', nama: 'Wawancara',   bobot: 20 },
  { id: 'komp-quran-g2',      gelombangId: 'gel-002', nama: 'Baca Quran',  bobot: 40 },
  { id: 'komp-akademik-g2',   gelombangId: 'gel-002', nama: 'Akademik',    bobot: 40 },
  { id: 'komp-wawancara-g2',  gelombangId: 'gel-002', nama: 'Wawancara',   bobot: 20 },
]

export const assignPenguji: AssignPenguji[] = [
  { id: 'assign-001', pengujId: 'staf-005', komponenId: 'komp-quran-g1' },
  { id: 'assign-002', pengujId: 'staf-005', komponenId: 'komp-quran-g2' },
  { id: 'assign-003', pengujId: 'staf-008', komponenId: 'komp-akademik-g1' },
  { id: 'assign-004', pengujId: 'staf-008', komponenId: 'komp-akademik-g2' },
  { id: 'assign-005', pengujId: 'staf-009', komponenId: 'komp-wawancara-g1' },
  { id: 'assign-006', pengujId: 'staf-009', komponenId: 'komp-wawancara-g2' },
]

export const jalur: Jalur[] = [
  { id: 'j-001', jalur_id: 'REGULER',  lembaga_id: 'MTs', nama: 'Reguler',  kuota: 120, biaya_formulir: 150000, biaya_uang_pangkal: 3500000, aktif: true },
  { id: 'j-002', jalur_id: 'BEASISWA', lembaga_id: 'MTs', nama: 'Beasiswa', kuota: 20,  biaya_formulir: 0,      biaya_uang_pangkal: 0,       aktif: true },
  { id: 'j-003', jalur_id: 'PRESTASI', lembaga_id: 'MTs', nama: 'Prestasi', kuota: 30,  biaya_formulir: 100000, biaya_uang_pangkal: 2500000, aktif: true },
  { id: 'j-004', jalur_id: 'REGULER',  lembaga_id: 'MA',  nama: 'Reguler',  kuota: 80,  biaya_formulir: 150000, biaya_uang_pangkal: 4000000, aktif: true },
  { id: 'j-005', jalur_id: 'BEASISWA', lembaga_id: 'MA',  nama: 'Beasiswa', kuota: 15,  biaya_formulir: 0,      biaya_uang_pangkal: 0,       aktif: true },
]

// ─── CALON SANTRI & PENDAFTARAN ───────────────────────────────────────────────

export const calonSantri: CalonSantri[] = [
  {
    id: 'cs-001',
    akun_id: 'akun-cs-001',
    nama_lengkap: 'Muhamad Ali Akbar',
    nik: '3201010101100001',
    tempat_lahir: 'Jakarta',
    tanggal_lahir: '2011-01-01',
    jenis_kelamin: 'L',
    asal_sekolah: 'SDN 01 Ciawi',
    kelas_asal: 'Kelas 6 SD',
    nama_ayah: 'Ahmad Hasan',
    nama_ibu: 'Siti Aminah',
    no_hp_ortu: '08123456789',
    email_ortu: 'ortu.ali@gmail.com',
    alamat: 'Jl. Raya Ciawi No. 5, Bogor',
    lembaga_id: 'MTs',
    jalur_id: 'j-001',
    gelombang_id: 'gel-001',
  },
  {
    id: 'cs-002',
    akun_id: 'akun-cs-002',
    nama_lengkap: 'Sari Dewi Rahayu',
    nik: '3201010202100002',
    tempat_lahir: 'Bogor',
    tanggal_lahir: '2011-02-02',
    jenis_kelamin: 'P',
    asal_sekolah: 'MI Nurul Huda',
    kelas_asal: 'Kelas 6 MI',
    nama_ayah: 'Dedi Rahayu',
    nama_ibu: 'Yuli Andayani',
    no_hp_ortu: '08234567890',
    email_ortu: 'ortu.sari@gmail.com',
    alamat: 'Jl. Merdeka No. 12, Depok',
    lembaga_id: 'MTs',
    jalur_id: 'j-002',
    gelombang_id: 'gel-001',
  },
  {
    id: 'cs-003',
    akun_id: 'akun-cs-003',
    nama_lengkap: 'Budi Hasan Prasetyo',
    nik: '3201010303100003',
    tempat_lahir: 'Bekasi',
    tanggal_lahir: '2012-03-03',
    jenis_kelamin: 'L',
    asal_sekolah: 'SDN 05 Bekasi',
    kelas_asal: 'Kelas 6 SD',
    nama_ayah: 'Hasan Prasetyo',
    nama_ibu: 'Wati Susanti',
    no_hp_ortu: '08345678901',
    email_ortu: 'ortu.budi@gmail.com',
    alamat: 'Jl. Pahlawan No. 8, Bekasi',
    lembaga_id: 'MTs',
    jalur_id: 'j-001',
    gelombang_id: 'gel-002',
  },
  // gel-001 — sudah dalam proses lanjut
  { id: 'cs-004', akun_id: 'akun-cs-004', nama_lengkap: 'Muhammad Rizky Pratama',  nik: '3171010801120004', tempat_lahir: 'Jakarta',  tanggal_lahir: '2012-08-01', jenis_kelamin: 'L', asal_sekolah: 'SDIT Al-Ikhlas Ciputat',    kelas_asal: 'Kelas 6 SD', nama_ayah: 'Eko Pratama',       nama_ibu: 'Dewi Lestari',      no_hp_ortu: '08111234001', email_ortu: 'rizky.pratama@gmail.com',    alamat: 'Jl. Ciputat Raya No. 21, Tangerang Selatan', lembaga_id: 'MTs', jalur_id: 'j-003', gelombang_id: 'gel-001' },
  { id: 'cs-005', akun_id: 'akun-cs-005', nama_lengkap: 'Ahmad Zaki Maulana',      nik: '3276020901120005', tempat_lahir: 'Depok',    tanggal_lahir: '2012-09-02', jenis_kelamin: 'L', asal_sekolah: 'MI Nurul Iman Depok',       kelas_asal: 'Kelas 6 MI',  nama_ayah: 'Zaenal Maulana',    nama_ibu: 'Yuni Astuti',       no_hp_ortu: '08111234002', email_ortu: 'zaki.maulana@yahoo.com',     alamat: 'Jl. Margonda Raya No. 45, Depok',            lembaga_id: 'MTs', jalur_id: 'j-001', gelombang_id: 'gel-001' },
  { id: 'cs-006', akun_id: 'akun-cs-006', nama_lengkap: 'Wahyu Eko Santoso',       nik: '3603031001090006', tempat_lahir: 'Tangerang', tanggal_lahir: '2009-10-03', jenis_kelamin: 'L', asal_sekolah: 'SMPN 3 Tangerang',         kelas_asal: 'Kelas 9 SMP', nama_ayah: 'Eko Santoso',       nama_ibu: 'Sri Wahyuni',       no_hp_ortu: '08111234003', email_ortu: 'wahyu.eko@gmail.com',        alamat: 'Jl. Daan Mogot No. 88, Tangerang',           lembaga_id: 'MA',  jalur_id: 'j-004', gelombang_id: 'gel-001' },
  { id: 'cs-007', akun_id: 'akun-cs-007', nama_lengkap: 'Siti Fatimah Wulandari',  nik: '3201041201120007', tempat_lahir: 'Bogor',    tanggal_lahir: '2012-12-04', jenis_kelamin: 'P', asal_sekolah: 'MIN 1 Kabupaten Bogor',     kelas_asal: 'Kelas 6 MI',  nama_ayah: 'Agus Wulansari',    nama_ibu: 'Rina Fatimah',      no_hp_ortu: '08111234004', email_ortu: 'ortu.fatimah@gmail.com',     alamat: 'Jl. Sholeh Iskandar No. 7, Bogor',           lembaga_id: 'MTs', jalur_id: 'j-002', gelombang_id: 'gel-001' },
  { id: 'cs-008', akun_id: 'akun-cs-008', nama_lengkap: 'Aisyah Nur Rahmawati',    nik: '3275050301090008', tempat_lahir: 'Bekasi',   tanggal_lahir: '2009-03-05', jenis_kelamin: 'P', asal_sekolah: 'MTs Nurul Falah Bekasi',    kelas_asal: 'Kelas 9 MTs', nama_ayah: 'Heri Rahmawan',     nama_ibu: 'Siti Aisyah',       no_hp_ortu: '08111234005', email_ortu: 'aisyah.rahma@gmail.com',     alamat: 'Jl. Rawa Lumbu No. 14, Bekasi',              lembaga_id: 'MA',  jalur_id: 'j-005', gelombang_id: 'gel-001' },
  { id: 'cs-009', akun_id: 'akun-cs-009', nama_lengkap: 'Hasan Dwi Putranto',      nik: '3276060801120009', tempat_lahir: 'Depok',    tanggal_lahir: '2012-08-06', jenis_kelamin: 'L', asal_sekolah: 'SDN Beji 02 Depok',         kelas_asal: 'Kelas 6 SD',  nama_ayah: 'Dwi Putranto',      nama_ibu: 'Nuraini',           no_hp_ortu: '08111234006', email_ortu: 'hasan.dwi@yahoo.com',        alamat: 'Jl. Beji No. 33, Depok',                     lembaga_id: 'MTs', jalur_id: 'j-001', gelombang_id: 'gel-001' },
  { id: 'cs-010', akun_id: 'akun-cs-010', nama_lengkap: 'Reza Farhan Hakim',       nik: '3171071001090010', tempat_lahir: 'Jakarta',  tanggal_lahir: '2009-10-07', jenis_kelamin: 'L', asal_sekolah: 'SMPN 87 Jakarta Selatan',   kelas_asal: 'Kelas 9 SMP', nama_ayah: 'Farhan Hakim',      nama_ibu: 'Lina Marlina',      no_hp_ortu: '08111234007', email_ortu: 'reza.farhan@gmail.com',      alamat: 'Jl. Cilandak KKO No. 5, Jakarta Selatan',    lembaga_id: 'MA',  jalur_id: 'j-004', gelombang_id: 'gel-001' },
  { id: 'cs-011', akun_id: 'akun-cs-011', nama_lengkap: 'Nayla Putri Handayani',   nik: '3201081401120011', tempat_lahir: 'Bogor',    tanggal_lahir: '2012-04-08', jenis_kelamin: 'P', asal_sekolah: 'SDN Cibuluh 01 Bogor',      kelas_asal: 'Kelas 6 SD',  nama_ayah: 'Wahyu Handayani',   nama_ibu: 'Tri Susilowati',    no_hp_ortu: '08111234008', email_ortu: 'ortu.nayla@gmail.com',       alamat: 'Jl. Cibuluh No. 18, Bogor Utara',            lembaga_id: 'MTs', jalur_id: 'j-001', gelombang_id: 'gel-001' },
  // gel-002 — pendaftaran baru
  { id: 'cs-012', akun_id: 'akun-cs-012', nama_lengkap: 'Ilham Budi Setiawan',     nik: '3275091101120012', tempat_lahir: 'Bekasi',   tanggal_lahir: '2012-11-09', jenis_kelamin: 'L', asal_sekolah: 'MI Al-Hidayah Bekasi',      kelas_asal: 'Kelas 6 MI',  nama_ayah: 'Budi Setiawan',     nama_ibu: 'Umi Kalsum',        no_hp_ortu: '08111234009', email_ortu: 'ilham.budi@gmail.com',       alamat: 'Jl. Kemang Pratama No. 6, Bekasi',           lembaga_id: 'MTs', jalur_id: 'j-001', gelombang_id: 'gel-002' },
  { id: 'cs-013', akun_id: 'akun-cs-013', nama_lengkap: 'Zahra Khadijah Putri',    nik: '3276100501120013', tempat_lahir: 'Depok',    tanggal_lahir: '2012-05-10', jenis_kelamin: 'P', asal_sekolah: 'SDIT Insan Kamil Depok',    kelas_asal: 'Kelas 6 SD',  nama_ayah: 'Muhammad Yusuf',    nama_ibu: 'Khadijah Sari',     no_hp_ortu: '08111234010', email_ortu: 'ortu.zahra@yahoo.com',       alamat: 'Jl. Cinere Raya No. 22, Depok',              lembaga_id: 'MI',  jalur_id: 'j-001', gelombang_id: 'gel-002' },
  { id: 'cs-014', akun_id: 'akun-cs-014', nama_lengkap: 'Umar Tri Wibowo',         nik: '3603111201090014', tempat_lahir: 'Tangerang', tanggal_lahir: '2009-12-11', jenis_kelamin: 'L', asal_sekolah: 'MTs Al-Furqon Tangerang',   kelas_asal: 'Kelas 9 MTs', nama_ayah: 'Tri Wibowo',        nama_ibu: 'Marwah Hidayah',    no_hp_ortu: '08111234011', email_ortu: 'umar.tri@gmail.com',         alamat: 'Jl. Imam Bonjol No. 77, Tangerang',          lembaga_id: 'MA',  jalur_id: 'j-004', gelombang_id: 'gel-002' },
  { id: 'cs-015', akun_id: 'akun-cs-015', nama_lengkap: 'Agus Slamet Riyadi',      nik: '3201120201120015', tempat_lahir: 'Bogor',    tanggal_lahir: '2012-02-12', jenis_kelamin: 'L', asal_sekolah: 'SDN Dramaga 03 Bogor',      kelas_asal: 'Kelas 6 SD',  nama_ayah: 'Slamet Riyadi',     nama_ibu: 'Sumiyati',          no_hp_ortu: '08111234012', email_ortu: 'agus.slamet@yahoo.com',      alamat: 'Jl. Dramaga No. 11, Bogor Barat',            lembaga_id: 'MI',  jalur_id: 'j-001', gelombang_id: 'gel-002' },
  { id: 'cs-016', akun_id: 'akun-cs-016', nama_lengkap: 'Nadia Salma Azzahra',     nik: '3276130701120016', tempat_lahir: 'Depok',    tanggal_lahir: '2012-07-13', jenis_kelamin: 'P', asal_sekolah: 'MI Terpadu Nurul Islam',    kelas_asal: 'Kelas 6 MI',  nama_ayah: 'Salman Azzahra',    nama_ibu: 'Nadia Fitriani',    no_hp_ortu: '08111234013', email_ortu: 'nadia.salma@gmail.com',      alamat: 'Jl. Sawangan Raya No. 9, Depok',             lembaga_id: 'MTs', jalur_id: 'j-003', gelombang_id: 'gel-002' },
  { id: 'cs-017', akun_id: 'akun-cs-017', nama_lengkap: 'Maryam Husna Rahayu',     nik: '3201140301120017', tempat_lahir: 'Bogor',    tanggal_lahir: '2012-03-14', jenis_kelamin: 'P', asal_sekolah: 'MIN 2 Kota Bogor',          kelas_asal: 'Kelas 6 MI',  nama_ayah: 'Husni Rahayu',      nama_ibu: 'Aisyah Mardiyah',   no_hp_ortu: '08111234014', email_ortu: 'ortu.maryam@gmail.com',      alamat: 'Jl. Empang No. 4, Bogor Selatan',            lembaga_id: 'MI',  jalur_id: 'j-001', gelombang_id: 'gel-002' },
  { id: 'cs-018', akun_id: 'akun-cs-018', nama_lengkap: 'Farhan Hafiz Ramadhan',   nik: '3171151001090018', tempat_lahir: 'Jakarta',  tanggal_lahir: '2009-10-15', jenis_kelamin: 'L', asal_sekolah: 'MTs Raudlatul Jannah Jakarta', kelas_asal: 'Kelas 9 MTs', nama_ayah: 'Hafiz Ramadhan',   nama_ibu: 'Nurul Hikmah',      no_hp_ortu: '08111234015', email_ortu: 'farhan.hafiz@gmail.com',     alamat: 'Jl. Cempaka Putih No. 36, Jakarta Pusat',    lembaga_id: 'MA',  jalur_id: 'j-004', gelombang_id: 'gel-002' },
  { id: 'cs-019', akun_id: 'akun-cs-019', nama_lengkap: 'Tri Wahyu Nugroho',       nik: '3603160601120019', tempat_lahir: 'Tangerang', tanggal_lahir: '2012-06-16', jenis_kelamin: 'L', asal_sekolah: 'SDN Karawaci 05',           kelas_asal: 'Kelas 6 SD',  nama_ayah: 'Wahyu Nugroho',     nama_ibu: 'Trisna Wati',       no_hp_ortu: '08111234016', email_ortu: 'tri.wahyu@yahoo.com',        alamat: 'Jl. Karawaci Baru No. 15, Tangerang',        lembaga_id: 'MI',  jalur_id: 'j-001', gelombang_id: 'gel-002' },
  { id: 'cs-020', akun_id: 'akun-cs-020', nama_lengkap: 'Dinda Safira Maharani',   nik: '3276171101120020', tempat_lahir: 'Depok',    tanggal_lahir: '2012-11-17', jenis_kelamin: 'P', asal_sekolah: 'SDIT Nurul Hikmah Depok',   kelas_asal: 'Kelas 6 SD',  nama_ayah: 'Dedi Maharani',     nama_ibu: 'Safira Aulia',      no_hp_ortu: '08111234017', email_ortu: 'dinda.safira@gmail.com',     alamat: 'Jl. Limo Raya No. 27, Depok',                lembaga_id: 'MTs', jalur_id: 'j-001', gelombang_id: 'gel-002' },
  { id: 'cs-021', akun_id: 'akun-cs-021', nama_lengkap: 'Husain Ahmad Firdaus',    nik: '3275181201090021', tempat_lahir: 'Bekasi',   tanggal_lahir: '2009-12-18', jenis_kelamin: 'L', asal_sekolah: 'SMPN 16 Bekasi',            kelas_asal: 'Kelas 9 SMP', nama_ayah: 'Ahmad Firdaus',     nama_ibu: 'Ummu Salamah',      no_hp_ortu: '08111234018', email_ortu: 'husain.firdaus@gmail.com',   alamat: 'Jl. Jatiasih No. 8, Bekasi Selatan',         lembaga_id: 'MA',  jalur_id: 'j-005', gelombang_id: 'gel-002' },
  { id: 'cs-022', akun_id: 'akun-cs-022', nama_lengkap: 'Rizky Dwi Kurniawan',     nik: '3201190401120022', tempat_lahir: 'Bogor',    tanggal_lahir: '2012-04-19', jenis_kelamin: 'L', asal_sekolah: 'MI Darul Hikmah Bogor',     kelas_asal: 'Kelas 6 MI',  nama_ayah: 'Dwi Kurniawan',     nama_ibu: 'Yayah Rokayah',     no_hp_ortu: '08111234019', email_ortu: 'rizky.dwi@yahoo.com',        alamat: 'Jl. Kedung Halang No. 3, Bogor Utara',       lembaga_id: 'MTs', jalur_id: 'j-002', gelombang_id: 'gel-002' },
  { id: 'cs-023', akun_id: 'akun-cs-023', nama_lengkap: 'Sri Mulyani Rahayu',      nik: '3171200201120023', tempat_lahir: 'Jakarta',  tanggal_lahir: '2012-02-20', jenis_kelamin: 'P', asal_sekolah: 'SDN Jagakarsa 05',          kelas_asal: 'Kelas 6 SD',  nama_ayah: 'Mulyono',           nama_ibu: 'Rahayu Ningsih',    no_hp_ortu: '08111234020', email_ortu: 'sri.mulyani@gmail.com',      alamat: 'Jl. Jagakarsa No. 40, Jakarta Selatan',      lembaga_id: 'MTs', jalur_id: 'j-001', gelombang_id: 'gel-002' },
]

export const pendaftaran: Pendaftaran[] = [
  {
    id: 'pend-001',
    calon_santri_id: 'cs-001',
    gelombang_id: 'gel-001',
    lembaga_id: 'MTs',
    jalur_id: 'j-001',
    status: 'AKTIF', // sudah commit ke buku induk
    nomor_pendaftaran: 'PPSB-2026-0001',
    tanggal_daftar: '2026-01-15T08:00:00Z',
    nis: '2026001',
    kelas: 'VII-A',
    tanggal_masuk: '2026-07-14',
    kamar_asrama: 'Kamar 12 - Al-Farabi',
  },
  {
    id: 'pend-002',
    calon_santri_id: 'cs-002',
    gelombang_id: 'gel-001',
    lembaga_id: 'MTs',
    jalur_id: 'j-002',
    status: 'DAFTAR_ULANG', // sudah lulus, belum commit
    nomor_pendaftaran: 'PPSB-2026-0002',
    tanggal_daftar: '2026-01-20T09:00:00Z',
  },
  {
    id: 'pend-003',
    calon_santri_id: 'cs-003',
    gelombang_id: 'gel-002',
    lembaga_id: 'MTs',
    jalur_id: 'j-001',
    status: 'DOKUMEN_LENGKAP', // sedang proses seleksi
    nomor_pendaftaran: 'PPSB-2026-0003',
    tanggal_daftar: '2026-03-05T10:00:00Z',
  },
  // gel-001 — proses lanjut
  { id: 'pend-004', calon_santri_id: 'cs-004', gelombang_id: 'gel-001', lembaga_id: 'MTs', jalur_id: 'j-003', status: 'UJIAN_DIJADWALKAN', nomor_pendaftaran: 'PPSB-2026-0004', tanggal_daftar: '2026-01-10T08:30:00Z' },
  { id: 'pend-005', calon_santri_id: 'cs-005', gelombang_id: 'gel-001', lembaga_id: 'MTs', jalur_id: 'j-001', status: 'UJIAN_DIJADWALKAN', nomor_pendaftaran: 'PPSB-2026-0005', tanggal_daftar: '2026-01-11T09:00:00Z' },
  { id: 'pend-006', calon_santri_id: 'cs-006', gelombang_id: 'gel-001', lembaga_id: 'MA',  jalur_id: 'j-004', status: 'UJIAN_DIJADWALKAN', nomor_pendaftaran: 'PPSB-2026-0006', tanggal_daftar: '2026-01-12T10:15:00Z' },
  { id: 'pend-007', calon_santri_id: 'cs-007', gelombang_id: 'gel-001', lembaga_id: 'MTs', jalur_id: 'j-002', status: 'UJIAN_SELESAI',     nomor_pendaftaran: 'PPSB-2026-0007', tanggal_daftar: '2026-01-14T08:00:00Z' },
  { id: 'pend-008', calon_santri_id: 'cs-008', gelombang_id: 'gel-001', lembaga_id: 'MA',  jalur_id: 'j-005', status: 'UJIAN_SELESAI',     nomor_pendaftaran: 'PPSB-2026-0008', tanggal_daftar: '2026-01-15T11:00:00Z' },
  { id: 'pend-009', calon_santri_id: 'cs-009', gelombang_id: 'gel-001', lembaga_id: 'MTs', jalur_id: 'j-001', status: 'LULUS',             nomor_pendaftaran: 'PPSB-2026-0009', tanggal_daftar: '2026-01-17T09:30:00Z' },
  { id: 'pend-010', calon_santri_id: 'cs-010', gelombang_id: 'gel-001', lembaga_id: 'MA',  jalur_id: 'j-004', status: 'LULUS',             nomor_pendaftaran: 'PPSB-2026-0010', tanggal_daftar: '2026-01-18T14:00:00Z' },
  { id: 'pend-011', calon_santri_id: 'cs-011', gelombang_id: 'gel-001', lembaga_id: 'MTs', jalur_id: 'j-001', status: 'TIDAK_LULUS',       nomor_pendaftaran: 'PPSB-2026-0011', tanggal_daftar: '2026-01-20T10:00:00Z' },
  // gel-002 — pendaftaran baru
  { id: 'pend-012', calon_santri_id: 'cs-012', gelombang_id: 'gel-002', lembaga_id: 'MTs', jalur_id: 'j-001', status: 'SUBMITTED',         nomor_pendaftaran: 'PPSB-2026-0012', tanggal_daftar: '2026-03-01T09:00:00Z' },
  { id: 'pend-013', calon_santri_id: 'cs-013', gelombang_id: 'gel-002', lembaga_id: 'MI',  jalur_id: 'j-001', status: 'SUBMITTED',         nomor_pendaftaran: 'PPSB-2026-0013', tanggal_daftar: '2026-03-02T10:30:00Z' },
  { id: 'pend-014', calon_santri_id: 'cs-014', gelombang_id: 'gel-002', lembaga_id: 'MA',  jalur_id: 'j-004', status: 'SUBMITTED',         nomor_pendaftaran: 'PPSB-2026-0014', tanggal_daftar: '2026-03-03T08:00:00Z' },
  { id: 'pend-015', calon_santri_id: 'cs-015', gelombang_id: 'gel-002', lembaga_id: 'MI',  jalur_id: 'j-001', status: 'SUBMITTED',         nomor_pendaftaran: 'PPSB-2026-0015', tanggal_daftar: '2026-03-04T11:15:00Z' },
  { id: 'pend-016', calon_santri_id: 'cs-016', gelombang_id: 'gel-002', lembaga_id: 'MTs', jalur_id: 'j-003', status: 'DOKUMEN_KURANG',    nomor_pendaftaran: 'PPSB-2026-0016', tanggal_daftar: '2026-03-03T13:00:00Z' },
  { id: 'pend-017', calon_santri_id: 'cs-017', gelombang_id: 'gel-002', lembaga_id: 'MI',  jalur_id: 'j-001', status: 'DOKUMEN_KURANG',    nomor_pendaftaran: 'PPSB-2026-0017', tanggal_daftar: '2026-03-04T09:00:00Z' },
  { id: 'pend-018', calon_santri_id: 'cs-018', gelombang_id: 'gel-002', lembaga_id: 'MA',  jalur_id: 'j-004', status: 'DOKUMEN_KURANG',    nomor_pendaftaran: 'PPSB-2026-0018', tanggal_daftar: '2026-03-05T10:00:00Z' },
  { id: 'pend-019', calon_santri_id: 'cs-019', gelombang_id: 'gel-002', lembaga_id: 'MI',  jalur_id: 'j-001', status: 'DOKUMEN_KURANG',    nomor_pendaftaran: 'PPSB-2026-0019', tanggal_daftar: '2026-03-05T14:30:00Z' },
  { id: 'pend-020', calon_santri_id: 'cs-020', gelombang_id: 'gel-002', lembaga_id: 'MTs', jalur_id: 'j-001', status: 'DOKUMEN_LENGKAP',   nomor_pendaftaran: 'PPSB-2026-0020', tanggal_daftar: '2026-03-06T08:30:00Z' },
  { id: 'pend-021', calon_santri_id: 'cs-021', gelombang_id: 'gel-002', lembaga_id: 'MA',  jalur_id: 'j-005', status: 'DOKUMEN_LENGKAP',   nomor_pendaftaran: 'PPSB-2026-0021', tanggal_daftar: '2026-03-07T11:00:00Z' },
  { id: 'pend-022', calon_santri_id: 'cs-022', gelombang_id: 'gel-002', lembaga_id: 'MTs', jalur_id: 'j-002', status: 'DOKUMEN_LENGKAP',   nomor_pendaftaran: 'PPSB-2026-0022', tanggal_daftar: '2026-03-08T09:15:00Z' },
  { id: 'pend-023', calon_santri_id: 'cs-023', gelombang_id: 'gel-002', lembaga_id: 'MTs', jalur_id: 'j-001', status: 'MENGUNDURKAN_DIRI', nomor_pendaftaran: 'PPSB-2026-0023', tanggal_daftar: '2026-03-09T10:00:00Z' },
]

export const dokumenPendaftaran: DokumenPendaftaran[] = [
  { id: 'dok-001', pendaftaran_id: 'pend-001', nama_dokumen: 'Akta Kelahiran',       file_url: 'akta-ali.pdf',   status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-18T10:00:00Z' },
  { id: 'dok-002', pendaftaran_id: 'pend-001', nama_dokumen: 'Ijazah SD',            file_url: 'ijazah-ali.pdf', status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-18T10:05:00Z' },
  { id: 'dok-003', pendaftaran_id: 'pend-001', nama_dokumen: 'Foto 3x4',             file_url: 'foto-ali.jpg',   status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-18T10:07:00Z' },
  { id: 'dok-004', pendaftaran_id: 'pend-002', nama_dokumen: 'Akta Kelahiran',       file_url: 'akta-sari.pdf',  status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-22T09:00:00Z' },
  { id: 'dok-005', pendaftaran_id: 'pend-002', nama_dokumen: 'Sertifikat Beasiswa',  file_url: 'sertif-sari.pdf',status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-22T09:05:00Z' },
  { id: 'dok-006', pendaftaran_id: 'pend-003', nama_dokumen: 'Akta Kelahiran',       file_url: 'akta-budi.pdf',  status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-03-07T10:00:00Z' },
  { id: 'dok-007', pendaftaran_id: 'pend-003', nama_dokumen: 'Ijazah SD',            file_url: 'ijazah-budi.pdf',status: 'PENDING' },
  // pend-004 (UJIAN_DIJADWALKAN)
  { id: 'dok-008', pendaftaran_id: 'pend-004', nama_dokumen: 'Akta Kelahiran',      file_url: 'akta-rizky.pdf',    status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-13T09:00:00Z' },
  { id: 'dok-009', pendaftaran_id: 'pend-004', nama_dokumen: 'Ijazah / SKHUN',      file_url: 'ijazah-rizky.pdf',  status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-13T09:10:00Z' },
  { id: 'dok-010', pendaftaran_id: 'pend-004', nama_dokumen: 'Pas Foto 3x4',        file_url: 'foto-rizky.jpg',    status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-13T09:15:00Z' },
  // pend-005 (UJIAN_DIJADWALKAN)
  { id: 'dok-011', pendaftaran_id: 'pend-005', nama_dokumen: 'Akta Kelahiran',      file_url: 'akta-zaki.pdf',     status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-14T10:00:00Z' },
  { id: 'dok-012', pendaftaran_id: 'pend-005', nama_dokumen: 'Pas Foto 3x4',        file_url: 'foto-zaki.jpg',     status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-14T10:05:00Z' },
  // pend-006 (UJIAN_DIJADWALKAN)
  { id: 'dok-013', pendaftaran_id: 'pend-006', nama_dokumen: 'Akta Kelahiran',      file_url: 'akta-wahyu.pdf',    status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-15T08:30:00Z' },
  { id: 'dok-014', pendaftaran_id: 'pend-006', nama_dokumen: 'Ijazah / SKHUN',      file_url: 'ijazah-wahyu.pdf',  status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-15T08:40:00Z' },
  { id: 'dok-015', pendaftaran_id: 'pend-006', nama_dokumen: 'Kartu Keluarga',      file_url: 'kk-wahyu.pdf',      status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-15T08:45:00Z' },
  // pend-007 (UJIAN_SELESAI)
  { id: 'dok-016', pendaftaran_id: 'pend-007', nama_dokumen: 'Akta Kelahiran',      file_url: 'akta-fatimah.pdf',  status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-16T09:00:00Z' },
  { id: 'dok-017', pendaftaran_id: 'pend-007', nama_dokumen: 'Ijazah / SKHUN',      file_url: 'ijazah-fatimah.pdf',status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-16T09:10:00Z' },
  // pend-008 (UJIAN_SELESAI)
  { id: 'dok-018', pendaftaran_id: 'pend-008', nama_dokumen: 'Akta Kelahiran',      file_url: 'akta-aisyah.pdf',   status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-17T10:00:00Z' },
  { id: 'dok-019', pendaftaran_id: 'pend-008', nama_dokumen: 'Kartu Keluarga',      file_url: 'kk-aisyah.pdf',     status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-17T10:10:00Z' },
  // pend-009 (LULUS)
  { id: 'dok-020', pendaftaran_id: 'pend-009', nama_dokumen: 'Akta Kelahiran',      file_url: 'akta-hasan.pdf',    status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-19T09:00:00Z' },
  { id: 'dok-021', pendaftaran_id: 'pend-009', nama_dokumen: 'Ijazah / SKHUN',      file_url: 'ijazah-hasan.pdf',  status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-19T09:10:00Z' },
  // pend-010 (LULUS)
  { id: 'dok-022', pendaftaran_id: 'pend-010', nama_dokumen: 'Akta Kelahiran',      file_url: 'akta-reza.pdf',     status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-20T08:00:00Z' },
  { id: 'dok-023', pendaftaran_id: 'pend-010', nama_dokumen: 'Pas Foto 3x4',        file_url: 'foto-reza.jpg',     status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-20T08:10:00Z' },
  // pend-011 (TIDAK_LULUS)
  { id: 'dok-024', pendaftaran_id: 'pend-011', nama_dokumen: 'Akta Kelahiran',      file_url: 'akta-nayla.pdf',    status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-22T09:00:00Z' },
  { id: 'dok-025', pendaftaran_id: 'pend-011', nama_dokumen: 'Ijazah / SKHUN',      file_url: 'ijazah-nayla.pdf',  status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-01-22T09:10:00Z' },
  // pend-012 (SUBMITTED)
  { id: 'dok-026', pendaftaran_id: 'pend-012', nama_dokumen: 'Akta Kelahiran',      file_url: 'akta-ilham.pdf',    status: 'PENDING' },
  { id: 'dok-027', pendaftaran_id: 'pend-012', nama_dokumen: 'Pas Foto 3x4',        file_url: 'foto-ilham.jpg',    status: 'PENDING' },
  // pend-013 (SUBMITTED)
  { id: 'dok-028', pendaftaran_id: 'pend-013', nama_dokumen: 'Akta Kelahiran',      file_url: 'akta-zahra.pdf',    status: 'PENDING' },
  // pend-014 (SUBMITTED)
  { id: 'dok-029', pendaftaran_id: 'pend-014', nama_dokumen: 'Akta Kelahiran',      file_url: 'akta-umar.pdf',     status: 'PENDING' },
  { id: 'dok-030', pendaftaran_id: 'pend-014', nama_dokumen: 'Ijazah / SKHUN',      file_url: 'ijazah-umar.pdf',   status: 'PENDING' },
  // pend-015 (SUBMITTED)
  { id: 'dok-031', pendaftaran_id: 'pend-015', nama_dokumen: 'Pas Foto 3x4',        file_url: 'foto-agus.jpg',     status: 'PENDING' },
  // pend-016 (DOKUMEN_KURANG — ijazah ditolak)
  { id: 'dok-032', pendaftaran_id: 'pend-016', nama_dokumen: 'Ijazah / SKHUN',      file_url: 'ijazah-nadia.pdf',  status: 'REJECTED', reviewed_by: 'staf-004', reviewed_at: '2026-03-06T10:00:00Z', catatan_reviewer: 'Ijazah tidak terbaca, mohon upload ulang dengan scan yang lebih jelas' },
  { id: 'dok-033', pendaftaran_id: 'pend-016', nama_dokumen: 'Akta Kelahiran',      file_url: 'akta-nadia.pdf',    status: 'PENDING' },
  // pend-017 (DOKUMEN_KURANG — foto ditolak)
  { id: 'dok-034', pendaftaran_id: 'pend-017', nama_dokumen: 'Akta Kelahiran',      file_url: 'akta-maryam.pdf',   status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-03-07T09:00:00Z' },
  { id: 'dok-035', pendaftaran_id: 'pend-017', nama_dokumen: 'Pas Foto 3x4',        file_url: 'foto-maryam.jpg',   status: 'REJECTED', reviewed_by: 'staf-004', reviewed_at: '2026-03-07T09:05:00Z', catatan_reviewer: 'Foto tidak berlatar belakang merah, harap upload foto terbaru sesuai ketentuan' },
  // pend-018 (DOKUMEN_KURANG — KK ditolak)
  { id: 'dok-036', pendaftaran_id: 'pend-018', nama_dokumen: 'Akta Kelahiran',      file_url: 'akta-farhan.pdf',   status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-03-08T09:00:00Z' },
  { id: 'dok-037', pendaftaran_id: 'pend-018', nama_dokumen: 'Kartu Keluarga',      file_url: 'kk-farhan.pdf',     status: 'REJECTED', reviewed_by: 'staf-004', reviewed_at: '2026-03-08T09:10:00Z', catatan_reviewer: 'Kartu Keluarga sudah kadaluarsa, mohon upload KK terbaru' },
  // pend-019 (DOKUMEN_KURANG — akta ditolak)
  { id: 'dok-038', pendaftaran_id: 'pend-019', nama_dokumen: 'Akta Kelahiran',      file_url: 'akta-tri.pdf',      status: 'REJECTED', reviewed_by: 'staf-004', reviewed_at: '2026-03-08T14:00:00Z', catatan_reviewer: 'Dokumen tidak valid, nama pada akta tidak sesuai dengan formulir pendaftaran' },
  { id: 'dok-039', pendaftaran_id: 'pend-019', nama_dokumen: 'Ijazah / SKHUN',      file_url: 'ijazah-tri.pdf',    status: 'PENDING' },
  // pend-020 (DOKUMEN_LENGKAP)
  { id: 'dok-040', pendaftaran_id: 'pend-020', nama_dokumen: 'Akta Kelahiran',      file_url: 'akta-dinda.pdf',    status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-03-09T09:00:00Z' },
  { id: 'dok-041', pendaftaran_id: 'pend-020', nama_dokumen: 'Ijazah / SKHUN',      file_url: 'ijazah-dinda.pdf',  status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-03-09T09:10:00Z' },
  { id: 'dok-042', pendaftaran_id: 'pend-020', nama_dokumen: 'Pas Foto 3x4',        file_url: 'foto-dinda.jpg',    status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-03-09T09:15:00Z' },
  // pend-021 (DOKUMEN_LENGKAP)
  { id: 'dok-043', pendaftaran_id: 'pend-021', nama_dokumen: 'Akta Kelahiran',      file_url: 'akta-husain.pdf',   status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-03-10T08:00:00Z' },
  { id: 'dok-044', pendaftaran_id: 'pend-021', nama_dokumen: 'Ijazah / SKHUN',      file_url: 'ijazah-husain.pdf', status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-03-10T08:10:00Z' },
  // pend-022 (DOKUMEN_LENGKAP)
  { id: 'dok-045', pendaftaran_id: 'pend-022', nama_dokumen: 'Akta Kelahiran',      file_url: 'akta-rizky2.pdf',   status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-03-11T09:00:00Z' },
  { id: 'dok-046', pendaftaran_id: 'pend-022', nama_dokumen: 'Kartu Keluarga',      file_url: 'kk-rizky2.pdf',     status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-03-11T09:10:00Z' },
  // pend-023 (MENGUNDURKAN_DIRI)
  { id: 'dok-047', pendaftaran_id: 'pend-023', nama_dokumen: 'Akta Kelahiran',      file_url: 'akta-sri.pdf',      status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-03-11T14:00:00Z' },
  { id: 'dok-048', pendaftaran_id: 'pend-023', nama_dokumen: 'Pas Foto 3x4',        file_url: 'foto-sri.jpg',      status: 'APPROVED', reviewed_by: 'staf-004', reviewed_at: '2026-03-11T14:05:00Z' },
]

export const hasilUjian: HasilUjian[] = [
  {
    id: 'ujian-001',
    pendaftaran_id: 'pend-001',
    tanggal_ujian: '2026-02-01',
    nilai_akademik: 85,
    nilai_membaca_quran: 90,
    nilai_wawancara: 80,
    nilai_akhir: 85,
    penguji_id: 'staf-005',
    status: 'FINAL',
    nilaiPerKomponen: {
      'komp-quran-g1':     { nilai: 90, savedAt: '2026-02-01T09:00:00Z', editLog: [] },
      'komp-akademik-g1':  { nilai: 85, savedAt: '2026-02-01T09:05:00Z', editLog: [] },
      'komp-wawancara-g1': { nilai: 80, savedAt: '2026-02-01T09:10:00Z', editLog: [] },
    },
  },
  {
    id: 'ujian-002',
    pendaftaran_id: 'pend-002',
    tanggal_ujian: '2026-02-01',
    nilai_akademik: 92,
    nilai_membaca_quran: 95,
    nilai_wawancara: 88,
    nilai_akhir: 92,
    penguji_id: 'staf-005',
    status: 'FINAL',
    nilaiPerKomponen: {
      'komp-quran-g1':     { nilai: 95, savedAt: '2026-02-01T10:00:00Z', editLog: [] },
      'komp-akademik-g1':  { nilai: 92, savedAt: '2026-02-01T10:05:00Z', editLog: [] },
      'komp-wawancara-g1': { nilai: 88, savedAt: '2026-02-01T10:10:00Z', editLog: [] },
    },
  },
]

export const kelulusan: Kelulusan[] = [
  { id: 'lulus-001', pendaftaran_id: 'pend-001', status: 'LULUS', ranking: 2, is_override: false, diumumkan_at: '2026-02-15T08:00:00Z' },
  { id: 'lulus-002', pendaftaran_id: 'pend-002', status: 'LULUS', ranking: 1, is_override: false, diumumkan_at: '2026-02-15T08:00:00Z' },
]

// ─── MASTER SANTRI (Buku Induk) ───────────────────────────────────────────────

export const masterSantri: MasterSantri[] = [
  {
    id: 'santri-001',
    pendaftaran_id: 'pend-001',
    nis: '2026001',
    nama_lengkap: 'Muhamad Ali Akbar',
    nama_panggilan: 'Ali',
    nik: '3201010101100001',
    tempat_lahir: 'Jakarta',
    tanggal_lahir: '2011-01-01',
    jenis_kelamin: 'L',
    lembaga_id: 'MTs',
    kelas: 'VII-A',
    tanggal_masuk: '2026-07-14',
    kamar_asrama: 'Kamar 12 - Al-Farabi',
    asrama_id: 'asrama-001',
    kamar_id: 'kamar-012',
    status: 'AKTIF',
    nama_ayah: 'Ahmad Hasan',
    nama_ibu: 'Siti Aminah',
    no_hp_ortu: '08123456789',
    email_ortu: 'ortu.ali@gmail.com',
    alamat: 'Jl. Raya Ciawi No. 5, Bogor',
    // Fase 2 — Onboarding
    foto: 'ali-akbar.jpg',
    akta_kelahiran: 'akta-ali-akbar.pdf',
    kartu_keluarga: 'kk-ahmad-hasan.pdf',
    data_wali: undefined,
    // Fase 3 — Masuk Pesantren
    golongan_darah: 'O+',
    alergi: 'Tidak ada',
    riwayat_penyakit: 'Asma ringan (sudah tidak aktif sejak 2023)',
    kontak_darurat: 'Ahmad Hasan (Ayah) — 08123456789',
    ukuran_seragam: 'Baju M, Celana 30',
    // Data dinamis
    prestasi: ['Juara 2 MTQ Tingkat Kecamatan 2025', 'Hafidz 5 Juz'],
    catatan_kesehatan: ['Apr 2026: Demam ringan, diobservasi di UKS selama 2 hari'],
    created_at: '2026-02-20T08:00:00Z',
  },
  {
    id: 'santri-fin-001',
    pendaftaran_id: 'pend-fin-001',
    nis: '2026002',
    nama_lengkap: 'Siti Aisyah Rahmawati',
    nama_panggilan: 'Aisyah',
    nik: '3201020202110002',
    tempat_lahir: 'Bogor',
    tanggal_lahir: '2012-02-15',
    jenis_kelamin: 'P',
    lembaga_id: 'MTs',
    kelas: 'VII-B',
    tanggal_masuk: '2026-07-14',
    kamar_asrama: 'Kamar 01 - Al-Farabi',
    asrama_id: 'asrama-002',
    kamar_id: 'kamar-001',
    status: 'AKTIF',
    nama_ayah: 'Hasan Maulana',
    nama_ibu: 'Siti Rahmah',
    no_hp_ortu: '08155001001',
    email_ortu: 'hasan.maulana@gmail.com',
    alamat: 'Jl. Pajajaran No. 10, Bogor',
    // Fase 2 — Onboarding (sebagian sudah diisi)
    foto: 'aisyah-rahmawati.jpg',
    akta_kelahiran: 'akta-aisyah.pdf',
    // Fase 3 — Masuk Pesantren
    golongan_darah: 'A+',
    alergi: 'Udang, seafood',
    kontak_darurat: 'Hasan Maulana (Ayah) — 08155001001',
    ukuran_seragam: 'Baju S, Rok 28',
    prestasi: ['Juara 1 Lomba Pidato Bahasa Arab 2026'],
    created_at: '2026-07-14T08:00:00Z',
  },
  {
    id: 'santri-fin-002',
    pendaftaran_id: 'pend-fin-002',
    nis: '2026003',
    nama_lengkap: 'Ahmad Fauzi Hidayat',
    nik: '3276030303120003',
    tempat_lahir: 'Depok',
    tanggal_lahir: '2012-03-20',
    jenis_kelamin: 'L',
    lembaga_id: 'MTs',
    kelas: 'VIII-A',
    tanggal_masuk: '2026-07-14',
    kamar_asrama: 'Kamar 05 - Al-Kautsar',
    status: 'AKTIF',
    nama_ayah: 'Rahmat Hidayah',
    nama_ibu: 'Aisyah Noor',
    no_hp_ortu: '08155002002',
    email_ortu: 'rahmat.hidayah@gmail.com',
    alamat: 'Jl. Margonda Raya No. 55, Depok',
    created_at: '2026-07-14T08:00:00Z',
  },
  {
    id: 'santri-fin-003',
    pendaftaran_id: 'pend-fin-003',
    nis: '2026004',
    nama_lengkap: 'Fatimah Az-Zahra',
    nik: '3275040404110004',
    tempat_lahir: 'Bekasi',
    tanggal_lahir: '2011-04-10',
    jenis_kelamin: 'P',
    lembaga_id: 'MTs',
    kelas: 'VIII-B',
    tanggal_masuk: '2025-07-14',
    kamar_asrama: 'Kamar 08 - Ibnu Sina',
    status: 'AKTIF',
    nama_ayah: 'Fauzi Hidayat',
    nama_ibu: 'Nurmala',
    no_hp_ortu: '08155003003',
    email_ortu: 'fauzi.hidayat@gmail.com',
    alamat: 'Jl. Rawa Lumbu No. 22, Bekasi',
    created_at: '2025-07-14T08:00:00Z',
  },
  {
    id: 'santri-fin-004',
    pendaftaran_id: 'pend-fin-004',
    nis: '2026005',
    nama_lengkap: 'Abdullah Hasan',
    nik: '3201050505120005',
    tempat_lahir: 'Bogor',
    tanggal_lahir: '2012-05-25',
    jenis_kelamin: 'L',
    lembaga_id: 'MTs',
    kelas: 'IX-A',
    tanggal_masuk: '2025-07-14',
    kamar_asrama: 'Kamar 09 - Al-Kautsar',
    status: 'AKTIF',
    nama_ayah: 'Zainal Abidin',
    nama_ibu: 'Maryam Sholehah',
    no_hp_ortu: '08155004004',
    email_ortu: 'zainal.abidin@yahoo.com',
    alamat: 'Jl. Sholeh Iskandar No. 15, Bogor',
    created_at: '2025-07-14T08:00:00Z',
  },
  {
    id: 'santri-fin-005',
    pendaftaran_id: 'pend-fin-005',
    nis: '2026006',
    nama_lengkap: 'Khadijah Nur',
    nama_panggilan: 'Dijah',
    nik: '3171060606100006',
    tempat_lahir: 'Jakarta',
    tanggal_lahir: '2010-06-08',
    jenis_kelamin: 'P',
    lembaga_id: 'MTs',
    kelas: 'IX-B',
    tanggal_masuk: '2024-07-14',
    kamar_asrama: 'Kamar 15 - Al-Farabi',
    status: 'AKTIF',
    nama_ayah: 'Hasan Abdullah',
    nama_ibu: 'Khodijah',
    no_hp_ortu: '08155005005',
    email_ortu: 'hasan.abdullah@gmail.com',
    alamat: 'Jl. Cilandak KKO No. 9, Jakarta Selatan',
    // Fase 2 — Onboarding (lengkap)
    foto: 'khadijah-nur.jpg',
    akta_kelahiran: 'akta-khadijah.pdf',
    kartu_keluarga: 'kk-hasan-abdullah.pdf',
    data_wali: 'Umi Kalsum (Tante) — 08199887766',
    // Fase 3 — Masuk Pesantren (lengkap)
    golongan_darah: 'B+',
    alergi: 'Tidak ada',
    riwayat_penyakit: 'Tifus (2022, sudah sembuh)',
    kontak_darurat: 'Hasan Abdullah (Ayah) — 08155005005 / Umi Kalsum (Tante) — 08199887766',
    ukuran_seragam: 'Baju M, Rok 30',
    prestasi: ['Hafidz 10 Juz', 'Juara 1 MTQ Kabupaten 2025', 'Siswa Teladan Semester Genap 2025'],
    catatan_kesehatan: ['Jan 2026: Vertigo ringan, istirahat 1 hari'],
    created_at: '2024-07-14T08:00:00Z',
  },
  {
    id: 'santri-fin-006',
    pendaftaran_id: 'pend-fin-006',
    nis: '2026007',
    nama_lengkap: 'Rizky Pratama',
    nik: '3276070707100007',
    tempat_lahir: 'Depok',
    tanggal_lahir: '2010-07-12',
    jenis_kelamin: 'L',
    lembaga_id: 'MA',
    kelas: 'X-A',
    tanggal_masuk: '2024-07-14',
    kamar_asrama: 'Kamar 18 - Al-Kautsar',
    status: 'AKTIF',
    nama_ayah: 'Nur Hasyim',
    nama_ibu: 'Halimah Tusadiyah',
    no_hp_ortu: '08155006006',
    email_ortu: 'nur.hasyim@yahoo.com',
    alamat: 'Jl. Beji No. 44, Depok',
    created_at: '2024-07-14T08:00:00Z',
  },
  {
    id: 'santri-fin-007',
    pendaftaran_id: 'pend-fin-007',
    nis: '2026008',
    nama_lengkap: 'Nurul Hidayah',
    nik: '3603080808090008',
    tempat_lahir: 'Tangerang',
    tanggal_lahir: '2009-08-20',
    jenis_kelamin: 'P',
    lembaga_id: 'MA',
    kelas: 'X-B',
    tanggal_masuk: '2026-07-14',
    kamar_asrama: 'Kamar 02 - Ibnu Rushd',
    status: 'AKTIF',
    nama_ayah: 'Pratama Eko',
    nama_ibu: 'Dewi Lestari',
    no_hp_ortu: '08155007007',
    email_ortu: 'pratama.eko@gmail.com',
    alamat: 'Jl. Daan Mogot No. 33, Tangerang',
    created_at: '2026-07-14T08:00:00Z',
  },
  {
    id: 'santri-fin-008',
    pendaftaran_id: 'pend-fin-008',
    nis: '2026009',
    nama_lengkap: 'Daffa Muhammad Faiz',
    nik: '3201090909090009',
    tempat_lahir: 'Bogor',
    tanggal_lahir: '2009-09-05',
    jenis_kelamin: 'L',
    lembaga_id: 'MA',
    kelas: 'X-A',
    tanggal_masuk: '2026-07-14',
    kamar_asrama: 'Kamar 06 - Al-Kautsar',
    status: 'AKTIF',
    nama_ayah: 'Hidayat Surya',
    nama_ibu: 'Nurul Aini',
    no_hp_ortu: '08155008008',
    email_ortu: 'hidayat.surya@yahoo.com',
    alamat: 'Jl. Raya Cileungsi No. 7, Bogor',
    created_at: '2026-07-14T08:00:00Z',
  },
  // ─── Santri tambahan untuk kelas VII-A (seed D4 Akademik) ─────────────────
  {
    id: 'santri-akd-001',
    pendaftaran_id: 'pend-akd-001',
    nis: '2026010',
    nama_lengkap: 'Umar Habibi',
    nik: '3201100101120010',
    tempat_lahir: 'Bogor',
    tanggal_lahir: '2012-01-15',
    jenis_kelamin: 'L',
    lembaga_id: 'MTs',
    kelas: 'VII-A',
    tanggal_masuk: '2026-07-14',
    kamar_asrama: 'Kamar 03 - Al-Ghazali',
    status: 'AKTIF',
    nama_ayah: 'Habibi Rahman',
    nama_ibu: 'Siti Maryam',
    no_hp_ortu: '08155010010',
    email_ortu: 'habibi.rahman@gmail.com',
    alamat: 'Jl. Pajajaran No. 22, Bogor',
    created_at: '2026-07-14T08:00:00Z',
  },
  {
    id: 'santri-akd-002',
    pendaftaran_id: 'pend-akd-002',
    nis: '2026011',
    nama_lengkap: 'Zaid Mubarok',
    nik: '3201110202120011',
    tempat_lahir: 'Cianjur',
    tanggal_lahir: '2012-02-20',
    jenis_kelamin: 'L',
    lembaga_id: 'MTs',
    kelas: 'VII-A',
    tanggal_masuk: '2026-07-14',
    kamar_asrama: 'Kamar 03 - Al-Ghazali',
    status: 'AKTIF',
    nama_ayah: 'Mubarok Sidik',
    nama_ibu: 'Nining Rahayu',
    no_hp_ortu: '08155011011',
    email_ortu: 'mubarok.sidik@yahoo.com',
    alamat: 'Jl. Raya Cianjur No. 5, Cianjur',
    created_at: '2026-07-14T08:00:00Z',
  },
]

// ─── FINANCE ─────────────────────────────────────────────────────────────────

export const tagihan: Tagihan[] = [
  // santri-001 (original seed)
  { id: 'tag-001', santri_id: 'santri-001', tipe: 'FORMULIR',     nama_tagihan: 'Biaya Formulir PPSB 2026',   nominal: 150000,  nominal_dibayar: 150000,  status: 'PAID',   jatuh_tempo: '2026-01-20', created_at: '2026-01-15T08:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-002', santri_id: 'santri-001', tipe: 'UANG_PANGKAL', nama_tagihan: 'Uang Pangkal TA 2026/2027', nominal: 3500000, nominal_dibayar: 3500000, status: 'PAID',   jatuh_tempo: '2026-03-01', created_at: '2026-02-20T08:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-003', santri_id: 'santri-001', tipe: 'SPP',          nama_tagihan: 'SPP Agustus 2026',          nominal: 750000,  nominal_dibayar: 750000,  status: 'PAID',   jatuh_tempo: '2026-08-10', periode: 'Agustus 2026',   created_at: '2026-08-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-004', santri_id: 'santri-001', tipe: 'SPP',          nama_tagihan: 'SPP September 2026',        nominal: 750000,  nominal_dibayar: 750000,  status: 'PAID',   jatuh_tempo: '2026-09-10', periode: 'September 2026', created_at: '2026-09-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-005', santri_id: 'santri-001', tipe: 'SPP',          nama_tagihan: 'SPP Oktober 2026',          nominal: 750000,  nominal_dibayar: 0,       status: 'UNPAID', jatuh_tempo: '2026-10-10', periode: 'Oktober 2026',   created_at: '2026-10-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-006', santri_id: 'santri-001', tipe: 'SPP',          nama_tagihan: 'SPP November 2026',         nominal: 750000,  nominal_dibayar: 0,       status: 'UNPAID', jatuh_tempo: '2026-11-10', periode: 'November 2026',  created_at: '2026-11-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-007', santri_id: 'santri-001', tipe: 'SPP',          nama_tagihan: 'SPP Desember 2026',         nominal: 750000,  nominal_dibayar: 0,       status: 'UNPAID', jatuh_tempo: '2026-12-10', periode: 'Desember 2026',  created_at: '2026-12-01T00:00:00Z', created_by: 'SYSTEM' },
  // ─── Historis SPP Jul 2025 untuk santri yang masuk 2025 (melengkapi Aug-Des) ─────────
  { id: 'tag-h01-07', santri_id: 'santri-fin-003', tipe: 'SPP', nama_tagihan: 'SPP Juli 2025',      nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-07-10', periode: 'Juli 2025',     created_at: '2025-07-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h02-07', santri_id: 'santri-fin-004', tipe: 'SPP', nama_tagihan: 'SPP Juli 2025',      nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-07-10', periode: 'Juli 2025',     created_at: '2025-07-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h03-07', santri_id: 'santri-fin-005', tipe: 'SPP', nama_tagihan: 'SPP Juli 2025',      nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-07-10', periode: 'Juli 2025',     created_at: '2025-07-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h04-07', santri_id: 'santri-fin-006', tipe: 'SPP', nama_tagihan: 'SPP Juli 2025',      nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-07-10', periode: 'Juli 2025',     created_at: '2025-07-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h05-07', santri_id: 'santri-fin-007', tipe: 'SPP', nama_tagihan: 'SPP Juli 2025',      nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-07-10', periode: 'Juli 2025',     created_at: '2025-07-01T00:00:00Z', created_by: 'SYSTEM' },
  // ─── Historis SPP Jul-Des 2025 untuk santri-001 ───────────────────────────────────────
  { id: 'tag-s01-07', santri_id: 'santri-001',     tipe: 'SPP', nama_tagihan: 'SPP Juli 2025',      nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-07-10', periode: 'Juli 2025',     created_at: '2025-07-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s01-08', santri_id: 'santri-001',     tipe: 'SPP', nama_tagihan: 'SPP Agustus 2025',   nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-08-10', periode: 'Agustus 2025', created_at: '2025-08-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s01-09', santri_id: 'santri-001',     tipe: 'SPP', nama_tagihan: 'SPP September 2025', nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-09-10', periode: 'September 2025', created_at: '2025-09-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s01-10', santri_id: 'santri-001',     tipe: 'SPP', nama_tagihan: 'SPP Oktober 2025',   nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-10-10', periode: 'Oktober 2025', created_at: '2025-10-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s01-11', santri_id: 'santri-001',     tipe: 'SPP', nama_tagihan: 'SPP November 2025',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-11-10', periode: 'November 2025', created_at: '2025-11-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s01-12', santri_id: 'santri-001',     tipe: 'SPP', nama_tagihan: 'SPP Desember 2025',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-12-10', periode: 'Desember 2025', created_at: '2025-12-01T00:00:00Z', created_by: 'SYSTEM' },
  // ─── Historis SPP Jul-Des 2025 untuk santri-fin-001 ──────────────────────────────────
  { id: 'tag-s02-07', santri_id: 'santri-fin-001', tipe: 'SPP', nama_tagihan: 'SPP Juli 2025',      nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-07-10', periode: 'Juli 2025',     created_at: '2025-07-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s02-08', santri_id: 'santri-fin-001', tipe: 'SPP', nama_tagihan: 'SPP Agustus 2025',   nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-08-10', periode: 'Agustus 2025', created_at: '2025-08-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s02-09', santri_id: 'santri-fin-001', tipe: 'SPP', nama_tagihan: 'SPP September 2025', nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-09-10', periode: 'September 2025', created_at: '2025-09-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s02-10', santri_id: 'santri-fin-001', tipe: 'SPP', nama_tagihan: 'SPP Oktober 2025',   nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-10-10', periode: 'Oktober 2025', created_at: '2025-10-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s02-11', santri_id: 'santri-fin-001', tipe: 'SPP', nama_tagihan: 'SPP November 2025',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-11-10', periode: 'November 2025', created_at: '2025-11-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s02-12', santri_id: 'santri-fin-001', tipe: 'SPP', nama_tagihan: 'SPP Desember 2025',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-12-10', periode: 'Desember 2025', created_at: '2025-12-01T00:00:00Z', created_by: 'SYSTEM' },
  // ─── Historis SPP Jul-Des 2025 untuk santri-fin-002 ──────────────────────────────────
  { id: 'tag-s03-07', santri_id: 'santri-fin-002', tipe: 'SPP', nama_tagihan: 'SPP Juli 2025',      nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-07-10', periode: 'Juli 2025',     created_at: '2025-07-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s03-08', santri_id: 'santri-fin-002', tipe: 'SPP', nama_tagihan: 'SPP Agustus 2025',   nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-08-10', periode: 'Agustus 2025', created_at: '2025-08-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s03-09', santri_id: 'santri-fin-002', tipe: 'SPP', nama_tagihan: 'SPP September 2025', nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-09-10', periode: 'September 2025', created_at: '2025-09-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s03-10', santri_id: 'santri-fin-002', tipe: 'SPP', nama_tagihan: 'SPP Oktober 2025',   nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-10-10', periode: 'Oktober 2025', created_at: '2025-10-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s03-11', santri_id: 'santri-fin-002', tipe: 'SPP', nama_tagihan: 'SPP November 2025',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-11-10', periode: 'November 2025', created_at: '2025-11-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s03-12', santri_id: 'santri-fin-002', tipe: 'SPP', nama_tagihan: 'SPP Desember 2025',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-12-10', periode: 'Desember 2025', created_at: '2025-12-01T00:00:00Z', created_by: 'SYSTEM' },
  // ─── Historis SPP Jul-Des 2025 untuk santri-fin-008 ──────────────────────────────────
  { id: 'tag-s04-07', santri_id: 'santri-fin-008', tipe: 'SPP', nama_tagihan: 'SPP Juli 2025',      nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-07-10', periode: 'Juli 2025',     created_at: '2025-07-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s04-08', santri_id: 'santri-fin-008', tipe: 'SPP', nama_tagihan: 'SPP Agustus 2025',   nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-08-10', periode: 'Agustus 2025', created_at: '2025-08-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s04-09', santri_id: 'santri-fin-008', tipe: 'SPP', nama_tagihan: 'SPP September 2025', nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-09-10', periode: 'September 2025', created_at: '2025-09-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s04-10', santri_id: 'santri-fin-008', tipe: 'SPP', nama_tagihan: 'SPP Oktober 2025',   nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-10-10', periode: 'Oktober 2025', created_at: '2025-10-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s04-11', santri_id: 'santri-fin-008', tipe: 'SPP', nama_tagihan: 'SPP November 2025',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-11-10', periode: 'November 2025', created_at: '2025-11-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-s04-12', santri_id: 'santri-fin-008', tipe: 'SPP', nama_tagihan: 'SPP Desember 2025',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-12-10', periode: 'Desember 2025', created_at: '2025-12-01T00:00:00Z', created_by: 'SYSTEM' },
  // Historis SPP 2025 (Agustus–Desember) untuk 5 santri lama — memastikan Laba Bersih TA 2025/2026 positif
  { id: 'tag-h01-08', santri_id: 'santri-fin-003', tipe: 'SPP', nama_tagihan: 'SPP Agustus 2025',   nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-08-10', periode: 'Agustus 2025',   created_at: '2025-08-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h01-09', santri_id: 'santri-fin-003', tipe: 'SPP', nama_tagihan: 'SPP September 2025', nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-09-10', periode: 'September 2025', created_at: '2025-09-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h01-10', santri_id: 'santri-fin-003', tipe: 'SPP', nama_tagihan: 'SPP Oktober 2025',   nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-10-10', periode: 'Oktober 2025',   created_at: '2025-10-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h01-11', santri_id: 'santri-fin-003', tipe: 'SPP', nama_tagihan: 'SPP November 2025',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-11-10', periode: 'November 2025',  created_at: '2025-11-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h01-12', santri_id: 'santri-fin-003', tipe: 'SPP', nama_tagihan: 'SPP Desember 2025',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-12-10', periode: 'Desember 2025',  created_at: '2025-12-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h02-08', santri_id: 'santri-fin-004', tipe: 'SPP', nama_tagihan: 'SPP Agustus 2025',   nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-08-10', periode: 'Agustus 2025',   created_at: '2025-08-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h02-09', santri_id: 'santri-fin-004', tipe: 'SPP', nama_tagihan: 'SPP September 2025', nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-09-10', periode: 'September 2025', created_at: '2025-09-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h02-10', santri_id: 'santri-fin-004', tipe: 'SPP', nama_tagihan: 'SPP Oktober 2025',   nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-10-10', periode: 'Oktober 2025',   created_at: '2025-10-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h02-11', santri_id: 'santri-fin-004', tipe: 'SPP', nama_tagihan: 'SPP November 2025',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-11-10', periode: 'November 2025',  created_at: '2025-11-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h02-12', santri_id: 'santri-fin-004', tipe: 'SPP', nama_tagihan: 'SPP Desember 2025',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-12-10', periode: 'Desember 2025',  created_at: '2025-12-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h03-08', santri_id: 'santri-fin-005', tipe: 'SPP', nama_tagihan: 'SPP Agustus 2025',   nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-08-10', periode: 'Agustus 2025',   created_at: '2025-08-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h03-09', santri_id: 'santri-fin-005', tipe: 'SPP', nama_tagihan: 'SPP September 2025', nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-09-10', periode: 'September 2025', created_at: '2025-09-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h03-10', santri_id: 'santri-fin-005', tipe: 'SPP', nama_tagihan: 'SPP Oktober 2025',   nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-10-10', periode: 'Oktober 2025',   created_at: '2025-10-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h03-11', santri_id: 'santri-fin-005', tipe: 'SPP', nama_tagihan: 'SPP November 2025',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-11-10', periode: 'November 2025',  created_at: '2025-11-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h03-12', santri_id: 'santri-fin-005', tipe: 'SPP', nama_tagihan: 'SPP Desember 2025',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-12-10', periode: 'Desember 2025',  created_at: '2025-12-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h04-08', santri_id: 'santri-fin-006', tipe: 'SPP', nama_tagihan: 'SPP Agustus 2025',   nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-08-10', periode: 'Agustus 2025',   created_at: '2025-08-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h04-09', santri_id: 'santri-fin-006', tipe: 'SPP', nama_tagihan: 'SPP September 2025', nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-09-10', periode: 'September 2025', created_at: '2025-09-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h04-10', santri_id: 'santri-fin-006', tipe: 'SPP', nama_tagihan: 'SPP Oktober 2025',   nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-10-10', periode: 'Oktober 2025',   created_at: '2025-10-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h04-11', santri_id: 'santri-fin-006', tipe: 'SPP', nama_tagihan: 'SPP November 2025',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-11-10', periode: 'November 2025',  created_at: '2025-11-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h04-12', santri_id: 'santri-fin-006', tipe: 'SPP', nama_tagihan: 'SPP Desember 2025',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-12-10', periode: 'Desember 2025',  created_at: '2025-12-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h05-08', santri_id: 'santri-fin-007', tipe: 'SPP', nama_tagihan: 'SPP Agustus 2025',   nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-08-10', periode: 'Agustus 2025',   created_at: '2025-08-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h05-09', santri_id: 'santri-fin-007', tipe: 'SPP', nama_tagihan: 'SPP September 2025', nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-09-10', periode: 'September 2025', created_at: '2025-09-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h05-10', santri_id: 'santri-fin-007', tipe: 'SPP', nama_tagihan: 'SPP Oktober 2025',   nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-10-10', periode: 'Oktober 2025',   created_at: '2025-10-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h05-11', santri_id: 'santri-fin-007', tipe: 'SPP', nama_tagihan: 'SPP November 2025',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-11-10', periode: 'November 2025',  created_at: '2025-11-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-h05-12', santri_id: 'santri-fin-007', tipe: 'SPP', nama_tagihan: 'SPP Desember 2025',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID', jatuh_tempo: '2025-12-10', periode: 'Desember 2025',  created_at: '2025-12-01T00:00:00Z', created_by: 'SYSTEM' },
  // santri-fin-001: Uang Pangkal PAID, SPP Jan/Feb/Mar PAID
  { id: 'tag-f01-up', santri_id: 'santri-fin-001', tipe: 'UANG_PANGKAL', nama_tagihan: 'Uang Pangkal TA 2026/2027', nominal: 3500000, nominal_dibayar: 3500000, status: 'PAID', jatuh_tempo: '2026-08-01', created_at: '2026-07-14T08:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f01-01', santri_id: 'santri-fin-001', tipe: 'SPP', nama_tagihan: 'SPP Januari 2026',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID',   jatuh_tempo: '2026-01-10', periode: 'Januari 2026',  created_at: '2026-01-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f01-02', santri_id: 'santri-fin-001', tipe: 'SPP', nama_tagihan: 'SPP Februari 2026', nominal: 750000, nominal_dibayar: 750000, status: 'PAID',   jatuh_tempo: '2026-02-10', periode: 'Februari 2026', created_at: '2026-02-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f01-03', santri_id: 'santri-fin-001', tipe: 'SPP', nama_tagihan: 'SPP Maret 2026',    nominal: 750000, nominal_dibayar: 750000, status: 'PAID',   jatuh_tempo: '2026-03-10', periode: 'Maret 2026',    created_at: '2026-03-01T00:00:00Z', created_by: 'SYSTEM' },
  // santri-fin-002: Uang Pangkal PAID, SPP Jan/Feb/Mar PAID
  { id: 'tag-f02-up', santri_id: 'santri-fin-002', tipe: 'UANG_PANGKAL', nama_tagihan: 'Uang Pangkal TA 2026/2027', nominal: 3500000, nominal_dibayar: 3500000, status: 'PAID', jatuh_tempo: '2026-08-01', created_at: '2026-07-14T08:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f02-01', santri_id: 'santri-fin-002', tipe: 'SPP', nama_tagihan: 'SPP Januari 2026',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID',   jatuh_tempo: '2026-01-10', periode: 'Januari 2026',  created_at: '2026-01-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f02-02', santri_id: 'santri-fin-002', tipe: 'SPP', nama_tagihan: 'SPP Februari 2026', nominal: 750000, nominal_dibayar: 750000, status: 'PAID',   jatuh_tempo: '2026-02-10', periode: 'Februari 2026', created_at: '2026-02-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f02-03', santri_id: 'santri-fin-002', tipe: 'SPP', nama_tagihan: 'SPP Maret 2026',    nominal: 750000, nominal_dibayar: 750000, status: 'PAID',   jatuh_tempo: '2026-03-10', periode: 'Maret 2026',    created_at: '2026-03-01T00:00:00Z', created_by: 'SYSTEM' },
  // santri-fin-003: Uang Pangkal PAID, SPP Jan PAID, Feb PAID, Mar UNPAID
  { id: 'tag-f03-up', santri_id: 'santri-fin-003', tipe: 'UANG_PANGKAL', nama_tagihan: 'Uang Pangkal TA 2025/2026', nominal: 3500000, nominal_dibayar: 3500000, status: 'PAID', jatuh_tempo: '2025-08-01', created_at: '2025-07-14T08:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f03-01', santri_id: 'santri-fin-003', tipe: 'SPP', nama_tagihan: 'SPP Januari 2026',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID',   jatuh_tempo: '2026-01-10', periode: 'Januari 2026',  created_at: '2026-01-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f03-02', santri_id: 'santri-fin-003', tipe: 'SPP', nama_tagihan: 'SPP Februari 2026', nominal: 750000, nominal_dibayar: 750000, status: 'PAID',   jatuh_tempo: '2026-02-10', periode: 'Februari 2026', created_at: '2026-02-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f03-03', santri_id: 'santri-fin-003', tipe: 'SPP', nama_tagihan: 'SPP Maret 2026',    nominal: 750000, nominal_dibayar: 0,       status: 'UNPAID', jatuh_tempo: '2026-03-10', periode: 'Maret 2026',    created_at: '2026-03-01T00:00:00Z', created_by: 'SYSTEM' },
  // santri-fin-004: Uang Pangkal PAID, SPP Jan PAID, Feb PAID, Mar UNPAID
  { id: 'tag-f04-up', santri_id: 'santri-fin-004', tipe: 'UANG_PANGKAL', nama_tagihan: 'Uang Pangkal TA 2025/2026', nominal: 3500000, nominal_dibayar: 3500000, status: 'PAID', jatuh_tempo: '2025-08-01', created_at: '2025-07-14T08:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f04-01', santri_id: 'santri-fin-004', tipe: 'SPP', nama_tagihan: 'SPP Januari 2026',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID',   jatuh_tempo: '2026-01-10', periode: 'Januari 2026',  created_at: '2026-01-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f04-02', santri_id: 'santri-fin-004', tipe: 'SPP', nama_tagihan: 'SPP Februari 2026', nominal: 750000, nominal_dibayar: 750000, status: 'PAID',   jatuh_tempo: '2026-02-10', periode: 'Februari 2026', created_at: '2026-02-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f04-03', santri_id: 'santri-fin-004', tipe: 'SPP', nama_tagihan: 'SPP Maret 2026',    nominal: 750000, nominal_dibayar: 0,       status: 'UNPAID', jatuh_tempo: '2026-03-10', periode: 'Maret 2026',    created_at: '2026-03-01T00:00:00Z', created_by: 'SYSTEM' },
  // santri-fin-005: Uang Pangkal PAID, SPP Jan PAID, Feb UNPAID, Mar UNPAID
  { id: 'tag-f05-up', santri_id: 'santri-fin-005', tipe: 'UANG_PANGKAL', nama_tagihan: 'Uang Pangkal TA 2024/2025', nominal: 3500000, nominal_dibayar: 3500000, status: 'PAID', jatuh_tempo: '2024-08-01', created_at: '2024-07-14T08:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f05-01', santri_id: 'santri-fin-005', tipe: 'SPP', nama_tagihan: 'SPP Januari 2026',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID',   jatuh_tempo: '2026-01-10', periode: 'Januari 2026',  created_at: '2026-01-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f05-02', santri_id: 'santri-fin-005', tipe: 'SPP', nama_tagihan: 'SPP Februari 2026', nominal: 750000, nominal_dibayar: 0,       status: 'UNPAID', jatuh_tempo: '2026-02-10', periode: 'Februari 2026', created_at: '2026-02-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f05-03', santri_id: 'santri-fin-005', tipe: 'SPP', nama_tagihan: 'SPP Maret 2026',    nominal: 750000, nominal_dibayar: 0,       status: 'UNPAID', jatuh_tempo: '2026-03-10', periode: 'Maret 2026',    created_at: '2026-03-01T00:00:00Z', created_by: 'SYSTEM' },
  // santri-fin-006: Uang Pangkal PAID, SPP Jan PAID, Feb UNPAID, Mar UNPAID
  { id: 'tag-f06-up', santri_id: 'santri-fin-006', tipe: 'UANG_PANGKAL', nama_tagihan: 'Uang Pangkal TA 2024/2025', nominal: 3500000, nominal_dibayar: 3500000, status: 'PAID', jatuh_tempo: '2024-08-01', created_at: '2024-07-14T08:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f06-01', santri_id: 'santri-fin-006', tipe: 'SPP', nama_tagihan: 'SPP Januari 2026',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID',   jatuh_tempo: '2026-01-10', periode: 'Januari 2026',  created_at: '2026-01-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f06-02', santri_id: 'santri-fin-006', tipe: 'SPP', nama_tagihan: 'SPP Februari 2026', nominal: 750000, nominal_dibayar: 0,       status: 'UNPAID', jatuh_tempo: '2026-02-10', periode: 'Februari 2026', created_at: '2026-02-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f06-03', santri_id: 'santri-fin-006', tipe: 'SPP', nama_tagihan: 'SPP Maret 2026',    nominal: 750000, nominal_dibayar: 0,       status: 'UNPAID', jatuh_tempo: '2026-03-10', periode: 'Maret 2026',    created_at: '2026-03-01T00:00:00Z', created_by: 'SYSTEM' },
  // santri-fin-007: Uang Pangkal PAID, SPP Jan PAID, Feb PAID, Mar menunggu_konfirmasi
  { id: 'tag-f07-up', santri_id: 'santri-fin-007', tipe: 'UANG_PANGKAL', nama_tagihan: 'Uang Pangkal TA 2026/2027', nominal: 3500000, nominal_dibayar: 3500000, status: 'PAID', jatuh_tempo: '2026-08-01', created_at: '2026-07-14T08:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f07-01', santri_id: 'santri-fin-007', tipe: 'SPP', nama_tagihan: 'SPP Januari 2026',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID',   jatuh_tempo: '2026-01-10', periode: 'Januari 2026',  created_at: '2026-01-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f07-02', santri_id: 'santri-fin-007', tipe: 'SPP', nama_tagihan: 'SPP Februari 2026', nominal: 750000, nominal_dibayar: 750000, status: 'PAID',   jatuh_tempo: '2026-02-10', periode: 'Februari 2026', created_at: '2026-02-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f07-03', santri_id: 'santri-fin-007', tipe: 'SPP', nama_tagihan: 'SPP Maret 2026',    nominal: 750000, nominal_dibayar: 0,       status: 'UNPAID', jatuh_tempo: '2026-03-10', periode: 'Maret 2026',    created_at: '2026-03-01T00:00:00Z', created_by: 'SYSTEM', buktiTransfer: { status: 'menunggu_konfirmasi', fileDummy: 'bukti_transfer_mar_2026.jpg' } },
  // santri-fin-008: Uang Pangkal PAID, SPP Jan PAID, Feb PARTIAL, Mar UNPAID
  { id: 'tag-f08-up', santri_id: 'santri-fin-008', tipe: 'UANG_PANGKAL', nama_tagihan: 'Uang Pangkal TA 2026/2027', nominal: 3500000, nominal_dibayar: 3500000, status: 'PAID', jatuh_tempo: '2026-08-01', created_at: '2026-07-14T08:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f08-01', santri_id: 'santri-fin-008', tipe: 'SPP', nama_tagihan: 'SPP Januari 2026',  nominal: 750000, nominal_dibayar: 750000, status: 'PAID',    jatuh_tempo: '2026-01-10', periode: 'Januari 2026',  created_at: '2026-01-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f08-02', santri_id: 'santri-fin-008', tipe: 'SPP', nama_tagihan: 'SPP Februari 2026', nominal: 750000, nominal_dibayar: 400000, status: 'PARTIAL', jatuh_tempo: '2026-02-10', periode: 'Februari 2026', created_at: '2026-02-01T00:00:00Z', created_by: 'SYSTEM' },
  { id: 'tag-f08-03', santri_id: 'santri-fin-008', tipe: 'SPP', nama_tagihan: 'SPP Maret 2026',    nominal: 750000, nominal_dibayar: 0,       status: 'UNPAID',  jatuh_tempo: '2026-03-10', periode: 'Maret 2026',    created_at: '2026-03-01T00:00:00Z', created_by: 'SYSTEM' },
]

export const pembayaran: Pembayaran[] = [
  { id: 'pay-001', tagihan_id: 'tag-001', nominal: 150000,  metode: 'QRIS',           referensi: 'QRIS-001', verified_by: 'staf-003', created_at: '2026-01-16T09:00:00Z' },
  { id: 'pay-002', tagihan_id: 'tag-002', nominal: 3500000, metode: 'VA',             referensi: 'VA-888001', verified_by: 'staf-003', created_at: '2026-02-21T10:00:00Z' },
  { id: 'pay-003', tagihan_id: 'tag-003', nominal: 750000,  metode: 'TRANSFER_MANUAL',referensi: 'TRF-12345', verified_by: 'staf-003', created_at: '2026-08-05T08:00:00Z' },
  { id: 'pay-004', tagihan_id: 'tag-004', nominal: 750000,  metode: 'WALLET',         verified_by: 'staf-003', created_at: '2026-09-03T11:00:00Z' },
  // Historis pembayaran SPP 2025 (Agustus–Desember) — 5 santri × 5 bulan = Rp 18.750.000
  { id: 'pay-h01-08', tagihan_id: 'tag-h01-08', nominal: 750000, metode: 'TUNAI',            verified_by: 'staf-003', created_at: '2025-08-08T09:00:00Z' },
  { id: 'pay-h01-09', tagihan_id: 'tag-h01-09', nominal: 750000, metode: 'TUNAI',            verified_by: 'staf-003', created_at: '2025-09-08T09:00:00Z' },
  { id: 'pay-h01-10', tagihan_id: 'tag-h01-10', nominal: 750000, metode: 'TRANSFER_MANUAL',  verified_by: 'staf-003', created_at: '2025-10-07T09:00:00Z' },
  { id: 'pay-h01-11', tagihan_id: 'tag-h01-11', nominal: 750000, metode: 'TUNAI',            verified_by: 'staf-003', created_at: '2025-11-07T09:00:00Z' },
  { id: 'pay-h01-12', tagihan_id: 'tag-h01-12', nominal: 750000, metode: 'QRIS',             verified_by: 'staf-003', created_at: '2025-12-08T09:00:00Z' },
  { id: 'pay-h02-08', tagihan_id: 'tag-h02-08', nominal: 750000, metode: 'TUNAI',            verified_by: 'staf-003', created_at: '2025-08-09T10:00:00Z' },
  { id: 'pay-h02-09', tagihan_id: 'tag-h02-09', nominal: 750000, metode: 'TRANSFER_MANUAL',  verified_by: 'staf-003', created_at: '2025-09-09T10:00:00Z' },
  { id: 'pay-h02-10', tagihan_id: 'tag-h02-10', nominal: 750000, metode: 'TUNAI',            verified_by: 'staf-003', created_at: '2025-10-09T10:00:00Z' },
  { id: 'pay-h02-11', tagihan_id: 'tag-h02-11', nominal: 750000, metode: 'TUNAI',            verified_by: 'staf-003', created_at: '2025-11-08T10:00:00Z' },
  { id: 'pay-h02-12', tagihan_id: 'tag-h02-12', nominal: 750000, metode: 'QRIS',             verified_by: 'staf-003', created_at: '2025-12-09T10:00:00Z' },
  { id: 'pay-h03-08', tagihan_id: 'tag-h03-08', nominal: 750000, metode: 'WALLET',           verified_by: 'staf-003', created_at: '2025-08-07T08:00:00Z' },
  { id: 'pay-h03-09', tagihan_id: 'tag-h03-09', nominal: 750000, metode: 'TUNAI',            verified_by: 'staf-003', created_at: '2025-09-07T08:00:00Z' },
  { id: 'pay-h03-10', tagihan_id: 'tag-h03-10', nominal: 750000, metode: 'TUNAI',            verified_by: 'staf-003', created_at: '2025-10-08T08:00:00Z' },
  { id: 'pay-h03-11', tagihan_id: 'tag-h03-11', nominal: 750000, metode: 'TRANSFER_MANUAL',  verified_by: 'staf-003', created_at: '2025-11-06T08:00:00Z' },
  { id: 'pay-h03-12', tagihan_id: 'tag-h03-12', nominal: 750000, metode: 'TUNAI',            verified_by: 'staf-003', created_at: '2025-12-07T08:00:00Z' },
  { id: 'pay-h04-08', tagihan_id: 'tag-h04-08', nominal: 750000, metode: 'TUNAI',            verified_by: 'staf-003', created_at: '2025-08-08T14:00:00Z' },
  { id: 'pay-h04-09', tagihan_id: 'tag-h04-09', nominal: 750000, metode: 'QRIS',             verified_by: 'staf-003', created_at: '2025-09-08T14:00:00Z' },
  { id: 'pay-h04-10', tagihan_id: 'tag-h04-10', nominal: 750000, metode: 'TUNAI',            verified_by: 'staf-003', created_at: '2025-10-07T14:00:00Z' },
  { id: 'pay-h04-11', tagihan_id: 'tag-h04-11', nominal: 750000, metode: 'TUNAI',            verified_by: 'staf-003', created_at: '2025-11-07T14:00:00Z' },
  { id: 'pay-h04-12', tagihan_id: 'tag-h04-12', nominal: 750000, metode: 'TRANSFER_MANUAL',  verified_by: 'staf-003', created_at: '2025-12-08T14:00:00Z' },
  { id: 'pay-h05-08', tagihan_id: 'tag-h05-08', nominal: 750000, metode: 'TUNAI',            verified_by: 'staf-003', created_at: '2025-08-10T09:00:00Z' },
  { id: 'pay-h05-09', tagihan_id: 'tag-h05-09', nominal: 750000, metode: 'TUNAI',            verified_by: 'staf-003', created_at: '2025-09-10T09:00:00Z' },
  { id: 'pay-h05-10', tagihan_id: 'tag-h05-10', nominal: 750000, metode: 'QRIS',             verified_by: 'staf-003', created_at: '2025-10-09T09:00:00Z' },
  { id: 'pay-h05-11', tagihan_id: 'tag-h05-11', nominal: 750000, metode: 'TUNAI',            verified_by: 'staf-003', created_at: '2025-11-08T09:00:00Z' },
  { id: 'pay-h05-12', tagihan_id: 'tag-h05-12', nominal: 750000, metode: 'TUNAI',            verified_by: 'staf-003', created_at: '2025-12-09T09:00:00Z' },
  // santri-fin-001
  { id: 'pay-f01-up', tagihan_id: 'tag-f01-up', nominal: 3500000, metode: 'TRANSFER_MANUAL', referensi: 'TRF-F01UP', verified_by: 'staf-003', created_at: '2026-07-20T09:00:00Z' },
  { id: 'pay-f01-01', tagihan_id: 'tag-f01-01', nominal: 750000, metode: 'TUNAI', verified_by: 'staf-003', created_at: '2026-01-08T09:00:00Z' },
  { id: 'pay-f01-02', tagihan_id: 'tag-f01-02', nominal: 750000, metode: 'TUNAI', verified_by: 'staf-003', created_at: '2026-02-05T09:00:00Z' },
  { id: 'pay-f01-03', tagihan_id: 'tag-f01-03', nominal: 750000, metode: 'WALLET', verified_by: 'staf-003', created_at: '2026-03-06T09:00:00Z' },
  // santri-fin-002
  { id: 'pay-f02-up', tagihan_id: 'tag-f02-up', nominal: 3500000, metode: 'TRANSFER_MANUAL', referensi: 'TRF-F02UP', verified_by: 'staf-003', created_at: '2026-07-20T10:00:00Z' },
  { id: 'pay-f02-01', tagihan_id: 'tag-f02-01', nominal: 750000, metode: 'TUNAI', verified_by: 'staf-003', created_at: '2026-01-09T10:00:00Z' },
  { id: 'pay-f02-02', tagihan_id: 'tag-f02-02', nominal: 750000, metode: 'QRIS',  verified_by: 'staf-003', created_at: '2026-02-07T10:00:00Z' },
  { id: 'pay-f02-03', tagihan_id: 'tag-f02-03', nominal: 750000, metode: 'TUNAI', verified_by: 'staf-003', created_at: '2026-03-07T10:00:00Z' },
  // santri-fin-003
  { id: 'pay-f03-up', tagihan_id: 'tag-f03-up', nominal: 3500000, metode: 'TRANSFER_MANUAL', referensi: 'TRF-F03UP', verified_by: 'staf-003', created_at: '2025-07-20T09:00:00Z' },
  { id: 'pay-f03-01', tagihan_id: 'tag-f03-01', nominal: 750000, metode: 'WALLET', verified_by: 'staf-003', created_at: '2026-01-08T11:00:00Z' },
  { id: 'pay-f03-02', tagihan_id: 'tag-f03-02', nominal: 750000, metode: 'TUNAI',  verified_by: 'staf-003', created_at: '2026-02-08T11:00:00Z' },
  // santri-fin-004
  { id: 'pay-f04-up', tagihan_id: 'tag-f04-up', nominal: 3500000, metode: 'TRANSFER_MANUAL', referensi: 'TRF-F04UP', verified_by: 'staf-003', created_at: '2025-07-21T09:00:00Z' },
  { id: 'pay-f04-01', tagihan_id: 'tag-f04-01', nominal: 750000, metode: 'TUNAI', verified_by: 'staf-003', created_at: '2026-01-09T09:30:00Z' },
  { id: 'pay-f04-02', tagihan_id: 'tag-f04-02', nominal: 750000, metode: 'QRIS',  verified_by: 'staf-003', created_at: '2026-02-09T09:30:00Z' },
  // santri-fin-005
  { id: 'pay-f05-up', tagihan_id: 'tag-f05-up', nominal: 3500000, metode: 'TRANSFER_MANUAL', referensi: 'TRF-F05UP', verified_by: 'staf-003', created_at: '2024-07-20T09:00:00Z' },
  { id: 'pay-f05-01', tagihan_id: 'tag-f05-01', nominal: 750000, metode: 'WALLET', verified_by: 'staf-003', created_at: '2026-01-07T08:00:00Z' },
  // santri-fin-006
  { id: 'pay-f06-up', tagihan_id: 'tag-f06-up', nominal: 3500000, metode: 'TRANSFER_MANUAL', referensi: 'TRF-F06UP', verified_by: 'staf-003', created_at: '2024-07-21T09:00:00Z' },
  { id: 'pay-f06-01', tagihan_id: 'tag-f06-01', nominal: 750000, metode: 'TUNAI', verified_by: 'staf-003', created_at: '2026-01-08T14:00:00Z' },
  // santri-fin-007
  { id: 'pay-f07-up', tagihan_id: 'tag-f07-up', nominal: 3500000, metode: 'TRANSFER_MANUAL', referensi: 'TRF-F07UP', verified_by: 'staf-003', created_at: '2026-07-22T09:00:00Z' },
  { id: 'pay-f07-01', tagihan_id: 'tag-f07-01', nominal: 750000, metode: 'TUNAI', verified_by: 'staf-003', created_at: '2026-01-10T09:00:00Z' },
  { id: 'pay-f07-02', tagihan_id: 'tag-f07-02', nominal: 750000, metode: 'QRIS',  verified_by: 'staf-003', created_at: '2026-02-10T09:00:00Z' },
  // santri-fin-008
  { id: 'pay-f08-up', tagihan_id: 'tag-f08-up', nominal: 3500000, metode: 'TRANSFER_MANUAL', referensi: 'TRF-F08UP', verified_by: 'staf-003', created_at: '2026-07-22T10:00:00Z' },
  { id: 'pay-f08-01', tagihan_id: 'tag-f08-01', nominal: 750000, metode: 'TUNAI',  verified_by: 'staf-003', created_at: '2026-01-10T10:00:00Z' },
  { id: 'pay-f08-02', tagihan_id: 'tag-f08-02', nominal: 400000, metode: 'WALLET', verified_by: 'staf-003', created_at: '2026-02-10T10:00:00Z' },
  // Historis pembayaran SPP Juli 2025 — 5 santri (melengkapi Aug-Des)
  { id: 'pay-h01-07', tagihan_id: 'tag-h01-07', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-07-08T09:00:00Z' },
  { id: 'pay-h02-07', tagihan_id: 'tag-h02-07', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-07-09T10:00:00Z' },
  { id: 'pay-h03-07', tagihan_id: 'tag-h03-07', nominal: 750000, metode: 'WALLET',          verified_by: 'staf-003', created_at: '2025-07-07T08:00:00Z' },
  { id: 'pay-h04-07', tagihan_id: 'tag-h04-07', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-07-08T14:00:00Z' },
  { id: 'pay-h05-07', tagihan_id: 'tag-h05-07', nominal: 750000, metode: 'QRIS',            verified_by: 'staf-003', created_at: '2025-07-10T09:00:00Z' },
  // Historis pembayaran SPP Jul-Des 2025 — santri-001
  { id: 'pay-s01-07', tagihan_id: 'tag-s01-07', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-07-08T09:00:00Z' },
  { id: 'pay-s01-08', tagihan_id: 'tag-s01-08', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-08-08T09:00:00Z' },
  { id: 'pay-s01-09', tagihan_id: 'tag-s01-09', nominal: 750000, metode: 'TRANSFER_MANUAL', verified_by: 'staf-003', created_at: '2025-09-07T09:00:00Z' },
  { id: 'pay-s01-10', tagihan_id: 'tag-s01-10', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-10-08T09:00:00Z' },
  { id: 'pay-s01-11', tagihan_id: 'tag-s01-11', nominal: 750000, metode: 'QRIS',            verified_by: 'staf-003', created_at: '2025-11-07T09:00:00Z' },
  { id: 'pay-s01-12', tagihan_id: 'tag-s01-12', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-12-08T09:00:00Z' },
  // Historis pembayaran SPP Jul-Des 2025 — santri-fin-001
  { id: 'pay-s02-07', tagihan_id: 'tag-s02-07', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-07-09T10:00:00Z' },
  { id: 'pay-s02-08', tagihan_id: 'tag-s02-08', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-08-09T10:00:00Z' },
  { id: 'pay-s02-09', tagihan_id: 'tag-s02-09', nominal: 750000, metode: 'TRANSFER_MANUAL', verified_by: 'staf-003', created_at: '2025-09-09T10:00:00Z' },
  { id: 'pay-s02-10', tagihan_id: 'tag-s02-10', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-10-09T10:00:00Z' },
  { id: 'pay-s02-11', tagihan_id: 'tag-s02-11', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-11-08T10:00:00Z' },
  { id: 'pay-s02-12', tagihan_id: 'tag-s02-12', nominal: 750000, metode: 'QRIS',            verified_by: 'staf-003', created_at: '2025-12-09T10:00:00Z' },
  // Historis pembayaran SPP Jul-Des 2025 — santri-fin-002
  { id: 'pay-s03-07', tagihan_id: 'tag-s03-07', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-07-07T08:00:00Z' },
  { id: 'pay-s03-08', tagihan_id: 'tag-s03-08', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-08-07T08:00:00Z' },
  { id: 'pay-s03-09', tagihan_id: 'tag-s03-09', nominal: 750000, metode: 'TRANSFER_MANUAL', verified_by: 'staf-003', created_at: '2025-09-08T08:00:00Z' },
  { id: 'pay-s03-10', tagihan_id: 'tag-s03-10', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-10-07T08:00:00Z' },
  { id: 'pay-s03-11', tagihan_id: 'tag-s03-11', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-11-06T08:00:00Z' },
  { id: 'pay-s03-12', tagihan_id: 'tag-s03-12', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-12-07T08:00:00Z' },
  // Historis pembayaran SPP Jul-Des 2025 — santri-fin-008
  { id: 'pay-s04-07', tagihan_id: 'tag-s04-07', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-07-10T10:00:00Z' },
  { id: 'pay-s04-08', tagihan_id: 'tag-s04-08', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-08-08T10:00:00Z' },
  { id: 'pay-s04-09', tagihan_id: 'tag-s04-09', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-09-08T10:00:00Z' },
  { id: 'pay-s04-10', tagihan_id: 'tag-s04-10', nominal: 750000, metode: 'TRANSFER_MANUAL', verified_by: 'staf-003', created_at: '2025-10-07T10:00:00Z' },
  { id: 'pay-s04-11', tagihan_id: 'tag-s04-11', nominal: 750000, metode: 'TUNAI',           verified_by: 'staf-003', created_at: '2025-11-07T10:00:00Z' },
  { id: 'pay-s04-12', tagihan_id: 'tag-s04-12', nominal: 750000, metode: 'QRIS',            verified_by: 'staf-003', created_at: '2025-12-08T10:00:00Z' },
]

const mutasiWallet001: MutasiWallet[] = [
  { id: 'mut-001-1', walletId: 'wallet-001', tanggal: '2026-08-01T08:00:00Z', nominal: 1000000, tipe: 'masuk', label: 'Top-up via teller', isVerified: true },
  { id: 'mut-001-2', walletId: 'wallet-001', tanggal: '2026-08-15T12:00:00Z', nominal: 125000,  tipe: 'keluar', label: 'Pembelian kantin',   isVerified: true },
  { id: 'mut-001-3', walletId: 'wallet-001', tanggal: '2026-09-03T11:00:00Z', nominal: 750000,  tipe: 'keluar', label: 'Bayar SPP September 2026', isVerified: true },
  { id: 'mut-001-4', walletId: 'wallet-001', tanggal: '2026-09-10T09:00:00Z', nominal: 500000,  tipe: 'masuk', label: 'Top-up via teller',  isVerified: true },
  { id: 'mut-001-5', walletId: 'wallet-001', tanggal: '2026-09-20T14:00:00Z', nominal: 500000,  tipe: 'keluar', label: 'Pembelian koperasi', isVerified: false },
]

export const wallet: WalletSantri[] = [
  { id: 'wallet-001', santri_id: 'santri-001', saldo: 125000, status: 'AKTIF', updated_at: '2026-09-20T14:00:00Z', mutasi: mutasiWallet001 },
  { id: 'wallet-f01', santri_id: 'santri-fin-001', saldo: 250000, status: 'AKTIF', updated_at: '2026-03-10T09:00:00Z', mutasi: [
    { id: 'mut-f01-1', walletId: 'wallet-f01', tanggal: '2026-01-15T08:00:00Z', nominal: 300000, tipe: 'masuk',  label: 'Top-up via teller' },
    { id: 'mut-f01-2', walletId: 'wallet-f01', tanggal: '2026-02-01T12:00:00Z', nominal: 25000,  tipe: 'keluar', label: 'Pembelian kantin' },
    { id: 'mut-f01-3', walletId: 'wallet-f01', tanggal: '2026-03-06T09:00:00Z', nominal: 750000, tipe: 'keluar', label: 'Bayar SPP Maret 2026', refId: 'pay-f01-03' },
    { id: 'mut-f01-4', walletId: 'wallet-f01', tanggal: '2026-03-08T10:00:00Z', nominal: 725000, tipe: 'masuk',  label: 'Top-up via teller' },
  ]},
  { id: 'wallet-f02', santri_id: 'santri-fin-002', saldo: 175000, status: 'AKTIF', updated_at: '2026-03-09T10:00:00Z', mutasi: [
    { id: 'mut-f02-1', walletId: 'wallet-f02', tanggal: '2026-01-10T08:00:00Z', nominal: 500000, tipe: 'masuk',  label: 'Top-up via teller' },
    { id: 'mut-f02-2', walletId: 'wallet-f02', tanggal: '2026-02-05T13:00:00Z', nominal: 45000,  tipe: 'keluar', label: 'Pembelian bakery' },
    { id: 'mut-f02-3', walletId: 'wallet-f02', tanggal: '2026-02-20T11:00:00Z', nominal: 280000, tipe: 'keluar', label: 'Pembelian koperasi' },
  ]},
  { id: 'wallet-f03', santri_id: 'santri-fin-003', saldo: 320000, status: 'AKTIF', updated_at: '2026-03-05T11:00:00Z', mutasi: [
    { id: 'mut-f03-1', walletId: 'wallet-f03', tanggal: '2026-01-08T08:00:00Z', nominal: 750000, tipe: 'keluar', label: 'Bayar SPP Januari 2026', refId: 'pay-f03-01' },
    { id: 'mut-f03-2', walletId: 'wallet-f03', tanggal: '2026-01-05T09:00:00Z', nominal: 1000000, tipe: 'masuk', label: 'Top-up via teller' },
    { id: 'mut-f03-3', walletId: 'wallet-f03', tanggal: '2026-02-10T14:00:00Z', nominal: 80000,  tipe: 'keluar', label: 'Pembelian kantin' },
    { id: 'mut-f03-4', walletId: 'wallet-f03', tanggal: '2026-03-02T09:00:00Z', nominal: 150000, tipe: 'masuk',  label: 'Top-up via teller' },
  ]},
  { id: 'wallet-f04', santri_id: 'santri-fin-004', saldo: 90000, status: 'AKTIF', updated_at: '2026-03-01T10:00:00Z', mutasi: [
    { id: 'mut-f04-1', walletId: 'wallet-f04', tanggal: '2026-01-12T09:00:00Z', nominal: 200000, tipe: 'masuk',  label: 'Top-up via teller' },
    { id: 'mut-f04-2', walletId: 'wallet-f04', tanggal: '2026-01-28T15:00:00Z', nominal: 55000,  tipe: 'keluar', label: 'Pembelian bakery' },
    { id: 'mut-f04-3', walletId: 'wallet-f04', tanggal: '2026-02-15T11:00:00Z', nominal: 55000,  tipe: 'keluar', label: 'Pembelian kantin' },
  ]},
  { id: 'wallet-f05', santri_id: 'santri-fin-005', saldo: 50000, status: 'AKTIF', updated_at: '2026-02-20T12:00:00Z', mutasi: [
    { id: 'mut-f05-1', walletId: 'wallet-f05', tanggal: '2026-01-07T08:00:00Z', nominal: 750000, tipe: 'keluar', label: 'Bayar SPP Januari 2026', refId: 'pay-f05-01' },
    { id: 'mut-f05-2', walletId: 'wallet-f05', tanggal: '2026-01-05T09:00:00Z', nominal: 800000, tipe: 'masuk',  label: 'Top-up via teller' },
    { id: 'mut-f05-3', walletId: 'wallet-f05', tanggal: '2026-02-20T12:00:00Z', nominal: 40000,  tipe: 'keluar', label: 'Pembelian koperasi' },
  ]},
  { id: 'wallet-f06', santri_id: 'santri-fin-006', saldo: 130000, status: 'AKTIF', updated_at: '2026-03-03T09:00:00Z', mutasi: [
    { id: 'mut-f06-1', walletId: 'wallet-f06', tanggal: '2026-01-08T14:00:00Z', nominal: 750000, tipe: 'keluar', label: 'Bayar SPP Januari 2026', refId: 'pay-f06-01' },
    { id: 'mut-f06-2', walletId: 'wallet-f06', tanggal: '2026-01-06T10:00:00Z', nominal: 880000, tipe: 'masuk',  label: 'Top-up via teller' },
    { id: 'mut-f06-3', walletId: 'wallet-f06', tanggal: '2026-03-03T09:00:00Z', nominal: 55000,  tipe: 'keluar', label: 'Pembelian bakery' },
    { id: 'mut-f06-4', walletId: 'wallet-f06', tanggal: '2026-03-01T10:00:00Z', nominal: 55000,  tipe: 'masuk',  label: 'Top-up via teller' },
  ]},
  { id: 'wallet-f07', santri_id: 'santri-fin-007', saldo: 480000, status: 'AKTIF', updated_at: '2026-03-11T08:00:00Z', mutasi: [
    { id: 'mut-f07-1', walletId: 'wallet-f07', tanggal: '2026-01-15T09:00:00Z', nominal: 500000, tipe: 'masuk',  label: 'Top-up via teller' },
    { id: 'mut-f07-2', walletId: 'wallet-f07', tanggal: '2026-02-01T12:00:00Z', nominal: 20000,  tipe: 'keluar', label: 'Pembelian kantin' },
    { id: 'mut-f07-3', walletId: 'wallet-f07', tanggal: '2026-03-10T09:00:00Z', nominal: 500000, tipe: 'masuk',  label: 'Top-up via teller' },
    { id: 'mut-f07-4', walletId: 'wallet-f07', tanggal: '2026-03-11T08:00:00Z', nominal: 50000,  tipe: 'keluar', label: 'Pembelian koperasi' },
  ]},
  { id: 'wallet-f08', santri_id: 'santri-fin-008', saldo: 60000, status: 'AKTIF', updated_at: '2026-02-10T10:00:00Z', mutasi: [
    { id: 'mut-f08-1', walletId: 'wallet-f08', tanggal: '2026-01-20T08:00:00Z', nominal: 500000, tipe: 'masuk',  label: 'Top-up via teller' },
    { id: 'mut-f08-2', walletId: 'wallet-f08', tanggal: '2026-02-05T13:00:00Z', nominal: 40000,  tipe: 'keluar', label: 'Pembelian kantin' },
    { id: 'mut-f08-3', walletId: 'wallet-f08', tanggal: '2026-02-10T10:00:00Z', nominal: 400000, tipe: 'keluar', label: 'Bayar sebagian SPP Februari 2026', refId: 'pay-f08-02' },
  ]},
]

export const transaksiWallet: TransaksiWallet[] = [
  { id: 'tw-001', wallet_id: 'wallet-001', tipe: 'TOPUP',  nominal: 1000000, keterangan: 'Top-up via teller', created_by: 'staf-003', created_at: '2026-08-01T08:00:00Z' },
  { id: 'tw-002', wallet_id: 'wallet-001', tipe: 'DEBIT',  nominal: 125000,  keterangan: 'Pembelian kantin',   referensi_pos: 'pos-001', created_by: 'staf-007', created_at: '2026-08-15T12:00:00Z' },
  { id: 'tw-003', wallet_id: 'wallet-001', tipe: 'DEBIT',  nominal: 750000,  keterangan: 'Bayar SPP Sep 2026', created_by: 'staf-003', created_at: '2026-09-03T11:00:00Z' },
  { id: 'tw-004', wallet_id: 'wallet-001', tipe: 'TOPUP',  nominal: 500000,  keterangan: 'Top-up via teller', created_by: 'staf-003', created_at: '2026-09-10T09:00:00Z' },
  { id: 'tw-005', wallet_id: 'wallet-001', tipe: 'DEBIT',  nominal: 500000,  keterangan: 'Pembelian koperasi', referensi_pos: 'pos-002', created_by: 'staf-007', created_at: '2026-09-20T14:00:00Z' },
]

// ─── FINANCE EXTENDED ─────────────────────────────────────────────────────────

export const kategoriPengeluaran: KategoriPengeluaran[] = [
  { id: 'katpel-1', nama: 'Gaji & Tunjangan',  isDefault: true },
  { id: 'katpel-2', nama: 'Operasional',        isDefault: true },
  { id: 'katpel-3', nama: 'Pemeliharaan',       isDefault: true },
  { id: 'katpel-4', nama: 'Konsumsi',           isDefault: true },
  { id: 'katpel-5', nama: 'Logistik',           isDefault: true },
  { id: 'katpel-6', nama: 'Pengadaan Aset',     isDefault: true },
  { id: 'katpel-7', nama: 'Lain-lain',          isDefault: true },
]

export const pengeluaran: Pengeluaran[] = [
  { id: 'pel-001', tanggal: '2026-01-31', kategoriId: 'katpel-1', nominal: 45000000, keterangan: 'Gaji & tunjangan guru Januari 2026',    metodeBayar: 'Transfer', dicatatOleh: 'staf-003' },
  { id: 'pel-002', tanggal: '2026-02-05', kategoriId: 'katpel-2', nominal: 3200000,  keterangan: 'Tagihan listrik Februari 2026',         metodeBayar: 'Transfer', dicatatOleh: 'staf-003' },
  { id: 'pel-003', tanggal: '2026-02-10', kategoriId: 'katpel-3', nominal: 1500000,  keterangan: 'Pemeliharaan AC aula serbaguna',         metodeBayar: 'Tunai',    dicatatOleh: 'staf-003' },
  { id: 'pel-004', tanggal: '2026-02-14', kategoriId: 'katpel-4', nominal: 850000,   keterangan: 'Konsumsi rapat koordinasi yayasan',      metodeBayar: 'Tunai',    dicatatOleh: 'staf-003' },
  { id: 'pel-005', tanggal: '2026-02-18', kategoriId: 'katpel-2', nominal: 650000,   keterangan: 'Pembelian alat tulis kantor',            metodeBayar: 'Tunai',    dicatatOleh: 'staf-003' },
  { id: 'pel-006', tanggal: '2026-02-22', kategoriId: 'katpel-5', nominal: 1200000,  keterangan: 'Logistik pengiriman bahan konsinyasi',   metodeBayar: 'Transfer', dicatatOleh: 'staf-003' },
  { id: 'pel-007', tanggal: '2026-02-28', kategoriId: 'katpel-1', nominal: 45000000, keterangan: 'Gaji & tunjangan guru Februari 2026',   metodeBayar: 'Transfer', dicatatOleh: 'staf-003' },
  { id: 'pel-008', tanggal: '2026-03-03', kategoriId: 'katpel-6', nominal: 8500000,  keterangan: 'Pengadaan meja & kursi kelas baru',      metodeBayar: 'Transfer', dicatatOleh: 'staf-003' },
  { id: 'pel-009', tanggal: '2026-03-07', kategoriId: 'katpel-2', nominal: 2900000,  keterangan: 'Tagihan listrik Maret 2026',             metodeBayar: 'Transfer', dicatatOleh: 'staf-003' },
  { id: 'pel-010', tanggal: '2026-03-10', kategoriId: 'katpel-4', nominal: 1350000,  keterangan: 'Konsumsi kegiatan PPSB gelombang 2',    metodeBayar: 'Tunai',    dicatatOleh: 'staf-003' },
]

export const programWakaf: ProgramWakaf[] = [
  { id: 'prog-wakaf-001', nama: 'Pembangunan Masjid Al-Madinah',   deskripsi: 'Program pembangunan masjid utama pesantren berkapasitas 2000 jamaah', target: 500000000, terkumpul: 275500000, status: 'aktif', createdAt: '2025-06-01T00:00:00Z' },
  { id: 'prog-wakaf-002', nama: 'Beasiswa Santri Berprestasi',      deskripsi: 'Dana beasiswa bagi santri berprestasi dari keluarga kurang mampu',      target: 100000000, terkumpul: 35000000,  status: 'aktif', createdAt: '2025-09-01T00:00:00Z' },
  { id: 'prog-wakaf-003', nama: 'Pengembangan Perpustakaan',        deskripsi: 'Pengadaan buku dan renovasi ruang perpustakaan digital pesantren',       target: 75000000,  terkumpul: 0,         status: 'aktif', createdAt: '2026-03-01T00:00:00Z' },
]

export const donasiWakaf: DonasiWakaf[] = [
  { id: 'don-001', programId: 'prog-wakaf-001', namaDonatur: 'Haji Sulaiman',       nominal: 100000000, tanggal: '2025-07-01', metodeBayar: 'Transfer', catatan: 'Semoga menjadi amal jariyah' },
  { id: 'don-002', programId: 'prog-wakaf-001', namaDonatur: 'Ir. Budi Santoso',    nominal: 75000000,  tanggal: '2025-08-15', metodeBayar: 'Transfer' },
  { id: 'don-003', programId: 'prog-wakaf-001', namaDonatur: 'H. Ahmad Faisal',     nominal: 50000000,  tanggal: '2025-10-01', metodeBayar: 'Transfer', catatan: 'Dari keluarga besar Faisal' },
  { id: 'don-004', programId: 'prog-wakaf-001', namaDonatur: 'Ibu Siti Mariam',     nominal: 25000000,  tanggal: '2025-11-20', metodeBayar: 'Tunai' },
  { id: 'don-005', programId: 'prog-wakaf-001', namaDonatur: 'Anonim',              nominal: 25500000,  tanggal: '2026-01-10', metodeBayar: 'Transfer' },
  { id: 'don-006', programId: 'prog-wakaf-002', namaDonatur: 'Dr. Wahyu Hidayat',   nominal: 20000000,  tanggal: '2025-10-05', metodeBayar: 'Transfer', catatan: 'Untuk santri MTs berprestasi' },
  { id: 'don-007', programId: 'prog-wakaf-002', namaDonatur: 'Ustaz Ridwan',        nominal: 10000000,  tanggal: '2025-11-01', metodeBayar: 'Tunai' },
  { id: 'don-008', programId: 'prog-wakaf-002', namaDonatur: 'Ibu Nurul Aini',      nominal: 5000000,   tanggal: '2026-02-14', metodeBayar: 'QRIS' },
]

export const anggaranBulanan: AnggaranBulanan[] = [
  // Januari 2026
  { id: 'ang-jan-1', periode: '2026-01', kategoriId: 'katpel-1', anggaran: 50000000 },
  { id: 'ang-jan-2', periode: '2026-01', kategoriId: 'katpel-2', anggaran: 5000000  },
  { id: 'ang-jan-3', periode: '2026-01', kategoriId: 'katpel-3', anggaran: 3000000  },
  { id: 'ang-jan-4', periode: '2026-01', kategoriId: 'katpel-4', anggaran: 2000000  },
  { id: 'ang-jan-5', periode: '2026-01', kategoriId: 'katpel-5', anggaran: 2500000  },
  { id: 'ang-jan-6', periode: '2026-01', kategoriId: 'katpel-6', anggaran: 10000000 },
  { id: 'ang-jan-7', periode: '2026-01', kategoriId: 'katpel-7', anggaran: 1000000  },
  // Februari 2026
  { id: 'ang-feb-1', periode: '2026-02', kategoriId: 'katpel-1', anggaran: 50000000 },
  { id: 'ang-feb-2', periode: '2026-02', kategoriId: 'katpel-2', anggaran: 5000000  },
  { id: 'ang-feb-3', periode: '2026-02', kategoriId: 'katpel-3', anggaran: 3000000  },
  { id: 'ang-feb-4', periode: '2026-02', kategoriId: 'katpel-4', anggaran: 2000000  },
  { id: 'ang-feb-5', periode: '2026-02', kategoriId: 'katpel-5', anggaran: 2500000  },
  { id: 'ang-feb-6', periode: '2026-02', kategoriId: 'katpel-6', anggaran: 10000000 },
  { id: 'ang-feb-7', periode: '2026-02', kategoriId: 'katpel-7', anggaran: 1000000  },
  // Maret 2026
  { id: 'ang-mar-1', periode: '2026-03', kategoriId: 'katpel-1', anggaran: 50000000 },
  { id: 'ang-mar-2', periode: '2026-03', kategoriId: 'katpel-2', anggaran: 5000000  },
  { id: 'ang-mar-3', periode: '2026-03', kategoriId: 'katpel-3', anggaran: 3000000  },
  { id: 'ang-mar-4', periode: '2026-03', kategoriId: 'katpel-4', anggaran: 2000000  },
  { id: 'ang-mar-5', periode: '2026-03', kategoriId: 'katpel-5', anggaran: 2500000  },
  { id: 'ang-mar-6', periode: '2026-03', kategoriId: 'katpel-6', anggaran: 10000000 },
  { id: 'ang-mar-7', periode: '2026-03', kategoriId: 'katpel-7', anggaran: 1000000  },
]

export const jurnalAkuntansi: JurnalAkuntansi[] = [
  // Pembayaran tagihan — Debit 1001 (Kas Tunai), Kredit 4001 (Pendapatan SPP)
  { id: 'jurnal-001', tanggal: '2026-01-08', keterangan: 'Terima SPP Januari - santri-fin-001', debit: '1001', kredit: '4001', nominal: 750000, refId: 'pay-f01-01', refType: 'pembayaran_tagihan' },
  { id: 'jurnal-002', tanggal: '2026-01-09', keterangan: 'Terima SPP Januari - santri-fin-002', debit: '1001', kredit: '4001', nominal: 750000, refId: 'pay-f02-01', refType: 'pembayaran_tagihan' },
  { id: 'jurnal-003', tanggal: '2026-01-08', keterangan: 'Terima SPP Januari - santri-fin-003', debit: '1001', kredit: '4001', nominal: 750000, refId: 'pay-f03-01', refType: 'pembayaran_tagihan' },
  { id: 'jurnal-004', tanggal: '2026-01-09', keterangan: 'Terima SPP Januari - santri-fin-004', debit: '1001', kredit: '4001', nominal: 750000, refId: 'pay-f04-01', refType: 'pembayaran_tagihan' },
  { id: 'jurnal-005', tanggal: '2026-01-07', keterangan: 'Terima SPP Januari - santri-fin-005', debit: '1001', kredit: '4001', nominal: 750000, refId: 'pay-f05-01', refType: 'pembayaran_tagihan' },
  { id: 'jurnal-006', tanggal: '2026-01-08', keterangan: 'Terima SPP Januari - santri-fin-006', debit: '1001', kredit: '4001', nominal: 750000, refId: 'pay-f06-01', refType: 'pembayaran_tagihan' },
  { id: 'jurnal-007', tanggal: '2026-02-05', keterangan: 'Terima SPP Februari - santri-fin-001', debit: '1001', kredit: '4001', nominal: 750000, refId: 'pay-f01-02', refType: 'pembayaran_tagihan' },
  { id: 'jurnal-008', tanggal: '2026-02-07', keterangan: 'Terima SPP Februari - santri-fin-002', debit: '1001', kredit: '4001', nominal: 750000, refId: 'pay-f02-02', refType: 'pembayaran_tagihan' },
  { id: 'jurnal-009', tanggal: '2026-02-08', keterangan: 'Terima SPP Februari - santri-fin-003', debit: '1001', kredit: '4001', nominal: 750000, refId: 'pay-f03-02', refType: 'pembayaran_tagihan' },
  { id: 'jurnal-010', tanggal: '2026-02-09', keterangan: 'Terima SPP Februari - santri-fin-004', debit: '1001', kredit: '4001', nominal: 750000, refId: 'pay-f04-02', refType: 'pembayaran_tagihan' },
  { id: 'jurnal-011', tanggal: '2026-02-10', keterangan: 'Terima sebagian SPP Februari - santri-fin-008', debit: '1001', kredit: '4001', nominal: 400000, refId: 'pay-f08-02', refType: 'pembayaran_tagihan' },
  { id: 'jurnal-012', tanggal: '2026-03-06', keterangan: 'Terima SPP Maret - santri-fin-001', debit: '1001', kredit: '4001', nominal: 750000, refId: 'pay-f01-03', refType: 'pembayaran_tagihan' },
  { id: 'jurnal-013', tanggal: '2026-03-07', keterangan: 'Terima SPP Maret - santri-fin-002', debit: '1001', kredit: '4001', nominal: 750000, refId: 'pay-f02-03', refType: 'pembayaran_tagihan' },
  // Pengeluaran — Kredit 1001 (Kas Tunai)
  { id: 'jurnal-014', tanggal: '2026-01-31', keterangan: 'Gaji & tunjangan guru Januari 2026',    debit: '5001', kredit: '1001', nominal: 45000000, refId: 'pel-001', refType: 'pengeluaran' },
  { id: 'jurnal-015', tanggal: '2026-02-05', keterangan: 'Tagihan listrik Februari 2026',         debit: '5002', kredit: '1001', nominal: 3200000,  refId: 'pel-002', refType: 'pengeluaran' },
  { id: 'jurnal-016', tanggal: '2026-02-10', keterangan: 'Pemeliharaan AC aula serbaguna',        debit: '5005', kredit: '1001', nominal: 1500000,  refId: 'pel-003', refType: 'pengeluaran' },
  { id: 'jurnal-017', tanggal: '2026-02-14', keterangan: 'Konsumsi rapat yayasan',               debit: '5003', kredit: '1001', nominal: 850000,   refId: 'pel-004', refType: 'pengeluaran' },
  { id: 'jurnal-018', tanggal: '2026-02-28', keterangan: 'Gaji & tunjangan guru Februari 2026',   debit: '5001', kredit: '1001', nominal: 45000000, refId: 'pel-007', refType: 'pengeluaran' },
  { id: 'jurnal-019', tanggal: '2026-03-03', keterangan: 'Pengadaan meja & kursi kelas baru',    debit: '5007', kredit: '1001', nominal: 8500000,  refId: 'pel-008', refType: 'pengeluaran' },
  { id: 'jurnal-020', tanggal: '2026-03-07', keterangan: 'Tagihan listrik Maret 2026',           debit: '5002', kredit: '1001', nominal: 2900000,  refId: 'pel-009', refType: 'pengeluaran' },
  // Top-up wallet — Debit 1001 (Kas Tunai), Kredit 2101 (Dana Titipan Orang Tua)
  { id: 'jurnal-021', tanggal: '2026-01-15', keterangan: 'Top-up wallet santri-fin-001', debit: '1001', kredit: '2101', nominal: 300000, refId: 'mut-f01-1', refType: 'topup_wallet' },
  { id: 'jurnal-022', tanggal: '2026-01-10', keterangan: 'Top-up wallet santri-fin-002', debit: '1001', kredit: '2101', nominal: 500000, refId: 'mut-f02-1', refType: 'topup_wallet' },
  // Donasi wakaf — Debit 1001 (Kas Tunai), Kredit 6001/6002 (Dana Khusus)
  { id: 'jurnal-023', tanggal: '2025-07-01', keterangan: 'Donasi wakaf Masjid Al-Madinah - Haji Sulaiman',   debit: '1001', kredit: '6001', nominal: 100000000, refId: 'don-001', refType: 'donasi_wakaf' },
  { id: 'jurnal-024', tanggal: '2025-10-05', keterangan: 'Donasi wakaf Beasiswa - Dr. Wahyu Hidayat',        debit: '1001', kredit: '6002', nominal: 20000000,  refId: 'don-006', refType: 'donasi_wakaf' },
]

// ─── COMMERCE ────────────────────────────────────────────────────────────────

export const outlet: Outlet[] = [
  { id: 'outlet-001', nama: 'Kantin Santri',      tipe: 'KANTIN',   lokasi: 'Gedung Makan Lt. 1',        aktif: true, status: 'BUKA',   kasirAktif: 'staf-003', deskripsi: 'Kantin utama pesantren untuk makan sehari-hari santri', createdAt: '2025-07-01T00:00:00Z' },
  { id: 'outlet-002', nama: 'Koperasi Al-Madinah',tipe: 'KOPERASI', lokasi: 'Gedung Serba Guna Lt. 1',   aktif: true, status: 'BUKA',   kasirAktif: 'staf-004', deskripsi: 'Koperasi santri untuk kebutuhan alat tulis dan perlengkapan', createdAt: '2025-07-01T00:00:00Z' },
]

export const produk: Produk[] = [
  // Kantin Santri
  { id: 'prod-001', outlet_id: 'outlet-001', nama: 'Nasi Putih',         harga_beli: 1500,  harga_jual: 3000,  hargaPokok: 1500,  stok: 100, stok_minimum: 20, kategori: 'MAKANAN',    satuan: 'PCS', aktif: true, barcode: '8991234000010', created_at: '2025-07-01T00:00:00Z' },
  { id: 'prod-002', outlet_id: 'outlet-001', nama: 'Ayam Goreng',        harga_beli: 5000,  harga_jual: 8000,  hargaPokok: 5000,  stok: 50,  stok_minimum: 10, kategori: 'MAKANAN',    satuan: 'PCS', aktif: true, barcode: '8991234000020', created_at: '2025-07-01T00:00:00Z' },
  { id: 'prod-003', outlet_id: 'outlet-001', nama: 'Sayur Bayam',        harga_beli: 2000,  harga_jual: 4000,  hargaPokok: 2000,  stok: 60,  stok_minimum: 10, kategori: 'MAKANAN',    satuan: 'PCS', aktif: true, created_at: '2025-07-01T00:00:00Z' },
  { id: 'prod-004', outlet_id: 'outlet-001', nama: 'Es Teh Manis',       harga_beli: 1000,  harga_jual: 3000,  hargaPokok: 1000,  stok: 200, stok_minimum: 30, kategori: 'MINUMAN',    satuan: 'PCS', aktif: true, barcode: '8991234000040', created_at: '2025-07-01T00:00:00Z' },
  { id: 'prod-005', outlet_id: 'outlet-001', nama: 'Air Mineral 600ml',  harga_beli: 2000,  harga_jual: 4000,  hargaPokok: 2000,  stok: 150, stok_minimum: 20, kategori: 'MINUMAN',    satuan: 'PCS', aktif: true, barcode: '8991234000050', created_at: '2025-07-01T00:00:00Z' },
  { id: 'prod-006', outlet_id: 'outlet-001', nama: 'Gorengan',           harga_beli: 800,   harga_jual: 2000,  hargaPokok: 800,   stok: 80,  stok_minimum: 15, kategori: 'MAKANAN',    satuan: 'PCS', aktif: true, created_at: '2025-07-01T00:00:00Z' },
  { id: 'prod-007', outlet_id: 'outlet-001', nama: 'Kerupuk',            harga_beli: 500,   harga_jual: 1000,  hargaPokok: 500,   stok: 200, stok_minimum: 30, kategori: 'MAKANAN',    satuan: 'PCS', aktif: true, created_at: '2025-07-01T00:00:00Z' },
  { id: 'prod-008', outlet_id: 'outlet-001', nama: 'Susu Kotak',         harga_beli: 4000,  harga_jual: 6000,  hargaPokok: 4000,  stok: 4,   stok_minimum: 15, kategori: 'MINUMAN',    satuan: 'PCS', aktif: true, isConsignment: true, mitraId: 'mitra-001', komisiPersen: 20, stok_titip: 60, stok_terjual: 56, created_at: '2025-07-01T00:00:00Z' },
  // Koperasi Al-Madinah
  { id: 'prod-009', outlet_id: 'outlet-002', nama: 'Sabun Mandi',        harga_beli: 3000,  harga_jual: 5000,  hargaPokok: 3000,  stok: 80,  stok_minimum: 15, kategori: 'KEBERSIHAN', satuan: 'PCS', aktif: true, barcode: '8991234000090', created_at: '2025-07-01T00:00:00Z' },
  { id: 'prod-010', outlet_id: 'outlet-002', nama: 'Pasta Gigi',         harga_beli: 8000,  harga_jual: 12000, hargaPokok: 8000,  stok: 50,  stok_minimum: 10, kategori: 'KEBERSIHAN', satuan: 'PCS', aktif: true, barcode: '8991234000100', created_at: '2025-07-01T00:00:00Z' },
  { id: 'prod-011', outlet_id: 'outlet-002', nama: 'Shampo Sachet',      harga_beli: 1000,  harga_jual: 2000,  hargaPokok: 1000,  stok: 120, stok_minimum: 20, kategori: 'KEBERSIHAN', satuan: 'PCS', aktif: true, created_at: '2025-07-01T00:00:00Z' },
  { id: 'prod-012', outlet_id: 'outlet-002', nama: 'Buku Tulis',         harga_beli: 2500,  harga_jual: 4000,  hargaPokok: 2500,  stok: 100, stok_minimum: 20, kategori: 'ALAT_TULIS', satuan: 'PCS', aktif: true, created_at: '2025-07-01T00:00:00Z' },
  { id: 'prod-013', outlet_id: 'outlet-002', nama: 'Pensil 2B',          harga_beli: 1500,  harga_jual: 3000,  hargaPokok: 1500,  stok: 150, stok_minimum: 20, kategori: 'ALAT_TULIS', satuan: 'PCS', aktif: true, created_at: '2025-07-01T00:00:00Z' },
  { id: 'prod-014', outlet_id: 'outlet-002', nama: 'Pulpen',             harga_beli: 2000,  harga_jual: 3500,  hargaPokok: 2000,  stok: 100, stok_minimum: 20, kategori: 'ALAT_TULIS', satuan: 'PCS', aktif: true, created_at: '2025-07-01T00:00:00Z' },
  { id: 'prod-015', outlet_id: 'outlet-002', nama: 'Snack Coklat',       harga_beli: 5000,  harga_jual: 8000,  hargaPokok: 5000,  stok: 3,   stok_minimum: 15, kategori: 'MAKANAN',    satuan: 'PCS', aktif: true, isConsignment: true, mitraId: 'mitra-002', komisiPersen: 25, stok_titip: 75, stok_terjual: 72, created_at: '2025-07-01T00:00:00Z' },
  { id: 'prod-016', outlet_id: 'outlet-002', nama: 'Minuman Sari Buah',  harga_beli: 3000,  harga_jual: 5000,  hargaPokok: 3000,  stok: 90,  stok_minimum: 15, kategori: 'MINUMAN',    satuan: 'PCS', aktif: true, isConsignment: true, mitraId: 'mitra-002', komisiPersen: 25, stok_titip: 120, stok_terjual: 30, created_at: '2025-07-01T00:00:00Z' },
  // Produk Bakery (hasil produksi)
  { id: 'prod-bakery-001', outlet_id: 'outlet-001', nama: 'Roti Coklat', harga_beli: 4800, harga_jual: 8000, hargaPokok: 4800, stok: 0, stok_minimum: 10, kategori: 'MAKANAN', satuan: 'PCS', aktif: true, created_at: '2026-03-01T00:00:00Z' },
  { id: 'prod-bakery-002', outlet_id: 'outlet-001', nama: 'Donat Gula',  harga_beli: 3500, harga_jual: 6000, hargaPokok: 3500, stok: 0, stok_minimum: 10, kategori: 'MAKANAN', satuan: 'PCS', aktif: true, created_at: '2026-03-01T00:00:00Z' },
]

export const transaksiPOS: TransaksiPOS[] = [
  // === 7 HARI TERAKHIR (2026-03-08 s/d 2026-03-14) ===
  // Hari 1 - 2026-03-08
  { id: 'pos-d1-01', outlet_id: 'outlet-001', kasir_id: 'staf-003', items: [{ produk_id: 'prod-001', nama: 'Nasi Putih', harga: 3000, qty: 3 }, { produk_id: 'prod-002', nama: 'Ayam Goreng', harga: 8000, qty: 3 }, { produk_id: 'prod-004', nama: 'Es Teh Manis', harga: 3000, qty: 3 }], total: 42000, metode_bayar: 'TUNAI', created_at: '2026-03-08T07:30:00Z' },
  { id: 'pos-d1-02', outlet_id: 'outlet-001', kasir_id: 'staf-003', items: [{ produk_id: 'prod-001', nama: 'Nasi Putih', harga: 3000, qty: 2 }, { produk_id: 'prod-003', nama: 'Sayur Bayam', harga: 4000, qty: 2 }, { produk_id: 'prod-006', nama: 'Gorengan', harga: 2000, qty: 5 }], total: 24000, metode_bayar: 'WALLET', santri_id: 'santri-fin-001', created_at: '2026-03-08T12:15:00Z' },
  { id: 'pos-d1-03', outlet_id: 'outlet-002', kasir_id: 'staf-004', items: [{ produk_id: 'prod-012', nama: 'Buku Tulis', harga: 4000, qty: 3 }, { produk_id: 'prod-013', nama: 'Pensil 2B', harga: 3000, qty: 2 }], total: 18000, metode_bayar: 'TUNAI', created_at: '2026-03-08T10:00:00Z' },
  // Hari 2 - 2026-03-09
  { id: 'pos-d2-01', outlet_id: 'outlet-001', kasir_id: 'staf-003', items: [{ produk_id: 'prod-001', nama: 'Nasi Putih', harga: 3000, qty: 4 }, { produk_id: 'prod-002', nama: 'Ayam Goreng', harga: 8000, qty: 4 }, { produk_id: 'prod-005', nama: 'Air Mineral 600ml', harga: 4000, qty: 4 }], total: 60000, metode_bayar: 'WALLET', santri_id: 'santri-fin-002', created_at: '2026-03-09T07:45:00Z' },
  { id: 'pos-d2-02', outlet_id: 'outlet-001', kasir_id: 'staf-003', items: [{ produk_id: 'prod-008', nama: 'Susu Kotak', harga: 6000, qty: 4, isConsignment: true }, { produk_id: 'prod-007', nama: 'Kerupuk', harga: 1000, qty: 6 }], total: 30000, metode_bayar: 'TUNAI', created_at: '2026-03-09T15:30:00Z' },
  { id: 'pos-d2-03', outlet_id: 'outlet-002', kasir_id: 'staf-004', items: [{ produk_id: 'prod-009', nama: 'Sabun Mandi', harga: 5000, qty: 3 }, { produk_id: 'prod-011', nama: 'Shampo Sachet', harga: 2000, qty: 4 }], total: 23000, metode_bayar: 'WALLET', santri_id: 'santri-fin-003', created_at: '2026-03-09T11:00:00Z' },
  { id: 'pos-d2-04', outlet_id: 'outlet-002', kasir_id: 'staf-004', items: [{ produk_id: 'prod-015', nama: 'Snack Coklat', harga: 8000, qty: 2, isConsignment: true }, { produk_id: 'prod-016', nama: 'Minuman Sari Buah', harga: 5000, qty: 3, isConsignment: true }], total: 31000, metode_bayar: 'TUNAI', created_at: '2026-03-09T14:00:00Z' },
  // Hari 3 - 2026-03-10
  { id: 'pos-d3-01', outlet_id: 'outlet-001', kasir_id: 'staf-003', items: [{ produk_id: 'prod-001', nama: 'Nasi Putih', harga: 3000, qty: 5 }, { produk_id: 'prod-002', nama: 'Ayam Goreng', harga: 8000, qty: 5 }, { produk_id: 'prod-003', nama: 'Sayur Bayam', harga: 4000, qty: 5 }], total: 75000, metode_bayar: 'TUNAI', created_at: '2026-03-10T07:30:00Z' },
  { id: 'pos-d3-02', outlet_id: 'outlet-001', kasir_id: 'staf-003', items: [{ produk_id: 'prod-004', nama: 'Es Teh Manis', harga: 3000, qty: 8 }, { produk_id: 'prod-006', nama: 'Gorengan', harga: 2000, qty: 10 }], total: 44000, metode_bayar: 'WALLET', santri_id: 'santri-fin-004', created_at: '2026-03-10T12:00:00Z' },
  { id: 'pos-d3-03', outlet_id: 'outlet-001', kasir_id: 'staf-003', items: [{ produk_id: 'prod-008', nama: 'Susu Kotak', harga: 6000, qty: 3, isConsignment: true }], total: 18000, metode_bayar: 'TUNAI', created_at: '2026-03-10T16:00:00Z' },
  { id: 'pos-d3-04', outlet_id: 'outlet-002', kasir_id: 'staf-004', items: [{ produk_id: 'prod-010', nama: 'Pasta Gigi', harga: 12000, qty: 2 }, { produk_id: 'prod-012', nama: 'Buku Tulis', harga: 4000, qty: 4 }], total: 40000, metode_bayar: 'WALLET', santri_id: 'santri-fin-005', created_at: '2026-03-10T09:30:00Z' },
  // Hari 4 - 2026-03-11
  { id: 'pos-d4-01', outlet_id: 'outlet-001', kasir_id: 'staf-003', items: [{ produk_id: 'prod-001', nama: 'Nasi Putih', harga: 3000, qty: 6 }, { produk_id: 'prod-002', nama: 'Ayam Goreng', harga: 8000, qty: 6 }], total: 66000, metode_bayar: 'TUNAI', created_at: '2026-03-11T07:30:00Z' },
  { id: 'pos-d4-02', outlet_id: 'outlet-001', kasir_id: 'staf-003', items: [{ produk_id: 'prod-005', nama: 'Air Mineral 600ml', harga: 4000, qty: 10 }, { produk_id: 'prod-007', nama: 'Kerupuk', harga: 1000, qty: 15 }], total: 55000, metode_bayar: 'WALLET', santri_id: 'santri-fin-006', created_at: '2026-03-11T14:30:00Z' },
  { id: 'pos-d4-03', outlet_id: 'outlet-002', kasir_id: 'staf-004', items: [{ produk_id: 'prod-014', nama: 'Pulpen', harga: 3500, qty: 5 }, { produk_id: 'prod-013', nama: 'Pensil 2B', harga: 3000, qty: 5 }], total: 32500, metode_bayar: 'TUNAI', created_at: '2026-03-11T10:00:00Z' },
  { id: 'pos-d4-04', outlet_id: 'outlet-002', kasir_id: 'staf-004', items: [{ produk_id: 'prod-016', nama: 'Minuman Sari Buah', harga: 5000, qty: 5, isConsignment: true }, { produk_id: 'prod-009', nama: 'Sabun Mandi', harga: 5000, qty: 4 }], total: 45000, metode_bayar: 'WALLET', santri_id: 'santri-fin-007', created_at: '2026-03-11T13:00:00Z' },
  // Hari 5 - 2026-03-12
  { id: 'pos-d5-01', outlet_id: 'outlet-001', kasir_id: 'staf-003', items: [{ produk_id: 'prod-001', nama: 'Nasi Putih', harga: 3000, qty: 8 }, { produk_id: 'prod-003', nama: 'Sayur Bayam', harga: 4000, qty: 8 }, { produk_id: 'prod-002', nama: 'Ayam Goreng', harga: 8000, qty: 8 }], total: 120000, metode_bayar: 'TUNAI', created_at: '2026-03-12T07:30:00Z' },
  { id: 'pos-d5-02', outlet_id: 'outlet-001', kasir_id: 'staf-003', items: [{ produk_id: 'prod-004', nama: 'Es Teh Manis', harga: 3000, qty: 10 }, { produk_id: 'prod-008', nama: 'Susu Kotak', harga: 6000, qty: 5, isConsignment: true }], total: 60000, metode_bayar: 'WALLET', santri_id: 'santri-fin-008', created_at: '2026-03-12T12:00:00Z' },
  { id: 'pos-d5-03', outlet_id: 'outlet-001', kasir_id: 'staf-003', items: [{ produk_id: 'prod-006', nama: 'Gorengan', harga: 2000, qty: 12 }], total: 24000, metode_bayar: 'TUNAI', created_at: '2026-03-12T16:00:00Z' },
  { id: 'pos-d5-04', outlet_id: 'outlet-002', kasir_id: 'staf-004', items: [{ produk_id: 'prod-012', nama: 'Buku Tulis', harga: 4000, qty: 6 }, { produk_id: 'prod-011', nama: 'Shampo Sachet', harga: 2000, qty: 5 }], total: 34000, metode_bayar: 'TUNAI', created_at: '2026-03-12T09:00:00Z' },
  { id: 'pos-d5-05', outlet_id: 'outlet-002', kasir_id: 'staf-004', items: [{ produk_id: 'prod-015', nama: 'Snack Coklat', harga: 8000, qty: 4, isConsignment: true }, { produk_id: 'prod-010', nama: 'Pasta Gigi', harga: 12000, qty: 3 }], total: 68000, metode_bayar: 'WALLET', santri_id: 'santri-001', created_at: '2026-03-12T14:30:00Z' },
  // Hari 6 - 2026-03-13
  { id: 'pos-d6-01', outlet_id: 'outlet-001', kasir_id: 'staf-003', items: [{ produk_id: 'prod-001', nama: 'Nasi Putih', harga: 3000, qty: 7 }, { produk_id: 'prod-002', nama: 'Ayam Goreng', harga: 8000, qty: 7 }, { produk_id: 'prod-004', nama: 'Es Teh Manis', harga: 3000, qty: 7 }], total: 98000, metode_bayar: 'TUNAI', created_at: '2026-03-13T07:30:00Z' },
  { id: 'pos-d6-02', outlet_id: 'outlet-001', kasir_id: 'staf-003', items: [{ produk_id: 'prod-005', nama: 'Air Mineral 600ml', harga: 4000, qty: 8 }, { produk_id: 'prod-007', nama: 'Kerupuk', harga: 1000, qty: 10 }], total: 42000, metode_bayar: 'WALLET', santri_id: 'santri-fin-001', created_at: '2026-03-13T15:00:00Z' },
  { id: 'pos-d6-03', outlet_id: 'outlet-002', kasir_id: 'staf-004', items: [{ produk_id: 'prod-009', nama: 'Sabun Mandi', harga: 5000, qty: 5 }, { produk_id: 'prod-011', nama: 'Shampo Sachet', harga: 2000, qty: 8 }], total: 41000, metode_bayar: 'TUNAI', created_at: '2026-03-13T08:00:00Z' },
  { id: 'pos-d6-04', outlet_id: 'outlet-002', kasir_id: 'staf-004', items: [{ produk_id: 'prod-016', nama: 'Minuman Sari Buah', harga: 5000, qty: 6, isConsignment: true }], total: 30000, metode_bayar: 'WALLET', santri_id: 'santri-fin-002', created_at: '2026-03-13T11:00:00Z' },
  { id: 'pos-d6-05', outlet_id: 'outlet-002', kasir_id: 'staf-004', items: [{ produk_id: 'prod-013', nama: 'Pensil 2B', harga: 3000, qty: 8 }, { produk_id: 'prod-014', nama: 'Pulpen', harga: 3500, qty: 5 }], total: 41500, metode_bayar: 'TUNAI', created_at: '2026-03-13T14:00:00Z' },
  // Hari 7 - 2026-03-14 (hari ini)
  { id: 'pos-d7-01', outlet_id: 'outlet-001', kasir_id: 'staf-003', items: [{ produk_id: 'prod-001', nama: 'Nasi Putih', harga: 3000, qty: 5 }, { produk_id: 'prod-002', nama: 'Ayam Goreng', harga: 8000, qty: 5 }, { produk_id: 'prod-003', nama: 'Sayur Bayam', harga: 4000, qty: 5 }], total: 75000, metode_bayar: 'TUNAI', created_at: '2026-03-14T07:30:00Z' },
  { id: 'pos-d7-02', outlet_id: 'outlet-001', kasir_id: 'staf-003', items: [{ produk_id: 'prod-004', nama: 'Es Teh Manis', harga: 3000, qty: 6 }, { produk_id: 'prod-006', nama: 'Gorengan', harga: 2000, qty: 8 }], total: 34000, metode_bayar: 'WALLET', santri_id: 'santri-fin-003', created_at: '2026-03-14T12:00:00Z' },
  { id: 'pos-d7-03', outlet_id: 'outlet-002', kasir_id: 'staf-004', items: [{ produk_id: 'prod-012', nama: 'Buku Tulis', harga: 4000, qty: 4 }, { produk_id: 'prod-010', nama: 'Pasta Gigi', harga: 12000, qty: 2 }], total: 40000, metode_bayar: 'TUNAI', created_at: '2026-03-14T09:00:00Z' },
  { id: 'pos-d7-04', outlet_id: 'outlet-002', kasir_id: 'staf-004', items: [{ produk_id: 'prod-015', nama: 'Snack Coklat', harga: 8000, qty: 3, isConsignment: true }, { produk_id: 'prod-016', nama: 'Minuman Sari Buah', harga: 5000, qty: 4, isConsignment: true }], total: 44000, metode_bayar: 'WALLET', santri_id: 'santri-fin-004', created_at: '2026-03-14T11:30:00Z' },
]

export const transaksiKonsinyasi: TransaksiKonsinyasi[] = [
  // prod-008 Susu Kotak (mitra-001, 20%) dari transaksi historis
  { id: 'kon-001', mitraId: 'mitra-001', produkId: 'prod-008', transaksiId: 'pos-d2-02', tanggal: '2026-03-09', jumlah: 4, totalHarga: 24000, komisi: 4800,  statusBayar: false },
  { id: 'kon-002', mitraId: 'mitra-001', produkId: 'prod-008', transaksiId: 'pos-d3-03', tanggal: '2026-03-10', jumlah: 3, totalHarga: 18000, komisi: 3600,  statusBayar: false },
  { id: 'kon-003', mitraId: 'mitra-001', produkId: 'prod-008', transaksiId: 'pos-d5-02', tanggal: '2026-03-12', jumlah: 5, totalHarga: 30000, komisi: 6000,  statusBayar: false },
  // prod-015 Snack Coklat (mitra-002, 25%)
  { id: 'kon-004', mitraId: 'mitra-002', produkId: 'prod-015', transaksiId: 'pos-d2-04', tanggal: '2026-03-09', jumlah: 2, totalHarga: 16000, komisi: 4000,  statusBayar: false },
  { id: 'kon-005', mitraId: 'mitra-002', produkId: 'prod-015', transaksiId: 'pos-d5-05', tanggal: '2026-03-12', jumlah: 4, totalHarga: 32000, komisi: 8000,  statusBayar: false },
  { id: 'kon-006', mitraId: 'mitra-002', produkId: 'prod-015', transaksiId: 'pos-d7-04', tanggal: '2026-03-14', jumlah: 3, totalHarga: 24000, komisi: 6000,  statusBayar: false },
  // prod-016 Minuman Sari Buah (mitra-002, 25%)
  { id: 'kon-007', mitraId: 'mitra-002', produkId: 'prod-016', transaksiId: 'pos-d2-04', tanggal: '2026-03-09', jumlah: 3, totalHarga: 15000, komisi: 3750,  statusBayar: false },
  { id: 'kon-008', mitraId: 'mitra-002', produkId: 'prod-016', transaksiId: 'pos-d4-04', tanggal: '2026-03-11', jumlah: 5, totalHarga: 25000, komisi: 6250,  statusBayar: false },
  { id: 'kon-009', mitraId: 'mitra-002', produkId: 'prod-016', transaksiId: 'pos-d6-04', tanggal: '2026-03-13', jumlah: 6, totalHarga: 30000, komisi: 7500,  statusBayar: false },
  { id: 'kon-010', mitraId: 'mitra-002', produkId: 'prod-016', transaksiId: 'pos-d7-04', tanggal: '2026-03-14', jumlah: 4, totalHarga: 20000, komisi: 5000,  statusBayar: false },
]

// ─── FINANCE CONFIG ───────────────────────────────────────────────────────────

export const jenisTagihan: JenisTagihan[] = [
  { id: 'jt-001', nama: 'SPP Bulanan',          frekuensi: 'Bulanan',    nominalDefault: 750000,  wajibSemua: true,  status: 'Aktif', createdAt: '2025-01-01T00:00:00Z' },
  { id: 'jt-002', nama: 'Uang Pangkal',          frekuensi: 'Insidental', nominalDefault: 3500000, wajibSemua: false, status: 'Aktif', createdAt: '2025-01-01T00:00:00Z' },
  { id: 'jt-003', nama: 'Biaya Asrama',          frekuensi: 'Bulanan',    nominalDefault: 500000,  wajibSemua: false, status: 'Aktif', createdAt: '2025-01-01T00:00:00Z' },
  { id: 'jt-004', nama: 'Biaya Kegiatan',        frekuensi: 'Insidental', nominalDefault: 150000,  wajibSemua: false, status: 'Aktif', createdAt: '2025-01-01T00:00:00Z' },
  { id: 'jt-005', nama: 'Denda Keterlambatan',   frekuensi: 'Insidental', nominalDefault: 50000,   wajibSemua: false, status: 'Aktif', createdAt: '2025-01-01T00:00:00Z', keterangan: 'Dikenakan jika melewati tanggal 10' },
]

export const chartOfAccounts: ChartOfAccount[] = [
  // ASET (1xxx)
  { id: 'coa-1001', kode: '1001', nama: 'Kas Tunai',                  tipe: 'Aset',       level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-1002', kode: '1002', nama: 'Kas Bank BCA',               tipe: 'Aset',       level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-1003', kode: '1003', nama: 'Kas Bank BSI',               tipe: 'Aset',       level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-1101', kode: '1101', nama: 'Piutang SPP',                tipe: 'Aset',       level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-1102', kode: '1102', nama: 'Piutang Uang Pangkal',       tipe: 'Aset',       level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-1201', kode: '1201', nama: 'Persediaan ATK',             tipe: 'Aset',       level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-1202', kode: '1202', nama: 'Persediaan Konsumsi',        tipe: 'Aset',       level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-1501', kode: '1501', nama: 'Tanah',                      tipe: 'Aset',       level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-1502', kode: '1502', nama: 'Bangunan',                   tipe: 'Aset',       level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-1503', kode: '1503', nama: 'Peralatan',                  tipe: 'Aset',       level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-1504', kode: '1504', nama: 'Akumulasi Penyusutan',       tipe: 'Aset',       level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
  // KEWAJIBAN (2xxx)
  { id: 'coa-2001', kode: '2001', nama: 'Hutang Usaha',               tipe: 'Kewajiban',  level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
  { id: 'coa-2002', kode: '2002', nama: 'Hutang Gaji',                tipe: 'Kewajiban',  level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
  { id: 'coa-2101', kode: '2101', nama: 'Dana Titipan Orang Tua',     tipe: 'Kewajiban',  level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
  { id: 'coa-2102', kode: '2102', nama: 'Hutang Komisi Konsinyasi',   tipe: 'Kewajiban',  level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
  // EKUITAS (3xxx)
  { id: 'coa-3001', kode: '3001', nama: 'Modal Yayasan',              tipe: 'Ekuitas',    level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
  { id: 'coa-3002', kode: '3002', nama: 'Surplus/Defisit Tahun Lalu', tipe: 'Ekuitas',    level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
  { id: 'coa-3003', kode: '3003', nama: 'Surplus/Defisit Berjalan',   tipe: 'Ekuitas',    level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
  // PENDAPATAN (4xxx)
  { id: 'coa-4001', kode: '4001', nama: 'Pendapatan SPP',             tipe: 'Pendapatan', level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
  { id: 'coa-4002', kode: '4002', nama: 'Pendapatan Uang Pangkal',    tipe: 'Pendapatan', level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
  { id: 'coa-4003', kode: '4003', nama: 'Pendapatan Asrama',          tipe: 'Pendapatan', level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
  { id: 'coa-4004', kode: '4004', nama: 'Pendapatan Kegiatan',        tipe: 'Pendapatan', level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
  { id: 'coa-4005', kode: '4005', nama: 'Pendapatan Donasi',          tipe: 'Pendapatan', level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
  { id: 'coa-4006', kode: '4006', nama: 'Pendapatan Wakaf',           tipe: 'Pendapatan', level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
  { id: 'coa-4007', kode: '4007', nama: 'Pendapatan Lain-lain',       tipe: 'Pendapatan', level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
  { id: 'coa-4008', kode: '4008', nama: 'Pendapatan Unit Usaha',      tipe: 'Pendapatan', level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
  // BEBAN (5xxx)
  { id: 'coa-5001', kode: '5001', nama: 'Beban Gaji & Tunjangan',     tipe: 'Beban',      level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-5002', kode: '5002', nama: 'Beban Listrik & Air',        tipe: 'Beban',      level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-5003', kode: '5003', nama: 'Beban Konsumsi',             tipe: 'Beban',      level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-5004', kode: '5004', nama: 'Beban ATK & Perlengkapan',   tipe: 'Beban',      level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-5005', kode: '5005', nama: 'Beban Pemeliharaan',         tipe: 'Beban',      level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-5006', kode: '5006', nama: 'Beban Logistik',             tipe: 'Beban',      level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-5007', kode: '5007', nama: 'Beban Pengadaan Aset',       tipe: 'Beban',      level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-5008', kode: '5008', nama: 'Beban Kegiatan',             tipe: 'Beban',      level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-5009', kode: '5009', nama: 'Beban Lain-lain',            tipe: 'Beban',      level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-5010', kode: '5010', nama: 'HPP Produksi',               tipe: 'Beban',      level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-5011', kode: '5011', nama: 'Kerugian Waste Produksi',    tipe: 'Beban',      level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  { id: 'coa-5012', kode: '5012', nama: 'Beban Komisi Konsinyasi',    tipe: 'Beban',      level: 'Detail', saldoNormal: 'Debit',  isDefault: true },
  // DANA KHUSUS (6xxx)
  { id: 'coa-6001', kode: '6001', nama: 'Dana Wakaf Masjid',          tipe: 'Dana Khusus', level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
  { id: 'coa-6002', kode: '6002', nama: 'Dana Wakaf Beasiswa',        tipe: 'Dana Khusus', level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
  { id: 'coa-6003', kode: '6003', nama: 'Dana Wakaf Perpustakaan',    tipe: 'Dana Khusus', level: 'Detail', saldoNormal: 'Kredit', isDefault: true },
]

export const periodeAkuntansi: PeriodeAkuntansi[] = [
  { id: 'pa-001', nama: 'Juli 2025',      tanggalMulai: '2025-07-01', tanggalSelesai: '2025-07-31', status: 'Tutup', closedAt: '2025-08-05T08:00:00Z', closedBy: 'staf-001' },
  { id: 'pa-002', nama: 'Agustus 2025',   tanggalMulai: '2025-08-01', tanggalSelesai: '2025-08-31', status: 'Tutup', closedAt: '2025-09-03T08:00:00Z', closedBy: 'staf-001' },
  { id: 'pa-003', nama: 'September 2025', tanggalMulai: '2025-09-01', tanggalSelesai: '2025-09-30', status: 'Tutup', closedAt: '2025-10-02T08:00:00Z', closedBy: 'staf-001' },
  { id: 'pa-004', nama: 'Oktober 2025',   tanggalMulai: '2025-10-01', tanggalSelesai: '2025-10-31', status: 'Tutup', closedAt: '2025-11-04T08:00:00Z', closedBy: 'staf-001' },
  { id: 'pa-005', nama: 'November 2025',  tanggalMulai: '2025-11-01', tanggalSelesai: '2025-11-30', status: 'Tutup', closedAt: '2025-12-03T08:00:00Z', closedBy: 'staf-001' },
  { id: 'pa-006', nama: 'Desember 2025',  tanggalMulai: '2025-12-01', tanggalSelesai: '2025-12-31', status: 'Tutup', closedAt: '2026-01-04T08:00:00Z', closedBy: 'staf-001' },
  { id: 'pa-007', nama: 'Januari 2026',   tanggalMulai: '2026-01-01', tanggalSelesai: '2026-01-31', status: 'Tutup', closedAt: '2026-02-03T08:00:00Z', closedBy: 'staf-001' },
  { id: 'pa-008', nama: 'Februari 2026',  tanggalMulai: '2026-02-01', tanggalSelesai: '2026-02-28', status: 'Tutup', closedAt: '2026-03-03T08:00:00Z', closedBy: 'staf-001' },
  { id: 'pa-009', nama: 'Maret 2026',     tanggalMulai: '2026-03-01', tanggalSelesai: '2026-03-31', status: 'Buka' },
]

export const beasiswa: Beasiswa[] = [
  {
    id: 'bsw-001', santriId: 'santri-fin-005', jenisTagihanId: 'jenis-001',
    tipe: 'Penuh', nominalPotongan: 750000,
    alasan: 'Santri berprestasi — juara 1 olimpiade sains tingkat kabupaten',
    disetujuiOleh: 'staf-006', berlakuMulai: '2026-01', status: 'Aktif',
    createdAt: '2025-12-20T08:00:00Z',
  },
  {
    id: 'bsw-002', santriId: 'santri-fin-003', jenisTagihanId: 'jenis-001',
    tipe: 'Sebagian', nominalPotongan: 375000,
    alasan: 'Yatim piatu — keringanan 50% SPP bulanan',
    disetujuiOleh: 'staf-006', berlakuMulai: '2025-08', berlakuHingga: '2026-06', status: 'Aktif',
    createdAt: '2025-07-25T10:00:00Z',
  },
  {
    id: 'bsw-003', santriId: 'santri-fin-007', jenisTagihanId: 'jenis-001',
    tipe: 'Sebagian', nominalPotongan: 250000,
    alasan: 'Pengurangan SPP untuk keluarga tidak mampu',
    disetujuiOleh: 'staf-006', berlakuMulai: '2026-01', berlakuHingga: '2026-06', status: 'Aktif',
    createdAt: '2025-12-28T09:00:00Z',
  },
]

export let kwitansiCounter = 1
export function nextKwitansiNo() {
  return kwitansiCounter++
}

export const limitWallet: LimitWallet[] = [
  {
    id: 'lw-001', santriId: 'santri-fin-003',
    limitHarian: 100000, limitPerTransaksi: 50000,
    berlakuMulai: '2026-01-01', catatan: 'Permintaan orang tua',
    createdBy: 'staf-003', createdAt: '2025-12-28T08:00:00Z',
  },
  {
    id: 'lw-002', santriId: 'santri-fin-007',
    limitHarian: 200000, limitPerTransaksi: undefined,
    berlakuMulai: '2026-02-01', catatan: 'Santri baru, limit sementara',
    createdBy: 'staf-003', createdAt: '2026-01-28T09:00:00Z',
  },
]

export const jurnalManual: JurnalManual[] = [
  {
    id: 'jm-001', nomorJurnal: 'JM/202601/001',
    tanggal: '2026-01-15', deskripsi: 'Koreksi pembayaran SPP ganda',
    baris: [
      { id: 'jmb-001a', akunId: 'coa-1001', kodeAkun: '1001', namaAkun: 'Kas Tunai',      posisi: 'Kredit', nominal: 750000 },
      { id: 'jmb-001b', akunId: 'coa-4001', kodeAkun: '4001', namaAkun: 'Pendapatan SPP', posisi: 'Debit',  nominal: 750000 },
    ],
    status: 'Posted', createdBy: 'staf-003', createdAt: '2026-01-15T10:00:00Z',
    postedAt: '2026-01-15T10:30:00Z', postedBy: 'staf-001',
    auditLog: [
      { id: 'jmal-001a', aksi: 'Dibuat', oleh: 'Budi Santoso (Bendahara)', waktu: '2026-01-15T10:00:00Z', detail: 'Draft awal dibuat' },
      { id: 'jmal-001b', aksi: 'Diposting', oleh: 'Ahmad Fauzi (Super Admin)', waktu: '2026-01-15T10:30:00Z', detail: 'Jurnal diposting ke buku besar' },
    ],
  },
  {
    id: 'jm-002', nomorJurnal: 'JM/202602/001',
    tanggal: '2026-02-28', deskripsi: 'Penyesuaian beban perlengkapan kantor',
    baris: [
      { id: 'jmb-002a', akunId: 'coa-5005', kodeAkun: '5005', namaAkun: 'Beban Perlengkapan', posisi: 'Debit',  nominal: 350000 },
      { id: 'jmb-002b', akunId: 'coa-1001', kodeAkun: '1001', namaAkun: 'Kas Tunai',          posisi: 'Kredit', nominal: 350000 },
    ],
    status: 'Posted', createdBy: 'staf-003', createdAt: '2026-02-28T14:00:00Z',
    postedAt: '2026-02-28T14:20:00Z', postedBy: 'staf-001',
    auditLog: [
      { id: 'jmal-002a', aksi: 'Dibuat', oleh: 'Budi Santoso (Bendahara)', waktu: '2026-02-28T14:00:00Z', detail: 'Penyesuaian akhir bulan Februari' },
      { id: 'jmal-002b', aksi: 'Diposting', oleh: 'Ahmad Fauzi (Super Admin)', waktu: '2026-02-28T14:20:00Z' },
    ],
  },
  {
    id: 'jm-003', nomorJurnal: 'JM/202603/001',
    tanggal: '2026-03-10', deskripsi: 'Pencatatan piutang wakaf yang belum tertagih',
    baris: [
      { id: 'jmb-003a', akunId: 'coa-1101', kodeAkun: '1101', namaAkun: 'Piutang SPP', posisi: 'Debit',  nominal: 500000 },
      { id: 'jmb-003b', akunId: 'coa-4001', kodeAkun: '4001', namaAkun: 'Pendapatan SPP', posisi: 'Kredit', nominal: 500000 },
    ],
    status: 'Draft', createdBy: 'staf-003', createdAt: '2026-03-10T09:00:00Z',
    auditLog: [
      { id: 'jmal-003a', aksi: 'Dibuat', oleh: 'Budi Santoso (Bendahara)', waktu: '2026-03-10T09:00:00Z', detail: 'Draft — menunggu review Super Admin' },
    ],
  },
]

export const auditTrailKeuangan: AuditTrailKeuangan[] = [
  { id: 'atk-001', tipe: 'Pembayaran',   deskripsi: 'Catat pembayaran SPP Januari 2026 — Siti Aisyah',     oleh: 'staf-003', waktu: '2026-01-08T09:00:00Z', nilaiSebelum: 'UNPAID', nilaiSesudah: 'PAID',    referensiId: 'pay-f01-01' },
  { id: 'atk-002', tipe: 'TopUp',        deskripsi: 'Top-up wallet Fatimah Az-Zahra Rp 1.000.000',          oleh: 'staf-003', waktu: '2026-01-05T09:00:00Z', nilaiSebelum: '0',      nilaiSesudah: '1000000', referensiId: 'wallet-f03' },
  { id: 'atk-003', tipe: 'JurnalOtomatis', deskripsi: 'Jurnal otomatis pembayaran SPP Ahmad Fauzi',         oleh: 'SYSTEM',   waktu: '2026-01-09T10:00:00Z', nilaiSebelum: '-',      nilaiSesudah: 'D:1001 K:4001 750rb', referensiId: 'pay-f02-01' },
  { id: 'atk-004', tipe: 'UpdateTagihan', deskripsi: 'Generate tagihan SPP Maret 2026 — 9 santri',          oleh: 'staf-003', waktu: '2026-03-01T08:00:00Z', nilaiSebelum: '0 tagihan', nilaiSesudah: '9 tagihan', referensiId: 'SYSTEM' },
  { id: 'atk-005', tipe: 'Pembayaran',   deskripsi: 'Catat pembayaran SPP Februari 2026 — Ahmad Fauzi',    oleh: 'staf-003', waktu: '2026-02-07T10:00:00Z', nilaiSebelum: 'UNPAID', nilaiSesudah: 'PAID',    referensiId: 'pay-f02-02' },
  { id: 'atk-006', tipe: 'JurnalManual', deskripsi: 'Jurnal manual koreksi SPP ganda — JM/202601/001',      oleh: 'staf-003', waktu: '2026-01-15T10:00:00Z', nilaiSebelum: 'Draft',  nilaiSesudah: 'Posted',  referensiId: 'jm-001' },
  { id: 'atk-007', tipe: 'TopUp',        deskripsi: 'Top-up wallet Muhamad Ali Akbar Rp 500.000',           oleh: 'staf-003', waktu: '2026-09-10T09:00:00Z', nilaiSebelum: '125000', nilaiSesudah: '625000',  referensiId: 'wallet-001' },
  { id: 'atk-008', tipe: 'ClosingPeriod', deskripsi: 'Closing periode Januari 2026',                        oleh: 'staf-001', waktu: '2026-02-03T08:00:00Z', nilaiSebelum: 'Buka',  nilaiSesudah: 'Tutup',   referensiId: 'pa-007' },
  { id: 'atk-009', tipe: 'Pembayaran',   deskripsi: 'Catat pembayaran SPP Maret 2026 — Siti Aisyah (Wallet)', oleh: 'staf-003', waktu: '2026-03-06T09:00:00Z', nilaiSebelum: 'UNPAID', nilaiSesudah: 'PAID', referensiId: 'pay-f01-03' },
  { id: 'atk-010', tipe: 'ClosingPeriod', deskripsi: 'Closing periode Februari 2026',                       oleh: 'staf-001', waktu: '2026-03-03T08:00:00Z', nilaiSebelum: 'Buka',  nilaiSesudah: 'Tutup',   referensiId: 'pa-008' },
  { id: 'atk-011', tipe: 'JurnalManual', deskripsi: 'Penyesuaian beban perlengkapan Feb — JM/202602/001',   oleh: 'staf-003', waktu: '2026-02-28T14:00:00Z', nilaiSebelum: 'Draft',  nilaiSesudah: 'Posted',  referensiId: 'jm-002' },
  { id: 'atk-012', tipe: 'TopUp',        deskripsi: 'Top-up wallet Nurul Hidayah Rp 500.000',               oleh: 'staf-003', waktu: '2026-03-10T09:00:00Z', nilaiSebelum: '480000', nilaiSesudah: '980000',  referensiId: 'wallet-f07' },
]

export const anggaranTahunan: AnggaranTahunan[] = [
  {
    id: 'at-001', tahunAjaran: '2025/2026', status: 'Final',
    createdBy: 'staf-003', createdAt: '2025-06-20T08:00:00Z', finalizedAt: '2025-06-25T10:00:00Z',
    items: [
      { kategoriId: 'katpel-1', anggaran: 600000000 },
      { kategoriId: 'katpel-2', anggaran: 60000000  },
      { kategoriId: 'katpel-3', anggaran: 36000000  },
      { kategoriId: 'katpel-4', anggaran: 24000000  },
      { kategoriId: 'katpel-5', anggaran: 30000000  },
      { kategoriId: 'katpel-6', anggaran: 120000000 },
      { kategoriId: 'katpel-7', anggaran: 12000000  },
    ],
  },
  {
    id: 'at-002', tahunAjaran: '2026/2027', status: 'Draft',
    createdBy: 'staf-003', createdAt: '2026-03-10T09:00:00Z',
    items: [
      { kategoriId: 'katpel-1', anggaran: 660000000 },
      { kategoriId: 'katpel-2', anggaran: 66000000  },
      { kategoriId: 'katpel-3', anggaran: 40000000  },
      { kategoriId: 'katpel-4', anggaran: 26000000  },
      { kategoriId: 'katpel-5', anggaran: 33000000  },
      { kategoriId: 'katpel-6', anggaran: 130000000 },
      { kategoriId: 'katpel-7', anggaran: 15000000  },
    ],
  },
]

export const mutasiBankDummy: MutasiBank[] = [
  { id: 'mb-001', tanggal: '2026-03-01', deskripsi: 'SETORAN TUNAI TELLER / SPP MARET 2026',    nominal: 750000,   tipe: 'Kredit', saldoAkhir: 121500000, bankKode: 'BSI',     matchStatus: 'matched',   matchedToId: 'pay-f01-03' },
  { id: 'mb-002', tanggal: '2026-03-02', deskripsi: 'TRANSFER MASUK / BIAYA KEGIATAN SANTRI',   nominal: 150000,   tipe: 'Kredit', saldoAkhir: 121650000, bankKode: 'BSI',     matchStatus: 'matched',   matchedToId: 'pay-001' },
  { id: 'mb-003', tanggal: '2026-03-03', deskripsi: 'BIAYA ADM BULANAN',                        nominal: 15000,    tipe: 'Debit',  saldoAkhir: 121635000, bankKode: 'BSI',     matchStatus: 'matched',   matchedToId: 'pel-009' },
  { id: 'mb-004', tanggal: '2026-03-05', deskripsi: 'TRANSFER MASUK / DONASI WAKAF MASJID',     nominal: 2000000,  tipe: 'Kredit', saldoAkhir: 123635000, bankKode: 'BSI',     matchStatus: 'unmatched' },
  { id: 'mb-005', tanggal: '2026-03-07', deskripsi: 'TRANSFER KE BCA / GAJI STAFF',             nominal: 5000000,  tipe: 'Debit',  saldoAkhir: 118635000, bankKode: 'BSI',     matchStatus: 'unmatched' },
  { id: 'mb-006', tanggal: '2026-03-08', deskripsi: 'SETORAN TUNAI / SPP FEB 2026 FAUZI',       nominal: 750000,   tipe: 'Kredit', saldoAkhir: 119385000, bankKode: 'BCA',     matchStatus: 'matched',   matchedToId: 'pay-f02-02' },
  { id: 'mb-007', tanggal: '2026-03-09', deskripsi: 'TRANSFER MASUK / UANG PANGKAL 2026',       nominal: 3500000,  tipe: 'Kredit', saldoAkhir: 122885000, bankKode: 'BCA',     matchStatus: 'exception'  },
  { id: 'mb-008', tanggal: '2026-03-10', deskripsi: 'TRANSFER KE BSI / KONSUMSI KEGIATAN',      nominal: 850000,   tipe: 'Debit',  saldoAkhir: 122035000, bankKode: 'BCA',     matchStatus: 'unmatched' },
  { id: 'mb-009', tanggal: '2026-03-12', deskripsi: 'SETORAN TUNAI / TOP UP WALLET SANTRI',     nominal: 500000,   tipe: 'Kredit', saldoAkhir: 122535000, bankKode: 'Mandiri', matchStatus: 'matched',   matchedToId: 'mut-f07-3' },
  { id: 'mb-010', tanggal: '2026-03-14', deskripsi: 'BIAYA KLIRING / REF-20260314-001',         nominal: 7500,     tipe: 'Debit',  saldoAkhir: 122527500, bankKode: 'Mandiri', matchStatus: 'exception'  },
]

export const rekonException: RekonException[] = [
  {
    id: 're-001', mutasiBankId: 'mb-007', tipe: 'NominalBeda',
    penyebab: 'Uang pangkal Rp 3.500.000 tidak ditemukan di sistem — kemungkinan belum diinput atau santri baru',
    status: 'InReview', catatan: 'Konfirmasi ke bendahara', ditanganiOleh: 'staf-003',
    createdAt: '2026-03-09T14:00:00Z',
  },
  {
    id: 're-002', mutasiBankId: 'mb-010', tipe: 'TidakRelevan',
    penyebab: 'Biaya kliring bank Rp 7.500 — bukan transaksi operasional pesantren',
    status: 'Resolved', catatan: 'Dicatat sebagai beban administrasi bank', ditanganiOleh: 'staf-003',
    createdAt: '2026-03-14T10:00:00Z', resolvedAt: '2026-03-14T10:30:00Z',
  },
  {
    id: 're-003', mutasiBankId: 'mb-004', tipe: 'TidakDitemukan',
    penyebab: 'Donasi Rp 2.000.000 tidak memiliki referensi program wakaf — donatur tidak menyebutkan peruntukannya',
    status: 'Open',
    createdAt: '2026-03-05T09:00:00Z',
  },
]

// ─── AUDIT LOG ────────────────────────────────────────────────────────────────

export const auditLog: AuditLog[] = [

  { id: 'log-001', aktor_id: 'staf-002', aktor_tipe: 'STAF', aksi: 'COMMIT_SANTRI',     target_id: 'pend-001', target_tipe: 'Pendaftaran', detail: { nis: '2026001' },               created_at: '2026-02-20T08:00:00Z' },
  { id: 'log-002', aktor_id: 'staf-004', aktor_tipe: 'STAF', aksi: 'APPROVE_DOKUMEN',   target_id: 'dok-001',  target_tipe: 'Dokumen',     detail: { nama: 'Akta Kelahiran' },       created_at: '2026-01-18T10:00:00Z' },
  { id: 'log-003', aktor_id: 'staf-003', aktor_tipe: 'STAF', aksi: 'VERIFIKASI_BAYAR',  target_id: 'pay-001',  target_tipe: 'Pembayaran',  detail: { nominal: 150000 },              created_at: '2026-01-16T09:00:00Z' },
]

// ─── MUTASI STOK ──────────────────────────────────────────────────────────────

export const mutasiStok: MutasiStok[] = [
  {
    id: 'ms-001',
    produkId: 'prod-001',
    outletId: 'outlet-001',
    jenis: 'MASUK',
    jumlah: 50,
    stokSebelum: 100,
    stokSesudah: 150,
    keterangan: 'Restok mingguan dari supplier',
    dicatatOleh: 'staf-001',
    tanggal: '2026-03-10T08:00:00Z',
  },
  {
    id: 'ms-002',
    produkId: 'prod-002',
    outletId: 'outlet-001',
    jenis: 'KELUAR',
    jumlah: 10,
    stokSebelum: 30,
    stokSesudah: 20,
    keterangan: 'Penyesuaian barang rusak',
    dicatatOleh: 'staf-001',
    tanggal: '2026-03-11T09:30:00Z',
  },
  {
    id: 'ms-003',
    produkId: 'prod-009',
    outletId: 'outlet-002',
    jenis: 'MASUK',
    jumlah: 100,
    stokSebelum: 20,
    stokSesudah: 120,
    keterangan: 'Stok masuk dari gudang pusat',
    dicatatOleh: 'staf-003',
    tanggal: '2026-03-12T10:00:00Z',
  },
  {
    id: 'ms-004',
    produkId: 'prod-004',
    outletId: 'outlet-001',
    jenis: 'PENYESUAIAN',
    jumlah: 5,
    stokSebelum: 15,
    stokSesudah: 20,
    keterangan: 'Koreksi stok hasil stock opname',
    dicatatOleh: 'staf-001',
    tanggal: '2026-03-13T14:00:00Z',
  },
  {
    id: 'ms-005',
    produkId: 'prod-001',
    outletId: 'outlet-001',
    jenis: 'KELUAR',
    jumlah: 20,
    stokSebelum: 150,
    stokSesudah: 130,
    keterangan: 'Distribusi ke kantin asrama',
    dicatatOleh: 'staf-003',
    tanggal: '2026-03-14T07:00:00Z',
  },
  {
    id: 'ms-006',
    produkId: 'prod-011',
    outletId: 'outlet-002',
    jenis: 'MASUK',
    jumlah: 24,
    stokSebelum: 0,
    stokSesudah: 24,
    keterangan: 'Produk baru masuk dari supplier',
    dicatatOleh: 'staf-001',
    tanggal: '2026-03-14T11:00:00Z',
  },
  {
    id: 'ms-007',
    produkId: 'prod-002',
    outletId: 'outlet-001',
    jenis: 'MASUK',
    jumlah: 50,
    stokSebelum: 20,
    stokSesudah: 70,
    keterangan: 'Restok bulanan',
    dicatatOleh: 'staf-001',
    tanggal: '2026-03-15T08:00:00Z',
  },
  {
    id: 'ms-008',
    produkId: 'prod-009',
    outletId: 'outlet-002',
    jenis: 'KELUAR',
    jumlah: 15,
    stokSebelum: 120,
    stokSesudah: 105,
    keterangan: 'Penjualan luar transaksi POS (titip jual)',
    dicatatOleh: 'staf-003',
    tanggal: '2026-03-15T15:00:00Z',
  },
]

// ─── MITRA KONSINYASI ─────────────────────────────────────────────────────────

export const mitraKonsinyasi: MitraKonsinyasi[] = [
  {
    id: 'mitra-001',
    nama: 'Bu Sari — Kue Tradisional',
    noHp: '081234567890',
    alamat: 'Jl. Pesantren No. 12, Ciputat',
    persentaseBagiHasil: 30,
    produkIds: ['prod-008'],
    totalHutangKomisi: 450000,
    isActive: true,
    createdAt: '2025-08-01T00:00:00Z',
  },
  {
    id: 'mitra-002',
    nama: 'Pak Hasan — Minuman Herbal',
    noHp: '082345678901',
    alamat: 'Jl. Masjid No. 5, Ciputat',
    persentaseBagiHasil: 25,
    produkIds: ['prod-015', 'prod-016'],
    totalHutangKomisi: 180000,
    isActive: true,
    createdAt: '2025-09-15T00:00:00Z',
  },
  {
    id: 'mitra-003',
    nama: 'CV Berkah Mandiri — Alat Tulis',
    noHp: '083456789012',
    alamat: 'Jl. Raya Bintaro No. 88',
    persentaseBagiHasil: 20,
    produkIds: [],
    totalHutangKomisi: 0,
    isActive: false,
    createdAt: '2025-07-01T00:00:00Z',
  },
]

// ─── PEMBAYARAN KOMISI ────────────────────────────────────────────────────────

export const pembayaranKomisi: PembayaranKomisi[] = [
  {
    id: 'pk-001',
    mitraId: 'mitra-001',
    nominal: 200000,
    tanggal: '2026-03-01T10:00:00Z',
    metode: 'TUNAI',
    keterangan: 'Pembayaran komisi Februari 2026',
    dicatatOleh: 'staf-003',
  },
  {
    id: 'pk-002',
    mitraId: 'mitra-002',
    nominal: 120000,
    tanggal: '2026-03-05T14:00:00Z',
    metode: 'TRANSFER',
    keterangan: 'Transfer BCA komisi Feb 2026',
    dicatatOleh: 'staf-003',
  },
  {
    id: 'pk-003',
    mitraId: 'mitra-001',
    nominal: 150000,
    tanggal: '2026-03-10T09:00:00Z',
    metode: 'TUNAI',
    keterangan: 'Pembayaran komisi minggu pertama Maret',
    dicatatOleh: 'staf-001',
  },
]

// ─── PENERIMAAN KONSINYASI ───────────────────────────────────────────────────

export const penerimaanKonsinyasi: PenerimaanKonsinyasi[] = [
  {
    id: 'pk-kon-001',
    mitraId: 'mitra-001',
    tanggal: '2026-03-15T09:00:00Z',
    items: [{ produkId: 'prod-008', namaProduk: 'Kue Tradisional', jumlah: 30 }],
    catatanPenerimaan: 'Titipan kue untuk minggu ke-3 Maret',
    dicatatOleh: 'staf-003',
    status: 'SELESAI',
  },
  {
    id: 'pk-kon-002',
    mitraId: 'mitra-002',
    tanggal: '2026-03-20T10:00:00Z',
    items: [
      { produkId: 'prod-015', namaProduk: 'Minuman Herbal A', jumlah: 24 },
      { produkId: 'prod-016', namaProduk: 'Minuman Herbal B', jumlah: 12 },
    ],
    dicatatOleh: 'staf-003',
    status: 'SELESAI',
  },
]

// ─── REKON KOMISI HARIAN ──────────────────────────────────────────────────────

export const rekonsKomisiHarian: RekonsKomisiHarian[] = [
  {
    id: 'rkh-001',
    outletId: 'outlet-001',
    tanggal: '2026-03-20',
    items: [
      {
        transaksiId: 'pos-demo-001',
        produkId: 'prod-008',
        namaProduk: 'Kue Tradisional',
        mitraId: 'mitra-001',
        jumlah: 5,
        totalHarga: 75000,
        komisi: 22500,
      },
    ],
    koreksiItems: [],
    totalKomisi: 22500,
    status: 'DISETUJUI',
    approvedBy: 'staf-003',
    approvedAt: '2026-03-21T08:00:00Z',
    createdAt: '2026-03-20T21:00:00Z',
  },
  {
    id: 'rkh-002',
    outletId: 'outlet-001',
    tanggal: '2026-03-21',
    items: [
      {
        transaksiId: 'pos-demo-002',
        produkId: 'prod-008',
        namaProduk: 'Kue Tradisional',
        mitraId: 'mitra-001',
        jumlah: 3,
        totalHarga: 45000,
        komisi: 13500,
      },
    ],
    koreksiItems: [],
    totalKomisi: 13500,
    status: 'MENUNGGU_APPROVAL',
    createdAt: '2026-03-21T21:30:00Z',
  },
]

// ─── HOLD TRANSAKSI ────────────────────────────────────────────────────────────

export const holdTransaksi: HoldTransaksi[] = [
  {
    id: 'HOLD-001',
    outletId: 'outlet-001',
    kasirNama: 'Ahmad Fauzi',
    items: [
      { produkId: 'prod-001', nama: 'Nasi Putih', harga: 3000, qty: 2 },
      { produkId: 'prod-004', nama: 'Es Teh Manis', harga: 3000, qty: 1 },
    ],
    total: 9000,
    createdAt: '2026-03-15T10:30:00Z',
    expiredAt: '2026-03-16T10:30:00Z',
  },
]

// ─── PROMO ─────────────────────────────────────────────────────────────────────

export const promo: Promo[] = [
  {
    id: 'promo-001',
    nama: 'Diskon Jumat Berkah',
    tipe: 'PERSEN',
    nilai: 10,
    kodeVoucher: null,
    berlakuDari: '2026-03-01T00:00:00Z',
    berlakuSampai: '2026-03-31T23:59:59Z',
    produkIds: [],
    minPembelian: 20000,
    isActive: true,
    createdAt: '2026-03-01T00:00:00Z',
  },
  {
    id: 'promo-002',
    nama: 'Voucher Ramadhan',
    tipe: 'VOUCHER',
    nilai: 5000,
    kodeVoucher: 'RAMADHAN5K',
    berlakuDari: '2026-03-01T00:00:00Z',
    berlakuSampai: '2026-04-30T23:59:59Z',
    produkIds: [],
    minPembelian: 0,
    isActive: true,
    createdAt: '2026-03-01T00:00:00Z',
  },
  {
    id: 'promo-003',
    nama: 'Promo Akhir Bulan',
    tipe: 'NOMINAL',
    nilai: 2000,
    kodeVoucher: null,
    berlakuDari: '2026-02-01T00:00:00Z',
    berlakuSampai: '2026-02-28T23:59:59Z',
    produkIds: [],
    minPembelian: 15000,
    isActive: false,
    createdAt: '2026-02-01T00:00:00Z',
  },
]

// ─── WASTE LOG ─────────────────────────────────────────────────────────────────

export const wasteLog: WasteLog[] = [
  {
    id: 'waste-001',
    produkId: 'prod-007',
    outletId: 'outlet-001',
    jumlah: 5,
    alasan: 'KADALUARSA',
    keterangan: 'Kerupuk sisa kemarin tidak terjual',
    dicatatOleh: 'staf-001',
    tanggal: '2026-03-14T16:00:00Z',
  },
  {
    id: 'waste-002',
    produkId: 'prod-008',
    outletId: 'outlet-001',
    jumlah: 3,
    alasan: 'RUSAK',
    keterangan: 'Kemasan susu kotak bocor saat pengiriman',
    dicatatOleh: 'staf-003',
    tanggal: '2026-03-13T11:00:00Z',
  },
  {
    id: 'waste-003',
    produkId: 'prod-015',
    outletId: 'outlet-002',
    jumlah: 10,
    alasan: 'TIDAK_TERJUAL',
    keterangan: 'Sisa stok snack coklat mendekati kadaluarsa',
    dicatatOleh: 'staf-001',
    tanggal: '2026-03-10T17:00:00Z',
  },
  {
    id: 'waste-004',
    produkId: 'prod-006',
    outletId: 'outlet-001',
    jumlah: 8,
    alasan: 'TIDAK_TERJUAL',
    keterangan: 'Gorengan tidak habis terjual sore hari',
    dicatatOleh: 'staf-007',
    tanggal: '2026-03-12T17:30:00Z',
  },
  {
    id: 'waste-005',
    produkId: 'prod-011',
    outletId: 'outlet-002',
    jumlah: 2,
    alasan: 'RUSAK',
    keterangan: 'Sachet shampo robek saat penumpukan',
    dicatatOleh: 'staf-004',
    tanggal: '2026-03-11T09:00:00Z',
  },
]

// ─── PRODUK BUNDLING ───────────────────────────────────────────────────────────

export const produkBundling: ProdukBundling[] = [
  {
    id: 'bundle-001',
    nama: 'Paket Sarapan Hemat',
    hargaPaket: 8000,
    komponen: [
      { produkId: 'prod-001', nama: 'Nasi Putih', qty: 1 },
      { produkId: 'prod-004', nama: 'Es Teh Manis', qty: 1 },
    ],
    isActive: true,
    createdAt: '2026-03-01T00:00:00Z',
  },
  {
    id: 'bundle-002',
    nama: 'Paket Makan Siang Lengkap',
    hargaPaket: 18000,
    komponen: [
      { produkId: 'prod-001', nama: 'Nasi Putih', qty: 1 },
      { produkId: 'prod-002', nama: 'Ayam Goreng', qty: 1 },
      { produkId: 'prod-003', nama: 'Sayur Bayam', qty: 1 },
    ],
    isActive: true,
    createdAt: '2026-03-01T00:00:00Z',
  },
  {
    id: 'bundle-003',
    nama: 'Paket Kebersihan Bulanan',
    hargaPaket: 13000,
    komponen: [
      { produkId: 'prod-009', nama: 'Sabun Mandi', qty: 1 },
      { produkId: 'prod-011', nama: 'Shampo Sachet', qty: 2 },
    ],
    isActive: true,
    createdAt: '2026-03-05T00:00:00Z',
  },
  {
    id: 'bundle-004',
    nama: 'Paket Alat Tulis Lengkap',
    hargaPaket: 9000,
    komponen: [
      { produkId: 'prod-012', nama: 'Buku Tulis', qty: 1 },
      { produkId: 'prod-013', nama: 'Pensil 2B', qty: 1 },
      { produkId: 'prod-014', nama: 'Pulpen', qty: 1 },
    ],
    isActive: false,
    createdAt: '2026-02-15T00:00:00Z',
  },
]

// ─── COMMERCE — Shift Kasir ──────────────────────────────────────────────────

export const shiftKasir: ShiftKasir[] = [
  {
    id: 'shift-001',
    outletId: 'outlet-001',
    kasirId: 'staf-003',
    kasirNama: 'Ahmad Fauzi',
    waktuBuka: '2026-03-15T07:00:00Z',
    waktuTutup: '2026-03-15T15:00:00Z',
    saldoAwal: 200000,
    totalTunai: 850000,
    totalQris: 320000,
    totalWallet: 430000,
    jumlahTransaksi: 47,
    uangFisikAkhir: 1045000,
    selisih: -5000,
    catatanSelisih: 'Kembalian kurang Rp 5.000',
    status: 'SELESAI',
    createdAt: '2026-03-15T07:00:00Z',
  },
  {
    id: 'shift-002',
    outletId: 'outlet-002',
    kasirId: 'staf-004',
    kasirNama: 'Siti Aminah',
    waktuBuka: '2026-03-15T07:30:00Z',
    waktuTutup: null,
    saldoAwal: 150000,
    totalTunai: 0,
    totalQris: 0,
    totalWallet: 0,
    jumlahTransaksi: 0,
    uangFisikAkhir: null,
    selisih: null,
    catatanSelisih: null,
    status: 'AKTIF',
    createdAt: '2026-03-15T07:30:00Z',
  },
]

// ─── COMMERCE — Pelanggan ────────────────────────────────────────────────────

export const pelanggan: Pelanggan[] = [
  {
    id: 'plg-001',
    nama: 'Ahmad Fauzi',
    tipe: 'SANTRI',
    noHp: '081234567890',
    email: '',
    segmenHarga: 'SANTRI',
    totalPembelian: 285000,
    terakhirBeli: '2026-03-14T10:30:00Z',
    isActive: true,
    createdAt: '2025-08-01T00:00:00Z',
  },
  {
    id: 'plg-002',
    nama: 'Ustadz Budi Santoso',
    tipe: 'GURU',
    noHp: '087654321098',
    email: 'budi@pesantren.id',
    segmenHarga: 'GURU',
    totalPembelian: 520000,
    terakhirBeli: '2026-03-13T12:00:00Z',
    isActive: true,
    createdAt: '2025-08-01T00:00:00Z',
  },
  {
    id: 'plg-003',
    nama: 'Hasan Basri',
    tipe: 'UMUM',
    noHp: '082233445566',
    email: '',
    segmenHarga: 'REGULER',
    totalPembelian: 95000,
    terakhirBeli: '2026-03-10T09:00:00Z',
    isActive: true,
    createdAt: '2025-09-15T00:00:00Z',
  },
]

// ─── D4 AKADEMIK ─────────────────────────────────────────────────────────────

import type {
  TahunAjaran, EventKalender, Kelas, MataPelajaran, PengajaranAssignment,
} from '../types'

export const tahunAjaran: TahunAjaran[] = [
  {
    id: 'ta-2025-2026',
    nama: '2025/2026',
    tanggalMulai: '2025-07-14',
    tanggalSelesai: '2026-06-30',
    status: 'AKTIF',
    semesters: [
      {
        id: 'sem-ganjil-2526',
        tahunAjaranId: 'ta-2025-2026',
        nama: 'Semester Ganjil 2025/2026',
        tipe: 'GANJIL',
        tanggalMulai: '2025-07-14',
        tanggalSelesai: '2025-12-20',
        status: 'SELESAI',
      },
      {
        id: 'sem-genap-2526',
        tahunAjaranId: 'ta-2025-2026',
        nama: 'Semester Genap 2025/2026',
        tipe: 'GENAP',
        tanggalMulai: '2026-01-06',
        tanggalSelesai: '2026-06-30',
        status: 'AKTIF',
      },
    ],
    createdAt: '2025-07-01T00:00:00Z',
  },
]

export const eventKalender: EventKalender[] = [
  {
    id: 'ev-001', nama: 'Libur Idul Fitri 1447H', tipe: 'LIBUR', isLibur: true,
    tanggalMulai: '2026-03-28', tanggalSelesai: '2026-04-06',
    tahunAjaranId: 'ta-2025-2026', semesterId: 'sem-genap-2526',
    createdAt: '2026-01-06T00:00:00Z',
  },
  {
    id: 'ev-002', nama: 'UTS Semester Genap', tipe: 'UJIAN', isLibur: false,
    tanggalMulai: '2026-03-09', tanggalSelesai: '2026-03-14',
    tahunAjaranId: 'ta-2025-2026', semesterId: 'sem-genap-2526',
    createdAt: '2026-01-06T00:00:00Z',
  },
  {
    id: 'ev-003', nama: 'Pondok Ramadhan', tipe: 'KEGIATAN', isLibur: false,
    tanggalMulai: '2026-03-01', tanggalSelesai: '2026-03-27',
    tahunAjaranId: 'ta-2025-2026', semesterId: 'sem-genap-2526',
    keterangan: 'Program Pondok Ramadhan seluruh santri',
    createdAt: '2026-01-06T00:00:00Z',
  },
]

export const kelas: Kelas[] = [
  {
    id: 'kelas-7a', nama: 'VII-A', lembagaId: 'MTs', tingkat: 7,
    tahunAjaranId: 'ta-2025-2026', waliKelasId: 'staf-003',
    jenisKelamin: 'PUTRA', kapasitas: 30, isActive: true,
    createdAt: '2025-07-14T00:00:00Z',
  },
  {
    id: 'kelas-7b', nama: 'VII-B', lembagaId: 'MTs', tingkat: 7,
    tahunAjaranId: 'ta-2025-2026', waliKelasId: 'staf-004',
    jenisKelamin: 'PUTRI', kapasitas: 30, isActive: true,
    createdAt: '2025-07-14T00:00:00Z',
  },
  {
    id: 'kelas-8a', nama: 'VIII-A', lembagaId: 'MTs', tingkat: 8,
    tahunAjaranId: 'ta-2025-2026', waliKelasId: undefined,
    jenisKelamin: 'PUTRA', kapasitas: 30, isActive: true,
    createdAt: '2025-07-14T00:00:00Z',
  },
  {
    id: 'kelas-10a', nama: 'X-A', lembagaId: 'MA', tingkat: 10,
    tahunAjaranId: 'ta-2025-2026', waliKelasId: undefined,
    jenisKelamin: 'CAMPURAN', kapasitas: 35, isActive: true,
    createdAt: '2025-07-14T00:00:00Z',
  },
]

export const mataPelajaran: MataPelajaran[] = [
  {
    id: 'mapel-mtk', nama: 'Matematika', kode: 'MTK', lembagaId: 'MTs', kkm: 75,
    komponenNilai: [
      { tipe: 'TUGAS', bobot: 20, label: 'Tugas Harian' },
      { tipe: 'UTS', bobot: 30, label: 'UTS' },
      { tipe: 'UAS', bobot: 40, label: 'UAS' },
      { tipe: 'PRAKTIK', bobot: 10, label: 'Praktik' },
    ], isActive: true, createdAt: '2025-07-14T00:00:00Z',
  },
  {
    id: 'mapel-bin', nama: 'Bahasa Indonesia', kode: 'BIN', lembagaId: 'MTs', kkm: 75,
    komponenNilai: [
      { tipe: 'TUGAS', bobot: 20, label: 'Tugas Harian' },
      { tipe: 'UTS', bobot: 30, label: 'UTS' },
      { tipe: 'UAS', bobot: 40, label: 'UAS' },
      { tipe: 'PRAKTIK', bobot: 10, label: 'Praktik' },
    ], isActive: true, createdAt: '2025-07-14T00:00:00Z',
  },
  {
    id: 'mapel-big', nama: 'Bahasa Inggris', kode: 'BIG', lembagaId: 'MTs', kkm: 72,
    komponenNilai: [
      { tipe: 'TUGAS', bobot: 20, label: 'Tugas Harian' },
      { tipe: 'UTS', bobot: 30, label: 'UTS' },
      { tipe: 'UAS', bobot: 40, label: 'UAS' },
      { tipe: 'PRAKTIK', bobot: 10, label: 'Praktik' },
    ], isActive: true, createdAt: '2025-07-14T00:00:00Z',
  },
  {
    id: 'mapel-qhd', nama: "Qur'an Hadist", kode: 'QHD', lembagaId: 'MTs', kkm: 80,
    komponenNilai: [
      { tipe: 'TUGAS', bobot: 15, label: 'Tugas Harian' },
      { tipe: 'UTS', bobot: 25, label: 'UTS' },
      { tipe: 'UAS', bobot: 40, label: 'UAS' },
      { tipe: 'PRAKTIK', bobot: 20, label: 'Hafalan' },
    ], isActive: true, createdAt: '2025-07-14T00:00:00Z',
  },
  {
    id: 'mapel-fiq', nama: 'Fiqih', kode: 'FIQ', lembagaId: 'MTs', kkm: 78,
    komponenNilai: [
      { tipe: 'TUGAS', bobot: 20, label: 'Tugas Harian' },
      { tipe: 'UTS', bobot: 30, label: 'UTS' },
      { tipe: 'UAS', bobot: 40, label: 'UAS' },
      { tipe: 'PRAKTIK', bobot: 10, label: 'Praktik' },
    ], isActive: true, createdAt: '2025-07-14T00:00:00Z',
  },
  {
    id: 'mapel-ipa', nama: 'IPA', kode: 'IPA', lembagaId: 'MTs', kkm: 73,
    komponenNilai: [
      { tipe: 'TUGAS', bobot: 20, label: 'Tugas Harian' },
      { tipe: 'UTS', bobot: 30, label: 'UTS' },
      { tipe: 'UAS', bobot: 40, label: 'UAS' },
      { tipe: 'PRAKTIK', bobot: 10, label: 'Praktik' },
    ], isActive: true, createdAt: '2025-07-14T00:00:00Z',
  },
]

export const pengajaranAssignment: PengajaranAssignment[] = [
  {
    id: 'pa-001', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a',
    mataPelajaranId: 'mapel-mtk', guruId: 'staf-003', jamPerMinggu: 4, isActive: true,
    createdAt: '2026-01-06T00:00:00Z',
  },
  {
    id: 'pa-002', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a',
    mataPelajaranId: 'mapel-bin', guruId: 'staf-004', jamPerMinggu: 4, isActive: true,
    createdAt: '2026-01-06T00:00:00Z',
  },
  {
    id: 'pa-003', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a',
    mataPelajaranId: 'mapel-big', guruId: 'staf-003', jamPerMinggu: 3, isActive: true,
    createdAt: '2026-01-06T00:00:00Z',
  },
  {
    id: 'pa-004', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a',
    mataPelajaranId: 'mapel-qhd', guruId: 'staf-005', jamPerMinggu: 3, isActive: true,
    createdAt: '2026-01-06T00:00:00Z',
  },
  {
    id: 'pa-005', semesterId: 'sem-genap-2526', kelasId: 'kelas-8a',
    mataPelajaranId: 'mapel-mtk', guruId: 'staf-003', jamPerMinggu: 4, isActive: true,
    createdAt: '2026-01-06T00:00:00Z',
  },
  {
    id: 'pa-006', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a',
    mataPelajaranId: 'mapel-fiq', guruId: 'staf-010', jamPerMinggu: 3, isActive: true,
    createdAt: '2026-01-06T00:00:00Z',
  },
  {
    id: 'pa-007', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a',
    mataPelajaranId: 'mapel-ipa', guruId: 'staf-011', jamPerMinggu: 3, isActive: true,
    createdAt: '2026-01-06T00:00:00Z',
  },
]

// ─── D4 AKADEMIK — JADWAL & ABSENSI ───────────────────────────────────────────

// Jadwal VII-A semester Genap 2025/2026
// 6 mapel: MTK(pa-001,staf-003), BIN(pa-002,staf-004), BIG(pa-003,staf-003),
//          QHD(pa-004,staf-005), FIQ(pa-006,staf-010), IPA(pa-007,staf-011)
export const slotJadwal: SlotJadwal[] = [
  // ── SENIN ──
  { id: 'sj-01', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-001', hari: 'SENIN', jamKe: 1, jamMulai: '07:00', jamSelesai: '07:45', ruangan: 'Kelas 7A', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
  { id: 'sj-02', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-001', hari: 'SENIN', jamKe: 2, jamMulai: '07:45', jamSelesai: '08:30', ruangan: 'Kelas 7A', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
  { id: 'sj-03', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-003', hari: 'SENIN', jamKe: 3, jamMulai: '08:30', jamSelesai: '09:15', ruangan: 'Kelas 7A', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
  { id: 'sj-04', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-007', hari: 'SENIN', jamKe: 4, jamMulai: '09:30', jamSelesai: '10:15', ruangan: 'Lab IPA', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
  // ── SELASA ──
  { id: 'sj-05', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-002', hari: 'SELASA', jamKe: 1, jamMulai: '07:00', jamSelesai: '07:45', ruangan: 'Kelas 7A', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
  { id: 'sj-06', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-002', hari: 'SELASA', jamKe: 2, jamMulai: '07:45', jamSelesai: '08:30', ruangan: 'Kelas 7A', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
  { id: 'sj-07', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-004', hari: 'SELASA', jamKe: 3, jamMulai: '08:30', jamSelesai: '09:15', ruangan: 'Kelas 7A', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
  { id: 'sj-08', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-006', hari: 'SELASA', jamKe: 4, jamMulai: '09:30', jamSelesai: '10:15', ruangan: 'Kelas 7A', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
  // ── RABU ──
  { id: 'sj-09', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-001', hari: 'RABU', jamKe: 1, jamMulai: '07:00', jamSelesai: '07:45', ruangan: 'Kelas 7A', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
  { id: 'sj-10', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-001', hari: 'RABU', jamKe: 2, jamMulai: '07:45', jamSelesai: '08:30', ruangan: 'Kelas 7A', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
  { id: 'sj-11', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-003', hari: 'RABU', jamKe: 3, jamMulai: '08:30', jamSelesai: '09:15', ruangan: 'Kelas 7A', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
  { id: 'sj-12', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-004', hari: 'RABU', jamKe: 4, jamMulai: '09:30', jamSelesai: '10:15', ruangan: 'Kelas 7A', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
  // ── KAMIS ──
  { id: 'sj-13', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-002', hari: 'KAMIS', jamKe: 1, jamMulai: '07:00', jamSelesai: '07:45', ruangan: 'Kelas 7A', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
  { id: 'sj-14', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-002', hari: 'KAMIS', jamKe: 2, jamMulai: '07:45', jamSelesai: '08:30', ruangan: 'Kelas 7A', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
  { id: 'sj-15', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-006', hari: 'KAMIS', jamKe: 3, jamMulai: '08:30', jamSelesai: '09:15', ruangan: 'Kelas 7A', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
  { id: 'sj-16', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-007', hari: 'KAMIS', jamKe: 4, jamMulai: '09:30', jamSelesai: '10:15', ruangan: 'Lab IPA', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
  // ── JUMAT ──
  { id: 'sj-17', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-004', hari: 'JUMAT', jamKe: 1, jamMulai: '07:00', jamSelesai: '07:45', ruangan: 'Kelas 7A', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
  { id: 'sj-18', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-007', hari: 'JUMAT', jamKe: 2, jamMulai: '07:45', jamSelesai: '08:30', ruangan: 'Lab IPA', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
  { id: 'sj-19', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-003', hari: 'JUMAT', jamKe: 3, jamMulai: '08:30', jamSelesai: '09:15', ruangan: 'Kelas 7A', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
  { id: 'sj-20', semesterId: 'sem-genap-2526', kelasId: 'kelas-7a', pengajaranAssignmentId: 'pa-006', hari: 'JUMAT', jamKe: 4, jamMulai: '09:30', jamSelesai: '10:15', ruangan: 'Kelas 7A', isActive: true, createdAt: '2026-01-06T00:00:00Z' },
]

// Absensi VII-A — 2 minggu terakhir (2026-03-02 s/d 2026-03-13)
// 3 santri × 4 slot/hari × 10 hari kerja = 120, ambil representatif ±65 records
// Senin jam pertama referensi: sj-01; Selasa: sj-05; Rabu: sj-09; Kamis: sj-13; Jumat: sj-17
const S1 = 'santri-001', S2 = 'santri-akd-001', S3 = 'santri-akd-002'
const NOW = new Date().toISOString()

function ar(
  id: string, slotId: string, santriId: string, tanggal: string,
  status: AbsensiRecord['status'], menitTerlambat?: number,
  catatan?: string, isFromIzin = false, isKoreksi = false,
): AbsensiRecord {
  return { id, slotJadwalId: slotId, santriId, tanggal, status,
    menitTerlambat, catatan, isFromIzinBoarding: isFromIzin,
    isKoreksi, createdBy: 'staf-010', createdAt: `${tanggal}T07:00:00Z`, updatedAt: NOW }
}

export const absensiRecord: AbsensiRecord[] = [
  // ── Senin 2026-03-02 ──
  ar('ab-001', 'sj-01', S1, '2026-03-02', 'HADIR'),
  ar('ab-002', 'sj-02', S1, '2026-03-02', 'HADIR'),
  ar('ab-003', 'sj-01', S2, '2026-03-02', 'HADIR'),
  ar('ab-004', 'sj-02', S2, '2026-03-02', 'HADIR'),
  ar('ab-005', 'sj-01', S3, '2026-03-02', 'TERLAMBAT', 15),
  ar('ab-006', 'sj-02', S3, '2026-03-02', 'HADIR'),
  // ── Selasa 2026-03-03 ──
  ar('ab-007', 'sj-05', S1, '2026-03-03', 'HADIR'),
  ar('ab-008', 'sj-06', S1, '2026-03-03', 'HADIR'),
  ar('ab-009', 'sj-05', S2, '2026-03-03', 'SAKIT', undefined, 'Demam, ada surat keterangan dokter'),
  ar('ab-010', 'sj-06', S2, '2026-03-03', 'SAKIT', undefined, 'Demam, ada surat keterangan dokter'),
  ar('ab-011', 'sj-05', S3, '2026-03-03', 'HADIR'),
  ar('ab-012', 'sj-06', S3, '2026-03-03', 'HADIR'),
  // ── Rabu 2026-03-04 ──
  ar('ab-013', 'sj-09', S1, '2026-03-04', 'HADIR'),
  ar('ab-014', 'sj-10', S1, '2026-03-04', 'HADIR'),
  ar('ab-015', 'sj-09', S2, '2026-03-04', 'HADIR'),
  ar('ab-016', 'sj-10', S2, '2026-03-04', 'HADIR'),
  ar('ab-017', 'sj-09', S3, '2026-03-04', 'ALPHA', undefined, 'Tidak masuk tanpa keterangan'),
  ar('ab-018', 'sj-10', S3, '2026-03-04', 'ALPHA', undefined, 'Tidak masuk tanpa keterangan'),
  // ── Kamis 2026-03-05 ──
  ar('ab-019', 'sj-13', S1, '2026-03-05', 'HADIR'),
  ar('ab-020', 'sj-14', S1, '2026-03-05', 'HADIR'),
  ar('ab-021', 'sj-13', S2, '2026-03-05', 'HADIR'),
  ar('ab-022', 'sj-14', S2, '2026-03-05', 'HADIR'),
  ar('ab-023', 'sj-13', S3, '2026-03-05', 'HADIR'),
  ar('ab-024', 'sj-14', S3, '2026-03-05', 'HADIR'),
  // ── Jumat 2026-03-06 ──
  ar('ab-025', 'sj-17', S1, '2026-03-06', 'HADIR'),
  ar('ab-026', 'sj-18', S1, '2026-03-06', 'HADIR'),
  ar('ab-027', 'sj-17', S2, '2026-03-06', 'SAKIT', undefined, 'Lanjutan sakit'),
  ar('ab-028', 'sj-18', S2, '2026-03-06', 'SAKIT', undefined, 'Lanjutan sakit'),
  ar('ab-029', 'sj-17', S3, '2026-03-06', 'IZIN', undefined, 'Izin keluarga disetujui Wali Kelas', true),
  ar('ab-030', 'sj-18', S3, '2026-03-06', 'IZIN', undefined, 'Izin keluarga disetujui Wali Kelas', true),
  // ── Senin 2026-03-09 ──
  ar('ab-031', 'sj-01', S1, '2026-03-09', 'HADIR'),
  ar('ab-032', 'sj-02', S1, '2026-03-09', 'HADIR'),
  ar('ab-033', 'sj-01', S2, '2026-03-09', 'HADIR'),
  ar('ab-034', 'sj-02', S2, '2026-03-09', 'HADIR'),
  ar('ab-035', 'sj-01', S3, '2026-03-09', 'HADIR'),
  ar('ab-036', 'sj-02', S3, '2026-03-09', 'HADIR'),
  // ── Selasa 2026-03-10 ──
  ar('ab-037', 'sj-05', S1, '2026-03-10', 'HADIR'),
  ar('ab-038', 'sj-06', S1, '2026-03-10', 'HADIR'),
  ar('ab-039', 'sj-05', S2, '2026-03-10', 'HADIR'),
  ar('ab-040', 'sj-06', S2, '2026-03-10', 'HADIR'),
  ar('ab-041', 'sj-05', S3, '2026-03-10', 'ALPHA', undefined, 'Tidak ada keterangan'),
  ar('ab-042', 'sj-06', S3, '2026-03-10', 'ALPHA', undefined, 'Tidak ada keterangan'),
  // ── Rabu 2026-03-11 ──
  ar('ab-043', 'sj-09', S1, '2026-03-11', 'HADIR'),
  ar('ab-044', 'sj-10', S1, '2026-03-11', 'HADIR'),
  ar('ab-045', 'sj-09', S2, '2026-03-11', 'TERLAMBAT', 10),
  ar('ab-046', 'sj-10', S2, '2026-03-11', 'HADIR'),
  ar('ab-047', 'sj-09', S3, '2026-03-11', 'HADIR'),
  ar('ab-048', 'sj-10', S3, '2026-03-11', 'HADIR'),
  // ── Kamis 2026-03-12 ──
  ar('ab-049', 'sj-13', S1, '2026-03-12', 'SAKIT', undefined, 'Flu, surat dari UKS'),
  ar('ab-050', 'sj-14', S1, '2026-03-12', 'SAKIT', undefined, 'Flu, surat dari UKS'),
  ar('ab-051', 'sj-13', S2, '2026-03-12', 'HADIR'),
  ar('ab-052', 'sj-14', S2, '2026-03-12', 'HADIR'),
  ar('ab-053', 'sj-13', S3, '2026-03-12', 'HADIR'),
  ar('ab-054', 'sj-14', S3, '2026-03-12', 'HADIR'),
  // ── Jumat 2026-03-13 ──
  ar('ab-055', 'sj-17', S1, '2026-03-13', 'HADIR'),
  ar('ab-056', 'sj-18', S1, '2026-03-13', 'HADIR'),
  ar('ab-057', 'sj-17', S2, '2026-03-13', 'HADIR'),
  ar('ab-058', 'sj-18', S2, '2026-03-13', 'HADIR'),
  ar('ab-059', 'sj-17', S3, '2026-03-13', 'TERLAMBAT', 20),
  ar('ab-060', 'sj-18', S3, '2026-03-13', 'HADIR'),
  // ── Tambahan slot siang Senin-Selasa ──
  ar('ab-061', 'sj-03', S1, '2026-03-02', 'HADIR'),
  ar('ab-062', 'sj-04', S1, '2026-03-02', 'HADIR'),
  ar('ab-063', 'sj-03', S2, '2026-03-02', 'HADIR'),
  ar('ab-064', 'sj-04', S2, '2026-03-02', 'HADIR'),
  ar('ab-065', 'sj-03', S3, '2026-03-02', 'HADIR'),
]

export const koreksiAbsensi: KoreksiAbsensi[] = [
  {
    id: 'kor-001',
    absensiRecordId: 'ab-017',
    statusSebelum: 'ALPHA',
    statusSesudah: 'SAKIT',
    alasan: 'Orang tua menghubungi wali kelas — ternyata sakit, surat menyusul',
    tipe: 'WALI_KELAS',
    createdBy: 'staf-010',
    createdAt: '2026-03-05T14:00:00Z',
  },
]

// ─── D6 PRODUKSI ─────────────────────────────────────────────────────────────

export const bahanBaku: BahanBaku[] = [
  { id: 'bb-001', nama: 'Tepung Terigu',   satuan: 'KG',    stok: 50,   stokMinimum: 10,  hargaBeli: 12000, supplier: 'Toko Bahan Kue Berkah', status: 'AKTIF', reorderPoint: 25, leadTimeDays: 3, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'bb-002', nama: 'Telur Ayam',      satuan: 'BUTIR', stok: 200,  stokMinimum: 30,  hargaBeli: 2000,  supplier: 'Pak Hendra Telur',       status: 'AKTIF', reorderPoint: 80, leadTimeDays: 1, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'bb-003', nama: 'Gula Pasir',      satuan: 'KG',    stok: 30,   stokMinimum: 5,   hargaBeli: 14000, supplier: 'Toko Bahan Kue Berkah', status: 'AKTIF', reorderPoint: 20, leadTimeDays: 2, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'bb-004', nama: 'Mentega',         satuan: 'GRAM',  stok: 5000, stokMinimum: 500, hargaBeli: 50,    supplier: 'Toko Bahan Kue Berkah', status: 'AKTIF', reorderPoint: 2000, leadTimeDays: 2, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'bb-005', nama: 'Ayam Potong',     satuan: 'KG',    stok: 15,   stokMinimum: 5,   hargaBeli: 35000, supplier: 'Pak Slamet Ayam',        status: 'AKTIF', reorderPoint: 20, leadTimeDays: 1, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'bb-006', nama: 'Tepung Bumbu FC', satuan: 'GRAM',  stok: 3000, stokMinimum: 500, hargaBeli: 25,    supplier: 'Distributor FC',          status: 'AKTIF', reorderPoint: 1000, leadTimeDays: 7, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'bb-007', nama: 'Susu Cair',       satuan: 'ML',    stok: 2000, stokMinimum: 500, hargaBeli: 15,    supplier: 'Toko Bahan Kue Berkah', status: 'AKTIF', reorderPoint: 2500, leadTimeDays: 2, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'bb-008', nama: 'Coklat Bubuk',    satuan: 'GRAM',  stok: 1500, stokMinimum: 200, hargaBeli: 80,    supplier: 'Toko Bahan Kue Berkah', status: 'AKTIF', reorderPoint: 1800, leadTimeDays: 3, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
]

export const mutasiBahanBaku: MutasiBahanBaku[] = [
  { id: 'mbb-001', bahanBakuId: 'bb-001', tipe: 'MASUK',  jumlah: 20,  stokSebelum: 0,  stokSesudah: 20,  keterangan: 'Stok awal',       createdBy: 'staf-001', createdAt: '2026-03-01T00:00:00Z' },
  { id: 'mbb-002', bahanBakuId: 'bb-002', tipe: 'MASUK',  jumlah: 200, stokSebelum: 0,  stokSesudah: 200, keterangan: 'Stok awal',       createdBy: 'staf-001', createdAt: '2026-03-01T00:00:00Z' },
  { id: 'mbb-003', bahanBakuId: 'bb-005', tipe: 'MASUK',  jumlah: 20,  stokSebelum: 0,  stokSesudah: 20,  keterangan: 'Stok awal',       createdBy: 'staf-001', createdAt: '2026-03-01T00:00:00Z' },
  { id: 'mbb-004', bahanBakuId: 'bb-001', tipe: 'KELUAR', jumlah: 5,   stokSebelum: 20, stokSesudah: 15,  keterangan: 'Produksi roti',   createdBy: 'staf-001', createdAt: '2026-03-10T06:00:00Z' },
  { id: 'mbb-005', bahanBakuId: 'bb-005', tipe: 'KELUAR', jumlah: 5,   stokSebelum: 20, stokSesudah: 15,  keterangan: 'Produksi ayam FC', createdBy: 'staf-001', createdAt: '2026-03-12T11:00:00Z' },
]

export const resepProduksi: ResepProduksi[] = [
  {
    id: 'resep-001', produkId: 'prod-bakery-001', namaProduk: 'Roti Coklat',
    komponenBahan: [
      { bahanBakuId: 'bb-001', namaBahan: 'Tepung Terigu', jumlah: 0.2,  satuan: 'KG'    },
      { bahanBakuId: 'bb-002', namaBahan: 'Telur Ayam',    jumlah: 2,    satuan: 'BUTIR' },
      { bahanBakuId: 'bb-003', namaBahan: 'Gula Pasir',    jumlah: 0.05, satuan: 'KG'    },
      { bahanBakuId: 'bb-004', namaBahan: 'Mentega',       jumlah: 30,   satuan: 'GRAM'  },
      { bahanBakuId: 'bb-008', namaBahan: 'Coklat Bubuk',  jumlah: 10,   satuan: 'GRAM'  },
    ],
    hasilPerBatch: 1, hppPerUnit: 9400, waktuProduksiMenit: 30, versi: 1, isAktif: true,
    catatan: 'Resep standar roti coklat — panggang 180°C 20 menit',
    createdBy: 'staf-001', createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z',
  },
  {
    id: 'resep-002', produkId: 'prod-bakery-002', namaProduk: 'Donat Gula',
    komponenBahan: [
      { bahanBakuId: 'bb-001', namaBahan: 'Tepung Terigu', jumlah: 0.15, satuan: 'KG'    },
      { bahanBakuId: 'bb-002', namaBahan: 'Telur Ayam',    jumlah: 1,    satuan: 'BUTIR' },
      { bahanBakuId: 'bb-003', namaBahan: 'Gula Pasir',    jumlah: 0.04, satuan: 'KG'    },
      { bahanBakuId: 'bb-004', namaBahan: 'Mentega',       jumlah: 20,   satuan: 'GRAM'  },
    ],
    hasilPerBatch: 1, hppPerUnit: 5360, waktuProduksiMenit: 25, versi: 1, isAktif: true,
    catatan: 'Donat goreng tabur gula halus',
    createdBy: 'staf-001', createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z',
  },
  {
    id: 'resep-003', produkId: 'prod-002', namaProduk: 'Ayam Goreng FC',
    komponenBahan: [
      { bahanBakuId: 'bb-005', namaBahan: 'Ayam Potong',     jumlah: 0.25, satuan: 'KG'   },
      { bahanBakuId: 'bb-006', namaBahan: 'Tepung Bumbu FC', jumlah: 30,   satuan: 'GRAM' },
    ],
    hasilPerBatch: 1, hppPerUnit: 9500, waktuProduksiMenit: 15, versi: 1, isAktif: true,
    catatan: 'Goreng hingga keemasan, sekitar 10-12 menit',
    createdBy: 'staf-001', createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z',
  },
]

export const batchProduksi: BatchProduksi[] = [
  {
    id: 'bp-001', resepId: 'resep-001', namaProduk: 'Roti Coklat', jumlahBatch: 20, jumlahProdukJadi: 20,
    bahanTerpakai: [
      { bahanBakuId: 'bb-001', namaBahan: 'Tepung Terigu', jumlah: 4,   satuan: 'KG'    },
      { bahanBakuId: 'bb-002', namaBahan: 'Telur Ayam',    jumlah: 40,  satuan: 'BUTIR' },
      { bahanBakuId: 'bb-003', namaBahan: 'Gula Pasir',    jumlah: 1,   satuan: 'KG'    },
      { bahanBakuId: 'bb-004', namaBahan: 'Mentega',       jumlah: 600, satuan: 'GRAM'  },
      { bahanBakuId: 'bb-008', namaBahan: 'Coklat Bubuk',  jumlah: 200, satuan: 'GRAM'  },
    ],
    hppBatch: 188000, hppPerUnit: 9400, status: 'SELESAI',
    outletTujuanId: 'outlet-001', createdBy: 'staf-001',
    createdAt: '2026-03-14T05:00:00Z', updatedAt: '2026-03-14T06:00:00Z',
  },
  {
    id: 'bp-002', resepId: 'resep-002', namaProduk: 'Donat Gula', jumlahBatch: 15, jumlahProdukJadi: 15,
    bahanTerpakai: [
      { bahanBakuId: 'bb-001', namaBahan: 'Tepung Terigu', jumlah: 2.25, satuan: 'KG'    },
      { bahanBakuId: 'bb-002', namaBahan: 'Telur Ayam',    jumlah: 15,   satuan: 'BUTIR' },
      { bahanBakuId: 'bb-003', namaBahan: 'Gula Pasir',    jumlah: 0.6,  satuan: 'KG'    },
      { bahanBakuId: 'bb-004', namaBahan: 'Mentega',       jumlah: 300,  satuan: 'GRAM'  },
    ],
    hppBatch: 80400, hppPerUnit: 5360, status: 'SELESAI',
    outletTujuanId: 'outlet-001', createdBy: 'staf-001',
    createdAt: '2026-03-15T05:30:00Z', updatedAt: '2026-03-15T06:30:00Z',
  },
  {
    id: 'bp-003', resepId: 'resep-001', namaProduk: 'Roti Coklat', jumlahBatch: 10, jumlahProdukJadi: 0,
    bahanTerpakai: [], hppBatch: 94000, hppPerUnit: 9400, status: 'DRAFT',
    outletTujuanId: 'outlet-001', createdBy: 'staf-001',
    createdAt: '2026-03-16T04:00:00Z', updatedAt: '2026-03-16T04:00:00Z',
  },
]

export const orderMTO: OrderMTO[] = [
  {
    id: 'mto-001', resepId: 'resep-003', namaProduk: 'Ayam Goreng FC', jumlah: 2, catatan: 'Level pedas 2',
    status: 'SELESAI',
    bahanTerpakai: [
      { bahanBakuId: 'bb-005', namaBahan: 'Ayam Potong',     jumlah: 0.5, satuan: 'KG'   },
      { bahanBakuId: 'bb-006', namaBahan: 'Tepung Bumbu FC', jumlah: 60,  satuan: 'GRAM' },
    ],
    hppOrder: 19000, createdBy: 'staf-001', createdAt: '2026-03-14T11:30:00Z', updatedAt: '2026-03-14T11:45:00Z',
  },
  {
    id: 'mto-002', resepId: 'resep-003', namaProduk: 'Ayam Goreng FC', jumlah: 3,
    status: 'SELESAI',
    bahanTerpakai: [
      { bahanBakuId: 'bb-005', namaBahan: 'Ayam Potong',     jumlah: 0.75, satuan: 'KG'   },
      { bahanBakuId: 'bb-006', namaBahan: 'Tepung Bumbu FC', jumlah: 90,   satuan: 'GRAM' },
    ],
    hppOrder: 28500, createdBy: 'staf-001', createdAt: '2026-03-15T12:00:00Z', updatedAt: '2026-03-15T12:20:00Z',
  },
  {
    id: 'mto-003', resepId: 'resep-003', namaProduk: 'Ayam Goreng FC', jumlah: 1,
    status: 'PROSES',
    bahanTerpakai: [], hppOrder: 0, createdBy: 'staf-001',
    createdAt: '2026-03-16T11:00:00Z', updatedAt: '2026-03-16T11:00:00Z',
  },
]

export const wasteLogProduksi: WasteLogProduksi[] = [
  {
    id: 'wlp-001', tipe: 'PRODUK_GAGAL', produkId: 'prod-bakery-001', namaItem: 'Roti Coklat',
    jumlah: 5, satuan: 'PCS', nilaiKerugian: 25000,
    alasan: 'Roti hangus saat dipanggang', batchProduksiId: 'bp-001',
    status: 'APPROVED', approvedBy: 'staf-001', approvedAt: '2026-03-14T06:30:00Z',
    createdBy: 'staf-001', createdAt: '2026-03-14T06:00:00Z',
  },
  {
    id: 'wlp-002', tipe: 'BAHAN_KADALUARSA', bahanBakuId: 'bb-007', namaItem: 'Susu Cair',
    jumlah: 500, satuan: 'ML', nilaiKerugian: 7500,
    alasan: 'Susu sudah basi',
    status: 'PENDING_APPROVAL',
    createdBy: 'staf-001', createdAt: '2026-03-15T07:00:00Z',
  },
  {
    id: 'wlp-003', tipe: 'SISA_PRODUKSI', produkId: 'prod-bakery-002', namaItem: 'Donat Gula',
    jumlah: 3, satuan: 'PCS', nilaiKerugian: 12000,
    alasan: 'Sisa produksi tidak terjual',
    status: 'APPROVED', approvedBy: 'staf-001', approvedAt: '2026-03-15T15:00:00Z',
    createdBy: 'staf-001', createdAt: '2026-03-15T14:00:00Z',
  },
]

// ─── D4 NILAI SANTRI ──────────────────────────────────────────────────────────
// mapel-mtk: TUGAS:20, UTS:30, UAS:40, PRAKTIK:10. KKM:75
// mapel-bin: TUGAS:20, UTS:30, UAS:40, PRAKTIK:10. KKM:75
// mapel-big: TUGAS:20, UTS:30, UAS:40, PRAKTIK:10. KKM:72

export const nilaiSantri: NilaiSantri[] = [
  // santri-001 — semua di atas KKM
  {
    id: 'ns-001', santriId: 'santri-001', kelasId: 'kelas-7a',
    mataPelajaranId: 'mapel-mtk', semesterId: 'sem-genap-2526',
    komponenNilai: [
      { tipe: 'TUGAS', nilai: 88, bobot: 20 },
      { tipe: 'UTS',   nilai: 82, bobot: 30 },
      { tipe: 'UAS',   nilai: 85, bobot: 40 },
      { tipe: 'PRAKTIK', nilai: 90, bobot: 10 },
    ],
    nilaiAkhir: 85.2, nilaiHuruf: 'B', predikat: 'Baik',
    statusNilai: 'FINAL', inputBy: 'staf-003',
    createdAt: '2026-03-16T08:00:00Z', updatedAt: '2026-03-16T08:00:00Z',
  },
  {
    id: 'ns-002', santriId: 'santri-001', kelasId: 'kelas-7a',
    mataPelajaranId: 'mapel-bin', semesterId: 'sem-genap-2526',
    komponenNilai: [
      { tipe: 'TUGAS', nilai: 90, bobot: 20 },
      { tipe: 'UTS',   nilai: 85, bobot: 30 },
      { tipe: 'UAS',   nilai: 88, bobot: 40 },
      { tipe: 'PRAKTIK', nilai: 92, bobot: 10 },
    ],
    nilaiAkhir: 88.0, nilaiHuruf: 'B', predikat: 'Baik',
    statusNilai: 'FINAL', inputBy: 'staf-004',
    createdAt: '2026-03-16T08:00:00Z', updatedAt: '2026-03-16T08:00:00Z',
  },
  {
    id: 'ns-003', santriId: 'santri-001', kelasId: 'kelas-7a',
    mataPelajaranId: 'mapel-big', semesterId: 'sem-genap-2526',
    komponenNilai: [
      { tipe: 'TUGAS', nilai: 85, bobot: 20 },
      { tipe: 'UTS',   nilai: 78, bobot: 30 },
      { tipe: 'UAS',   nilai: 80, bobot: 40 },
      { tipe: 'PRAKTIK', nilai: 82, bobot: 10 },
    ],
    // 85×0.2 + 78×0.3 + 80×0.4 + 82×0.1 = 17+23.4+32+8.2 = 80.6
    nilaiAkhir: 80.6, nilaiHuruf: 'B', predikat: 'Baik',
    statusNilai: 'FINAL', inputBy: 'staf-003',
    createdAt: '2026-03-16T08:00:00Z', updatedAt: '2026-03-16T08:00:00Z',
  },
  // santri-akd-001 (Umar Habibi) — semua di atas KKM
  {
    id: 'ns-004', santriId: 'santri-akd-001', kelasId: 'kelas-7a',
    mataPelajaranId: 'mapel-mtk', semesterId: 'sem-genap-2526',
    komponenNilai: [
      { tipe: 'TUGAS', nilai: 82, bobot: 20 },
      { tipe: 'UTS',   nilai: 79, bobot: 30 },
      { tipe: 'UAS',   nilai: 77, bobot: 40 },
      { tipe: 'PRAKTIK', nilai: 80, bobot: 10 },
    ],
    // 82×0.2 + 79×0.3 + 77×0.4 + 80×0.1 = 16.4+23.7+30.8+8 = 78.9
    nilaiAkhir: 78.9, nilaiHuruf: 'C', predikat: 'Cukup',
    statusNilai: 'FINAL', inputBy: 'staf-003',
    createdAt: '2026-03-16T08:00:00Z', updatedAt: '2026-03-16T08:00:00Z',
  },
  {
    id: 'ns-005', santriId: 'santri-akd-001', kelasId: 'kelas-7a',
    mataPelajaranId: 'mapel-bin', semesterId: 'sem-genap-2526',
    komponenNilai: [
      { tipe: 'TUGAS', nilai: 80, bobot: 20 },
      { tipe: 'UTS',   nilai: 76, bobot: 30 },
      { tipe: 'UAS',   nilai: 78, bobot: 40 },
      { tipe: 'PRAKTIK', nilai: 80, bobot: 10 },
    ],
    // 80×0.2 + 76×0.3 + 78×0.4 + 80×0.1 = 16+22.8+31.2+8 = 78.0
    nilaiAkhir: 78.0, nilaiHuruf: 'C', predikat: 'Cukup',
    statusNilai: 'FINAL', inputBy: 'staf-004',
    createdAt: '2026-03-16T08:00:00Z', updatedAt: '2026-03-16T08:00:00Z',
  },
  {
    id: 'ns-006', santriId: 'santri-akd-001', kelasId: 'kelas-7a',
    mataPelajaranId: 'mapel-big', semesterId: 'sem-genap-2526',
    komponenNilai: [
      { tipe: 'TUGAS', nilai: 75, bobot: 20 },
      { tipe: 'UTS',   nilai: 73, bobot: 30 },
      { tipe: 'UAS',   nilai: 74, bobot: 40 },
      { tipe: 'PRAKTIK', nilai: 76, bobot: 10 },
    ],
    // 75×0.2 + 73×0.3 + 74×0.4 + 76×0.1 = 15+21.9+29.6+7.6 = 74.1 >= KKM 72
    nilaiAkhir: 74.1, nilaiHuruf: 'C', predikat: 'Cukup',
    statusNilai: 'FINAL', inputBy: 'staf-003',
    createdAt: '2026-03-16T08:00:00Z', updatedAt: '2026-03-16T08:00:00Z',
  },
  // santri-akd-002 (Zaid Mubarok) — MTK & BIG di bawah KKM
  {
    id: 'ns-007', santriId: 'santri-akd-002', kelasId: 'kelas-7a',
    mataPelajaranId: 'mapel-mtk', semesterId: 'sem-genap-2526',
    komponenNilai: [
      { tipe: 'TUGAS', nilai: 60, bobot: 20 },
      { tipe: 'UTS',   nilai: 55, bobot: 30 },
      { tipe: 'UAS',   nilai: 58, bobot: 40 },
      { tipe: 'PRAKTIK', nilai: 60, bobot: 10 },
    ],
    // 60×0.2 + 55×0.3 + 58×0.4 + 60×0.1 = 12+16.5+23.2+6 = 57.7 < KKM 75
    nilaiAkhir: 57.7, nilaiHuruf: 'E', predikat: 'Sangat Kurang',
    statusNilai: 'FINAL', inputBy: 'staf-003',
    createdAt: '2026-03-16T08:00:00Z', updatedAt: '2026-03-16T08:00:00Z',
  },
  {
    id: 'ns-008', santriId: 'santri-akd-002', kelasId: 'kelas-7a',
    mataPelajaranId: 'mapel-bin', semesterId: 'sem-genap-2526',
    komponenNilai: [
      { tipe: 'TUGAS', nilai: 75, bobot: 20 },
      { tipe: 'UTS',   nilai: 76, bobot: 30 },
      { tipe: 'UAS',   nilai: 77, bobot: 40 },
      { tipe: 'PRAKTIK', nilai: 78, bobot: 10 },
    ],
    // 75×0.2 + 76×0.3 + 77×0.4 + 78×0.1 = 15+22.8+30.8+7.8 = 76.4 >= KKM 75
    nilaiAkhir: 76.4, nilaiHuruf: 'C', predikat: 'Cukup',
    statusNilai: 'FINAL', inputBy: 'staf-004',
    createdAt: '2026-03-16T08:00:00Z', updatedAt: '2026-03-16T08:00:00Z',
  },
  {
    id: 'ns-009', santriId: 'santri-akd-002', kelasId: 'kelas-7a',
    mataPelajaranId: 'mapel-big', semesterId: 'sem-genap-2526',
    komponenNilai: [
      { tipe: 'TUGAS', nilai: 64, bobot: 20 },
      { tipe: 'UTS',   nilai: 62, bobot: 30 },
      { tipe: 'UAS',   nilai: 65, bobot: 40 },
      { tipe: 'PRAKTIK', nilai: 68, bobot: 10 },
    ],
    // 64×0.2 + 62×0.3 + 65×0.4 + 68×0.1 = 12.8+18.6+26+6.8 = 64.2 < KKM 72
    nilaiAkhir: 64.2, nilaiHuruf: 'D', predikat: 'Kurang',
    statusNilai: 'DRAFT', inputBy: 'staf-003',
    createdAt: '2026-03-16T08:00:00Z', updatedAt: '2026-03-16T08:00:00Z',
  },
]

export const remedialRecord: RemedialRecord[] = [
  {
    id: 'rem-001', nilaiSantriId: 'ns-007',
    santriId: 'santri-akd-002', kelasId: 'kelas-7a',
    mataPelajaranId: 'mapel-mtk', semesterId: 'sem-genap-2526',
    nilaiSebelumRemedial: 57.7,
    tanggalRemedial: '2026-03-20',
    bentukRemedial: 'Ujian Ulang',
    status: 'REMEDIAL_DIJADWALKAN',
    createdBy: 'staf-003', createdAt: '2026-03-16T10:00:00Z', updatedAt: '2026-03-16T10:00:00Z',
  },
  {
    id: 'rem-002', nilaiSantriId: 'ns-009',
    santriId: 'santri-akd-002', kelasId: 'kelas-7a',
    mataPelajaranId: 'mapel-big', semesterId: 'sem-genap-2526',
    nilaiSebelumRemedial: 64.2,
    bentukRemedial: 'Tugas Tambahan',
    status: 'PERLU_REMEDIAL',
    createdBy: 'staf-003', createdAt: '2026-03-16T10:00:00Z', updatedAt: '2026-03-16T10:00:00Z',
  },
]

// ─── D4 JURNAL KELAS ──────────────────────────────────────────────────────────

export const jurnalKelas: JurnalKelas[] = [
  {
    id: 'jk-001', slotJadwalId: 'sj-01', tanggal: '2026-03-02',
    materiDiajarkan: 'Persamaan Linear Satu Variabel',
    kegiatanPembelajaran: 'Ceramah + latihan soal buku paket hal 45-47',
    jumlahHadir: 28, jumlahAbsen: 2,
    createdBy: 'staf-003', createdAt: '2026-03-02T07:00:00Z', updatedAt: '2026-03-02T07:00:00Z',
  },
  {
    id: 'jk-002', slotJadwalId: 'sj-05', tanggal: '2026-03-03',
    materiDiajarkan: 'Teks Deskripsi',
    kegiatanPembelajaran: 'Membaca + analisis teks',
    jumlahHadir: 27, jumlahAbsen: 3,
    createdBy: 'staf-004', createdAt: '2026-03-03T08:00:00Z', updatedAt: '2026-03-03T08:00:00Z',
  },
  {
    id: 'jk-003', slotJadwalId: 'sj-09', tanggal: '2026-03-04',
    materiDiajarkan: 'Persamaan Linear Satu Variabel (lanjutan)',
    kegiatanPembelajaran: 'Latihan soal mandiri + koreksi bersama',
    jumlahHadir: 29, jumlahAbsen: 1,
    createdBy: 'staf-003', createdAt: '2026-03-04T07:00:00Z', updatedAt: '2026-03-04T07:00:00Z',
  },
  {
    id: 'jk-004', slotJadwalId: 'sj-13', tanggal: '2026-03-05',
    materiDiajarkan: 'Teks Deskripsi (presentasi)',
    kegiatanPembelajaran: 'Presentasi kelompok',
    jumlahHadir: 30, jumlahAbsen: 0,
    createdBy: 'staf-004', createdAt: '2026-03-05T08:00:00Z', updatedAt: '2026-03-05T08:00:00Z',
  },
  {
    id: 'jk-005', slotJadwalId: 'sj-01', tanggal: '2026-03-09',
    materiDiajarkan: 'PLSV — Aplikasi soal cerita',
    kegiatanPembelajaran: 'Diskusi kelompok + presentasi',
    jumlahHadir: 28, jumlahAbsen: 2,
    createdBy: 'staf-003', createdAt: '2026-03-09T07:00:00Z', updatedAt: '2026-03-09T07:00:00Z',
  },
]

// ─── D4 CATATAN ANEKDOT ───────────────────────────────────────────────────────

export const catatanAnekdot: CatatanAnekdot[] = [
  {
    id: 'ca-001', santriId: 'santri-akd-002', kelasId: 'kelas-7a',
    tanggal: '2026-03-04', kategori: 'NEGATIF',
    deskripsi: 'Tidak mengerjakan PR matematika 3x berturut-turut',
    tindakLanjut: 'Dipanggil wali kelas, orang tua dihubungi',
    createdBy: 'staf-003', createdAt: '2026-03-04T10:00:00Z',
  },
  {
    id: 'ca-002', santriId: 'santri-001', kelasId: 'kelas-7a',
    tanggal: '2026-03-05', kategori: 'POSITIF',
    deskripsi: 'Membantu teman yang kesulitan memahami materi PLSV',
    createdBy: 'staf-003', createdAt: '2026-03-05T10:00:00Z',
  },
  {
    id: 'ca-003', santriId: 'santri-akd-001', kelasId: 'kelas-7a',
    tanggal: '2026-03-09', kategori: 'POSITIF',
    deskripsi: 'Menjawab soal bonus dengan benar, menunjukkan pemahaman tinggi',
    createdBy: 'staf-003', createdAt: '2026-03-09T10:00:00Z',
  },
  {
    id: 'ca-004', santriId: 'santri-akd-002', kelasId: 'kelas-7a',
    tanggal: '2026-03-11', kategori: 'NEGATIF',
    deskripsi: 'Tidur di kelas saat pelajaran berlangsung',
    tindakLanjut: 'Ditegur langsung, diberi tugas tambahan',
    createdBy: 'staf-004', createdAt: '2026-03-11T09:00:00Z',
  },
]

// ─── D4 STATUS RAPOR ──────────────────────────────────────────────────────────

export const statusRaporSantri: StatusRaporRecord[] = [
  {
    id: 'sr-001', santriId: 'santri-001', kelasId: 'kelas-7a',
    semesterId: 'sem-genap-2526', status: 'SIAP',
    createdAt: '2026-03-16T00:00:00Z', updatedAt: '2026-03-16T00:00:00Z',
  },
  {
    id: 'sr-002', santriId: 'santri-akd-001', kelasId: 'kelas-7a',
    semesterId: 'sem-genap-2526', status: 'SIAP',
    createdAt: '2026-03-16T00:00:00Z', updatedAt: '2026-03-16T00:00:00Z',
  },
  {
    id: 'sr-003', santriId: 'santri-akd-002', kelasId: 'kelas-7a',
    semesterId: 'sem-genap-2526', status: 'DIBLOKIR',
    alasanBlokir: 'Tunggak SPP > 3 bulan',
    createdAt: '2026-03-16T00:00:00Z', updatedAt: '2026-03-16T00:00:00Z',
  },
  {
    id: 'sr-004', santriId: 'santri-fin-001', kelasId: 'kelas-7b',
    semesterId: 'sem-genap-2526', status: 'SIAP',
    createdAt: '2026-03-16T00:00:00Z', updatedAt: '2026-03-16T00:00:00Z',
  },
  {
    id: 'sr-005', santriId: 'santri-fin-002', kelasId: 'kelas-8a',
    semesterId: 'sem-genap-2526', status: 'DRAFT',
    createdAt: '2026-03-16T00:00:00Z', updatedAt: '2026-03-16T00:00:00Z',
  },
]

// ─── D4 BANK SOAL ─────────────────────────────────────────────────────────────

export const bankSoal: BankSoal[] = [
  // PG MUDAH (4 soal, 5 poin)
  { id: 'bs-001', mataPelajaranId: 'mapel-mtk', tipe: 'PILIHAN_GANDA', tingkatKesulitan: 'MUDAH',
    pertanyaan: 'Nilai x yang memenuhi 2x + 3 = 7 adalah...',
    pilihan: ['1', '2', '3', '4'], jawabanBenar: '2', poin: 5,
    createdBy: 'staf-003', createdAt: '2026-03-01T00:00:00Z' },
  { id: 'bs-002', mataPelajaranId: 'mapel-mtk', tipe: 'PILIHAN_GANDA', tingkatKesulitan: 'MUDAH',
    pertanyaan: 'Jika 3x - 6 = 9, maka nilai x adalah...',
    pilihan: ['3', '4', '5', '6'], jawabanBenar: '5', poin: 5,
    createdBy: 'staf-003', createdAt: '2026-03-01T00:00:00Z' },
  { id: 'bs-003', mataPelajaranId: 'mapel-mtk', tipe: 'PILIHAN_GANDA', tingkatKesulitan: 'MUDAH',
    pertanyaan: 'Persamaan x + 10 = 15 memiliki penyelesaian x = ...',
    pilihan: ['3', '4', '5', '6'], jawabanBenar: '5', poin: 5,
    createdBy: 'staf-003', createdAt: '2026-03-01T00:00:00Z' },
  { id: 'bs-004', mataPelajaranId: 'mapel-mtk', tipe: 'PILIHAN_GANDA', tingkatKesulitan: 'MUDAH',
    pertanyaan: 'Manakah yang merupakan persamaan linear satu variabel?',
    pilihan: ['x² + 2 = 6', '2x + 3 = 7', 'xy = 10', '3x + 2y = 8'],
    jawabanBenar: '2x + 3 = 7', poin: 5,
    createdBy: 'staf-003', createdAt: '2026-03-01T00:00:00Z' },
  // PG SEDANG (4 soal, 10 poin)
  { id: 'bs-005', mataPelajaranId: 'mapel-mtk', tipe: 'PILIHAN_GANDA', tingkatKesulitan: 'SEDANG',
    pertanyaan: 'Umur Budi 3 tahun lebih tua dari Ani. Jika jumlah umur keduanya 27 tahun, berapakah umur Budi?',
    pilihan: ['12', '14', '15', '16'], jawabanBenar: '15', poin: 10,
    createdBy: 'staf-003', createdAt: '2026-03-01T00:00:00Z' },
  { id: 'bs-006', mataPelajaranId: 'mapel-mtk', tipe: 'PILIHAN_GANDA', tingkatKesulitan: 'SEDANG',
    pertanyaan: 'Harga 5 buku dan 3 pensil adalah Rp 28.000. Jika harga 1 pensil Rp 2.000, maka harga 1 buku adalah...',
    pilihan: ['Rp 4.000', 'Rp 4.400', 'Rp 5.000', 'Rp 5.200'], jawabanBenar: 'Rp 4.400', poin: 10,
    createdBy: 'staf-003', createdAt: '2026-03-01T00:00:00Z' },
  { id: 'bs-007', mataPelajaranId: 'mapel-mtk', tipe: 'PILIHAN_GANDA', tingkatKesulitan: 'SEDANG',
    pertanyaan: 'Sebuah bilangan jika dikalikan 4 kemudian dikurangi 6 hasilnya 18. Bilangan tersebut adalah...',
    pilihan: ['4', '5', '6', '7'], jawabanBenar: '6', poin: 10,
    createdBy: 'staf-003', createdAt: '2026-03-01T00:00:00Z' },
  { id: 'bs-008', mataPelajaranId: 'mapel-mtk', tipe: 'PILIHAN_GANDA', tingkatKesulitan: 'SEDANG',
    pertanyaan: 'Penyelesaian dari 4(x + 2) = 24 adalah...',
    pilihan: ['3', '4', '5', '6'], jawabanBenar: '4', poin: 10,
    createdBy: 'staf-003', createdAt: '2026-03-01T00:00:00Z' },
  // PG SULIT (2 soal, 15 poin)
  { id: 'bs-009', mataPelajaranId: 'mapel-mtk', tipe: 'PILIHAN_GANDA', tingkatKesulitan: 'SULIT',
    pertanyaan: 'Sebuah toko menjual baju dengan harga awal Rp 80.000. Setelah diskon 25% dan dikenakan pajak 10%, harga akhirnya adalah...',
    pilihan: ['Rp 60.000', 'Rp 64.000', 'Rp 66.000', 'Rp 68.000'], jawabanBenar: 'Rp 66.000', poin: 15,
    createdBy: 'staf-003', createdAt: '2026-03-01T00:00:00Z' },
  { id: 'bs-010', mataPelajaranId: 'mapel-mtk', tipe: 'PILIHAN_GANDA', tingkatKesulitan: 'SULIT',
    pertanyaan: 'Pak Ahmad menabung Rp 500.000 dengan bunga tunggal 12% per tahun. Setelah 8 bulan, tabungannya menjadi...',
    pilihan: ['Rp 540.000', 'Rp 548.000', 'Rp 560.000', 'Rp 580.000'], jawabanBenar: 'Rp 540.000', poin: 15,
    createdBy: 'staf-003', createdAt: '2026-03-01T00:00:00Z' },
  // Essay SEDANG (2 soal, 20 poin)
  { id: 'bs-011', mataPelajaranId: 'mapel-mtk', tipe: 'ESSAY', tingkatKesulitan: 'SEDANG',
    pertanyaan: 'Seorang pedagang membeli 50 kg beras seharga Rp 450.000. Jika ia ingin mendapat untung 20%, tentukan harga jual per kg!',
    jawabanBenar: 'HPP per kg = 9.000. Harga jual = 9.000 × 1.2 = 10.800 per kg', poin: 20,
    createdBy: 'staf-003', createdAt: '2026-03-01T00:00:00Z' },
  { id: 'bs-012', mataPelajaranId: 'mapel-mtk', tipe: 'ESSAY', tingkatKesulitan: 'SEDANG',
    pertanyaan: 'Sebuah persegi panjang memiliki panjang (2x + 3) cm dan lebar (x - 1) cm. Jika kelilingnya 30 cm, tentukan nilai x dan luas persegi panjang tersebut!',
    jawabanBenar: 'K = 2(p+l) = 30, p+l = 15, 3x+2 = 15, x = 13/3... selesaikan dengan langkah', poin: 20,
    createdBy: 'staf-003', createdAt: '2026-03-01T00:00:00Z' },
  // Essay SULIT (3 soal, 25 poin)
  { id: 'bs-013', mataPelajaranId: 'mapel-mtk', tipe: 'ESSAY', tingkatKesulitan: 'SULIT',
    pertanyaan: 'Ali 5 tahun lebih tua dari Budi. Tiga tahun yang lalu, umur Ali 2 kali umur Budi. Tentukan umur Ali dan Budi sekarang!',
    jawabanBenar: 'Misal Budi = x, Ali = x+5. Persamaan: x+5-3 = 2(x-3). x+2 = 2x-6. x=8. Budi=8, Ali=13', poin: 25,
    createdBy: 'staf-003', createdAt: '2026-03-01T00:00:00Z' },
  { id: 'bs-014', mataPelajaranId: 'mapel-mtk', tipe: 'ESSAY', tingkatKesulitan: 'SULIT',
    pertanyaan: 'Sebuah kolam renang dapat diisi penuh oleh pipa A dalam 6 jam dan pipa B dalam 8 jam. Jika kedua pipa dibuka bersamaan, berapa lama kolam terisi penuh?',
    jawabanBenar: '1/6 + 1/8 = 7/24. Waktu = 24/7 ≈ 3 jam 26 menit', poin: 25,
    createdBy: 'staf-003', createdAt: '2026-03-01T00:00:00Z' },
  { id: 'bs-015', mataPelajaranId: 'mapel-mtk', tipe: 'ESSAY', tingkatKesulitan: 'SULIT',
    pertanyaan: 'Sebuah kendaraan menempuh jarak 240 km. Jika kecepatannya ditambah 20 km/jam, waktu tempuh berkurang 1 jam. Tentukan kecepatan awal kendaraan tersebut!',
    jawabanBenar: 'Misal v = kecepatan awal. 240/v - 240/(v+20) = 1. Selesaikan: v=60 km/jam', poin: 25,
    createdBy: 'staf-003', createdAt: '2026-03-01T00:00:00Z' },
]

// ─── D4 UJIAN ─────────────────────────────────────────────────────────────────

export const ujianAkademik: Ujian[] = [
  {
    id: 'ujian-akd-001', nama: 'UTS Matematika Genap 2025/2026',
    mataPelajaranId: 'mapel-mtk', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tanggal: '2026-03-09', durasi: 90,
    soalIds: ['bs-001','bs-002','bs-003','bs-004','bs-005','bs-006','bs-007','bs-008','bs-009','bs-010','bs-011','bs-012','bs-013'],
    // 4×5 + 4×10 + 2×15 + 2×20 + 1×25 = 20+40+30+40+25 = 155
    totalPoin: 155, status: 'SELESAI',
    createdBy: 'staf-003', createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-09T00:00:00Z',
  },
  {
    id: 'ujian-akd-002', nama: 'UAS Matematika Genap 2025/2026',
    mataPelajaranId: 'mapel-mtk', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tanggal: '2026-06-02', durasi: 120,
    soalIds: ['bs-001','bs-002','bs-003','bs-004','bs-005','bs-006','bs-007','bs-008','bs-009','bs-010','bs-011','bs-012','bs-013','bs-014','bs-015'],
    // 4×5 + 4×10 + 2×15 + 2×20 + 3×25 = 20+40+30+40+75 = 205
    totalPoin: 205, status: 'DRAFT',
    createdBy: 'staf-003', createdAt: '2026-03-16T00:00:00Z', updatedAt: '2026-03-16T00:00:00Z',
  },
]

// ─── D4 SETORAN HAFALAN ───────────────────────────────────────────────────────

export const setoranHafalan: SetoranHafalan[] = [
  // santri-001 (Muhamad Ali Akbar) — 8 setoran
  { id: 'sh-001', santriId: 'santri-001', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'ZIYADAH', surah: 'Al-Mulk', ayatMulai: 1, ayatSelesai: 10, jumlahAyat: 10,
    nilaiTajwid: 88, nilaiKelancaran: 90, nilaiMakhraj: 87,
    nilaiRata: Math.round(((88+90+87)/3)*10)/10,
    status: 'DISETUJUI', tanggalSetoran: '2026-01-07',
    createdBy: 'staf-010', createdAt: '2026-01-07T09:00:00Z' },
  { id: 'sh-002', santriId: 'santri-001', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'ZIYADAH', surah: 'Al-Mulk', ayatMulai: 11, ayatSelesai: 20, jumlahAyat: 10,
    nilaiTajwid: 85, nilaiKelancaran: 88, nilaiMakhraj: 84,
    nilaiRata: Math.round(((85+88+84)/3)*10)/10,
    status: 'DISETUJUI', tanggalSetoran: '2026-01-14',
    createdBy: 'staf-010', createdAt: '2026-01-14T09:00:00Z' },
  { id: 'sh-003', santriId: 'santri-001', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'MUROJAAH', surah: 'Al-Mulk', ayatMulai: 1, ayatSelesai: 20, jumlahAyat: 20,
    nilaiTajwid: 90, nilaiKelancaran: 92, nilaiMakhraj: 89,
    nilaiRata: Math.round(((90+92+89)/3)*10)/10,
    status: 'DISETUJUI', tanggalSetoran: '2026-01-21',
    createdBy: 'staf-010', createdAt: '2026-01-21T09:00:00Z' },
  { id: 'sh-004', santriId: 'santri-001', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'ZIYADAH', surah: 'Al-Qalam', ayatMulai: 1, ayatSelesai: 15, jumlahAyat: 15,
    nilaiTajwid: 87, nilaiKelancaran: 85, nilaiMakhraj: 86,
    nilaiRata: Math.round(((87+85+86)/3)*10)/10,
    status: 'DISETUJUI', tanggalSetoran: '2026-02-04',
    createdBy: 'staf-010', createdAt: '2026-02-04T09:00:00Z' },
  { id: 'sh-005', santriId: 'santri-001', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'ZIYADAH', surah: 'Al-Qalam', ayatMulai: 16, ayatSelesai: 33, jumlahAyat: 18,
    nilaiTajwid: 86, nilaiKelancaran: 88, nilaiMakhraj: 87,
    nilaiRata: Math.round(((86+88+87)/3)*10)/10,
    status: 'DISETUJUI', tanggalSetoran: '2026-02-11',
    createdBy: 'staf-010', createdAt: '2026-02-11T09:00:00Z' },
  { id: 'sh-006', santriId: 'santri-001', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'MUROJAAH', surah: 'Al-Qalam', ayatMulai: 1, ayatSelesai: 33, jumlahAyat: 33,
    nilaiTajwid: 91, nilaiKelancaran: 93, nilaiMakhraj: 90,
    nilaiRata: Math.round(((91+93+90)/3)*10)/10,
    status: 'DISETUJUI', tanggalSetoran: '2026-02-25',
    createdBy: 'staf-010', createdAt: '2026-02-25T09:00:00Z' },
  { id: 'sh-007', santriId: 'santri-001', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'ZIYADAH', surah: 'Al-Haqqah', ayatMulai: 1, ayatSelesai: 12, jumlahAyat: 12,
    nilaiTajwid: 89, nilaiKelancaran: 87, nilaiMakhraj: 88,
    nilaiRata: Math.round(((89+87+88)/3)*10)/10,
    status: 'DISETUJUI', tanggalSetoran: '2026-03-04',
    createdBy: 'staf-010', createdAt: '2026-03-04T09:00:00Z' },
  { id: 'sh-008', santriId: 'santri-001', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'ZIYADAH', surah: 'Al-Haqqah', ayatMulai: 13, ayatSelesai: 25, jumlahAyat: 13,
    nilaiTajwid: 90, nilaiKelancaran: 88, nilaiMakhraj: 89,
    nilaiRata: Math.round(((90+88+89)/3)*10)/10,
    status: 'PENDING', tanggalSetoran: '2026-03-16',
    createdBy: 'staf-010', createdAt: '2026-03-16T09:00:00Z' },
  // santri-akd-001 (Umar Habibi) — 7 setoran
  { id: 'sh-009', santriId: 'santri-akd-001', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'ZIYADAH', surah: 'Al-Mulk', ayatMulai: 1, ayatSelesai: 10, jumlahAyat: 10,
    nilaiTajwid: 82, nilaiKelancaran: 84, nilaiMakhraj: 81,
    nilaiRata: Math.round(((82+84+81)/3)*10)/10,
    status: 'DISETUJUI', tanggalSetoran: '2026-01-07',
    createdBy: 'staf-010', createdAt: '2026-01-07T10:00:00Z' },
  { id: 'sh-010', santriId: 'santri-akd-001', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'ZIYADAH', surah: 'Al-Mulk', ayatMulai: 11, ayatSelesai: 20, jumlahAyat: 10,
    nilaiTajwid: 80, nilaiKelancaran: 82, nilaiMakhraj: 80,
    nilaiRata: Math.round(((80+82+80)/3)*10)/10,
    status: 'DISETUJUI', tanggalSetoran: '2026-01-14',
    createdBy: 'staf-010', createdAt: '2026-01-14T10:00:00Z' },
  { id: 'sh-011', santriId: 'santri-akd-001', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'MUROJAAH', surah: 'Al-Mulk', ayatMulai: 1, ayatSelesai: 20, jumlahAyat: 20,
    nilaiTajwid: 85, nilaiKelancaran: 83, nilaiMakhraj: 84,
    nilaiRata: Math.round(((85+83+84)/3)*10)/10,
    status: 'DISETUJUI', tanggalSetoran: '2026-01-21',
    createdBy: 'staf-010', createdAt: '2026-01-21T10:00:00Z' },
  { id: 'sh-012', santriId: 'santri-akd-001', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'ZIYADAH', surah: 'Al-Qalam', ayatMulai: 1, ayatSelesai: 10, jumlahAyat: 10,
    nilaiTajwid: 78, nilaiKelancaran: 80, nilaiMakhraj: 77,
    nilaiRata: Math.round(((78+80+77)/3)*10)/10,
    status: 'PERLU_PERBAIKAN', catatanGuru: 'Makhorijul huruf masih perlu diperbaiki di ayat 7-9',
    tanggalSetoran: '2026-02-04',
    createdBy: 'staf-010', createdAt: '2026-02-04T10:00:00Z' },
  { id: 'sh-013', santriId: 'santri-akd-001', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'ZIYADAH', surah: 'Al-Qalam', ayatMulai: 1, ayatSelesai: 10, jumlahAyat: 10,
    nilaiTajwid: 83, nilaiKelancaran: 84, nilaiMakhraj: 82,
    nilaiRata: Math.round(((83+84+82)/3)*10)/10,
    status: 'DISETUJUI', catatanGuru: 'Sudah ada perbaikan',
    tanggalSetoran: '2026-02-11',
    createdBy: 'staf-010', createdAt: '2026-02-11T10:00:00Z' },
  { id: 'sh-014', santriId: 'santri-akd-001', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'ZIYADAH', surah: 'Al-Qalam', ayatMulai: 11, ayatSelesai: 25, jumlahAyat: 15,
    nilaiTajwid: 82, nilaiKelancaran: 83, nilaiMakhraj: 81,
    nilaiRata: Math.round(((82+83+81)/3)*10)/10,
    status: 'DISETUJUI', tanggalSetoran: '2026-02-25',
    createdBy: 'staf-010', createdAt: '2026-02-25T10:00:00Z' },
  { id: 'sh-015', santriId: 'santri-akd-001', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'MUROJAAH', surah: 'Al-Qalam', ayatMulai: 1, ayatSelesai: 25, jumlahAyat: 25,
    nilaiTajwid: 84, nilaiKelancaran: 86, nilaiMakhraj: 83,
    nilaiRata: Math.round(((84+86+83)/3)*10)/10,
    status: 'DISETUJUI', tanggalSetoran: '2026-03-11',
    createdBy: 'staf-010', createdAt: '2026-03-11T10:00:00Z' },
  // santri-akd-002 (Zaid Mubarok) — 5 setoran
  { id: 'sh-016', santriId: 'santri-akd-002', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'ZIYADAH', surah: 'Al-Mulk', ayatMulai: 1, ayatSelesai: 8, jumlahAyat: 8,
    nilaiTajwid: 72, nilaiKelancaran: 70, nilaiMakhraj: 71,
    nilaiRata: Math.round(((72+70+71)/3)*10)/10,
    status: 'DISETUJUI', tanggalSetoran: '2026-01-14',
    createdBy: 'staf-010', createdAt: '2026-01-14T11:00:00Z' },
  { id: 'sh-017', santriId: 'santri-akd-002', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'ZIYADAH', surah: 'Al-Mulk', ayatMulai: 9, ayatSelesai: 15, jumlahAyat: 7,
    nilaiTajwid: 70, nilaiKelancaran: 68, nilaiMakhraj: 70,
    nilaiRata: Math.round(((70+68+70)/3)*10)/10,
    status: 'PERLU_PERBAIKAN', catatanGuru: 'Perlu perbaiki tajwid hukum nun mati',
    tanggalSetoran: '2026-01-28',
    createdBy: 'staf-010', createdAt: '2026-01-28T11:00:00Z' },
  { id: 'sh-018', santriId: 'santri-akd-002', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'ZIYADAH', surah: 'Al-Mulk', ayatMulai: 9, ayatSelesai: 15, jumlahAyat: 7,
    nilaiTajwid: 74, nilaiKelancaran: 73, nilaiMakhraj: 73,
    nilaiRata: Math.round(((74+73+73)/3)*10)/10,
    status: 'DISETUJUI', catatanGuru: 'Perbaikan diterima',
    tanggalSetoran: '2026-02-04',
    createdBy: 'staf-010', createdAt: '2026-02-04T11:00:00Z' },
  { id: 'sh-019', santriId: 'santri-akd-002', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'MUROJAAH', surah: 'Al-Mulk', ayatMulai: 1, ayatSelesai: 15, jumlahAyat: 15,
    nilaiTajwid: 73, nilaiKelancaran: 72, nilaiMakhraj: 72,
    nilaiRata: Math.round(((73+72+72)/3)*10)/10,
    status: 'PERLU_PERBAIKAN', catatanGuru: 'Ayat 10-13 masih belum lancar',
    tanggalSetoran: '2026-02-18',
    createdBy: 'staf-010', createdAt: '2026-02-18T11:00:00Z' },
  { id: 'sh-020', santriId: 'santri-akd-002', kelasId: 'kelas-7a', semesterId: 'sem-genap-2526',
    tipe: 'ZIYADAH', surah: 'Al-Mulk', ayatMulai: 16, ayatSelesai: 20, jumlahAyat: 5,
    nilaiTajwid: 75, nilaiKelancaran: 74, nilaiMakhraj: 74,
    nilaiRata: Math.round(((75+74+74)/3)*10)/10,
    status: 'PENDING', tanggalSetoran: '2026-03-16',
    createdBy: 'staf-010', createdAt: '2026-03-16T11:00:00Z' },
]

// ─── D4 EKSKUL ────────────────────────────────────────────────────────────────

export const ekskul: Ekskul[] = [
  { id: 'ekskul-001', nama: 'Pramuka', pembina: 'Ust. Faisal', jadwal: 'Jumat 14:00-16:00',
    kapasitas: 40, status: 'AKTIF', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'ekskul-002', nama: 'Futsal', pembina: 'Ust. Reza', jadwal: 'Sabtu 07:00-09:00',
    kapasitas: 20, status: 'AKTIF', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'ekskul-003', nama: 'Seni Kaligrafi', pembina: 'Ustazah Nadia', jadwal: 'Sabtu 13:00-15:00',
    kapasitas: 25, status: 'AKTIF', createdAt: '2026-01-01T00:00:00Z' },
]

export const nilaiEkskul: NilaiEkskul[] = [
  { id: 'ne-001', santriId: 'santri-001', ekskulId: 'ekskul-001', semesterId: 'sem-genap-2526',
    kehadiran: 90, nilaiAkhir: 88, predikat: 'B',
    createdBy: 'staf-001', createdAt: '2026-03-16T00:00:00Z' },
  { id: 'ne-002', santriId: 'santri-001', ekskulId: 'ekskul-002', semesterId: 'sem-genap-2526',
    kehadiran: 85, nilaiAkhir: 82, predikat: 'B',
    createdBy: 'staf-001', createdAt: '2026-03-16T00:00:00Z' },
  { id: 'ne-003', santriId: 'santri-akd-001', ekskulId: 'ekskul-001', semesterId: 'sem-genap-2526',
    kehadiran: 95, nilaiAkhir: 92, predikat: 'A',
    createdBy: 'staf-001', createdAt: '2026-03-16T00:00:00Z' },
  { id: 'ne-004', santriId: 'santri-akd-001', ekskulId: 'ekskul-003', semesterId: 'sem-genap-2526',
    kehadiran: 88, nilaiAkhir: 85, predikat: 'B',
    createdBy: 'staf-001', createdAt: '2026-03-16T00:00:00Z' },
  { id: 'ne-005', santriId: 'santri-akd-002', ekskulId: 'ekskul-001', semesterId: 'sem-genap-2526',
    kehadiran: 75, nilaiAkhir: 78, predikat: 'C',
    createdBy: 'staf-001', createdAt: '2026-03-16T00:00:00Z' },
  { id: 'ne-006', santriId: 'santri-akd-002', ekskulId: 'ekskul-002', semesterId: 'sem-genap-2526',
    kehadiran: 80, nilaiAkhir: 80, predikat: 'B',
    createdBy: 'staf-001', createdAt: '2026-03-16T00:00:00Z' },
]

// ─── DB OBJECT ────────────────────────────────────────────────────────────────
// ─── D4 KENAIKAN KELAS ────────────────────────────────────────────────────────
export const rekorKenaikanKelas: RekorKenaikanKelas[] = [
  { id: 'rkk-001', santriId: 'santri-001', kelasAsal: 'kelas-7a', kelasTujuan: 'kelas-8a',
    tahunAjaranId: 'ta-2526', status: 'NAIK', diputuskanOleh: 'Wali Kelas VII-A',
    diputuskanAt: '2026-06-20T10:00:00Z', createdAt: '2026-06-20T10:00:00Z' },
  { id: 'rkk-002', santriId: 'santri-akd-001', kelasAsal: 'kelas-7a', kelasTujuan: 'kelas-8a',
    tahunAjaranId: 'ta-2526', status: 'NAIK', diputuskanOleh: 'Wali Kelas VII-A',
    diputuskanAt: '2026-06-20T10:00:00Z', createdAt: '2026-06-20T10:00:00Z' },
  { id: 'rkk-003', santriId: 'santri-akd-002', kelasAsal: 'kelas-7a',
    tahunAjaranId: 'ta-2526', status: 'TINGGAL', alasan: 'Nilai tidak memenuhi syarat kenaikan kelas',
    diputuskanOleh: 'Kepala Sekolah', diputuskanAt: '2026-06-20T11:00:00Z', createdAt: '2026-06-20T11:00:00Z' },
]

// ─── D4 JOB EKSPOR ────────────────────────────────────────────────────────────
export const jobEkspor: JobEkspor[] = [
  { id: 'je-001', format: 'DAPODIK', periode: '2025/2026', jumlahRecord: 45,
    status: 'SUCCESS', createdBy: 'Admin Akademik', createdAt: '2026-06-25T08:00:00Z' },
  { id: 'je-002', format: 'EMIS', periode: '2025/2026', jumlahRecord: 45,
    status: 'SUCCESS', createdBy: 'Admin Akademik', createdAt: '2026-06-25T08:05:00Z' },
]

// ─── D6 PROCUREMENT ──────────────────────────────────────────────────────────
export const supplier: Supplier[] = [
  { id: 'sup-001', nama: 'PT Sumber Rejeki', alamat: 'Jl. Pasar Baru No. 12, Jakarta',
    telepon: '02112345678', email: 'order@sumberrejeki.com', npwp: '01.234.567.8-901.000',
    kontakPerson: 'Budi Santoso', noRekening: '1234567890', namaBank: 'BCA',
    status: 'AKTIF', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  { id: 'sup-002', nama: 'CV Makmur Jaya', alamat: 'Jl. Industri No. 5, Bekasi',
    telepon: '02198765432', email: 'cvmakmur@gmail.com', kontakPerson: 'Sari Dewi',
    noRekening: '0987654321', namaBank: 'Mandiri',
    status: 'AKTIF', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  { id: 'sup-003', nama: 'UD Berkah Tani', alamat: 'Jl. Sawah Besar No. 3, Bogor',
    telepon: '02513456789', email: 'berkah@tani.co.id', kontakPerson: 'Pak Harto',
    status: 'AKTIF', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  { id: 'sup-004', nama: 'PT Maju Mundur', alamat: 'Jl. Lama No. 1, Depok',
    telepon: '02111111111', email: 'majumundur@old.com', kontakPerson: 'Bejo',
    status: 'NONAKTIF', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
]

export const purchaseRequest: PurchaseRequest[] = [
  { id: 'pr-001', noPR: 'PR/2026/03/001', tanggal: '2026-03-10', pemohon: 'Staf Pengadaan',
    keterangan: 'Permintaan rutin bahan baku minggu ini', status: 'DISETUJUI',
    isAutomatic: false, disetujuiOleh: 'Kepala Unit', disetujuiAt: '2026-03-11T09:00:00Z',
    createdAt: '2026-03-10T08:00:00Z', updatedAt: '2026-03-11T09:00:00Z' },
  { id: 'pr-002', noPR: 'PR/2026/03/002', tanggal: '2026-03-12', pemohon: 'Sistem (Auto PR)',
    keterangan: 'PR otomatis karena stok mencapai batas minimum', status: 'DRAFT',
    isAutomatic: true, createdAt: '2026-03-12T07:00:00Z', updatedAt: '2026-03-12T07:00:00Z' },
  { id: 'pr-003', noPR: 'PR/2026/03/003', tanggal: '2026-03-14', pemohon: 'Staf Pengadaan',
    keterangan: 'Pengadaan tambahan gula', status: 'MENUNGGU_PERSETUJUAN',
    isAutomatic: false, createdAt: '2026-03-14T09:00:00Z', updatedAt: '2026-03-14T09:00:00Z' },
]

export const purchaseRequestItem: PurchaseRequestItem[] = [
  { id: 'pri-001', prId: 'pr-001', bahanBakuId: 'bb-001', jumlah: 100, satuan: 'KG' },
  { id: 'pri-002', prId: 'pr-001', bahanBakuId: 'bb-002', jumlah: 50, satuan: 'KG' },
  { id: 'pri-003', prId: 'pr-002', bahanBakuId: 'bb-001', jumlah: 200, satuan: 'KG' },
  { id: 'pri-004', prId: 'pr-003', bahanBakuId: 'bb-003', jumlah: 80, satuan: 'KG' },
]

export const purchaseOrder: PurchaseOrder[] = [
  { id: 'po-001', noPO: 'PO/2026/03/001', tanggal: '2026-03-11', supplierId: 'sup-001',
    prId: 'pr-001', termin: 30, estimasiKirim: 3, keterangan: 'PO dari PR-001',
    status: 'DIKIRIM', createdAt: '2026-03-11T10:00:00Z', updatedAt: '2026-03-11T10:00:00Z' },
  { id: 'po-002', noPO: 'PO/2026/03/002', tanggal: '2026-03-13', supplierId: 'sup-002',
    termin: 14, estimasiKirim: 2, keterangan: 'PO manual tanpa PR',
    status: 'DRAFT', createdAt: '2026-03-13T10:00:00Z', updatedAt: '2026-03-13T10:00:00Z' },
  { id: 'po-003', noPO: 'PO/2026/01/001', tanggal: '2026-01-08', supplierId: 'sup-001',
    termin: 30, estimasiKirim: 3, keterangan: 'PO Januari 2026',
    status: 'SELESAI', createdAt: '2026-01-08T10:00:00Z', updatedAt: '2026-01-12T10:00:00Z' },
  { id: 'po-004', noPO: 'PO/2026/01/002', tanggal: '2026-01-20', supplierId: 'sup-003',
    termin: 14, estimasiKirim: 2, keterangan: 'PO Januari - Distributor FC',
    status: 'SELESAI', createdAt: '2026-01-20T10:00:00Z', updatedAt: '2026-01-23T10:00:00Z' },
  { id: 'po-005', noPO: 'PO/2026/02/001', tanggal: '2026-02-05', supplierId: 'sup-001',
    termin: 30, estimasiKirim: 3, keterangan: 'PO Februari 2026',
    status: 'SELESAI', createdAt: '2026-02-05T10:00:00Z', updatedAt: '2026-02-09T10:00:00Z' },
  { id: 'po-006', noPO: 'PO/2026/02/002', tanggal: '2026-02-18', supplierId: 'sup-002',
    termin: 14, estimasiKirim: 2, keterangan: 'PO Februari - Gula & Mentega',
    status: 'SELESAI', createdAt: '2026-02-18T10:00:00Z', updatedAt: '2026-02-21T10:00:00Z' },
  { id: 'po-007', noPO: 'PO/2026/03/003', tanggal: '2026-03-05', supplierId: 'sup-001',
    termin: 30, estimasiKirim: 3, keterangan: 'PO awal Maret',
    status: 'SELESAI', createdAt: '2026-03-05T10:00:00Z', updatedAt: '2026-03-09T10:00:00Z' },
]

export const purchaseOrderItem: PurchaseOrderItem[] = [
  { id: 'poi-001', poId: 'po-001', bahanBakuId: 'bb-001', jumlah: 100, hargaSatuan: 10000, satuan: 'KG' },
  { id: 'poi-002', poId: 'po-001', bahanBakuId: 'bb-002', jumlah: 50,  hargaSatuan: 15000, satuan: 'KG' },
  { id: 'poi-003', poId: 'po-002', bahanBakuId: 'bb-003', jumlah: 30,  hargaSatuan: 25000, satuan: 'KG' },
  { id: 'poi-004', poId: 'po-003', bahanBakuId: 'bb-001', jumlah: 80,  hargaSatuan: 10000, satuan: 'KG' },
  { id: 'poi-005', poId: 'po-004', bahanBakuId: 'bb-006', jumlah: 5000, hargaSatuan: 25, satuan: 'GRAM' },
  { id: 'poi-006', poId: 'po-005', bahanBakuId: 'bb-001', jumlah: 60,  hargaSatuan: 10500, satuan: 'KG' },
  { id: 'poi-007', poId: 'po-005', bahanBakuId: 'bb-002', jumlah: 100, hargaSatuan: 2000,  satuan: 'BUTIR' },
  { id: 'poi-008', poId: 'po-006', bahanBakuId: 'bb-003', jumlah: 25,  hargaSatuan: 14000, satuan: 'KG' },
  { id: 'poi-009', poId: 'po-007', bahanBakuId: 'bb-001', jumlah: 50,  hargaSatuan: 12000, satuan: 'KG' },
  { id: 'poi-010', poId: 'po-007', bahanBakuId: 'bb-005', jumlah: 20,  hargaSatuan: 35000, satuan: 'KG' },
]

// ─── D6 PROCUREMENT BATCH 2 ──────────────────────────────────────────────────
export const penerimaanBarang: PenerimaanBarang[] = [
  { id: 'grn-001', noPenerimaan: 'GR/2026/03/001', tanggal: '2026-03-15',
    poId: 'po-001', supplierId: 'sup-001', noSuratJalan: 'SJ-2026-0301',
    keterangan: 'Penerimaan pertama PO-001', status: 'SELESAI', createdBy: 'Staf Gudang',
    createdAt: '2026-03-15T10:00:00Z' },
  { id: 'grn-002', noPenerimaan: 'GR/2026/03/002', tanggal: '2026-03-16',
    supplierId: 'sup-002', keterangan: 'Penerimaan langsung tanpa PO',
    status: 'DRAFT', createdBy: 'Staf Gudang', createdAt: '2026-03-16T10:00:00Z' },
]

export const penerimaanBarangItem: PenerimaanBarangItem[] = [
  { id: 'gri-001', penerimaanId: 'grn-001', bahanBakuId: 'bb-001',
    jumlahPesan: 100, jumlahTerima: 95, kondisi: 'BAIK', hargaSatuan: 10000, satuan: 'KG' },
  { id: 'gri-002', penerimaanId: 'grn-001', bahanBakuId: 'bb-002',
    jumlahPesan: 50, jumlahTerima: 50, kondisi: 'BAIK', hargaSatuan: 15000, satuan: 'KG' },
  { id: 'gri-003', penerimaanId: 'grn-002', bahanBakuId: 'bb-003',
    jumlahPesan: 30, jumlahTerima: 28, kondisi: 'BAIK', hargaSatuan: 25000, satuan: 'KG' },
]

export const returSupplier: ReturSupplier[] = [
  { id: 'ret-001', noRetur: 'RT/2026/03/001', tanggal: '2026-03-15',
    penerimaanId: 'grn-001', supplierId: 'sup-001', keterangan: 'Tepung sebagian rusak',
    status: 'SELESAI', createdAt: '2026-03-15T14:00:00Z' },
]

export const returSupplierItem: ReturSupplierItem[] = [
  { id: 'rti-001', returId: 'ret-001', bahanBakuId: 'bb-001',
    jumlah: 5, alasan: 'Kemasan sobek', hargaSatuan: 10000, satuan: 'KG' },
]

export const hutangDagang: HutangDagang[] = [
  { id: 'ap-001', noHutang: 'AP/2026/03/001', supplierId: 'sup-001',
    penerimaanId: 'grn-001', poId: 'po-001', tanggal: '2026-03-15',
    jatuhTempo: '2026-04-14', jumlah: 1700000, sisa: 0,
    status: 'LUNAS', createdAt: '2026-03-15T10:00:00Z' },
  { id: 'ap-002', noHutang: 'AP/2026/03/002', supplierId: 'sup-002',
    penerimaanId: 'grn-002', tanggal: '2026-03-16',
    jatuhTempo: '2026-03-30', jumlah: 700000, sisa: 0,
    status: 'LUNAS', createdAt: '2026-03-16T10:00:00Z' },
]

export const pembayaranSupplier: PembayaranSupplier[] = [
  { id: 'ps-001', noPembayaran: 'PAY-SUP/2026/03/001', supplierId: 'sup-001',
    tanggal: '2026-03-20', total: 1700000, metode: 'TRANSFER',
    noReferensi: 'BCA-1234567890',
    keterangan: 'Pelunasan hutang AP/2026/03/001',
    status: 'SELESAI', createdBy: 'staf-001', createdAt: '2026-03-20T10:00:00Z' },
  { id: 'ps-002', noPembayaran: 'PAY-SUP/2026/03/002', supplierId: 'sup-002',
    tanggal: '2026-03-25', total: 700000, metode: 'TRANSFER',
    noReferensi: 'Mandiri-0987654321',
    keterangan: 'Pelunasan hutang AP/2026/03/002',
    status: 'SELESAI', createdBy: 'staf-001', createdAt: '2026-03-25T09:00:00Z' },
]

export const pembayaranSupplierDetail: PembayaranSupplierDetail[] = [
  { id: 'psd-001', pembayaranId: 'ps-001', hutangId: 'ap-001', jumlah: 1700000 },
  { id: 'psd-002', pembayaranId: 'ps-002', hutangId: 'ap-002', jumlah: 700000 },
]

// ─── PAYMENT GATEWAY ─────────────────────────────────────────────────────────

export const metodePembayaranPG: MetodePembayaranPGConfig[] = [
  { id: 'pg-met-001', nama: 'Virtual Account BCA', kode: 'VA_BCA', tipe: 'VA', isAktif: true, sortOrder: 1, simulasiParams: { durasiMenit: 1440, prefixNomor: '88808', instruksi: 'Transfer ke nomor VA BCA di atas' }, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'pg-met-002', nama: 'Virtual Account Mandiri', kode: 'VA_MANDIRI', tipe: 'VA', isAktif: true, sortOrder: 2, simulasiParams: { durasiMenit: 1440, prefixNomor: '70012', instruksi: 'Transfer ke nomor VA Mandiri di atas' }, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'pg-met-003', nama: 'Virtual Account BRI', kode: 'VA_BRI', tipe: 'VA', isAktif: true, sortOrder: 3, simulasiParams: { durasiMenit: 1440, prefixNomor: '88888', instruksi: 'Transfer ke nomor VA BRI di atas' }, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'pg-met-004', nama: 'QRIS', kode: 'QRIS', tipe: 'QRIS', isAktif: true, sortOrder: 4, simulasiParams: { durasiMenit: 30, instruksi: 'Scan QR code menggunakan aplikasi e-wallet' }, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'pg-met-005', nama: 'GoPay', kode: 'GOPAY', tipe: 'EWALLET', isAktif: true, sortOrder: 5, simulasiParams: { durasiMenit: 60, instruksi: 'Bayar melalui aplikasi GoPay' }, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'pg-met-006', nama: 'OVO', kode: 'OVO', tipe: 'EWALLET', isAktif: false, sortOrder: 6, simulasiParams: { durasiMenit: 60, instruksi: 'Bayar melalui aplikasi OVO' }, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
  { id: 'pg-met-007', nama: 'DANA', kode: 'DANA', tipe: 'EWALLET', isAktif: true, sortOrder: 7, simulasiParams: { durasiMenit: 60, instruksi: 'Bayar melalui aplikasi DANA' }, createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
]

export const transaksiPG: TransaksiPG[] = [
  { id: 'pg-trx-001', noTransaksi: 'PGT/2026/03/001', tagihanId: 'tag-001', metodeId: 'pg-met-001', kode: 'VA_BCA', nominal: 500000, nomorVA: '88808123456789', batasWaktu: '2026-03-18T10:00:00Z', status: 'MENUNGGU', createdAt: '2026-03-17T10:00:00Z' },
  { id: 'pg-trx-002', noTransaksi: 'PGT/2026/03/002', tagihanId: 'tag-002', metodeId: 'pg-met-004', kode: 'QRIS', nominal: 750000, batasWaktu: '2026-03-17T11:30:00Z', status: 'DIBAYAR', catatanKonfirmasi: 'Pembayaran via QRIS dikonfirmasi', dikonfirmasiOleh: 'Staf Keuangan', dikonfirmasiAt: '2026-03-17T11:00:00Z', createdAt: '2026-03-17T11:00:00Z' },
  { id: 'pg-trx-003', noTransaksi: 'PGT/2026/03/003', tagihanId: 'tag-003', metodeId: 'pg-met-005', kode: 'GOPAY', nominal: 350000, batasWaktu: '2026-03-16T15:00:00Z', status: 'KADALUARSA', createdAt: '2026-03-16T14:00:00Z' },
]

export const reconciliationLog: ReconciliationLog[] = [
  { id: 'rec-001', transaksiId: 'pg-trx-002', tagihanId: 'tag-002', status: 'SUKSES', retryCount: 0, createdAt: '2026-03-17T11:00:05Z', updatedAt: '2026-03-17T11:00:05Z' },
  { id: 'rec-002', transaksiId: 'pg-trx-003', tagihanId: 'tag-003', status: 'GAGAL', pesanError: 'Transaksi kadaluarsa sebelum dikonfirmasi', retryCount: 0, createdAt: '2026-03-16T15:00:01Z', updatedAt: '2026-03-16T15:00:01Z' },
]

// ─── D2 PPSB BACKLOG ─────────────────────────────────────────────────────────

export const waitingList: WaitingList[] = [
  { id: 'wl-001', calonSantriId: 'calon-wl-001', namaCalonSantri: 'Ahmad Fauzi', lembaga: 'MTs', gelombang: 'Gelombang 1', tanggalDaftar: '2026-02-10', prioritas: 'REGULAR', status: 'MENUNGGU', nomorAntrian: 1, createdAt: '2026-02-10T09:00:00Z' },
  { id: 'wl-002', calonSantriId: 'calon-wl-002', namaCalonSantri: 'Siti Rahmah', lembaga: 'MTs', gelombang: 'Gelombang 1', tanggalDaftar: '2026-02-12', prioritas: 'PRESTASI', status: 'MENUNGGU', nomorAntrian: 2, createdAt: '2026-02-12T10:00:00Z' },
  { id: 'wl-003', calonSantriId: 'calon-wl-003', namaCalonSantri: 'Budi Hartono', lembaga: 'MA', gelombang: 'Gelombang 1', tanggalDaftar: '2026-02-15', prioritas: 'REGULAR', status: 'DIPROMOSIKAN', nomorAntrian: 1, promosiAt: '2026-03-01T08:00:00Z', promosiOleh: 'SISTEM', createdAt: '2026-02-15T11:00:00Z' },
  { id: 'wl-004', calonSantriId: 'calon-wl-004', namaCalonSantri: 'Dewi Lestari', lembaga: 'MTs', gelombang: 'Gelombang 1', tanggalDaftar: '2026-02-20', prioritas: 'BEASISWA', status: 'DIBATALKAN', nomorAntrian: 3, keterangan: 'Dibatalkan oleh calon', createdAt: '2026-02-20T14:00:00Z' },
]

export const ppsbAuditLog: PPSBAuditLog[] = [
  { id: 'pal-001', userId: 'panitia-001', namaUser: 'Ahmad Panitia', timestamp: '2026-03-10T09:15:00Z', aksi: 'APPROVE_DOKUMEN', targetType: 'DOKUMEN', targetId: 'dok-001', namaCalonSantri: 'Muhamad Ali Akbar', detail: 'Dokumen KK disetujui', dataLama: '{"status":"MENUNGGU"}', dataBaru: '{"status":"TERVALIDASI"}', isMassal: false },
  { id: 'pal-002', userId: 'panitia-001', namaUser: 'Ahmad Panitia', timestamp: '2026-03-10T10:30:00Z', aksi: 'REJECT_DOKUMEN', targetType: 'DOKUMEN', targetId: 'dok-002', namaCalonSantri: 'Siti Aisyah', detail: 'Dokumen ijazah ditolak: foto buram', dataLama: '{"status":"MENUNGGU"}', dataBaru: '{"status":"DITOLAK","alasan":"foto buram"}', isMassal: false },
  { id: 'pal-003', userId: 'panitia-002', namaUser: 'Budi Koordinator', timestamp: '2026-03-11T14:00:00Z', aksi: 'INPUT_NILAI', targetType: 'PENDAFTARAN', targetId: 'pend-001', namaCalonSantri: 'Muhamad Ali Akbar', detail: 'Input nilai ujian: tulis=85, wawancara=90', dataBaru: '{"nilaiTulis":85,"nilaiWawancara":90}', isMassal: false },
  { id: 'pal-004', userId: 'panitia-002', namaUser: 'Budi Koordinator', timestamp: '2026-03-12T08:00:00Z', aksi: 'UBAH_STATUS', targetType: 'PENDAFTARAN', targetId: 'pend-001', namaCalonSantri: 'Muhamad Ali Akbar', detail: 'Status diubah: Seleksi → Lulus', dataLama: '{"status":"SELEKSI"}', dataBaru: '{"status":"LULUS"}', isMassal: false },
  { id: 'pal-005', userId: 'panitia-001', namaUser: 'Ahmad Panitia', timestamp: '2026-03-13T11:00:00Z', aksi: 'APPROVE_DOKUMEN', targetType: 'DOKUMEN', targetId: 'massal', namaCalonSantri: '(10 calon)', detail: 'Approve massal 10 dokumen KK', dataBaru: '{"status":"TERVALIDASI"}', isMassal: true, jumlahMassal: 10 },
]

export const supportTicket: SupportTicket[] = [
  { id: 'tkt-001', noTiket: 'TKT/2026/03/001', calonSantriId: 'calon-001', namaPengaju: 'Orang Tua Ali Akbar', kategori: 'PEMBAYARAN', subjek: 'Gagal bayar formulir via transfer', status: 'DIPROSES', ditugaskanKe: 'Ahmad Panitia', createdAt: '2026-03-10T08:00:00Z', updatedAt: '2026-03-10T10:00:00Z' },
  { id: 'tkt-002', noTiket: 'TKT/2026/03/002', calonSantriId: 'calon-002', namaPengaju: 'Ibu Siti Rahmah', kategori: 'DOKUMEN', subjek: 'Dokumen KK tidak bisa diupload', status: 'BARU', createdAt: '2026-03-15T14:00:00Z', updatedAt: '2026-03-15T14:00:00Z' },
  { id: 'tkt-003', noTiket: 'TKT/2026/03/003', calonSantriId: 'calon-003', namaPengaju: 'Ayah Budi Hartono', kategori: 'TEKNIS_PENDAFTARAN', subjek: 'Tidak bisa login ke portal', status: 'SELESAI', ditugaskanKe: 'Budi Koordinator', createdAt: '2026-03-08T09:00:00Z', updatedAt: '2026-03-09T11:00:00Z', closedAt: '2026-03-09T11:00:00Z' },
  { id: 'tkt-004', noTiket: 'TKT/2026/03/004', calonSantriId: 'calon-004', namaPengaju: 'Wali Dewi Lestari', kategori: 'LAINNYA', subjek: 'Kapan pengumuman hasil seleksi?', status: 'MENUNGGU_KONFIRMASI', ditugaskanKe: 'Ahmad Panitia', createdAt: '2026-03-14T16:00:00Z', updatedAt: '2026-03-15T09:00:00Z' },
]

export const ticketPercakapan: TicketPercakapan[] = [
  { id: 'tcp-001', tiketId: 'tkt-001', pengirimType: 'CALON', pengirimNama: 'Orang Tua Ali', pesan: 'Saya sudah transfer tapi status masih pending', createdAt: '2026-03-10T08:00:00Z' },
  { id: 'tcp-002', tiketId: 'tkt-001', pengirimType: 'PANITIA', pengirimNama: 'Ahmad Panitia', pesan: 'Terima kasih, sedang kami cek. Mohon kirim bukti transfer', createdAt: '2026-03-10T10:00:00Z' },
  { id: 'tcp-003', tiketId: 'tkt-003', pengirimType: 'CALON', pengirimNama: 'Ayah Budi', pesan: 'Password saya tidak bisa masuk', createdAt: '2026-03-08T09:00:00Z' },
  { id: 'tcp-004', tiketId: 'tkt-003', pengirimType: 'PANITIA', pengirimNama: 'Budi Koordinator', pesan: 'Sudah kami reset password. Silakan coba kembali.', createdAt: '2026-03-09T11:00:00Z' },
]

export const taskAssignment: TaskAssignment[] = [
  { id: 'task-001', judul: 'Validasi Dokumen Batch Maret W1', deskripsi: 'Validasi semua dokumen calon gelombang 1', koordinatorId: 'koord-001', koordinatorNama: 'Budi Koordinator', panitiaId: 'pan-001', panitiaName: 'Ahmad Panitia', deadline: '2026-03-20', status: 'DIKERJAKAN', createdAt: '2026-03-10T08:00:00Z', updatedAt: '2026-03-12T09:00:00Z' },
  { id: 'task-002', judul: 'Input Nilai Ujian Gelombang 1', deskripsi: 'Input semua nilai ujian tulis dan wawancara', koordinatorId: 'koord-001', koordinatorNama: 'Budi Koordinator', panitiaId: 'pan-002', panitiaName: 'Sari Panitia', deadline: '2026-03-18', status: 'DITUGASKAN', createdAt: '2026-03-14T10:00:00Z', updatedAt: '2026-03-14T10:00:00Z' },
  { id: 'task-003', judul: 'Hubungi Calon Tidak Respon', deskripsi: 'Telepon semua calon yang belum konfirmasi daftar ulang', koordinatorId: 'koord-001', koordinatorNama: 'Budi Koordinator', panitiaId: 'pan-001', panitiaName: 'Ahmad Panitia', deadline: '2026-03-15', status: 'SELESAI', catatanSelesai: 'Sudah dihubungi 15 calon, 12 konfirmasi', createdAt: '2026-03-10T09:00:00Z', updatedAt: '2026-03-15T17:00:00Z' },
]

export const taskSubtask: TaskSubtask[] = [
  { id: 'tsk-001', taskId: 'task-001', deskripsi: 'Validasi KK semua calon', selesai: true, selesaiAt: '2026-03-11T10:00:00Z' },
  { id: 'tsk-002', taskId: 'task-001', deskripsi: 'Validasi Ijazah semua calon', selesai: false },
]

export const pengajuanPembatalan: PengajuanPembatalan[] = [
  { id: 'pmb-001', pendaftaranId: 'pend-001', namaCalonSantri: 'Calon Test 1', pengaju: 'CALON', alasan: 'PINDAH_SEKOLAH', keteranganAlasan: 'Diterima di SMP Negeri dekat rumah', status: 'DIAJUKAN', perluRefund: false, createdAt: '2026-03-15T10:00:00Z', updatedAt: '2026-03-15T10:00:00Z' },
  { id: 'pmb-002', pendaftaranId: 'pend-002', namaCalonSantri: 'Calon Test 2', pengaju: 'CALON', alasan: 'ALASAN_EKONOMI', keteranganAlasan: 'Kondisi keluarga tidak memungkinkan', status: 'SELESAI', catatanPanitia: 'Pembatalan disetujui', perluRefund: true, nominalRefund: 500000, statusRefund: 'SELESAI', createdAt: '2026-03-10T09:00:00Z', updatedAt: '2026-03-12T14:00:00Z' },
  { id: 'pmb-003', pendaftaranId: 'pend-003', namaCalonSantri: 'Calon Test 3', pengaju: 'PANITIA', alasan: 'LAINNYA', keteranganAlasan: 'Tidak memenuhi syarat administrasi', status: 'DISETUJUI', perluRefund: false, createdAt: '2026-03-14T11:00:00Z', updatedAt: '2026-03-14T15:00:00Z' },
]

export const logEkspor: LogEkspor[] = [
  { id: 'eks-001', jenisData: 'Santri Baru', periode: '2025/2026', format: 'EXCEL', jumlahRecord: 45, userId: 'admin-001', namaUser: 'Admin PPSB', status: 'SUKSES', createdAt: '2026-03-01T08:00:00Z' },
  { id: 'eks-002', jenisData: 'Santri Baru', periode: '2025/2026', format: 'XML_DAPODIK', jumlahRecord: 45, userId: 'admin-001', namaUser: 'Admin PPSB', status: 'SUKSES', createdAt: '2026-03-01T08:05:00Z' },
]

// ─── D9 PORTAL ORTU ──────────────────────────────────────────────────────────

export const akunOrtu: AkunOrtu[] = [
  { id: 'ortu-001', email: 'ortu.ali@gmail.com', namaLengkap: 'Ahmad Hasan', noHp: '08123456789', santriIds: ['santri-001'], isAktif: true, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  { id: 'ortu-002', email: 'hasan.maulana@gmail.com', namaLengkap: 'Hasan Maulana', noHp: '08155001001', santriIds: ['santri-fin-001'], isAktif: true, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  { id: 'ortu-003', email: 'rahmat.hidayah@gmail.com', namaLengkap: 'Rahmat Hidayah', noHp: '08155002002', santriIds: ['santri-fin-002'], isAktif: true, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
]

export const pengajuanBeasiswa: PengajuanBeasiswa[] = [
  { id: 'pjb-001', santriId: 'santri-001', ortuId: 'ortu-001',
    jenisBeasiswa: 'Beasiswa Prestasi Akademik',
    alasan: 'Anak saya memiliki nilai rapor 88, memenuhi syarat beasiswa prestasi',
    dokumenUrl: 'surat-keterangan-nilai.pdf',
    status: 'DISETUJUI',
    catatanAdmin: 'Nilai terverifikasi, beasiswa disetujui',
    createdAt: '2026-03-10T08:00:00Z', updatedAt: '2026-03-12T10:00:00Z' },
  { id: 'pjb-002', santriId: 'santri-fin-001', ortuId: 'ortu-002',
    jenisBeasiswa: 'Beasiswa Yatim Piatu',
    alasan: 'Anak saya yatim sejak 2024, mohon keringanan biaya',
    dokumenUrl: 'surat-keterangan-yatim.pdf',
    status: 'MENUNGGU',
    createdAt: '2026-03-11T09:00:00Z', updatedAt: '2026-03-11T09:00:00Z' },
  { id: 'pjb-003', santriId: 'santri-fin-002', ortuId: 'ortu-003',
    jenisBeasiswa: 'Beasiswa Hafidz Quran',
    alasan: 'Anak saya sudah hafal 7 juz, ada sertifikat dari pesantren',
    dokumenUrl: 'sertifikat-hafalan.pdf',
    status: 'DITOLAK',
    catatanAdmin: 'Sertifikat belum diverifikasi, silakan upload ulang',
    createdAt: '2026-03-08T07:00:00Z', updatedAt: '2026-03-09T11:00:00Z' },
]

// ─── D9 STUDENT PORTAL ───────────────────────────────────────────────────────

export const akunSantri: AkunSantri[] = [
  { id: 'akun-santri-001', santriId: 'santri-001',     nis: '2026001', email: 'ali.akbar@santri.id',    password: '123456', isAktif: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'akun-santri-002', santriId: 'santri-akd-001', nis: '2026010', email: 'umar.habibi@santri.id',  password: '123456', isAktif: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'akun-santri-003', santriId: 'santri-akd-002', nis: '2026011', email: 'zaid.mubarok@santri.id', password: '123456', isAktif: true, createdAt: '2026-01-01T00:00:00Z' },
]

// ─── BEASISWA (Finance) ──────────────────────────────────────────────────────

export const programBeasiswa: ProgramBeasiswa[] = [
  { id: 'prog-bsw-001', nama: 'Beasiswa Prestasi Akademik', deskripsi: 'Untuk santri dengan nilai rapor di atas 85', jenis: 'POTONGAN_TAGIHAN', besaranPersen: 25, sumberDana: 'Yayasan', tglMulai: '2026-01-01', kuota: 10, kriteria: 'Nilai rapor minimal 85, aktif bersekolah', status: 'AKTIF', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  { id: 'prog-bsw-002', nama: 'Beasiswa Yatim Piatu', deskripsi: 'Untuk santri yatim atau piatu', jenis: 'POTONGAN_TAGIHAN', besaranPersen: 50, sumberDana: 'Donasi', tglMulai: '2026-01-01', kriteria: 'Memiliki surat keterangan yatim/piatu', status: 'AKTIF', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  { id: 'prog-bsw-003', nama: 'Beasiswa Hafidz Quran', deskripsi: 'Untuk santri yang hafal minimal 5 juz', jenis: 'BANTUAN_DANA', besaranNominal: 200000, sumberDana: 'Wakaf', tglMulai: '2026-01-01', kuota: 5, kriteria: 'Hafal minimal 5 juz, dibuktikan dengan sertifikat', status: 'AKTIF', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  { id: 'prog-bsw-004', nama: 'Beasiswa KIP Lama', deskripsi: 'Program lama yang sudah tidak aktif', jenis: 'POTONGAN_TAGIHAN', besaranPersen: 100, sumberDana: 'APBN', tglMulai: '2025-01-01', tglSelesai: '2025-12-31', kriteria: 'Pemegang KIP aktif', status: 'NONAKTIF', createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-12-31T00:00:00Z' },
]

export const pengajuanBeasiswaFinance: PengajuanBeasiswaFinance[] = [
  { id: 'pjb-001', santriId: 'santri-001', namaSantri: 'Muhamad Ali Akbar', programId: 'prog-bsw-001', alasan: 'Nilai rapor semester 1 rata-rata 88', status: 'DISETUJUI', dibuatOleh: 'PORTAL', direviewOleh: 'Admin Keuangan', direviewAt: '2026-02-15T10:00:00Z', createdAt: '2026-02-10T08:00:00Z', updatedAt: '2026-02-15T10:00:00Z' },
  { id: 'pjb-002', santriId: 'santri-fin-001', namaSantri: 'Siti Aisyah Rahmawati', programId: 'prog-bsw-002', alasan: 'Ayah telah meninggal dunia sejak 2023', dokumen: 'surat_kematian.pdf', status: 'MENUNGGU_REVIEW', dibuatOleh: 'PORTAL', createdAt: '2026-03-10T09:00:00Z', updatedAt: '2026-03-10T09:00:00Z' },
  { id: 'pjb-003', santriId: 'santri-akd-001', namaSantri: 'Umar Habibi', programId: 'prog-bsw-001', alasan: 'Nilai rata-rata 87', status: 'PERLU_REVIEW_ULANG', catatan: 'Upload rapor terbaru semester 2', dibuatOleh: 'PORTAL', createdAt: '2026-03-05T10:00:00Z', updatedAt: '2026-03-12T11:00:00Z' },
  { id: 'pjb-004', santriId: 'santri-001', namaSantri: 'Muhamad Ali Akbar', programId: 'prog-bsw-003', alasan: 'Sudah hafal 7 juz', status: 'DITOLAK', alasanTolak: 'Dokumen sertifikat tidak sesuai format', dibuatOleh: 'ADMIN', direviewOleh: 'Admin Keuangan', direviewAt: '2026-03-01T14:00:00Z', createdAt: '2026-02-28T08:00:00Z', updatedAt: '2026-03-01T14:00:00Z' },
]

export const penerimaanBeasiswaFinance: PenerimaanBeasiswaFinance[] = [
  { id: 'pnb-001', santriId: 'santri-001', namaSantri: 'Muhamad Ali Akbar', programId: 'prog-bsw-001', pengajuanId: 'pjb-001', tglMulai: '2026-03-01', status: 'AKTIF', keterangan: 'Beasiswa prestasi semester genap', createdAt: '2026-02-15T10:05:00Z' },
  { id: 'pnb-002', santriId: 'santri-fin-001', namaSantri: 'Siti Aisyah', programId: 'prog-bsw-002', tglMulai: '2026-01-01', tglSelesai: '2026-12-31', status: 'AKTIF', keterangan: 'Beasiswa yatim tahun 2026', createdAt: '2026-01-15T08:00:00Z' },
]

// ─── PIUTANG NON-SANTRI ────────────────────────────────────────────────────────

export const piutangNonSantri: PiutangNonSantri[] = [
  { id: 'piut-001', jenis: 'PIUTANG_USAHA', namaDebitur: 'CV Maju Jaya', noReferensi: 'INV-2026-001', tanggal: '2026-02-15', jatuhTempo: '2026-03-15', jumlah: 5000000, sisa: 5000000, keterangan: 'Penjualan seragam ke CV Maju Jaya', status: 'BELUM_LUNAS', createdAt: '2026-02-15T00:00:00Z', updatedAt: '2026-02-15T00:00:00Z' },
  { id: 'piut-002', jenis: 'PIUTANG_KARYAWAN', namaDebitur: 'Pak Ahmad Guru', karyawanId: 'kar-001', tanggal: '2026-01-10', jatuhTempo: '2026-07-10', jumlah: 3000000, sisa: 2000000, keterangan: 'Pinjaman karyawan', status: 'BELUM_LUNAS', createdAt: '2026-01-10T00:00:00Z', updatedAt: '2026-02-10T00:00:00Z' },
  { id: 'piut-003', jenis: 'PIUTANG_USAHA', namaDebitur: 'Toko Berkah', tanggal: '2025-10-01', jatuhTempo: '2025-11-01', jumlah: 1500000, sisa: 1500000, keterangan: 'Penjualan produk bakeri', status: 'MENUNGGU_HAPUS', alasanHapus: 'Debitur bangkrut, tidak bisa dihubungi', createdAt: '2025-10-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
]

export const pembayaranPiutang: PembayaranPiutang[] = [
  { id: 'ppiu-001', piutangId: 'piut-002', tanggal: '2026-02-10', jumlah: 1000000, metode: 'POTONG_GAJI', keterangan: 'Potong gaji Februari', createdAt: '2026-02-10T00:00:00Z' },
]

// ─── DENDA & NOTIFIKASI ────────────────────────────────────────────────────────

export const aturanDenda: AturanDenda[] = [
  { id: 'dnd-001', nama: 'Denda SPP Terlambat', metode: 'NOMINAL_PER_HARI', besaran: 5000, maksimumDenda: 150000, tglMulai: '2026-01-01', status: 'AKTIF', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  { id: 'dnd-002', nama: 'Denda Asrama Terlambat', metode: 'PERSEN_PER_HARI', besaran: 0.5, maksimumDenda: 50000, tglMulai: '2026-01-01', status: 'NONAKTIF', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
]

export const dendaTagihan: DendaTagihan[] = [
  { id: 'dnt-001', tagihanId: 'tag-001', santriId: 'santri-001', namaSantri: 'Muhamad Ali Akbar', aturanId: 'dnd-001', jumlahHariTerlambat: 3, jumlahDenda: 15000, tanggalHitung: '2026-03-15', isBatalkan: false, createdAt: '2026-03-15T00:01:00Z' },
  { id: 'dnt-002', tagihanId: 'tag-fin-001', santriId: 'santri-fin-001', namaSantri: 'Siti Aisyah', aturanId: 'dnd-001', jumlahHariTerlambat: 7, jumlahDenda: 35000, tanggalHitung: '2026-03-15', isBatalkan: false, createdAt: '2026-03-15T00:01:00Z' },
]

export const aturanNotifikasiWallet: AturanNotifikasiWallet[] = [
  { id: 'anw-001', nama: 'Notifikasi Saldo Rendah', ambangBatas: 50000, pesanNotifikasi: 'Saldo wallet ananda di bawah Rp 50.000. Segera lakukan top up.', isAktif: true, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
]

// ─── JADWAL LAPORAN ────────────────────────────────────────────────────────────

export const jadwalLaporan: JadwalLaporan[] = [
  { id: 'jdl-001', nama: 'Laporan Arus Kas Harian', jenisLaporan: 'Rekap Arus Kas', frekuensi: 'HARIAN', waktuKirim: '07:00', penerima: ['pimpinan@pesantren.id'], format: 'PDF', isAktif: true, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  { id: 'jdl-002', nama: 'Laporan Tagihan Bulanan', jenisLaporan: 'Rekap Tagihan', frekuensi: 'BULANAN', waktuKirim: '08:00', tanggalTertentu: 1, penerima: ['admin@pesantren.id', 'keuangan@pesantren.id'], format: 'EXCEL', isAktif: true, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  { id: 'jdl-003', nama: 'Laporan Donasi Mingguan', jenisLaporan: 'Rekap Donasi', frekuensi: 'MINGGUAN', waktuKirim: '09:00', penerima: ['donasi@pesantren.id'], format: 'PDF', isAktif: false, createdAt: '2026-02-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
]

export const logPengirimanLaporan: LogPengirimanLaporan[] = [
  { id: 'lpl-001', jadwalId: 'jdl-001', namaJadwal: 'Laporan Arus Kas Harian', tglKirim: '2026-03-17T07:00:00Z', status: 'SUKSES', createdAt: '2026-03-17T07:00:05Z' },
  { id: 'lpl-002', jadwalId: 'jdl-001', namaJadwal: 'Laporan Arus Kas Harian', tglKirim: '2026-03-16T07:00:00Z', status: 'SUKSES', createdAt: '2026-03-16T07:00:05Z' },
  { id: 'lpl-003', jadwalId: 'jdl-002', namaJadwal: 'Laporan Tagihan Bulanan', tglKirim: '2026-03-01T08:00:00Z', status: 'GAGAL', pesanError: 'Email server tidak merespon', createdAt: '2026-03-01T08:00:10Z' },
]

// ─── ANGGARAN OPERASIONAL ─────────────────────────────────────────────────────

export const anggaranOperasional: AnggaranOperasional[] = [
  { id: 'ang-ops-001', nama: 'Anggaran TA 2025/2026', tahun: 2026, status: 'AKTIF', disetujuiOleh: 'Pak Kiai Abdurrahman', disetujuiAt: '2026-01-10T00:00:00Z', createdAt: '2026-01-05T00:00:00Z', updatedAt: '2026-01-10T00:00:00Z' },
  { id: 'ang-ops-002', nama: 'Anggaran TA 2026/2027', tahun: 2027, status: 'DRAFT', createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z' },
]

export const posAnggaranOps: PosAnggaranOps[] = [
  { id: 'pos-ops-001', anggaranId: 'ang-ops-001', nama: 'SPP Santri', tipe: 'PENDAPATAN', jumlahAnggaran: 600000000 },
  { id: 'pos-ops-002', anggaranId: 'ang-ops-001', nama: 'Donasi & Wakaf', tipe: 'PENDAPATAN', jumlahAnggaran: 100000000 },
  { id: 'pos-ops-003', anggaranId: 'ang-ops-001', nama: 'Gaji Guru & Staf', tipe: 'PENGELUARAN', jumlahAnggaran: 300000000 },
  { id: 'pos-ops-004', anggaranId: 'ang-ops-001', nama: 'Operasional Harian', tipe: 'PENGELUARAN', jumlahAnggaran: 50000000 },
  { id: 'pos-ops-005', anggaranId: 'ang-ops-002', nama: 'SPP Santri', tipe: 'PENDAPATAN', jumlahAnggaran: 700000000 },
  { id: 'pos-ops-006', anggaranId: 'ang-ops-002', nama: 'Gaji Guru & Staf', tipe: 'PENGELUARAN', jumlahAnggaran: 350000000 },
]

// ─── PROGRAM DONASI TERSTRUKTUR ───────────────────────────────────────────────

export const programDonasi: ProgramDonasi[] = [
  { id: 'prgd-001', nama: 'Pembangunan Masjid', deskripsi: 'Dana pembangunan masjid pesantren yang representatif', jenis: 'DONASI', targetDana: 500000000, totalTerkumpul: 125000000, status: 'AKTIF', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-03-17T00:00:00Z' },
  { id: 'prgd-002', nama: 'Wakaf Perpustakaan', deskripsi: 'Pengadaan buku dan renovasi perpustakaan digital', jenis: 'WAKAF', targetDana: 50000000, totalTerkumpul: 32000000, status: 'AKTIF', createdAt: '2026-02-01T00:00:00Z', updatedAt: '2026-03-17T00:00:00Z' },
  { id: 'prgd-003', nama: 'Donasi Lebaran 2025', deskripsi: 'Donasi untuk operasional lebaran', jenis: 'DONASI', targetDana: 30000000, totalTerkumpul: 30000000, status: 'NONAKTIF', createdAt: '2025-03-01T00:00:00Z', updatedAt: '2025-04-15T00:00:00Z' },
]

export const donatur: Donatur[] = [
  { id: 'don-001', nama: 'Haji Mahmud Basri', jenis: 'PERORANGAN', telepon: '08121234567', email: 'h.mahmud@gmail.com', isAktif: true, createdAt: '2026-01-15T00:00:00Z' },
  { id: 'don-002', nama: 'PT Berkah Nusantara', jenis: 'LEMBAGA', telepon: '02112345678', email: 'csr@berkah.co.id', npwp: '01.999.888.7-001.000', isAktif: true, createdAt: '2026-02-01T00:00:00Z' },
  { id: 'don-003', nama: 'Anonim', jenis: 'PERORANGAN', isAktif: true, createdAt: '2026-03-01T00:00:00Z' },
]

export const transaksiDonasi: TransaksiDonasi[] = [
  { id: 'trd-001', donaturId: 'don-001', namaDonatur: 'Haji Mahmud Basri', programId: 'prgd-001', tanggal: '2026-03-10', jumlah: 5000000, metode: 'TRANSFER', keterangan: 'Transfer BCA untuk masjid', status: 'LUNAS', dikonfirmasiOleh: 'Bu Rini Wulandari', dikonfirmasiAt: '2026-03-11T09:00:00Z', createdAt: '2026-03-10T14:00:00Z' },
  { id: 'trd-002', donaturId: 'don-002', namaDonatur: 'PT Berkah Nusantara', programId: 'prgd-001', tanggal: '2026-03-15', jumlah: 20000000, metode: 'TRANSFER', keterangan: 'CSR Berkah untuk pembangunan masjid', status: 'MENUNGGU_KONFIRMASI', createdAt: '2026-03-15T10:00:00Z' },
  { id: 'trd-003', donaturId: 'don-003', namaDonatur: 'Anonim', programId: 'prgd-002', tanggal: '2026-03-12', jumlah: 500000, metode: 'TUNAI', keterangan: 'Donasi tunai perpustakaan', status: 'LUNAS', dikonfirmasiOleh: 'Bu Rini Wulandari', dikonfirmasiAt: '2026-03-12T11:00:00Z', createdAt: '2026-03-12T11:00:00Z' },
]

// ─── KAS KECIL ────────────────────────────────────────────────────────────────

export const pengisianKasKecil: PengisianKasKecil[] = [
  { id: 'pks-001', tanggal: '2026-03-01', jumlah: 2000000, keterangan: 'Isi awal bulan Maret', status: 'DISETUJUI', disetujuiOleh: 'Bu Rini Wulandari', createdAt: '2026-03-01T08:00:00Z' },
  { id: 'pks-002', tanggal: '2026-03-15', jumlah: 1000000, keterangan: 'Isi tambahan pertengahan bulan', status: 'DRAFT', createdAt: '2026-03-15T09:00:00Z' },
]

export const pengeluaranKasKecil: PengeluaranKasKecil[] = [
  { id: 'pkk-001', tanggal: '2026-03-03', jumlah: 150000, kategori: 'ATK', penerima: 'Toko ATK Barokah', keterangan: 'Beli kertas HVS dan tinta', status: 'TERCATAT', disetujuiOleh: 'Bu Rini Wulandari', createdAt: '2026-03-03T10:00:00Z' },
  { id: 'pkk-002', tanggal: '2026-03-05', jumlah: 300000, kategori: 'KONSUMSI', penerima: 'Warung Bu Sari', keterangan: 'Konsumsi rapat panitia', status: 'TERCATAT', disetujuiOleh: 'Bu Rini Wulandari', createdAt: '2026-03-05T14:00:00Z' },
  { id: 'pkk-003', tanggal: '2026-03-10', jumlah: 100000, kategori: 'TRANSPORT', penerima: 'Budi Staf', keterangan: 'Ongkos kirim dokumen ke Depag', status: 'TERCATAT', disetujuiOleh: 'Bu Rini Wulandari', createdAt: '2026-03-10T09:00:00Z' },
  { id: 'pkk-004', tanggal: '2026-03-16', jumlah: 200000, kategori: 'KONSUMSI', penerima: 'Katering Pak Udin', keterangan: 'Makan siang tamu pesantren', status: 'DRAFT', createdAt: '2026-03-16T12:00:00Z' },
]

// ─── D5 BOARDING ─────────────────────────────────────────────────────────────

export const asrama: Asrama[] = [
  {
    id: 'asrama-001',
    nama: 'Asrama Putra Al-Amin',
    gender: 'PUTRA',
    kapasitas: 60,
    musyrifId: 'staf-013',
    musyrifNama: 'Ustaz Fajar Ramadhan',
    lokasi: 'Gedung A, Blok Barat',
    fasilitas: 'Kamar mandi dalam, WiFi, mushola kecil, ruang belajar',
    isAktif: true,
    createdAt: '2025-07-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'asrama-002',
    nama: 'Asrama Putri Khadijah',
    gender: 'PUTRI',
    kapasitas: 60,
    musyrifId: 'staf-014',
    musyrifNama: 'Ustazah Halimah Sadiyah',
    lokasi: 'Gedung B, Blok Timur',
    fasilitas: 'Kamar mandi dalam, WiFi, mushola kecil, ruang belajar, ruang tata busana',
    isAktif: true,
    createdAt: '2025-07-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  },
]

export const kamar: Kamar[] = [
  { id: 'kamar-001', asramaId: 'asrama-001', namaKamar: 'Kamar 1A', lantai: 1, kapasitas: 6, jumlahIsi: 3, isAktif: true, createdAt: '2025-07-01T00:00:00Z' },
  { id: 'kamar-002', asramaId: 'asrama-001', namaKamar: 'Kamar 1B', lantai: 1, kapasitas: 6, jumlahIsi: 1, isAktif: true, createdAt: '2025-07-01T00:00:00Z' },
  { id: 'kamar-003', asramaId: 'asrama-001', namaKamar: 'Kamar 2A', lantai: 2, kapasitas: 6, jumlahIsi: 0, isAktif: true, createdAt: '2025-07-01T00:00:00Z' },
  { id: 'kamar-004', asramaId: 'asrama-002', namaKamar: 'Kamar 1A', lantai: 1, kapasitas: 6, jumlahIsi: 1, isAktif: true, createdAt: '2025-07-01T00:00:00Z' },
  { id: 'kamar-005', asramaId: 'asrama-002', namaKamar: 'Kamar 1B', lantai: 1, kapasitas: 6, jumlahIsi: 0, isAktif: true, createdAt: '2025-07-01T00:00:00Z' },
  { id: 'kamar-006', asramaId: 'asrama-002', namaKamar: 'Kamar 2A', lantai: 2, kapasitas: 6, jumlahIsi: 0, isAktif: true, createdAt: '2025-07-01T00:00:00Z' },
]

export const inventarisKamar: InventarisKamar[] = [
  { id: 'inv-001', kamarId: 'kamar-001', namaBarang: 'Lemari Baju', jumlah: 6, kondisi: 'BAIK', updatedAt: '2026-01-15T00:00:00Z', updatedBy: 'staf-015' },
  { id: 'inv-002', kamarId: 'kamar-001', namaBarang: 'Kasur Busa', jumlah: 6, kondisi: 'BAIK', updatedAt: '2026-01-15T00:00:00Z', updatedBy: 'staf-015' },
  { id: 'inv-003', kamarId: 'kamar-001', namaBarang: 'Meja Belajar', jumlah: 3, kondisi: 'RUSAK_RINGAN', keterangan: '1 kaki meja longgar', updatedAt: '2026-02-10T00:00:00Z', updatedBy: 'staf-013' },
  { id: 'inv-004', kamarId: 'kamar-002', namaBarang: 'Lemari Baju', jumlah: 6, kondisi: 'BAIK', updatedAt: '2026-01-15T00:00:00Z', updatedBy: 'staf-015' },
  { id: 'inv-005', kamarId: 'kamar-002', namaBarang: 'Kasur Busa', jumlah: 6, kondisi: 'RUSAK_BERAT', keterangan: '2 kasur robek, perlu diganti', updatedAt: '2026-03-01T00:00:00Z', updatedBy: 'staf-013' },
  { id: 'inv-006', kamarId: 'kamar-004', namaBarang: 'Lemari Baju', jumlah: 6, kondisi: 'BAIK', updatedAt: '2026-01-15T00:00:00Z', updatedBy: 'staf-015' },
  { id: 'inv-007', kamarId: 'kamar-004', namaBarang: 'Kasur Busa', jumlah: 6, kondisi: 'BAIK', updatedAt: '2026-01-15T00:00:00Z', updatedBy: 'staf-015' },
]

export const alokasiKamar: AlokasiKamar[] = [
  {
    id: 'alok-001', santriId: 'santri-001', kamarId: 'kamar-001', asramaId: 'asrama-001',
    tanggalMasuk: '2025-07-14', status: 'AKTIF',
    createdBy: 'staf-015', createdAt: '2025-07-14T08:00:00Z', updatedAt: '2025-07-14T08:00:00Z',
  },
  {
    id: 'alok-002', santriId: 'santri-akd-001', kamarId: 'kamar-001', asramaId: 'asrama-001',
    tanggalMasuk: '2025-07-14', status: 'AKTIF',
    createdBy: 'staf-015', createdAt: '2025-07-14T08:00:00Z', updatedAt: '2025-07-14T08:00:00Z',
  },
  {
    id: 'alok-003', santriId: 'santri-akd-002', kamarId: 'kamar-001', asramaId: 'asrama-001',
    tanggalMasuk: '2025-07-14', status: 'AKTIF',
    createdBy: 'staf-015', createdAt: '2025-07-14T08:00:00Z', updatedAt: '2025-07-14T08:00:00Z',
  },
  {
    id: 'alok-004', santriId: 'santri-fin-001', kamarId: 'kamar-004', asramaId: 'asrama-002',
    tanggalMasuk: '2025-07-14', status: 'AKTIF',
    createdBy: 'staf-015', createdAt: '2025-07-14T08:00:00Z', updatedAt: '2025-07-14T08:00:00Z',
  },
  {
    id: 'alok-005', santriId: 'santri-fin-002', kamarId: 'kamar-002', asramaId: 'asrama-001',
    tanggalMasuk: '2025-07-14', status: 'PINDAH', tanggalKeluar: '2026-01-10',
    keterangan: 'Pindah ke Kamar 2A (renovasi)',
    createdBy: 'staf-015', createdAt: '2025-07-14T08:00:00Z', updatedAt: '2026-01-10T10:00:00Z',
  },
]

// ─── D5 BOARDING — IZIN ──────────────────────────────────────────────────────

export const izinSantri: IzinSantri[] = [
  {
    id: 'izin-001', santriId: 'santri-001', asramaId: 'asrama-001',
    jenis: 'PULANG', pengaju: 'ORANG_TUA', tujuan: 'Rumah orang tua — Depok',
    keterangan: 'Pulang rutin akhir bulan', tanggalKeluar: '2026-03-21', tanggalKembali: '2026-03-23',
    status: 'KEMBALI', aktualKembali: '2026-03-23T16:30:00Z',
    disetujuiOleh: 'staf-013', disetujuiAt: '2026-03-20T09:00:00Z',
    createdAt: '2026-03-19T20:00:00Z', updatedAt: '2026-03-23T16:30:00Z',
  },
  {
    id: 'izin-002', santriId: 'santri-akd-001', asramaId: 'asrama-001',
    jenis: 'KEPERLUAN_LAIN', pengaju: 'SANTRI', tujuan: 'Toko buku — ITC Depok',
    keterangan: 'Beli buku pelajaran', tanggalKeluar: '2026-03-22', tanggalKembali: '2026-03-22',
    status: 'DISETUJUI',
    disetujuiOleh: 'staf-013', disetujuiAt: '2026-03-22T08:00:00Z',
    createdAt: '2026-03-22T07:30:00Z', updatedAt: '2026-03-22T08:00:00Z',
  },
  {
    id: 'izin-003', santriId: 'santri-akd-002', asramaId: 'asrama-001',
    jenis: 'SAKIT', pengaju: 'MUSYRIF', tujuan: 'RS Bhakti Yudha',
    keterangan: 'Demam tinggi perlu periksa dokter spesialis',
    tanggalKeluar: '2026-03-16', tanggalKembali: '2026-03-16',
    aktualKembali: '2026-03-16T19:00:00Z',
    status: 'KEMBALI',
    disetujuiOleh: 'staf-015', disetujuiAt: '2026-03-16T07:00:00Z',
    createdAt: '2026-03-16T06:45:00Z', updatedAt: '2026-03-16T19:00:00Z',
  },
  {
    id: 'izin-004', santriId: 'santri-fin-001', asramaId: 'asrama-002',
    jenis: 'PULANG', pengaju: 'ORANG_TUA', tujuan: 'Rumah — Bogor',
    keterangan: 'Kondangan keluarga', tanggalKeluar: '2026-03-28', tanggalKembali: '2026-03-30',
    status: 'MENUNGGU',
    createdAt: '2026-03-24T10:00:00Z', updatedAt: '2026-03-24T10:00:00Z',
  },
]

export const qrGatePass: QRGatePass[] = [
  { id: 'qgp-001', izinId: 'izin-002', santriId: 'santri-akd-001', kode: 'QR-2026-ALOK-001-K', tipe: 'KELUAR', isUsed: true, usedAt: '2026-03-22T09:15:00Z', createdAt: '2026-03-22T08:00:00Z' },
  { id: 'qgp-002', izinId: 'izin-002', santriId: 'santri-akd-001', kode: 'QR-2026-ALOK-001-M', tipe: 'MASUK', isUsed: false, createdAt: '2026-03-22T08:00:00Z' },
]

export const scanLog: ScanLog[] = [
  { id: 'scan-001', gatePassId: 'qgp-001', santriId: 'santri-akd-001', tipe: 'KELUAR', waktu: '2026-03-22T09:15:00Z', petugas: 'staf-016' },
]

// ─── D5 BOARDING — KEDISIPLINAN ──────────────────────────────────────────────

export const kategoriPelanggaranConfig: KategoriPelanggaranConfig[] = [
  { id: 'kpc-001', nama: 'Tidak Shalat Berjamaah', deskripsi: 'Tidak mengikuti shalat berjamaah tanpa izin', kategori: 'RINGAN', poin: 5, isAktif: true },
  { id: 'kpc-002', nama: 'Terlambat Masuk Kamar', deskripsi: 'Tidak berada di kamar setelah jam malam (21:00)', kategori: 'RINGAN', poin: 5, isAktif: true },
  { id: 'kpc-003', nama: 'Tidak Mengikuti Kegiatan Wajib', deskripsi: 'Absen kegiatan asrama tanpa keterangan resmi', kategori: 'SEDANG', poin: 15, isAktif: true },
  { id: 'kpc-004', nama: 'Membawa HP Tanpa Izin', deskripsi: 'Ketahuan membawa atau menggunakan smartphone', kategori: 'SEDANG', poin: 20, isAktif: true },
  { id: 'kpc-005', nama: 'Keluar Asrama Tanpa Izin', deskripsi: 'Meninggalkan area asrama tanpa surat izin resmi', kategori: 'BERAT', poin: 50, isAktif: true },
  { id: 'kpc-006', nama: 'Perkelahian', deskripsi: 'Terlibat perkelahian fisik dengan sesama santri', kategori: 'BERAT', poin: 75, isAktif: true },
]

export const catatanPelanggaran: CatatanPelanggaran[] = [
  {
    id: 'plg-001', santriId: 'santri-akd-002', asramaId: 'asrama-001',
    kategoriId: 'kpc-002', deskripsi: 'Santri ditemukan di luar kamar pukul 22.30',
    poin: 5, tanggal: '2026-03-10', musyrifId: 'staf-013',
    statusSanksi: 'SELESAI', createdAt: '2026-03-10T22:35:00Z',
  },
  {
    id: 'plg-002', santriId: 'santri-001', asramaId: 'asrama-001',
    kategoriId: 'kpc-001', deskripsi: 'Tidak hadir shalat subuh berjamaah, ditemukan masih tidur',
    poin: 5, tanggal: '2026-03-15', musyrifId: 'staf-013',
    statusSanksi: 'AKTIF', sanksi: 'Membaca istighfar 100x setelah shalat subuh',
    createdAt: '2026-03-15T05:20:00Z',
  },
  {
    id: 'plg-003', santriId: 'santri-akd-001', asramaId: 'asrama-001',
    kategoriId: 'kpc-004', deskripsi: 'Ditemukan membawa smartphone saat razia kamar mingguan',
    poin: 20, tanggal: '2026-03-18', musyrifId: 'staf-013',
    sanksi: 'HP disita 2 minggu, wajib lapor ke kepala asrama setiap hari',
    statusSanksi: 'AKTIF', createdAt: '2026-03-18T14:00:00Z',
  },
  {
    id: 'plg-004', santriId: 'santri-fin-001', asramaId: 'asrama-002',
    kategoriId: 'kpc-003', deskripsi: 'Tidak hadir muhadharah malam tanpa keterangan',
    poin: 15, tanggal: '2026-03-20', musyrifId: 'staf-014',
    statusSanksi: 'AKTIF', sanksi: 'Wajib buat makalah 2 halaman tentang pentingnya muhadharah',
    createdAt: '2026-03-20T20:30:00Z',
  },
]

export const catatanReward: CatatanReward[] = [
  {
    id: 'rwd-001', santriId: 'santri-001', asramaId: 'asrama-001',
    deskripsi: 'Memenangkan lomba tahfidz tingkat MTs se-Depok, membawa nama asrama',
    poin: 50, tanggal: '2026-03-12', musyrifId: 'staf-013',
    createdAt: '2026-03-12T16:00:00Z',
  },
  {
    id: 'rwd-002', santriId: 'santri-akd-001', asramaId: 'asrama-001',
    deskripsi: 'Santri teladan bulan Maret — aktif bantu teman dan tertib jadwal harian',
    poin: 25, tanggal: '2026-03-23', musyrifId: 'staf-013',
    createdAt: '2026-03-23T10:00:00Z',
  },
  {
    id: 'rwd-003', santriId: 'santri-fin-002', asramaId: 'asrama-001',
    deskripsi: 'Juara kebersihan kamar mingguan selama 3 minggu berturut-turut',
    poin: 15, tanggal: '2026-03-21', musyrifId: 'staf-013',
    createdAt: '2026-03-21T09:00:00Z',
  },
]

// ─── D5 BOARDING — KEGIATAN ───────────────────────────────────────────────────

export const kegiatanAsrama: KegiatanAsrama[] = [
  {
    id: 'keg-001', asramaId: 'asrama-001',
    nama: 'Muhadharah Malam', deskripsi: 'Latihan pidato tiga bahasa setiap Kamis malam',
    tipe: 'RUTIN', tanggal: '2026-03-20', jamMulai: '20:00', jamSelesai: '21:30',
    tempatPelaksanaan: 'Aula Asrama Al-Amin', picId: 'staf-013',
    status: 'SELESAI', createdAt: '2026-03-10T08:00:00Z',
  },
  {
    id: 'keg-002', asramaId: 'asrama-001',
    nama: 'Razia Kamar Rutin', deskripsi: 'Pemeriksaan kebersihan kamar dan barang terlarang',
    tipe: 'RUTIN', tanggal: '2026-03-25', jamMulai: '14:00', jamSelesai: '16:00',
    tempatPelaksanaan: 'Seluruh kamar Asrama Al-Amin', picId: 'staf-013',
    status: 'DIJADWALKAN', createdAt: '2026-03-20T08:00:00Z',
  },
  {
    id: 'keg-003', asramaId: 'asrama-002',
    nama: 'Olahraga Pagi Bersama', deskripsi: 'Senam dan lari pagi bersama seluruh santri putri',
    tipe: 'WAJIB', tanggal: '2026-03-27', jamMulai: '05:30', jamSelesai: '06:30',
    tempatPelaksanaan: 'Lapangan Pesantren', picId: 'staf-014',
    status: 'DIJADWALKAN', createdAt: '2026-03-21T08:00:00Z',
  },
  {
    id: 'keg-004', asramaId: 'asrama-001',
    nama: 'Kajian Kitab Kuning', deskripsi: 'Kajian rutin kitab Ta\'lim Muta\'allim bersama Ustaz',
    tipe: 'WAJIB', tanggal: '2026-03-27', jamMulai: '19:00', jamSelesai: '20:00',
    tempatPelaksanaan: 'Musholla Asrama', picId: 'staf-015',
    status: 'DIJADWALKAN', createdAt: '2026-03-22T08:00:00Z',
  },
]

export const presensiKegiatan: PresensiKegiatan[] = [
  { id: 'prk-001', kegiatanId: 'keg-001', santriId: 'santri-001', status: 'HADIR', createdAt: '2026-03-20T20:10:00Z' },
  { id: 'prk-002', kegiatanId: 'keg-001', santriId: 'santri-akd-001', status: 'HADIR', createdAt: '2026-03-20T20:10:00Z' },
  { id: 'prk-003', kegiatanId: 'keg-001', santriId: 'santri-akd-002', status: 'HADIR', createdAt: '2026-03-20T20:15:00Z' },
  { id: 'prk-004', kegiatanId: 'keg-001', santriId: 'santri-fin-002', status: 'TIDAK_HADIR', createdAt: '2026-03-20T21:00:00Z' },
]

// ─── D5 BOARDING — KESEHATAN UKS ─────────────────────────────────────────────

export const kunjunganUKS: KunjunganUKS[] = [
  {
    id: 'uks-001', santriId: 'santri-akd-002', asramaId: 'asrama-001',
    tanggal: '2026-03-16', keluhan: 'Demam tinggi, nyeri kepala, mual',
    diagnosa: 'Demam berdarah ringan', penanganan: 'Paracetamol 500mg, istirahat, minum banyak',
    kategori: 'SEDANG', petugasId: 'staf-019',
    status: 'SUDAH_PULANG', createdAt: '2026-03-16T08:00:00Z', updatedAt: '2026-03-16T18:00:00Z',
  },
  {
    id: 'uks-002', santriId: 'santri-001', asramaId: 'asrama-001',
    tanggal: '2026-03-22', keluhan: 'Luka pada lutut setelah jatuh saat olahraga',
    diagnosa: 'Luka lecet dangkal', penanganan: 'Dibersihkan, diberikan betadine dan perban',
    kategori: 'RINGAN', petugasId: 'staf-019',
    status: 'SUDAH_PULANG', createdAt: '2026-03-22T15:30:00Z', updatedAt: '2026-03-22T15:45:00Z',
  },
  {
    id: 'uks-003', santriId: 'santri-fin-001', asramaId: 'asrama-002',
    tanggal: '2026-03-24', keluhan: 'Sakit perut, diare sejak subuh',
    diagnosa: 'Gastroenteritis', penanganan: 'Oralit, loperamide, diet BRAT',
    kategori: 'RINGAN', petugasId: 'staf-019',
    status: 'SEDANG_DITANGANI', createdAt: '2026-03-24T07:00:00Z', updatedAt: '2026-03-24T07:00:00Z',
  },
]

export const stokObat: StokObat[] = [
  { id: 'obat-001', namaObat: 'Paracetamol 500mg', satuan: 'tablet', stok: 120, stokMinimum: 50, kadaluarsa: '2027-06-30', updatedAt: '2026-03-01T08:00:00Z', updatedBy: 'staf-019' },
  { id: 'obat-002', namaObat: 'Antasida', satuan: 'tablet', stok: 80, stokMinimum: 30, kadaluarsa: '2027-03-31', updatedAt: '2026-03-01T08:00:00Z', updatedBy: 'staf-019' },
  { id: 'obat-003', namaObat: 'Betadine', satuan: 'botol', stok: 8, stokMinimum: 5, kadaluarsa: '2026-12-31', updatedAt: '2026-03-01T08:00:00Z', updatedBy: 'staf-019' },
  { id: 'obat-004', namaObat: 'Oralit', satuan: 'sachet', stok: 25, stokMinimum: 20, kadaluarsa: '2027-01-31', updatedAt: '2026-03-01T08:00:00Z', updatedBy: 'staf-019' },
  { id: 'obat-005', namaObat: 'Perban Gulung', satuan: 'roll', stok: 4, stokMinimum: 10, updatedAt: '2026-03-01T08:00:00Z', updatedBy: 'staf-019' },
]

export const dataKesehatanSantri: DataKesehatanSantri[] = [
  { id: 'dks-001', santriId: 'santri-001', golonganDarah: 'O', alergi: 'Tidak ada', riwayatPenyakit: 'Asma ringan sejak kecil', catatanKhusus: 'Perlu inhaler saat kambuh', updatedAt: '2025-07-15T08:00:00Z', updatedBy: 'staf-015' },
  { id: 'dks-002', santriId: 'santri-akd-002', golonganDarah: 'A', alergi: 'Seafood', riwayatPenyakit: 'Tidak ada penyakit kronis', updatedAt: '2025-07-16T08:00:00Z', updatedBy: 'staf-015' },
]

// ─── D5 BOARDING — PAKET KIRIMAN ─────────────────────────────────────────────

export const paketKiriman: PaketKiriman[] = [
  {
    id: 'pkt-001', santriId: 'santri-001', asramaId: 'asrama-001',
    pengirim: 'Orang Tua (Bapak Hasan)', deskripsi: 'Paket makanan — rendang & sambal, baju 2 stel',
    tanggalTiba: '2026-03-20', tanggalDiambil: '2026-03-21', diambilOleh: 'santri-001',
    status: 'SUDAH_DIAMBIL', petugasId: 'staf-016',
    createdAt: '2026-03-20T14:00:00Z', updatedAt: '2026-03-21T10:00:00Z',
  },
  {
    id: 'pkt-002', santriId: 'santri-akd-001', asramaId: 'asrama-001',
    pengirim: 'Nenek (Depok)', deskripsi: 'Makanan ringan dan buku pelajaran tambahan',
    tanggalTiba: '2026-03-22',
    status: 'MENUNGGU_PENGAMBILAN', petugasId: 'staf-016',
    createdAt: '2026-03-22T09:00:00Z', updatedAt: '2026-03-22T09:00:00Z',
  },
  {
    id: 'pkt-003', santriId: 'santri-fin-001', asramaId: 'asrama-002',
    pengirim: 'Kakak (Bandung)', deskripsi: 'Pakaian dan kebutuhan sehari-hari',
    tanggalTiba: '2026-03-23',
    status: 'MENUNGGU_PENGAMBILAN', petugasId: 'staf-016',
    createdAt: '2026-03-23T11:00:00Z', updatedAt: '2026-03-23T11:00:00Z',
  },
]

// ─── D5 BOARDING — CROSS DOMAIN ──────────────────────────────────────────────

export const sinkronisasiNilaiSikap: SinkronisasiNilaiSikap[] = [
  {
    id: 'sns-001', asramaId: 'asrama-001', santriId: 'santri-001',
    semester: 'Genap', tahunAjaran: '2025/2026',
    poinPelanggaran: 5, poinReward: 50, poinNet: 45,
    nilaiSikap: 95, predikat: 'A',
    catatan: 'Santri berprestasi, aktif kegiatan asrama',
    dikirimOleh: 'staf-013', status: 'DIKIRIM',
    createdAt: '2026-03-20T10:00:00Z', updatedAt: '2026-03-20T10:00:00Z',
  },
]

export const laporanDarurat: LaporanDarurat[] = [
  {
    id: 'ld-001', asramaId: 'asrama-001',
    judul: 'Kebocoran Atap Kamar 1A',
    deskripsi: 'Atap kamar 1A bocor saat hujan deras, air merembes ke kasur bagian dekat jendela',
    tingkat: 'WASPADA', status: 'DITANGANI',
    pelaporId: 'staf-013', penangananOleh: 'staf-015',
    catatanPenanganan: 'Tim teknis sudah dihubungi, akan diperbaiki akhir pekan',
    createdAt: '2026-03-18T18:00:00Z', updatedAt: '2026-03-19T08:00:00Z',
  },
  {
    id: 'ld-002', asramaId: 'asrama-001',
    judul: 'Santri Tidak Kembali Setelah Izin',
    deskripsi: 'santri-akd-002 belum kembali padahal izin hanya sampai Rabu',
    tingkat: 'KRITIS', status: 'OPEN',
    pelaporId: 'staf-013',
    createdAt: '2026-03-20T20:00:00Z', updatedAt: '2026-03-20T20:00:00Z',
  },
]

// ─── D5 BOARDING — BATCH 6 ────────────────────────────────────────────────────

export const tamuAsrama: TamuAsrama[] = [
  {
    id: 'tamu-001', asramaId: 'asrama-001', santriId: 'santri-001',
    namaTamu: 'Bapak Hasan Akbar', hubungan: 'Orang Tua', tujuan: 'Mengantar kebutuhan bulanan',
    tanggalKunjungan: '2026-03-15', jamMasuk: '09:00', jamKeluar: '10:30',
    status: 'SUDAH_SELESAI', petugasId: 'staf-016',
    createdAt: '2026-03-15T09:00:00Z', updatedAt: '2026-03-15T10:30:00Z',
  },
  {
    id: 'tamu-002', asramaId: 'asrama-001', santriId: 'santri-akd-001',
    namaTamu: 'Ibu Siti Rahayu', hubungan: 'Orang Tua', tujuan: 'Membesuk santri sakit',
    tanggalKunjungan: '2026-03-20', jamMasuk: '10:00', jamKeluar: '11:00',
    status: 'SUDAH_SELESAI', petugasId: 'staf-016',
    createdAt: '2026-03-20T10:00:00Z', updatedAt: '2026-03-20T11:00:00Z',
  },
  {
    id: 'tamu-003', asramaId: 'asrama-001', santriId: 'santri-fin-001',
    namaTamu: 'Kak Rizky Hendra', hubungan: 'Kakak Kandung', tujuan: 'Kunjungan keluarga',
    tanggalKunjungan: '2026-03-25', jamMasuk: '13:00',
    status: 'DALAM_KUNJUNGAN', petugasId: 'staf-016',
    createdAt: '2026-03-25T13:00:00Z', updatedAt: '2026-03-25T13:00:00Z',
  },
]

export const migrasiTahunAjaran: MigrasiTahunAjaran[] = [
  {
    id: 'mig-001',
    dariTahunAjaranId: 'ta-2024-2025',
    keTahunAjaranId: 'ta-2025-2026',
    opsi: 'COPY', jumlahSantriMigrasi: 25,
    status: 'SELESAI',
    createdBy: 'staf-015',
    createdAt: '2025-07-10T00:00:00Z',
    selesaiAt: '2025-07-10T00:05:32Z',
  },
]

export const konfigurasiBoarding: KonfigurasiBoarding[] = [
  {
    id: 'kfg-boarding-001',
    thresholdTeguran: 10,
    thresholdPanggilOrtu: 30,
    thresholdSkorsing: 50,
    maxIzinPerBulan: 2,
    maxDurasiIzin: 3,
    alergiUmum: ['Seafood', 'Kacang', 'Susu', 'Debu', 'Serbuk Sari'],
    updatedAt: '2025-07-01T00:00:00Z',
    updatedBy: 'staf-015',
  },
]

// Single named export — import { db } from '@shared/index'

// ─── D6 HR/SDM ────────────────────────────────────────────────────────────────

export const karyawan: Karyawan[] = [
  {
    id: 'kar-001', nip: '197905152010011001', nama: 'Ustaz Hendra Gunawan',
    tempatLahir: 'Bandung', tanggalLahir: '1979-05-15', jenisKelamin: 'L',
    alamat: 'Jl. Pesantren No. 12, Kota Tangerang Selatan',
    nomorTelpon: '081234567001', email: 'hendra.gunawan@madinatunnajah.ac.id',
    jabatan: 'Guru Matematika', departemen: 'Akademik', unitKerja: 'MTs',
    statusKontrak: 'TETAP', statusKaryawan: 'AKTIF', golongan: 'III',
    tanggalMasuk: '2010-01-15', gajiPokok: 4500000, stafId: 'staf-010',
    createdAt: '2010-01-15T00:00:00Z', updatedAt: '2025-07-01T00:00:00Z',
  },
  {
    id: 'kar-002', nip: '198203202013011001', nama: 'Budi Santoso',
    tempatLahir: 'Surabaya', tanggalLahir: '1982-03-20', jenisKelamin: 'L',
    alamat: 'Jl. Mawar No. 5, Serpong, Tangerang Selatan',
    nomorTelpon: '081234567002', email: 'bendahara@madinatunnajah.ac.id',
    jabatan: 'Bendahara', departemen: 'Keuangan', unitKerja: 'Pusat',
    statusKontrak: 'TETAP', statusKaryawan: 'AKTIF', golongan: 'III',
    tanggalMasuk: '2013-01-20', gajiPokok: 5500000, stafId: 'staf-003',
    createdAt: '2013-01-20T00:00:00Z', updatedAt: '2025-07-01T00:00:00Z',
  },
  {
    id: 'kar-003', nip: '197612012009011002', nama: 'Ustaz Zainul Abidin',
    tempatLahir: 'Kediri', tanggalLahir: '1976-12-01', jenisKelamin: 'L',
    alamat: 'Asrama Putra Blok B, Pesantren Madinatunnajah',
    nomorTelpon: '081234567003', email: 'kepala.asrama@madinatunnajah.ac.id',
    jabatan: 'Kepala Asrama', departemen: 'Boarding', unitKerja: 'Asrama Putra',
    statusKontrak: 'TETAP', statusKaryawan: 'AKTIF', golongan: 'III',
    tanggalMasuk: '2009-01-01', gajiPokok: 5000000, stafId: 'staf-015',
    createdAt: '2009-01-01T00:00:00Z', updatedAt: '2025-07-01T00:00:00Z',
  },
  {
    id: 'kar-004', nip: '199001152018012001', nama: 'Bu Dina Pertiwi',
    tempatLahir: 'Jakarta', tanggalLahir: '1990-01-15', jenisKelamin: 'P',
    alamat: 'Jl. Anggrek No. 8, Ciputat, Tangerang Selatan',
    nomorTelpon: '081234567004', email: 'hr@madinatunnajah.ac.id',
    jabatan: 'Staff HR & SDM', departemen: 'SDM', unitKerja: 'Pusat',
    statusKontrak: 'KONTRAK', statusKaryawan: 'AKTIF', golongan: 'II',
    tanggalMasuk: '2018-01-15', gajiPokok: 4000000, stafId: 'staf-020',
    createdAt: '2018-01-15T00:00:00Z', updatedAt: '2025-07-01T00:00:00Z',
  },
  {
    id: 'kar-005', nip: '198511202016011001', nama: 'Pak Slamet Riyadi',
    tempatLahir: 'Solo', tanggalLahir: '1985-11-20', jenisKelamin: 'L',
    alamat: 'Jl. Bougenvil No. 3, Pamulang, Tangerang Selatan',
    nomorTelpon: '081234567005', email: 'satpam@madinatunnajah.ac.id',
    jabatan: 'Satpam', departemen: 'Keamanan', unitKerja: 'Pusat',
    statusKontrak: 'HONORER', statusKaryawan: 'AKTIF', golongan: 'I',
    tanggalMasuk: '2016-01-20', gajiPokok: 3000000, stafId: 'staf-016',
    createdAt: '2016-01-20T00:00:00Z', updatedAt: '2025-07-01T00:00:00Z',
  },
]

export const riwayatJabatan: RiwayatJabatan[] = [
  {
    id: 'rjb-001', karyawanId: 'kar-001', jabatan: 'Guru Matematika',
    departemen: 'Akademik', unitKerja: 'MTs', tanggalMulai: '2010-01-15',
    keterangan: 'Penempatan awal sebagai guru tetap',
  },
  {
    id: 'rjb-002', karyawanId: 'kar-003', jabatan: 'Musyrif',
    departemen: 'Boarding', unitKerja: 'Asrama Putra',
    tanggalMulai: '2009-01-01', tanggalSelesai: '2015-12-31',
    keterangan: 'Jabatan awal sebelum naik menjadi Kepala Asrama',
  },
  {
    id: 'rjb-003', karyawanId: 'kar-003', jabatan: 'Kepala Asrama',
    departemen: 'Boarding', unitKerja: 'Asrama Putra',
    tanggalMulai: '2016-01-01',
    keterangan: 'Promosi dari Musyrif',
  },
]

export const dokumenKaryawan: DokumenKaryawan[] = [
  {
    id: 'dok-kar-001', karyawanId: 'kar-001', jenisDokumen: 'KTP',
    namaFile: 'KTP_Hendra_Gunawan.pdf', status: 'TERVERIFIKASI',
    uploadedAt: '2010-01-15T00:00:00Z', verifiedAt: '2010-01-20T00:00:00Z',
  },
  {
    id: 'dok-kar-002', karyawanId: 'kar-001', jenisDokumen: 'IJAZAH',
    namaFile: 'Ijazah_S1_Hendra.pdf', status: 'TERVERIFIKASI',
    uploadedAt: '2010-01-15T00:00:00Z', verifiedAt: '2010-01-20T00:00:00Z',
  },
  {
    id: 'dok-kar-003', karyawanId: 'kar-004', jenisDokumen: 'SK_KONTRAK',
    namaFile: 'SK_Kontrak_Dina_2025.pdf', status: 'MENUNGGU',
    catatan: 'Menunggu verifikasi HRD',
    uploadedAt: '2025-03-01T00:00:00Z',
  },
]

export const pelatihanKaryawan: PelatihanKaryawan[] = [
  {
    id: 'plt-001', karyawanId: 'kar-001', namaPelatihan: 'Workshop Kurikulum Merdeka',
    penyelenggara: 'Kemdikbud Ristek', tanggal: '2024-08-15', durasi: 3,
    sertifikat: 'SERT-KM-2024-001',
    keterangan: 'Pelatihan implementasi Kurikulum Merdeka untuk guru SMP',
  },
  {
    id: 'plt-002', karyawanId: 'kar-003', namaPelatihan: 'Pelatihan Manajemen Asrama Pesantren',
    penyelenggara: 'Kementerian Agama RI', tanggal: '2023-11-20', durasi: 5,
    sertifikat: 'SERT-MA-2023-015',
    keterangan: 'Pelatihan pengelolaan asrama dan pembinaan santri',
  },
]

export const akunKaryawan: AkunKaryawan[] = [
  { id: 'akun-kar-001', karyawanId: 'kar-001', email: 'hendra.gunawan@madinatunnajah.ac.id', isAktif: true },
  { id: 'akun-kar-002', karyawanId: 'kar-003', email: 'kepala.asrama@madinatunnajah.ac.id', isAktif: true },
  { id: 'akun-kar-003', karyawanId: 'kar-004', email: 'hr@madinatunnajah.ac.id', isAktif: true },
  { id: 'akun-kar-004', karyawanId: 'kar-005', email: 'satpam@madinatunnajah.ac.id', isAktif: true },
]

// ─── D6 HR/SDM — BATCH 2 ──────────────────────────────────────────────────────

// ─── D6 HR/SDM — BATCH 3: PAYROLL ────────────────────────────────────────────

export const komponenGaji: KomponenGaji[] = [
  { id: 'komp-001', nama: 'Tunjangan Jabatan', tipe: 'TUNJANGAN', isAktif: true, deskripsi: 'Tunjangan berdasarkan jabatan' },
  { id: 'komp-002', nama: 'Tunjangan Transport', tipe: 'TUNJANGAN', isAktif: true, deskripsi: 'Biaya transportasi harian' },
  { id: 'komp-003', nama: 'Tunjangan Makan', tipe: 'TUNJANGAN', isAktif: true, deskripsi: 'Tunjangan makan siang' },
  { id: 'komp-004', nama: 'Potongan BPJS Kesehatan', tipe: 'POTONGAN', isAktif: true, deskripsi: '1% dari gaji pokok' },
  { id: 'komp-005', nama: 'Potongan BPJS Ketenagakerjaan', tipe: 'POTONGAN', isAktif: true, deskripsi: '2% dari gaji pokok' },
  { id: 'komp-006', nama: 'Potongan Keterlambatan', tipe: 'POTONGAN', isAktif: true, deskripsi: 'Potongan per kejadian terlambat' },
]

export const gajiPokokGolongan: GajiPokokGolongan[] = [
  { id: 'gpg-001', golongan: 'I',   nominalMinimum: 2500000, nominalMaksimum: 3500000 },
  { id: 'gpg-002', golongan: 'II',  nominalMinimum: 3500000, nominalMaksimum: 5000000 },
  { id: 'gpg-003', golongan: 'III', nominalMinimum: 5000000, nominalMaksimum: 7500000 },
  { id: 'gpg-004', golongan: 'IV',  nominalMinimum: 7500000, nominalMaksimum: 12000000 },
]

export const komponenGajiKaryawan: KomponenGajiKaryawan[] = [
  { id: 'kgk-001', karyawanId: 'kar-001', komponenGajiId: 'komp-001', nominal: 500000, keterangan: 'Tunjangan jabatan guru' },
  { id: 'kgk-002', karyawanId: 'kar-001', komponenGajiId: 'komp-002', nominal: 300000 },
  { id: 'kgk-003', karyawanId: 'kar-001', komponenGajiId: 'komp-004', nominal: 45000, keterangan: '1% gaji pokok' },
  { id: 'kgk-004', karyawanId: 'kar-002', komponenGajiId: 'komp-001', nominal: 700000 },
  { id: 'kgk-005', karyawanId: 'kar-002', komponenGajiId: 'komp-005', nominal: 110000 },
]

export const payrollPeriode: PayrollPeriode[] = [
  {
    id: 'prl-001', bulan: 2, tahun: 2026, status: 'DIBAYAR',
    totalGaji: 23250000, jumlahKaryawan: 5,
    dibayarOleh: 'staf-003', dibayarAt: '2026-02-28T10:00:00Z',
    createdAt: '2026-02-25T00:00:00Z',
  },
  {
    id: 'prl-002', bulan: 3, tahun: 2026, status: 'DRAFT',
    totalGaji: 23250000, jumlahKaryawan: 5,
    createdAt: '2026-03-20T00:00:00Z',
  },
]

export const slipGaji: SlipGaji[] = [
  {
    id: 'slip-001', payrollPeriodeId: 'prl-001', karyawanId: 'kar-001',
    gajiPokok: 4500000, totalTunjangan: 800000, totalPotongan: 45000, gajiBersih: 5255000,
    komponen: [
      { komponenGajiId: 'komp-001', nominal: 500000, tipe: 'TUNJANGAN' },
      { komponenGajiId: 'komp-002', nominal: 300000, tipe: 'TUNJANGAN' },
      { komponenGajiId: 'komp-004', nominal: 45000, tipe: 'POTONGAN' },
    ],
    status: 'FINAL', createdAt: '2026-02-28T10:00:00Z',
  },
  {
    id: 'slip-002', payrollPeriodeId: 'prl-001', karyawanId: 'kar-002',
    gajiPokok: 5500000, totalTunjangan: 700000, totalPotongan: 110000, gajiBersih: 6090000,
    komponen: [
      { komponenGajiId: 'komp-001', nominal: 700000, tipe: 'TUNJANGAN' },
      { komponenGajiId: 'komp-005', nominal: 110000, tipe: 'POTONGAN' },
    ],
    status: 'FINAL', createdAt: '2026-02-28T10:00:00Z',
  },
]

export const absensiKaryawan: AbsensiKaryawan[] = [
  { id: 'abs-kar-001', karyawanId: 'kar-001', tanggal: '2026-03-24', jamMasuk: '07:10', jamKeluar: '15:30', status: 'HADIR', dicatatOleh: 'staf-020', createdAt: '2026-03-24T07:10:00Z' },
  { id: 'abs-kar-002', karyawanId: 'kar-001', tanggal: '2026-03-25', jamMasuk: '07:45', jamKeluar: '15:30', status: 'TERLAMBAT', keterangan: 'Terlambat 45 menit', dicatatOleh: 'staf-020', createdAt: '2026-03-25T07:45:00Z' },
  { id: 'abs-kar-003', karyawanId: 'kar-002', tanggal: '2026-03-24', jamMasuk: '07:05', jamKeluar: '15:30', status: 'HADIR', dicatatOleh: 'staf-020', createdAt: '2026-03-24T07:05:00Z' },
  { id: 'abs-kar-004', karyawanId: 'kar-003', tanggal: '2026-03-24', jamMasuk: '07:00', jamKeluar: '15:30', status: 'HADIR', dicatatOleh: 'staf-020', createdAt: '2026-03-24T07:00:00Z' },
  { id: 'abs-kar-005', karyawanId: 'kar-004', tanggal: '2026-03-24', status: 'IZIN', keterangan: 'Izin urusan keluarga', dicatatOleh: 'staf-020', createdAt: '2026-03-24T06:00:00Z' },
  { id: 'abs-kar-006', karyawanId: 'kar-005', tanggal: '2026-03-24', jamMasuk: '06:45', jamKeluar: '15:00', status: 'HADIR', dicatatOleh: 'staf-020', createdAt: '2026-03-24T06:45:00Z' },
]

export const pengajuanIzinKaryawan: PengajuanIzinKaryawan[] = [
  {
    id: 'izin-kar-001', karyawanId: 'kar-004', tanggal: '2026-03-24',
    alasan: 'Urusan keluarga mendesak', status: 'DISETUJUI',
    disetujuiOleh: 'staf-020', catatanApproval: 'Disetujui',
    createdAt: '2026-03-23T20:00:00Z', updatedAt: '2026-03-23T21:00:00Z',
  },
  {
    id: 'izin-kar-002', karyawanId: 'kar-001', tanggal: '2026-03-27',
    alasan: 'Keperluan akademis — workshop di kampus', status: 'MENUNGGU',
    createdAt: '2026-03-25T08:00:00Z', updatedAt: '2026-03-25T08:00:00Z',
  },
  {
    id: 'izin-kar-003', karyawanId: 'kar-002', tanggal: '2026-03-26',
    alasan: 'Kontrol kesehatan rutin', status: 'MENUNGGU',
    createdAt: '2026-03-25T09:00:00Z', updatedAt: '2026-03-25T09:00:00Z',
  },
]

export const jenisCuti: JenisCuti[] = [
  { id: 'cuti-jenis-001', nama: 'Cuti Tahunan', deskripsi: 'Cuti rutin 12 hari per tahun', maxHariPerTahun: 12, isAktif: true },
  { id: 'cuti-jenis-002', nama: 'Cuti Sakit', deskripsi: 'Cuti karena sakit dengan surat dokter', maxHariPerTahun: 30, isAktif: true },
  { id: 'cuti-jenis-003', nama: 'Cuti Melahirkan', deskripsi: 'Cuti melahirkan 90 hari untuk karyawan perempuan', maxHariPerTahun: 90, isAktif: true },
]

export const saldoCuti: SaldoCuti[] = [
  { id: 'saldo-cuti-001', karyawanId: 'kar-001', jenisCutiId: 'cuti-jenis-001', tahun: 2026, sisaSaldo: 10, terpakai: 2, total: 12 },
  { id: 'saldo-cuti-002', karyawanId: 'kar-002', jenisCutiId: 'cuti-jenis-001', tahun: 2026, sisaSaldo: 12, terpakai: 0, total: 12 },
  { id: 'saldo-cuti-003', karyawanId: 'kar-003', jenisCutiId: 'cuti-jenis-001', tahun: 2026, sisaSaldo: 9, terpakai: 3, total: 12 },
  { id: 'saldo-cuti-004', karyawanId: 'kar-004', jenisCutiId: 'cuti-jenis-001', tahun: 2026, sisaSaldo: 11, terpakai: 1, total: 12 },
]

export const pengajuanCuti: PengajuanCuti[] = [
  {
    id: 'cuti-001', karyawanId: 'kar-001', jenisCutiId: 'cuti-jenis-001',
    tanggalMulai: '2026-02-10', tanggalSelesai: '2026-02-11', jumlahHari: 2,
    alasan: 'Keperluan keluarga di kampung', status: 'DISETUJUI',
    disetujuiOleh: 'staf-020',
    createdAt: '2026-02-05T00:00:00Z', updatedAt: '2026-02-06T00:00:00Z',
  },
  {
    id: 'cuti-002', karyawanId: 'kar-003', jenisCutiId: 'cuti-jenis-001',
    tanggalMulai: '2026-03-15', tanggalSelesai: '2026-03-17', jumlahHari: 3,
    alasan: 'Pernikahan saudara kandung', status: 'DISETUJUI',
    disetujuiOleh: 'staf-020',
    createdAt: '2026-03-10T00:00:00Z', updatedAt: '2026-03-11T00:00:00Z',
  },
  {
    id: 'cuti-003', karyawanId: 'kar-004', jenisCutiId: 'cuti-jenis-001',
    tanggalMulai: '2026-04-01', tanggalSelesai: '2026-04-01', jumlahHari: 1,
    alasan: 'Wisuda adik', status: 'MENUNGGU',
    createdAt: '2026-03-25T00:00:00Z', updatedAt: '2026-03-25T00:00:00Z',
  },
]

// ─── D6 HR/SDM Batch 4 — Resign ───────────────────────────────────────────────

export const pengajuanResign: PengajuanResign[] = [
  {
    id: 'resign-001', karyawanId: 'kar-005',
    tanggalPengajuan: '2026-03-10', tanggalEfektif: '2026-04-10',
    alasan: 'Mendapat tawaran kerja yang lebih baik di instansi lain',
    status: 'DISETUJUI',
    diprosesOleh: 'staf-020',
    catatanHR: 'Karyawan berprestasi, sayang harus ditinggalkan. Proses offboarding berjalan baik.',
    createdAt: '2026-03-10T09:00:00Z', updatedAt: '2026-03-15T10:00:00Z',
  },
  {
    id: 'resign-002', karyawanId: 'kar-004',
    tanggalPengajuan: '2026-03-20', tanggalEfektif: '2026-04-20',
    alasan: 'Ikut suami pindah ke luar kota',
    status: 'DIPROSES',
    createdAt: '2026-03-20T10:00:00Z', updatedAt: '2026-03-20T10:00:00Z',
  },
]

// ─── MANAJEMEN ASET ──────────────────────────────────────────────────────────

export const kategoriAset: KategoriAset[] = [
  {
    id: 'kat-001', nama: 'Furniture', kodeKategori: 'FRN',
    masaManfaatDefault: 8, metodePenyusutan: 'GARIS_LURUS', isAktif: true,
    createdBy: 'staf-001', createdAt: '2025-07-01T00:00:00Z', updatedAt: '2025-07-01T00:00:00Z',
  },
  {
    id: 'kat-002', nama: 'Peralatan Elektronik', kodeKategori: 'ELK',
    masaManfaatDefault: 5, metodePenyusutan: 'GARIS_LURUS', isAktif: true,
    createdBy: 'staf-001', createdAt: '2025-07-01T00:00:00Z', updatedAt: '2025-07-01T00:00:00Z',
  },
  {
    id: 'kat-003', nama: 'Kendaraan', kodeKategori: 'KND',
    masaManfaatDefault: 10, metodePenyusutan: 'SALDO_MENURUN', isAktif: true,
    createdBy: 'staf-001', createdAt: '2025-07-01T00:00:00Z', updatedAt: '2025-07-01T00:00:00Z',
  },
  {
    id: 'kat-004', nama: 'Peralatan Dapur', kodeKategori: 'DPR',
    masaManfaatDefault: 5, metodePenyusutan: 'GARIS_LURUS', isAktif: true,
    createdBy: 'staf-001', createdAt: '2025-07-01T00:00:00Z', updatedAt: '2025-07-01T00:00:00Z',
  },
  {
    id: 'kat-005', nama: 'Bangunan', kodeKategori: 'BGN',
    masaManfaatDefault: 30, metodePenyusutan: 'GARIS_LURUS', isAktif: true,
    createdBy: 'staf-001', createdAt: '2025-07-01T00:00:00Z', updatedAt: '2025-07-01T00:00:00Z',
  },
]

export const aset: Aset[] = [
  {
    id: 'aset-001', namaAset: 'Meja Belajar Kelas 7A', kodeAset: 'FRN-001',
    kategoriId: 'kat-001', status: 'AKTIF', sumberPerolehan: 'PEMBELIAN',
    tanggalPerolehan: '2023-07-01', nilaiPerolehan: 2400000, masaManfaat: 8, nilaiSisa: 0,
    lokasi: 'Gedung A - Kelas 7A', penanggungJawab: 'Staf TU',
    createdBy: 'staf-001', createdAt: '2023-07-01T00:00:00Z', updatedAt: '2023-07-01T00:00:00Z',
  },
  {
    id: 'aset-002', namaAset: 'Laptop HP ProBook', kodeAset: 'ELK-001',
    kategoriId: 'kat-002', status: 'AKTIF', sumberPerolehan: 'PEMBELIAN',
    tanggalPerolehan: '2024-01-15', nilaiPerolehan: 8500000, masaManfaat: 5, nilaiSisa: 500000,
    lokasi: 'Kantor TU', penanggungJawab: 'Admin TU', nomorSeri: 'HP-PRO-2024-001',
    createdBy: 'staf-001', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z',
  },
  {
    id: 'aset-003', namaAset: 'Mobil Operasional Toyota Avanza', kodeAset: 'KND-001',
    kategoriId: 'kat-003', status: 'AKTIF', sumberPerolehan: 'PEMBELIAN',
    tanggalPerolehan: '2022-03-10', nilaiPerolehan: 185000000, masaManfaat: 10, nilaiSisa: 10000000,
    lokasi: 'Garasi Pesantren', penanggungJawab: 'Kepala TU', nomorSeri: 'B-1234-ZX',
    createdBy: 'staf-001', createdAt: '2022-03-10T00:00:00Z', updatedAt: '2022-03-10T00:00:00Z',
  },
  {
    id: 'aset-004', namaAset: 'Kompor Gas Industrial', kodeAset: 'DPR-001',
    kategoriId: 'kat-004', status: 'DALAM_PERBAIKAN', sumberPerolehan: 'PEMBELIAN',
    tanggalPerolehan: '2021-08-20', nilaiPerolehan: 3500000, masaManfaat: 5, nilaiSisa: 0,
    lokasi: 'Dapur Utama', penanggungJawab: 'Kepala Unit Usaha',
    createdBy: 'staf-001', createdAt: '2021-08-20T00:00:00Z', updatedAt: '2026-03-15T00:00:00Z',
  },
  {
    id: 'aset-005', namaAset: 'Proyektor Epson EB-X51', kodeAset: 'ELK-002',
    kategoriId: 'kat-002', status: 'AKTIF', sumberPerolehan: 'HIBAH',
    tanggalPerolehan: '2023-09-01', nilaiPerolehan: 4200000, masaManfaat: 5, nilaiSisa: 200000,
    lokasi: 'Aula Utama', penanggungJawab: 'Staf TU', nomorSeri: 'EPSON-EBX51-0923',
    createdBy: 'staf-001', createdAt: '2023-09-01T00:00:00Z', updatedAt: '2023-09-01T00:00:00Z',
  },
  {
    id: 'aset-006', namaAset: 'Lemari Arsip Besi', kodeAset: 'FRN-002',
    kategoriId: 'kat-001', status: 'AKTIF', sumberPerolehan: 'PEMBELIAN',
    tanggalPerolehan: '2020-01-10', nilaiPerolehan: 1800000, masaManfaat: 8, nilaiSisa: 0,
    lokasi: 'Kantor Akademik', penanggungJawab: 'Admin Akademik',
    createdBy: 'staf-001', createdAt: '2020-01-10T00:00:00Z', updatedAt: '2020-01-10T00:00:00Z',
  },
  {
    id: 'aset-007', namaAset: 'Kulkas 2 Pintu Sharp', kodeAset: 'ELK-003',
    kategoriId: 'kat-002', status: 'TIDAK_LAYAK', sumberPerolehan: 'PEMBELIAN',
    tanggalPerolehan: '2018-05-01', nilaiPerolehan: 3200000, masaManfaat: 5, nilaiSisa: 0,
    lokasi: 'Dapur Asrama', penanggungJawab: 'Kepala Asrama', nomorSeri: 'SHP-2D-2018-003',
    createdBy: 'staf-001', createdAt: '2018-05-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z',
  },
  {
    id: 'aset-008', namaAset: 'Meja Kantor Kayu Jati', kodeAset: 'FRN-003',
    kategoriId: 'kat-001', status: 'AKTIF', sumberPerolehan: 'WAKAF',
    tanggalPerolehan: '2024-02-14', nilaiPerolehan: 5000000, masaManfaat: 8, nilaiSisa: 0,
    lokasi: 'Ruang Kepala', penanggungJawab: 'Kepala Sekolah',
    createdBy: 'staf-001', createdAt: '2024-02-14T00:00:00Z', updatedAt: '2024-02-14T00:00:00Z',
  },
]

export const mutasiAset: MutasiAset[] = [
  {
    id: 'mut-001', asetId: 'aset-002',
    lokasiLama: 'Ruang Guru', lokasiBaru: 'Kantor TU',
    penanggungJawabLama: 'Wali Kelas', penanggungJawabBaru: 'Admin TU',
    alasan: 'Pemindahan untuk keperluan administrasi TU',
    tanggalMutasi: '2024-06-01',
    createdBy: 'staf-001', createdAt: '2024-06-01T00:00:00Z',
  },
  {
    id: 'mut-002', asetId: 'aset-002',
    lokasiLama: 'Kantor Kepala', lokasiBaru: 'Ruang Guru',
    penanggungJawabLama: 'Kepala Sekolah', penanggungJawabBaru: 'Wali Kelas',
    alasan: 'Rotasi penggunaan laptop antar unit',
    tanggalMutasi: '2024-03-10',
    createdBy: 'staf-001', createdAt: '2024-03-10T00:00:00Z',
  },
]

// ─── MANAJEMEN ASET — WORK ORDER ─────────────────────────────────────────────

export const workOrderAset: WorkOrderAset[] = [
  {
    id: 'wo-001', asetId: 'aset-004', tipe: 'KOREKTIF',
    prioritas: 'TINGGI', status: 'DALAM_PERBAIKAN',
    judulKerusakan: 'Kompor gas bocor',
    deskripsiKerusakan: 'Selang gas bocor, bau gas tercium dari dapur',
    teknisiId: 'staf-013', tanggalMulai: '2026-03-15T08:00:00Z',
    createdBy: 'staf-001', createdAt: '2026-03-15T07:00:00Z', updatedAt: '2026-03-15T08:00:00Z',
  },
  {
    id: 'wo-002', asetId: 'aset-007', tipe: 'KOREKTIF',
    prioritas: 'SEDANG', status: 'DIVERIFIKASI',
    judulKerusakan: 'Kulkas tidak dingin',
    deskripsiKerusakan: 'Kompresor mati, kulkas rusak total',
    teknisiId: 'staf-013',
    tanggalMulai: '2026-03-01T08:00:00Z', tanggalSelesai: '2026-03-05T16:00:00Z',
    catatanTeknisi: 'Kompresor tidak bisa diperbaiki, perlu penggantian unit baru',
    biayaPerbaikan: 500000,
    createdBy: 'staf-001', createdAt: '2026-03-01T07:00:00Z', updatedAt: '2026-03-06T10:00:00Z',
  },
  {
    id: 'wo-003', asetId: 'aset-002', tipe: 'PREVENTIF',
    prioritas: 'RENDAH', status: 'DIAJUKAN',
    judulKerusakan: 'Servis rutin laptop',
    deskripsiKerusakan: 'Servis tahunan sesuai jadwal pemeliharaan rutin',
    createdBy: 'staf-003', createdAt: '2026-03-20T09:00:00Z', updatedAt: '2026-03-20T09:00:00Z',
  },
  {
    id: 'wo-004', asetId: 'aset-001', tipe: 'KOREKTIF',
    prioritas: 'RENDAH', status: 'SELESAI',
    judulKerusakan: 'Kaki meja patah',
    deskripsiKerusakan: 'Kaki meja kanan depan patah, meja tidak stabil',
    refLaporanBoardingId: 'lkb-001',
    teknisiId: 'staf-013',
    tanggalMulai: '2026-03-10T08:00:00Z', tanggalSelesai: '2026-03-11T12:00:00Z',
    catatanTeknisi: 'Kaki meja diganti dengan besi baru, meja sudah stabil kembali',
    biayaPerbaikan: 150000,
    createdBy: 'staf-001', createdAt: '2026-03-10T07:00:00Z', updatedAt: '2026-03-11T12:00:00Z',
  },
]

export const laporanKerusakanBoarding: LaporanKerusakanBoarding[] = [
  {
    id: 'lkb-001', asramaId: 'asrama-001', kamarId: 'kamar-001',
    namaBarang: 'Meja Belajar', deskripsi: 'Kaki meja kanan depan patah, meja tidak stabil dan berbahaya',
    lokasi: 'Kamar 1A - Gedung A Kelas 7A', status: 'SELESAI',
    asetId: 'aset-001', pelaporId: 'staf-013',
    createdAt: '2026-03-09T20:00:00Z', updatedAt: '2026-03-11T12:00:00Z',
  },
  {
    id: 'lkb-002', asramaId: 'asrama-001', kamarId: 'kamar-002',
    namaBarang: 'Kipas Angin', deskripsi: 'Kipas angin kamar 2B mati total, tidak bisa menyala',
    lokasi: 'Kamar 2B - Asrama Putra Al-Amin', status: 'MENUNGGU',
    pelaporId: 'staf-013',
    createdAt: '2026-03-22T19:00:00Z', updatedAt: '2026-03-22T19:00:00Z',
  },
  {
    id: 'lkb-003', asramaId: 'asrama-002', kamarId: undefined,
    namaBarang: 'Kran Air', deskripsi: 'Kran air kamar mandi asrama putri bocor terus menerus',
    lokasi: 'Kamar Mandi Asrama Putri', status: 'MENUNGGU',
    pelaporId: 'staf-014',
    createdAt: '2026-03-24T08:00:00Z', updatedAt: '2026-03-24T08:00:00Z',
  },
]

// ─── MANAJEMEN ASET — BOOKING FASILITAS ──────────────────────────────────────

export const bookingFasilitas: BookingFasilitas[] = [
  {
    id: 'book-001', asetId: 'aset-005', pemohonId: 'staf-004',
    keperluan: 'Rapat koordinasi bulanan', jumlahPeserta: 30,
    tanggal: '2026-03-25', jamMulai: '08:00', jamSelesai: '10:00',
    status: 'DISETUJUI',
    createdBy: 'staf-004', createdAt: '2026-03-20T10:00:00Z', updatedAt: '2026-03-21T09:00:00Z',
  },
  {
    id: 'book-002', asetId: 'aset-005', pemohonId: 'staf-007',
    keperluan: 'Seminar kesiswaan', jumlahPeserta: 100,
    tanggal: '2026-03-25', jamMulai: '13:00', jamSelesai: '16:00',
    status: 'MENUNGGU',
    createdBy: 'staf-007', createdAt: '2026-03-21T08:00:00Z', updatedAt: '2026-03-21T08:00:00Z',
  },
  {
    id: 'book-003', asetId: 'aset-005', pemohonId: 'staf-003',
    keperluan: 'Ujian Akademik', jumlahPeserta: 50,
    tanggal: '2026-03-20', jamMulai: '09:00', jamSelesai: '12:00',
    status: 'SELESAI',
    createdBy: 'staf-003', createdAt: '2026-03-15T10:00:00Z', updatedAt: '2026-03-20T12:00:00Z',
  },
  {
    id: 'book-004', asetId: 'aset-005', pemohonId: 'staf-009',
    keperluan: 'Pelatihan guru', jumlahPeserta: 20,
    tanggal: '2026-03-25', jamMulai: '09:00', jamSelesai: '11:00',
    status: 'DITOLAK', alasanTolak: 'Bentrok dengan booking lain di jam yang sama',
    createdBy: 'staf-009', createdAt: '2026-03-22T14:00:00Z', updatedAt: '2026-03-22T15:00:00Z',
  },
]

// ─── MANAJEMEN ASET — PENYUSUTAN ─────────────────────────────────────────────

export const penyusutanAset: PenyusutanAset[] = [
  {
    id: 'pys-001', asetId: 'aset-002', periode: '2026-01',
    nilaiPenyusutan: 141667, akumulasiPenyusutan: 141667,
    nilaiBuku: 8358333, status: 'DIPOSTING',
    createdAt: '2026-01-31T00:00:00Z',
  },
  {
    id: 'pys-002', asetId: 'aset-002', periode: '2026-02',
    nilaiPenyusutan: 141667, akumulasiPenyusutan: 283334,
    nilaiBuku: 8216666, status: 'DIPOSTING',
    createdAt: '2026-02-28T00:00:00Z',
  },
  {
    id: 'pys-003', asetId: 'aset-003', periode: '2026-01',
    nilaiPenyusutan: 1541667, akumulasiPenyusutan: 1541667,
    nilaiBuku: 183458333, status: 'DIPOSTING',
    createdAt: '2026-01-31T00:00:00Z',
  },
]

// ─── KDS — STASIUN DAPUR ─────────────────────────────────────────────────────

export const stasiunDapur: StasiunDapur[] = [
  {
    id: 'stasiun-001', outletId: 'outlet-001', nama: 'Dapur Utama Kantin',
    kodeStasiun: 'STN-001', tipeStasiun: 'PRODUKSI', isAktif: true, status: 'AKTIF',
    createdAt: '2026-04-01T08:00:00Z', updatedAt: '2026-04-01T08:00:00Z',
  },
  {
    id: 'stasiun-002', outletId: 'outlet-001', nama: 'Stasiun Packing',
    kodeStasiun: 'STN-002', tipeStasiun: 'PACKING', isAktif: true, status: 'AKTIF',
    createdAt: '2026-04-01T08:00:00Z', updatedAt: '2026-04-01T08:00:00Z',
  },
]

// ─── KDS — KONFIGURASI KDS ────────────────────────────────────────────────────

export const konfigurasiKDS: KonfigurasiKDS[] = [
  {
    id: 'kds-config-001', outletId: 'outlet-001', stasiunDapurId: 'stasiun-001',
    displayLayout: {
      ukuranFont: 'SEDANG',
      urutan: 'WAKTU_MASUK',
      warnaStatus: {
        PENDING: '#FCD34D',
        COOKING: '#60A5FA',
        READY: '#34D399',
        COMPLETED: '#9CA3AF',
        CANCELED: '#F87171',
      },
    },
    notifikasiSuara: true, isAktif: true,
    createdAt: '2026-04-01T08:00:00Z', updatedAt: '2026-04-01T08:00:00Z',
  },
]

// ─── KDS — ORDER KDS ──────────────────────────────────────────────────────────

export const orderKDS: OrderKDS[] = [
  {
    id: 'kds-order-001', outletId: 'outlet-001', stasiunDapurId: 'stasiun-001',
    tipeOrder: 'DINE_IN', nomorAntrian: 1,
    waktuMasuk: '2026-04-11T07:00:00Z', waktuSelesai: '2026-04-11T07:18:00Z',
    status: 'COMPLETED', pendingSync: false, catatanKasir: 'Meja 3',
    createdAt: '2026-04-11T07:00:00Z', updatedAt: '2026-04-11T07:18:00Z',
  },
  {
    id: 'kds-order-002', outletId: 'outlet-001', stasiunDapurId: 'stasiun-001',
    tipeOrder: 'TAKE_AWAY', nomorAntrian: 2,
    waktuMasuk: '2026-04-11T07:30:00Z', waktuSelesai: '2026-04-11T07:52:00Z',
    status: 'COMPLETED', pendingSync: false,
    createdAt: '2026-04-11T07:30:00Z', updatedAt: '2026-04-11T07:52:00Z',
  },
  {
    id: 'kds-order-003', outletId: 'outlet-001', stasiunDapurId: 'stasiun-001',
    tipeOrder: 'DINE_IN', nomorAntrian: 3,
    waktuMasuk: '2026-04-11T08:00:00Z',
    status: 'COOKING', pendingSync: false, catatanKasir: 'Meja 7 — ekstra pedas',
    createdAt: '2026-04-11T08:00:00Z', updatedAt: '2026-04-11T08:05:00Z',
  },
  {
    id: 'kds-order-004', outletId: 'outlet-001', stasiunDapurId: 'stasiun-001',
    tipeOrder: 'TAKE_AWAY', nomorAntrian: 4,
    waktuMasuk: '2026-04-11T08:15:00Z',
    status: 'PENDING', pendingSync: false,
    createdAt: '2026-04-11T08:15:00Z', updatedAt: '2026-04-11T08:15:00Z',
  },
  {
    id: 'kds-order-005', outletId: 'outlet-001', stasiunDapurId: 'stasiun-001',
    tipeOrder: 'DINE_IN', nomorAntrian: 5,
    waktuMasuk: '2026-04-11T08:20:00Z',
    status: 'PENDING', pendingSync: true, catatanKasir: 'Offline order — sync pending',
    createdAt: '2026-04-11T08:20:00Z', updatedAt: '2026-04-11T08:20:00Z',
  },
]

// ─── KDS — ITEM ORDER KDS ─────────────────────────────────────────────────────

export const itemOrderKDS: ItemOrderKDS[] = [
  // Order 001 (COMPLETED) — 2 items
  {
    id: 'kds-item-001', orderKDSId: 'kds-order-001', produkId: 'prod-001',
    namaProduk: 'Nasi Goreng Spesial', jumlah: 2, status: 'COMPLETED',
    waktuMulai: '2026-04-11T07:01:00Z', waktuSelesai: '2026-04-11T07:15:00Z',
    createdAt: '2026-04-11T07:00:00Z', updatedAt: '2026-04-11T07:15:00Z',
  },
  {
    id: 'kds-item-002', orderKDSId: 'kds-order-001', produkId: 'prod-002',
    namaProduk: 'Es Teh Manis', jumlah: 2, status: 'COMPLETED',
    waktuMulai: '2026-04-11T07:01:00Z', waktuSelesai: '2026-04-11T07:08:00Z',
    createdAt: '2026-04-11T07:00:00Z', updatedAt: '2026-04-11T07:08:00Z',
  },
  // Order 002 (COMPLETED) — 2 items
  {
    id: 'kds-item-003', orderKDSId: 'kds-order-002', produkId: 'prod-003',
    namaProduk: 'Mie Ayam Bakso', jumlah: 1, status: 'COMPLETED',
    waktuMulai: '2026-04-11T07:31:00Z', waktuSelesai: '2026-04-11T07:50:00Z',
    createdAt: '2026-04-11T07:30:00Z', updatedAt: '2026-04-11T07:50:00Z',
  },
  {
    id: 'kds-item-004', orderKDSId: 'kds-order-002', produkId: 'prod-004',
    namaProduk: 'Jus Jeruk', jumlah: 1, status: 'COMPLETED',
    waktuMulai: '2026-04-11T07:31:00Z', waktuSelesai: '2026-04-11T07:40:00Z',
    createdAt: '2026-04-11T07:30:00Z', updatedAt: '2026-04-11T07:40:00Z',
  },
  // Order 003 (COOKING) — 2 items (1 COOKING, 1 PENDING)
  {
    id: 'kds-item-005', orderKDSId: 'kds-order-003', produkId: 'prod-001',
    namaProduk: 'Nasi Goreng Spesial', jumlah: 3, catatan: 'Level 3 pedas',
    status: 'COOKING', waktuMulai: '2026-04-11T08:05:00Z',
    createdAt: '2026-04-11T08:00:00Z', updatedAt: '2026-04-11T08:05:00Z',
  },
  {
    id: 'kds-item-006', orderKDSId: 'kds-order-003', produkId: 'prod-002',
    namaProduk: 'Es Teh Manis', jumlah: 3, status: 'PENDING',
    createdAt: '2026-04-11T08:00:00Z', updatedAt: '2026-04-11T08:00:00Z',
  },
  // Order 004 (PENDING) — 1 item
  {
    id: 'kds-item-007', orderKDSId: 'kds-order-004', produkId: 'prod-003',
    namaProduk: 'Mie Ayam Bakso', jumlah: 2, status: 'PENDING',
    createdAt: '2026-04-11T08:15:00Z', updatedAt: '2026-04-11T08:15:00Z',
  },
  // Order 005 (PENDING, pendingSync) — 1 item
  {
    id: 'kds-item-008', orderKDSId: 'kds-order-005', produkId: 'prod-001',
    namaProduk: 'Nasi Goreng Spesial', jumlah: 1, catatan: 'Tanpa bawang',
    status: 'PENDING',
    createdAt: '2026-04-11T08:20:00Z', updatedAt: '2026-04-11T08:20:00Z',
  },
]

// ─── KDS — LOG AKTIVITAS KDS ──────────────────────────────────────────────────

export const logAktivitasKDS: LogAktivitasKDS[] = [
  {
    id: 'kds-log-001', waktu: '2026-04-11T07:00:00Z', aktorId: 'staf-003',
    aksi: 'ORDER_MASUK', orderKDSId: 'kds-order-001',
    keterangan: 'Order #1 masuk dari kasir', stasiunId: 'stasiun-001',
  },
  {
    id: 'kds-log-002', waktu: '2026-04-11T07:18:00Z', aktorId: 'staf-001',
    aksi: 'COMPLETE_ORDER', orderKDSId: 'kds-order-001',
    keterangan: 'Order #1 selesai diambil', stasiunId: 'stasiun-001',
  },
  {
    id: 'kds-log-003', waktu: '2026-04-11T07:30:00Z', aktorId: 'staf-003',
    aksi: 'ORDER_MASUK', orderKDSId: 'kds-order-002',
    keterangan: 'Order #2 masuk dari kasir', stasiunId: 'stasiun-001',
  },
  {
    id: 'kds-log-004', waktu: '2026-04-11T08:05:00Z', aktorId: 'staf-001',
    aksi: 'START_COOK', orderKDSId: 'kds-order-003',
    keterangan: 'Mulai masak order #3', stasiunId: 'stasiun-001',
  },
]

// ─── RIWAYAT KELAS ────────────────────────────────────────────────────────────

export const riwayatKelas: RiwayatKelas[] = [
  {
    id: 'rk-001',
    santri_id: 'santri-001',
    kelas_lama: 'VII-A',
    lembaga_id_lama: 'MTs',
    kelas_baru: 'VIII-A',
    lembaga_id_baru: 'MTs',
    tanggal: '2026-07-01',
    diubah_oleh: 'staf-001',
    alasan: 'Kenaikan Kelas TA 2026/2027',
  },
  {
    id: 'rk-002',
    santri_id: 'santri-fin-001',
    kelas_lama: 'VII-B',
    lembaga_id_lama: 'MTs',
    kelas_baru: 'VIII-B',
    lembaga_id_baru: 'MTs',
    tanggal: '2026-07-01',
    diubah_oleh: 'staf-001',
    alasan: 'Kenaikan Kelas TA 2026/2027',
  },
  {
    id: 'rk-003',
    santri_id: 'santri-akd-002',
    kelas_lama: 'VII-A',
    lembaga_id_lama: 'MTs',
    kelas_baru: 'VII-A',
    lembaga_id_baru: 'MTs',
    tanggal: '2026-07-01',
    diubah_oleh: 'staf-001',
    alasan: 'Tinggal Kelas — nilai remedi tidak tuntas',
  },
]

// ─── G04 — MODIFIER PRODUK ───────────────────────────────────────────────────
export const modifierProduk: ModifierProduk[] = [
  {
    id: 'mod-001',
    produkId: 'prod-002', // Ayam Goreng
    nama: 'Level Pedas',
    tipe: 'PILIHAN_SATU',
    pilihan: ['Tidak Pedas', 'Pedas Ringan', 'Pedas Sedang', 'Pedas Banget'],
    isWajib: false,
    aktif: true,
    createdAt: '2026-04-01T00:00:00Z',
  },
  {
    id: 'mod-002',
    produkId: 'prod-001', // Nasi
    nama: 'Ukuran Porsi',
    tipe: 'PILIHAN_SATU',
    pilihan: ['Porsi Kecil', 'Porsi Normal', 'Porsi Extra'],
    isWajib: false,
    aktif: true,
    createdAt: '2026-04-01T00:00:00Z',
  },
  {
    id: 'mod-003',
    produkId: 'prod-bakery-001', // Roti Coklat
    nama: 'Topping Tambahan',
    tipe: 'PILIHAN_BANYAK',
    pilihan: ['Extra Keju', 'Extra Coklat', 'Selai Kacang'],
    isWajib: false,
    aktif: true,
    createdAt: '2026-04-01T00:00:00Z',
  },
]

// ─── G07 — RATING SUPPLIER ───────────────────────────────────────────────────
export const ratingSupplier: RatingSupplier[] = [
  {
    id: 'rating-001',
    supplierId: 'sup-001',
    poId: 'po-001',
    penilaiId: 'staf-001',
    penilaiNama: 'Ahmad Fauzi',
    tanggal: '2026-04-05',
    skorKetepatan: 4,
    skorKualitas: 5,
    skorHarga: 4,
    rataRata: 4.33,
    catatan: 'Barang datang tepat waktu, kualitas bagus',
    createdAt: '2026-04-05T10:00:00Z',
  },
  {
    id: 'rating-002',
    supplierId: 'sup-002',
    poId: 'po-002',
    penilaiId: 'staf-001',
    penilaiNama: 'Ahmad Fauzi',
    tanggal: '2026-04-08',
    skorKetepatan: 3,
    skorKualitas: 4,
    skorHarga: 5,
    rataRata: 4.0,
    catatan: 'Pengiriman agak lambat tapi harga sangat kompetitif',
    createdAt: '2026-04-08T09:00:00Z',
  },
  {
    id: 'rating-003',
    supplierId: 'sup-001',
    poId: 'po-007',
    penilaiId: 'staf-003',
    penilaiNama: 'Budi Santoso',
    tanggal: '2026-03-10',
    skorKetepatan: 5,
    skorKualitas: 4,
    skorHarga: 3,
    rataRata: 4.0,
    catatan: 'Responsif dan profesional',
    createdAt: '2026-03-10T14:00:00Z',
  },
  {
    id: 'rating-004',
    supplierId: 'sup-001',
    poId: 'po-003',
    penilaiId: 'staf-001',
    penilaiNama: 'Ahmad Fauzi',
    tanggal: '2026-01-13',
    skorKetepatan: 4,
    skorKualitas: 4,
    skorHarga: 4,
    rataRata: 4.0,
    catatan: 'Konsisten',
    createdAt: '2026-01-13T10:00:00Z',
  },
  {
    id: 'rating-005',
    supplierId: 'sup-001',
    poId: 'po-005',
    penilaiId: 'staf-001',
    penilaiNama: 'Ahmad Fauzi',
    tanggal: '2026-02-10',
    skorKetepatan: 3,
    skorKualitas: 5,
    skorHarga: 4,
    rataRata: 4.0,
    catatan: 'Kualitas sangat baik, pengiriman kurang tepat',
    createdAt: '2026-02-10T10:00:00Z',
  },
  {
    id: 'rating-006',
    supplierId: 'sup-002',
    poId: 'po-006',
    penilaiId: 'staf-001',
    penilaiNama: 'Ahmad Fauzi',
    tanggal: '2026-02-22',
    skorKetepatan: 4,
    skorKualitas: 3,
    skorHarga: 5,
    rataRata: 4.0,
    catatan: 'Harga terbaik, kualitas perlu ditingkatkan',
    createdAt: '2026-02-22T09:00:00Z',
  },
]

// ─── G01 — TEMPLATE ORDER FAVORIT ────────────────────────────────────────────
export const templateOrderFavorit: TemplateOrderFavorit[] = [
  {
    id: 'tmpl-001',
    outletId: 'outlet-001',
    nama: 'Set Sarapan Standar',
    items: [
      { produkId: 'prod-001', nama: 'Nasi Putih', harga: 5000, qty: 1 },
      { produkId: 'prod-002', nama: 'Ayam Goreng', harga: 12000, qty: 1 },
    ],
    totalNominal: 17000,
    dibuatOleh: 'staf-003',
    aktif: true,
    createdAt: '2026-04-10T00:00:00Z',
  },
  {
    id: 'tmpl-002',
    outletId: 'outlet-001',
    nama: 'Combo Mie + Minum',
    items: [
      { produkId: 'prod-003', nama: 'Mie Goreng', harga: 8000, qty: 1 },
      { produkId: 'prod-005', nama: 'Es Teh', harga: 3000, qty: 1 },
    ],
    totalNominal: 11000,
    dibuatOleh: 'staf-003',
    aktif: true,
    createdAt: '2026-04-10T00:00:00Z',
  },
]

// G38 — Nota Kredit dari retur supplier (bridge ke Finance jurnal manual)
export const notaKredit: import('../types').NotaKredit[] = [
  {
    id: 'nk-001', retur_id: 'ret-001', supplier_id: 'sup-001',
    nominalKredit: 150_000, tanggal: '2026-04-01',
    status: 'PENDING_JURNAL',
  },
  {
    id: 'nk-002', retur_id: 'ret-001', supplier_id: 'sup-002',
    nominalKredit: 75_000, tanggal: '2026-04-05',
    status: 'SUDAH_DIJURNAL', catatanFinance: 'Jurnal dibuat oleh bendahara — ref JM-2026-004',
  },
]

// G3/G12 — daily sequence counters per outlet
export const posCounter: import('../types').PosCounter[] = []

// ─── TEMPLATE PRODUKSI HARIAN ─────────────────────────────────────────────────

export const templateProduksiHarian: TemplateProduksiHarian[] = [
  {
    id: 'tpl-001',
    nama: 'Template Weekday Pagi',
    outletId: 'outlet-001',
    items: [
      { resepId: 'resep-001', namaResep: 'Roti Coklat', quantity: 3 },
      { resepId: 'resep-002', namaResep: 'Donat Gula', quantity: 2 },
    ],
    isActive: true,
    createdAt: '2026-03-01T08:00:00Z',
    createdBy: 'staf-003',
  },
  {
    id: 'tpl-002',
    nama: 'Template Weekend',
    outletId: 'outlet-001',
    items: [
      { resepId: 'resep-001', namaResep: 'Roti Coklat', quantity: 5 },
      { resepId: 'resep-002', namaResep: 'Donat Gula', quantity: 4 },
    ],
    isActive: true,
    createdAt: '2026-03-01T08:00:00Z',
    createdBy: 'staf-003',
  },
]

export const logEksekusiTemplate: LogEksekusiTemplate[] = [
  {
    id: 'let-001',
    templateId: 'tpl-001',
    tanggal: '2026-03-24',
    batchIdsCreated: ['bp-004', 'bp-005'],
    executedBy: 'staf-003',
    executedAt: '2026-03-24T06:30:00Z',
    notes: 'Produksi pagi berjalan lancar',
  },
]

// ─── CMS ─────────────────────────────────────────────────────────────────────

export const kategoriKonten: KategoriKonten[] = [
  { id: 'kat-cms-001', nama: 'Prestasi', slug: 'prestasi', isAktif: true, created_at: '2026-04-01' },
  { id: 'kat-cms-002', nama: 'Kegiatan', slug: 'kegiatan', isAktif: true, created_at: '2026-04-01' },
  { id: 'kat-cms-003', nama: 'Pengumuman Akademik', slug: 'akademik', isAktif: true, created_at: '2026-04-01' },
  { id: 'kat-cms-004', nama: 'Info Pesantren', slug: 'info-pesantren', isAktif: true, created_at: '2026-04-01' },
  { id: 'kat-cms-005', nama: 'Arsip', slug: 'arsip', isAktif: false, created_at: '2026-04-01' },
]

export const tagKonten: TagKonten[] = [
  { id: 'tag-001', nama: 'Olimpiade', slug: 'olimpiade', created_at: '2026-04-01' },
  { id: 'tag-002', nama: 'Ramadhan', slug: 'ramadhan', created_at: '2026-04-01' },
  { id: 'tag-003', nama: 'Hafalan', slug: 'hafalan', created_at: '2026-04-01' },
  { id: 'tag-004', nama: 'Beasiswa', slug: 'beasiswa', created_at: '2026-04-01' },
  { id: 'tag-005', nama: 'Wisuda', slug: 'wisuda', created_at: '2026-04-01' },
  { id: 'tag-006', nama: 'Olahraga', slug: 'olahraga', created_at: '2026-04-01' },
]

export const mediaLibrary: MediaLibrary[] = [
  { id: 'med-001', nama_file: 'foto-wisuda-2026.jpg', url: 'https://placehold.co/1200x800', tipe: 'gambar', ukuran_kb: 420, dimensi: '1200x800', uploaded_by: 'staf-001', uploaded_at: '2026-04-01', used_by: ['art-001'] },
  { id: 'med-002', nama_file: 'banner-ppdb-2026.jpg', url: 'https://placehold.co/1920x600', tipe: 'gambar', ukuran_kb: 680, dimensi: '1920x600', uploaded_by: 'staf-001', uploaded_at: '2026-04-02', used_by: [] },
  { id: 'med-003', nama_file: 'kalender-akademik.pdf', url: '#', tipe: 'dokumen', ukuran_kb: 215, uploaded_by: 'staf-002', uploaded_at: '2026-04-03', used_by: ['peng-cms-001'] },
  { id: 'med-004', nama_file: 'foto-juara-olimpiade.jpg', url: 'https://placehold.co/800x600', tipe: 'gambar', ukuran_kb: 310, dimensi: '800x600', uploaded_by: 'staf-001', uploaded_at: '2026-04-10', used_by: [] },
  { id: 'med-005', nama_file: 'profil-pesantren.jpg', url: 'https://placehold.co/1200x900', tipe: 'gambar', ukuran_kb: 540, dimensi: '1200x900', uploaded_by: 'staf-001', uploaded_at: '2026-04-12', used_by: [] },
]

export const artikel: Artikel[] = [
  {
    id: 'art-001',
    judul: 'Pesantren Madinatunnajah Raih Juara Umum Olimpiade Sains',
    slug: 'pesantren-raih-juara-olimpiade-sains',
    konten: '<h2>Prestasi Membanggakan</h2><p>Santri Pesantren Madinatunnajah berhasil meraih prestasi gemilang dalam Olimpiade Sains Nasional tingkat Kabupaten Tangerang Selatan. Dengan meraih 3 medali emas, 2 medali perak, dan 1 medali perunggu, pesantren kami berhasil menjadi juara umum untuk pertama kalinya.</p><p>Keberhasilan ini merupakan buah dari kerja keras seluruh santri dan pembimbing yang telah berdedikasi dalam proses pembelajaran. Program intensif yang dilaksanakan selama 3 bulan terakhir terbukti memberikan hasil yang luar biasa.</p><h2>Persiapan Matang</h2><p>Program persiapan olimpiade melibatkan 45 santri terpilih dari kelas VII hingga IX MTs. Mereka mendapatkan bimbingan khusus dari guru-guru berpengalaman serta alumni yang kini berkuliah di universitas terkemuka.</p>',
    excerpt: 'Santri pesantren berhasil meraih prestasi gemilang dalam Olimpiade Sains Nasional.',
    kategori_id: 'kat-cms-001',
    tag_ids: ['tag-001'],
    gambar_sampul: 'https://placehold.co/1200x800',
    penulis_id: 'staf-001',
    status: 'published',
    is_featured: true,
    views: 245,
    meta_title: 'Juara Olimpiade Sains — Pesantren Madinatunnajah',
    meta_desc: 'Santri pesantren berhasil meraih juara umum Olimpiade Sains Nasional tingkat Kabupaten.',
    published_at: '2026-04-10T08:00:00',
    created_at: '2026-04-09',
    updated_at: '2026-04-10',
  },
  {
    id: 'art-002',
    judul: 'Kegiatan Pondok Ramadhan 1447H Berlangsung Meriah',
    slug: 'kegiatan-pondok-ramadhan-1447h',
    konten: '<h2>Ramadhan Penuh Berkah</h2><p>Rangkaian kegiatan Pondok Ramadhan 1447H resmi dibuka dengan penuh semangat. Seluruh santri terlibat aktif dalam berbagai program unggulan yang telah dipersiapkan oleh tim pengasuhan.</p><p>Program Pondok Ramadhan tahun ini mencakup: tahajud berjemaah, kajian kitab kuning, khataman Al-Quran, bazar amal, dan berbagai kegiatan sosial kemasyarakatan.</p>',
    excerpt: 'Rangkaian kegiatan Ramadhan berlangsung meriah dengan melibatkan seluruh santri.',
    kategori_id: 'kat-cms-002',
    tag_ids: ['tag-002'],
    gambar_sampul: 'https://placehold.co/1200x800',
    penulis_id: 'staf-001',
    status: 'published',
    is_featured: false,
    views: 132,
    published_at: '2026-04-05T09:00:00',
    created_at: '2026-04-04',
    updated_at: '2026-04-05',
  },
  {
    id: 'art-003',
    judul: 'Penerimaan Santri Baru 2026/2027 Resmi Dibuka',
    slug: 'penerimaan-santri-baru-2026-2027',
    konten: '<h2>Pendaftaran Dibuka</h2><p>Pesantren Madinatunnajah dengan bangga mengumumkan pembukaan pendaftaran santri baru untuk tahun ajaran 2026/2027. Tersedia berbagai jalur pendaftaran yang bisa dipilih sesuai kebutuhan.</p>',
    excerpt: 'Pendaftaran santri baru resmi dibuka untuk tahun ajaran 2026/2027.',
    kategori_id: 'kat-cms-004',
    tag_ids: [],
    penulis_id: 'staf-002',
    status: 'waiting_approval',
    is_featured: false,
    views: 0,
    catatan_approval: 'Mohon segera disetujui untuk launching hari ini',
    created_at: '2026-04-17',
    updated_at: '2026-04-17',
  },
  {
    id: 'art-004',
    judul: 'Wisuda Akbar Angkatan 2026',
    slug: 'wisuda-akbar-angkatan-2026',
    konten: '<h2>Wisuda Akbar</h2><p>Wisuda Akbar Angkatan 2026 akan diselenggarakan pada bulan Juni mendatang. Acara ini akan dihadiri oleh seluruh santri, wali santri, dan tamu undangan.</p>',
    excerpt: 'Wisuda Akbar akan diselenggarakan untuk melepas angkatan 2026.',
    kategori_id: 'kat-cms-002',
    tag_ids: ['tag-005'],
    gambar_sampul: 'https://placehold.co/1200x800',
    penulis_id: 'staf-001',
    status: 'draft',
    is_featured: false,
    views: 0,
    created_at: '2026-04-18',
    updated_at: '2026-04-18',
  },
]

export const pengumumanCMS: PengumumanCMS[] = [
  {
    id: 'peng-cms-001',
    judul: 'Libur Akhir Semester Genap 2025/2026',
    konten: '<p>Diberitahukan kepada seluruh wali santri bahwa libur akhir semester genap tahun ajaran 2025/2026 akan dimulai pada tanggal 1 Juli 2026. Santri dipersilakan dijemput mulai tanggal tersebut.</p>',
    target_audiens: 'umum',
    lampiran_url: '#',
    lampiran_nama: 'kalender-akademik.pdf',
    tanggal_berlaku: '2026-07-01',
    status: 'published',
    published_at: '2026-04-15',
    created_by: 'staf-001',
    created_at: '2026-04-15',
    updated_at: '2026-04-15',
  },
  {
    id: 'peng-cms-002',
    judul: 'Jadwal Ujian Akhir Semester Genap',
    konten: '<p>Ujian Akhir Semester Genap akan dilaksanakan mulai tanggal 10 Juni 2026. Seluruh santri wajib mempersiapkan diri dengan baik.</p>',
    target_audiens: 'santri',
    tanggal_berlaku: '2026-06-30',
    status: 'waiting_approval',
    catatan_approval: 'Tolong disetujui sebelum tanggal 20 April',
    created_by: 'staf-002',
    created_at: '2026-04-17',
    updated_at: '2026-04-17',
  },
  {
    id: 'peng-cms-003',
    judul: 'Selamat Datang di Website Pesantren Madinatunnajah',
    konten: '<p>Selamat datang di website resmi Pesantren Madinatunnajah. Kami hadir untuk memberikan informasi terkini seputar kegiatan dan program pesantren.</p>',
    target_audiens: 'umum',
    status: 'draft',
    created_by: 'staf-001',
    created_at: '2026-04-18',
    updated_at: '2026-04-18',
  },
]

export const statistikPesantren: import('../types').StatistikPesantren[] = [
  { id: 'stat-001', label: 'Santri Aktif', nilai: '450+', icon_name: 'Users', urutan: 1, aktif: true },
  { id: 'stat-002', label: 'Tahun Berdiri', nilai: '1995', icon_name: 'Calendar', urutan: 2, aktif: true },
  { id: 'stat-003', label: 'Alumni', nilai: '2.000+', icon_name: 'GraduationCap', urutan: 3, aktif: true },
  { id: 'stat-004', label: 'Target Hafalan', nilai: '5 Juz', icon_name: 'BookOpen', urutan: 4, aktif: true },
  { id: 'stat-005', label: 'Lembaga Formal', nilai: '4', icon_name: 'Building2', urutan: 5, aktif: true },
]

export const testimoniPesantren: import('../types').TestimoniPesantren[] = [
  {
    id: 'tes-001',
    nama: 'Bapak Hendra Kusuma',
    peran: 'Orang Tua Santri — Angkatan 2022',
    kutipan: 'Anak saya berubah sangat positif sejak masuk pesantren ini. Disiplinnya meningkat, hafalannya bertambah, dan yang paling penting karakternya terbentuk dengan baik.',
    urutan: 1,
    aktif: true,
  },
  {
    id: 'tes-002',
    nama: 'Ibu Siti Rahmawati',
    peran: 'Orang Tua Santri — Angkatan 2021',
    kutipan: 'Awalnya saya khawatir menitipkan anak jauh dari rumah. Tapi sistem pengasuhan di sini luar biasa. Kami selalu mendapat kabar perkembangan anak lewat portal orang tua.',
    urutan: 2,
    aktif: true,
  },
  {
    id: 'tes-003',
    nama: 'Ahmad Fauzan',
    peran: 'Alumni — Angkatan 2018',
    kutipan: 'Tiga tahun di pesantren ini jadi fondasi terkuat dalam hidup saya. Hafalan Quran dan kedisiplinan yang ditanamkan masih saya rasakan manfaatnya sampai sekarang.',
    urutan: 3,
    aktif: true,
  },
]

export const keunggulanPesantren: import('../types').KeunggulanPesantren[] = [
  {
    id: 'kgl-001',
    judul: 'Hafalan Quran',
    deskripsi: 'Program tahfidz terstruktur dengan target minimal 5 juz selama studi.',
    icon_name: 'BookOpen',
    urutan: 1,
    aktif: true,
  },
  {
    id: 'kgl-002',
    judul: 'Akademik Unggulan',
    deskripsi: 'Kurikulum nasional dipadukan dengan kurikulum pesantren dan bahasa Arab-Inggris.',
    icon_name: 'Award',
    urutan: 2,
    aktif: true,
  },
  {
    id: 'kgl-003',
    judul: 'Boarding Terpadu',
    deskripsi: 'Lingkungan asrama 24 jam yang kondusif untuk membentuk karakter santri.',
    icon_name: 'Home',
    urutan: 3,
    aktif: true,
  },
]

export const menuNavigasi: MenuNavigasi[] = [
  { id: 'nav-001', label: 'Beranda', tipe: 'url_custom', url: '/', urutan: 1, created_at: '2026-04-01' },
  { id: 'nav-002', label: 'Tentang Kami', tipe: 'url_custom', url: '/halaman/tentang-kami', urutan: 2, created_at: '2026-04-01' },
  { id: 'nav-003', label: 'Berita', tipe: 'url_custom', url: '/berita', urutan: 3, created_at: '2026-04-01' },
  { id: 'nav-004', label: 'Pengumuman', tipe: 'url_custom', url: '/pengumuman', urutan: 4, created_at: '2026-04-01' },
  { id: 'nav-005', label: 'Galeri', tipe: 'url_custom', url: '/galeri', urutan: 5, created_at: '2026-04-01' },
  { id: 'nav-006', label: 'Pendaftaran', tipe: 'url_custom', url: '/penerimaan', urutan: 6, created_at: '2026-04-01' },
]

export const siteConfig: SiteConfig[] = [
  {
    id: 'cfg-001',
    nama_pesantren: 'Pesantren Madinatunnajah',
    alamat: 'Jl. Pesantren No. 1, Ciputat, Tangerang Selatan',
    telp: '021-7401234',
    email: 'info@madinatunnajah.ac.id',
    facebook_url: 'https://facebook.com/madinatunnajah',
    instagram_url: 'https://instagram.com/madinatunnajah',
    copyright_text: '© 2026 Pesantren Madinatunnajah. All rights reserved.',
    show_views_counter: true,
    updated_at: '2026-04-01',
    rekeningBank: [
      { bank: 'BSI', noRekening: '7123456789', atasNama: 'Yayasan Madinatunnajah', isUtama: true },
      { bank: 'BCA', noRekening: '1234567890', atasNama: 'Yayasan Madinatunnajah', isUtama: false },
    ],
  },
]

// ─── CMS BATCH 2 ─────────────────────────────────────────────────────────────

export const albumGaleri: Album[] = [
  { id: 'alb-001', nama: 'Kegiatan Pondok Ramadhan 2026', deskripsi: 'Dokumentasi kegiatan selama bulan Ramadhan 1447H', cover_photo_id: 'foto-001', status: 'aktif', created_by: 'staf-001', created_at: '2026-04-05', updated_at: '2026-04-10' },
  { id: 'alb-002', nama: 'Wisuda Akbar 2026', deskripsi: 'Prosesi wisuda santri angkatan 2026', cover_photo_id: 'foto-004', status: 'aktif', created_by: 'staf-001', created_at: '2026-04-12', updated_at: '2026-04-12' },
  { id: 'alb-003', nama: 'Olimpiade Sains 2025', deskripsi: 'Dokumentasi olimpiade tahun 2025', cover_photo_id: undefined, status: 'nonaktif', created_by: 'staf-001', created_at: '2026-01-15', updated_at: '2026-01-15' },
]

export const fotoGaleri: FotoGaleri[] = [
  { id: 'foto-001', album_id: 'alb-001', url: 'https://placehold.co/800x600/E8F4FD/333?text=Ramadhan+1', nama_file: 'ramadhan-01.jpg', urutan: 1, uploaded_at: '2026-04-05' },
  { id: 'foto-002', album_id: 'alb-001', url: 'https://placehold.co/800x600/E8F4FD/333?text=Ramadhan+2', nama_file: 'ramadhan-02.jpg', urutan: 2, uploaded_at: '2026-04-05' },
  { id: 'foto-003', album_id: 'alb-001', url: 'https://placehold.co/800x600/E8F4FD/333?text=Ramadhan+3', nama_file: 'ramadhan-03.jpg', urutan: 3, uploaded_at: '2026-04-06' },
  { id: 'foto-004', album_id: 'alb-002', url: 'https://placehold.co/800x600/FFF3E0/333?text=Wisuda+1', nama_file: 'wisuda-01.jpg', urutan: 1, uploaded_at: '2026-04-12' },
  { id: 'foto-005', album_id: 'alb-002', url: 'https://placehold.co/800x600/FFF3E0/333?text=Wisuda+2', nama_file: 'wisuda-02.jpg', urutan: 2, uploaded_at: '2026-04-12' },
  { id: 'foto-006', album_id: 'alb-002', url: 'https://placehold.co/800x600/FFF3E0/333?text=Wisuda+3', nama_file: 'wisuda-03.jpg', urutan: 3, uploaded_at: '2026-04-12' },
]

export const bannerCMS: Banner[] = [
  { id: 'banner-001', judul: 'Penerimaan Santri Baru 2026/2027', gambar_url: 'https://placehold.co/1920x600/1E3A5F/FFF?text=PPDB+2026', teks: 'Daftarkan putra-putri Anda sekarang', label_tombol: 'Daftar Sekarang', link_tujuan: '/masuk', tipe: 'pendaftaran', tanggal_mulai: '2026-04-01', tanggal_selesai: '2026-06-30', status: 'active', created_by: 'staf-001', created_at: '2026-03-28', updated_at: '2026-04-01' },
  { id: 'banner-002', judul: 'Wisuda Akbar 2026', gambar_url: 'https://placehold.co/1920x600/4A1942/FFF?text=Wisuda+Akbar', teks: 'Selamat kepada wisudawan angkatan 2026', label_tombol: 'Lihat Galeri', link_tujuan: '/galeri', tipe: 'event', tanggal_mulai: '2026-04-10', tanggal_selesai: '2026-04-30', status: 'active', created_by: 'staf-001', created_at: '2026-04-08', updated_at: '2026-04-10' },
  { id: 'banner-003', judul: 'Selamat Datang', gambar_url: 'https://placehold.co/1920x600/1B4332/FFF?text=Pesantren+OS', teks: 'Sistem Manajemen Terpadu', tipe: 'umum', status: 'draft', created_by: 'staf-002', created_at: '2026-04-18', updated_at: '2026-04-18' },
]

export const halamanStatis: HalamanStatis[] = [
  { id: 'hal-001', judul: 'Tentang Kami', slug: 'tentang-kami', konten: '<h2>Profil Pesantren</h2><p>Pesantren Madinatunnajah didirikan pada tahun 1985 dengan visi mencetak generasi Qurani yang berdaya saing global.</p>', template: 'default', parent_id: undefined, meta_title: 'Tentang Pesantren Madinatunnajah', meta_desc: 'Profil lengkap Pesantren Madinatunnajah — sejarah, visi misi, dan program unggulan.', status: 'published', published_at: '2026-04-01', created_by: 'staf-001', created_at: '2026-04-01', updated_at: '2026-04-01' },
  { id: 'hal-002', judul: 'Sejarah Pesantren', slug: 'sejarah', konten: '<h2>Sejarah Berdirinya Pesantren</h2><p>Pesantren Madinatunnajah berdiri sejak 1985 atas prakarsa KH. Abdullah Mukhtar...</p>', template: 'default', parent_id: 'hal-001', status: 'published', published_at: '2026-04-01', created_by: 'staf-001', created_at: '2026-04-01', updated_at: '2026-04-01' },
  { id: 'hal-003', judul: 'Visi & Misi', slug: 'visi-misi', konten: '<h2>Visi</h2><p>Menjadi pesantren unggulan yang melahirkan generasi Qurani, berakhlak mulia, dan berdaya saing global.</p><h2>Misi</h2><p>Menyelenggarakan pendidikan Islam terpadu yang berkualitas.</p>', template: 'default', parent_id: 'hal-001', status: 'published', published_at: '2026-04-01', created_by: 'staf-001', created_at: '2026-04-01', updated_at: '2026-04-01' },
  { id: 'hal-004', judul: 'Kontak Kami', slug: 'kontak', konten: '<h2>Hubungi Kami</h2><p>Jl. Pesantren No. 1, Ciputat, Tangerang Selatan 15419</p><p>Telp: 021-7401234</p>', template: 'default', parent_id: undefined, status: 'draft', created_by: 'staf-002', created_at: '2026-04-18', updated_at: '2026-04-18' },
]

export const redirectsCMS: Redirect[] = []

export const logAktivitasCMS: LogAktivitasCMS[] = [
  { id: 'lac-001', tipe_konten: 'artikel', konten_id: 'art-001', judul_konten: 'Pesantren Madinatunnajah Raih Akreditasi A', aksi: 'PUBLISH', dilakukan_oleh: 'staf-002', catatan: 'Disetujui dan dipublikasikan', created_at: '2026-04-17T09:15:00' },
  { id: 'lac-002', tipe_konten: 'pengumuman', konten_id: 'peng-001', judul_konten: 'Jadwal Pendaftaran Santri Baru 2026', aksi: 'APPROVE', dilakukan_oleh: 'staf-001', catatan: 'Pengumuman resmi PPSB', created_at: '2026-04-16T14:30:00' },
  { id: 'lac-003', tipe_konten: 'galeri', konten_id: 'alb-001', judul_konten: 'Kegiatan Ramadhan 2026', aksi: 'PUBLISH', dilakukan_oleh: 'staf-002', catatan: undefined, created_at: '2026-04-15T10:00:00' },
  { id: 'lac-004', tipe_konten: 'banner', konten_id: 'ban-001', judul_konten: 'Banner PPDB 2026', aksi: 'SCHEDULE', dilakukan_oleh: 'staf-001', catatan: 'Dijadwalkan tayang 1 Mei 2026', created_at: '2026-04-14T08:45:00' },
  { id: 'lac-005', tipe_konten: 'artikel', konten_id: 'art-003', judul_konten: 'Tips Belajar Efektif untuk Santri', aksi: 'REJECT', dilakukan_oleh: 'staf-001', catatan: 'Perlu revisi: konten kurang relevan dengan visi pesantren', created_at: '2026-04-13T16:20:00' },
  { id: 'lac-006', tipe_konten: 'media', konten_id: 'med-001', judul_konten: 'Foto Wisuda 2025.jpg', aksi: 'UPLOAD', dilakukan_oleh: 'staf-002', catatan: undefined, created_at: '2026-04-12T11:05:00' },
]

export const revisiHalaman: RevisiHalaman[] = [
  { id: 'rev-001', halaman_id: 'hal-001', konten: '<h2>Profil Pesantren</h2><p>Versi awal profil pesantren...</p>', created_by: 'staf-001', created_at: '2026-04-01', catatan: 'Versi awal' },
  { id: 'rev-002', halaman_id: 'hal-001', konten: '<h2>Profil Pesantren</h2><p>Pesantren Madinatunnajah didirikan pada tahun 1985 dengan visi mencetak generasi Qurani yang berdaya saing global.</p>', created_by: 'staf-001', created_at: '2026-04-05', catatan: 'Update konten profil' },
]

export const db = {
  posCounter,
  staf,
  akunCalonSantri,
  lembaga,
  gelombang,
  komponenUjian,
  assignPenguji,
  jalur,
  calonSantri,
  pendaftaran,
  dokumenPendaftaran,
  hasilUjian,
  kelulusan,
  masterSantri,
  tagihan,
  pembayaran,
  wallet,
  transaksiWallet,
  kategoriPengeluaran,
  pengeluaran,
  programWakaf,
  donasiWakaf,
  anggaranBulanan,
  jurnalAkuntansi,
  outlet,
  produk,
  transaksiPOS,
  transaksiKonsinyasi,
  jenisTagihan,
  chartOfAccounts,
  periodeAkuntansi,
  beasiswa,
  limitWallet,
  jurnalManual,
  auditTrailKeuangan,
  anggaranTahunan,
  mutasiBankDummy,
  rekonException,
  auditLog,
  mutasiStok,
  mitraKonsinyasi,
  pembayaranKomisi,
  penerimaanKonsinyasi,
  rekonsKomisiHarian,
  holdTransaksi,
  promo,
  wasteLog,
  produkBundling,
  shiftKasir,
  pelanggan,
  tahunAjaran,
  eventKalender,
  kelas,
  mataPelajaran,
  pengajaranAssignment,
  slotJadwal,
  absensiRecord,
  koreksiAbsensi,
  bahanBaku,
  mutasiBahanBaku,
  resepProduksi,
  batchProduksi,
  orderMTO,
  wasteLogProduksi,
  nilaiSantri,
  remedialRecord,
  jurnalKelas,
  catatanAnekdot,
  statusRaporSantri,
  bankSoal,
  ujianAkademik,
  setoranHafalan,
  ekskul,
  nilaiEkskul,
  rekorKenaikanKelas,
  jobEkspor,
  supplier,
  purchaseRequest,
  purchaseRequestItem,
  purchaseOrder,
  purchaseOrderItem,
  penerimaanBarang,
  penerimaanBarangItem,
  returSupplier,
  returSupplierItem,
  hutangDagang,
  pembayaranSupplier,
  pembayaranSupplierDetail,
  metodePembayaranPG,
  transaksiPG,
  reconciliationLog,
  waitingList,
  ppsbAuditLog,
  supportTicket,
  ticketPercakapan,
  taskAssignment,
  taskSubtask,
  pengajuanPembatalan,
  logEkspor,
  akunOrtu,
  pengajuanBeasiswa,
  akunSantri,
  programBeasiswa,
  pengajuanBeasiswaFinance,
  penerimaanBeasiswaFinance,
  piutangNonSantri,
  pembayaranPiutang,
  aturanDenda,
  dendaTagihan,
  aturanNotifikasiWallet,
  jadwalLaporan,
  logPengirimanLaporan,
  anggaranOperasional,
  posAnggaranOps,
  programDonasi,
  donatur,
  transaksiDonasi,
  pengisianKasKecil,
  pengeluaranKasKecil,
  asrama,
  kamar,
  inventarisKamar,
  alokasiKamar,
  izinSantri,
  qrGatePass,
  scanLog,
  kategoriPelanggaranConfig,
  catatanPelanggaran,
  catatanReward,
  kegiatanAsrama,
  presensiKegiatan,
  kunjunganUKS,
  stokObat,
  dataKesehatanSantri,
  paketKiriman,
  sinkronisasiNilaiSikap,
  laporanDarurat,
  tamuAsrama,
  migrasiTahunAjaran,
  konfigurasiBoarding,
  karyawan,
  riwayatJabatan,
  dokumenKaryawan,
  pelatihanKaryawan,
  akunKaryawan,
  absensiKaryawan,
  pengajuanIzinKaryawan,
  jenisCuti,
  saldoCuti,
  pengajuanCuti,
  komponenGaji,
  gajiPokokGolongan,
  komponenGajiKaryawan,
  payrollPeriode,
  slipGaji,
  pengajuanResign,
  kategoriAset,
  aset,
  mutasiAset,
  workOrderAset,
  laporanKerusakanBoarding,
  bookingFasilitas,
  penyusutanAset,
  stasiunDapur,
  konfigurasiKDS,
  orderKDS,
  itemOrderKDS,
  logAktivitasKDS,
  riwayatKelas,
  modifierProduk,
  ratingSupplier,
  templateOrderFavorit,
  notaKredit,
  templateProduksiHarian,
  logEksekusiTemplate,
  kategoriKonten,
  tagKonten,
  mediaLibrary,
  artikel,
  pengumumanCMS,
  statistikPesantren,
  testimoniPesantren,
  keunggulanPesantren,
  menuNavigasi,
  siteConfig,
  albumGaleri,
  fotoGaleri,
  bannerCMS,
  halamanStatis,
  redirectsCMS,
  revisiHalaman,
  logAktivitasCMS,
}
