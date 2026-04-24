import { useState, useMemo } from 'react'
import { db } from '@shared/index'

export function LaporanAnalisisNilaiPage() {
  const kelasList = db.kelas
  const mapelList = db.mataPelajaran
  const tahunAjaranList = db.tahunAjaran

  const [kelasId, setKelasId] = useState(kelasList[0]?.id ?? '')
  const [semesterId, setSemesterId] = useState(() => {
    const ta = tahunAjaranList.find(t => t.status === 'AKTIF')
    return ta?.semesters.find(s => s.status === 'AKTIF')?.id ?? ta?.semesters[0]?.id ?? ''
  })
  const [filterMapel, setFilterMapel] = useState('')

  const allSemesters = useMemo(() =>
    tahunAjaranList.flatMap(t => t.semesters.map(s => ({ ...s, taNama: t.nama })))
  , [])

  const santriKelas = useMemo(() => {
    const kelasObj = db.kelas.find(k => k.id === kelasId)
    if (!kelasObj) return []
    return db.masterSantri.filter(s => s.kelas === kelasObj.nama && s.status === 'AKTIF')
  }, [kelasId])

  const nilaiAll = useMemo(() =>
    db.nilaiSantri.filter(n => n.kelasId === kelasId && n.semesterId === semesterId)
  , [kelasId, semesterId])

  // Section 1: Distribusi Nilai per predikat
  const distribusi = useMemo(() => {
    const filtered = filterMapel ? nilaiAll.filter(n => n.mataPelajaranId === filterMapel) : nilaiAll
    const buckets: Record<string, number> = {
      'A (Sangat Baik)': 0,
      'B (Baik)': 0,
      'C (Cukup)': 0,
      'D (Kurang)': 0,
      'E (Sangat Kurang)': 0,
    }
    filtered.forEach(n => {
      if (n.nilaiHuruf === 'A') buckets['A (Sangat Baik)']++
      else if (n.nilaiHuruf === 'B') buckets['B (Baik)']++
      else if (n.nilaiHuruf === 'C') buckets['C (Cukup)']++
      else if (n.nilaiHuruf === 'D') buckets['D (Kurang)']++
      else buckets['E (Sangat Kurang)']++
    })
    const total = filtered.length
    return Object.entries(buckets).map(([label, count]) => ({
      label, count, pct: total > 0 ? Math.round((count / total) * 100) : 0,
    }))
  }, [nilaiAll, filterMapel])

  // Section 2: Rekap per santri
  const santriRekap = useMemo(() => {
    return santriKelas.map(s => {
      const nilaiSantri = nilaiAll.filter(n => n.santriId === s.id)
      const mapelValues: Record<string, number> = {}
      nilaiSantri.forEach(n => { mapelValues[n.mataPelajaranId] = n.nilaiAkhir })
      const avg = nilaiSantri.length > 0
        ? Math.round((nilaiSantri.reduce((sum, n) => sum + n.nilaiAkhir, 0) / nilaiSantri.length) * 10) / 10
        : null
      return { santri: s, mapelValues, avg }
    }).sort((a, b) => (b.avg ?? 0) - (a.avg ?? 0))
      .map((row, idx) => ({ ...row, peringkat: row.avg !== null ? idx + 1 : null }))
  }, [santriKelas, nilaiAll])

  // Section 3: Perbandingan antar kelas (when mapel selected)
  const perbandinganKelas = useMemo(() => {
    if (!filterMapel) return []
    return kelasList.map(k => {
      const nilaiKelas = db.nilaiSantri.filter(
        n => n.kelasId === k.id && n.semesterId === semesterId && n.mataPelajaranId === filterMapel
      )
      if (!nilaiKelas.length) return null
      const mapel = mapelList.find(m => m.id === filterMapel)
      const kkm = mapel?.kkm ?? 75
      const vals = nilaiKelas.map(n => n.nilaiAkhir)
      const avg = Math.round((vals.reduce((s, v) => s + v, 0) / vals.length) * 10) / 10
      const lulusKkm = nilaiKelas.filter(n => n.nilaiAkhir >= kkm).length
      return {
        kelas: k.nama,
        avg,
        tertinggi: Math.max(...vals),
        terendah: Math.min(...vals),
        pctLulus: Math.round((lulusKkm / nilaiKelas.length) * 100),
      }
    }).filter(Boolean) as { kelas: string; avg: number; tertinggi: number; terendah: number; pctLulus: number }[]
  }, [filterMapel, semesterId])

  const activeMapelList = useMemo(() => {
    const ids = new Set(nilaiAll.map(n => n.mataPelajaranId))
    return mapelList.filter(m => ids.has(m.id))
  }, [nilaiAll])

  const kkm = mapelList.find(m => m.id === filterMapel)?.kkm ?? 75

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Analisis Nilai</h1>
        <p className="text-sm text-gray-500">Distribusi, rekap per santri, dan perbandingan antar kelas</p>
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
          <label className="block text-xs text-gray-500 mb-1">Mata Pelajaran (opsional)</label>
          <select value={filterMapel} onChange={e => setFilterMapel(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
            <option value="">Semua Mapel</option>
            {activeMapelList.map(m => <option key={m.id} value={m.id}>{m.nama}</option>)}
          </select>
        </div>
      </div>

      {/* Section 1: Distribusi Nilai */}
      <div className="bg-white border border-gray-100 rounded-xl p-4">
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Distribusi Nilai</h2>
        <div className="space-y-2">
          {distribusi.map(d => (
            <div key={d.label} className="flex items-center gap-3">
              <span className="text-xs text-gray-600 w-36 shrink-0">{d.label}</span>
              <div className="flex-1 bg-gray-100 rounded-full h-3">
                <div className="bg-primary-500 h-3 rounded-full" style={{ width: `${d.pct}%` }} />
              </div>
              <span className="text-xs font-medium text-gray-700 w-20 text-right">
                {d.count} ({d.pct}%)
              </span>
            </div>
          ))}
          {distribusi.every(d => d.count === 0) && (
            <p className="text-sm text-gray-400 text-center py-4">Tidak ada data nilai</p>
          )}
        </div>
      </div>

      {/* Section 2: Rekap per Santri */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Rekap per Santri</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[600px]">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
              <tr>
                <th className="px-4 py-3 text-center w-10">#</th>
                <th className="px-4 py-3 text-left">Santri</th>
                {activeMapelList.slice(0, 6).map(m => (
                  <th key={m.id} className="px-3 py-3 text-center text-[10px]">{m.kode}</th>
                ))}
                <th className="px-4 py-3 text-center">Rata-rata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {santriRekap.length === 0 ? (
                <tr><td colSpan={activeMapelList.length + 3} className="px-4 py-8 text-center text-gray-400">
                  Tidak ada data
                </td></tr>
              ) : santriRekap.map(row => (
                <tr key={row.santri.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 text-center text-gray-500 text-xs">
                    {row.peringkat ?? '—'}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900 text-xs">{row.santri.nama_lengkap}</p>
                    <p className="text-[10px] text-gray-400">{row.santri.nis}</p>
                  </td>
                  {activeMapelList.slice(0, 6).map(m => {
                    const val = row.mapelValues[m.id]
                    const isBelow = val !== undefined && val < kkm
                    return (
                      <td key={m.id} className="px-3 py-3 text-center text-xs">
                        {val !== undefined ? (
                          <span className={`font-medium ${isBelow ? 'text-red-500' : 'text-gray-900'}`}>
                            {val}
                          </span>
                        ) : <span className="text-gray-300">—</span>}
                      </td>
                    )
                  })}
                  <td className="px-4 py-3 text-center">
                    {row.avg !== null ? (
                      <span className="font-semibold text-primary-700">{row.avg}</span>
                    ) : <span className="text-gray-400">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 3: Perbandingan Kelas */}
      {filterMapel && (
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">
              Perbandingan Antar Kelas — {mapelList.find(m => m.id === filterMapel)?.nama}
            </h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
              <tr>
                <th className="px-4 py-3 text-left">Kelas</th>
                <th className="px-4 py-3 text-center">Rata-rata</th>
                <th className="px-4 py-3 text-center">Tertinggi</th>
                <th className="px-4 py-3 text-center">Terendah</th>
                <th className="px-4 py-3 text-center">% Lulus KKM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {perbandinganKelas.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-400">Tidak ada data</td></tr>
              ) : perbandinganKelas.map(row => (
                <tr key={row.kelas} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-medium text-gray-900">{row.kelas}</td>
                  <td className="px-4 py-3 text-center font-semibold text-primary-700">{row.avg}</td>
                  <td className="px-4 py-3 text-center text-green-600">{row.tertinggi}</td>
                  <td className="px-4 py-3 text-center text-red-500">{row.terendah}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      row.pctLulus >= 80 ? 'bg-green-100 text-green-700' :
                      row.pctLulus >= 60 ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>{row.pctLulus}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
