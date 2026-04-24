import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Newspaper, Megaphone, Image as ImageIcon, BookOpen, Award, Home, Star, Users, Heart, Zap, Globe, Shield, Calendar, GraduationCap, Building2, Quote, ChevronLeft, ChevronRight } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { db } from '@shared/index'

const ICON_MAP: Record<string, LucideIcon> = {
  BookOpen, Award, Home, Star, Users, Heart, Zap, Globe, Shield,
  Newspaper, Megaphone, Calendar, GraduationCap, Building2,
}

function BannerHero() {
  const activeBanners = db.bannerCMS
    .filter(b => b.status === 'active')
    .sort((a, b) => (b.tanggal_mulai ?? '').localeCompare(a.tanggal_mulai ?? ''))
  const banner = activeBanners[0]
  const config = db.siteConfig[0]

  const bg = banner
    ? `linear-gradient(rgba(10,40,20,0.75), rgba(10,40,20,0.82)), url(${banner.gambar_url}) center/cover no-repeat`
    : undefined

  return (
    <section
      className="relative overflow-hidden min-h-[560px] flex items-center bg-primary-900"
      style={bg ? { background: bg } : undefined}
    >
      {!banner && (
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700" />
      )}
      <div className="relative z-10 max-w-4xl mx-auto px-4 py-24 text-center text-white">
        <p className="font-arabic text-3xl md:text-4xl text-white/60 mb-6">
          بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
        </p>
        <h1 className="font-serif text-4xl md:text-5xl font-bold leading-tight mb-5">
          {banner?.judul ?? 'Membentuk Generasi Qurani, Berakhlak Mulia, dan Berwawasan Luas'}
        </h1>
        <p className="text-lg text-white/70 mb-10 max-w-2xl mx-auto leading-relaxed">
          {banner?.teks ?? `Selamat datang di ${config?.nama_pesantren ?? 'Pesantren Madinatunnajah'}. Kami berkomitmen menyeimangkan pendidikan Islam modern yang memadukan nilai-nilai inklusif dengan tantangan kontemporer.`}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/penerimaan"
            className="inline-flex items-center gap-2 bg-secondary-400 text-white font-semibold px-6 py-3 rounded-xl hover:bg-secondary-500 transition-colors">
            Pendaftaran Santri Baru <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/halaman/tentang-kami"
            className="inline-flex items-center gap-2 border border-white/30 text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/10 transition-colors">
            Pelajari Kurikulum
          </Link>
        </div>
      </div>
    </section>
  )
}

