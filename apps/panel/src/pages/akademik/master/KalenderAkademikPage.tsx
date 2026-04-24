import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { useAcademicStore } from '../../../store/academicStore'
import type { EventKalender, TipeEvent } from '@shared/types'
import { Plus, CheckCircle, X, Check } from 'lucide-react'

const TIPE_BADGE: Record<string, string> = {
  LIBUR:    'bg-red-100 text-red-700',
  UJIAN:    'bg-yellow-100 text-yellow-700',
  KEGIATAN: 'bg-blue-100 text-blue-700',
  LAINNYA:  'bg-gray-100 text-gray-600',
}

function EventModal({ ev, defaultTaId, defaultSemId, onClose }: {
  ev?: EventKalender
  defaultTaId: string
  defaultSemId: string
  onClose: () => void
}) {
  const { addEvent, updateEvent } = useAcademicStore()
  const [nama, setNama]         = useState(ev?.nama ?? '')
  const [tipe, setTipe]         = useState<TipeEvent>(ev?.tipe ?? 'KEGIATAN')
  const [mulai, setMulai]       = useState(ev?.tanggalMulai ?? '')
  const [selesai, setSelesai]   = useState(ev?.tanggalSelesai ?? '')
  const [isLibur, setIsLibur]   = useState(ev?.isLibur ?? false)
  const [keterangan, setKet]    = useState(ev?.keterangan ?? '')
  const [taId, setTaId]         = useState(ev?.tahunAjaranId ?? defaultTaId)
  const [semId, setSemId]       = useState(ev?.semesterId ?? defaultSemId)
  const [error, setError]       = useState('')

  const ta = db.tahunAjaran.find(t => t.id === taId)
  const semesters = ta?.semesters ?? []

  function handleSave() {
    if (!nama || !mulai || !selesai || !taId) { setError('Nama, tanggal, dan tahun ajaran wajib diisi'); return }
    if (mulai > selesai) { setError('Tanggal mulai harus sebelum atau sama dengan tanggal selesai'); return }
    const data = { nama, tipe, tanggalMulai: mulai, tanggalSelesai: selesai, isLibur, keterangan, tahunAjaranId: taId, semesterId: semId || undefined }
    ev ? updateEvent(ev.id, data) : addEvent(data)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-lg p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-900">{ev ? 'Edit Event' : 'Tambah Event'}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-3">{error}</p>}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Tahun Ajaran</label>
              <select value={taId} onChange={e => { setTaId(e.target.value); setSemId('') }}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                {db.tahunAjaran.map(t => <option key={t.id} value={t.id}>{t.nama}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Semester (opsional)</label>
              <select value={semId} onChange={e => setSemId(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="">Semua Semester</option>
                {semesters.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Nama Event</label>
            <input value={nama} onChange={e => setNama(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Nama event akademik" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-1">Tipe</label>
              <select value={tipe} onChange={e => setTipe(e.target.value as TipeEvent)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="LIBUR">Libur</option>
                <option value="UJIAN">Ujian</option>
                <option value="KEGIATAN">Kegiatan</option>
                <option value="LAINNYA">Lainnya</option>
              </select>
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={isLibur} onChange={e => setIsLibur(e.target.checked)}
                  className="rounded border-gray-300 text-primary-600" />
                <span className="text-sm text-gray-700">Hari Libur</span>
              </label>
            </div>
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
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Keterangan (opsional)</label>
            <input value={keterangan} onChange={e => setKet(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Keterangan tambahan" />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
          <button onClick={handleSave} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700">
            {ev ? 'Simpan' : 'Tambah'}
          </button>
        </div>
      </div>
    </div>
  )
}

export function KalenderAkademikPage() {
  const { deleteEvent } = useAcademicStore()
  const taAktif = db.tahunAjaran.find(t => t.status === 'AKTIF')

  const [filterTaId, setFilterTaId]   = useState(taAktif?.id ?? db.tahunAjaran[0]?.id ?? '')
  const [filterSemId, setFilterSemId] = useState('')
  const [filterTipe, setFilterTipe]   = useState('')
  const [showModal, setShowModal]     = useState(false)
  const [editEv, setEditEv]           = useState<EventKalender | undefined>()
  const [, forceRender]               = useState(0)

  const currentTa  = db.tahunAjaran.find(t => t.id === filterTaId)
  const semesters  = currentTa?.semesters ?? []
  const activeSemId = semesters.find(s => s.status === 'AKTIF')?.id ?? semesters[0]?.id ?? ''

  const events = useMemo(() => {
    return db.eventKalender
      .filter(ev => {
        if (filterTaId && ev.tahunAjaranId !== filterTaId) return false
        if (filterSemId && ev.semesterId !== filterSemId) return false
        if (filterTipe && ev.tipe !== filterTipe) return false
        return true
      })
      .sort((a, b) => a.tanggalMulai.localeCompare(b.tanggalMulai))
  }, [filterTaId, filterSemId, filterTipe, /* trigger */])

  function getDurasi(mulai: string, selesai: string) {
    const diff = Math.ceil((new Date(selesai).getTime() - new Date(mulai).getTime()) / 86400000) + 1
    return `${diff} hari`
  }

  function handleDelete(id: string) {
    deleteEvent(id)
    forceRender(n => n + 1)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-gray-900">Kalender Akademik</h1>
        <button onClick={() => { setEditEv(undefined); setShowModal(true) }}
          className="flex items-center gap-2 px-3 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Tambah Event
        </button>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-3 mb-4">
        <select value={filterTaId} onChange={e => { setFilterTaId(e.target.value); setFilterSemId('') }}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          {db.tahunAjaran.map(ta => <option key={ta.id} value={ta.id}>{ta.nama}</option>)}
        </select>
        <select value={filterSemId} onChange={e => setFilterSemId(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">Semua Semester</option>
          {semesters.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
        </select>
        <select value={filterTipe} onChange={e => setFilterTipe(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">Semua Tipe</option>
          <option value="LIBUR">Libur</option>
          <option value="UJIAN">Ujian</option>
          <option value="KEGIATAN">Kegiatan</option>
          <option value="LAINNYA">Lainnya</option>
        </select>
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {events.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-400">Tidak ada event di periode ini</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Nama Event</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Tipe</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Mulai</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Selesai</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Durasi</th>
                <th className="text-center py-3 px-4 font-medium text-gray-500 text-xs">Libur</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500 text-xs">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {events.map(ev => (
                <tr key={ev.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-gray-800">{ev.nama}</td>
                  <td className="py-3 px-4">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${TIPE_BADGE[ev.tipe]}`}>
                      {ev.tipe}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {new Date(ev.tanggalMulai).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {new Date(ev.tanggalSelesai).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="py-3 px-4 text-gray-500">{getDurasi(ev.tanggalMulai, ev.tanggalSelesai)}</td>
                  <td className="py-3 px-4 text-center">
                    {ev.isLibur
                      ? <Check className="w-4 h-4 text-green-600 mx-auto" />
                      : <X className="w-4 h-4 text-gray-300 mx-auto" />
                    }
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button onClick={() => { setEditEv(ev); setShowModal(true) }}
                      className="text-xs text-primary-600 hover:text-primary-800 mr-3">Edit</button>
                    <button onClick={() => handleDelete(ev.id)}
                      className="text-xs text-red-500 hover:text-red-700">Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <EventModal
          ev={editEv}
          defaultTaId={filterTaId}
          defaultSemId={filterSemId || activeSemId}
          onClose={() => { setShowModal(false); forceRender(n => n + 1) }}
        />
      )}
    </div>
  )
}
