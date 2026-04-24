import { useState } from 'react'
import { X, UtensilsCrossed, Package, Truck, Ban, Clock } from 'lucide-react'
import { db, formatRupiah } from '@shared/index'

type TabId = 'SEMUA' | 'MAKAN_DI_TEMPAT' | 'BUNGKUS' | 'DIANTAR'

interface Props {
  outletId: string
  onClose: () => void
}

const TABS: { id: TabId; label: string; icon?: React.ElementType }[] = [
  { id: 'SEMUA',         label: 'Semua' },
  { id: 'MAKAN_DI_TEMPAT', label: 'Di Tempat', icon: UtensilsCrossed },
  { id: 'BUNGKUS',       label: 'Bungkus',   icon: Package },
  { id: 'DIANTAR',       label: 'Diantar',   icon: Truck },
]

const TIPE_BADGE: Record<string, { label: string; cls: string }> = {
  MAKAN_DI_TEMPAT: { label: 'Di Tempat', cls: 'bg-orange-100 text-orange-700' },
  BUNGKUS:         { label: 'Bungkus',   cls: 'bg-amber-100 text-amber-700'  },
  DIANTAR:         { label: 'Diantar',   cls: 'bg-blue-100 text-blue-700'    },
}

function tAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (diff < 1) return 'baru'
  if (diff < 60) return `${diff} mnt`
  return `${Math.floor(diff / 60)} jam`
}

export function PosOrderlinePanel({ outletId, onClose }: Props) {
  const [tab, setTab] = useState<TabId>('SEMUA')

  const today = new Date().toISOString().slice(0, 10)

  const allTrx = db.transaksiPOS
    .filter(t => t.outlet_id === outletId && t.created_at.startsWith(today))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))

  const filtered = allTrx.filter(t =>
    tab === 'SEMUA' || t.tipePesanan === tab || (!t.tipePesanan && tab === 'MAKAN_DI_TEMPAT')
  )

  const counts: Record<TabId, number> = {
    SEMUA:           allTrx.length,
    MAKAN_DI_TEMPAT: allTrx.filter(t => !t.tipePesanan || t.tipePesanan === 'MAKAN_DI_TEMPAT').length,
    BUNGKUS:         allTrx.filter(t => t.tipePesanan === 'BUNGKUS').length,
    DIANTAR:         allTrx.filter(t => t.tipePesanan === 'DIANTAR').length,
  }

  const aktif  = allTrx.filter(t => t.status !== 'DIBATALKAN').length
  const omzet  = allTrx.filter(t => t.status !== 'DIBATALKAN').reduce((s, t) => s + t.total, 0)

  return (
    <div className="fixed inset-0 bg-black/30 z-50 flex items-stretch sm:items-center justify-end sm:justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg h-full sm:h-auto sm:max-h-[90vh] sm:rounded-2xl flex flex-col shadow-xl">
        {/* Header */}
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
          <div>
            <p className="font-bold text-gray-900 text-sm">Orderline Hari Ini</p>
            <p className="text-xs text-gray-400">
              {aktif} transaksi · {formatRupiah(omzet)}
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 shrink-0 overflow-x-auto">
          {TABS.map(t => {
            const Icon = t.icon
            const cnt  = counts[t.id]
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border-b-2 whitespace-nowrap transition-colors ${
                  tab === t.id
                    ? 'border-primary-500 text-primary-700'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                {t.label}
                {cnt > 0 && (
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    tab === t.id ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {cnt}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {filtered.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-10">Belum ada transaksi.</p>
          ) : (
            filtered.map(t => {
              const isVoid = t.status === 'DIBATALKAN'
              const tipe   = TIPE_BADGE[t.tipePesanan ?? 'MAKAN_DI_TEMPAT']
              const kasir  = (db.staf as { id: string; nama: string }[])?.find?.(s => s.id === t.kasir_id)

              return (
                <div key={t.id}
                  className={`border rounded-xl p-3 transition-all ${
                    isVoid ? 'border-red-100 bg-red-50/50 opacity-60' : 'border-gray-100 bg-white hover:border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {t.nomorAntrian && (
                        <span className="text-sm font-black text-primary-600 shrink-0 w-10 text-center bg-primary-50 rounded-lg py-1">
                          {t.nomorAntrian}
                        </span>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-semibold text-gray-900">
                            {t.nomorUrut ?? t.id.slice(-8)}
                          </span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${tipe.cls}`}>
                            {tipe.label}
                          </span>
                          {isVoid && (
                            <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full font-bold flex items-center gap-0.5">
                              <Ban className="w-2.5 h-2.5" /> VOID
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-gray-400 mt-0.5">
                          {kasir?.nama ?? 'Kasir'} · {t.metode_bayar}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`text-sm font-bold ${isVoid ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                        {formatRupiah(t.total)}
                      </p>
                      <div className="flex items-center gap-0.5 justify-end text-[10px] text-gray-400 mt-0.5">
                        <Clock className="w-2.5 h-2.5" />
                        {tAgo(t.created_at)}
                      </div>
                    </div>
                  </div>

                  {/* Items preview */}
                  <div className="mt-2 space-y-0.5">
                    {t.items.slice(0, 3).map((item, i) => (
                      <p key={i} className="text-[11px] text-gray-500">
                        {item.qty}× {item.nama}
                        {item.isConsignment && (
                          <span className="ml-1 text-[9px] bg-purple-100 text-purple-600 px-1 rounded">Titipan</span>
                        )}
                      </p>
                    ))}
                    {t.items.length > 3 && (
                      <p className="text-[11px] text-gray-400">+{t.items.length - 3} item lainnya</p>
                    )}
                  </div>

                  {t.catatanPengiriman && (
                    <p className="mt-1.5 text-[10px] text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">
                      📍 {t.catatanPengiriman}
                    </p>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
