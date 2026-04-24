import { useState, useMemo } from 'react'
import { db, generateId, persistDb, formatRupiah } from '@shared/index'
import { CheckCircle, RefreshCw, TrendingUp } from 'lucide-react'

export function ReconciliationPage() {
  const [activeTab, setActiveTab] = useState<'log' | 'dashboard'>('log')
  const [filterStatus, setFilterStatus] = useState('')
  const [refresh, setRefresh] = useState(0)

  const logs = useMemo(() => {
    let list = [...db.reconciliationLog]
    if (filterStatus) list = list.filter(l => l.status === filterStatus)
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [filterStatus, refresh])

  const stats = useMemo(() => {
    const total = db.reconciliationLog.length
    const sukses = db.reconciliationLog.filter(l => l.status === 'SUKSES').length
    const gagal = db.reconciliationLog.filter(l => l.status === 'GAGAL').length
    const rate = total > 0 ? Math.round((sukses / total) * 100) : 0
    return { total, sukses, gagal, rate }
  }, [refresh])

  function retryManual(logId: string) {
    const log = db.reconciliationLog.find(l => l.id === logId)
    if (!log) return
    const now = new Date().toISOString()
    // Update tagihan to PAID
    const tidx = db.tagihan.findIndex(t => t.id === log.tagihanId)
    if (tidx >= 0) db.tagihan[tidx].status = 'PAID'
    // Update transaction PG
    const trxIdx = db.transaksiPG.findIndex(t => t.id === log.transaksiId)
    if (trxIdx >= 0) db.transaksiPG[trxIdx].status = 'DIBAYAR'
    // Update log
    const logIdx = db.reconciliationLog.findIndex(l => l.id === logId)
    db.reconciliationLog[logIdx].status = 'SUKSES'
    db.reconciliationLog[logIdx].retryCount += 1
    db.reconciliationLog[logIdx].updatedAt = now
    persistDb()
    setRefresh(r => r + 1)
  }

  const STATUS_COLORS: Record<string, string> = {
    SUKSES: 'bg-green-100 text-green-700',
    GAGAL: 'bg-red-100 text-red-700',
    PENDING_RETRY: 'bg-yellow-100 text-yellow-700',
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Rekonsiliasi</h1>
        <p className="text-gray-500 text-sm mt-1">Log rekonsiliasi otomatis dan retry manual</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {(['log', 'dashboard'] as const).map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}>
            {t === 'log' ? 'Log Rekonsiliasi' : 'Dashboard'}
          </button>
        ))}
      </div>

      {activeTab === 'log' && (
        <>
          <div className="flex gap-3">
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
              <option value="">Semua Status</option>
              <option value="SUKSES">SUKSES</option>
              <option value="GAGAL">GAGAL</option>
              <option value="PENDING_RETRY">PENDING_RETRY</option>
            </select>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                <tr>
                  <th className="text-left p-3">Transaksi ID</th>
                  <th className="text-left p-3">Tagihan ID</th>
                  <th className="text-left p-3">Status</th>
                  <th className="text-left p-3">Pesan Error</th>
                  <th className="text-right p-3">Retry</th>
                  <th className="text-left p-3">Waktu</th>
                  <th className="text-left p-3">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {logs.map(l => (
                  <tr key={l.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="p-3 font-mono text-xs">{l.transaksiId}</td>
                    <td className="p-3 font-mono text-xs">{l.tagihanId}</td>
                    <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[l.status]}`}>{l.status}</span></td>
                    <td className="p-3 text-xs text-gray-500">{l.pesanError ?? '-'}</td>
                    <td className="p-3 text-right">{l.retryCount}</td>
                    <td className="p-3 text-xs text-gray-500">{l.createdAt.slice(0, 16).replace('T', ' ')}</td>
                    <td className="p-3">
                      {l.status === 'GAGAL' && (
                        <button onClick={() => retryManual(l.id)}
                          className="flex items-center gap-1 text-xs px-2 py-1 bg-blue-50 text-blue-700 rounded hover:bg-blue-100">
                          <RefreshCw className="w-3 h-3" /> Retry
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {logs.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-gray-400">Tidak ada log</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border p-4 text-center">
              <p className="text-3xl font-bold text-green-600">{stats.rate}%</p>
              <p className="text-sm text-gray-500 mt-1">Success Rate</p>
            </div>
            <div className="bg-white rounded-xl border p-4 text-center">
              <p className="text-3xl font-bold text-gray-900">{stats.sukses}</p>
              <p className="text-sm text-gray-500 mt-1">Sukses</p>
            </div>
            <div className="bg-white rounded-xl border p-4 text-center">
              <p className="text-3xl font-bold text-red-600">{stats.gagal}</p>
              <p className="text-sm text-gray-500 mt-1">Gagal</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border p-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-primary-600" />
              <h3 className="font-semibold text-gray-900">Distribusi Status</h3>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Sukses', value: stats.sukses, total: stats.total, color: 'bg-green-500' },
                { label: 'Gagal', value: stats.gagal, total: stats.total, color: 'bg-red-500' },
              ].map(item => (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">{item.label}</span>
                    <span className="font-medium">{item.value} ({item.total > 0 ? Math.round((item.value / item.total) * 100) : 0}%)</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className={`${item.color} h-2 rounded-full`} style={{ width: `${item.total > 0 ? (item.value / item.total) * 100 : 0}%` }} />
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
