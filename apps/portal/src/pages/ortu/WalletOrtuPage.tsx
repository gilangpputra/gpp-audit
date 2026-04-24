import { useState, useMemo } from 'react'
import { db, formatRupiah, generateId, persistDb } from '@shared/index'
import { useAuthOrtu } from '../../store/authOrtuStore'
import { Wallet, TrendingUp, ArrowUpCircle, ArrowDownCircle } from 'lucide-react'

export function WalletOrtuPage() {
  const { session } = useAuthOrtu()
  const [activeSantriId, setActiveSantriId] = useState(session!.akun.santriIds[0] ?? '')
  const [activeTab, setActiveTab] = useState<'mutasi' | 'topup' | 'pengaturan'>('mutasi')
  const [filterBulan, setFilterBulan] = useState('2026-03')
  const [topupNominal, setTopupNominal] = useState('')
  const [topupMetode, setTopupMetode] = useState('VA_BCA')
  const [topupDone, setTopupDone] = useState(false)
  const [topupError, setTopupError] = useState('')
  const [refresh, setRefresh] = useState(0)

  const santriList = session!.akun.santriIds.map(id => db.masterSantri.find(s => s.id === id)).filter(Boolean)
  const santri = db.masterSantri.find(s => s.id === activeSantriId)
  const walletData = useMemo(() => db.wallet.find(w => w.santri_id === activeSantriId), [activeSantriId, refresh])
  const limitData = useMemo(() => db.limitWallet.find(l => l.santriId === activeSantriId), [activeSantriId])

  const mutasiList = useMemo(() => {
    if (!walletData) return []
    const mutasi = walletData.mutasi ?? []
    return mutasi
      .filter(m => !filterBulan || m.tanggal.startsWith(filterBulan))
      .sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime())
  }, [walletData, filterBulan, refresh])

  function doTopup() {
    setTopupError('')
    const walletData2 = db.wallet.find(w => w.santri_id === activeSantriId)
    if (walletData2?.status === 'SUSPENDED') {
      setTopupError('Wallet santri sedang dibekukan. Hubungi staf pesantren.')
      return
    }
    const nominal = parseInt(topupNominal)
    if (!nominal || nominal < 10000) { setTopupError('Minimal top up Rp 10.000'); return }
    const widx = db.wallet.findIndex(w => w.santri_id === activeSantriId)
    if (widx < 0) return
    const now = new Date().toISOString()
    db.wallet[widx].saldo += nominal
    db.wallet[widx].updated_at = now
    if (!db.wallet[widx].mutasi) db.wallet[widx].mutasi = []
    db.wallet[widx].mutasi!.push({
      id: generateId('mut'), walletId: db.wallet[widx].id,
      tanggal: now, nominal, tipe: 'masuk', label: `Top Up via ${topupMetode} (Simulasi)`,
    })
    db.transaksiWallet.push({
      id: generateId('tw'), wallet_id: db.wallet[widx].id,
      tipe: 'TOPUP', nominal, keterangan: `Top Up via ${topupMetode} (Portal Ortu)`,
      created_by: session!.akun.id, created_at: now,
    })
    const metodeMap: Record<string, string> = {
      VA_BCA: '1002', VA_MANDIRI: '1002', VA_BRI: '1002',
      QRIS: '1001', GOPAY: '1001', OVO: '1001', DANA: '1001',
    }
    db.jurnalAkuntansi.push({
      id: generateId('jrn'), tanggal: now.slice(0, 10),
      keterangan: `Top Up Wallet ${santri?.nama_lengkap ?? activeSantriId} via ${topupMetode}`,
      debit: metodeMap[topupMetode] ?? '1001', kredit: '2101',
      nominal, refId: db.wallet[widx].id, refType: 'topup_wallet',
    })
    persistDb()
    setTopupDone(true)
    setRefresh(r => r + 1)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Wallet Santri</h1>
        {santriList.length > 1 && (
          <select value={activeSantriId} onChange={e => setActiveSantriId(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
            {santriList.map(s => s && <option key={s.id} value={s.id}>{s.nama_lengkap}</option>)}
          </select>
        )}
      </div>

      {/* Saldo Card */}
      <div className="bg-primary-600 text-white rounded-xl p-6">
        <div className="flex items-center gap-2 mb-1">
          <Wallet className="w-5 h-5 text-primary-200" />
          <p className="text-primary-200 text-sm">{santri?.nama_lengkap}</p>
        </div>
        <p className="text-3xl font-bold">{formatRupiah(walletData?.saldo ?? 0)}</p>
        <p className="text-primary-200 text-sm mt-1">NIS: {santri?.nis ?? '-'}</p>
        <div className="mt-3 flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${walletData?.status === 'AKTIF' ? 'bg-green-400 text-white' : 'bg-red-400 text-white'}`}>
            {walletData?.status ?? 'TIDAK ADA'}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {(['mutasi', 'topup', 'pengaturan'] as const).map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors capitalize ${activeTab === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'}`}>
            {t === 'topup' ? 'Top Up' : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === 'mutasi' && (
        <div className="space-y-3">
          <div className="flex gap-3">
            <input type="month" value={filterBulan} onChange={e => setFilterBulan(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
          </div>
          <div className="space-y-2">
            {mutasiList.map(m => (
              <div key={m.id} className="bg-white rounded-lg border border-gray-200 p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {m.tipe === 'masuk'
                    ? <ArrowUpCircle className="w-8 h-8 text-green-500 shrink-0" />
                    : <ArrowDownCircle className="w-8 h-8 text-red-400 shrink-0" />}
                  <div>
                    <p className="text-sm font-medium text-gray-900">{m.label}</p>
                    <p className="text-xs text-gray-400">{m.tanggal.slice(0, 16).replace('T', ' ')}</p>
                  </div>
                </div>
                <p className={`font-semibold ${m.tipe === 'masuk' ? 'text-green-600' : 'text-red-500'}`}>
                  {m.tipe === 'masuk' ? '+' : '-'}{formatRupiah(m.nominal)}
                </p>
              </div>
            ))}
            {mutasiList.length === 0 && <p className="text-center text-gray-400 py-8">Tidak ada mutasi</p>}
          </div>
        </div>
      )}

      {activeTab === 'topup' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4 max-w-md">
          {topupDone ? (
            <div className="text-center space-y-3 py-4">
              <p className="text-4xl">✅</p>
              <p className="font-semibold text-gray-900">Top Up Berhasil (Simulasi)</p>
              <p className="text-sm text-gray-500">Saldo telah ditambahkan ke wallet santri</p>
              <button onClick={() => { setTopupDone(false); setTopupNominal('') }} className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm">Top Up Lagi</button>
            </div>
          ) : (
            <>
              <div>
                <label className="text-xs font-medium text-gray-700">Nominal (Rp)</label>
                <input type="number" value={topupNominal} onChange={e => setTopupNominal(e.target.value)}
                  placeholder="Minimal Rp 10.000"
                  className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none" />
                <div className="flex gap-2 mt-2">
                  {[50000, 100000, 200000, 500000].map(n => (
                    <button key={n} onClick={() => setTopupNominal(String(n))}
                      className={`px-3 py-1 rounded-lg text-xs border transition-colors ${topupNominal === String(n) ? 'border-primary-400 bg-primary-50 text-primary-700' : 'border-gray-200 hover:bg-gray-50'}`}>
                      {formatRupiah(n)}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Metode Pembayaran</label>
                <div className="mt-2 space-y-2">
                  {db.metodePembayaranPG.filter(m => m.isAktif).map(m => (
                    <label key={m.kode} className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer ${topupMetode === m.kode ? 'border-primary-400 bg-primary-50' : 'border-gray-200 hover:bg-gray-50'}`}>
                      <div className="flex items-center gap-2">
                        <input type="radio" checked={topupMetode === m.kode} onChange={() => setTopupMetode(m.kode)} />
                        <span className="text-sm">{m.nama}</span>
                      </div>
                      <span className="text-xs text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded">Demo</span>
                    </label>
                  ))}
                </div>
              </div>
              {topupError && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{topupError}</p>
              )}
              <button onClick={doTopup} disabled={!topupNominal}
                className="w-full py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-50 flex items-center justify-center gap-2">
                <TrendingUp className="w-4 h-4" /> Top Up (Simulasi)
              </button>
            </>
          )}
        </div>
      )}

      {activeTab === 'pengaturan' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4 max-w-md">
          <h3 className="font-semibold text-gray-900">Pengaturan Wallet</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Limit Harian</span>
              <span className="font-medium">{limitData?.limitHarian ? formatRupiah(limitData.limitHarian) : 'Tidak dibatasi'}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Limit per Transaksi</span>
              <span className="font-medium">{limitData?.limitPerTransaksi ? formatRupiah(limitData.limitPerTransaksi) : 'Tidak dibatasi'}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">Status Wallet</span>
              <span className={`font-medium ${walletData?.status === 'AKTIF' ? 'text-green-600' : 'text-red-600'}`}>{walletData?.status ?? '-'}</span>
            </div>
          </div>
          <p className="text-xs text-gray-400">Untuk mengubah limit atau memblokir wallet, hubungi staf pesantren.</p>
        </div>
      )}
    </div>
  )
}
