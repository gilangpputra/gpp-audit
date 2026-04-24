import { useState } from 'react'
import { TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react'
import { db, formatRupiah } from '@shared/index'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const BULAN_NAMES = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']

function getNarasi(pct: number, isBeban: boolean): string {
  if (isBeban) {
    if (pct < -20) return 'Penyerapan rendah — perlu evaluasi realisasi anggaran'
    if (pct > 20)  return 'Melebihi anggaran — perlu persetujuan tambahan'
    return 'Dalam batas normal'
  }
  if (pct < -20) return 'Pendapatan di bawah target — evaluasi strategi penarikan'
  if (pct > 20)  return 'Melampaui target — kinerja sangat baik'
  return 'Sesuai proyeksi'
}

export function VarianceAnalysisPage() {
  const now = new Date()
  const [bulan, setBulan] = useState(now.getMonth() + 1)
  const [tahun, setTahun] = useState(now.getFullYear())

  const key   = `${tahun}-${String(bulan).padStart(2,'0')}`
  const start = `${key}-01`
  const end   = `${key}-31`

  // Hitung variance per kategori pengeluaran
  const varRows = db.kategoriPengeluaran.map(kat => {
    const anggaran = db.anggaranBulanan.find(a => a.kategoriId === kat.id && a.periode === key)?.anggaran ?? 0
    const actual   = db.pengeluaran.filter(p => p.tanggal >= start && p.tanggal <= end && p.kategoriId === kat.id).reduce((s, p) => s + p.nominal, 0)
    const selisih  = actual - anggaran
    const pct      = anggaran > 0 ? (selisih / anggaran) * 100 : 0
    return { kat, anggaran, actual, selisih, pct }
  }).filter(r => r.anggaran > 0 || r.actual > 0)

  // Top 3 variance (absolute)
  const sorted = [...varRows].sort((a, b) => Math.abs(b.selisih) - Math.abs(a.selisih))
  const top3   = sorted.slice(0, 3)

  // Trend 6 bulan per kategori tertinggi
  const topKat = sorted[0]?.kat
  const trendData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(tahun, bulan - 1 - (5 - i), 1)
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,'0')}`
    const ang = topKat ? (db.anggaranBulanan.find(a => a.kategoriId === topKat.id && a.periode === k)?.anggaran ?? 0) : 0
    const act = topKat ? db.pengeluaran.filter(p => p.tanggal.startsWith(k) && p.kategoriId === topKat.id).reduce((s, p) => s + p.nominal, 0) : 0
    return { bulan: BULAN_NAMES[d.getMonth()], Anggaran: ang, Realisasi: act }
  })

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Variance Analysis</h2>
          <p className="text-xs text-gray-500 mt-0.5">Analisis selisih anggaran vs realisasi dengan narasi otomatis</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full font-medium flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> Analisis Otomatis — Simulasi
          </span>
          <select value={bulan} onChange={e => setBulan(Number(e.target.value))} className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm">
            {BULAN_NAMES.map((b, i) => <option key={i} value={i + 1}>{b}</option>)}
          </select>
          <select value={tahun} onChange={e => setTahun(Number(e.target.value))} className="border border-gray-200 rounded-xl px-3 py-1.5 text-sm">
            {[2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* Top 3 Variance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {top3.map((r, idx) => (
          <div key={r.kat.id} className={`rounded-2xl p-4 border ${r.selisih > 0 ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-500">#{idx + 1} Selisih Tertinggi</span>
              {r.selisih > 0
                ? <TrendingUp className="w-4 h-4 text-red-500" />
                : <TrendingDown className="w-4 h-4 text-green-500" />}
            </div>
            <p className="text-sm font-bold text-gray-900 mb-1">{r.kat.nama}</p>
            <p className={`text-lg font-bold ${r.selisih > 0 ? 'text-red-600' : 'text-green-700'}`}>
              {r.selisih > 0 ? '+' : ''}{formatRupiah(r.selisih)}
            </p>
            <p className="text-xs text-gray-500 mt-1">{getNarasi(r.pct, true)}</p>
          </div>
        ))}
        {top3.length === 0 && (
          <div className="col-span-3 text-center py-8 text-gray-400 text-sm">Tidak ada data anggaran untuk periode ini.</div>
        )}
      </div>

      {/* Trend line chart */}
      {topKat && (
        <div className="bg-white border border-gray-100 rounded-2xl p-4">
          <p className="text-sm font-semibold text-gray-700 mb-1">Tren 6 Bulan — {topKat.nama}</p>
          <p className="text-xs text-gray-400 mb-3">Kategori dengan variance tertinggi bulan ini</p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={trendData}>
              <XAxis dataKey="bulan" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={v => `${v / 1000000}jt`} tick={{ fontSize: 11 }} width={36} />
              <Tooltip formatter={v => formatRupiah(Number(v ?? 0))} />
              <Legend />
              <Line type="monotone" dataKey="Anggaran"  stroke="#CBD5E1" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="Realisasi" stroke="#2563EB" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Tabel lengkap */}
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">Kategori</th>
              <th className="px-4 py-3 text-right">Anggaran</th>
              <th className="px-4 py-3 text-right">Realisasi</th>
              <th className="px-4 py-3 text-right">Variance</th>
              <th className="px-4 py-3 text-left">Narasi Otomatis</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {varRows.map(r => (
              <tr key={r.kat.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{r.kat.nama}</td>
                <td className="px-4 py-3 text-right tabular-nums text-gray-500">{r.anggaran > 0 ? formatRupiah(r.anggaran) : '—'}</td>
                <td className="px-4 py-3 text-right tabular-nums">{formatRupiah(r.actual)}</td>
                <td className={`px-4 py-3 text-right tabular-nums font-medium ${r.selisih > 0 ? 'text-red-600' : r.selisih < 0 ? 'text-green-600' : 'text-gray-400'}`}>
                  {r.selisih > 0 ? '+' : ''}{formatRupiah(r.selisih)}
                  {r.anggaran > 0 && <span className="text-xs ml-1">({r.pct > 0 ? '+' : ''}{r.pct.toFixed(0)}%)</span>}
                </td>
                <td className="px-4 py-3 text-xs text-gray-500">{getNarasi(r.pct, true)}</td>
              </tr>
            ))}
            {varRows.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">Tidak ada data untuk periode ini.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
