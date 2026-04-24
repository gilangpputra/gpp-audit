import { Info } from 'lucide-react'
import { db, formatRupiah } from '@shared/index'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'

const BULAN_NAMES = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']

export function CashFlowForecastPage() {
  const now = new Date()

  // 6 bulan aktual
  const aktualData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now)
    d.setMonth(d.getMonth() - (5 - i))
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,'0')}`
    const masuk  = db.pembayaran.filter(p => p.created_at.startsWith(key)).reduce((s, p) => s + p.nominal, 0)
    const keluar = db.pengeluaran.filter(p => p.tanggal.startsWith(key)).reduce((s, p) => s + p.nominal, 0)
    const donasi = db.donasiWakaf.filter(d2 => d2.tanggal.startsWith(key)).reduce((s, d2) => s + d2.nominal, 0)
    const net    = masuk + donasi - keluar
    return { label: BULAN_NAMES[d.getMonth()], masuk: masuk + donasi, keluar, net, tipe: 'aktual' as const }
  })

  // Rata-rata 3 bulan terakhir untuk proyeksi
  const last3Masuk  = aktualData.slice(-3).reduce((s, d) => s + d.masuk, 0) / 3
  const last3Keluar = aktualData.slice(-3).reduce((s, d) => s + d.keluar, 0) / 3

  // 3 bulan proyeksi
  const projeksiData = Array.from({ length: 3 }, (_, i) => {
    const d = new Date(now)
    d.setMonth(d.getMonth() + i + 1)
    const label = BULAN_NAMES[d.getMonth()]
    // Slight growth 2% per month in projections
    const masuk  = Math.round(last3Masuk  * Math.pow(1.02, i + 1))
    const keluar = Math.round(last3Keluar * Math.pow(1.01, i + 1))
    const net    = masuk - keluar
    return { label, masuk, keluar, net, tipe: 'proyeksi' as const }
  })

  const allData = [...aktualData, ...projeksiData]

  // Running saldo kas (mulai dari demo saldo awal)
  let saldo = 210_000_000
  const saldoData = allData.map(d => {
    saldo += d.net
    return { label: d.label, saldo, tipe: d.tipe }
  })

  // Summary cards
  const avgMasuk  = Math.round(last3Masuk)
  const avgKeluar = Math.round(last3Keluar)
  const proyeksiSaldo = saldo
  const endMasuk  = projeksiData[2]?.masuk ?? 0

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Cash Flow Forecast</h2>
          <p className="text-xs text-gray-500 mt-0.5">Proyeksi arus kas 3 bulan ke depan berbasis tren historis</p>
        </div>
        <span className="text-xs bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-medium flex items-center gap-1">
          <Info className="w-3 h-3" /> Demo — proyeksi rata-rata 3 bulan terakhir
        </span>
      </div>

      {/* Disclaimer */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-sm text-blue-700 flex items-start gap-2">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>Proyeksi dihitung dari rata-rata 3 bulan terakhir dengan pertumbuhan 2% per bulan.
          Angka ini bersifat estimasi dan bukan proyeksi finansial resmi.</span>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Rata-rata Pemasukan/Bln', value: avgMasuk, color: 'text-green-700', bg: 'bg-green-50' },
          { label: 'Rata-rata Pengeluaran/Bln', value: avgKeluar, color: 'text-red-600',   bg: 'bg-red-50' },
          { label: 'Proyeksi Pemasukan 3 Bln', value: endMasuk, color: 'text-primary-700', bg: 'bg-primary-50' },
          { label: 'Proyeksi Saldo Akhir', value: proyeksiSaldo, color: 'text-gray-900',  bg: 'bg-gray-50' },
        ].map(card => (
          <div key={card.label} className={`rounded-2xl ${card.bg} p-4`}>
            <p className="text-xs text-gray-500 mb-1">{card.label}</p>
            <p className={`text-base font-bold tabular-nums ${card.color}`}>{formatRupiah(card.value)}</p>
          </div>
        ))}
      </div>

      {/* Net cash flow chart */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4">
        <p className="text-sm font-semibold text-gray-700 mb-1">Net Arus Kas — Aktual vs Proyeksi</p>
        <p className="text-xs text-gray-400 mb-3">Garis solid = aktual &nbsp;·&nbsp; Garis putus-putus = proyeksi</p>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={allData}>
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={v => `${(v / 1000000).toFixed(0)}jt`} tick={{ fontSize: 11 }} width={38} />
            <Tooltip formatter={v => formatRupiah(Number(v ?? 0))} />
            <ReferenceLine y={0} stroke="#E5E7EB" />
            <Line type="monotone" dataKey="masuk"  name="Pemasukan"   stroke="#10B981" strokeWidth={2} dot={{ r: 3, fill: '#10B981' }} />
            <Line type="monotone" dataKey="keluar" name="Pengeluaran"  stroke="#EF4444" strokeWidth={2} dot={{ r: 3, fill: '#EF4444' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Saldo projection */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4">
        <p className="text-sm font-semibold text-gray-700 mb-3">Proyeksi Saldo Kas Kumulatif</p>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={saldoData}>
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={v => `${(v / 1000000).toFixed(0)}jt`} tick={{ fontSize: 11 }} width={38} />
            <Tooltip formatter={v => formatRupiah(Number(v ?? 0))} />
            <ReferenceLine y={0} stroke="#EF4444" strokeDasharray="3 3" />
            <Line type="monotone" dataKey="saldo" name="Saldo Kas" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 4, fill: '#2563EB' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
