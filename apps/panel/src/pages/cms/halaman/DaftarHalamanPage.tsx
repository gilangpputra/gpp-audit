import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Edit2, Eye, EyeOff, Archive, FileText, ChevronRight } from 'lucide-react'
import { db } from '@shared/index'
import { useCmsStore } from '../../../store/cmsStore'
import type { StatusHalaman } from '@shared/types'

const STATUS_LABEL: Record<StatusHalaman, string> = { draft: 'Draft', published: 'Published', archived: 'Arsip' }
const STATUS_COLOR: Record<StatusHalaman, string> = { draft: 'bg-gray-100 text-gray-600', published: 'bg-green-100 text-green-700', archived: 'bg-amber-100 text-amber-700' }

export function DaftarHalamanPage() {
  const navigate = useNavigate()
  const { publishHalaman, unpublishHalaman, archiveHalaman } = useCmsStore()
  const [filterStatus, setFilterStatus] = useState<StatusHalaman | 'all'>('all')
  const [toast, setToast] = useState('')
  const [, forceUpdate] = useState(0)

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const topLevel = db.halamanStatis
    .filter(h => !h.parent_id && (filterStatus === 'all' || h.status === filterStatus))
    .sort((a, b) => a.judul.localeCompare(b.judul))

  function getChildren(parentId: string) {
    return db.halamanStatis
      .filter(h => h.parent_id === parentId && (filterStatus === 'all' || h.status === filterStatus))
      .sort((a, b) => a.judul.localeCompare(b.judul))
  }

  function handlePublishToggle(id: string, status: StatusHalaman) {
    if (status === 'published') { unpublishHalaman(id); showToast('Halaman di-unpublish') }
    else { publishHalaman(id); showToast('Halaman dipublikasikan') }
    forceUpdate(n => n + 1)
  }

  function handleArchive(id: string) {
    try { archiveHalaman(id); forceUpdate(n => n + 1); showToast('Halaman diarsipkan') }
    catch (e: any) { showToast(e.message) }
  }

  function HalamanRow({ h, isChild = false }: { h: typeof db.halamanStatis[0]; isChild?: boolean }) {
    return (
      <tr className="hover:bg-gray-50">
        <td className="px-4 py-3">
          <div className={`flex items-center gap-2 ${isChild ? 'pl-6' : ''}`}>
            {isChild && <ChevronRight className="w-3 h-3 text-gray-400 shrink-0" />}
            <FileText className={`w-4 h-4 shrink-0 ${isChild ? 'text-gray-300' : 'text-gray-400'}`} />
            <span className={`font-medium text-gray-900 ${isChild ? 'text-sm' : ''}`}>{h.judul}</span>
          </div>
        </td>
        <td className="px-4 py-3 text-xs text-gray-400 font-mono">/{h.slug}</td>
        <td className="px-4 py-3 text-xs text-gray-500">{h.template}</td>
        <td className="px-4 py-3">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[h.status]}`}>{STATUS_LABEL[h.status]}</span>
        </td>
        <td className="px-4 py-3 text-xs text-gray-400">{h.published_at ?? '—'}</td>
        <td className="px-4 py-3">
          <div className="flex items-center gap-1">
            <button onClick={() => navigate(`/cms/halaman/${h.id}`)}
              className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded">
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => handlePublishToggle(h.id, h.status)}
              className={`p-1.5 rounded ${h.status === 'published' ? 'text-gray-400 hover:text-gray-600 hover:bg-gray-100' : 'text-green-500 hover:bg-green-50'}`}>
              {h.status === 'published' ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
            {h.status !== 'archived' && (
              <button onClick={() => handleArchive(h.id)}
                className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded">
                <Archive className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </td>
      </tr>
    )
  }

  return (
    <div className="p-6 space-y-5">
      {toast && <div className="fixed top-5 right-5 z-50 bg-green-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg">{toast}</div>}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Halaman Statis</h1>
          <p className="text-sm text-gray-500 mt-0.5">{db.halamanStatis.length} halaman</p>
        </div>
        <button onClick={() => navigate('/cms/halaman/baru')}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-4 py-2 rounded-lg">
          <Plus className="w-4 h-4" /> Buat Halaman
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-1">
        {(['all', 'published', 'draft', 'archived'] as const).map(s => (
          <button key={s} onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${filterStatus === s ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {s === 'all' ? 'Semua' : STATUS_LABEL[s as StatusHalaman]}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {topLevel.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <FileText className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            <p className="font-medium">Belum ada halaman</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-xs text-gray-500 text-left">
                <th className="px-4 py-3">Judul</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Template</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Published</th>
                <th className="px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {topLevel.map(h => (
                <>
                  <HalamanRow key={h.id} h={h} />
                  {getChildren(h.id).map(child => <HalamanRow key={child.id} h={child} isChild />)}
                </>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
