import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import {
  staf, akunCalonSantri, lembaga, gelombang, komponenUjian, assignPenguji, jalur,
  calonSantri, pendaftaran, dokumenPendaftaran, hasilUjian, kelulusan, masterSantri,
  tagihan, pembayaran, wallet, transaksiWallet,
  kategoriPengeluaran, pengeluaran, jurnalAkuntansi,
  programWakaf, donasiWakaf, anggaranBulanan,
  outlet, produk, transaksiPOS, transaksiKonsinyasi,
  jenisTagihan, chartOfAccounts, periodeAkuntansi, beasiswa, limitWallet,
  jurnalManual, auditTrailKeuangan, anggaranTahunan, mutasiBankDummy, rekonException,
  auditLog, mutasiStok, mitraKonsinyasi, pembayaranKomisi, penerimaanKonsinyasi, rekonsKomisiHarian,
  holdTransaksi, promo, wasteLog, produkBundling,
  shiftKasir, pelanggan,
  tahunAjaran, eventKalender, kelas, mataPelajaran, pengajaranAssignment,
  slotJadwal, absensiRecord, koreksiAbsensi,
  bahanBaku, mutasiBahanBaku, resepProduksi,
  batchProduksi, orderMTO, wasteLogProduksi,
  nilaiSantri, remedialRecord,
  jurnalKelas, catatanAnekdot, statusRaporSantri,
  bankSoal, ujianAkademik, setoranHafalan, ekskul, nilaiEkskul,
  rekorKenaikanKelas, jobEkspor,
  supplier, purchaseRequest, purchaseRequestItem, purchaseOrder, purchaseOrderItem,
  penerimaanBarang, penerimaanBarangItem, returSupplier, returSupplierItem,
  hutangDagang, pembayaranSupplier, pembayaranSupplierDetail,
  metodePembayaranPG, transaksiPG, reconciliationLog,
  waitingList, ppsbAuditLog, supportTicket, ticketPercakapan,
  taskAssignment, taskSubtask, pengajuanPembatalan, logEkspor,
  akunOrtu, pengajuanBeasiswa,
  akunSantri, programBeasiswa, pengajuanBeasiswaFinance, penerimaanBeasiswaFinance,
  piutangNonSantri, pembayaranPiutang, aturanDenda, dendaTagihan, aturanNotifikasiWallet,
  jadwalLaporan, logPengirimanLaporan,
  anggaranOperasional, posAnggaranOps,
  programDonasi, donatur, transaksiDonasi,
  pengisianKasKecil, pengeluaranKasKecil,
  asrama, kamar, inventarisKamar, alokasiKamar,
  izinSantri, qrGatePass, scanLog,
  kategoriPelanggaranConfig, catatanPelanggaran, catatanReward,
  kegiatanAsrama, presensiKegiatan,
  kunjunganUKS, stokObat, dataKesehatanSantri, paketKiriman,
  sinkronisasiNilaiSikap, laporanDarurat,
  tamuAsrama, migrasiTahunAjaran, konfigurasiBoarding,
  karyawan, riwayatJabatan, dokumenKaryawan, pelatihanKaryawan, akunKaryawan,
  absensiKaryawan, pengajuanIzinKaryawan, jenisCuti, saldoCuti, pengajuanCuti,
  komponenGaji, gajiPokokGolongan, komponenGajiKaryawan, payrollPeriode, slipGaji,
  pengajuanResign,
  kategoriAset, aset, mutasiAset, workOrderAset, laporanKerusakanBoarding,
  bookingFasilitas, penyusutanAset,
  stasiunDapur, konfigurasiKDS, orderKDS, itemOrderKDS, logAktivitasKDS,
  riwayatKelas, posCounter,
  modifierProduk, ratingSupplier, templateOrderFavorit,
  notaKredit, templateProduksiHarian, logEksekusiTemplate,
  kategoriKonten, tagKonten, mediaLibrary, artikel, pengumumanCMS,
  statistikPesantren, testimoniPesantren, keunggulanPesantren, menuNavigasi, siteConfig,
  albumGaleri, fotoGaleri, bannerCMS, halamanStatis, redirectsCMS, revisiHalaman, logAktivitasCMS,
} from '../mock/db'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatRupiah(nominal: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(nominal)
}

export function formatTanggal(isoString: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(isoString))
}

export function formatTanggalPendek(isoString: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(isoString))
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function generateNomorPendaftaran(counter: number): string {
  const year = new Date().getFullYear()
  return `PPSB-${year}-${String(counter).padStart(4, '0')}`
}

