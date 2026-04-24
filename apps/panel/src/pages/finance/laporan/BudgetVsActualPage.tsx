import { useState } from 'react'
import { Download } from 'lucide-react'
import { db, formatRupiah } from '@shared/index'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

type Filter = 'bulanan' | 'kuartal' | 'tahunan'

const BULAN_NAMES = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']

function StatusBadge({ pct }: { pct: number }) {
  if (pct > 100) return <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">Over {pct.toFixed(0)}%</span>
  if (pct >= 90)  return <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">Mendekati {pct.toFixed(0)}%</span>
  return <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Aman {pct.toFixed(0)}%</span>
}

export function BudgetVsActualPage() {
  const now = new Date()
  const [filter, setFilter] = useState<Filter>('bulanan')
  const [bulan, setBulan]   = useState(now.getMonth() + 1)
  const [tahun, setTahun]   = useState(now.getFullYear())
  const [expandedKat, setExpandedKat] = useState<string | null>(null)

  function getPeriodeKeys(): string[] {
    if (filter === 'bulanan') {
      return [`${tahun}-${String(bulan).padStart(2,'0')}`]
    }
    if (filter === 'kuartal') {
      const q = Math.ceil(bulan / 3)
      const start = (q - 1) * 3 + 1
      return Array.from({ length: 3 }, (_, i) => `${tahun}-${String(start + i).padStart(2,'0')}`)
    }
    return Array.from({ length: 12 }, (_, i) => `${tahun}-${String(i + 1).padStart(2,'0')}`)
  }

  const keys = getPeriodeKeys()
  const [start, end] = [`${keys[0]}-01`, `${keys[keys.length - 1]}-31`]

  const rows = db.kategoriPengeluaran.map(kat => {
    const anggaran = keys.reduce((s, k) => s + (db.anggaranBulanan.find(a => a.kategoriId === kat.id && a.periode === k)?.anggaran ?? 0), 0)
    const actual   = db.pengeluaran.filter(p => p.tanggal >= start && p.tanggal <= end && p.kategoriId === kat.id).reduce((s, p) => s + p.nominal, 0)
    const pct      = anggaran > 0 ? (actual / anggaran) * 100 : 0
    const sisa     = anggaran - actual
    return { kat, anggaran, actual, pct, sisa }
  })

  const totalAng = rows.reduce((s, r) => s + r.anggaran, 0)
  const totalAct = rows.reduce((s, r) => s + r.actual, 0)
  const totalPct = totalAng > 0 ? (totalAct / totalAng) * 100 : 0

  const chartData = rows.map(r => ({
    name: r.kat.nama.split(' ')[0],
    Anggaran: r.anggaran,
    Realisasi: r.actual,
  }))

  function handleExport() {
    const lines = rows.map(r => `${r.kat.nama}: Anggaran ${formatRupiah(r.anggaran)}, Realisasi ${formatRupiah(r.actual)}, ${r.pct.toFixed(1)}%`)
    const txt = ['BUDGET VS ACTUAL', '', ...lines, '', `TOTAL: ${formatRupiah(totalAct)} / ${formatRupiah(totalAng)} (${totalPct.toFixed(1)}%)`].join('\n')
    const blob = new Blob([txt], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'budget-vs-actual.txt'; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Budget vs Actual</h2>
          <p className="text-xs text-gray-500 mt-0.5">Perbandingan anggaran vs realisasi per kategori pengeluaran</p>
        </div>
        <button onClick={handleExport}
          className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50">
          <Download className="w-4 h-4" /> Export
        </button>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="flex rounded-xl border border-gray-200 overflow-hidden">
          {(['bulanan','kuartal','tahunan'] as Filter[]).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-sm capitalize transition-colors ${filter === f ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        {filter !== 'tahunan' && (
          <select value={bulan} onChange={e => setBulan(Number(e.target.value))} className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm">
            {BULAN_NAMES.map((b, i) => <option key={i} value={i + 1}>{b}</option>)}
          </select>
        )}
        <select value={tahun} onChange={e => setTahun(Number(e.target.value))} className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm">
          {[2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* Chart */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4">
        <p className="text-sm font-semibold text-gray-700 mb-3">Anggaran vs Realisasi per Kategori</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} barCategoryGap="30%">
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis tickFormatter={v => `${v / 1000000}jt`} tick={{ fontSize: 10 }} width={35} />
            <Tooltip formatter={(v) => formatRupiah(Number(v ?? 0))} />
            <Bar dataKey="Anggaran"  fill="#CBD5E1" radius={[3, 3, 0, 0]} />
            <Bar dataKey="Realisasi" fill="#2563EB" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">Kategori</th>
              <th className="px-4 py-3 text-right">Anggaran</th>
              <th className="px-4 py-3 text-right">Realisasi</th>
              <th className="px-4 py-3 text-right">Sisa</th>
              <th className="px-4 py-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map(r => {
              const isExp = expandedKat === r.kat.id
              const details = db.pengeluaran.filter(p => p.tanggal >= start && p.tanggal <= end && p.kategoriId === r.kat.id)
              return (
                <>
                  <tr key={r.kat.id} className={`hover:bg-gray-50 cursor-pointer ${isExp ? 'bg-primary-50' : ''}`}
                    onClick={() => setExpandedKat(isExp ? null : r.kat.id)}>
                    <td className="px-4 py-3 font-medium text-gray-800">{r.kat.nama}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-gray-600">{r.anggaran > 0 ? formatRupiah(r.anggaran) : '—'}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-medium">{formatRupiah(r.actual)}</td>
                    <td className={`px-4 py-3 text-right tabular-nums ${r.sisa < 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {r.anggaran > 0 ? formatRupiah(Math.abs(r.sisa)) : '—'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {r.anggaran > 0 ? <StatusBadge pct={r.pct} /> : <span className="text-xs text-gray-400">Tanpa anggaran</span>}
                    </td>
                  </tr>
                  {isExp && (
                    <tr key={`${r.kat.id}-drill`}>
                      <td colSpan={5} className="px-4 py-3 bg-primary-50">
                        <p className="text-xs font-semibold text-primary-700 mb-1">Detail Transaksi</p>
                        {details.length === 0
                          ? <p className="text-xs text-gray-400">Tidak ada pengeluaran di periode ini.</p>
                          : details.map(d => (
                            <div key={d.id} className="flex justify-between text-xs text-gray-700 py-1 border-b border-primary-100 last:border-0">
                              <span>{d.tanggal} — {d.keterangan}</span>
                              <span className="tabular-nums font-medium">{formatRupiah(d.nominal)}</span>
                            </div>
                          ))}
                      </td>
                    </tr>
                  )}
                </>
              )
            })}
            <tr className="bg-gray-50 font-bold">
              <td className="px-4 py-3 text-gray-900">TOTAL</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatRupiah(totalAng)}</td>
              <td className="px-4 py-3 text-right tabular-nums text-primary-700">{formatRupiah(totalAct)}</td>
              <td className={`px-4 py-3 text-right tabular-nums ${totalAng - totalAct < 0 ? 'text-red-600' : 'text-green-600'}`}>{formatRupiah(Math.abs(totalAng - totalAct))}</td>
              <td className="px-4 py-3 text-center"><StatusBadge pct={totalPct} /></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
