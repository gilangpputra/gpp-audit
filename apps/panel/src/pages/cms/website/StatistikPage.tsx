import { useState } from 'react'
import { BarChart2, Plus, Pencil, Trash2, ChevronUp, ChevronDown, Eye, EyeOff } from 'lucide-react'
import { db } from '@shared/index'
import { persistDb } from '@shared/lib/utils'
import type { StatistikPesantren } from '@shared/types'
import { generateId } from '@shared/lib/utils'

const ICON_OPTIONS = [
  { value: 'Users', label: 'Santri / Orang' },
  { value: 'Calendar', label: 'Tahun / Tanggal' },
  { value: 'GraduationCap', label: 'Kelulusan / Alumni' },
  { value: 'BookOpen', label: 'Buku / Pelajaran' },
  { value: 'Award', label: 'Penghargaan' },
  { value: 'Building2', label: 'Gedung / Lembaga' },
  { value: 'Star', label: 'Bintang' },
  { value: 'Heart', label: 'Hati' },
  { value: 'Globe', label: 'Global' },
]

type FormData = { label: string; nilai: string; icon_name: string }
const EMPTY: FormData = { label: '', nilai: '', icon_name: 'Users' }

function sync() {
  persistDb()
}

export function StatistikPage() {
  const [items, setItems] = useState<StatistikPesantren[]>(() =>
    [...db.statistikPesantren].sort((a, b) => a.urutan - b.urutan)
  )
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<FormData>(EMPTY)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  function refresh() {
    setItems([...db.statistikPesantren].sort((a, b) => a.urutan - b.urutan))
  }

  function openAdd() {
    setEditId(null)
    setForm(EMPTY)
    setShowForm(true)
  }

  function openEdit(item: StatistikPesantren) {
    setEditId(item.id)
    setForm({ label: item.label, nilai: item.nilai, icon_name: item.icon_name })
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditId(null)
    setForm(EMPTY)
  }

  function handleSubmit() {
    if (!form.label.trim() || !form.nilai.trim()) return
    if (editId) {
      const idx = db.statistikPesantren.findIndex(s => s.id === editId)
      if (idx !== -1) {
        db.statistikPesantren[idx] = { ...db.statistikPesantren[idx], ...form }
      }
    } else {
      const maxUrutan = db.statistikPesantren.reduce((m, s) => Math.max(m, s.urutan), 0)
      db.statistikPesantren.push({
        id: generateId('stat'),
        ...form,
        urutan: maxUrutan + 1,
        aktif: true,
      })
    }
    sync()
    refresh()
    closeForm()
  }

  function toggleAktif(id: string) {
    const idx = db.statistikPesantren.findIndex(s => s.id === id)
    if (idx !== -1) db.statistikPesantren[idx].aktif = !db.statistikPesantren[idx].aktif
    sync()
    refresh()
  }

  function moveUp(id: string) {
    const sorted = [...db.statistikPesantren].sort((a, b) => a.urutan - b.urutan)
    const idx = sorted.findIndex(s => s.id === id)
    if (idx <= 0) return
    const a = sorted[idx], b = sorted[idx - 1]
    const tmp = a.urutan; a.urutan = b.urutan; b.urutan = tmp
    db.statistikPesantren.forEach(s => {
      if (s.id === a.id) s.urutan = a.urutan
      if (s.id === b.id) s.urutan = b.urutan
    })
    sync()
    refresh()
  }

  function moveDown(id: string) {
    const sorted = [...db.statistikPesantren].sort((a, b) => a.urutan - b.urutan)
    const idx = sorted.findIndex(s => s.id === id)
    if (idx >= sorted.length - 1) return
    const a = sorted[idx], b = sorted[idx + 1]
    const tmp = a.urutan; a.urutan = b.urutan; b.urutan = tmp
    db.statistikPesantren.forEach(s => {
      if (s.id === a.id) s.urutan = a.urutan
      if (s.id === b.id) s.urutan = b.urutan
    })
    sync()
    refresh()
  }

  function confirmDelete() {
    if (!deleteId) return
    const idx = db.statistikPesantren.findIndex(s => s.id === deleteId)
    if (idx !== -1) db.statistikPesantren.splice(idx, 1)
    sync()
    setDeleteId(null)
    refresh()
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-primary-600" />
          <div>
            <h1 className="text-lg font-bold text-gray-900">Statistik Pesantren</h1>
            <p className="text-xs text-gray-400">Angka-angka yang ditampilkan di beranda</p>
          </div>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-1.5 bg-primary-600 text-white text-sm font-medium px-3 py-2 rounded-lg hover:bg-primary-700 transition-colors">
          <Plus className="w-4 h-4" /> Tambah
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <BarChart2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">Belum ada data statistik</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item, idx) => (
            <div key={item.id}
              className={`flex items-center gap-3 p-4 rounded-xl border ${item.aktif ? 'bg-white border-gray-200' : 'bg-gray-50 border-gray-100 opacity-60'}`}>
              <div className="flex flex-col gap-0.5">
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
                <p className="font-bold text-gray-900">{item.nilai}</p>
                <p className="text-sm text-gray-500">{item.label}</p>
                <p className="text-xs text-gray-400 mt-0.5">Icon: {item.icon_name}</p>
              </div>
              <div className="flex items-center gap-1">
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
              {editId ? 'Edit Statistik' : 'Tambah Statistik'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Nilai *</label>
                <input value={form.nilai} onChange={e => setForm(f => ({ ...f, nilai: e.target.value }))}
                  placeholder="contoh: 450+ atau 1995"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Label *</label>
                <input value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))}
                  placeholder="contoh: Santri Aktif"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Ikon</label>
                <select value={form.icon_name} onChange={e => setForm(f => ({ ...f, icon_name: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300">
                  {ICON_OPTIONS.map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-6 justify-end">
              <button onClick={closeForm}
                className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50">
                Batal
              </button>
              <button onClick={handleSubmit} disabled={!form.label.trim() || !form.nilai.trim()}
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
            <p className="font-semibold text-gray-900 mb-2">Hapus statistik ini?</p>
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
