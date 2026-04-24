import { useState } from 'react'
import { ArrowUpCircle, ArrowDownCircle, X } from 'lucide-react'
import { db, formatRupiah, generateId, persistDb } from '@shared/index'
import type { MasterSantri } from '@shared/types'

const PRESETS = [50000, 100000, 200000, 500000]

function TopUpModal({ santri, onClose, onSuccess }: { santri: MasterSantri; onClose: () => void; onSuccess: () => void }) {
  const walletSantri = db.wallet.find(w => w.santri_id === santri.id)
  const [nominal, setNominal] = useState(100000)
  const [metode, setMetode] = useState<'Tunai' | 'Transfer'>('Tunai')
  const [keterangan, setKeterangan] = useState('')

  function handleSimpan() {
    if (!walletSantri) return
    const wIdx = db.wallet.findIndex(w => w.id === walletSantri.id)
    if (wIdx === -1) return

    const prevSaldo      = db.wallet[wIdx].saldo
    const prevUpdated    = db.wallet[wIdx].updated_at
    // Deep clone — shallow spread would share the array reference
    const prevMutasi     = [...(db.wallet[wIdx].mutasi ?? [])]
    const prevJurnalLen  = db.jurnalAkuntansi.length

    try {
      db.wallet[wIdx].saldo += nominal
      db.wallet[wIdx].updated_at = new Date().toISOString()
      if (!db.wallet[wIdx].mutasi) db.wallet[wIdx].mutasi = []
      const mutId = generateId('mut')
      db.wallet[wIdx].mutasi!.push({
        id: mutId,
        walletId: walletSantri.id,
        tanggal: new Date().toISOString(),
        nominal,
        tipe: 'masuk',
        label: keterangan || 'Top-up via teller',
      })
      db.jurnalAkuntansi.push({
        id: generateId('jurnal'),
        tanggal: new Date().toISOString().slice(0, 10),
        keterangan: `Top-up wallet ${santri.nama_lengkap}`,
        debit: metode === 'Transfer' ? '1002' : '1001',
        kredit: '2101',
        nominal,
        refId: mutId,
        refType: 'topup_wallet',
      })
      persistDb()
      onSuccess()
    } catch (_err) {
      db.wallet[wIdx].saldo      = prevSaldo
      db.wallet[wIdx].updated_at = prevUpdated
      db.wallet[wIdx].mutasi     = prevMutasi
      db.jurnalAkuntansi.length  = prevJurnalLen
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Top-up Wallet</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>
        <div className="px-5 py-4 space-y-4">
          <div className="text-sm">
            <p className="font-medium text-gray-900">{santri.nama_lengkap}</p>
            <p className="text-gray-500">Saldo sekarang: <span className="font-semibold text-blue-600">{formatRupiah(walletSantri?.saldo ?? 0)}</span></p>
          </div>

          <div>
            <p className="text-xs font-medium text-gray-700 mb-2">Pilih nominal cepat</p>
            <div className="grid grid-cols-4 gap-2">
              {PRESETS.map(p => (
                <button key={p} onClick={() => setNominal(p)}
                  className={`py-1.5 rounded-xl text-xs font-medium border transition-colors ${nominal === p ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-200 text-gray-700 hover:bg-gray-50'}`}>
                  {p >= 1000000 ? `${p/1000000}jt` : `${p/1000}rb`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">Nominal (Rp)</label>
            <input type="number" value={nominal} min={1} onChange={e => setNominal(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">Metode</label>
            <select value={metode} onChange={e => setMetode(e.target.value as typeof metode)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm">
              <option value="Tunai">Tunai</option>
              <option value="Transfer">Transfer</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1">Keterangan (opsional)</label>
            <input type="text" value={keterangan} onChange={e => setKeterangan(e.target.value)}
              placeholder="Mis: Top-up dari ortu via transfer"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
          </div>
        </div>
        <div className="flex gap-2 px-5 py-4 border-t border-gray-100">
          <button onClick={onClose} className="flex-1 py-2 rounded-xl border border-gray-200 text-sm text-gray-600">Batal</button>
          <button onClick={handleSimpan} className="flex-1 py-2 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700">Top-up</button>
        </div>
      </div>
    </div>
  )
}

export function WalletTab() {
  const [search, setSearch]   = useState('')
  const [selected, setSelected] = useState<MasterSantri | null>(null)
  const [showTopUp, setTopUp]   = useState(false)
  const [, forceUpdate]         = useState(0)
  const refresh = () => forceUpdate(n => n + 1)

  const totalSaldo = db.wallet.reduce((s, w) => s + w.saldo, 0)

  const santriList = db.masterSantri.filter(s => {
    if (!db.wallet.find(w => w.santri_id === s.id)) return false
    if (search && !s.nama_lengkap.toLowerCase().includes(search.toLowerCase()) && !s.nis.includes(search)) return false
    return true
  })

  const selectedWallet = selected ? db.wallet.find(w => w.santri_id === selected.id) : null

  return (
    <div className="flex gap-4 flex-col lg:flex-row">
      {/* Left: list */}
      <div className="w-full lg:w-2/5 flex flex-col gap-3">
        <div>
          <p className="text-xs text-gray-500">Total Saldo Semua Wallet</p>
          <p className="text-xl font-bold text-blue-600">{formatRupiah(totalSaldo)}</p>
        </div>

        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Cari nama / NIS..."
          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />

        <div className="space-y-1">
          {santriList.map(s => {
            const w = db.wallet.find(ww => ww.santri_id === s.id)!
            return (
              <button key={s.id} onClick={() => setSelected(s)}
                className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-3 transition-colors ${selected?.id === s.id ? 'bg-primary-50 border border-primary-200' : 'hover:bg-gray-50'}`}>
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                  <span className="text-blue-700 font-semibold text-xs">{s.nama_lengkap.charAt(0)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{s.nama_lengkap}</p>
                  <p className="text-xs text-gray-500">NIS {s.nis} · {s.kelas}</p>
                </div>
                <p className="text-sm font-bold text-blue-600 shrink-0">{formatRupiah(w.saldo)}</p>
              </button>
            )
          })}
          {santriList.length === 0 && <div className="text-center py-6 text-gray-400 text-sm">Tidak ada santri ditemukan</div>}
        </div>
      </div>

      {/* Right: detail */}
      <div className="flex-1">
        {selected && selectedWallet ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center">
                  <span className="text-blue-700 font-bold text-lg">{selected.nama_lengkap.charAt(0)}</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{selected.nama_lengkap}</p>
                  <p className="text-2xl font-bold text-blue-600">{formatRupiah(selectedWallet.saldo)}</p>
                </div>
              </div>
              <button onClick={() => setTopUp(true)} className="flex items-center gap-1 px-3 py-2 bg-primary-600 text-white rounded-xl text-sm hover:bg-primary-700">
                <ArrowUpCircle className="w-4 h-4" /> Top-up
              </button>
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-700 mb-2">Riwayat Mutasi</p>
              {!selectedWallet.mutasi || selectedWallet.mutasi.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-sm bg-gray-50 rounded-xl">Belum ada riwayat mutasi</div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-100">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-xs text-gray-500">
                      <tr>
                        <th className="px-4 py-2 text-left">Mutasi</th>
                        <th className="px-4 py-2 text-left">Tanggal</th>
                        <th className="px-4 py-2 text-right">Nominal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {[...selectedWallet.mutasi].sort((a, b) => b.tanggal.localeCompare(a.tanggal)).map(m => (
                        <tr key={m.id} className="hover:bg-gray-50">
                          <td className="px-4 py-2 flex items-center gap-2">
                            {m.tipe === 'masuk'
                              ? <ArrowUpCircle className="w-4 h-4 text-green-500 shrink-0" />
                              : <ArrowDownCircle className="w-4 h-4 text-red-500 shrink-0" />}
                            <span className="text-gray-700">{m.label}</span>
                          </td>
                          <td className="px-4 py-2 text-gray-500">{m.tanggal.slice(0,10)}</td>
                          <td className={`px-4 py-2 text-right font-semibold ${m.tipe === 'masuk' ? 'text-green-600' : 'text-red-600'}`}>
                            {m.tipe === 'masuk' ? '+' : '-'}{formatRupiah(m.nominal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full bg-gray-50 rounded-2xl text-gray-400 text-sm p-8">
            Pilih santri untuk melihat detail wallet
          </div>
        )}
      </div>

      {showTopUp && selected && (
        <TopUpModal
          santri={selected}
          onClose={() => setTopUp(false)}
          onSuccess={() => { setTopUp(false); refresh() }}
        />
      )}
    </div>
  )
}
