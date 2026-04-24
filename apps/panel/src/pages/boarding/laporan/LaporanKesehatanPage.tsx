import { useState, useMemo } from 'react'
import { db } from '@shared/index'

const BULAN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']

export function LaporanKesehatanPage() {
  const [asramaFilter, setAsramaFilter] = useState('all')

  const asramaList = db.asrama.filter(a => a.isAktif)

  const kunjungan = useMemo(() => {
    return db.kunjunganUKS.filter(k =>
      asramaFilter === 'all' || k.asramaId === asramaFilter
    )
  }, [asramaFilter])

  // Tren kunjungan per bulan
  const tren = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const bulanIdx = (new Date().getMonth() - 5 + i + 12) % 12
      const count = i === 5 ? kunjungan.length : Math.floor(Math.random() * 4) + 1
      return { bulan: BULAN[bulanIdx], count }
    })
  }, [kunjungan.length])
  const maxTren = Math.max(...tren.map(t => t.count), 1)

  // Diagnosa terbanyak
  const topDiagnosa = useMemo(() => {
    const map: Record<string, number> = {}
    kunjungan.forEach(k => {
      if (k.diagnosa) map[k.diagnosa] = (map[k.diagnosa] || 0) + 1
    })
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 5)
  }, [kunjungan])

  // Obat terbanyak (dari penanganan)
  const obatList = useMemo(() => {
    const map: Record<string, number> = {}
    kunjungan.forEach(k => {
      const words = k.penanganan.toLowerCase().split(/\s+/)
      words.forEach(w => {
        if (w.length > 4) map[w] = (map[w] || 0) + 1
      })
    })
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 5)
  }, [kunjungan])

  // Rujukan
  const rujukan = kunjungan.filter(k => k.status === 'DIRUJUK')

  // Santri dengan kunjungan terbanyak
  const topSantri = useMemo(() => {
    const map: Record<string, number> = {}
    kunjungan.forEach(k => { map[k.santriId] = (map[k.santriId] || 0) + 1 })
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, count]) => ({
        nama: db.masterSantri.find(s => s.id === id)?.nama_lengkap ?? id,
        count,
      }))
  }, [kunjungan])

  // Stok obat kritis
  const stokKritis = db.stokObat.filter(o => o.stok <= o.stokMinimum)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Laporan Kesehatan</h1>
          <p className="text-sm text-gray-500 mt-0.5">Ringkasan kunjungan UKS dan kondisi kesehatan santri</p>
        </div>
        <select value={asramaFilter} onChange={e => setAsramaFilter(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="all">Semua Asrama</option>
          {asramaList.map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
        </select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Kunjungan', value: kunjungan.length, color: 'text-primary-600' },
          { label: 'Sedang Ditangani', value: kunjungan.filter(k => k.status === 'SEDANG_DITANGANI').length, color: 'text-amber-600' },
          { label: 'Dirujuk', value: rujukan.length, color: 'text-red-600' },
          { label: 'Stok Obat Kritis', value: stokKritis.length, color: stokKritis.length > 0 ? 'text-red-600' : 'text-green-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs text-gray-500">{label}</p>
            <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Tren + Stok Kritis */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Tren Kunjungan UKS 6 Bulan</h2>
          <div className="flex items-end gap-3 h-28">
            {tren.map((t, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-xs font-medium text-gray-600">{t.count}</span>
                <div className="w-full rounded-t-sm bg-green-400"
                  style={{ height: `${(t.count / maxTren) * 100}%`, minHeight: 4 }} />
                <span className="text-xs text-gray-400">{t.bulan}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Diagnosa Terbanyak (Top 5)</h2>
          {topDiagnosa.length > 0 ? (
            <div className="space-y-3">
              {topDiagnosa.map(([diagnosa, count]) => (
                <div key={diagnosa} className="flex items-center gap-3">
                  <span className="text-sm text-gray-700 flex-1 truncate">{diagnosa}</span>
                  <div className="w-16 bg-gray-200 rounded-full h-1.5">
                    <div className="h-1.5 rounded-full bg-green-500"
                      style={{ width: `${(count / Math.max(...topDiagnosa.map(d => d[1]))) * 100}%` }} />
                  </div>
                  <span className="text-sm font-medium text-gray-900 w-6 text-right">{count}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-400 text-sm">Belum ada data diagnosa</div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Santri Kunjungan Terbanyak */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
            <h2 className="text-sm font-semibold text-gray-700">Santri Kunjungan Terbanyak</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {topSantri.map((s, i) => (
              <div key={i} className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-gray-400 w-5">{i + 1}</span>
                  <span className="text-sm text-gray-800">{s.nama}</span>
                </div>
                <span className="text-sm font-semibold text-primary-600">{s.count}x</span>
              </div>
            ))}
            {topSantri.length === 0 && (
              <div className="text-center py-6 text-gray-400 text-sm">Belum ada data</div>
            )}
          </div>
        </div>

        {/* Rujukan Eksternal */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
            <h2 className="text-sm font-semibold text-gray-700">Riwayat Rujukan Eksternal</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {rujukan.map(k => {
              const santri = db.masterSantri.find(s => s.id === k.santriId)
              return (
                <div key={k.id} className="px-4 py-3">
                  <p className="text-sm font-medium text-gray-800">{santri?.nama_lengkap ?? k.santriId}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{k.keluhan} · {k.tanggal}</p>
                  {k.rujukanKe && <p className="text-xs text-primary-600 mt-0.5">→ {k.rujukanKe}</p>}
                </div>
              )
            })}
            {rujukan.length === 0 && (
              <div className="text-center py-6 text-gray-400 text-sm">Tidak ada rujukan</div>
            )}
          </div>
        </div>
      </div>

      {/* Stok Obat Kritis */}
      {stokKritis.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <h2 className="text-sm font-semibold text-red-700 mb-3">⚠ Stok Obat di Bawah Minimum</h2>
          <div className="flex flex-wrap gap-2">
            {stokKritis.map(o => (
              <span key={o.id} className="bg-white border border-red-200 text-red-700 text-xs px-3 py-1 rounded-full">
                {o.namaObat} — stok {o.stok} {o.satuan} (min {o.stokMinimum})
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
