import { useState, useMemo } from 'react'
import { ShoppingCart, TrendingUp, Download, Filter, X } from 'lucide-react'
import { db, formatRupiah, formatTanggal } from '@shared/index'
import type { MetodeBayarPOS } from '@shared/types'

type Periode = 'hari_ini' | 'minggu_ini' | 'bulan_ini'

function getDateRange(periode: Periode): { start: Date; end: Date } {
  const now = new Date('2026-03-15T23:59:59Z')
  if (periode === 'hari_ini') {
    const s = new Date('2026-03-15T00:00:00Z')
    return { start: s, end: now }
  }
  if (periode === 'minggu_ini') {
    const s = new Date('2026-03-09T00:00:00Z')
    return { start: s, end: now }
  }
  // bulan_ini
  const s = new Date('2026-03-01T00:00:00Z')
  return { start: s, end: now }
}

function getBarChartData(transaksi: typeof db.transaksiPOS, periode: Periode) {
  if (periode === 'hari_ini') {
    const hours = Array.from({ length: 12 }, (_, i) => i + 7)
    return hours.map(h => {
      const label = `${h}:00`
      const value = transaksi
        .filter(t => new Date(t.created_at).getUTCHours() === h)
        .reduce((s, t) => s + t.total, 0)
      return { label, value }
    }).filter(d => d.value > 0 || d.label === '12:00')
  }
  if (periode === 'minggu_ini') {
    const days = ['09/03','10/03','11/03','12/03','13/03','14/03','15/03']
    const dates = ['2026-03-09','2026-03-10','2026-03-11','2026-03-12','2026-03-13','2026-03-14','2026-03-15']
    return days.map((label, i) => ({
      label,
      value: transaksi
        .filter(t => t.created_at.startsWith(dates[i]))
        .reduce((s, t) => s + t.total, 0),
    }))
  }
  // bulan_ini: per 5 hari
  const buckets = [
    { label: '1–5', dates: ['01','02','03','04','05'] },
    { label: '6–10', dates: ['06','07','08','09','10'] },
    { label: '11–15', dates: ['11','12','13','14','15'] },
    { label: '16–20', dates: ['16','17','18','19','20'] },
    { label: '21–25', dates: ['21','22','23','24','25'] },
    { label: '26–31', dates: ['26','27','28','29','30','31'] },
  ]
  return buckets.map(b => ({
    label: b.label,
    value: transaksi
      .filter(t => b.dates.some(d => t.created_at.startsWith(`2026-03-${d}`)))
      .reduce((s, t) => s + t.total, 0),
  }))
}

