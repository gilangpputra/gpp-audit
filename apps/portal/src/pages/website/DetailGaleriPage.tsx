import { useState, useCallback, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Images, Star, ChevronLeft, ChevronRight, X, ImageOff } from 'lucide-react'
import { db } from '@shared/index'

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

export function DetailGaleriPage() {
  const { albumId } = useParams<{ albumId: string }>()
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)

  const album = db.albumGaleri.find(a => a.id === albumId)
  const fotos = album
    ? db.fotoGaleri.filter(f => f.album_id === albumId && !f.deleted_at).sort((a, b) => a.urutan - b.urutan)
    : []

  if (!album || album.status !== 'aktif') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center text-gray-400">
          <ImageOff className="w-14 h-14 mx-auto mb-4 text-gray-300" />
          <p className="font-semibold text-lg">Album tidak ditemukan</p>
          <Link to="/galeri" className="mt-4 inline-flex items-center gap-1.5 text-primary-600 hover:underline text-sm">
            <ArrowLeft className="w-4 h-4" /> Kembali ke Galeri
          </Link>
        </div>
      </div>
    )
  }

  const coverUrl = (() => {
    if (!album.cover_photo_id) return null
    return db.fotoGaleri.find(f => f.id === album.cover_photo_id)?.url ?? null
  })()

  return (
    <div className="min-h-screen bg-gray-50">
      {lightboxIdx !== null && (
        <LightboxModal urls={fotos.map(f => f.url)} index={lightboxIdx} onClose={() => setLightboxIdx(null)} />
      )}

      {/* Header */}
      {coverUrl && (
        <div className="relative h-52 bg-gray-800 overflow-hidden">
          <img src={coverUrl} alt={album.nama} className="w-full h-full object-cover opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        </div>
      )}

      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/galeri" className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{album.nama}</h1>
            {album.deskripsi && <p className="text-sm text-gray-500 mt-0.5">{album.deskripsi}</p>}
          </div>
        </div>

        <p className="text-sm text-gray-500 mb-5">{fotos.length} foto</p>

        {fotos.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center text-gray-400">
            <Images className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p className="font-medium">Belum ada foto dalam album ini</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {fotos.map((foto, idx) => (
              <div
                key={foto.id}
                className="relative group rounded-xl overflow-hidden aspect-square bg-gray-100 cursor-pointer"
                onClick={() => setLightboxIdx(idx)}
              >
                <img src={foto.url} alt={foto.nama_file} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                {album.cover_photo_id === foto.id && (
                  <div className="absolute top-2 left-2 bg-yellow-400 text-yellow-900 text-xs px-1.5 py-0.5 rounded font-medium flex items-center gap-1">
                    <Star className="w-3 h-3" /> Sampul
                  </div>
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
