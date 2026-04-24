import { useEffect, useRef, useState } from 'react'
import { db } from '@shared/index'
import { useKDSStore } from '../../../store/kdsStore'
import { Clock, TrendingUp, CheckCircle, XCircle, Star, Activity } from 'lucide-react'

function jam(iso: string): string {
  return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

function durMenit(mulai: string, selesai: string): number {
  return Math.max(0, Math.round((new Date(selesai).getTime() - new Date(mulai).getTime()) / 60000))
}

export function DashboardHarianPage() {
  const { refresh } = useKDSStore()
  const [, setTick] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    timerRef.current = setInterval(() => { refresh(); setTick(t => t + 1) }, 10000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [refresh])

  const today = new Date().toISOString().slice(0, 10)
  const todayOrders = db.orderKDS.filter(o => o.waktuMasuk.startsWith(today))
  const completed  = todayOrders.filter(o => o.status === 'COMPLETED')
  const canceled   = todayOrders.filter(o => o.status === 'CANCELED')
  const pending    = todayOrders.filter(o => ['PENDING', 'COOKING'].includes(o.status))

  // Rata-rata waktu selesai
  const durList = completed
    .filter(o => o.waktuSelesai)
    .map(o => durMenit(o.waktuMasuk, o.waktuSelesai!))
  const avgDur = durList.length ? Math.round(durList.reduce((a, b) => a + b, 0) / durList.length) : 0

  // Item terlaris
  const itemCount: Record<string, number> = {}
  db.itemOrderKDS
    .filter(i => {
      const order = db.orderKDS.find(o => o.id === i.orderKDSId)
      return order && order.status !== 'CANCELED' && order.waktuMasuk.startsWith(today)
    })
    .forEach(i => { itemCount[i.namaProduk] = (itemCount[i.namaProduk] ?? 0) + i.jumlah })

  const topItems = Object.entries(itemCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
  const terlarisNama = topItems[0]?.[0] ?? '—'
  const totalItems   = Object.values(itemCount).reduce((a, b) => a + b, 0)

  // Tren per jam (06-21)
  const HOURS = Array.from({ length: 16 }, (_, i) => i + 6) // 06..21
  const countPerHour = HOURS.map(h => {
    return todayOrders.filter(o => {
      const hour = new Date(o.waktuMasuk).getHours()
      return hour === h
    }).length
  })
  const maxCount = Math.max(...countPerHour, 1)

  const kpi = [
    { label: 'Total Order Masuk',  value: todayOrders.length, icon: TrendingUp,  color: 'text-blue-600',   bg: 'bg-blue-50'   },
    { label: 'Order Selesai',      value: completed.length,   icon: CheckCircle, color: 'text-green-600',  bg: 'bg-green-50'  },
    { label: 'Order Dibatalkan',   value: canceled.length,    icon: XCircle,     color: 'text-red-600',    bg: 'bg-red-50'    },
    { label: 'Rata-rata Selesai',  value: `${avgDur} mnt`,    icon: Clock,       color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Item Terlaris',      value: terlarisNama,       icon: Star,        color: 'text-yellow-600', bg: 'bg-yellow-50', small: true },
    { label: 'Pending Sekarang',   value: pending.length,     icon: Activity,    color: 'text-purple-600', bg: 'bg-purple-50' },
  ]

  // Status stasiun
  const stasiun = db.stasiunDapur

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Dashboard Harian</h2>
        <p className="text-sm text-gray-500">
          {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {kpi.map(k => (
          <div key={k.label} className={`rounded-xl p-4 ${k.bg} flex items-center gap-3`}>
            <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center shadow-sm shrink-0">
              <k.icon className={`w-4 h-4 ${k.color}`} />
            </div>
            <div className="min-w-0">
              <p className={`font-bold text-gray-900 truncate ${(k as any).small ? 'text-sm' : 'text-xl'}`}>{k.value}</p>
              <p className="text-xs text-gray-500 mt-0.5 truncate">{k.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Grafik Tren Per Jam — pure CSS bars */}
      <div className="bg-white border border-gray-100 rounded-xl p-5">
        <h3 className="font-semibold text-gray-800 text-sm mb-4">Tren Order Per Jam</h3>
        <div className="flex items-end gap-1 h-28">
          {HOURS.map((h, idx) => {
            const count = countPerHour[idx]
            const heightPct = Math.round((count / maxCount) * 100)
            const nowHour = new Date().getHours()
            const isNow = h === nowHour
            return (
              <div key={h} className="flex-1 flex flex-col items-center gap-1">
                <span className={`text-[10px] font-bold ${count > 0 ? 'text-gray-700' : 'text-transparent'}`}>{count}</span>
                <div className="w-full flex flex-col justify-end" style={{ height: '80px' }}>
                  <div
                    className={`w-full rounded-t-md transition-all ${isNow ? 'bg-primary-500' : 'bg-gray-200'}`}
                    style={{ height: count > 0 ? `${Math.max(heightPct, 8)}%` : '2px' }}
                  />
                </div>
                <span className={`text-[9px] ${isNow ? 'text-primary-600 font-bold' : 'text-gray-400'}`}>{h.toString().padStart(2, '0')}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Top 5 Produk */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800 text-sm">Top 5 Produk Hari Ini</h3>
        </div>
        {topItems.length === 0 ? (
          <p className="px-4 py-6 text-sm text-gray-400 text-center">Belum ada data</p>
        ) : (
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 text-xs text-gray-500">
              <th className="px-4 py-2.5 text-left">#</th>
              <th className="px-4 py-2.5 text-left">Produk</th>
              <th className="px-4 py-2.5 text-right">Jumlah Item</th>
              <th className="px-4 py-2.5 text-right">% dari Total</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {topItems.map(([nama, jumlah], i) => (
                <tr key={nama} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 text-gray-400 text-xs">{i + 1}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{nama}</td>
                  <td className="px-4 py-3 text-right font-bold text-gray-900">{jumlah}</td>
                  <td className="px-4 py-3 text-right text-gray-500">
                    {totalItems > 0 ? Math.round((jumlah / totalItems) * 100) : 0}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Status Stasiun Real-time */}
      <div className="bg-white border border-gray-100 rounded-xl p-4">
        <h3 className="font-semibold text-gray-800 text-sm mb-3">Status Stasiun Real-time</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {stasiun.map(s => (
            <div key={s.id} className="border border-gray-100 rounded-xl px-4 py-3 flex items-center gap-3">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${s.status === 'AKTIF' ? 'bg-green-500' : s.status === 'OFFLINE' ? 'bg-red-400' : 'bg-gray-300'}`} />
              <div>
                <p className="text-sm font-medium text-gray-900">{s.nama}</p>
                <p className="text-xs text-gray-400">{s.status}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* G13 — Performa Per Stasiun */}
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800 text-sm">Performa Per Stasiun</h3>
        </div>
        {stasiun.length === 0 ? (
          <p className="px-4 py-6 text-sm text-gray-400 text-center">Belum ada stasiun terdaftar</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500">
                <th className="px-4 py-2.5 text-left font-medium">Stasiun</th>
                <th className="px-4 py-2.5 text-right font-medium">Order Masuk</th>
                <th className="px-4 py-2.5 text-right font-medium">Selesai</th>
                <th className="px-4 py-2.5 text-right font-medium">Avg Waktu</th>
                <th className="px-4 py-2.5 text-center font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {stasiun.map(s => {
                const stOrders   = todayOrders.filter(o => (o as { stasiunId?: string }).stasiunId === s.id)
                const stDone     = stOrders.filter(o => o.status === 'COMPLETED')
                const stDurList  = stDone.filter(o => o.waktuSelesai).map(o => durMenit(o.waktuMasuk, o.waktuSelesai!))
                const stAvg      = stDurList.length ? Math.round(stDurList.reduce((a, b) => a + b, 0) / stDurList.length) : 0
                const isWarn     = stAvg > 20 && stAvg <= 30
                const isDanger   = stAvg > 30
                return (
                  <tr key={s.id} className={`hover:bg-gray-50/50 ${isDanger ? 'bg-red-50/30' : isWarn ? 'bg-yellow-50/30' : ''}`}>
                    <td className="px-4 py-3 font-medium text-gray-900">{s.nama}</td>
                    <td className="px-4 py-3 text-right text-gray-700">{stOrders.length}</td>
                    <td className="px-4 py-3 text-right text-green-700 font-semibold">{stDone.length}</td>
                    <td className="px-4 py-3 text-right">
                      {stAvg > 0 ? (
                        <span className={`font-bold ${isDanger ? 'text-red-600' : isWarn ? 'text-yellow-600' : 'text-gray-700'}`}>
                          {stAvg} mnt
                        </span>
                      ) : <span className="text-gray-400">—</span>}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        s.status === 'AKTIF' ? 'bg-green-100 text-green-700'
                        : s.status === 'OFFLINE' ? 'bg-red-100 text-red-700'
                        : 'bg-gray-100 text-gray-500'
                      }`}>{s.status}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
