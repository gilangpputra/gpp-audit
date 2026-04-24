import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { formatRupiah } from '@shared/index'
import { useAsetStore } from '../../../store/asetStore'
import { Plus, X, AlertCircle } from 'lucide-react'
import type { StatusWorkOrder, TipeWorkOrder, PrioritasWorkOrder, WorkOrderAset } from '@shared/types'

const STATUS_COLOR: Record<StatusWorkOrder, string> = {
  DIAJUKAN: 'bg-blue-100 text-blue-700',
  DITERIMA: 'bg-purple-100 text-purple-700',
  DALAM_PERBAIKAN: 'bg-yellow-100 text-yellow-700',
  SELESAI: 'bg-green-100 text-green-700',
  DIVERIFIKASI: 'bg-emerald-100 text-emerald-700',
  DIBATALKAN: 'bg-gray-100 text-gray-500',
}

const PRIORITAS_COLOR: Record<PrioritasWorkOrder, string> = {
  TINGGI: 'bg-red-100 text-red-700',
  SEDANG: 'bg-yellow-100 text-yellow-700',
  RENDAH: 'bg-blue-100 text-blue-700',
}

export function DaftarWOPage() {
  const { buatWorkOrder, updateStatusWO } = useAsetStore()
  const [filterStatus, setFilterStatus] = useState('')
  const [filterTipe, setFilterTipe] = useState('')
  const [filterPrioritas, setFilterPrioritas] = useState('')
  const [selectedWO, setSelectedWO] = useState<WorkOrderAset | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [actionModal, setActionModal] = useState<string | null>(null)
  const [actionParams, setActionParams] = useState({ teknisiId: '', tanggalMulai: '', catatanTeknisi: '', biayaPerbaikan: '', alasan: '' })
  const [error, setError] = useState('')
  const [, forceUpdate] = useState(0)

  const [form, setForm] = useState({
    asetId: '', tipe: 'KOREKTIF' as TipeWorkOrder, prioritas: 'SEDANG' as PrioritasWorkOrder,
    judulKerusakan: '', deskripsiKerusakan: '',
  })

  const filtered = useMemo(() => db.workOrderAset.filter(w => {
    if (filterStatus && w.status !== filterStatus) return false
    if (filterTipe && w.tipe !== filterTipe) return false
    if (filterPrioritas && w.prioritas !== filterPrioritas) return false
    return true
  }), [filterStatus, filterTipe, filterPrioritas])

  const kpiStats = useMemo(() => ({
    diajukan: db.workOrderAset.filter(w => w.status === 'DIAJUKAN').length,
    diterima: db.workOrderAset.filter(w => w.status === 'DITERIMA').length,
    dalamPerbaikan: db.workOrderAset.filter(w => w.status === 'DALAM_PERBAIKAN').length,
    selesaiHariIni: db.workOrderAset.filter(w => w.status === 'SELESAI' && w.tanggalSelesai?.startsWith(new Date().toISOString().slice(0,10))).length,
  }), [])

  const getAsetNama = (id: string) => db.aset.find(a => a.id === id)?.namaAset ?? id
  const getStafNama = (id?: string) => id ? (db.staf.find(s => s.id === id)?.nama ?? id) : '-'

  function handleBuat() {
    buatWorkOrder({ ...form, status: 'DIAJUKAN', createdBy: 'staf-001' })
    setShowModal(false)
    forceUpdate(n => n + 1)
  }

  function handleAction(status: StatusWorkOrder) {
    if (!selectedWO) return
    setError('')
    try {
      updateStatusWO(selectedWO.id, status, {
        teknisiId: actionParams.teknisiId || undefined,
        tanggalMulai: actionParams.tanggalMulai || undefined,
        catatanTeknisi: actionParams.catatanTeknisi || undefined,
        biayaPerbaikan: actionParams.biayaPerbaikan ? Number(actionParams.biayaPerbaikan) : undefined,
        alasanBatal: actionParams.alasan || undefined,
      })
      const updated = db.workOrderAset.find(w => w.id === selectedWO.id)
      setSelectedWO(updated ?? null)
      setActionModal(null)
      forceUpdate(n => n + 1)
    } catch (e: any) {
      setError(e.message)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Daftar Work Order</h1>
          <p className="text-sm text-gray-500">Manajemen pemeliharaan aset</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus size={16} /> Buat WO Baru
        </button>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Diajukan', value: kpiStats.diajukan, color: 'text-blue-600 bg-blue-50' },
          { label: 'Diterima', value: kpiStats.diterima, color: 'text-purple-600 bg-purple-50' },
          { label: 'Dalam Perbaikan', value: kpiStats.dalamPerbaikan, color: 'text-yellow-600 bg-yellow-50' },
          { label: 'Selesai Hari Ini', value: kpiStats.selesaiHariIni, color: 'text-green-600 bg-green-50' },
        ].map(k => (
          <div key={k.label} className={`rounded-xl p-4 ${k.color.split(' ')[1]}`}>
            <p className={`text-2xl font-bold ${k.color.split(' ')[0]}`}>{k.value}</p>
            <p className={`text-xs mt-0.5 ${k.color.split(' ')[0]} opacity-80`}>{k.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex gap-3">
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Status</option>
          {Object.keys(STATUS_COLOR).map(s => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
        </select>
        <select value={filterTipe} onChange={e => setFilterTipe(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Tipe</option>
          <option value="KOREKTIF">Korektif</option>
          <option value="PREVENTIF">Preventif</option>
        </select>
        <select value={filterPrioritas} onChange={e => setFilterPrioritas(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
          <option value="">Semua Prioritas</option>
          <option value="TINGGI">Tinggi</option>
          <option value="SEDANG">Sedang</option>
          <option value="RENDAH">Rendah</option>
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700 flex items-center gap-2">
          <AlertCircle size={14} /> {error}
          <button onClick={() => setError('')} className="ml-auto"><X size={14} /></button>
        </div>
      )}

      <div className="flex gap-4">
        {/* Table */}
        <div className="flex-1 bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Aset','Judul','Tipe','Prioritas','Status','Teknisi','Tgl Buat'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(w => (
                <tr key={w.id} onClick={() => { setSelectedWO(w); setError('') }}
                  className={`border-b border-gray-50 hover:bg-gray-50 cursor-pointer ${selectedWO?.id === w.id ? 'bg-primary-50' : ''}`}>
                  <td className="px-4 py-3 text-gray-900 font-medium max-w-[140px] truncate">{getAsetNama(w.asetId)}</td>
                  <td className="px-4 py-3 text-gray-700 max-w-[160px] truncate">{w.judulKerusakan}</td>
                  <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{w.tipe}</span></td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITAS_COLOR[w.prioritas]}`}>{w.prioritas}</span></td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[w.status]}`}>{w.status.replace(/_/g,' ')}</span></td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{getStafNama(w.teknisiId)}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{w.createdAt.slice(0,10)}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400 text-sm">Tidak ada work order</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Detail Panel */}
        {selectedWO && (
          <div className="w-72 bg-white rounded-xl border border-gray-200 p-4 space-y-4 shrink-0 overflow-y-auto max-h-[600px]">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm text-gray-900">Detail WO</h3>
              <button onClick={() => setSelectedWO(null)}><X size={16} className="text-gray-400" /></button>
            </div>
            <div className="space-y-2 text-sm">
              <div><span className="text-gray-500">Aset:</span> <span className="font-medium">{getAsetNama(selectedWO.asetId)}</span></div>
              <div><span className="text-gray-500">Judul:</span> {selectedWO.judulKerusakan}</div>
              <div><span className="text-gray-500">Deskripsi:</span> <span className="text-xs text-gray-600">{selectedWO.deskripsiKerusakan}</span></div>
              <div><span className="text-gray-500">Tipe:</span> {selectedWO.tipe}</div>
              <div><span className="text-gray-500">Prioritas:</span> <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITAS_COLOR[selectedWO.prioritas]}`}>{selectedWO.prioritas}</span></div>
              <div><span className="text-gray-500">Status:</span> <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[selectedWO.status]}`}>{selectedWO.status.replace(/_/g,' ')}</span></div>
              {selectedWO.teknisiId && <div><span className="text-gray-500">Teknisi:</span> {getStafNama(selectedWO.teknisiId)}</div>}
              {selectedWO.tanggalMulai && <div><span className="text-gray-500">Mulai:</span> {selectedWO.tanggalMulai.slice(0,10)}</div>}
              {selectedWO.tanggalSelesai && <div><span className="text-gray-500">Selesai:</span> {selectedWO.tanggalSelesai.slice(0,10)}</div>}
              {selectedWO.biayaPerbaikan && <div><span className="text-gray-500">Biaya:</span> {formatRupiah(selectedWO.biayaPerbaikan)}</div>}
              {selectedWO.catatanTeknisi && <div><span className="text-gray-500">Catatan:</span> <span className="text-xs text-gray-600">{selectedWO.catatanTeknisi}</span></div>}
              {selectedWO.refLaporanBoardingId && (
                <div className="bg-blue-50 rounded p-2 text-xs text-blue-700">Dari laporan boarding: {selectedWO.refLaporanBoardingId}</div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              {selectedWO.status === 'DIAJUKAN' && (
                <button onClick={() => { setActionModal('DITERIMA'); setActionParams(p => ({ ...p, tanggalMulai: new Date().toISOString().slice(0,10) })) }}
                  className="w-full bg-purple-600 text-white py-1.5 rounded-lg text-xs font-medium hover:bg-purple-700">
                  Terima WO
                </button>
              )}
              {selectedWO.status === 'DITERIMA' && (
                <button onClick={() => handleAction('DALAM_PERBAIKAN')}
                  className="w-full bg-yellow-500 text-white py-1.5 rounded-lg text-xs font-medium hover:bg-yellow-600">
                  Mulai Perbaikan
                </button>
              )}
              {selectedWO.status === 'DALAM_PERBAIKAN' && (
                <button onClick={() => setActionModal('SELESAI')}
                  className="w-full bg-green-600 text-white py-1.5 rounded-lg text-xs font-medium hover:bg-green-700">
                  Selesaikan
                </button>
              )}
              {selectedWO.status === 'SELESAI' && (
                <button onClick={() => handleAction('DIVERIFIKASI')}
                  className="w-full bg-emerald-600 text-white py-1.5 rounded-lg text-xs font-medium hover:bg-emerald-700">
                  Verifikasi
                </button>
              )}
              {!['DIVERIFIKASI','DIBATALKAN'].includes(selectedWO.status) && (
                <button onClick={() => setActionModal('DIBATALKAN')}
                  className="w-full border border-red-200 text-red-600 py-1.5 rounded-lg text-xs font-medium hover:bg-red-50">
                  Batalkan
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Buat WO Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-[440px] p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-gray-900">Buat Work Order Baru</h2>
              <button onClick={() => setShowModal(false)}><X size={18} className="text-gray-400" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Aset</label>
                <select value={form.asetId} onChange={e => setForm(f => ({ ...f, asetId: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  <option value="">Pilih aset...</option>
                  {db.aset.map(a => <option key={a.id} value={a.id}>{a.namaAset} ({a.kodeAset})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Tipe</label>
                  <select value={form.tipe} onChange={e => setForm(f => ({ ...f, tipe: e.target.value as TipeWorkOrder }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                    <option value="KOREKTIF">Korektif</option>
                    <option value="PREVENTIF">Preventif</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Prioritas</label>
                  <select value={form.prioritas} onChange={e => setForm(f => ({ ...f, prioritas: e.target.value as PrioritasWorkOrder }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                    <option value="RENDAH">Rendah</option>
                    <option value="SEDANG">Sedang</option>
                    <option value="TINGGI">Tinggi</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Judul Kerusakan</label>
                <input value={form.judulKerusakan} onChange={e => setForm(f => ({ ...f, judulKerusakan: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Deskripsi Kerusakan</label>
                <textarea value={form.deskripsiKerusakan} onChange={e => setForm(f => ({ ...f, deskripsiKerusakan: e.target.value }))} rows={3}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowModal(false)} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600">Batal</button>
              <button onClick={handleBuat} disabled={!form.asetId || !form.judulKerusakan}
                className="flex-1 bg-primary-600 text-white rounded-lg py-2 text-sm font-medium disabled:opacity-50 hover:bg-primary-700">
                Buat WO
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Action Modal */}
      {actionModal && selectedWO && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-[400px] p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-gray-900">
                {actionModal === 'DITERIMA' ? 'Terima Work Order' : actionModal === 'SELESAI' ? 'Selesaikan Work Order' : 'Batalkan Work Order'}
              </h2>
              <button onClick={() => setActionModal(null)}><X size={18} className="text-gray-400" /></button>
            </div>
            {actionModal === 'DITERIMA' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Teknisi</label>
                  <select value={actionParams.teknisiId} onChange={e => setActionParams(p => ({ ...p, teknisiId: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none">
                    <option value="">Pilih teknisi...</option>
                    {db.staf.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Tanggal Mulai</label>
                  <input type="date" value={actionParams.tanggalMulai} onChange={e => setActionParams(p => ({ ...p, tanggalMulai: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                </div>
              </div>
            )}
            {actionModal === 'SELESAI' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Catatan Teknisi <span className="text-red-500">*</span></label>
                  <textarea value={actionParams.catatanTeknisi} onChange={e => setActionParams(p => ({ ...p, catatanTeknisi: e.target.value }))} rows={3}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Biaya Perbaikan (Rp, opsional)</label>
                  <input type="number" value={actionParams.biayaPerbaikan} onChange={e => setActionParams(p => ({ ...p, biayaPerbaikan: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                </div>
              </div>
            )}
            {actionModal === 'DIBATALKAN' && (
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Alasan Pembatalan</label>
                <textarea value={actionParams.alasan} onChange={e => setActionParams(p => ({ ...p, alasan: e.target.value }))} rows={3}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
            )}
            {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
            <div className="flex gap-3 mt-5">
              <button onClick={() => setActionModal(null)} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600">Batal</button>
              <button onClick={() => handleAction(actionModal as StatusWorkOrder)}
                disabled={actionModal === 'SELESAI' && !actionParams.catatanTeknisi}
                className="flex-1 bg-primary-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-primary-700 disabled:opacity-50">
                Konfirmasi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
