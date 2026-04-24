import { Users, FileCheck, Trophy, BookOpen, TrendingUp, AlertCircle } from 'lucide-react'
import { useAuthPanel } from '../store/authStore'
import { db, formatRupiah } from '@shared/index'

export function DashboardPage() {
  const { session } = useAuthPanel()

  // Hitung statistik dari mock db
  const totalPendaftar = db.pendaftaran.length
  const menungguVerifikasi = db.dokumenPendaftaran.filter(d => d.status === 'PENDING').length
  const sudahLulus = db.kelulusan.filter(k => k.status === 'LULUS').length
  const santriAktif = db.masterSantri.filter(s => s.status === 'AKTIF').length
  const tagihanBelumBayar = db.tagihan.filter(t => t.status === 'UNPAID' || t.status === 'OVERDUE')
  const totalTunggakan = tagihanBelumBayar.reduce((sum, t) => sum + (t.nominal - t.nominal_dibayar), 0)

  const stats = [
    { label: 'Total Pendaftar',        value: totalPendaftar,    icon: Users,      color: 'bg-blue-50 text-blue-600' },
    { label: 'Dokumen Menunggu',       value: menungguVerifikasi, icon: FileCheck,  color: 'bg-amber-50 text-amber-600' },
    { label: 'Dinyatakan Lulus',       value: sudahLulus,        icon: Trophy,     color: 'bg-green-50 text-green-600' },
    { label: 'Santri Aktif',           value: santriAktif,       icon: BookOpen,   color: 'bg-primary-50 text-primary-600' },
  ]

  // Aktivitas terakhir dari audit log
  const recentLogs = db.auditLog.slice(-5).reverse()

  const AKSI_LABEL: Record<string, string> = {
    COMMIT_SANTRI:    'Santri dicommit ke buku induk',
    APPROVE_DOKUMEN:  'Dokumen diverifikasi',
    VERIFIKASI_BAYAR: 'Pembayaran diverifikasi',
  }

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">
          Selamat datang, {session?.user.nama.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-4">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${s.color}`}>
              <s.icon className="w-4.5 h-4.5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Tunggakan */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Tunggakan SPP</h2>
            <span className="text-xs bg-red-50 text-red-600 font-semibold px-2 py-0.5 rounded-full">
              {tagihanBelumBayar.length} tagihan
            </span>
          </div>
          <p className="text-2xl font-bold text-red-600">{formatRupiah(totalTunggakan)}</p>
          <p className="text-xs text-gray-400 mt-1">Total belum terbayar</p>

          {tagihanBelumBayar.length > 0 && (
            <div className="mt-4 space-y-2">
              {tagihanBelumBayar.slice(0, 3).map(t => {
                const santri = db.masterSantri.find(s => s.id === t.santri_id)
                return (
                  <div key={t.id} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                      <span className="text-gray-700 truncate max-w-[140px]">
                        {santri?.nama_lengkap ?? '-'}
                      </span>
                    </div>
                    <span className="text-gray-500 text-xs">{t.periode ?? t.nama_tagihan}</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Aktivitas Terakhir */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Aktivitas Terakhir</h2>
          {recentLogs.length === 0 ? (
            <p className="text-sm text-gray-400">Belum ada aktivitas.</p>
          ) : (
            <div className="space-y-3">
              {recentLogs.map(log => {
                const aktor = db.staf.find(s => s.id === log.aktor_id)
                return (
                  <div key={log.id} className="flex gap-3">
                    <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-gray-600 font-bold text-[10px]">
                        {aktor?.nama.charAt(0) ?? 'S'}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-900">{AKSI_LABEL[log.aksi] ?? log.aksi}</p>
                      <p className="text-xs text-gray-400">
                        {aktor?.nama ?? 'Sistem'} · {new Date(log.created_at).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Pendaftar per gelombang */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <h2 className="font-semibold text-gray-900 mb-4">Status Pendaftar per Gelombang</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs text-gray-500 font-medium pb-2">Gelombang</th>
                <th className="text-right text-xs text-gray-500 font-medium pb-2">Daftar</th>
                <th className="text-right text-xs text-gray-500 font-medium pb-2">Dokumen OK</th>
                <th className="text-right text-xs text-gray-500 font-medium pb-2">Lulus</th>
                <th className="text-right text-xs text-gray-500 font-medium pb-2">Aktif</th>
              </tr>
            </thead>
            <tbody>
              {db.gelombang.map(g => {
                const pends = db.pendaftaran.filter(p => p.gelombang_id === g.id)
                return (
                  <tr key={g.id} className="border-b border-gray-50 last:border-0">
                    <td className="py-2.5 font-medium text-gray-900">{g.nama}</td>
                    <td className="py-2.5 text-right text-gray-600">{pends.length}</td>
                    <td className="py-2.5 text-right text-gray-600">
                      {pends.filter(p => ['DOKUMEN_LENGKAP','UJIAN_DIJADWALKAN','UJIAN_SELESAI','LULUS','DAFTAR_ULANG','AKTIF'].includes(p.status)).length}
                    </td>
                    <td className="py-2.5 text-right text-green-600 font-medium">
                      {pends.filter(p => ['LULUS','DAFTAR_ULANG','AKTIF'].includes(p.status)).length}
                    </td>
                    <td className="py-2.5 text-right text-primary-600 font-medium">
                      {pends.filter(p => p.status === 'AKTIF').length}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
