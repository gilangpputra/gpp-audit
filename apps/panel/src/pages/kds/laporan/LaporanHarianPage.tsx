import { useState } from 'react'
import { db } from '@shared/index'
import { Download, Eye, X, CheckCircle, XCircle, Clock } from 'lucide-react'

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Menunggu', COOKING: 'Dimasak', READY: 'Siap',
  COMPLETED: 'Selesai', CANCELED: 'Dibatalkan',
}
const STATUS_COLOR: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800', COOKING: 'bg-blue-100 text-blue-800',
  READY: 'bg-green-100 text-green-800', COMPLETED: 'bg-gray-100 text-gray-500',
  CANCELED: 'bg-red-100 text-red-700',
}

function jam(iso: string): string {
  return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}
function durMenit(mulai: string, selesai?: string): number {
  if (!selesai) return 0
  return Math.max(0, Math.round((new Date(selesai).getTime() - new Date(mulai).getTime()) / 60000))
}

export function LaporanHarianPage() {
  const today = new Date().toISOString().slice(0, 10)
  const [tanggal,    setTanggal]    = useState(today)
  const [filterStat, setFilterStat] = useState('SEMUA')
  const [modalOrder, setModalOrder] = useState<string | null>(null)

  // Filter orders
  const filtered = db.orderKDS.filter(o => {
    const matchDate = o.waktuMasuk.startsWith(tanggal)
    const matchStat = filterStat === 'SEMUA' || o.status === filterStat
    return matchDate && matchStat
  })

  const completed = filtered.filter(o => o.status === 'COMPLETED')
  const canceled  = filtered.filter(o => o.status === 'CANCELED')
  const durList   = completed.filter(o => o.waktuSelesai).map(o => durMenit(o.waktuMasuk, o.waktuSelesai))
  const avgDur    = durList.length ? Math.round(durList.reduce((a, b) => a + b, 0) / durList.length) : 0

  // Rekap produk (exclude CANCELED orders)
  const rekapProduk: Record<string, { dipesan: number; selesai: number; batal: number }> = {}
  filtered.forEach(order => {
    const items = db.itemOrderKDS.filter(i => i.orderKDSId === order.id)
    items.forEach(item => {
      if (!rekapProduk[item.namaProduk]) rekapProduk[item.namaProduk] = { dipesan: 0, selesai: 0, batal: 0 }
      rekapProduk[item.namaProduk].dipesan += item.jumlah
      if (order.status === 'COMPLETED') rekapProduk[item.namaProduk].selesai += item.jumlah
      if (order.status === 'CANCELED')  rekapProduk[item.namaProduk].batal  += item.jumlah
    })
  })

  // Export CSV
  function handleExport() {
    const header = ['No Antrian', 'Tipe', 'Status', 'Waktu Masuk', 'Waktu Selesai', 'Durasi (mnt)', 'Items']
    const rows = filtered.map(o => {
      const items = db.itemOrderKDS.filter(i => i.orderKDSId === o.id).map(i => `${i.jumlah}x${i.namaProduk}`).join(';')
      return [
        o.nomorAntrian ?? '',
        o.tipeOrder,
        STATUS_LABEL[o.status],
        jam(o.waktuMasuk),
        o.waktuSelesai ? jam(o.waktuSelesai) : '',
        durMenit(o.waktuMasuk, o.waktuSelesai),
        items,
      ].join(',')
    })
    const csv = [header.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url; a.download = `laporan-kds-${tanggal}.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  // Modal detail
  const detailOrder = modalOrder ? db.orderKDS.find(o => o.id === modalOrder) : null
  const detailItems = modalOrder ? db.itemOrderKDS.filter(i => i.orderKDSId === modalOrder) : []

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Laporan Harian KDS</h2>
        <button onClick={handleExport}
          className="flex items-center gap-1.5 text-sm bg-primary-600 text-white px-3 py-2 rounded-xl hover:bg-primary-700">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-3 flex-wrap">
        <input type="date" value={tanggal} onChange={e => setTanggal(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2" />
        <select value={filterStat} onChange={e => setFilterStat(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2">
          <option value="SEMUA">Semua Status</option>
          <option value="PENDING">Menunggu</option>
          <option value="COOKING">Dimasak</option>
          <option value="READY">Siap Diambil</option>
          <option value="COMPLETED">Selesai</option>
          <option value="CANCELED">Dibatalkan</option>
        </select>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Order',    value: filtered.length,    icon: Clock,        bg: 'bg-blue-50',   c: 'text-blue-600'  },
          { label: 'Selesai',        value: completed.length,   icon: CheckCircle,  bg: 'bg-green-50',  c: 'text-green-600' },
          { label: 'Dibatalkan',     value: canceled.length,    icon: XCircle,      bg: 'bg-red-50',    c: 'text-red-600'   },
          { label: 'Rata-rata Dur',  value: `${avgDur} mnt`,    icon: Clock,        bg: 'bg-orange-50', c: 'text-orange-600'},
        ].map(k => (
          <div key={k.label} className={`rounded-xl p-4 ${k.bg} flex items-center gap-3`}>
            <k.icon className={`w-5 h-5 ${k.c}`} />
            <div><p className="text-xl font-bold text-gray-900">{k.value}</p><p className="text-xs text-gray-500">{k.label}</p></div>
          </div>
        ))}
      </div>

      {/* Tabel detail order */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800 text-sm">Detail Order ({filtered.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 text-xs text-gray-500">
              <th className="px-4 py-2.5 text-left">No.</th>
              <th className="px-4 py-2.5 text-left">Tipe</th>
              <th className="px-4 py-2.5 text-left">Items</th>
              <th className="px-4 py-2.5 text-left">Status</th>
              <th className="px-4 py-2.5 text-left">Masuk</th>
              <th className="px-4 py-2.5 text-left">Selesai</th>
              <th className="px-4 py-2.5 text-left">Durasi</th>
              <th className="px-4 py-2.5 text-left">Aksi</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400 text-sm">Tidak ada data untuk tanggal ini</td></tr>
              )}
              {filtered.map(order => {
                const items = db.itemOrderKDS.filter(i => i.orderKDSId === order.id)
                return (
                  <tr key={order.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-bold text-gray-900">#{order.nomorAntrian}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">{order.tipeOrder === 'DINE_IN' ? 'Dine-in' : 'Take Away'}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">{items.length} item</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLOR[order.status]}`}>
                        {STATUS_LABEL[order.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{jam(order.waktuMasuk)}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{order.waktuSelesai ? jam(order.waktuSelesai) : '—'}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{durMenit(order.waktuMasuk, order.waktuSelesai)} mnt</td>
                    <td className="px-4 py-3">
                      <button onClick={() => setModalOrder(order.id)}
                        className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-800">
                        <Eye className="w-3.5 h-3.5" /> Detail
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rekap produk */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800 text-sm">Rekap Produk</h3>
        </div>
        <table className="w-full text-sm">
          <thead><tr className="bg-gray-50 text-xs text-gray-500">
            <th className="px-4 py-2.5 text-left">Produk</th>
            <th className="px-4 py-2.5 text-right">Total Dipesan</th>
            <th className="px-4 py-2.5 text-right">Total Selesai</th>
            <th className="px-4 py-2.5 text-right">Total Dibatalkan</th>
          </tr></thead>
          <tbody className="divide-y divide-gray-50">
            {Object.entries(rekapProduk).length === 0 && (
              <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-400 text-sm">Belum ada data</td></tr>
            )}
            {Object.entries(rekapProduk).sort((a, b) => b[1].dipesan - a[1].dipesan).map(([nama, v]) => (
              <tr key={nama} className="hover:bg-gray-50/50">
                <td className="px-4 py-3 font-medium text-gray-900">{nama}</td>
                <td className="px-4 py-3 text-right text-gray-700 font-semibold">{v.dipesan}</td>
                <td className="px-4 py-3 text-right text-green-600">{v.selesai}</td>
                <td className="px-4 py-3 text-right text-red-500">{v.batal}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Detail */}
      {detailOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900">Detail Order #{detailOrder.nomorAntrian}</h3>
              <button onClick={() => setModalOrder(null)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="text-sm space-y-1 text-gray-600">
              <p>Tipe: <span className="font-medium text-gray-900">{detailOrder.tipeOrder}</span></p>
              <p>Status: <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLOR[detailOrder.status]}`}>{STATUS_LABEL[detailOrder.status]}</span></p>
              {detailOrder.catatanKasir && <p>Catatan: <span className="font-medium text-gray-900">{detailOrder.catatanKasir}</span></p>}
              {detailOrder.alasanBatal && <p className="text-red-600">Alasan batal: {detailOrder.alasanBatal}</p>}
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Item</p>
              {detailItems.map(item => (
                <div key={item.id} className="flex items-start gap-3 py-2 border-b border-gray-50">
                  <span className="font-bold text-gray-900 text-lg">{item.jumlah}×</span>
                  <div>
                    <p className="font-medium text-gray-900">{item.namaProduk}</p>
                    {item.catatan && <p className="text-xs text-orange-600">⚑ {item.catatan}</p>}
                    <p className="text-xs text-gray-400 mt-0.5">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] ${STATUS_COLOR[item.status]}`}>{STATUS_LABEL[item.status]}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
