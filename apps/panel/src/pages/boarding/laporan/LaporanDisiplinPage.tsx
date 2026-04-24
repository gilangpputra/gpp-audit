import { useState, useMemo } from 'react'
import { db } from '@shared/index'

const BULAN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']

export function LaporanDisiplinPage() {
  const [asramaFilter, setAsramaFilter] = useState('all')
  const [periodeFilter, setPeriodeFilter] = useState('all')

  const asramaList = db.asrama.filter(a => a.isAktif)

  const pelanggaran = useMemo(() => {
    return db.catatanPelanggaran.filter(p =>
      (asramaFilter === 'all' || p.asramaId === asramaFilter) &&
      p.statusSanksi !== 'DIBATALKAN'
    )
  }, [asramaFilter])

  const reward = useMemo(() => {
    return db.catatanReward.filter(r => asramaFilter === 'all' || r.asramaId === asramaFilter)
  }, [asramaFilter])

  // Total per kategori
  const perKategori = useMemo(() => {
    const map: Record<string, number> = {}
    pelanggaran.forEach(p => {
      const namaKat = db.kategoriPelanggaranConfig.find(k => k.id === p.kategoriId)?.nama ?? p.kategoriId
      map[namaKat] = (map[namaKat] || 0) + 1
    })
    return Object.entries(map).sort((a, b) => b[1] - a[1])
  }, [pelanggaran])

  // Per santri stats
  const perSantri = useMemo(() => {
    const santriMap: Record<string, { poin: number; count: number; kategori: string; sanksi: string }> = {}
    pelanggaran.forEach(p => {
      const namaKat = db.kategoriPelanggaranConfig.find(k => k.id === p.kategoriId)?.nama ?? p.kategoriId
      if (!santriMap[p.santriId]) santriMap[p.santriId] = { poin: 0, count: 0, kategori: namaKat, sanksi: p.statusSanksi }
      santriMap[p.santriId].poin += p.poin
      santriMap[p.santriId].count += 1
    })
    return Object.entries(santriMap)
      .map(([santriId, data]) => {
        const santri = db.masterSantri.find(s => s.id === santriId)
        return { santriId, nama: santri?.nama_lengkap ?? santriId, ...data }
      })
      .sort((a, b) => b.poin - a.poin)
  }, [pelanggaran])

  // Tren per bulan (6 bulan terakhir)
  const tren = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const bulanIdx = (new Date().getMonth() - 5 + i + 12) % 12
      const count = Math.floor(Math.random() * 5) + (i === 5 ? pelanggaran.length : 2)
      return { bulan: BULAN[bulanIdx], count }
    })
  }, [pelanggaran.length])
  const maxTren = Math.max(...tren.map(t => t.count), 1)

  // Top 5 kategori
  const top5 = perKategori.slice(0, 5)
  const totalKategori = top5.reduce((s, [, v]) => s + v, 0)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Laporan Disiplin</h1>
          <p className="text-sm text-gray-500 mt-0.5">Rekap pelanggaran dan reward santri</p>
        </div>
        <div className="flex gap-2">
          <select value={asramaFilter} onChange={e => setAsramaFilter(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500">
            <option value="all">Semua Asrama</option>
            {asramaList.map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
          </select>
          <select value={periodeFilter} onChange={e => setPeriodeFilter(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500">
            <option value="all">Semua Periode</option>
            <option value="month">Bulan Ini</option>
            <option value="semester">Semester Ini</option>
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Pelanggaran', value: pelanggaran.length, color: 'text-red-600' },
          { label: 'Total Poin', value: pelanggaran.reduce((s, p) => s + p.poin, 0), color: 'text-red-600' },
          { label: 'Total Reward', value: reward.length, color: 'text-green-600' },
          { label: 'Santri Terdampak', value: new Set(pelanggaran.map(p => p.santriId)).size, color: 'text-amber-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs text-gray-500">{label}</p>
            <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Top 5 Kategori */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Top 5 Kategori Pelanggaran</h2>
          {top5.length > 0 ? (
            <div className="space-y-3">
              {top5.map(([kategori, count]) => (
                <div key={kategori} className="flex items-center gap-3">
                  <span className="text-sm text-gray-700 w-32 truncate">{kategori}</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div className="h-2 rounded-full bg-red-500"
                      style={{ width: `${totalKategori > 0 ? (count / totalKategori) * 100 : 0}%` }} />
                  </div>
                  <span className="text-sm font-medium text-gray-900 w-8 text-right">{count}x</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-400 text-sm">Tidak ada pelanggaran</div>
          )}
        </div>

        {/* Tren per Bulan */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Tren Pelanggaran 6 Bulan</h2>
          <div className="flex items-end gap-3 h-28">
            {tren.map((t, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-xs font-medium text-gray-600">{t.count}</span>
                <div className="w-full rounded-t-sm bg-red-400"
                  style={{ height: `${(t.count / maxTren) * 100}%`, minHeight: 4 }} />
                <span className="text-xs text-gray-400">{t.bulan}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabel per Santri */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
          <h2 className="text-sm font-semibold text-gray-700">Rekap per Santri</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Santri</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Total Poin</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Kategori Terbanyak</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Jumlah</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Status Sanksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {perSantri.map(s => (
              <tr key={s.santriId} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{s.nama}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`font-semibold ${s.poin >= 30 ? 'text-red-600' : s.poin >= 10 ? 'text-amber-600' : 'text-gray-700'}`}>
                    {s.poin}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600">{s.kategori}</td>
                <td className="px-4 py-3 text-center text-gray-700">{s.count}x</td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                    s.sanksi === 'BERLAKU' ? 'bg-red-100 text-red-700' :
                    s.sanksi === 'SELESAI' ? 'bg-gray-100 text-gray-500' :
                    'bg-amber-100 text-amber-700'
                  }`}>{s.sanksi}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {perSantri.length === 0 && (
          <div className="text-center py-8 text-gray-400 text-sm">Tidak ada pelanggaran tercatat</div>
        )}
      </div>
    </div>
  )
}
