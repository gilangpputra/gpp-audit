import { useState, useMemo } from 'react'
import { Wallet, ArrowDown, ArrowUp } from 'lucide-react'
import { db, formatRupiah } from '@shared/index'
import { useAuthSantri } from '../../store/authSantriStore'

const TABS = ['Mutasi', 'Riwayat Belanja'] as const
type TabType = typeof TABS[number]

export function WalletSantriPage() {
  const { session } = useAuthSantri()
  const santri = session?.santri
  if (!santri) return null

  const [activeTab, setActiveTab] = useState<TabType>('Mutasi')
  const [filterBulan, setFilterBulan] = useState(new Date().getMonth() + 1)
  const tahun = new Date().getFullYear()

  const walletSantri = useMemo(() => db.wallet.find(w => w.santri_id === santri.id), [santri.id])

  // Mutasi
  const mutasi = useMemo(() => {
    if (!walletSantri?.mutasi) return []
    return walletSantri.mutasi
      .filter(m => {
        const tgl = new Date(m.tanggal)
        return tgl.getMonth() + 1 === filterBulan && tgl.getFullYear() === tahun
      })
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
  }, [walletSantri, filterBulan, tahun])

  // Riwayat belanja dari transaksiPOS (by santriId if available)
  const riwayatBelanja = useMemo(() => {
    return db.transaksiPOS.filter(t => (t as unknown as { santriId?: string }).santriId === santri.id)
  }, [santri.id])

  const bulanOptions = Array.from({ length: 12 }, (_, i) => i + 1)

  return (
    <div className="space-y-5">
      {/* Header saldo */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl p-5 text-white">
        <div className="flex items-center gap-2 mb-1">
          <Wallet className="w-5 h-5 text-emerald-200" />
          <p className="text-emerald-200 text-sm">Saldo Wallet</p>
        </div>
        <p className="text-3xl font-bold">{walletSantri ? formatRupiah(walletSantri.saldo) : 'Rp 0'}</p>
        <p className="text-sm mt-1 text-emerald-100">{santri.nama_lengkap}</p>
        {walletSantri && walletSantri.status !== 'AKTIF' && (
          <div className="mt-2 bg-red-500/30 border border-red-400/50 rounded-lg px-3 py-1.5 text-sm font-medium">
            Wallet diblokir — hubungi pengurus
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Mutasi' && (
        <>
          {/* Filter */}
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide shrink-0">Bulan</label>
            <select
              value={filterBulan}
              onChange={e => setFilterBulan(Number(e.target.value))}
              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {bulanOptions.map(b => (
                <option key={b} value={b}>
                  {new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(new Date(tahun, b - 1, 1))} {tahun}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            {mutasi.length === 0 ? (
              <div className="py-10 text-center text-gray-400 text-sm">Tidak ada mutasi bulan ini.</div>
            ) : (
              <div className="divide-y divide-gray-50">
                {mutasi.map(m => (
                  <div key={m.id} className="px-4 py-3 flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      m.tipe === 'masuk' ? 'bg-emerald-100' : 'bg-red-100'
                    }`}>
                      {m.tipe === 'masuk'
                        ? <ArrowDown className="w-4 h-4 text-emerald-600" />
                        : <ArrowUp className="w-4 h-4 text-red-600" />
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{m.label}</p>
                      <p className="text-xs text-gray-400">
                        {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(m.tanggal))}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`text-sm font-bold ${m.tipe === 'masuk' ? 'text-emerald-600' : 'text-red-600'}`}>
                        {m.tipe === 'masuk' ? '+' : '-'}{formatRupiah(m.nominal)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === 'Riwayat Belanja' && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          {riwayatBelanja.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-gray-400 text-sm">Belum ada riwayat belanja.</p>
              <p className="text-xs text-gray-300 mt-1">Data riwayat belanja akan muncul setelah transaksi POS menggunakan wallet.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {riwayatBelanja.map(t => (
                <div key={t.id} className="px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{t.outlet_id}</p>
                    <p className="text-xs text-gray-400">{new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(t.created_at))}</p>
                  </div>
                  <p className="text-sm font-bold text-red-600">-{formatRupiah(t.total)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