export function HomePage() {
  const artikelTerbaru = db.artikel
    .filter(a => a.status === 'published')
    .sort((a, b) => (b.published_at ?? b.updated_at).localeCompare(a.published_at ?? a.updated_at))
    .slice(0, 3)

  const today = new Date().toISOString().slice(0, 10)
  const pengumumanTerbaru = db.pengumumanCMS
    .filter(p => {
      if (p.status !== 'published') return false
      if (p.tanggal_berlaku && p.tanggal_berlaku < today) return false
      return true
    })
    .sort((a, b) => (b.published_at ?? '').localeCompare(a.published_at ?? ''))
    .slice(0, 3)

  const albumTerbaru = db.albumGaleri.filter(a => a.status === 'aktif').slice(0, 3)

  function coverAlbum(albumId: string) {
    const album = db.albumGaleri.find(a => a.id === albumId)
    if (album?.cover_photo_id) return db.fotoGaleri.find(f => f.id === album.cover_photo_id)?.url
    return db.fotoGaleri.find(f => f.album_id === albumId && !f.deleted_at)?.url
  }

  const gelombangAktif = db.gelombang.find(g => g.status === 'BUKA')
  const statistik = db.statistikPesantren.filter(s => s.aktif).sort((a, b) => a.urutan - b.urutan)
  const keunggulan = db.keunggulanPesantren.filter(k => k.aktif).sort((a, b) => a.urutan - b.urutan)
  const testimoni = db.testimoniPesantren.filter(t => t.aktif).sort((a, b) => a.urutan - b.urutan)

  return (
    <div className="bg-white">

      {/* 1 — Hero */}
      <BannerHero />

      {/* 2 — Statistik */}
      {statistik.length > 0 && (
        <section className="py-12 px-4 bg-primary-800">
          <div className="max-w-5xl mx-auto">
            <div className={`grid gap-8 ${statistik.length <= 2 ? 'sm:grid-cols-2' : statistik.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-4 md:grid-cols-5'}`}>
              {statistik.map(s => {
                const Icon = ICON_MAP[s.icon_name] ?? Star
                return (
                  <div key={s.id} className="text-center">
                    <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <p className="text-4xl font-bold text-white leading-none">{s.nilai}</p>
                    <p className="text-white/60 text-xs mt-2 uppercase tracking-wider">{s.label}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* 3 — Keunggulan */}
      {keunggulan.length > 0 && (
        <section className="py-20 px-4 bg-white">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">Keunggulan Kami</p>
              <h2 className="font-serif text-2xl md:text-3xl font-bold text-gray-900">
                Mengapa {db.siteConfig[0]?.nama_pesantren ?? 'Pesantren Madinatunnajah'}?
              </h2>
              <div className="flex justify-center gap-1.5 mt-4">
                <div className="h-0.5 w-8 bg-primary-700 rounded-full" />
                <div className="h-0.5 w-4 bg-secondary-400 rounded-full" />
                <div className="h-0.5 w-2 bg-gray-200 rounded-full" />
              </div>
            </div>
            <div className={`grid gap-8 ${keunggulan.length === 2 ? 'sm:grid-cols-2' : keunggulan.length >= 3 ? 'sm:grid-cols-3' : ''}`}>
              {keunggulan.map(k => {
                const Icon = ICON_MAP[k.icon_name] ?? BookOpen
                return (
                  <div key={k.id} className="text-center px-4 py-6">
                    <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-5">
                      <Icon className="w-7 h-7 text-primary-700" />
                    </div>
                    <h3 className="font-serif font-bold text-gray-900 text-lg mb-2">{k.judul}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{k.deskripsi}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* 4 — Testimoni */}
      {testimoni.length > 0 && (
        <section className="py-20 px-4 bg-gray-50">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-xs uppercase tracking-widest text-primary-700 font-semibold mb-1">Kata Mereka</p>
                <h2 className="font-serif text-2xl font-bold text-gray-900">Kesan Alumni & Orang Tua</h2>
              </div>
              <div className="flex gap-2">
                <button className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-400 hover:border-primary-600 hover:text-primary-600 transition-colors">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-400 hover:border-primary-600 hover:text-primary-600 transition-colors">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className={`grid gap-6 ${testimoni.length === 1 ? '' : testimoni.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
              {testimoni.map(t => (
                <div key={t.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col">
                  <Quote className="w-7 h-7 text-primary-200 mb-4 shrink-0" />
                  <p className="text-sm text-gray-600 leading-relaxed flex-1 italic">"{t.kutipan}"</p>
                  <div className="flex items-center gap-3 mt-5 pt-4 border-t border-gray-100">
                    {t.foto_url ? (
                      <img src={t.foto_url} alt={t.nama} className="w-10 h-10 rounded-full object-cover shrink-0" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center shrink-0">
                        <span className="text-primary-700 font-bold text-sm">{t.nama.charAt(0)}</span>
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{t.nama}</p>
                      <p className="text-xs text-gray-400">{t.peran}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5 — Galeri */}
      {albumTerbaru.length > 0 && (
        <section className="py-16 px-4 bg-white">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-serif text-2xl font-bold text-gray-900">Galeri Kehidupan Pesantren</h2>
              <Link to="/galeri" className="flex items-center gap-1 text-sm text-primary-700 font-medium hover:underline">
                Lihat Selengkapnya <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              {albumTerbaru.map(album => {
                const cover = coverAlbum(album.id)
                return (
                  <Link key={album.id} to={`/galeri/${album.id}`} className="block rounded-2xl overflow-hidden group">
                    {cover ? (
                      <img src={cover} alt={album.nama}
                        className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-52 bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
                        <ImageIcon className="w-8 h-8 text-primary-300" />
                      </div>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* 6 — CTA Pendaftaran */}
      <section className="py-14 px-4 bg-primary-800">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-white">
            <h2 className="font-serif text-2xl font-bold mb-1">
              {gelombangAktif ? 'Pendaftaran Santri Baru Masih Dibuka!' : 'Bergabung dengan Pesantren Madinatunnajah'}
            </h2>
            <p className="text-primary-200 text-sm leading-relaxed">
              {gelombangAktif
                ? 'Bergabunglah bersama santri lainnya untuk masa depan gemilang dan berakhlak.'
                : 'Pendaftaran akan segera dibuka. Persiapkan dokumen Anda sekarang.'}
            </p>
          </div>
          <div className="flex gap-3 shrink-0">
            <Link to="/penerimaan"
              className="inline-flex items-center gap-2 bg-secondary-400 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-secondary-500 transition-colors text-sm">
              Daftar Sekarang
            </Link>
            <Link to="/penerimaan"
              className="inline-flex items-center gap-2 border border-white/30 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-white/10 transition-colors text-sm">
              Unduh Prospek
            </Link>
          </div>
        </div>
      </section>

      {/* 7 — Berita Terbaru */}
      {artikelTerbaru.length > 0 && (
        <section className="py-20 px-4 bg-white">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-10">
              <p className="text-xs uppercase tracking-widest text-gray-400 mb-1">Informasi Terkini</p>
              <h2 className="font-serif text-2xl md:text-3xl font-bold text-gray-900">Berita Terbaru</h2>
            </div>
            <div className="grid sm:grid-cols-3 gap-6">
              {artikelTerbaru.map(art => {
                const kat = db.kategoriKonten.find(k => k.id === art.kategori_id)
                return (
                  <Link key={art.id} to={`/berita/${art.slug}`}
                    className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-shadow group">
                    {art.gambar_sampul ? (
                      <img src={art.gambar_sampul} alt={art.judul}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-48 bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center">
                        <Newspaper className="w-8 h-8 text-primary-200" />
                      </div>
                    )}
                    <div className="p-5">
                      {kat && (
                        <span className="text-xs bg-secondary-50 text-secondary-500 px-2.5 py-0.5 rounded-full mb-3 inline-block font-medium uppercase tracking-wide">
                          {kat.nama}
                        </span>
                      )}
                      <h3 className="font-semibold text-gray-900 line-clamp-2 text-sm leading-snug mb-2">
                        {art.judul}
                      </h3>
                      <p className="text-xs text-gray-400 mb-3">{art.published_at ?? art.updated_at}</p>
                      <span className="text-xs font-semibold text-primary-700 flex items-center gap-1">
                        Baca <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* 8 — Pengumuman Terbaru */}
      {pengumumanTerbaru.length > 0 && (
        <section className="py-16 px-4 bg-gray-50">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-primary-700" />
                <h2 className="font-serif text-xl font-bold text-gray-900">Pengumuman Terkini</h2>
              </div>
              <Link to="/pengumuman" className="flex items-center gap-1 text-sm text-primary-700 font-medium hover:underline">
                Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="space-y-3">
              {pengumumanTerbaru.map(p => {
                const tgl = p.published_at ? new Date(p.published_at) : null
                return (
                  <Link key={p.id} to={`/pengumuman/${p.id}`}
                    className="flex items-start gap-4 bg-white rounded-xl p-4 border border-gray-100 hover:border-primary-100 hover:shadow-sm transition-all group">
                    {tgl ? (
                      <div className="w-12 h-12 bg-primary-700 rounded-xl flex flex-col items-center justify-center shrink-0 text-white">
                        <span className="text-lg font-bold leading-none">{tgl.getDate()}</span>
                        <span className="text-[10px] uppercase mt-0.5">
                          {tgl.toLocaleDateString('id-ID', { month: 'short' })}
                        </span>
                      </div>
                    ) : (
                      <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center shrink-0">
                        <Megaphone className="w-5 h-5 text-primary-600" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 group-hover:text-primary-700 text-sm line-clamp-1">{p.judul}</p>
                      <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
                        {p.konten?.replace(/<[^>]+>/g, '').slice(0, 90)}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-primary-500 shrink-0 mt-1" />
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}

    </div>
  )
}
