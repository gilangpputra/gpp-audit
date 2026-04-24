import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Edit2, Archive, Search, Clock } from 'lucide-react'
import { db } from '@shared/index'
import { useCmsStore } from '../../../store/cmsStore'
import type { StatusPengumumanCMS } from '@shared/types'

const STATUS_LABEL: Record<StatusPengumumanCMS, string> = {
  draft: 'Draft', waiting_approval: 'Menunggu', scheduled: 'Terjadwal',
  published: 'Terbit', expired: 'Kedaluwarsa', archived: 'Arsip',
}
const STATUS_COLOR: Record<StatusPengumumanCMS, string> = {
  draft: 'bg-gray-100 text-gray-600', waiting_approval: 'bg-amber-100 text-amber-700',
  scheduled: 'bg-blue-100 text-blue-700', published: 'bg-green-100 text-green-700',
  expired: 'bg-orange-100 text-orange-600', archived: 'bg-slate-100 text-slate-500',
}
const AUDIENS_LABEL: Record<string, string> = { umum: 'Umum', santri: 'Santri', orang_tua: 'Orang Tua' }

export function DaftarPengumumanPage() {
  const navigate = useNavigate()
  const { archivePengumuman, runBatchExpiry } = useCmsStore()
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<StatusPengumumanCMS | 'all'>('all')
  const [filterAudiens, setFilterAudiens] = useState<string>('all')
  const [, forceUpdate] = useState(0)
  const refresh = () => forceUpdate(n => n + 1)

  const list = db.pengumumanCMS.filter(p => {
    const matchSearch = !search || p.judul.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'all' || p.status === filterStatus
    const matchAudiens = filterAudiens === 'all' || p.target_audiens === filterAudiens
    return matchSearch && matchStatus && matchAudiens
  }).sort((a, b) => b.updated_at.localeCompare(a.updated_at))

  function handleArchive(id: string) { archivePengumuman(id); refresh() }
  function handleBatchExpiry() { runBatchExpiry(); refresh() }

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Pengumuman</h1>
          <p className="text-sm text-gray-500 mt-0.5">{db.pengumumanCMS.length} total pengumuman</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleBatchExpiry}
            className="flex items-center gap-2 border border-gray-200 text-gray-600 text-sm font-medium px-3 py-2 rounded-lg hover:bg-gray-50">
            <Clock className="w-4 h-4" /> Cek Kedaluwarsa
          </button>
          <button onClick={() => navigate('/cms/pengumuman/baru')}
            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-4 py-2 rounded-lg">
            <Plus className="w-4 h-4" /> Tambah Pengumuman
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Cari judul pengumuman…"
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-300" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as StatusPengumumanCMS | 'all')}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300">
          <option value="all">Semua Status</option>
          {(['draft', 'waiting_approval', 'published', 'expired', 'archived'] as StatusPengumumanCMS[]).map(s => (
            <option key={s} value={s}>{STATUS_LABEL[s]}</option>
          ))}
        </select>
        <select value={filterAudiens} onChange={e => setFilterAudiens(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300">
          <option value="all">Semua Audiens</option>
          <option value="umum">Umum</option>
          <option value="santri">Santri</option>
          <option value="orang_tua">Orang Tua</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {list.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="font-medium">Tidak ada pengumuman ditemukan</p>
            <p className="text-sm mt-1">Coba ubah filter atau tambah pengumuman baru</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Judul</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600 hidden md:table-cell">Audiens</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600 hidden lg:table-cell">Berlaku s/d</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {list.map(p => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 max-w-xs">
                    <p className="font-medium text-gray-900 truncate">{p.judul}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{p.updated_at}</p>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="text-xs bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full">
                      {AUDIENS_LABEL[p.target_audiens]}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-gray-500 text-xs">
                    {p.tanggal_berlaku || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[p.status]}`}>
                      {STATUS_LABEL[p.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button onClick={() => navigate(`/cms/pengumuman/${p.id}/edit`)} title="Edit"
                        className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {p.status !== 'archived' && (
                        <button onClick={() => handleArchive(p.id)} title="Arsipkan"
                          className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded">
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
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
