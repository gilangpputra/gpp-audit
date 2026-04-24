import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Edit2, Eye, Archive, RotateCcw, Star, Search, Trash2, Download } from 'lucide-react'
import { db } from '@shared/index'
import { useCmsStore } from '../../../store/cmsStore'
import type { StatusKontenCMS } from '@shared/types'

const STATUS_LABEL: Record<StatusKontenCMS, string> = {
  draft: 'Draft', waiting_approval: 'Menunggu', scheduled: 'Terjadwal',
  published: 'Terbit', archived: 'Arsip', deleted: 'Dihapus',
}
const STATUS_COLOR: Record<StatusKontenCMS, string> = {
  draft: 'bg-gray-100 text-gray-600', waiting_approval: 'bg-amber-100 text-amber-700',
  scheduled: 'bg-blue-100 text-blue-700', published: 'bg-green-100 text-green-700',
  archived: 'bg-slate-100 text-slate-500', deleted: 'bg-red-100 text-red-500',
}

export function DaftarArtikelPage() {
  const navigate = useNavigate()
  const { archiveArtikel, restoreArtikel } = useCmsStore()
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<StatusKontenCMS | 'all'>('all')
  const [filterKategori, setFilterKategori] = useState('all')
  const [selected, setSelected] = useState<string[]>([])
  const [, forceUpdate] = useState(0)
  const refresh = () => forceUpdate(n => n + 1)

  const list = db.artikel.filter(a => {
    const matchSearch = !search || a.judul.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'all' || a.status === filterStatus
    const matchKategori = filterKategori === 'all' || a.kategori_id === filterKategori
    return matchSearch && matchStatus && matchKategori
  }).sort((a, b) => b.updated_at.localeCompare(a.updated_at))

  const toggleSelect = (id: string) =>
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  const toggleAll = () =>
    setSelected(selected.length === list.length ? [] : list.map(a => a.id))

  function handleArchive(id: string) {
    archiveArtikel(id); setSelected(prev => prev.filter(x => x !== id)); refresh()
  }
  function handleRestore(id: string) {
    restoreArtikel(id); refresh()
  }
  function handlePreview(slug: string) {
    window.open(`/berita/${slug}`, '_blank')
  }

  function handleExportCSV() {
    const rows = [
      ['Judul', 'Kategori', 'Penulis', 'Status', 'Views', 'Tanggal Update'],
      ...list.map(art => {
        const kat = db.kategoriKonten.find(k => k.id === art.kategori_id)
        const penulis = db.staf.find(s => s.id === art.penulis_id)
        return [
          art.judul,
          kat?.nama || '-',
          penulis?.nama || '-',
          STATUS_LABEL[art.status],
          art.views.toString(),
          art.updated_at,
        ]
      }),
    ]
    const csv = rows.map(r => r.map(c => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `artikel-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Artikel / Berita</h1>
          <p className="text-sm text-gray-500 mt-0.5">{db.artikel.length} total artikel</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium px-4 py-2 rounded-lg"
          >
            <Download className="w-4 h-4" /> Ekspor CSV
          </button>
          <button
            onClick={() => navigate('/cms/artikel/baru')}
            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
          >
            <Plus className="w-4 h-4" /> Tambah Artikel
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Cari judul artikel…"
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-300"
          />
        </div>
        <select
          value={filterStatus} onChange={e => setFilterStatus(e.target.value as StatusKontenCMS | 'all')}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300"
        >
          <option value="all">Semua Status</option>
          {(['draft', 'waiting_approval', 'published', 'archived'] as StatusKontenCMS[]).map(s => (
            <option key={s} value={s}>{STATUS_LABEL[s]}</option>
          ))}
        </select>
        <select
          value={filterKategori} onChange={e => setFilterKategori(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-300"
        >
          <option value="all">Semua Kategori</option>
          {db.kategoriKonten.filter(k => k.isAktif).map(k => (
            <option key={k.id} value={k.id}>{k.nama}</option>
          ))}
        </select>
      </div>

      {/* Bulk Actions */}
      {selected.length > 0 && (
        <div className="bg-primary-50 border border-primary-200 rounded-xl px-4 py-2.5 flex items-center gap-3">
          <span className="text-sm text-primary-700 font-medium">{selected.length} dipilih</span>
          <button
            onClick={() => { selected.forEach(id => { const a = db.artikel.find(x => x.id === id); if (a && a.status !== 'published') archiveArtikel(id) }); setSelected([]); refresh() }}
            className="flex items-center gap-1.5 text-sm text-amber-700 font-medium hover:underline"
          >
            <Archive className="w-3.5 h-3.5" /> Arsipkan
          </button>
          <button onClick={() => setSelected([])} className="text-sm text-gray-500 hover:underline ml-auto">Batal pilih</button>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {list.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="font-medium">Tidak ada artikel ditemukan</p>
            <p className="text-sm mt-1">Coba ubah filter atau tambah artikel baru</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="w-10 px-4 py-3">
                  <input type="checkbox" checked={selected.length === list.length && list.length > 0} onChange={toggleAll}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-300" />
                </th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Judul</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600 hidden md:table-cell">Kategori</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600 hidden lg:table-cell">Penulis</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600 hidden sm:table-cell">Views</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {list.map(art => {
                const kat = db.kategoriKonten.find(k => k.id === art.kategori_id)
                const penulis = db.staf.find(s => s.id === art.penulis_id)
                return (
                  <tr key={art.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <input type="checkbox" checked={selected.includes(art.id)} onChange={() => toggleSelect(art.id)}
                        className="rounded border-gray-300 text-primary-600 focus:ring-primary-300" />
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      <div className="flex items-center gap-1.5">
                        {art.is_featured && <Star className="w-3.5 h-3.5 text-amber-400 shrink-0" fill="currentColor" />}
                        <button onClick={() => navigate(`/cms/artikel/${art.id}/edit`)} className="font-medium text-gray-900 hover:text-primary-600 text-left truncate">
                          {art.judul}
                        </button>
                      </div>
                      {art.excerpt && <p className="text-xs text-gray-400 truncate mt-0.5">{art.excerpt}</p>}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-gray-500">{kat?.nama || '-'}</td>
                    <td className="px-4 py-3 hidden lg:table-cell text-gray-500">{penulis?.nama || '-'}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[art.status]}`}>
                        {STATUS_LABEL[art.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-500 hidden sm:table-cell">{art.views.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button onClick={() => navigate(`/cms/artikel/${art.id}/edit`)} title="Edit"
                          className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        {art.status === 'published' && (
                          <button onClick={() => handlePreview(art.slug)} title="Lihat di website"
                            className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded">
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {art.status !== 'archived' && art.status !== 'published' && (
                          <button onClick={() => handleArchive(art.id)} title="Arsipkan"
                            className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded">
                            <Archive className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {art.status === 'published' && (
                          <button onClick={() => handleArchive(art.id)} title="Arsipkan"
                            className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded" disabled>
                            <Trash2 className="w-3.5 h-3.5 opacity-40" />
                          </button>
                        )}
                        {art.status === 'archived' && (
                          <button onClick={() => handleRestore(art.id)} title="Kembalikan ke draft"
                            className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded">
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
