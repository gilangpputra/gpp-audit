import { useState } from 'react'
import { db } from '@shared/index'
import { useKDSStore } from '../../../store/kdsStore'
import { Send, CheckCircle, AlertCircle, Info } from 'lucide-react'

function jam(iso: string): string {
  return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

export function IntegrasiPOSPage() {
  const { kirimOrderPOSkeKDS, kirimSemuaPOSBelumDikirim } = useKDSStore()
  const [, setTick] = useState(0)
  const [bulkResult, setBulkResult] = useState<number | null>(null)
  const [lastSent, setLastSent] = useState<string | null>(null)

  const today = new Date().toISOString().slice(0, 10)
  const outletId  = 'outlet-001'
  const stasiunId = db.stasiunDapur.find(s => s.isAktif)?.id ?? 'stasiun-001'

  // Transaksi POS hari ini di outlet-001 (exclude void)
  const todayTrx = db.transaksiPOS.filter(
    t => t.outlet_id === outletId &&
         t.created_at.startsWith(today) &&
         (t as { status?: string }).status !== 'DIBATALKAN',
  )

  // Set ID order yang sudah dikirim
  const sudahDikirimIds = new Set(
    db.orderKDS.map(o => o.idOrderPOS).filter(Boolean) as string[],
  )

  function handleKirim(transaksiId: string) {
    kirimOrderPOSkeKDS(transaksiId, outletId, stasiunId)
    setLastSent(transaksiId)
    setTick(t => t + 1)
  }

  function handleKirimSemua() {
    const count = kirimSemuaPOSBelumDikirim(outletId, stasiunId)
    setBulkResult(count)
    setTick(t => t + 1)
    setTimeout(() => setBulkResult(null), 4000)
  }

  const belumDikirim = todayTrx.filter(t => !sudahDikirimIds.has(t.id))
  const outlet = db.outlet.find(o => o.id === outletId)

  return (
    <div className="space-y-5">
      <h2 className="text-lg font-bold text-gray-900">Integrasi POS</h2>

      {/* Panel Kanan — Pengaturan */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="text-sm text-blue-800 space-y-1">
          <p className="font-semibold">Outlet Terhubung: {outlet?.nama ?? outletId}</p>
          <p>Stasiun aktif: <span className="font-medium">{db.stasiunDapur.find(s => s.id === stasiunId)?.nama ?? stasiunId}</span></p>
          <p className="text-xs text-blue-600">
            Kirim transaksi POS ke antrian dapur untuk diproses oleh koki.
            Setiap transaksi hanya bisa dikirim sekali (idempoten).
          </p>
        </div>
      </div>

      {/* Bulk kirim */}
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={handleKirimSemua}
          disabled={belumDikirim.length === 0}
          className="relative flex items-center gap-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-40 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
          <Send className="w-4 h-4" />
          Kirim Semua ke Dapur
          {belumDikirim.length > 0 && (
            <span className="ml-1 bg-white text-primary-700 text-xs font-bold px-2 py-0.5 rounded-full">
              {belumDikirim.length}
            </span>
          )}
        </button>
        {bulkResult !== null && (
          <span className="text-sm text-green-600 font-medium">
            ✓ {bulkResult} order berhasil dikirim ke dapur
          </span>
        )}
        {belumDikirim.length === 0 && todayTrx.length > 0 && (
          <span className="text-sm text-gray-400">Semua transaksi sudah dikirim ke dapur</span>
        )}
      </div>

      {/* Tabel transaksi */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800 text-sm">Transaksi POS Hari Ini — {outlet?.nama}</h3>
          <span className="text-xs text-gray-400">{todayTrx.length} transaksi</span>
        </div>

        {todayTrx.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-gray-400">
            <p>Belum ada transaksi POS hari ini</p>
            <p className="text-xs mt-1">Transaksi akan muncul setelah kasir menyelesaikan order</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-xs text-gray-500">
                  <th className="px-4 py-2.5 text-left">Waktu / No. Order</th>
                  <th className="px-4 py-2.5 text-left">Kasir</th>
                  <th className="px-4 py-2.5 text-left">Items</th>
                  <th className="px-4 py-2.5 text-right">Total</th>
                  <th className="px-4 py-2.5 text-center">Status KDS</th>
                  <th className="px-4 py-2.5 text-left">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {todayTrx.map(trx => {
                  const sudah = sudahDikirimIds.has(trx.id)
                  const isJustSent = lastSent === trx.id
                  const kasir = db.staf.find(s => s.id === trx.kasir_id)
                  const totalStr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(trx.total)

                  const trxTyped = trx as { status?: string; nomorUrut?: string; nomorAntrian?: string }
                  return (
                    <tr key={trx.id} className={`hover:bg-gray-50/50 ${isJustSent ? 'bg-green-50/50' : ''}`}>
                      <td className="px-4 py-3">
                        <p className="text-xs text-gray-500">{jam(trx.created_at)}</p>
                        {trxTyped.nomorUrut && (
                          <p className="text-[10px] text-gray-400 font-mono">{trxTyped.nomorUrut}</p>
                        )}
                        {trxTyped.nomorAntrian && (
                          <span className="inline-block text-[10px] font-bold text-primary-600 bg-primary-50 px-1.5 rounded">
                            {trxTyped.nomorAntrian}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">{kasir?.nama ?? trx.kasir_id}</td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        <div className="space-y-0.5">
                          {trx.items.slice(0, 3).map((item, i) => (
                            <p key={i}>{item.qty}× {item.nama}</p>
                          ))}
                          {trx.items.length > 3 && (
                            <p className="text-gray-400">+{trx.items.length - 3} lagi</p>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-gray-900">{totalStr}</td>
                      <td className="px-4 py-3 text-center">
                        {sudah ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                            <CheckCircle className="w-3 h-3" /> Sudah di Dapur
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
                            <AlertCircle className="w-3 h-3" /> Belum Dikirim
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {!sudah ? (
                          <button onClick={() => handleKirim(trx.id)}
                            className="flex items-center gap-1 text-xs bg-primary-600 text-white px-2.5 py-1.5 rounded-lg hover:bg-primary-700">
                            <Send className="w-3 h-3" /> Kirim
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 text-xs text-gray-500 space-y-1">
        <p className="font-medium text-gray-700">Catatan:</p>
        <p>• Setiap transaksi POS hanya bisa dikirim sekali ke dapur (tidak ada duplikat).</p>
        <p>• Order yang sudah di dapur tidak bisa dikirim ulang meski diklik kembali.</p>
        <p>• Kirim Semua hanya memproses transaksi yang belum ada di antrian dapur.</p>
      </div>
    </div>
  )
}
