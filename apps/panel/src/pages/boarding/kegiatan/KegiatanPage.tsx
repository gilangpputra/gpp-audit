import { useState } from 'react'
import { useBoardingStore } from '../../../store/boardingStore'
import { db } from '@shared/index'
import { Activity, Plus, Clock, CheckCircle, XCircle, PlayCircle } from 'lucide-react'
import type { StatusKegiatan, TipeKegiatan } from '@shared/types'

const STATUS_COLOR: Record<StatusKegiatan, string> = {
  DIJADWALKAN: 'bg-blue-100 text-blue-700',
  BERLANGSUNG: 'bg-green-100 text-green-700',
  SELESAI: 'bg-gray-100 text-gray-600',
  DIBATALKAN: 'bg-red-100 text-red-600',
}
const STATUS_ICON: Record<StatusKegiatan, React.ElementType> = {
  DIJADWALKAN: Clock,
  BERLANGSUNG: PlayCircle,
  SELESAI: CheckCircle,
  DIBATALKAN: XCircle,
}

export function KegiatanPage() {
  const { getKegiatanByAsrama, createKegiatan, updateStatusKegiatan } = useBoardingStore()
  const [filterAsrama, setFilterAsrama] = useState(db.asrama[0]?.id ?? '')
  const [showForm, setShowForm] = useState(false)
  const [, forceUpdate] = useState(0)

  const kegiatanList = getKegiatanByAsrama(filterAsrama)

  const initForm = { nama: '', deskripsi: '', tipe: 'WAJIB' as TipeKegiatan, tanggal: new Date().toISOString().slice(0, 10), jamMulai: '08:00', jamSelesai: '09:00', tempatPelaksanaan: '', picId: 'staf-013', status: 'DIJADWALKAN' as StatusKegiatan }
  const [form, setForm] = useState(initForm)

  function handleSave() {
    if (!form.nama.trim() || !form.tanggal || !form.tempatPelaksanaan) return
    createKegiatan({ ...form, asramaId: filterAsrama })
    setShowForm(false)
    setForm(initForm)
    forceUpdate(n => n + 1)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Kegiatan Asrama</h1>
          <p className="text-sm text-gray-500">Jadwalkan dan kelola kegiatan rutin & insidental asrama</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Tambah Kegiatan
        </button>
      </div>

      <div className="flex items-center gap-3">
        <label className="text-sm font-medium text-gray-600">Asrama:</label>
        <select value={filterAsrama} onChange={e => setFilterAsrama(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm">
          {db.asrama.filter(a => a.isAktif).map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
        </select>
      </div>

      <div className="space-y-3">
        {kegiatanList.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
            <Activity className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Belum ada kegiatan terjadwal</p>
          </div>
        )}
        {kegiatanList.map(k => {
          const Icon = STATUS_ICON[k.status]
          const pic = db.staf.find(s => s.id === k.picId)
          return (
            <div key={k.id} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-start justify-between">
                <div className="flex gap-3">
                  <div className={`p-2 rounded-lg ${STATUS_COLOR[k.status].replace('text-', 'bg-').replace('-700', '-50').replace('-600', '-50')}`}>
                    <Icon className={`w-4 h-4 ${STATUS_COLOR[k.status].split(' ')[1]}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-gray-800">{k.nama}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLOR[k.status]}`}>{k.status}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">{k.tipe}</span>
                    </div>
                    {k.deskripsi && <p className="text-xs text-gray-500 mt-0.5">{k.deskripsi}</p>}
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                      <span>{k.tanggal}</span>
                      <span>{k.jamMulai} – {k.jamSelesai}</span>
                      <span>{k.tempatPelaksanaan}</span>
                      {pic && <span>PIC: {pic.nama}</span>}
                    </div>
                  </div>
                </div>
                {k.status === 'DIJADWALKAN' && (
                  <div className="flex gap-2">
                    <button onClick={() => { updateStatusKegiatan(k.id, 'BERLANGSUNG'); forceUpdate(n => n + 1) }}
                      className="text-xs text-green-600 hover:underline">Mulai</button>
                    <button onClick={() => { updateStatusKegiatan(k.id, 'DIBATALKAN'); forceUpdate(n => n + 1) }}
                      className="text-xs text-gray-500 hover:underline">Batal</button>
                  </div>
                )}
                {k.status === 'BERLANGSUNG' && (
                  <button onClick={() => { updateStatusKegiatan(k.id, 'SELESAI'); forceUpdate(n => n + 1) }}
                    className="text-xs text-primary-600 hover:underline">Selesaikan</button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-base font-semibold text-gray-900">Tambah Kegiatan</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Nama Kegiatan</label>
                <input value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="misal: Muhadharah Malam" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Deskripsi (opsional)</label>
                <textarea value={form.deskripsi} onChange={e => setForm(f => ({ ...f, deskripsi: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" rows={2} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Tipe</label>
                  <select value={form.tipe} onChange={e => setForm(f => ({ ...f, tipe: e.target.value as TipeKegiatan }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                    <option value="WAJIB">Wajib</option>
                    <option value="OPSIONAL">Opsional</option>
                    <option value="RUTIN">Rutin</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Tanggal</label>
                  <input type="date" value={form.tanggal} onChange={e => setForm(f => ({ ...f, tanggal: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Jam Mulai</label>
                  <input type="time" value={form.jamMulai} onChange={e => setForm(f => ({ ...f, jamMulai: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Jam Selesai</label>
                  <input type="time" value={form.jamSelesai} onChange={e => setForm(f => ({ ...f, jamSelesai: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Tempat Pelaksanaan</label>
                <input value={form.tempatPelaksanaan} onChange={e => setForm(f => ({ ...f, tempatPelaksanaan: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Aula Asrama / Musholla / Lapangan..." />
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
              <button onClick={handleSave} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
