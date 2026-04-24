import { useState } from 'react'
import { X } from 'lucide-react'
import { db } from '@shared/index'

interface Props {
  onClose: () => void
  onSave: (kasirId: string, kasirNama: string, saldoAwal: number) => void
}

export function BukaShiftModal({ onClose, onSave }: Props) {
  const [kasirId, setKasirId]     = useState(db.staf[0]?.id ?? '')
  const [saldoAwal, setSaldoAwal] = useState(200000)

  function handleSave() {
    const kasir = db.staf.find(s => s.id === kasirId)
    if (!kasir) return
    onSave(kasirId, kasir.nama, saldoAwal)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm z-10">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-900 text-sm">Buka Shift</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
        </div>
        <div className="px-5 py-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Kasir</label>
            <select value={kasirId} onChange={e => setKasirId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-400">
              {db.staf.filter(s => s.aktif).map(s => (
                <option key={s.id} value={s.id}>{s.nama} ({s.role[0]})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Saldo Awal Kas (Rp)</label>
            <input type="number" value={saldoAwal} onChange={e => setSaldoAwal(Number(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400" />
          </div>
        </div>
        <div className="px-5 py-4 border-t border-gray-100 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
          <button onClick={handleSave}
            className="px-4 py-2 text-sm font-semibold bg-primary-600 text-white rounded-lg hover:bg-primary-700">
            Buka Shift
          </button>
        </div>
      </div>
    </div>
  )
}
