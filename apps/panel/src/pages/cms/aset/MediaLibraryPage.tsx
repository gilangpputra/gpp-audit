import { useState } from 'react'
import { Upload, Trash2, Image, FileText, Search } from 'lucide-react'
import { db } from '@shared/index'
import { useCmsStore } from '../../../store/cmsStore'

export function MediaLibraryPage() {
  const { addMedia, deleteMedia } = useCmsStore()
  const [search, setSearch] = useState('')
  const [filterTipe, setFilterTipe] = useState<'all' | 'gambar' | 'dokumen'>('all')
  const [toast, setToast] = useState('')
  const [, forceUpdate] = useState(0)
  const refresh = () => forceUpdate(n => n + 1)

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const list = db.mediaLibrary.filter(m => {
    if (m.deleted_at) return false
    const matchSearch = !search || m.nama_file.toLowerCase().includes(search.toLowerCase())
    const matchTipe = filterTipe === 'all' || m.tipe === filterTipe
    return matchSearch && matchTipe
  })

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || [])
    for (const file of files) {
      await addMedia(file, 'staf-001')
    }
    if (files.length) { showToast(`${files.length} file diunggah (Simulasi)`); refresh() }
    e.target.value = ''
  }

  function handleDelete(id: string) {
    const m = db.mediaLibrary.find(x => x.id === id)
    if (!m) return
    if (m.used_by.length > 0) { showToast('Media masih digunakan — tidak bisa dihapus'); return }
    deleteMedia(id)
    showToast('Media dihapus')
    refresh()
  }

  return (
    <div className="p-6 space-y-5">
      {toast && <div className="fixed top-5 right-5 z-50 bg-green-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg">{toast}</div>}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Media Library</h1>
          <p className="text-sm text-gray-500 mt-0.5">{list.length} file tersedia</p>
        </div>
        <label className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer">
          <Upload className="w-4 h-4" /> Upload File
          <input type="file" accept="image/*,.pdf,.doc,.docx" multiple className="hidden" onChange={handleUpload} />
        </label>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5 text-sm text-amber-700">
        Simulasi — file diupload sebagai ObjectURL dan tidak persisten setelah refresh halaman.
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Cari nama file…"
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-300" />
        </div>
        <div className="flex gap-1">
          {(['all', 'gambar', 'dokumen'] as const).map(t => (
            <button key={t} onClick={() => setFilterTipe(t)}
              className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${filterTipe === t ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              {t === 'all' ? 'Semua' : t === 'gambar' ? 'Gambar' : 'Dokumen'}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center text-gray-400">
          <Image className="w-10 h-10 mx-auto mb-3 text-gray-300" />
          <p className="font-medium">Belum ada media</p>
          <p className="text-sm mt-1">Upload gambar atau dokumen untuk mulai</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {list.map(m => (
            <div key={m.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden group shadow-sm hover:shadow-md transition-shadow">
              {m.tipe === 'gambar' ? (
                <div className="relative">
                  <img src={m.url} alt={m.nama_file} className="w-full h-28 object-cover" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                    <button onClick={() => handleDelete(m.id)}
                      className="opacity-0 group-hover:opacity-100 bg-red-500 text-white p-1.5 rounded-lg transition-opacity">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="h-28 bg-gray-50 flex items-center justify-center relative">
                  <FileText className="w-10 h-10 text-gray-300" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                    <button onClick={() => handleDelete(m.id)}
                      className="opacity-0 group-hover:opacity-100 bg-red-500 text-white p-1.5 rounded-lg transition-opacity">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
              <div className="p-2">
                <p className="text-xs font-medium text-gray-700 truncate">{m.nama_file}</p>
                <p className="text-xs text-gray-400">{m.ukuran_kb} KB</p>
                {m.used_by.length > 0 && (
                  <p className="text-xs text-primary-600 mt-0.5">{m.used_by.length}× dipakai</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
