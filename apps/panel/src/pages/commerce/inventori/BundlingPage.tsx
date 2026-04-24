import { useState } from 'react'
import { Package, Plus, X, Trash2, Check, AlertCircle } from 'lucide-react'
import { db, generateId, persistDb, formatRupiah } from '@shared/index'
import type { ProdukBundling, KomponenBundle } from '@shared/types'

type ModalMode = 'add' | 'edit'

interface FormState {
  nama: string
  hargaPaket: string
  komponen: { produkId: string; nama: string; qty: number }[]
  isActive: boolean
}

const emptyForm: FormState = {
  nama: '', hargaPaket: '', komponen: [], isActive: true,
}

export function BundlingPage() {
  const [modal, setModal] = useState<{ mode: ModalMode; bundle?: ProdukBundling } | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [error, setError] = useState('')
  const [, forceRender] = useState(0)

  function openAdd() {
    setForm(emptyForm)
    setError('')
    setModal({ mode: 'add' })
  }

  function openEdit(b: ProdukBundling) {
    setForm({
      nama: b.nama,
      hargaPaket: String(b.hargaPaket),
      komponen: b.komponen.map(k => ({ ...k })),
      isActive: b.isActive,
    })
    setError('')
    setModal({ mode: 'edit', bundle: b })
  }

  function addKomponen() {
    setForm(f => ({
      ...f,
      komponen: [...f.komponen, { produkId: '', nama: '', qty: 1 }],
    }))
  }

  function updateKomponen(idx: number, field: 'produkId' | 'qty', value: string | number) {
    setForm(f => {
      const updated = f.komponen.map((k, i) => {
        if (i !== idx) return k
        if (field === 'produkId') {
          const produk = db.produk.find(p => p.id === value)
          return { ...k, produkId: String(value), nama: produk?.nama ?? '' }
        }
        return { ...k, qty: Number(value) }
      })
      return { ...f, komponen: updated }
    })
  }

  function removeKomponen(idx: number) {
    setForm(f => ({ ...f, komponen: f.komponen.filter((_, i) => i !== idx) }))
  }

  function calcHargaNormal() {
    return form.komponen.reduce((s, k) => {
      const p = db.produk.find(pr => pr.id === k.produkId)
      return s + (p ? p.harga_jual * k.qty : 0)
    }, 0)
  }

  function validate() {
    if (!form.nama.trim()) return 'Nama paket wajib diisi'
    if (!form.hargaPaket || isNaN(Number(form.hargaPaket)) || Number(form.hargaPaket) <= 0) return 'Harga paket harus angka positif'
    if (form.komponen.length < 2) return 'Paket harus memiliki minimal 2 komponen'
    for (const k of form.komponen) {
      if (!k.produkId) return 'Semua komponen harus dipilih produknya'
      if (!k.qty || k.qty < 1) return 'Qty minimal 1 untuk setiap komponen'
    }
    return ''
  }

  function handleSave() {
    const err = validate()
    if (err) { setError(err); return }
    setError('')

    const komponen: KomponenBundle[] = form.komponen.map(k => ({
      produkId: k.produkId,
      nama: k.nama,
      qty: k.qty,
    }))

    if (modal?.mode === 'edit' && modal.bundle) {
      const idx = db.produkBundling.findIndex(b => b.id === modal.bundle!.id)
      if (idx !== -1) {
        db.produkBundling[idx] = {
          ...db.produkBundling[idx],
          nama: form.nama.trim(),
          hargaPaket: Number(form.hargaPaket),
          komponen,
          isActive: form.isActive,
        }
      }
    } else {
      db.produkBundling.push({
        id: generateId('bundle'),
        nama: form.nama.trim(),
        hargaPaket: Number(form.hargaPaket),
        komponen,
        isActive: form.isActive,
        createdAt: new Date().toISOString(),
      })
    }

    persistDb()
    setModal(null)
    forceRender(n => n + 1)
  }

  function handleNonaktifkan(id: string) {
    const idx = db.produkBundling.findIndex(b => b.id === id)
    if (idx !== -1) { db.produkBundling[idx].isActive = false; persistDb(); forceRender(n => n + 1) }
  }

  const hargaNormal = calcHargaNormal()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
            <Package className="w-4 h-4" /> Produk Bundling / Paket
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Buat paket produk dengan harga spesial</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-1.5 bg-primary-600 text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Buat Paket
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        {db.produkBundling.map(b => (
          <div key={b.id} className={`bg-white border rounded-xl p-4 space-y-3 ${b.isActive ? 'border-gray-200' : 'border-gray-100 opacity-60'}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-gray-900">{b.nama}</p>
                <p className="text-lg font-bold text-primary-600">{formatRupiah(b.hargaPaket)}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${b.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {b.isActive ? 'Aktif' : 'Nonaktif'}
              </span>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1.5">Komponen:</p>
              <div className="space-y-1">
                {b.komponen.map((k, i) => {
                  const produk = db.produk.find(p => p.id === k.produkId)
                  return (
                    <div key={i} className="flex justify-between text-xs text-gray-700">
                      <span>• {k.nama || produk?.nama} × {k.qty}</span>
                      <span className="text-gray-400">{produk ? formatRupiah(produk.harga_jual * k.qty) : ''}</span>
                    </div>
                  )
                })}
              </div>
              {(() => {
                const normal = b.komponen.reduce((s, k) => {
                  const p = db.produk.find(pr => pr.id === k.produkId)
                  return s + (p ? p.harga_jual * k.qty : 0)
                }, 0)
                const hemat = normal - b.hargaPaket
                return normal > 0 ? (
                  <div className="mt-2 text-xs text-gray-400">
                    Harga normal: {formatRupiah(normal)}
                    {hemat > 0 && <span className="ml-1 text-green-600 font-medium">(hemat {formatRupiah(hemat)})</span>}
                  </div>
                ) : null
              })()}
            </div>
            <div className="flex items-center gap-2 pt-1 border-t border-gray-100">
              <button onClick={() => openEdit(b)}
                className="text-xs text-gray-500 hover:text-primary-600">Edit</button>
              {b.isActive && (
                <button onClick={() => handleNonaktifkan(b.id)}
                  className="text-xs text-red-500 hover:text-red-700 flex items-center gap-0.5">
                  <X className="w-3 h-3" /> Nonaktifkan
                </button>
              )}
            </div>
          </div>
        ))}
        {db.produkBundling.length === 0 && (
          <div className="col-span-2 text-center py-12 text-sm text-gray-400">Belum ada paket bundling.</div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <p className="font-bold text-gray-900">{modal.mode === 'add' ? 'Buat Paket Baru' : 'Edit Paket'}</p>
              <button onClick={() => setModal(null)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-700">Nama Paket</label>
                  <input value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
                    placeholder="Contoh: Paket Sarapan Hemat"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-400" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">Harga Paket (Rp)</label>
                  <input type="number" value={form.hargaPaket}
                    onChange={e => setForm(f => ({ ...f, hargaPaket: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-400" />
                  {hargaNormal > 0 && (
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      Harga normal: {formatRupiah(hargaNormal)}
                      {Number(form.hargaPaket) > 0 && Number(form.hargaPaket) < hargaNormal && (
                        <span className="ml-1 text-green-600">hemat {formatRupiah(hargaNormal - Number(form.hargaPaket))}</span>
                      )}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-gray-700">Komponen Paket</label>
                  <button onClick={addKomponen}
                    className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700">
                    <Plus className="w-3.5 h-3.5" /> Tambah
                  </button>
                </div>
                <div className="space-y-2">
                  {form.komponen.map((k, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <select value={k.produkId}
                        onChange={e => updateKomponen(i, 'produkId', e.target.value)}
                        className="flex-1 border border-gray-200 rounded-lg px-2.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary-400">
                        <option value="">Pilih produk...</option>
                        {db.produk.filter(p => p.aktif).map(p => (
                          <option key={p.id} value={p.id}>{p.nama} ({p.outlet_id === 'outlet-001' ? 'Kantin' : 'Koperasi'})</option>
                        ))}
                      </select>
                      <input type="number" min="1" value={k.qty}
                        onChange={e => updateKomponen(i, 'qty', e.target.value)}
                        className="w-16 border border-gray-200 rounded-lg px-2 py-2 text-xs text-center focus:outline-none focus:ring-1 focus:ring-primary-400" />
                      <button onClick={() => removeKomponen(i)}
                        className="text-gray-400 hover:text-red-500 shrink-0">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {form.komponen.length === 0 && (
                    <p className="text-xs text-gray-400 text-center py-2 border border-dashed border-gray-200 rounded-lg">
                      Belum ada komponen. Klik "Tambah" untuk mulai.
                    </p>
                  )}
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
                  className="w-4 h-4 rounded border-gray-300 text-primary-600" />
                <span className="text-sm text-gray-700">Aktif</span>
              </label>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {error}
              </div>
            )}

            <div className="flex gap-2">
              <button onClick={() => setModal(null)}
                className="flex-1 border border-gray-200 rounded-xl py-2.5 text-sm text-gray-600 hover:bg-gray-50">Batal</button>
              <button onClick={handleSave}
                className="flex-1 bg-primary-600 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-primary-700 flex items-center justify-center gap-1">
                <Check className="w-4 h-4" /> Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
