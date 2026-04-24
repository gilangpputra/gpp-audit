import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthPortal } from './store/authStore'
import { useAuthOrtu } from './store/authOrtuStore'
import { useAuthSantri } from './store/authSantriStore'
import { useAuthKaryawan } from './store/authKaryawanStore'

// Pages — calon santri
import { HomePage }       from './pages/HomePage'
import { LoginPage }      from './pages/auth/LoginPage'
import { RegisterPage }   from './pages/auth/RegisterPage'
import { DaftarPage }     from './pages/daftar/DaftarPage'
import { StatusPage }     from './pages/status/StatusPage'

// Pages — portal orang tua
import { OrtuLayout }         from './layouts/OrtuLayout'
import { LoginOrtuPage }      from './pages/ortu/auth/LoginOrtuPage'
import { DashboardOrtuPage }  from './pages/ortu/DashboardOrtuPage'
import { TagihanOrtuPage }    from './pages/ortu/TagihanOrtuPage'
import { WalletOrtuPage }     from './pages/ortu/WalletOrtuPage'
import { IzinOrtuPage }       from './pages/ortu/IzinOrtuPage'
import { AkademikOrtuPage }   from './pages/ortu/AkademikOrtuPage'
import { BoardingOrtuPage }   from './pages/ortu/BoardingOrtuPage'
import { BeasiswaOrtuPage }   from './pages/ortu/BeasiswaOrtuPage'
import { LaporanOrtuPage }    from './pages/ortu/LaporanOrtuPage'
import { DaftarUlangOrtuPage } from './pages/ortu/DaftarUlangOrtuPage'

// Pages — portal karyawan
import { KaryawanLayout }            from './layouts/KaryawanLayout'
import { LoginKaryawanPage }         from './pages/karyawan/auth/LoginKaryawanPage'
import { DashboardKaryawanPage }     from './pages/karyawan/DashboardKaryawanPage'
import { ProfilKaryawanPage }        from './pages/karyawan/ProfilKaryawanPage'
import { DokumenKaryawanPage }       from './pages/karyawan/DokumenKaryawanPage'
import { AbsensiPortalPage }         from './pages/karyawan/AbsensiPortalPage'
import { CutiPortalPage }            from './pages/karyawan/CutiPortalPage'
import { SlipGajiPage }             from './pages/karyawan/SlipGajiPage'

// Layout — website publik
import { PublicLayout }           from './layouts/PublicLayout'
import { PenerimaanPage }         from './pages/PenerimaanPage'
import { PortalHubPage }          from './pages/PortalHubPage'

// Pages — website publik (CMS)
import { BeritaPage }             from './pages/website/BeritaPage'
import { DetailArtikelPage }      from './pages/website/DetailArtikelPage'
import { PengumumanPage }         from './pages/website/PengumumanPage'
import { DetailPengumumanPage }   from './pages/website/DetailPengumumanPage'
import { GaleriPage }             from './pages/website/GaleriPage'
import { DetailGaleriPage }       from './pages/website/DetailGaleriPage'
import { HalamanStatisPage }      from './pages/website/HalamanStatisPage'

// Pages — student portal
import { SantriLayout }         from './layouts/SantriLayout'
import { LoginSantriPage }      from './pages/santri/auth/LoginSantriPage'
import { DashboardSantriPage }  from './pages/santri/DashboardSantriPage'
import { NilaiSantriPage }      from './pages/santri/NilaiSantriPage'
import { AbsensiSantriPage }    from './pages/santri/AbsensiSantriPage'
import { WalletSantriPage }     from './pages/santri/WalletSantriPage'
import { LMSSantriPage }        from './pages/santri/LMSSantriPage'
import { IzinSantriPage }       from './pages/santri/IzinSantriPage'
import { BoardingSantriPage }   from './pages/santri/BoardingSantriPage'
import { PengumumanSantriPage } from './pages/santri/PengumumanSantriPage'
import { KalenderSantriPage }   from './pages/santri/KalenderSantriPage'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const session = useAuthPortal(s => s.session)
  return session ? <>{children}</> : <Navigate to="/masuk" replace />
}

function PrivateRouteOrtu({ children }: { children: React.ReactNode }) {
  const { session } = useAuthOrtu()
  return session ? <>{children}</> : <Navigate to="/ortu/login" replace />
}

