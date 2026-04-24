import { useSearchParams } from 'react-router-dom'
import { KDSSidebar }           from './KDSSidebar'
import { DashboardKDSPage }     from './DashboardKDSPage'
import { TampilanKokiPage }     from './antrian/TampilanKokiPage'
import { MonitorKepalaPage }    from './antrian/MonitorKepalaPage'
import { DashboardHarianPage }  from './laporan/DashboardHarianPage'
import { LaporanHarianPage }    from './laporan/LaporanHarianPage'
import { IntegrasiPOSPage }     from './integrasiPOS/IntegrasiPOSPage'
import { KonfigurasiKDSPage }   from './KonfigurasiKDSPage'

function KDSContent() {
  const [searchParams] = useSearchParams()
  const section = searchParams.get('section') ?? 'dashboard'
  const sub     = searchParams.get('sub') ?? ''

  if (section === 'dashboard') return <DashboardKDSPage />

  if (section === 'antrian') {
    if (!sub || sub === 'tampilan-koki') return <TampilanKokiPage />
    if (sub === 'monitor-kepala')        return <MonitorKepalaPage />
    return <TampilanKokiPage />
  }

  if (section === 'laporan') {
    if (!sub || sub === 'dashboard-harian') return <DashboardHarianPage />
    if (sub === 'laporan-harian')           return <LaporanHarianPage />
    return <DashboardHarianPage />
  }

  if (section === 'integrasi-pos') return <IntegrasiPOSPage />
  if (section === 'konfigurasi')   return <KonfigurasiKDSPage />

  return <DashboardKDSPage />
}

export function KDSPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Kitchen Display System</h1>
        <p className="text-sm text-gray-500 mt-0.5">Antrian dapur, monitor produksi, dan laporan harian</p>
      </div>
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden flex" style={{ minHeight: '70vh' }}>
        <KDSSidebar />
        <div className="flex-1 overflow-y-auto p-5 md:p-6">
          <KDSContent />
        </div>
      </div>
    </div>
  )
}
