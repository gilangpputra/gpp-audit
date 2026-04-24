import { X, TrendingUp, ChevronRight, Ban, Download, WifiOff } from 'lucide-react'
import { db, formatRupiah } from '@shared/index'
import type { TransaksiPOS } from '@shared/types'

interface Props {
  outletId: string
  onClose: () => void
  onVoidRequest?: (trx: TransaksiPOS) => void
}

const METODE_COLOR: Record<string, string> = {
  TUNAI:  'bg-green-100 text-green-700',
  WALLET: 'bg-blue-100 text-blue-700',
  QRIS:   'bg-purple-100 text-purple-700',
}

function tAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (diff < 1) return 'baru saja'
  if (diff < 60) return `${diff} mnt lalu`
  return `${Math.floor(diff / 60)} jam lalu`
}

export function PosRekapPanel({ outletId, onClose, onVoidRequest }: Props) {
  const today = new Date().toISOString().slice(0, 10)

  const todayTrx = db.transaksiPOS
    .filter(t => t.outlet_id === outletId && t.created_at.startsWith(today))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))

  // G37 — Export CSV transaksi hari ini
  function exportCSV() {
    const rows = [
      ['No', 'Nomor', 'Metode', 'Total', 'Items', 'Status', 'Waktu'],
      ...todayTrx.map((t, i) => [
        String(i + 1),
        t.nomorUrut ?? t.id.slice(-8),
        t.metode_bayar,
        String(t.total),
        t.items.map(it => `${it.nama}×${it.qty}`).join('; '),
        t.status ?? 'SELESAI',
        t.created_at,
      ]),
    ]
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `rekap-${today}.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  const aktiveTrx   = todayTrx.filter(t => t.status !== 'DIBATALKAN')
  const omzet       = aktiveTrx.reduce((s, t) => s + t.total, 0)
  const offlineCount = aktiveTrx.filter(t => (t as { offline_origin?: boolean }).offline_origin).length
  const pendingJurnal = aktiveTrx.filter(
    t => (t as { offline_origin?: boolean }).offline_origin
      && !db.jurnalAkuntansi.some(j => j.refId === t.id && j.refType === 'penjualan_pos')
  ).length

  const metodeBreakdown: Record<string, { count: number; nominal: number }> = {}
  aktiveTrx.forEach(t => {
    const m = t.metode_bayar as string
    if (!metodeBreakdown[m]) metodeBreakdown[m] = { count: 0, nominal: 0 }
    metodeBreakdown[m].count++
    metodeBreakdown[m].nominal += t.total
  })

  const lastTrx = todayTrx.slice(0, 10)

  return (
    <div className="fixed inset-0 bg-black/30 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl max-h-[90vh] flex flex-col shadow-xl">
        {/* Header */}
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary-600" />
            <span className="font-bold text-gray-900 text-sm">Rekap Hari Ini</span>
          </div>
          <div className="flex items-center gap-2">
            {/* G37 — Export CSV */}
            <button onClick={exportCSV} title="Export CSV"
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-primary-600 border border-gray-200 hover:border-primary-300 px-2 py-1 rounded-lg transition-colors">
              <Download className="w-3 h-3" /> CSV
            </button>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto flex-1 p-4 space-y-4">
          {/* KPI */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-primary-50 rounded-xl p-3">
              <p className="text-xs text-primary-600 font-medium">Total Omzet</p>
              <p className="text-lg font-bold text-primary-700 mt-0.5">{formatRupiah(omzet)}</p>
            </div>
            <div className="bg-green-50 rounded-xl p-3">
              <p className="text-xs text-green-600 font-medium">Transaksi</p>
              <p className="text-lg font-bold text-green-700 mt-0.5">
                {aktiveTrx.length}
                {todayTrx.length !== aktiveTrx.length && (
                  <span className="text-xs text-gray-400 font-normal ml-1">
                    ({todayTrx.length - aktiveTrx.length} void)
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Offline summary banner */}
          {offlineCount > 0 && (
            <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs ${
              pendingJurnal > 0
                ? 'bg-orange-50 border-orange-200 text-orange-700'
                : 'bg-green-50 border-green-200 text-green-700'
            }`}>
              <WifiOff className="w-3.5 h-3.5 shrink-0" />
              <span>
                <span className="font-semibold">{offlineCount} transaksi offline</span>
                {pendingJurnal > 0
                  ? ` — ${pendingJurnal} belum disinkronkan ke jurnal`
                  : ' — semua sudah disinkronkan ✓'
                }
              </span>
            </div>
          )}

          {/* Metode breakdown */}
          {Object.keys(metodeBreakdown).length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-2">Per Metode Bayar</p>
              <div className="space-y-1.5">
                {Object.entries(metodeBreakdown).map(([m, v]) => (
                  <div key={m} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${METODE_COLOR[m] ?? 'bg-gray-100 text-gray-600'}`}>
                        {m}
                      </span>
                      <span className="text-xs text-gray-500">{v.count}×</span>
                    </div>
                    <span className="text-xs font-semibold text-gray-900">{formatRupiah(v.nominal)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Last transactions */}
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-2">10 Transaksi Terakhir</p>
            {lastTrx.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-4">Belum ada transaksi hari ini.</p>
            ) : (
              <div className="space-y-1">
                {lastTrx.map(t => {
                  const isVoid    = t.status === 'DIBATALKAN'
                  const isOffline = (t as { offline_origin?: boolean }).offline_origin
                  const hasSynced = isOffline && db.jurnalAkuntansi.some(j => j.refId === t.id && j.refType === 'penjualan_pos')
                  const kasir = db.staf?.find?.(s => s.id === t.kasir_id)
                  return (
                    <div key={t.id}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl border ${
                        isVoid ? 'border-red-100 bg-red-50 opacity-60'
                        : isOffline && !hasSynced ? 'border-orange-200 bg-orange-50'
                        : 'border-gray-100 bg-gray-50'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-semibold text-gray-900">
                            {t.nomorUrut ?? t.id.slice(-8)}
                          </span>
                          {t.nomorAntrian && (
                            <span className="text-[10px] font-bold text-primary-600 bg-primary-50 px-1.5 rounded">
                              {t.nomorAntrian}
                            </span>
                          )}
                          {isOffline && (
                            <span className={`text-[10px] font-bold px-1.5 rounded flex items-center gap-0.5 ${
                              hasSynced ? 'text-green-700 bg-green-100' : 'text-orange-700 bg-orange-100'
                            }`}>
                              <WifiOff className="w-2.5 h-2.5" />
                              {hasSynced ? 'OFFLINE ✓' : 'OFFLINE'}
                            </span>
                          )}
                          {isVoid && (
                            <span className="text-[10px] font-bold text-red-600 bg-red-100 px-1.5 rounded flex items-center gap-0.5">
                              <Ban className="w-2.5 h-2.5" /> VOID
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-gray-400">
                          {kasir?.nama ?? 'Kasir'} · {tAgo(t.created_at)} · {t.items.length} item
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 ml-2">
                        <span className={`text-xs font-bold ${isVoid ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                          {formatRupiah(t.total)}
                        </span>
                        {!isVoid && onVoidRequest && (
                          <button
                            onClick={() => onVoidRequest(t)}
                            className="text-gray-300 hover:text-red-500 transition-colors"
                            title="Void transaksi"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
