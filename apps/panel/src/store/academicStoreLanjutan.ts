/**
 * Academic Store Lanjutan — Batch 3+4
 * Nilai, Remedial, Jurnal Kelas, Catatan Anekdot,
 * Status Rapor, Bank Soal, Ujian, Tahfidz, Ekskul
 *
 * Di-spread ke useAcademicStore via plain action object.
 */

import { db, generateId, persistDb, hitungNilaiAkhir } from '@shared/index'
import type {
  NilaiSantri, RemedialRecord, JurnalKelas, CatatanAnekdot,
  StatusRaporRecord, BankSoal, Ujian, StatusUjian,
  SetoranHafalan, StatusSetoran, Ekskul, NilaiEkskul,
  RekorKenaikanKelas, JobEkspor,
} from '@shared/types'

// ─── NILAI SANTRI ─────────────────────────────────────────────────────────────

export function addNilaiSantri(data: Omit<NilaiSantri, 'id' | 'createdAt' | 'updatedAt'>): void {
  const { nilaiAkhir, nilaiHuruf, predikat } = hitungNilaiAkhir(data.komponenNilai)
  const now = new Date().toISOString()
  const record: NilaiSantri = {
    id: generateId('ns'),
    ...data,
    nilaiAkhir,
    nilaiHuruf,
    predikat,
    createdAt: now,
    updatedAt: now,
  }
  db.nilaiSantri.push(record)
  persistDb()
}

export function updateNilaiSantri(id: string, data: Partial<NilaiSantri>): void {
  const idx = db.nilaiSantri.findIndex(n => n.id === id)
  if (idx === -1) return
  const updated = { ...db.nilaiSantri[idx], ...data }
  if (data.komponenNilai) {
    const { nilaiAkhir, nilaiHuruf, predikat } = hitungNilaiAkhir(data.komponenNilai)
    updated.nilaiAkhir = nilaiAkhir
    updated.nilaiHuruf = nilaiHuruf
    updated.predikat = predikat
  }
  updated.updatedAt = new Date().toISOString()
  db.nilaiSantri[idx] = updated
  persistDb()
}

export function finalisasiNilaiKelas(params: {
  kelasId: string
  mataPelajaranId: string
  semesterId: string
}): void {
  const { kelasId, mataPelajaranId, semesterId } = params
  const mapel = db.mataPelajaran.find(m => m.id === mataPelajaranId)
  const kkm = mapel?.kkm ?? 75
  const now = new Date().toISOString()

  db.nilaiSantri
    .filter(n => n.kelasId === kelasId && n.mataPelajaranId === mataPelajaranId && n.semesterId === semesterId)
    .forEach(n => {
      n.statusNilai = 'FINAL'
      n.updatedAt = now
      // Buat remedial jika di bawah KKM dan belum ada
      if (n.nilaiAkhir < kkm) {
        const sudahAda = db.remedialRecord.some(r => r.nilaiSantriId === n.id)
        if (!sudahAda) {
          const rem: RemedialRecord = {
            id: generateId('rem'),
            nilaiSantriId: n.id,
            santriId: n.santriId,
            kelasId: n.kelasId,
            mataPelajaranId: n.mataPelajaranId,
            semesterId: n.semesterId,
            nilaiSebelumRemedial: n.nilaiAkhir,
            bentukRemedial: 'Ujian Ulang',
            status: 'PERLU_REMEDIAL',
            createdBy: 'SYSTEM',
            createdAt: now,
            updatedAt: now,
          }
          db.remedialRecord.push(rem)
        }
      }
    })
  persistDb()
}

// ─── REMEDIAL ─────────────────────────────────────────────────────────────────

export function addRemedialRecord(data: Omit<RemedialRecord, 'id' | 'createdAt' | 'updatedAt'>): void {
  const now = new Date().toISOString()
  db.remedialRecord.push({ id: generateId('rem'), ...data, createdAt: now, updatedAt: now })
  persistDb()
}

