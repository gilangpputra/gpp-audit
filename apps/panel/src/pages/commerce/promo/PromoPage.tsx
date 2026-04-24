import { useState } from 'react'
import { Tag, Plus, Edit2, X, Check } from 'lucide-react'
import { db, generateId, persistDb, formatRupiah, formatTanggal } from '@shared/index'
import type { Promo, TipePromo } from '@shared/types'

type ModalState = { mode: 'add' } | { mode: 'edit'; promo: Promo } | null

function getStatus(p: Promo): { label: string; cls: string } {
  if (!p.isActive) return { label: 'Nonaktif', cls: 'bg-gray-100 text-gray-600' }
  const now = new Date()
  if (new Date(p.berlakuSampai) < now) return { label: 'Kadaluarsa', cls: 'bg-red-100 text-red-600' }
  return { label: 'Aktif', cls: 'bg-green-100 text-green-700' }
}

function formatNilai(p: Promo) {
  if (p.tipe === 'PERSEN') return `${p.nilai}%`
  if (p.tipe === 'NOMINAL') return formatRupiah(p.nilai)
  return `Voucher ${formatRupiah(p.nilai)}`
}

const tipeLabelMap: Record<TipePromo, string> = {
  PERSEN: 'Persen (%)',
  NOMINAL: 'Nominal (Rp)',
  VOUCHER: 'Voucher Kode',
}

interface FormState {
  nama: string
  tipe: TipePromo
  nilai: string
  kodeVoucher: string
  berlakuDari: string
  berlakuSampai: string
  minPembelian: string
  isActive: boolean
}

const emptyForm: FormState = {
  nama: '', tipe: 'PERSEN', nilai: '', kodeVoucher: '',
  berlakuDari: '2026-03-01', berlakuSampai: '2026-03-31',
  minPembelian: '0', isActive: true,
}

