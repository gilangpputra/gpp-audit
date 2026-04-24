import { Check, Printer } from 'lucide-react'
import { db, formatRupiah } from '@shared/index'

interface Props {
  trxId: string
  total: number
  metode: string
  onNew: () => void
}

export function PosReceiptView({ trxId, total, metode, onNew }: Props) {
  const trx = db.transaksiPOS.find(t => t.id === trxId)
  const outlet = trx ? db.outlet.find(o => o.id === trx.outlet_id) : null

  function handlePrint() {
    window.print()
  }

  return (
    <>
      {/* Print styles — hidden on screen, shown on print */}
      <style>{`
        @media print {
          body > * { display: none !important; }
          #pos-receipt-print { display: block !important; }
        }
        #pos-receipt-print { display: none; }
      `}</style>

      {/* Print layout */}
      <div id="pos-receipt-print" className="font-mono text-xs p-4 max-w-[80mm]">
        <p className="text-center font-bold text-base">{outlet?.nama ?? 'Kasir'}</p>
        <p className="text-center text-gray-500">{outlet?.lokasi}</p>
        <p className="text-center">{'─'.repeat(32)}</p>
        {trx?.nomorUrut && <p className="text-center font-bold">{trx.nomorUrut}</p>}
        {trx?.nomorAntrian && <p className="text-center text-2xl font-black">{trx.nomorAntrian}</p>}
        <p className="text-center">{trx ? new Date(trx.created_at).toLocaleString('id-ID') : ''}</p>
        <p className="text-center">{'─'.repeat(32)}</p>
        {trx?.items.map((item, i) => (
          <div key={i} className="flex justify-between">
            <span>{item.nama} x{item.qty}</span>
            <span>{formatRupiah(item.harga * item.qty)}</span>
          </div>
        ))}
        <p>{'─'.repeat(32)}</p>
        <div className="flex justify-between font-bold">
          <span>TOTAL</span><span>{formatRupiah(total)}</span>
        </div>
        <div className="flex justify-between">
          <span>Metode</span><span>{metode}</span>
        </div>
        <p className="text-center mt-2">Terima kasih!</p>
      </div>

      {/* Screen layout */}
      <div className="max-w-sm mx-auto py-10">
        <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center">
          <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-7 h-7 text-green-600" />
          </div>
          <h2 className="font-bold text-gray-900 text-lg mb-1">Transaksi Berhasil</h2>

          {/* No antrian — big display */}
          {trx?.nomorAntrian && (
            <div className="my-3">
              <p className="text-xs text-gray-400 mb-1">No. Antrian</p>
              <p className="text-5xl font-black text-primary-600">{trx.nomorAntrian}</p>
            </div>
          )}

          {trx?.nomorUrut ? (
            <p className="text-xs text-gray-400 mb-4 font-mono">{trx.nomorUrut}</p>
          ) : (
            <p className="text-xs text-gray-400 mb-4">{trxId}</p>
          )}

          {trx && (
            <div className="text-left space-y-1.5 text-sm border-t border-dashed border-gray-200 pt-4 mb-4">
              {trx.items.map((item, i) => (
                <div key={i} className="flex justify-between">
                  <span className="text-gray-600">{item.nama} ×{item.qty}</span>
                  <span>{formatRupiah(item.harga * item.qty)}</span>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-dashed border-gray-200 pt-3 space-y-1 text-sm">
            <div className="flex justify-between font-bold text-base">
              <span>Total</span><span>{formatRupiah(total)}</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Metode</span><span>{metode}</span>
            </div>
            {trx?.tipePesanan && (
              <div className="flex justify-between text-gray-500">
                <span>Tipe</span>
                <span>
                  {trx.tipePesanan === 'MAKAN_DI_TEMPAT' ? 'Makan di Tempat'
                    : trx.tipePesanan === 'BUNGKUS' ? 'Bungkus'
                    : 'Diantar'}
                </span>
              </div>
            )}
          </div>

          <div className="flex gap-2 mt-5">
            <button
              onClick={handlePrint}
              className="flex-1 flex items-center justify-center gap-2 border border-gray-200 text-gray-600 font-medium py-2.5 rounded-xl hover:bg-gray-50 transition-colors text-sm"
            >
              <Printer className="w-4 h-4" /> Cetak
            </button>
            <button
              onClick={onNew}
              className="flex-1 bg-primary-600 text-white font-semibold py-2.5 rounded-xl hover:bg-primary-700 transition-colors text-sm"
            >
              Transaksi Baru
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
