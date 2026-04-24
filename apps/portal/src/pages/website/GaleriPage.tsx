import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Calendar, Images, Search } from 'lucide-react'
import { db } from '@shared/index'

const FILTER_TABS = [
  { id: 'all', label: 'Semua Album' },
  { id: 'kegiatan', label: 'Kegiatan Santri' },
  { id: 'fasilitas', label: 'Fasilitas' },
  { id: 'perayaan', label: 'Wisuda & Perayaan' },
]

function deriveKategori(nama: string): string | null {
  const lc = nama.toLowerCase()
  if (lc.includes('wisuda') || lc.includes('haflah') || lc.includes('perayaan') || lc.includes('tahfidz')) return 'Perayaan'
  if (lc.includes('belajar') || lc.includes('akademik') || lc.includes('mengajar') || lc.includes('kbm')) return 'Akademik'
  if (lc.includes('fasilitas') || lc.includes('kampus') || lc.includes('gedung') || lc.includes('asrama')) return 'Fasilitas'
  if (lc.includes('ramadhan') || lc.includes('kegiatan') || lc.includes('olimpiade') || lc.includes('santri')) return 'Kegiatan'
  return null
}

export function GaleriPage() {
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState('all')

  const albums = db.albumGaleri
    .filter(a => a.status === 'aktif')
    .filter(a => !search || a.nama.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))

  function getCoverUrl(albumId: string) {
    const album = db.albumGaleri.find(a => a.id === albumId)
    if (!album?.cover_photo_id) {
      const firstPhoto = db.fotoGaleri.find(f => f.album_id === albumId && !f.deleted_at)
      return firstPhoto?.url ?? null
    }
    return db.fotoGaleri.find(f => f.id === album.cover_photo_id)?.url ?? null
  }

  function getFotoCount(albumId: string) {
    return db.fotoGaleri.filter(f => f.album_id === albumId && !f.deleted_at).length
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  }

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <div className="max-w-6xl mx-auto px-4 pt-14 pb-10 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-primary-600 mb-2">Dokumentasi Visual</p>
        <h1 className="font-serif text-3xl font-bold text-gray-900 mb-3">Galeri Foto</h1>
        <p className="text-gray-500 max-w-lg mx-auto text-sm leading-relaxed">
          Jelajahi momen-momen berharga, kegiatan santri, dan keindahan lingkungan Pesantren Madinatunnajah melalui lensa kami.
        </p>
      </div>

      <div className="max-w-6xl mx-auto px-4 pb-16 space-y-8">
        {/* Filter + Search */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-wrap">
            {FILTER_TABS.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-sm rounded-full font-medium transition-colors ${activeTab === tab.id ? 'bg-primary-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                {tab.label}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Cari album..."
              className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary-200 w-44" />
          </div>
        </div>

        {/* Grid */}
        {albums.length === 0 ? (
          <div className="border-2 border-dashed border-gray-200 rounded-2xl p-16 text-center text-gray-400">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Images className="w-8 h-8 text-gray-300" />
            </div>
            <p className="font-semibold text-gray-500">Belum ada album galeri</p>
            <p className="text-sm mt-2 max-w-xs mx-auto leading-relaxed">
              Kami sedang mempersiapkan koleksi foto terbaru. Silakan kembali lagi nanti untuk melihat pembaruan kami.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {albums.map(album => {
              const coverUrl = getCoverUrl(album.id)
              const fotoCount = getFotoCount(album.id)
              const kategori = deriveKategori(album.nama)
              return (
                <Link key={album.id} to={`/galeri/${album.id}`} className="group block">
                  <div className="relative rounded-2xl overflow-hidden h-52 bg-gray-100 mb-3">
                    {coverUrl ? (
                      <img src={coverUrl} alt={album.nama}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary-50">
                        <Images className="w-12 h-12 text-primary-200" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                    <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-black/50 text-white text-xs px-2.5 py-1 rounded-full backdrop-blur-sm">
                      <Images className="w-3 h-3" /> {fotoCount} Foto
                    </div>
                  </div>
                  <div>
                    {kategori && (
                      <p className="text-xs font-bold uppercase tracking-widest text-primary-600 mb-1">{kategori}</p>
                    )}
                    <h3 className="font-semibold text-gray-900 group-hover:text-primary-700 transition-colors line-clamp-2 mb-1">
                      {album.nama}
                    </h3>
                    {album.deskripsi && (
                      <p className="text-xs text-gray-500 line-clamp-2 mb-2 leading-relaxed">{album.deskripsi}</p>
                    )}
                    <div className="flex items-center gap-1.5 text-xs text-gray-400">
                      <Calendar className="w-3 h-3" />
                      {formatDate(album.created_at)}
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}

        {/* CTA Banner */}
        <div className="bg-primary-900 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-white font-semibold mb-2">Ingin Menjadi Bagian dari Cerita Kami?</p>
            <p className="text-primary-300 text-sm leading-relaxed max-w-md">
              Pendaftaran santri baru tahun ajaran 2026/2027 telah dibuka. Mulai perjalanan spiritual dan akademik Anda bersama kami.
            </p>
          </div>
          <div className="flex gap-3 shrink-0">
            <Link to="/penerimaan"
              className="inline-flex items-center gap-2 bg-secondary-400 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-secondary-500 transition-colors text-sm">
              Daftar Sekarang <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/portal"
              className="inline-flex items-center gap-2 bg-primary-800 border border-primary-700 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-primary-700 transition-colors text-sm">
              Hubungi Admin
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
