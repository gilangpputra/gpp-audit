import { useState } from 'react'
import { X } from 'lucide-react'
import type { BahanBaku, SatuanBahan } from '@shared/types'

const SATUAN_OPTIONS: SatuanBahan[] = ['KG', 'GRAM', 'LITER', 'ML', 'PCS', 'BUTIR', 'SACHET', 'BUNGKUS']

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>{children}</div>
}

interface Props {
  editTarget: BahanBaku | null
  onClose: () => void
  onSaved: () => void
  onAdd: (data: Omit<BahanBaku, 'id' | 'createdAt' | 'updatedAt'>) => void
  onUpdate: (id: string, data: Partial<BahanBaku>) => void
}

export function BahanBakuFormModal({ editTarget, onClose, onSaved, onAdd, onUpdate }: Props) {
  const [form, setForm] = useState({
    nama: editTarget?.nama ?? '',
    satuan: (editTarget?.satuan ?? 'KG') as SatuanBahan,
    stokAwal: 0,
    stokMinimum: editTarget?.stokMinimum ?? 0,
    reorderPoint: editTarget?.reorderPoint ?? 0,
    leadTimeDays: editTarget?.leadTimeDays ?? 0,
    hargaBeli: editTarget?.hargaBeli ?? 0,
    supplier: editTarget?.supplier ?? '',
    keterangan: editTarget?.keterangan ?? '',
  })

  function handleSubmit() {
    if (!form.nama.trim()) return
    if (editTarget) {
      onUpdate(editTarget.id, {
        nama: form.nama, satuan: form.satuan,
        stokMinimum: form.stokMinimum, hargaBeli: form.hargaBeli,
        reorderPoint: form.reorderPoint || undefined,
        leadTimeDays: form.leadTimeDays || undefined,
        supplier: form.supplier || undefined, keterangan: form.keterangan || undefined,
      })
    } else {
      onAdd({
        nama: form.nama, satuan: form.satuan,
        stok: form.stokAwal, stokMinimum: form.stokMinimum,
        reorderPoint: form.reorderPoint || undefined,
        leadTimeDays: form.leadTimeDays || undefined,
        hargaBeli: form.hargaBeli, supplier: form.supplier || undefined,
        keterangan: form.keterangan || undefined, status: 'AKTIF',
      })
    }
    onSaved()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">{editTarget ? 'Edit Bahan Baku' : 'Tambah Bahan Baku'}</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="p-5 space-y-4">
          <FormField label="Nama Bahan *">
            <input value={form.nama} onChange={e => setForm(p => ({ ...p, nama: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </FormField>
          <FormField label="Satuan">
            <select value={form.satuan} onChange={e => setForm(p => ({ ...p, satuan: e.target.value as SatuanBahan }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
              {SATUAN_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </FormField>
          {!editTarget && (
            <FormField label="Stok Awal">
              <input type="number" min="0" value={form.stokAwal}
                onChange={e => setForm(p => ({ ...p, stokAwal: Number(e.target.value) }))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </FormField>
          )}
          <FormField label="Stok Minimum">
            <input type="number" min="0" value={form.stokMinimum}
              onChange={e => setForm(p => ({ ...p, stokMinimum: Number(e.target.value) }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </FormField>
          <FormField label="Titik Reorder (opsional)">
            <input type="number" min="0" value={form.reorderPoint}
              onChange={e => setForm(p => ({ ...p, reorderPoint: Number(e.target.value) }))}
              placeholder="Stok saat perlu order ulang"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </FormField>
          <FormField label="Lead Time (hari, opsional)">
            <input type="number" min="0" value={form.leadTimeDays}
              onChange={e => setForm(p => ({ ...p, leadTimeDays: Number(e.target.value) }))}
              placeholder="Estimasi hari pengiriman dari supplier"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </FormField>
          <FormField label="Harga Beli per Satuan (Rp)">
            <input type="number" min="0" value={form.hargaBeli}
              onChange={e => setForm(p => ({ ...p, hargaBeli: Number(e.target.value) }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </FormField>
          <FormField label="Supplier (opsional)">
            <input value={form.supplier} onChange={e => setForm(p => ({ ...p, supplier: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </FormField>
          <FormField label="Keterangan (opsional)">
            <input value={form.keterangan} onChange={e => setForm(p => ({ ...p, keterangan: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </FormField>
        </div>
        <div className="flex justify-end gap-2 px-5 py-4 border-t border-gray-100">
          <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50">Batal</button>
          <button onClick={handleSubmit} disabled={!form.nama.trim()}
            className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50">Simpan</button>
        </div>
      </div>
    </div>
  )
}
