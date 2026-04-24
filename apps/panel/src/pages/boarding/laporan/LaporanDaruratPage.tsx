import { useState } from 'react'
import { useBoardingStore } from '../../../store/boardingStore'
import { db } from '@shared/index'
import { AlertTriangle, Plus, CheckCircle, Shield } from 'lucide-react'
import type { TingkatDarurat, StatusLaporan } from '@shared/types'

const TINGKAT_COLOR: Record<TingkatDarurat, string> = {
  INFO: 'bg-blue-100 text-blue-700',
  WASPADA: 'bg-yellow-100 text-yellow-700',
  KRITIS: 'bg-red-100 text-red-700',
}
const STATUS_COLOR: Record<StatusLaporan, string> = {
  OPEN: 'bg-orange-100 text-orange-700',
  DITANGANI: 'bg-blue-100 text-blue-700',
  SELESAI: 'bg-gray-100 text-gray-500',
}

export function LaporanDaruratPage() {
  const { getLaporanDaruratByAsrama, createLaporanDarurat, tanganiLaporanDarurat, selesaikanLaporan } = useBoardingStore()
  const [filterAsrama, setFilterAsrama] = useState(db.asrama[0]?.id ?? '')
  const [showForm, setShowForm] = useState(false)
  const [tanganiId, setTanganiId] = useState<string | null>(null)
  const [catatanTangani, setCatatanTangani] = useState('')
  const [, forceUpdate] = useState(0)

  const laporanList = getLaporanDaruratByAsrama(filterAsrama)
  const aktif = laporanList.filter(l => l.status !== 'SELESAI')

  const initForm = { judul: '', deskripsi: '', tingkat: 'WASPADA' as TingkatDarurat, status: 'OPEN' as StatusLaporan, pelaporId: 'staf-013' }
  const [form, setForm] = useState(initForm)

  function handleSave() {
    if (!form.judul.trim() || !form.deskripsi.trim()) return
    createLaporanDarurat({ ...form, asramaId: filterAsrama })
    setShowForm(false)
    setForm(initForm)
    forceUpdate(n => n + 1)
  }

  function handleTangani(id: string) {
    tanganiLaporanDarurat(id, 'staf-015', catatanTangani)
    setTanganiId(null)
    setCatatanTangani('')
    forceUpdate(n => n + 1)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Laporan Darurat</h1>
          <p className="text-sm text-gray-500">Laporkan dan pantau insiden atau kondisi darurat di asrama</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Buat Laporan
        </button>
      </div>

      <div className="flex items-center gap-3">
        <label className="text-sm font-medium text-gray-600">Asrama:</label>
        <select value={filterAsrama} onChange={e => setFilterAsrama(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm">
          {db.asrama.filter(a => a.isAktif).map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
        </select>
      </div>

      {aktif.filter(l => l.tingkat === 'KRITIS').length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
          <p className="text-sm font-medium text-red-800">
            {aktif.filter(l => l.tingkat === 'KRITIS').length} laporan KRITIS belum diselesaikan!
          </p>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2">
          <Shield className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-semibold text-gray-700">{laporanList.length} laporan total</span>
        </div>
        <div className="divide-y divide-gray-50">
          {laporanList.length === 0 && <div className="px-4 py-8 text-center text-sm text-gray-400">Belum ada laporan darurat</div>}
          {laporanList.map(l => {
            const pelapor = db.staf.find(s => s.id === l.pelaporId)
            return (
              <div key={l.id} className="px-4 py-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-medium text-gray-800">{l.judul}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${TINGKAT_COLOR[l.tingkat]}`}>{l.tingkat}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[l.status]}`}>{l.status}</span>
                    </div>
                    <p className="text-xs text-gray-600">{l.deskripsi}</p>
                    {l.catatanPenanganan && <p className="text-xs text-blue-600 mt-0.5">Penanganan: {l.catatanPenanganan}</p>}
                    <p className="text-xs text-gray-400 mt-0.5">
                      Dilaporkan oleh: {pelapor?.nama} · {new Date(l.createdAt).toLocaleString('id-ID')}
                    </p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    {l.status === 'OPEN' && (
                      <button onClick={() => { setTanganiId(l.id); setCatatanTangani('') }}
                        className="text-xs text-blue-600 hover:underline">Tangani</button>
                    )}
                    {l.status === 'DITANGANI' && (
                      <button onClick={() => { selesaikanLaporan(l.id); forceUpdate(n => n + 1) }}
                        className="flex items-center gap-1 text-xs text-green-600 hover:underline">
                        <CheckCircle className="w-3.5 h-3.5" /> Selesai
                      </button>
                    )}
                  </div>
                </div>
                {tanganiId === l.id && (
                  <div className="mt-2 flex gap-2">
                    <input value={catatanTangani} onChange={e => setCatatanTangani(e.target.value)}
                      className="flex-1 border border-gray-300 rounded px-2 py-1 text-xs" placeholder="Catatan tindakan penanganan..." />
                    <button onClick={() => handleTangani(l.id)} className="px-3 py-1 bg-blue-600 text-white rounded text-xs">Konfirmasi</button>
                    <button onClick={() => setTanganiId(null)} className="text-xs text-gray-500 hover:underline">Batal</button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-base font-semibold text-gray-900">Buat Laporan Darurat</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Judul Laporan</label>
                <input value={form.judul} onChange={e => setForm(f => ({ ...f, judul: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Deskripsi</label>
                <textarea value={form.deskripsi} onChange={e => setForm(f => ({ ...f, deskripsi: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" rows={3} />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Tingkat</label>
                <select value={form.tingkat} onChange={e => setForm(f => ({ ...f, tingkat: e.target.value as TingkatDarurat }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option value="INFO">Info</option>
                  <option value="WASPADA">Waspada</option>
                  <option value="KRITIS">Kritis</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button>
              <button onClick={handleSave} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">Kirim</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
