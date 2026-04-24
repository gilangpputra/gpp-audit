import { useState } from 'react'
import { Plus, GripVertical, Edit2, Trash2 } from 'lucide-react'
import { db } from '@shared/index'
import { useCmsStore } from '../../../store/cmsStore'
import type { TipeMenuNavigasi } from '@shared/types'

export function NavigasiPage() {
  const { createNavItem, updateNavItem, deleteNavItem } = useCmsStore()
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [label, setLabel] = useState('')
  const [tipe, setTipe] = useState<TipeMenuNavigasi>('url_custom')
  const [url, setUrl] = useState('')
  const [toast, setToast] = useState('')
  const [, forceUpdate] = useState(0)
  const refresh = () => forceUpdate(n => n + 1)

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const topLevel = db.menuNavigasi.filter(m => !m.parent_id).sort((a, b) => a.urutan - b.urutan)

  function openCreate() { setEditId(null); setLabel(''); setTipe('url_custom'); setUrl(''); setShowForm(true) }
  function openEdit(id: string) {
    const m = db.menuNavigasi.find(x => x.id === id)
    if (!m) return
    setEditId(id); setLabel(m.label); setTipe(m.tipe); setUrl(m.url || ''); setShowForm(true)
  }

  function handleSave() {
    if (!label.trim()) return
    const nextUrutan = db.menuNavigasi.length > 0 ? Math.max(...db.menuNavigasi.map(m => m.urutan)) + 1 : 1
    const payload = { label: label.trim(), tipe, url: url.trim() || undefined, urutan: nextUrutan }
    if (editId) {
      updateNavItem(editId, { label: label.trim(), tipe, url: url.trim() || undefined })
      showToast('Menu diperbarui')
    } else {
      createNavItem(payload)
      showToast('Menu ditambahkan')
    }
    setShowForm(false); refresh()
  }

  function handleDelete(id: string) {
    const children = db.menuNavigasi.filter(m => m.parent_id === id)
    if (children.length > 0) { showToast('Hapus sub-menu terlebih dahulu'); return }
    deleteNavItem(id)
    showToast('Menu dihapus')
    refresh()
  }

  const TIPE_LABEL: Record<TipeMenuNavigasi, string> = {
    halaman_statis: 'Halaman Statis', url_eksternal: 'URL Eksternal', url_custom: 'URL Custom',
  }

  return (
    <div className="p-6 space-y-5">
      {toast && <div className="fixed top-5 right-5 z-50 bg-green-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg">{toast}</div>}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Navigasi Website</h1>
          <p className="text-sm text-gray-500 mt-0.5">Kelola menu navigasi publik</p>
        </div>
        <button onClick={openCreate}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-4 py-2 rounded-lg">
          <Plus className="w-4 h-4" /> Tambah Menu
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-primary-200 p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">{editId ? 'Edit Menu' : 'Menu Baru'}</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Label Menu <span className="text-red-500">*</span></label>
              <input value={label} onChange={e => setLabel(e.target.value)}
                placeholder="Mis: Beranda"
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Tipe</label>
              <select value={tipe} onChange={e => setTipe(e.target.value as TipeMenuNavigasi)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300">
                {(Object.keys(TIPE_LABEL) as TipeMenuNavigasi[]).map(t => (
                  <option key={t} value={t}>{TIPE_LABEL[t]}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">URL</label>
            <input value={url} onChange={e => setUrl(e.target.value)}
              placeholder="/berita atau https://…"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>
          <div className="flex gap-3">
            <button onClick={handleSave} disabled={!label.trim()}
              className="bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-50">
              {editId ? 'Simpan' : 'Tambah'}
            </button>
            <button onClick={() => setShowForm(false)}
              className="border border-gray-200 text-gray-600 text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-50">
              Batal
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
          <p className="text-xs text-gray-500">Urutan menu. Drag-drop urutan tersedia di versi produksi.</p>
        </div>
        {topLevel.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="font-medium">Belum ada menu navigasi</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {topLevel.map(m => {
              const children = db.menuNavigasi.filter(x => x.parent_id === m.id).sort((a, b) => a.urutan - b.urutan)
              return (
                <div key={m.id}>
                  <div className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 group">
                    <GripVertical className="w-4 h-4 text-gray-300 cursor-grab" />
                    <div className="flex-1">
                      <span className="font-medium text-gray-900">{m.label}</span>
                      {m.url && <span className="ml-2 text-xs text-gray-400">{m.url}</span>}
                    </div>
                    <span className="text-xs text-gray-400 hidden md:block">{TIPE_LABEL[m.tipe]}</span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEdit(m.id)}
                        className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(m.id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  {children.map(c => (
                    <div key={c.id} className="flex items-center gap-3 pl-10 pr-4 py-2.5 hover:bg-gray-50 group border-t border-gray-50">
                      <GripVertical className="w-3.5 h-3.5 text-gray-200 cursor-grab" />
                      <div className="flex-1">
                        <span className="text-sm text-gray-700">{c.label}</span>
                        {c.url && <span className="ml-2 text-xs text-gray-400">{c.url}</span>}
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEdit(c.id)}
                          className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded">
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button onClick={() => handleDelete(c.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
