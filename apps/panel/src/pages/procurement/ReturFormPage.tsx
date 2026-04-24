import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { db, generateId, persistDb, formatRupiah } from '@shared/index'
import type { ReturSupplier, ReturSupplierItem, NotaKredit } from '@shared/types'

interface ItemRow { id: string; bahanBakuId: string; jumlah: number; alasan: string; hargaSatuan: number; satuan: string; selected: boolean }

function generateNoRetur(): string {
  const now = new Date()
  const yy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const seq = db.returSupplier.length + 1
  return `RT/${yy}/${mm}/${String(seq).padStart(3, '0')}`
}

export function ReturFormPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const penerimaanIdFromQuery = searchParams.get('penerimaanId')

  const [penerimaanId, setPenerimaanId] = useState(penerimaanIdFromQuery ?? '')
  const [keterangan, setKeterangan] = useState('')
  const [items, setItems] = useState<ItemRow[]>([])

  useEffect(() => {
    if (penerimaanIdFromQuery) {
      const grnItems = db.penerimaanBarangItem.filter(i => i.penerimaanId === penerimaanIdFromQuery)
      setItems(grnItems.map(i => {
        const bb = db.bahanBaku.find(b => b.id === i.bahanBakuId)
        return {
          id: generateId('row'), bahanBakuId: i.bahanBakuId,
          jumlah: 1, alasan: '', hargaSatuan: i.hargaSatuan,
          satuan: i.satuan, selected: false,
          _nama: bb?.nama ?? i.bahanBakuId,
        } as ItemRow & { _nama: string }
      }))
    }
  }, [penerimaanIdFromQuery])

  function toggleItem(rowId: string) {
    setItems(prev => prev.map(r => r.id === rowId ? { ...r, selected: !r.selected } : r))
  }

  function updateItem(rowId: string, field: 'jumlah' | 'alasan', value: string | number) {
    setItems(prev => prev.map(r => r.id === rowId ? { ...r, [field]: value } : r))
  }

  const selectedItems = items.filter(r => r.selected)
  const total = selectedItems.reduce((s, r) => s + r.jumlah * r.hargaSatuan, 0)

  function handleSimpan() {
    if (!penerimaanId) { alert('Pilih penerimaan'); return }
    if (!selectedItems.length) { alert('Pilih minimal 1 item untuk diretur'); return }
    if (selectedItems.some(r => !r.alasan)) { alert('Isi alasan untuk setiap item yang diretur'); return }

    const now = new Date().toISOString()
    const grn = db.penerimaanBarang.find(g => g.id === penerimaanId)

    const retur: ReturSupplier = {
      id: generateId('ret'), noRetur: generateNoRetur(), tanggal: now.slice(0, 10),
      penerimaanId, supplierId: grn?.supplierId ?? '',
      keterangan: keterangan || undefined, status: 'SELESAI', createdAt: now,
    }
    db.returSupplier.push(retur)

    selectedItems.forEach(row => {
      const item: ReturSupplierItem = {
        id: generateId('rti'), returId: retur.id, bahanBakuId: row.bahanBakuId,
        jumlah: row.jumlah, alasan: row.alasan, hargaSatuan: row.hargaSatuan, satuan: row.satuan,
      }
      db.returSupplierItem.push(item)

      // Kurangi stok
      const bbIdx = db.bahanBaku.findIndex(b => b.id === row.bahanBakuId)
      if (bbIdx !== -1) {
        const before = db.bahanBaku[bbIdx].stok
        db.bahanBaku[bbIdx].stok = Math.max(0, before - row.jumlah)
        db.bahanBaku[bbIdx].updatedAt = now
        db.mutasiBahanBaku.push({
          id: generateId('mbb'), bahanBakuId: row.bahanBakuId,
          tipe: 'KELUAR', jumlah: row.jumlah,
          stokSebelum: before, stokSesudah: db.bahanBaku[bbIdx].stok,
          keterangan: `Retur ${retur.noRetur}: ${row.alasan}`,
          referensiId: retur.id, createdBy: 'Staf Gudang', createdAt: now,
        })
        // D — reverse stok produk yang linked via resepProduksiId (resep yang mengandung bahan baku ini)
        const linkedResep = db.resepProduksi.filter(r => r.komponenBahan.some(k => k.bahanBakuId === row.bahanBakuId))
        db.produk.filter(p => p.resepProduksiId && linkedResep.some(r => r.id === p.resepProduksiId))
          .forEach(p => { p.stok = Math.max(0, p.stok - row.jumlah) })
      }
    })

    // Kurangi hutang terkait
    const hutangList = db.hutangDagang.filter(h => h.penerimaanId === penerimaanId && h.status !== 'LUNAS')
    hutangList.forEach(h => {
      const pengurangan = Math.min(h.sisa, total)
      h.sisa -= pengurangan
      if (h.sisa <= 0) h.status = 'LUNAS'
      else if (h.sisa < h.jumlah) h.status = 'DIBAYAR_SEBAGIAN'
    })

    // G38 — Buat Nota Kredit untuk Finance (bridge cross-domain tanpa import store Finance)
    if (total > 0 && retur.supplierId) {
      const nk: NotaKredit = {
        id: generateId('nk'),
        retur_id: retur.id,
        supplier_id: retur.supplierId,
        nominalKredit: total,
        tanggal: now.slice(0, 10),
        status: 'PENDING_JURNAL',
      }
      db.notaKredit.push(nk)
    }

    persistDb()
    navigate('/procurement/retur')
  }

  const penerimaanList = db.penerimaanBarang.filter(g => g.status === 'SELESAI')

  return (
    <div className="space-y-5 max-w-3xl">
      <h1 className="text-xl font-bold text-gray-900">Buat Retur Supplier</h1>

      <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Penerimaan Barang <span className="text-red-500">*</span></label>
            <select value={penerimaanId} onChange={e => setPenerimaanId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="">— Pilih Penerimaan —</option>
              {penerimaanList.map(g => {
                const sup = db.supplier.find(s => s.id === g.supplierId)
                return <option key={g.id} value={g.id}>{g.noPenerimaan} — {sup?.nama}</option>
              })}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Keterangan</label>
            <input value={keterangan} onChange={e => setKeterangan(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </div>
        </div>

        {/* Items dari penerimaan */}
        {items.length > 0 && (
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">Pilih Item untuk Diretur</label>
            <div className="space-y-2">
              {(items as (ItemRow & { _nama?: string })[]).map(row => (
                <div key={row.id} className={`flex gap-3 items-center p-2 rounded-lg border ${
                  row.selected ? 'border-primary-300 bg-primary-50/50' : 'border-gray-100'
                }`}>
                  <input type="checkbox" checked={row.selected} onChange={() => toggleItem(row.id)}
                    className="w-4 h-4 rounded" />
                  <span className="text-sm font-medium text-gray-700 flex-1">{row._nama ?? row.bahanBakuId}</span>
                  {row.selected && (
                    <>
                      <div className="flex items-center gap-1">
                        <input type="number" min={1} value={row.jumlah}
                          onChange={e => updateItem(row.id, 'jumlah', Number(e.target.value))}
                          className="w-20 border border-gray-200 rounded px-2 py-1 text-sm text-right" />
                        <span className="text-xs text-gray-500">{row.satuan}</span>
                      </div>
                      <input value={row.alasan} onChange={e => updateItem(row.id, 'alasan', e.target.value)}
                        placeholder="Alasan retur *"
                        className="flex-1 border border-gray-200 rounded px-2 py-1 text-sm" />
                      <span className="text-xs font-medium text-gray-700 w-24 text-right shrink-0">
                        {formatRupiah(row.jumlah * row.hargaSatuan)}
                      </span>
                    </>
                  )}
                </div>
              ))}
            </div>
            {selectedItems.length > 0 && (
              <div className="flex justify-end pt-3 border-t border-gray-100 mt-3">
                <span className="text-sm font-semibold text-gray-900">Total Retur: {formatRupiah(total)}</span>
              </div>
            )}
          </div>
        )}

        {penerimaanId && items.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-4">Tidak ada item dari penerimaan ini</p>
        )}
      </div>

      <div className="flex gap-3">
        <button onClick={() => navigate('/procurement/retur')}
          className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Batal</button>
        <button onClick={handleSimpan}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700">
          Simpan Retur
        </button>
      </div>
    </div>
  )
}