export function updateRemedialRecord(id: string, data: Partial<RemedialRecord>): void {
  const idx = db.remedialRecord.findIndex(r => r.id === id)
  if (idx === -1) return
  Object.assign(db.remedialRecord[idx], data, { updatedAt: new Date().toISOString() })
  persistDb()
}

export function selesaikanRemedial(remedialId: string, nilaiSetelahRemedial: number): void {
  const rem = db.remedialRecord.find(r => r.id === remedialId)
  if (!rem) return
  const mapel = db.mataPelajaran.find(m => m.id === rem.mataPelajaranId)
  const kkm = mapel?.kkm ?? 75
  const now = new Date().toISOString()

  // Update remedial record
  rem.nilaiSetelahRemedial = nilaiSetelahRemedial
  rem.status = nilaiSetelahRemedial >= kkm ? 'LULUS' : 'REMEDIAL_SELESAI'
  rem.updatedAt = now

  // Update nilai UAS di NilaiSantri terkait
  const nilaiRec = db.nilaiSantri.find(n => n.id === rem.nilaiSantriId)
  if (nilaiRec) {
    const komponen = nilaiRec.komponenNilai.map(k =>
      k.tipe === 'UAS' ? { ...k, nilai: nilaiSetelahRemedial } : k
    )
    const { nilaiAkhir, nilaiHuruf, predikat } = hitungNilaiAkhir(komponen)
    nilaiRec.komponenNilai = komponen
    nilaiRec.nilaiAkhir = nilaiAkhir
    nilaiRec.nilaiHuruf = nilaiHuruf
    nilaiRec.predikat = predikat
    nilaiRec.updatedAt = now
    if (nilaiAkhir >= kkm) rem.status = 'LULUS'
  }
  persistDb()
}

// ─── JURNAL KELAS ─────────────────────────────────────────────────────────────

export function addJurnalKelas(data: Omit<JurnalKelas, 'id' | 'createdAt' | 'updatedAt'>): void {
  const now = new Date().toISOString()
  db.jurnalKelas.push({ id: generateId('jk'), ...data, createdAt: now, updatedAt: now })
  persistDb()
}

export function updateJurnalKelas(id: string, data: Partial<JurnalKelas>): void {
  const idx = db.jurnalKelas.findIndex(j => j.id === id)
  if (idx === -1) return
  Object.assign(db.jurnalKelas[idx], data, { updatedAt: new Date().toISOString() })
  persistDb()
}

// ─── CATATAN ANEKDOT ──────────────────────────────────────────────────────────

export function addCatatanAnekdot(data: Omit<CatatanAnekdot, 'id' | 'createdAt'>): void {
  db.catatanAnekdot.push({
    id: generateId('ca'),
    ...data,
    createdAt: new Date().toISOString(),
  })
  persistDb()
}

// ─── STATUS RAPOR ─────────────────────────────────────────────────────────────

export function initStatusRapor(santriId: string, kelasId: string, semesterId: string): void {
  const exists = db.statusRaporSantri.find(
    s => s.santriId === santriId && s.semesterId === semesterId
  )
  if (exists) return
  const now = new Date().toISOString()
  db.statusRaporSantri.push({
    id: generateId('sr'),
    santriId, kelasId, semesterId,
    status: 'BELUM_GENERATE',
    createdAt: now, updatedAt: now,
  })
  persistDb()
}

export function updateStatusRapor(id: string, data: Partial<StatusRaporRecord>): void {
  const idx = db.statusRaporSantri.findIndex(s => s.id === id)
  if (idx === -1) return
  Object.assign(db.statusRaporSantri[idx], data, { updatedAt: new Date().toISOString() })
  persistDb()
}

export function generateRapor(santriId: string, semesterId: string, generatedBy: string): void {
  const rec = db.statusRaporSantri.find(s => s.santriId === santriId && s.semesterId === semesterId)
  const now = new Date().toISOString()
  if (rec) {
    if (rec.status === 'DIBLOKIR') return
    rec.status = 'SIAP'
    rec.generatedAt = now
    rec.generatedBy = generatedBy
    rec.updatedAt = now
  } else {
    db.statusRaporSantri.push({
      id: generateId('sr'),
      santriId, semesterId,
      kelasId: '',
      status: 'SIAP',
      generatedAt: now,
      generatedBy,
      createdAt: now,
      updatedAt: now,
    })
  }
  persistDb()
}

