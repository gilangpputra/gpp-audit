import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, Calendar, Tag } from 'lucide-react'
import { db } from '@shared/index'

function renderMarkdown(text: string): string {
  return text
    .replace(/^### (.+)$/gm, '<h3 class="text-lg font-semibold text-gray-900 mt-5 mb-2">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-xl font-bold text-gray-900 mt-6 mb-3">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-2xl font-bold text-gray-900 mt-6 mb-3">$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/_(.+?)_/g, '<em>$1</em>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" class="text-primary-600 underline hover:text-primary-700">$1</a>')
    .replace(/^> (.+)$/gm, '<blockquote class="border-l-4 border-primary-300 pl-4 italic text-gray-600 my-3">$1</blockquote>')
    .replace(/^- (.+)$/gm, '<li class="ml-4 list-disc text-gray-700">$1</li>')
    .replace(/^1\. (.+)$/gm, '<li class="ml-4 list-decimal text-gray-700">$1</li>')
    .replace(/\n\n/g, '</p><p class="mb-4 text-gray-700 leading-relaxed">')
    .replace(/\n/g, '<br />')
}

export function DetailArtikelPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()

  const artikel = db.artikel.find(a => a.slug === slug && a.status === 'published')

  if (!artikel) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-300 mb-2">404</p>
          <p className="text-gray-500 mb-4">Artikel tidak ditemukan</p>
          <Link to="/berita" className="text-primary-600 hover:underline text-sm">← Kembali ke Berita</Link>
        </div>
      </div>
    )
  }

  const kat = db.kategoriKonten.find(k => k.id === artikel.kategori_id)
  const penulis = db.staf.find(s => s.id === artikel.penulis_id)
  const tags = artikel.tag_ids.map(id => db.tagKonten.find(t => t.id === id)).filter(Boolean)
  const related = db.artikel.filter(a =>
    a.status === 'published' && a.id !== artikel.id && a.kategori_id === artikel.kategori_id
  ).slice(0, 3)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <button onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary-600">
            <ArrowLeft className="w-4 h-4" /> Kembali
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 mb-6">
          {artikel.gambar_sampul && (
            <img src={artikel.gambar_sampul} alt={artikel.judul} className="w-full h-64 object-cover" />
          )}
          <div className="p-6 md:p-8">
            {kat && (
              <span className="text-xs bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full mb-3 inline-block">{kat.nama}</span>
            )}
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-snug">{artikel.judul}</h1>
            {artikel.excerpt && (
              <p className="text-gray-500 mt-3 text-base leading-relaxed">{artikel.excerpt}</p>
            )}
            <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-gray-400">
              {penulis && <span className="font-medium text-gray-600">{penulis.nama}</span>}
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{artikel.published_at || artikel.updated_at}</span>
              <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{artikel.views.toLocaleString('id-ID')} views</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 mb-6">
          <div
            className="prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{
              __html: `<p class="mb-4 text-gray-700 leading-relaxed">${renderMarkdown(artikel.konten)}</p>`
            }}
          />
        </div>

        {tags.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap mb-6">
            <Tag className="w-4 h-4 text-gray-400" />
            {tags.map(tag => tag && (
              <span key={tag.id} className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full">{tag.nama}</span>
            ))}
          </div>
        )}

        {related.length > 0 && (
          <div>
            <h2 className="font-bold text-gray-900 mb-4">Artikel Terkait</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map(art => (
                <Link key={art.id} to={`/berita/${art.slug}`}
                  className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group">
                  {art.gambar_sampul ? (
                    <img src={art.gambar_sampul} alt={art.judul} className="w-full h-28 object-cover group-hover:scale-105 transition-transform" />
                  ) : (
                    <div className="w-full h-28 bg-primary-50 flex items-center justify-center">
                      <span className="text-2xl font-bold text-primary-200">{art.judul[0]}</span>
                    </div>
                  )}
                  <div className="p-3">
                    <p className="text-sm font-medium text-gray-900 group-hover:text-primary-600 line-clamp-2">{art.judul}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
