import { useState } from 'react'
import { db, formatRupiah } from '@shared/index'
import { useCommerceStore } from '../../../store/commerceStore'
import type { KategoriProduk } from '@shared/types'
import { Plus, X, Package } from 'lucide-react'

const KATEGORI_OPTIONS: KategoriProduk[] = ['MAKANAN', 'MINUMAN', 'KEBERSIHAN', 'ALAT_TULIS', 'LAINNYA']
const SATUAN_OPTIONS = ['PCS', 'KG', 'LITER', 'LUSIN'] as const

interface ProdukForm {
  nama: string
  kategori: KategoriProduk
  outlet_id: string
  harga_beli: string
  harga_jual: string
  stok: string
  stok_minimum: string
  satuan: 'PCS' | 'KG' | 'LITER' | 'LUSIN'
  isConsignment: boolean
  mitraId: string
  komisiPersen: string
  resepProduksiId: string
}

const EMPTY_FORM: ProdukForm = {
  nama: '', kategori: 'MAKANAN', outlet_id: 'outlet-001',
  harga_beli: '', harga_jual: '', stok: '', stok_minimum: '10',
  satuan: 'PCS', isConsignment: false, mitraId: '', komisiPersen: '20',
  resepProduksiId: '',
}

export function ProdukPage() {
  const { addProduk, updateProduk } = useCommerceStore()
  const [filterOutlet, setFilterOutlet] = useState('')
  const [filterKategori, setFilterKategori] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<ProdukForm>(EMPTY_FORM)
  const [, forceUpdate] = useState(0)

  const produkList = db.produk.filter(p => {
    if (filterOutlet && p.outlet_id !== filterOutlet) return false
    if (filterKategori && p.kategori !== filterKategori) return false
    return true
  })

  function openAdd() {
    setEditId(null)
    setForm({ ...EMPTY_FORM, outlet_id: db.outlet[0]?.id ?? 'outlet-001' })
    setShowModal(true)
  }

  function openEdit(id: string) {
    const p = db.produk.find(x => x.id === id)
    if (!p) return
    setEditId(id)
    setForm({
      nama: p.nama,
      kategori: (p.kategori as KategoriProduk) ?? 'MAKANAN',
      outlet_id: p.outlet_id,
      harga_beli: String(p.harga_beli ?? ''),
      harga_jual: String(p.harga_jual),
      stok: String(p.stok),
      stok_minimum: String(p.stok_minimum ?? 10),
      satuan: p.satuan ?? 'PCS',
      isConsignment: p.isConsignment ?? false,
      mitraId: p.mitraId ?? '',
      komisiPersen: String(p.komisiPersen ?? 20),
      resepProduksiId: p.resepProduksiId ?? '',
    })
    setShowModal(true)
  }

  function handleSave() {
    if (!form.nama.trim() || !form.harga_jual || !form.outlet_id) return
    const data = {
      nama: form.nama,
      kategori: form.kategori,
      outlet_id: form.outlet_id,
      harga_beli: form.harga_beli ? parseInt(form.harga_beli) : undefined,
      harga_jual: parseInt(form.harga_jual),
      stok: parseInt(form.stok || '0'),
      stok_minimum: parseInt(form.stok_minimum || '10'),
      satuan: form.satuan,
      aktif: true,
      isConsignment: form.isConsignment,
      mitraId: form.isConsignment ? form.mitraId : undefined,
      komisiPersen: form.isConsignment ? parseInt(form.komisiPersen) : undefined,
      resepProduksiId: form.resepProduksiId || undefined,
    }
    if (editId) {
      updateProduk(editId, data)
    } else {
      addProduk(data)
    }
    setShowModal(false)
    forceUpdate(n => n + 1)
  }

  return (
    <div className="space-y-4">
      {/* Header + filters */}
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div>
          <h2 className="text-base font-bold text-gray-900">Manajemen Produk</h2>
          <p className="text-xs text-gray-500 mt-0.5">{produkList.length} produk ditemukan</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select value={filterOutlet} onChange={e => setFilterOutlet(e.target.value)}
            className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs bg-white focus:outline-none">
            <option value="">Semua Outlet</option>
            {db.outlet.map(o => <option key={o.id} value={o.id}>{o.nama}</option>)}
          </select>
          <select value={filterKategori} onChange={e => setFilterKategori(e.target.value)}
            className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs bg-white focus:outline-none">
            <option value="">Semua Kategori</option>
            {KATEGORI_OPTIONS.map(k => <option key={k} value={k}>{k}</option>)}
          </select>
          <button onClick={openAdd}
            className="flex items-center gap-1.5 bg-primary-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-primary-700 transition-colors">
            <Plus className="w-3.5 h-3.5" />
            Tambah Produk
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Produk</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 hidden md:table-cell">Outlet</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 hidden md:table-cell">Kategori</th>
                <th className="text-right text-xs text-gray-500 font-medium px-4 py-3">Harga Jual</th>
                <th className="text-center text-xs text-gray-500 font-medium px-4 py-3">Stok</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {produkList.map(p => {
                const outletData = db.outlet.find(o => o.id === p.outlet_id)
                const isLow = p.stok <= (p.stok_minimum ?? 10)
                return (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Package className={`w-4 h-4 shrink-0 ${isLow ? 'text-amber-400' : 'text-gray-300'}`} />
                        <div>
                          <p className="font-medium text-gray-900">{p.nama}</p>
                          <div className="flex items-center gap-1 mt-0.5">
                            {p.isConsignment && (
                              <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full font-medium">Titipan</span>
                            )}
                            {isLow && (
                              <span className="text-[10px] text-amber-600">⚠ Stok rendah</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 hidden md:table-cell">{outletData?.nama ?? '-'}</td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{p.kategori}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-900">{formatRupiah(p.harga_jual)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`font-bold ${p.stok === 0 ? 'text-red-600' : isLow ? 'text-amber-600' : 'text-gray-900'}`}>
                        {p.stok}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => openEdit(p.id)}
                        className="text-xs text-primary-600 hover:underline font-medium">
                        Edit
                      </button>
                    </td>
                  </tr>
                )
              })}
              {produkList.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-sm text-gray-400 py-8">Tidak ada produk ditemukan.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md z-10 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900 text-sm">{editId ? 'Edit Produk' : 'Tambah Produk'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-5 py-4 space-y-3 overflow-y-auto">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Nama Produk <span className="text-red-500">*</span></label>
                <input value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                  placeholder="Nama produk..." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Outlet <span className="text-red-500">*</span></label>
                  <select value={form.outlet_id} onChange={e => setForm(f => ({ ...f, outlet_id: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-2 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-400">
                    {db.outlet.map(o => <option key={o.id} value={o.id}>{o.nama}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Kategori</label>
                  <select value={form.kategori} onChange={e => setForm(f => ({ ...f, kategori: e.target.value as KategoriProduk }))}
                    className="w-full border border-gray-300 rounded-lg px-2 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-400">
                    {KATEGORI_OPTIONS.map(k => <option key={k} value={k}>{k}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Harga Beli</label>
                  <input type="number" value={form.harga_beli} onChange={e => setForm(f => ({ ...f, harga_beli: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                    placeholder="0" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Harga Jual <span className="text-red-500">*</span></label>
                  <input type="number" value={form.harga_jual} onChange={e => setForm(f => ({ ...f, harga_jual: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                    placeholder="0" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Stok</label>
                  <input type="number" value={form.stok} onChange={e => setForm(f => ({ ...f, stok: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                    placeholder="0" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Stok Min</label>
                  <input type="number" value={form.stok_minimum} onChange={e => setForm(f => ({ ...f, stok_minimum: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                    placeholder="10" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Satuan</label>
                  <select value={form.satuan} onChange={e => setForm(f => ({ ...f, satuan: e.target.value as typeof form.satuan }))}
                    className="w-full border border-gray-300 rounded-lg px-2 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-400">
                    {SATUAN_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Link ke Resep Produksi (opsional)</label>
                <select value={form.resepProduksiId}
                  onChange={e => setForm(f => ({ ...f, resepProduksiId: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-2 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-400">
                  <option value="">— Tidak dilink —</option>
                  {db.resepProduksi.filter(r => r.isAktif).map(r => (
                    <option key={r.id} value={r.id}>{r.namaProduk}</option>
                  ))}
                </select>
                <p className="text-[10px] text-gray-400 mt-0.5">Saat terima bahan baku via Procurement, semua produk yang pakai resep ini stoknya ikut bertambah.</p>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="konsinyasi" checked={form.isConsignment}
                  onChange={e => setForm(f => ({ ...f, isConsignment: e.target.checked }))}
                  className="rounded" />
                <label htmlFor="konsinyasi" className="text-sm text-gray-700">Produk Konsinyasi (Titipan)</label>
              </div>
              {form.isConsignment && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Mitra <span className="text-red-500">*</span></label>
                    <select
                      value={form.mitraId}
                      onChange={e => {
                        const mitra = db.mitraKonsinyasi.find(m => m.id === e.target.value)
                        setForm(f => ({
                          ...f,
                          mitraId: e.target.value,
                          komisiPersen: mitra ? String(mitra.persentaseBagiHasil) : f.komisiPersen,
                        }))
                      }}
                      className="w-full border border-gray-300 rounded-lg px-2 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-400">
                      <option value="">Pilih mitra konsinyasi...</option>
                      {db.mitraKonsinyasi.filter(m => m.isActive).map(m => (
                        <option key={m.id} value={m.id}>{m.nama}</option>
                      ))}
                    </select>
                    {db.mitraKonsinyasi.filter(m => m.isActive).length === 0 && (
                      <p className="text-[10px] text-amber-600 mt-1">Belum ada mitra aktif. Tambah mitra di menu Konsinyasi → Mitra.</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Bagi Hasil (%)</label>
                    <input type="number" value={form.komisiPersen} onChange={e => setForm(f => ({ ...f, komisiPersen: e.target.value }))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                      placeholder="20" min="0" max="100" />
                    {form.mitraId && (
                      <p className="text-[10px] text-gray-400 mt-0.5">Auto-diisi dari data mitra. Ubah jika berbeda untuk produk ini.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="px-5 py-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
                Batal
              </button>
              <button onClick={handleSave}
                disabled={!form.nama.trim() || !form.harga_jual || !form.outlet_id}
                className="px-4 py-2 text-sm font-semibold bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors">
                {editId ? 'Simpan' : 'Tambah'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
