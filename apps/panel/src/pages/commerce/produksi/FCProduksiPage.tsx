import { useState } from 'react'
import { db, formatRupiah } from '@shared/index'
import type { OrderMTO, StatusOrderMTO } from '@shared/types'
import { useCommerceStore } from '../../../store/commerceStore'
import { AlertTriangle } from 'lucide-react'

type FilterMTO = 'SEMUA' | StatusOrderMTO

const STATUS_BADGE: Record<StatusOrderMTO, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  PROSES: 'bg-blue-100 text-blue-700',
  SELESAI: 'bg-green-100 text-green-700',
  DIBATALKAN: 'bg-red-100 text-red-600',
}

const STATUS_LABEL: Record<StatusOrderMTO, string> = {
  PENDING: 'Pending',
  PROSES: 'Proses',
  SELESAI: 'Selesai',
  DIBATALKAN: 'Dibatalkan',
}

export function FCProduksiPage() {
  const { createOrderMTO, updateStatusOrderMTO, selesaikanOrderMTO } = useCommerceStore()
  const [, forceUpdate] = useState(0)
  const rerender = () => forceUpdate(n => n + 1)

  // Form state
  const [resepId, setResepId] = useState('')
  const [jumlah, setJumlah] = useState(1)
  const [catatan, setCatatan] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Filter
  const [filterStatus, setFilterStatus] = useState<FilterMTO>('SEMUA')

  const resepAktif = db.resepProduksi.filter(r => r.isAktif)
  const selectedResep = db.resepProduksi.find(r => r.id === resepId)

  function handleBuatOrder() {
    setErrorMsg(''); setSuccessMsg('')
    if (!resepId) { setErrorMsg('Pilih resep terlebih dahulu'); return }
    if (jumlah <= 0) { setErrorMsg('Jumlah harus minimal 1'); return }
    createOrderMTO({
      resepId, namaProduk: selectedResep?.namaProduk ?? '',
      jumlah, catatan: catatan || undefined,
      status: 'PENDING', hppOrder: 0, bahanTerpakai: [],
      createdBy: 'staf-001',
    })
    setSuccessMsg(`Order ${selectedResep?.namaProduk} × ${jumlah} berhasil dibuat`)
    setResepId(''); setJumlah(1); setCatatan('')
    rerender()
  }

  function handleProses(orderId: string) {
    updateStatusOrderMTO(orderId, 'PROSES')
    rerender()
  }

  function handleSelesai(orderId: string) {
    setErrorMsg('')
    try {
      selesaikanOrderMTO(orderId, 'staf-001')
      setSuccessMsg('Order selesai — stok bahan telah dikurangi')
      rerender()
    } catch (e) {
      setErrorMsg((e as Error).message)
    }
  }

  function handleBatal(orderId: string) {
    updateStatusOrderMTO(orderId, 'DIBATALKAN')
    rerender()
  }

  const filteredOrders = db.orderMTO.filter(o =>
    filterStatus === 'SEMUA' ? true : o.status === filterStatus
  ).slice().reverse()

  return (
    <div className="flex gap-4 h-full">
      {/* Panel Kiri — Form Order Baru */}
      <div className="w-[38%] flex flex-col gap-4">
        <div>
          <h2 className="text-base font-semibold text-gray-900">FC Produksi</h2>
          <p className="text-xs text-gray-500 mt-0.5">Made-to-Order — produksi per pesanan langsung</p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700 whitespace-pre-line">
            <AlertTriangle className="w-4 h-4 inline mr-1" />{errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-700">{successMsg}</div>
        )}

        <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-semibold text-gray-700">Order Baru</h3>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Resep</label>
            <select value={resepId} onChange={e => setResepId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
              <option value="">-- Pilih Resep --</option>
              {resepAktif.map(r => <option key={r.id} value={r.id}>{r.namaProduk}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Jumlah</label>
            <input type="number" min="1" value={jumlah}
              onChange={e => setJumlah(Math.max(1, Number(e.target.value)))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Catatan (opsional)</label>
            <input value={catatan} onChange={e => setCatatan(e.target.value)}
              placeholder="Mis: Level pedas 2, tambah saus"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>

          {selectedResep && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs">
              <p className="font-semibold text-amber-800 mb-1">Info Resep</p>
              <p className="text-amber-700">HPP/unit: {formatRupiah(selectedResep.hppPerUnit)}</p>
              <p className="text-amber-700">Estimasi HPP order: {formatRupiah(selectedResep.hppPerUnit * jumlah)}</p>
              <p className="text-amber-600 mt-1 text-xs italic">
                Stok bahan dikurangi saat order diselesaikan, bukan saat dibuat.
              </p>
            </div>
          )}

          <button onClick={handleBuatOrder} disabled={!resepId || jumlah <= 0}
            className="w-full py-2.5 bg-primary text-white rounded-xl font-semibold text-sm hover:bg-primary/90 disabled:opacity-50">
            Buat Order
          </button>
        </div>

        {/* Stok Bahan Quick View */}
        {selectedResep && (
          <div className="bg-white border border-gray-200 rounded-xl p-3">
            <p className="text-xs font-semibold text-gray-600 mb-2">Stok Bahan Saat Ini</p>
            {selectedResep.komponenBahan.map((k, i) => {
              const bahan = db.bahanBaku.find(b => b.id === k.bahanBakuId)
              const dibutuhkan = k.jumlah * jumlah
              const cukup = (bahan?.stok ?? 0) >= dibutuhkan
              return (
                <div key={i} className={`flex justify-between text-xs py-1 border-b border-gray-100 ${!cukup ? 'text-red-600' : 'text-gray-700'}`}>
                  <span>{k.namaBahan}</span>
                  <span className="font-medium">{bahan?.stok ?? 0} {k.satuan} {!cukup && `(butuh ${dibutuhkan})`}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Panel Kanan — Antrian Order */}
      <div className="flex-1 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-700">Antrian Order</h3>
          <div className="flex gap-1.5 flex-wrap">
            {(['SEMUA', 'PENDING', 'PROSES', 'SELESAI', 'DIBATALKAN'] as FilterMTO[]).map(f => (
              <button key={f} onClick={() => setFilterStatus(f)}
                className={`px-2.5 py-0.5 rounded-full text-xs font-medium border transition-colors ${
                  filterStatus === f ? 'bg-primary text-white border-primary' : 'text-gray-600 border-gray-200 hover:border-gray-400'
                }`}>{f}</button>
            ))}
          </div>
        </div>

        <div className="overflow-auto flex-1">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Waktu</th>
                <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Produk</th>
                <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">Jml</th>
                <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Catatan</th>
                <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">HPP</th>
                <th className="text-center px-3 py-2 text-xs font-semibold text-gray-500">Status</th>
                <th className="px-3 py-2 text-xs font-semibold text-gray-500">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order: OrderMTO) => (
                <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-3 py-2 text-xs text-gray-500">
                    {order.createdAt.slice(11, 16)}<br />
                    <span className="text-gray-400">{order.createdAt.slice(0, 10)}</span>
                  </td>
                  <td className="px-3 py-2 font-medium text-gray-900">{order.namaProduk}</td>
                  <td className="px-3 py-2 text-right font-semibold">{order.jumlah}</td>
                  <td className="px-3 py-2 text-gray-500 text-xs max-w-[100px] truncate">{order.catatan ?? '-'}</td>
                  <td className="px-3 py-2 text-right text-xs text-gray-500">
                    {order.hppOrder > 0 ? formatRupiah(order.hppOrder) : '-'}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[order.status]}`}>
                      {STATUS_LABEL[order.status]}
                    </span>
                    {/* G32 — tampilkan estimasi selesai saat status PROSES */}
                    {order.status === 'PROSES' && order.estimasiSelesai && (
                      <p className="text-[10px] text-blue-500 mt-0.5 whitespace-nowrap">
                        Est. selesai: {order.estimasiSelesai.slice(11, 16)}
                      </p>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex gap-1">
                      {order.status === 'PENDING' && (
                        <>
                          <button onClick={() => handleProses(order.id)}
                            className="text-xs px-2 py-0.5 bg-blue-600 text-white rounded hover:bg-blue-700">Proses</button>
                          <button onClick={() => handleBatal(order.id)}
                            className="text-xs px-2 py-0.5 border border-red-300 text-red-600 rounded hover:bg-red-50">Batal</button>
                        </>
                      )}
                      {order.status === 'PROSES' && (
                        <>
                          <button onClick={() => handleSelesai(order.id)}
                            className="text-xs px-2 py-0.5 bg-green-600 text-white rounded hover:bg-green-700">Selesai</button>
                          <button onClick={() => handleBatal(order.id)}
                            className="text-xs px-2 py-0.5 border border-red-300 text-red-600 rounded hover:bg-red-50">Batal</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr><td colSpan={7} className="px-3 py-8 text-center text-sm text-gray-400">Belum ada order</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
