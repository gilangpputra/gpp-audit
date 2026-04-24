import { useState, useMemo } from 'react'
import { BookOpen, AlertCircle } from 'lucide-react'
import { db } from '@shared/index'
import { useAuthSantri } from '../../store/authSantriStore'

export function NilaiSantriPage() {
  const { session } = useAuthSantri()
  const santri = session?.santri
  if (!santri) return null

  // Build semester list from tahun ajaran
  const allSemesters = useMemo(() => {
    return db.tahunAjaran.flatMap(ta =>
      ta.semesters.map(s => ({ ...s, tahunAjaran: ta.nama }))
    )
  }, [])

  const activeSemester = useMemo(() =>
    allSemesters.find(s => s.status === 'AKTIF') ?? allSemesters[0],
  [allSemesters])

  const [selectedSemId, setSelectedSemId] = useState(activeSemester?.id ?? '')

  // Nilai for selected semester
  const nilaiList = useMemo(() =>
    db.nilaiSantri.filter(n => n.santriId === santri.id && n.semesterId === selectedSemId),
  [santri.id, selectedSemId])

  // Remedial list (not lulus)
  const remedialList = useMemo(() =>
    db.remedialRecord.filter(r => r.santriId === santri.id && r.status !== 'LULUS'),
  [santri.id])

  // Rapor status
  const raporList = useMemo(() =>
    db.statusRaporSantri.filter(r => r.santriId === santri.id),
  [santri.id])

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-900">Nilai & Akademik</h1>
          <p className="text-sm text-gray-500">Rekap nilai semester dan rapor</p>
        </div>
      </div>

      {/* Semester selector */}
      <div className="bg-white rounded-xl border border-gray-100 p-4">
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Pilih Semester</label>
        <select
          value={selectedSemId}
          onChange={e => setSelectedSemId(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          {allSemesters.map(s => (
            <option key={s.id} value={s.id}>
              {s.tahunAjaran} — {s.nama}
              {s.status === 'AKTIF' ? ' (Aktif)' : ''}
            </option>
          ))}
        </select>
      </div>

      {/* Tabel nilai */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-gray-400" />
          <h2 className="text-sm font-semibold text-gray-700">Daftar Nilai</h2>
          <span className="ml-auto text-xs text-gray-400">{nilaiList.length} mata pelajaran</span>
        </div>
        {nilaiList.length === 0 ? (
          <div className="py-10 text-center text-gray-400 text-sm">
            Belum ada data nilai untuk semester ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Mata Pelajaran</th>
                  <th className="px-3 py-2.5 text-center text-xs font-semibold text-gray-500">KKM</th>
                  <th className="px-3 py-2.5 text-center text-xs font-semibold text-gray-500">Nilai Akhir</th>
                  <th className="px-3 py-2.5 text-center text-xs font-semibold text-gray-500">Huruf</th>
                  <th className="px-3 py-2.5 text-center text-xs font-semibold text-gray-500">Predikat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {nilaiList.map(n => {
                  const mapel = db.mataPelajaran.find(m => m.id === n.mataPelajaranId)
                  const belowKkm = mapel && n.nilaiAkhir < mapel.kkm
                  return (
                    <tr key={n.id} className={belowKkm ? 'bg-red-50' : ''}>
                      <td className="px-4 py-2.5 font-medium text-gray-800">
                        {mapel?.nama ?? '-'}
                        {belowKkm && <span className="ml-2 text-xs text-red-500">Di bawah KKM</span>}
                      </td>
                      <td className="px-3 py-2.5 text-center text-gray-600">{mapel?.kkm ?? '-'}</td>
                      <td className={`px-3 py-2.5 text-center font-bold ${belowKkm ? 'text-red-600' : 'text-gray-800'}`}>
                        {n.nilaiAkhir.toFixed(1)}
                      </td>
                      <td className="px-3 py-2.5 text-center text-gray-700">{n.nilaiHuruf || '-'}</td>
                      <td className="px-3 py-2.5 text-center text-gray-600 text-xs">{n.predikat || '-'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Remedial */}
      {remedialList.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-semibold text-amber-800">Perlu Remedial</h2>
          </div>
          <div className="space-y-2">
            {remedialList.map(r => {
              const mapel = db.mataPelajaran.find(m => m.id === r.mataPelajaranId)
              return (
                <div key={r.id} className="flex items-center justify-between bg-white rounded-lg px-3 py-2 border border-amber-100">
                  <span className="text-sm font-medium text-gray-700">{mapel?.nama ?? '-'}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    r.status === 'REMEDIAL_DIJADWALKAN' ? 'bg-blue-100 text-blue-700' :
                    r.status === 'REMEDIAL_SELESAI'     ? 'bg-emerald-100 text-emerald-700' :
                    'bg-amber-100 text-amber-700'
                  }`}>
                    {r.status.replace(/_/g, ' ')}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Rapor */}
      <div className="bg-white rounded-xl border border-gray-100 p-4">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Status Rapor</h2>
        {raporList.length === 0 ? (
          <p className="text-sm text-gray-400">Belum ada data rapor.</p>
        ) : (
          <div className="space-y-2">
            {raporList.map(r => {
              const sem = allSemesters.find(s => s.id === r.semesterId)
              return (
                <div key={r.id} className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">{sem ? `${sem.tahunAjaran} — ${sem.nama}` : r.semesterId}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    r.status === 'SIAP'     ? 'bg-emerald-100 text-emerald-700' :
                    r.status === 'DIBLOKIR' ? 'bg-red-100 text-red-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {r.status}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
