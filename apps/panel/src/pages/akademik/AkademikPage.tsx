import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AkademikSidebar }        from './AkademikSidebar'
import { DashboardAkademikPage }  from './DashboardAkademikPage'
import { TahunAjaranPage }        from './master/TahunAjaranPage'
import { KalenderAkademikPage }   from './master/KalenderAkademikPage'
import { KelasPage }              from './master/KelasPage'
import { MataPelajaranPage }      from './master/MataPelajaranPage'
import { PengajaranManagerPage }  from './master/PengajaranManagerPage'
import { JadwalPage }             from './jadwal/JadwalPage'
import { AbsensiInputPage }       from './absensi/AbsensiInputPage'
import { RekapAbsensiPage }       from './absensi/RekapAbsensiPage'
import { KoreksiAbsensiPage }     from './absensi/KoreksiAbsensiPage'
// Batch 3 — Nilai
import { InputNilaiPage }         from './nilai/InputNilaiPage'
import { RekapNilaiPage }         from './nilai/RekapNilaiPage'
import { RemedialPage }           from './nilai/RemedialPage'
// Batch 4 — Jurnal
import { JurnalKelasPage }        from './jurnal/JurnalKelasPage'
import { CatatanAnekdotPage }     from './jurnal/CatatanAnekdotPage'
// Batch 4 — Rapor
import { GenerateRaporPage }      from './rapor/GenerateRaporPage'
// Batch 4 — Ujian
import { BankSoalPage }           from './ujian/BankSoalPage'
import { DaftarUjianPage }        from './ujian/DaftarUjianPage'
// Batch 4 — Tahfidz & Ekskul
import { SetoranHafalanPage }     from './tahfidz/SetoranHafalanPage'
import { DaftarEkskulPage }       from './ekskul/DaftarEkskulPage'
// Batch 5 — Kenaikan Kelas & Laporan
import { KenaikanKelasPage }        from './KenaikanKelasPage'
import { LaporanProgresPage }       from './laporan/LaporanProgresPage'
import { LaporanAnalisisNilaiPage } from './laporan/LaporanAnalisisNilaiPage'
import { EksporDapodikPage }        from './laporan/EksporDapodikPage'

function AkademikContent() {
  const [searchParams] = useSearchParams()
  const section = searchParams.get('section') ?? 'dashboard'
  const sub     = searchParams.get('sub') ?? ''

  if (section === 'dashboard') return <DashboardAkademikPage />

  if (section === 'master') {
    if (!sub || sub === 'tahun-ajaran')    return <TahunAjaranPage />
    if (sub === 'kalender')               return <KalenderAkademikPage />
    if (sub === 'kelas')                  return <KelasPage />
    if (sub === 'mata-pelajaran')         return <MataPelajaranPage />
    if (sub === 'pengajaran-manager')     return <PengajaranManagerPage />
  }

  if (section === 'jadwal') return <JadwalPage />

  if (section === 'absensi') {
    if (!sub || sub === 'input')  return <AbsensiInputPage />
    if (sub === 'rekap')          return <RekapAbsensiPage />
    if (sub === 'koreksi')        return <KoreksiAbsensiPage />
  }

  // Batch 3 — Nilai & Rapor
  if (section === 'nilai') {
    if (!sub || sub === 'input-nilai')    return <InputNilaiPage />
    if (sub === 'rekap-nilai')            return <RekapNilaiPage />
    if (sub === 'remedial')               return <RemedialPage />
    if (sub === 'generate-rapor')         return <GenerateRaporPage />
  }

  // Batch 4 — Jurnal Kelas
  if (section === 'jurnal') {
    if (!sub || sub === 'jurnal-pertemuan') return <JurnalKelasPage />
    if (sub === 'catatan-anekdot')          return <CatatanAnekdotPage />
  }

  // Batch 4 — Ujian
  if (section === 'ujian') {
    if (!sub || sub === 'bank-soal')   return <BankSoalPage />
    if (sub === 'daftar-ujian')        return <DaftarUjianPage />
  }

  // Batch 4 — Tahfidz & Ekskul
  if (section === 'tahfidz') return <SetoranHafalanPage />
  if (section === 'ekskul')  return <DaftarEkskulPage />

  // Batch 5 — Kenaikan Kelas & Laporan
  if (section === 'kenaikan-kelas') return <KenaikanKelasPage />

  if (section === 'laporan') {
    if (!sub || sub === 'laporan-progres') return <LaporanProgresPage />
    if (sub === 'analisis-nilai')          return <LaporanAnalisisNilaiPage />
    if (sub === 'ekspor-dapodik')          return <EksporDapodikPage />
  }

  return <DashboardAkademikPage />
}

export function AkademikPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  useEffect(() => {
    if (!searchParams.get('section')) {
      setSearchParams({ section: 'dashboard' }, { replace: true })
    }
  }, [searchParams, setSearchParams])

  return (
    <div className="flex h-full -m-4 md:-m-6">
      <AkademikSidebar />
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <AkademikContent />
      </div>
    </div>
  )
}
