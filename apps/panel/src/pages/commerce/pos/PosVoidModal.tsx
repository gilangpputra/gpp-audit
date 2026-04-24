import { useState } from 'react'
import { AlertTriangle, X, Loader2 } from 'lucide-react'
import { formatRupiah } from '@shared/index'
import type { TransaksiPOS } from '@shared/types'

interface Props {
  trx: TransaksiPOS
  kasirNama: string
  onConfirm: (alasan: string) => void
  onClose: () => void
  loading?: boolean
}

const ALASAN_CEPAT = ['Salah item', 'Salah harga', 'Permintaan pelanggan', 'Double transaksi']

export function PosVoidModal({ trx, kasirNama, onConfirm, onClose, loading }: Props) {
  const [alasan, setAlasan] = useState('')

  const canConfirm = alasan.trim().length >= 3

  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-sm shadow-xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-red-600" />
            </div>
            <span className="font-bold text-gray-900 text-sm">Void Transaksi</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Trx summary */}
          <div className="bg-gray-50 rounded-xl p-3 space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">No. Transaksi</span>
              <span className="font-semibold text-gray-900">{trx.nomorUrut ?? trx.id.slice(-10)}</span>
            </div>
            {trx.nomorAntrian && (
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">No. Antrian</span>
                <span className="font-semibold text-primary-600">{trx.nomorAntrian}</span>
              </div>
            )}
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Total</span>
              <span className="font-bold text-red-600">{formatRupiah(trx.total)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Metode</span>
              <span className="font-medium text-gray-700">{trx.metode_bayar}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Items</span>
              <span className="text-gray-600">{trx.items.length} item</span>
            </div>
          </div>

          {trx.metode_bayar === 'WALLET' && trx.santri_id && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl px-3 py-2 text-xs text-blue-700">
              💡 Saldo wallet santri akan dikembalikan otomatis sebesar {formatRupiah(trx.total)}.
            </div>
          )}

          {(trx.metode_bayar === 'TUNAI' || trx.metode_bayar === 'QRIS') && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-xs text-amber-700">
              ⚠️ Void {trx.metode_bayar} — pengembalian uang fisik dilakukan kasir secara manual.
            </div>
          )}

          {/* Alasan cepat */}
          <div>
            <p className="text-xs font-semibold text-gray-600 mb-2">Alasan (wajib diisi)</p>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {ALASAN_CEPAT.map(a => (
                <button key={a}
                  onClick={() => setAlasan(a)}
                  className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                    alasan === a
                      ? 'border-red-400 bg-red-50 text-red-700'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
            <textarea
              value={alasan}
              onChange={e => setAlasan(e.target.value)}
              rows={2}
              placeholder="Tulis alasan void..."
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs resize-none focus:outline-none focus:ring-2 focus:ring-red-400"
            />
          </div>

          <p className="text-[10px] text-gray-400 text-center">
            Diproses oleh: <span className="font-semibold">{kasirNama}</span>
          </p>
        </div>

        {/* Footer */}
        <div className="px-4 pb-4 flex gap-2">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={() => onConfirm(alasan.trim())}
            disabled={!canConfirm || loading}
            className="flex-1 py-2.5 bg-red-600 text-white font-semibold text-sm rounded-xl hover:bg-red-700 disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {loading
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Memproses...</>
              : 'Void Transaksi'
            }
          </button>
        </div>
      </div>
    </div>
  )
}
