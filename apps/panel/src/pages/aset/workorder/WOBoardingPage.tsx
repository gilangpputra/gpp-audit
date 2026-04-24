import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { useAsetStore } from '../../../store/asetStore'
import { Info, X } from 'lucide-react'
import type { PrioritasWorkOrder, LaporanKerusakanBoarding } from '@shared/types'

const STATUS_LKB_COLOR: Record<string, string> = {
  MENUNGGU: 'bg-orange-100 text-orange-700',
  DALAM_PERBAIKAN: 'bg-yellow-100 text-yellow-700',
  SELESAI: 'bg-green-100 text-green-700',
  DIBATALKAN: 'bg-gray-100 text-gray-500',
}

const WO_STATUS_COLOR: Record<string, string> = {
  DIAJUKAN: 'bg-blue-100 text-blue-700',
  DITERIMA: 'bg-purple-100 text-purple-700',
  DALAM_PERBAIKAN: 'bg-yellow-100 text-yellow-700',
  SELESAI: 'bg-green-100 text-green-700',
  DIVERIFIKASI: 'bg-emerald-100 text-emerald-700',
  DIBATALKAN: 'bg-gray-100 text-gray-500',
}

export function WOBoardingPage() {
  const { buatWOdariBoardingLaporan } = useAsetStore()
  const [selectedLkb, setSelectedLkb] = useState<LaporanKerusakanBoarding | null>(null)
  const [showBuatModal, setShowBuatModal] = useState(false)
  const [formPrioritas, setFormPrioritas] = useState<PrioritasWorkOrder>('SEDANG')
  const [formTeknisiId, setFormTeknisiId] = useState('')
  const [error, setError] = useState('')
  const [, forceUpdate] = useState(0)

  const laporanPending = useMemo(() =>
    db.laporanKerusakanBoarding.filter(l => ['MENUNGGU', 'DALAM_PERBAIKAN'].includes(l.status))
  , [])

  const woBoarding = useMemo(() =>
    db.workOrderAset.filter(w => w.refLaporanBoardingId)
  , [])

  const getAsramaName = (id: string) => db.asrama.find(a => a.id === id)?.nama ?? id
  const getAsetNama = (id?: string) => id ? (db.aset.find(a => a.id === id)?.namaAset ?? id) : '-'

  function getWOStatus(lkbId: string) {
    return db.workOrderAset.find(w => w.refLaporanBoardingId === lkbId)?.status ?? null
  }

  function handleBuatWO() {
    if (!selectedLkb) return
    setError('')
    try {
      buatWOdariBoardingLaporan(selectedLkb.id, {
        prioritas: formPrioritas,
        teknisiId: formTeknisiId || undefined,
      }, 'staf-001')
      setShowBuatModal(false)
      setSelectedLkb(null)
      forceUpdate(n => n + 1)
    } catch (e: any) {
      setError(e.message)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Work Order dari Boarding</h1>
        <p className="text-sm text-gray-500">Integrasi laporan kerusakan dari modul Boarding</p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center gap-2">
        <Info size={16} className="text-blue-500 shrink-0" />
        <p className="text-sm text-blue-700">Integrasi dua arah dengan modul Boarding aktif — perubahan status WO otomatis memperbarui status laporan boarding.</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Panel Kiri: Laporan Boarding Belum Tertangani */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
            <h2 className="text-sm font-semibold text-gray-700">Laporan Boarding Belum Tertangani</h2>
            <p className="text-xs text-gray-500 mt-0.5">{laporanPending.length} laporan</p>
          </div>
          <div className="divide-y divide-gray-50">
            {laporanPending.map(l => (
              <div key={l.id} className="p-4 hover:bg-gray-50">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{l.namaBarang}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{l.deskripsi}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-xs text-gray-400">{getAsramaName(l.asramaId)}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${STATUS_LKB_COLOR[l.status]}`}>
                        {l.status.replace('_', ' ')}
                      </span>
                    </div>
                    {l.asetId && <p className="text-xs text-gray-400 mt-1">Aset: {getAsetNama(l.asetId)}</p>}
                    <p className="text-xs text-gray-400">{l.createdAt.slice(0, 10)}</p>
                  </div>
                  {l.status === 'MENUNGGU' && (
                    <button onClick={() => { setSelectedLkb(l); setShowBuatModal(true); setError('') }}
                      className="shrink-0 bg-primary-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-primary-700">
                      Buat WO
                    </button>
                  )}
                  {l.status === 'DALAM_PERBAIKAN' && (
                    <span className="shrink-0 text-xs text-yellow-600 bg-yellow-50 px-2 py-1 rounded-lg">WO Aktif</span>
                  )}
                </div>
              </div>
            ))}
            {laporanPending.length === 0 && (
              <div className="p-8 text-center text-gray-400 text-sm">Tidak ada laporan pending</div>
            )}
          </div>
        </div>

        {/* Panel Kanan: WO Terkait Boarding */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
            <h2 className="text-sm font-semibold text-gray-700">Work Order Terkait Boarding</h2>
            <p className="text-xs text-gray-500 mt-0.5">{woBoarding.length} work order</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-gray-100">
                <tr>
                  {['Aset','Status WO','Status Laporan','Teknisi'].map(h => (
                    <th key={h} className="px-4 py-2 text-left text-xs font-medium text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {woBoarding.map(w => {
                  const lkb = db.laporanKerusakanBoarding.find(l => l.id === w.refLaporanBoardingId)
                  return (
                    <tr key={w.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900 text-xs">{getAsetNama(w.asetId)}</p>
                        <p className="text-xs text-gray-400">{w.judulKerusakan}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${WO_STATUS_COLOR[w.status]}`}>
                          {w.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {lkb ? (
                          <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${STATUS_LKB_COLOR[lkb.status]}`}>
                            {lkb.status.replace('_', ' ')}
                          </span>
                        ) : <span className="text-xs text-gray-400">-</span>}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        {w.teknisiId ? (db.staf.find(s => s.id === w.teknisiId)?.nama ?? w.teknisiId) : '-'}
                      </td>
                    </tr>
                  )
                })}
                {woBoarding.length === 0 && (
                  <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-400 text-sm">Belum ada WO dari boarding</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Buat WO dari Boarding Modal */}
      {showBuatModal && selectedLkb && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-[420px] p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-gray-900">Buat Work Order dari Laporan Boarding</h2>
              <button onClick={() => setShowBuatModal(false)}><X size={18} className="text-gray-400" /></button>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm">
              <p className="font-medium text-gray-800">{selectedLkb.namaBarang}</p>
              <p className="text-gray-500 text-xs mt-1">{selectedLkb.deskripsi}</p>
              <p className="text-gray-400 text-xs mt-0.5">Lokasi: {selectedLkb.lokasi}</p>
              {selectedLkb.asetId && <p className="text-gray-400 text-xs">Aset: {getAsetNama(selectedLkb.asetId)}</p>}
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Prioritas</label>
                <select value={formPrioritas} onChange={e => setFormPrioritas(e.target.value as PrioritasWorkOrder)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  <option value="RENDAH">Rendah</option>
                  <option value="SEDANG">Sedang</option>
                  <option value="TINGGI">Tinggi</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Teknisi (opsional)</label>
                <select value={formTeknisiId} onChange={e => setFormTeknisiId(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  <option value="">Pilih teknisi...</option>
                  {db.staf.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
                </select>
              </div>
            </div>
            {error && <p className="text-xs text-red-600 mt-3">{error}</p>}
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowBuatModal(false)} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600">Batal</button>
              <button onClick={handleBuatWO}
                className="flex-1 bg-primary-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-primary-700">
                Buat Work Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
