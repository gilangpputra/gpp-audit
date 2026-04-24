import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthPanel } from './store/authStore'
import { loadDb } from '@shared/index'

import { PanelLayout }            from './layouts/PanelLayout'
import { LoginPage }              from './pages/auth/LoginPage'
import { DashboardPage }          from './pages/DashboardPage'
import { PpsbDaftarPage }         from './pages/ppsb/PpsbDaftarPage'
import { PpsbVerifikasiPage }     from './pages/ppsb/PpsbVerifikasiPage'
import { PpsbSeleksiPage }        from './pages/ppsb/PpsbSeleksiPage'
import { PpsbOnboardingPage }     from './pages/ppsb/PpsbOnboardingPage'
import { WaitingListPage }        from './pages/ppsb/WaitingListPage'
import { AuditTrailPPSBPage }     from './pages/ppsb/AuditTrailPPSBPage'
import { HelpdeskPage }           from './pages/ppsb/HelpdeskPage'
import { TaskAssignmentPage }     from './pages/ppsb/TaskAssignmentPage'
import { PembatalanPage }         from './pages/ppsb/PembatalanPage'
import { EksporDapodikPage }      from './pages/ppsb/EksporDapodikPage'
import { MasterSantriPage }       from './pages/master/MasterSantriPage'
import { AuditTrailSantriPage }   from './pages/master/AuditTrailSantriPage'
import { FinancePage }            from './pages/finance/FinancePage'
import { CommercePage }           from './pages/commerce/CommercePage'
import { AkademikPage }           from './pages/akademik/AkademikPage'
import { ProcurementLayout }      from './pages/procurement/ProcurementLayout'
import { ProcurementDashboardPage } from './pages/procurement/ProcurementDashboardPage'
import { SupplierPage }           from './pages/procurement/SupplierPage'
import { PRPage }                 from './pages/procurement/PRPage'
import { PRFormPage }             from './pages/procurement/PRFormPage'
import { POPage }                 from './pages/procurement/POPage'
import { POFormPage }             from './pages/procurement/POFormPage'
import { PenerimaanPage }         from './pages/procurement/PenerimaanPage'
import { PenerimaanFormPage }     from './pages/procurement/PenerimaanFormPage'
import { ReturPage }              from './pages/procurement/ReturPage'
import { ReturFormPage }          from './pages/procurement/ReturFormPage'
import { HutangPage }             from './pages/procurement/HutangPage'
import { PembayaranPage }         from './pages/procurement/PembayaranPage'
import { LaporanProcurementPage } from './pages/procurement/LaporanProcurementPage'
import { PGDashboardPage }        from './pages/payment-gateway/PGDashboardPage'
import { MetodePGPage }           from './pages/payment-gateway/MetodePGPage'
import { TransaksiPGPage }        from './pages/payment-gateway/TransaksiPGPage'
import { ReconciliationPage }     from './pages/payment-gateway/ReconciliationPage'
import { LaporanPGPage }          from './pages/payment-gateway/LaporanPGPage'
import { ExecDashboardPage }      from './pages/ExecDashboardPage'
import { AdminConfigPage }        from './pages/admin/AdminConfigPage'
import { BoardingPage }           from './pages/boarding/BoardingPage'
import { HRDashboardPage }        from './pages/hr/HRDashboardPage'
import { KaryawanPage }           from './pages/hr/KaryawanPage'
import { AbsensiKaryawanPage }    from './pages/hr/AbsensiKaryawanPage'
import { CutiKaryawanPage }       from './pages/hr/CutiKaryawanPage'
import { PayrollPage }            from './pages/hr/PayrollPage'
import { ResignPage }             from './pages/hr/ResignPage'
import { LaporanHRPage }          from './pages/hr/LaporanHRPage'
import { AsetPage }               from './pages/aset/AsetPage'
import { KDSPage }                from './pages/kds/KDSPage'
import { CMSPage }                from './pages/cms/CMSPage'
import { JalurPage }             from './pages/ppsb/JalurPage'
import { LembagaPage }           from './pages/ppsb/LembagaPage'
import { GelombangPage }         from './pages/ppsb/GelombangPage'
import { PpsbPenilaianPage }    from './pages/ppsb/PpsbPenilaianPage'
import KelasPage                 from './pages/ppsb/KelasPage'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const session = useAuthPanel(s => s.session)
  return session ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  useEffect(() => { loadDb() }, [])
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<PrivateRoute><PanelLayout /></PrivateRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard"           element={<DashboardPage />} />
        <Route path="exec-dashboard"      element={<ExecDashboardPage />} />
        <Route path="admin/config"        element={<AdminConfigPage />} />
        <Route path="ppsb/pendaftar"      element={<PpsbDaftarPage />} />
        <Route path="ppsb/verifikasi"     element={<PpsbVerifikasiPage />} />
        <Route path="ppsb/seleksi"        element={<PpsbSeleksiPage />} />
        <Route path="ppsb/penilaian"      element={<PpsbPenilaianPage />} />
        <Route path="ppsb/onboarding"     element={<PpsbOnboardingPage />} />
        <Route path="ppsb/waiting-list"   element={<WaitingListPage />} />
        <Route path="ppsb/audit-trail"    element={<AuditTrailPPSBPage />} />
        <Route path="ppsb/helpdesk"       element={<HelpdeskPage />} />
        <Route path="ppsb/tasks"          element={<TaskAssignmentPage />} />
        <Route path="ppsb/pembatalan"     element={<PembatalanPage />} />
        <Route path="ppsb/ekspor-dapodik" element={<EksporDapodikPage />} />
        <Route path="master/santri"       element={<MasterSantriPage />} />
        <Route path="master/audit-trail" element={<AuditTrailSantriPage />} />
        <Route path="data-pendukung/lembaga"          element={<LembagaPage />} />
        <Route path="data-pendukung/gelombang"        element={<GelombangPage />} />
        <Route path="data-pendukung/jalur"            element={<JalurPage />} />
        <Route path="data-pendukung/kelas"            element={<KelasPage />} />
        <Route path="finance"             element={<FinancePage />} />
        <Route path="finance/tagihan"     element={<Navigate to="/finance?tab=tagihan" replace />} />
        <Route path="finance/wallet"      element={<Navigate to="/finance?tab=wallet"  replace />} />
        <Route path="commerce"            element={<CommercePage />} />
        <Route path="akademik"            element={<AkademikPage />} />
        <Route path="boarding/*"          element={<BoardingPage />} />
        <Route path="aset"                element={<AsetPage />} />
        <Route path="kds"                 element={<KDSPage />} />
        <Route path="cms/*"               element={<CMSPage />} />
        <Route path="hr/dashboard"        element={<HRDashboardPage />} />
        <Route path="hr/karyawan"         element={<KaryawanPage />} />
        <Route path="hr/absensi"          element={<AbsensiKaryawanPage />} />
        <Route path="hr/cuti"             element={<CutiKaryawanPage />} />
        <Route path="hr/payroll"          element={<PayrollPage />} />
        <Route path="hr/resign"           element={<ResignPage />} />
        <Route path="hr/laporan"          element={<LaporanHRPage />} />
        <Route path="payment-gateway/dashboard"      element={<PGDashboardPage />} />
        <Route path="payment-gateway/metode"         element={<MetodePGPage />} />
        <Route path="payment-gateway/transaksi"      element={<TransaksiPGPage />} />
        <Route path="payment-gateway/reconciliation" element={<ReconciliationPage />} />
        <Route path="payment-gateway/laporan"        element={<LaporanPGPage />} />
        <Route path="procurement" element={<ProcurementLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard"    element={<ProcurementDashboardPage />} />
          <Route path="supplier"     element={<SupplierPage />} />
          <Route path="pr"           element={<PRPage />} />
          <Route path="pr/baru"      element={<PRFormPage />} />
          <Route path="pr/:id/edit"  element={<PRFormPage />} />
          <Route path="po"           element={<POPage />} />
          <Route path="po/baru"      element={<POFormPage />} />
          <Route path="po/:id/edit"  element={<POFormPage />} />
          <Route path="penerimaan"           element={<PenerimaanPage />} />
          <Route path="penerimaan/baru"      element={<PenerimaanFormPage />} />
          <Route path="penerimaan/:id/edit"  element={<PenerimaanFormPage />} />
          <Route path="retur"        element={<ReturPage />} />
          <Route path="retur/baru"   element={<ReturFormPage />} />
          <Route path="hutang"       element={<HutangPage />} />
          <Route path="pembayaran"   element={<PembayaranPage />} />
          <Route path="laporan"      element={<LaporanProcurementPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
