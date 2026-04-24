import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { db, generateId, persistDb } from '@shared/index'
import type { PurchaseRequest, PurchaseRequestItem } from '@shared/types'

interface ItemRow { id: string; bahanBakuId: string; jumlah: number; satuan: string; keterangan: string }

function generateNoPR(): string {
  const now = new Date()
  const yy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const seq = db.purchaseRequest.length + 1
  return `PR/${yy}/${mm}/${String(seq).padStart(3, '0')}`
}

export function PRFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id

  const [pemohon, setPemohon] = useState('Staf Pengadaan')
  const [keterangan, setKeterangan] = useState('')
  const [items, setItems] = useState<ItemRow[]>([
    { id: generateId('row'), bahanBakuId: '', jumlah: 1, satuan: 'KG', keterangan: '' },
  ])

  useEffect(() => {
    if (isEdit) {
      const pr = db.purchaseRequest.find(p => p.id === id)
      if (pr) {
        setPemohon(pr.pemohon)
        setKeterangan(pr.keterangan ?? '')
        const existingItems = db.purchaseRequestItem.filter(i => i.prId === id)
        if (existingItems.length) {
          setItems(existingItems.map(i => ({
            id: i.id, bahanBakuId: i.bahanBakuId,
            jumlah: i.jumlah, satuan: i.satuan, keterangan: i.keterangan ?? '',
          })))
        }
      }
    }
  }, [id, isEdit])

  function addItem() {
    setItems(prev => [...prev, { id: generateId('row'), bahanBakuId: '', jumlah: 1, satuan: 'KG', keterangan: '' }])
  }

  function removeItem(rowId: string) {
    setItems(prev => prev.filter(r => r.id !== rowId))
  }

  function updateItem(rowId: string, field: keyof ItemRow, value: string | number) {
    setItems(prev => prev.map(r => {
      if (r.id !== rowId) return r
      if (field === 'bahanBakuId') {
        const bb = db.bahanBaku.find(b => b.id === value)
        return { ...r, bahanBakuId: value as string, satuan: bb?.satuan ?? r.satuan }
      }
      return { ...r, [field]: value }
    }))
  }

  function save(status: 'DRAFT' | 'MENUNGGU_PERSETUJUAN') {
    const validItems = items.filter(i => i.bahanBakuId && i.jumlah > 0)
    if (!validItems.length) { alert('Tambahkan minimal 1 item'); return }

    const now = new Date().toISOString()

    if (isEdit) {
      const prIdx = db.purchaseRequest.findIndex(p => p.id === id)
      if (prIdx !== -1) {
        db.purchaseRequest[prIdx].pemohon = pemohon
        db.purchaseRequest[prIdx].keterangan = keterangan || undefined
        db.purchaseRequest[prIdx].status = status
        db.purchaseRequest[prIdx].updatedAt = now
        // Remove old items, add new ones
        const existing = db.purchaseRequestItem.filter(i => i.prId !== id)
        db.purchaseRequestItem.splice(0, db.purchaseRequestItem.length, ...existing)
        validItems.forEach(row => {
          db.purchaseRequestItem.push({
            id: generateId('pri'), prId: id!,
            bahanBakuId: row.bahanBakuId, jumlah: row.jumlah,
            satuan: row.satuan, keterangan: row.keterangan || undefined,
          } as PurchaseRequestItem)
        })
      }
    } else {
      const pr: PurchaseRequest = {
        id: generateId('pr'), noPR: generateNoPR(), tanggal: now.slice(0, 10),
        pemohon, keterangan: keterangan || undefined, status,
        isAutomatic: false, createdAt: now, updatedAt: now,
      }
      db.purchaseRequest.push(pr)
      validItems.forEach(row => {
        db.purchaseRequestItem.push({
          id: generateId('pri'), prId: pr.id,
          bahanBakuId: row.bahanBakuId, jumlah: row.jumlah,
          satuan: row.satuan, keterangan: row.keterangan || undefined,
        } as PurchaseRequestItem)
      })
    }

    persistDb()
    navigate('/procurement/pr')
  }

  const aktiveBahanBaku = db.bahanBaku.filter(b => b.status === 'AKTIF')

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-gray-900">{isEdit ? 'Edit' : 'Buat'} Purchase Request</h1>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Pemohon</label>
            <input value={pemohon} onChange={e => setPemohon(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Keterangan</label>
            <input value={keterangan} onChange={e => setKeterangan(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
              placeholder="Opsional..." />
          </div>
        </div>

        {/* Items */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-medium text-gray-700">Items</label>
            <button onClick={addItem}
              className="text-xs text-primary-600 hover:text-primary-700 font-medium">+ Tambah Item</button>
          </div>
          <div className="space-y-2">
            {items.map((row, idx) => (
              <div key={row.id} className="flex gap-2 items-start">
                <span className="text-xs text-gray-400 pt-2 w-5 shrink-0">{idx + 1}.</span>
                <select
                  value={row.bahanBakuId}
                  onChange={e => updateItem(row.id, 'bahanBakuId', e.target.value)}
                  className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
                  <option value="">— Pilih Bahan Baku —</option>
                  {aktiveBahanBaku.map(b => (
                    <option key={b.id} value={b.id}>{b.nama} (Stok: {b.stok} {b.satuan})</option>
                  ))}
                </select>
                <input
                  type="number" min={1}
                  value={row.jumlah}
                  onChange={e => updateItem(row.id, 'jumlah', Number(e.target.value))}
                  className="w-24 border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-right"
                  placeholder="Jumlah" />
                <input
                  value={row.satuan}
                  onChange={e => updateItem(row.id, 'satuan', e.target.value)}
                  className="w-20 border border-gray-200 rounded-lg px-3 py-1.5 text-sm"
                  placeholder="Satuan" />
                <input
                  value={row.keterangan}
                  onChange={e => updateItem(row.id, 'keterangan', e.target.value)}
                  className="w-36 border border-gray-200 rounded-lg px-3 py-1.5 text-sm"
                  placeholder="Keterangan" />
                {items.length > 1 && (
                  <button onClick={() => removeItem(row.id)}
                    className="text-red-400 hover:text-red-500 pt-1.5 text-lg leading-none">×</button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={() => navigate('/procurement/pr')}
          className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
          Batal
        </button>
        <button onClick={() => save('DRAFT')}
          className="px-4 py-2 border border-primary-300 text-primary-700 rounded-lg text-sm hover:bg-primary-50">
          Simpan Draft
        </button>
        <button onClick={() => save('MENUNGGU_PERSETUJUAN')}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700">
          Simpan & Kirim untuk Persetujuan
        </button>
      </div>
    </div>
  )
}
