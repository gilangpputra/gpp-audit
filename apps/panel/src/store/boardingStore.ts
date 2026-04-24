import { create } from 'zustand'
import { db } from '@shared/index'
import { persistDb, generateId } from '@shared/index'
import type { Asrama, Kamar, InventarisKamar, AlokasiKamar, KondisiBarang, IzinSantri, QRGatePass, ScanLog } from '@shared/types'
import { boardingLanjutanActions, BoardingLanjutanActions } from './boardingStoreLanjutan'

interface BoardingBaseState {
  // ─── Asrama
  getAsrama: () => Asrama[]
  getAsramaById: (id: string) => Asrama | undefined
  createAsrama: (data: Omit<Asrama, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateAsrama: (id: string, data: Partial<Omit<Asrama, 'id' | 'createdAt'>>) => void
  toggleAsramaAktif: (id: string) => void
  // ─── Kamar
  getKamar: () => Kamar[]
  getKamarByAsrama: (asramaId: string) => Kamar[]
  getKamarById: (id: string) => Kamar | undefined
  createKamar: (data: Omit<Kamar, 'id' | 'createdAt'>) => void
  updateKamar: (id: string, data: Partial<Omit<Kamar, 'id' | 'createdAt'>>) => void
  toggleKamarAktif: (id: string) => void
  // ─── Inventaris Kamar
  getInventarisByKamar: (kamarId: string) => InventarisKamar[]
  upsertInventaris: (kamarId: string, namaBarang: string, jumlah: number, kondisi: KondisiBarang, keterangan: string | undefined, updatedBy: string) => void
  deleteInventaris: (id: string) => void
  // ─── Alokasi Kamar
  getAlokasiAktif: () => AlokasiKamar[]
  getAlokasiByKamar: (kamarId: string) => AlokasiKamar[]
  getAlokasiByAsrama: (asramaId: string) => AlokasiKamar[]
  getAlokasiAktifBySantri: (santriId: string) => AlokasiKamar | undefined
  alokasiSantri: (data: Omit<AlokasiKamar, 'id' | 'createdAt' | 'updatedAt'>) => void
  pindahKamar: (alokasiId: string, kamarIdBaru: string, asramaIdBaru: string, keterangan: string, createdBy: string) => void
  keluarAsrama: (alokasiId: string, keterangan?: string) => void
  // ─── Izin
  getIzinSantri: () => IzinSantri[]
  getIzinByStatus: (status: IzinSantri['status']) => IzinSantri[]
  getIzinAktifBySantri: (santriId: string) => IzinSantri | undefined
  createIzin: (data: Omit<IzinSantri, 'id' | 'createdAt' | 'updatedAt'>) => string
  updateStatusIzin: (izinId: string, status: IzinSantri['status'], extra?: Partial<IzinSantri>) => void
  konfirmasiKembali: (izinId: string) => void
  generateGatePass: (izinId: string, santriId: string) => { keluar: QRGatePass; masuk: QRGatePass }
  scanGatePass: (kode: string, petugas: string) => { ok: boolean; message: string }
  getScanLog: () => ScanLog[]
}

type BoardingState = BoardingBaseState & BoardingLanjutanActions

export const useBoardingStore = create<BoardingState>(() => ({
  // ─── Asrama
  getAsrama: () => db.asrama,
  getAsramaById: (id) => db.asrama.find(a => a.id === id),

  createAsrama: (data) => {
    const now = new Date().toISOString()
    db.asrama.push({ ...data, id: generateId('asrama'), createdAt: now, updatedAt: now })
    persistDb()
  },

  updateAsrama: (id, data) => {
    const idx = db.asrama.findIndex(a => a.id === id)
    if (idx === -1) return
    db.asrama[idx] = { ...db.asrama[idx], ...data, updatedAt: new Date().toISOString() }
    persistDb()
  },

  toggleAsramaAktif: (id) => {
    const idx = db.asrama.findIndex(a => a.id === id)
    if (idx === -1) return
    db.asrama[idx] = { ...db.asrama[idx], isAktif: !db.asrama[idx].isAktif, updatedAt: new Date().toISOString() }
    persistDb()
  },

  // ─── Kamar
  getKamar: () => db.kamar,
  getKamarByAsrama: (asramaId) => db.kamar.filter(k => k.asramaId === asramaId),
  getKamarById: (id) => db.kamar.find(k => k.id === id),

  createKamar: (data) => {
    db.kamar.push({ ...data, id: generateId('kamar'), createdAt: new Date().toISOString() })
    persistDb()
  },

  updateKamar: (id, data) => {
    const idx = db.kamar.findIndex(k => k.id === id)
    if (idx === -1) return
    db.kamar[idx] = { ...db.kamar[idx], ...data }
    persistDb()
  },

  toggleKamarAktif: (id) => {
    const idx = db.kamar.findIndex(k => k.id === id)
    if (idx === -1) return
    db.kamar[idx] = { ...db.kamar[idx], isAktif: !db.kamar[idx].isAktif }
    persistDb()
  },

  // ─── Inventaris
  getInventarisByKamar: (kamarId) => db.inventarisKamar.filter(i => i.kamarId === kamarId),

  upsertInventaris: (kamarId, namaBarang, jumlah, kondisi, keterangan, updatedBy) => {
    const now = new Date().toISOString()
    const existing = db.inventarisKamar.find(i => i.kamarId === kamarId && i.namaBarang === namaBarang)
    if (existing) {
      Object.assign(existing, { jumlah, kondisi, keterangan, updatedAt: now, updatedBy })
    } else {
      db.inventarisKamar.push({ id: generateId('inv'), kamarId, namaBarang, jumlah, kondisi, keterangan, updatedAt: now, updatedBy })
    }
    persistDb()
  },

  deleteInventaris: (id) => {
    const idx = db.inventarisKamar.findIndex(i => i.id === id)
    if (idx !== -1) { db.inventarisKamar.splice(idx, 1); persistDb() }
  },

  // ─── Alokasi
  getAlokasiAktif: () => db.alokasiKamar.filter(a => a.status === 'AKTIF'),
  getAlokasiByKamar: (kamarId) => db.alokasiKamar.filter(a => a.kamarId === kamarId && a.status === 'AKTIF'),
  getAlokasiByAsrama: (asramaId) => db.alokasiKamar.filter(a => a.asramaId === asramaId && a.status === 'AKTIF'),
  getAlokasiAktifBySantri: (santriId) => db.alokasiKamar.find(a => a.santriId === santriId && a.status === 'AKTIF'),

  alokasiSantri: (data) => {
    const now = new Date().toISOString()
    const existing = db.alokasiKamar.find(a => a.santriId === data.santriId && a.status === 'AKTIF')
    if (existing) return
    db.alokasiKamar.push({ ...data, id: generateId('alok'), createdAt: now, updatedAt: now })
    const kamarIdx = db.kamar.findIndex(k => k.id === data.kamarId)
    if (kamarIdx !== -1) db.kamar[kamarIdx].jumlahIsi += 1
    persistDb()
  },

  pindahKamar: (alokasiId, kamarIdBaru, asramaIdBaru, keterangan, createdBy) => {
    const now = new Date().toISOString()
    const idx = db.alokasiKamar.findIndex(a => a.id === alokasiId)
    if (idx === -1) return
    const lama = db.alokasiKamar[idx]
    db.alokasiKamar[idx] = { ...lama, status: 'PINDAH', tanggalKeluar: now, keterangan, updatedAt: now }
    const kamarLamaIdx = db.kamar.findIndex(k => k.id === lama.kamarId)
    if (kamarLamaIdx !== -1) db.kamar[kamarLamaIdx].jumlahIsi = Math.max(0, db.kamar[kamarLamaIdx].jumlahIsi - 1)
    db.alokasiKamar.push({
      id: generateId('alok'), santriId: lama.santriId,
      kamarId: kamarIdBaru, asramaId: asramaIdBaru,
      tanggalMasuk: now, status: 'AKTIF',
      keterangan: `Pindah dari ${lama.kamarId}`,
      createdBy, createdAt: now, updatedAt: now,
    })
    const kamarBaruIdx = db.kamar.findIndex(k => k.id === kamarIdBaru)
    if (kamarBaruIdx !== -1) db.kamar[kamarBaruIdx].jumlahIsi += 1
    persistDb()
  },

  keluarAsrama: (alokasiId, keterangan) => {
    const now = new Date().toISOString()
    const idx = db.alokasiKamar.findIndex(a => a.id === alokasiId)
    if (idx === -1) return
    const lama = db.alokasiKamar[idx]
    db.alokasiKamar[idx] = { ...lama, status: 'KELUAR', tanggalKeluar: now, keterangan: keterangan ?? 'Keluar asrama', updatedAt: now }
    const kamarIdx = db.kamar.findIndex(k => k.id === lama.kamarId)
    if (kamarIdx !== -1) db.kamar[kamarIdx].jumlahIsi = Math.max(0, db.kamar[kamarIdx].jumlahIsi - 1)
    persistDb()
  },

  // ─── Izin
  getIzinSantri: () => db.izinSantri,
  getIzinByStatus: (status) => db.izinSantri.filter(i => i.status === status),
  getIzinAktifBySantri: (santriId) => db.izinSantri.find(i => i.santriId === santriId && (i.status === 'DISETUJUI' || i.status === 'KELUAR')),

  createIzin: (data) => {
    const now = new Date().toISOString()
    const id = generateId('izin')
    db.izinSantri.push({ ...data, id, createdAt: now, updatedAt: now })
    persistDb()
    return id
  },

  updateStatusIzin: (izinId, status, extra) => {
    const idx = db.izinSantri.findIndex(i => i.id === izinId)
    if (idx === -1) return
    db.izinSantri[idx] = { ...db.izinSantri[idx], status, ...extra, updatedAt: new Date().toISOString() }
    persistDb()
  },

  konfirmasiKembali: (izinId) => {
    const now = new Date().toISOString()
    const idx = db.izinSantri.findIndex(i => i.id === izinId)
    if (idx === -1) return
    db.izinSantri[idx] = { ...db.izinSantri[idx], status: 'KEMBALI', aktualKembali: now, updatedAt: now }
    const gatePassMasuk = db.qrGatePass.find(q => q.izinId === izinId && q.tipe === 'MASUK' && !q.isUsed)
    if (gatePassMasuk) { gatePassMasuk.isUsed = true; gatePassMasuk.usedAt = now }
    persistDb()
  },

  generateGatePass: (izinId, santriId) => {
    const now = new Date().toISOString()
    const keluar: QRGatePass = { id: generateId('qgp'), izinId, santriId, kode: `QR-${Date.now()}-K`, tipe: 'KELUAR', isUsed: false, createdAt: now }
    const masuk: QRGatePass = { id: generateId('qgp'), izinId, santriId, kode: `QR-${Date.now()}-M`, tipe: 'MASUK', isUsed: false, createdAt: now }
    db.qrGatePass.push(keluar, masuk)
    persistDb()
    return { keluar, masuk }
  },

  scanGatePass: (kode, petugas) => {
    const qr = db.qrGatePass.find(q => q.kode === kode)
    if (!qr) return { ok: false, message: 'QR tidak ditemukan' }
    if (qr.isUsed) return { ok: false, message: 'QR sudah digunakan' }
    const now = new Date().toISOString()
    qr.isUsed = true; qr.usedAt = now
    db.scanLog.push({ id: generateId('scan'), gatePassId: qr.id, santriId: qr.santriId, tipe: qr.tipe, waktu: now, petugas })
    const izinIdx = db.izinSantri.findIndex(i => i.id === qr.izinId)
    if (izinIdx !== -1) {
      if (qr.tipe === 'KELUAR') db.izinSantri[izinIdx].status = 'KELUAR'
      else db.izinSantri[izinIdx] = { ...db.izinSantri[izinIdx], status: 'KEMBALI', aktualKembali: now, updatedAt: now }
    }
    persistDb()
    return { ok: true, message: `${qr.tipe === 'KELUAR' ? 'Santri keluar' : 'Santri kembali'} berhasil dicatat` }
  },

  getScanLog: () => db.scanLog,

  // ─── Lanjutan (Batch 3–5) — di-spread dari boardingStoreLanjutan.ts
  ...boardingLanjutanActions,
}))
