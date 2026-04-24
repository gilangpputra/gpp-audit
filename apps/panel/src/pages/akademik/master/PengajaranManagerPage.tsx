import React, { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { useAcademicStore } from '../../../store/academicStore'
import type { PengajaranAssignment } from '@shared/types'
import { Plus, AlertTriangle, X } from 'lucide-react'

function AssignModal({ pa, defaultSemId, onClose }: {
  pa?: PengajaranAssignment; defaultSemId: string; onClose: () => void
}) {
  const { addAssignment, updateAssignment } = useAcademicStore()
  const taAktif = db.tahunAjaran.find(t => t.status === 'AKTIF')

  const [semId, setSemId]       = useState(pa?.semesterId ?? defaultSemId)
  const [kelasId, setKelasId]   = useState(pa?.kelasId ?? '')
  const [mapelId, setMapelId]   = useState(pa?.mataPelajaranId ?? '')
  const [guruId, setGuruId]     = useState(pa?.guruId ?? '')
  const [jam, setJam]           = useState(pa?.jamPerMinggu?.toString() ?? '2')
  const [error, setError]       = useState('')
  const [warning, setWarning]   = useState('')

  // Semesters dari TA aktif
  const semesters = taAktif?.semesters ?? []
  // Kelas aktif
  const kelasList = db.kelas.filter(k => k.isActive)
  // Mapel aktif
  const mapelList = db.mataPelajaran.filter(m => m.isActive)
  // Staf aktif
  const guruList  = db.staf.filter(s => s.aktif)

  function checkWarning(selectedGuruId: string, selectedSemId: string) {
    if (!selectedGuruId || !selectedSemId) { setWarning(''); return }
    const totalJam = db.pengajaranAssignment
      .filter(a => a.isActive && a.guruId === selectedGuruId && a.semesterId === selectedSemId && a.id !== pa?.id)
      .reduce((sum, a) => sum + a.jamPerMinggu, 0)
    if (totalJam > 20) {
      const guru = db.staf.find(s => s.id === selectedGuruId)
      setWarning(`${guru?.nama ?? 'Guru ini'} sudah mengajar ${totalJam} jam/minggu di semester ini (> 20 jam).`)
    } else {
      setWarning('')
    }
  }

  function handleSave() {
    if (!semId || !kelasId || !mapelId || !guruId || !jam) {
      setError('Semua field wajib diisi'); return
    }
    const duplikat = db.pengajaranAssignment.find(a =>
      a.isActive && a.semesterId === semId && a.kelasId === kelasId &&
      a.mataPelajaranId === mapelId && a.id !== pa?.id
    )
    if (duplikat) {
      const guruLama = db.staf.find(s => s.id === duplikat.guruId)
      setError(`Mata pelajaran ini sudah diassign ke ${guruLama?.nama ?? 'guru lain'} di kelas ini. Nonaktifkan assignment lama dulu.`)
      return
    }
    const data = {
      semesterId: semId, kelasId, mataPelajaranId: mapelId,
      guruId, jamPerMinggu: parseInt(jam), isActive: true,
    }
    pa ? updateAssignment(pa.id, data) : addAssignment(data)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-lg p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-900">{pa ? 'Edit Assignment' : 'Assign Guru'}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-3">{error}</p>}
        {warning && (
          <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-sm text-amber-700">{warning}</p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className="text-xs font-medium text-gray-600 block mb-1">Semester</label>
            <select value={semId} onChange={e => { setSemId(e.target.value); checkWarning(guruId, e.target.value) }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="">— Pilih Semester —</option>
              {semesters.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Kelas</label>
            <select value={kelasId} onChange={e => setKelasId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="">— Pilih Kelas —</option>
              {kelasList.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Mata Pelajaran</label>
            <select value={mapelId} onChange={e => setMapelId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="">— Pilih Mapel —</option>
              {mapelList.map(m => <option key={m.id} value={m.id}>{m.nama} ({m.kode})</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Guru Pengajar</label>
            <select value={guruId} onChange={e => { setGuruId(e.target.value); checkWarning(e.target.value, semId) }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
              <option value="">— Pilih Guru —</option>
              {guruList.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Jam Per Minggu</label>
            <input type="number" min={1} max={40} value={jam} onChange={e => setJam(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
          <button onClick={handleSave} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700">
            {pa ? 'Simpan' : 'Assign'}
          </button>
        </div>
      </div>
    </div>
  )
}

export function PengajaranManagerPage() {
  const { deactivateAssignment } = useAcademicStore()
  const taAktif = db.tahunAjaran.find(t => t.status === 'AKTIF')
  const semesterAktif = taAktif?.semesters.find(s => s.status === 'AKTIF')

  const [filterTaId, setFilterTaId]   = useState(taAktif?.id ?? '')
  const [filterSemId, setFilterSemId] = useState(semesterAktif?.id ?? '')
  const [filterKelasId, setFilterKelasId] = useState('')
  const [showModal, setShowModal]         = useState(false)
  const [editPa, setEditPa]               = useState<PengajaranAssignment | undefined>()
  const [, forceRender]                   = useState(0)

  const currentTa   = db.tahunAjaran.find(t => t.id === filterTaId)
  const semesters   = currentTa?.semesters ?? []
  const kelasList   = db.kelas.filter(k => k.isActive)

  const paList = useMemo(() => {
    return db.pengajaranAssignment.filter(pa => {
      if (filterSemId && pa.semesterId !== filterSemId) return false
      if (filterKelasId && pa.kelasId !== filterKelasId) return false
      return true
    })
  }, [filterTaId, filterSemId, filterKelasId])

  // Group by kelas jika tidak ada filter kelas
  const grouped = useMemo(() => {
    if (filterKelasId) return null
    const groups: Record<string, PengajaranAssignment[]> = {}
    paList.forEach(pa => {
      const kelas = db.kelas.find(k => k.id === pa.kelasId)
      const key = kelas?.nama ?? 'Lainnya'
      if (!groups[key]) groups[key] = []
      groups[key].push(pa)
    })
    return groups
  }, [paList, filterKelasId])

  function renderRow(pa: PengajaranAssignment) {
    const kelas = db.kelas.find(k => k.id === pa.kelasId)
    const mapel = db.mataPelajaran.find(m => m.id === pa.mataPelajaranId)
    const guru  = db.staf.find(s => s.id === pa.guruId)
    return (
      <tr key={pa.id} className="border-b border-gray-50 hover:bg-gray-50">
        {!filterKelasId && <td className="py-3 px-4 font-semibold text-gray-700">{kelas?.nama ?? '-'}</td>}
        <td className="py-3 px-4 text-gray-800">{mapel?.nama ?? '-'} <span className="text-xs text-gray-400">({mapel?.kode})</span></td>
        <td className="py-3 px-4 text-gray-600">{guru?.nama ?? '-'}</td>
        <td className="py-3 px-4 text-center text-gray-600">{pa.jamPerMinggu}</td>
        <td className="py-3 px-4">
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${pa.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
            {pa.isActive ? 'Aktif' : 'Nonaktif'}
          </span>
        </td>
        <td className="py-3 px-4 text-right">
          <button onClick={() => { setEditPa(pa); setShowModal(true) }}
            className="text-xs text-primary-600 hover:text-primary-800 mr-3">Edit</button>
          {pa.isActive && (
            <button onClick={() => { deactivateAssignment(pa.id); forceRender(n => n + 1) }}
              className="text-xs text-red-500 hover:text-red-700">Nonaktifkan</button>
          )}
        </td>
      </tr>
    )
  }

  const activeSemId = filterSemId || semesters[0]?.id || ''

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-gray-900">Pengajaran Manager</h1>
        <button onClick={() => { setEditPa(undefined); setShowModal(true) }}
          className="flex items-center gap-2 px-3 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Assign Guru
        </button>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-3 mb-4">
        <select value={filterTaId} onChange={e => { setFilterTaId(e.target.value); setFilterSemId('') }}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">Semua Tahun Ajaran</option>
          {db.tahunAjaran.map(ta => <option key={ta.id} value={ta.id}>{ta.nama}</option>)}
        </select>
        <select value={filterSemId} onChange={e => setFilterSemId(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">Semua Semester</option>
          {semesters.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
        </select>
        <select value={filterKelasId} onChange={e => setFilterKelasId(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">Semua Kelas</option>
          {kelasList.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
        </select>
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {paList.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-400">Belum ada assignment pengajaran</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50">
              <tr>
                {!filterKelasId && <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Kelas</th>}
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Mata Pelajaran</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Guru Pengajar</th>
                <th className="text-center py-3 px-4 font-medium text-gray-500 text-xs">Jam/Minggu</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Status</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500 text-xs">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {grouped ? (
                Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b)).map(([kelasNama, items]) => (
                  <React.Fragment key={kelasNama}>
                    <tr className="bg-gray-50">
                      <td colSpan={5} className="py-2 px-4 text-xs font-bold text-gray-500 uppercase tracking-wide">
                        Kelas {kelasNama}
                      </td>
                    </tr>
                    {items.map(renderRow)}
                  </React.Fragment>
                ))
              ) : (
                paList.map(renderRow)
              )}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <AssignModal pa={editPa} defaultSemId={activeSemId}
          onClose={() => { setShowModal(false); forceRender(n => n + 1) }} />
      )}
    </div>
  )
}
