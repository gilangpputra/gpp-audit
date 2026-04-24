import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Upload, Star, Trash2, ChevronLeft, ChevronRight, X, ImageOff } from 'lucide-react'
import { db } from '@shared/index'
import { useCmsStore } from '../../../store/cmsStore'

function LightboxModal({ urls, index, onClose }: { urls: string[]; index: number; onClose: () => void }) {
  const [cur, setCur] = useState(index)
  const prev = useCallback(() => setCur(i => (i - 1 + urls.length) % urls.length), [urls.length])
  const next = useCallback(() => setCur(i => (i + 1) % urls.length), [urls.length])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') prev()
      else if (e.key === 'ArrowRight') next()
      else if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [prev, next, onClose])

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center" onClick={onClose}>
      <button onClick={e => { e.stopPropagation(); onClose() }}
        className="absolute top-4 right-4 text-white/70 hover:text-white p-2 rounded-full hover:bg-white/10">
        <X className="w-6 h-6" />
      </button>
      {urls.length > 1 && (
        <>
          <button onClick={e => { e.stopPropagation(); prev() }}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white p-2 rounded-full hover:bg-white/10">
            <ChevronLeft className="w-8 h-8" />
          </button>
          <button onClick={e => { e.stopPropagation(); next() }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white p-2 rounded-full hover:bg-white/10">
            <ChevronRight className="w-8 h-8" />
          </button>
        </>
      )}
      <img src={urls[cur]} alt="" onClick={e => e.stopPropagation()}
        className="max-h-[85vh] max-w-[85vw] object-contain rounded-lg shadow-2xl transition-all duration-200" />
      <p className="absolute bottom-4 text-white/60 text-sm">{cur + 1} / {urls.length}</p>
    </div>
  )
}

export function DetailAlbumPage() {
  const { albumId } = useParams<{ albumId: string }>()
  const navigate = useNavigate()
  const { addFotoToAlbum, deleteFoto, setCoverPhoto, updateAlbum } = useCmsStore()
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)
  const [editMode, setEditMode] = useState(false)
  const [nama, setNama] = useState('')
  const [deskripsi, setDeskripsi] = useState('')
  const [toast, setToast] = useState('')
  const [, forceUpdate] = useState(0)

  const album = db.albumGaleri.find(a => a.id === albumId)
  const fotos = db.fotoGaleri.filter(f => f.album_id === albumId && !f.deleted_at).sort((a, b) => a.urutan - b.urutan)

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  if (!album) return (
    <div className="p-6 text-center text-gray-400 py-16">
      <ImageOff className="w-10 h-10 mx-auto mb-3 text-gray-300" />
      <p>Album tidak ditemukan</p>
    </div>
  )

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || [])
    for (const file of files) { await addFotoToAlbum(album!.id, file) }
    if (files.length) { showToast(`${files.length} foto diunggah (Simulasi)`); forceUpdate(n => n + 1) }
    e.target.value = ''
  }

  function handleDelete(fotoId: string) {
    if (!confirm('Hapus foto ini?')) return
    deleteFoto(fotoId)
    forceUpdate(n => n + 1)
    showToast('Foto dihapus')
  }

  function handleSetCover(fotoId: string) {
    setCoverPhoto(album!.id, fotoId)
    forceUpdate(n => n + 1)
    showToast('Sampul album diperbarui')
  }

  function handleSaveEdit() {
    updateAlbum(album!.id, { nama: nama.trim(), deskripsi: deskripsi.trim() || undefined })
    setEditMode(false)
    forceUpdate(n => n + 1)
    showToast('Album diperbarui')
  }

  return (
    <div className="p-6 space-y-5">
      {toast && <div className="fixed top-5 right-5 z-50 bg-green-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg">{toast}</div>}
      {lightboxIdx !== null && (
        <LightboxModal urls={fotos.map(f => f.url)} index={lightboxIdx} onClose={() => setLightboxIdx(null)} />
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/cms/galeri')}
            className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100">
            <ArrowLeft className="w-4 h-4" />
          </button>
          {editMode ? (
            <div className="flex items-center gap-2">
              <input value={nama} onChange={e => setNama(e.target.value)}
                className="text-base font-semibold border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-300" />
              <input value={deskripsi} onChange={e => setDeskripsi(e.target.value)} placeholder="Deskripsi"
                className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-300" />
              <button onClick={handleSaveEdit} className="text-sm bg-primary-600 text-white px-3 py-1.5 rounded-lg hover:bg-primary-700">Simpan</button>
              <button onClick={() => setEditMode(false)} className="text-sm text-gray-500 hover:text-gray-700">Batal</button>
            </div>
          ) : (
            <div>
              <h1 className="text-xl font-bold text-gray-900">{album.nama}</h1>
              {album.deskripsi && <p className="text-sm text-gray-500 mt-0.5">{album.deskripsi}</p>}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          {!editMode && (
            <button onClick={() => { setNama(album.nama); setDeskripsi(album.deskripsi || ''); setEditMode(true) }}
              className="text-sm border border-gray-200 text-gray-600 px-3 py-2 rounded-lg hover:bg-gray-50">
              Edit Album
            </button>
          )}
          <label className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer">
            <Upload className="w-4 h-4" /> Upload Foto
            <input type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} />
          </label>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5 text-sm text-amber-700">
        Simulasi — foto diupload sebagai ObjectURL dan tidak persisten setelah refresh.
      </div>

      <p className="text-sm text-gray-500">{fotos.length} foto · Hover foto untuk aksi</p>

      {fotos.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center text-gray-400">
          <Upload className="w-10 h-10 mx-auto mb-3 text-gray-300" />
          <p className="font-medium">Belum ada foto</p>
          <p className="text-sm mt-1">Upload foto untuk mulai mengisi album ini</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {fotos.map((foto, idx) => (
            <div key={foto.id} className="relative group rounded-xl overflow-hidden aspect-square bg-gray-100 cursor-pointer"
              onClick={() => setLightboxIdx(idx)}>
              <img src={foto.url} alt={foto.nama_file} className="w-full h-full object-cover" />
              {album.cover_photo_id === foto.id && (
                <div className="absolute top-2 left-2 bg-yellow-400 text-yellow-900 text-xs px-1.5 py-0.5 rounded font-medium flex items-center gap-1">
                  <Star className="w-3 h-3" /> Sampul
                </div>
              )}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                <button onClick={e => { e.stopPropagation(); handleSetCover(foto.id) }}
                  title="Jadikan Sampul"
                  className="p-2 bg-yellow-400 text-yellow-900 rounded-lg hover:bg-yellow-300">
                  <Star className="w-4 h-4" />
                </button>
                <button onClick={e => { e.stopPropagation(); handleDelete(foto.id) }}
                  title="Hapus Foto"
                  className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
