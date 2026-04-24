import { useSearchParams } from 'react-router-dom'
import { Clock } from 'lucide-react'
import { FinanceSidebar }      from './FinanceSidebar'
import { DashboardTab }        from './tabs/DashboardTab'
import { TagihanTab }          from './tabs/TagihanTab'
import { PengeluaranTab }      from './tabs/PengeluaranTab'
import { WalletTab }           from './tabs/WalletTab'
import { WakafTab }            from './tabs/WakafTab'
import { DaftarDonasiPage }   from './wakaf/DaftarDonasiPage'
import { LaporanTab }          from './tabs/LaporanTab'
import { PengaturanTab }       from './tabs/PengaturanTab'
import { JenisTagihanPage }    from './tagihan/JenisTagihanPage'
import { BeasiswaPage }        from './tagihan/BeasiswaPage'
import { AgingPiutangPage }   from './tagihan/AgingPiutangPage'
import { CoaPage }             from './akuntansi/CoaPage'
import { PeriodeAkuntansiPage} from './akuntansi/PeriodeAkuntansiPage'
import { JurnalManualPage }    from './akuntansi/JurnalManualPage'
import { BukuBesarPage }       from './akuntansi/BukuBesarPage'
import { AuditTrailPage }      from './akuntansi/AuditTrailPage'
import { JurnalOtomatisPage }  from './akuntansi/JurnalOtomatisPage'
import { ClosingPeriodPage }   from './akuntansi/ClosingPeriodPage'
import { NeracaPage }            from './laporan/NeracaPage'
import { ArusKasPage }           from './laporan/ArusKasPage'
import { SumberPendapatanPage }  from './laporan/SumberPendapatanPage'
import { AnggaranTahunanPage }   from './laporan/AnggaranTahunanPage'
import { BudgetVsActualPage }    from './laporan/BudgetVsActualPage'
import { VarianceAnalysisPage }  from './laporan/VarianceAnalysisPage'
import { CashFlowForecastPage }  from './laporan/CashFlowForecastPage'
import { LimitTransaksiPage }    from './wallet/LimitTransaksiPage'
import { RekonHarianPage }       from './wallet/RekonHarianPage'
import { UploadMutasiPage }      from './rekon-bank/UploadMutasiPage'
import { MatchingPage }          from './rekon-bank/MatchingPage'
import { SelisihPage }           from './rekon-bank/SelisihPage'
import { ExceptionPage }         from './rekon-bank/ExceptionPage'
import { ProgramBeasiswaPage }   from './beasiswa/ProgramBeasiswaPage'
import { PengajuanBeasiswaPage } from './beasiswa/PengajuanBeasiswaPage'
import { PenerimaanBeasiswaPage } from './beasiswa/PenerimaanBeasiswaPage'
import { PiutangPage }           from './PiutangPage'
import { DendaPage }             from './DendaPage'
import { JadwalLaporanPage }     from './JadwalLaporanPage'
import { AnggaranPage }          from './AnggaranPage'
import { DonasiPage }            from './DonasiPage'
import { KasKecilPage }          from './KasKecilPage'
import { HutangKomisiKonsinyasiPage } from './HutangKomisiKonsinyasiPage'

function Placeholder({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center gap-3">
      <Clock className="w-10 h-10 text-gray-300" />
      <p className="text-base font-semibold text-gray-600">{title}</p>
      <p className="text-sm text-gray-400 max-w-xs">{description}</p>
      <span className="text-xs bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-medium">
        Segera Hadir
      </span>
    </div>
  )
}

