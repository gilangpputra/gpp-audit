import { useState } from 'react'
import { db } from '@shared/index'
import { persistDb, formatTanggal } from '@shared/index'
import type { PengajuanResign } from '@shared/types'
import { LogOut, CheckCircle, XCircle, Clock } from 'lucide-react'

const STATUS_COLOR: Record<string, string> = {
  DIAJUKAN:  'bg-gray-100 text-gray-600',
  DIPROSES:  'bg-amber-100 text-amber-700',
  DISETUJUI: 'bg-green-100 text-green-700',
  DITOLAK:   'bg-red-100 text-red-700',
}

const STATUS_LABEL: Record<string, string> = {
  DIAJUKAN:  'Diajukan',
  DIPROSES:  'Diproses',
  DISETUJUI: 'Disetujui',
  DITOLAK:   'Ditolak',
}

export function ResignPage() {
  const [list, setList] = useState<PengajuanResign[]>(db.pengajuanResign)
  const [selected, setSelected] = useState<PengajuanResign | null>(null)
  const [catatanHR, setCatatanHR] = useState('')

  function handleSetujui(id: string) {
    const idx = db.pengajuanResign.findIndex(r => r.id === id)
    if (idx === -1) return
    const now = new Date().toISOString()
    db.pengajuanResign[idx] = {
      ...db.pengajuanResign[idx],
      status: 'DISETUJUI',
      diprosesOleh: 'staf-020',
      catatanHR: catatanHR || 'Disetujui oleh HR.',
      updatedAt: now,
    }
    // Update statusKaryawan jika resign disetujui
    const karIdx = db.karyawan.findIndex(k => k.id === db.pengajuanResign[idx].karyawanId)
    if (karIdx !== -1) {
      db.karyawan[karIdx] = { ...db.karyawan[karIdx], statusKaryawan: 'RESIGN', updatedAt: now }
    }
    persistDb()
    setList([...db.pengajuanResign])
    setSelected(db.pengajuanResign[idx])
    setCatatanHR('')
  }

  function handleTolak(id: string) {
    const idx = db.pengajuanResign.findIndex(r => r.id === id)
    if (idx === -1) return
    const now = new Date().toISOString()
    db.pengajuanResign[idx] = {
      ...db.pengajuanResign[idx],
      status: 'DITOLAK',
      diprosesOleh: 'staf-020',
      catatanHR: catatanHR || 'Ditolak oleh HR.',
      updatedAt: now,
    }
    persistDb()
    setList([...db.pengajuanResign])
    setSelected(db.pengajuanResign[idx])
    setCatatanHR('')
  }

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Manajemen Resign</h1>
        <p className="text-sm text-gray-500 mt-0.5">Kelola pengajuan pengunduran diri karyawan</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Pengajuan', value: list.length, color: 'text-gray-800' },
          { label: 'Diproses', value: list.filter(r => r.status === 'DIPROSES').length, color: 'text-amber-700' },
          { label: 'Disetujui', value: list.filter(r => r.status === 'DISETUJUI').length, color: 'text-green-700' },
          { label: 'Ditolak', value: list.filter(r => r.status === 'DITOLAK').length, color: 'text-red-700' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs text-gray-400">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-5">
        {/* Daftar */}
        <div className={`${selected ? 'w-80 shrink-0' : 'flex-1'}`}>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
              <h2 className="text-sm font-semibold text-gray-700">Daftar Pengajuan</h2>
            </div>
            <div className="divide-y divide-gray-100">
              {list.length === 0 && (
                <div className="py-10 text-center text-gray-400 text-sm">Belum ada pengajuan resign.</div>
              )}
              {list.map(r => {
                const kar = db.karyawan.find(k => k.id === r.karyawanId)
                return (
                  <div key={r.id}
                    onClick={() => setSelected(selected?.id === r.id ? null : r)}
                    className={`px-4 py-3 cursor-pointer hover:bg-gray-50 ${selected?.id === r.id ? 'bg-primary-50' : ''}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{kar?.nama}</p>
                        <p className="text-xs text-gray-400">{kar?.jabatan} · {kar?.departemen}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          Efektif: {formatTanggal(r.tanggalEfektif)}
                        </p>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLOR[r.status]}`}>
                        {STATUS_LABEL[r.status]}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Detail */}
        {selected && (() => {
          const kar = db.karyawan.find(k => k.id === selected.karyawanId)
          const updated = db.pengajuanResign.find(r => r.id === selected.id)!
          return (
            <div className="flex-1 space-y-4">
              <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                    <LogOut className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-gray-900">{kar?.nama}</h2>
                    <p className="text-sm text-gray-500">{kar?.jabatan} · {kar?.departemen}</p>
                  </div>
                  <span className={`ml-auto px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLOR[updated.status]}`}>
                    {STATUS_LABEL[updated.status]}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">Tanggal Pengajuan</p>
                    <p className="font-medium text-gray-800">{formatTanggal(updated.tanggalPengajuan)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">Tanggal Efektif</p>
                    <p className="font-medium text-gray-800">{formatTanggal(updated.tanggalEfektif)}</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-gray-400 mb-1">Alasan</p>
                  <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3">{updated.alasan}</p>
                </div>

                {updated.catatanHR && (
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Catatan HR</p>
                    <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3">{updated.catatanHR}</p>
                  </div>
                )}

                {(updated.status === 'DIAJUKAN' || updated.status === 'DIPROSES') && (
                  <div className="space-y-3 border-t border-gray-100 pt-4">
                    <div>
                      <label className="text-xs text-gray-500 font-medium">Catatan HR (opsional)</label>
                      <textarea
                        value={catatanHR}
                        onChange={e => setCatatanHR(e.target.value)}
                        rows={2}
                        className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                        placeholder="Tambahkan catatan..."
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSetujui(updated.id)}
                        className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700"
                      >
                        <CheckCircle className="w-4 h-4" /> Setujui Resign
                      </button>
                      <button
                        onClick={() => handleTolak(updated.id)}
                        className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-600"
                      >
                        <XCircle className="w-4 h-4" /> Tolak
                      </button>
                    </div>
                  </div>
                )}

                {updated.status === 'DISETUJUI' && (
                  <div className="flex items-center gap-2 text-green-700 bg-green-50 rounded-lg p-3 text-sm">
                    <CheckCircle className="w-4 h-4" />
                    Resign disetujui. Status karyawan diperbarui menjadi RESIGN.
                  </div>
                )}

                {updated.status === 'DITOLAK' && (
                  <div className="flex items-center gap-2 text-red-700 bg-red-50 rounded-lg p-3 text-sm">
                    <XCircle className="w-4 h-4" />
                    Pengajuan ditolak.
                  </div>
                )}
              </div>
            </div>
          )
        })()}
      </div>
    </div>
  )
}
