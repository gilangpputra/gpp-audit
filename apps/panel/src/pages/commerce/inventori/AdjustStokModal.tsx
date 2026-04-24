import { useState } from 'react'
import { X } from 'lucide-react'
import type { BahanBaku, TipeMutasiBahan } from '@shared/types'

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>{children}</div>
}

interface Props {
  bahan: BahanBaku
  onClose: () => void
  onSaved: () => void
  onAdjust: (params: { bahanBakuId: string; tipe: TipeMutasiBahan; jumlah: number; keterangan: string; createdBy: string }) => void
}

export function AdjustStokModal({ bahan, onClose, onSaved, onAdjust }: Props) {
  const [tipe, setTipe] = useState<TipeMutasiBahan>('MASUK')
  const [jumlah, setJumlah] = useState(0)
  const [keterangan, setKeterangan] = useState('')
  const [error, setError] = useState('')

  function handleSubmit() {
    if (jumlah <= 0) { setError('Jumlah harus lebih dari 0'); return }
    if (!keterangan.trim()) { setError('Keterangan wajib diisi'); return }
    try {
      onAdjust({ bahanBakuId: bahan.id, tipe, jumlah, keterangan, createdBy: 'staf-001' })
      onSaved()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Sesuaikan Stok — {bahan.nama}</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="p-5 space-y-4">
          <p className="text-sm text-gray-500">Stok saat ini: <strong>{bahan.stok} {bahan.satuan}</strong></p>
          <FormField label="Tipe Penyesuaian">
            <select value={tipe} onChange={e => setTipe(e.target.value as TipeMutasiBahan)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
              <option value="MASUK">MASUK</option>
              <option value="KELUAR">KELUAR</option>
              <option value="PENYESUAIAN">PENYESUAIAN (set stok baru)</option>
            </select>
          </FormField>
          <FormField label={tipe === 'PENYESUAIAN' ? 'Stok Baru' : 'Jumlah'}>
            <input type="number" min="0" value={jumlah}
              onChange={e => setJumlah(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </FormField>
          <FormField label="Keterangan *">
            <input value={keterangan} onChange={e => setKeterangan(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </FormField>
          {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
        </div>
        <div className="flex justify-end gap-2 px-5 py-4 border-t border-gray-100">
          <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50">Batal</button>
          <button onClick={handleSubmit}
            className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90">Simpan</button>
        </div>
      </div>
    </div>
  )
}
