import { useNavigate } from 'react-router-dom'
import { FileText, Megaphone, Eye, Clock, CheckCircle, TrendingUp, Image, Globe, Activity } from 'lucide-react'
import { db } from '@shared/index'

function relativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'baru saja'
  if (mins < 60) return `${mins} menit lalu`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} jam lalu`
  const days = Math.floor(hours / 24)
  return `${days} hari lalu`
}

const AKSI_LABEL: Record<string, string> = {
  PUBLISH: 'Dipublikasikan', UNPUBLISH: 'Dicabut', APPROVE: 'Disetujui',
  REJECT: 'Ditolak', SUBMIT: 'Diajukan', EDIT: 'Diedit', DELETE: 'Dihapus',
  ARCHIVE: 'Diarsipkan', SCHEDULE: 'Dijadwalkan', UPLOAD: 'Diupload',
}
const AKSI_COLOR: Record<string, string> = {
  PUBLISH: 'bg-green-100 text-green-700', APPROVE: 'bg-green-100 text-green-700',
  REJECT: 'bg-red-100 text-red-600', DELETE: 'bg-red-100 text-red-600',
  SCHEDULE: 'bg-blue-100 text-blue-700', SUBMIT: 'bg-amber-100 text-amber-700',
  EDIT: 'bg-gray-100 text-gray-600', ARCHIVE: 'bg-slate-100 text-slate-500',
  UNPUBLISH: 'bg-orange-100 text-orange-600', UPLOAD: 'bg-purple-100 text-purple-700',
}

export function DashboardCMSPage() {
  const navigate = useNavigate()

  const totalArtikelPublished = db.artikel.filter(a => a.status === 'published').length
  const totalArtikelDraft = db.artikel.filter(a => a.status === 'draft').length
  const totalPengumumanPublished = db.pengumumanCMS.filter(p => p.status === 'published').length
  const totalHalamanPublished = db.halamanStatis.filter(h => h.status === 'published').length
  const totalMedia = db.mediaLibrary.length
  const totalWaiting = db.artikel.filter(a => a.status === 'waiting_approval').length
    + db.pengumumanCMS.filter(p => p.status === 'waiting_approval').length
  const totalViews = db.artikel.reduce((sum, a) => sum + a.views, 0)

  // Top 5 by views
  const top5Artikel = [...db.artikel]
    .filter(a => a.status === 'published')
    .sort((a, b) => b.views - a.views)
    .slice(0, 5)
  const maxViews = Math.max(...top5Artikel.map(a => a.views), 1)

  // Monthly data simulation (6 months): count articles published per month
  const months = ['Nov', 'Des', 'Jan', 'Feb', 'Mar', 'Apr']
  const monthKeys = ['2025-11', '2025-12', '2026-01', '2026-02', '2026-03', '2026-04']
  const monthCounts = monthKeys.map(m =>
    db.artikel.filter(a => a.status === 'published' && a.published_at?.startsWith(m)).length
  )
  // Pad so chart looks good
  const chartData = monthCounts.map((v, i) => ({ label: months[i], value: v || (i + 1) }))
  const maxChart = Math.max(...chartData.map(d => d.value), 1)

  // Recent log
  const recentLog = [...db.logAktivitasCMS]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 6)

  const staffMap = Object.fromEntries(db.staf.map(s => [s.id, s.nama]))

  const kpiCards = [
    { label: 'Artikel Terbit', value: totalArtikelPublished, icon: FileText, color: 'text-green-600', bg: 'bg-green-50', link: '/cms/artikel' },
    { label: 'Draft Artikel', value: totalArtikelDraft, icon: Clock, color: 'text-gray-600', bg: 'bg-gray-50', link: '/cms/artikel' },
    { label: 'Pengumuman Aktif', value: totalPengumumanPublished, icon: Megaphone, color: 'text-purple-600', bg: 'bg-purple-50', link: '/cms/pengumuman' },
    { label: 'Halaman Statis', value: totalHalamanPublished, icon: Globe, color: 'text-blue-600', bg: 'bg-blue-50', link: '/cms/halaman' },
    { label: 'File Media', value: totalMedia, icon: Image, color: 'text-indigo-600', bg: 'bg-indigo-50', link: '/cms/media' },
    { label: 'Total Views', value: totalViews.toLocaleString('id-ID'), icon: Eye, color: 'text-primary-600', bg: 'bg-primary-50', link: '/cms/artikel' },
  ]

  return (
    <div className="p-6 space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dashboard CMS</h1>
          <p className="text-sm text-gray-500 mt-1">Kelola konten website Pesantren Madinatunnajah</p>
        </div>
        {totalWaiting > 0 && (
          <button
            onClick={() => navigate('/cms/approval')}
            className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium px-4 py-2 rounded-lg"
          >
            <CheckCircle className="w-4 h-4" />
            {totalWaiting} menunggu approval
          </button>
        )}
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpiCards.map(card => (
          <button
            key={card.label}
            onClick={() => navigate(card.link)}
            className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm text-left hover:border-primary-200 hover:shadow-md transition-all"
          >
            <div className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center mb-2`}>
              <card.icon className={`w-4 h-4 ${card.color}`} />
            </div>
            <div className="text-xl font-bold text-gray-900">{card.value}</div>
            <div className="text-xs text-gray-500 mt-0.5 leading-tight">{card.label}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar chart: artikel terbit per bulan */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary-500" />
              Publikasi 6 Bulan Terakhir
            </h2>
          </div>
          <div className="flex items-end gap-2 h-28">
            {chartData.map((d, i) => {
              const pct = Math.max((d.value / maxChart) * 100, 6)
              const isLast = i === chartData.length - 1
              return (
                <div key={d.label} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs text-gray-500">{d.value}</span>
                  <div
                    className={`w-full rounded-t-md transition-all ${isLast ? 'bg-primary-500' : 'bg-primary-200'}`}
                    style={{ height: `${pct}%` }}
                  />
                  <span className="text-xs text-gray-400">{d.label}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Top 5 artikel by views */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
              <Eye className="w-4 h-4 text-green-500" />
              Artikel Terpopuler
            </h2>
            <button onClick={() => navigate('/cms/artikel')} className="text-xs text-primary-600 hover:underline">
              Lihat semua
            </button>
          </div>
          <div className="p-4 space-y-3">
            {top5Artikel.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">Belum ada artikel terbit</p>
            ) : top5Artikel.map((art, idx) => {
              const barPct = Math.max((art.views / maxViews) * 100, 4)
              return (
                <div key={art.id}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-bold text-gray-400 w-4 shrink-0">{idx + 1}</span>
                      <button
                        onClick={() => navigate(`/cms/artikel/${art.id}/edit`)}
                        className="text-sm text-gray-800 hover:text-primary-600 truncate text-left"
                      >
                        {art.judul}
                      </button>
                    </div>
                    <span className="text-xs text-gray-500 shrink-0 ml-2">{art.views.toLocaleString()}</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-green-400 rounded-full" style={{ width: `${barPct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Log Aktivitas Terbaru */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-800 flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-500" />
            Aktivitas Terbaru
          </h2>
          <button onClick={() => navigate('/cms/log-aktivitas')} className="text-xs text-primary-600 hover:underline">
            Lihat semua
          </button>
        </div>
        <div className="divide-y divide-gray-50">
          {recentLog.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">Belum ada aktivitas</p>
          ) : recentLog.map(log => (
            <div key={log.id} className="px-5 py-3 flex items-center gap-3">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${AKSI_COLOR[log.aksi] || 'bg-gray-100 text-gray-600'}`}>
                {AKSI_LABEL[log.aksi] || log.aksi}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800 truncate">{log.judul_konten}</p>
                <p className="text-xs text-gray-400">{log.tipe_konten} · {staffMap[log.dilakukan_oleh] || log.dilakukan_oleh}</p>
              </div>
              <span className="text-xs text-gray-400 shrink-0">{relativeTime(log.created_at)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