export function PenjualanPage() {
  const [outletFilter, setOutletFilter] = useState<string>('semua')
  const [periodeFilter, setPeriodeFilter] = useState<Periode>('bulan_ini')
  const [metodeFilter, setMetodeFilter] = useState<string>('semua')
  const [selectedTrx, setSelectedTrx] = useState<typeof db.transaksiPOS[0] | null>(null)

  const { start, end } = getDateRange(periodeFilter)

  const filtered = useMemo(() => {
    return db.transaksiPOS.filter(t => {
      if ((t as { status?: string }).status === 'DIBATALKAN') return false
      const tgl = new Date(t.created_at)
      if (tgl < start || tgl > end) return false
      if (outletFilter !== 'semua' && t.outlet_id !== outletFilter) return false
      if (metodeFilter !== 'semua' && t.metode_bayar !== metodeFilter) return false
      return true
    })
  }, [outletFilter, periodeFilter, metodeFilter, start, end])

  const totalOmzet      = filtered.reduce((s, t) => s + t.total, 0)
  const jumlahTransaksi = filtered.length
  const rataRata        = jumlahTransaksi > 0 ? Math.round(totalOmzet / jumlahTransaksi) : 0
  const totalItem       = filtered.reduce((s, t) => s + t.items.reduce((a, i) => a + i.qty, 0), 0)
  const estimasiLaba    = filtered.reduce((s, t) =>
    s + t.items.reduce((a, i) => {
      const produk = db.produk.find(p => p.id === i.produk_id)
      if (!produk?.hargaPokok) return a
      return a + (i.harga - produk.hargaPokok) * i.qty
    }, 0), 0
  )

  const chartData = getBarChartData(filtered, periodeFilter)
  const maxVal    = Math.max(...chartData.map(d => d.value), 1)

  const metodeOptions: { value: string; label: string }[] = [
    { value: 'semua', label: 'Semua Metode' },
    { value: 'TUNAI', label: 'Tunai' },
    { value: 'WALLET', label: 'Wallet' },
    { value: 'QRIS', label: 'QRIS' },
  ]

  function handleExport() {
    const header = 'Tanggal,Outlet,Kasir,Item,Metode,Total\n'
    const rows = filtered.map(t => {
      const outlet = db.outlet.find(o => o.id === t.outlet_id)?.nama ?? t.outlet_id
      const kasir  = db.staf.find(s => s.id === t.kasir_id)?.nama ?? t.kasir_id
      return `"${formatTanggal(t.created_at)}","${outlet}","${kasir}",${t.items.length},"${t.metode_bayar}",${t.total}`
    }).join('\n')
    const blob = new Blob([header + rows], { type: 'text/csv' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url
    a.download = `laporan-penjualan-${periodeFilter}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Laporan Penjualan</h2>
          <p className="text-xs text-gray-500 mt-0.5">Ringkasan transaksi POS per outlet dan periode</p>
        </div>
        <button onClick={handleExport}
          className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
          <Download className="w-4 h-4" />
          <span>Simulasi Export</span>
          <span className="ml-1 text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">Demo</span>
        </button>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-2 items-center">
        <Filter className="w-4 h-4 text-gray-400" />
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
        <select value={metodeFilter} onChange={e => setMetodeFilter(e.target.value)}
          className="border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500">
          {metodeOptions.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: 'Total Omzet',           value: formatRupiah(totalOmzet),   sub: undefined },
          { label: 'Transaksi',             value: `${jumlahTransaksi}x`,       sub: undefined },
          { label: 'Rata-rata / Transaksi', value: formatRupiah(rataRata),      sub: undefined },
          { label: 'Total Item Terjual',    value: `${totalItem} item`,         sub: undefined },
          { label: 'Estimasi Laba Kotor',   value: formatRupiah(estimasiLaba),  sub: 'Berdasarkan HPP per produk' },
        ].map((kpi, i) => (
          <div key={i} className="bg-white border border-gray-200 rounded-xl p-3">
            <p className="text-xs text-gray-500">{kpi.label}</p>
            <p className="text-base font-bold text-gray-900 mt-0.5">{kpi.value}</p>
            {kpi.sub && <p className="text-[10px] text-gray-400 mt-0.5">{kpi.sub}</p>}
          </div>
        ))}
      </div>

      {/* Bar chart */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <p className="text-xs font-medium text-gray-500 mb-3">Omzet per Periode</p>
        <div className="flex items-end gap-1" style={{ height: '100px' }}>
          {chartData.map(d => (
            <div key={d.label} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full bg-primary-500 rounded-t min-h-[2px]"
                style={{ height: `${Math.max((d.value / maxVal) * 84, d.value > 0 ? 4 : 2)}px` }}
              />
              <span className="text-xs text-gray-400 whitespace-nowrap" style={{ fontSize: '9px' }}>{d.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Transactions table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <p className="text-xs font-medium text-gray-700">{filtered.length} transaksi ditemukan</p>
        </div>
        <div className="overflow-x-auto">
          {filtered.length === 0 ? (
            <div className="flex items-center justify-center py-12 text-sm text-gray-400">
              Tidak ada transaksi pada periode ini
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr className="text-left text-xs text-gray-500">
                  <th className="px-4 py-2.5 font-medium">Tanggal</th>
                  <th className="px-4 py-2.5 font-medium">Outlet</th>
                  <th className="px-4 py-2.5 font-medium">Kasir</th>
                  <th className="px-4 py-2.5 font-medium text-center">Items</th>
                  <th className="px-4 py-2.5 font-medium">Metode</th>
                  <th className="px-4 py-2.5 font-medium text-right">Total</th>
                  <th className="px-4 py-2.5 font-medium text-right">Laba Kotor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.slice(0, 50).map(t => {
                  const outlet = db.outlet.find(o => o.id === t.outlet_id)?.nama ?? t.outlet_id
                  const kasir  = db.staf.find(s => s.id === t.kasir_id)?.nama ?? t.kasir_id
                  const metodeBadge: Record<MetodeBayarPOS, string> = {
                    TUNAI:  'bg-green-100 text-green-700',
                    WALLET: 'bg-blue-100 text-blue-700',
                    QRIS:   'bg-purple-100 text-purple-700',
                  }
                  const metode = t.metode_bayar as MetodeBayarPOS
                  return (
                    <tr key={t.id} onClick={() => setSelectedTrx(t)}
                      className={`cursor-pointer hover:bg-gray-50 transition-colors ${selectedTrx?.id === t.id ? 'bg-blue-50' : ''}`}>
                      <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap">{formatTanggal(t.created_at)}</td>
                      <td className="px-4 py-2.5 text-gray-700">{outlet}</td>
                      <td className="px-4 py-2.5 text-gray-600 text-xs">{kasir}</td>
                      <td className="px-4 py-2.5 text-center text-gray-600">{t.items.reduce((s, i) => s + i.qty, 0)}</td>
                      <td className="px-4 py-2.5">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${metodeBadge[metode] ?? 'bg-gray-100 text-gray-600'}`}>
                          {metode}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold text-gray-900">{formatRupiah(t.total)}</td>
                      <td className="px-4 py-2.5 text-right text-sm">
                        {(() => {
                          const laba = t.items.reduce((a, i) => {
                            const p = db.produk.find(pr => pr.id === i.produk_id)
                            if (!p?.hargaPokok) return a
                            return a + (i.harga - p.hargaPokok) * i.qty
                          }, 0)
                          const hasHpp = t.items.some(i => db.produk.find(p => p.id === i.produk_id)?.hargaPokok)
                          if (!hasHpp) return <span className="text-gray-400">-</span>
                          return <span className="text-green-600 font-medium">{formatRupiah(laba)}</span>
                        })()}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
        {filtered.length > 50 && (
          <div className="px-4 py-2 text-xs text-gray-400 border-t border-gray-100">
            Menampilkan 50 dari {filtered.length} transaksi. Export CSV untuk data lengkap.
          </div>
        )}
      </div>
    </div>

    {/* G44 — Drill-down slide panel */}
    {selectedTrx && (
      <div className="fixed inset-y-0 right-0 w-[380px] bg-white shadow-2xl border-l border-gray-200 z-40 flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <p className="font-semibold text-gray-900 text-sm">Detail Transaksi</p>
            <p className="text-[10px] text-gray-400 mt-0.5 font-mono">{selectedTrx.id}</p>
          </div>
          <button onClick={() => setSelectedTrx(null)} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="px-5 py-3 border-b border-gray-100 space-y-1.5">
          {[
            { label: 'Tanggal', value: formatTanggal(selectedTrx.created_at) },
            { label: 'Outlet', value: db.outlet.find(o => o.id === selectedTrx.outlet_id)?.nama ?? selectedTrx.outlet_id },
            { label: 'Kasir', value: db.staf.find(s => s.id === selectedTrx.kasir_id)?.nama ?? selectedTrx.kasir_id },
          ].map(row => (
            <div key={row.label} className="flex justify-between text-xs">
              <span className="text-gray-400">{row.label}</span>
              <span className="text-gray-700">{row.value}</span>
            </div>
          ))}
          <div className="flex justify-between items-center text-xs">
            <span className="text-gray-400">Metode</span>
            <span className={`px-2 py-0.5 rounded-full font-medium ${
              selectedTrx.metode_bayar === 'TUNAI' ? 'bg-green-100 text-green-700' :
              selectedTrx.metode_bayar === 'WALLET' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
            }`}>{selectedTrx.metode_bayar}</span>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-3">
          <p className="text-xs font-medium text-gray-500 mb-2">Item Dibeli</p>
          <div className="space-y-2">
            {selectedTrx.items.map((item, idx) => {
              const produk = db.produk.find(p => p.id === item.produk_id)
              const laba = produk?.hargaPokok != null ? (item.harga - produk.hargaPokok) * item.qty : null
              return (
                <div key={idx} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex justify-between">
                    <span className="text-xs font-medium text-gray-800">{produk?.nama ?? item.produk_id}</span>
                    <span className="text-xs font-semibold text-gray-900">{formatRupiah(item.harga * item.qty)}</span>
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-[10px] text-gray-400">{item.qty}× {formatRupiah(item.harga)}</span>
                    {laba !== null && <span className="text-[10px] text-green-600">Laba: {formatRupiah(laba)}</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        <div className="px-5 py-4 border-t border-gray-100 space-y-1.5 text-sm">
          <div className="flex justify-between text-gray-500 text-xs">
            <span>Total Item</span>
            <span>{selectedTrx.items.reduce((s, i) => s + i.qty, 0)} item</span>
          </div>
          <div className="flex justify-between font-semibold text-gray-900">
            <span>Total Bayar</span>
            <span>{formatRupiah(selectedTrx.total)}</span>
          </div>
          {(() => {
            const hasHpp = selectedTrx.items.some(i => db.produk.find(p => p.id === i.produk_id)?.hargaPokok)
            if (!hasHpp) return null
            const laba = selectedTrx.items.reduce((a, i) => {
              const p = db.produk.find(pr => pr.id === i.produk_id)
              return p?.hargaPokok ? a + (i.harga - p.hargaPokok) * i.qty : a
            }, 0)
            return (
              <div className="flex justify-between font-medium text-green-600">
                <span>Estimasi Laba</span>
                <span>{formatRupiah(laba)}</span>
              </div>
            )
          })()}
        </div>
      </div>
    )}
    </>
  )
}
