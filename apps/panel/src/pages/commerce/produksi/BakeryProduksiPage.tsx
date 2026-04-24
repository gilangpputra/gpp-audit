import { useState, useMemo } from 'react'
import { db, formatRupiah } from '@shared/index'
import type { BatchProduksi, StatusBatchProduksi } from '@shared/types'
import { useCommerceStore } from '../../../store/commerceStore'
import { ChevronDown, ChevronRight, AlertTriangle } from 'lucide-react'

type FilterBatch = 'SEMUA' | StatusBatchProduksi

const STATUS_BADGE: Record<StatusBatchProduksi, string> = {
  DRAFT: 'bg-gray-100 text-gray-600',
  PROSES: 'bg-blue-100 text-blue-700',
  SELESAI: 'bg-green-100 text-green-700',
  DIBATALKAN: 'bg-red-100 text-red-600',
}

export function BakeryProduksiPage() {
  const { createBatchProduksi, konfirmasiBatchSelesai, batalBatchProduksi } = useCommerceStore()
  const [, forceUpdate] = useState(0)
  const rerender = () => forceUpdate(n => n + 1)

  // Form state
  const [resepId, setResepId] = useState('')
  const [jumlahBatch, setJumlahBatch] = useState(1)
  const [outletTujuanId, setOutletTujuanId] = useState(db.outlet[0]?.id ?? '')
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Riwayat state
  const [filterBatch, setFilterBatch] = useState<FilterBatch>('SEMUA')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [activeBatchId, setActiveBatchId] = useState<string | null>(null)

  const resepAktif = db.resepProduksi.filter(r => r.isAktif)
  const selectedResep = db.resepProduksi.find(r => r.id === resepId)

  // Calculate kebutuhan bahan
  const kebutuhanBahan = useMemo(() => {
    if (!selectedResep || jumlahBatch <= 0) return []
    return selectedResep.komponenBahan.map(k => {
      const bahan = db.bahanBaku.find(b => b.id === k.bahanBakuId)
      const dibutuhkan = k.jumlah * jumlahBatch
      return {
        ...k,
        stokTersedia: bahan?.stok ?? 0,
        dibutuhkan,
        cukup: (bahan?.stok ?? 0) >= dibutuhkan,
        hargaBeli: bahan?.hargaBeli ?? 0,
      }
    })
  }, [resepId, jumlahBatch, db.bahanBaku.length])

  const semuaCukup = kebutuhanBahan.length > 0 && kebutuhanBahan.every(k => k.cukup)
  const hppBatch = selectedResep ? selectedResep.hppPerUnit * jumlahBatch : 0

  const activeBatch = activeBatchId ? db.batchProduksi.find(b => b.id === activeBatchId) : null

  function handleMulaiProduksi() {
    setErrorMsg('')
    if (!resepId) { setErrorMsg('Pilih resep terlebih dahulu'); return }
    if (jumlahBatch <= 0) { setErrorMsg('Jumlah batch harus minimal 1'); return }
    const id = createBatchProduksi({
      resepId, namaProduk: selectedResep?.namaProduk ?? '',
      jumlahBatch, jumlahProdukJadi: 0,
      bahanTerpakai: [], hppBatch, hppPerUnit: selectedResep?.hppPerUnit ?? 0,
      status: 'PROSES', outletTujuanId, createdBy: 'staf-001',
    })
    setActiveBatchId(id)
    setSuccessMsg(`Batch produksi dimulai — ID: ${id}`)
    rerender()
  }

  function handleKonfirmasiSelesai() {
    if (!activeBatchId) return
    setErrorMsg('')
    try {
      konfirmasiBatchSelesai(activeBatchId, 'staf-001')
      setSuccessMsg('Produksi selesai! Stok produk telah ditambah.')
      setActiveBatchId(null)
      rerender()
    } catch (e) {
      setErrorMsg((e as Error).message)
    }
  }

  function handleBatal(batchId: string) {
    batalBatchProduksi(batchId)
    if (activeBatchId === batchId) setActiveBatchId(null)
    rerender()
  }

  function handleLanjutkan(batchId: string) {
    setActiveBatchId(batchId)
    setErrorMsg(''); setSuccessMsg('')
  }

  const filteredBatch = db.batchProduksi.filter(b =>
    filterBatch === 'SEMUA' ? true : b.status === filterBatch
  ).slice().reverse()

  return (
    <div className="flex gap-4 h-full">
      {/* Panel Kiri — Form Produksi */}
      <div className="w-[45%] flex flex-col gap-4">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Produksi Bakery</h2>
          <p className="text-xs text-gray-500 mt-0.5">Buat batch produksi berdasarkan resep</p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700 whitespace-pre-line">
            <AlertTriangle className="w-4 h-4 inline mr-1" />{errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-700">{successMsg}</div>
        )}

        <div className="space-y-3 bg-white border border-gray-200 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-gray-700">Batch Baru</h3>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Resep</label>
            <select value={resepId} onChange={e => { setResepId(e.target.value); setErrorMsg(''); setSuccessMsg('') }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
              <option value="">-- Pilih Resep --</option>
              {resepAktif.map(r => <option key={r.id} value={r.id}>{r.namaProduk}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Jumlah Batch</label>
            <input type="number" min="1" value={jumlahBatch}
              onChange={e => setJumlahBatch(Math.max(1, Number(e.target.value)))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Outlet Tujuan</label>
            <select value={outletTujuanId} onChange={e => setOutletTujuanId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
              {db.outlet.map(o => <option key={o.id} value={o.id}>{o.nama}</option>)}
            </select>
          </div>
        </div>

        {selectedResep && kebutuhanBahan.length > 0 && (
          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <div className="bg-gray-50 px-3 py-2 border-b border-gray-200 text-xs font-semibold text-gray-600">
              Kebutuhan Bahan
            </div>
            <table className="w-full text-xs">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-3 py-2 text-gray-500">Bahan</th>
                  <th className="text-right px-3 py-2 text-gray-500">Dibutuhkan</th>
                  <th className="text-right px-3 py-2 text-gray-500">Tersedia</th>
                  <th className="text-center px-3 py-2 text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody>
                {kebutuhanBahan.map((k, i) => (
                  <tr key={i} className={`border-t border-gray-100 ${!k.cukup ? 'bg-red-50' : ''}`}>
                    <td className="px-3 py-2 font-medium">{k.namaBahan}</td>
                    <td className="px-3 py-2 text-right">{k.dibutuhkan} {k.satuan}</td>
                    <td className="px-3 py-2 text-right">{k.stokTersedia} {k.satuan}</td>
                    <td className="px-3 py-2 text-center">
                      {k.cukup
                        ? <span className="text-green-600 font-bold">✓ Cukup</span>
                        : <span className="text-red-600 font-bold">✗ Kurang {(k.dibutuhkan - k.stokTersedia).toFixed(2)}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="bg-gray-50 px-3 py-2 border-t border-gray-200 flex justify-between text-xs font-semibold">
              <span>Estimasi HPP Batch</span>
              <span className="text-primary">{formatRupiah(hppBatch)}</span>
            </div>
            <div className="bg-gray-50 px-3 py-1 border-t border-gray-200 flex justify-between text-xs text-gray-500">
              <span>HPP per Unit</span>
              <span>{formatRupiah(selectedResep.hppPerUnit)}</span>
            </div>
          </div>
        )}

        {/* Tombol Aksi */}
        {!activeBatch ? (
          <button onClick={handleMulaiProduksi} disabled={!resepId || jumlahBatch <= 0 || !semuaCukup}
            className="w-full py-2.5 bg-primary text-white rounded-xl font-semibold text-sm hover:bg-primary/90 disabled:opacity-50"
            title={!semuaCukup ? 'Stok bahan baku tidak mencukupi' : undefined}>
            Mulai Produksi
          </button>
        ) : (
          <div className="space-y-2">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-700">
              Batch <strong>{activeBatch.id}</strong> sedang dalam proses ({activeBatch.namaProduk} × {activeBatch.jumlahBatch})
            </div>
            <button onClick={handleKonfirmasiSelesai}
              className="w-full py-2.5 bg-green-600 text-white rounded-xl font-semibold text-sm hover:bg-green-700">
              Konfirmasi Selesai
            </button>
            <button onClick={() => handleBatal(activeBatch.id)}
              className="w-full py-2 border border-red-300 text-red-600 rounded-xl text-sm hover:bg-red-50">
              Batalkan Batch
            </button>
          </div>
        )}
      </div>

      {/* Panel Kanan — Riwayat Batch */}
      <div className="flex-1 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-700">Riwayat Batch</h3>
          <div className="flex gap-1.5">
            {(['SEMUA', 'DRAFT', 'PROSES', 'SELESAI', 'DIBATALKAN'] as FilterBatch[]).map(f => (
              <button key={f} onClick={() => setFilterBatch(f)}
                className={`px-2.5 py-0.5 rounded-full text-xs font-medium border transition-colors ${
                  filterBatch === f ? 'bg-primary text-white border-primary' : 'text-gray-600 border-gray-200 hover:border-gray-400'
                }`}>{f}</button>
            ))}
          </div>
        </div>

        <div className="overflow-auto flex-1">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="w-8"></th>
                <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Tgl</th>
                <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Produk</th>
                <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">Batch</th>
                <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">Jadi</th>
                <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">HPP/unit</th>
                <th className="text-center px-3 py-2 text-xs font-semibold text-gray-500">Status</th>
                <th className="px-3 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {filteredBatch.map(batch => (
                <>
                  <tr key={batch.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-2 py-2 text-center">
                      <button onClick={() => setExpandedId(expandedId === batch.id ? null : batch.id)}>
                        {expandedId === batch.id
                          ? <ChevronDown className="w-4 h-4 text-gray-400" />
                          : <ChevronRight className="w-4 h-4 text-gray-400" />}
                      </button>
                    </td>
                    <td className="px-3 py-2 text-xs text-gray-500">{batch.createdAt.slice(0, 10)}</td>
                    <td className="px-3 py-2 font-medium text-gray-900">{batch.namaProduk}</td>
                    <td className="px-3 py-2 text-right text-gray-700">{batch.jumlahBatch}</td>
                    <td className="px-3 py-2 text-right text-gray-700">{batch.jumlahProdukJadi}</td>
                    <td className="px-3 py-2 text-right text-gray-600 text-xs">{formatRupiah(batch.hppPerUnit)}</td>
                    <td className="px-3 py-2 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[batch.status]}`}>
                        {batch.status}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right">
                      {batch.status === 'DRAFT' && (
                        <div className="flex gap-1 justify-end">
                          <button onClick={() => handleLanjutkan(batch.id)}
                            className="text-xs px-2 py-0.5 bg-primary text-white rounded hover:bg-primary/90">Lanjutkan</button>
                          <button onClick={() => handleBatal(batch.id)}
                            className="text-xs px-2 py-0.5 border border-red-300 text-red-600 rounded hover:bg-red-50">Batal</button>
                        </div>
                      )}
                      {batch.status === 'PROSES' && (
                        <button onClick={() => handleBatal(batch.id)}
                          className="text-xs px-2 py-0.5 border border-red-300 text-red-600 rounded hover:bg-red-50">Batal</button>
                      )}
                    </td>
                  </tr>
                  {expandedId === batch.id && batch.bahanTerpakai.length > 0 && (
                    <tr key={`${batch.id}-detail`} className="bg-gray-50">
                      <td colSpan={8} className="px-6 py-3">
                        <p className="text-xs font-semibold text-gray-600 mb-1">Bahan Terpakai:</p>
                        <div className="flex flex-wrap gap-2">
                          {batch.bahanTerpakai.map((b, i) => (
                            <span key={i} className="text-xs bg-white border border-gray-200 rounded-lg px-2 py-1">
                              {b.namaBahan}: {b.jumlah} {b.satuan}
                            </span>
                          ))}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Total HPP: {formatRupiah(batch.hppBatch)}</p>
                      </td>
                    </tr>
                  )}
                </>
              ))}
              {filteredBatch.length === 0 && (
                <tr><td colSpan={8} className="px-3 py-8 text-center text-sm text-gray-400">Belum ada riwayat batch</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
