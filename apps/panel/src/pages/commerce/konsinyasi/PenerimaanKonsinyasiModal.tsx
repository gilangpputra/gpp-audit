import { useState } from 'react'
import { Plus, Trash2, Package } from 'lucide-react'
import { db, generateId, persistDb, formatRupiah } from '@shared/index'
import type { MitraKonsinyasi, PenerimaanKonsinyasiItem } from '@shared/types'

interface Props {
  mitra: MitraKonsinyasi
  onClose: () => void
}

export default function PenerimaanKonsinyasiModal({ mitra, onClose }: Props) {
  const today = new Date().toISOString().slice(0, 10)
  const [tanggal, setTanggal] = useState(today)
  const [catatan, setCatatan] = useState('')
  const [error, setError] = useState('')

  const mitraProduk = db.produk.filter(
    p => mitra.produkIds.includes(p.id) && p.isConsignment
  )

  const emptyRow = (): PenerimaanKonsinyasiItem & { _key: string } => ({
    _key: generateId('row'),
    produkId: mitraProduk[0]?.id ?? '',
    namaProduk: mitraProduk[0]?.nama ?? '',
    jumlah: 1,
    hargaTitip: undefined,
  })

  const [items, setItems] = useState<(PenerimaanKonsinyasiItem & { _key: string })[]>(
    mitraProduk.length > 0 ? [emptyRow()] : []
  )

  function updateItem(key: string, field: string, val: string | number) {
    setItems(prev => prev.map(r => {
      if (r._key !== key) return r
      if (field === 'produkId') {
        const p = db.produk.find(pr => pr.id === val)
        return { ...r, produkId: String(val), namaProduk: p?.nama ?? '' }
      }
      return { ...r, [field]: val }
    }))
    setError('')
  }

  function addRow() {
    setItems(prev => [...prev, emptyRow()])
  }

  function removeRow(key: string) {
    setItems(prev => prev.filter(r => r._key !== key))
  }

  function handleSimpan() {
    if (items.length === 0) { setError('Minimal 1 item harus diisi.'); return }
    for (const item of items) {
      if (!item.produkId) { setError('Pilih produk untuk semua baris.'); return }
      if (!item.jumlah || item.jumlah <= 0) { setError('Jumlah harus lebih dari 0.'); return }
    }

    const entry = {
      id: generateId('pk-kon'),
      mitraId: mitra.id,
      tanggal: new Date(tanggal).toISOString(),
      items: items.map(({ _key, ...rest }) => rest),
      catatanPenerimaan: catatan.trim() || undefined,
      dicatatOleh: 'staf-001',
      status: 'SELESAI' as const,
    }
    db.penerimaanKonsinyasi.push(entry)

    // update stok per produk
    for (const item of items) {
      const p = db.produk.find(pr => pr.id === item.produkId)
      if (p) {
        p.stok += item.jumlah
        if (p.stok_titip !== undefined) p.stok_titip += item.jumlah
        else p.stok_titip = item.jumlah
      }
    }

    persistDb()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-6 space-y-5">
        <div className="flex items-center gap-3">
          <Package size={20} className="text-primary" />
          <div>
            <h2 className="font-semibold text-gray-900">Terima Stok Konsinyasi</h2>
            <p className="text-sm text-gray-500">{mitra.nama}</p>
          </div>
        </div>

        {/* Tanggal */}
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="text-xs font-medium text-gray-600 mb-1 block">Tanggal Penerimaan</label>
            <input
              type="date"
              value={tanggal}
              onChange={e => setTanggal(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
            />
          </div>
        </div>

        {/* Item rows */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-medium text-gray-600">Daftar Produk Diterima</label>
            <button
              onClick={addRow}
              className="flex items-center gap-1 text-xs text-primary hover:underline"
            >
              <Plus size={12} /> Tambah Baris
            </button>
          </div>

          {mitraProduk.length === 0 && (
            <p className="text-sm text-amber-600 bg-amber-50 rounded-lg px-3 py-2">
              Mitra ini belum memiliki produk konsinyasi. Tambahkan produk terlebih dahulu di master Produk.
            </p>
          )}

          <div className="space-y-2">
            {items.map(item => (
              <div key={item._key} className="flex gap-2 items-start">
                <select
                  value={item.produkId}
                  onChange={e => updateItem(item._key, 'produkId', e.target.value)}
                  className="flex-1 border border-gray-200 rounded-lg px-2 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                >
                  {mitraProduk.map(p => (
                    <option key={p.id} value={p.id}>{p.nama}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  value={item.jumlah}
                  onChange={e => updateItem(item._key, 'jumlah', parseInt(e.target.value) || 1)}
                  placeholder="Qty"
                  className="w-20 border border-gray-200 rounded-lg px-2 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                />
                <input
                  type="number"
                  min={0}
                  value={item.hargaTitip ?? ''}
                  onChange={e => updateItem(item._key, 'hargaTitip', parseInt(e.target.value) || 0)}
                  placeholder="Harga titip (opsional)"
                  className="w-36 border border-gray-200 rounded-lg px-2 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                />
                <button onClick={() => removeRow(item._key)} className="p-2 text-red-400 hover:text-red-600">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        {items.length > 0 && (
          <div className="bg-gray-50 rounded-lg p-3 text-sm">
            <span className="text-gray-600">Total item: </span>
            <span className="font-semibold">{items.reduce((s, i) => s + i.jumlah, 0)} pcs</span>
            {items.some(i => i.hargaTitip) && (
              <>
                <span className="ml-4 text-gray-600">Nilai titip: </span>
                <span className="font-semibold">
                  {formatRupiah(items.reduce((s, i) => s + (i.hargaTitip ?? 0) * i.jumlah, 0))}
                </span>
              </>
            )}
          </div>
        )}

        {/* Catatan */}
        <div>
          <label className="text-xs font-medium text-gray-600 mb-1 block">Catatan (opsional)</label>
          <textarea
            value={catatan}
            onChange={e => setCatatan(e.target.value)}
            rows={2}
            placeholder="Contoh: Titipan kue minggu ke-3..."
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:ring-2 focus:ring-primary/20 outline-none"
          />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="flex justify-end gap-3 pt-2">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">
            Batal
          </button>
          <button
            onClick={handleSimpan}
            disabled={items.length === 0}
            className="px-5 py-2 bg-primary text-white text-sm font-medium rounded-xl hover:bg-primary/90 disabled:opacity-50"
          >
            Simpan Penerimaan
          </button>
        </div>
      </div>
    </div>
  )
}
