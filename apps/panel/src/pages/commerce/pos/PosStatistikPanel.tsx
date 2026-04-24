import { X, UserCircle } from 'lucide-react'
import { db, formatRupiah } from '@shared/index'

export function PosStatistikPanel({ outletId, onClose }: { outletId: string; onClose: () => void }) {
  const today = new Date().toISOString().slice(0, 10)
  const todayTrx = db.transaksiPOS.filter(t =>
    t.outlet_id === outletId && t.created_at.startsWith(today) &&
    (t as { status?: string }).status !== 'DIBATALKAN'
  )
  const omzetHari = todayTrx.reduce((s, t) => s + t.total, 0)
  const jumlahTrx = todayTrx.length

  const metodeCount: Record<string, number> = {}
  todayTrx.forEach(t => {
    metodeCount[t.metode_bayar] = (metodeCount[t.metode_bayar] || 0) + t.total
  })

  const produkCount: Record<string, { nama: string; qty: number }> = {}
  todayTrx.forEach(t => t.items.forEach(i => {
    if (!produkCount[i.produk_id]) produkCount[i.produk_id] = { nama: i.nama, qty: 0 }
    produkCount[i.produk_id].qty += i.qty
  }))
  const top3 = Object.values(produkCount).sort((a, b) => b.qty - a.qty).slice(0, 3)

  // G18 — per-kasir breakdown
  const kasirMap: Record<string, { nama: string; omzet: number; trx: number }> = {}
  todayTrx.forEach(t => {
    const kid = t.kasir_id
    if (!kasirMap[kid]) {
      const staf = (db.staf as { id: string; nama: string }[])?.find?.(s => s.id === kid)
      kasirMap[kid] = { nama: staf?.nama ?? kid, omzet: 0, trx: 0 }
    }
    kasirMap[kid].omzet += t.total
    kasirMap[kid].trx += 1
  })
  const kasirList = Object.values(kasirMap).sort((a, b) => b.omzet - a.omzet)

  return (
    <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <p className="font-bold text-gray-900">Statistik Hari Ini</p>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-primary-50 rounded-xl p-3">
            <p className="text-xs text-primary-600">Total Omzet</p>
            <p className="text-base font-bold text-primary-700">{formatRupiah(omzetHari)}</p>
          </div>
          <div className="bg-green-50 rounded-xl p-3">
            <p className="text-xs text-green-600">Transaksi</p>
            <p className="text-base font-bold text-green-700">{jumlahTrx}x</p>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-gray-500 mb-2">Metode Pembayaran</p>
          <div className="space-y-1.5">
            {Object.entries(metodeCount).map(([m, v]) => (
              <div key={m} className="flex justify-between text-xs">
                <span className="text-gray-600">{m}</span>
                <span className="font-semibold text-gray-900">{formatRupiah(v)}</span>
              </div>
            ))}
            {Object.keys(metodeCount).length === 0 && <p className="text-xs text-gray-400">Belum ada transaksi hari ini.</p>}
          </div>
        </div>

        {top3.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-2">Top 3 Produk</p>
            <div className="space-y-1.5">
              {top3.map((p, i) => (
                <div key={i} className="flex justify-between text-xs">
                  <span className="text-gray-600">{i + 1}. {p.nama}</span>
                  <span className="font-semibold text-gray-900">{p.qty} pcs</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* G18 — per-kasir stats */}
        {kasirList.length > 0 && (
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <UserCircle className="w-3.5 h-3.5 text-gray-400" />
              <p className="text-xs font-semibold text-gray-500">Per Kasir</p>
            </div>
            <div className="space-y-2">
              {kasirList.map((k, i) => (
                <div key={i} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                  <div>
                    <p className="text-xs font-semibold text-gray-800">{k.nama}</p>
                    <p className="text-[10px] text-gray-400">{k.trx} transaksi</p>
                  </div>
                  <span className="text-xs font-bold text-primary-600">{formatRupiah(k.omzet)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
