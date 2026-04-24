import { Link } from 'react-router-dom'
import { db, formatRupiah } from '@shared/index'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  PieChart, Pie, Cell, Legend, ResponsiveContainer,
} from 'recharts'
import { ShoppingCart, AlertTriangle, TrendingUp, DollarSign, PackageX, Boxes } from 'lucide-react'

const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
const PIE_COLORS = ['#2563EB', '#7C3AED', '#F59E0B', '#10B981', '#EF4444']

function KpiCard({
  label, value, sub, icon: Icon, color,
}: {
  label: string; value: string; sub?: string; icon: React.ElementType; color: string
}) {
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

export function DashboardCommerceTab() {
  const today = new Date().toISOString().slice(0, 10)

  const trxHariIni = db.transaksiPOS.filter(t =>
    t.created_at.startsWith(today) && (t as { status?: string }).status !== 'DIBATALKAN'
  )
  const omzetHariIni = trxHariIni.reduce((s, t) => s + t.total, 0)
  const jumlahTrx = trxHariIni.length

  // Hutang komisi belum dibayar
  const hutangKomisi = db.transaksiKonsinyasi
    .filter(k => !k.statusBayar)
    .reduce((s, k) => s + k.komisi, 0)

  // Produk hampir habis
  const hampirHabis = db.produk.filter(p => p.aktif && p.stok <= (p.stok_minimum ?? 10))

  // G34 — Bahan baku di bawah stok minimum
  const bahanBakuKritis = db.bahanBaku.filter(b => b.status === 'AKTIF' && b.stok <= b.stokMinimum)

  // Bar chart: omzet 7 hari per outlet
  const now = new Date()
  const barData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() - (6 - i))
    const key = d.toISOString().slice(0, 10)
    const kantin = db.transaksiPOS
      .filter(t => t.created_at.startsWith(key) && t.outlet_id === 'outlet-001' && (t as { status?: string }).status !== 'DIBATALKAN')
      .reduce((s, t) => s + t.total, 0)
    const koperasi = db.transaksiPOS
      .filter(t => t.created_at.startsWith(key) && t.outlet_id === 'outlet-002' && (t as { status?: string }).status !== 'DIBATALKAN')
      .reduce((s, t) => s + t.total, 0)
    return { hari: HARI[d.getDay()], kantin, koperasi }
  })

  // Pie chart: komposisi per kategori
  const KATEGORIS = ['MAKANAN', 'MINUMAN', 'KEBERSIHAN', 'ALAT_TULIS', 'LAINNYA']
  const pieData = KATEGORIS.map(kat => {
    const produkIds = db.produk.filter(p => p.kategori === kat).map(p => p.id)
    const nilai = db.transaksiPOS
      .filter(t => (t as { status?: string }).status !== 'DIBATALKAN')
      .flatMap(t => t.items)
      .filter(item => produkIds.includes(item.produk_id))
      .reduce((s, item) => s + item.harga * item.qty, 0)
    return { name: kat.replace('_', ' '), value: nilai }
  }).filter(d => d.value > 0)

  return (
    <div className="space-y-6">
      {/* KPI */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KpiCard
          label="Omzet Hari Ini" value={formatRupiah(omzetHariIni)}
          icon={TrendingUp} color="bg-blue-50 text-blue-600"
        />
        <KpiCard
          label="Transaksi Hari Ini" value={`${jumlahTrx} trx`}
          icon={ShoppingCart} color="bg-green-50 text-green-600"
        />
        <KpiCard
          label="Produk Hampir Habis" value={`${hampirHabis.length} produk`}
          sub="di bawah stok minimum"
          icon={AlertTriangle} color="bg-amber-50 text-amber-600"
        />
        <KpiCard
          label="Hutang Komisi" value={formatRupiah(hutangKomisi)}
          sub="belum dibayar ke mitra"
          icon={DollarSign} color="bg-purple-50 text-purple-600"
        />
      </div>

      {/* G34 — Alert banner stok kritis */}
      {(hampirHabis.length > 0 || bahanBakuKritis.length > 0) && (
        <div className="flex flex-wrap gap-3">
          {hampirHabis.length > 0 && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 text-sm">
              <PackageX className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="text-amber-800 font-medium">
                {hampirHabis.filter(p => p.stok === 0).length > 0
                  ? `${hampirHabis.filter(p => p.stok === 0).length} produk stok 0 · `
                  : ''}
                {hampirHabis.length} produk di bawah stok minimum
              </span>
              <Link to="/commerce?section=inventori" className="text-xs text-amber-700 underline ml-1">Lihat Inventori →</Link>
            </div>
          )}
          {bahanBakuKritis.length > 0 && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 text-sm">
              <Boxes className="w-4 h-4 text-red-600 shrink-0" />
              <span className="text-red-800 font-medium">
                {bahanBakuKritis.length} bahan baku di bawah stok minimum
              </span>
              <Link to="/commerce?section=inventori&sub=bahan-baku" className="text-xs text-red-700 underline ml-1">Lihat Bahan Baku →</Link>
            </div>
          )}
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-gray-50 rounded-2xl p-4">
          <p className="text-sm font-semibold text-gray-700 mb-3">Omzet 7 Hari Terakhir per Outlet</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} barCategoryGap="30%">
              <XAxis dataKey="hari" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={v => `${v / 1000}rb`} tick={{ fontSize: 11 }} width={42} />
              <Tooltip formatter={(v) => formatRupiah(Number(v ?? 0))} />
              <Legend />
              <Bar dataKey="kantin"   name="Kantin Santri"     fill="#2563EB" radius={[4, 4, 0, 0]} />
              <Bar dataKey="koperasi" name="Koperasi Al-Madinah" fill="#7C3AED" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-gray-50 rounded-2xl p-4">
          <p className="text-sm font-semibold text-gray-700 mb-3">Komposisi Penjualan per Kategori</p>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="45%" outerRadius={70} dataKey="value" label={false}>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Legend
                  formatter={(v) => <span className="text-xs text-gray-600">{v}</span>}
                />
                <Tooltip formatter={(v) => formatRupiah(Number(v ?? 0))} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-40 text-sm text-gray-400">Belum ada data</div>
          )}
        </div>
      </div>

      {/* Tabel produk hampir habis */}
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-gray-100 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          <p className="font-semibold text-sm text-gray-900">Produk Hampir Habis / Kritis</p>
        </div>
        {hampirHabis.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">Semua stok aman.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-2.5">Produk</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-2.5 hidden md:table-cell">Outlet</th>
                  <th className="text-center text-xs text-gray-500 font-medium px-4 py-2.5">Stok</th>
                  <th className="text-center text-xs text-gray-500 font-medium px-4 py-2.5">Min</th>
                  <th className="text-center text-xs text-gray-500 font-medium px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {hampirHabis.map(p => {
                  const outletData = db.outlet.find(o => o.id === p.outlet_id)
                  const isCritical = p.stok === 0 || p.stok <= Math.floor((p.stok_minimum ?? 10) / 3)
                  return (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2.5 font-medium text-gray-900">{p.nama}</td>
                      <td className="px-4 py-2.5 text-gray-500 text-xs hidden md:table-cell">{outletData?.nama ?? '-'}</td>
                      <td className="px-4 py-2.5 text-center">
                        <span className={`font-bold ${p.stok === 0 ? 'text-red-600' : 'text-amber-600'}`}>{p.stok}</span>
                      </td>
                      <td className="px-4 py-2.5 text-center text-gray-500">{p.stok_minimum ?? 10}</td>
                      <td className="px-4 py-2.5 text-center">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          isCritical ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {isCritical ? 'KRITIS' : 'MENIPIS'}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* G34 — Tabel bahan baku kritis */}
      {bahanBakuKritis.length > 0 && (
        <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-gray-100 flex items-center gap-2">
            <Boxes className="w-4 h-4 text-red-500" />
            <p className="font-semibold text-sm text-gray-900">Bahan Baku di Bawah Stok Minimum</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left text-xs text-gray-500 font-medium px-4 py-2.5">Bahan Baku</th>
                  <th className="text-center text-xs text-gray-500 font-medium px-4 py-2.5">Stok</th>
                  <th className="text-center text-xs text-gray-500 font-medium px-4 py-2.5">Min</th>
                  <th className="text-center text-xs text-gray-500 font-medium px-4 py-2.5">Reorder Point</th>
                  <th className="text-center text-xs text-gray-500 font-medium px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {bahanBakuKritis.map(b => (
                  <tr key={b.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5 font-medium text-gray-900">
                      {b.nama}
                      <span className="text-xs text-gray-400 ml-1">({b.satuan})</span>
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <span className={`font-bold ${b.stok === 0 ? 'text-red-600' : 'text-amber-600'}`}>{b.stok}</span>
                    </td>
                    <td className="px-4 py-2.5 text-center text-gray-500">{b.stokMinimum}</td>
                    <td className="px-4 py-2.5 text-center text-gray-400 text-xs">
                      {b.reorderPoint ? b.reorderPoint : '—'}
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        b.stok === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {b.stok === 0 ? 'HABIS' : 'KRITIS'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
