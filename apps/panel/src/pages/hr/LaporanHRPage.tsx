import { useState } from 'react'
import { db } from '@shared/index'
import { formatRupiah, formatTanggal } from '@shared/index'
import { BarChart2, Users, TrendingUp, Calendar } from 'lucide-react'

const BULAN = ['','Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des']
const BULAN_FULL = ['','Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']

type Tab = 'ringkasan' | 'absensi' | 'payroll' | 'turnover'

export function LaporanHRPage() {
  const [tab, setTab] = useState<Tab>('ringkasan')
  const [bulanFilter, setBulanFilter] = useState(3)
  const [tahunFilter] = useState(2026)

  const karyawanAktif = db.karyawan.filter(k => k.statusKaryawan === 'AKTIF')
  const karyawanResign = db.karyawan.filter(k => k.statusKaryawan === 'RESIGN')

  // Distribusi departemen
  const deptMap: Record<string, number> = {}
  karyawanAktif.forEach(k => {
    deptMap[k.departemen] = (deptMap[k.departemen] ?? 0) + 1
  })

  // Distribusi kontrak
  const kontrakMap: Record<string, number> = { TETAP: 0, KONTRAK: 0, HONORER: 0, MAGANG: 0 }
  karyawanAktif.forEach(k => { kontrakMap[k.statusKontrak] = (kontrakMap[k.statusKontrak] ?? 0) + 1 })

  // Absensi per bulan
  const absensiMonth = db.absensiKaryawan.filter(a => {
    const d = new Date(a.tanggal)
    return d.getMonth() + 1 === bulanFilter && d.getFullYear() === tahunFilter
  })
  const absensiStats = {
    hadir: absensiMonth.filter(a => a.status === 'HADIR').length,
    terlambat: absensiMonth.filter(a => a.status === 'TERLAMBAT').length,
    izin: absensiMonth.filter(a => a.status === 'IZIN').length,
    sakit: absensiMonth.filter(a => a.status === 'SAKIT').length,
    tidakHadir: absensiMonth.filter(a => a.status === 'TIDAK_HADIR').length,
  }

  // Payroll summary
  const payrollFinal = db.payrollPeriode.filter(p => p.status === 'DIBAYAR')
  const totalPayrollYear = db.slipGaji
    .filter(s => s.status === 'FINAL')
    .reduce((sum, s) => sum + s.gajiBersih, 0)

  // Resign summary
  const resignStats = {
    total: db.pengajuanResign.length,
    disetujui: db.pengajuanResign.filter(r => r.status === 'DISETUJUI').length,
    diproses: db.pengajuanResign.filter(r => r.status === 'DIPROSES').length,
  }
  const turnoverRate = karyawanAktif.length > 0
    ? ((resignStats.disetujui / (karyawanAktif.length + resignStats.disetujui)) * 100).toFixed(1)
    : '0.0'

  const TABS: { key: Tab; label: string }[] = [
    { key: 'ringkasan', label: 'Ringkasan' },
    { key: 'absensi',   label: 'Absensi' },
    { key: 'payroll',   label: 'Payroll' },
    { key: 'turnover',  label: 'Turnover' },
  ]

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Laporan HR/SDM</h1>
        <p className="text-sm text-gray-500 mt-0.5">Analitik dan laporan sumber daya manusia</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              tab === t.key ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Ringkasan */}
      {tab === 'ringkasan' && (
        <div className="space-y-5">
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: 'Karyawan Aktif', value: karyawanAktif.length, icon: Users, color: 'text-blue-600' },
              { label: 'Total Gaji Dibayar', value: formatRupiah(totalPayrollYear), icon: TrendingUp, color: 'text-green-600', small: true },
              { label: 'Periode Payroll', value: payrollFinal.length, icon: Calendar, color: 'text-amber-600' },
              { label: 'Tingkat Turnover', value: `${turnoverRate}%`, icon: BarChart2, color: 'text-red-600' },
            ].map(s => (
              <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3">
                <div className={`${s.color} bg-gray-50 p-2.5 rounded-lg`}>
                  <s.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">{s.label}</p>
                  <p className={`font-bold mt-0.5 ${s.small ? 'text-base' : 'text-2xl'} text-gray-900`}>{s.value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-5">
            {/* Distribusi Departemen */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Distribusi per Departemen</h3>
              <div className="space-y-2">
                {Object.entries(deptMap).sort((a, b) => b[1] - a[1]).map(([dept, count]) => (
                  <div key={dept} className="flex items-center gap-2 text-sm">
                    <span className="w-32 text-gray-600 truncate">{dept}</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-primary-500 rounded-full h-2"
                        style={{ width: `${(count / karyawanAktif.length) * 100}%` }}
                      />
                    </div>
                    <span className="text-gray-500 w-4 text-right">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Status Kontrak */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Status Kontrak</h3>
              <div className="space-y-2">
                {Object.entries(kontrakMap).filter(([, v]) => v > 0).map(([k, v]) => (
                  <div key={k} className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">{k}</span>
                    <span className="font-medium text-gray-900">{v} orang</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Daftar Karyawan Aktif */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700">Data Karyawan Aktif</h3>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-2 font-medium text-gray-600">Nama</th>
                  <th className="text-left px-4 py-2 font-medium text-gray-600">Jabatan</th>
                  <th className="text-left px-4 py-2 font-medium text-gray-600">Departemen</th>
                  <th className="text-left px-4 py-2 font-medium text-gray-600">Kontrak</th>
                  <th className="text-right px-4 py-2 font-medium text-gray-600">Gaji Pokok</th>
                  <th className="text-left px-4 py-2 font-medium text-gray-600">Masuk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {karyawanAktif.map(k => (
                  <tr key={k.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 font-medium text-gray-900">{k.nama}</td>
                    <td className="px-4 py-2 text-gray-600">{k.jabatan}</td>
                    <td className="px-4 py-2 text-gray-600">{k.departemen}</td>
                    <td className="px-4 py-2">
                      <span className="px-2 py-0.5 rounded text-xs bg-blue-100 text-blue-700">{k.statusKontrak}</span>
                    </td>
                    <td className="px-4 py-2 text-right text-gray-700">{formatRupiah(k.gajiPokok)}</td>
                    <td className="px-4 py-2 text-gray-500">{formatTanggal(k.tanggalMasuk)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Absensi */}
      {tab === 'absensi' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-600">Bulan:</label>
            <select value={bulanFilter} onChange={e => setBulanFilter(+e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm">
              {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                <option key={m} value={m}>{BULAN_FULL[m]} {tahunFilter}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-5 gap-3">
            {[
              { label: 'Hadir', value: absensiStats.hadir, color: 'text-green-700 bg-green-50' },
              { label: 'Terlambat', value: absensiStats.terlambat, color: 'text-amber-700 bg-amber-50' },
              { label: 'Izin', value: absensiStats.izin, color: 'text-blue-700 bg-blue-50' },
              { label: 'Sakit', value: absensiStats.sakit, color: 'text-purple-700 bg-purple-50' },
              { label: 'Tidak Hadir', value: absensiStats.tidakHadir, color: 'text-red-700 bg-red-50' },
            ].map(s => (
              <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
                <p className="text-xs font-medium opacity-70">{s.label}</p>
                <p className="text-2xl font-bold mt-1">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700">Rekap Absensi {BULAN_FULL[bulanFilter]} {tahunFilter}</h3>
            </div>
            {absensiMonth.length === 0 ? (
              <div className="py-8 text-center text-gray-400 text-sm">Tidak ada data absensi di bulan ini.</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-2 font-medium text-gray-600">Tanggal</th>
                    <th className="text-left px-4 py-2 font-medium text-gray-600">Karyawan</th>
                    <th className="text-left px-4 py-2 font-medium text-gray-600">Masuk</th>
                    <th className="text-left px-4 py-2 font-medium text-gray-600">Keluar</th>
                    <th className="text-left px-4 py-2 font-medium text-gray-600">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {absensiMonth.map(a => {
                    const kar = db.karyawan.find(k => k.id === a.karyawanId)
                    const statusColor: Record<string, string> = {
                      HADIR: 'text-green-600', TERLAMBAT: 'text-amber-600',
                      IZIN: 'text-blue-600', SAKIT: 'text-purple-600', TIDAK_HADIR: 'text-red-600',
                    }
                    return (
                      <tr key={a.id} className="hover:bg-gray-50">
                        <td className="px-4 py-2 text-gray-600">{formatTanggal(a.tanggal)}</td>
                        <td className="px-4 py-2 font-medium text-gray-900">{kar?.nama}</td>
                        <td className="px-4 py-2 text-gray-600">{a.jamMasuk ?? '—'}</td>
                        <td className="px-4 py-2 text-gray-600">{a.jamKeluar ?? '—'}</td>
                        <td className={`px-4 py-2 font-medium ${statusColor[a.status] ?? ''}`}>{a.status}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Payroll */}
      {tab === 'payroll' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700">Riwayat Periode Payroll</h3>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-2 font-medium text-gray-600">Periode</th>
                  <th className="text-right px-4 py-2 font-medium text-gray-600">Karyawan</th>
                  <th className="text-right px-4 py-2 font-medium text-gray-600">Total Gaji</th>
                  <th className="text-center px-4 py-2 font-medium text-gray-600">Status</th>
                  <th className="text-left px-4 py-2 font-medium text-gray-600">Dibayar Pada</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {db.payrollPeriode.sort((a, b) => b.tahun !== a.tahun ? b.tahun - a.tahun : b.bulan - a.bulan).map(p => {
                  const slips = db.slipGaji.filter(s => s.payrollPeriodeId === p.id)
                  const total = slips.reduce((s, x) => s + x.gajiBersih, 0)
                  const statusColor: Record<string, string> = {
                    DRAFT: 'bg-gray-100 text-gray-600',
                    DIPROSES: 'bg-amber-100 text-amber-700',
                    DIBAYAR: 'bg-green-100 text-green-700',
                  }
                  return (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2 font-medium text-gray-900">
                        {BULAN_FULL[p.bulan]} {p.tahun}
                      </td>
                      <td className="px-4 py-2 text-right text-gray-600">{p.jumlahKaryawan}</td>
                      <td className="px-4 py-2 text-right font-semibold text-gray-900">{formatRupiah(total || p.totalGaji)}</td>
                      <td className="px-4 py-2 text-center">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor[p.status]}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-gray-500">
                        {p.dibayarAt ? formatTanggal(p.dibayarAt) : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Komponen Gaji */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700">Komponen Gaji Aktif</h3>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-2 font-medium text-gray-600">Nama</th>
                  <th className="text-left px-4 py-2 font-medium text-gray-600">Tipe</th>
                  <th className="text-center px-4 py-2 font-medium text-gray-600">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {db.komponenGaji.map(k => (
                  <tr key={k.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 font-medium text-gray-900">{k.nama}</td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${k.tipe === 'TUNJANGAN' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {k.tipe}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-center">
                      <span className={`px-2 py-0.5 rounded text-xs ${k.isAktif ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>
                        {k.isAktif ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Turnover */}
      {tab === 'turnover' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-xs text-gray-400">Total Pengajuan Resign</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{resignStats.total}</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-xs text-gray-400">Resign Disetujui</p>
              <p className="text-2xl font-bold text-red-600 mt-1">{resignStats.disetujui}</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-xs text-gray-400">Tingkat Turnover</p>
              <p className="text-2xl font-bold text-amber-600 mt-1">{turnoverRate}%</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700">Riwayat Resign</h3>
            </div>
            {db.pengajuanResign.length === 0 ? (
              <div className="py-8 text-center text-gray-400 text-sm">Belum ada riwayat resign.</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-2 font-medium text-gray-600">Karyawan</th>
                    <th className="text-left px-4 py-2 font-medium text-gray-600">Jabatan</th>
                    <th className="text-left px-4 py-2 font-medium text-gray-600">Tgl Pengajuan</th>
                    <th className="text-left px-4 py-2 font-medium text-gray-600">Tgl Efektif</th>
                    <th className="text-left px-4 py-2 font-medium text-gray-600">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {db.pengajuanResign.map(r => {
                    const kar = db.karyawan.find(k => k.id === r.karyawanId)
                    const statusColor: Record<string, string> = {
                      DIAJUKAN: 'bg-gray-100 text-gray-600', DIPROSES: 'bg-amber-100 text-amber-700',
                      DISETUJUI: 'bg-green-100 text-green-700', DITOLAK: 'bg-red-100 text-red-700',
                    }
                    return (
                      <tr key={r.id} className="hover:bg-gray-50">
                        <td className="px-4 py-2 font-medium text-gray-900">{kar?.nama}</td>
                        <td className="px-4 py-2 text-gray-600">{kar?.jabatan}</td>
                        <td className="px-4 py-2 text-gray-600">{formatTanggal(r.tanggalPengajuan)}</td>
                        <td className="px-4 py-2 text-gray-600">{formatTanggal(r.tanggalEfektif)}</td>
                        <td className="px-4 py-2">
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor[r.status]}`}>
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>

          {karyawanResign.length > 0 && (
            <div className="bg-red-50 rounded-xl border border-red-100 p-4">
              <h3 className="text-sm font-semibold text-red-700 mb-2">Karyawan Status RESIGN</h3>
              <div className="space-y-1">
                {karyawanResign.map(k => (
                  <div key={k.id} className="text-sm text-red-600">
                    {k.nama} — {k.jabatan}, {k.departemen}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