export function hitungNilaiAkhir(
  komponen: { nilai: number; bobot: number }[]
): { nilaiAkhir: number; nilaiHuruf: string; predikat: string } {
  const nilaiAkhir = komponen.reduce((sum, k) => sum + (k.nilai * k.bobot) / 100, 0)
  const rounded = Math.round(nilaiAkhir * 10) / 10
  if (rounded >= 90) return { nilaiAkhir: rounded, nilaiHuruf: 'A', predikat: 'Sangat Baik' }
  if (rounded >= 80) return { nilaiAkhir: rounded, nilaiHuruf: 'B', predikat: 'Baik' }
  if (rounded >= 70) return { nilaiAkhir: rounded, nilaiHuruf: 'C', predikat: 'Cukup' }
  if (rounded >= 60) return { nilaiAkhir: rounded, nilaiHuruf: 'D', predikat: 'Kurang' }
  return { nilaiAkhir: rounded, nilaiHuruf: 'E', predikat: 'Sangat Kurang' }
}

export function printLaporan(title: string, bodyHtml: string): void {
  const ts = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>${title}</title><style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:Arial,sans-serif;font-size:11pt;padding:15mm}h1{font-size:14pt;margin-bottom:4px}p.sub{font-size:9pt;color:#666;margin-bottom:16px}table{width:100%;border-collapse:collapse;margin-bottom:12px}th{background:#f3f4f6;padding:6px 8px;text-align:left;border-bottom:2px solid #d1d5db;font-size:10pt}td{padding:5px 8px;border-bottom:1px solid #e5e7eb;font-size:10pt}.right{text-align:right!important}.bd{font-weight:700}.sh td{background:#dbeafe;font-weight:700;font-size:9pt;text-transform:uppercase;letter-spacing:.05em}.tot td{font-weight:700;border-top:2px solid #374151;border-bottom:2px solid #374151}.ind{padding-left:20px!important}.footer{font-size:9pt;color:#9ca3af;margin-top:20px;padding-top:8px;border-top:1px solid #e5e7eb}@media print{body{padding:10mm}}</style></head><body><h1>${title}</h1><p class="sub">Pesantren Madinatunnajah &nbsp;&middot;&nbsp; Dicetak: ${ts}</p>${bodyHtml}<p class="footer">* Data berdasarkan sistem Pesantren OS. Untuk keperluan resmi harap konfirmasi ke bagian keuangan.</p></body></html>`
  const f = document.createElement('iframe')
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:none'
  document.body.appendChild(f)
  const doc = f.contentWindow?.document
  if (!doc) { document.body.removeChild(f); return }
  doc.open(); doc.write(html); doc.close()
  setTimeout(() => {
    f.contentWindow?.print()
    setTimeout(() => { if (document.body.contains(f)) document.body.removeChild(f) }, 1000)
  }, 300)
}

const DB_KEY = 'pesantren_os_db'

// Merge stored (localStorage) entries with seed data.
// Stored mutations for existing IDs are preserved; new seed entries
// that weren't in localStorage yet are appended. Prevents stale
// localStorage from hiding newly-added seed records.
function mergeById<T extends { id: string }>(seed: T[], stored: T[]): T[] {
  const storedIds = new Set(stored.map(item => item.id))
  const newFromSeed = seed.filter(item => !storedIds.has(item.id))
  return [...stored, ...newFromSeed]
}

