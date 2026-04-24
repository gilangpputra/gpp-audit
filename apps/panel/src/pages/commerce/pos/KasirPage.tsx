import { useState, useEffect, useRef } from 'react'
import { db, persistDb, generateId } from '@shared/index'
import { useCommerceStore } from '../../../store/commerceStore'
import { useAuthPanel } from '../../../store/authStore'
import {
  Check, X, BarChart2, ScanLine, UserCircle, LayoutGrid, List,
  Maximize2, Minimize2, ClipboardList, ListOrdered, Zap,
  WifiOff, RefreshCw,
} from 'lucide-react'
import type { MetodeBayarPOS, TransaksiPOS } from '@shared/types'
import { PosProdukGrid } from './PosProdukGrid'
import { PosKeranjang } from './PosKeranjang'
import { PosStatistikPanel } from './PosStatistikPanel'
import { PosOutletSelector } from './PosOutletSelector'
import { PosReceiptView } from './PosReceiptView'
import { PosRekapPanel } from './PosRekapPanel'
import { PosOrderlinePanel } from './PosOrderlinePanel'
import { PosVoidModal } from './PosVoidModal'
import { PosTemplateDropdown } from './PosTemplateDropdown'

type PosMode = 'KANTIN' | 'MART'
const POS_MODE_KEY = 'posMode'
const STORAGE_KEY = 'selectedOutlet'

export type CartItem = {
  produk_id: string; nama: string; harga: number; qty: number
  isConsignment: boolean; mitraId?: string; komisiPersen?: number
  isBundling?: boolean; bundlingId?: string
  modifiers?: string[]; catatanItem?: string
}

