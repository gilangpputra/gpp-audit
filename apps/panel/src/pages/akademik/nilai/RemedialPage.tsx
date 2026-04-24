import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import type { StatusRemedial } from '@shared/types'
import { updateRemedialRecord, selesaikanRemedial } from '../../../store/academicStoreLanjutan'

const STATUS_BADGE: Record<StatusRemedial, { label: string; cls: string }> = {
  PERLU_REMEDIAL:       { label: 'Perlu Remedial',   cls: 'bg-red-100 text-red-700' },
  REMEDIAL_DIJADWALKAN: { label: 'Dijadwalkan',       cls: 'bg-blue-100 text-blue-700' },
  REMEDIAL_SELESAI:     { label: 'Selesai',           cls: 'bg-purple-100 text-purple-700' },
  LULUS:                { label: 'Lulus',             cls: 'bg-green-100 text-green-700' },
}

export function RemedialPage() {
  const [filterStatus, setFilterStatus] = useState<StatusRemedial | ''>('')
  const [filterKelasId, setFilterKelasId] = useState('')
  const [filterMapelId, setFilterMapelId] = useState('')

  // Modal jadwalkan
  const [jadwalModal, setJadwalModal] = useState<{ remId: string; tanggal: string; bentuk: string } | null>(null)
  // Modal input nilai
  const [nilaiModal, setNilaiModal] = useState<{ remId: string; nilai: number } | null>(null)

  const semuaKelas = db.kelas.filter(k => k.isActive)
  const semuaMapel = db.mataPelajaran.filter(m => m.isActive)

  const filtered = useMemo(() => {
    return db.remedialRecord.filter(r => {
      if (filterStatus && r.status !== filterStatus) return false
      if (filterKelasId && r.kelasId !== filterKelasId) return false
      if (filterMapelId && r.mataPelajaranId !== filterMapelId) return false
      return true
    })
  }, [filterStatus, filterKelasId, filterMapelId])

  // Summary
  const summary = {
    total:       db.remedialRecord.filter(r => r.status === 'PERLU_REMEDIAL').length,
    dijadwalkan: db.remedialRecord.filter(r => r.status === 'REMEDIAL_DIJADWALKAN').length,
    selesai:     db.remedialRecord.filter(r => r.status === 'REMEDIAL_SELESAI').length,
    lulus:       db.remedialRecord.filter(r => r.status === 'LULUS').length,
  }

  function handleJadwalkan() {
    if (!jadwalModal) return
    updateRemedialRecord(jadwalModal.remId, {
      status: 'REMEDIAL_DIJADWALKAN',
      tanggalRemedial: jadwalModal.tanggal,
      bentukRemedial: jadwalModal.bentuk,
    })
    setJadwalModal(null)
  }

  function handleInputNilai() {
    if (!nilaiModal) return
    selesaikanRemedial(nilaiModal.remId, nilaiModal.nilai)
    setNilaiModal(null)
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-800">Remedial & Remedi</h1>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Perlu Remedial', count: summary.total,       cls: 'border-red-200 bg-red-50 text-red-700' },
          { label: 'Dijadwalkan',   count: summary.dijadwalkan, cls: 'border-blue-200 bg-blue-50 text-blue-700' },
          { label: 'Selesai',       count: summary.selesai,     cls: 'border-purple-200 bg-purple-50 text-purple-700' },
          { label: 'Lulus',         count: summary.lulus,       cls: 'border-green-200 bg-green-50 text-green-700' },
        ].map(s => (
          <div key={s.label} className={`rounded-xl border p-4 text-center ${s.cls}`}>
            <div className="text-2xl font-bold">{s.count}</div>
            <div className="text-xs mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Status</label>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as StatusRemedial | '')}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="">-- Semua Status --</option>
              {(Object.keys(STATUS_BADGE) as StatusRemedial[]).map(s => (
                <option key={s} value={s}>{STATUS_BADGE[s].label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Kelas</label>
            <select value={filterKelasId} onChange={e => setFilterKelasId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="">-- Semua Kelas --</option>
              {semuaKelas.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Mapel</label>
            <select value={filterMapelId} onChange={e => setFilterMapelId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="">-- Semua Mapel --</option>
              {semuaMapel.map(m => <option key={m.id} value={m.id}>{m.nama}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 text-xs">
            <tr>
              <th className="px-3 py-2 text-left">Santri</th>
              <th className="px-3 py-2 text-left">Kelas</th>
              <th className="px-3 py-2 text-left">Mapel</th>
              <th className="px-3 py-2 text-center">Nilai Awal</th>
              <th className="px-3 py-2 text-center">Nilai Remedial</th>
              <th className="px-3 py-2 text-left">Tanggal</th>
              <th className="px-3 py-2 text-left">Bentuk</th>
              <th className="px-3 py-2 text-center">Status</th>
              <th className="px-3 py-2 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={9} className="text-center py-8 text-gray-400">Tidak ada data remedial.</td></tr>
            ) : filtered.map(rem => {
              const santri = db.masterSantri.find(s => s.id === rem.santriId)
              const kelas = db.kelas.find(k => k.id === rem.kelasId)
              const mapel = db.mataPelajaran.find(m => m.id === rem.mataPelajaranId)
              const badge = STATUS_BADGE[rem.status]
              return (
                <tr key={rem.id} className={`border-t border-gray-100 ${
                  rem.status === 'PERLU_REMEDIAL' ? 'bg-yellow-50' :
                  rem.status === 'REMEDIAL_DIJADWALKAN' ? 'bg-blue-50' : ''
                }`}>
                  <td className="px-3 py-2">
                    <div className="font-medium">{santri?.nama_lengkap ?? rem.santriId}</div>
                    <div className="text-xs text-gray-400">{santri?.nis}</div>
                  </td>
                  <td className="px-3 py-2 text-gray-600">{kelas?.nama ?? rem.kelasId}</td>
                  <td className="px-3 py-2 text-gray-600">{mapel?.nama ?? rem.mataPelajaranId}</td>
                  <td className="px-3 py-2 text-center font-bold text-red-600">{rem.nilaiSebelumRemedial}</td>
                  <td className="px-3 py-2 text-center">
                    {rem.nilaiSetelahRemedial !== undefined
                      ? <span className={rem.nilaiSetelahRemedial >= (mapel?.kkm ?? 75) ? 'text-green-600 font-bold' : 'text-orange-600 font-bold'}>
                          {rem.nilaiSetelahRemedial}
                        </span>
                      : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-3 py-2 text-gray-600 text-xs">{rem.tanggalRemedial ?? '—'}</td>
                  <td className="px-3 py-2 text-gray-600 text-xs">{rem.bentukRemedial}</td>
                  <td className="px-3 py-2 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${badge.cls}`}>{badge.label}</span>
                  </td>
                  <td className="px-3 py-2 text-center">
                    {rem.status === 'PERLU_REMEDIAL' && (
                      <button onClick={() => setJadwalModal({ remId: rem.id, tanggal: '', bentuk: 'Ujian Ulang' })}
                        className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700">
                        Jadwalkan
                      </button>
                    )}
                    {rem.status === 'REMEDIAL_DIJADWALKAN' && (
                      <button onClick={() => setNilaiModal({ remId: rem.id, nilai: 0 })}
                        className="text-xs bg-purple-600 text-white px-2 py-1 rounded hover:bg-purple-700">
                        Input Nilai
                      </button>
                    )}
                    {(rem.status === 'REMEDIAL_SELESAI') && (
                      <button onClick={() => updateRemedialRecord(rem.id, { status: 'LULUS' })}
                        className="text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700">
                        Tandai Lulus
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Modal Jadwalkan */}
      {jadwalModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h3 className="font-semibold text-gray-800 mb-4">Jadwalkan Remedial</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Tanggal Remedial</label>
                <input type="date" value={jadwalModal.tanggal}
                  onChange={e => setJadwalModal(p => p ? { ...p, tanggal: e.target.value } : null)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Bentuk Remedial</label>
                <select value={jadwalModal.bentuk}
                  onChange={e => setJadwalModal(p => p ? { ...p, bentuk: e.target.value } : null)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
                  <option>Ujian Ulang</option>
                  <option>Tugas Tambahan</option>
                  <option>Presentasi</option>
                  <option>Praktek</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => setJadwalModal(null)}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600">Batal</button>
              <button onClick={handleJadwalkan} disabled={!jadwalModal.tanggal}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-40">
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Input Nilai */}
      {nilaiModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h3 className="font-semibold text-gray-800 mb-4">Input Nilai Setelah Remedial</h3>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Nilai (0–100)</label>
              <input type="number" min={0} max={100} value={nilaiModal.nilai}
                onChange={e => setNilaiModal(p => p ? { ...p, nilai: Number(e.target.value) } : null)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => setNilaiModal(null)}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600">Batal</button>
              <button onClick={handleInputNilai}
                className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700">
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
