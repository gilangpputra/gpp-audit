import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { db, formatRupiah, formatTanggal } from '@shared/index'
import { AlertTriangle } from 'lucide-react'

const STATUS_PR_BADGE: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-600',
  MENUNGGU_PERSETUJUAN: 'bg-yellow-100 text-yellow-700',
  DISETUJUI: 'bg-green-100 text-green-700',
  DITOLAK: 'bg-red-100 text-red-700',
  DIPROSES: 'bg-blue-100 text-blue-700',
  SELESAI: 'bg-emerald-100 text-emerald-700',
  DIBATALKAN: 'bg-gray-100 text-gray-500',
}

const STATUS_PO_BADGE: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-600',
  DIKIRIM: 'bg-blue-100 text-blue-700',
  DIKONFIRMASI: 'bg-indigo-100 text-indigo-700',
  DITERIMA_SEBAGIAN: 'bg-yellow-100 text-yellow-700',
  SELESAI: 'bg-green-100 text-green-700',
  DIBATALKAN: 'bg-red-100 text-red-700',
}

export function ProcurementDashboardPage() {
  const stats = useMemo(() => {
    const prPending = db.purchaseRequest.filter(p => p.status === 'MENUNGGU_PERSETUJUAN').length
    const poOutstanding = db.purchaseOrder.filter(p => p.status === 'DIKIRIM' || p.status === 'DIKONFIRMASI').length
    const poDraft = db.purchaseOrder.filter(p => p.status === 'DRAFT').length

    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()
    const poThisMonth = db.purchaseOrder.filter(p => {
      const d = new Date(p.tanggal)
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear
    })
    const nilaiPOBulanIni = poThisMonth.reduce((sum, po) => {
      const items = db.purchaseOrderItem.filter(i => i.poId === po.id)
      return sum + items.reduce((s, i) => s + i.jumlah * i.hargaSatuan, 0)
    }, 0)

    // G27 — hutang jatuh tempo dalam 7 hari
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000
    const hutangJatuhTempo = db.hutangDagang.filter(h => {
      if (h.status === 'LUNAS') return false
      const jatuhTempo = new Date(h.jatuhTempo).getTime()
      const delta = jatuhTempo - now.getTime()
      return delta >= 0 && delta <= sevenDaysMs
    })
    const hutangTerlambat = db.hutangDagang.filter(h => {
      if (h.status === 'LUNAS') return false
      return new Date(h.jatuhTempo).getTime() < now.getTime()
    })

    return { prPending, poOutstanding, poDraft, nilaiPOBulanIni, hutangJatuhTempo, hutangTerlambat }
  }, [])

  const recentPR = useMemo(() =>
    [...db.purchaseRequest]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5)
  , [])

  const recentPO = useMemo(() =>
    [...db.purchaseOrder]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5)
      .map(po => {
        const items = db.purchaseOrderItem.filter(i => i.poId === po.id)
        const total = items.reduce((s, i) => s + i.jumlah * i.hargaSatuan, 0)
        const sup = db.supplier.find(s => s.id === po.supplierId)
        return { ...po, total, supplierNama: sup?.nama ?? '—' }
      })
  , [])

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dashboard Procurement</h1>
          <p className="text-sm text-gray-500">Ringkasan aktivitas pengadaan barang</p>
        </div>
        <div className="flex gap-2">
          <Link to="/procurement/pr/baru"
            className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 transition-colors">
            + Buat PR
          </Link>
          <Link to="/procurement/po/baru"
            className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50 transition-colors">
            + Buat PO
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'PR Menunggu Persetujuan', value: stats.prPending, color: 'bg-yellow-50 text-yellow-700', link: '/procurement/pr' },
          { label: 'PO Outstanding', value: stats.poOutstanding, color: 'bg-blue-50 text-blue-700', link: '/procurement/po' },
          { label: 'PO Draft', value: stats.poDraft, color: 'bg-gray-50 text-gray-700', link: '/procurement/po' },
          { label: 'Nilai PO Bulan Ini', value: formatRupiah(stats.nilaiPOBulanIni), color: 'bg-green-50 text-green-700', link: '/procurement/po' },
        ].map(c => (
          <Link key={c.label} to={c.link} className={`rounded-xl p-4 ${c.color} hover:opacity-90 transition-opacity`}>
            <p className="text-xs font-medium opacity-70">{c.label}</p>
            <p className="text-xl font-bold mt-1">{c.value}</p>
          </Link>
        ))}
      </div>

      {/* G27 — Hutang alert */}
      {(stats.hutangTerlambat.length > 0 || stats.hutangJatuhTempo.length > 0) && (
        <div className="space-y-2">
          {stats.hutangTerlambat.length > 0 && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-red-700">
                  {stats.hutangTerlambat.length} hutang sudah jatuh tempo — segera bayar
                </p>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {stats.hutangTerlambat.slice(0, 3).map(h => {
                    const sup = db.supplier.find(s => s.id === h.supplierId)
                    return (
                      <span key={h.id} className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                        {sup?.nama ?? h.supplierId} — {formatRupiah(h.sisa)}
                      </span>
                    )
                  })}
                  {stats.hutangTerlambat.length > 3 && (
                    <span className="text-xs text-red-500">+{stats.hutangTerlambat.length - 3} lagi</span>
                  )}
                </div>
              </div>
              <Link to="/procurement/hutang" className="text-xs text-red-600 font-semibold hover:underline shrink-0">Lihat</Link>
            </div>
          )}
          {stats.hutangJatuhTempo.length > 0 && (
            <div className="flex items-start gap-3 bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3">
              <AlertTriangle className="w-4 h-4 text-yellow-600 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-yellow-700">
                  {stats.hutangJatuhTempo.length} hutang jatuh tempo dalam 7 hari ke depan
                </p>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {stats.hutangJatuhTempo.slice(0, 3).map(h => {
                    const sup = db.supplier.find(s => s.id === h.supplierId)
                    return (
                      <span key={h.id} className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                        {sup?.nama ?? h.supplierId} — {formatRupiah(h.sisa)}
                      </span>
                    )
                  })}
                </div>
              </div>
              <Link to="/procurement/hutang" className="text-xs text-yellow-600 font-semibold hover:underline shrink-0">Lihat</Link>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* PR Terbaru */}
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900">PR Terbaru</h2>
            <Link to="/procurement/pr" className="text-xs text-primary-600 hover:underline">Lihat semua</Link>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-4 py-2 text-left">No PR</th>
                <th className="px-4 py-2 text-left">Pemohon</th>
                <th className="px-4 py-2 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentPR.map(pr => (
                <tr key={pr.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-2.5">
                    <p className="font-medium text-gray-900 text-xs">{pr.noPR}</p>
                    <p className="text-[10px] text-gray-400">{formatTanggal(pr.tanggal)}</p>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-gray-600">{pr.pemohon}</td>
                  <td className="px-4 py-2.5 text-center">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_PR_BADGE[pr.status] ?? 'bg-gray-100 text-gray-600'}`}>
                      {pr.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* PO Terbaru */}
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900">PO Terbaru</h2>
            <Link to="/procurement/po" className="text-xs text-primary-600 hover:underline">Lihat semua</Link>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-4 py-2 text-left">No PO</th>
                <th className="px-4 py-2 text-left">Supplier</th>
                <th className="px-4 py-2 text-right">Nilai</th>
                <th className="px-4 py-2 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentPO.map(po => (
                <tr key={po.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-2.5">
                    <p className="font-medium text-gray-900 text-xs">{po.noPO}</p>
                    <p className="text-[10px] text-gray-400">{formatTanggal(po.tanggal)}</p>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-gray-600">{po.supplierNama}</td>
                  <td className="px-4 py-2.5 text-xs text-right font-medium text-gray-700">{formatRupiah(po.total)}</td>
                  <td className="px-4 py-2.5 text-center">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_PO_BADGE[po.status] ?? 'bg-gray-100 text-gray-600'}`}>
                      {po.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
