import { useState, useEffect } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { db, generateId, persistDb, formatRupiah } from '@shared/index'
import type { PenerimaanBarang, PenerimaanBarangItem, HutangDagang } from '@shared/types'
import { PenerimaanItemRow } from './PenerimaanItemRow'
import type { ItemRow, QCStatus } from './PenerimaanItemRow'

function blankRow(): ItemRow {
  return { id: generateId('row'), bahanBakuId: '', jumlahPesan: 1, jumlahTerima: 1, kondisi: 'BAIK', hargaSatuan: 0, satuan: 'KG', keterangan: '', qcStatus: 'PENDING', qtyDitolak: 0, catatanQC: '' }
}

function generateNoGRN(): string {
  const now = new Date()
  const yy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const seq = db.penerimaanBarang.length + 1
  return `GR/${yy}/${mm}/${String(seq).padStart(3, '0')}`
}

function generateNoHutang(): string {
  const now = new Date()
  const yy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const seq = db.hutangDagang.length + 1
  return `AP/${yy}/${mm}/${String(seq).padStart(3, '0')}`
}

export function PenerimaanFormPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const isEdit = !!id
  const poIdFromQuery = searchParams.get('poId')

  const [supplierId, setSupplierId] = useState('')
  const [poId, setPoId] = useState(poIdFromQuery ?? '')
  const [noSuratJalan, setNoSuratJalan] = useState('')
  const [keterangan, setKeterangan] = useState('')
  const [items, setItems] = useState<ItemRow[]>([blankRow()])
  const [error, setError] = useState('')
  // G31 — invoice supplier
  const [nomorInvoice, setNomorInvoice] = useState('')
  const [invoiceFile, setInvoiceFile] = useState('')
  const [tanggalInvoice, setTanggalInvoice] = useState('')

  // Auto-fill from PO
  useEffect(() => {
    if (poIdFromQuery && !isEdit) {
      const po = db.purchaseOrder.find(p => p.id === poIdFromQuery)
      if (po) {
        setSupplierId(po.supplierId)
        const poItems = db.purchaseOrderItem.filter(i => i.poId === poIdFromQuery)
        if (poItems.length) {
          setItems(poItems.map(i => {
            const bb = db.bahanBaku.find(b => b.id === i.bahanBakuId)
            return {
              ...blankRow(),
              id: generateId('row'), bahanBakuId: i.bahanBakuId,
              jumlahPesan: i.jumlah, jumlahTerima: i.jumlah,
              kondisi: 'BAIK' as const, hargaSatuan: i.hargaSatuan,
              satuan: i.satuan ?? bb?.satuan ?? 'KG',
            }
          }))
        }
      }
    }
  }, [poIdFromQuery, isEdit])

  useEffect(() => {
    if (isEdit) {
      const grn = db.penerimaanBarang.find(g => g.id === id)
      if (grn) {
        setSupplierId(grn.supplierId)
        setPoId(grn.poId ?? '')
        setNoSuratJalan(grn.noSuratJalan ?? '')
        setKeterangan(grn.keterangan ?? '')
        const existingItems = db.penerimaanBarangItem.filter(i => i.penerimaanId === id)
        if (existingItems.length) {
          setItems(existingItems.map(i => ({
            ...blankRow(),
            id: i.id, bahanBakuId: i.bahanBakuId,
            jumlahPesan: i.jumlahPesan, jumlahTerima: i.jumlahTerima,
            kondisi: i.kondisi, hargaSatuan: i.hargaSatuan,
            satuan: i.satuan, keterangan: i.keterangan ?? '',
            qcStatus: (i.qcStatus ?? 'PENDING') as QCStatus,
            qtyDitolak: i.qtyDitolak ?? 0,
            catatanQC: i.catatanQC ?? '',
          })))
        }
      }
    }
  }, [id, isEdit])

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

  const total = items.reduce((s, r) => {
    const qtyLulus = r.qcStatus === 'DITOLAK' ? (r.jumlahTerima - r.qtyDitolak) : r.jumlahTerima
    return s + Math.max(0, qtyLulus) * r.hargaSatuan
  }, 0)

  function handleProses() {
    if (!supplierId) { setError('Pilih supplier terlebih dahulu'); return }
    const validItems = items.filter(i => i.bahanBakuId && i.jumlahTerima > 0)
    if (!validItems.length) { setError('Tambahkan minimal 1 item penerimaan'); return }
    setError('')

    const now = new Date().toISOString()
    const tanggal = now.slice(0, 10)

    let grnId: string
    if (isEdit) {
      grnId = id!
      const grnIdx = db.penerimaanBarang.findIndex(g => g.id === id)
      if (grnIdx !== -1) {
        Object.assign(db.penerimaanBarang[grnIdx], {
          supplierId, poId: poId || undefined, noSuratJalan: noSuratJalan || undefined,
          keterangan: keterangan || undefined, status: 'SELESAI',
        })
      }
      const rest = db.penerimaanBarangItem.filter(i => i.penerimaanId !== id)
      db.penerimaanBarangItem.splice(0, db.penerimaanBarangItem.length, ...rest)
    } else {
      const grn: PenerimaanBarang = {
        id: generateId('grn'), noPenerimaan: generateNoGRN(), tanggal,
        poId: poId || undefined, supplierId,
        noSuratJalan: noSuratJalan || undefined, keterangan: keterangan || undefined,
        status: 'SELESAI', createdBy: 'Staf Gudang', createdAt: now,
        nomorInvoice: nomorInvoice || undefined,  // G31
        invoiceFile: invoiceFile || undefined,    // G31 — simulasi, simpan nama file
        tanggalInvoice: tanggalInvoice || undefined, // G31
      }
      db.penerimaanBarang.push(grn)
      grnId = grn.id
    }

    validItems.forEach(row => {
      const qtyLulus = row.qcStatus === 'DITOLAK' ? Math.max(0, row.jumlahTerima - row.qtyDitolak) : row.jumlahTerima
      const item: PenerimaanBarangItem = {
        id: generateId('gri'), penerimaanId: grnId,
        bahanBakuId: row.bahanBakuId, jumlahPesan: row.jumlahPesan,
        jumlahTerima: row.jumlahTerima, kondisi: row.kondisi,
        hargaSatuan: row.hargaSatuan, satuan: row.satuan,
        keterangan: row.keterangan || undefined,
        qcStatus: row.qcStatus,
        qtyDitolak: row.qtyDitolak || undefined,
        catatanQC: row.catatanQC || undefined,
      }
      db.penerimaanBarangItem.push(item)

      // Update stok — hanya qty lulus QC yang masuk stok
      const bbIdx = db.bahanBaku.findIndex(b => b.id === row.bahanBakuId)
      if (bbIdx !== -1 && row.kondisi === 'BAIK' && qtyLulus > 0) {
        const before = db.bahanBaku[bbIdx].stok
        db.bahanBaku[bbIdx].stok += qtyLulus
        db.bahanBaku[bbIdx].updatedAt = now
        db.mutasiBahanBaku.push({
          id: generateId('mbb'), bahanBakuId: row.bahanBakuId,
          tipe: 'MASUK', jumlah: qtyLulus,
          stokSebelum: before, stokSesudah: db.bahanBaku[bbIdx].stok,
          keterangan: `Penerimaan ${generateNoGRN()}`, referensiId: grnId,
          createdBy: 'Staf Gudang', createdAt: now,
        })
        // G43 — catat histori harga beli
        if (row.hargaSatuan > 0) {
          const sup = db.supplier.find(s => s.id === supplierId)
          if (!db.bahanBaku[bbIdx].riwayatHarga) db.bahanBaku[bbIdx].riwayatHarga = []
          db.bahanBaku[bbIdx].riwayatHarga!.push({
            tanggal, hargaBeli: row.hargaSatuan, sumber: sup?.nama ?? supplierId,
          })
          db.bahanBaku[bbIdx].hargaBeli = row.hargaSatuan
        }
        // D — update stok produk yang linked via resepProduksiId (resep yang mengandung bahan baku ini)
        const linkedResep = db.resepProduksi.filter(r => r.komponenBahan.some(k => k.bahanBakuId === row.bahanBakuId))
        db.produk.filter(p => p.resepProduksiId && linkedResep.some(r => r.id === p.resepProduksiId))
          .forEach(p => { p.stok += qtyLulus })
      }
    })

    if (poId) {
      const poIdx = db.purchaseOrder.findIndex(p => p.id === poId)
      if (poIdx !== -1) {
        // G29 — partial receive: cek apakah semua item diterima penuh
        const isPartial = validItems.some(r => r.jumlahTerima < r.jumlahPesan)
        db.purchaseOrder[poIdx].status = isPartial ? 'DITERIMA_SEBAGIAN' : 'SELESAI'
        db.purchaseOrder[poIdx].updatedAt = now
      }
    }

    const jatuhTempo = new Date(now)
    const po = poId ? db.purchaseOrder.find(p => p.id === poId) : null
    jatuhTempo.setDate(jatuhTempo.getDate() + (po?.termin ?? 30))

    if (total > 0) {
      const hutang: HutangDagang = {
        id: generateId('ap'), noHutang: generateNoHutang(), supplierId,
        penerimaanId: grnId, poId: poId || undefined,
        tanggal, jatuhTempo: jatuhTempo.toISOString().slice(0, 10),
        jumlah: total, sisa: total, status: 'BELUM_DIBAYAR', createdAt: now,
      }
      db.hutangDagang.push(hutang)
    }

    persistDb()
    navigate('/procurement/penerimaan')
  }

  function handleDraft() {
    if (!supplierId) { setError('Pilih supplier terlebih dahulu'); return }
    setError('')
    const now = new Date().toISOString()
    const grn: PenerimaanBarang = {
      id: generateId('grn'), noPenerimaan: generateNoGRN(), tanggal: now.slice(0, 10),
      poId: poId || undefined, supplierId,
      noSuratJalan: noSuratJalan || undefined, keterangan: keterangan || undefined,
      status: 'DRAFT', createdBy: 'Staf Gudang', createdAt: now,
    }
    db.penerimaanBarang.push(grn)
    items.filter(i => i.bahanBakuId).forEach(row => {
      db.penerimaanBarangItem.push({
        id: generateId('gri'), penerimaanId: grn.id,
        bahanBakuId: row.bahanBakuId, jumlahPesan: row.jumlahPesan,
        jumlahTerima: row.jumlahTerima, kondisi: row.kondisi,
        hargaSatuan: row.hargaSatuan, satuan: row.satuan,
        keterangan: row.keterangan || undefined,
        qcStatus: row.qcStatus, qtyDitolak: row.qtyDitolak || undefined,
        catatanQC: row.catatanQC || undefined,
      } as PenerimaanBarangItem)
    })
    persistDb()
    navigate('/procurement/penerimaan')
  }

  const supplierList = db.supplier.filter(s => s.status === 'AKTIF')
  // G29 — include DITERIMA_SEBAGIAN agar penerimaan lanjutan bisa dibuat
  const poList = db.purchaseOrder.filter(p =>
    p.status === 'DIKIRIM' || p.status === 'DIKONFIRMASI' || p.status === 'DITERIMA_SEBAGIAN'
  )
  const aktiveBahanBaku = db.bahanBaku.filter(b => b.status === 'AKTIF')

  return (
    <div className="space-y-5 max-w-4xl">
      <h1 className="text-xl font-bold text-gray-900">{isEdit ? 'Edit' : 'Buat'} Penerimaan Barang</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Supplier <span className="text-red-500">*</span></label>
            <select value={supplierId} onChange={e => { setSupplierId(e.target.value); setError('') }}
              className={`w-full border rounded-lg px-3 py-2 text-sm ${!supplierId && error ? 'border-red-300' : 'border-gray-200'}`}>
              <option value="">— Pilih Supplier —</option>
              {supplierList.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Referensi PO (opsional)</label>
            <select value={poId} onChange={e => setPoId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="">— Tanpa Referensi PO —</option>
              {poList.map(p => {
                const sup = db.supplier.find(s => s.id === p.supplierId)
                return <option key={p.id} value={p.id}>{p.noPO} — {sup?.nama}</option>
              })}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">No. Surat Jalan</label>
            <input value={noSuratJalan} onChange={e => setNoSuratJalan(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Opsional..." />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Keterangan</label>
            <input value={keterangan} onChange={e => setKeterangan(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Opsional..." />
          </div>
          {/* G31 — Invoice Supplier */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">No. Invoice Supplier</label>
            <input value={nomorInvoice} onChange={e => setNomorInvoice(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="Contoh: INV/2026/001..." />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Tanggal Invoice</label>
            <input type="date" value={tanggalInvoice} onChange={e => setTanggalInvoice(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-700 mb-1">Upload Invoice (Simulasi)</label>
            <div className="flex items-center gap-2">
              <input type="file" accept=".pdf,.jpg,.png"
                onChange={e => setInvoiceFile(e.target.files?.[0]?.name ?? '')}
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-600" />
              {invoiceFile && <span className="text-xs text-green-600 font-medium">✓ {invoiceFile}</span>}
            </div>
            <p className="text-[10px] text-gray-400 mt-1">Simulasi upload — hanya nama file yang disimpan</p>
          </div>
        </div>

        {/* Items */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-medium text-gray-700">Items Penerimaan</label>
            <button onClick={() => setItems(prev => [...prev, blankRow()])}
              className="text-xs text-primary-600 hover:text-primary-700 font-medium">+ Tambah Item</button>
          </div>
          <div className="space-y-3">
            {items.map((row, idx) => (
              <PenerimaanItemRow key={row.id} row={row} idx={idx}
                canRemove={items.length > 1}
                aktiveBahanBaku={aktiveBahanBaku}
                onUpdate={updateItem}
                onRemove={id => setItems(prev => prev.filter(r => r.id !== id))} />
            ))}
          </div>
          {/* G29 — partial receive summary */}
          {(() => {
            const partial = items.filter(r => r.bahanBakuId && r.jumlahTerima < r.jumlahPesan && r.jumlahTerima > 0)
            const penuh   = items.filter(r => r.bahanBakuId && r.jumlahTerima >= r.jumlahPesan && r.jumlahTerima > 0)
            if (!partial.length || !poId) return null
            return (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2 text-xs text-yellow-700 mt-2">
                <p className="font-semibold mb-1">⚠️ Penerimaan Sebagian</p>
                <p>{penuh.length} item diterima penuh · {partial.length} item diterima sebagian</p>
                <p className="text-[10px] mt-0.5">Status PO akan menjadi "Diterima Sebagian" — bisa dibuat penerimaan lanjutan dari halaman PO.</p>
              </div>
            )
          })()}
          <div className="flex justify-end pt-3 border-t border-gray-100 mt-3">
            <span className="text-sm font-semibold text-gray-900">Total (qty lulus QC): {formatRupiah(total)}</span>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-xs text-blue-700">
        <strong>Simpan & Proses</strong> akan: (1) update stok bahan baku (hanya qty lulus QC), (2) buat hutang dagang, (3) update status PO menjadi Selesai.
      </div>

      <div className="flex gap-3">
        <button onClick={() => navigate('/procurement/penerimaan')}
          className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Batal</button>
        {!isEdit && (
          <button onClick={handleDraft}
            className="px-4 py-2 border border-primary-300 text-primary-700 rounded-lg text-sm hover:bg-primary-50">Simpan Draft</button>
        )}
        <button onClick={handleProses}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700">
          Simpan & Proses
        </button>
      </div>
    </div>
  )
}
