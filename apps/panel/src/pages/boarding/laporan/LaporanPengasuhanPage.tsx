import { useBoardingStore } from '../../../store/boardingStore'
import { db } from '@shared/index'
import { useState } from 'react'
import { Users, Shield, Activity, Heart, Package, AlertTriangle, TrendingDown, Star } from 'lucide-react'

export function LaporanPengasuhanPage() {
  const { getPoinNetBySantri } = useBoardingStore()
  const [filterAsrama, setFilterAsrama] = useState(db.asrama[0]?.id ?? '')

  const asrama = db.asrama.find(a => a.id === filterAsrama)
  const santriAktif = db.alokasiKamar.filter(a => a.asramaId === filterAsrama && a.status === 'AKTIF')
  const santriIds = santriAktif.map(a => a.santriId)

  const pelanggaranBulanIni = db.catatanPelanggaran.filter(p =>
    santriIds.includes(p.santriId) && p.tanggal >= '2026-03-01' && p.statusSanksi !== 'DIBATALKAN'
  )
  const rewardBulanIni = db.catatanReward.filter(r =>
    santriIds.includes(r.santriId) && r.tanggal >= '2026-03-01'
  )
  const izinAktif = db.izinSantri.filter(i =>
    santriIds.includes(i.santriId) && (i.status === 'KELUAR' || i.status === 'DISETUJUI')
  )
  const kunjunganUKS = db.kunjunganUKS.filter(k => k.asramaId === filterAsrama)
  const paketMenunggu = db.paketKiriman.filter(p =>
    p.asramaId === filterAsrama && p.status === 'MENUNGGU_PENGAMBILAN'
  )
  const laporanOpen = db.laporanDarurat.filter(l =>
    l.asramaId === filterAsrama && l.status !== 'SELESAI'
  )

  const kpiCards = [
    { label: 'Santri Aktif', value: santriAktif.length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Pelanggaran Mar', value: pelanggaranBulanIni.length, icon: Shield, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'Reward Mar', value: rewardBulanIni.length, icon: Star, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Santri Keluar', value: izinAktif.length, icon: TrendingDown, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Kunjungan UKS', value: kunjunganUKS.length, icon: Heart, color: 'text-pink-600', bg: 'bg-pink-50' },
    { label: 'Paket Menunggu', value: paketMenunggu.length, icon: Package, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Laporan Darurat', value: laporanOpen.length, icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Kegiatan Aktif', value: db.kegiatanAsrama.filter(k => k.asramaId === filterAsrama && k.status !== 'DIBATALKAN').length, icon: Activity, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  ]

  // Top 3 santri paling banyak pelanggaran bulan ini
  const pelanggaranPerSantri = santriIds.map(id => ({
    santriId: id,
    count: pelanggaranBulanIni.filter(p => p.santriId === id).length,
    poin: pelanggaranBulanIni.filter(p => p.santriId === id).reduce((s, p) => s + p.poin, 0),
  })).filter(x => x.count > 0).sort((a, b) => b.poin - a.poin).slice(0, 5)

  // Top 3 santri poin net tertinggi
  const topSantri = santriIds.map(id => ({
    santriId: id,
    poinNet: getPoinNetBySantri(id),
  })).sort((a, b) => b.poinNet - a.poinNet).slice(0, 5)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Laporan Pengasuhan</h1>
          <p className="text-sm text-gray-500">Ringkasan kondisi santri dan aktivitas asrama</p>
        </div>
        <select value={filterAsrama} onChange={e => setFilterAsrama(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm">
          {db.asrama.filter(a => a.isAktif).map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
        </select>
      </div>

      {asrama && (
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl p-4 text-white">
          <p className="font-bold text-lg">{asrama.nama}</p>
          <p className="text-sm opacity-80">{asrama.gender} · {asrama.lokasi}</p>
          <p className="text-sm mt-1 opacity-90">{santriAktif.length} / {asrama.kapasitas} kamar terisi</p>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpiCards.map(card => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500">{card.label}</span>
              <div className={`p-1.5 rounded-lg ${card.bg}`}>
                <card.icon className={`w-3.5 h-3.5 ${card.color}`} />
              </div>
            </div>
            <p className="text-xl font-bold text-gray-900">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Pelanggaran terbanyak */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="p-4 border-b border-gray-100 flex items-center gap-2">
            <Shield className="w-4 h-4 text-red-500" />
            <p className="text-sm font-semibold text-gray-700">Pelanggaran Terbanyak (Mar)</p>
          </div>
          <div className="divide-y divide-gray-50">
            {pelanggaranPerSantri.length === 0 && <div className="px-4 py-6 text-center text-sm text-gray-400">Tidak ada pelanggaran</div>}
            {pelanggaranPerSantri.map(x => {
              const santri = db.masterSantri.find(s => s.id === x.santriId)
              return (
                <div key={x.santriId} className="px-4 py-2 flex items-center justify-between">
                  <p className="text-sm text-gray-700">{santri?.nama_lengkap}</p>
                  <div className="text-right">
                    <span className="text-sm font-semibold text-red-600">-{x.poin} poin</span>
                    <span className="text-xs text-gray-400 ml-2">({x.count}x)</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Top santri poin net */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="p-4 border-b border-gray-100 flex items-center gap-2">
            <Star className="w-4 h-4 text-green-500" />
            <p className="text-sm font-semibold text-gray-700">Santri Terbaik (Poin Net)</p>
          </div>
          <div className="divide-y divide-gray-50">
            {topSantri.length === 0 && <div className="px-4 py-6 text-center text-sm text-gray-400">Belum ada data</div>}
            {topSantri.map((x, i) => {
              const santri = db.masterSantri.find(s => s.id === x.santriId)
              return (
                <div key={x.santriId} className="px-4 py-2 flex items-center gap-3">
                  <span className="text-xs font-bold text-gray-400 w-4">{i + 1}</span>
                  <p className="flex-1 text-sm text-gray-700">{santri?.nama_lengkap}</p>
                  <span className={`text-sm font-semibold ${x.poinNet >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {x.poinNet >= 0 ? '+' : ''}{x.poinNet}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Izin aktif */}
      {izinAktif.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="p-4 border-b border-gray-100 flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-orange-500" />
            <p className="text-sm font-semibold text-gray-700">Santri Sedang Keluar ({izinAktif.length})</p>
          </div>
          <div className="divide-y divide-gray-50">
            {izinAktif.map(izin => {
              const santri = db.masterSantri.find(s => s.id === izin.santriId)
              const today = new Date().toISOString().slice(0, 10)
              const overdue = izin.tanggalKembali < today
              return (
                <div key={izin.id} className={`px-4 py-2 flex items-center justify-between ${overdue ? 'bg-red-50' : ''}`}>
                  <p className="text-sm text-gray-700">{santri?.nama_lengkap}</p>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Kembali: {izin.tanggalKembali}</p>
                    {overdue && <span className="text-xs text-red-600 font-medium">Overdue!</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
