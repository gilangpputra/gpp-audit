import { useState, useEffect, useRef } from 'react'
import { X, Minus, Plus, MessageSquare } from 'lucide-react'
import { db, formatRupiah } from '@shared/index'

interface Props {
  produkNama: string
  hargaJual: number
  stok: number
  currentQty: number
  produkId?: string
  onConfirm: (qty: number, modifiers?: string[], catatan?: string) => void
  onClose: () => void
}

const QUICK_QTYS = [1, 2, 3, 5, 10]

export function PosQtyModal({ produkNama, hargaJual, stok, currentQty, produkId, onConfirm, onClose }: Props) {
  const [qty, setQty] = useState(currentQty > 0 ? currentQty : 1)
  const [selections, setSelections] = useState<Record<string, string[]>>({})
  const [catatan, setCatatan] = useState('')
  const [showCatatan, setShowCatatan] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const modifierGroups = produkId
    ? db.modifierProduk.filter(m => m.produkId === produkId && m.aktif)
    : []

  useEffect(() => {
    inputRef.current?.select()
  }, [])

  function clamp(v: number) { return Math.min(Math.max(1, v), stok) }
  const effQty = clamp(qty)

  function handleInput(v: string) {
    const n = parseInt(v)
    if (isNaN(n)) { setQty(1); return }
    setQty(clamp(n))
  }

  function toggleChoice(modId: string, choice: string, tipe: string) {
    setSelections(s => {
      const curr = s[modId] ?? []
      if (tipe === 'PILIHAN_SATU') return { ...s, [modId]: [choice] }
      const has = curr.includes(choice)
      return { ...s, [modId]: has ? curr.filter(c => c !== choice) : [...curr, choice] }
    })
  }

  function setTextInput(modId: string, val: string) {
    setSelections(s => ({ ...s, [modId]: val ? [val] : [] }))
  }

  function buildModifiers(): string[] {
    const result: string[] = []
    for (const m of modifierGroups) {
      const sel = selections[m.id] ?? []
      if (m.tipe === 'TEKS_BEBAS') {
        const text = sel[0] ?? ''
        if (text) result.push(`${m.nama}: ${text}`)
      } else if (sel.length) {
        result.push(`${m.nama}: ${sel.join(', ')}`)
      }
    }
    return result
  }

  function isMissingRequired(): boolean {
    return modifierGroups.some(m => {
      if (!m.isWajib) return false
      const sel = selections[m.id] ?? []
      return sel.length === 0
    })
  }

  function handleConfirm() {
    if (isMissingRequired()) return
    const mods = buildModifiers()
    onConfirm(effQty, mods.length ? mods : undefined, catatan || undefined)
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !isMissingRequired()) { handleConfirm(); return }
    if (e.key === 'Escape') onClose()
  }

  const quickList = QUICK_QTYS.filter(q => q <= stok)
  const missingRequired = isMissingRequired()

  return (
    <div
      className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-xs shadow-xl p-5 space-y-4 max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-bold text-gray-900 text-sm leading-tight">{produkNama}</p>
            <p className="text-xs text-gray-400 mt-0.5">{formatRupiah(hargaJual)} / pcs · stok {stok}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick qty chips */}
        {quickList.length > 1 && (
          <div className="flex gap-1.5">
            {quickList.map(q => (
              <button
                key={q}
                onClick={() => setQty(q)}
                className={`flex-1 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                  effQty === q
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Qty stepper */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setQty(q => clamp(q - 1))}
            disabled={effQty <= 1}
            className="w-11 h-11 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-30"
          >
            <Minus className="w-4 h-4" />
          </button>
          <input
            ref={inputRef}
            type="number"
            value={qty}
            onChange={e => handleInput(e.target.value)}
            onKeyDown={handleKey}
            min={1} max={stok}
            className="flex-1 text-center text-2xl font-bold text-gray-900 border border-gray-200 rounded-xl py-2.5 focus:outline-none focus:ring-2 focus:ring-primary-400"
          />
          <button
            onClick={() => setQty(q => clamp(q + 1))}
            disabled={effQty >= stok}
            className="w-11 h-11 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-30"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* G04 — Item Modifiers */}
        {modifierGroups.length > 0 && (
          <div className="space-y-3 border-t border-gray-100 pt-3">
            {modifierGroups.map(m => {
              const sel = selections[m.id] ?? []
              return (
                <div key={m.id}>
                  <p className="text-xs font-semibold text-gray-700 mb-1">
                    {m.nama}
                    {m.isWajib && <span className="text-red-500 ml-1">*</span>}
                  </p>
                  {m.tipe === 'TEKS_BEBAS' ? (
                    <input
                      type="text"
                      value={sel[0] ?? ''}
                      onChange={e => setTextInput(m.id, e.target.value)}
                      placeholder={m.isWajib ? 'Wajib diisi...' : 'Opsional...'}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary-300"
                    />
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {m.pilihan.map(choice => {
                        const active = sel.includes(choice)
                        return (
                          <button
                            key={choice}
                            onClick={() => toggleChoice(m.id, choice, m.tipe)}
                            className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                              active
                                ? 'bg-primary-50 border-primary-400 text-primary-700 font-semibold'
                                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                            }`}
                          >
                            {choice}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Catatan item */}
        <div>
          {!showCatatan ? (
            <button
              onClick={() => setShowCatatan(true)}
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Tambah catatan untuk item ini
            </button>
          ) : (
            <div>
              <p className="text-xs font-semibold text-gray-600 mb-1">Catatan</p>
              <input
                type="text"
                value={catatan}
                onChange={e => setCatatan(e.target.value)}
                placeholder="Contoh: tanpa bawang, extra pedas..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary-300"
                autoFocus
              />
            </div>
          )}
        </div>

        {/* Subtotal */}
        <div className="flex justify-between items-center px-1">
          <span className="text-sm text-gray-500">Subtotal</span>
          <span className="font-bold text-lg text-primary-600">{formatRupiah(effQty * hargaJual)}</span>
        </div>

        {/* Validation hint */}
        {missingRequired && (
          <p className="text-xs text-red-500 text-center -mt-2">Pilih opsi yang wajib dipilih (*)</p>
        )}

        {/* Confirm */}
        <button
          onClick={handleConfirm}
          disabled={missingRequired}
          className="w-full bg-primary-600 text-white font-semibold py-3 rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-40"
        >
          {currentQty > 0 ? `Update → ${effQty} pcs` : `Tambah ${effQty} pcs ke Keranjang`}
        </button>
      </div>
    </div>
  )
}
