import { useState } from 'react'
import { db, formatRupiah } from '@shared/index'
import { TrendingUp, TrendingDown } from 'lucide-react'

type SortKey = 'margin_pct' | 'harga_jual' | 'hpp' | 'nama'
type SortDir  = 'asc' | 'desc'

type MarginRow = {
  produkId: string; nama: string
  hargaJual: number; hpp: number; marginRp: number; marginPct: number
  status: 'BAIK' | 'CUKUP' | 'BURUK' | 'TANPA_RESEP'
}

const STATUS_STYLE: Record<string, string> = {
  BAIK:       'bg-green-100 text-green-700',
  CUKUP:      'bg-yellow-100 text-yellow-700',
  BURUK:      'bg-red-100 text-red-700',
  TANPA_RESEP:'bg-gray-100 text-gray-500',
}

function marginStatus(pct: number, hasResep: boolean): MarginRow['status'] {
  if (!hasResep) return 'TANPA_RESEP'
  if (pct >= 40)  return 'BAIK'
  if (pct >= 20)  return 'CUKUP'
  return 'BURUK'
}

export function LaporanMarginPage() {
  const [sortKey, setSortKey] = useState<SortKey>('margin_pct')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  const rows: MarginRow[] = db.produk
    .filter(p => p.aktif)
    .map(p => {
      const resep      = db.resepProduksi.find(r => r.produkId === p.id && r.isAktif)
      const hpp        = resep?.hppPerUnit ?? 0
      const hargaJual  = p.harga_jual
      const marginRp   = hargaJual - hpp
      const marginPct  = hargaJual > 0 && hpp > 0 ? Math.round((marginRp / hargaJual) * 100) : 0
      return { produkId: p.id, nama: p.nama, hargaJual, hpp, marginRp, marginPct,
        status: marginStatus(marginPct, !!resep) }
    })

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('desc') }
  }

  const sorted = [...rows].sort((a, b) => {
    const dir = sortDir === 'asc' ? 1 : -1
    if (sortKey === 'nama')       return a.nama.localeCompare(b.nama) * dir
    if (sortKey === 'harga_jual') return (a.hargaJual - b.hargaJual) * dir
    if (sortKey === 'hpp')        return (a.hpp - b.hpp) * dir
    return (a.marginPct - b.marginPct) * dir
  })

  const withResep   = rows.filter(r => r.status !== 'TANPA_RESEP')
  const avgMargin   = withResep.length
    ? Math.round(withResep.reduce((s, r) => s + r.marginPct, 0) / withResep.length) : 0
  const terbaik     = [...withResep].sort((a, b) => b.marginPct - a.marginPct)[0]
  const burukCount  = withResep.filter(r => r.marginPct < 20).length
  const top5        = [...withResep].sort((a, b) => b.marginPct - a.marginPct).slice(0, 5)
  const bot5        = [...withResep].sort((a, b) => a.marginPct - b.marginPct).slice(0, Math.min(5, withResep.length))

  function SortBtn({ k, label }: { k: SortKey; label: string }) {
    return (
      <button onClick={() => toggleSort(k)} className="hover:text-gray-900 flex items-center gap-1">
        {label} {sortKey === k ? (sortDir === 'desc' ? '↓' : '↑') : ''}
      </button>
    )
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-bold text-gray-900">Laporan Margin</h2>
        <p className="text-xs text-gray-500 mt-0.5">HPP vs harga jual per produk — identifikasi margin buruk</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-blue-50 rounded-xl px-4 py-3">
          <p className="text-xs text-blue-600 font-medium">Produk Dianalisis</p>
          <p className="text-2xl font-bold text-blue-900">{rows.length}</p>
        </div>
        <div className="bg-green-50 rounded-xl px-4 py-3">
          <p className="text-xs text-green-600 font-medium">Margin Rata-rata</p>
          <p className="text-2xl font-bold text-green-900">{avgMargin}%</p>
        </div>
        <div className="bg-yellow-50 rounded-xl px-4 py-3">
          <p className="text-xs text-yellow-600 font-medium">Margin Terbaik</p>
          <p className="text-sm font-bold text-yellow-900 truncate">{terbaik?.nama ?? '—'}</p>
          <p className="text-xs text-yellow-700">{terbaik ? `${terbaik.marginPct}%` : ''}</p>
        </div>
        <div className="bg-red-50 rounded-xl px-4 py-3">
          <p className="text-xs text-red-600 font-medium">Margin Buruk (&lt;20%)</p>
          <p className="text-2xl font-bold text-red-900">{burukCount}</p>
        </div>
      </div>

      {/* Bar charts */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <h3 className="font-semibold text-gray-800 text-sm mb-3 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-green-500" /> Top 5 Margin Tertinggi
          </h3>
          {top5.length === 0 ? <p className="text-xs text-gray-400">Belum ada data resep</p> : (
            <div className="space-y-2">
              {top5.map(r => (
                <div key={r.produkId}>
                  <div className="flex justify-between text-xs mb-0.5">
                    <span className="text-gray-700 truncate mr-2">{r.nama}</span>
                    <span className="font-bold text-green-700 shrink-0">{r.marginPct}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full">
                    <div className="h-2 bg-green-400 rounded-full" style={{ width: `${Math.min(r.marginPct, 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <h3 className="font-semibold text-gray-800 text-sm mb-3 flex items-center gap-1.5">
            <TrendingDown className="w-4 h-4 text-red-500" /> 5 Margin Terendah
          </h3>
          {bot5.length === 0 ? <p className="text-xs text-gray-400">Belum ada data resep</p> : (
            <div className="space-y-2">
              {bot5.map(r => (
                <div key={r.produkId}>
                  <div className="flex justify-between text-xs mb-0.5">
                    <span className="text-gray-700 truncate mr-2">{r.nama}</span>
                    <span className={`font-bold shrink-0 ${r.marginPct < 20 ? 'text-red-600' : 'text-yellow-600'}`}>{r.marginPct}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full">
                    <div className={`h-2 rounded-full ${r.marginPct < 20 ? 'bg-red-400' : 'bg-yellow-400'}`}
                      style={{ width: `${Math.max(r.marginPct, 2)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Detail table */}
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800 text-sm">Detail Per Produk</h3>
          <p className="text-xs text-gray-400">{rows.length} produk aktif</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500">
                <th className="px-4 py-2.5 text-left font-medium"><SortBtn k="nama" label="Produk" /></th>
                <th className="px-4 py-2.5 text-right font-medium"><div className="flex justify-end"><SortBtn k="harga_jual" label="Harga Jual" /></div></th>
                <th className="px-4 py-2.5 text-right font-medium"><div className="flex justify-end"><SortBtn k="hpp" label="HPP" /></div></th>
                <th className="px-4 py-2.5 text-right font-medium">Margin Rp</th>
                <th className="px-4 py-2.5 text-right font-medium"><div className="flex justify-end"><SortBtn k="margin_pct" label="Margin %" /></div></th>
                <th className="px-4 py-2.5 text-center font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {sorted.map(r => (
                <tr key={r.produkId} className={`hover:bg-gray-50/50 ${r.status === 'BURUK' ? 'bg-red-50/30' : ''}`}>
                  <td className="px-4 py-3 font-medium text-gray-900">{r.nama}</td>
                  <td className="px-4 py-3 text-right text-gray-700">{formatRupiah(r.hargaJual)}</td>
                  <td className="px-4 py-3 text-right text-gray-500">{r.hpp > 0 ? formatRupiah(r.hpp) : '—'}</td>
                  <td className="px-4 py-3 text-right font-semibold">{r.hpp > 0 ? formatRupiah(r.marginRp) : '—'}</td>
                  <td className="px-4 py-3 text-right font-bold">
                    <span className={r.marginPct >= 40 ? 'text-green-600' : r.marginPct >= 20 ? 'text-yellow-600' : r.hpp > 0 ? 'text-red-600' : 'text-gray-400'}>
                      {r.hpp > 0 ? `${r.marginPct}%` : '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_STYLE[r.status]}`}>
                      {r.status.replace('_', ' ')}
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
