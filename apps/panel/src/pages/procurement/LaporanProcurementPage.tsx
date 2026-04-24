import { useState, useMemo } from 'react'
import { db, formatRupiah } from '@shared/index'
import { AlertTriangle, Clock, Star, TrendingUp } from 'lucide-react'

type Tab = 'aging' | 'supplier' | 'trend'

const TODAY = '2026-04-15'

function diffDays(from: string, to: string): number {
  return Math.floor((new Date(to).getTime() - new Date(from).getTime()) / 86400000)
}

function ageBadge(days: number): string {
  if (days <= 7) return 'bg-green-100 text-green-700'
  if (days <= 14) return 'bg-yellow-100 text-yellow-700'
  if (days <= 30) return 'bg-orange-100 text-orange-700'
  return 'bg-red-100 text-red-700'
}

function StarRating({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} className={`w-3 h-3 ${i <= Math.round(score) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`} />
      ))}
      <span className="text-xs text-gray-600 ml-1">{score.toFixed(1)}</span>
    </div>
  )
}

export function LaporanProcurementPage() {
  const [tab, setTab] = useState<Tab>('aging')

  // ── Tab 1: Aging PO ──────────────────────────────────────────────────────────
  const activePOs = useMemo(() => {
    return db.purchaseOrder
      .filter(po => !['SELESAI', 'DIBATALKAN'].includes(po.status))
      .map(po => {
        const supplier = db.supplier.find(s => s.id === po.supplierId)
        const items = db.purchaseOrderItem.filter(i => i.poId === po.id)
        const nilai = items.reduce((s, i) => s + i.jumlah * i.hargaSatuan, 0)
        const ageDay = diffDays(po.tanggal, TODAY)
        const etaDate = new Date(po.tanggal)
        etaDate.setDate(etaDate.getDate() + po.estimasiKirim)
        const isOverdue = new Date(TODAY) > etaDate
        return { ...po, supplierNama: supplier?.nama ?? '-', nilai, ageDay, etaDate, isOverdue }
      })
      .sort((a, b) => b.ageDay - a.ageDay)
  }, [])

  const overdueCount = activePOs.filter(p => p.isOverdue).length
  const totalNilaiOpen = activePOs.reduce((s, p) => s + p.nilai, 0)

  // ── Tab 2: Analisis Supplier ──────────────────────────────────────────────────
  const supplierStats = useMemo(() => {
    return db.supplier.filter(s => s.status === 'AKTIF').map(sup => {
      const pos = db.purchaseOrder.filter(po => po.supplierId === sup.id)
      const items = pos.flatMap(po => db.purchaseOrderItem.filter(i => i.poId === po.id))
      const totalNilai = items.reduce((s, i) => s + i.jumlah * i.hargaSatuan, 0)
      const ratings = db.ratingSupplier.filter(r => r.supplierId === sup.id)
      const avgRating = ratings.length ? ratings.reduce((s, r) => s + r.rataRata, 0) / ratings.length : null
      const avgKetepatan = ratings.length ? ratings.reduce((s, r) => s + r.skorKetepatan, 0) / ratings.length : null
      const avgKualitas  = ratings.length ? ratings.reduce((s, r) => s + r.skorKualitas, 0) / ratings.length : null
      const avgHarga     = ratings.length ? ratings.reduce((s, r) => s + r.skorHarga, 0) / ratings.length : null
      return { ...sup, totalPO: pos.length, totalNilai, avgRating, avgKetepatan, avgKualitas, avgHarga, ratingCount: ratings.length }
    }).sort((a, b) => b.totalNilai - a.totalNilai)
  }, [])

  // ── Tab 3: Trend Pengadaan ────────────────────────────────────────────────────
  const trendData = useMemo(() => {
    const months: Record<string, { label: string; count: number; nilai: number }> = {}
    db.purchaseOrder.forEach(po => {
      const key = po.tanggal.slice(0, 7)
      const label = new Date(key + '-01').toLocaleDateString('id-ID', { month: 'short', year: '2-digit' })
      if (!months[key]) months[key] = { label, count: 0, nilai: 0 }
      months[key].count++
      const items = db.purchaseOrderItem.filter(i => i.poId === po.id)
      months[key].nilai += items.reduce((s, i) => s + i.jumlah * i.hargaSatuan, 0)
    })
    return Object.entries(months).sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v)
  }, [])

  const maxNilai = Math.max(...trendData.map(t => t.nilai), 1)

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-gray-900">Laporan Procurement</h2>
        <p className="text-xs text-gray-500 mt-0.5">Aging PO, analisis supplier, dan tren pengadaan</p>
      </div>

      {/* Tab selector */}
      <div className="flex gap-1 border-b border-gray-200">
        {([['aging', 'Aging PO'], ['supplier', 'Analisis Supplier'], ['trend', 'Trend Pengadaan']] as [Tab, string][]).map(([t, label]) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === t ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>{label}</button>
        ))}
      </div>

      {/* ── Aging PO ── */}
      {tab === 'aging' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <p className="text-xs text-gray-500">PO Aktif</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{activePOs.length}</p>
            </div>
            <div className={`border rounded-xl p-4 ${overdueCount ? 'bg-red-50 border-red-200' : 'bg-white border-gray-200'}`}>
              <p className="text-xs text-gray-500 flex items-center gap-1">
                {overdueCount > 0 && <AlertTriangle className="w-3.5 h-3.5 text-red-500" />}
                Melewati ETA
              </p>
              <p className={`text-2xl font-bold mt-1 ${overdueCount ? 'text-red-600' : 'text-gray-900'}`}>{overdueCount}</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <p className="text-xs text-gray-500">Total Nilai Open</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatRupiah(totalNilaiOpen)}</p>
            </div>
          </div>

          {activePOs.length === 0 ? (
            <div className="text-center py-12 text-gray-400">Tidak ada PO aktif saat ini</div>
          ) : (
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">No. PO</th>
                    <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Supplier</th>
                    <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Tgl PO</th>
                    <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">ETA</th>
                    <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">Nilai</th>
                    <th className="text-center px-3 py-2 text-xs font-semibold text-gray-500">Usia</th>
                    <th className="text-center px-3 py-2 text-xs font-semibold text-gray-500">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {activePOs.map(po => (
                    <tr key={po.id} className={`border-b border-gray-100 ${po.isOverdue ? 'bg-red-50/50' : ''}`}>
                      <td className="px-3 py-2 font-mono text-xs text-gray-700">{po.noPO}</td>
                      <td className="px-3 py-2 font-medium text-gray-900">{po.supplierNama}</td>
                      <td className="px-3 py-2 text-xs text-gray-500">{po.tanggal}</td>
                      <td className="px-3 py-2 text-xs">
                        <span className={po.isOverdue ? 'text-red-600 font-semibold' : 'text-gray-500'}>
                          {po.etaDate.toISOString().slice(0, 10)}
                          {po.isOverdue && ' ⚠️'}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right text-gray-700">{formatRupiah(po.nilai)}</td>
                      <td className="px-3 py-2 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ageBadge(po.ageDay)}`}>
                          {po.ageDay} hari
                        </span>
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                          {po.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
            <p className="text-xs font-semibold text-gray-600 mb-2 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Legend Usia PO
            </p>
            <div className="flex flex-wrap gap-2">
              {[['≤ 7 hari', 'bg-green-100 text-green-700'], ['8–14 hari', 'bg-yellow-100 text-yellow-700'],
                ['15–30 hari', 'bg-orange-100 text-orange-700'], ['> 30 hari', 'bg-red-100 text-red-700']].map(([label, cls]) => (
                <span key={label} className={`px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>{label}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Analisis Supplier ── */}
      {tab === 'supplier' && (
        <div className="space-y-3">
          {supplierStats.map(sup => (
            <div key={sup.id} className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-gray-900">{sup.nama}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{sup.kontakPerson} · {sup.telepon}</p>
                </div>
                <div className="text-right">
                  {sup.avgRating != null
                    ? <StarRating score={sup.avgRating} />
                    : <span className="text-xs text-gray-400">Belum dinilai</span>}
                  {sup.ratingCount > 0 && <p className="text-[10px] text-gray-400 mt-0.5">{sup.ratingCount} penilaian</p>}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-3">
                <div className="bg-gray-50 rounded-lg p-2 text-center">
                  <p className="text-xs text-gray-500">Total PO</p>
                  <p className="text-lg font-bold text-gray-900">{sup.totalPO}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-2 text-center">
                  <p className="text-xs text-gray-500">Total Nilai</p>
                  <p className="text-sm font-bold text-gray-900">{formatRupiah(sup.totalNilai)}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-2 text-center">
                  <p className="text-xs text-gray-500">Avg Nilai/PO</p>
                  <p className="text-sm font-bold text-gray-900">
                    {sup.totalPO ? formatRupiah(Math.round(sup.totalNilai / sup.totalPO)) : '-'}
                  </p>
                </div>
              </div>
              {sup.avgRating != null && (
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[['Ketepatan', sup.avgKetepatan], ['Kualitas', sup.avgKualitas], ['Harga', sup.avgHarga]].map(([label, val]) => (
                    <div key={label as string} className="text-xs">
                      <p className="text-gray-400">{label as string}</p>
                      <div className="flex justify-center mt-0.5">
                        <StarRating score={val as number} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          {supplierStats.length === 0 && (
            <div className="text-center py-12 text-gray-400">Tidak ada supplier aktif</div>
          )}
        </div>
      )}

      {/* ── Trend Pengadaan ── */}
      {tab === 'trend' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <p className="text-xs text-gray-500">Total PO</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{db.purchaseOrder.length}</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <p className="text-xs text-gray-500">Total Nilai</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {formatRupiah(db.purchaseOrderItem.reduce((s, i) => s + i.jumlah * i.hargaSatuan, 0))}
              </p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <p className="text-xs text-gray-500">Supplier Aktif</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {new Set(db.purchaseOrder.map(p => p.supplierId)).size}
              </p>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <p className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-primary" />
              Nilai PO per Bulan
            </p>
            <div className="flex items-end gap-3 h-36">
              {trendData.map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[10px] text-gray-500 font-medium">{formatRupiah(d.nilai)}</span>
                  <div
                    className="w-full bg-primary/80 rounded-t-md transition-all"
                    style={{ height: `${Math.max(4, (d.nilai / maxNilai) * 96)}px` }}
                  />
                  <span className="text-[10px] text-gray-500">{d.label}</span>
                  <span className="text-[10px] font-semibold text-gray-700">{d.count} PO</span>
                </div>
              ))}
              {trendData.length === 0 && (
                <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">Belum ada data</div>
              )}
            </div>
          </div>

          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Bulan</th>
                  <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">Jumlah PO</th>
                  <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">Total Nilai</th>
                  <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">Rata-rata/PO</th>
                </tr>
              </thead>
              <tbody>
                {trendData.map((d, i) => (
                  <tr key={i} className="border-b border-gray-100">
                    <td className="px-3 py-2 font-medium text-gray-900">{d.label}</td>
                    <td className="px-3 py-2 text-right text-gray-700">{d.count}</td>
                    <td className="px-3 py-2 text-right font-semibold text-gray-900">{formatRupiah(d.nilai)}</td>
                    <td className="px-3 py-2 text-right text-gray-600">{formatRupiah(Math.round(d.nilai / d.count))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
