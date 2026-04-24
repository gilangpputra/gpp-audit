import { useState } from 'react'
import {
  ShoppingCart, Minus, Plus, Trash2, Banknote, QrCode, Wallet,
  Loader2, Smartphone, Tag, PauseCircle, RotateCcw,
  UtensilsCrossed, Package, Truck, XCircle, ChevronDown, ChevronUp,
} from 'lucide-react'
import { db, formatRupiah, generateId, persistDb } from '@shared/index'
import type { MetodeBayarPOS } from '@shared/types'
import { PosRecallModal } from './PosRecallModal'
import { PosWalletSearch } from './PosWalletSearch'

type CartItem = {
  produk_id: string; nama: string; harga: number; qty: number
  isConsignment: boolean; mitraId?: string; komisiPersen?: number
  isBundling?: boolean; bundlingId?: string
}

type TipePesanan = 'MAKAN_DI_TEMPAT' | 'BUNGKUS' | 'DIANTAR'

interface Props {
  outletId: string
  kasirNama: string
  cart: CartItem[]
  onUpdateQty: (pid: string, delta: number) => void
  onRemove: (pid: string) => void
  onClearCart: () => void
  onRestoreCart: (items: CartItem[]) => void
  onPay: (opts: {
    metode: MetodeBayarPOS; santriId?: string; tipePesanan: TipePesanan
    catatanPengiriman?: string; promoId?: string; diskon: number
    splitPayment?: { metode: string; nominal: number }[]; tunaiInput?: number
  }) => void
  processing: boolean
}

const QUICK_CASH = [5000, 10000, 20000, 50000, 100000, 200000]

