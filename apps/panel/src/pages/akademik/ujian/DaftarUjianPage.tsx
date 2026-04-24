import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import type { StatusUjian } from '@shared/types'
import { addUjian, updateStatusUjian } from '../../../store/academicStoreLanjutan'

const STATUS_BADGE: Record<StatusUjian, { label: string; cls: string }> = {
  DRAFT:      { label: 'Draft',    cls: 'bg-gray-100 text-gray-500' },
  AKTIF:      { label: 'Aktif',    cls: 'bg-green-100 text-green-700' },
  SELESAI:    { label: 'Selesai',  cls: 'bg-blue-100 text-blue-700' },
  DIBATALKAN: { label: 'Batal',    cls: 'bg-red-100 text-red-700' },
}

export function DaftarUjianPage() {
  const semuaKelas   = db.kelas.filter(k => k.isActive)
  const semuaMapel   = db.mataPelajaran.filter(m => m.isActive)
  const semuaSemester = db.tahunAjaran.flatMap(ta => ta.semesters)

  const [filterStatus, setFilterStatus] = useState<StatusUjian | ''>('')
  const [filterKelasId, setFilterKelasId] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({
    nama: '', mataPelajaranId: '', kelasId: '', semesterId: '',
    tanggal: '', durasi: 90, selectedSoalIds: [] as string[],
  })

  const filtered = useMemo(() => {
    return db.ujianAkademik.filter(u => {
      if (filterStatus && u.status !== filterStatus) return false
      if (filterKelasId && u.kelasId !== filterKelasId) return false
      return true
    })
  }, [filterStatus, filterKelasId])

  const soalForMapel = useMemo(() => {
    if (!form.mataPelajaranId) return []
    return db.bankSoal.filter(b => b.mataPelajaranId === form.mataPelajaranId)
  }, [form.mataPelajaranId])

  const totalPoinSelected = useMemo(() => {
    return db.bankSoal.filter(b => form.selectedSoalIds.includes(b.id)).reduce((s, b) => s + b.poin, 0)
  }, [form.selectedSoalIds])

  function toggleSoal(id: string) {
    setForm(f => ({
      ...f,
      selectedSoalIds: f.selectedSoalIds.includes(id)
        ? f.selectedSoalIds.filter(s => s !== id)
        : [...f.selectedSoalIds, id]
    }))
  }

  function handleSave() {
    if (!form.nama || !form.mataPelajaranId || !form.kelasId || !form.semesterId || !form.tanggal) return
    addUjian({
      nama: form.nama,
      mataPelajaranId: form.mataPelajaranId,
      kelasId: form.kelasId,
      semesterId: form.semesterId,
      tanggal: form.tanggal,
      durasi: form.durasi,
      soalIds: form.selectedSoalIds,
      totalPoin: totalPoinSelected,
      status: 'DRAFT',
      createdBy: 'staf-003',
    })
    setShowModal(false)
    setForm({ nama: '', mataPelajaranId: '', kelasId: '', semesterId: '', tanggal: '', durasi: 90, selectedSoalIds: [] })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-800">Daftar Ujian</h1>
        <button onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700">
          + Buat Ujian Baru
        </button>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Status</label>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as StatusUjian | '')}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="">-- Semua --</option>
              {(Object.keys(STATUS_BADGE) as StatusUjian[]).map(s => (
                <option key={s} value={s}>{STATUS_BADGE[s].label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Kelas</label>
            <select value={filterKelasId} onChange={e => setFilterKelasId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="">-- Semua --</option>
              {semuaKelas.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 text-xs">
            <tr>
              <th className="px-3 py-2 text-left">Nama Ujian</th>
              <th className="px-3 py-2 text-left">Mapel</th>
              <th className="px-3 py-2 text-left">Kelas</th>
              <th className="px-3 py-2 text-left">Tanggal</th>
              <th className="px-3 py-2 text-center">Durasi</th>
              <th className="px-3 py-2 text-center">Soal</th>
              <th className="px-3 py-2 text-center">Total Poin</th>
              <th className="px-3 py-2 text-center">Status</th>
              <th className="px-3 py-2 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={9} className="text-center py-8 text-gray-400">Belum ada ujian.</td></tr>
            ) : filtered.map(u => {
              const mapel = db.mataPelajaran.find(m => m.id === u.mataPelajaranId)
              const kelas = db.kelas.find(k => k.id === u.kelasId)
              const badge = STATUS_BADGE[u.status]
              return (
                <>
                  <tr key={u.id}
                    className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer"
                    onClick={() => setExpandedId(expandedId === u.id ? null : u.id)}>
                    <td className="px-3 py-2 font-medium">{u.nama}</td>
                    <td className="px-3 py-2 text-gray-600">{mapel?.nama}</td>
                    <td className="px-3 py-2 text-gray-600">{kelas?.nama}</td>
                    <td className="px-3 py-2 text-gray-600 text-xs">{u.tanggal}</td>
                    <td className="px-3 py-2 text-center text-gray-600">{u.durasi} mnt</td>
                    <td className="px-3 py-2 text-center text-gray-600">{u.soalIds.length}</td>
                    <td className="px-3 py-2 text-center font-semibold">{u.totalPoin}</td>
                    <td className="px-3 py-2 text-center">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${badge.cls}`}>{badge.label}</span>
                    </td>
                    <td className="px-3 py-2 text-center">
                      <div className="flex gap-1 justify-center" onClick={e => e.stopPropagation()}>
                        {u.status === 'DRAFT' && (
                          <button onClick={() => updateStatusUjian(u.id, 'AKTIF')}
                            className="text-xs bg-green-600 text-white px-2 py-0.5 rounded">Aktifkan</button>
                        )}
                        {u.status === 'AKTIF' && (
                          <button onClick={() => updateStatusUjian(u.id, 'SELESAI')}
                            className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded">Selesaikan</button>
                        )}
                        {(u.status === 'DRAFT' || u.status === 'AKTIF') && (
                          <button onClick={() => updateStatusUjian(u.id, 'DIBATALKAN')}
                            className="text-xs border border-red-200 text-red-500 px-2 py-0.5 rounded">Batalkan</button>
                        )}
                      </div>
                    </td>
                  </tr>
                  {expandedId === u.id && (
                    <tr className="bg-blue-50">
                      <td colSpan={9} className="px-6 py-3">
                        <div className="text-xs font-semibold text-gray-600 mb-2">Soal dalam Ujian ({u.soalIds.length})</div>
                        <div className="space-y-1">
                          {u.soalIds.map((id, idx) => {
                            const soal = db.bankSoal.find(b => b.id === id)
                            if (!soal) return null
                            return (
                              <div key={id} className="text-xs text-gray-600">
                                {idx + 1}. [{soal.tipe === 'PILIHAN_GANDA' ? 'PG' : 'Essay'} • {soal.poin} poin] {soal.pertanyaan.slice(0, 80)}...
                              </div>
                            )
                          })}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Modal Buat Ujian */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-semibold">Buat Ujian Baru</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 text-xl">×</button>
            </div>
            <div className="p-6 space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Nama Ujian</label>
                <input type="text" value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                  placeholder="Mis: UTS Matematika Genap 2025/2026" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Mata Pelajaran</label>
                  <select value={form.mataPelajaranId} onChange={e => setForm(f => ({ ...f, mataPelajaranId: e.target.value, selectedSoalIds: [] }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                    <option value="">-- Pilih --</option>
                    {semuaMapel.map(m => <option key={m.id} value={m.id}>{m.nama}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Kelas</label>
                  <select value={form.kelasId} onChange={e => setForm(f => ({ ...f, kelasId: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                    <option value="">-- Pilih --</option>
                    {semuaKelas.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Semester</label>
                  <select value={form.semesterId} onChange={e => setForm(f => ({ ...f, semesterId: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                    <option value="">-- Pilih --</option>
                    {semuaSemester.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Tanggal</label>
                  <input type="date" value={form.tanggal} onChange={e => setForm(f => ({ ...f, tanggal: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Durasi (menit)</label>
                  <input type="number" value={form.durasi} onChange={e => setForm(f => ({ ...f, durasi: Number(e.target.value) }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>

              {/* Pilih Soal */}
              {form.mataPelajaranId && (
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs text-gray-500">Pilih Soal</label>
                    <span className="text-xs text-primary-600">{form.selectedSoalIds.length} soal · {totalPoinSelected} poin</span>
                  </div>
                  <div className="border border-gray-200 rounded-lg max-h-48 overflow-y-auto">
                    {soalForMapel.length === 0 ? (
                      <p className="text-center text-gray-400 text-sm py-4">Belum ada soal untuk mapel ini.</p>
                    ) : soalForMapel.map(b => (
                      <label key={b.id} className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-0">
                        <input type="checkbox" checked={form.selectedSoalIds.includes(b.id)}
                          onChange={() => toggleSoal(b.id)} className="w-4 h-4" />
                        <span className="text-xs text-gray-600 flex-1">{b.pertanyaan.slice(0, 70)}...</span>
                        <span className="text-xs text-gray-400">{b.poin} poin</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600">Batal</button>
                <button onClick={handleSave}
                  disabled={!form.nama || !form.mataPelajaranId || !form.kelasId}
                  className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 disabled:opacity-40">
                  Simpan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
