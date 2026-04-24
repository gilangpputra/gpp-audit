import { useNavigate } from 'react-router-dom'
import { db, formatRupiah, formatTanggal } from '@shared/index'
import {
  Users, TrendingDown, AlertTriangle, CheckCircle2, AlertCircle,
  BookOpen, ShoppingCart, GraduationCap, Package, CreditCard, FileCheck,
  Home, Wrench, Globe, Building2,
} from 'lucide-react'

const TODAY = new Date().toISOString().slice(0, 10)
const THIS_MONTH = new Date().toISOString().slice(0, 7)

function getLast6Months(): { keys: string[]; names: string[] } {
  const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des']
  const now = new Date()
  const keys: string[] = []
  const names: string[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    keys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
    names.push(MONTH_SHORT[d.getMonth()])
  }
  return { keys, names }
}

const { keys: BULAN_KEYS, names: BULAN_NAMES } = getLast6Months()

function KpiCard({ label, value, sub, icon: Icon, color, danger }: { label: string; value: string; sub?: string; icon: React.ElementType; color: string; danger?: boolean }) {
  return (
    <div className={`bg-white border rounded-2xl p-4 flex items-center gap-3 ${danger ? 'border-red-200' : 'border-gray-100'}`}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className={`text-lg font-bold leading-tight ${danger ? 'text-red-600' : 'text-gray-900'}`}>{value}</p>
        {sub && <p className="text-xs text-gray-400">{sub}</p>}
      </div>
    </div>
  )
}

function DomainCard({ title, icon: Icon, metrics, to, color }: { title: string; icon: React.ElementType; metrics: [string, string][]; to: string; color: string }) {
  const navigate = useNavigate()
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-4 space-y-3">
      <div className="flex items-center gap-2">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}><Icon className="w-4 h-4" /></div>
        <span className="font-semibold text-gray-800 text-sm">{title}</span>
      </div>
      <div className="space-y-1">
        {metrics.map(([label, val]) => (
          <div key={label} className="flex justify-between text-xs">
            <span className="text-gray-500">{label}</span>
            <span className="font-medium text-gray-800">{val}</span>
          </div>
        ))}
      </div>
      <button onClick={() => navigate(to)} className="w-full text-xs text-primary-600 border border-primary-200 py-1.5 rounded-lg hover:bg-primary-50 transition-colors">
        Buka Modul →
      </button>
    </div>
  )
}

