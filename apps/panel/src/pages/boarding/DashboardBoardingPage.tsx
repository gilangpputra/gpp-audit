import { useBoardingStore } from '../../store/boardingStore'
import { db } from '@shared/index'
import { Building2, BedDouble, Users, AlertCircle } from 'lucide-react'

export function DashboardBoardingPage() {
  const getAsrama = useBoardingStore(s => s.getAsrama)
  const getAlokasiAktif = useBoardingStore(s => s.getAlokasiAktif)

  const asramaList = getAsrama().filter(a => a.isAktif)
  const alokasiAktif = getAlokasiAktif()

  const totalKapasitas = db.asrama.filter(a => a.isAktif).reduce((sum, a) => sum + a.kapasitas, 0)
  const totalTerisi = alokasiAktif.length
  const kamarAktif = db.kamar.filter(k => k.isAktif)
  const inventarisRusak = db.inventarisKamar.filter(i => i.kondisi !== 'BAIK')

  const cards = [
    { label: 'Asrama Aktif', value: asramaList.length, icon: Building2, color: 'blue', sub: `${db.asrama.length} total` },
    { label: 'Kamar Aktif', value: kamarAktif.length, icon: BedDouble, color: 'green', sub: `${db.kamar.length} total` },
    { label: 'Santri Bermukim', value: totalTerisi, icon: Users, color: 'purple', sub: `Kapasitas ${totalKapasitas}` },
    { label: 'Inventaris Rusak', value: inventarisRusak.length, icon: AlertCircle, color: 'red', sub: 'Perlu perhatian' },
  ]

  const colorMap: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-green-50 text-green-700',
    purple: 'bg-purple-50 text-purple-700',
    red: 'bg-red-50 text-red-700',
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Dashboard Boarding</h1>
        <p className="text-sm text-gray-500">Ringkasan kondisi asrama dan hunian santri</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(card => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-600">{card.label}</span>
              <div className={`p-2 rounded-lg ${colorMap[card.color]}`}>
                <card.icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            <p className="text-xs text-gray-500 mt-1">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Ringkasan per Asrama */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-800">Ringkasan Asrama</h2>
        </div>
        <div className="divide-y divide-gray-50">
          {asramaList.map(a => {
            const kamarAsrama = db.kamar.filter(k => k.asramaId === a.id && k.isAktif)
            const penghuniAsrama = alokasiAktif.filter(al => al.asramaId === a.id)
            const pct = a.kapasitas > 0 ? Math.round((penghuniAsrama.length / a.kapasitas) * 100) : 0
            return (
              <div key={a.id} className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{a.nama}</p>
                    <p className="text-xs text-gray-500">{a.gender} · {kamarAsrama.length} kamar · Musyrif: {a.musyrifNama}</p>
                  </div>
                  <span className="text-sm font-semibold text-gray-700">
                    {penghuniAsrama.length}/{a.kapasitas}
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all ${pct > 85 ? 'bg-red-400' : pct > 60 ? 'bg-amber-400' : 'bg-green-400'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">{pct}% terisi</p>
              </div>
            )
          })}
          {asramaList.length === 0 && (
            <div className="p-8 text-center text-gray-400 text-sm">Belum ada asrama aktif</div>
          )}
        </div>
      </div>

      {/* Inventaris perlu perhatian */}
      {inventarisRusak.length > 0 && (
        <div className="bg-white rounded-xl border border-red-200">
          <div className="p-4 border-b border-red-100 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500" />
            <h2 className="text-sm font-semibold text-red-700">Inventaris Perlu Perhatian</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {inventarisRusak.slice(0, 5).map(inv => {
              const kamar = db.kamar.find(k => k.id === inv.kamarId)
              const asramaName = kamar ? db.asrama.find(a => a.id === kamar.asramaId)?.nama : '-'
              return (
                <div key={inv.id} className="px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-800">{inv.namaBarang}</p>
                    <p className="text-xs text-gray-500">{asramaName} — {kamar?.namaKamar}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    inv.kondisi === 'RUSAK_BERAT' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {inv.kondisi === 'RUSAK_BERAT' ? 'Rusak Berat' : 'Rusak Ringan'}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
