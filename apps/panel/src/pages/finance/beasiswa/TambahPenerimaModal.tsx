import { useState } from 'react'
import { db, generateId, persistDb } from '@shared/index'
import type { PenerimaanBeasiswaFinance } from '@shared/types'

interface Props {
  onClose: () => void
  onSuccess: () => void
}

export function TambahPenerimaModal({ onClose, onSuccess }: Props) {
  const [form, setForm] = useState({ santriId: '', programId: '', tglMulai: '', tglSelesai: '', keterangan: '' })

  const programs  = db.programBeasiswa.filter(p => p.status === 'AKTIF')
  const santriList = db.masterSantri

  function save() {
    if (!form.santriId || !form.programId || !form.tglMulai) return
    const santri = santriList.find(s => s.id === form.santriId)
    if (!santri) return
    const newItem: PenerimaanBeasiswaFinance = {
      id: generateId('pnr'),
      santriId:   form.santriId,
      namaSantri: santri.nama_lengkap,
      programId:  form.programId,
      tglMulai:   form.tglMulai,
      tglSelesai: form.tglSelesai || undefined,
      status:     'AKTIF',
      keterangan: form.keterangan || undefined,
      createdAt:  new Date().toISOString(),
    }
    db.penerimaanBeasiswaFinance.push(newItem)
    persistDb()
    onSuccess()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-gray-900">Tambah Penerima Manual</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Santri <span className="text-red-500">*</span></label>
            <select value={form.santriId} onChange={e => setForm(p => ({ ...p, santriId: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30">
              <option value="">Pilih santri...</option>
              {santriList.map(s => <option key={s.id} value={s.id}>{s.nama_lengkap} — {s.nis}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Program <span className="text-red-500">*</span></label>
            <select value={form.programId} onChange={e => setForm(p => ({ ...p, programId: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30">
              <option value="">Pilih program...</option>
              {programs.map(p => <option key={p.id} value={p.id}>{p.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Tgl Mulai <span className="text-red-500">*</span></label>
            <input type="date" value={form.tglMulai} onChange={e => setForm(p => ({ ...p, tglMulai: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Tgl Selesai (opsional)</label>
            <input type="date" value={form.tglSelesai} onChange={e => setForm(p => ({ ...p, tglSelesai: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Keterangan</label>
            <textarea value={form.keterangan} onChange={e => setForm(p => ({ ...p, keterangan: e.target.value }))}
              rows={2} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50">Batal</button>
          <button onClick={save} disabled={!form.santriId || !form.programId || !form.tglMulai}
            className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50">Tambahkan</button>
        </div>
      </div>
    </div>
  )
}
