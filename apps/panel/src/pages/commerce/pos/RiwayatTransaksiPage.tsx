import { useState } from 'react'
import { db, formatRupiah, persistDb } from '@shared/index'
import { ChevronDown, ChevronRight, Ban, Download } from 'lucide-react'
import { PosVoidModal } from './PosVoidModal'
import type { TransaksiPOS } from '@shared/types'
import { useAuthPanel } from '../../../store/authStore'

type MetodeFilter = '' | 'TUNAI' | 'WALLET' | 'QRIS'
type StatusFilter = '' | 'SELESAI' | 'DIBATALKAN'

const METODE_BADGE: Record<string, string> = {
  TUNAI:  'bg-green-100 text-green-700',
  WALLET: 'bg-blue-100 text-blue-700',
  QRIS:   'bg-purple-100 text-purple-700',
}

function formatTgl(iso: string) {
  return new Date(iso).toLocaleString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

const kasirList = (db.staf as { id: string; nama: string }[]) ?? []

export function RiwayatTransaksiPage() {
  const { session } = useAuthPanel()
  const [filterOutlet, setFilterOutlet] = useState('')
  const [filterMetode, setFilterMetode] = useState<MetodeFilter>('')
  const [filterStatus, setFilterStatus] = useState<StatusFilter>('')
  const [filterKasir, setFilterKasir] = useState('')   // G9
  const [tglMulai, setTglMulai]       = useState('')
  const [tglAkhir, setTglAkhir]       = useState('')
  const [expandedId, setExpandedId]   = useState<string | null>(null)
  const [voidTrx, setVoidTrx]         = useState<TransaksiPOS | null>(null)  // G8
  const [voidLoading, setVoidLoading] = useState(false)
  const [, forceUpdate]               = useState(0)

  const transaksiList = db.transaksiPOS
    .filter(t => {
      if (filterOutlet && t.outlet_id !== filterOutlet) return false
      if (filterMetode && t.metode_bayar !== filterMetode) return false
      if (filterKasir && t.kasir_id !== filterKasir) return false
      if (filterStatus === 'SELESAI' && t.status === 'DIBATALKAN') return false
      if (filterStatus === 'DIBATALKAN' && t.status !== 'DIBATALKAN') return false
      const tgl = t.created_at.slice(0, 10)
      if (tglMulai && tgl < tglMulai) return false
      if (tglAkhir && tgl > tglAkhir) return false
      return true
    })
    .sort((a, b) => b.created_at.localeCompare(a.created_at))

  const activeList  = transaksiList.filter(t => t.status !== 'DIBATALKAN')
  const totalOmzet  = activeList.reduce((s, t) => s + t.total, 0)
  const voidCount   = transaksiList.length - activeList.length

  // G8 — void handler
  async function handleVoid(alasan: string) {
    if (!voidTrx) return
    setVoidLoading(true)
    await new Promise(r => setTimeout(r, 400))
    const idx = db.transaksiPOS.findIndex(t => t.id === voidTrx.id)
    if (idx !== -1) {
      const t = db.transaksiPOS[idx] as unknown as Record<string, unknown>
      t.status = 'DIBATALKAN'; t.alasanVoid = alasan
      t.voidedAt = new Date().toISOString()
      t.voidedBy = session?.user.id ?? 'admin'
    }
    if (voidTrx.metode_bayar === 'WALLET' && voidTrx.santri_id) {
      const w = db.wallet.find(wl => wl.santri_id === voidTrx.santri_id)
      if (w) w.saldo += voidTrx.total
    }
    voidTrx.items.forEach(item => {
      const p = db.produk.find(pr => pr.id === item.produk_id)
      if (p && !(item as unknown as Record<string, unknown>).isBundling) p.stok += item.qty
    })
    persistDb()
    setVoidLoading(false); setVoidTrx(null)
    forceUpdate(n => n + 1)
  }

  // G9 — CSV export
  function exportCSV() {
    const header = ['No. Transaksi', 'No. Antrian', 'Tanggal', 'Outlet', 'Kasir', 'Metode', 'Total', 'Status']
    const rows = transaksiList.map(t => [
      t.nomorUrut ?? t.id.slice(-8),
      t.nomorAntrian ?? '',
      new Date(t.created_at).toLocaleString('id-ID'),
      db.outlet.find(o => o.id === t.outlet_id)?.nama ?? t.outlet_id,
      kasirList.find(s => s.id === t.kasir_id)?.nama ?? t.kasir_id,
      t.metode_bayar,
      String(t.total),
      t.status ?? 'SELESAI',
    ])
    const csv = [header, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url; a.download = `riwayat-transaksi-${new Date().toISOString().slice(0, 10)}.csv`
    a.click(); URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      {voidTrx && (
        <PosVoidModal trx={voidTrx} kasirNama={session?.user.nama ?? 'Admin'}
          onConfirm={handleVoid} onClose={() => setVoidTrx(null)} loading={voidLoading} />
      )}

      <div>
        <h2 className="text-base font-bold text-gray-900">Riwayat Transaksi</h2>
        <p className="text-xs text-gray-500 mt-0.5">Semua transaksi POS dari semua outlet</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <select value={filterOutlet} onChange={e => setFilterOutlet(e.target.value)}
          className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs bg-white focus:outline-none">
          <option value="">Semua Outlet</option>
          {db.outlet.map(o => <option key={o.id} value={o.id}>{o.nama}</option>)}
        </select>
        <select value={filterMetode} onChange={e => setFilterMetode(e.target.value as MetodeFilter)}
          className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs bg-white focus:outline-none">
          <option value="">Semua Metode</option>
          <option value="TUNAI">Tunai</option>
          <option value="WALLET">Wallet</option>
          <option value="QRIS">QRIS</option>
        </select>
        {/* G9 — kasir filter */}
        <select value={filterKasir} onChange={e => setFilterKasir(e.target.value)}
          className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs bg-white focus:outline-none">
          <option value="">Semua Kasir</option>
          {kasirList.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as StatusFilter)}
          className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs bg-white focus:outline-none">
          <option value="">Semua Status</option>
          <option value="SELESAI">Selesai</option>
          <option value="DIBATALKAN">Void</option>
        </select>
        <div className="flex items-center gap-1.5">
          <input type="date" value={tglMulai} onChange={e => setTglMulai(e.target.value)}
            className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs focus:outline-none" />
          <span className="text-xs text-gray-400">s/d</span>
          <input type="date" value={tglAkhir} onChange={e => setTglAkhir(e.target.value)}
            className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs focus:outline-none" />
        </div>
        {/* G9 — CSV export */}
        <button onClick={exportCSV} disabled={transaksiList.length === 0}
          className="flex items-center gap-1 text-xs border border-gray-300 rounded-lg px-2.5 py-1.5 text-gray-600 hover:bg-gray-50 disabled:opacity-40 ml-auto">
          <Download className="w-3.5 h-3.5" /> Export CSV
        </button>
      </div>

      {/* Summary bar */}
      <div className="bg-primary-50 border border-primary-100 rounded-xl px-4 py-3 flex flex-wrap gap-6">
        <div>
          <p className="text-xs text-primary-600 font-medium">Transaksi Valid</p>
          <p className="text-lg font-bold text-primary-900">{activeList.length}</p>
        </div>
        <div>
          <p className="text-xs text-primary-600 font-medium">Total Omzet</p>
          <p className="text-lg font-bold text-primary-900">{formatRupiah(totalOmzet)}</p>
        </div>
        {voidCount > 0 && (
          <div>
            <p className="text-xs text-red-500 font-medium">Void</p>
            <p className="text-lg font-bold text-red-600">{voidCount}</p>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
        {transaksiList.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-10">Tidak ada transaksi ditemukan.</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {transaksiList.map(t => {
              const outletData = db.outlet.find(o => o.id === t.outlet_id)
              const kasirData  = kasirList.find(s => s.id === t.kasir_id)
              const santri     = t.santri_id ? db.masterSantri.find(s => s.id === t.santri_id) : null
              const isExpanded = expandedId === t.id
              const isVoid     = t.status === 'DIBATALKAN'
              return (
                <div key={t.id} className={isVoid ? 'opacity-60' : ''}>
                  <div className={`px-4 py-3 hover:bg-gray-50 cursor-pointer ${isVoid ? 'bg-red-50/40' : ''}`}
                    onClick={() => setExpandedId(isExpanded ? null : t.id)}>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-gray-300 shrink-0">
                          {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                        </span>
                        <div className="min-w-0">
                          {/* G12 — nomorUrut as primary ID */}
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="text-sm font-semibold text-gray-900">
                              {t.nomorUrut ?? t.id.slice(-8)}
                            </p>
                            {t.nomorAntrian && (
                              <span className="text-[10px] font-bold text-primary-600 bg-primary-50 px-1.5 rounded">
                                {t.nomorAntrian}
                              </span>
                            )}
                            {/* G8 — void badge */}
                            {isVoid && (
                              <span className="flex items-center gap-0.5 text-[10px] font-bold text-red-700 bg-red-100 px-1.5 py-0.5 rounded">
                                <Ban className="w-2.5 h-2.5" /> VOID
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500">
                            {outletData?.nama ?? '—'} · {kasirData?.nama ?? t.kasir_id} · {formatTgl(t.created_at)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${METODE_BADGE[t.metode_bayar] ?? 'bg-gray-100 text-gray-600'}`}>
                          {t.metode_bayar}
                        </span>
                        <span className={`text-sm font-bold ${isVoid ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                          {formatRupiah(t.total)}
                        </span>
                        {/* G8 — void button */}
                        {!isVoid && (
                          <button
                            onClick={e => { e.stopPropagation(); setVoidTrx(t) }}
                            className="text-gray-300 hover:text-red-500 transition-colors"
                            title="Void transaksi">
                            <Ban className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  {isExpanded && (
                    <div className="px-10 pb-3 bg-gray-50 border-t border-gray-100">
                      {t.alasanVoid && (
                        <p className="text-xs text-red-600 mt-2 mb-1">Alasan void: {t.alasanVoid}</p>
                      )}
                      <table className="w-full text-xs mt-2">
                        <thead>
                          <tr className="text-gray-500">
                            <th className="text-left py-1 font-medium">Produk</th>
                            <th className="text-center py-1 font-medium">Qty</th>
                            <th className="text-right py-1 font-medium">Harga</th>
                            <th className="text-right py-1 font-medium">Subtotal</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {t.items.map((item, i) => (
                            <tr key={i}>
                              <td className="py-1 text-gray-700">
                                {item.nama}
                                {item.isConsignment && (
                                  <span className="ml-1 text-[10px] bg-purple-100 text-purple-700 px-1 py-0.5 rounded-full">Titipan</span>
                                )}
                              </td>
                              <td className="py-1 text-center text-gray-600">{item.qty}</td>
                              <td className="py-1 text-right text-gray-600">{formatRupiah(item.harga)}</td>
                              <td className="py-1 text-right font-semibold text-gray-900">{formatRupiah(item.harga * item.qty)}</td>
                            </tr>
                          ))}
                          <tr className="border-t border-gray-200">
                            <td colSpan={3} className="py-1.5 font-bold text-gray-800">Total</td>
                            <td className="py-1.5 text-right font-bold text-primary-700">{formatRupiah(t.total)}</td>
                          </tr>
                        </tbody>
                      </table>
                      {santri && (
                        <p className="text-xs text-blue-600 mt-1.5">Santri: {santri.nama_lengkap} ({santri.nis})</p>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
