import { useEffect, useRef, useState } from 'react'
import { db } from '@shared/index'
import { useKDSStore } from '../../../store/kdsStore'
import { useAuthPanel } from '../../../store/authStore'
import { AlertTriangle, ChefHat, CheckCircle, Clock, XCircle } from 'lucide-react'

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Menunggu', COOKING: 'Dimasak', READY: 'Siap',
  COMPLETED: 'Selesai', CANCELED: 'Dibatalkan',
}
const STATUS_COLOR: Record<string, string> = {
  PENDING:   'bg-yellow-100 text-yellow-800',
  COOKING:   'bg-blue-100 text-blue-800',
  READY:     'bg-green-100 text-green-800',
  COMPLETED: 'bg-gray-100 text-gray-500',
  CANCELED:  'bg-red-100 text-red-700',
}

function minsAgo(iso: string): number {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
}
function jam(iso: string): string {
  return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

export function MonitorKepalaPage() {
  const { cancelOrder, refresh } = useKDSStore()
  const session = useAuthPanel(s => s.session)
  const stafId  = session?.user.id ?? 'staf-001'
  const [, setTick] = useState(0)
  const [modalOrder, setModalOrder] = useState<string | null>(null)
  const [alasan, setAlasan] = useState('')
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    timerRef.current = setInterval(() => { refresh(); setTick(t => t + 1) }, 10000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [refresh])

  const today = new Date().toISOString().slice(0, 10)
  const todayOrders = db.orderKDS.filter(o => o.waktuMasuk.startsWith(today))
  const aktif   = todayOrders.filter(o => ['PENDING', 'COOKING', 'READY'].includes(o.status))
  const selesai = todayOrders.filter(o => o.status === 'COMPLETED')
  const batal   = todayOrders.filter(o => o.status === 'CANCELED')
  const todayLogs = db.logAktivitasKDS.filter(l => l.waktu.startsWith(today))
    .sort((a, b) => b.waktu.localeCompare(a.waktu))

  function handleBatal() {
    if (!modalOrder || !alasan.trim()) return
    try {
      cancelOrder(modalOrder, stafId, alasan.trim())
    } catch (e) {
      alert((e as Error).message)
    }
    setModalOrder(null)
    setAlasan('')
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Monitor Kepala Dapur</h2>
        <span className="text-xs text-gray-400">Auto-refresh 10 detik</span>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Hari Ini', value: todayOrders.length, icon: ChefHat,    color: 'text-blue-600',  bg: 'bg-blue-50' },
          { label: 'Aktif',          value: aktif.length,       icon: Clock,       color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'Selesai',        value: selesai.length,     icon: CheckCircle, color: 'text-green-600',  bg: 'bg-green-50' },
          { label: 'Dibatalkan',     value: batal.length,       icon: XCircle,     color: 'text-red-600',    bg: 'bg-red-50' },
        ].map(k => (
          <div key={k.label} className={`rounded-xl p-4 ${k.bg} flex items-center gap-3`}>
            <k.icon className={`w-5 h-5 ${k.color}`} />
            <div>
              <p className="text-2xl font-bold text-gray-900">{k.value}</p>
              <p className="text-xs text-gray-500">{k.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabel semua order */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800 text-sm">Semua Order Hari Ini</h3>
          <span className="text-xs text-gray-400">{todayOrders.length} order</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500">
                <th className="px-4 py-2.5 text-left">No.</th>
                <th className="px-4 py-2.5 text-left">Tipe</th>
                <th className="px-4 py-2.5 text-left">Items</th>
                <th className="px-4 py-2.5 text-left">Status</th>
                <th className="px-4 py-2.5 text-left">Masuk</th>
                <th className="px-4 py-2.5 text-left">Durasi</th>
                <th className="px-4 py-2.5 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {todayOrders.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400 text-sm">Belum ada order hari ini</td></tr>
              )}
              {todayOrders.map(order => {
                const items = db.itemOrderKDS.filter(i => i.orderKDSId === order.id)
                const durasi = minsAgo(order.waktuMasuk)
                const cancelable = ['PENDING', 'COOKING'].includes(order.status)
                return (
                  <tr key={order.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-bold text-gray-900">#{order.nomorAntrian}</td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{order.tipeOrder === 'DINE_IN' ? 'Dine-in' : 'Take Away'}</td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{items.map(i => `${i.jumlah}× ${i.namaProduk}`).join(', ')}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLOR[order.status]}`}>
                        {STATUS_LABEL[order.status]}
                      </span>
                      {order.pendingSync && <span className="ml-1 px-1.5 py-0.5 rounded text-[10px] bg-yellow-100 text-yellow-700">sync</span>}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{jam(order.waktuMasuk)}</td>
                    <td className="px-4 py-3 text-xs">
                      <span className={durasi > 15 ? 'text-red-600 font-bold' : durasi > 8 ? 'text-orange-500' : 'text-gray-500'}>
                        {durasi} mnt
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {cancelable && (
                        <button onClick={() => setModalOrder(order.id)}
                          className="text-xs text-red-600 hover:text-red-800 font-medium">
                          Batalkan
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Aktivitas */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800 text-sm">Log Aktivitas Hari Ini</h3>
        </div>
        <div className="divide-y divide-gray-50 max-h-64 overflow-y-auto">
          {todayLogs.length === 0 && <p className="px-4 py-6 text-sm text-gray-400 text-center">Belum ada log hari ini</p>}
          {todayLogs.map(log => (
            <div key={log.id} className="px-4 py-2.5 flex gap-3 text-sm">
              <span className="text-xs text-gray-400 shrink-0 w-11 mt-0.5">{jam(log.waktu)}</span>
              <p className="text-gray-700">{log.keterangan ?? log.aksi}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Batalkan */}
      {modalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm space-y-4">
            <div className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="font-bold">Batalkan Order</h3>
            </div>
            <p className="text-sm text-gray-600">
              Masukkan alasan pembatalan. Order akan dihapus dari antrian.
            </p>
            <textarea
              rows={3}
              placeholder="Alasan pembatalan..."
              value={alasan}
              onChange={e => setAlasan(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-red-300"
            />
            <div className="flex gap-2">
              <button onClick={() => { setModalOrder(null); setAlasan('') }}
                className="flex-1 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">
                Batal
              </button>
              <button onClick={handleBatal} disabled={!alasan.trim()}
                className="flex-1 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-40">
                Batalkan Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
