import { useState, useMemo } from 'react'
import { db } from '@shared/index'

function nilaiColor(nilai: number, kkm: number) {
  return nilai >= kkm ? 'text-green-700 bg-green-50' : 'text-red-700 bg-red-50'
}

function hurufColor(h: string) {
  if (h === 'A') return 'text-green-700'
  if (h === 'B') return 'text-blue-700'
  if (h === 'C') return 'text-yellow-700'
  return 'text-red-700'
}

export function RekapNilaiPage() {
  const semuaSemester = db.tahunAjaran.flatMap(ta => ta.semesters)
  const semuaKelas = db.kelas.filter(k => k.isActive)

  const [selectedSemId, setSelectedSemId] = useState(semuaSemester.find(s => s.status === 'AKTIF')?.id ?? '')
  const [selectedKelasId, setSelectedKelasId] = useState('')
  const [selectedMapelId, setSelectedMapelId] = useState('')
  const [expandedSantri, setExpandedSantri] = useState<string | null>(null)

  const mapelList = useMemo(() => {
    if (!selectedSemId || !selectedKelasId) return []
    return db.pengajaranAssignment
      .filter(pa => pa.semesterId === selectedSemId && pa.kelasId === selectedKelasId && pa.isActive)
      .map(pa => db.mataPelajaran.find(m => m.id === pa.mataPelajaranId))
      .filter(Boolean) as typeof db.mataPelajaran
  }, [selectedSemId, selectedKelasId])

  const kelas = db.kelas.find(k => k.id === selectedKelasId)
  const santriList = useMemo(() => {
    if (!selectedKelasId) return []
    return db.masterSantri.filter(s => s.status === 'AKTIF' && (s.kelas === kelas?.nama || s.kelas === selectedKelasId))
  }, [selectedKelasId, kelas])

  // Build rekap data
  const rekapData = useMemo(() => {
    const filteredMapel = selectedMapelId ? mapelList.filter(m => m.id === selectedMapelId) : mapelList
    return santriList.map(s => {
      const nilaiPerMapel: Record<string, { nilaiAkhir: number; nilaiHuruf: string; komponen: typeof db.nilaiSantri[0]['komponenNilai'] } | null> = {}
      filteredMapel.forEach(m => {
        const n = db.nilaiSantri.find(nn => nn.santriId === s.id && nn.mataPelajaranId === m.id && nn.semesterId === selectedSemId)
        nilaiPerMapel[m.id] = n ? { nilaiAkhir: n.nilaiAkhir, nilaiHuruf: n.nilaiHuruf, komponen: n.komponenNilai } : null
      })
      const allNilai = Object.values(nilaiPerMapel).filter(Boolean).map(n => n!.nilaiAkhir)
      const rataRata = allNilai.length > 0 ? Math.round((allNilai.reduce((a, b) => a + b, 0) / allNilai.length) * 10) / 10 : 0
      return { santri: s, nilaiPerMapel, rataRata }
    }).sort((a, b) => b.rataRata - a.rataRata)
      .map((item, idx) => ({ ...item, peringkat: idx + 1 }))
  }, [santriList, selectedSemId, mapelList, selectedMapelId])

  const filteredMapel = selectedMapelId ? mapelList.filter(m => m.id === selectedMapelId) : mapelList

  // Statistik
  const statistik = useMemo(() => {
    return filteredMapel.map(m => {
      const nilaiMapel = db.nilaiSantri.filter(n => n.mataPelajaranId === m.id && n.semesterId === selectedSemId && n.kelasId === selectedKelasId)
      const distribusi = { A: 0, B: 0, C: 0, D: 0, E: 0 }
      nilaiMapel.forEach(n => { distribusi[n.nilaiHuruf as keyof typeof distribusi] = (distribusi[n.nilaiHuruf as keyof typeof distribusi] ?? 0) + 1 })
      const remedialCount = nilaiMapel.filter(n => n.nilaiAkhir < m.kkm).length
      const tertinggi = nilaiMapel.length > 0 ? Math.max(...nilaiMapel.map(n => n.nilaiAkhir)) : 0
      const terendah = nilaiMapel.length > 0 ? Math.min(...nilaiMapel.map(n => n.nilaiAkhir)) : 0
      return { mapel: m, distribusi, remedialCount, tertinggi, terendah }
    })
  }, [filteredMapel, selectedSemId, selectedKelasId])

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-800">Rekap Nilai</h1>

      {/* Filter */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Semester <span className="text-red-400">*</span></label>
            <select value={selectedSemId} onChange={e => setSelectedSemId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="">-- Pilih Semester --</option>
              {semuaSemester.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Kelas <span className="text-red-400">*</span></label>
            <select value={selectedKelasId} onChange={e => { setSelectedKelasId(e.target.value); setSelectedMapelId('') }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="">-- Pilih Kelas --</option>
              {semuaKelas.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Mata Pelajaran (opsional)</label>
            <select value={selectedMapelId} onChange={e => setSelectedMapelId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
              disabled={mapelList.length === 0}>
              <option value="">-- Semua Mapel --</option>
              {mapelList.map(m => <option key={m.id} value={m.id}>{m.nama}</option>)}
            </select>
          </div>
        </div>
      </div>

      {selectedKelasId && selectedSemId && (
        <>
          {/* Tabel Rekap */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-700">Rekap Nilai — {kelas?.nama}</h2>
              <button className="text-xs text-gray-400 border border-gray-200 px-3 py-1.5 rounded-lg cursor-not-allowed">
                Ekspor Excel — Segera Hadir
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-600 text-xs">
                  <tr>
                    <th className="px-3 py-2 text-left w-6">#</th>
                    <th className="px-3 py-2 text-left min-w-[160px]">Nama</th>
                    {filteredMapel.map(m => (
                      <th key={m.id} className="px-3 py-2 text-center whitespace-nowrap">{m.kode}</th>
                    ))}
                    <th className="px-3 py-2 text-center">Rata-rata</th>
                    <th className="px-3 py-2 text-center">Peringkat</th>
                  </tr>
                </thead>
                <tbody>
                  {rekapData.length === 0 ? (
                    <tr><td colSpan={filteredMapel.length + 4} className="text-center py-8 text-gray-400">Belum ada data nilai.</td></tr>
                  ) : rekapData.map(row => (
                    <>
                      <tr key={row.santri.id}
                        className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer"
                        onClick={() => setExpandedSantri(expandedSantri === row.santri.id ? null : row.santri.id)}>
                        <td className="px-3 py-2 text-gray-400 text-xs">{row.peringkat}</td>
                        <td className="px-3 py-2">
                          <div className="font-medium text-gray-800">{row.santri.nama_lengkap}</div>
                          <div className="text-xs text-gray-400">{row.santri.nis}</div>
                        </td>
                        {filteredMapel.map(m => {
                          const n = row.nilaiPerMapel[m.id]
                          return (
                            <td key={m.id} className="px-3 py-2 text-center">
                              {n
                                ? <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${nilaiColor(n.nilaiAkhir, m.kkm)}`}>
                                    {n.nilaiAkhir} <span className={hurufColor(n.nilaiHuruf)}>({n.nilaiHuruf})</span>
                                  </span>
                                : <span className="text-gray-300 text-xs">—</span>
                              }
                            </td>
                          )
                        })}
                        <td className="px-3 py-2 text-center font-bold text-primary-700">{row.rataRata}</td>
                        <td className="px-3 py-2 text-center">
                          {row.peringkat <= 3
                            ? <span className="text-xs font-bold text-yellow-600">#{row.peringkat}</span>
                            : <span className="text-xs text-gray-500">#{row.peringkat}</span>}
                        </td>
                      </tr>
                      {expandedSantri === row.santri.id && (
                        <tr className="bg-blue-50">
                          <td colSpan={filteredMapel.length + 4} className="px-6 py-3">
                            <div className="text-xs font-semibold text-gray-600 mb-2">Detail Komponen Nilai</div>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                              {filteredMapel.map(m => {
                                const n = row.nilaiPerMapel[m.id]
                                if (!n) return null
                                return (
                                  <div key={m.id} className="bg-white rounded-lg p-2 border border-blue-100">
                                    <div className="font-medium text-gray-700 text-xs mb-1">{m.nama}</div>
                                    {n.komponen.map(k => (
                                      <div key={k.tipe} className="flex justify-between text-xs text-gray-500">
                                        <span>{k.tipe}</span><span>{k.nilai}</span>
                                      </div>
                                    ))}
                                  </div>
                                )
                              })}
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Statistik */}
          {statistik.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h2 className="font-semibold text-gray-700 mb-3">Statistik per Mata Pelajaran</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {statistik.map(s => (
                  <div key={s.mapel.id} className="border border-gray-100 rounded-lg p-3">
                    <div className="font-medium text-gray-700 mb-2">{s.mapel.nama} (KKM: {s.mapel.kkm})</div>
                    <div className="flex gap-2 text-xs mb-2">
                      {Object.entries(s.distribusi).map(([h, c]) => (
                        <span key={h} className={`px-2 py-0.5 rounded font-bold ${hurufColor(h)} bg-gray-50`}>
                          {h}: {c}
                        </span>
                      ))}
                    </div>
                    <div className="text-xs text-gray-500 space-y-0.5">
                      <div>Perlu Remedial: <span className="text-red-600 font-semibold">{s.remedialCount}</span> santri</div>
                      <div>Tertinggi: <span className="text-green-600 font-semibold">{s.tertinggi}</span> | Terendah: <span className="text-red-600 font-semibold">{s.terendah}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
