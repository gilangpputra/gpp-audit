import { useSearchParams } from 'react-router-dom'
import { AsetSidebar } from './AsetSidebar'
import { DashboardAsetPage } from './DashboardAsetPage'
import { DaftarAsetPage } from './master/DaftarAsetPage'
import { KategoriAsetPage } from './master/KategoriAsetPage'
import { DaftarWOPage } from './workorder/DaftarWOPage'
import { WOBoardingPage } from './workorder/WOBoardingPage'
import { KalenderBookingPage } from './booking/KalenderBookingPage'
import { DaftarBookingPage } from './booking/DaftarBookingPage'
import { PenyusutanPage } from './PenyusutanPage'
import { LaporanAsetPage } from './laporan/LaporanAsetPage'
import { LaporanPemeliharaanPage } from './laporan/LaporanPemeliharaanPage'

export function AsetPage() {
  const [searchParams] = useSearchParams()
  const section = searchParams.get('section') ?? 'dashboard'
  const sub = searchParams.get('sub') ?? ''

  function renderContent() {
    if (section === 'dashboard') return <DashboardAsetPage />
    if (section === 'master') {
      if (sub === 'kategori') return <KategoriAsetPage />
      return <DaftarAsetPage />
    }
    if (section === 'workorder') {
      if (sub === 'boarding') return <WOBoardingPage />
      return <DaftarWOPage />
    }
    if (section === 'booking') {
      if (sub === 'kalender') return <KalenderBookingPage />
      return <DaftarBookingPage />
    }
    if (section === 'penyusutan') return <PenyusutanPage />
    if (section === 'laporan') {
      if (sub === 'pemeliharaan') return <LaporanPemeliharaanPage />
      return <LaporanAsetPage />
    }
    return <DashboardAsetPage />
  }

  return (
    <div className="flex h-full">
      <AsetSidebar />
      <main className="flex-1 overflow-auto bg-gray-50 p-6">
        {renderContent()}
      </main>
    </div>
  )
}
