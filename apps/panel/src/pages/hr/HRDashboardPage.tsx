import { useMemo } from 'react'
import { db } from '@shared/index'
import { formatRupiah } from '@shared/index'
import { Users, UserCheck, FileText, BookOpen, LogOut } from 'lucide-react'

export function HRDashboardPage() {
  const karyawan = db.karyawan
  const dokumen = db.dokumenKaryawan
  const pelatihan = db.pelatihanKaryawan

  const stats = useMemo(() => {
    const aktif = karyawan.filter(k => k.statusKaryawan === 'AKTIF').length
    const bulanIni = new Date().toISOString().slice(0, 7)
    const baru = karyawan.filter(k => k.tanggalMasuk.startsWith(bulanIni.slice(0, 4))).length
    const dokPending = dokumen.filter(d => d.status === 'MENUNGGU').length
    const pltBulanIni = pelatihan.filter(p => p.tanggal.startsWith(bulanIni)).length
    const resignPending = db.pengajuanResign.filter(r => r.status === 'DIAJUKAN' || r.status === 'DIPROSES').length
    return { aktif, baru, dokPending, pltBulanIni, resignPending }
  }, [karyawan, dokumen, pelatihan])

  const perDepartemen = useMemo(() => {
    const map: Record<string, number> = {}
    karyawan.filter(k => k.statusKaryawan === 'AKTIF').forEach(k => {
      map[k.departemen] = (map[k.departemen] || 0) + 1
    })
    return Object.entries(map).sort((a, b) => b[1] - a[1])
  }, [karyawan])

  const perKontrak = useMemo(() => {
    const map: Record<string, number> = {}
    karyawan.filter(k => k.statusKaryawan === 'AKTIF').forEach(k => {
      map[k.statusKontrak] = (map[k.statusKontrak] || 0) + 1
    })
    return map
  }, [karyawan])

  const kontrakColor: Record<string, string> = {
    TETAP: 'bg-blue-100 text-blue-700',
    KONTRAK: 'bg-purple-100 text-purple-700',
    HONORER: 'bg-orange-100 text-orange-700',
    MAGANG: 'bg-teal-100 text-teal-700',
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Dashboard HR/SDM</h1>
        <p className="text-sm text-gray-500 mt-0.5">Ringkasan data sumber daya manusia</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-5 gap-4">
        {[
          { label: 'Karyawan Aktif', value: stats.aktif, icon: Users, color: 'text-primary-600', bg: 'bg-primary-50' },
          { label: 'Bergabung Tahun Ini', value: stats.baru, icon: UserCheck, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Dokumen Pending', value: stats.dokPending, icon: FileText, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Pelatihan Bulan Ini', value: stats.pltBulanIni, icon: BookOpen, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Resign Pending', value: stats.resignPending, icon: LogOut, color: 'text-red-600', bg: 'bg-red-50' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-500">{s.label}</p>
              <div className={`w-8 h-8 ${s.bg} rounded-lg flex items-center justify-center`}>
                <s.icon className={`w-4 h-4 ${s.color}`} />
              </div>
            </div>
            <p className={`text-2xl font-bold mt-2 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Distribusi per Departemen */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Distribusi per Departemen</h2>
          <div className="space-y-3">
            {perDepartemen.map(([dept, count]) => (
              <div key={dept} className="flex items-center gap-3">
                <span className="text-sm text-gray-700 flex-1 truncate">{dept}</span>
                <div className="w-24 bg-gray-200 rounded-full h-1.5">
                  <div
                    className="h-1.5 rounded-full bg-primary-500"
                    style={{ width: `${(count / stats.aktif) * 100}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-900 w-6 text-right">{count}</span>
              </div>
            ))}
            {perDepartemen.length === 0 && (
              <p className="text-gray-400 text-sm text-center py-4">Belum ada data</p>
            )}
          </div>
        </div>

        {/* Status Kontrak */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Status Kontrak</h2>
          <div className="space-y-2">
            {Object.entries(perKontrak).map(([kontrak, count]) => (
              <div key={kontrak} className="flex items-center justify-between">
                <span className={`px-2 py-1 rounded text-xs font-medium ${kontrakColor[kontrak] ?? 'bg-gray-100 text-gray-500'}`}>
                  {kontrak}
                </span>
                <span className="text-sm font-semibold text-gray-800">{count} orang</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabel Karyawan Terbaru */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
          <h2 className="text-sm font-semibold text-gray-700">Data Karyawan</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Nama</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Jabatan</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Departemen</th>
              <th className="text-center px-4 py-3 font-medium text-gray-600">Kontrak</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Gaji Pokok</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {karyawan.filter(k => k.statusKaryawan === 'AKTIF').map(k => (
              <tr key={k.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900">{k.nama}</p>
                  <p className="text-xs text-gray-400">{k.nip}</p>
                </td>
                <td className="px-4 py-3 text-gray-700">{k.jabatan}</td>
                <td className="px-4 py-3 text-gray-600">{k.departemen}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${kontrakColor[k.statusKontrak] ?? ''}`}>
                    {k.statusKontrak}
                  </span>
                </td>
                <td className="px-4 py-3 text-right text-gray-700">{formatRupiah(k.gajiPokok)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {karyawan.filter(k => k.statusKaryawan === 'AKTIF').length === 0 && (
          <div className="text-center py-8 text-gray-400 text-sm">Belum ada data karyawan</div>
        )}
      </div>
    </div>
  )
}
