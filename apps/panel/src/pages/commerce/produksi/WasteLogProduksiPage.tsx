import { useState, useMemo } from 'react'
import { db, formatRupiah } from '@shared/index'
import type { WasteLogProduksi, TipeWasteProduksi, StatusWasteProduksi } from '@shared/types'
import { useCommerceStore } from '../../../store/commerceStore'
import { Plus, X, AlertTriangle, Info, Layers } from 'lucide-react'
import { BatchWasteModal } from './BatchWasteModal'

type FilterTipe = 'SEMUA' | TipeWasteProduksi
type FilterStatus = 'SEMUA' | StatusWasteProduksi

const TIPE_BADGE: Record<TipeWasteProduksi, string> = {
  PRODUK_GAGAL:    'bg-red-100 text-red-700',
  BAHAN_KADALUARSA: 'bg-orange-100 text-orange-700',
  SISA_PRODUKSI:   'bg-yellow-100 text-yellow-700',
  LAINNYA:         'bg-gray-100 text-gray-600',
}

const TIPE_LABEL: Record<TipeWasteProduksi, string> = {
  PRODUK_GAGAL:    'Produk Gagal',
  BAHAN_KADALUARSA: 'Bahan Kadaluarsa',
  SISA_PRODUKSI:   'Sisa Produksi',
  LAINNYA:         'Lainnya',
}

const STATUS_BADGE: Record<StatusWasteProduksi, string> = {
  PENDING_APPROVAL: 'bg-yellow-100 text-yellow-700',
  APPROVED:         'bg-green-100 text-green-700',
  REJECTED:         'bg-red-100 text-red-600',
}

