import { useState, useMemo } from 'react'
import { db } from '@shared/index'

function getTargetPertemuan(jamPerMinggu: number, semesterId: string): number {
  const sem = db.tahunAjaran.flatMap(t => t.semesters).find(s => s.id === semesterId)
  if (!sem) return 0
  const mulai = new Date(sem.tanggalMulai)
  const selesai = new Date(sem.tanggalSelesai)
  const totalMs = selesai.getTime() - mulai.getTime()
  const totalMinggu = Math.ceil(totalMs / (1000 * 60 * 60 * 24 * 7))

  // Kurangi minggu libur dari eventKalender
  const liburEvents = db.eventKalender.filter(e => e.semesterId === semesterId && e.isLibur)
  let totalHariLibur = 0
  liburEvents.forEach(ev => {
    const start = new Date(ev.tanggalMulai)
    const end = new Date(ev.tanggalSelesai)
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
    totalHariLibur += days
  })
  const mingguLibur = Math.floor(totalHariLibur / 5)
  const efektif = Math.max(totalMinggu - mingguLibur, 1)
  return efektif * jamPerMinggu
}

function getTerlaksana(slotIds: string[]): number {
  const jurnal = db.jurnalKelas.filter(j => slotIds.includes(j.slotJadwalId))
  return jurnal.length
}

export function LaporanProgresPage() {
  const kelasList = db.kelas
  const tahunAjaranList = db.tahunAjaran
  const mapelList = db.mataPelajaran

  const [kelasId, setKelasId] = useState(kelasList[0]?.id ?? '')
  const [semesterId, setSemesterId] = useState(() => {
    const ta = tahunAjaranList.find(t => t.status === 'AKTIF')
    return ta?.semesters.find(s => s.status === 'AKTIF')?.id ?? ta?.semesters[0]?.id ?? ''
  })
  const [filterMapel, setFilterMapel] = useState('')

  const allSemesters = useMemo(() =>
    tahunAjaranList.flatMap(t => t.semesters.map(s => ({ ...s, taNama: t.nama })))
  , [])

  const rows = useMemo(() => {
    const slots = db.slotJadwal.filter(s => s.kelasId === kelasId && s.semesterId === semesterId)
    const assignments = db.pengajaranAssignment.filter(
      a => a.kelasId === kelasId && a.semesterId === semesterId && a.isActive
    )

    return assignments
      .filter(a => !filterMapel || a.mataPelajaranId === filterMapel)
      .map(a => {
        const mapel = mapelList.find(m => m.id === a.mataPelajaranId)
        if (!mapel) return null
        const guru = db.staf.find(s => s.id === a.guruId)
        const slotIds = slots.filter(s => s.pengajaranAssignmentId === a.id).map(s => s.id)
        const target = getTargetPertemuan(mapel.isActive ? (a.jamPerMinggu ?? 2) : 2, semesterId)
        const terlaksana = getTerlaksana(slotIds)
        const progres = target > 0 ? Math.min(Math.round((terlaksana / target) * 100), 100) : 0
        return { mapel, guru, target, terlaksana, progres }
      })
      .filter(Boolean) as { mapel: typeof mapelList[0]; guru: typeof db.staf[0] | undefined; target: number; terlaksana: number; progres: number }[]
  }, [kelasId, semesterId, filterMapel])

  const avgProgres = rows.length > 0
    ? Math.round(rows.reduce((s, r) => s + r.progres, 0) / rows.length)
    : 0

  function getBadge(pct: number) {
    if (pct >= 80) return { label: 'Baik', cls: 'bg-green-100 text-green-700' }
    if (pct >= 60) return { label: 'Cukup', cls: 'bg-yellow-100 text-yellow-700' }
    return { label: 'Perlu Perhatian', cls: 'bg-red-100 text-red-700' }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Laporan Progres Kurikulum</h1>
        <p className="text-sm text-gray-500">Persentase ketercapaian target pertemuan per mata pelajaran</p>
      </div>

      {/* Summary card */}
      <div className="bg-white border border-gray-100 rounded-xl p-4 flex items-center gap-4">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold ${
          avgProgres >= 80 ? 'bg-green-100 text-green-700' : avgProgres >= 60 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
        }`}>{avgProgres}%</div>
        <div>
          <p className="font-semibold text-gray-900">Rata-rata Progres Kurikulum</p>
          <p className="text-sm text-gray-500">{rows.length} mata pelajaran · {kelasList.find(k => k.id === kelasId)?.nama}</p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-3 flex-wrap">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Kelas</label>
          <select value={kelasId} onChange={e => setKelasId(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
            {kelasList.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Semester</label>
          <select value={semesterId} onChange={e => setSemesterId(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
            {allSemesters.map(s => (
              <option key={s.id} value={s.id}>{s.taNama} — {s.nama}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Mata Pelajaran</label>
          <select value={filterMapel} onChange={e => setFilterMapel(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
            <option value="">Semua</option>
            {mapelList.map(m => <option key={m.id} value={m.id}>{m.nama}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th className="px-4 py-3 text-left">Mata Pelajaran</th>
              <th className="px-4 py-3 text-left">Guru</th>
              <th className="px-4 py-3 text-center">Target</th>
              <th className="px-4 py-3 text-center">Terlaksana</th>
              <th className="px-4 py-3 text-left">Progres</th>
              <th className="px-4 py-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {rows.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">Tidak ada data untuk filter ini</td></tr>
            ) : rows.map(row => {
              const badge = getBadge(row.progres)
              return (
                <tr key={row.mapel.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{row.mapel.nama}</p>
                    <p className="text-xs text-gray-400">{row.mapel.kode}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {row.guru?.nama ?? <span className="text-gray-400 italic">Belum ditentukan</span>}
                  </td>
                  <td className="px-4 py-3 text-center text-gray-700">{row.target} pertemuan</td>
                  <td className="px-4 py-3 text-center font-medium text-gray-900">{row.terlaksana}</td>
                  <td className="px-4 py-3 w-48">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-100 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            row.progres >= 80 ? 'bg-green-500' : row.progres >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${row.progres}%` }} />
                      </div>
                      <span className="text-xs font-medium text-gray-700 w-10 text-right">{row.progres}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