export function PromoPage() {
  const [modal, setModal] = useState<ModalState>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [error, setError] = useState('')
  const [, forceRender] = useState(0)

  function openAdd() {
    setForm(emptyForm)
    setError('')
    setModal({ mode: 'add' })
  }

  function openEdit(p: Promo) {
    setForm({
      nama: p.nama,
      tipe: p.tipe,
      nilai: String(p.nilai),
      kodeVoucher: p.kodeVoucher ?? '',
      berlakuDari: p.berlakuDari.slice(0, 10),
      berlakuSampai: p.berlakuSampai.slice(0, 10),
      minPembelian: String(p.minPembelian),
      isActive: p.isActive,
    })
    setError('')
    setModal({ mode: 'edit', promo: p })
  }

  function validate() {
    if (!form.nama.trim()) return 'Nama promo wajib diisi'
    if (!form.nilai || isNaN(Number(form.nilai)) || Number(form.nilai) <= 0) return 'Nilai harus angka positif'
    if (form.tipe === 'PERSEN' && Number(form.nilai) > 100) return 'Diskon persen max 100%'
    if (form.tipe === 'VOUCHER' && !form.kodeVoucher.trim()) return 'Kode voucher wajib diisi'
    if (!form.berlakuDari || !form.berlakuSampai) return 'Tanggal berlaku wajib diisi'
    if (form.berlakuDari > form.berlakuSampai) return 'Tanggal mulai harus sebelum tanggal selesai'
    return ''
  }

  function handleSave() {
    const err = validate()
    if (err) { setError(err); return }
    setError('')

    const data = {
      nama: form.nama.trim(),
      tipe: form.tipe,
      nilai: Number(form.nilai),
      kodeVoucher: form.tipe === 'VOUCHER' ? form.kodeVoucher.trim().toUpperCase() : null,
      berlakuDari: form.berlakuDari + 'T00:00:00Z',
      berlakuSampai: form.berlakuSampai + 'T23:59:59Z',
      produkIds: [] as string[],
      minPembelian: Number(form.minPembelian) || 0,
      isActive: form.isActive,
    }

    if (modal?.mode === 'edit') {
      const idx = db.promo.findIndex(p => p.id === modal.promo.id)
      if (idx !== -1) db.promo[idx] = { ...db.promo[idx], ...data }
    } else {
      db.promo.push({ ...data, id: generateId('promo'), createdAt: new Date().toISOString() })
    }

    persistDb()
    setModal(null)
    forceRender(n => n + 1)
  }

  function handleNonaktifkan(id: string) {
    const idx = db.promo.findIndex(p => p.id === id)
    if (idx !== -1) { db.promo[idx].isActive = false; persistDb(); forceRender(n => n + 1) }
  }

  const tipeOptions: TipePromo[] = ['PERSEN', 'NOMINAL', 'VOUCHER']

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
            <Tag className="w-4 h-4" /> Promo & Diskon
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Kelola promo, diskon, dan voucher untuk POS</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-1.5 bg-primary-600 text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Tambah Promo
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr className="text-left text-xs text-gray-500">
              <th className="px-4 py-2.5 font-medium">Nama</th>
              <th className="px-4 py-2.5 font-medium">Tipe</th>
              <th className="px-4 py-2.5 font-medium">Nilai</th>
              <th className="px-4 py-2.5 font-medium">Periode</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
              <th className="px-4 py-2.5 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {db.promo.map(p => {
              const st = getStatus(p)
              return (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{p.nama}</p>
                    {p.kodeVoucher && <p className="text-xs text-gray-400 font-mono">{p.kodeVoucher}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600">{tipeLabelMap[p.tipe]}</td>
                  <td className="px-4 py-3 font-semibold text-gray-900">{formatNilai(p)}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {formatTanggal(p.berlakuDari)} — {formatTanggal(p.berlakuSampai)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${st.cls}`}>{st.label}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(p)}
                        className="text-xs text-gray-500 hover:text-primary-600 flex items-center gap-1">
                        <Edit2 className="w-3.5 h-3.5" /> Edit
                      </button>
                      {p.isActive && (
                        <button onClick={() => handleNonaktifkan(p.id)}
                          className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1">
                          <X className="w-3.5 h-3.5" /> Nonaktifkan
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
            {db.promo.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-400">Belum ada promo.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <p className="font-bold text-gray-900">{modal.mode === 'add' ? 'Tambah Promo' : 'Edit Promo'}</p>
              <button onClick={() => setModal(null)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-700">Nama Promo</label>
                <input value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-400" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700">Tipe Promo</label>
                <div className="flex gap-2 mt-1">
                  {tipeOptions.map(t => (
                    <button key={t} onClick={() => setForm(f => ({ ...f, tipe: t }))}
                      className={`flex-1 py-1.5 rounded-lg border text-xs font-medium ${
                        form.tipe === t ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600'
                      }`}>{tipeLabelMap[t]}</button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-700">Nilai {form.tipe === 'PERSEN' ? '(%)' : '(Rp)'}</label>
                  <input type="number" value={form.nilai} onChange={e => setForm(f => ({ ...f, nilai: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-400" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">Min. Pembelian (Rp)</label>
                  <input type="number" value={form.minPembelian} onChange={e => setForm(f => ({ ...f, minPembelian: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-400" />
                </div>
              </div>
              {form.tipe === 'VOUCHER' && (
                <div>
                  <label className="text-xs font-medium text-gray-700">Kode Voucher</label>
                  <input value={form.kodeVoucher} onChange={e => setForm(f => ({ ...f, kodeVoucher: e.target.value.toUpperCase() }))}
                    placeholder="Contoh: RAMADHAN5K"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-400 font-mono" />
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-700">Berlaku Dari</label>
                  <input type="date" value={form.berlakuDari} onChange={e => setForm(f => ({ ...f, berlakuDari: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-400" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">Berlaku Sampai</label>
                  <input type="date" value={form.berlakuSampai} onChange={e => setForm(f => ({ ...f, berlakuSampai: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary-400" />
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
                  className="w-4 h-4 rounded border-gray-300 text-primary-600" />
                <span className="text-sm text-gray-700">Aktif</span>
              </label>
            </div>

            {error && <p className="text-xs text-red-500">{error}</p>}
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
