import { Clock } from 'lucide-react'
import { db, formatRupiah } from '@shared/index'

type HoldItem = { produkId: string; nama: string; harga: number; qty: number }

interface Props {
  outletId: string
  onRecall: (holdId: string) => void
  onClose: () => void
  onCancel: (holdId: string) => void  // G26 — batalkan hold lama
}

export function PosRecallModal({ outletId, onRecall, onClose, onCancel }: Props) {
  const now = new Date()
  const activeHolds = db.holdTransaksi.filter(h =>
    h.outletId === outletId && new Date(h.expiredAt) > now
  )

  function ageMinutes(createdAt: string) {
    return Math.floor((now.getTime() - new Date(createdAt).getTime()) / 60000)
  }

  return (
    <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-5 w-full max-w-sm shadow-xl">
        <p className="font-bold text-gray-900 mb-3">Recall Transaksi Ditahan</p>
        {activeHolds.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">Tidak ada transaksi ditahan.</p>
        ) : (
          <div className="space-y-2">
            {activeHolds.map(h => {
              const age = ageMinutes(h.createdAt)
              const isWarning = age >= 30 && age < 60
              const isDanger  = age >= 60
              return (
                <div key={h.id} className={`border rounded-xl p-3 ${
                  isDanger  ? 'border-red-300 bg-red-50'    :
                  isWarning ? 'border-yellow-300 bg-yellow-50' :
                              'border-gray-200'
                }`}>
                  {/* klik area untuk recall */}
                  <button onClick={() => onRecall(h.id)} className="w-full text-left">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{formatRupiah(h.total)}</p>
                        <p className="text-xs text-gray-500">{h.items.length} item · {h.kasirNama}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">
                          {h.items.slice(0, 2).map((i: HoldItem) => i.nama).join(', ')}
                          {h.items.length > 2 ? ` +${h.items.length - 2} lainnya` : ''}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0 ml-2">
                        <span className={`text-[10px] flex items-center gap-0.5 font-medium ${
                          isDanger ? 'text-red-600' : isWarning ? 'text-yellow-600' : 'text-gray-400'
                        }`}>
                          <Clock className="w-2.5 h-2.5" />
                          {age < 1 ? 'Baru' : `${age} mnt`}
                        </span>
                        {isDanger  && <span className="text-[9px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-bold">Sudah lama!</span>}
                        {isWarning && <span className="text-[9px] bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded">Segera recall</span>}
                      </div>
                    </div>
                  </button>
                  {/* G26 — batalkan hold > 30 mnt */}
                  {(isWarning || isDanger) && (
                    <button onClick={() => onCancel(h.id)}
                      className="mt-2 w-full text-[10px] font-medium text-red-600 border border-red-200 rounded-lg py-1 hover:bg-red-50">
                      Batalkan Hold
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
        <button onClick={onClose}
          className="w-full mt-3 border border-gray-200 rounded-xl py-2 text-sm text-gray-600 hover:bg-gray-50">
          Tutup
        </button>
      </div>
    </div>
  )
}
