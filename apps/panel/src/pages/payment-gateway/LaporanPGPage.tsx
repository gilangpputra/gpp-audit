import { useState, useMemo } from 'react'
import { db, formatRupiah } from '@shared/index'
import { Download } from 'lucide-react'

export function LaporanPGPage() {
  const [activeTab, setActiveTab] = useState<'all' | 'metode' | 'tren'>('all')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterMetode, setFilterMetode] = useState('')
  const [filterBulan, setFilterBulan] = useState('2026-03')

  const transaksi = useMemo(() => {
    let list = [...db.transaksiPG]
    if (filterStatus) list = list.filter(t => t.status === filterStatus)
    if (filterMetode) list = list.filter(t => t.metodeId === filterMetode)
    if (filterBulan) list = list.filter(t => t.createdAt.startsWith(filterBulan))
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [filterStatus, filterMetode, filterBulan])

  const summary = useMemo(() => {
    const total = transaksi.reduce((s, t) => s + t.nominal, 0)
    const dibayar = transaksi.filter(t => t.status === 'DIBAYAR').reduce((s, t) => s + t.nominal, 0)
    const menunggu = transaksi.filter(t => t.status === 'MENUNGGU').length
    const gagal = transaksi.filter(t => t.status === 'GAGAL' || t.status === 'KADALUARSA').length
    return { total, dibayar, menunggu, gagal }
  }, [transaksi])

  const rekapMetode = useMemo(() => {
    const map: Record<string, { nama: string; jumlah: number; total: number; sukses: number }> = {}
    db.transaksiPG.filter(t => t.createdAt.startsWith(filterBulan)).forEach(t => {
      const met = db.metodePembayaranPG.find(m => m.id === t.metodeId)
      if (!met) return
      if (!map[t.metodeId]) map[t.metodeId] = { nama: met.nama, jumlah: 0, total: 0, sukses: 0 }
      map[t.metodeId].jumlah++
      map[t.metodeId].total += t.nominal
      if (t.status === 'DIBAYAR') map[t.metodeId].sukses++
    })
    return Object.values(map)
  }, [filterBulan])

  const trenHarian = useMemo(() => {
    const days: Record<string, { tanggal: string; jumlah: number; total: number }> = {}
    db.transaksiPG.filter(t => t.createdAt.startsWith(filterBulan)).forEach(t => {
      const day = t.createdAt.slice(0, 10)
      if (!days[day]) days[day] = { tanggal: day, jumlah: 0, total: 0 }
      days[day].jumlah++
      days[day].total += t.nominal
    })
    return Object.values(days).sort((a, b) => a.tanggal.localeCompare(b.tanggal))
  }, [filterBulan])

  const STATUS_COLORS: Record<string, string> = {
    MENUNGGU: 'bg-yellow-100 text-yellow-700',
    DIBAYAR: 'bg-green-100 text-green-700',
    GAGAL: 'bg-red-100 text-red-700',
    KADALUARSA: 'bg-gray-100 text-gray-600',
    DIBATALKAN: 'bg-orange-100 text-orange-700',
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Laporan Payment Gateway</h1>
          <p className="text-gray-500 text-sm mt-1">Analisis transaksi dan performa metode pembayaran</p>
        </div>
        <button onClick={() => alert('Fitur ekspor Excel — Demo Mode')}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">
          <Download className="w-4 h-4" /> Ekspor Excel (Demo)
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Nominal', value: formatRupiah(summary.total), color: 'text-gray-900' },
          { label: 'Total Dibayar', value: formatRupiah(summary.dibayar), color: 'text-green-600' },
          { label: 'Menunggu', value: String(summary.menunggu), color: 'text-yellow-600' },
          { label: 'Gagal/Kadaluarsa', value: String(summary.gagal), color: 'text-red-600' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs text-gray-500">{s.label}</p>
            <p className={`text-xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {([['all', 'Semua Transaksi'], ['metode', 'Per Metode'], ['tren', 'Tren Harian']] as const).map(([t, label]) => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input type="month" value={filterBulan} onChange={e => setFilterBulan(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
        {activeTab === 'all' && (
          <>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
              <option value="">Semua Status</option>
              {['MENUNGGU', 'DIBAYAR', 'GAGAL', 'KADALUARSA', 'DIBATALKAN'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={filterMetode} onChange={e => setFilterMetode(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
              <option value="">Semua Metode</option>
              {db.metodePembayaranPG.map(m => <option key={m.id} value={m.id}>{m.nama}</option>)}
            </select>
          </>
        )}
      </div>

      {activeTab === 'all' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
              <tr>
                <th className="text-left p-3">No Transaksi</th>
                <th className="text-left p-3">Metode</th>
                <th className="text-right p-3">Nominal</th>
                <th className="text-left p-3">Status</th>
                <th className="text-left p-3">Tanggal</th>
              </tr>
            </thead>
            <tbody>
              {transaksi.map(t => {
                const met = db.metodePembayaranPG.find(m => m.id === t.metodeId)
                return (
                  <tr key={t.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="p-3 font-mono text-xs">{t.noTransaksi}</td>
                    <td className="p-3">{met?.nama ?? t.kode}</td>
                    <td className="p-3 text-right font-medium">{formatRupiah(t.nominal)}</td>
                    <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[t.status]}`}>{t.status}</span></td>
                    <td className="p-3 text-xs text-gray-500">{t.createdAt.slice(0, 10)}</td>
                  </tr>
                )
              })}
              {transaksi.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-gray-400">Tidak ada data</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'metode' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
              <tr>
                <th className="text-left p-3">Metode</th>
                <th className="text-right p-3">Jumlah Transaksi</th>
                <th className="text-right p-3">Total Nominal</th>
                <th className="text-right p-3">Sukses</th>
                <th className="text-right p-3">Sukses Rate</th>
              </tr>
            </thead>
            <tbody>
              {rekapMetode.map((r, i) => (
                <tr key={i} className="border-t border-gray-100">
                  <td className="p-3 font-medium">{r.nama}</td>
                  <td className="p-3 text-right">{r.jumlah}</td>
                  <td className="p-3 text-right">{formatRupiah(r.total)}</td>
                  <td className="p-3 text-right">{r.sukses}</td>
                  <td className="p-3 text-right">{r.jumlah > 0 ? Math.round((r.sukses / r.jumlah) * 100) : 0}%</td>
                </tr>
              ))}
              {rekapMetode.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-gray-400">Tidak ada data</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'tren' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
              <tr>
                <th className="text-left p-3">Tanggal</th>
                <th className="text-right p-3">Jumlah Transaksi</th>
                <th className="text-right p-3">Total Nominal</th>
              </tr>
            </thead>
            <tbody>
              {trenHarian.map(d => (
                <tr key={d.tanggal} className="border-t border-gray-100">
                  <td className="p-3">{d.tanggal}</td>
                  <td className="p-3 text-right">{d.jumlah}</td>
                  <td className="p-3 text-right font-medium">{formatRupiah(d.total)}</td>
                </tr>
              ))}
              {trenHarian.length === 0 && <tr><td colSpan={3} className="p-8 text-center text-gray-400">Tidak ada data</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