// ─── BANK SOAL ────────────────────────────────────────────────────────────────

export function addBankSoal(data: Omit<BankSoal, 'id' | 'createdAt'>): void {
  db.bankSoal.push({ id: generateId('bs'), ...data, createdAt: new Date().toISOString() })
  persistDb()
}

export function updateBankSoal(id: string, data: Partial<BankSoal>): void {
  const idx = db.bankSoal.findIndex(b => b.id === id)
  if (idx === -1) return
  Object.assign(db.bankSoal[idx], data)
  persistDb()
}

// ─── UJIAN ────────────────────────────────────────────────────────────────────

export function addUjian(data: Omit<Ujian, 'id' | 'createdAt' | 'updatedAt'>): void {
  const now = new Date().toISOString()
  db.ujianAkademik.push({ id: generateId('ujian'), ...data, createdAt: now, updatedAt: now })
  persistDb()
}

export function updateStatusUjian(id: string, status: StatusUjian): void {
  const idx = db.ujianAkademik.findIndex(u => u.id === id)
  if (idx === -1) return
  db.ujianAkademik[idx].status = status
  db.ujianAkademik[idx].updatedAt = new Date().toISOString()
  persistDb()
}

// ─── TAHFIDZ ──────────────────────────────────────────────────────────────────

export function addSetoranHafalan(data: Omit<SetoranHafalan, 'id' | 'createdAt'>): void {
  const nilaiRata = Math.round(((data.nilaiTajwid + data.nilaiKelancaran + data.nilaiMakhraj) / 3) * 10) / 10
  db.setoranHafalan.push({
    id: generateId('sh'),
    ...data,
    nilaiRata,
    createdAt: new Date().toISOString(),
  })
  persistDb()
}

export function updateStatusSetoran(id: string, status: StatusSetoran, catatan?: string): void {
  const idx = db.setoranHafalan.findIndex(s => s.id === id)
  if (idx === -1) return
  db.setoranHafalan[idx].status = status
  if (catatan !== undefined) db.setoranHafalan[idx].catatanGuru = catatan
  persistDb()
}

// ─── EKSKUL ───────────────────────────────────────────────────────────────────

export function addEkskul(data: Omit<Ekskul, 'id' | 'createdAt'>): void {
  db.ekskul.push({ id: generateId('ekskul'), ...data, createdAt: new Date().toISOString() })
  persistDb()
}

export function updateEkskul(id: string, data: Partial<Ekskul>): void {
  const idx = db.ekskul.findIndex(e => e.id === id)
  if (idx === -1) return
  Object.assign(db.ekskul[idx], data)
  persistDb()
}

export function addNilaiEkskul(data: Omit<NilaiEkskul, 'id' | 'createdAt'>): void {
  db.nilaiEkskul.push({ id: generateId('ne'), ...data, createdAt: new Date().toISOString() })
  persistDb()
}

export function updateNilaiEkskul(id: string, data: Partial<NilaiEkskul>): void {
  const idx = db.nilaiEkskul.findIndex(n => n.id === id)
  if (idx === -1) return
  Object.assign(db.nilaiEkskul[idx], data)
  persistDb()
}

// ─── KENAIKAN KELAS ───────────────────────────────────────────────────────────

export function addRekorKenaikanKelas(data: Omit<RekorKenaikanKelas, 'id' | 'createdAt'>): void {
  const rec: RekorKenaikanKelas = { ...data, id: generateId('rkk'), createdAt: new Date().toISOString() }
  db.rekorKenaikanKelas.push(rec)
  persistDb()
}

// ─── JOB EKSPOR ───────────────────────────────────────────────────────────────

export function addJobEkspor(data: Omit<JobEkspor, 'id' | 'createdAt'>): void {
  const job: JobEkspor = { ...data, id: generateId('je'), createdAt: new Date().toISOString() }
  db.jobEkspor.push(job)
  persistDb()
}
