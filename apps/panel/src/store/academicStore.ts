import { create } from 'zustand'
import { db, generateId, persistDb } from '@shared/index'
import type {
  TahunAjaran, Semester, EventKalender, Kelas, MataPelajaran,
  KomponenNilai, PengajaranAssignment, SlotJadwal, AbsensiRecord, KoreksiAbsensi,
  HariKerja, StatusAbsensi,
} from '@shared/types'

interface AcademicStore {
  // TahunAjaran
  addTahunAjaran: (data: Omit<TahunAjaran, 'id' | 'semesters' | 'createdAt'>) => void
  updateTahunAjaran: (id: string, data: Partial<Omit<TahunAjaran, 'id' | 'semesters' | 'createdAt'>>) => void
  setTahunAjaranAktif: (id: string) => void
  addSemester: (tahunAjaranId: string, data: Omit<Semester, 'id' | 'tahunAjaranId'>) => void
  updateSemester: (tahunAjaranId: string, semesterId: string, data: Partial<Omit<Semester, 'id' | 'tahunAjaranId'>>) => void

  // EventKalender
  addEvent: (data: Omit<EventKalender, 'id' | 'createdAt'>) => void
  updateEvent: (id: string, data: Partial<Omit<EventKalender, 'id' | 'createdAt'>>) => void
  deleteEvent: (id: string) => void

  // Kelas
  addClass: (data: Omit<Kelas, 'id' | 'createdAt'>) => void
  updateClass: (id: string, data: Partial<Omit<Kelas, 'id' | 'createdAt'>>) => void
  deactivateClass: (id: string) => void

  // MataPelajaran
  addMapel: (data: Omit<MataPelajaran, 'id' | 'createdAt'>) => void
  updateMapel: (id: string, data: Partial<Omit<MataPelajaran, 'id' | 'createdAt'>>) => void
  deactivateMapel: (id: string) => void

  // PengajaranAssignment
  addAssignment: (data: Omit<PengajaranAssignment, 'id' | 'createdAt'>) => void
  updateAssignment: (id: string, data: Partial<Omit<PengajaranAssignment, 'id' | 'createdAt'>>) => void
  deactivateAssignment: (id: string) => void

  // SlotJadwal
  addSlotJadwal: (data: Omit<SlotJadwal, 'id' | 'createdAt'>) => { ok: boolean; error?: string }
  updateSlotJadwal: (id: string, data: Partial<Omit<SlotJadwal, 'id' | 'createdAt'>>) => { ok: boolean; error?: string }
  deleteSlotJadwal: (id: string) => void

  // AbsensiRecord
  upsertAbsensiRecord: (
    slotJadwalId: string,
    santriId: string,
    tanggal: string,
    status: StatusAbsensi,
    opts?: { menitTerlambat?: number; catatan?: string; isFromIzinBoarding?: boolean; createdBy: string }
  ) => void
}

