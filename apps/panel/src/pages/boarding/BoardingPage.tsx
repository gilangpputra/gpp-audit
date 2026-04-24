import { Routes, Route, Navigate } from 'react-router-dom'
import { BoardingSidebar } from './BoardingSidebar'
import { DashboardBoardingPage } from './DashboardBoardingPage'
import { DaftarAsramaPage } from './asrama/DaftarAsramaPage'
import { KamarPage } from './asrama/KamarPage'
import { InventarisKamarPage } from './asrama/InventarisKamarPage'
import { AlokasiKamarPage } from './asrama/AlokasiKamarPage'
import { DaftarIzinPage } from './izin/DaftarIzinPage'
import { MonitoringIzinPage } from './izin/MonitoringIzinPage'
import { GatePassPage } from './izin/GatePassPage'
import { PelanggaranPage } from './disiplin/PelanggaranPage'
import { RewardPage } from './disiplin/RewardPage'
import { KategoriPelanggaranPage } from './disiplin/KategoriPelanggaranPage'
import { KegiatanPage } from './kegiatan/KegiatanPage'
import { PresensiKegiatanPage } from './kegiatan/PresensiKegiatanPage'
import { KunjunganUKSPage } from './uks/KunjunganUKSPage'
import { StokObatPage } from './uks/StokObatPage'
import { PaketKirimanPage } from './paket/PaketKirimanPage'
import { LaporanPengasuhanPage } from './laporan/LaporanPengasuhanPage'
import { SinkronisasiNilaiSikapPage } from './laporan/SinkronisasiNilaiSikapPage'
import { LaporanDaruratPage } from './laporan/LaporanDaruratPage'
import { TamuKeamananPage } from './laporan/TamuKeamananPage'
import { LaporanOkupansiPage } from './laporan/LaporanOkupansiPage'
import { LaporanDisiplinPage } from './laporan/LaporanDisiplinPage'
import { LaporanKesehatanPage } from './laporan/LaporanKesehatanPage'
import { MigrasiTahunAjaranPage } from './admin/MigrasiTahunAjaranPage'
import { KonfiguraBoardingPage } from './admin/KonfiguraBoardingPage'
import { AuditLogBoardingPage } from './admin/AuditLogBoardingPage'

export function BoardingPage() {
  return (
    <div className="flex h-full">
      <BoardingSidebar />
      <main className="flex-1 overflow-y-auto bg-gray-50">
        <Routes>
          <Route index element={<DashboardBoardingPage />} />
          <Route path="asrama" element={<DaftarAsramaPage />} />
          <Route path="kamar" element={<KamarPage />} />
          <Route path="inventaris" element={<InventarisKamarPage />} />
          <Route path="alokasi" element={<AlokasiKamarPage />} />
          <Route path="izin" element={<DaftarIzinPage />} />
          <Route path="izin/monitoring" element={<MonitoringIzinPage />} />
          <Route path="izin/gate-pass" element={<GatePassPage />} />
          <Route path="disiplin/pelanggaran" element={<PelanggaranPage />} />
          <Route path="disiplin/reward" element={<RewardPage />} />
          <Route path="disiplin/kategori" element={<KategoriPelanggaranPage />} />
          <Route path="kegiatan" element={<KegiatanPage />} />
          <Route path="kegiatan/presensi" element={<PresensiKegiatanPage />} />
          <Route path="uks" element={<KunjunganUKSPage />} />
          <Route path="uks/stok-obat" element={<StokObatPage />} />
          <Route path="paket" element={<PaketKirimanPage />} />
          <Route path="laporan/pengasuhan" element={<LaporanPengasuhanPage />} />
          <Route path="laporan/tamu" element={<TamuKeamananPage />} />
          <Route path="laporan/darurat" element={<LaporanDaruratPage />} />
          <Route path="laporan/okupansi" element={<LaporanOkupansiPage />} />
          <Route path="laporan/disiplin" element={<LaporanDisiplinPage />} />
          <Route path="laporan/kesehatan" element={<LaporanKesehatanPage />} />
          <Route path="laporan/nilai-sikap" element={<SinkronisasiNilaiSikapPage />} />
          <Route path="admin/migrasi" element={<MigrasiTahunAjaranPage />} />
          <Route path="admin/konfigurasi" element={<KonfiguraBoardingPage />} />
          <Route path="admin/audit-log" element={<AuditLogBoardingPage />} />
          <Route path="*" element={<Navigate to="/boarding" replace />} />
        </Routes>
      </main>
    </div>
  )
}
