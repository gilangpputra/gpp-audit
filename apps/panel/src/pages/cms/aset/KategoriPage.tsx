import { useState } from 'react'
import { Plus, Edit2, ToggleLeft, ToggleRight } from 'lucide-react'
import { db } from '@shared/index'
import { useCmsStore } from '../../../store/cmsStore'

export function KategoriPage() {
  const { createKategori, updateKategori, toggleKategoriAktif } = useCmsStore()
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [nama, setNama] = useState('')
  const [deskripsi, setDeskripsi] = useState('')
  const [toast, setToast] = useState('')
  const [, forceUpdate] = useState(0)
  const refresh = () => forceUpdate(n => n + 1)

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  function openCreate() { setEditId(null); setNama(''); setDeskripsi(''); setShowForm(true) }
  function openEdit(id: string) {
    const k = db.kategoriKonten.find(x => x.id === id)
    if (!k) return
    setEditId(id); setNama(k.nama); setDeskripsi(k.deskripsi || ''); setShowForm(true)
  }

  function handleSave() {
    if (!nama.trim()) return
    if (editId) {
      updateKategori(editId, { nama: nama.trim(), deskripsi: deskripsi.trim() || undefined })
      showToast('Kategori diperbarui')
    } else {
      createKategori(nama.trim(), deskripsi.trim() || undefined)
      showToast('Kategori ditambahkan')
    }
    setShowForm(false); refresh()
  }

  function handleToggle(id: string) { toggleKategoriAktif(id); refresh() }

  return (
    <div className="p-6 space-y-5">
      {toast && <div className="fixed top-5 right-5 z-50 bg-green-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg">{toast}</div>}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Kategori Konten</h1>
          <p className="text-sm text-gray-500 mt-0.5">{db.kategoriKonten.length} kategori terdaftar</p>
        </div>
        <button onClick={openCreate}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-4 py-2 rounded-lg">
          <Plus className="w-4 h-4" /> Tambah Kategori
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-primary-200 p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">{editId ? 'Edit Kategori' : 'Kategori Baru'}</h2>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Nama Kategori <span className="text-red-500">*</span></label>
            <input value={nama} onChange={e => setNama(e.target.value)}
              placeholder="Mis: Prestasi Santri"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Deskripsi <span className="text-gray-400">(opsional)</span></label>
            <input value={deskripsi} onChange={e => setDeskripsi(e.target.value)}
              placeholder="Deskripsi singkat kategori"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>
          <div className="flex gap-3">
            <button onClick={handleSave} disabled={!nama.trim()}
              className="bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-50">
              {editId ? 'Simpan Perubahan' : 'Tambah'}
            </button>
            <button onClick={() => setShowForm(false)}
              className="border border-gray-200 text-gray-600 text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-50">
              Batal
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {db.kategoriKonten.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="font-medium">Belum ada kategori</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Nama</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600 hidden md:table-cell">Slug</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600 hidden lg:table-cell">Deskripsi</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {db.kategoriKonten.map(k => (
                <tr key={k.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{k.nama}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-gray-400 font-mono text-xs">{k.slug}</td>
                  <td className="px-4 py-3 hidden lg:table-cell text-gray-500 truncate max-w-xs">{k.deskripsi || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${k.isAktif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {k.isAktif ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button onClick={() => openEdit(k.id)} title="Edit"
                        className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleToggle(k.id)} title={k.isAktif ? 'Nonaktifkan' : 'Aktifkan'}
                        className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded">
                        {k.isAktif ? <ToggleRight className="w-4 h-4 text-green-500" /> : <ToggleLeft className="w-4 h-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
