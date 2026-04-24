import { useState, useEffect } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { db, generateId, persistDb, formatRupiah } from '@shared/index'
import type { PurchaseOrder, PurchaseOrderItem } from '@shared/types'

interface ItemRow { id: string; bahanBakuId: string; jumlah: number; hargaSatuan: number; satuan: string; keterangan: string }

function generateNoPO(): string {
  const now = new Date()
  const yy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const seq = db.purchaseOrder.length + 1
  return `PO/${yy}/${mm}/${String(seq).padStart(3, '0')}`
}

export function POFormPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const isEdit = !!id
  const prIdFromQuery = searchParams.get('prId')

  const [supplierId, setSupplierId] = useState('')
  const [prId, setPrId] = useState(prIdFromQuery ?? '')
  const [termin, setTermin] = useState(30)
  const [estimasiKirim, setEstimasiKirim] = useState(3)
  const [keterangan, setKeterangan] = useState('')
  const [items, setItems] = useState<ItemRow[]>([
    { id: generateId('row'), bahanBakuId: '', jumlah: 1, hargaSatuan: 0, satuan: 'KG', keterangan: '' },
  ])

  // Auto-fill from PR if prId is provided
  useEffect(() => {
    if (prIdFromQuery && !isEdit) {
      const prItems = db.purchaseRequestItem.filter(i => i.prId === prIdFromQuery)
      if (prItems.length) {
        setItems(prItems.map(i => {
          const bb = db.bahanBaku.find(b => b.id === i.bahanBakuId)
          return {
            id: generateId('row'), bahanBakuId: i.bahanBakuId,
            jumlah: i.jumlah, hargaSatuan: bb?.hargaBeli ?? 0,
            satuan: i.satuan, keterangan: i.keterangan ?? '',
          }
        }))
      }
    }
  }, [prIdFromQuery, isEdit])

  useEffect(() => {
    if (isEdit) {
      const po = db.purchaseOrder.find(p => p.id === id)
      if (po) {
        setSupplierId(po.supplierId)
        setPrId(po.prId ?? '')
        setTermin(po.termin)
        setEstimasiKirim(po.estimasiKirim)
        setKeterangan(po.keterangan ?? '')
        const existingItems = db.purchaseOrderItem.filter(i => i.poId === id)
        if (existingItems.length) {
          setItems(existingItems.map(i => ({
            id: i.id, bahanBakuId: i.bahanBakuId,
            jumlah: i.jumlah, hargaSatuan: i.hargaSatuan,
            satuan: i.satuan, keterangan: i.keterangan ?? '',
          })))
        }
      }
    }
  }, [id, isEdit])

  function addItem() {
    setItems(prev => [...prev, { id: generateId('row'), bahanBakuId: '', jumlah: 1, hargaSatuan: 0, satuan: 'KG', keterangan: '' }])
  }

  function removeItem(rowId: string) {
    setItems(prev => prev.filter(r => r.id !== rowId))
  }

  function updateItem(rowId: string, field: keyof ItemRow, value: string | number) {
    setItems(prev => prev.map(r => {
      if (r.id !== rowId) return r
      if (field === 'bahanBakuId') {
        const bb = db.bahanBaku.find(b => b.id === value)
        return { ...r, bahanBakuId: value as string, satuan: bb?.satuan ?? r.satuan, hargaSatuan: bb?.hargaBeli ?? 0 }
      }
      return { ...r, [field]: value }
    }))
  }

  const subtotal = items.reduce((s, r) => s + r.jumlah * r.hargaSatuan, 0)
  const ppn = Math.round(subtotal * 0.11)
  const total = subtotal + ppn

  function save(kirim: boolean) {
    if (!supplierId) { alert('Pilih supplier terlebih dahulu'); return }
    const validItems = items.filter(i => i.bahanBakuId && i.jumlah > 0)
    if (!validItems.length) { alert('Tambahkan minimal 1 item'); return }

    const now = new Date().toISOString()
    // G30 — PO nilai > 5jt butuh approval sebelum dikirim ke supplier
    const needsApproval = !isEdit && total > 5_000_000
    const targetStatus: PurchaseOrder['status'] = needsApproval ? 'MENUNGGU_APPROVAL' : (kirim ? 'DIKIRIM' : 'DRAFT')

    if (isEdit) {
      const poIdx = db.purchaseOrder.findIndex(p => p.id === id)
      if (poIdx !== -1) {
        Object.assign(db.purchaseOrder[poIdx], {
          supplierId, prId: prId || undefined, termin, estimasiKirim,
          keterangan: keterangan || undefined, status: targetStatus, updatedAt: now,
        })
        const rest = db.purchaseOrderItem.filter(i => i.poId !== id)
        db.purchaseOrderItem.splice(0, db.purchaseOrderItem.length, ...rest)
        validItems.forEach(row => {
          db.purchaseOrderItem.push({ id: generateId('poi'), poId: id!, bahanBakuId: row.bahanBakuId,
            jumlah: row.jumlah, hargaSatuan: row.hargaSatuan, satuan: row.satuan,
            keterangan: row.keterangan || undefined } as PurchaseOrderItem)
        })
      }
    } else {
      const po: PurchaseOrder = {
        id: generateId('po'), noPO: generateNoPO(), tanggal: now.slice(0, 10),
        supplierId, prId: prId || undefined, termin, estimasiKirim,
        keterangan: keterangan || undefined, status: targetStatus,
        createdAt: now, updatedAt: now,
      }
      db.purchaseOrder.push(po)
      validItems.forEach(row => {
        db.purchaseOrderItem.push({ id: generateId('poi'), poId: po.id, bahanBakuId: row.bahanBakuId,
          jumlah: row.jumlah, hargaSatuan: row.hargaSatuan, satuan: row.satuan,
          keterangan: row.keterangan || undefined } as PurchaseOrderItem)
      })
      // Update PR if sent
      if (kirim && prId) {
        const pr = db.purchaseRequest.find(p => p.id === prId)
        if (pr && pr.status === 'DISETUJUI') {
          pr.status = 'DIPROSES'
          pr.updatedAt = now
        }
      }
    }

    persistDb()
    navigate('/procurement/po')
  }

  const supplierList = db.supplier.filter(s => s.status === 'AKTIF')
  const prList = db.purchaseRequest.filter(p => p.status === 'DISETUJUI')
  const aktiveBahanBaku = db.bahanBaku.filter(b => b.status === 'AKTIF')

  return (
    <div className="space-y-5 max-w-4xl">
      <h1 className="text-xl font-bold text-gray-900">{isEdit ? 'Edit' : 'Buat'} Purchase Order</h1>

      <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Supplier <span className="text-red-500">*</span></label>
            <select value={supplierId} onChange={e => setSupplierId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="">— Pilih Supplier —</option>
              {supplierList.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Referensi PR (opsional)</label>
            <select value={prId} onChange={e => setPrId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="">— Tanpa Referensi PR —</option>
              {prList.map(p => <option key={p.id} value={p.id}>{p.noPR}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Termin Pembayaran (hari)</label>
            <input type="number" min={1} value={termin} onChange={e => setTermin(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Estimasi Kirim (hari)</label>
            <input type="number" min={1} value={estimasiKirim} onChange={e => setEstimasiKirim(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-700 mb-1">Keterangan</label>
            <input value={keterangan} onChange={e => setKeterangan(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Opsional..." />
          </div>
        </div>

        {/* Items */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-medium text-gray-700">Items</label>
            <button onClick={addItem} className="text-xs text-primary-600 hover:text-primary-700 font-medium">+ Tambah Item</button>
          </div>
          <div className="space-y-2">
            {items.map((row, idx) => (
              <div key={row.id} className="flex gap-2 items-start">
                <span className="text-xs text-gray-400 pt-2 w-5 shrink-0">{idx + 1}.</span>
                <select value={row.bahanBakuId}
                  onChange={e => updateItem(row.id, 'bahanBakuId', e.target.value)}
                  className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
                  <option value="">— Pilih Bahan Baku —</option>
                  {aktiveBahanBaku.map(b => <option key={b.id} value={b.id}>{b.nama}</option>)}
                </select>
                <input type="number" min={1} value={row.jumlah}
                  onChange={e => updateItem(row.id, 'jumlah', Number(e.target.value))}
                  className="w-20 border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-right" placeholder="Jml" />
                <input value={row.satuan} onChange={e => updateItem(row.id, 'satuan', e.target.value)}
                  className="w-16 border border-gray-200 rounded-lg px-3 py-1.5 text-sm" />
                <input type="number" min={0} value={row.hargaSatuan}
                  onChange={e => updateItem(row.id, 'hargaSatuan', Number(e.target.value))}
                  className="w-32 border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-right" placeholder="Harga/satuan" />
                <span className="text-xs text-gray-600 pt-2 w-28 text-right shrink-0">
                  {formatRupiah(row.jumlah * row.hargaSatuan)}
                </span>
                {items.length > 1 && (
                  <button onClick={() => removeItem(row.id)} className="text-red-400 hover:text-red-500 pt-1.5 text-lg leading-none">×</button>
                )}
              </div>
            ))}
          </div>
          <div className="flex flex-col items-end gap-1 pt-3 border-t border-gray-100 mt-3">
            <div className="flex items-center gap-8 text-sm text-gray-600">
              <span>Subtotal</span>
              <span className="w-36 text-right">{formatRupiah(subtotal)}</span>
            </div>
            <div className="flex items-center gap-8 text-sm text-gray-500">
              <span>PPN 11%</span>
              <span className="w-36 text-right">{formatRupiah(ppn)}</span>
            </div>
            <div className="flex items-center gap-8 text-sm font-bold text-gray-900 border-t border-gray-200 pt-1 mt-1">
              <span>Total</span>
              <span className="w-36 text-right">{formatRupiah(total)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* G30 — info notice untuk PO nilai besar */}
      {!isEdit && total > 5_000_000 && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg px-4 py-3 text-xs text-orange-700">
          ⚠️ Total PO melebihi Rp 5.000.000 — akan masuk status <strong>Menunggu Approval</strong> dan perlu disetujui Manager/Kepala Unit sebelum dikirim ke supplier.
        </div>
      )}

      <div className="flex gap-3">
        <button onClick={() => navigate('/procurement/po')}
          className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Batal</button>
        {(!isEdit && total > 5_000_000) ? (
          <button onClick={() => save(false)}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg text-sm hover:bg-orange-600">Ajukan untuk Approval</button>
        ) : (
          <>
            <button onClick={() => save(false)}
              className="px-4 py-2 border border-primary-300 text-primary-700 rounded-lg text-sm hover:bg-primary-50">Simpan Draft</button>
            <button onClick={() => save(true)}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700">Kirim ke Supplier</button>
          </>
        )}
      </div>
    </div>
  )
}
