import { useState } from 'react'
import { Activity, Search, Filter } from 'lucide-react'
import { db } from '@shared/index'
import type { AksiLogCMS, TipeKontenLogCMS } from '@shared/types'

const AKSI_LABEL: Record<AksiLogCMS, string> = {
  PUBLISH: 'Dipublikasikan', UNPUBLISH: 'Dicabut', APPROVE: 'Disetujui',
  REJECT: 'Ditolak', SUBMIT: 'Diajukan', EDIT: 'Diedit', DELETE: 'Dihapus',
  ARCHIVE: 'Diarsipkan', SCHEDULE: 'Dijadwalkan', UPLOAD: 'Diupload',
}
const AKSI_COLOR: Record<AksiLogCMS, string> = {
  PUBLISH: 'bg-green-100 text-green-700', APPROVE: 'bg-green-100 text-green-700',
  REJECT: 'bg-red-100 text-red-600', DELETE: 'bg-red-100 text-red-600',
  SCHEDULE: 'bg-blue-100 text-blue-700', SUBMIT: 'bg-amber-100 text-amber-700',
  EDIT: 'bg-gray-100 text-gray-600', ARCHIVE: 'bg-slate-100 text-slate-500',
  UNPUBLISH: 'bg-orange-100 text-orange-600', UPLOAD: 'bg-purple-100 text-purple-700',
}
const TIPE_LABEL: Record<TipeKontenLogCMS, string> = {
  artikel: 'Artikel', pengumuman: 'Pengumuman', galeri: 'Galeri',
  banner: 'Banner', halaman: 'Halaman', media: 'Media', navigasi: 'Navigasi',
}

const ALL_AKSI: AksiLogCMS[] = ['PUBLISH', 'UNPUBLISH', 'APPROVE', 'REJECT', 'SUBMIT', 'EDIT', 'DELETE', 'ARCHIVE', 'SCHEDULE', 'UPLOAD']
const ALL_TIPE: TipeKontenLogCMS[] = ['artikel', 'pengumuman', 'galeri', 'banner', 'halaman', 'media', 'navigasi']

function formatDateTime(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function LogAktivitasCMSPage() {
  const [search, setSearch] = useState('')
  const [filterAksi, setFilterAksi] = useState<AksiLogCMS | 'all'>('all')
  const [filterTipe, setFilterTipe] = useState<TipeKontenLogCMS | 'all'>('all')
  const [filterStaf, setFilterStaf] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const staffList = db.staf.filter(s => db.logAktivitasCMS.some(l => l.dilakukan_oleh === s.id))
  const staffMap = Object.fromEntries(db.staf.map(s => [s.id, s.nama]))

  const filtered = [...db.logAktivitasCMS]
    .filter(log => {
      const matchSearch = !search || log.judul_konten.toLowerCase().includes(search.toLowerCase())
      const matchAksi = filterAksi === 'all' || log.aksi === filterAksi
      const matchTipe = filterTipe === 'all' || log.tipe_konten === filterTipe
      const matchStaf = filterStaf === 'all' || log.dilakukan_oleh === filterStaf
      const matchFrom = !dateFrom || log.created_at >= dateFrom
      const matchTo = !dateTo || log.created_at <= dateTo + 'T23:59:59'
      return matchSearch && matchAksi && matchTipe && matchStaf && matchFrom && matchTo
    })
    .sort((a, b) => b.created_at.localeCompare(a.created_at))

  function handleExportCSV() {
    const rows = [
      ['Waktu', 'Tipe Konten', 'Judul Konten', 'Aksi', 'Dilakukan Oleh', 'Catatan'],
      ...filtered.map(log => [
        formatDateTime(log.created_at),
        TIPE_LABEL[log.tipe_konten] || log.tipe_konten,
        log.judul_konten,
        AKSI_LABEL[log.aksi] || log.aksi,
        staffMap[log.dilakukan_oleh] || log.dilakukan_oleh,
        log.catatan || '',
      ]),
    ]
    const csv = rows.map(r => r.map(c => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `log-aktivitas-cms-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-500" />
            Log Aktivitas CMS
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {filtered.length} aktivitas ditemukan dari {db.logAktivitasCMS.length} total
          </p>
        </div>
        <button
          onClick={handleExportCSV}
          className="flex items-center gap-2 border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium px-4 py-2 rounded-lg"
        >
          Ekspor CSV
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <div className="flex items-center gap-2 mb-3 text-sm font-medium text-gray-600">
          <Filter className="w-4 h-4" /> Filter
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Cari judul konten…"
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-300"
            />
          </div>
          <select
            value={filterAksi} onChange={e => setFilterAksi(e.target.value as AksiLogCMS | 'all')}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300"
          >
            <option value="all">Semua Aksi</option>
            {ALL_AKSI.map(a => <option key={a} value={a}>{AKSI_LABEL[a]}</option>)}
          </select>
          <select
            value={filterTipe} onChange={e => setFilterTipe(e.target.value as TipeKontenLogCMS | 'all')}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300"
          >
            <option value="all">Semua Tipe</option>
            {ALL_TIPE.map(t => <option key={t} value={t}>{TIPE_LABEL[t]}</option>)}
          </select>
          <select
            value={filterStaf} onChange={e => setFilterStaf(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300"
          >
            <option value="all">Semua Pengguna</option>
            {staffList.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-3 mt-3">
          <label className="text-xs text-gray-500">Dari:</label>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-300" />
          <label className="text-xs text-gray-500">s/d:</label>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-300" />
          {(dateFrom || dateTo || filterAksi !== 'all' || filterTipe !== 'all' || filterStaf !== 'all' || search) && (
            <button
              onClick={() => { setSearch(''); setFilterAksi('all'); setFilterTipe('all'); setFilterStaf('all'); setDateFrom(''); setDateTo('') }}
              className="text-xs text-primary-600 hover:underline ml-2"
            >
              Reset filter
            </button>
          )}
        </div>
      </div>

      {/* Log Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Activity className="w-10 h-10 mx-auto mb-3 text-gray-200" />
            <p className="font-medium">Tidak ada log aktivitas ditemukan</p>
            <p className="text-sm mt-1">Coba ubah filter untuk melihat hasil lain</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Waktu</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Aksi</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Tipe</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Konten</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600 hidden md:table-cell">Dilakukan Oleh</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600 hidden lg:table-cell">Catatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(log => (
                <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap text-xs">
                    {formatDateTime(log.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${AKSI_COLOR[log.aksi] || 'bg-gray-100 text-gray-600'}`}>
                      {AKSI_LABEL[log.aksi] || log.aksi}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-gray-500 capitalize">{TIPE_LABEL[log.tipe_konten] || log.tipe_konten}</span>
                  </td>
                  <td className="px-4 py-3 max-w-xs">
                    <p className="text-gray-900 truncate">{log.judul_konten}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-500 hidden md:table-cell">
                    {staffMap[log.dilakukan_oleh] || log.dilakukan_oleh}
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs hidden lg:table-cell max-w-xs">
                    <p className="truncate">{log.catatan || '—'}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
