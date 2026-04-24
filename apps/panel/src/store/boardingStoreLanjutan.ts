/**
 * boardingStoreLanjutan.ts — Batch 3–5
 * Kedisiplinan, Kegiatan, UKS, Paket, Cross Domain (Nilai Sikap, Laporan Darurat)
 *
 * Bukan store terpisah — di-spread ke useBoardingStore (Aturan #1).
 */

import { db, generateId, persistDb } from '@shared/index'
import type {
  KategoriPelanggaranConfig, CatatanPelanggaran, CatatanReward,
  KegiatanAsrama, PresensiKegiatan,
  KunjunganUKS, StokObat, DataKesehatanSantri,
  PaketKiriman,
  SinkronisasiNilaiSikap, LaporanDarurat,
  MigrasiTahunAjaran, KonfigurasiBoarding,
} from '@shared/types'

export interface BoardingLanjutanActions {
  // ─── Kedisiplinan
  getKategoriPelanggaran: () => KategoriPelanggaranConfig[]
  createKategoriPelanggaran: (data: Omit<KategoriPelanggaranConfig, 'id'>) => void
  updateKategoriPelanggaran: (id: string, data: Partial<Omit<KategoriPelanggaranConfig, 'id'>>) => void
  toggleKategoriAktif: (id: string) => void
  getPelanggaranBySantri: (santriId: string) => CatatanPelanggaran[]
  getPelanggaranByAsrama: (asramaId: string) => CatatanPelanggaran[]
  createPelanggaran: (data: Omit<CatatanPelanggaran, 'id' | 'createdAt'>) => void
  updateStatusSanksi: (id: string, status: CatatanPelanggaran['statusSanksi']) => void
  getRewardBySantri: (santriId: string) => CatatanReward[]
  createReward: (data: Omit<CatatanReward, 'id' | 'createdAt'>) => void
  getPoinNetBySantri: (santriId: string) => number
  // ─── Kegiatan
  getKegiatanByAsrama: (asramaId: string) => KegiatanAsrama[]
  createKegiatan: (data: Omit<KegiatanAsrama, 'id' | 'createdAt'>) => void
  updateKegiatan: (id: string, data: Partial<Omit<KegiatanAsrama, 'id' | 'createdAt'>>) => void
  updateStatusKegiatan: (id: string, status: KegiatanAsrama['status']) => void
  getPresensiByKegiatan: (kegiatanId: string) => PresensiKegiatan[]
  upsertPresensi: (kegiatanId: string, santriId: string, status: PresensiKegiatan['status'], keterangan?: string) => void
  bulkUpsertPresensi: (kegiatanId: string, entries: { santriId: string; status: PresensiKegiatan['status']; keterangan?: string }[]) => void
  // ─── Kesehatan UKS
  getKunjunganByAsrama: (asramaId: string) => KunjunganUKS[]
  getKunjunganBySantri: (santriId: string) => KunjunganUKS[]
  createKunjungan: (data: Omit<KunjunganUKS, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateStatusKunjungan: (id: string, status: KunjunganUKS['status'], rujukanKe?: string) => void
  getStokObat: () => StokObat[]
  updateStokObat: (id: string, delta: number, updatedBy: string) => void
  upsertStokObat: (data: Omit<StokObat, 'id' | 'updatedAt'>) => void
  getDataKesehatan: (santriId: string) => DataKesehatanSantri | undefined
  upsertDataKesehatan: (santriId: string, data: Omit<DataKesehatanSantri, 'id' | 'santriId' | 'updatedAt'>) => void
  // ─── Paket Kiriman
  getPaketByAsrama: (asramaId: string) => PaketKiriman[]
  getPaketByStatus: (status: PaketKiriman['status']) => PaketKiriman[]
  createPaket: (data: Omit<PaketKiriman, 'id' | 'createdAt' | 'updatedAt'>) => void
  konfirmasiPengambilan: (id: string, diambilOleh: string) => void
  // ─── Sinkronisasi Nilai Sikap
  getSinkronisasiByAsrama: (asramaId: string) => SinkronisasiNilaiSikap[]
  kirimNilaiSikapKeAkademik: (data: Omit<SinkronisasiNilaiSikap, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateStatusSinkronisasi: (id: string, status: SinkronisasiNilaiSikap['status']) => void
  // ─── Laporan Darurat
  getLaporanDaruratByAsrama: (asramaId: string) => LaporanDarurat[]
  createLaporanDarurat: (data: Omit<LaporanDarurat, 'id' | 'createdAt' | 'updatedAt'>) => void
  tanganiLaporanDarurat: (id: string, penangananOleh: string, catatanPenanganan: string) => void
  selesaikanLaporan: (id: string) => void
  // ─── Migrasi Tahun Ajaran
  getMigrasi: () => MigrasiTahunAjaran[]
  // ─── Konfigurasi Boarding
  getKonfigurasi: () => KonfigurasiBoarding
  updateKonfigurasi: (data: Partial<Omit<KonfigurasiBoarding, 'id'>>) => void
}

export const boardingLanjutanActions: BoardingLanjutanActions = {
  // ─── Kedisiplinan
  getKategoriPelanggaran: () => db.kategoriPelanggaranConfig,

  createKategoriPelanggaran(data) {
    db.kategoriPelanggaranConfig.push({ ...data, id: generateId('kpc') })
    persistDb()
  },

  updateKategoriPelanggaran(id, data) {
    const idx = db.kategoriPelanggaranConfig.findIndex(k => k.id === id)
    if (idx === -1) return
    db.kategoriPelanggaranConfig[idx] = { ...db.kategoriPelanggaranConfig[idx], ...data }
    persistDb()
  },

  toggleKategoriAktif(id) {
    const idx = db.kategoriPelanggaranConfig.findIndex(k => k.id === id)
    if (idx === -1) return
    db.kategoriPelanggaranConfig[idx].isAktif = !db.kategoriPelanggaranConfig[idx].isAktif
    persistDb()
  },

  getPelanggaranBySantri: (santriId) => db.catatanPelanggaran.filter(p => p.santriId === santriId),
  getPelanggaranByAsrama: (asramaId) => db.catatanPelanggaran.filter(p => p.asramaId === asramaId),

  createPelanggaran(data) {
    db.catatanPelanggaran.push({ ...data, id: generateId('plg'), createdAt: new Date().toISOString() })
    persistDb()
  },

  updateStatusSanksi(id, status) {
    const idx = db.catatanPelanggaran.findIndex(p => p.id === id)
    if (idx === -1) return
    db.catatanPelanggaran[idx].statusSanksi = status
    persistDb()
  },

  getRewardBySantri: (santriId) => db.catatanReward.filter(r => r.santriId === santriId),

  createReward(data) {
    db.catatanReward.push({ ...data, id: generateId('rwd'), createdAt: new Date().toISOString() })
    persistDb()
  },

  getPoinNetBySantri(santriId) {
    const poinPelanggaran = db.catatanPelanggaran
      .filter(p => p.santriId === santriId && p.statusSanksi !== 'DIBATALKAN')
      .reduce((sum, p) => sum + p.poin, 0)
    const poinReward = db.catatanReward
      .filter(r => r.santriId === santriId)
      .reduce((sum, r) => sum + r.poin, 0)
    return poinReward - poinPelanggaran
  },

  // ─── Kegiatan
  getKegiatanByAsrama: (asramaId) => db.kegiatanAsrama.filter(k => k.asramaId === asramaId),

  createKegiatan(data) {
    db.kegiatanAsrama.push({ ...data, id: generateId('keg'), createdAt: new Date().toISOString() })
    persistDb()
  },

  updateKegiatan(id, data) {
    const idx = db.kegiatanAsrama.findIndex(k => k.id === id)
    if (idx === -1) return
    db.kegiatanAsrama[idx] = { ...db.kegiatanAsrama[idx], ...data }
    persistDb()
  },

  updateStatusKegiatan(id, status) {
    const idx = db.kegiatanAsrama.findIndex(k => k.id === id)
    if (idx === -1) return
    db.kegiatanAsrama[idx].status = status
    persistDb()
  },

  getPresensiByKegiatan: (kegiatanId) => db.presensiKegiatan.filter(p => p.kegiatanId === kegiatanId),

  upsertPresensi(kegiatanId, santriId, status, keterangan) {
    const existing = db.presensiKegiatan.find(p => p.kegiatanId === kegiatanId && p.santriId === santriId)
    if (existing) { existing.status = status; existing.keterangan = keterangan }
    else db.presensiKegiatan.push({ id: generateId('prk'), kegiatanId, santriId, status, keterangan, createdAt: new Date().toISOString() })
    persistDb()
  },

  bulkUpsertPresensi(kegiatanId, entries) {
    for (const entry of entries) {
      const existing = db.presensiKegiatan.find(p => p.kegiatanId === kegiatanId && p.santriId === entry.santriId)
      if (existing) { existing.status = entry.status; existing.keterangan = entry.keterangan }
      else db.presensiKegiatan.push({ id: generateId('prk'), kegiatanId, santriId: entry.santriId, status: entry.status, keterangan: entry.keterangan, createdAt: new Date().toISOString() })
    }
    persistDb()
  },

  // ─── Kesehatan UKS
  getKunjunganByAsrama: (asramaId) => db.kunjunganUKS.filter(k => k.asramaId === asramaId),
  getKunjunganBySantri: (santriId) => db.kunjunganUKS.filter(k => k.santriId === santriId),

  createKunjungan(data) {
    const now = new Date().toISOString()
    db.kunjunganUKS.push({ ...data, id: generateId('uks'), createdAt: now, updatedAt: now })
    persistDb()
  },

  updateStatusKunjungan(id, status, rujukanKe) {
    const idx = db.kunjunganUKS.findIndex(k => k.id === id)
    if (idx === -1) return
    db.kunjunganUKS[idx] = { ...db.kunjunganUKS[idx], status, rujukanKe, updatedAt: new Date().toISOString() }
    persistDb()
  },

  getStokObat: () => db.stokObat,

  updateStokObat(id, delta, updatedBy) {
    const idx = db.stokObat.findIndex(o => o.id === id)
    if (idx === -1) return
    db.stokObat[idx].stok = Math.max(0, db.stokObat[idx].stok + delta)
    db.stokObat[idx].updatedAt = new Date().toISOString()
    db.stokObat[idx].updatedBy = updatedBy
    persistDb()
  },

  upsertStokObat(data) {
    const existing = db.stokObat.find(o => o.namaObat.toLowerCase() === data.namaObat.toLowerCase())
    if (existing) { Object.assign(existing, { ...data, updatedAt: new Date().toISOString() }) }
    else db.stokObat.push({ ...data, id: generateId('obat'), updatedAt: new Date().toISOString() })
    persistDb()
  },

  getDataKesehatan: (santriId) => db.dataKesehatanSantri.find(d => d.santriId === santriId),

  upsertDataKesehatan(santriId, data) {
    const existing = db.dataKesehatanSantri.find(d => d.santriId === santriId)
    const now = new Date().toISOString()
    if (existing) { Object.assign(existing, { ...data, updatedAt: now }) }
    else db.dataKesehatanSantri.push({ ...data, id: generateId('dks'), santriId, updatedAt: now })
    persistDb()
  },

  // ─── Paket Kiriman
  getPaketByAsrama: (asramaId) => db.paketKiriman.filter(p => p.asramaId === asramaId),
  getPaketByStatus: (status) => db.paketKiriman.filter(p => p.status === status),

  createPaket(data) {
    const now = new Date().toISOString()
    db.paketKiriman.push({ ...data, id: generateId('pkt'), createdAt: now, updatedAt: now })
    persistDb()
  },

  konfirmasiPengambilan(id, diambilOleh) {
    const idx = db.paketKiriman.findIndex(p => p.id === id)
    if (idx === -1) return
    const now = new Date().toISOString()
    db.paketKiriman[idx] = { ...db.paketKiriman[idx], status: 'SUDAH_DIAMBIL', tanggalDiambil: now.slice(0, 10), diambilOleh, updatedAt: now }
    persistDb()
  },

  // ─── Sinkronisasi Nilai Sikap
  getSinkronisasiByAsrama: (asramaId) => db.sinkronisasiNilaiSikap.filter(s => s.asramaId === asramaId),

  kirimNilaiSikapKeAkademik(data) {
    const now = new Date().toISOString()
    const existing = db.sinkronisasiNilaiSikap.find(
      s => s.santriId === data.santriId && s.semester === data.semester && s.tahunAjaran === data.tahunAjaran
    )
    if (existing) { Object.assign(existing, { ...data, status: 'DIKIRIM', updatedAt: now }) }
    else db.sinkronisasiNilaiSikap.push({ ...data, id: generateId('sns'), createdAt: now, updatedAt: now })
    persistDb()
  },

  updateStatusSinkronisasi(id, status) {
    const idx = db.sinkronisasiNilaiSikap.findIndex(s => s.id === id)
    if (idx === -1) return
    db.sinkronisasiNilaiSikap[idx] = { ...db.sinkronisasiNilaiSikap[idx], status, updatedAt: new Date().toISOString() }
    persistDb()
  },

  // ─── Laporan Darurat
  getLaporanDaruratByAsrama: (asramaId) => db.laporanDarurat.filter(l => l.asramaId === asramaId),

  createLaporanDarurat(data) {
    const now = new Date().toISOString()
    db.laporanDarurat.push({ ...data, id: generateId('ld'), createdAt: now, updatedAt: now })
    persistDb()
  },

  tanganiLaporanDarurat(id, penangananOleh, catatanPenanganan) {
    const idx = db.laporanDarurat.findIndex(l => l.id === id)
    if (idx === -1) return
    db.laporanDarurat[idx] = { ...db.laporanDarurat[idx], status: 'DITANGANI', penangananOleh, catatanPenanganan, updatedAt: new Date().toISOString() }
    persistDb()
  },

  selesaikanLaporan(id) {
    const idx = db.laporanDarurat.findIndex(l => l.id === id)
    if (idx === -1) return
    db.laporanDarurat[idx] = { ...db.laporanDarurat[idx], status: 'SELESAI', updatedAt: new Date().toISOString() }
    persistDb()
  },

  // ─── Migrasi Tahun Ajaran
  getMigrasi: () => db.migrasiTahunAjaran,

  // ─── Konfigurasi Boarding
  getKonfigurasi: () => db.konfigurasiBoarding[0] ?? {
    id: 'kfg-boarding-001', thresholdTeguran: 10, thresholdPanggilOrtu: 30, thresholdSkorsing: 50,
    maxIzinPerBulan: 2, maxDurasiIzin: 3, alergiUmum: [], updatedAt: '', updatedBy: '',
  },

  updateKonfigurasi(data) {
    const now = new Date().toISOString()
    if (db.konfigurasiBoarding.length === 0) {
      db.konfigurasiBoarding.push({
        id: 'kfg-boarding-001', thresholdTeguran: 10, thresholdPanggilOrtu: 30, thresholdSkorsing: 50,
        maxIzinPerBulan: 2, maxDurasiIzin: 3, alergiUmum: [],
        ...data, updatedAt: now, updatedBy: data.updatedBy ?? 'staf-001',
      })
    } else {
      Object.assign(db.konfigurasiBoarding[0], { ...data, updatedAt: now })
    }
    persistDb()
  },
}
