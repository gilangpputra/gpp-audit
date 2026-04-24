import { useSearchParams } from 'react-router-dom'
import { db } from '@shared/index'
import { Users, School, BookOpen, CalendarCheck, ChevronRight, AlertTriangle } from 'lucide-react'

function KpiCard({ label, value, sub, icon: Icon, color }: {
  label: string; value: string | number; sub?: string
  icon: React.ElementType; color: string
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-start gap-3">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

export function DashboardAkademikPage() {
  const [, setSearchParams] = useSearchParams()

  // Cari tahun ajaran dan semester aktif
  const taAktif = db.tahunAjaran.find(ta => ta.status === 'AKTIF')
  const semesterAktif = taAktif?.semesters.find(s => s.status === 'AKTIF')

  // KPI
  const totalSantriAktif = db.masterSantri.filter(s => s.status === 'AKTIF').length
  const kelasAktif = taAktif
    ? db.kelas.filter(k => k.isActive && k.tahunAjaranId === taAktif.id).length
    : 0
  const totalMapel = db.mataPelajaran.filter(m => m.isActive).length

  // Pengajaran semester ini
  const assignments = semesterAktif
    ? db.pengajaranAssignment.filter(pa => pa.isActive && pa.semesterId === semesterAktif.id)
    : []

  // Event bulan ini
  const now = new Date()
  const thisYear  = now.getFullYear()
  const thisMonth = now.getMonth()
  const eventsThisMonth = db.eventKalender.filter(ev => {
    const mulai  = new Date(ev.tanggalMulai)
    const selesai = new Date(ev.tanggalSelesai)
    return (
      (mulai.getFullYear() === thisYear && mulai.getMonth() === thisMonth) ||
      (selesai.getFullYear() === thisYear && selesai.getMonth() === thisMonth) ||
      (mulai <= now && selesai >= now)
    )
  })

  const tipeBadge: Record<string, string> = {
    LIBUR:    'bg-red-100 text-red-700',
    UJIAN:    'bg-yellow-100 text-yellow-700',
    KEGIATAN: 'bg-blue-100 text-blue-700',
    LAINNYA:  'bg-gray-100 text-gray-600',
  }

  if (!taAktif) {
    return (
      <div>
        <h1 className="text-xl font-bold text-gray-900 mb-4">Dashboard Akademik</h1>
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-yellow-800">Belum ada Tahun Ajaran aktif</p>
            <p className="text-sm text-yellow-700 mt-0.5">
              Buat di menu{' '}
              <button
                className="underline font-medium"
                onClick={() => setSearchParams({ section: 'master', sub: 'tahun-ajaran' })}>
                Master Data › Tahun Ajaran
              </button>
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-900">Dashboard Akademik</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          {taAktif.nama} · {semesterAktif?.nama ?? 'Belum ada semester aktif'}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard
          label="Santri Aktif"
          value={totalSantriAktif}
          icon={Users}
          color="bg-blue-50 text-blue-600"
        />
        <KpiCard
          label="Kelas Aktif"
          value={kelasAktif}
          sub={taAktif.nama}
          icon={School}
          color="bg-green-50 text-green-600"
        />
        <KpiCard
          label="Mata Pelajaran"
          value={totalMapel}
          icon={BookOpen}
          color="bg-purple-50 text-purple-600"
        />
        <KpiCard
          label="Semester Aktif"
          value={semesterAktif ? semesterAktif.tipe : '—'}
          sub={semesterAktif?.nama}
          icon={CalendarCheck}
          color="bg-amber-50 text-amber-600"
        />
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pengajaran Semester Ini */}
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-900 text-sm">Pengajaran Semester Ini</h2>
            <button
              onClick={() => setSearchParams({ section: 'master', sub: 'pengajaran-manager' })}
              className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-0.5">
              Lihat Semua <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          {assignments.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">Belum ada assignment pengajaran</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-2 pr-3 font-medium text-gray-500">Kelas</th>
                    <th className="text-left py-2 pr-3 font-medium text-gray-500">Mapel</th>
                    <th className="text-left py-2 pr-3 font-medium text-gray-500">Guru</th>
                    <th className="text-right py-2 font-medium text-gray-500">Jam</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.slice(0, 10).map(pa => {
                    const kelas  = db.kelas.find(k => k.id === pa.kelasId)
                    const mapel  = db.mataPelajaran.find(m => m.id === pa.mataPelajaranId)
                    const guru   = db.staf.find(s => s.id === pa.guruId)
                    return (
                      <tr key={pa.id} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="py-2 pr-3 font-medium text-gray-800">{kelas?.nama ?? '-'}</td>
                        <td className="py-2 pr-3 text-gray-600">{mapel?.nama ?? '-'}</td>
                        <td className="py-2 pr-3 text-gray-600">{guru?.nama ?? '-'}</td>
                        <td className="py-2 text-right text-gray-600">{pa.jamPerMinggu}×</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Kalender Bulan Ini */}
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-900 text-sm">
              Kalender Bulan Ini
            </h2>
            <button
              onClick={() => setSearchParams({ section: 'master', sub: 'kalender' })}
              className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-0.5">
              Lihat Kalender <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          {eventsThisMonth.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">Tidak ada event bulan ini</p>
          ) : (
            <div className="space-y-2">
              {eventsThisMonth.map(ev => (
                <div key={ev.id} className="flex items-start gap-2.5">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full mt-0.5 shrink-0 ${tipeBadge[ev.tipe] ?? tipeBadge.LAINNYA}`}>
                    {ev.tipe}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{ev.nama}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(ev.tanggalMulai).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                      {ev.tanggalMulai !== ev.tanggalSelesai && (
                        <> – {new Date(ev.tanggalSelesai).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</>
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
