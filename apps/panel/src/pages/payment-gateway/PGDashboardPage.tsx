import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { db } from '@shared/index'
import { formatRupiah, formatTanggal } from '@shared/index'
import { CreditCard, CheckCircle, XCircle, Clock, AlertTriangle, ArrowRight } from 'lucide-react'

export function PGDashboardPage() {
  const navigate = useNavigate()
  const now = new Date()
  const todayStr = now.toISOString().split('T')[0]

  const stats = useMemo(() => {
    const todayTrx = db.transaksiPG.filter(t => t.createdAt.startsWith(todayStr))
    const menunggu = db.transaksiPG.filter(t => t.status === 'MENUNGGU').length
    const dibayarBulanIni = db.transaksiPG
      .filter(t => t.status === 'DIBAYAR' && t.createdAt.startsWith('2026-03'))
      .reduce((s, t) => s + t.nominal, 0)
    const rekonGagal = db.reconciliationLog.filter(r => r.status === 'GAGAL').length
    const kadaluarsaHariIni = db.transaksiPG.filter(t =>
      t.status === 'KADALUARSA' && t.createdAt.startsWith(todayStr)
    ).length

    const mendekatiKadaluarsa = db.transaksiPG.filter(t => {
      if (t.status !== 'MENUNGGU') return false
      const batas = new Date(t.batasWaktu)
      const diffMs = batas.getTime() - now.getTime()
      return diffMs > 0 && diffMs < 6 * 60 * 60 * 1000
    })

    const rekapPerMetode: Record<string, { nama: string; jumlah: number; total: number }> = {}
    todayTrx.forEach(t => {
      const met = db.metodePembayaranPG.find(m => m.id === t.metodeId)
      if (!met) return
      if (!rekapPerMetode[t.metodeId]) rekapPerMetode[t.metodeId] = { nama: met.nama, jumlah: 0, total: 0 }
      rekapPerMetode[t.metodeId].jumlah++
      rekapPerMetode[t.metodeId].total += t.nominal
    })

    return { menunggu, dibayarBulanIni, rekonGagal, kadaluarsaHariIni, mendekatiKadaluarsa, rekapPerMetode }
  }, [])

  const aktivitasTerkini = [...db.transaksiPG]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)

  const statusColor: Record<string, string> = {
    MENUNGGU: 'bg-yellow-100 text-yellow-700',
    DIBAYAR: 'bg-green-100 text-green-700',
    GAGAL: 'bg-red-100 text-red-700',
    KADALUARSA: 'bg-gray-100 text-gray-700',
    DIBATALKAN: 'bg-orange-100 text-orange-700',
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Payment Gateway</h1>
        <p className="text-gray-500 text-sm mt-1">Monitor transaksi dan rekonsiliasi pembayaran digital</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-50 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Menunggu Hari Ini</p>
              <p className="text-2xl font-bold text-gray-900">{stats.menunggu}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Dibayar Bulan Ini</p>
              <p className="text-lg font-bold text-gray-900">{formatRupiah(stats.dibayarBulanIni)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center">
              <XCircle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Rekonsiliasi Gagal</p>
              <p className="text-2xl font-bold text-gray-900">{stats.rekonGagal}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-gray-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Kadaluarsa Hari Ini</p>
              <p className="text-2xl font-bold text-gray-900">{stats.kadaluarsaHariIni}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mendekati Kadaluarsa */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-500" />
              Mendekati Kadaluarsa (6 jam)
            </h3>
          </div>
          {stats.mendekatiKadaluarsa.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">Tidak ada transaksi mendekati kadaluarsa</p>
          ) : (
            <div className="space-y-2">
              {stats.mendekatiKadaluarsa.map(t => (
                <div key={t.id} className="flex items-center justify-between p-2 bg-orange-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{t.noTransaksi}</p>
                    <p className="text-xs text-gray-500">Batas: {formatTanggal(t.batasWaktu)}</p>
                  </div>
                  <span className="text-sm font-semibold text-orange-700">{formatRupiah(t.nominal)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Rekap per Metode */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-primary-500" />
            Rekap per Metode Hari Ini
          </h3>
          {Object.keys(stats.rekapPerMetode).length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">Belum ada transaksi hari ini</p>
          ) : (
            <table className="w-full text-sm">
              <thead><tr className="text-xs text-gray-500 border-b">
                <th className="text-left pb-2">Metode</th>
                <th className="text-right pb-2">Jumlah</th>
                <th className="text-right pb-2">Total</th>
              </tr></thead>
              <tbody>
                {Object.values(stats.rekapPerMetode).map((r, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-2">{r.nama}</td>
                    <td className="text-right py-2">{r.jumlah}</td>
                    <td className="text-right py-2 font-medium">{formatRupiah(r.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Aktivitas Terkini */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900">Aktivitas Terkini</h3>
          <button onClick={() => navigate('/payment-gateway/transaksi')}
            className="text-xs text-primary-600 hover:underline flex items-center gap-1">
            Lihat semua <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        <table className="w-full text-sm">
          <thead><tr className="text-xs text-gray-500 border-b">
            <th className="text-left pb-2">No Transaksi</th>
            <th className="text-left pb-2">Metode</th>
            <th className="text-right pb-2">Nominal</th>
            <th className="text-left pb-2 pl-4">Status</th>
            <th className="text-left pb-2">Waktu</th>
          </tr></thead>
          <tbody>
            {aktivitasTerkini.map(t => {
              const met = db.metodePembayaranPG.find(m => m.id === t.metodeId)
              return (
                <tr key={t.id} className="border-b last:border-0">
                  <td className="py-2 font-mono text-xs">{t.noTransaksi}</td>
                  <td className="py-2">{met?.nama ?? '-'}</td>
                  <td className="py-2 text-right">{formatRupiah(t.nominal)}</td>
                  <td className="py-2 pl-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[t.status]}`}>{t.status}</span>
                  </td>
                  <td className="py-2 text-gray-500 text-xs">{t.createdAt.slice(0, 16).replace('T', ' ')}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-3">
        <button onClick={() => navigate('/payment-gateway/transaksi?status=MENUNGGU')}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 flex items-center gap-2">
          <Clock className="w-4 h-4" /> Lihat Transaksi Pending
        </button>
        <button onClick={() => navigate('/payment-gateway/reconciliation')}
          className="px-4 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-100 flex items-center gap-2">
          <XCircle className="w-4 h-4" /> Rekonsiliasi Gagal
        </button>
      </div>
    </div>
  )
}
