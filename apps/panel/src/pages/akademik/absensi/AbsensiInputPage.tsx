import { useState, useMemo, useEffect } from 'react'
import { db } from '@shared/index'
import { useAcademicStore } from '../../../store/academicStore'
import type { StatusAbsensi } from '@shared/types'
import { AlertTriangle, CheckCircle } from 'lucide-react'

const STATUS_OPTIONS: { value: StatusAbsensi; label: string; color: string }[] = [
  { value: 'HADIR',     label: 'Hadir',     color: 'bg-green-100 text-green-700' },
  { value: 'SAKIT',     label: 'Sakit',     color: 'bg-blue-100 text-blue-700' },
  { value: 'IZIN',      label: 'Izin',      color: 'bg-amber-100 text-amber-700' },
  { value: 'ALPHA',     label: 'Alpha',     color: 'bg-red-100 text-red-700' },
  { value: 'TERLAMBAT', label: 'Terlambat', color: 'bg-orange-100 text-orange-700' },
]

function formatDate(d: Date) {
  return d.toISOString().slice(0, 10)
}

function isHariLibur(tanggal: string): { libur: boolean; nama?: string } {
  const event = db.eventKalender.find(ev =>
    ev.isLibur && tanggal >= ev.tanggalMulai && tanggal <= ev.tanggalSelesai
  )
  return event ? { libur: true, nama: event.nama } : { libur: false }
}

function getIzinBoarding(santriId: string, tanggal: string) {
  // Cross-domain: baca db.izinSantri langsung — JANGAN import boardingStore
  // IzinSantri dari D5 Boarding menggunakan field tanggalKeluar/tanggalKembali
  const izinArr = db.izinSantri as Array<{
    santriId: string; tanggalKeluar: string; tanggalKembali: string; status: string
  }> | undefined
  if (!izinArr || !izinArr.length) return false
  return izinArr.some(iz =>
    iz.santriId === santriId &&
    (iz.status === 'DISETUJUI' || iz.status === 'KELUAR') &&
    tanggal >= iz.tanggalKeluar && tanggal <= iz.tanggalKembali
  )
}

