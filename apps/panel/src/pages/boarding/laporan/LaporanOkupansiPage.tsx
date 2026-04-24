import { useState, useMemo } from 'react'
import { db } from '@shared/index'

const BULAN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']

export function LaporanOkupansiPage() {
  const [asramaFilter, setAsramaFilter] = useState('all')

  const asramaList = db.asrama.filter(a => a.isAktif)
  const kamarList = db.kamar

  const stats = useMemo(() => {
    return asramaList
      .filter(a => asramaFilter === 'all' || a.id === asramaFilter)
      .map(asrama => {
        const kamar = kamarList.filter(k => k.asramaId === asrama.id)
        const kapasitasTotal = kamar.reduce((s, k) => s + k.kapasitas, 0)
        const isiTotal = kamar.reduce((s, k) => s + k.jumlahIsi, 0)
        const persen = kapasitasTotal > 0 ? Math.round((isiTotal / kapasitasTotal) * 100) : 0
        const renovasi = kamar.filter(k => !k.isAktif).length
        return { asrama, kamar, kapasitasTotal, isiTotal, persen, renovasi }
      })
  }, [asramaFilter, asramaList, kamarList])

  // Simulasi tren okupansi 6 bulan (berbasis data seed)
  const tren = useMemo(() => {
    const totalKapasitas = kamarList.reduce((s, k) => s + k.kapasitas, 0)
    const totalIsi = kamarList.reduce((s, k) => s + k.jumlahIsi, 0)
    const base = totalKapasitas > 0 ? (totalIsi / totalKapasitas) * 100 : 0
    return Array.from({ length: 6 }, (_, i) => ({
      bulan: BULAN[(new Date().getMonth() - 5 + i + 12) % 12],
      persen: Math.round(Math.max(50, base - (5 - i) * 2 + (Math.random() * 4 - 2))),
    }))
  }, [kamarList])

  const maxTren = Math.max(...tren.map(t => t.persen), 100)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Laporan Okupansi Asrama</h1>
          <p className="text-sm text-gray-500 mt-0.5">Tingkat hunian kamar per asrama</p>
        </div>
        <select
          value={asramaFilter}
          onChange={e => setAsramaFilter(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="all">Semua Asrama</option>
          {asramaList.map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
        </select>
      </div>

      {/* Tren Okupansi */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Tren Okupansi 6 Bulan Terakhir</h2>
        <div className="flex items-end gap-3 h-32">
          {tren.map((t, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-xs font-medium text-gray-600">{t.persen}%</span>
              <div
                className="w-full rounded-t-sm bg-primary-500"
                style={{ height: `${(t.persen / maxTren) * 100}%`, minHeight: 4 }}
              />
              <span className="text-xs text-gray-400">{t.bulan}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tabel per Asrama */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Asrama</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Kapasitas</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Terisi</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">% Okupansi</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Kamar Nonaktif</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {stats.map(({ asrama, kapasitasTotal, isiTotal, persen, renovasi }) => (
              <tr key={asrama.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900">{asrama.nama}</p>
                  <p className="text-xs text-gray-400">{asrama.gender}</p>
                </td>
                <td className="px-4 py-3 text-center text-gray-700">{kapasitasTotal}</td>
                <td className="px-4 py-3 text-center text-gray-700">{isiTotal}</td>
                <td className="px-4 py-3 text-center">
                  <div className="flex items-center gap-2 justify-center">
                    <div className="w-16 bg-gray-200 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full bg-primary-500"
                        style={{ width: `${persen}%` }}
                      />
                    </div>
                    <span className={`font-medium ${persen >= 90 ? 'text-red-600' : persen >= 70 ? 'text-amber-600' : 'text-green-600'}`}>
                      {persen}%
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-center">
                  {renovasi > 0
                    ? <span className="text-amber-600 font-medium">{renovasi} kamar</span>
                    : <span className="text-gray-400">—</span>
                  }
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                    persen >= 95 ? 'bg-red-100 text-red-700' :
                    persen >= 80 ? 'bg-amber-100 text-amber-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {persen >= 95 ? 'Penuh' : persen >= 80 ? 'Hampir Penuh' : 'Normal'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {stats.length === 0 && (
          <div className="text-center py-8 text-gray-400 text-sm">Tidak ada data</div>
        )}
      </div>

      {/* Detail per Kamar */}
      {stats.map(({ asrama, kamar }) => (
        <div key={asrama.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
            <h3 className="text-sm font-semibold text-gray-700">Detail Kamar — {asrama.nama}</h3>
          </div>
          <div className="divide-y divide-gray-100">
            {kamar.map(k => {
              const persen = k.kapasitas > 0 ? Math.round((k.jumlahIsi / k.kapasitas) * 100) : 0
              return (
                <div key={k.id} className="flex items-center gap-4 px-4 py-3">
                  <span className="text-sm font-medium text-gray-800 w-24">{k.namaKamar}</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div className="h-2 rounded-full bg-primary-500" style={{ width: `${persen}%` }} />
                  </div>
                  <span className="text-sm text-gray-600 w-24 text-right">
                    {k.jumlahIsi}/{k.kapasitas} ({persen}%)
                  </span>
                  {!k.isAktif && (
                    <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded">Nonaktif</span>
                  )}
                </div>
              )
            })}
            {kamar.length === 0 && (
              <div className="text-center py-4 text-gray-400 text-sm">Belum ada kamar</div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
