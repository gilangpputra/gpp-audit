import { useState } from 'react'
import { db } from '@shared/index'
import { useAcademicStore } from '../../../store/academicStore'
import type { TahunAjaran, Semester, TipeSemester } from '@shared/types'
import { Plus, CheckCircle2, X } from 'lucide-react'

// ─── Modal Tambah/Edit Tahun Ajaran ───────────────────────────────────────────

function TahunAjaranModal({ ta, onClose }: {
  ta?: TahunAjaran; onClose: () => void
}) {
  const { addTahunAjaran, updateTahunAjaran } = useAcademicStore()
  const [nama, setNama]       = useState(ta?.nama ?? '')
  const [mulai, setMulai]     = useState(ta?.tanggalMulai ?? '')
  const [selesai, setSelesai] = useState(ta?.tanggalSelesai ?? '')
  const [error, setError]     = useState('')

  function handleSave() {
    if (!nama || !mulai || !selesai) { setError('Semua field wajib diisi'); return }
    if (mulai >= selesai) { setError('Tanggal mulai harus sebelum tanggal selesai'); return }
    const duplikat = db.tahunAjaran.find(t => t.nama === nama && t.id !== ta?.id)
    if (duplikat) { setError('Nama tahun ajaran sudah digunakan'); return }

    if (ta) {
      updateTahunAjaran(ta.id, { nama, tanggalMulai: mulai, tanggalSelesai: selesai })
    } else {
      addTahunAjaran({ nama, tanggalMulai: mulai, tanggalSelesai: selesai, status: 'DRAFT' })
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-900">{ta ? 'Edit Tahun Ajaran' : 'Buat Tahun Ajaran'}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-3">{error}</p>}
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Nama (misal "2026/2027")</label>
            <input value={nama} onChange={e => setNama(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="2026/2027" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Tanggal Mulai</label>
              <input type="date" value={mulai} onChange={e => setMulai(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Tanggal Selesai</label>
              <input type="date" value={selesai} onChange={e => setSelesai(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
          <button onClick={handleSave} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700">
            {ta ? 'Simpan' : 'Buat'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Modal Tambah/Edit Semester ───────────────────────────────────────────────

function SemesterModal({ ta, sem, onClose }: {
  ta: TahunAjaran; sem?: Semester; onClose: () => void
}) {
  const { addSemester, updateSemester } = useAcademicStore()
  const [nama, setNama]       = useState(sem?.nama ?? '')
  const [tipe, setTipe]       = useState<TipeSemester>(sem?.tipe ?? 'GANJIL')
  const [mulai, setMulai]     = useState(sem?.tanggalMulai ?? '')
  const [selesai, setSelesai] = useState(sem?.tanggalSelesai ?? '')
  const [error, setError]     = useState('')

  function handleSave() {
    if (!nama || !mulai || !selesai) { setError('Semua field wajib diisi'); return }
    if (mulai >= selesai) { setError('Tanggal mulai harus sebelum tanggal selesai'); return }
    const duplikatTipe = ta.semesters.find(s => s.tipe === tipe && s.id !== sem?.id)
    if (duplikatTipe) { setError(`Semester ${tipe === 'GANJIL' ? 'Ganjil' : 'Genap'} sudah ada di tahun ajaran ini`); return }

    if (sem) {
      updateSemester(ta.id, sem.id, { nama, tipe, tanggalMulai: mulai, tanggalSelesai: selesai })
    } else {
      addSemester(ta.id, { nama, tipe, tanggalMulai: mulai, tanggalSelesai: selesai, status: 'AKTIF' })
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-900">{sem ? 'Edit Semester' : 'Tambah Semester'}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-3">{error}</p>}
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Tipe Semester</label>
            <select value={tipe} onChange={e => {
              const t = e.target.value as TipeSemester
              setTipe(t)
              if (!sem) setNama(`Semester ${t === 'GANJIL' ? 'Ganjil' : 'Genap'} ${ta.nama}`)
            }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="GANJIL">Ganjil</option>
              <option value="GENAP">Genap</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Nama Semester</label>
            <input value={nama} onChange={e => setNama(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Tanggal Mulai</label>
              <input type="date" value={mulai} onChange={e => setMulai(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Tanggal Selesai</label>
              <input type="date" value={selesai} onChange={e => setSelesai(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
          <button onClick={handleSave} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700">
            {sem ? 'Simpan' : 'Tambah'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const STATUS_BADGE: Record<string, string> = {
  AKTIF:  'bg-green-100 text-green-700',
  SELESAI:'bg-gray-100 text-gray-600',
  DRAFT:  'bg-yellow-100 text-yellow-700',
}

const SEM_STATUS_BADGE: Record<string, string> = {
  AKTIF:  'bg-green-100 text-green-700',
  SELESAI:'bg-gray-100 text-gray-600',
}

export function TahunAjaranPage() {
  const { setTahunAjaranAktif } = useAcademicStore()
  const [selected, setSelected]   = useState<TahunAjaran | null>(null)
  const [showTA, setShowTA]       = useState(false)
  const [editTA, setEditTA]       = useState<TahunAjaran | undefined>()
  const [showSem, setShowSem]     = useState(false)
  const [editSem, setEditSem]     = useState<Semester | undefined>()
  const [, forceRender]           = useState(0)

  const taList = [...db.tahunAjaran].sort((a, b) => b.nama.localeCompare(a.nama))

  function refresh() { forceRender(n => n + 1) }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-gray-900">Tahun Ajaran</h1>
        <button onClick={() => { setEditTA(undefined); setShowTA(true) }}
          className="flex items-center gap-2 px-3 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Buat Tahun Ajaran
        </button>
      </div>

      <div className="flex gap-4 h-[calc(100vh-12rem)]">
        {/* List Kiri */}
        <div className="w-64 shrink-0 space-y-2 overflow-y-auto">
          {taList.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-8">Belum ada tahun ajaran</p>
          )}
          {taList.map(ta => (
            <button key={ta.id} onClick={() => setSelected(ta)}
              className={`w-full text-left p-3 rounded-xl border transition-colors ${
                selected?.id === ta.id
                  ? 'border-primary-300 bg-primary-50'
                  : 'border-gray-100 bg-white hover:border-gray-200'
              }`}>
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-gray-900 text-sm">{ta.nama}</span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${STATUS_BADGE[ta.status]}`}>
                  {ta.status}
                </span>
              </div>
              <p className="text-xs text-gray-400">
                {new Date(ta.tanggalMulai).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                {' – '}
                {new Date(ta.tanggalSelesai).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </button>
          ))}
        </div>

        {/* Detail Kanan */}
        {selected ? (
          <div className="flex-1 bg-white rounded-xl border border-gray-100 p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">{selected.nama}</h2>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_BADGE[selected.status]}`}>
                  {selected.status}
                </span>
              </div>
              <div className="flex gap-2">
                {selected.status !== 'AKTIF' && (
                  <button
                    onClick={() => { setTahunAjaranAktif(selected.id); setSelected({ ...selected, status: 'AKTIF' }); refresh() }}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700">
                    <CheckCircle2 className="w-4 h-4" /> Jadikan Aktif
                  </button>
                )}
                <button onClick={() => { setEditTA(selected); setShowTA(true) }}
                  className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50">
                  Edit
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-800">Semester</h3>
              <button onClick={() => { setEditSem(undefined); setShowSem(true) }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                <Plus className="w-3.5 h-3.5" /> Tambah Semester
              </button>
            </div>

            {selected.semesters.length === 0 ? (
              <p className="text-sm text-gray-400 py-6 text-center">Belum ada semester</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-2 pr-4 font-medium text-gray-500 text-xs">Nama</th>
                    <th className="text-left py-2 pr-4 font-medium text-gray-500 text-xs">Tipe</th>
                    <th className="text-left py-2 pr-4 font-medium text-gray-500 text-xs">Mulai</th>
                    <th className="text-left py-2 pr-4 font-medium text-gray-500 text-xs">Selesai</th>
                    <th className="text-left py-2 pr-4 font-medium text-gray-500 text-xs">Status</th>
                    <th className="text-left py-2 font-medium text-gray-500 text-xs">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {selected.semesters.map(sem => (
                    <tr key={sem.id} className="border-b border-gray-50">
                      <td className="py-2.5 pr-4 font-medium text-gray-800">{sem.nama}</td>
                      <td className="py-2.5 pr-4 text-gray-600">{sem.tipe}</td>
                      <td className="py-2.5 pr-4 text-gray-600">
                        {new Date(sem.tanggalMulai).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="py-2.5 pr-4 text-gray-600">
                        {new Date(sem.tanggalSelesai).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="py-2.5 pr-4">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${SEM_STATUS_BADGE[sem.status]}`}>
                          {sem.status}
                        </span>
                      </td>
                      <td className="py-2.5">
                        <button onClick={() => { setEditSem(sem); setShowSem(true) }}
                          className="text-xs text-primary-600 hover:text-primary-800">Edit</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ) : (
          <div className="flex-1 bg-white rounded-xl border border-gray-100 flex items-center justify-center">
            <p className="text-sm text-gray-400">Pilih tahun ajaran untuk melihat detail</p>
          </div>
        )}
      </div>

      {showTA && (
        <TahunAjaranModal ta={editTA} onClose={() => { setShowTA(false); refresh() }} />
      )}
      {showSem && selected && (
        <SemesterModal ta={selected} sem={editSem} onClose={() => { setShowSem(false); refresh() }} />
      )}
    </div>
  )
}
