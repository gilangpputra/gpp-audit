import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Calendar, Paperclip, Megaphone } from 'lucide-react'
import { db } from '@shared/index'

const AUDIENS_LABEL: Record<string, string> = { umum: 'Umum', santri: 'Santri', orang_tua: 'Orang Tua' }
const AUDIENS_COLOR: Record<string, string> = {
  umum: 'bg-gray-100 text-gray-600',
  santri: 'bg-blue-100 text-blue-700',
  orang_tua: 'bg-purple-100 text-purple-700',
}

export function DetailPengumumanPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const pengumuman = db.pengumumanCMS.find(p => p.id === id && p.status === 'published')

  if (!pengumuman) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-300 mb-2">404</p>
          <p className="text-gray-500 mb-4">Pengumuman tidak ditemukan</p>
          <Link to="/pengumuman" className="text-primary-600 hover:underline text-sm">← Kembali ke Pengumuman</Link>
        </div>
      </div>
    )
  }

  const isExpired = pengumuman.tanggal_berlaku && pengumuman.tanggal_berlaku < new Date().toISOString().slice(0, 10)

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
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
          {/* Header */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
              <Megaphone className="w-5 h-5 text-primary-600" />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${AUDIENS_COLOR[pengumuman.target_audiens]}`}>
                {AUDIENS_LABEL[pengumuman.target_audiens]}
              </span>
              {isExpired && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-600 font-medium">Kedaluwarsa</span>
              )}
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 leading-snug mb-4">{pengumuman.judul}</h1>

          <div className="flex items-center gap-4 text-xs text-gray-400 mb-6 pb-6 border-b border-gray-100">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {pengumuman.published_at || pengumuman.updated_at}
            </span>
            {pengumuman.tanggal_berlaku && (
              <span className={isExpired ? 'text-orange-500' : 'text-gray-400'}>
                Berlaku s/d {pengumuman.tanggal_berlaku}
              </span>
            )}
          </div>

          {/* Content */}
          <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap">
            {pengumuman.konten}
          </div>

          {/* Lampiran */}
          {pengumuman.lampiran_nama && (
            <div className="mt-6 pt-6 border-t border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Lampiran</h3>
              <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
                <Paperclip className="w-4 h-4 text-gray-400 shrink-0" />
                <span className="text-sm text-gray-700 flex-1">{pengumuman.lampiran_nama}</span>
                <span className="text-xs text-gray-400 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded">Simulasi</span>
              </div>
              <p className="text-xs text-gray-400 mt-1.5">Unduh lampiran tersedia di versi produksi.</p>
            </div>
          )}
        </div>

        {/* Back link */}
        <div className="mt-6 text-center">
          <Link to="/pengumuman" className="text-sm text-primary-600 hover:underline">
            ← Lihat semua pengumuman
          </Link>
        </div>
      </div>
    </div>
  )
}
