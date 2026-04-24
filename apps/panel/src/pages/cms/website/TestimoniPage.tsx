import { useState } from 'react'
import { MessageSquare, Plus, Pencil, Trash2, ChevronUp, ChevronDown, Eye, EyeOff } from 'lucide-react'
import { db } from '@shared/index'
import { persistDb, generateId } from '@shared/lib/utils'
import type { TestimoniPesantren } from '@shared/types'

type FormData = { nama: string; peran: string; kutipan: string; foto_url: string }
const EMPTY: FormData = { nama: '', peran: '', kutipan: '', foto_url: '' }

function sync() { persistDb() }

export function TestimoniPage() {
  const [items, setItems] = useState<TestimoniPesantren[]>(() =>
    [...db.testimoniPesantren].sort((a, b) => a.urutan - b.urutan)
  )
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<FormData>(EMPTY)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  function refresh() {
    setItems([...db.testimoniPesantren].sort((a, b) => a.urutan - b.urutan))
  }

  function openAdd() { setEditId(null); setForm(EMPTY); setShowForm(true) }

  function openEdit(item: TestimoniPesantren) {
    setEditId(item.id)
    setForm({ nama: item.nama, peran: item.peran, kutipan: item.kutipan, foto_url: item.foto_url ?? '' })
    setShowForm(true)
  }

  function closeForm() { setShowForm(false); setEditId(null); setForm(EMPTY) }

  function handleSubmit() {
    if (!form.nama.trim() || !form.kutipan.trim()) return
    if (editId) {
      const idx = db.testimoniPesantren.findIndex(t => t.id === editId)
      if (idx !== -1) {
        db.testimoniPesantren[idx] = {
          ...db.testimoniPesantren[idx],
          nama: form.nama,
          peran: form.peran,
          kutipan: form.kutipan,
          foto_url: form.foto_url || undefined,
        }
      }
    } else {
      const maxUrutan = db.testimoniPesantren.reduce((m, t) => Math.max(m, t.urutan), 0)
      db.testimoniPesantren.push({
        id: generateId('tmn'),
        nama: form.nama,
        peran: form.peran,
        kutipan: form.kutipan,
        foto_url: form.foto_url || undefined,
        urutan: maxUrutan + 1,
        aktif: true,
      })
    }
    sync()
    refresh()
    closeForm()
  }

  function toggleAktif(id: string) {
    const idx = db.testimoniPesantren.findIndex(t => t.id === id)
    if (idx !== -1) db.testimoniPesantren[idx].aktif = !db.testimoniPesantren[idx].aktif
    sync()
    refresh()
  }

  function moveUp(id: string) {
    const sorted = [...db.testimoniPesantren].sort((a, b) => a.urutan - b.urutan)
    const idx = sorted.findIndex(t => t.id === id)
    if (idx <= 0) return
    const a = sorted[idx], b = sorted[idx - 1]
    const tmp = a.urutan; a.urutan = b.urutan; b.urutan = tmp
    db.testimoniPesantren.forEach(t => {
      if (t.id === a.id) t.urutan = a.urutan
      if (t.id === b.id) t.urutan = b.urutan
    })
    sync(); refresh()
  }

  function moveDown(id: string) {
    const sorted = [...db.testimoniPesantren].sort((a, b) => a.urutan - b.urutan)
    const idx = sorted.findIndex(t => t.id === id)
    if (idx >= sorted.length - 1) return
    const a = sorted[idx], b = sorted[idx + 1]
    const tmp = a.urutan; a.urutan = b.urutan; b.urutan = tmp
    db.testimoniPesantren.forEach(t => {
      if (t.id === a.id) t.urutan = a.urutan
      if (t.id === b.id) t.urutan = b.urutan
    })
    sync(); refresh()
  }

  function confirmDelete() {
    if (!deleteId) return
    const idx = db.testimoniPesantren.findIndex(t => t.id === deleteId)
    if (idx !== -1) db.testimoniPesantren.splice(idx, 1)
    sync(); setDeleteId(null); refresh()
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary-600" />
          <div>
            <h1 className="text-lg font-bold text-gray-900">Testimoni</h1>
            <p className="text-xs text-gray-400">Kutipan dari orang tua santri dan alumni</p>
          </div>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-1.5 bg-primary-600 text-white text-sm font-medium px-3 py-2 rounded-lg hover:bg-primary-700 transition-colors">
          <Plus className="w-4 h-4" /> Tambah
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">Belum ada testimoni</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={item.id}
              className={`flex gap-3 p-4 rounded-xl border ${item.aktif ? 'bg-white border-gray-200' : 'bg-gray-50 border-gray-100 opacity-60'}`}>
              <div className="flex flex-col gap-0.5 pt-1">
                <button onClick={() => moveUp(item.id)} disabled={idx === 0}
                  className="text-gray-300 hover:text-gray-600 disabled:opacity-20">
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => moveDown(item.id)} disabled={idx === items.length - 1}
                  className="text-gray-300 hover:text-gray-600 disabled:opacity-20">
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-600 italic line-clamp-2">"{item.kutipan}"</p>
                <p className="font-semibold text-gray-900 text-sm mt-2">{item.nama}</p>
                <p className="text-xs text-gray-400">{item.peran}</p>
              </div>
              <div className="flex items-start gap-1 shrink-0">
                <button onClick={() => toggleAktif(item.id)} title={item.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                  className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100">
                  {item.aktif ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button onClick={() => openEdit(item)}
                  className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100">
                  <Pencil className="w-4 h-4" />
                </button>
                <button onClick={() => setDeleteId(item.id)}
                  className="p-1.5 rounded-lg text-red-400 hover:bg-red-50">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-6">
            <h2 className="text-base font-bold text-gray-900 mb-5">
              {editId ? 'Edit Testimoni' : 'Tambah Testimoni'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Nama *</label>
                <input value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
                  placeholder="contoh: Bapak Hendra Kusuma"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Peran / Keterangan</label>
                <input value={form.peran} onChange={e => setForm(f => ({ ...f, peran: e.target.value }))}
                  placeholder="contoh: Orang Tua Santri, Angkatan 2022"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Kutipan *</label>
                <textarea value={form.kutipan} onChange={e => setForm(f => ({ ...f, kutipan: e.target.value }))}
                  rows={3} placeholder="Tulis kutipan dari orang tua atau alumni..."
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">URL Foto (opsional)</label>
                <input value={form.foto_url} onChange={e => setForm(f => ({ ...f, foto_url: e.target.value }))}
                  placeholder="https://... (biarkan kosong untuk inisial)"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
              </div>
            </div>
            <div className="flex gap-2 mt-6 justify-end">
              <button onClick={closeForm}
                className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50">
                Batal
              </button>
              <button onClick={handleSubmit} disabled={!form.nama.trim() || !form.kutipan.trim()}
                className="px-4 py-2 text-sm rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 disabled:opacity-50">
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 p-6 text-center">
            <p className="font-semibold text-gray-900 mb-2">Hapus testimoni ini?</p>
            <p className="text-sm text-gray-500 mb-6">Data akan dihapus permanen.</p>
            <div className="flex gap-2 justify-center">
              <button onClick={() => setDeleteId(null)}
                className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50">
                Batal
              </button>
              <button onClick={confirmDelete}
                className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white font-medium hover:bg-red-700">
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
