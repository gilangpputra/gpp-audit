import { create } from 'zustand'
import { db } from '@shared/index'
import { persistDb, generateId } from '@shared/index'
import type {
  KategoriAset, Aset, MutasiAset, WorkOrderAset,
  StatusAset, StatusWorkOrder, StatusBooking, BookingFasilitas, PenyusutanAset,
} from '@shared/types'

interface AsetStore {
  // Kategori
  addKategoriAset: (data: Omit<KategoriAset, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateKategoriAset: (id: string, data: Partial<KategoriAset>) => void
  toggleKategoriAset: (id: string) => void

  // Aset
  addAset: (data: Omit<Aset, 'id' | 'kodeAset' | 'createdAt' | 'updatedAt'>) => string
  updateAset: (id: string, data: Partial<Aset>, updatedBy: string) => void
  updateStatusAset: (id: string, status: StatusAset, alasan: string, updatedBy: string) => void

  // Mutasi
  addMutasiAset: (data: Omit<MutasiAset, 'id' | 'createdAt'>) => void

  // Work Order
  buatWorkOrder: (data: Omit<WorkOrderAset, 'id' | 'createdAt' | 'updatedAt'>) => string
  updateStatusWO: (woId: string, status: StatusWorkOrder, params?: {
    teknisiId?: string
    tanggalMulai?: string
    catatanTeknisi?: string
    biayaPerbaikan?: number
    alasanBatal?: string
  }) => void
  buatWOdariBoardingLaporan: (laporanId: string, data: Partial<WorkOrderAset>, createdBy: string) => string

  // Booking
  addBookingFasilitas: (data: Omit<BookingFasilitas, 'id' | 'createdAt' | 'updatedAt'>) => string
  updateStatusBooking: (bookingId: string, status: StatusBooking, params?: {
    alasanTolak?: string
    catatanAdmin?: string
  }) => void

  // Penyusutan
  generatePenyusutan: (periode: string) => number
}

export const useAsetStore = create<AsetStore>(() => ({
  // ── KATEGORI ─────────────────────────────────────────────────────────────────

  addKategoriAset(data) {
    const now = new Date().toISOString()
    db.kategoriAset.push({ ...data, id: generateId('kat'), createdAt: now, updatedAt: now })
    persistDb()
  },

  updateKategoriAset(id, data) {
    const idx = db.kategoriAset.findIndex(k => k.id === id)
    if (idx === -1) return
    db.kategoriAset[idx] = { ...db.kategoriAset[idx], ...data, updatedAt: new Date().toISOString() }
    persistDb()
  },

  toggleKategoriAset(id) {
    const kat = db.kategoriAset.find(k => k.id === id)
    if (!kat) return
    if (kat.isAktif) {
      const asetAktif = db.aset.filter(a => a.kategoriId === id && a.status === 'AKTIF').length
      if (asetAktif > 0) {
        throw new Error(`Tidak dapat menonaktifkan: ${asetAktif} aset aktif masih menggunakan kategori ini.`)
      }
    }
    kat.isAktif = !kat.isAktif
    kat.updatedAt = new Date().toISOString()
    persistDb()
  },

  // ── ASET ─────────────────────────────────────────────────────────────────────

  addAset(data) {
    const kat = db.kategoriAset.find(k => k.id === data.kategoriId)
    const kodePrefix = kat?.kodeKategori ?? 'AST'
    const countInKat = db.aset.filter(a => a.kategoriId === data.kategoriId).length
    const seq = String(countInKat + 1).padStart(3, '0')
    const kodeAset = `${kodePrefix}-${seq}`
    const now = new Date().toISOString()
    const id = generateId('aset')
    db.aset.push({ ...data, id, kodeAset, createdAt: now, updatedAt: now })
    persistDb()
    return id
  },

  updateAset(id, data, updatedBy) {
    const idx = db.aset.findIndex(a => a.id === id)
    if (idx === -1) return
    const old = db.aset[idx]
    const now = new Date().toISOString()
    const lokasiChanged = data.lokasi && data.lokasi !== old.lokasi
    const pjChanged = data.penanggungJawab && data.penanggungJawab !== old.penanggungJawab
    db.aset[idx] = { ...old, ...data, updatedAt: now }
    if (lokasiChanged || pjChanged) {
      db.mutasiAset.push({
        id: generateId('mut'),
        asetId: id,
        lokasiLama: old.lokasi,
        lokasiBaru: data.lokasi ?? old.lokasi,
        penanggungJawabLama: old.penanggungJawab,
        penanggungJawabBaru: data.penanggungJawab ?? old.penanggungJawab,
        alasan: 'Perubahan via form edit aset',
        tanggalMutasi: now.slice(0, 10),
        createdBy: updatedBy,
        createdAt: now,
      })
    }
    persistDb()
  },

  updateStatusAset(id, status, _alasan, _updatedBy) {
    const idx = db.aset.findIndex(a => a.id === id)
    if (idx === -1) return
    db.aset[idx].status = status
    db.aset[idx].updatedAt = new Date().toISOString()
    persistDb()
  },

  // ── MUTASI ───────────────────────────────────────────────────────────────────

  addMutasiAset(data) {
    db.mutasiAset.push({ ...data, id: generateId('mut'), createdAt: new Date().toISOString() })
    persistDb()
  },

  // ── WORK ORDER ───────────────────────────────────────────────────────────────

  buatWorkOrder(data) {
    const now = new Date().toISOString()
    const id = generateId('wo')
    db.workOrderAset.push({ ...data, id, createdAt: now, updatedAt: now })
    if (data.tipe === 'KOREKTIF') {
      const asetIdx = db.aset.findIndex(a => a.id === data.asetId)
      if (asetIdx !== -1 && db.aset[asetIdx].status === 'AKTIF') {
        db.aset[asetIdx].status = 'DALAM_PERBAIKAN'
        db.aset[asetIdx].updatedAt = now
      }
    }
    persistDb()
    return id
  },

  updateStatusWO(woId, status, params = {}) {
    const idx = db.workOrderAset.findIndex(w => w.id === woId)
    if (idx === -1) throw new Error('Work Order tidak ditemukan')
    const wo = db.workOrderAset[idx]
    const now = new Date().toISOString()

    const valid: Record<StatusWorkOrder, StatusWorkOrder[]> = {
      DIAJUKAN:       ['DITERIMA', 'DIBATALKAN'],
      DITERIMA:       ['DALAM_PERBAIKAN', 'DIBATALKAN'],
      DALAM_PERBAIKAN:['SELESAI', 'DIBATALKAN'],
      SELESAI:        ['DIVERIFIKASI', 'DIBATALKAN'],
      DIVERIFIKASI:   [],
      DIBATALKAN:     [],
    }
    if (!valid[wo.status].includes(status)) {
      throw new Error(`Transisi ${wo.status} → ${status} tidak diizinkan`)
    }

    db.workOrderAset[idx] = {
      ...wo,
      status,
      teknisiId: params.teknisiId ?? wo.teknisiId,
      tanggalMulai: params.tanggalMulai ?? wo.tanggalMulai,
      catatanTeknisi: params.catatanTeknisi ?? wo.catatanTeknisi,
      biayaPerbaikan: params.biayaPerbaikan ?? wo.biayaPerbaikan,
      tanggalSelesai: status === 'SELESAI' ? now : wo.tanggalSelesai,
      updatedAt: now,
    }

    // Restore aset status when WO selesai or dibatalkan
    if (status === 'SELESAI' || status === 'DIBATALKAN') {
      const asetIdx = db.aset.findIndex(a => a.id === wo.asetId)
      if (asetIdx !== -1 && db.aset[asetIdx].status === 'DALAM_PERBAIKAN') {
        db.aset[asetIdx].status = 'AKTIF'
        db.aset[asetIdx].updatedAt = now
      }
      // Sync laporan kerusakan boarding
      if (wo.refLaporanBoardingId && status === 'SELESAI') {
        const lkbIdx = db.laporanKerusakanBoarding.findIndex(l => l.id === wo.refLaporanBoardingId)
        if (lkbIdx !== -1) {
          db.laporanKerusakanBoarding[lkbIdx].status = 'SELESAI'
          db.laporanKerusakanBoarding[lkbIdx].updatedAt = now
        }
      }
      if (wo.refLaporanBoardingId && status === 'DIBATALKAN') {
        const lkbIdx = db.laporanKerusakanBoarding.findIndex(l => l.id === wo.refLaporanBoardingId)
        if (lkbIdx !== -1) {
          db.laporanKerusakanBoarding[lkbIdx].status = 'MENUNGGU'
          db.laporanKerusakanBoarding[lkbIdx].updatedAt = now
        }
      }
    }
    persistDb()
  },

  buatWOdariBoardingLaporan(laporanId, data, createdBy) {
    const lkbIdx = db.laporanKerusakanBoarding.findIndex(l => l.id === laporanId)
    if (lkbIdx === -1) throw new Error('Laporan boarding tidak ditemukan')
    const laporan = db.laporanKerusakanBoarding[lkbIdx]
    if (laporan.status !== 'MENUNGGU') throw new Error('Laporan sudah dalam proses atau selesai')

    const now = new Date().toISOString()
    const id = generateId('wo')
    const wo: WorkOrderAset = {
      id,
      asetId: laporan.asetId ?? '',
      tipe: 'KOREKTIF',
      prioritas: 'SEDANG',
      status: 'DIAJUKAN',
      judulKerusakan: `Laporan Boarding: ${laporan.namaBarang}`,
      deskripsiKerusakan: laporan.deskripsi,
      refLaporanBoardingId: laporanId,
      createdBy,
      createdAt: now,
      updatedAt: now,
      ...data,
    }
    db.workOrderAset.push(wo)
    db.laporanKerusakanBoarding[lkbIdx].status = 'DALAM_PERBAIKAN'
    db.laporanKerusakanBoarding[lkbIdx].updatedAt = now

    if (laporan.asetId) {
      const asetIdx = db.aset.findIndex(a => a.id === laporan.asetId)
      if (asetIdx !== -1 && db.aset[asetIdx].status === 'AKTIF') {
        db.aset[asetIdx].status = 'DALAM_PERBAIKAN'
        db.aset[asetIdx].updatedAt = now
      }
    }
    persistDb()
    return id
  },

  // ── BOOKING ──────────────────────────────────────────────────────────────────

  addBookingFasilitas(data) {
    // Cek konflik waktu
    const konflik = db.bookingFasilitas.find(b =>
      b.asetId === data.asetId &&
      b.tanggal === data.tanggal &&
      (b.status === 'DISETUJUI' || b.status === 'BERJALAN') &&
      b.jamMulai < data.jamSelesai &&
      data.jamMulai < b.jamSelesai
    )
    if (konflik) {
      throw new Error(`Fasilitas sudah dipesan pada ${konflik.jamMulai}–${konflik.jamSelesai} (${konflik.keperluan})`)
    }
    const now = new Date().toISOString()
    const id = generateId('book')
    db.bookingFasilitas.push({ ...data, id, status: 'MENUNGGU', createdAt: now, updatedAt: now })
    persistDb()
    return id
  },

  updateStatusBooking(bookingId, status, params = {}) {
    const idx = db.bookingFasilitas.findIndex(b => b.id === bookingId)
    if (idx === -1) return
    db.bookingFasilitas[idx] = {
      ...db.bookingFasilitas[idx],
      status,
      alasanTolak: params.alasanTolak ?? db.bookingFasilitas[idx].alasanTolak,
      catatanAdmin: params.catatanAdmin ?? db.bookingFasilitas[idx].catatanAdmin,
      updatedAt: new Date().toISOString(),
    }
    persistDb()
  },

  // ── PENYUSUTAN ───────────────────────────────────────────────────────────────

  generatePenyusutan(periode) {
    const asetAktif = db.aset.filter(a => a.status === 'AKTIF')
    let count = 0
    for (const a of asetAktif) {
      const sudahAda = db.penyusutanAset.some(p => p.asetId === a.id && p.periode === periode)
      if (sudahAda) continue

      // Formula garis lurus per bulan
      const penyusutanBulan = Math.round((a.nilaiPerolehan - a.nilaiSisa) / (a.masaManfaat * 12))
      const akuSebelumnya = db.penyusutanAset
        .filter(p => p.asetId === a.id && p.periode < periode)
        .reduce((sum, p) => sum + p.nilaiPenyusutan, 0)
      const akumulasi = akuSebelumnya + penyusutanBulan
      const nilaiBuku = Math.max(a.nilaiPerolehan - akumulasi, a.nilaiSisa)

      db.penyusutanAset.push({
        id: generateId('pys'),
        asetId: a.id,
        periode,
        nilaiPenyusutan: penyusutanBulan,
        akumulasiPenyusutan: akumulasi,
        nilaiBuku,
        status: 'DIHITUNG',
        createdAt: new Date().toISOString(),
      })
      count++
    }
    persistDb()
    return count
  },
}))
