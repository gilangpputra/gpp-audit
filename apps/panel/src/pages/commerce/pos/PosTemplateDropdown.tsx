import { useState } from 'react'
import { BookOpen, ChevronDown, Save, X } from 'lucide-react'
import { db, formatRupiah, persistDb } from '@shared/index'
import type { CartItem } from './KasirPage'

interface Props {
  outletId: string
  cart: CartItem[]
  kasirId: string
  onLoad: (tmpl: typeof db.templateOrderFavorit[0]) => void
  onToast: (msg: string, type?: 'error' | 'info') => void
}

export function PosTemplateDropdown({ outletId, cart, kasirId, onLoad, onToast }: Props) {
  const [open, setOpen]         = useState(false)
  const [showSave, setShowSave] = useState(false)
  const [saveName, setSaveName] = useState('')

  const templates = db.templateOrderFavorit.filter(t => t.outletId === outletId && t.aktif)

  function handleSave() {
    const name = saveName.trim()
    if (!name) { onToast('Nama template tidak boleh kosong'); return }
    if (!cart.length) { onToast('Keranjang masih kosong'); return }
    const total = cart.reduce((s, i) => s + i.harga * i.qty, 0)
    db.templateOrderFavorit.push({
      id: `tmpl-${Date.now()}`,
      outletId,
      nama: name,
      items: cart.map(i => ({ produkId: i.produk_id, nama: i.nama, harga: i.harga, qty: i.qty })),
      totalNominal: total,
      dibuatOleh: kasirId,
      aktif: true,
      createdAt: new Date().toISOString(),
    })
    persistDb()
    setSaveName('')
    setShowSave(false)
    onToast(`Template "${name}" disimpan`, 'info')
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 text-xs text-green-700 border border-green-300 bg-green-50 rounded-lg px-2.5 py-1.5 hover:bg-green-100"
      >
        <BookOpen className="w-3.5 h-3.5" />
        Template
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <>
          {/* backdrop */}
          <div className="fixed inset-0 z-30" onClick={() => { setOpen(false); setShowSave(false); setSaveName('') }} />
          <div className="absolute right-0 top-full mt-1 z-40 bg-white border border-gray-200 rounded-xl shadow-lg min-w-[220px] py-1">
            {templates.length > 0 && (
              <>
                <p className="text-[10px] font-semibold text-gray-400 uppercase px-3 py-1.5">Muat Template</p>
                {templates.map(t => (
                  <button
                    key={t.id}
                    onClick={() => { onLoad(t); setOpen(false) }}
                    className="w-full text-left px-3 py-2 hover:bg-gray-50 transition-colors"
                  >
                    <p className="text-xs font-medium text-gray-900">{t.nama}</p>
                    <p className="text-[10px] text-gray-400">{t.items.length} item · {formatRupiah(t.totalNominal)}</p>
                  </button>
                ))}
                <div className="border-t border-gray-100 my-1" />
              </>
            )}

            {!showSave ? (
              <button
                onClick={() => setShowSave(true)}
                disabled={!cart.length}
                title={!cart.length ? 'Keranjang masih kosong' : ''}
                className="w-full text-left px-3 py-2 hover:bg-gray-50 flex items-center gap-2 disabled:opacity-40 transition-colors"
              >
                <Save className="w-3.5 h-3.5 text-green-600 shrink-0" />
                <span className="text-xs text-green-700 font-medium">Simpan Keranjang sebagai Template</span>
              </button>
            ) : (
              <div className="px-3 py-2 space-y-1.5">
                <p className="text-[10px] text-gray-500 font-medium">Nama template baru:</p>
                <input
                  autoFocus
                  value={saveName}
                  onChange={e => setSaveName(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleSave()
                    if (e.key === 'Escape') { setShowSave(false); setSaveName('') }
                  }}
                  placeholder="contoh: Paket Makan Siang"
                  className="w-full border border-gray-300 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-green-400"
                />
                <div className="flex gap-1">
                  <button
                    onClick={handleSave}
                    className="flex-1 bg-green-600 text-white text-xs rounded-lg py-1.5 hover:bg-green-700 font-medium"
                  >
                    Simpan
                  </button>
                  <button
                    onClick={() => { setShowSave(false); setSaveName('') }}
                    className="px-2 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
