import { useState } from 'react'
import { Link } from 'react-router-dom'
import { db, formatRupiah, formatTanggal } from '@shared/index'
import type { StatusRetur } from '@shared/types'

export function ReturPage() {
  const [filterStatus, setFilterStatus] = useState<StatusRetur | ''>('')

  const list = db.returSupplier
    .filter(r => !filterStatus || r.status === filterStatus)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map(ret => {
      const items = db.returSupplierItem.filter(i => i.returId === ret.id)
      const total = items.reduce((s, i) => s + i.jumlah * i.hargaSatuan, 0)
      const sup = db.supplier.find(s => s.id === ret.supplierId)
      const grn = db.penerimaanBarang.find(g => g.id === ret.penerimaanId)
      return { ...ret, total, supplierNama: sup?.nama ?? '—', noGRN: grn?.noPenerimaan, itemCount: items.length }
    })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Retur Supplier</h1>
          <p className="text-sm text-gray-500">Pengembalian barang ke supplier</p>
        </div>
        <Link to="/procurement/retur/baru"
          className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 transition-colors">
          + Buat Retur
        </Link>
      </div>

      <div className="flex gap-3">
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as StatusRetur | '')}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
          <option value="">Semua Status</option>
          <option value="DRAFT">Draft</option>
          <option value="SELESAI">Selesai</option>
          <option value="DIBATALKAN">Dibatalkan</option>
        </select>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th className="px-4 py-3 text-left">No Retur</th>
              <th className="px-4 py-3 text-left">Supplier</th>
              <th className="px-4 py-3 text-left">Ref Penerimaan</th>
              <th className="px-4 py-3 text-center">Items</th>
              <th className="px-4 py-3 text-right">Total Nilai</th>
              <th className="px-4 py-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {list.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">Tidak ada data retur</td></tr>
            ) : list.map(ret => (
              <tr key={ret.id} className="hover:bg-gray-50/50">
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900">{ret.noRetur}</p>
                  <p className="text-xs text-gray-400">{formatTanggal(ret.tanggal)}</p>
                </td>
                <td className="px-4 py-3 text-gray-600 text-xs">{ret.supplierNama}</td>
                <td className="px-4 py-3 text-xs text-blue-600">{ret.noGRN ?? '—'}</td>
                <td className="px-4 py-3 text-center text-gray-700">{ret.itemCount} item</td>
                <td className="px-4 py-3 text-right font-medium text-gray-900">{formatRupiah(ret.total)}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    ret.status === 'SELESAI' ? 'bg-green-100 text-green-700' :
                    ret.status === 'DIBATALKAN' ? 'bg-red-100 text-red-600' :
                    'bg-gray-100 text-gray-600'
                  }`}>{ret.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
