import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Calendar, Search, Star, ChevronLeft, ChevronRight } from 'lucide-react'
import { db } from '@shared/index'

export function BeritaPage() {
  const [search, setSearch] = useState('')
  const [filterKategori, setFilterKategori] = useState('all')

  const published = db.artikel.filter(a => a.status === 'published')
  const featured = published.filter(a => a.is_featured)[0]

  const list = published.filter(a => {
    if (featured && a.id === featured.id) return false
    const matchSearch = !search || a.judul.toLowerCase().includes(search.toLowerCase())
    const matchKat = filterKategori === 'all' || a.kategori_id === filterKategori
    return matchSearch && matchKat
  }).sort((a, b) => b.updated_at.localeCompare(a.updated_at))

  const kategoriAktif = db.kategoriKonten.filter(k => k.isAktif)

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <div className="max-w-6xl mx-auto px-4 pt-12 pb-8">
        <h1 className="text-4xl font-bold text-gray-900">Berita & Artikel</h1>
        <p className="text-gray-500 mt-2 max-w-md">
          Ikuti perkembangan terbaru, kegiatan santri, dan artikel inspiratif dari komunitas Pesantren Madinatunnajah Ciawi.
        </p>
      </div>

      <div className="max-w-6xl mx-auto px-4 space-y-8 pb-16">
        {/* Featured */}
        {featured && (
          <Link to={`/berita/${featured.slug}`}
            className="block bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-shadow group">
            <div className="md:grid md:grid-cols-2">
              {/* Image */}
              <div className="relative">
                {featured.gambar_sampul ? (
                  <img src={featured.gambar_sampul} alt={featured.judul}
                    className="w-full h-64 md:h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-64 md:h-full bg-primary-50 flex items-center justify-center">
                    <span className="text-6xl font-bold text-primary-100">{featured.judul[0]}</span>
                  </div>
                )}
                <span className="absolute top-4 left-4 flex items-center gap-1 text-xs bg-secondary-400 text-white px-2.5 py-1 rounded-full font-semibold shadow">
                  <Star className="w-3 h-3" fill="currentColor" /> Unggulan
                </span>
              </div>

              {/* Content */}
              <div className="p-8 flex flex-col justify-center">
                {db.kategoriKonten.find(k => k.id === featured.kategori_id) && (
                  <p className="text-xs font-bold uppercase tracking-widest text-primary-600 mb-3">
                    {db.kategoriKonten.find(k => k.id === featured.kategori_id)?.nama}
                  </p>
                )}
                <h2 className="font-serif text-2xl md:text-3xl font-bold text-gray-900 group-hover:text-primary-700 transition-colors leading-snug mb-3">
                  {featured.judul}
                </h2>
                {featured.excerpt && (
                  <p className="text-sm text-gray-500 line-clamp-3 leading-relaxed mb-5">{featured.excerpt}</p>
                )}
                <div className="flex items-center gap-5 text-xs text-gray-400">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(featured.published_at || featured.updated_at)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5" />
                    {featured.views.toLocaleString('id-ID')} Views
                  </span>
                </div>
              </div>
            </div>
          </Link>
        )}

        {/* Filters + Search */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={() => setFilterKategori('all')}
              className={`px-4 py-2 text-sm rounded-full font-medium transition-colors ${filterKategori === 'all' ? 'bg-primary-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              Semua
            </button>
            {kategoriAktif.map(k => (
              <button key={k.id} onClick={() => setFilterKategori(k.id)}
                className={`px-4 py-2 text-sm rounded-full font-medium transition-colors ${filterKategori === k.id ? 'bg-primary-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                {k.nama}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Cari berita..."
              className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary-200 w-52" />
          </div>
        </div>

        {/* Grid */}
        {list.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-lg font-medium">Tidak ada artikel ditemukan</p>
            <p className="text-sm mt-1">Coba kata kunci atau kategori lain</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.map(art => {
              const kat = db.kategoriKonten.find(k => k.id === art.kategori_id)
              return (
                <Link key={art.id} to={`/berita/${art.slug}`}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all group border border-gray-100">
                  <div className="relative overflow-hidden">
                    {art.gambar_sampul ? (
                      <img src={art.gambar_sampul} alt={art.judul}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-48 bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center">
                        <span className="text-5xl font-bold text-primary-200">{art.judul[0]}</span>
                      </div>
                    )}
                    {kat && (
                      <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider bg-primary-700 text-white px-2.5 py-1 rounded">
                        {kat.nama}
                      </span>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="font-semibold text-gray-900 group-hover:text-primary-700 transition-colors line-clamp-2 leading-snug mb-3">
                      {art.judul}
                    </h3>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3 h-3" />
                        {formatDate(art.published_at || art.updated_at)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {art.views >= 1000
                          ? `${(art.views / 1000).toFixed(1)}k`
                          : art.views.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}

        {/* Pagination */}
        {list.length > 0 && (
          <div className="flex items-center justify-center gap-1 pt-4">
            <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-50 transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            {[1, 2, 3].map(p => (
              <button key={p}
                className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${p === 1 ? 'bg-primary-700 text-white' : 'border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                {p}
              </button>
            ))}
            <span className="w-8 h-8 flex items-center justify-center text-gray-400 text-sm">…</span>
            <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
              12
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-50 transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
