import { useState, useMemo } from 'react'
import { db, generateId, persistDb } from '@shared/index'
import { useAuthOrtu } from '../../store/authOrtuStore'
import type { PengajuanBeasiswa } from '@shared/types'
import { Plus, FileText, Upload } from 'lucide-react'

const JENIS_BEASISWA = ['Beasiswa Penuh', 'Beasiswa Parsial', 'Keringanan SPP', 'Beasiswa Prestasi', 'Bantuan Ekonomi']

const STATUS_COLORS: Record<string, string> = {
  MENUNGGU: 'bg-yellow-100 text-yellow-700',
  DISETUJUI: 'bg-green-100 text-green-700',
  DITOLAK: 'bg-red-100 text-red-700',
}

export function BeasiswaOrtuPage() {
  const { session } = useAuthOrtu()
  const ortuId = session!.akun.id
  const santriIds = session!.akun.santriIds
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ santriId: santriIds[0] ?? '', jenis: JENIS_BEASISWA[0], alasan: '' })
  const [refresh, setRefresh] = useState(0)

  const pengajuan = useMemo(() =>
    db.pengajuanBeasiswa.filter(p => p.ortuId === ortuId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [ortuId, refresh])

  function ajukan() {
    if (!form.alasan.trim()) return
    const now = new Date().toISOString()
    const item: PengajuanBeasiswa = {
      id: generateId('pjb'), santriId: form.santriId, ortuId,
      jenisBeasiswa: form.jenis, alasan: form.alasan,
      status: 'MENUNGGU', createdAt: now, updatedAt: now,
    }
    db.pengajuanBeasiswa.push(item)
    persistDb()
    setShowModal(false)
    setForm({ santriId: santriIds[0] ?? '', jenis: JENIS_BEASISWA[0], alasan: '' })
    setRefresh(r => r + 1)
  }

  function getSantriNama(id: string) {
    return db.masterSantri.find(s => s.id === id)?.nama_lengkap ?? id
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Beasiswa</h1>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Ajukan Beasiswa
        </button>
      </div>

      {pengajuan.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center space-y-3">
          <FileText className="w-10 h-10 text-gray-300 mx-auto" />
          <p className="text-gray-500">Belum ada pengajuan beasiswa</p>
          <button onClick={() => setShowModal(true)} className="text-primary-600 text-sm hover:underline">+ Ajukan Beasiswa</button>
        </div>
      ) : (
        <div className="space-y-3">
          {pengajuan.map(p => (
            <div key={p.id} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-gray-900">{p.jenisBeasiswa}</p>
                  <p className="text-sm text-gray-500 mt-0.5">Santri: {getSantriNama(p.santriId)}</p>
                  <p className="text-sm text-gray-600 mt-1">{p.alasan}</p>
                  {p.catatanAdmin && <p className="text-xs text-blue-700 bg-blue-50 rounded px-2 py-1 mt-2">Admin: {p.catatanAdmin}</p>}
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[p.status]}`}>{p.status}</span>
              </div>
              <p className="text-xs text-gray-400 mt-2">{p.createdAt.slice(0, 10)}</p>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-lg font-semibold">Ajukan Beasiswa</h2>
            <div className="space-y-3">
              {santriIds.length > 1 && (
                <div>
                  <label className="text-xs font-medium text-gray-700">Untuk Santri</label>
                  <select value={form.santriId} onChange={e => setForm(f => ({ ...f, santriId: e.target.value }))}
                    className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
                    {santriIds.map(id => <option key={id} value={id}>{getSantriNama(id)}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="text-xs font-medium text-gray-700">Jenis Beasiswa</label>
                <select value={form.jenis} onChange={e => setForm(f => ({ ...f, jenis: e.target.value }))}
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
                  {JENIS_BEASISWA.map(j => <option key={j} value={j}>{j}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Alasan Pengajuan</label>
                <textarea value={form.alasan} onChange={e => setForm(f => ({ ...f, alasan: e.target.value }))} rows={4}
                  placeholder="Jelaskan kondisi dan alasan pengajuan beasiswa..."
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 text-center">
                <Upload className="w-6 h-6 text-gray-300 mx-auto mb-1" />
                <p className="text-xs text-gray-400">Upload dokumen pendukung (Demo)</p>
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={ajukan} disabled={!form.alasan.trim()}
                className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50">Ajukan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
