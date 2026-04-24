import { Smartphone, X } from 'lucide-react'
import { db, formatRupiah } from '@shared/index'

interface Props {
  total: number
  walletSearch: string
  selectedSantriId: string | null
  onSearchChange: (v: string) => void
  onSelect: (id: string) => void
  onClear: () => void
}

export function PosWalletSearch({
  total, walletSearch, selectedSantriId, onSearchChange, onSelect, onClear,
}: Props) {
  const selectedSantri = selectedSantriId ? db.masterSantri.find(s => s.id === selectedSantriId) : null
  const walletSelected  = selectedSantriId ? db.wallet.find(w => w.santri_id === selectedSantriId) : null
  const limitData = selectedSantriId ? db.limitWallet.find(l => l.santriId === selectedSantriId) : null
  const today = new Date().toISOString().slice(0, 10)
  const totalHariIni = walletSelected
    ? (walletSelected.mutasi ?? []).filter(m => m.tipe === 'keluar' && m.tanggal.startsWith(today)).reduce((s, m) => s + m.nominal, 0)
    : 0
  const limitPerTrxOk = !limitData?.limitPerTransaksi || total <= limitData.limitPerTransaksi
  const limitHarianOk = !limitData?.limitHarian || (totalHariIni + total) <= limitData.limitHarian

  const santriList = db.masterSantri.filter(s => s.status === 'AKTIF').filter(s => {
    if (!walletSearch) return true
    const q = walletSearch.toLowerCase()
    return s.nama_lengkap.toLowerCase().includes(q) || s.nis.includes(q)
  })

  function handleNFC() {
    const found = db.masterSantri.find(s =>
      s.nis === walletSearch || s.nama_lengkap.toLowerCase().includes(walletSearch.toLowerCase())
    )
    if (found) { onSelect(found.id); onSearchChange('') }
  }

  const saldoCukup = !!(walletSelected && walletSelected.saldo >= total && walletSelected.status === 'AKTIF' && limitPerTrxOk && limitHarianOk)

  return (
    <div className="space-y-1.5">
      <input
        value={walletSearch}
        onChange={e => onSearchChange(e.target.value)}
        placeholder="Cari santri (nama / NIS)..."
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary-400"
      />
      <button
        onClick={handleNFC}
        className="w-full flex items-center justify-center gap-1 text-xs bg-blue-50 text-blue-700 border border-blue-200 rounded-lg px-2 py-1.5 hover:bg-blue-100"
      >
        <Smartphone className="w-3.5 h-3.5" />
        Simulasi NFC Tap
        <span className="ml-1 bg-blue-200 text-blue-800 px-1 py-0.5 rounded text-[9px] font-bold">Simulasi</span>
      </button>

      {walletSearch && !selectedSantriId && (
        <div className="border border-gray-200 rounded-lg max-h-24 overflow-y-auto">
          {santriList.slice(0, 5).map(s => {
            const w = db.wallet.find(w => w.santri_id === s.id)
            return (
              <button key={s.id}
                onClick={() => { onSelect(s.id); onSearchChange('') }}
                className="w-full flex justify-between items-center px-3 py-2 hover:bg-gray-50 text-xs text-left border-b border-gray-50 last:border-0"
              >
                <span>{s.nama_lengkap}</span>
                <span className="text-primary-600 font-semibold">{w ? formatRupiah(w.saldo) : '—'}</span>
              </button>
            )
          })}
          {santriList.length === 0 && (
            <p className="text-xs text-gray-400 text-center py-3">Santri tidak ditemukan</p>
          )}
        </div>
      )}

      {selectedSantri && (
        <div className={`flex justify-between items-center px-3 py-2 rounded-lg text-xs font-medium border ${
          saldoCukup ? 'border-green-200 bg-green-50 text-green-700' : 'border-red-200 bg-red-50 text-red-600'
        }`}>
          <span className="truncate">{selectedSantri.nama_lengkap}</span>
          <div className="text-right ml-2 shrink-0 flex items-center gap-1.5">
            <div>
              <p>{walletSelected ? formatRupiah(walletSelected.saldo) : 'Wallet tidak ada'}</p>
              {walletSelected?.status === 'SUSPENDED' && (
                <p className="text-[10px] text-red-500">Wallet dibekukan</p>
              )}
              {walletSelected && walletSelected.saldo < total && walletSelected.status === 'AKTIF' && (
                <p className="text-[10px] text-red-500">Saldo kurang</p>
              )}
              {walletSelected && walletSelected.status === 'AKTIF' && walletSelected.saldo >= total && !limitPerTrxOk && (
                <p className="text-[10px] text-red-500">Melebihi limit per transaksi ({formatRupiah(limitData!.limitPerTransaksi!)})</p>
              )}
              {walletSelected && walletSelected.status === 'AKTIF' && walletSelected.saldo >= total && limitPerTrxOk && !limitHarianOk && (
                <p className="text-[10px] text-red-500">Melebihi limit harian (terpakai {formatRupiah(totalHariIni)})</p>
              )}
            </div>
            <button onClick={onClear} className="text-gray-400 hover:text-red-500">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
