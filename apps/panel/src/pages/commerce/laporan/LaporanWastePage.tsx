import { useState } from 'react'
import { db, formatRupiah } from '@shared/index'
import { AlertTriangle, CheckCircle, Clock, XCircle } from 'lucide-react'

const TIPE_LABEL: Record<string, string> = {
  PRODUK_GAGAL:      'Produk Gagal',
  BAHAN_KADALUARSA:  'Bahan Kadaluarsa',
  SISA_PRODUKSI:     'Sisa Produksi',
  LAINNYA:           'Lainnya',
}

const STATUS_BADGE: Record<string, string> = {
  PENDING_APPROVAL: 'bg-yellow-100 text-yellow-700',
  APPROVED:         'bg-green-100 text-green-700',
  REJECTED:         'bg-red-100 text-red-700',
}

function weekLabel(iso: string) {
  const d = new Date(iso)
  d.setDate(d.getDate() - d.getDay())
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })
}

function sameWeek(isoA: string, isoB: string) {
  const a = new Date(isoA); a.setDate(a.getDate() - a.getDay())
  const b = new Date(isoB); b.setDate(b.getDate() - b.getDay())
  return a.toISOString().slice(0, 10) === b.toISOString().slice(0, 10)
}

export function LaporanWastePage() {
  const [filterBulan,  setFilterBulan]  = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterTipe,   setFilterTipe]   = useState('')

  const allWaste = db.wasteLogProduksi

  const filtered = allWaste.filter(w => {
    if (filterBulan  && !w.createdAt.startsWith(filterBulan))  return false
    if (filterStatus && w.status !== filterStatus)             return false
    if (filterTipe   && w.tipe   !== filterTipe)               return false
    return true
  })

  const totalNilai  = filtered.reduce((s, w) => s + w.nilaiKerugian, 0)
  const pendingCount = allWaste.filter(w => w.status === 'PENDING_APPROVAL').length
  const approvedNilai = allWaste.filter(w => w.status === 'APPROVED').reduce((s, w) => s + w.nilaiKerugian, 0)

  // Trend 4 minggu terakhir (semua waste, bukan filtered)
  const now = new Date()
  const weeks = Array.from({ length: 4 }, (_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() - (3 - i) * 7)
    return d.toISOString()
  })
  const wastePerWeek = weeks.map(ws => {
    const nilai = allWaste
      .filter(w => sameWeek(w.createdAt, ws))
      .reduce((s, w) => s + w.nilaiKerugian, 0)
    return { label: weekLabel(ws), nilai }
  })
  const maxNilai = Math.max(...wastePerWeek.map(w => w.nilai), 1)

  const bulanOptions = [...new Set(allWaste.map(w => w.createdAt.slice(0, 7)))].sort().reverse()

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-bold text-gray-900">Laporan Waste</h2>
        <p className="text-xs text-gray-500 mt-0.5">Konsolidasi kerugian produksi — identifikasi pola waste</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-red-50 rounded-xl px-4 py-3">
          <p className="text-xs text-red-600 font-medium">Total Kerugian (filter)</p>
          <p className="text-lg font-bold text-red-900">{formatRupiah(totalNilai)}</p>
        </div>
        <div className="bg-orange-50 rounded-xl px-4 py-3">
          <p className="text-xs text-orange-600 font-medium">Total Items (filter)</p>
          <p className="text-2xl font-bold text-orange-900">{filtered.length}</p>
        </div>
        <div className="bg-yellow-50 rounded-xl px-4 py-3 flex items-center gap-3">
          <Clock className="w-5 h-5 text-yellow-500 shrink-0" />
          <div>
            <p className="text-xs text-yellow-700 font-medium">Pending Review</p>
            <p className="text-2xl font-bold text-yellow-900">{pendingCount}</p>
          </div>
        </div>
        <div className="bg-green-50 rounded-xl px-4 py-3">
          <p className="text-xs text-green-600 font-medium">Approved (total)</p>
          <p className="text-lg font-bold text-green-900">{formatRupiah(approvedNilai)}</p>
        </div>
      </div>

      {/* Trend chart */}
      <div className="bg-white border border-gray-100 rounded-xl p-4">
        <h3 className="font-semibold text-gray-800 text-sm mb-4">Trend Waste 4 Minggu Terakhir</h3>
        <div className="flex items-end gap-4 h-28">
          {wastePerWeek.map((w, i) => {
            const h = Math.round((w.nilai / maxNilai) * 80)
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-[10px] font-bold text-gray-600">{w.nilai > 0 ? formatRupiah(w.nilai) : ''}</span>
                <div className="w-full flex flex-col justify-end" style={{ height: '80px' }}>
                  <div className="w-full bg-red-300 rounded-t-md" style={{ height: w.nilai > 0 ? `${Math.max(h, 6)}px` : '2px' }} />
                </div>
                <span className="text-[10px] text-gray-500 text-center">{w.label}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <select value={filterBulan} onChange={e => setFilterBulan(e.target.value)}
          className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs bg-white focus:outline-none">
          <option value="">Semua Bulan</option>
          {bulanOptions.map(b => <option key={b} value={b}>{b}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs bg-white focus:outline-none">
          <option value="">Semua Status</option>
          <option value="PENDING_APPROVAL">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
        <select value={filterTipe} onChange={e => setFilterTipe(e.target.value)}
          className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs bg-white focus:outline-none">
          <option value="">Semua Tipe</option>
          {Object.entries(TIPE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <AlertTriangle className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-400">Tidak ada data waste ditemukan</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500">
                <th className="px-4 py-2.5 text-left font-medium">Tanggal</th>
                <th className="px-4 py-2.5 text-left font-medium">Item</th>
                <th className="px-4 py-2.5 text-center font-medium">Qty</th>
                <th className="px-4 py-2.5 text-right font-medium">Nilai</th>
                <th className="px-4 py-2.5 text-center font-medium">Tipe</th>
                <th className="px-4 py-2.5 text-center font-medium">Status</th>
                <th className="px-4 py-2.5 text-left font-medium">Disetujui</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(w => (
                <tr key={w.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 text-xs text-gray-500">{new Date(w.createdAt).toLocaleDateString('id-ID')}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{w.namaItem}</p>
                    <p className="text-xs text-gray-400">{w.alasan}</p>
                  </td>
                  <td className="px-4 py-3 text-center text-gray-700">{w.jumlah} {w.satuan}</td>
                  <td className="px-4 py-3 text-right font-semibold text-red-600">{formatRupiah(w.nilaiKerugian)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{TIPE_LABEL[w.tipe] ?? w.tipe}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_BADGE[w.status]}`}>
                      {w.status === 'PENDING_APPROVAL' ? 'Pending' : w.status === 'APPROVED' ? 'Approved' : 'Rejected'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {w.approvedBy
                      ? (db.staf.find(s => s.id === w.approvedBy)?.nama ?? w.approvedBy)
                      : '—'}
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
