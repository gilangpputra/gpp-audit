import { useState, useMemo } from 'react'
import { BarChart2, TrendingDown, Award } from 'lucide-react'
import { db, formatRupiah } from '@shared/index'

type Periode = 'hari_ini' | 'minggu_ini' | 'bulan_ini'

function getDateRange(periode: Periode): { start: string; end: string } {
  if (periode === 'hari_ini')   return { start: '2026-03-15', end: '2026-03-15' }
  if (periode === 'minggu_ini') return { start: '2026-03-09', end: '2026-03-15' }
  return { start: '2026-03-01', end: '2026-03-31' }
}

function inRange(dateStr: string, start: string, end: string): boolean {
  const d = dateStr.slice(0, 10)
  return d >= start && d <= end
}

interface ProdukStat {
  produkId: string
  nama: string
  kategori: string
  outletNama: string
  qty: number
  omzet: number
  persen: number
}

export function ProdukTerlarisPage() {
  const [outletFilter, setOutletFilter]     = useState<string>('semua')
  const [periodeFilter, setPeriodeFilter]   = useState<Periode>('bulan_ini')
  const [kategoriFilter, setKategoriFilter] = useState<string>('semua')

  const { start, end } = getDateRange(periodeFilter)

  const filteredTrx = useMemo(() => {
    return db.transaksiPOS.filter(t => {
      if ((t as { status?: string }).status === 'DIBATALKAN') return false
      if (!inRange(t.created_at, start, end)) return false
      if (outletFilter !== 'semua' && t.outlet_id !== outletFilter) return false
      return true
    })
  }, [outletFilter, periodeFilter, start, end])

  const stats = useMemo<ProdukStat[]>(() => {
    const map = new Map<string, { qty: number; omzet: number }>()
    filteredTrx.forEach(t => {
      t.items.forEach(item => {
        const key = item.produk_id
        const prev = map.get(key) ?? { qty: 0, omzet: 0 }
        map.set(key, {
          qty: prev.qty + item.qty,
          omzet: prev.omzet + item.qty * item.harga,
        })
      })
    })
    const totalOmzet = Array.from(map.values()).reduce((s, v) => s + v.omzet, 0)
    const result: ProdukStat[] = []
    map.forEach((val, produkId) => {
      const produk  = db.produk.find(p => p.id === produkId)
      if (!produk) return
      if (kategoriFilter !== 'semua' && produk.kategori !== kategoriFilter) return
      const outlet  = db.outlet.find(o => o.id === produk.outlet_id)
      result.push({
        produkId,
        nama: produk.nama,
        kategori: produk.kategori,
        outletNama: outlet?.nama ?? produk.outlet_id,
        qty: val.qty,
        omzet: val.omzet,
        persen: totalOmzet > 0 ? Math.round((val.omzet / totalOmzet) * 100) : 0,
      })
    })
    return result.sort((a, b) => b.qty - a.qty)
  }, [filteredTrx, kategoriFilter])

  const top10 = stats.slice(0, 10)
  const maxQty = Math.max(...top10.map(s => s.qty), 1)

  // Produk tidak bergerak: produk aktif yang tidak ada di stats (atau qty = 0)
  const produkTidakBergerak = useMemo(() => {
    const activeIds = new Set(stats.map(s => s.produkId))
    return db.produk.filter(p => {
      if (!p.aktif) return false
      if (outletFilter !== 'semua' && p.outlet_id !== outletFilter) return false
      if (kategoriFilter !== 'semua' && p.kategori !== kategoriFilter) return false
      return !activeIds.has(p.id)
    })
  }, [stats, outletFilter, kategoriFilter])

  const kategoriList = useMemo(() => {
    const s = new Set(db.produk.map(p => p.kategori))
    return Array.from(s) as string[]
  }, [])

  const rankBadge = (rank: number) => {
    if (rank === 1) return 'bg-yellow-100 text-yellow-700'
    if (rank === 2) return 'bg-gray-100 text-gray-600'
    if (rank === 3) return 'bg-amber-100 text-amber-700'
    return 'bg-gray-50 text-gray-500'
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-gray-900">Produk Terlaris</h2>
        <p className="text-xs text-gray-500 mt-0.5">Ranking produk berdasarkan kuantitas dan omzet terjual</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <BarChart2 className="w-4 h-4 text-gray-400" />
        <select value={outletFilter} onChange={e => setOutletFilter(e.target.value)}
          className="border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="semua">Semua Outlet</option>
          {db.outlet.map(o => <option key={o.id} value={o.id}>{o.nama}</option>)}
        </select>
        <select value={periodeFilter} onChange={e => setPeriodeFilter(e.target.value as Periode)}
          className="border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="hari_ini">Hari Ini</option>
          <option value="minggu_ini">Minggu Ini</option>
          <option value="bulan_ini">Bulan Ini</option>
        </select>
        <select value={kategoriFilter} onChange={e => setKategoriFilter(e.target.value)}
          className="border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="semua">Semua Kategori</option>
          {kategoriList.map(k => <option key={k} value={k}>{k}</option>)}
        </select>
      </div>

      {/* Top 10 table with bar chart */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
          <Award className="w-4 h-4 text-primary-500" />
          <p className="text-sm font-medium text-gray-800">Top 10 Produk Terlaris</p>
        </div>
        {top10.length === 0 ? (
          <div className="flex items-center justify-center py-12 text-sm text-gray-400">
            Tidak ada data penjualan pada periode ini
          </div>
        ) : (
          <>
            {/* Horizontal bar chart */}
            <div className="px-4 py-3 space-y-1.5">
              {top10.map((s, i) => (
                <div key={s.produkId} className="flex items-center gap-2">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${rankBadge(i + 1)}`}>
                    {i + 1}
                  </span>
                  <span className="w-32 text-xs text-gray-700 truncate">{s.nama}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-primary-500 h-3 rounded-full transition-all"
                      style={{ width: `${(s.qty / maxQty) * 100}%` }}
                    />
                  </div>
                  <span className="w-12 text-right text-xs font-semibold text-gray-700">{s.qty} pcs</span>
                </div>
              ))}
            </div>

            {/* Table */}
            <div className="overflow-x-auto border-t border-gray-100">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr className="text-left text-xs text-gray-500">
                    <th className="px-4 py-2.5 font-medium w-10">#</th>
                    <th className="px-4 py-2.5 font-medium">Produk</th>
                    <th className="px-4 py-2.5 font-medium">Kategori</th>
                    <th className="px-4 py-2.5 font-medium">Outlet</th>
                    <th className="px-4 py-2.5 font-medium text-right">Qty</th>
                    <th className="px-4 py-2.5 font-medium text-right">Omzet</th>
                    <th className="px-4 py-2.5 font-medium text-right">%</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {top10.map((s, i) => (
                    <tr key={s.produkId} className={`hover:bg-gray-50 ${i < 3 ? 'font-medium' : ''}`}>
                      <td className="px-4 py-2.5">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${rankBadge(i + 1)}`}>
                          {i + 1}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-gray-900">{s.nama}</td>
                      <td className="px-4 py-2.5">
                        <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs">
                          {s.kategori}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-gray-500">{s.outletNama}</td>
                      <td className="px-4 py-2.5 text-right text-gray-700">{s.qty}</td>
                      <td className="px-4 py-2.5 text-right text-gray-900">{formatRupiah(s.omzet)}</td>
                      <td className="px-4 py-2.5 text-right text-gray-500">{s.persen}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Produk tidak bergerak */}
      {produkTidakBergerak.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-amber-200 flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-amber-600" />
            <p className="text-sm font-medium text-amber-800">
              Produk Tidak Bergerak ({produkTidakBergerak.length})
            </p>
            <span className="text-xs text-amber-600">— belum ada penjualan pada periode ini</span>
          </div>
          <div className="p-4">
            <div className="flex flex-wrap gap-2">
              {produkTidakBergerak.map(p => {
                const outlet = db.outlet.find(o => o.id === p.outlet_id)
                return (
                  <div key={p.id} className="bg-white border border-amber-200 rounded-lg px-3 py-2 text-xs">
                    <p className="font-medium text-gray-900">{p.nama}</p>
                    <p className="text-gray-400 mt-0.5">{outlet?.nama} · Stok: {p.stok}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
