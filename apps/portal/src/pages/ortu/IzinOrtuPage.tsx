import { useState, useMemo } from 'react'
import { db, generateId, persistDb } from '@shared/index'
import { useAuthOrtu } from '../../store/authOrtuStore'
import type { StatusAbsensi } from '@shared/types'

type IzinItem = {
  id: string; santriId: string; pengaju: string; jenisIzin: string
  tanggalMulai: string; tanggalSelesai: string; alasan: string
  status: 'MENUNGGU' | 'DISETUJUI' | 'DITOLAK' | 'DIBATALKAN'; createdAt: string
}

const STATUS_COLORS: Record<string, string> = {
  MENUNGGU: 'bg-yellow-100 text-yellow-700',
  DISETUJUI: 'bg-green-100 text-green-700',
  DITOLAK: 'bg-red-100 text-red-700',
  DIBATALKAN: 'bg-gray-100 text-gray-500',
}

const JENIS_IZIN = ['Pulang', 'Sakit', 'Keluarga', 'Keperluan Akademik', 'Lainnya']

export function IzinOrtuPage() {
  const { session } = useAuthOrtu()
  const [activeSantriId] = useState(session!.akun.santriIds[0] ?? '')
  const [activeTab, setActiveTab] = useState<'ajukan' | 'status' | 'histori'>('status')
  const [form, setForm] = useState({ jenis: 'Pulang', tanggalMulai: '', tanggalSelesai: '', alasan: '' })
  const [izinList, setIzinList] = useState<IzinItem[]>(() => {
    // Load from a simple in-memory store since we don't have db.izin
    return []
  })
  const [refresh, setRefresh] = useState(0)
  const [tanggalError, setTanggalError] = useState('')

  const today = new Date().toISOString().split('T')[0]

  const statusIzin = useMemo(() =>
    izinList.filter(i => i.santriId === activeSantriId && i.pengaju === 'ORANG_TUA'),
    [izinList, activeSantriId, refresh])

  function ajukanIzin() {
    if (!form.tanggalMulai || !form.tanggalSelesai || !form.alasan) return
    if (form.tanggalMulai < today) { setTanggalError('Tanggal mulai tidak boleh kurang dari hari ini'); return }
    setTanggalError('')
    const newIzin: IzinItem = {
      id: generateId('izin'), santriId: activeSantriId, pengaju: 'ORANG_TUA',
      jenisIzin: form.jenis, tanggalMulai: form.tanggalMulai,
      tanggalSelesai: form.tanggalSelesai, alasan: form.alasan,
      status: 'MENUNGGU', createdAt: new Date().toISOString(),
    }
    setIzinList(prev => [...prev, newIzin])
    // Update absensi record as IZIN for the date range
    const santriAbsensi = db.absensiRecord.filter(a => a.santriId === activeSantriId)
    const start = new Date(form.tanggalMulai)
    const end = new Date(form.tanggalSelesai)
    santriAbsensi.forEach((a, _) => {
      const d = new Date(a.tanggal)
      if (d >= start && d <= end) {
        const idx = db.absensiRecord.findIndex(r => r.id === a.id)
        if (idx >= 0) {
          db.absensiRecord[idx].status = 'IZIN' as StatusAbsensi
          db.absensiRecord[idx].isFromIzinBoarding = true
          db.absensiRecord[idx].catatan = `Izin dari Portal Ortu: ${form.alasan}`
        }
      }
    })
    persistDb()
    setForm({ jenis: 'Pulang', tanggalMulai: '', tanggalSelesai: '', alasan: '' })
    setActiveTab('status')
    setRefresh(r => r + 1)
  }

  function batalkanIzin(id: string) {
    setIzinList(prev => prev.map(i => i.id === id ? { ...i, status: 'DIBATALKAN' } : i))
    setRefresh(r => r + 1)
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Izin Santri</h1>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {(['ajukan', 'status', 'histori'] as const).map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-2 rounded-md text-sm font-medium capitalize transition-colors ${activeTab === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'}`}>
            {t === 'ajukan' ? 'Ajukan Izin' : t === 'status' ? 'Status Izin' : 'Histori'}
          </button>
        ))}
      </div>

      {activeTab === 'ajukan' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4 max-w-lg">
          <h3 className="font-semibold text-gray-900">Form Pengajuan Izin</h3>
          <div>
            <label className="text-xs font-medium text-gray-700">Jenis Izin</label>
            <select value={form.jenis} onChange={e => setForm(f => ({ ...f, jenis: e.target.value }))}
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
              {JENIS_IZIN.map(j => <option key={j} value={j}>{j}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-700">Tanggal Mulai</label>
              <input type="date" value={form.tanggalMulai} min={today}
                onChange={e => { setTanggalError(''); setForm(f => ({ ...f, tanggalMulai: e.target.value })) }}
                className={`mt-1 w-full border rounded-lg px-3 py-2 text-sm focus:outline-none ${tanggalError ? 'border-red-300' : 'border-gray-300'}`} />
              {tanggalError && <p className="text-xs text-red-500 mt-1">{tanggalError}</p>}
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700">Tanggal Selesai</label>
              <input type="date" value={form.tanggalSelesai} min={form.tanggalMulai || today} onChange={e => setForm(f => ({ ...f, tanggalSelesai: e.target.value }))}
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-700">Alasan</label>
            <textarea value={form.alasan} onChange={e => setForm(f => ({ ...f, alasan: e.target.value }))} rows={3}
              placeholder="Jelaskan alasan izin..."
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
          </div>
          <button onClick={ajukanIzin} disabled={!form.tanggalMulai || !form.tanggalSelesai || !form.alasan}
            className="w-full py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-50">
            Ajukan Izin
          </button>
          <p className="text-xs text-gray-400">Izin yang disetujui akan otomatis memperbarui status absensi santri</p>
        </div>
      )}

      {activeTab === 'status' && (
        <div className="space-y-3">
          {statusIzin.filter(i => i.status !== 'DIBATALKAN').map(i => (
            <div key={i.id} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-gray-900">{i.jenisIzin}</p>
                  <p className="text-sm text-gray-500">{i.tanggalMulai} s/d {i.tanggalSelesai}</p>
                  <p className="text-sm text-gray-600 mt-1">{i.alasan}</p>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[i.status]}`}>{i.status}</span>
              </div>
              {i.status === 'MENUNGGU' && (
                <button onClick={() => batalkanIzin(i.id)} className="mt-3 text-xs text-red-600 hover:underline">Batalkan</button>
              )}
            </div>
          ))}
          {statusIzin.filter(i => i.status !== 'DIBATALKAN').length === 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
              <p className="text-gray-400">Belum ada pengajuan izin aktif</p>
              <button onClick={() => setActiveTab('ajukan')} className="mt-3 text-sm text-primary-600 hover:underline">+ Ajukan Izin</button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'histori' && (
        <div className="space-y-3">
          {statusIzin.length === 0 ? (
            <p className="text-center text-gray-400 py-8">Belum ada histori izin</p>
          ) : (
            statusIzin.map(i => (
              <div key={i.id} className="bg-white rounded-lg border border-gray-100 p-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{i.jenisIzin} — {i.tanggalMulai} s/d {i.tanggalSelesai}</p>
                  <p className="text-xs text-gray-500">{i.alasan}</p>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[i.status]}`}>{i.status}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
