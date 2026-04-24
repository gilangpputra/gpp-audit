import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { useAcademicStore } from '../../../store/academicStore'
import type { SlotJadwal, HariKerja } from '@shared/types'
import { Plus, Trash2, X } from 'lucide-react'

const HARI_LIST: HariKerja[] = ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU']
const JAM_KE_LIST = [1, 2, 3, 4, 5, 6, 7, 8]

const MAPEL_COLORS: Record<string, string> = {
  'mapel-mtk': 'bg-blue-100 text-blue-700 border-blue-200',
  'mapel-bin': 'bg-green-100 text-green-700 border-green-200',
  'mapel-big': 'bg-purple-100 text-purple-700 border-purple-200',
  'mapel-qhd': 'bg-amber-100 text-amber-700 border-amber-200',
  'mapel-fiq': 'bg-rose-100 text-rose-700 border-rose-200',
  'mapel-ipa': 'bg-teal-100 text-teal-700 border-teal-200',
}

function SlotModal({ slot, kelasId, semesterId, onClose }: {
  slot?: SlotJadwal; kelasId: string; semesterId: string; onClose: () => void
}) {
  const { addSlotJadwal, updateSlotJadwal } = useAcademicStore()
  const [hari, setHari] = useState<HariKerja>(slot?.hari ?? 'SENIN')
  const [jamKe, setJamKe] = useState(slot?.jamKe?.toString() ?? '1')
  const [jamMulai, setJamMulai] = useState(slot?.jamMulai ?? '07:00')
  const [jamSelesai, setJamSelesai] = useState(slot?.jamSelesai ?? '07:45')
  const [paId, setPaId] = useState(slot?.pengajaranAssignmentId ?? '')
  const [ruangan, setRuangan] = useState(slot?.ruangan ?? '')
  const [error, setError] = useState('')

  const paList = db.pengajaranAssignment.filter(
    p => p.kelasId === kelasId && p.semesterId === semesterId && p.isActive
  )

  function handleSave() {
    if (!paId || !jamKe) { setError('Mapel dan jam ke wajib diisi'); return }
    const data = {
      semesterId, kelasId, pengajaranAssignmentId: paId,
      hari, jamKe: parseInt(jamKe), jamMulai, jamSelesai,
      ruangan: ruangan || undefined, isActive: true,
    }
    const result = slot
      ? updateSlotJadwal(slot.id, data)
      : addSlotJadwal(data)
    if (!result.ok) { setError(result.error ?? 'Gagal menyimpan'); return }
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-900">{slot ? 'Edit Slot Jadwal' : 'Tambah Slot Jadwal'}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-3">{error}</p>}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Hari</label>
            <select value={hari} onChange={e => setHari(e.target.value as HariKerja)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
              {HARI_LIST.map(h => <option key={h} value={h}>{h}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Jam Ke</label>
            <select value={jamKe} onChange={e => setJamKe(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
              {JAM_KE_LIST.map(j => <option key={j} value={j}>{j}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Jam Mulai</label>
            <input type="time" value={jamMulai} onChange={e => setJamMulai(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Jam Selesai</label>
            <input type="time" value={jamSelesai} onChange={e => setJamSelesai(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
          </div>
          <div className="col-span-2">
            <label className="text-xs font-medium text-gray-600 block mb-1">Mata Pelajaran</label>
            <select value={paId} onChange={e => setPaId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="">— Pilih Mapel —</option>
              {paList.map(pa => {
                const mapel = db.mataPelajaran.find(m => m.id === pa.mataPelajaranId)
                const guru = db.staf.find(s => s.id === pa.guruId)
                return <option key={pa.id} value={pa.id}>{mapel?.nama ?? '-'} — {guru?.nama ?? '-'}</option>
              })}
            </select>
          </div>
          <div className="col-span-2">
            <label className="text-xs font-medium text-gray-600 block mb-1">Ruangan (opsional)</label>
            <input value={ruangan} onChange={e => setRuangan(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Kelas 7A / Lab IPA" />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
          <button onClick={handleSave} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700">
            {slot ? 'Simpan' : 'Tambah'}
          </button>
        </div>
      </div>
    </div>
  )
}

export function JadwalPage() {
  const { deleteSlotJadwal } = useAcademicStore()
  const taAktif = db.tahunAjaran.find(t => t.status === 'AKTIF')
  const semesterAktif = taAktif?.semesters.find(s => s.status === 'AKTIF')

  const [filterTaId, setFilterTaId] = useState(taAktif?.id ?? '')
  const [filterSemId, setFilterSemId] = useState(semesterAktif?.id ?? '')
  const [filterKelasId, setFilterKelasId] = useState(db.kelas.find(k => k.isActive)?.id ?? '')
  const [showModal, setShowModal] = useState(false)
  const [editSlot, setEditSlot] = useState<SlotJadwal | undefined>()
  const [, forceRender] = useState(0)

  const currentTa = db.tahunAjaran.find(t => t.id === filterTaId)
  const semesters = currentTa?.semesters ?? []
  const kelasList = db.kelas.filter(k => k.isActive)

  const slots = useMemo(() => {
    return db.slotJadwal.filter(sj =>
      sj.semesterId === filterSemId && sj.kelasId === filterKelasId && sj.isActive
    )
  }, [filterSemId, filterKelasId])

  // Build grid: hari → jamKe → slot
  const grid = useMemo(() => {
    const map: Record<HariKerja, Record<number, SlotJadwal>> = {
      SENIN: {}, SELASA: {}, RABU: {}, KAMIS: {}, JUMAT: {}, SABTU: {},
    }
    slots.forEach(sj => {
      map[sj.hari][sj.jamKe] = sj
    })
    return map
  }, [slots])

  const usedJams = useMemo(() => {
    const set = new Set<number>()
    slots.forEach(s => set.add(s.jamKe))
    return Array.from(set).sort()
  }, [slots])

  const displayJams = usedJams.length > 0 ? usedJams : [1, 2, 3, 4]

  // Detect konflik: guru di hari+jam sama di 2 kelas berbeda
  const konflikSet = useMemo(() => {
    const k = new Set<string>()
    HARI_LIST.forEach(hari => {
      displayJams.forEach(jamKe => {
        const sj = grid[hari][jamKe]
        if (!sj) return
        const pa = db.pengajaranAssignment.find(p => p.id === sj.pengajaranAssignmentId)
        if (!pa) return
        // Check other kelas same slot
        const lain = db.slotJadwal.find(s =>
          s.hari === hari && s.jamKe === jamKe && s.semesterId === filterSemId
          && s.kelasId !== filterKelasId && s.id !== sj.id
          && db.pengajaranAssignment.find(p => p.id === s.pengajaranAssignmentId)?.guruId === pa.guruId
        )
        if (lain) k.add(sj.id)
      })
    })
    return k
  }, [slots, filterSemId, filterKelasId, grid, displayJams])

  function renderCell(hari: HariKerja, jamKe: number) {
    const sj = grid[hari][jamKe]
    if (!sj) {
      return (
        <td key={`${hari}-${jamKe}`} className="border border-gray-100 p-1 align-top min-w-[110px]">
          <button
            onClick={() => { setEditSlot(undefined); setShowModal(true) }}
            className="w-full h-10 text-xs text-gray-300 hover:bg-gray-50 rounded flex items-center justify-center gap-1"
          >
            <Plus className="w-3 h-3" />
          </button>
        </td>
      )
    }
    const pa = db.pengajaranAssignment.find(p => p.id === sj.pengajaranAssignmentId)
    const mapel = pa ? db.mataPelajaran.find(m => m.id === pa.mataPelajaranId) : null
    const guru = pa ? db.staf.find(s => s.id === pa.guruId) : null
    const isKonflik = konflikSet.has(sj.id)
    const colorClass = mapel ? (MAPEL_COLORS[mapel.id] ?? 'bg-gray-100 text-gray-700 border-gray-200') : 'bg-gray-100 text-gray-700 border-gray-200'

    return (
      <td key={`${hari}-${jamKe}`} className="border border-gray-100 p-1 align-top">
        <div
          className={`rounded border px-2 py-1.5 text-xs cursor-pointer hover:opacity-80 ${isKonflik ? 'ring-2 ring-red-400' : ''} ${colorClass}`}
          onClick={() => { setEditSlot(sj); setShowModal(true) }}
        >
          <div className="font-semibold truncate">{mapel?.kode ?? '-'}</div>
          <div className="text-[10px] truncate opacity-70">{guru?.nama?.split(' ').slice(0, 2).join(' ') ?? '-'}</div>
          {sj.ruangan && <div className="text-[10px] truncate opacity-60">{sj.ruangan}</div>}
          {isKonflik && <div className="text-[10px] text-red-600 font-semibold">⚠ Konflik</div>}
          <button
            onClick={e => { e.stopPropagation(); deleteSlotJadwal(sj.id); forceRender(n => n + 1) }}
            className="mt-1 text-[10px] opacity-50 hover:opacity-100 hover:text-red-600"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </td>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-gray-900">Jadwal Pelajaran</h1>
        <button
          onClick={() => { setEditSlot(undefined); setShowModal(true) }}
          disabled={!filterSemId || !filterKelasId}
          className="flex items-center gap-2 px-3 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700 disabled:opacity-50"
        >
          <Plus className="w-4 h-4" /> Tambah Slot
        </button>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-3 mb-4">
        <select value={filterTaId} onChange={e => { setFilterTaId(e.target.value); setFilterSemId('') }}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">— Tahun Ajaran —</option>
          {db.tahunAjaran.map(ta => <option key={ta.id} value={ta.id}>{ta.nama}</option>)}
        </select>
        <select value={filterSemId} onChange={e => setFilterSemId(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">— Semester —</option>
          {semesters.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
        </select>
        <select value={filterKelasId} onChange={e => setFilterKelasId(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">— Kelas —</option>
          {kelasList.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
        </select>
      </div>

      {konflikSet.size > 0 && (
        <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-2 text-sm text-red-700">
          <span>⚠</span>
          <span><strong>{konflikSet.size} slot</strong> memiliki konflik guru (guru mengajar di dua kelas sekaligus).</span>
        </div>
      )}

      {/* Grid Jadwal */}
      {!filterSemId || !filterKelasId ? (
        <div className="bg-white rounded-xl border border-gray-100 py-12 text-center text-sm text-gray-400">
          Pilih semester dan kelas untuk melihat jadwal
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 overflow-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="border border-gray-100 py-2 px-3 text-xs font-medium text-gray-500 w-16">Jam</th>
                {HARI_LIST.map(hari => (
                  <th key={hari} className="border border-gray-100 py-2 px-3 text-xs font-medium text-gray-500 min-w-[110px]">
                    {hari}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayJams.map(jamKe => {
                // Find waktu from any slot with this jamKe
                const sampleSlot = Object.values(grid).flatMap(h => Object.values(h)).find(s => s.jamKe === jamKe)
                return (
                  <tr key={jamKe}>
                    <td className="border border-gray-100 p-2 text-center">
                      <div className="text-xs font-bold text-gray-700">{jamKe}</div>
                      {sampleSlot && (
                        <div className="text-[10px] text-gray-400">{sampleSlot.jamMulai}</div>
                      )}
                    </td>
                    {HARI_LIST.map(hari => renderCell(hari, jamKe))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {showModal && filterSemId && filterKelasId && (
        <SlotModal
          slot={editSlot}
          kelasId={filterKelasId}
          semesterId={filterSemId}
          onClose={() => { setShowModal(false); forceRender(n => n + 1) }}
        />
      )}
    </div>
  )
}