export function AbsensiInputPage() {
  const { upsertAbsensiRecord } = useAcademicStore()
  const taAktif = db.tahunAjaran.find(t => t.status === 'AKTIF')
  const semesterAktif = taAktif?.semesters.find(s => s.status === 'AKTIF')

  const [filterSemId, setFilterSemId] = useState(semesterAktif?.id ?? taAktif?.semesters[0]?.id ?? '')
  const [filterKelasId, setFilterKelasId] = useState(db.kelas.find(k => k.isActive)?.id ?? '')
  const [tanggal, setTanggal] = useState(formatDate(new Date()))
  const [filterSlotId, setFilterSlotId] = useState('')
  const [saved, setSaved] = useState(false)
  const [, forceRender] = useState(0)

  const semesters = taAktif?.semesters ?? []
  const kelasList = db.kelas.filter(k => k.isActive)

  // Check hari libur
  const liburInfo = useMemo(() => isHariLibur(tanggal), [tanggal])

  // Slots untuk kelas + semester yang dipilih
  const slotList = useMemo(() => {
    return db.slotJadwal.filter(sj =>
      sj.semesterId === filterSemId && sj.kelasId === filterKelasId && sj.isActive
    ).sort((a, b) => a.jamKe - b.jamKe)
  }, [filterSemId, filterKelasId])

  // Santri di kelas yang dipilih
  const kelas = db.kelas.find(k => k.id === filterKelasId)
  const santriList = useMemo(() => {
    if (!kelas) return []
    return db.masterSantri.filter(s => s.status === 'AKTIF' && s.kelas === kelas.nama)
  }, [kelas])

  // Ambil record yang sudah ada
  const existingMap = useMemo(() => {
    const map: Record<string, Record<string, { status: StatusAbsensi; menitTerlambat?: number; catatan?: string; isFromIzin: boolean }>> = {}
    db.absensiRecord.forEach(a => {
      if (a.tanggal !== tanggal) return
      const slot = db.slotJadwal.find(s => s.id === a.slotJadwalId)
      if (!slot || slot.kelasId !== filterKelasId) return
      if (!map[a.santriId]) map[a.santriId] = {}
      map[a.santriId][a.slotJadwalId] = {
        status: a.status,
        menitTerlambat: a.menitTerlambat,
        catatan: a.catatan,
        isFromIzin: a.isFromIzinBoarding,
      }
    })
    return map
  }, [tanggal, filterKelasId, saved])

  // Local state untuk input
  const [inputState, setInputState] = useState<Record<string, Record<string, StatusAbsensi>>>({})
  const [menit, setMenit] = useState<Record<string, Record<string, string>>>({})

  // Reset input ketika filter berubah
  useEffect(() => {
    setInputState({})
    setMenit({})
    setSaved(false)
  }, [filterSemId, filterKelasId, tanggal, filterSlotId])

  const displaySlots = filterSlotId
    ? slotList.filter(s => s.id === filterSlotId)
    : slotList

  function getStatus(santriId: string, slotId: string): StatusAbsensi {
    // Auto-fill dari Boarding izin
    const hasIzin = getIzinBoarding(santriId, tanggal)
    if (hasIzin && !existingMap[santriId]?.[slotId]) return 'IZIN'
    return inputState[santriId]?.[slotId] ?? existingMap[santriId]?.[slotId]?.status ?? 'HADIR'
  }

  function isIzinBoardingLocked(santriId: string): boolean {
    return getIzinBoarding(santriId, tanggal)
  }

  function setStatus(santriId: string, slotId: string, status: StatusAbsensi) {
    setInputState(prev => ({
      ...prev,
      [santriId]: { ...prev[santriId], [slotId]: status },
    }))
  }

  function setMenitValue(santriId: string, slotId: string, val: string) {
    setMenit(prev => ({
      ...prev,
      [santriId]: { ...prev[santriId], [slotId]: val },
    }))
  }

  function handleSimpan() {
    const slots = displaySlots
    santriList.forEach(santri => {
      slots.forEach(slot => {
        const status = getStatus(santri.id, slot.id)
        const menitVal = parseInt(menit[santri.id]?.[slot.id] ?? '0') || undefined
        const isIzin = getIzinBoarding(santri.id, tanggal)
        upsertAbsensiRecord(slot.id, santri.id, tanggal, status, {
          menitTerlambat: status === 'TERLAMBAT' ? menitVal : undefined,
          isFromIzinBoarding: isIzin && status === 'IZIN',
          createdBy: 'staf-010',
        })
      })
    })
    setSaved(true)
    forceRender(n => n + 1)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-gray-900">Input Absensi</h1>
        {!liburInfo.libur && santriList.length > 0 && displaySlots.length > 0 && (
          <button onClick={handleSimpan}
            className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700">
            Simpan Absensi
          </button>
        )}
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-3 mb-4">
        <select value={filterSemId} onChange={e => setFilterSemId(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          {semesters.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
        </select>
        <select value={filterKelasId} onChange={e => setFilterKelasId(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">— Pilih Kelas —</option>
          {kelasList.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
        </select>
        <input type="date" value={tanggal} onChange={e => setTanggal(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
        <select value={filterSlotId} onChange={e => setFilterSlotId(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">Semua Slot</option>
          {slotList.map(sj => {
            const pa = db.pengajaranAssignment.find(p => p.id === sj.pengajaranAssignmentId)
            const mapel = pa ? db.mataPelajaran.find(m => m.id === pa.mataPelajaranId) : null
            return <option key={sj.id} value={sj.id}>Jam {sj.jamKe} — {mapel?.nama ?? '-'} ({sj.jamMulai})</option>
          })}
        </select>
      </div>

      {saved && (
        <div className="mb-4 flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-4 py-2 text-sm text-green-700">
          <CheckCircle className="w-4 h-4" />
          Absensi berhasil disimpan untuk {tanggal}
        </div>
      )}

      {liburInfo.libur && (
        <div className="mb-4 flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 text-sm text-amber-700">
          <AlertTriangle className="w-4 h-4" />
          <span><strong>{tanggal}</strong> adalah hari libur ({liburInfo.nama}). Input absensi tidak tersedia.</span>
        </div>
      )}

      {!filterKelasId && !liburInfo.libur && (
        <div className="bg-white rounded-xl border border-gray-100 py-12 text-center text-sm text-gray-400">
          Pilih kelas untuk memulai input absensi
        </div>
      )}

      {filterKelasId && !liburInfo.libur && displaySlots.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-100 py-12 text-center text-sm text-gray-400">
          Tidak ada slot jadwal aktif untuk kelas dan semester ini
        </div>
      )}

      {filterKelasId && !liburInfo.libur && displaySlots.length > 0 && santriList.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-100 py-12 text-center text-sm text-gray-400">
          Tidak ada santri aktif di kelas {kelas?.nama}
        </div>
      )}

      {filterKelasId && !liburInfo.libur && displaySlots.length > 0 && santriList.length > 0 && (
        <div className="space-y-4">
          {displaySlots.map(slot => {
            const pa = db.pengajaranAssignment.find(p => p.id === slot.pengajaranAssignmentId)
            const mapel = pa ? db.mataPelajaran.find(m => m.id === pa.mataPelajaranId) : null
            const guru = pa ? db.staf.find(s => s.id === pa.guruId) : null
            return (
              <div key={slot.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                <div className="bg-gray-50 border-b border-gray-100 px-4 py-2 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-gray-800 text-sm">{mapel?.nama ?? '-'}</span>
                    <span className="text-xs text-gray-400 ml-2">Jam {slot.jamKe} · {slot.jamMulai}–{slot.jamSelesai}</span>
                    {slot.ruangan && <span className="text-xs text-gray-400 ml-2">· {slot.ruangan}</span>}
                  </div>
                  <span className="text-xs text-gray-500">{guru?.nama}</span>
                </div>
                <table className="w-full text-sm">
                  <thead className="border-b border-gray-50">
                    <tr>
                      <th className="text-left py-2 px-4 font-medium text-gray-500 text-xs">Santri</th>
                      {STATUS_OPTIONS.map(opt => (
                        <th key={opt.value} className="text-center py-2 px-2 font-medium text-gray-500 text-xs">{opt.label}</th>
                      ))}
                      <th className="text-left py-2 px-3 font-medium text-gray-500 text-xs">Menit Terlambat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {santriList.map(santri => {
                      const status = getStatus(santri.id, slot.id)
                      const isLocked = isIzinBoardingLocked(santri.id)
                      return (
                        <tr key={santri.id} className="border-b border-gray-50 hover:bg-gray-50">
                          <td className="py-2.5 px-4">
                            <div className="font-medium text-gray-800 text-sm">{santri.nama_lengkap}</div>
                            {isLocked && (
                              <div className="text-[10px] text-amber-600 font-medium">↳ Izin disetujui (Boarding)</div>
                            )}
                          </td>
                          {STATUS_OPTIONS.map(opt => (
                            <td key={opt.value} className="text-center py-2.5 px-2">
                              <input
                                type="radio"
                                name={`${santri.id}-${slot.id}`}
                                value={opt.value}
                                checked={status === opt.value}
                                onChange={() => !isLocked && setStatus(santri.id, slot.id, opt.value)}
                                disabled={isLocked}
                                className="accent-primary-600 cursor-pointer disabled:cursor-not-allowed"
                              />
                            </td>
                          ))}
                          <td className="py-2.5 px-3">
                            {status === 'TERLAMBAT' && (
                              <input
                                type="number" min={1} max={120}
                                value={menit[santri.id]?.[slot.id] ?? existingMap[santri.id]?.[slot.id]?.menitTerlambat ?? ''}
                                onChange={e => setMenitValue(santri.id, slot.id, e.target.value)}
                                placeholder="mnt"
                                className="w-16 border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-primary-500"
                              />
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
