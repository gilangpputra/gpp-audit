import { useEffect, useRef, useState } from 'react'
import { db } from '@shared/index'
import { useKDSStore } from '../../store/kdsStore'
import { AlertTriangle, ChefHat, Clock, CheckCircle, Utensils } from 'lucide-react'

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Menunggu', COOKING: 'Dimasak', READY: 'Siap Diambil',
  COMPLETED: 'Selesai', CANCELED: 'Dibatalkan',
}

const STATUS_COLOR: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  COOKING: 'bg-blue-100 text-blue-800',
  READY: 'bg-green-100 text-green-800',
  COMPLETED: 'bg-gray-100 text-gray-600',
  CANCELED: 'bg-red-100 text-red-700',
}

function minsAgo(iso: string): number {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
}

function jam(iso: string): string {
  return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

export function DashboardKDSPage() {
  const { refresh } = useKDSStore()
  const [, setTick] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    timerRef.current = setInterval(() => { refresh(); setTick(t => t + 1) }, 10000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [refresh])

  const today = new Date().toISOString().slice(0, 10)
  const todayOrders = db.orderKDS.filter(o => o.waktuMasuk.startsWith(today))

  const aktif    = todayOrders.filter(o => ['PENDING', 'COOKING', 'READY'].includes(o.status))
  const memasak  = todayOrders.filter(o => o.status === 'COOKING')
  const siap     = todayOrders.filter(o => o.status === 'READY')
  const selesai  = todayOrders.filter(o => o.status === 'COMPLETED')
  const hasPending = db.orderKDS.some(o => o.pendingSync && o.status !== 'COMPLETED' && o.status !== 'CANCELED')

  const kpi = [
    { label: 'Order Aktif',      value: aktif.length,   icon: Utensils,    color: 'text-blue-600',  bg: 'bg-blue-50'  },
    { label: 'Sedang Dimasak',   value: memasak.length, icon: ChefHat,     color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Siap Diambil',     value: siap.length,    icon: Clock,       color: 'text-green-600',  bg: 'bg-green-50'  },
    { label: 'Selesai Hari Ini', value: selesai.length, icon: CheckCircle, color: 'text-gray-600',   bg: 'bg-gray-50'   },
  ]

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Dashboard KDS</h2>
          <p className="text-sm text-gray-500">
            {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <span className="text-xs text-gray-400">Auto-refresh 10 detik</span>
      </div>

      {hasPending && (
        <div className="flex items-center gap-3 px-4 py-3 bg-yellow-50 border border-yellow-200 rounded-xl text-sm text-yellow-800">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Ada order dengan status <strong>Pending Sync</strong> — koneksi kasir mungkin bermasalah. Periksa tab Integrasi POS.</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpi.map(k => (
          <div key={k.label} className={`rounded-xl p-4 ${k.bg} flex items-center gap-3`}>
            <div className={`w-10 h-10 rounded-lg bg-white flex items-center justify-center shadow-sm`}>
              <k.icon className={`w-5 h-5 ${k.color}`} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{k.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{k.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabel Order Aktif */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800 text-sm">Order Aktif Saat Ini</h3>
        </div>
        {aktif.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-gray-400">Tidak ada order aktif</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs">
                  <th className="px-4 py-2.5 text-left">No.</th>
                  <th className="px-4 py-2.5 text-left">Tipe</th>
                  <th className="px-4 py-2.5 text-left">Items</th>
                  <th className="px-4 py-2.5 text-left">Status</th>
                  <th className="px-4 py-2.5 text-left">Masuk</th>
                  <th className="px-4 py-2.5 text-left">Durasi</th>
                  <th className="px-4 py-2.5 text-left">Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {aktif.map(order => {
                  const items = db.itemOrderKDS.filter(i => i.orderKDSId === order.id)
                  const durasi = minsAgo(order.waktuMasuk)
                  return (
                    <tr key={order.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3 font-bold text-gray-900">#{order.nomorAntrian}</td>
                      <td className="px-4 py-3 text-gray-600">
                        {order.tipeOrder === 'DINE_IN' ? 'Dine-in' : 'Take Away'}
                      </td>
                      <td className="px-4 py-3 text-gray-600 text-xs">
                        {items.map(i => `${i.jumlah}× ${i.namaProduk}`).join(', ')}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLOR[order.status]}`}>
                          {STATUS_LABEL[order.status]}
                        </span>
                        {order.pendingSync && (
                          <span className="ml-1 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-yellow-100 text-yellow-700">sync</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{jam(order.waktuMasuk)}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium ${durasi > 15 ? 'text-red-600' : durasi > 8 ? 'text-orange-500' : 'text-gray-500'}`}>
                          {durasi} mnt
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-xs truncate max-w-[120px]">
                        {order.catatanKasir ?? '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