export const useAcademicStore = create<AcademicStore>()(() => ({
  // ─── TahunAjaran ──────────────────────────────────────────────────────────

  addTahunAjaran(data) {
    const isFirst = db.tahunAjaran.length === 0
    const ta: TahunAjaran = {
      id: generateId('ta'),
      ...data,
      status: isFirst ? 'AKTIF' : data.status,
      semesters: [],
      createdAt: new Date().toISOString(),
    }
    db.tahunAjaran.push(ta)
    persistDb()
  },

  updateTahunAjaran(id, data) {
    const idx = db.tahunAjaran.findIndex(ta => ta.id === id)
    if (idx === -1) return
    Object.assign(db.tahunAjaran[idx], data)
    persistDb()
  },

  setTahunAjaranAktif(id) {
    db.tahunAjaran.forEach(ta => {
      ta.status = ta.id === id ? 'AKTIF' : ta.status === 'AKTIF' ? 'SELESAI' : ta.status
    })
    persistDb()
  },

  addSemester(tahunAjaranId, data) {
    const ta = db.tahunAjaran.find(t => t.id === tahunAjaranId)
    if (!ta) return
    const semester: Semester = {
      id: generateId('sem'),
      tahunAjaranId,
      ...data,
    }
    ta.semesters.push(semester)
    persistDb()
  },

  updateSemester(tahunAjaranId, semesterId, data) {
    const ta = db.tahunAjaran.find(t => t.id === tahunAjaranId)
    if (!ta) return
    const idx = ta.semesters.findIndex(s => s.id === semesterId)
    if (idx === -1) return
    Object.assign(ta.semesters[idx], data)
    persistDb()
  },

  // ─── EventKalender ────────────────────────────────────────────────────────

  addEvent(data) {
    const ev: EventKalender = {
      id: generateId('ev'),
      ...data,
      createdAt: new Date().toISOString(),
    }
    db.eventKalender.push(ev)
    persistDb()
  },

  updateEvent(id, data) {
    const idx = db.eventKalender.findIndex(e => e.id === id)
    if (idx === -1) return
    Object.assign(db.eventKalender[idx], data)
    persistDb()
  },

  deleteEvent(id) {
    const idx = db.eventKalender.findIndex(e => e.id === id)
    if (idx !== -1) db.eventKalender.splice(idx, 1)
    persistDb()
  },

  // ─── Kelas ────────────────────────────────────────────────────────────────

  addClass(data) {
    const kelas: Kelas = {
      id: generateId('kelas'),
      ...data,
      createdAt: new Date().toISOString(),
    }
    db.kelas.push(kelas)
    persistDb()
  },

  updateClass(id, data) {
    const idx = db.kelas.findIndex(k => k.id === id)
    if (idx === -1) return
    Object.assign(db.kelas[idx], data)
    persistDb()
  },

  deactivateClass(id) {
    const idx = db.kelas.findIndex(k => k.id === id)
    if (idx !== -1) db.kelas[idx].isActive = false
    persistDb()
  },

  // ─── MataPelajaran ────────────────────────────────────────────────────────

  addMapel(data) {
    const mapel: MataPelajaran = {
      id: generateId('mapel'),
      ...data,
      createdAt: new Date().toISOString(),
    }
    db.mataPelajaran.push(mapel)
    persistDb()
  },

  updateMapel(id, data) {
    const idx = db.mataPelajaran.findIndex(m => m.id === id)
    if (idx === -1) return
    Object.assign(db.mataPelajaran[idx], data)
    persistDb()
  },

  deactivateMapel(id) {
    const idx = db.mataPelajaran.findIndex(m => m.id === id)
    if (idx !== -1) db.mataPelajaran[idx].isActive = false
    persistDb()
  },

  // ─── PengajaranAssignment ─────────────────────────────────────────────────

  addAssignment(data) {
    const pa: PengajaranAssignment = {
      id: generateId('pa'),
      ...data,
      createdAt: new Date().toISOString(),
    }
    db.pengajaranAssignment.push(pa)
    persistDb()
  },

  updateAssignment(id, data) {
    const idx = db.pengajaranAssignment.findIndex(p => p.id === id)
    if (idx === -1) return
    Object.assign(db.pengajaranAssignment[idx], data)
    persistDb()
  },

  deactivateAssignment(id) {
    const idx = db.pengajaranAssignment.findIndex(p => p.id === id)
    if (idx !== -1) db.pengajaranAssignment[idx].isActive = false
    persistDb()
  },

  // ─── SlotJadwal ───────────────────────────────────────────────────────────

  addSlotJadwal(data) {
    // Cek konflik: guru yang sama di hari + jamKe yang sama
    const paNew = db.pengajaranAssignment.find(p => p.id === data.pengajaranAssignmentId)
    if (paNew) {
      const konflik = db.slotJadwal.find(sj => {
        if (sj.semesterId !== data.semesterId) return false
        if (sj.hari !== data.hari || sj.jamKe !== data.jamKe) return false
        const paSj = db.pengajaranAssignment.find(p => p.id === sj.pengajaranAssignmentId)
        return paSj?.guruId === paNew.guruId && sj.kelasId !== data.kelasId
      })
      if (konflik) {
        const pa = db.pengajaranAssignment.find(p => p.id === konflik.pengajaranAssignmentId)
        const guru = db.staf.find(s => s.id === paNew.guruId)
        const kelasKonflik = db.kelas.find(k => k.id === konflik.kelasId)
        return { ok: false, error: `Konflik jadwal: ${guru?.nama ?? 'Guru ini'} sudah mengajar di ${kelasKonflik?.nama ?? 'kelas lain'} jam ke-${data.jamKe} hari ${data.hari}. (PA: ${pa?.id})` }
      }
    }
    const slot: SlotJadwal = { id: generateId('sj'), ...data, createdAt: new Date().toISOString() }
    db.slotJadwal.push(slot)
    persistDb()
    return { ok: true }
  },

  updateSlotJadwal(id, data) {
    const idx = db.slotJadwal.findIndex(s => s.id === id)
    if (idx === -1) return { ok: false, error: 'Slot tidak ditemukan' }
    const existing = db.slotJadwal[idx]
    const newHari: HariKerja = (data.hari ?? existing.hari) as HariKerja
    const newJamKe = data.jamKe ?? existing.jamKe
    const newSemId = data.semesterId ?? existing.semesterId
    const newPaId = data.pengajaranAssignmentId ?? existing.pengajaranAssignmentId
    const paNew = db.pengajaranAssignment.find(p => p.id === newPaId)
    if (paNew) {
      const konflik = db.slotJadwal.find(sj => {
        if (sj.id === id) return false
        if (sj.semesterId !== newSemId) return false
        if (sj.hari !== newHari || sj.jamKe !== newJamKe) return false
        const paSj = db.pengajaranAssignment.find(p => p.id === sj.pengajaranAssignmentId)
        return paSj?.guruId === paNew.guruId && sj.kelasId !== existing.kelasId
      })
      if (konflik) {
        const guru = db.staf.find(s => s.id === paNew.guruId)
        const kelasKonflik = db.kelas.find(k => k.id === konflik.kelasId)
        return { ok: false, error: `Konflik jadwal: ${guru?.nama ?? 'Guru ini'} sudah mengajar di ${kelasKonflik?.nama ?? 'kelas lain'} jam ke-${newJamKe}` }
      }
    }
    Object.assign(db.slotJadwal[idx], data)
    persistDb()
    return { ok: true }
  },

  deleteSlotJadwal(id) {
    const idx = db.slotJadwal.findIndex(s => s.id === id)
    if (idx !== -1) db.slotJadwal.splice(idx, 1)
    persistDb()
  },

  // ─── AbsensiRecord ────────────────────────────────────────────────────────

  upsertAbsensiRecord(slotJadwalId, santriId, tanggal, status, opts) {
    const existing = db.absensiRecord.find(
      a => a.slotJadwalId === slotJadwalId && a.santriId === santriId && a.tanggal === tanggal
    )
    const now = new Date().toISOString()
    const createdBy = opts?.createdBy ?? 'SYSTEM'
    if (existing) {
      // Catat koreksi jika status berubah
      if (existing.status !== status) {
        const kor: KoreksiAbsensi = {
          id: generateId('kor'),
          absensiRecordId: existing.id,
          statusSebelum: existing.status,
          statusSesudah: status,
          alasan: opts?.catatan ?? 'Diubah oleh sistem',
          tipe: 'GURU',
          createdBy,
          createdAt: now,
        }
        db.koreksiAbsensi.push(kor)
        existing.isKoreksi = true
      }
      existing.status = status
      existing.menitTerlambat = opts?.menitTerlambat
      existing.catatan = opts?.catatan
      existing.isFromIzinBoarding = opts?.isFromIzinBoarding ?? false
      existing.updatedAt = now
    } else {
      const rec: AbsensiRecord = {
        id: generateId('ab'),
        slotJadwalId, santriId, tanggal, status,
        menitTerlambat: opts?.menitTerlambat,
        catatan: opts?.catatan,
        isFromIzinBoarding: opts?.isFromIzinBoarding ?? false,
        isKoreksi: false,
        createdBy,
        createdAt: now,
        updatedAt: now,
      }
      db.absensiRecord.push(rec)
    }
    persistDb()
  },
}))

// Suppress unused import warning — types used in type context
export type { KomponenNilai, HariKerja, StatusAbsensi }
