import { useState, useMemo } from 'react'
import { Handshake, ChevronRight, Clock, CreditCard, FileText } from 'lucide-react'
import { db, generateId, persistDb, formatRupiah, formatTanggal } from '@shared/index'
import type { MitraKonsinyasi } from '@shared/types'
import SettlementStatementModal from '../commerce/konsinyasi/SettlementStatementModal'

// Compute net komisi for a mitra from a single rekons
function netKomisiMitra(rekonsId: string, mitraId: string): number {
  const r = db.rekonsKomisiHarian.find(x => x.id === rekonsId)
  if (!r) return 0
  const gross = r.items.filter(i => i.mitraId === mitraId).reduce((s, i) => s + i.komisi, 0)
  const koreksi = r.koreksiItems.reduce((s, k) => {
    const p = db.produk.find(pr => pr.id === k.produkId)
    return p?.mitraId === mitraId ? s + k.komisiDikurangi : s
  }, 0)
  return Math.max(0, gross - koreksi)
}

function computeSisa(mitraId: string) {
  const totalHutang = db.rekonsKomisiHarian
    .filter(r => (r.status === 'DISETUJUI' || r.status === 'DIBAYAR') && r.items.some(i => i.mitraId === mitraId))
    .reduce((s, r) => s + netKomisiMitra(r.id, mitraId), 0)
  const totalBayar = db.pembayaranKomisi.filter(p => p.mitraId === mitraId).reduce((s, p) => s + p.nominal, 0)
  return Math.max(0, totalHutang - totalBayar)
}

// ─── Bayar Modal ──────────────────────────────────────────────────────────────

interface BayarModalProps {
  mitra: MitraKonsinyasi
  sisa: number
  onConfirm: (nominal: number, metode: 'TUNAI' | 'TRANSFER', ref: string, ket: string) => void
  onClose: () => void
}