export function persistDb(): void {
  localStorage.setItem(DB_KEY, JSON.stringify({
    staf, akunCalonSantri, lembaga, gelombang, komponenUjian, assignPenguji, jalur,
    calonSantri, pendaftaran, dokumenPendaftaran, hasilUjian, kelulusan, masterSantri,
    tagihan, pembayaran, wallet, transaksiWallet,
    kategoriPengeluaran, pengeluaran, jurnalAkuntansi,
    programWakaf, donasiWakaf, anggaranBulanan,
    outlet, produk, transaksiPOS, transaksiKonsinyasi,
    jenisTagihan, chartOfAccounts, periodeAkuntansi, beasiswa, limitWallet,
    jurnalManual, auditTrailKeuangan, anggaranTahunan, mutasiBankDummy, rekonException,
    auditLog, mutasiStok, mitraKonsinyasi, pembayaranKomisi, penerimaanKonsinyasi, rekonsKomisiHarian,
    holdTransaksi, promo, wasteLog, produkBundling,
    shiftKasir, pelanggan,
    tahunAjaran, eventKalender, kelas, mataPelajaran, pengajaranAssignment,
    slotJadwal, absensiRecord, koreksiAbsensi,
    bahanBaku, mutasiBahanBaku, resepProduksi,
    batchProduksi, orderMTO, wasteLogProduksi,
    nilaiSantri, remedialRecord,
    jurnalKelas, catatanAnekdot, statusRaporSantri,
    bankSoal, ujianAkademik, setoranHafalan, ekskul, nilaiEkskul,
    rekorKenaikanKelas, jobEkspor,
    supplier, purchaseRequest, purchaseRequestItem, purchaseOrder, purchaseOrderItem,
    penerimaanBarang, penerimaanBarangItem, returSupplier, returSupplierItem,
    hutangDagang, pembayaranSupplier, pembayaranSupplierDetail,
    metodePembayaranPG, transaksiPG, reconciliationLog,
    waitingList, ppsbAuditLog, supportTicket, ticketPercakapan,
    taskAssignment, taskSubtask, pengajuanPembatalan, logEkspor,
    akunOrtu, pengajuanBeasiswa,
    akunSantri, programBeasiswa, pengajuanBeasiswaFinance, penerimaanBeasiswaFinance,
    piutangNonSantri, pembayaranPiutang, aturanDenda, dendaTagihan, aturanNotifikasiWallet,
    jadwalLaporan, logPengirimanLaporan,
    anggaranOperasional, posAnggaranOps,
    programDonasi, donatur, transaksiDonasi,
    pengisianKasKecil, pengeluaranKasKecil,
    asrama, kamar, inventarisKamar, alokasiKamar,
    izinSantri, qrGatePass, scanLog,
    kategoriPelanggaranConfig, catatanPelanggaran, catatanReward,
    kegiatanAsrama, presensiKegiatan,
    kunjunganUKS, stokObat, dataKesehatanSantri, paketKiriman,
    sinkronisasiNilaiSikap, laporanDarurat,
    tamuAsrama, migrasiTahunAjaran, konfigurasiBoarding,
    karyawan, riwayatJabatan, dokumenKaryawan, pelatihanKaryawan, akunKaryawan,
    absensiKaryawan, pengajuanIzinKaryawan, jenisCuti, saldoCuti, pengajuanCuti,
    komponenGaji, gajiPokokGolongan, komponenGajiKaryawan, payrollPeriode, slipGaji,
    pengajuanResign,
    kategoriAset, aset, mutasiAset, workOrderAset, laporanKerusakanBoarding,
    bookingFasilitas, penyusutanAset,
    stasiunDapur, konfigurasiKDS, orderKDS, itemOrderKDS, logAktivitasKDS,
    riwayatKelas, posCounter,
    modifierProduk, ratingSupplier, templateOrderFavorit,
    notaKredit, templateProduksiHarian, logEksekusiTemplate,
    kategoriKonten, tagKonten, mediaLibrary, artikel, pengumumanCMS,
    statistikPesantren, testimoniPesantren, keunggulanPesantren, menuNavigasi, siteConfig,
    albumGaleri, fotoGaleri, bannerCMS, halamanStatis, redirectsCMS, revisiHalaman, logAktivitasCMS,
  }))
}

