import { useState, useMemo } from 'react'
import { Calendar } from 'lucide-react'
import { db } from '@shared/index'
import type { TipeEvent } from '@shared/types'

const TIPE_COLORS: Record<TipeEvent, string> = {
  LIBUR:    'bg-red-100 text-red-700',
  UJIAN:    'bg-blue-100 text-blue-700',
  KEGIATAN: 'bg-emerald-100 text-emerald-700',
  LAINNYA:  'bg-gray-100 text-gray-600',
}

const TIPE_OPTIONS: (TipeEvent | 'SEMUA')[] = ['SEMUA', 'LIBUR', 'UJIAN', 'KEGIATAN', 'LAINNYA']

export function KalenderSantriPage() {
  const today = new Date().toISOString().split('T')[0]
  const [filterTipe, setFilterTipe] = useState<TipeEvent | 'SEMUA'>('SEMUA')

  // Get active tahun ajaran
  const activeTA = useMemo(() => db.tahunAjaran.find(ta => ta.status === 'AKTIF'), [])

  const events = useMemo(() => {
    if (!activeTA) return []
    return db.eventKalender
      .filter(e => {
        if (e.tahunAjaranId !== activeTA.id) return false
        if (filterTipe !== 'SEMUA' && e.tipe !== filterTipe) return false
        return true
      })
      .sort((a, b) => a.tanggalMulai.localeCompare(b.tanggalMulai))
  }, [activeTA, filterTipe])

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-gray-900">Kalender Akademik</h1>
        <p className="text-sm text-gray-500">
          {activeTA ? `Tahun Ajaran ${activeTA.nama}` : 'Tidak ada tahun ajaran aktif'}
        </p>
      </div>

      {/* Filter tipe */}
      <div className="flex gap-2 flex-wrap">
        {TIPE_OPTIONS.map(tipe => (
          <button
            key={tipe}
            onClick={() => setFilterTipe(tipe)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              filterTipe === tipe
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {tipe === 'SEMUA' ? 'Semua' : tipe}
          </button>
        ))}
      </div>

      {/* Event list */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {events.length === 0 ? (
          <div className="py-12 text-center">
            <Calendar className="w-10 h-10 text-gray-200 mx-auto mb-2" />
            <p className="text-gray-400 text-sm">Tidak ada event ditemukan.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {events.map(e => {
              const isToday = e.tanggalMulai <= today && e.tanggalSelesai >= today
              const tglMulai = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(new Date(e.tanggalMulai))
              const tglSelesai = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(e.tanggalSelesai))
              const sameDay = e.tanggalMulai === e.tanggalSelesai

              return (
                <div
                  key={e.id}
                  className={`px-4 py-3 flex items-center gap-4 ${isToday ? 'bg-emerald-50' : ''}`}
                >
                  <div className="text-center w-12 shrink-0">
                    <p className="text-lg font-bold text-gray-800 leading-tight">
                      {new Date(e.tanggalMulai).getDate()}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(new Date(e.tanggalMulai))}
                    </p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className={`text-sm font-medium ${isToday ? 'text-emerald-800' : 'text-gray-800'}`}>
                        {e.nama}
                      </p>
                      {isToday && <span className="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded font-medium">Hari ini</span>}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {sameDay ? tglSelesai : `${tglMulai} — ${tglSelesai}`}
                    </p>
                    {e.keterangan && <p className="text-xs text-gray-400 mt-0.5 truncate">{e.keterangan}</p>}
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${TIPE_COLORS[e.tipe]}`}>
                    {e.tipe}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
