import { useState } from 'react'
import { CreditCard } from 'lucide-react'
import { db, generateId, persistDb, formatRupiah } from '@shared/index'
import type { RekonsKomisiHarian } from '@shared/types'

interface Props {
  rekons: RekonsKomisiHarian
  onClose: () => void
}

export default function BayarKomisiModal({ rekons, onClose }: Props) {
  const [metode, setMetode] = useState<'TUNAI' | 'TRANSFER'>('TRANSFER')
  const [nominal, setNominal] = useState('')
  const [keterangan, setKeterangan] = useState('')
  const [error, setError] = useState('')

  // Aggregate komisi per mitra
  const mitraKomisi: Record<string, number> = {}
  rekons.items.forEach(item => {
    mitraKomisi[item.mitraId] = (mitraKomisi[item.mitraId] ?? 0) + item.komisi
  })
  rekons.koreksiItems.forEach(k => {
    const produk = db.produk.find(p => p.id === k.produkId)
    if (produk?.mitraId) {
      mitraKomisi[produk.mitraId] = (mitraKomisi[produk.mitraId] ?? 0) - k.komisiDikurangi
    }
  })

  const totalKomisiNet = rekons.totalKomisi - rekons.koreksiItems.reduce((s, k) => s + k.komisiDikurangi, 0)

  const nom = parseInt(nominal.replace(/\D/g, '')) || 0

  function handleSimpan() {
    if (!nominal || nom <= 0) { setError('Masukkan nominal pembayaran.'); return }
    if (nom > totalKomisiNet) { setError('Nominal melebihi total komisi terutang.'); return }

    const today = new Date().toISOString().slice(0, 10)

    // Buat satu PembayaranKomisi per mitra proporsional
    Object.entries(mitraKomisi).forEach(([mitraId, komisiMitra]) => {
      if (komisiMitra <= 0) return
      const mitra = db.mitraKonsinyasi.find(m => m.id === mitraId)
      if (!mitra) return

      const proporsi = totalKomisiNet > 0 ? komisiMitra / totalKomisiNet : 1
      const nomMitra = Math.round(nom * proporsi)

      const entry = {
        id: generateId('pkm'),
        mitraId,
        nominal: nomMitra,
        tanggal: today,
        metode,
        keterangan: keterangan.trim() || `Bayar komisi rekon ${rekons.tanggal}`,
        dicatatOleh: 'staf-001',
      }
      db.pembayaranKomisi.push(entry)

      // Kurangi hutang komisi mitra
      mitra.totalHutangKomisi = Math.max(0, mitra.totalHutangKomisi - nomMitra)

      // Auto-jurnal: debit 2102 Hutang Komisi → kredit 1001 Kas / 1002 Bank
      db.jurnalAkuntansi.push({
        id: generateId('jrn'),
        tanggal: today,
        keterangan: entry.keterangan,
        debit: '2102',
        kredit: metode === 'TUNAI' ? '1001' : '1002',
        nominal: nomMitra,
        refId: entry.id,
        refType: 'komisi_konsinyasi',
      })
    })

    persistDb()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-5">
        <div className="flex items-center gap-3">
          <CreditCard size={20} className="text-primary" />
          <div>
            <h2 className="font-semibold text-gray-900">Bayar Komisi Harian</h2>
            <p className="text-xs text-gray-500">Rekon {rekons.tanggal} — {rekons.outletId}</p>
          </div>
        </div>

        {/* Ringkasan per mitra */}
        <div className="bg-gray-50 rounded-xl p-4 space-y-2">
          <p className="text-xs font-medium text-gray-600 mb-1">Komisi per Mitra</p>
          {Object.entries(mitraKomisi).map(([mitraId, komisi]) => {
            const mitra = db.mitraKonsinyasi.find(m => m.id === mitraId)
            return (
              <div key={mitraId} className="flex justify-between text-sm">
                <span className="text-gray-700">{mitra?.nama ?? mitraId}</span>
                <span className="font-medium">{formatRupiah(Math.max(0, komisi))}</span>
              </div>
            )
          })}
          <div className="border-t border-gray-200 pt-2 flex justify-between text-sm font-semibold">
            <span>Total</span>
            <span className="text-primary">{formatRupiah(Math.max(0, totalKomisiNet))}</span>
          </div>
        </div>

        {/* Metode */}
        <div>
          <label className="text-xs font-medium text-gray-600 mb-1 block">Metode Pembayaran</label>
          <div className="flex gap-2">
            {(['TUNAI', 'TRANSFER'] as const).map(m => (
              <button
                key={m}
                onClick={() => setMetode(m)}
                className={`flex-1 py-2 rounded-xl border text-sm font-medium transition-colors ${
                  metode === m
                    ? 'bg-primary text-white border-primary'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {m === 'TUNAI' ? 'Tunai' : 'Transfer Bank'}
              </button>
            ))}
          </div>
        </div>

        {/* Nominal */}
        <div>
          <label className="text-xs font-medium text-gray-600 mb-1 block">Nominal (Rp)</label>
          <input
            type="text"
            inputMode="numeric"
            value={nominal}
            onChange={e => {
              const v = e.target.value.replace(/\D/g, '')
              setNominal(v)
              setError('')
            }}
            placeholder={formatRupiah(Math.max(0, totalKomisiNet))}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
          />
          {nom > 0 && <p className="text-xs text-gray-400 mt-0.5">{formatRupiah(nom)}</p>}
        </div>

        {/* Keterangan */}
        <div>
          <label className="text-xs font-medium text-gray-600 mb-1 block">Keterangan (opsional)</label>
          <input
            type="text"
            value={keterangan}
            onChange={e => setKeterangan(e.target.value)}
            placeholder="Contoh: Bayar via BRI transfer..."
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
          />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="flex gap-2 pt-1">
          <button onClick={onClose} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
            Batal
          </button>
          <button
            onClick={handleSimpan}
            disabled={nom <= 0}
            className="flex-1 py-2 bg-primary text-white text-sm font-medium rounded-xl hover:bg-primary/90 disabled:opacity-50"
          >
            Bayar Komisi
          </button>
        </div>
      </div>
    </div>
  )
}
