import { useState } from 'react'
import { Plus, Edit2, Trash2, Tag } from 'lucide-react'
import { db } from '@shared/index'
import { useCmsStore } from '../../../store/cmsStore'

export function TagsPage() {
  const { createTag, updateTag, deleteTag } = useCmsStore()
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [nama, setNama] = useState('')
  const [toast, setToast] = useState('')
  const [, forceUpdate] = useState(0)
  const refresh = () => forceUpdate(n => n + 1)

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  function openCreate() { setEditId(null); setNama(''); setShowForm(true) }
  function openEdit(id: string) {
    const t = db.tagKonten.find(x => x.id === id)
    if (!t) return
    setEditId(id); setNama(t.nama); setShowForm(true)
  }

  function handleSave() {
    if (!nama.trim()) return
    if (editId) {
      updateTag(editId, nama.trim())
      showToast('Tag diperbarui')
    } else {
      createTag(nama.trim())
      showToast('Tag ditambahkan')
    }
    setShowForm(false); refresh()
  }

  function handleDelete(id: string) {
    const tag = db.tagKonten.find(t => t.id === id)
    if (!tag) return
    const used = db.artikel.some(a => a.tag_ids.includes(id))
    if (used) { showToast('Tag tidak bisa dihapus — masih digunakan oleh artikel'); return }
    deleteTag(id)
    showToast('Tag dihapus')
    refresh()
  }

  return (
    <div className="p-6 space-y-5">
      {toast && <div className="fixed top-5 right-5 z-50 bg-green-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg">{toast}</div>}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Tags</h1>
          <p className="text-sm text-gray-500 mt-0.5">{db.tagKonten.length} tag terdaftar</p>
        </div>
        <button onClick={openCreate}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-4 py-2 rounded-lg">
          <Plus className="w-4 h-4" /> Tambah Tag
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-primary-200 p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">{editId ? 'Edit Tag' : 'Tag Baru'}</h2>
          <div className="flex gap-3">
            <input value={nama} onChange={e => setNama(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleSave())}
              placeholder="Nama tag…"
              className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
            <button onClick={handleSave} disabled={!nama.trim()}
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

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        {db.tagKonten.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <Tag className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p className="font-medium">Belum ada tag</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {db.tagKonten.map(tag => {
              const usedCount = db.artikel.filter(a => a.tag_ids.includes(tag.id)).length
              return (
                <div key={tag.id}
                  className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-full px-3 py-1.5 group">
                  <span className="text-sm text-gray-800">{tag.nama}</span>
                  {usedCount > 0 && (
                    <span className="text-xs text-gray-400">{usedCount} artikel</span>
                  )}
                  <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(tag.id)}
                      className="p-0.5 text-gray-400 hover:text-primary-600 rounded">
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button onClick={() => handleDelete(tag.id)}
                      className="p-0.5 text-gray-400 hover:text-red-500 rounded">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