export function WasteLogProduksiPage() {
  const { addWasteLogProduksi, approveWasteLogProduksi, rejectWasteLogProduksi } = useCommerceStore()
  const [, forceUpdate] = useState(0)
  const rerender = () => forceUpdate(n => n + 1)

  const [filterTipe, setFilterTipe] = useState<FilterTipe>('SEMUA')
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('SEMUA')
  const [showModal, setShowModal] = useState(false)
  const [showBatch, setShowBatch] = useState(false)

  const filtered = useMemo(() => {
    return db.wasteLogProduksi.filter(w => {
      if (filterTipe !== 'SEMUA' && w.tipe !== filterTipe) return false
      if (filterStatus !== 'SEMUA' && w.status !== filterStatus) return false
      return true
    }).slice().reverse()
  }, [filterTipe, filterStatus, db.wasteLogProduksi.length])

  const totalNilaiPending = db.wasteLogProduksi
    .filter(w => w.status === 'PENDING_APPROVAL')
    .reduce((s, w) => s + w.nilaiKerugian, 0)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-gray-900">Waste Log Produksi</h2>
            <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
              <Info className="w-3 h-3" /> Terpisah dari Waste Log Inventori
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">Catat dan kelola limbah/waste dari proses produksi</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowBatch(true)}
            className="flex items-center gap-1.5 border border-gray-200 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-50">
            <Layers className="w-4 h-4" /> Input Batch
          </button>
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 bg-primary text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-primary/90">
            <Plus className="w-4 h-4" /> Tambah Waste
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <SummaryCard
          label="Pending Approval"
          value={db.wasteLogProduksi.filter(w => w.status === 'PENDING_APPROVAL').length}
          sub={`Nilai: ${formatRupiah(totalNilaiPending)}`}
          color="yellow"
        />
        <SummaryCard
          label="Total Approved"
          value={db.wasteLogProduksi.filter(w => w.status === 'APPROVED').length}
          sub={`Nilai: ${formatRupiah(db.wasteLogProduksi.filter(w => w.status === 'APPROVED').reduce((s, w) => s + w.nilaiKerugian, 0))}`}
          color="green"
        />
        <SummaryCard
          label="Total Kerugian (Approved)"
          value={formatRupiah(db.wasteLogProduksi.filter(w => w.status === 'APPROVED').reduce((s, w) => s + w.nilaiKerugian, 0))}
          sub="Akumulasi semua waste"
          color="red"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex gap-1.5">
          <span className="text-xs text-gray-500 self-center">Tipe:</span>
          {(['SEMUA', 'PRODUK_GAGAL', 'BAHAN_KADALUARSA', 'SISA_PRODUKSI', 'LAINNYA'] as FilterTipe[]).map(f => (
            <button key={f} onClick={() => setFilterTipe(f)}
              className={`px-2.5 py-0.5 rounded-full text-xs font-medium border transition-colors ${
                filterTipe === f ? 'bg-primary text-white border-primary' : 'text-gray-600 border-gray-200 hover:border-gray-400'
              }`}>{f === 'SEMUA' ? 'Semua' : TIPE_LABEL[f as TipeWasteProduksi]}</button>
          ))}
        </div>
        <div className="flex gap-1.5">
          <span className="text-xs text-gray-500 self-center">Status:</span>
          {(['SEMUA', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED'] as FilterStatus[]).map(f => (
            <button key={f} onClick={() => setFilterStatus(f)}
              className={`px-2.5 py-0.5 rounded-full text-xs font-medium border transition-colors ${
                filterStatus === f ? 'bg-primary text-white border-primary' : 'text-gray-600 border-gray-200 hover:border-gray-400'
              }`}>{f === 'SEMUA' ? 'Semua' : f.replace('_', ' ')}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-auto rounded-xl border border-gray-200">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Tgl</th>
              <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Tipe</th>
              <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Item</th>
              <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">Jumlah</th>
              <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">Nilai Kerugian</th>
              <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Alasan</th>
              <th className="text-center px-3 py-2 text-xs font-semibold text-gray-500">Status</th>
              <th className="px-3 py-2 text-xs font-semibold text-gray-500">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((waste: WasteLogProduksi) => (
              <tr key={waste.id}
                className={`border-b border-gray-100 hover:bg-gray-50 ${
                  waste.status === 'PENDING_APPROVAL' ? 'bg-yellow-50' : ''
                }`}>
                <td className="px-3 py-2 text-xs text-gray-500">{waste.createdAt.slice(0, 10)}</td>
                <td className="px-3 py-2">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${TIPE_BADGE[waste.tipe]}`}>
                    {TIPE_LABEL[waste.tipe]}
                  </span>
                </td>
                <td className="px-3 py-2 font-medium text-gray-900">{waste.namaItem}</td>
                <td className="px-3 py-2 text-right">{waste.jumlah} {waste.satuan}</td>
                <td className="px-3 py-2 text-right font-semibold text-red-600">{formatRupiah(waste.nilaiKerugian)}</td>
                <td className="px-3 py-2 text-gray-500 text-xs max-w-[150px] truncate">{waste.alasan}</td>
                <td className="px-3 py-2 text-center">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[waste.status]}`}>
                    {waste.status.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-3 py-2">
                  {waste.status === 'PENDING_APPROVAL' && (
                    <div className="flex gap-1">
                      <button onClick={() => { approveWasteLogProduksi(waste.id, 'staf-001'); rerender() }}
                        className="text-xs px-2 py-0.5 bg-green-600 text-white rounded hover:bg-green-700">Approve</button>
                      <button onClick={() => { rejectWasteLogProduksi(waste.id); rerender() }}
                        className="text-xs px-2 py-0.5 border border-red-300 text-red-600 rounded hover:bg-red-50">Reject</button>
                    </div>
                  )}
                  {waste.approvedBy && (
                    <span className="text-xs text-gray-400">oleh {waste.approvedBy}</span>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="px-3 py-8 text-center text-sm text-gray-400">Belum ada waste log produksi</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <WasteFormModal
          onClose={() => setShowModal(false)}
          onSaved={() => { setShowModal(false); rerender() }}
          onAdd={addWasteLogProduksi}
        />
      )}
      {showBatch && (
        <BatchWasteModal
          onClose={() => setShowBatch(false)}
          onSaved={() => { setShowBatch(false); rerender() }}
          onAdd={addWasteLogProduksi}
        />
      )}
    </div>
  )
}

function SummaryCard({ label, value, sub, color }: {
  label: string; value: string | number; sub: string; color: 'yellow' | 'green' | 'red'
}) {
  const colorMap = {
    yellow: 'border-yellow-200 bg-yellow-50',
    green: 'border-green-200 bg-green-50',
    red: 'border-red-200 bg-red-50',
  }
  return (
    <div className={`border rounded-xl p-3 ${colorMap[color]}`}>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-lg font-bold text-gray-900 mt-0.5">{value}</p>
      <p className="text-xs text-gray-500 mt-0.5">{sub}</p>
    </div>
  )
}

function WasteFormModal({ onClose, onSaved, onAdd }: {
  onClose: () => void
  onSaved: () => void
  onAdd: (data: Omit<WasteLogProduksi, 'id' | 'createdAt'>) => void
}) {
  const [tipe, setTipe] = useState<TipeWasteProduksi>('PRODUK_GAGAL')
  const [itemId, setItemId] = useState('')
  const [jumlah, setJumlah] = useState(1)
  const [nilaiKerugian, setNilaiKerugian] = useState(0)
  const [alasan, setAlasan] = useState('')
  const [batchId, setBatchId] = useState('')
  const [error, setError] = useState('')

  const produkList = db.produk.filter(p => p.aktif)
  const bahanList = db.bahanBaku.filter(b => b.status === 'AKTIF')
  const isBahan = tipe === 'BAHAN_KADALUARSA'
  const selectedItem = isBahan
    ? db.bahanBaku.find(b => b.id === itemId)
    : db.produk.find(p => p.id === itemId)

  // Auto-calculate nilai kerugian
  function recalcNilai(id: string, qty: number, isBahanType: boolean) {
    if (isBahanType) {
      const b = db.bahanBaku.find(x => x.id === id)
      if (b) setNilaiKerugian(Math.round(b.hargaBeli * qty))
    } else {
      const p = db.produk.find(x => x.id === id)
      if (p) setNilaiKerugian(Math.round((p.hargaPokok ?? p.harga_beli ?? 0) * qty))
    }
  }

  function handleTipeChange(val: TipeWasteProduksi) {
    setTipe(val)
    setItemId('')
    setNilaiKerugian(0)
  }

  function handleItemChange(id: string) {
    setItemId(id)
    recalcNilai(id, jumlah, tipe === 'BAHAN_KADALUARSA')
  }

  function handleJumlahChange(val: number) {
    setJumlah(val)
    if (itemId) recalcNilai(itemId, val, tipe === 'BAHAN_KADALUARSA')
  }

  const needsApproval = nilaiKerugian > 300000

  function handleSubmit() {
    if (!itemId) { setError('Pilih item'); return }
    if (!alasan.trim()) { setError('Alasan wajib diisi'); return }
    onAdd({
      tipe,
      bahanBakuId: isBahan ? itemId : undefined,
      produkId: !isBahan ? itemId : undefined,
      namaItem: selectedItem?.nama ?? '',
      jumlah,
      satuan: isBahan ? (selectedItem as typeof bahanList[0])?.satuan ?? 'PCS' : 'PCS',
      nilaiKerugian,
      alasan,
      batchProduksiId: batchId || undefined,
      status: needsApproval ? 'PENDING_APPROVAL' : 'APPROVED',
      createdBy: 'staf-001',
    })
    onSaved()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Tambah Waste Produksi</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Tipe Waste</label>
            <select value={tipe} onChange={e => handleTipeChange(e.target.value as TipeWasteProduksi)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
              {Object.entries(TIPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              {isBahan ? 'Bahan Baku' : 'Produk'}
            </label>
            <select value={itemId} onChange={e => handleItemChange(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
              <option value="">-- Pilih --</option>
              {isBahan
                ? bahanList.map(b => <option key={b.id} value={b.id}>{b.nama} (stok: {b.stok} {b.satuan})</option>)
                : produkList.map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}
            </select>
          </div>

          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-600 mb-1">Jumlah</label>
              <input type="number" min="0.01" step="0.01" value={jumlah}
                onChange={e => handleJumlahChange(Number(e.target.value))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-600 mb-1">Nilai Kerugian (Rp)</label>
              <input type="number" min="0" value={nilaiKerugian}
                onChange={e => setNilaiKerugian(Number(e.target.value))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Alasan *</label>
            <input value={alasan} onChange={e => setAlasan(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Kaitkan Batch (opsional)</label>
            <select value={batchId} onChange={e => setBatchId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
              <option value="">-- Tidak dikaitkan --</option>
              {db.batchProduksi.map(b => (
                <option key={b.id} value={b.id}>{b.id} — {b.namaProduk} ({b.status})</option>
              ))}
            </select>
          </div>

          {needsApproval && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex gap-2">
              <AlertTriangle className="w-4 h-4 text-yellow-600 shrink-0 mt-0.5" />
              <p className="text-xs text-yellow-700">
                Nilai kerugian &gt; Rp 300.000 — akan memerlukan approval sebelum stok dikurangi.
              </p>
            </div>
          )}

          {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
        </div>
        <div className="flex justify-end gap-2 px-5 py-4 border-t border-gray-100">
          <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50">Batal</button>
          <button onClick={handleSubmit}
            className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90">
            {needsApproval ? 'Kirim untuk Approval' : 'Simpan'}
          </button>
        </div>
      </div>
    </div>
  )
}