export function KasirPage() {
  const { session } = useAuthPanel()
  const { createTransaksi } = useCommerceStore()

  const [outletId, setOutletId]           = useState<string | null>(() => localStorage.getItem(STORAGE_KEY))
  const [posMode, setPosMode]             = useState<PosMode>(() => (localStorage.getItem(POS_MODE_KEY) as PosMode) ?? 'KANTIN')
  const [cart, setCart]                   = useState<CartItem[]>([])
  const [search, setSearch]               = useState('')
  const [filterKat, setFilterKat]         = useState('')
  const [processing, setProcessing]       = useState(false)
  const [receipt, setReceipt]             = useState<{ trxId: string; total: number; metode: string } | null>(null)
  const [showStatistik, setShowStatistik] = useState(false)
  const [showRekap, setShowRekap]         = useState(false)
  const [showOrderline, setShowOrderline] = useState(false)
  const [isFullscreen, setIsFullscreen]   = useState(false)
  const [voidTrx, setVoidTrx]             = useState<TransaksiPOS | null>(null)
  const [voidLoading, setVoidLoading]     = useState(false)
  const [barcodeInput, setBarcodeInput]   = useState('')
  const [barcodeMode, setBarcodeMode]     = useState<'CARI' | 'SCAN'>('CARI')
  const [selectedPelangganId, setSelectedPelangganId] = useState<string | null>(null)
  const [, forceUpdate]                   = useState(0)
  const [toast, setToast]                 = useState<{ msg: string; type: 'error' | 'info' } | null>(null)
  const [offlineMode, setOfflineMode]      = useState(false)
  const barcodeRef                         = useRef<HTMLInputElement>(null)

  // Q15 — count transaksi offline yang belum punya jurnal (pending sync)
  const offlinePendingCount = db.transaksiPOS.filter(
    t => (t as { offline_origin?: boolean }).offline_origin
      && !db.jurnalAkuntansi.some(j => j.refId === t.id && j.refType === 'penjualan_pos')
  ).length

  function showToast(msg: string, type: 'error' | 'info' = 'error') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  // G11 — keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement).tagName.toLowerCase()
      const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select'

      if (e.key === 'F1') {
        e.preventDefault()
        barcodeRef.current?.focus()
        barcodeRef.current?.select()
        showToast('Barcode input aktif (F1)', 'info')
      }
      if (e.key === 'F2') {
        e.preventDefault()
        const next: PosMode = posMode === 'KANTIN' ? 'MART' : 'KANTIN'
        setPosMode(next); localStorage.setItem(POS_MODE_KEY, next)
        showToast(`Mode: ${next}`, 'info')
      }
      if (e.key === 'Escape' && !isTyping) {
        setSearch(''); setFilterKat('')
      }
      if ((e.key === '+' || e.key === '=') && !isTyping) {
        setCart(c => {
          if (!c.length) return c
          const last = c[c.length - 1]
          return c.map(x => x.produk_id === last.produk_id ? { ...x, qty: x.qty + 1 } : x)
        })
      }
      if (e.key === '-' && !isTyping) {
        setCart(c => {
          if (!c.length) return c
          const last = c[c.length - 1]
          return c.map(x => x.produk_id === last.produk_id ? { ...x, qty: Math.max(1, x.qty - 1) } : x)
        })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posMode, cart])

  // G01c — barcode SCAN mode: auto-add after 300 ms debounce, min 6 chars
  useEffect(() => {
    if (barcodeMode !== 'SCAN' || barcodeInput.length < 6) return
    const timer = setTimeout(() => {
      const matches = db.produk.filter(
        p => p.barcode === barcodeInput && p.outlet_id === outletId && p.aktif
      )
      if (matches.length === 0) {
        showToast(`Barcode tidak ditemukan: ${barcodeInput}`)
      } else if (matches.length > 1) {
        showToast('Beberapa produk cocok — gunakan mode Cari untuk memilih', 'info')
      } else {
        addToCart(matches[0])
        showToast(`${matches[0].nama} ditambahkan`, 'info')
      }
      setBarcodeInput('')
    }, 300)
    return () => clearTimeout(timer)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [barcodeInput, barcodeMode])

  function togglePosMode() {
    const next: PosMode = posMode === 'KANTIN' ? 'MART' : 'KANTIN'
    setPosMode(next); localStorage.setItem(POS_MODE_KEY, next)
  }

  if (!outletId) {
    return <PosOutletSelector onSelect={id => { setOutletId(id); localStorage.setItem(STORAGE_KEY, id) }} />
  }

  const outlet = db.outlet.find(o => o.id === outletId)

  function addToCart(p: typeof db.produk[0]) {
    if (p.stok === 0) return
    setCart(c => {
      const ex = c.find(x => x.produk_id === p.id && !x.isBundling)
      if (ex) return c.map(x => x.produk_id === p.id && !x.isBundling ? { ...x, qty: x.qty + 1 } : x)
      return [...c, { produk_id: p.id, nama: p.nama, harga: p.harga_jual, qty: 1,
        isConsignment: p.isConsignment ?? false, mitraId: p.mitraId, komisiPersen: p.komisiPersen }]
    })
  }

  // G1 — add with explicit qty (used by KANTIN qty modal)
  function addToCartWithQty(p: typeof db.produk[0], qty: number, modifiers?: string[], catatan?: string) {
    if (p.stok < qty) { showToast(`Stok tidak cukup (tersedia: ${p.stok})`); return }
    setCart(c => {
      const ex = c.find(x => x.produk_id === p.id && !x.isBundling)
      if (ex) return c.map(x => x.produk_id === p.id && !x.isBundling ? { ...x, qty, modifiers, catatanItem: catatan } : x)
      return [...c, { produk_id: p.id, nama: p.nama, harga: p.harga_jual, qty,
        isConsignment: p.isConsignment ?? false, mitraId: p.mitraId, komisiPersen: p.komisiPersen,
        modifiers, catatanItem: catatan }]
    })
  }

  function addBundlingToCart(b: typeof db.produkBundling[0]) {
    setCart(c => {
      const ex = c.find(x => x.bundlingId === b.id)
      if (ex) return c.map(x => x.bundlingId === b.id ? { ...x, qty: x.qty + 1 } : x)
      return [...c, { produk_id: b.id, nama: b.nama, harga: b.hargaPaket, qty: 1,
        isConsignment: false, isBundling: true, bundlingId: b.id }]
    })
  }

  function updateQty(pid: string, delta: number) {
    setCart(c => c.map(x => x.produk_id === pid ? { ...x, qty: Math.max(0, x.qty + delta) } : x).filter(x => x.qty > 0))
  }

  function handleBarcodeScan(code: string) {
    const trimmed = code.trim()
    if (!trimmed) return
    const produk = db.produk.find(p => p.barcode === trimmed && p.outlet_id === outletId && p.aktif)
    if (!produk) { showToast(`Barcode tidak ditemukan: ${trimmed}`) } else { addToCart(produk) }
    setBarcodeInput('')
  }

  // G01 — load template order into cart
  function loadTemplate(tmpl: typeof db.templateOrderFavorit[0]) {
    const newItems: CartItem[] = []
    for (const ti of tmpl.items) {
      const p = db.produk.find(pr => pr.id === ti.produkId && pr.outlet_id === outletId && pr.aktif)
      if (p && p.stok > 0) {
        newItems.push({ produk_id: p.id, nama: p.nama, harga: p.harga_jual, qty: ti.qty,
          isConsignment: p.isConsignment ?? false, mitraId: p.mitraId, komisiPersen: p.komisiPersen })
      }
    }
    if (!newItems.length) { showToast('Produk dalam template tidak tersedia di outlet ini'); return }
    setCart(newItems)
    showToast(`Template "${tmpl.nama}" dimuat (${newItems.length} item)`, 'info')
  }

  // G8 — void handler: flip status, restore stock + wallet
  async function handleVoid(alasan: string) {
    if (!voidTrx || !session) return
    setVoidLoading(true)
    await new Promise(r => setTimeout(r, 500))
    const idx = db.transaksiPOS.findIndex(t => t.id === voidTrx.id)
    if (idx !== -1) {
      const t = db.transaksiPOS[idx] as unknown as Record<string, unknown>
      t.status = 'DIBATALKAN'; t.alasanVoid = alasan
      t.voidedAt = new Date().toISOString(); t.voidedBy = session.user.id
    }
    if (voidTrx.metode_bayar === 'WALLET' && voidTrx.santri_id) {
      const w = db.wallet.find(wl => wl.santri_id === voidTrx.santri_id)
      if (w) {
        w.saldo += voidTrx.total
        if (!w.mutasi) w.mutasi = []
        w.mutasi.push({
          id: generateId('mut'),
          walletId: w.id,
          tanggal: new Date().toISOString(),
          nominal: voidTrx.total,
          tipe: 'masuk',
          label: `VOID POS — ${(voidTrx as unknown as Record<string, string>).nomorUrut ?? voidTrx.id}`,
          refId: voidTrx.id,
        })
      }
    }
    const akunDebitVoid = voidTrx.metode_bayar === 'WALLET' ? '2101'
      : voidTrx.metode_bayar === 'VA' || voidTrx.metode_bayar === 'TRANSFER_MANUAL' ? '1002'
      : '1001'
    db.jurnalAkuntansi.push({
      id: generateId('jrn'),
      tanggal: new Date().toISOString().slice(0, 10),
      keterangan: `VOID POS ${(voidTrx as unknown as Record<string, string>).nomorUrut ?? voidTrx.id} — ${alasan}`,
      debit: '4008', kredit: akunDebitVoid,
      nominal: voidTrx.total,
      refId: voidTrx.id, refType: 'void_pos',
    })
    voidTrx.items.forEach(item => {
      const p = db.produk.find(pr => pr.id === item.produk_id)
      if (p && !(item as unknown as Record<string, unknown>).isBundling) {
        p.stok += item.qty
        if (item.isConsignment && p.stok_terjual !== undefined) p.stok_terjual -= item.qty
      }
    })
    persistDb()
    setVoidLoading(false); setVoidTrx(null)
    forceUpdate(n => n + 1)
    showToast('Transaksi berhasil di-void', 'info')
  }

  // Q15 — sync jurnal untuk transaksi offline yang tertunda
  function handleSyncOffline() {
    const pending = db.transaksiPOS.filter(
      t => (t as { offline_origin?: boolean }).offline_origin
        && !db.jurnalAkuntansi.some(j => j.refId === t.id && j.refType === 'penjualan_pos')
    )
    if (!pending.length) { showToast('Tidak ada transaksi offline yang perlu disinkronkan', 'info'); return }
    pending.forEach(t => {
      // NFC/Wallet: debit akun Dana Titipan; Tunai: debit Kas Tunai
      const akunDebit = t.metode_bayar === 'WALLET' ? '2101' : '1001'
      db.jurnalAkuntansi.push({
        id: generateId('jrn'), tanggal: t.created_at.slice(0, 10),
        keterangan: `Sync Offline POS ${t.nomorUrut ?? t.id} — ${t.metode_bayar}`,
        debit: akunDebit, kredit: '4008', nominal: t.total,
        refId: t.id, refType: 'penjualan_pos',
      })
    })
    persistDb()
    forceUpdate(n => n + 1)
    showToast(`${pending.length} transaksi offline disinkronkan ke jurnal`, 'info')
  }

  async function handlePay(opts: {
    metode: MetodeBayarPOS; santriId?: string
    tipePesanan: 'MAKAN_DI_TEMPAT' | 'BUNGKUS' | 'DIANTAR'
    catatanPengiriman?: string; promoId?: string; diskon: number
    splitPayment?: { metode: string; nominal: number }[]; tunaiInput?: number
  }) {
    if (!session) return
    // Q15 — offline mode: QRIS butuh server, blokir. Tunai & NFC/Wallet tetap bisa (balance dari cache lokal)
    if (offlineMode && opts.metode === 'QRIS') {
      showToast('Mode Offline: QRIS tidak tersedia — gunakan Tunai atau NFC Wallet')
      return
    }
    setProcessing(true)
    // G25 — re-verify stok saat checkout untuk cegah race condition / stale cart
    for (const item of cart) {
      if (item.isBundling) continue
      const stokTerkini = db.produk.find(p => p.id === item.produk_id)
      if (!stokTerkini || stokTerkini.stok < item.qty) {
        setProcessing(false)
        showToast(`Stok "${item.nama}" tidak cukup (tersedia: ${stokTerkini?.stok ?? 0})`)
        return
      }
    }

    const bundlingItems = cart.filter(i => i.isBundling && i.bundlingId)
    for (const bItem of bundlingItems) {
      const bundle = db.produkBundling.find(b => b.id === bItem.bundlingId)
      if (!bundle) { setProcessing(false); showToast(`Bundling tidak ditemukan: ${bItem.nama}`); return }
      for (const komp of bundle.komponen) {
        const produk = db.produk.find(p => p.id === komp.produkId)
        const needed = komp.qty * bItem.qty
        if (!produk || produk.stok < needed) {
          setProcessing(false)
          showToast(`Stok "${komp.nama}" tidak cukup (butuh ${needed}, ada ${produk?.stok ?? 0})`); return
        }
      }
    }
    for (const bItem of bundlingItems) {
      const bundle = db.produkBundling.find(b => b.id === bItem.bundlingId)!
      bundle.komponen.forEach(komp => {
        const produk = db.produk.find(p => p.id === komp.produkId)
        if (produk) produk.stok -= komp.qty * bItem.qty
      })
    }
    await new Promise(r => setTimeout(r, 600))
    const trx = createTransaksi({
      outletId: outletId!, kasirId: session.user.id,
      items: cart, metodeBayar: opts.metode, santriId: opts.santriId, diskon: opts.diskon,
      offline: offlineMode,
    })
    if (!trx) { setProcessing(false); showToast('Transaksi gagal. Periksa stok atau saldo wallet.'); return }
    const idx = db.transaksiPOS.findIndex(t => t.id === trx.id)
    if (idx !== -1) {
      db.transaksiPOS[idx] = {
        ...db.transaksiPOS[idx],
        tipePesanan: opts.tipePesanan, catatanPengiriman: opts.catatanPengiriman,
        promoId: opts.promoId, splitPayment: opts.splitPayment,
        pelangganId: selectedPelangganId ?? undefined,
      }
    }
    if (selectedPelangganId) {
      const pidx = db.pelanggan.findIndex(p => p.id === selectedPelangganId)
      if (pidx !== -1) { db.pelanggan[pidx].totalPembelian += trx.total; db.pelanggan[pidx].terakhirBeli = new Date().toISOString() }
    }
    persistDb()
    setReceipt({ trxId: trx.id, total: trx.total, metode: opts.metode })
    setCart([]); setSelectedPelangganId(null); setProcessing(false)
    forceUpdate(n => n + 1)
  }

  if (receipt) {
    return <PosReceiptView trxId={receipt.trxId} total={receipt.total} metode={receipt.metode} onNew={() => setReceipt(null)} />
  }

  return (
    <div className={
      isFullscreen
        ? 'fixed inset-0 z-40 bg-gray-50 p-4 flex flex-col gap-2 overflow-hidden'
        : 'flex flex-col gap-2 h-[calc(100vh-80px)] md:h-[calc(100vh-48px)]'
    }>
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${
          toast.type === 'error' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-700'
        }`}>
          {toast.type === 'error' ? <X className="w-4 h-4 shrink-0" /> : <Check className="w-4 h-4 shrink-0" />}
          <span>{toast.msg}</span>
          <button onClick={() => setToast(null)} className="ml-1 opacity-60 hover:opacity-100"><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {showStatistik && <PosStatistikPanel outletId={outletId} onClose={() => setShowStatistik(false)} />}
      {showRekap && (
        <PosRekapPanel outletId={outletId} onClose={() => setShowRekap(false)}
          onVoidRequest={trx => { setVoidTrx(trx); setShowRekap(false) }} />
      )}
      {showOrderline && <PosOrderlinePanel outletId={outletId} onClose={() => setShowOrderline(false)} />}
      {voidTrx && (
        <PosVoidModal trx={voidTrx} kasirNama={session?.user.nama ?? 'Kasir'}
          onConfirm={handleVoid} onClose={() => setVoidTrx(null)} loading={voidLoading} />
      )}

      {/* Header */}
      <div className="shrink-0 flex items-center justify-between gap-2">
        <div className="min-w-0 flex items-center gap-2">
          <div>
            <h2 className="text-sm font-bold text-gray-900 leading-tight">Kasir — {outlet?.nama}</h2>
            <p className="text-[11px] text-gray-400">{outlet?.lokasi}</p>
          </div>
          {offlineMode && (
            <span className="flex items-center gap-1 text-[10px] font-bold text-orange-700 bg-orange-100 border border-orange-300 rounded-md px-2 py-0.5 uppercase tracking-wide">
              <WifiOff className="w-3 h-3" /> OFFLINE
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 flex-wrap justify-end">
          <PosTemplateDropdown
            outletId={outletId} cart={cart}
            kasirId={session?.user.id ?? 'kasir'}
            onLoad={loadTemplate} onToast={showToast}
          />
          <button onClick={togglePosMode}
            className={`flex items-center gap-1 text-xs border rounded-lg px-2.5 py-1.5 font-medium transition-colors ${
              posMode === 'KANTIN' ? 'text-orange-600 border-orange-300 bg-orange-50 hover:bg-orange-100' : 'text-blue-600 border-blue-300 bg-blue-50 hover:bg-blue-100'
            }`}>
            {posMode === 'KANTIN' ? <LayoutGrid className="w-3.5 h-3.5" /> : <List className="w-3.5 h-3.5" />}
            {posMode === 'KANTIN' ? 'Mode Kantin' : 'Mode Mart'}
          </button>
          <button onClick={() => setShowStatistik(true)}
            className="flex items-center gap-1 text-xs text-gray-500 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50">
            <BarChart2 className="w-3.5 h-3.5" /> Statistik
          </button>
          <button onClick={() => setShowRekap(true)}
            className="flex items-center gap-1 text-xs text-gray-500 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50">
            <ClipboardList className="w-3.5 h-3.5" /> Rekap
          </button>
          <button onClick={() => setShowOrderline(true)}
            className="flex items-center gap-1 text-xs text-gray-500 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50">
            <ListOrdered className="w-3.5 h-3.5" /> Orderline
          </button>
          <button onClick={() => setIsFullscreen(!isFullscreen)}
            className="flex items-center gap-1 text-xs text-gray-500 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50">
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          {/* Q15 — Offline mode toggle */}
          <button
            onClick={() => { setOfflineMode(m => !m); showToast(offlineMode ? 'Kembali ke mode online' : 'Mode Offline aktif — Tunai & NFC Wallet tersedia, QRIS diblokir', 'info') }}
            className={`flex items-center gap-1 text-xs border rounded-lg px-2.5 py-1.5 font-medium transition-colors ${
              offlineMode
                ? 'text-orange-700 border-orange-300 bg-orange-50 hover:bg-orange-100'
                : 'text-gray-500 border-gray-200 hover:bg-gray-50'
            }`}
            title="Simulasi mode offline — Tunai & NFC Wallet tetap bisa, QRIS diblokir. Jurnal di-queue sampai Sync.">
            <WifiOff className="w-3.5 h-3.5" />
            {offlineMode ? 'Offline' : 'Online'}
          </button>
          {/* Q15 — Sync button, hanya muncul kalau ada transaksi offline pending */}
          {offlinePendingCount > 0 && (
            <button onClick={handleSyncOffline}
              className="relative flex items-center gap-1 text-xs text-blue-700 border border-blue-300 bg-blue-50 hover:bg-blue-100 rounded-lg px-2.5 py-1.5 font-medium">
              <RefreshCw className="w-3.5 h-3.5" />
              Sync
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {offlinePendingCount}
              </span>
            </button>
          )}
          <button onClick={() => { setOutletId(null); localStorage.removeItem(STORAGE_KEY) }}
            className="flex items-center gap-1 text-xs text-gray-500 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50">
            <X className="w-3 h-3" /> Ganti Outlet
          </button>
        </div>
      </div>

      {/* Barcode + Pelanggan — satu baris */}
      <div className="shrink-0 flex gap-2">
        {/* Barcode — G01c: mode CARI (Enter) vs SCAN (auto-add debounce) */}
        <div className={`flex items-center gap-2 rounded-xl px-3 py-2 flex-1 min-w-0 ${
          posMode === 'MART' ? 'bg-blue-50 border-2 border-blue-300' : 'bg-amber-50 border border-amber-200'
        }`}>
          <ScanLine className={`w-4 h-4 shrink-0 ${posMode === 'MART' ? 'text-blue-600' : 'text-amber-600'}`} />
          <input ref={barcodeRef} value={barcodeInput} onChange={e => setBarcodeInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && barcodeMode === 'CARI') handleBarcodeScan(barcodeInput) }}
            placeholder={barcodeMode === 'SCAN' ? 'Scan barcode — auto-tambah...' : 'Ketik barcode lalu Enter... (F1 fokus)'}
            className={`flex-1 min-w-0 bg-transparent text-xs text-gray-800 focus:outline-none font-mono ${posMode === 'MART' ? 'placeholder-blue-400' : 'placeholder-amber-400'}`} />
          {barcodeMode === 'CARI' && (
            <button onClick={() => handleBarcodeScan(barcodeInput)} disabled={!barcodeInput.trim()}
              className={`text-xs font-semibold border px-2.5 py-1 rounded-lg disabled:opacity-40 shrink-0 ${
                posMode === 'MART' ? 'text-blue-700 border-blue-300 hover:bg-blue-100' : 'text-amber-700 border-amber-300 hover:bg-amber-100'
              }`}>
              Cari
            </button>
          )}
          <button
            onClick={() => setBarcodeMode(m => m === 'CARI' ? 'SCAN' : 'CARI')}
            title={barcodeMode === 'SCAN' ? 'Mode Auto-Add aktif — klik untuk kembali ke manual' : 'Aktifkan mode Auto-Add (tanpa Enter)'}
            className={`flex items-center gap-1 text-xs font-semibold border rounded-lg px-2 py-1 shrink-0 transition-colors ${
              barcodeMode === 'SCAN'
                ? 'bg-green-600 text-white border-green-600'
                : 'text-gray-500 border-gray-300 hover:bg-gray-100'
            }`}>
            <Zap className="w-3 h-3" />
            {barcodeMode === 'SCAN' ? 'Auto' : 'Manual'}
          </button>
        </div>

        {/* Pelanggan */}
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 w-72 shrink-0">
          <UserCircle className="w-4 h-4 text-gray-400 shrink-0" />
          <select value={selectedPelangganId ?? ''} onChange={e => setSelectedPelangganId(e.target.value || null)}
            className="flex-1 min-w-0 bg-transparent text-xs text-gray-700 focus:outline-none">
            <option value="">— Tanpa pelanggan (walk-in) —</option>
            {db.pelanggan.filter(p => p.isActive).map(p => (
              <option key={p.id} value={p.id}>{p.nama} ({p.segmenHarga})</option>
            ))}
          </select>
          {selectedPelangganId && (
            <button onClick={() => setSelectedPelangganId(null)} className="text-gray-400 hover:text-gray-600 shrink-0">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main grid — fills remaining height */}
      <div className="flex-1 min-h-0 grid md:grid-cols-[3fr_2fr] gap-3">
        <PosProdukGrid
          outletId={outletId} cart={cart} search={search} filterKat={filterKat} posMode={posMode}
          onSearchChange={setSearch} onFilterKat={setFilterKat}
          onAddToCart={addToCart} onAddToCartQty={addToCartWithQty}
          onAddBundlingToCart={addBundlingToCart}
        />
        <PosKeranjang
          outletId={outletId} kasirNama={session?.user.nama ?? 'Kasir'}
          cart={cart} onUpdateQty={updateQty}
          onRemove={pid => setCart(c => c.filter(x => x.produk_id !== pid))}
          onClearCart={() => setCart([])} onRestoreCart={items => setCart(items)}
          onPay={handlePay} processing={processing}
        />
      </div>
    </div>
  )
}
