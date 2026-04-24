import { useState } from 'react'
import { db, formatRupiah, formatTanggal } from '@shared/index'
import type { StatusHutang } from '@shared/types'

function agingBucket(jatuhTempo: string): { label: string; cls: string; days: number } {
  const today = new Date()
  const jt = new Date(jatuhTempo)
  const diff = Math.floor((today.getTime() - jt.getTime()) / (1000 * 60 * 60 * 24))
  if (diff <= 0) return { label: 'Belum Jatuh Tempo', cls: 'bg-green-100 text-green-700', days: diff }
  if (diff <= 30) return { label: '1–30 hari', cls: 'bg-yellow-100 text-yellow-700', days: diff }
  if (diff <= 60) return { label: '31–60 hari', cls: 'bg-orange-100 text-orange-700', days: diff }
  if (diff <= 90) return { label: '61–90 hari', cls: 'bg-red-100 text-red-700', days: diff }
  return { label: '>90 hari', cls: 'bg-red-200 text-red-800', days: diff }
}

export function HutangPage() {
  const [filterStatus, setFilterStatus] = useState<StatusHutang | ''>('')
  const [filterSupplier, setFilterSupplier] = useState('')
  const [tab, setTab] = useState<'daftar' | 'aging'>('daftar')

  const list = db.hutangDagang
    .filter(h =>
      (!filterStatus || h.status === filterStatus) &&
      (!filterSupplier || h.supplierId === filterSupplier)
    )
    .sort((a, b) => new Date(a.jatuhTempo).getTime() - new Date(b.jatuhTempo).getTime())
    .map(h => {
      const sup = db.supplier.find(s => s.id === h.supplierId)
      const grn = db.penerimaanBarang.find(g => g.id === h.penerimaanId)
      const aging = agingBucket(h.jatuhTempo)
      return { ...h, supplierNama: sup?.nama ?? '—', noGRN: grn?.noPenerimaan, aging }
    })

  const totalSisa = list.filter(h => h.status !== 'LUNAS').reduce((s, h) => s + h.sisa, 0)

  // Aging summary
  const agingBuckets = [
    { label: 'Belum Jatuh Tempo', val: list.filter(h => h.aging.days <= 0 && h.status !== 'LUNAS').reduce((s, h) => s + h.sisa, 0) },
    { label: '1–30 hari', val: list.filter(h => h.aging.days > 0 && h.aging.days <= 30 && h.status !== 'LUNAS').reduce((s, h) => s + h.sisa, 0) },
    { label: '31–60 hari', val: list.filter(h => h.aging.days > 30 && h.aging.days <= 60 && h.status !== 'LUNAS').reduce((s, h) => s + h.sisa, 0) },
    { label: '61–90 hari', val: list.filter(h => h.aging.days > 60 && h.aging.days <= 90 && h.status !== 'LUNAS').reduce((s, h) => s + h.sisa, 0) },
    { label: '>90 hari', val: list.filter(h => h.aging.days > 90 && h.status !== 'LUNAS').reduce((s, h) => s + h.sisa, 0) },
  ]

  const supplierList = db.supplier.filter(s => s.status === 'AKTIF')

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Hutang Dagang</h1>
          <p className="text-sm text-gray-500">Kewajiban pembayaran kepada supplier</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">Total Sisa Hutang</p>
          <p className="text-xl font-bold text-red-600">{formatRupiah(totalSisa)}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-100">
        {(['daftar', 'aging'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors capitalize ${
              tab === t ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            {t === 'daftar' ? 'Daftar Hutang' : 'Aging Report'}
          </button>
        ))}
      </div>

      {tab === 'aging' ? (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {agingBuckets.map(b => (
            <div key={b.label} className="bg-white border border-gray-100 rounded-xl p-4">
              <p className="text-xs text-gray-500 mb-1">{b.label}</p>
              <p className="text-lg font-bold text-gray-900">{formatRupiah(b.val)}</p>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="flex gap-3 flex-wrap">
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as StatusHutang | '')}
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
              <option value="">Semua Status</option>
              <option value="BELUM_DIBAYAR">Belum Dibayar</option>
              <option value="DIBAYAR_SEBAGIAN">Dibayar Sebagian</option>
              <option value="LUNAS">Lunas</option>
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
                  <th className="px-4 py-3 text-left">No Hutang</th>
                  <th className="px-4 py-3 text-left">Supplier</th>
                  <th className="px-4 py-3 text-left">Jatuh Tempo</th>
                  <th className="px-4 py-3 text-right">Jumlah</th>
                  <th className="px-4 py-3 text-right">Sisa</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-center">Aging</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {list.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">Tidak ada data</td></tr>
                ) : list.map(h => (
                  <tr key={h.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{h.noHutang}</p>
                      <p className="text-xs text-gray-400">{formatTanggal(h.tanggal)}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{h.supplierNama}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      {formatTanggal(h.jatuhTempo)}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-700">{formatRupiah(h.jumlah)}</td>
                    <td className="px-4 py-3 text-right font-medium text-red-600">{formatRupiah(h.sisa)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        h.status === 'LUNAS' ? 'bg-green-100 text-green-700' :
                        h.status === 'DIBAYAR_SEBAGIAN' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>{h.status.replace(/_/g, ' ')}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {h.status !== 'LUNAS' && (
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${h.aging.cls}`}>
                          {h.aging.label}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
