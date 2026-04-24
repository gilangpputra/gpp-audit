import { useState } from 'react'
import { Search, Package, Star } from 'lucide-react'
import { db, formatRupiah, persistDb } from '@shared/index'
import type { CartItem } from './KasirPage'
import { PosQtyModal } from './PosQtyModal'

interface Props {
  outletId: string
  cart: CartItem[]
  search: string
  filterKat: string
  posMode?: 'KANTIN' | 'MART'
  onSearchChange: (v: string) => void
  onFilterKat: (v: string) => void
  onAddToCart: (p: typeof db.produk[0]) => void
  onAddToCartQty: (p: typeof db.produk[0], qty: number, modifiers?: string[], catatan?: string) => void
  onAddBundlingToCart: (b: typeof db.produkBundling[0]) => void
}

export function PosProdukGrid({
  outletId, cart, search, filterKat, posMode = 'KANTIN',
  onSearchChange, onFilterKat, onAddToCart, onAddToCartQty, onAddBundlingToCart,
}: Props) {
  const [qtyModal, setQtyModal] = useState<typeof db.produk[0] | null>(null)
  const [, forceUpdate] = useState(0)

  const outletProdukIds = new Set(db.produk.filter(p => p.outlet_id === outletId).map(p => p.id))
  const kategoris = Array.from(new Set(
    db.produk.filter(p => p.outlet_id === outletId).map(p => p.kategori)
  )) as string[]

  const produkList = db.produk.filter(p =>
    p.outlet_id === outletId && p.aktif &&
    (!search || p.nama.toLowerCase().includes(search.toLowerCase())) &&
    (!filterKat || p.kategori === filterKat)
  )

  const bundlingList = db.produkBundling.filter(b =>
    b.isActive &&
    b.komponen.some(k => outletProdukIds.has(k.produkId)) &&
    (!search || b.nama.toLowerCase().includes(search.toLowerCase()))
  )

  // Favorit section — only show when no active search/filter
  const isFiltering = !!search || !!filterKat
  const favoritList = isFiltering ? [] : produkList
    .filter(p => p.isFavorit)
    .sort((a, b) => (a.favoritOrder ?? 99) - (b.favoritOrder ?? 99))

  function toggleFavorit(e: React.MouseEvent<HTMLElement>, produkId: string) {
    e.stopPropagation()
    const idx = db.produk.findIndex(p => p.id === produkId)
    if (idx < 0) return
    db.produk[idx] = { ...db.produk[idx], isFavorit: !db.produk[idx].isFavorit }
    persistDb()
    forceUpdate(n => n + 1)
  }

  function handleKantinClick(p: typeof db.produk[0]) {
    if (p.stok === 0) return
    setQtyModal(p)
  }

  function handleQtyConfirm(qty: number, modifiers?: string[], catatan?: string) {
    if (!qtyModal) return
    onAddToCartQty(qtyModal, qty, modifiers, catatan)
    setQtyModal(null)
  }

  function renderKantinCard(p: typeof db.produk[0], isFavSection = false) {
    const inCart = cart.find(c => c.produk_id === p.id && !c.isBundling)
    return (
      <button key={isFavSection ? `fav-${p.id}` : p.id}
        onClick={() => handleKantinClick(p)} disabled={p.stok === 0}
        className={`relative border rounded-xl p-2 text-center transition-all ${
          p.stok === 0
            ? 'opacity-40 cursor-not-allowed border-gray-100'
            : inCart
            ? 'border-primary-400 bg-primary-50'
            : isFavSection
            ? 'border-amber-200 bg-amber-50 hover:border-amber-400'
            : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
        }`}
      >
        {inCart && (
          <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-primary-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {inCart.qty}
          </span>
        )}
        <div
          role="button"
          tabIndex={-1}
          onClick={e => toggleFavorit(e, p.id)}
          className="absolute top-1 left-1 p-0.5 rounded hover:bg-gray-100 cursor-pointer"
          title={p.isFavorit ? 'Hapus dari favorit' : 'Tandai favorit'}
        >
          <Star className={`w-3 h-3 ${p.isFavorit ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
        </div>
        <p className="font-semibold text-xs text-gray-900 leading-tight line-clamp-2 mt-2">{p.nama}</p>
        <p className="text-xs text-primary-600 font-bold mt-1">{formatRupiah(p.harga_jual)}</p>
        {p.stok <= 5 && p.stok > 0 && (
          <p className="text-[9px] text-amber-500">Sisa {p.stok}</p>
        )}
      </button>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 flex flex-col h-full overflow-hidden">
      {qtyModal && (
        <PosQtyModal
          produkNama={qtyModal.nama}
          hargaJual={qtyModal.harga_jual}
          stok={qtyModal.stok}
          produkId={qtyModal.id}
          currentQty={cart.find(c => c.produk_id === qtyModal.id && !c.isBundling)?.qty ?? 0}
          onConfirm={handleQtyConfirm}
          onClose={() => setQtyModal(null)}
        />
      )}

      {/* Search + Filter */}
      <div className="px-4 py-3 border-b border-gray-100 space-y-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="Cari produk..."
            className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          <button
            onClick={() => onFilterKat('')}
            className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
              !filterKat ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            Semua
          </button>
          {kategoris.map(k => (
            <button key={k} onClick={() => onFilterKat(k === filterKat ? '' : k)}
              className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                filterKat === k ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {/* KANTIN — grid tiles, click opens qty modal */}
      {posMode === 'KANTIN' ? (
        <div className="p-3 flex-1 overflow-y-auto min-h-0 space-y-3">
          {/* Favorit section */}
          {favoritList.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-1.5">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <p className="text-[11px] font-semibold text-amber-700">Favorit</p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {favoritList.map(p => renderKantinCard(p, true))}
              </div>
            </div>
          )}

          {/* All products */}
          <div className="grid grid-cols-3 gap-2">
            {produkList.map(p => renderKantinCard(p, false))}
            {produkList.length === 0 && !bundlingList.length && (
              <div className="col-span-3 text-center py-8 text-gray-400">
                {search || filterKat ? (
                  <>
                    <p className="text-sm font-medium">Produk tidak ditemukan</p>
                    <p className="text-xs mt-1">
                      {search ? `Tidak ada produk "${search}"` : `Tidak ada produk di kategori ini`}
                      {' '}· <button onClick={() => { onSearchChange(''); onFilterKat('') }} className="text-primary-500 hover:underline">Reset filter</button>
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-medium">Tidak ada produk aktif di outlet ini</p>
                    <p className="text-xs mt-1">Tambahkan produk dari menu Inventori → Produk</p>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Bundling */}
          {bundlingList.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-1.5">
                <Package className="w-3.5 h-3.5 text-purple-600" />
                <p className="text-[11px] font-semibold text-purple-700">Paket Bundling</p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {bundlingList.map(b => {
                  const inCart = cart.find(c => c.bundlingId === b.id)
                  return (
                    <button key={b.id} onClick={() => onAddBundlingToCart(b)}
                      className={`relative border rounded-xl p-2 text-center transition-all ${
                        inCart ? 'border-purple-400 bg-purple-50' : 'border-purple-200 hover:border-purple-400 hover:bg-purple-50'
                      }`}
                    >
                      {inCart && (
                        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-purple-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                          {inCart.qty}
                        </span>
                      )}
                      <span className="absolute top-1 left-1 text-[8px] bg-purple-100 text-purple-700 px-1 rounded font-bold">PAKET</span>
                      <p className="font-semibold text-xs text-gray-900 leading-tight line-clamp-2 mt-2">{b.nama}</p>
                      <p className="text-xs text-purple-600 font-bold mt-1">{formatRupiah(b.hargaPaket)}</p>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* MART — list view, single tap adds 1 */
        <div className="divide-y divide-gray-50 flex-1 overflow-y-auto min-h-0">
          {produkList.map(p => {
            const inCart = cart.find(c => c.produk_id === p.id && !c.isBundling)
            return (
              <button key={p.id} onClick={() => onAddToCart(p)} disabled={p.stok === 0}
                className={`w-full flex items-center justify-between px-4 py-2.5 text-left transition-colors ${
                  p.stok === 0 ? 'opacity-40 cursor-not-allowed' : inCart ? 'bg-primary-50' : 'hover:bg-gray-50'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    {p.isFavorit && <Star className="w-3 h-3 fill-amber-400 text-amber-400 shrink-0" />}
                    <p className="font-medium text-sm text-gray-900 truncate">{p.nama}</p>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    {p.barcode && <span className="text-[10px] font-mono text-gray-400">{p.barcode}</span>}
                    {p.isConsignment && (
                      <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full font-medium">Titipan</span>
                    )}
                  </div>
                </div>
                <div className="text-right ml-3 shrink-0">
                  <p className="text-sm font-bold text-primary-600">{formatRupiah(p.harga_jual)}</p>
                  <p className="text-[10px] text-gray-400">Stok: {p.stok}</p>
                </div>
                {inCart && (
                  <span className="ml-2 w-6 h-6 bg-primary-600 text-white text-xs font-bold rounded-full flex items-center justify-center shrink-0">
                    {inCart.qty}
                  </span>
                )}
              </button>
            )
          })}
          {/* Bundling MART */}
          {bundlingList.length > 0 && (
            <>
              <div className="px-4 py-2 bg-purple-50 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-purple-600" />
                <p className="text-[11px] font-semibold text-purple-700">Paket Bundling</p>
              </div>
              {bundlingList.map(b => {
                const inCart = cart.find(c => c.bundlingId === b.id)
                return (
                  <button key={b.id} onClick={() => onAddBundlingToCart(b)}
                    className={`w-full flex items-center justify-between px-4 py-2.5 text-left transition-colors ${
                      inCart ? 'bg-purple-50' : 'hover:bg-purple-50'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="font-medium text-sm text-gray-900 truncate">{b.nama}</p>
                        <span className="text-[9px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full font-bold shrink-0">PAKET</span>
                      </div>
                      <p className="text-[10px] text-gray-400 mt-0.5">{b.komponen.length} item dalam paket</p>
                    </div>
                    <div className="text-right ml-3 shrink-0">
                      <p className="text-sm font-bold text-purple-600">{formatRupiah(b.hargaPaket)}</p>
                    </div>
                    {inCart && (
                      <span className="ml-2 w-6 h-6 bg-purple-600 text-white text-xs font-bold rounded-full flex items-center justify-center shrink-0">
                        {inCart.qty}
                      </span>
                    )}
                  </button>
                )
              })}
            </>
          )}
          {produkList.length === 0 && bundlingList.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              {search || filterKat ? (
                <>
                  <p className="text-sm font-medium">Produk tidak ditemukan</p>
                  <p className="text-xs mt-1">
                    <button onClick={() => { onSearchChange(''); onFilterKat('') }} className="text-primary-500 hover:underline">Reset filter</button>
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm font-medium">Tidak ada produk aktif di outlet ini</p>
                  <p className="text-xs mt-1">Tambahkan produk dari menu Inventori → Produk</p>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
