import { useState } from 'react'
import { Link } from 'react-router-dom'
import { db, formatRupiah, formatTanggal } from '@shared/index'
import type { StatusPenerimaan } from '@shared/types'

export function PenerimaanPage() {
  const [filterStatus, setFilterStatus] = useState<StatusPenerimaan | ''>('')
  const [filterSupplier, setFilterSupplier] = useState('')

  const list = db.penerimaanBarang
    .filter(p =>
      (!filterStatus || p.status === filterStatus) &&
      (!filterSupplier || p.supplierId === filterSupplier)
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map(grn => {
      const items = db.penerimaanBarangItem.filter(i => i.penerimaanId === grn.id)
      const total = items.reduce((s, i) => s + i.jumlahTerima * i.hargaSatuan, 0)
      const sup = db.supplier.find(s => s.id === grn.supplierId)
      const po = grn.poId ? db.purchaseOrder.find(p => p.id === grn.poId) : null
      return { ...grn, total, supplierNama: sup?.nama ?? '—', noPO: po?.noPO, itemCount: items.length }
    })

  const supplierList = db.supplier.filter(s => s.status === 'AKTIF')

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Penerimaan Barang</h1>
          <p className="text-sm text-gray-500">Catat penerimaan barang dari supplier</p>
        </div>
        <Link to="/procurement/penerimaan/baru"
          className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 transition-colors">
          + Buat Penerimaan
        </Link>
      </div>

      <div className="flex gap-3 flex-wrap">
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as StatusPenerimaan | '')}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
          <option value="">Semua Status</option>
          <option value="DRAFT">Draft</option>
          <option value="SELESAI">Selesai</option>
        </select>
        <select value={filterSupplier} onChange={e => setFilterSupplier(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
          <option value="">Semua Supplier</option>
          {supplierList.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
        </select>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th className="px-4 py-3 text-left">No Penerimaan</th>
              <th className="px-4 py-3 text-left">Supplier</th>
              <th className="px-4 py-3 text-left">Ref PO</th>
              <th className="px-4 py-3 text-center">Items</th>
              <th className="px-4 py-3 text-right">Total Nilai</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {list.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">Tidak ada data</td></tr>
            ) : list.map(grn => (
              <tr key={grn.id} className="hover:bg-gray-50/50">
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900">{grn.noPenerimaan}</p>
                  <p className="text-xs text-gray-400">{formatTanggal(grn.tanggal)}</p>
                  {grn.noSuratJalan && <p className="text-xs text-gray-400">SJ: {grn.noSuratJalan}</p>}
                </td>
                <td className="px-4 py-3 text-gray-600 text-xs">{grn.supplierNama}</td>
                <td className="px-4 py-3 text-xs text-blue-600">{grn.noPO ?? '—'}</td>
                <td className="px-4 py-3 text-center text-gray-700">{grn.itemCount} item</td>
                <td className="px-4 py-3 text-right font-medium text-gray-900">{formatRupiah(grn.total)}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    grn.status === 'SELESAI' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                  }`}>{grn.status}</span>
                </td>
                <td className="px-4 py-3 text-center">
                  {grn.status === 'DRAFT' && (
                    <Link to={`/procurement/penerimaan/${grn.id}/edit`}
                      className="text-xs text-primary-600 hover:text-primary-700 font-medium">Edit & Proses</Link>
                  )}
                  {grn.status === 'SELESAI' && (
                    <Link to={`/procurement/retur/baru?penerimaanId=${grn.id}`}
                      className="text-xs text-orange-600 hover:text-orange-700 font-medium">Retur</Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
