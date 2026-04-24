import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, RefreshCw, Eye, EyeOff, Archive, Edit2, Megaphone } from 'lucide-react'
import { db } from '@shared/index'
import { useCmsStore } from '../../../store/cmsStore'
import type { StatusBanner } from '@shared/types'

const STATUS_LABEL: Record<StatusBanner, string> = { draft: 'Draft', scheduled: 'Terjadwal', active: 'Aktif', inactive: 'Nonaktif', archived: 'Arsip' }
const STATUS_COLOR: Record<StatusBanner, string> = {
  draft: 'bg-gray-100 text-gray-600',
  scheduled: 'bg-blue-100 text-blue-700',
  active: 'bg-green-100 text-green-700',
  inactive: 'bg-gray-100 text-gray-500',
  archived: 'bg-amber-100 text-amber-700',
}
const TIPE_COLOR: Record<string, string> = { pendaftaran: 'bg-purple-100 text-purple-700', umum: 'bg-sky-100 text-sky-700', event: 'bg-pink-100 text-pink-700' }

export function DaftarBannerPage() {
  const navigate = useNavigate()
  const { setBannerStatus, runBatchBannerActivation, sinkronBannerPPDB } = useCmsStore()
  const [filterStatus, setFilterStatus] = useState<StatusBanner | 'all'>('all')
  const [toast, setToast] = useState('')
  const [, forceUpdate] = useState(0)

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 3500) }

  const list = db.bannerCMS
    .filter(b => filterStatus === 'all' || b.status === filterStatus)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))

  function handleBatchActivation() {
    const count = runBatchBannerActivation()
    forceUpdate(n => n + 1)
    showToast(count > 0 ? `${count} banner diperbarui statusnya` : 'Tidak ada banner yang perlu diperbarui')
  }

  function handleSinkronPPDB() {
    const msg = sinkronBannerPPDB()
    forceUpdate(n => n + 1)
    showToast(msg)
  }

  function toggleStatus(id: string, current: StatusBanner) {
    setBannerStatus(id, current === 'active' ? 'inactive' : 'active')
    forceUpdate(n => n + 1)
    showToast(current === 'active' ? 'Banner dinonaktifkan' : 'Banner diaktifkan')
  }

  return (
    <div className="p-6 space-y-5">
      {toast && <div className="fixed top-5 right-5 z-50 bg-green-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg">{toast}</div>}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Banner Website</h1>
          <p className="text-sm text-gray-500 mt-0.5">{db.bannerCMS.filter(b => b.status === 'active').length} banner aktif</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleSinkronPPDB}
            className="flex items-center gap-2 border border-purple-200 text-purple-700 hover:bg-purple-50 text-sm font-medium px-3 py-2 rounded-lg">
            <RefreshCw className="w-4 h-4" /> Sinkron PPDB
          </button>
          <button onClick={handleBatchActivation}
            className="flex items-center gap-2 border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium px-3 py-2 rounded-lg">
            <RefreshCw className="w-4 h-4" /> Jalankan Batch
          </button>
          <button onClick={() => navigate('/cms/banner/baru')}
            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium px-4 py-2 rounded-lg">
            <Plus className="w-4 h-4" /> Buat Banner
          </button>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-1 flex-wrap">
        {(['all', 'active', 'draft', 'scheduled', 'inactive', 'archived'] as const).map(s => (
          <button key={s} onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${filterStatus === s ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {s === 'all' ? 'Semua' : STATUS_LABEL[s as StatusBanner]}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {list.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Megaphone className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            <p className="font-medium">Belum ada banner</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-xs text-gray-500 text-left">
                <th className="px-4 py-3">Preview</th>
                <th className="px-4 py-3">Judul & Tipe</th>
                <th className="px-4 py-3">Periode</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {list.map(b => (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <img src={b.gambar_url} alt={b.judul} className="h-14 w-28 object-cover rounded-lg border border-gray-100" />
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{b.judul || '—'}</p>
                    {b.tipe && <span className={`mt-1 inline-block text-xs px-2 py-0.5 rounded font-medium ${TIPE_COLOR[b.tipe] ?? 'bg-gray-100 text-gray-600'}`}>{b.tipe}</span>}
                    {b.teks && <p className="text-xs text-gray-400 mt-0.5 truncate max-w-[200px]">{b.teks}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {b.tanggal_mulai ? <><p>{b.tanggal_mulai}</p><p>s/d {b.tanggal_selesai ?? '—'}</p></> : <span className="text-gray-300">Tidak dibatasi</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLOR[b.status]}`}>{STATUS_LABEL[b.status]}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => navigate(`/cms/banner/${b.id}`)}
                        className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {(b.status === 'active' || b.status === 'inactive') && (
                        <button onClick={() => toggleStatus(b.id, b.status)}
                          className={`p-1.5 rounded ${b.status === 'active' ? 'text-gray-400 hover:text-gray-600 hover:bg-gray-100' : 'text-green-500 hover:bg-green-50'}`}>
                          {b.status === 'active' ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      )}
                      {b.status !== 'archived' && (
                        <button onClick={() => { setBannerStatus(b.id, 'archived'); forceUpdate(n => n + 1); showToast('Banner diarsipkan') }}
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
