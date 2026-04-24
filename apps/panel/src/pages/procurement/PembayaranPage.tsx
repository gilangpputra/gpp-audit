import { useState, useMemo } from 'react'
import { db, generateId, persistDb, formatRupiah, formatTanggal } from '@shared/index'
import type { MetodePembayaranSupplier, PembayaranSupplier, PembayaranSupplierDetail } from '@shared/types'

function generateNoPembayaran(): string {
  const now = new Date()
  const yy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const seq = db.pembayaranSupplier.length + 1
  return `PAY/${yy}/${mm}/${String(seq).padStart(3, '0')}`
}

export function PembayaranPage() {
  const [, forceUpdate] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [supplierId, setSupplierId] = useState('')
  const [metode, setMetode] = useState<MetodePembayaranSupplier>('TRANSFER')
  const [noReferensi, setNoReferensi] = useState('')
  const [keterangan, setKeterangan] = useState('')
  const [selectedHutang, setSelectedHutang] = useState<Record<string, number>>({})
  const [toast, setToast] = useState('')

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const hutangSupplier = useMemo(() => {
    if (!supplierId) return []
    return db.hutangDagang.filter(h => h.supplierId === supplierId && h.status !== 'LUNAS')
  }, [supplierId])

  const totalPembayaran = Object.values(selectedHutang).reduce((s, v) => s + v, 0)

  function toggleHutang(hutangId: string, sisa: number) {
    setSelectedHutang(prev => {
      if (prev[hutangId] !== undefined) {
        const next = { ...prev }
        delete next[hutangId]
        return next
      }
      return { ...prev, [hutangId]: sisa }
    })
  }

  function handleBayar() {
    if (!supplierId || totalPembayaran <= 0) { alert('Pilih supplier dan hutang yang akan dibayar'); return }

    const now = new Date().toISOString()
    const pay: PembayaranSupplier = {
      id: generateId('pay'), noPembayaran: generateNoPembayaran(),
      tanggal: now.slice(0, 10), supplierId, total: totalPembayaran,
      metode, noReferensi: noReferensi || undefined, keterangan: keterangan || undefined,
      status: 'SELESAI', createdAt: now, createdBy: 'Bendahara',
    }
    db.pembayaranSupplier.push(pay)

    // Update hutang
    Object.entries(selectedHutang).forEach(([hutangId, jumlah]) => {
      const detail: PembayaranSupplierDetail = {
        id: generateId('payd'), pembayaranId: pay.id, hutangId, jumlah,
      }
      db.pembayaranSupplierDetail.push(detail)

      const hutang = db.hutangDagang.find(h => h.id === hutangId)
      if (hutang) {
        hutang.sisa = Math.max(0, hutang.sisa - jumlah)
        hutang.status = hutang.sisa <= 0 ? 'LUNAS' : 'DIBAYAR_SEBAGIAN'
      }
    })

    persistDb()
    showToast(`Pembayaran ${formatRupiah(totalPembayaran)} berhasil dicatat`)
    setShowForm(false)
    setSupplierId('')
    setSelectedHutang({})
    setNoReferensi('')
    setKeterangan('')
    forceUpdate(n => n + 1)
  }

  const history = useMemo(() =>
    [...db.pembayaranSupplier]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map(p => {
        const sup = db.supplier.find(s => s.id === p.supplierId)
        const details = db.pembayaranSupplierDetail.filter(d => d.pembayaranId === p.id)
        return { ...p, supplierNama: sup?.nama ?? '—', detailCount: details.length }
      })
  , [])

  const supplierDenganHutang = db.supplier.filter(s =>
    s.status === 'AKTIF' &&
    db.hutangDagang.some(h => h.supplierId === s.id && h.status !== 'LUNAS')
  )

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg text-sm">{toast}</div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Pembayaran Supplier</h1>
          <p className="text-sm text-gray-500">Alokasikan pembayaran ke hutang dagang</p>
        </div>
        <button onClick={() => { setShowForm(true); setSupplierId(''); setSelectedHutang({}) }}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 transition-colors">
          + Catat Pembayaran
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-gray-900">Catat Pembayaran Baru</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Supplier <span className="text-red-500">*</span></label>
              <select value={supplierId} onChange={e => { setSupplierId(e.target.value); setSelectedHutang({}) }}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                <option value="">— Pilih Supplier —</option>
                {supplierDenganHutang.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Metode</label>
              <select value={metode} onChange={e => setMetode(e.target.value as MetodePembayaranSupplier)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                <option value="TRANSFER">Transfer</option>
                <option value="TUNAI">Tunai</option>
                <option value="CEK">Cek</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">No Referensi</label>
              <input value={noReferensi} onChange={e => setNoReferensi(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" placeholder="No. transfer / cek..." />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Keterangan</label>
              <input value={keterangan} onChange={e => setKeterangan(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>

          {/* Hutang list */}
          {supplierId && (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-2">
                Pilih Hutang yang Dibayar
              </label>
              {hutangSupplier.length === 0 ? (
                <p className="text-sm text-gray-400">Tidak ada hutang outstanding</p>
              ) : (
                <div className="space-y-2">
                  {hutangSupplier.map(h => {
                    const isSelected = selectedHutang[h.id] !== undefined
                    return (
                      <div key={h.id} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer ${
                        isSelected ? 'border-primary-300 bg-primary-50/50' : 'border-gray-100 hover:border-gray-200'
                      }`} onClick={() => toggleHutang(h.id, h.sisa)}>
                        <input type="checkbox" checked={isSelected} onChange={() => {}} className="w-4 h-4" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">{h.noHutang}</p>
                          <p className="text-xs text-gray-500">Jatuh tempo: {formatTanggal(h.jatuhTempo)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-red-600">{formatRupiah(h.sisa)}</p>
                          {isSelected && (
                            <p className="text-xs text-green-600">Akan dibayar</p>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
              {totalPembayaran > 0 && (
                <div className="flex justify-end pt-3 border-t border-gray-100 mt-3">
                  <span className="text-sm font-semibold text-gray-900">
                    Total Pembayaran: {formatRupiah(totalPembayaran)}
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button onClick={() => setShowForm(false)}
              className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
              Batal
            </button>
            <button
              onClick={handleBayar}
              disabled={totalPembayaran === 0}
              className="flex-1 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 disabled:opacity-50">
              Bayar {totalPembayaran > 0 ? formatRupiah(totalPembayaran) : ''}
            </button>
          </div>
        </div>
      )}

      {/* History */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Riwayat Pembayaran</h2>
        </div>
        {history.length === 0 ? (
          <div className="px-4 py-8 text-center text-gray-400 text-sm">Belum ada riwayat pembayaran</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
              <tr>
                <th className="px-4 py-3 text-left">No Pembayaran</th>
                <th className="px-4 py-3 text-left">Supplier</th>
                <th className="px-4 py-3 text-left">Metode</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {history.map(p => (
                <tr key={p.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{p.noPembayaran}</p>
                    <p className="text-xs text-gray-400">{formatTanggal(p.tanggal)}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600 text-xs">{p.supplierNama}</td>
                  <td className="px-4 py-3 text-gray-600 text-xs">{p.metode}</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">{formatRupiah(p.total)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      p.status === 'SELESAI' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>{p.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
