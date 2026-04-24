import { useState } from 'react'
import { X } from 'lucide-react'
import { db, formatRupiah } from '@shared/index'

export interface RekonsResult { mitraId: string; nama: string; totalTerjual: number; komisi: number }

interface Props {
  onClose: () => void
  onConfirm: (results: RekonsResult[], periode: string) => void
}

export function RekonsModal({ onClose, onConfirm }: Props) {
  const now = new Date()
  const [periode, setPeriode] = useState(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`)
  const [confirmed, setConfirmed] = useState(false)

  const results: RekonsResult[] = db.mitraKonsinyasi.filter(m => m.isActive).map(m => {
    const produkMitraIds = db.produk.filter(p => p.mitraId === m.id).map(p => p.id)
    const totalTerjual = db.transaksiPOS
      .filter(t => t.created_at.startsWith(periode) && (t as { status?: string }).status !== 'DIBATALKAN')
      .flatMap(t => t.items)
      .filter(i => i.isConsignment && produkMitraIds.includes(i.produk_id))
      .reduce((s, i) => s + i.harga * i.qty, 0)
    const komisi = Math.round(totalTerjual * m.persentaseBagiHasil / 100)
    return { mitraId: m.id, nama: m.nama, totalTerjual, komisi }
  }).filter(r => r.totalTerjual > 0)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-gray-900">Rekonsiliasi Periode</h3>
          <button onClick={onClose}><X className="w-4 h-4 text-gray-400" /></button>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Periode (Bulan)</label>
          <input type="month" value={periode} onChange={e => { setPeriode(e.target.value); setConfirmed(false) }}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-full" />
        </div>
        {results.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">Tidak ada transaksi konsinyasi pada periode ini.</p>
        ) : (
          <table className="w-full text-sm border border-gray-100 rounded-xl overflow-hidden">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-3 py-2 text-left">Mitra</th>
                <th className="px-3 py-2 text-right">Total Terjual</th>
                <th className="px-3 py-2 text-right">Komisi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {results.map(r => (
                <tr key={r.mitraId}>
                  <td className="px-3 py-2 font-medium text-gray-900">{r.nama}</td>
                  <td className="px-3 py-2 text-right text-gray-700">{formatRupiah(r.totalTerjual)}</td>
                  <td className="px-3 py-2 text-right font-semibold text-green-700">{formatRupiah(r.komisi)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="text-[10px] text-gray-400">Simulasi — komisi akan ditambahkan ke hutang masing-masing mitra.</p>
        <div className="flex gap-2 pt-1">
          <button onClick={onClose}
            className="flex-1 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">
            Batal
          </button>
          {results.length > 0 && !confirmed && (
            <button onClick={() => { onConfirm(results, periode); setConfirmed(true) }}
              className="flex-1 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700">
              Konfirmasi &amp; Buat Tagihan Komisi
            </button>
          )}
          {confirmed && (
            <div className="flex-1 py-2 text-center text-sm text-green-600 font-medium">✓ Tagihan dibuat</div>
          )}
        </div>
      </div>
    </div>
  )
}