function BayarModal({ mitra, sisa, onConfirm, onClose }: BayarModalProps) {
  const [nominal, setNominal] = useState(String(sisa))
  const [metode, setMetode]   = useState<'TUNAI' | 'TRANSFER'>('TUNAI')
  const [ref, setRef]         = useState('')
  const [ket, setKet]         = useState(`Pembayaran komisi konsinyasi ${mitra.nama}`)
  const [error, setError]     = useState('')

  const amount = Math.min(Number(nominal) || 0, sisa)
  const kreditAkun = metode === 'TUNAI' ? '1001' : '1002'
  const kreditLabel = metode === 'TUNAI' ? 'Kas Tunai' : 'Bank BSI'

  function handleConfirm() {
    if (!amount || amount <= 0) { setError('Nominal harus lebih dari 0.'); return }
    if (metode === 'TRANSFER' && !ref.trim()) { setError('Nomor referensi wajib untuk metode transfer.'); return }
    onConfirm(amount, metode, ref.trim(), ket.trim() || `Komisi konsinyasi ${mitra.nama}`)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">
        <h3 className="font-semibold text-gray-900">Bayar Komisi — {mitra.nama}</h3>
        <p className="text-xs text-gray-500">Sisa hutang: <strong className="text-red-600">{formatRupiah(sisa)}</strong></p>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Nominal Pembayaran</label>
            <input type="number" min={1} max={sisa} value={nominal}
              onChange={e => { setNominal(e.target.value); setError('') }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-200 outline-none" />
            <p className="text-xs text-gray-400 mt-0.5">Pembayaran parsial diperbolehkan</p>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Metode</label>
            <div className="flex gap-2">
              {(['TUNAI', 'TRANSFER'] as const).map(m => (
                <button key={m} onClick={() => setMetode(m)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    metode === m ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                  }`}>
                  {m}
                </button>
              ))}
            </div>
          </div>
          {metode === 'TRANSFER' && (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Nomor Referensi <span className="text-red-500">*</span></label>
              <input value={ref} onChange={e => { setRef(e.target.value); setError('') }}
                placeholder="No. transfer / bukti bank"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-200 outline-none" />
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Keterangan</label>
            <input value={ket} onChange={e => setKet(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-200 outline-none" />
          </div>
          {/* Jurnal preview */}
          <div className="bg-gray-50 rounded-xl px-4 py-3 text-xs space-y-1">
            <p className="font-semibold text-gray-600 mb-1.5">Preview Jurnal Otomatis</p>
            <div className="flex justify-between"><span className="text-gray-500">Debit  2102 Hutang Komisi</span><span className="font-medium text-gray-900">{formatRupiah(amount)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Kredit {kreditAkun} {kreditLabel}</span><span className="font-medium text-gray-900">{formatRupiah(amount)}</span></div>
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
        <div className="flex gap-2 pt-1">
          <button onClick={onClose} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">Batal</button>
          <button onClick={handleConfirm} className="flex-1 py-2 bg-primary-600 text-white text-sm font-semibold rounded-xl hover:bg-primary-700">
            Konfirmasi Bayar
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function HutangKomisiKonsinyasiPage() {
  const [selectedMitraId, setSelectedMitraId] = useState<string | null>(null)
  const [bayarTarget, setBayarTarget]         = useState<MitraKonsinyasi | null>(null)
  const [settlementTarget, setSettlementTarget] = useState<MitraKonsinyasi | null>(null)
  const [tick, setTick]                       = useState(0)

  const aktivMitra = db.mitraKonsinyasi.filter(m => m.isActive)
  const selectedMitra = db.mitraKonsinyasi.find(m => m.id === selectedMitraId) ?? null

  const sisaMap = useMemo(() => {
    const map: Record<string, number> = {}
    aktivMitra.forEach(m => { map[m.id] = computeSisa(m.id) })
    return map
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, aktivMitra.length])

  const sisa = selectedMitraId ? (sisaMap[selectedMitraId] ?? 0) : 0

  const antrian = selectedMitraId
    ? db.rekonsKomisiHarian.filter(r =>
        r.status === 'DISETUJUI' && r.items.some(i => i.mitraId === selectedMitraId))
    : []

  const riwayatBayar = selectedMitraId
    ? [...db.pembayaranKomisi.filter(p => p.mitraId === selectedMitraId)]
        .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
    : []

  function handleBayar(nominal: number, metode: 'TUNAI' | 'TRANSFER', nomorRef: string, keterangan: string) {
    if (!selectedMitra) return
    const now = new Date().toISOString()
    const tanggal = now.slice(0, 10)

    // 1. Catat pembayaran
    db.pembayaranKomisi.push({
      id: generateId('pkm'),
      mitraId: selectedMitra.id,
      nominal,
      tanggal,
      metode,
      nomorReferensi: nomorRef || undefined,
      keterangan,
      dicatatOleh: 'Staf Keuangan',
    })

    // 2. Auto-jurnal: debit 2102 Hutang Komisi → kredit 1001/1002
    db.jurnalAkuntansi.push({
      id: generateId('jrn'),
      tanggal,
      keterangan: `Pembayaran komisi konsinyasi — ${selectedMitra.nama}`,
      debit: '2102',
      kredit: metode === 'TUNAI' ? '1001' : '1002',
      nominal,
      refId: db.pembayaranKomisi[db.pembayaranKomisi.length - 1].id,
      refType: 'pembayaran_komisi',
    })

    // 3. Catat pengeluaran
    db.pengeluaran.push({
      id: generateId('pel'),
      tanggal,
      kategoriId: 'katpel-7',
      nominal,
      keterangan: `Komisi konsinyasi ${selectedMitra.nama}${nomorRef ? ` (ref: ${nomorRef})` : ''}`,
      metodeBayar: metode === 'TUNAI' ? 'Tunai' : 'Transfer',
      dicatatOleh: 'Staf Keuangan',
    })

    // 4. Update mitra.totalHutangKomisi (for demo consistency)
    const m = db.mitraKonsinyasi.find(x => x.id === selectedMitra.id)
    if (m) m.totalHutangKomisi = Math.max(0, m.totalHutangKomisi - nominal)

    // 5. Mark rekons DIBAYAR if sisa = 0
    const newSisa = computeSisa(selectedMitra.id)
    if (newSisa === 0) {
      db.rekonsKomisiHarian.forEach(r => {
        if (r.status === 'DISETUJUI' && r.items.some(i => i.mitraId === selectedMitra.id)) {
          r.status = 'DIBAYAR'
        }
      })
    }

    persistDb()
    setBayarTarget(null)
    setTick(n => n + 1)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Hutang Komisi Konsinyasi</h2>
          <p className="text-xs text-gray-500 mt-0.5">Catat pembayaran komisi ke mitra konsinyasi</p>
        </div>
      </div>

      <div className="flex gap-4 h-[calc(70vh-100px)] min-h-[360px]">
        {/* Left: mitra list */}
        <div className="w-72 shrink-0 border border-gray-200 rounded-xl overflow-hidden flex flex-col">
          <div className="px-3 py-2 bg-gray-50 border-b border-gray-200">
            <p className="text-xs font-medium text-gray-600">{aktivMitra.length} mitra aktif</p>
          </div>
          <div className="overflow-y-auto flex-1">
            {aktivMitra.length === 0 ? (
              <div className="flex items-center justify-center h-24 text-sm text-gray-400">Tidak ada mitra aktif</div>
            ) : aktivMitra.map(m => {
              const isSelected = selectedMitraId === m.id
              const mitraSisa = sisaMap[m.id] ?? 0
              return (
                <button key={m.id} onClick={() => setSelectedMitraId(m.id)}
                  className={`w-full text-left px-3 py-3 border-b border-gray-100 flex items-center justify-between hover:bg-gray-50 transition-colors ${isSelected ? 'bg-primary-50' : ''}`}>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-medium truncate ${isSelected ? 'text-primary-700' : 'text-gray-900'}`}>{m.nama}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{m.persentaseBagiHasil}% bagi hasil</p>
                    {mitraSisa > 0
                      ? <p className="text-xs font-semibold text-red-600 mt-0.5">{formatRupiah(mitraSisa)}</p>
                      : <span className="inline-block text-xs text-green-600 font-medium mt-0.5">Lunas</span>
                    }
                  </div>
                  <div className="flex items-center gap-1 ml-2 shrink-0">
                    <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${mitraSisa > 0 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'}`}>
                      {mitraSisa > 0 ? 'Ada Hutang' : 'Lunas'}
                    </span>
                    <ChevronRight className={`w-4 h-4 ${isSelected ? 'text-primary-500' : 'text-gray-300'}`} />
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Right: detail + actions */}
        <div className="flex-1 border border-gray-200 rounded-xl overflow-hidden flex flex-col">
          {!selectedMitra ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-gray-400">
              <Handshake className="w-10 h-10 text-gray-300" />
              <p className="text-sm">Pilih mitra untuk mencatat pembayaran komisi</p>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{selectedMitra.nama}</p>
                  <p className="text-xs text-gray-500">
                    Sisa hutang:{' '}
                    <strong className={sisa > 0 ? 'text-red-600' : 'text-green-600'}>
                      {sisa > 0 ? formatRupiah(sisa) : 'Lunas'}
                    </strong>
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setSettlementTarget(selectedMitra)}
                    className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 text-gray-600 rounded-lg text-xs hover:bg-gray-50">
                    <FileText className="w-3.5 h-3.5" /> Settlement
                  </button>
                  <button
                    disabled={sisa === 0}
                    onClick={() => setBayarTarget(selectedMitra)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 text-white rounded-lg text-xs font-semibold hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed">
                    <CreditCard className="w-3.5 h-3.5" /> Bayar Komisi
                  </button>
                </div>
              </div>

              {/* Antrian rekons */}
              {antrian.length > 0 && (
                <div className="border-b border-yellow-200 bg-yellow-50 px-4 py-2.5">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Clock size={13} className="text-yellow-600" />
                    <p className="text-xs font-semibold text-yellow-700">
                      {antrian.length} rekons disetujui — {formatRupiah(antrian.reduce((s, r) => s + netKomisiMitra(r.id, selectedMitraId!), 0))} menunggu pembayaran
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {antrian.map(r => (
                      <span key={r.id} className="text-[10px] bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                        {formatTanggal(r.tanggal)} — {formatRupiah(netKomisiMitra(r.id, selectedMitraId!))}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Riwayat pembayaran */}
              <div className="overflow-y-auto flex-1">
                {riwayatBayar.length === 0 ? (
                  <div className="flex items-center justify-center h-32 text-sm text-gray-400">
                    Belum ada riwayat pembayaran komisi
                  </div>
                ) : (
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-white border-b border-gray-100">
                      <tr className="text-left text-xs text-gray-500">
                        <th className="px-4 py-2.5 font-medium">Tanggal</th>
                        <th className="px-4 py-2.5 font-medium text-right">Nominal</th>
                        <th className="px-4 py-2.5 font-medium">Metode</th>
                        <th className="px-4 py-2.5 font-medium">Referensi</th>
                        <th className="px-4 py-2.5 font-medium">Keterangan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {riwayatBayar.map(p => (
                        <tr key={p.id} className="hover:bg-gray-50">
                          <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap">{formatTanggal(p.tanggal)}</td>
                          <td className="px-4 py-2.5 text-right font-semibold text-gray-900">{formatRupiah(p.nominal)}</td>
                          <td className="px-4 py-2.5">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                              p.metode === 'TUNAI' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                            }`}>{p.metode}</span>
                          </td>
                          <td className="px-4 py-2.5 text-xs text-gray-500">{p.nomorReferensi ?? '—'}</td>
                          <td className="px-4 py-2.5 text-xs text-gray-500">{p.keterangan}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {bayarTarget && (
        <BayarModal
          mitra={bayarTarget}
          sisa={sisaMap[bayarTarget.id] ?? 0}
          onConfirm={handleBayar}
          onClose={() => setBayarTarget(null)}
        />
      )}

      {settlementTarget && (
        <SettlementStatementModal
          mitra={settlementTarget}
          onClose={() => setSettlementTarget(null)}
        />
      )}
    </div>
  )
}