export function PosKeranjang({
  outletId, kasirNama, cart, onUpdateQty, onRemove, onClearCart, onRestoreCart, onPay, processing,
}: Props) {
  const [metode, setMetode] = useState<MetodeBayarPOS>('TUNAI')
  const [tunaiInput, setTunaiInput] = useState('')
  const [walletSearch, setWalletSearch] = useState('')
  const [santriId, setSantriId] = useState<string | null>(null)
  const [tipePesanan, setTipePesanan] = useState<TipePesanan>('MAKAN_DI_TEMPAT')
  const [catatanPengiriman, setCatatanPengiriman] = useState('')
  const [voucherInput, setVoucherInput] = useState('')
  const [appliedPromo, setAppliedPromo] = useState<typeof db.promo[0] | null>(null)
  const [voucherError, setVoucherError] = useState('')
  const [showSplit, setShowSplit] = useState(false)
  const [split2Metode, setSplit2Metode] = useState('TUNAI')
  const [split1Nominal, setSplit1Nominal] = useState('')
  const [showRecall, setShowRecall] = useState(false)
  const [roundingEnabled, setRoundingEnabled] = useState(false)
  const [expandedBundles, setExpandedBundles] = useState<Set<string>>(new Set()) // G23
  const [clearArmed, setClearArmed] = useState(false)
  const [, forceRender] = useState(0)

  const now = new Date()
  const baseTotal = cart.reduce((s, i) => s + i.harga * i.qty, 0)
  const activeHoldsCount = db.holdTransaksi.filter(h =>
    h.outletId === outletId && new Date(h.expiredAt) > now
  ).length

  function calcDiskon() {
    if (!appliedPromo) return 0
    if (appliedPromo.tipe === 'PERSEN') return Math.round(baseTotal * appliedPromo.nilai / 100)
    return appliedPromo.nilai
  }
  const diskon = calcDiskon()
  const total = Math.max(0, baseTotal - diskon)

  // G4 — rounding to nearest Rp 500 (only affects TUNAI display)
  const roundedTotal = (roundingEnabled && metode === 'TUNAI')
    ? Math.ceil(total / 500) * 500
    : total
  const roundingAmount = roundedTotal - total

  // G2 — quick cash chips based on effective total
  const cashChips = roundedTotal > 0
    ? [roundedTotal, ...QUICK_CASH.filter(v => v > roundedTotal)].slice(0, 5)
    : QUICK_CASH.slice(0, 5)

  function applyVoucher() {
    setVoucherError('')
    // G24 — promo stack guard: max 1 promo per transaksi
    if (appliedPromo) { setVoucherError('Hapus promo aktif terlebih dahulu sebelum menerapkan voucher baru'); return }
    const p = db.promo.find(pr =>
      pr.kodeVoucher === voucherInput.trim().toUpperCase() && pr.isActive &&
      new Date(pr.berlakuDari) <= now && new Date(pr.berlakuSampai) >= now
    )
    if (!p) { setVoucherError('Kode voucher tidak valid atau sudah kadaluarsa'); return }
    if (p.minPembelian > 0 && baseTotal < p.minPembelian) {
      setVoucherError(`Min. pembelian ${formatRupiah(p.minPembelian)}`); return
    }
    setAppliedPromo(p); setVoucherInput('')
  }

  function handleHold() {
    if (cart.length === 0) return
    db.holdTransaksi.push({
      id: generateId('HOLD'), outletId, kasirNama,
      items: cart.map(c => ({ produkId: c.produk_id, nama: c.nama, harga: c.harga, qty: c.qty })),
      total: baseTotal, createdAt: new Date().toISOString(),
      expiredAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    })
    persistDb(); onClearCart(); forceRender(n => n + 1)
  }

  function handleClearOrder() {
    onClearCart()
    setMetode('TUNAI'); setTunaiInput(''); setWalletSearch(''); setSantriId(null)
    setTipePesanan('MAKAN_DI_TEMPAT'); setCatatanPengiriman('')
    setVoucherInput(''); setAppliedPromo(null); setVoucherError('')
    setShowSplit(false); setSplit1Nominal(''); setRoundingEnabled(false)
    setClearArmed(false)
  }

  function handleClearClick() {
    if (clearArmed) { handleClearOrder(); return }
    setClearArmed(true)
    setTimeout(() => setClearArmed(false), 2500)
  }

  // G26 — batalkan hold lama (dipanggil dari PosRecallModal)
  function handleCancelHold(holdId: string) {
    const idx = db.holdTransaksi.findIndex(h => h.id === holdId)
    if (idx !== -1) { db.holdTransaksi.splice(idx, 1); persistDb(); forceRender(n => n + 1) }
    setShowRecall(false)
  }

  function handleRecall(holdId: string) {
    const hold = db.holdTransaksi.find(h => h.id === holdId)
    if (!hold) return
    const restored: CartItem[] = hold.items.map(i => ({
      produk_id: i.produkId, nama: i.nama, harga: i.harga, qty: i.qty, isConsignment: false,
    }))
    db.holdTransaksi.splice(db.holdTransaksi.findIndex(h => h.id === holdId), 1)
    persistDb(); onRestoreCart(restored); setShowRecall(false); forceRender(n => n + 1)
  }

  function canPay() {
    if (cart.length === 0) return false
    if (metode === 'TUNAI') return parseInt(tunaiInput || '0') >= roundedTotal
    if (metode === 'QRIS') return true
    const w = santriId ? db.wallet.find(wl => wl.santri_id === santriId) : null
    if (metode === 'WALLET') return !!(w && w.saldo >= total && w.status === 'AKTIF')
    return false
  }

  function handlePay() {
    if (!canPay()) return
    const s1 = parseInt(split1Nominal || '0')
    const splitPayment = showSplit && s1 > 0 && s1 < total
      ? [{ metode, nominal: s1 }, { metode: split2Metode, nominal: total - s1 }]
      : undefined
    onPay({
      metode, santriId: santriId ?? undefined, tipePesanan,
      catatanPengiriman: tipePesanan === 'DIANTAR' ? catatanPengiriman : undefined,
      promoId: appliedPromo?.id, diskon, splitPayment, tunaiInput: parseInt(tunaiInput || '0'),
    })
    setAppliedPromo(null); setSantriId(null); setWalletSearch('')
    setTunaiInput(''); setCatatanPengiriman(''); setShowSplit(false)
    setSplit1Nominal(''); setRoundingEnabled(false)
  }

  const tipeOptions: { id: TipePesanan; label: string; icon: React.ElementType }[] = [
    { id: 'MAKAN_DI_TEMPAT', label: 'Di Tempat', icon: UtensilsCrossed },
    { id: 'BUNGKUS', label: 'Bungkus', icon: Package },
    { id: 'DIANTAR', label: 'Diantar', icon: Truck },
  ]

  return (
    <div className="bg-white rounded-2xl border border-gray-100 flex flex-col h-full overflow-hidden">
      {showRecall && (
        <PosRecallModal outletId={outletId} onRecall={handleRecall} onClose={() => setShowRecall(false)} onCancel={handleCancelHold} />
      )}

      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-4 h-4 text-gray-500" />
          <span className="font-semibold text-sm text-gray-900">Keranjang</span>
          <span className="text-xs text-gray-400">({cart.length} item)</span>
        </div>
        <div className="flex items-center gap-1.5">
          {activeHoldsCount > 0 && (
            <button onClick={() => setShowRecall(true)}
              className="flex items-center gap-1 text-xs text-blue-600 border border-blue-200 rounded-lg px-2 py-1 hover:bg-blue-50">
              <RotateCcw className="w-3 h-3" /> Recall ({activeHoldsCount})
            </button>
          )}
          {cart.length > 0 && (
            <button onClick={handleHold}
              className="flex items-center gap-1 text-xs text-amber-600 border border-amber-200 rounded-lg px-2 py-1 hover:bg-amber-50">
              <PauseCircle className="w-3 h-3" /> Hold
            </button>
          )}
          {cart.length > 0 && (
            <button onClick={handleClearClick}
              className={`flex items-center gap-1 text-xs border rounded-lg px-2 py-1 transition-all ${
                clearArmed
                  ? 'text-white bg-red-500 border-red-500 hover:bg-red-600'
                  : 'text-red-500 border-red-200 hover:bg-red-50'
              }`}>
              <XCircle className="w-3 h-3" />
              {clearArmed ? 'Yakin?' : 'Batal'}
            </button>
          )}
        </div>
      </div>

      {/* Cart Items */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5 min-h-0">
        {cart.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">Belum ada produk dipilih.</p>
        ) : cart.map(item => (
          <div key={item.produk_id} className="flex items-start justify-between gap-2 py-1">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1">
                <p className="text-sm font-medium text-gray-900 truncate">{item.nama}</p>
                {item.isBundling && <span className="text-[9px] bg-purple-100 text-purple-700 px-1 rounded font-bold shrink-0">PAKET</span>}
              </div>
              <p className="text-xs text-gray-400">{formatRupiah(item.harga)} × {item.qty} = {formatRupiah(item.harga * item.qty)}</p>
              {/* G23 — bundling transparency: expand untuk lihat komponen */}
              {item.isBundling && item.bundlingId && (() => {
                const bundle = db.produkBundling.find(b => b.id === item.bundlingId)
                if (!bundle) return null
                const isExp = expandedBundles.has(item.bundlingId!)
                return (
                  <div>
                    <button onClick={() => setExpandedBundles(prev => {
                        const s = new Set(prev); isExp ? s.delete(item.bundlingId!) : s.add(item.bundlingId!); return s
                      })}
                      className="flex items-center gap-0.5 text-[9px] text-purple-500 hover:text-purple-700 mt-0.5">
                      {isExp ? <ChevronUp className="w-2.5 h-2.5" /> : <ChevronDown className="w-2.5 h-2.5" />}
                      {isExp ? 'Sembunyikan' : 'Lihat isi paket'}
                    </button>
                    {isExp && (
                      <div className="pl-2 border-l-2 border-purple-100 mt-0.5 space-y-0.5">
                        {bundle.komponen.map(k => {
                          const p = db.produk.find(px => px.id === k.produkId)
                          return (
                            <p key={k.produkId} className="text-[9px] text-gray-400">
                              {k.qty}× {k.nama}{p ? ` — ${formatRupiah(p.harga_jual)}` : ''}
                            </p>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })()}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button onClick={() => onUpdateQty(item.produk_id, -1)}
                className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100">
                <Minus className="w-3 h-3" />
              </button>
              <span className="text-sm font-bold w-5 text-center">{item.qty}</span>
              <button onClick={() => onUpdateQty(item.produk_id, 1)}
                className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100">
                <Plus className="w-3 h-3" />
              </button>
              <button onClick={() => onRemove(item.produk_id)}
                className="w-6 h-6 rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 ml-1">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Checkout */}
      <div className="shrink-0 px-4 py-3 border-t border-gray-100 space-y-2.5">
        {/* Tipe Pesanan */}
        <div className="flex gap-1">
          {tipeOptions.map(t => (
            <button key={t.id} onClick={() => setTipePesanan(t.id)}
              className={`flex-1 flex flex-col items-center py-1.5 rounded-lg border text-[10px] font-medium transition-colors ${
                tipePesanan === t.id ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-500 hover:bg-gray-50'
              }`}>
              <t.icon className="w-3.5 h-3.5 mb-0.5" />
              {t.label}
            </button>
          ))}
        </div>
        {tipePesanan === 'DIANTAR' && (
          <input value={catatanPengiriman} onChange={e => setCatatanPengiriman(e.target.value)}
            placeholder="Catatan pengiriman / lokasi kamar..."
            className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary-400" />
        )}

        {/* Auto-promos */}
        {(() => {
          const autoPromos = db.promo.filter(p =>
            p.isActive && p.kodeVoucher === null &&
            new Date(p.berlakuDari) <= now && new Date(p.berlakuSampai) >= now
          )
          if (!autoPromos.length) return null
          return (
            <div className="flex flex-wrap gap-1">
              {autoPromos.map(p => {
                // G24 — promo stack guard: grey out other chips when one is active
                const isActive  = appliedPromo?.id === p.id
                const isBlocked = !!(appliedPromo && !isActive)
                return (
                  <button key={p.id}
                    onClick={() => { if (isBlocked) return; setAppliedPromo(isActive ? null : p) }}
                    disabled={isBlocked}
                    className={`text-[10px] px-2 py-1 rounded-full border font-medium transition-colors ${
                      isActive   ? 'border-green-400 bg-green-50 text-green-700' :
                      isBlocked  ? 'border-gray-100 text-gray-300 cursor-not-allowed' :
                                   'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}>
                    {p.nama} {p.tipe === 'PERSEN' ? `${p.nilai}%` : `-${formatRupiah(p.nilai)}`}
                  </button>
                )
              })}
            </div>
          )
        })()}

        {/* Voucher */}
        <div className="flex gap-1.5">
          <div className="flex-1 relative">
            <Tag className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input value={voucherInput} onChange={e => setVoucherInput(e.target.value.toUpperCase())}
              placeholder="Kode voucher"
              className="w-full border border-gray-200 rounded-lg pl-8 pr-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary-400" />
          </div>
          <button onClick={applyVoucher}
            className="px-2.5 py-1.5 bg-primary-50 text-primary-700 border border-primary-200 rounded-lg text-xs font-medium hover:bg-primary-100">
            Terapkan
          </button>
        </div>
        {voucherError && <p className="text-[10px] text-red-500">{voucherError}</p>}
        {appliedPromo && (
          <div className="flex justify-between items-center px-2 py-1 bg-green-50 border border-green-200 rounded-lg text-xs">
            <span className="text-green-700 font-medium">{appliedPromo.nama}</span>
            <div className="flex items-center gap-1.5">
              <span className="text-green-600">-{formatRupiah(diskon)}</span>
              <button onClick={() => setAppliedPromo(null)} className="text-gray-400 hover:text-red-500"><Trash2 className="w-3 h-3" /></button>
            </div>
          </div>
        )}

        {/* Total + G4 rounding toggle */}
        <div className="space-y-0.5">
          {diskon > 0 && <div className="flex justify-between text-xs text-gray-500"><span>Subtotal</span><span>{formatRupiah(baseTotal)}</span></div>}
          {diskon > 0 && <div className="flex justify-between text-xs text-green-600"><span>Diskon</span><span>-{formatRupiah(diskon)}</span></div>}
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Total</span>
              {metode === 'TUNAI' && (
                <button onClick={() => setRoundingEnabled(!roundingEnabled)}
                  title="Bulatkan ke Rp 500 terdekat"
                  className={`text-[9px] px-1.5 py-0.5 rounded border font-semibold transition-colors ${
                    roundingEnabled ? 'border-blue-400 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-400 hover:border-gray-300 hover:text-gray-500'
                  }`}>
                  ≈ Bulat
                </button>
              )}
            </div>
            <span className="text-xl font-bold text-gray-900">{formatRupiah(roundedTotal)}</span>
          </div>
          {roundingEnabled && roundingAmount > 0 && (
            <p className="text-[10px] text-blue-500 text-right">+{formatRupiah(roundingAmount)} pembulatan ke Rp 500</p>
          )}
        </div>

        {/* Metode */}
        <div className="flex gap-1.5">
          {([
            { id: 'TUNAI' as MetodeBayarPOS, label: 'Tunai', icon: Banknote },
            { id: 'QRIS'  as MetodeBayarPOS, label: 'QRIS',  icon: QrCode  },
            { id: 'WALLET'as MetodeBayarPOS, label: 'Wallet',icon: Wallet  },
          ]).map(m => (
            <button key={m.id} onClick={() => setMetode(m.id)}
              className={`flex-1 flex flex-col items-center py-2 rounded-lg border text-xs font-medium transition-colors ${
                metode === m.id ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}>
              <m.icon className="w-4 h-4 mb-0.5" />{m.label}
            </button>
          ))}
          <button onClick={() => setShowSplit(!showSplit)}
            className={`flex flex-col items-center justify-center px-2 py-2 rounded-lg border text-xs font-medium transition-colors ${
              showSplit ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}>
            <Smartphone className="w-4 h-4 mb-0.5" />Split
          </button>
        </div>

        {/* G2 — quick cash + tunai input */}
        {metode === 'TUNAI' && (
          <div className="space-y-1.5">
            {cart.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {cashChips.map(v => (
                  <button key={v} onClick={() => setTunaiInput(String(v))}
                    className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-colors ${
                      parseInt(tunaiInput) === v
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}>
                    {v === roundedTotal ? 'Pas' : formatRupiah(v)}
                  </button>
                ))}
              </div>
            )}
            <input type="number" value={tunaiInput} onChange={e => setTunaiInput(e.target.value)}
              placeholder="Uang diterima (Rp)"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            {tunaiInput && (() => {
              const diterima = parseInt(tunaiInput) || 0
              const kembalian = diterima - roundedTotal
              if (kembalian >= 0) {
                return (
                  <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                    <span className="text-xs text-green-700 font-medium">Kembalian</span>
                    <span className="text-base font-bold text-green-700">{formatRupiah(kembalian)}</span>
                  </div>
                )
              } else {
                return (
                  <div className="flex items-center justify-between bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    <span className="text-xs text-red-600 font-medium">Kurang</span>
                    <span className="text-base font-bold text-red-600">{formatRupiah(-kembalian)}</span>
                  </div>
                )
              }
            })()}
          </div>
        )}

        {/* Wallet search — extracted component */}
        {metode === 'WALLET' && (
          <PosWalletSearch
            total={total}
            walletSearch={walletSearch}
            selectedSantriId={santriId}
            onSearchChange={setWalletSearch}
            onSelect={id => { setSantriId(id); setWalletSearch('') }}
            onClear={() => setSantriId(null)}
          />
        )}

        {/* G33 — soft warning jika santri dari lembaga/kelas di luar allowedKategoriSantri outlet */}
        {metode === 'WALLET' && santriId && (() => {
          const outlet = db.outlet.find(o => o.id === outletId)
          if (!outlet?.allowedKategoriSantri?.length) return null
          const santri = db.masterSantri.find(s => s.id === santriId)
          if (!santri) return null
          const allowed = outlet.allowedKategoriSantri.some(
            k => k === santri.lembaga_id || k === santri.kelas
          )
          if (allowed) return null
          return (
            <div className="bg-amber-50 border border-amber-300 rounded-lg px-3 py-2 text-xs text-amber-800">
              ⚠️ Santri ini ({santri.lembaga_id} · {santri.kelas}) biasanya tidak berbelanja di outlet ini.
              Transaksi tetap bisa dilanjutkan — konfirmasi ke santri jika perlu.
            </div>
          )
        })()}

        {/* Split */}
        {showSplit && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2">
            <p className="text-xs font-semibold text-amber-700">Split Pembayaran</p>
            <div className="flex gap-2">
              <select value={metode} onChange={e => setMetode(e.target.value as MetodeBayarPOS)}
                className="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none">
                <option value="TUNAI">Tunai</option><option value="QRIS">QRIS</option><option value="WALLET">Wallet</option>
              </select>
              <input type="number" value={split1Nominal} onChange={e => setSplit1Nominal(e.target.value)}
                placeholder="Nominal 1"
                className="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none" />
            </div>
            <div className="flex gap-2">
              <select value={split2Metode} onChange={e => setSplit2Metode(e.target.value)}
                className="flex-1 border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none">
                <option value="TUNAI">Tunai</option><option value="QRIS">QRIS</option><option value="WALLET">Wallet</option>
              </select>
              <div className="flex-1 border border-gray-100 bg-gray-50 rounded-lg px-2 py-1.5 text-xs text-gray-500">
                {split1Nominal ? formatRupiah(Math.max(0, total - parseInt(split1Nominal || '0'))) : 'Sisa'}
              </div>
            </div>
          </div>
        )}

        <button onClick={handlePay} disabled={!canPay() || processing}
          className="w-full flex items-center justify-center gap-2 bg-primary-600 text-white font-semibold text-base py-4 rounded-xl hover:bg-primary-700 disabled:opacity-50 transition-colors">
          {processing
            ? <><Loader2 className="w-5 h-5 animate-spin" /> Memproses...</>
            : `Bayar ${formatRupiah(roundedTotal)}`
          }
        </button>
      </div>
    </div>
  )
}
