import { useState, useMemo } from 'react'
import { db } from '@shared/index'
import { AlertTriangle } from 'lucide-react'

const BULAN_LABEL: Record<number, string> = {
  1: 'Januari', 2: 'Februari', 3: 'Maret', 4: 'April',
  5: 'Mei', 6: 'Juni', 7: 'Juli', 8: 'Agustus',
  9: 'September', 10: 'Oktober', 11: 'November', 12: 'Desember',
}

interface RekapRow {
  santriId: string
  nama: string
  hadir: number
  sakit: number
  izin: number
  alpha: number
  terlambat: number
  total: number
  persen: number
}

export function RekapAbsensiPage() {
  const taAktif = db.tahunAjaran.find(t => t.status === 'AKTIF')
  const semesterAktif = taAktif?.semesters.find(s => s.status === 'AKTIF')

  const [filterSemId, setFilterSemId] = useState(semesterAktif?.id ?? taAktif?.semesters[0]?.id ?? '')
  const [filterKelasId, setFilterKelasId] = useState(db.kelas.find(k => k.isActive)?.id ?? '')
  const [filterBulan, setFilterBulan] = useState(new Date().getMonth() + 1)
  const [filterTahun] = useState(new Date().getFullYear())

  const semesters = taAktif?.semesters ?? []
  const kelasList = db.kelas.filter(k => k.isActive)
  const kelas = db.kelas.find(k => k.id === filterKelasId)

  const santriList = useMemo(() => {
    if (!kelas) return []
    return db.masterSantri.filter(s => s.status === 'AKTIF' && s.kelas === kelas.nama)
  }, [kelas])

  // Slots kelas ini dalam semester ini
  const slotIds = useMemo(() => {
    return new Set(
      db.slotJadwal
        .filter(sj => sj.semesterId === filterSemId && sj.kelasId === filterKelasId && sj.isActive)
        .map(sj => sj.id)
    )
  }, [filterSemId, filterKelasId])

  const rekap = useMemo((): RekapRow[] => {
    return santriList.map(santri => {
      const records = db.absensiRecord.filter(a => {
        if (a.santriId !== santri.id) return false
        if (!slotIds.has(a.slotJadwalId)) return false
        const [yStr, mStr] = a.tanggal.split('-')
        return parseInt(yStr) === filterTahun && parseInt(mStr) === filterBulan
      })
      const hadir     = records.filter(r => r.status === 'HADIR').length
      const sakit     = records.filter(r => r.status === 'SAKIT').length
      const izin      = records.filter(r => r.status === 'IZIN').length
      const alpha     = records.filter(r => r.status === 'ALPHA').length
      const terlambat = records.filter(r => r.status === 'TERLAMBAT').length
      const total     = hadir + sakit + izin + alpha + terlambat
      const persen    = total === 0 ? 100 : Math.round(((hadir + terlambat) / total) * 100)
      return { santriId: santri.id, nama: santri.nama_lengkap, hadir, sakit, izin, alpha, terlambat, total, persen }
    })
  }, [santriList, slotIds, filterBulan, filterTahun])

  const belowThreshold = rekap.filter(r => r.total > 0 && r.persen < 80)

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-gray-900">Rekap Absensi</h1>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-3 mb-4">
        <select value={filterSemId} onChange={e => setFilterSemId(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          {semesters.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
        </select>
        <select value={filterKelasId} onChange={e => setFilterKelasId(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">— Pilih Kelas —</option>
          {kelasList.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
        </select>
        <select value={filterBulan} onChange={e => setFilterBulan(parseInt(e.target.value))}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          {Object.entries(BULAN_LABEL).map(([num, nama]) => (
            <option key={num} value={num}>{nama}</option>
          ))}
        </select>
      </div>

      {belowThreshold.length > 0 && (
        <div className="mb-4 flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-700">{belowThreshold.length} santri kehadiran &lt; 80%</p>
            <p className="text-xs text-red-600 mt-0.5">
              {belowThreshold.map(r => r.nama).join(', ')}
            </p>
          </div>
        </div>
      )}

      {!filterKelasId ? (
        <div className="bg-white rounded-xl border border-gray-100 py-12 text-center text-sm text-gray-400">
          Pilih kelas untuk melihat rekap absensi
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          {rekap.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-400">Tidak ada data absensi bulan ini</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b border-gray-100 bg-gray-50">
                <tr>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs">Santri</th>
                  <th className="text-center py-3 px-3 font-medium text-green-600 text-xs">Hadir</th>
                  <th className="text-center py-3 px-3 font-medium text-blue-600 text-xs">Sakit</th>
                  <th className="text-center py-3 px-3 font-medium text-amber-600 text-xs">Izin</th>
                  <th className="text-center py-3 px-3 font-medium text-orange-600 text-xs">Terlambat</th>
                  <th className="text-center py-3 px-3 font-medium text-red-600 text-xs">Alpha</th>
                  <th className="text-center py-3 px-3 font-medium text-gray-500 text-xs">Total</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-500 text-xs">% Kehadiran</th>
                </tr>
              </thead>
              <tbody>
                {rekap.map(r => (
                  <tr key={r.santriId} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-800">
                      {r.nama}
                      {r.total > 0 && r.persen < 80 && (
                        <span className="ml-2 inline-flex items-center gap-1 text-[10px] font-semibold text-red-600 bg-red-50 px-1.5 py-0.5 rounded-full">
                          <AlertTriangle className="w-3 h-3" /> Perlu perhatian
                        </span>
                      )}
                    </td>
                    <td className="text-center py-3 px-3 font-semibold text-green-700">{r.hadir}</td>
                    <td className="text-center py-3 px-3 text-blue-600">{r.sakit}</td>
                    <td className="text-center py-3 px-3 text-amber-600">{r.izin}</td>
                    <td className="text-center py-3 px-3 text-orange-600">{r.terlambat}</td>
                    <td className="text-center py-3 px-3 font-semibold text-red-600">{r.alpha}</td>
                    <td className="text-center py-3 px-3 text-gray-600">{r.total}</td>
                    <td className="text-center py-3 px-4">
                      {r.total === 0 ? (
                        <span className="text-gray-300 text-xs">—</span>
                      ) : (
                        <div className="flex items-center gap-2 justify-center">
                          <div className="w-20 h-1.5 rounded-full bg-gray-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${r.persen >= 80 ? 'bg-green-500' : r.persen >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                              style={{ width: `${r.persen}%` }}
                            />
                          </div>
                          <span className={`text-xs font-semibold ${r.persen >= 80 ? 'text-green-700' : r.persen >= 60 ? 'text-amber-600' : 'text-red-600'}`}>
                            {r.persen}%
                          </span>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  )
}
