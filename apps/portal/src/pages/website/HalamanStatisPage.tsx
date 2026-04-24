import { useParams, Link, Navigate } from 'react-router-dom'
import { ArrowRight, BookOpen, ChevronRight, FileText, FlaskConical } from 'lucide-react'
import { db } from '@shared/index'

function renderMarkdown(text: string) {
  return text
    .replace(/^# (.+)$/gm, '<h1 class="text-2xl font-bold text-gray-900 mt-6 mb-3">$1</h1>')
    .replace(/^## (.+)$/gm, '<h2 class="text-xl font-bold text-gray-800 mt-5 mb-2">$1</h2>')
    .replace(/^### (.+)$/gm, '<h3 class="text-lg font-semibold text-gray-700 mt-4 mb-2">$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/_(.+?)_/g, '<em>$1</em>')
    .replace(/^- (.+)$/gm, '<li class="ml-4 list-disc">$1</li>')
    .replace(/^> (.+)$/gm, '<blockquote class="border-l-4 border-primary-300 pl-4 italic text-gray-600 my-3">$1</blockquote>')
    .replace(/\n\n/g, '</p><p class="text-gray-700 leading-relaxed my-3">')
    .replace(/\n/g, '<br />')
}

export function HalamanStatisPage() {
  const { slug, parent } = useParams<{ slug: string; parent: string }>()

  const redirect = db.redirectsCMS.find(r => {
    const pathToCheck = parent ? `/${parent}/${slug}` : `/${slug}`
    return r.from_url === pathToCheck || r.from_url === `/halaman/${pathToCheck}`
  })

  if (redirect) {
    const dest = redirect.to_url.startsWith('/halaman') ? redirect.to_url : `/halaman${redirect.to_url}`
    return <Navigate to={dest} replace />
  }

  let halaman = null
  if (parent && slug) {
    const parentPage = db.halamanStatis.find(h => !h.parent_id && h.slug === parent && h.status === 'published')
    if (parentPage) {
      halaman = db.halamanStatis.find(h => h.parent_id === parentPage.id && h.slug === slug && h.status === 'published')
    }
  } else if (slug) {
    halaman = db.halamanStatis.find(h => !h.parent_id && h.slug === slug && h.status === 'published')
  }

  if (!halaman) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center text-gray-400 max-w-md px-4">
          <FileText className="w-14 h-14 mx-auto mb-4 text-gray-300" />
          <h1 className="text-2xl font-bold text-gray-700 mb-2">Halaman tidak ditemukan</h1>
          <p className="text-sm text-gray-500 mb-6">Halaman yang Anda cari tidak tersedia atau belum dipublikasikan.</p>
          <Link to="/" className="inline-flex items-center gap-2 bg-primary-700 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-primary-800">
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    )
  }

  const parentPage = halaman.parent_id
    ? db.halamanStatis.find(h => h.id === halaman!.parent_id)
    : null

  const children = !halaman.parent_id
    ? db.halamanStatis.filter(h => h.parent_id === halaman!.id && h.status === 'published')
    : []

  const isLeafPage = children.length === 0

  return (
    <div className="bg-white min-h-screen">
      {/* Breadcrumb */}
      <div className="max-w-6xl mx-auto px-4 pt-6">
        <nav className="flex items-center gap-1.5 text-sm text-gray-500">
          <Link to="/" className="hover:text-primary-600">Beranda</Link>
          {parentPage && (
            <>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link to={`/halaman/${parentPage.slug}`} className="hover:text-primary-600">{parentPage.judul}</Link>
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-gray-800 font-medium">{halaman.judul}</span>
        </nav>
      </div>

      {/* Header */}
      <div className="max-w-6xl mx-auto px-4 pt-5 pb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">{halaman.judul}</h1>
          {(halaman as any).meta_desc && (
            <p className="text-gray-500 text-sm">{(halaman as any).meta_desc}</p>
          )}
        </div>
        {halaman.published_at && (
          <div className="flex items-center gap-1.5 text-xs text-gray-400 border border-gray-200 rounded-full px-3 py-1.5 shrink-0">
            <span>📅</span> Terakhir diperbarui: {halaman.published_at}
          </div>
        )}
      </div>
      <div className="max-w-6xl mx-auto px-4">
        <hr className="border-gray-100" />
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex gap-8 items-start">
          {/* Main */}
          <div className="flex-1 min-w-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {/* Cover */}
              {(halaman as any).gambar_sampul ? (
                <img src={(halaman as any).gambar_sampul} alt={halaman.judul}
                  className="w-full h-64 object-cover" />
              ) : (
                <div className="w-full h-52 bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 flex items-center justify-center">
                  <span className="text-white/20 font-serif text-6xl font-bold select-none">
                    {halaman.judul[0]}
                  </span>
                </div>
              )}

              <div className="p-8">
                {halaman.konten ? (
                  <div
                    className="prose prose-sm max-w-none text-gray-700 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: `<p class="text-gray-700 leading-relaxed my-3">${renderMarkdown(halaman.konten)}</p>` }}
                  />
                ) : (
                  <p className="text-gray-400 italic">Konten belum tersedia.</p>
                )}

                {/* Feature cards — shown for leaf pages as a template element */}
                {isLeafPage && (
                  <div className="grid grid-cols-2 gap-4 mt-8">
                    <div className="bg-gray-50 rounded-xl p-5">
                      <BookOpen className="w-6 h-6 text-primary-600 mb-3" />
                      <h3 className="font-serif font-semibold text-gray-900 mb-1">Tahfidz Quran</h3>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        Program akselerasi menghafal Al-Quran dengan metode mutqin dan bimbingan asatidz berpengalaman.
                      </p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-5">
                      <FlaskConical className="w-6 h-6 text-primary-600 mb-3" />
                      <h3 className="font-serif font-semibold text-gray-900 mb-1">Modern Science</h3>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        Laboratorium bahasa dan sains lengkap untuk menunjang kompetensi akademik santri.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="w-56 shrink-0 space-y-4 sticky top-24">
            {/* Child pages nav */}
            {children.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">Di Halaman Ini</p>
                <div className="space-y-0.5">
                  {children.map(child => (
                    <Link key={child.id}
                      to={`/halaman/${halaman!.slug}/${child.slug}`}
                      className="flex items-center justify-between text-sm text-gray-700 hover:text-primary-600 py-2 px-2 rounded-lg hover:bg-primary-50 transition-colors">
                      {child.judul}
                      <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* CTA Card */}
            <div className="bg-primary-700 rounded-2xl p-5 text-white relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="font-serif font-bold text-lg mb-2 leading-tight">Ingin Bergabung?</h3>
                <p className="text-primary-200 text-xs leading-relaxed mb-4">
                  Dapatkan pengalaman pendidikan terbaik untuk putra-putri Anda.
                </p>
                <Link to="/penerimaan"
                  className="inline-flex items-center gap-1.5 bg-secondary-400 text-white text-xs font-semibold px-4 py-2 rounded-lg hover:bg-secondary-500 transition-colors">
                  Daftar Sekarang <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-primary-600 rounded-full opacity-40" />
              <div className="absolute -right-2 -top-4 w-14 h-14 bg-primary-800 rounded-full opacity-30" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
