import { useState } from 'react'
import { AlertCircle, CheckCircle, X } from 'lucide-react'
import { db, formatRupiah, generateId, persistDb } from '@shared/index'
import type { NotaKredit } from '@shared/types'

function KonfirmasiNKModal({
  nk,
  onDone,
  onClose,
}: { nk: NotaKredit; onDone: () => void; onClose: () => void }) {
  const sup   = db.supplier.find(s => s.id === nk.supplier_id)
  const retur = db.returSupplier.find(r => r.id === nk.retur_id)

  function handleKonfirmasi() {
    db.jurnalAkuntansi.push({
      id: generateId('jurnal'),
      tanggal: nk.tanggal,
      keterangan: `Nota Kredit ${retur?.noRetur ?? nk.retur_id} — ${sup?.nama ?? nk.supplier_id}`,
      debit: '2001',   // Hutang Usaha berkurang
      kredit: '1202',  // Persediaan Konsumsi berkurang
      nominal: nk.nominalKredit,
      refId: nk.id,
      refType: 'refund_pembatalan',
    })
    const idx = db.notaKredit.findIndex(n => n.id === nk.id)
    if (idx !== -1) db.notaKredit[idx].status = 'SUDAH_DIJURNAL'
    persistDb()
    onDone()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Konfirmasi Jurnal Nota Kredit</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="px-5 py-4 space-y-4">
          <div className="text-sm space-y-1.5">
            <div className="flex justify-between">
              <span className="text-gray-500">No. Retur</span>
              <span className="font-medium">{retur?.noRetur ?? nk.retur_id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Supplier</span>
              <span className="font-medium">{sup?.nama ?? nk.supplier_id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Tanggal</span>
              <span>{nk.tanggal}</span>
            </div>
          </div>
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 space-y-1.5">
            <p className="text-xs font-semibold text-blue-700 mb-2">Jurnal Otomatis</p>
            <div className="flex justify-between text-sm">
              <span className="text-blue-800">Debit — 2001 Hutang Usaha</span>
              <span className="font-semibold text-blue-900">{formatRupiah(nk.nominalKredit)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-blue-800">Kredit — 1202 Persediaan Konsumsi</span>
              <span className="font-semibold text-blue-900">{formatRupiah(nk.nominalKredit)}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2 px-5 py-4 border-t border-gray-100">
          <button onClick={onClose} className="flex-1 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">Batal</button>
          <button
            onClick={handleKonfirmasi}
            className="flex-1 py-2 rounded-xl bg-green-600 text-white text-sm font-medium hover:bg-green-700 flex items-center justify-center gap-1.5"
          >
            <CheckCircle className="w-4 h-4" /> Konfirmasi Jurnal
          </button>
        </div>
      </div>
    </div>
  )
}

export function NotaKreditPanel({ onJurnal }: { onJurnal: () => void }) {
  const [activeNK, setActiveNK] = useState<NotaKredit | null>(null)
  const pendingNK = db.notaKredit.filter(n => n.status === 'PENDING_JURNAL')

  if (pendingNK.length === 0) return null

  return (
    <>
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <p className="text-sm font-semibold text-amber-800">
            {pendingNK.length} Nota Kredit Pending — Perlu Jurnal Finance
          </p>
        </div>
        <div className="space-y-1">
          {pendingNK.map(nk => {
            const sup   = db.supplier.find(s => s.id === nk.supplier_id)
            const retur = db.returSupplier.find(r => r.id === nk.retur_id)
            return (
              <div key={nk.id} className="flex items-center justify-between bg-white border border-amber-100 rounded-lg px-3 py-2">
                <p className="text-xs text-gray-700">
                  <span className="font-medium">{retur?.noRetur ?? nk.retur_id}</span>
                  <span className="text-gray-400 ml-2">{sup?.nama} · {nk.tanggal}</span>
                </p>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-semibold text-gray-900">{formatRupiah(nk.nominalKredit)}</span>
                  <button
                    onClick={() => setActiveNK(nk)}
                    className="text-xs px-2.5 py-1 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                  >
                    Konfirmasi Jurnal
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      {activeNK && (
        <KonfirmasiNKModal
          nk={activeNK}
          onDone={() => { setActiveNK(null); onJurnal() }}
          onClose={() => setActiveNK(null)}
        />
      )}
    </>
  )
}
