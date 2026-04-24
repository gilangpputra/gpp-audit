import { useNavigate } from 'react-router-dom'
import { db, formatRupiah } from '@shared/index'
import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, Legend, ResponsiveContainer } from 'recharts'
import { TrendingUp, TrendingDown, Wallet, AlertCircle, DollarSign } from 'lucide-react'

const BULAN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']
const PIE_COLORS = ['#2563EB','#7C3AED','#F59E0B','#10B981','#EF4444','#6B7280','#0EA5E9']

const STATUS_BADGE: Record<string, string> = {
  PAID:    'bg-green-100 text-green-700',
  PARTIAL: 'bg-yellow-100 text-yellow-700',
  UNPAID:  'bg-red-100 text-red-700',
  OVERDUE: 'bg-red-200 text-red-800',
  WAIVED:  'bg-gray-100 text-gray-600',
}

function KpiCard({ label, value, sub, icon: Icon, color }: { label: string; value: string; sub?: string; icon: React.ElementType; color: string }) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-4 flex items-center gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-lg font-bold text-gray-900 leading-tight">{value}</p>
        {sub && <p className="text-xs text-gray-400">{sub}</p>}
      </div>
    </div>
  )
}

export function DashboardTab() {
  const navigate = useNavigate()
  const now = new Date()
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2,'0')}`

  const totalPemasukan = db.pembayaran.reduce((s, p) => s + p.nominal, 0)
  const totalPengeluaran = db.pengeluaran.reduce((s, p) => s + p.nominal, 0)
  const totalKas = totalPemasukan - totalPengeluaran
  const piutang = db.tagihan
    .filter(t => t.status === 'UNPAID' || t.status === 'PARTIAL')
    .reduce((s, t) => s + (t.nominal - t.nominal_dibayar), 0)

  const pemasukanBulanIni = db.pembayaran
    .filter(p => p.created_at.startsWith(thisMonth))
    .reduce((s, p) => s + p.nominal, 0)
  const pengeluaranBulanIni = db.pengeluaran
    .filter(p => p.tanggal.startsWith(thisMonth))
    .reduce((s, p) => s + p.nominal, 0)
  const labaBulanIni = pemasukanBulanIni - pengeluaranBulanIni

  // Bar chart: kas 6 bulan terakhir
  const barData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now)
    d.setMonth(d.getMonth() - (5 - i))
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,'0')}`
    const masuk = db.pembayaran.filter(p => p.created_at.startsWith(key)).reduce((s, p) => s + p.nominal, 0)
    const keluar = db.pengeluaran.filter(p => p.tanggal.startsWith(key)).reduce((s, p) => s + p.nominal, 0)
    return { bulan: BULAN[d.getMonth()], masuk, keluar }
  })

  // Pie chart: pengeluaran bulan ini per kategori
  const pieData = db.kategoriPengeluaran.map(k => ({
    name: k.nama,
    value: db.pengeluaran.filter(p => p.kategoriId === k.id && p.tanggal.startsWith(thisMonth)).reduce((s, p) => s + p.nominal, 0),
  })).filter(d => d.value > 0)

  // 5 tagihan jatuh tempo terdekat
  const jatuhTempo = db.tagihan
    .filter(t => t.status === 'UNPAID' || t.status === 'PARTIAL')
    .sort((a, b) => a.jatuh_tempo.localeCompare(b.jatuh_tempo))
    .slice(0, 5)
    .map(t => {
      const santri = db.masterSantri.find(s => s.id === t.santri_id)
      return { ...t, santri }
    })

  return (
    <div className="space-y-6">
      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
        <KpiCard label="Total Kas"              value={formatRupiah(totalKas)}             icon={DollarSign}   color="bg-blue-50 text-blue-600" />
        <KpiCard label="Piutang Outstanding"   value={formatRupiah(piutang)}              icon={AlertCircle}  color="bg-red-50 text-red-600" />
        <KpiCard label="Pemasukan Bulan Ini"   value={formatRupiah(pemasukanBulanIni)}    icon={TrendingUp}   color="bg-green-50 text-green-600" />
        <KpiCard label="Pengeluaran Bulan Ini" value={formatRupiah(pengeluaranBulanIni)}  icon={TrendingDown} color="bg-orange-50 text-orange-600" />
        <KpiCard label="Laba Bersih Bln Ini"   value={formatRupiah(labaBulanIni)}         icon={Wallet}       color="bg-purple-50 text-purple-600" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-gray-50 rounded-2xl p-4">
          <p className="text-sm font-semibold text-gray-700 mb-3">Arus Kas 6 Bulan Terakhir</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} barCategoryGap="30%">
              <XAxis dataKey="bulan" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={v => `${v / 1000000}jt`} tick={{ fontSize: 11 }} width={40} />
              <Tooltip formatter={(v) => formatRupiah(Number(v ?? 0))} />
              <Legend />
              <Bar dataKey="masuk"  name="Pemasukan"  fill="#2563EB" radius={[4,4,0,0]} />
              <Bar dataKey="keluar" name="Pengeluaran" fill="#EF4444" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-gray-50 rounded-2xl p-4">
          <p className="text-sm font-semibold text-gray-700 mb-3">Pengeluaran Bulan Ini</p>
          {pieData.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-gray-400 text-sm">Belum ada pengeluaran bulan ini</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} dataKey="value" cx="50%" cy="50%" outerRadius={70} label={false}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => formatRupiah(Number(v ?? 0))} />
                <Legend iconSize={10} formatter={(v) => <span style={{ fontSize: 11 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Tagihan jatuh tempo */}
      <div>
        <p className="text-sm font-semibold text-gray-700 mb-2">Tagihan Jatuh Tempo Terdekat</p>
        {jatuhTempo.length === 0 ? (
          <div className="text-sm text-gray-400 py-6 text-center bg-gray-50 rounded-xl">Tidak ada tagihan outstanding</div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-100">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500">
                <tr>
                  <th className="px-4 py-2 text-left">Santri</th>
                  <th className="px-4 py-2 text-left">Tagihan</th>
                  <th className="px-4 py-2 text-right">Sisa</th>
                  <th className="px-4 py-2 text-left">Jatuh Tempo</th>
                  <th className="px-4 py-2 text-left">Status</th>
                  <th className="px-4 py-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {jatuhTempo.map(t => (
                  <tr key={t.id} className="bg-white hover:bg-gray-50">
                    <td className="px-4 py-2 font-medium text-gray-900">{t.santri?.nama_lengkap ?? '-'}</td>
                    <td className="px-4 py-2 text-gray-600">{t.nama_tagihan}</td>
                    <td className="px-4 py-2 text-right font-semibold text-red-600">{formatRupiah(t.nominal - t.nominal_dibayar)}</td>
                    <td className="px-4 py-2 text-gray-600">{t.jatuh_tempo}</td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[t.status] ?? 'bg-gray-100 text-gray-600'}`}>{t.status}</span>
                    </td>
                    <td className="px-4 py-2">
                      <button onClick={() => navigate('/finance?section=tagihan&sub=daftar')} className="text-xs text-primary-600 hover:underline">Bayar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Ringkasan Modul Lanjutan */}
      <div>
        <p className="text-sm font-semibold text-gray-700 mb-3">Ringkasan Modul Lanjutan</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-orange-50 border border-orange-100 rounded-xl p-4">
            <p className="text-xs text-orange-600">Piutang Non-Santri</p>
            <p className="text-lg font-bold text-orange-700 mt-1">
              {formatRupiah(db.piutangNonSantri?.filter(p => p.status === 'BELUM_LUNAS' || p.status === 'MENUNGGU_HAPUS').reduce((s, p) => s + p.sisa, 0) ?? 0)}
            </p>
            <button onClick={() => navigate('/finance?section=piutang')} className="text-xs text-orange-600 hover:underline mt-1">Lihat →</button>
          </div>
          <div className="bg-red-50 border border-red-100 rounded-xl p-4">
            <p className="text-xs text-red-600">Total Denda Aktif</p>
            <p className="text-lg font-bold text-red-700 mt-1">
              {formatRupiah(db.dendaTagihan?.filter(d => !d.isBatalkan).reduce((s, d) => s + d.jumlahDenda, 0) ?? 0)}
            </p>
            <button onClick={() => navigate('/finance?section=denda')} className="text-xs text-red-600 hover:underline mt-1">Lihat →</button>
          </div>
          <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
            <p className="text-xs text-purple-600">Beasiswa Pending</p>
            <p className="text-lg font-bold text-purple-700 mt-1">
              {db.pengajuanBeasiswaFinance?.filter(p => p.status === 'MENUNGGU_REVIEW').length ?? 0}
            </p>
            <button onClick={() => navigate('/finance?section=beasiswa&sub=pengajuan')} className="text-xs text-purple-600 hover:underline mt-1">Review →</button>
          </div>
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
            <p className="text-xs text-blue-600">Jadwal Laporan Aktif</p>
            <p className="text-lg font-bold text-blue-700 mt-1">
              {db.jadwalLaporan?.filter(j => j.isAktif).length ?? 0}
            </p>
            <button onClick={() => navigate('/finance?section=jadwal-laporan')} className="text-xs text-blue-600 hover:underline mt-1">Kelola →</button>
          </div>
        </div>
      </div>

      {/* Top Denda */}
      {(() => {
        const dendaAktif = db.dendaTagihan?.filter(d => !d.isBatalkan) ?? []
        const grouped: Record<string, { namaSantri: string; total: number }> = {}
        dendaAktif.forEach(d => {
          if (!grouped[d.santriId]) grouped[d.santriId] = { namaSantri: d.namaSantri, total: 0 }
          grouped[d.santriId].total += d.jumlahDenda
        })
        const topDenda = Object.entries(grouped).sort((a, b) => b[1].total - a[1].total).slice(0, 3)
        if (topDenda.length === 0) return null
        return (
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">Top Santri Denda Terbesar</p>
            <div className="space-y-2">
              {topDenda.map(([, d], i) => (
                <div key={i} className="flex items-center justify-between bg-red-50 rounded-lg px-4 py-2.5">
                  <span className="text-sm font-medium text-gray-800">{d.namaSantri}</span>
                  <span className="text-sm font-bold text-red-600">{formatRupiah(d.total)}</span>
                </div>
              ))}
            </div>
          </div>
        )
      })()}

      {/* Beasiswa Pending */}
      {(() => {
        const pending = db.pengajuanBeasiswaFinance?.filter(p => p.status === 'MENUNGGU_REVIEW') ?? []
        if (pending.length === 0) return null
        return (
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">Pengajuan Beasiswa Pending</p>
            <div className="space-y-2">
              {pending.map(p => {
                const prog = db.programBeasiswa?.find(pr => pr.id === p.programId)
                return (
                  <div key={p.id} className="flex items-center justify-between bg-purple-50 rounded-lg px-4 py-2.5">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{p.namaSantri}</p>
                      <p className="text-xs text-gray-500">{prog?.nama ?? p.programId}</p>
                    </div>
                    <button onClick={() => navigate('/finance?section=beasiswa&sub=pengajuan')} className="text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded-lg hover:bg-purple-200">Review →</button>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })()}
    </div>
  )
}
