import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, CalendarX2, ChevronRight, ChevronLeft, FileText, Megaphone, Search } from 'lucide-react'
import { db } from '@shared/index'

const AUDIENS_LABEL: Record<string, string> = { umum: 'Umum', santri: 'Santri', orang_tua: 'Orang Tua' }
const AUDIENS_BADGE: Record<string, string> = {
  umum: 'border border-gray-400 text-gray-600',
  santri: 'border border-teal-500 text-teal-700',
  orang_tua: 'border border-purple-400 text-purple-700',
}

export function PengumumanPage() {
  const [search, setSearch] = useState('')
  const [filterAudiens, setFilterAudiens] = useState<string>('all')
  const today = new Date().toISOString().slice(0, 10)

  const list = db.pengumumanCMS.filter(p => {
    if (p.status !== 'published') return false
    const matchSearch = !search || p.judul.toLowerCase().includes(search.toLowerCase())
    const matchAudiens = filterAudiens === 'all' || p.target_audiens === filterAudiens
    return matchSearch && matchAudiens
  }).sort((a, b) => b.updated_at.localeCompare(a.updated_at))

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Header */}
      <div className="py-14 flex flex-col items-center text-center px-4">
        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mb-4">
          <Megaphone className="w-8 h-8 text-primary-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Pusat Pengumuman</h1>
        <p className="text-gray-500 mt-2 max-w-sm text-sm leading-relaxed">
          Informasi terbaru seputar kegiatan akademik, pendaftaran santri baru, dan agenda pesantren.
        </p>
      </div>

      <div className="max-w-2xl mx-auto px-4 pb-16 space-y-5">
        {/* Search + Filter */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Cari judul pengumuman..."
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:bg-white transition-colors" />
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-sm text-gray-500 font-medium shrink-0">Tampilkan:</span>
            <div className="flex gap-2 flex-wrap">
              {(['all', 'umum', 'santri', 'orang_tua'] as const).map(a => (
                <button key={a} onClick={() => setFilterAudiens(a)}
                  className={`px-4 py-1.5 text-sm rounded-full font-medium transition-colors ${filterAudiens === a ? 'bg-primary-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                  {a === 'all' ? 'Semua' : AUDIENS_LABEL[a]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* List */}
        {list.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-14 text-center text-gray-400">
            <Megaphone className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            <p className="font-medium">Tidak ada pengumuman saat ini</p>
          </div>
        ) : (
          <div className="space-y-3">
            {list.map(p => {
              const isExpired = !!p.tanggal_berlaku && p.tanggal_berlaku < today
              const isPenting = !!p.tanggal_berlaku && !isExpired
              return (
                <Link key={p.id} to={`/pengumuman/${p.id}`}
                  className="block bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-5 group">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded ${AUDIENS_BADGE[p.target_audiens]}`}>
                          {AUDIENS_LABEL[p.target_audiens]}
                        </span>
                        {isPenting && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-orange-100 text-orange-600 border border-orange-200">
                            Penting
                          </span>
                        )}
                        {isExpired && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-gray-100 text-gray-500 border border-gray-200">
                            Kedaluwarsa
                          </span>
                        )}
                      </div>
                      <h2 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-2">
                        {p.judul}
                      </h2>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-400 flex-wrap">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" /> Diposting: {p.published_at || p.updated_at}
                        </span>
                        {p.tanggal_berlaku && !isExpired && (
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" /> Berakhir: {p.tanggal_berlaku}
                          </span>
                        )}
                      </div>
                      {isExpired && p.tanggal_berlaku && (
                        <p className="flex items-center gap-1.5 text-xs text-red-500 mt-1.5">
                          <CalendarX2 className="w-3.5 h-3.5" /> Telah Berakhir: {p.tanggal_berlaku}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {p.lampiran_nama && (
                        <span className="flex items-center gap-1 text-xs bg-gray-50 text-gray-500 border border-gray-200 px-2.5 py-1.5 rounded-lg">
                          <FileText className="w-3.5 h-3.5" /> PDF
                        </span>
                      )}
                      <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-primary-400 transition-colors" />
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}

        {/* Pagination */}
        {list.length > 0 && (
          <div className="flex items-center justify-center gap-1 pt-2">
            <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-50 transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            {[1, 2, 3].map(n => (
              <button key={n} className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${n === 1 ? 'bg-primary-700 text-white' : 'border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                {n}
              </button>
            ))}
            <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-50 transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
