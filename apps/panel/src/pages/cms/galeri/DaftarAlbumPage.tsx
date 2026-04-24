import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Images, Eye, EyeOff, Archive, Edit2, FolderOpen } from 'lucide-react'
import { db } from '@shared/index'
import { useCmsStore } from '../../../store/cmsStore'
import type { StatusAlbum } from '@shared/types'

const STATUS_LABEL: Record<StatusAlbum, string> = { aktif: 'Aktif', nonaktif: 'Nonaktif', arsip: 'Arsip' }
const STATUS_COLOR: Record<StatusAlbum, string> = {
  aktif: 'bg-green-100 text-green-700',
  nonaktif: 'bg-gray-100 text-gray-500',
  arsip: 'bg-amber-100 text-amber-700',
}

export function DaftarAlbumPage() {
  const navigate = useNavigate()
  const { createAlbum, setAlbumStatus } = useCmsStore()
  const [filterStatus, setFilterStatus] = useState<StatusAlbum | 'all'>('all')
  const [showForm, setShowForm] = useState(false)
  const [nama, setNama] = useState('')
  const [deskripsi, setDeskripsi] = useState('')
  const [toast, setToast] = useState('')
  const [, forceUpdate] = useState(0)

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const list = db.albumGaleri.filter(a => filterStatus === 'all' || a.status === filterStatus)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))

  function handleCreate() {
    if (!nama.trim()) return
    createAlbum({ nama: nama.trim(), deskripsi: deskripsi.trim() || undefined, status: 'aktif', created_by: 'staf-001' })
    setNama(''); setDeskripsi(''); setShowForm(false)
    forceUpdate(n => n + 1)
    showToast('Album berhasil dibuat')
  }

  function getFotoCount(albumId: string) {
    return db.fotoGaleri.filter(f => f.album_id === albumId && !f.deleted_at).length
  }

  function getCoverUrl(albumId: string) {
    const album = db.albumGaleri.find(a => a.id === albumId)
    if (!album?.cover_photo_id) return null
    return db.fotoGaleri.find(f => f.id === album.cover_photo_id)?.url ?? null
  }

  return (
    <div className="p-6 space-y-5">
      {toast && <div className="fixed top-5 right-5 z-50 bg-green-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg">{toast}</div>}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Galeri Foto</h1>
          <p className="text-sm text-gray-500 mt-0.5">{db.albumGaleri.length} album tersedia</p>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-4 py-2 rounded-lg">
          <Plus className="w-4 h-4" /> Buat Album
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-primary-200 p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Album Baru</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Nama Album <span className="text-red-500">*</span></label>
              <input value={nama} onChange={e => setNama(e.target.value)} placeholder="Mis: Wisuda 2026"
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Deskripsi</label>
              <input value={deskripsi} onChange={e => setDeskripsi(e.target.value)} placeholder="Opsional"
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300" />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={handleCreate} disabled={!nama.trim()}
              className="bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-4 py-2 rounded-lg disabled:opacity-50">
              Buat Album
            </button>
            <button onClick={() => setShowForm(false)}
              className="border border-gray-200 text-gray-600 text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-50">
              Batal
            </button>
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="flex gap-1">
        {(['all', 'aktif', 'nonaktif', 'arsip'] as const).map(s => (
          <button key={s} onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${filterStatus === s ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {s === 'all' ? 'Semua' : STATUS_LABEL[s]}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center text-gray-400">
          <Images className="w-10 h-10 mx-auto mb-3 text-gray-300" />
          <p className="font-medium">Belum ada album</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map(album => {
            const coverUrl = getCoverUrl(album.id)
            const fotoCount = getFotoCount(album.id)
            return (
              <div key={album.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="relative h-40 bg-gray-100 cursor-pointer" onClick={() => navigate(`/cms/galeri/${album.id}`)}>
                  {coverUrl
                    ? <img src={coverUrl} alt={album.nama} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center"><Images className="w-12 h-12 text-gray-300" /></div>
                  }
                  <div className="absolute top-2 left-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[album.status]}`}>{STATUS_LABEL[album.status]}</span>
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
                    {fotoCount} foto
                  </div>
                </div>
                <div className="p-3">
                  <p className="font-semibold text-gray-900 text-sm truncate">{album.nama}</p>
                  {album.deskripsi && <p className="text-xs text-gray-500 mt-0.5 truncate">{album.deskripsi}</p>}
                  <div className="flex gap-1 mt-3">
                    <button onClick={() => navigate(`/cms/galeri/${album.id}`)}
                      className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-primary-50 text-primary-600 hover:bg-primary-100">
                      <FolderOpen className="w-3 h-3" /> Buka
                    </button>
                    {album.status === 'aktif'
                      ? <button onClick={() => { setAlbumStatus(album.id, 'nonaktif'); forceUpdate(n => n + 1); showToast('Album dinonaktifkan') }}
                          className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-gray-50 text-gray-600 hover:bg-gray-100">
                          <EyeOff className="w-3 h-3" /> Nonaktifkan
                        </button>
                      : album.status === 'nonaktif'
                        ? <button onClick={() => { setAlbumStatus(album.id, 'aktif'); forceUpdate(n => n + 1); showToast('Album diaktifkan') }}
                            className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-green-50 text-green-600 hover:bg-green-100">
                            <Eye className="w-3 h-3" /> Aktifkan
                          </button>
                        : null
                    }
                    {album.status !== 'arsip' && (
                      <button onClick={() => { setAlbumStatus(album.id, 'arsip'); forceUpdate(n => n + 1); showToast('Album diarsipkan') }}
                        className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-amber-50 text-amber-600 hover:bg-amber-100">
                        <Archive className="w-3 h-3" /> Arsip
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
