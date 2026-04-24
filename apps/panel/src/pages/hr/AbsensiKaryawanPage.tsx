import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { generateId, persistDb } from '@shared/index'
import type { AbsensiKaryawan, StatusAbsensiKaryawan } from '@shared/types'
import { PlusCircle } from 'lucide-react'

const STATUS_LIST: StatusAbsensiKaryawan[] = ['HADIR', 'TERLAMBAT', 'TIDAK_HADIR', 'IZIN', 'SAKIT', 'CUTI']

const STATUS_COLOR: Record<StatusAbsensiKaryawan, string> = {
  HADIR: 'bg-green-100 text-green-700',
  TERLAMBAT: 'bg-amber-100 text-amber-700',
  TIDAK_HADIR: 'bg-red-100 text-red-600',
  IZIN: 'bg-blue-100 text-blue-700',
  SAKIT: 'bg-purple-100 text-purple-700',
  CUTI: 'bg-gray-100 text-gray-600',
}

export function AbsensiKaryawanPage() {
  const today = new Date().toISOString().slice(0, 10)
  const [tanggal, setTanggal] = useState(today)
  const [karyawanFilter, setKaryawanFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [absensi, setAbsensi] = useState(db.absensiKaryawan)
  const [form, setForm] = useState({
    karyawanId: db.karyawan[0]?.id ?? '',
    tanggal: today,
    jamMasuk: '07:00',
    jamKeluar: '',
    status: 'HADIR' as StatusAbsensiKaryawan,
    keterangan: '',
  })

  const filtered = useMemo(() => absensi.filter(a =>
    a.tanggal === tanggal &&
    (karyawanFilter === 'all' || a.karyawanId === karyawanFilter)
  ), [absensi, tanggal, karyawanFilter])

  const summary = useMemo(() => {
    const hadir = filtered.filter(a => a.status === 'HADIR' || a.status === 'TERLAMBAT').length
    const tidak = filtered.filter(a => a.status === 'TIDAK_HADIR').length
    const izin = filtered.filter(a => a.status === 'IZIN' || a.status === 'SAKIT' || a.status === 'CUTI').length
    return { hadir, tidak, izin }
  }, [filtered])

  function handleSimpan(e: React.FormEvent) {
    e.preventDefault()
    const now = new Date().toISOString()
    const baru: AbsensiKaryawan = {
      id: generateId('abs-kar'),
      ...form,
      jamMasuk: form.jamMasuk || undefined,
      jamKeluar: form.jamKeluar || undefined,
      keterangan: form.keterangan || undefined,
      dicatatOleh: 'staf-020',
      createdAt: now,
    }
    db.absensiKaryawan.push(baru)
    persistDb()
    setAbsensi([...db.absensiKaryawan])
    setShowForm(false)
    setForm(f => ({ ...f, jamMasuk: '07:00', jamKeluar: '', keterangan: '', status: 'HADIR' }))
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Absensi Karyawan</h1>
          <p className="text-sm text-gray-500 mt-0.5">Rekap kehadiran harian karyawan</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700">
          <PlusCircle className="w-4 h-4" /> Catat Absensi
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-3 flex-wrap">
        <input type="date" value={tanggal} onChange={e => setTanggal(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" />
        <select value={karyawanFilter} onChange={e => setKaryawanFilter(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="all">Semua Karyawan</option>
          {db.karyawan.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
        </select>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Hadir/Terlambat', value: summary.hadir, color: 'text-green-600' },
          { label: 'Tidak Hadir', value: summary.tidak, color: 'text-red-600' },
          { label: 'Izin/Sakit/Cuti', value: summary.izin, color: 'text-blue-600' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs text-gray-500">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Karyawan</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Jam Masuk</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Jam Keluar</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Keterangan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map(a => {
              const kar = db.karyawan.find(k => k.id === a.karyawanId)
              return (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{kar?.nama ?? a.karyawanId}</p>
                    <p className="text-xs text-gray-400">{kar?.jabatan}</p>
                  </td>
                  <td className="px-4 py-3 text-center text-gray-700">{a.jamMasuk ?? '—'}</td>
                  <td className="px-4 py-3 text-center text-gray-700">{a.jamKeluar ?? '—'}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLOR[a.status]}`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{a.keterangan ?? '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-8 text-gray-400 text-sm">Belum ada data absensi untuk tanggal ini</div>
        )}
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Catat Absensi</h2>
            <form onSubmit={handleSimpan} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Karyawan</label>
                <select value={form.karyawanId} onChange={e => setForm(f => ({ ...f, karyawanId: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                  {db.karyawan.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Tanggal</label>
                  <input type="date" value={form.tanggal} onChange={e => setForm(f => ({ ...f, tanggal: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Status</label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as StatusAbsensiKaryawan }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                    {STATUS_LIST.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Jam Masuk</label>
                  <input type="time" value={form.jamMasuk} onChange={e => setForm(f => ({ ...f, jamMasuk: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Jam Keluar</label>
                  <input type="time" value={form.jamKeluar} onChange={e => setForm(f => ({ ...f, jamKeluar: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Keterangan</label>
                <input value={form.keterangan} onChange={e => setForm(f => ({ ...f, keterangan: e.target.value }))}
                  placeholder="Opsional..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 border border-gray-200 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50">Batal</button>
                <button type="submit"
                  className="flex-1 bg-primary-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-primary-700">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