export function loadDb(): void {
  const raw = localStorage.getItem(DB_KEY)
  if (!raw) {
    persistDb() // seed fresh localStorage from in-memory defaults
    return
  }
  const parsed = JSON.parse(raw)
  if (parsed.staf) staf.splice(0, staf.length, ...parsed.staf)
  if (parsed.akunCalonSantri) akunCalonSantri.splice(0, akunCalonSantri.length, ...parsed.akunCalonSantri)
  if (parsed.lembaga) lembaga.splice(0, lembaga.length, ...parsed.lembaga)
  if (parsed.gelombang) gelombang.splice(0, gelombang.length, ...parsed.gelombang)
  if (parsed.komponenUjian) komponenUjian.splice(0, komponenUjian.length, ...parsed.komponenUjian)
  if (parsed.assignPenguji) assignPenguji.splice(0, assignPenguji.length, ...parsed.assignPenguji)
  if (parsed.jalur) jalur.splice(0, jalur.length, ...parsed.jalur)
  if (parsed.calonSantri) calonSantri.splice(0, calonSantri.length, ...parsed.calonSantri)
  if (parsed.pendaftaran) pendaftaran.splice(0, pendaftaran.length, ...parsed.pendaftaran)
  if (parsed.dokumenPendaftaran) dokumenPendaftaran.splice(0, dokumenPendaftaran.length, ...parsed.dokumenPendaftaran)
  if (parsed.hasilUjian) hasilUjian.splice(0, hasilUjian.length, ...parsed.hasilUjian)
  if (parsed.kelulusan) kelulusan.splice(0, kelulusan.length, ...parsed.kelulusan)
  // Use mergeById so new seed entries (added in later sessions) are backfilled
  // even if localStorage was saved before those entries existed.
  if (parsed.masterSantri) masterSantri.splice(0, masterSantri.length, ...mergeById(masterSantri, parsed.masterSantri))
  if (parsed.tagihan) tagihan.splice(0, tagihan.length, ...parsed.tagihan)
  if (parsed.pembayaran) pembayaran.splice(0, pembayaran.length, ...parsed.pembayaran)
  if (parsed.wallet) wallet.splice(0, wallet.length, ...parsed.wallet)
  if (parsed.transaksiWallet) transaksiWallet.splice(0, transaksiWallet.length, ...parsed.transaksiWallet)
  if (parsed.kategoriPengeluaran) kategoriPengeluaran.splice(0, kategoriPengeluaran.length, ...parsed.kategoriPengeluaran)
  if (parsed.pengeluaran) pengeluaran.splice(0, pengeluaran.length, ...parsed.pengeluaran)
  if (parsed.jurnalAkuntansi) jurnalAkuntansi.splice(0, jurnalAkuntansi.length, ...parsed.jurnalAkuntansi)
  if (parsed.programWakaf) programWakaf.splice(0, programWakaf.length, ...parsed.programWakaf)
  if (parsed.donasiWakaf) donasiWakaf.splice(0, donasiWakaf.length, ...parsed.donasiWakaf)
  if (parsed.anggaranBulanan) anggaranBulanan.splice(0, anggaranBulanan.length, ...parsed.anggaranBulanan)
  if (parsed.outlet) outlet.splice(0, outlet.length, ...parsed.outlet)
  if (parsed.produk) produk.splice(0, produk.length, ...parsed.produk)
  if (parsed.transaksiPOS) transaksiPOS.splice(0, transaksiPOS.length, ...parsed.transaksiPOS)
  if (parsed.transaksiKonsinyasi) transaksiKonsinyasi.splice(0, transaksiKonsinyasi.length, ...parsed.transaksiKonsinyasi)
  if (parsed.jenisTagihan) jenisTagihan.splice(0, jenisTagihan.length, ...parsed.jenisTagihan)
  if (parsed.chartOfAccounts) chartOfAccounts.splice(0, chartOfAccounts.length, ...parsed.chartOfAccounts)
  if (parsed.periodeAkuntansi) periodeAkuntansi.splice(0, periodeAkuntansi.length, ...parsed.periodeAkuntansi)
  if (parsed.beasiswa) beasiswa.splice(0, beasiswa.length, ...parsed.beasiswa)
  if (parsed.limitWallet) limitWallet.splice(0, limitWallet.length, ...parsed.limitWallet)
  if (parsed.jurnalManual) jurnalManual.splice(0, jurnalManual.length, ...parsed.jurnalManual)
  if (parsed.auditTrailKeuangan) auditTrailKeuangan.splice(0, auditTrailKeuangan.length, ...parsed.auditTrailKeuangan)
  if (parsed.anggaranTahunan) anggaranTahunan.splice(0, anggaranTahunan.length, ...parsed.anggaranTahunan)
  if (parsed.mutasiBankDummy) mutasiBankDummy.splice(0, mutasiBankDummy.length, ...parsed.mutasiBankDummy)
  if (parsed.rekonException) rekonException.splice(0, rekonException.length, ...parsed.rekonException)
  if (parsed.auditLog) auditLog.splice(0, auditLog.length, ...parsed.auditLog)
  if (parsed.mutasiStok) mutasiStok.splice(0, mutasiStok.length, ...parsed.mutasiStok)
  if (parsed.mitraKonsinyasi) mitraKonsinyasi.splice(0, mitraKonsinyasi.length, ...parsed.mitraKonsinyasi)
  if (parsed.pembayaranKomisi) pembayaranKomisi.splice(0, pembayaranKomisi.length, ...parsed.pembayaranKomisi)
  if (parsed.penerimaanKonsinyasi) penerimaanKonsinyasi.splice(0, penerimaanKonsinyasi.length, ...parsed.penerimaanKonsinyasi)
  if (parsed.rekonsKomisiHarian) rekonsKomisiHarian.splice(0, rekonsKomisiHarian.length, ...parsed.rekonsKomisiHarian)
  if (parsed.holdTransaksi) holdTransaksi.splice(0, holdTransaksi.length, ...parsed.holdTransaksi)
  if (parsed.promo) promo.splice(0, promo.length, ...parsed.promo)
  if (parsed.wasteLog) wasteLog.splice(0, wasteLog.length, ...parsed.wasteLog)
  if (parsed.produkBundling) produkBundling.splice(0, produkBundling.length, ...parsed.produkBundling)
  if (parsed.shiftKasir) shiftKasir.splice(0, shiftKasir.length, ...parsed.shiftKasir)
  if (parsed.pelanggan) pelanggan.splice(0, pelanggan.length, ...parsed.pelanggan)
  if (parsed.tahunAjaran) tahunAjaran.splice(0, tahunAjaran.length, ...parsed.tahunAjaran)
  if (parsed.eventKalender) eventKalender.splice(0, eventKalender.length, ...parsed.eventKalender)
  if (parsed.kelas) kelas.splice(0, kelas.length, ...parsed.kelas)
  if (parsed.mataPelajaran) mataPelajaran.splice(0, mataPelajaran.length, ...parsed.mataPelajaran)
  if (parsed.pengajaranAssignment) pengajaranAssignment.splice(0, pengajaranAssignment.length, ...parsed.pengajaranAssignment)
  if (parsed.slotJadwal) slotJadwal.splice(0, slotJadwal.length, ...parsed.slotJadwal)
  if (parsed.absensiRecord) absensiRecord.splice(0, absensiRecord.length, ...parsed.absensiRecord)
  if (parsed.koreksiAbsensi) koreksiAbsensi.splice(0, koreksiAbsensi.length, ...parsed.koreksiAbsensi)
  if (parsed.bahanBaku) bahanBaku.splice(0, bahanBaku.length, ...parsed.bahanBaku)
  if (parsed.mutasiBahanBaku) mutasiBahanBaku.splice(0, mutasiBahanBaku.length, ...parsed.mutasiBahanBaku)
  if (parsed.resepProduksi) resepProduksi.splice(0, resepProduksi.length, ...parsed.resepProduksi)
  if (parsed.batchProduksi) batchProduksi.splice(0, batchProduksi.length, ...parsed.batchProduksi)
  if (parsed.orderMTO) orderMTO.splice(0, orderMTO.length, ...parsed.orderMTO)
  if (parsed.wasteLogProduksi) wasteLogProduksi.splice(0, wasteLogProduksi.length, ...parsed.wasteLogProduksi)
  if (parsed.nilaiSantri) nilaiSantri.splice(0, nilaiSantri.length, ...parsed.nilaiSantri)
  if (parsed.remedialRecord) remedialRecord.splice(0, remedialRecord.length, ...parsed.remedialRecord)
  if (parsed.jurnalKelas) jurnalKelas.splice(0, jurnalKelas.length, ...parsed.jurnalKelas)
  if (parsed.catatanAnekdot) catatanAnekdot.splice(0, catatanAnekdot.length, ...parsed.catatanAnekdot)
  if (parsed.statusRaporSantri) statusRaporSantri.splice(0, statusRaporSantri.length, ...parsed.statusRaporSantri)
  if (parsed.bankSoal) bankSoal.splice(0, bankSoal.length, ...parsed.bankSoal)
  if (parsed.ujianAkademik) ujianAkademik.splice(0, ujianAkademik.length, ...parsed.ujianAkademik)
  if (parsed.setoranHafalan) setoranHafalan.splice(0, setoranHafalan.length, ...parsed.setoranHafalan)
  if (parsed.ekskul) ekskul.splice(0, ekskul.length, ...parsed.ekskul)
  if (parsed.nilaiEkskul) nilaiEkskul.splice(0, nilaiEkskul.length, ...parsed.nilaiEkskul)
  if (parsed.rekorKenaikanKelas) rekorKenaikanKelas.splice(0, rekorKenaikanKelas.length, ...parsed.rekorKenaikanKelas)
  if (parsed.jobEkspor) jobEkspor.splice(0, jobEkspor.length, ...parsed.jobEkspor)
  if (parsed.supplier) supplier.splice(0, supplier.length, ...parsed.supplier)
  if (parsed.purchaseRequest) purchaseRequest.splice(0, purchaseRequest.length, ...parsed.purchaseRequest)
  if (parsed.purchaseRequestItem) purchaseRequestItem.splice(0, purchaseRequestItem.length, ...parsed.purchaseRequestItem)
  if (parsed.purchaseOrder) purchaseOrder.splice(0, purchaseOrder.length, ...parsed.purchaseOrder)
  if (parsed.purchaseOrderItem) purchaseOrderItem.splice(0, purchaseOrderItem.length, ...parsed.purchaseOrderItem)
  if (parsed.penerimaanBarang) penerimaanBarang.splice(0, penerimaanBarang.length, ...parsed.penerimaanBarang)
  if (parsed.penerimaanBarangItem) penerimaanBarangItem.splice(0, penerimaanBarangItem.length, ...parsed.penerimaanBarangItem)
  if (parsed.returSupplier) returSupplier.splice(0, returSupplier.length, ...parsed.returSupplier)
  if (parsed.returSupplierItem) returSupplierItem.splice(0, returSupplierItem.length, ...parsed.returSupplierItem)
  if (parsed.hutangDagang) hutangDagang.splice(0, hutangDagang.length, ...parsed.hutangDagang)
  if (parsed.pembayaranSupplier) pembayaranSupplier.splice(0, pembayaranSupplier.length, ...parsed.pembayaranSupplier)
  if (parsed.pembayaranSupplierDetail) pembayaranSupplierDetail.splice(0, pembayaranSupplierDetail.length, ...parsed.pembayaranSupplierDetail)
  if (parsed.metodePembayaranPG) metodePembayaranPG.splice(0, metodePembayaranPG.length, ...parsed.metodePembayaranPG)
  if (parsed.transaksiPG) transaksiPG.splice(0, transaksiPG.length, ...parsed.transaksiPG)
  if (parsed.reconciliationLog) reconciliationLog.splice(0, reconciliationLog.length, ...parsed.reconciliationLog)
  if (parsed.waitingList) waitingList.splice(0, waitingList.length, ...parsed.waitingList)
  if (parsed.ppsbAuditLog) ppsbAuditLog.splice(0, ppsbAuditLog.length, ...parsed.ppsbAuditLog)
  if (parsed.supportTicket) supportTicket.splice(0, supportTicket.length, ...parsed.supportTicket)
  if (parsed.ticketPercakapan) ticketPercakapan.splice(0, ticketPercakapan.length, ...parsed.ticketPercakapan)
  if (parsed.taskAssignment) taskAssignment.splice(0, taskAssignment.length, ...parsed.taskAssignment)
  if (parsed.taskSubtask) taskSubtask.splice(0, taskSubtask.length, ...parsed.taskSubtask)
  if (parsed.pengajuanPembatalan) pengajuanPembatalan.splice(0, pengajuanPembatalan.length, ...parsed.pengajuanPembatalan)
  if (parsed.logEkspor) logEkspor.splice(0, logEkspor.length, ...parsed.logEkspor)
  if (parsed.akunOrtu) akunOrtu.splice(0, akunOrtu.length, ...parsed.akunOrtu)
  if (parsed.pengajuanBeasiswa) pengajuanBeasiswa.splice(0, pengajuanBeasiswa.length, ...parsed.pengajuanBeasiswa)
  if (parsed.akunSantri) akunSantri.splice(0, akunSantri.length, ...parsed.akunSantri)
  if (parsed.programBeasiswa) programBeasiswa.splice(0, programBeasiswa.length, ...parsed.programBeasiswa)
  if (parsed.pengajuanBeasiswaFinance) pengajuanBeasiswaFinance.splice(0, pengajuanBeasiswaFinance.length, ...parsed.pengajuanBeasiswaFinance)
  if (parsed.penerimaanBeasiswaFinance) penerimaanBeasiswaFinance.splice(0, penerimaanBeasiswaFinance.length, ...parsed.penerimaanBeasiswaFinance)
  if (parsed.piutangNonSantri) piutangNonSantri.splice(0, piutangNonSantri.length, ...parsed.piutangNonSantri)
  if (parsed.pembayaranPiutang) pembayaranPiutang.splice(0, pembayaranPiutang.length, ...parsed.pembayaranPiutang)
  if (parsed.aturanDenda) aturanDenda.splice(0, aturanDenda.length, ...parsed.aturanDenda)
  if (parsed.dendaTagihan) dendaTagihan.splice(0, dendaTagihan.length, ...parsed.dendaTagihan)
  if (parsed.aturanNotifikasiWallet) aturanNotifikasiWallet.splice(0, aturanNotifikasiWallet.length, ...parsed.aturanNotifikasiWallet)
  if (parsed.jadwalLaporan) jadwalLaporan.splice(0, jadwalLaporan.length, ...parsed.jadwalLaporan)
  if (parsed.logPengirimanLaporan) logPengirimanLaporan.splice(0, logPengirimanLaporan.length, ...parsed.logPengirimanLaporan)
  if (parsed.anggaranOperasional) anggaranOperasional.splice(0, anggaranOperasional.length, ...parsed.anggaranOperasional)
  if (parsed.posAnggaranOps) posAnggaranOps.splice(0, posAnggaranOps.length, ...parsed.posAnggaranOps)
  if (parsed.programDonasi) programDonasi.splice(0, programDonasi.length, ...parsed.programDonasi)
  if (parsed.donatur) donatur.splice(0, donatur.length, ...parsed.donatur)
  if (parsed.transaksiDonasi) transaksiDonasi.splice(0, transaksiDonasi.length, ...parsed.transaksiDonasi)
  if (parsed.pengisianKasKecil) pengisianKasKecil.splice(0, pengisianKasKecil.length, ...parsed.pengisianKasKecil)
  if (parsed.pengeluaranKasKecil) pengeluaranKasKecil.splice(0, pengeluaranKasKecil.length, ...parsed.pengeluaranKasKecil)
  if (parsed.asrama) asrama.splice(0, asrama.length, ...parsed.asrama)
  if (parsed.kamar) kamar.splice(0, kamar.length, ...parsed.kamar)
  if (parsed.inventarisKamar) inventarisKamar.splice(0, inventarisKamar.length, ...parsed.inventarisKamar)
  if (parsed.alokasiKamar) alokasiKamar.splice(0, alokasiKamar.length, ...parsed.alokasiKamar)
  if (parsed.izinSantri) izinSantri.splice(0, izinSantri.length, ...parsed.izinSantri)
  if (parsed.qrGatePass) qrGatePass.splice(0, qrGatePass.length, ...parsed.qrGatePass)
  if (parsed.scanLog) scanLog.splice(0, scanLog.length, ...parsed.scanLog)
  if (parsed.kategoriPelanggaranConfig) kategoriPelanggaranConfig.splice(0, kategoriPelanggaranConfig.length, ...parsed.kategoriPelanggaranConfig)
  if (parsed.catatanPelanggaran) catatanPelanggaran.splice(0, catatanPelanggaran.length, ...parsed.catatanPelanggaran)
  if (parsed.catatanReward) catatanReward.splice(0, catatanReward.length, ...parsed.catatanReward)
  if (parsed.kegiatanAsrama) kegiatanAsrama.splice(0, kegiatanAsrama.length, ...parsed.kegiatanAsrama)
  if (parsed.presensiKegiatan) presensiKegiatan.splice(0, presensiKegiatan.length, ...parsed.presensiKegiatan)
  if (parsed.kunjunganUKS) kunjunganUKS.splice(0, kunjunganUKS.length, ...parsed.kunjunganUKS)
  if (parsed.stokObat) stokObat.splice(0, stokObat.length, ...parsed.stokObat)
  if (parsed.dataKesehatanSantri) dataKesehatanSantri.splice(0, dataKesehatanSantri.length, ...parsed.dataKesehatanSantri)
  if (parsed.paketKiriman) paketKiriman.splice(0, paketKiriman.length, ...parsed.paketKiriman)
  if (parsed.sinkronisasiNilaiSikap) sinkronisasiNilaiSikap.splice(0, sinkronisasiNilaiSikap.length, ...parsed.sinkronisasiNilaiSikap)
  if (parsed.laporanDarurat) laporanDarurat.splice(0, laporanDarurat.length, ...parsed.laporanDarurat)
  if (parsed.tamuAsrama) tamuAsrama.splice(0, tamuAsrama.length, ...parsed.tamuAsrama)
  if (parsed.migrasiTahunAjaran) migrasiTahunAjaran.splice(0, migrasiTahunAjaran.length, ...parsed.migrasiTahunAjaran)
  if (parsed.konfigurasiBoarding) konfigurasiBoarding.splice(0, konfigurasiBoarding.length, ...parsed.konfigurasiBoarding)
  if (parsed.karyawan) karyawan.splice(0, karyawan.length, ...parsed.karyawan)
  if (parsed.riwayatJabatan) riwayatJabatan.splice(0, riwayatJabatan.length, ...parsed.riwayatJabatan)
  if (parsed.dokumenKaryawan) dokumenKaryawan.splice(0, dokumenKaryawan.length, ...parsed.dokumenKaryawan)
  if (parsed.pelatihanKaryawan) pelatihanKaryawan.splice(0, pelatihanKaryawan.length, ...parsed.pelatihanKaryawan)
  if (parsed.akunKaryawan) akunKaryawan.splice(0, akunKaryawan.length, ...parsed.akunKaryawan)
  if (parsed.absensiKaryawan) absensiKaryawan.splice(0, absensiKaryawan.length, ...parsed.absensiKaryawan)
  if (parsed.pengajuanIzinKaryawan) pengajuanIzinKaryawan.splice(0, pengajuanIzinKaryawan.length, ...parsed.pengajuanIzinKaryawan)
  if (parsed.jenisCuti) jenisCuti.splice(0, jenisCuti.length, ...parsed.jenisCuti)
  if (parsed.saldoCuti) saldoCuti.splice(0, saldoCuti.length, ...parsed.saldoCuti)
  if (parsed.pengajuanCuti) pengajuanCuti.splice(0, pengajuanCuti.length, ...parsed.pengajuanCuti)
  if (parsed.komponenGaji) komponenGaji.splice(0, komponenGaji.length, ...parsed.komponenGaji)
  if (parsed.gajiPokokGolongan) gajiPokokGolongan.splice(0, gajiPokokGolongan.length, ...parsed.gajiPokokGolongan)
  if (parsed.komponenGajiKaryawan) komponenGajiKaryawan.splice(0, komponenGajiKaryawan.length, ...parsed.komponenGajiKaryawan)
  if (parsed.payrollPeriode) payrollPeriode.splice(0, payrollPeriode.length, ...parsed.payrollPeriode)
  if (parsed.slipGaji) slipGaji.splice(0, slipGaji.length, ...parsed.slipGaji)
  if (parsed.pengajuanResign) pengajuanResign.splice(0, pengajuanResign.length, ...parsed.pengajuanResign)
  if (parsed.kategoriAset) kategoriAset.splice(0, kategoriAset.length, ...parsed.kategoriAset)
  if (parsed.aset) aset.splice(0, aset.length, ...parsed.aset)
  if (parsed.mutasiAset) mutasiAset.splice(0, mutasiAset.length, ...parsed.mutasiAset)
  if (parsed.workOrderAset) workOrderAset.splice(0, workOrderAset.length, ...parsed.workOrderAset)
  if (parsed.laporanKerusakanBoarding) laporanKerusakanBoarding.splice(0, laporanKerusakanBoarding.length, ...parsed.laporanKerusakanBoarding)
  if (parsed.bookingFasilitas) bookingFasilitas.splice(0, bookingFasilitas.length, ...parsed.bookingFasilitas)
  if (parsed.penyusutanAset) penyusutanAset.splice(0, penyusutanAset.length, ...parsed.penyusutanAset)
  if (parsed.stasiunDapur) stasiunDapur.splice(0, stasiunDapur.length, ...parsed.stasiunDapur)
  if (parsed.konfigurasiKDS) konfigurasiKDS.splice(0, konfigurasiKDS.length, ...parsed.konfigurasiKDS)
  if (parsed.orderKDS) orderKDS.splice(0, orderKDS.length, ...parsed.orderKDS)
  if (parsed.itemOrderKDS) itemOrderKDS.splice(0, itemOrderKDS.length, ...parsed.itemOrderKDS)
  if (parsed.logAktivitasKDS) logAktivitasKDS.splice(0, logAktivitasKDS.length, ...parsed.logAktivitasKDS)
  if (parsed.riwayatKelas) riwayatKelas.splice(0, riwayatKelas.length, ...parsed.riwayatKelas)
  if (parsed.posCounter) posCounter.splice(0, posCounter.length, ...parsed.posCounter)
  if (parsed.modifierProduk) modifierProduk.splice(0, modifierProduk.length, ...mergeById(modifierProduk, parsed.modifierProduk))
  if (parsed.ratingSupplier) ratingSupplier.splice(0, ratingSupplier.length, ...parsed.ratingSupplier)
  if (parsed.templateOrderFavorit) templateOrderFavorit.splice(0, templateOrderFavorit.length, ...parsed.templateOrderFavorit)
  if (parsed.notaKredit) notaKredit.splice(0, notaKredit.length, ...parsed.notaKredit)
  if (parsed.templateProduksiHarian) templateProduksiHarian.splice(0, templateProduksiHarian.length, ...parsed.templateProduksiHarian)
  if (parsed.logEksekusiTemplate) logEksekusiTemplate.splice(0, logEksekusiTemplate.length, ...parsed.logEksekusiTemplate)
  if (parsed.kategoriKonten) kategoriKonten.splice(0, kategoriKonten.length, ...mergeById(kategoriKonten, parsed.kategoriKonten))
  if (parsed.tagKonten) tagKonten.splice(0, tagKonten.length, ...mergeById(tagKonten, parsed.tagKonten))
  if (parsed.mediaLibrary) mediaLibrary.splice(0, mediaLibrary.length, ...parsed.mediaLibrary)
  if (parsed.artikel) artikel.splice(0, artikel.length, ...mergeById(artikel, parsed.artikel))
  if (parsed.pengumumanCMS) pengumumanCMS.splice(0, pengumumanCMS.length, ...mergeById(pengumumanCMS, parsed.pengumumanCMS))
  if (parsed.statistikPesantren) statistikPesantren.splice(0, statistikPesantren.length, ...parsed.statistikPesantren)
  if (parsed.testimoniPesantren) testimoniPesantren.splice(0, testimoniPesantren.length, ...parsed.testimoniPesantren)
  if (parsed.keunggulanPesantren) keunggulanPesantren.splice(0, keunggulanPesantren.length, ...parsed.keunggulanPesantren)
  if (parsed.menuNavigasi) menuNavigasi.splice(0, menuNavigasi.length, ...parsed.menuNavigasi)
  if (parsed.siteConfig) siteConfig.splice(0, siteConfig.length, ...parsed.siteConfig)
  if (parsed.albumGaleri) albumGaleri.splice(0, albumGaleri.length, ...mergeById(albumGaleri, parsed.albumGaleri))
  if (parsed.fotoGaleri) fotoGaleri.splice(0, fotoGaleri.length, ...mergeById(fotoGaleri, parsed.fotoGaleri))
  if (parsed.bannerCMS) bannerCMS.splice(0, bannerCMS.length, ...mergeById(bannerCMS, parsed.bannerCMS))
  if (parsed.halamanStatis) halamanStatis.splice(0, halamanStatis.length, ...mergeById(halamanStatis, parsed.halamanStatis))
  if (parsed.redirectsCMS) redirectsCMS.splice(0, redirectsCMS.length, ...parsed.redirectsCMS)
  if (parsed.revisiHalaman) revisiHalaman.splice(0, revisiHalaman.length, ...parsed.revisiHalaman)
  if (parsed.logAktivitasCMS) logAktivitasCMS.splice(0, logAktivitasCMS.length, ...parsed.logAktivitasCMS)
  // Sync localStorage with full current state (migrates old data + persists new arrays)
  persistDb()
}
