import { useBoardingStore } from '../../../store/boardingStore'
import { db } from '@shared/index'
import { AlertTriangle, Users, LogOut, Clock } from 'lucide-react'

export function MonitoringIzinPage() {
  const getIzinSantri = useBoardingStore(s => s.getIzinSantri)
  const izinList = getIzinSantri()

  const keluar = izinList.filter(i => i.status === 'KELUAR')
  const disetujuiHariIni = izinList.filter(i => {
    const today = new Date().toISOString().slice(0, 10)
    return i.status === 'DISETUJUI' && i.tanggalKeluar === today
  })
  const overdue = izinList.filter(i => {
    const today = new Date().toISOString().slice(0, 10)
    return (i.status === 'KELUAR' || i.status === 'DISETUJUI') && i.tanggalKembali < today
  })
  const menunggu = izinList.filter(i => i.status === 'MENUNGGU')

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Monitoring Izin</h1>
        <p className="text-sm text-gray-500">Real-time status santri keluar asrama</p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Sedang Keluar', value: keluar.length, icon: LogOut, cls: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'Izin Hari Ini', value: disetujuiHariIni.length, icon: Clock, cls: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Overdue', value: overdue.length, icon: AlertTriangle, cls: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Menunggu Persetujuan', value: menunggu.length, icon: Users, cls: 'text-amber-600', bg: 'bg-amber-50' },
        ].map(card => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500">{card.label}</span>
              <div className={`p-1.5 rounded-lg ${card.bg}`}>
                <card.icon className={`w-4 h-4 ${card.cls}`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Santri yang sedang keluar */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2">
          <LogOut className="w-4 h-4 text-orange-500" />
          <h2 className="text-sm font-semibold text-gray-800">Santri Sedang Keluar ({keluar.length})</h2>
        </div>
        <div className="divide-y divide-gray-50">
          {keluar.map(izin => {
            const santri = db.masterSantri.find(s => s.id === izin.santriId)
            const today = new Date().toISOString().slice(0, 10)
            const isLate = izin.tanggalKembali < today
            return (
              <div key={izin.id} className={`px-4 py-3 flex items-center justify-between ${isLate ? 'bg-red-50' : ''}`}>
                <div>
                  <p className="text-sm font-medium text-gray-800">{santri?.nama_lengkap}</p>
                  <p className="text-xs text-gray-500">{santri?.kelas} · Tujuan: {izin.tujuan}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">Kembali: {izin.tanggalKembali}</p>
                  {isLate && <span className="text-xs font-medium text-red-600">Overdue!</span>}
                </div>
              </div>
            )
          })}
          {keluar.length === 0 && (
            <div className="px-4 py-8 text-center text-gray-400 text-sm">Tidak ada santri sedang keluar</div>
          )}
        </div>
      </div>

      {/* Izin overdue */}
      {overdue.length > 0 && (
        <div className="bg-white rounded-xl border border-red-200">
          <div className="p-4 border-b border-red-100 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            <h2 className="text-sm font-semibold text-red-700">Izin Overdue ({overdue.length})</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {overdue.map(izin => {
              const santri = db.masterSantri.find(s => s.id === izin.santriId)
              return (
                <div key={izin.id} className="px-4 py-3">
                  <p className="text-sm font-medium text-gray-800">{santri?.nama_lengkap}</p>
                  <p className="text-xs text-red-600">Seharusnya kembali: {izin.tanggalKembali} · Status: {izin.status}</p>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