export function ExecDashboardPage() {
  const navigate = useNavigate()
  const ta = db.tahunAjaran.find(t => t.status === 'AKTIF')

  // KPI Santri & Akademik
  const totalSantriAktif = db.masterSantri.filter(s => s.status === 'AKTIF').length
  const absensiMaret = db.absensiRecord.filter(a => a.tanggal?.startsWith(THIS_MONTH))
  const hadirMaret = absensiMaret.filter(a => a.status === 'HADIR').length
  const pctHadir = absensiMaret.length > 0 ? Math.round((hadirMaret / absensiMaret.length) * 100) : 0
  const pendaftarAktif = db.pendaftaran.filter(p => !['BATAL', 'TIDAK_LULUS', 'MENGUNDURKAN_DIRI'].includes(p.status)).length
  const setoranMaret = db.setoranHafalan.filter(s => (s.tanggalSetoran ?? '').startsWith(THIS_MONTH) || (s.createdAt ?? '').startsWith(THIS_MONTH)).length

  // KPI Keuangan & Commerce
  const totalTunggakan = db.tagihan.filter(t => ['UNPAID', 'OVERDUE'].includes(t.status)).reduce((s, t) => s + (t.nominal - t.nominal_dibayar), 0)
  const pendapatanBulanIni = db.transaksiPOS.filter(t => (t.created_at ?? '').startsWith(THIS_MONTH)).reduce((s, t) => s + (t.total ?? 0), 0)
  const pengeluaranBulanIni = db.pengeluaran.filter(p => p.tanggal.startsWith(THIS_MONTH)).reduce((s, p) => s + p.nominal, 0)
  const totalSaldoWallet = db.wallet.reduce((s, w) => s + w.saldo, 0)

  // Approval Queue
  const pembatalanPending = db.pengajuanPembatalan.filter(p => p.status === 'DIAJUKAN')
  const dokumenPending = db.dokumenPendaftaran.filter(d => d.status === 'PENDING')
  const helpdeskBaru = db.supportTicket.filter(t => t.status === 'BARU')
  const beasiswaPending = db.pengajuanBeasiswaFinance.filter(p => p.status === 'MENUNGGU_REVIEW')
  const cutiPending = db.pengajuanCuti.filter(c => c.status === 'MENUNGGU')
  const izinKaryawanPending = db.pengajuanIzinKaryawan.filter(i => i.status === 'MENUNGGU')
  const resignPending = db.pengajuanResign.filter(r => r.status === 'DIPROSES')
  const artikelPending = db.artikel.filter(a => a.status === 'waiting_approval')
  const totalQueue = pembatalanPending.length + dokumenPending.length + helpdeskBaru.length
    + beasiswaPending.length + cutiPending.length + izinKaryawanPending.length
    + resignPending.length + artikelPending.length

  // Alerts
  const overdueCount = db.tagihan.filter(t => t.status === 'OVERDUE').length
  const asetTidakLayak = db.aset.filter(a => a.status === 'TIDAK_LAYAK').length
  const woTerbuka = db.workOrderAset.filter(w => !['SELESAI', 'DIBATALKAN'].includes(w.status)).length
  const santriRendahHadir = (() => {
    const byId: Record<string, { hadir: number; total: number }> = {}
    absensiMaret.forEach(a => {
      if (!byId[a.santriId]) byId[a.santriId] = { hadir: 0, total: 0 }
      byId[a.santriId].total++
      if (a.status === 'HADIR') byId[a.santriId].hadir++
    })
    return Object.values(byId).filter(v => v.total > 0 && (v.hadir / v.total) < 0.8).length
  })()
  const stokMenipis = db.produk.filter(p => typeof p.stok === 'number' && p.stok <= (p.stok_minimum ?? 5)).length
  const tiketEskalasi = db.supportTicket.filter(t => t.status === 'DIESKALASI').length

  // Tren pendapatan 6 bulan (bar chart CSS)
  const trenData = BULAN_KEYS.map((key, i) => {
    const val = db.transaksiPOS.filter(t => (t.created_at ?? '').startsWith(key)).reduce((s, t) => s + (t.total ?? 0), 0)
    return { label: BULAN_NAMES[i], val, key }
  })
  const maxTren = Math.max(...trenData.map(d => d.val), 1)

  // Domain metrics
  const dokLengkap = db.pendaftaran.filter(p => db.dokumenPendaftaran.filter(d => d.pendaftaran_id === p.id && d.status === 'APPROVED').length > 0).length
  const pctDok = pendaftarAktif > 0 ? Math.round((dokLengkap / pendaftarAktif) * 100) : 0
  const tagihanBulanIni = db.tagihan.filter(t => (t.created_at ?? '').startsWith(THIS_MONTH))
  const tagihanBayar = tagihanBulanIni.filter(t => t.status === 'PAID').length
  const pctBayar = tagihanBulanIni.length > 0 ? Math.round((tagihanBayar / tagihanBulanIni.length) * 100) : 0
  const transaksiHariIni = db.transaksiPOS.filter(t => (t.created_at ?? '').startsWith(TODAY)).length
  const produkAktif = db.produk.filter(p => p.aktif).length
  const poPending = db.purchaseOrder.filter(p => p.status === 'DRAFT' || p.status === 'DIKIRIM').length
  const hutangAktif = db.hutangDagang.filter(h => h.status !== 'LUNAS').length
  const pgSukses = db.transaksiPG.filter(t => t.status === 'DIBAYAR' && (t.createdAt ?? '').startsWith(THIS_MONTH)).length

  // HR/SDM metrics
  const karyawanAktif = db.karyawan.filter(k => k.statusKaryawan === 'AKTIF').length
  const totalCutiPending = cutiPending.length + izinKaryawanPending.length

  // Boarding metrics
  const kamarTerisiCount = new Set(db.alokasiKamar.filter(a => a.status === 'AKTIF').map(a => a.kamarId)).size
  const izinBoardingPending = db.izinSantri.filter(i => i.status === 'MENUNGGU').length

  // Aset metrics
  const totalAsetAktif = db.aset.filter(a => a.status !== 'DIHAPUSKAN').length
  const woAktif = db.workOrderAset.filter(w => !['SELESAI', 'DIBATALKAN'].includes(w.status)).length

  // CMS metrics
  const artikelPublished = db.artikel.filter(a => a.status === 'published').length
  const bannerAktif = db.bannerCMS.filter(b => b.status === 'active').length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-gray-100 rounded-2xl p-5">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Ringkasan Eksekutif</h1>
            <p className="text-sm text-gray-500 mt-0.5">{formatTanggal(TODAY)} · Periode: {ta?.nama ?? 'N/A'}</p>
          </div>
          <span className="text-xs bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-medium">Live Dashboard</span>
        </div>
      </div>

      {/* KPI Baris 1 — Santri & Akademik */}
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Santri & Akademik</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <KpiCard label="Santri Aktif" value={String(totalSantriAktif)} icon={Users} color="bg-blue-50 text-blue-600" />
          <KpiCard label="Kehadiran Mar 2026" value={`${pctHadir}%`} sub={`${hadirMaret}/${absensiMaret.length} absensi`} icon={CheckCircle2} color="bg-green-50 text-green-600" />
          <KpiCard label="Pendaftar Aktif" value={String(pendaftarAktif)} icon={FileCheck} color="bg-purple-50 text-purple-600" />
          <KpiCard label="Setoran Hafalan" value={String(setoranMaret)} sub="Maret 2026" icon={BookOpen} color="bg-indigo-50 text-indigo-600" />
        </div>
      </div>

      {/* KPI Baris 2 — Keuangan & Commerce */}
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Keuangan & Commerce</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <KpiCard label="Total Tunggakan SPP" value={formatRupiah(totalTunggakan)} icon={AlertCircle} color="bg-red-50 text-red-600" danger />
          <KpiCard label="Pendapatan POS Bln Ini" value={formatRupiah(pendapatanBulanIni)} icon={ShoppingCart} color="bg-green-50 text-green-600" />
          <KpiCard label="Pengeluaran Bln Ini" value={formatRupiah(pengeluaranBulanIni)} icon={TrendingDown} color="bg-orange-50 text-orange-600" />
          <KpiCard label="Total Saldo Wallet" value={formatRupiah(totalSaldoWallet)} icon={CreditCard} color="bg-cyan-50 text-cyan-600" />
        </div>
      </div>

      {/* Tren Pendapatan */}
      <div className="bg-white border border-gray-100 rounded-2xl p-5">
        <p className="text-sm font-semibold text-gray-700 mb-4">Tren Pendapatan POS (6 Bulan)</p>
        <div className="flex items-end gap-3 h-32">
          {trenData.map((d) => {
            const pct = Math.round((d.val / maxTren) * 100)
            const isPrimary = d.key === THIS_MONTH
            return (
              <div key={d.key} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-xs text-gray-400">{d.val > 0 ? `${Math.round(d.val / 1000)}K` : ''}</span>
                <div className="w-full rounded-t-md transition-all" style={{ height: `${Math.max(pct, 4)}%`, backgroundColor: isPrimary ? '#2563EB' : '#DBEAFE' }} />
                <span className={`text-xs font-medium ${isPrimary ? 'text-primary-700' : 'text-gray-500'}`}>{d.label}</span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Approval Queue */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-gray-700">Approval Queue</p>
            {totalQueue > 0 && <span className="text-xs bg-red-100 text-red-700 font-semibold px-2 py-0.5 rounded-full">{totalQueue} item</span>}
          </div>
          {totalQueue === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">Tidak ada item yang memerlukan persetujuan saat ini.</p>
          ) : (
            <div className="space-y-2">
              {pembatalanPending.length > 0 && (
                <div className="flex items-center justify-between bg-orange-50 rounded-lg px-3 py-2.5 cursor-pointer hover:bg-orange-100" onClick={() => navigate('/ppsb/pembatalan')}>
                  <span className="text-sm text-gray-700">Pembatalan Pending</span>
                  <span className="text-sm font-bold text-orange-600">{pembatalanPending.length}</span>
                </div>
              )}
              {dokumenPending.length > 0 && (
                <div className="flex items-center justify-between bg-yellow-50 rounded-lg px-3 py-2.5 cursor-pointer hover:bg-yellow-100" onClick={() => navigate('/ppsb/verifikasi')}>
                  <span className="text-sm text-gray-700">Dokumen Pending Verifikasi</span>
                  <span className="text-sm font-bold text-yellow-600">{dokumenPending.length}</span>
                </div>
              )}
              {helpdeskBaru.length > 0 && (
                <div className="flex items-center justify-between bg-blue-50 rounded-lg px-3 py-2.5 cursor-pointer hover:bg-blue-100" onClick={() => navigate('/ppsb/helpdesk')}>
                  <span className="text-sm text-gray-700">Helpdesk Baru</span>
                  <span className="text-sm font-bold text-blue-600">{helpdeskBaru.length}</span>
                </div>
              )}
              {beasiswaPending.length > 0 && (
                <div className="flex items-center justify-between bg-purple-50 rounded-lg px-3 py-2.5 cursor-pointer hover:bg-purple-100" onClick={() => navigate('/finance?section=beasiswa&sub=pengajuan')}>
                  <span className="text-sm text-gray-700">Beasiswa Menunggu Review</span>
                  <span className="text-sm font-bold text-purple-600">{beasiswaPending.length}</span>
                </div>
              )}
              {cutiPending.length > 0 && (
                <div className="flex items-center justify-between bg-teal-50 rounded-lg px-3 py-2.5 cursor-pointer hover:bg-teal-100" onClick={() => navigate('/hr/cuti')}>
                  <span className="text-sm text-gray-700">Pengajuan Cuti Karyawan</span>
                  <span className="text-sm font-bold text-teal-600">{cutiPending.length}</span>
                </div>
              )}
              {izinKaryawanPending.length > 0 && (
                <div className="flex items-center justify-between bg-sky-50 rounded-lg px-3 py-2.5 cursor-pointer hover:bg-sky-100" onClick={() => navigate('/hr/cuti')}>
                  <span className="text-sm text-gray-700">Izin Karyawan Pending</span>
                  <span className="text-sm font-bold text-sky-600">{izinKaryawanPending.length}</span>
                </div>
              )}
              {resignPending.length > 0 && (
                <div className="flex items-center justify-between bg-red-50 rounded-lg px-3 py-2.5 cursor-pointer hover:bg-red-100" onClick={() => navigate('/hr/resign')}>
                  <span className="text-sm text-gray-700">Pengajuan Resign</span>
                  <span className="text-sm font-bold text-red-600">{resignPending.length}</span>
                </div>
              )}
              {artikelPending.length > 0 && (
                <div className="flex items-center justify-between bg-indigo-50 rounded-lg px-3 py-2.5 cursor-pointer hover:bg-indigo-100" onClick={() => navigate('/cms/approval')}>
                  <span className="text-sm text-gray-700">Artikel Menunggu Approval</span>
                  <span className="text-sm font-bold text-indigo-600">{artikelPending.length}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Alert Section */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5">
          <p className="text-sm font-semibold text-gray-700 mb-3">Peringatan Sistem</p>
          {overdueCount === 0 && santriRendahHadir === 0 && stokMenipis === 0 && tiketEskalasi === 0 && asetTidakLayak === 0 ? (
            <div className="flex items-center gap-2 text-green-600 py-4">
              <CheckCircle2 className="w-5 h-5" />
              <span className="text-sm">Sistem berjalan normal.</span>
            </div>
          ) : (
            <div className="space-y-2">
              {overdueCount > 0 && (
                <div className="flex items-center gap-3 bg-red-50 rounded-lg px-3 py-2.5 cursor-pointer hover:bg-red-100" onClick={() => navigate('/finance?section=tagihan&sub=aging')}>
                  <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-red-700">Tagihan Overdue</p>
                    <p className="text-xs text-red-500">{overdueCount} tagihan melewati jatuh tempo</p>
                  </div>
                </div>
              )}
              {santriRendahHadir > 0 && (
                <div className="flex items-center gap-3 bg-yellow-50 rounded-lg px-3 py-2.5 cursor-pointer hover:bg-yellow-100" onClick={() => navigate('/akademik?section=absensi&sub=rekap')}>
                  <AlertTriangle className="w-4 h-4 text-yellow-500 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-yellow-700">Kehadiran Rendah</p>
                    <p className="text-xs text-yellow-500">{santriRendahHadir} santri kehadiran &lt;80% bulan ini</p>
                  </div>
                </div>
              )}
              {stokMenipis > 0 && (
                <div className="flex items-center gap-3 bg-amber-50 rounded-lg px-3 py-2.5 cursor-pointer hover:bg-amber-100" onClick={() => navigate('/commerce')}>
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-amber-700">Stok Produk Menipis</p>
                    <p className="text-xs text-amber-500">{stokMenipis} produk di bawah stok minimum</p>
                  </div>
                </div>
              )}
              {tiketEskalasi > 0 && (
                <div className="flex items-center gap-3 bg-red-50 rounded-lg px-3 py-2.5 cursor-pointer hover:bg-red-100" onClick={() => navigate('/ppsb/helpdesk')}>
                  <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-red-700">Tiket Dieskalasi</p>
                    <p className="text-xs text-red-500">{tiketEskalasi} tiket butuh penanganan segera</p>
                  </div>
                </div>
              )}
              {asetTidakLayak > 0 && (
                <div className="flex items-center gap-3 bg-orange-50 rounded-lg px-3 py-2.5 cursor-pointer hover:bg-orange-100" onClick={() => navigate('/aset?section=master&sub=daftar')}>
                  <AlertTriangle className="w-4 h-4 text-orange-500 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-orange-700">Aset Tidak Layak</p>
                    <p className="text-xs text-orange-500">{asetTidakLayak} aset berstatus tidak layak pakai · {woTerbuka} WO aktif</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Ringkasan per Domain */}
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Ringkasan per Domain</p>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          <DomainCard title="PPSB" icon={FileCheck} color="bg-blue-50 text-blue-600" to="/ppsb/pendaftar" metrics={[['Pendaftar Aktif', String(pendaftarAktif)], ['Dok. Lengkap', `${pctDok}%`]]} />
          <DomainCard title="Keuangan" icon={CreditCard} color="bg-green-50 text-green-600" to="/finance" metrics={[['Tagihan Bln Ini', String(tagihanBulanIni.length)], ['% Terbayar', `${pctBayar}%`]]} />
          <DomainCard title="Akademik" icon={GraduationCap} color="bg-purple-50 text-purple-600" to="/akademik" metrics={[['Santri Aktif', String(totalSantriAktif)], ['Avg Kehadiran', `${pctHadir}%`]]} />
          <DomainCard title="Commerce" icon={ShoppingCart} color="bg-orange-50 text-orange-600" to="/commerce" metrics={[['Transaksi Hari Ini', String(transaksiHariIni)], ['Produk Aktif', String(produkAktif)]]} />
          <DomainCard title="Procurement" icon={Package} color="bg-indigo-50 text-indigo-600" to="/procurement" metrics={[['PO Pending', String(poPending)], ['Hutang Aktif', String(hutangAktif)]]} />
          <DomainCard title="Payment Gateway" icon={CreditCard} color="bg-cyan-50 text-cyan-600" to="/payment-gateway/dashboard" metrics={[['Trx Sukses Bln Ini', String(pgSukses)], ['Total Metode', String(db.metodePembayaranPG.filter(m => m.isAktif).length)]]} />
          <DomainCard title="HR/SDM" icon={Building2} color="bg-pink-50 text-pink-600" to="/hr/dashboard" metrics={[['Karyawan Aktif', String(karyawanAktif)], ['Cuti/Izin Pending', String(totalCutiPending)]]} />
          <DomainCard title="Boarding" icon={Home} color="bg-emerald-50 text-emerald-600" to="/boarding" metrics={[['Kamar Terisi', String(kamarTerisiCount)], ['Izin Pending', String(izinBoardingPending)]]} />
          <DomainCard title="Manajemen Aset" icon={Wrench} color="bg-yellow-50 text-yellow-600" to="/aset" metrics={[['Aset Terdaftar', String(totalAsetAktif)], ['Work Order Aktif', String(woAktif)]]} />
          <DomainCard title="CMS Website" icon={Globe} color="bg-sky-50 text-sky-600" to="/cms" metrics={[['Artikel Terbit', String(artikelPublished)], ['Banner Aktif', String(bannerAktif)]]} />
        </div>
      </div>
    </div>
  )
}