function PrivateRouteSantri({ children }: { children: React.ReactNode }) {
  const { session } = useAuthSantri()
  return session ? <>{children}</> : <Navigate to="/santri/masuk" replace />
}

function PrivateRouteKaryawan({ children }: { children: React.ReactNode }) {
  const { session } = useAuthKaryawan()
  return session ? <>{children}</> : <Navigate to="/karyawan/masuk" replace />
}

export default function App() {
  return (
    <Routes>
      {/* Publik — website + homepage (pakai PublicLayout) */}
      <Route element={<PublicLayout />}>
        <Route path="/"                           element={<HomePage />} />
        <Route path="/penerimaan"                 element={<PenerimaanPage />} />
        <Route path="/portal"                     element={<PortalHubPage />} />
        <Route path="/berita"                     element={<BeritaPage />} />
        <Route path="/berita/:slug"               element={<DetailArtikelPage />} />
        <Route path="/pengumuman"                 element={<PengumumanPage />} />
        <Route path="/pengumuman/:id"             element={<DetailPengumumanPage />} />
        <Route path="/galeri"                     element={<GaleriPage />} />
        <Route path="/galeri/:albumId"            element={<DetailGaleriPage />} />
        <Route path="/halaman/:slug"              element={<HalamanStatisPage />} />
        <Route path="/halaman/:parent/:slug"      element={<HalamanStatisPage />} />
      </Route>

      {/* Publik — calon santri (tanpa PublicLayout) */}
      <Route path="/masuk"       element={<LoginPage />} />
      <Route path="/daftar-akun" element={<RegisterPage />} />

      {/* Private — calon santri */}
      <Route path="/daftar" element={<PrivateRoute><DaftarPage /></PrivateRoute>} />
      <Route path="/status" element={<PrivateRoute><StatusPage /></PrivateRoute>} />

      {/* Publik — portal orang tua */}
      <Route path="/ortu/login" element={<LoginOrtuPage />} />

      {/* Private — portal orang tua */}
      <Route path="/ortu" element={<PrivateRouteOrtu><OrtuLayout /></PrivateRouteOrtu>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardOrtuPage />} />
        <Route path="tagihan"   element={<TagihanOrtuPage />} />
        <Route path="wallet"    element={<WalletOrtuPage />} />
        <Route path="izin"      element={<IzinOrtuPage />} />
        <Route path="akademik"  element={<AkademikOrtuPage />} />
        <Route path="boarding"  element={<BoardingOrtuPage />} />
        <Route path="beasiswa"     element={<BeasiswaOrtuPage />} />
        <Route path="laporan"      element={<LaporanOrtuPage />} />
        <Route path="daftar-ulang" element={<DaftarUlangOrtuPage />} />
      </Route>

      {/* Publik — student portal */}
      <Route path="/santri/masuk" element={<LoginSantriPage />} />

      {/* Private — student portal */}
      <Route path="/santri" element={<PrivateRouteSantri><SantriLayout /></PrivateRouteSantri>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard"  element={<DashboardSantriPage />} />
        <Route path="nilai"      element={<NilaiSantriPage />} />
        <Route path="absensi"    element={<AbsensiSantriPage />} />
        <Route path="wallet"     element={<WalletSantriPage />} />
        <Route path="lms"        element={<LMSSantriPage />} />
        <Route path="izin"       element={<IzinSantriPage />} />
        <Route path="boarding"   element={<BoardingSantriPage />} />
        <Route path="pengumuman" element={<PengumumanSantriPage />} />
        <Route path="kalender"   element={<KalenderSantriPage />} />
        <Route path="*"          element={<Navigate to="dashboard" replace />} />
      </Route>

      {/* Publik — portal karyawan */}
      <Route path="/karyawan/masuk" element={<LoginKaryawanPage />} />

      {/* Private — portal karyawan */}
      <Route path="/karyawan" element={<PrivateRouteKaryawan><KaryawanLayout /></PrivateRouteKaryawan>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardKaryawanPage />} />
        <Route path="profil"    element={<ProfilKaryawanPage />} />
        <Route path="dokumen"   element={<DokumenKaryawanPage />} />
        <Route path="absensi"   element={<AbsensiPortalPage />} />
        <Route path="cuti"      element={<CutiPortalPage />} />
        <Route path="slip-gaji" element={<SlipGajiPage />} />
        <Route path="*"         element={<Navigate to="dashboard" replace />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