function FinanceContent() {
  const [searchParams] = useSearchParams()
  // Support old ?tab= param for backwards compatibility
  const tab     = searchParams.get('tab')
  const section = searchParams.get('section') ?? (tab ? legacyTabToSection(tab) : 'dashboard')
  const sub     = searchParams.get('sub')     ?? (tab ? legacyTabToSub(tab)     : '')

  if (section === 'dashboard') return <DashboardTab />

  if (section === 'tagihan') {
    if (!sub || sub === 'daftar')   return <TagihanTab />
    if (sub === 'jenis')            return <JenisTagihanPage />
    if (sub === 'beasiswa')         return <BeasiswaPage />
    if (sub === 'aging')            return <AgingPiutangPage />
  }

  if (section === 'pengeluaran') return <PengeluaranTab />

  if (section === 'wallet') {
    if (!sub || sub === 'daftar')   return <WalletTab />
    if (sub === 'limit')            return <LimitTransaksiPage />
    if (sub === 'rekon')            return <RekonHarianPage />
  }

  if (section === 'akuntansi') {
    if (!sub || sub === 'coa')            return <CoaPage />
    if (sub === 'periode')                return <PeriodeAkuntansiPage />
    if (sub === 'jurnal-otomatis')        return <JurnalOtomatisPage />
    if (sub === 'jurnal-manual')          return <JurnalManualPage />
    if (sub === 'buku-besar')             return <BukuBesarPage />
    if (sub === 'closing')                return <ClosingPeriodPage />
    if (sub === 'audit')                  return <AuditTrailPage />
  }

  if (section === 'laporan') {
    if (!sub || sub === 'laba-rugi') return <LaporanTab activeSection="laba-rugi" />
    if (sub === 'anggaran')          return <LaporanTab activeSection="anggaran" />
    if (sub === 'syariah')           return <LaporanTab activeSection="syariah" />
    if (sub === 'neraca')        return <NeracaPage />
    if (sub === 'arus-kas')      return <ArusKasPage />
    if (sub === 'per-sumber')    return <SumberPendapatanPage />
    if (sub === 'budget-actual') return <BudgetVsActualPage />
    if (sub === 'variance')      return <VarianceAnalysisPage />
    if (sub === 'cashflow')      return <CashFlowForecastPage />
    if (sub === 'anggaran-tahunan') return <AnggaranTahunanPage />
  }

  if (section === 'beasiswa') {
    if (!sub || sub === 'program')  return <ProgramBeasiswaPage />
    if (sub === 'pengajuan')        return <PengajuanBeasiswaPage />
    if (sub === 'penerima')         return <PenerimaanBeasiswaPage />
  }

  if (section === 'wakaf') {
    if (!sub || sub === 'program')   return <WakafTab />
    if (sub === 'donasi')            return <DaftarDonasiPage />
    if (sub === 'penyaluran')        return <Placeholder title="Penyaluran Donasi" description="Catat realisasi penyaluran dana wakaf ke program tujuan." />
  }

  if (section === 'rekon-bank') {
    if (!sub || sub === 'upload') return <UploadMutasiPage />
    if (sub === 'matching')  return <MatchingPage />
    if (sub === 'selisih')   return <SelisihPage />
    if (sub === 'exception') return <ExceptionPage />
    return <UploadMutasiPage />
  }

  if (section === 'anggaran-ops')   return <AnggaranPage />

  if (section === 'donasi') {
    if (!sub || sub === 'program')   return <DonasiPage />
    if (sub === 'donatur')           return <DonasiPage />
    if (sub === 'transaksi')         return <DonasiPage />
    return <DonasiPage />
  }

  if (section === 'kas-kecil')      return <KasKecilPage />
  if (section === 'piutang')        return <PiutangPage />
  if (section === 'denda')          return <DendaPage />
  if (section === 'jadwal-laporan') return <JadwalLaporanPage />
  if (section === 'hutang-komisi')  return <HutangKomisiKonsinyasiPage />

  if (section === 'pengaturan') return <PengaturanTab />

  return <DashboardTab />
}

function legacyTabToSection(tab: string): string {
  const map: Record<string, string> = {
    dashboard: 'dashboard', tagihan: 'tagihan', pengeluaran: 'pengeluaran',
    wallet: 'wallet', wakaf: 'wakaf', laporan: 'laporan', pengaturan: 'laporan',
  }
  return map[tab] ?? 'dashboard'
}

function legacyTabToSub(tab: string): string {
  if (tab === 'pengaturan') return 'anggaran'
  return ''
}

export function FinancePage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Keuangan</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manajemen keuangan pesantren terpadu</p>
      </div>
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden flex" style={{ minHeight: '70vh' }}>
        <FinanceSidebar />
        <div className="flex-1 overflow-y-auto p-5 md:p-6">
          <FinanceContent />
        </div>
      </div>
    </div>
  )
}
