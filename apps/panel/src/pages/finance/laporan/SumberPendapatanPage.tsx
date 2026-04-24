import { useState } from 'react'
import { Download } from 'lucide-react'
import { db, formatRupiah } from '@shared/index'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const BULAN_NAMES = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']

export function SumberPendapatanPage() {
  const [expandedRow, setExpandedRow] = useState<string | null>(null)
  const now = new Date()

  // 6 bulan terakhir
  const bulanData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now)
    d.setMonth(d.getMonth() - (5 - i))
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const pays = db.pembayaran.filter(p => p.created_at.startsWith(key))
    const spp    = pays.filter(p => db.tagihan.find(t => t.id === p.tagihan_id)?.tipe === 'SPP').reduce((s, p) => s + p.nominal, 0)
    const up     = pays.filter(p => db.tagihan.find(t => t.id === p.tagihan_id)?.tipe === 'UANG_PANGKAL').reduce((s, p) => s + p.nominal, 0)
    const donasi = db.donasiWakaf.filter(d2 => d2.tanggal.startsWith(key)).reduce((s, d2) => s + d2.nominal, 0)
    const lain   = pays.filter(p => {
      const tipe = db.tagihan.find(t => t.id === p.tagihan_id)?.tipe
      return tipe && !['SPP', 'UANG_PANGKAL'].includes(tipe)
    }).reduce((s, p) => s + p.nominal, 0)
    // FIX #4: Read commerce revenue directly from db.transaksiPOS (Aturan #2), exclude voided
    const commerce = db.transaksiPOS.filter(t => t.created_at.startsWith(key) && (t as { status?: string }).status !== 'DIBATALKAN').reduce((s, t) => s + t.total, 0)
    return { bulan: BULAN_NAMES[d.getMonth()], key, spp, up, donasi, lain, commerce, total: spp + up + donasi + lain + commerce }
  })

  // Ringkasan total 6 bulan
  const totalSPP     = bulanData.reduce((s, b) => s + b.spp, 0)
  const totalUP      = bulanData.reduce((s, b) => s + b.up, 0)
  const totalDonasi  = bulanData.reduce((s, b) => s + b.donasi, 0)
  const totalLain    = bulanData.reduce((s, b) => s + b.lain, 0)
  const totalCommerce = bulanData.reduce((s, b) => s + b.commerce, 0)
  const grandTotal   = totalSPP + totalUP + totalDonasi + totalLain + totalCommerce

  const sumberRows = [
    { id: 'spp',    label: 'SPP Bulanan',       total: totalSPP,      pct: grandTotal > 0 ? ((totalSPP / grandTotal) * 100).toFixed(1) : '0',      color: 'bg-blue-500' },
    { id: 'up',     label: 'Uang Pangkal',       total: totalUP,       pct: grandTotal > 0 ? ((totalUP / grandTotal) * 100).toFixed(1) : '0',        color: 'bg-purple-500' },
    { id: 'donasi', label: 'Donasi & Wakaf',     total: totalDonasi,   pct: grandTotal > 0 ? ((totalDonasi / grandTotal) * 100).toFixed(1) : '0',    color: 'bg-green-500' },
    { id: 'lain',   label: 'Lain-lain',          total: totalLain,     pct: grandTotal > 0 ? ((totalLain / grandTotal) * 100).toFixed(1) : '0',      color: 'bg-amber-500' },
    { id: 'commerce', label: 'Commerce / POS',   total: totalCommerce, pct: grandTotal > 0 ? ((totalCommerce / grandTotal) * 100).toFixed(1) : '0',  color: 'bg-orange-500' },
  ]

  // Drill-down data per sumber
  function getDrillDown(id: string) {
    if (id === 'spp') {
      return db.pembayaran
        .filter(p => db.tagihan.find(t => t.id === p.tagihan_id)?.tipe === 'SPP')
        .slice(-5)
        .map(p => {
          const tag = db.tagihan.find(t => t.id === p.tagihan_id)
          const santri = db.masterSantri.find(s => s.id === tag?.santri_id)
          return { label: `${santri?.nama_lengkap ?? '?'} — ${tag?.nama_tagihan ?? ''}`, nominal: p.nominal, tanggal: p.created_at.slice(0, 10) }
        })
    }
    if (id === 'donasi') {
      return db.donasiWakaf.slice(-5).map(d => {
        const prog = db.programWakaf.find(p => p.id === d.programId)
        return { label: `${d.namaDonatur} → ${prog?.nama ?? '?'}`, nominal: d.nominal, tanggal: d.tanggal }
      })
    }
    if (id === 'commerce') {
      return db.transaksiPOS
        .filter(t => (t as { status?: string }).status !== 'DIBATALKAN')
        .slice(-5)
        .map(t => {
          const outlet = db.outlet.find(o => o.id === t.outlet_id)
          return { label: `POS ${outlet?.nama ?? t.outlet_id} — ${t.items.length} item`, nominal: t.total, tanggal: t.created_at.slice(0, 10) }
        })
    }
    return []
  }

  function handleExport() {
    const rows = sumberRows.map(r => `${r.label}: ${formatRupiah(r.total)} (${r.pct}%)`)
    const txt = ['LAPORAN PER SUMBER PENDAPATAN — 6 Bulan Terakhir', '', ...rows, '', `TOTAL: ${formatRupiah(grandTotal)}`].join('\n')
    const blob = new Blob([txt], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'per-sumber.txt'; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Per Sumber Pendapatan</h2>
          <p className="text-xs text-gray-500 mt-0.5">Rincian pendapatan per sumber — 6 bulan terakhir</p>
        </div>
        <button onClick={handleExport}
          className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50">
          <Download className="w-4 h-4" /> Export
        </button>
      </div>

      {/* Bar chart */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4">
        <p className="text-sm font-semibold text-gray-700 mb-3">Tren Pendapatan per Sumber</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={bulanData} barCategoryGap="20%">
            <XAxis dataKey="bulan" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={v => `${v / 1000000}jt`} tick={{ fontSize: 11 }} width={38} />
            <Tooltip formatter={(v) => formatRupiah(Number(v ?? 0))} />
            <Legend />
            <Bar dataKey="spp"     name="SPP"            fill="#2563EB" radius={[3, 3, 0, 0]} />
            <Bar dataKey="up"      name="Uang Pangkal"   fill="#7C3AED" radius={[3, 3, 0, 0]} />
            <Bar dataKey="donasi"  name="Donasi & Wakaf" fill="#10B981" radius={[3, 3, 0, 0]} />
            <Bar dataKey="commerce" name="Commerce/POS"  fill="#F97316" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Tabel breakdown */}
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">Sumber Pendapatan</th>
              <th className="px-4 py-3 text-right">Total 6 Bulan</th>
              <th className="px-4 py-3 text-right">Porsi</th>
              <th className="px-4 py-3 text-right">Rata-rata/Bln</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sumberRows.map(row => (
              <>
                <tr key={row.id}
                  className={`hover:bg-gray-50 cursor-pointer ${expandedRow === row.id ? 'bg-primary-50' : ''}`}
                  onClick={() => setExpandedRow(expandedRow === row.id ? null : row.id)}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${row.color}`} />
                      <span className="font-medium text-gray-800">{row.label}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums font-medium">{formatRupiah(row.total)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 bg-gray-100 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full ${row.color}`} style={{ width: `${row.pct}%` }} />
                      </div>
                      <span className="text-gray-600 text-xs w-10 text-right">{row.pct}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-gray-500">{formatRupiah(Math.round(row.total / 6))}</td>
                </tr>
                {expandedRow === row.id && (
                  <tr key={`${row.id}-drill`}>
                    <td colSpan={4} className="px-4 py-3 bg-primary-50">
                      <p className="text-xs font-semibold text-primary-700 mb-2">5 Transaksi Terakhir</p>
                      {getDrillDown(row.id).length === 0
                        ? <p className="text-xs text-gray-400">Tidak ada data transaksi untuk drill-down.</p>
                        : getDrillDown(row.id).map((t, i) => (
                          <div key={i} className="flex justify-between text-xs text-gray-700 py-1 border-b border-primary-100 last:border-0">
                            <span>{t.tanggal} — {t.label}</span>
                            <span className="font-medium tabular-nums">{formatRupiah(t.nominal)}</span>
                          </div>
                        ))
                      }
                    </td>
                  </tr>
                )}
              </>
            ))}
            <tr className="bg-gray-50 font-bold">
              <td className="px-4 py-3 text-gray-900">TOTAL</td>
              <td className="px-4 py-3 text-right tabular-nums text-primary-700">{formatRupiah(grandTotal)}</td>
              <td className="px-4 py-3 text-right text-gray-500">100%</td>
              <td className="px-4 py-3 text-right tabular-nums text-gray-500">{formatRupiah(Math.round(grandTotal / 6))}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
