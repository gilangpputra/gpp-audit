import { useState } from 'react'
import { db, generateId } from '@shared/index'
import type { WasteLogProduksi, TipeWasteProduksi } from '@shared/types'
import { Plus, X } from 'lucide-react'

const TIPE_LABEL: Record<TipeWasteProduksi, string> = {
  PRODUK_GAGAL:    'Produk Gagal',
  BAHAN_KADALUARSA: 'Bahan Kadaluarsa',
  SISA_PRODUKSI:   'Sisa Produksi',
  LAINNYA:         'Lainnya',
}

interface BatchRow { id: string; tipe: TipeWasteProduksi; itemId: string; jumlah: number; alasan: string }

interface Props {
  onClose: () => void
  onSaved: () => void
  onAdd: (data: Omit<WasteLogProduksi, 'id' | 'createdAt'>) => void
}

export function BatchWasteModal({ onClose, onSaved, onAdd }: Props) {
  const emptyRow = (): BatchRow => ({ id: generateId('br'), tipe: 'PRODUK_GAGAL', itemId: '', jumlah: 1, alasan: '' })
  const [rows, setRows] = useState<BatchRow[]>([emptyRow()])
  const [error, setError] = useState('')
  const produkList = db.produk.filter(p => p.aktif)
  const bahanList = db.bahanBaku.filter(b => b.status === 'AKTIF')

  function updateRow(id: string, field: keyof BatchRow, val: string | number) {
    setRows(prev => prev.map(r => r.id === id
      ? { ...r, [field]: val, ...(field === 'tipe' ? { itemId: '' } : {}) }
      : r
    ))
  }

  function handleSubmit() {
    const invalid = rows.find(r => !r.itemId || !r.alasan.trim())
    if (invalid) { setError('Lengkapi semua baris (item + alasan)'); return }
    rows.forEach(row => {
      const isBahan = row.tipe === 'BAHAN_KADALUARSA'
      const item = isBahan
        ? db.bahanBaku.find(b => b.id === row.itemId)
        : db.produk.find(p => p.id === row.itemId)
      const hargaPokok = isBahan
        ? (db.bahanBaku.find(b => b.id === row.itemId)?.hargaBeli ?? 0)
        : ((db.produk.find(p => p.id === row.itemId) as { hargaPokok?: number; harga_beli?: number } | undefined)?.hargaPokok
          ?? (db.produk.find(p => p.id === row.itemId) as { harga_beli?: number } | undefined)?.harga_beli
          ?? 0)
      const nilaiKerugian = Math.round(hargaPokok * row.jumlah)
      onAdd({
        tipe: row.tipe,
        namaItem: item?.nama ?? row.itemId,
        jumlah: row.jumlah,
        satuan: 'PCS',
        nilaiKerugian,
        alasan: row.alasan,
        status: nilaiKerugian > 300000 ? 'PENDING_APPROVAL' : 'APPROVED',
        createdBy: 'staf-001',
        ...(isBahan ? { bahanBakuId: row.itemId } : { produkId: row.itemId }),
      })
    })
    onSaved()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <h3 className="font-semibold text-gray-900">Input Batch Waste Produksi</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="overflow-y-auto flex-1 p-4 space-y-2">
          {rows.map(row => (
            <div key={row.id} className="grid grid-cols-[130px_1fr_75px_1fr_28px] gap-2 items-center">
              <select value={row.tipe} onChange={e => updateRow(row.id, 'tipe', e.target.value)}
                className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs">
                {Object.entries(TIPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <select value={row.itemId} onChange={e => updateRow(row.id, 'itemId', e.target.value)}
                className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs">
                <option value="">— Pilih item —</option>
                {(row.tipe === 'BAHAN_KADALUARSA' ? bahanList : produkList).map(x => (
                  <option key={x.id} value={x.id}>{x.nama}</option>
                ))}
              </select>
              <input type="number" min={1} value={row.jumlah}
                onChange={e => updateRow(row.id, 'jumlah', Number(e.target.value))}
                className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-right" />
              <input value={row.alasan} onChange={e => updateRow(row.id, 'alasan', e.target.value)}
                placeholder="Alasan *" className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs" />
              <button onClick={() => rows.length > 1 && setRows(prev => prev.filter(r => r.id !== row.id))}
                className="text-gray-300 hover:text-red-400" disabled={rows.length === 1}>
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button onClick={() => setRows(prev => [...prev, emptyRow()])}
            className="text-xs text-primary-600 hover:underline flex items-center gap-1 mt-1">
            <Plus className="w-3 h-3" /> Tambah baris
          </button>
          {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg mt-1">{error}</p>}
        </div>
        <div className="flex justify-between items-center px-5 py-4 border-t border-gray-100 shrink-0">
          <span className="text-xs text-gray-500">{rows.length} item akan disubmit</span>
          <div className="flex gap-2">
            <button onClick={onClose}
              className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50">Batal</button>
            <button onClick={handleSubmit}
              className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90">
              Submit Batch
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
