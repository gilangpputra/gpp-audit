import { useState } from 'react'
import { CreditCard, BookOpen, TrendingUp, Lock, RefreshCcw, Receipt } from 'lucide-react'
import { db } from '@shared/index'
import type { AuditTrailKeuangan } from '@shared/types'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const TIPE_CONFIG: Record<AuditTrailKeuangan['tipe'], { label: string; color: string; icon: React.ElementType }> = {
  Pembayaran:    { label: 'Pembayaran',    color: 'bg-green-100 text-green-700',  icon: CreditCard },
  JurnalOtomatis:{ label: 'Jurnal Otomatis',color: 'bg-blue-100 text-blue-700',  icon: BookOpen },
  JurnalManual:  { label: 'Jurnal Manual', color: 'bg-purple-100 text-purple-700',icon: BookOpen },
  TopUp:         { label: 'Top-Up Wallet', color: 'bg-teal-100 text-teal-700',   icon: TrendingUp },
  ClosingPeriod: { label: 'Closing Period',color: 'bg-gray-200 text-gray-700',   icon: Lock },
  UpdateTagihan: { label: 'Update Tagihan',color: 'bg-orange-100 text-orange-700',icon: RefreshCcw },
  Pengeluaran:   { label: 'Pengeluaran',   color: 'bg-red-100 text-red-700',       icon: Receipt },
}

const TIPE_OPTIONS = Object.keys(TIPE_CONFIG) as AuditTrailKeuangan['tipe'][]

export function AuditTrailPage() {
  const [filterTipe, setFilterTipe]   = useState<AuditTrailKeuangan['tipe'] | 'semua'>('semua')
  const [filterUser, setFilterUser]   = useState('semua')
  const [filterPeriode, setPeriode]   = useState('semua')

  const users = [...new Set(db.auditTrailKeuangan.map(a => a.oleh))] as string[]

  const filtered = db.auditTrailKeuangan
    .filter(a => filterTipe   === 'semua' || a.tipe   === filterTipe)
    .filter(a => filterUser   === 'semua' || a.oleh   === filterUser)
    .filter(a => filterPeriode === 'semua' || a.waktu.startsWith(filterPeriode))
    .sort((a, b) => b.waktu.localeCompare(a.waktu))

  // Bar chart: total aksi per user
  const chartData = users.map(u => ({
    user: u.split('(')[0].trim().split(' ').slice(-1)[0], // last word of name before (
    total: db.auditTrailKeuangan.filter(a => a.oleh === u).length,
  }))

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-gray-900">Audit Trail Keuangan</h2>
        <p className="text-xs text-gray-500 mt-0.5">
          Riwayat lengkap perubahan data keuangan — {filtered.length} dari {db.auditTrailKeuangan.length} entri
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <select value={filterTipe} onChange={e => setFilterTipe(e.target.value as typeof filterTipe)}
          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300">
          <option value="semua">Semua Tipe</option>
          {TIPE_OPTIONS.map(t => <option key={t} value={t}>{TIPE_CONFIG[t].label}</option>)}
        </select>
        <select value={filterUser} onChange={e => setFilterUser(e.target.value)}
          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300">
          <option value="semua">Semua User</option>
          {users.map(u => <option key={u} value={u}>{u}</option>)}
        </select>
        <select value={filterPeriode} onChange={e => setPeriode(e.target.value)}
          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300">
          <option value="semua">Semua Periode</option>
          {[...db.periodeAkuntansi].reverse().map(p => (
            <option key={p.id} value={p.tanggalMulai.slice(0, 7)}>{p.nama}</option>
          ))}
        </select>
      </div>

      {/* Timeline */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-sm bg-gray-50 rounded-xl">
            Tidak ada entri yang sesuai filter.
          </div>
        ) : filtered.map(a => {
          const cfg  = TIPE_CONFIG[a.tipe]
          const Icon = cfg.icon
          return (
            <div key={a.id} className="flex items-start gap-3 bg-white border border-gray-100 rounded-xl px-4 py-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${cfg.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${cfg.color}`}>{cfg.label}</span>
                  <span className="text-xs text-gray-400">{new Date(a.waktu).toLocaleString('id-ID')}</span>
                </div>
                <p className="text-sm text-gray-900 mt-0.5">{a.deskripsi}</p>
                <p className="text-xs text-gray-500 mt-0.5">oleh {a.oleh}</p>
                {(a.nilaiSebelum || a.nilaiSesudah) && (
                  <div className="flex items-center gap-2 mt-1 text-xs">
                    {a.nilaiSebelum && <span className="bg-red-50 text-red-600 px-2 py-0.5 rounded">{a.nilaiSebelum}</span>}
                    {a.nilaiSebelum && a.nilaiSesudah && <span className="text-gray-400">→</span>}
                    {a.nilaiSesudah && <span className="bg-green-50 text-green-600 px-2 py-0.5 rounded">{a.nilaiSesudah}</span>}
                  </div>
                )}
              </div>
              <span className="text-xs font-mono text-gray-300 shrink-0 hidden md:block">{a.referensiId}</span>
            </div>
          )
        })}
      </div>

      {/* Summary bar chart */}
      <div className="bg-gray-50 rounded-2xl p-4">
        <p className="text-sm font-semibold text-gray-700 mb-3">Aktivitas per User</p>
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={chartData} barCategoryGap="40%">
            <XAxis dataKey="user" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="total" name="Jumlah Aksi" fill="#2563EB" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
