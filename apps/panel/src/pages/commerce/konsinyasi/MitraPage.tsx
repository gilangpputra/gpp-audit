import { useState } from 'react'
import { Users, Plus, Edit2, PowerOff, Package, X, Download, FileText } from 'lucide-react'
import { db, generateId, persistDb, formatRupiah, formatTanggal } from '@shared/index'
import type { MitraKonsinyasi } from '@shared/types'
import PenerimaanKonsinyasiModal from './PenerimaanKonsinyasiModal'
import SettlementStatementModal from './SettlementStatementModal'

interface FormState {
  nama: string
  noHp: string
  alamat: string
  persentaseBagiHasil: string
}

const EMPTY_FORM: FormState = { nama: '', noHp: '', alamat: '', persentaseBagiHasil: '20' }

interface MitraFormModalProps {
  initial?: MitraKonsinyasi
  onSave: (data: FormState) => void
  onClose: () => void
}

function MitraFormModal({ initial, onSave, onClose }: MitraFormModalProps) {
  const [form, setForm] = useState<FormState>(
    initial
      ? { nama: initial.nama, noHp: initial.noHp, alamat: initial.alamat, persentaseBagiHasil: String(initial.persentaseBagiHasil) }
      : EMPTY_FORM
  )
  const [error, setError] = useState('')

  function set(field: keyof FormState, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
    setError('')
  }

  function handleSave() {
    if (!form.nama.trim()) { setError('Nama mitra wajib diisi.'); return }
    if (!form.noHp.trim()) { setError('No. HP wajib diisi.'); return }
    if (!form.alamat.trim()) { setError('Alamat wajib diisi.'); return }
    const persen = parseInt(form.persentaseBagiHasil, 10)
    if (!persen || persen < 1 || persen > 100) { setError('Persentase bagi hasil harus antara 1–100.'); return }
    onSave(form)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
        <h3 className="text-base font-semibold text-gray-900">
          {initial ? 'Edit Mitra' : 'Tambah Mitra Baru'}
        </h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Nama Mitra <span className="text-red-500">*</span></label>
            <input value={form.nama} onChange={e => set('nama', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Contoh: Bu Sari — Kue Tradisional" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">No. HP <span className="text-red-500">*</span></label>
            <input value={form.noHp} onChange={e => set('noHp', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="08xxxxxxxxxx" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Alamat <span className="text-red-500">*</span></label>
            <input value={form.alamat} onChange={e => set('alamat', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Jl. ..." />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Persentase Bagi Hasil (%)</label>
            <input type="number" min={1} max={100} value={form.persentaseBagiHasil}
              onChange={e => set('persentaseBagiHasil', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="20" />
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
        <div className="flex gap-2 pt-2">
          <button onClick={onClose}
            className="flex-1 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">
            Batal
          </button>
          <button onClick={handleSave}
            className="flex-1 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700">
            {initial ? 'Simpan Perubahan' : 'Tambah Mitra'}
          </button>
        </div>
      </div>
    </div>
  )
}

interface ConfirmNonaktifProps {
  mitra: MitraKonsinyasi
  onConfirm: () => void
  onClose: () => void
}

function ConfirmNonaktif({ mitra, onConfirm, onClose }: ConfirmNonaktifProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">
        <h3 className="text-base font-semibold text-gray-900">Nonaktifkan Mitra?</h3>
        <p className="text-sm text-gray-600">
          Anda akan menonaktifkan <strong>{mitra.nama}</strong>.
          {mitra.totalHutangKomisi > 0 && (
            <span className="block mt-2 text-amber-700 bg-amber-50 rounded-lg px-3 py-2 text-xs">
              Perhatian: Mitra ini masih memiliki hutang komisi{' '}
              <strong>{formatRupiah(mitra.totalHutangKomisi)}</strong>. Pastikan sudah diselesaikan sebelum menonaktifkan.
            </span>
          )}
        </p>
        <div className="flex gap-2">
          <button onClick={onClose}
            className="flex-1 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">
            Batal
          </button>
          <button onClick={onConfirm}
            className="flex-1 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700">
            Nonaktifkan
          </button>
        </div>
      </div>
    </div>
  )
}

function ProdukMitraPanel({ mitra, onClose }: { mitra: MitraKonsinyasi; onClose: () => void }) {
  const produkList = db.produk.filter(p => p.mitraId === mitra.id)
  const outletMap = Object.fromEntries(db.outlet.map(o => [o.id, o.nama]))

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-end">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-white w-full sm:w-96 h-full sm:h-auto sm:max-h-[80vh] sm:rounded-2xl shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h3 className="font-semibold text-gray-900 text-sm">Produk Konsinyasi</h3>
            <p className="text-xs text-gray-500 mt-0.5">{mitra.nama}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {produkList.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400 gap-2">
              <Package className="w-8 h-8 text-gray-300" />
              <p className="text-sm">Belum ada produk terdaftar dari mitra ini.</p>
              <p className="text-xs text-gray-400 text-center">Tambah produk dan pilih mitra ini di form Edit Produk.</p>
            </div>
          ) : (
            produkList.map(p => {
              const isLow = p.stok <= (p.stok_minimum ?? 10)
              return (
                <div key={p.id} className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{p.nama}</p>
                    <p className="text-xs text-gray-400">{outletMap[p.outlet_id] ?? '-'} · {p.kategori}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">{formatRupiah(p.harga_jual)}</p>
                    <p className={`text-xs font-medium ${p.stok === 0 ? 'text-red-600' : isLow ? 'text-amber-600' : 'text-gray-500'}`}>
                      Stok: {p.stok} {p.satuan ?? 'PCS'}
                      {isLow && ' ⚠'}
                    </p>
                  </div>
                </div>
              )
            })
          )}
        </div>
        <div className="px-5 py-3 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
          <p className="text-xs text-gray-400 text-center">{produkList.length} produk terdaftar dari mitra ini</p>
        </div>
      </div>
    </div>
  )
}

export function MitraPage() {
  const [showForm, setShowForm]           = useState(false)
  const [editTarget, setEditTarget]       = useState<MitraKonsinyasi | null>(null)
  const [nonaktifTarget, setNonaktifTarget] = useState<MitraKonsinyasi | null>(null)
  const [viewProdukMitra, setViewProdukMitra] = useState<MitraKonsinyasi | null>(null)
  const [settlementTarget, setSettlementTarget] = useState<MitraKonsinyasi | null>(null)
  const [penerimaanTarget, setPenerimaanTarget] = useState<MitraKonsinyasi | null>(null)
  const [, forceUpdate]                   = useState(0)

  const mitraList = [...db.mitraKonsinyasi].sort((a, b) =>
    (b.isActive ? 1 : 0) - (a.isActive ? 1 : 0)
  )

  function handleSave(form: FormState) {
    if (editTarget) {
      const m = db.mitraKonsinyasi.find(x => x.id === editTarget.id)
      if (m) {
        m.nama = form.nama.trim()
        m.noHp = form.noHp.trim()
        m.alamat = form.alamat.trim()
        m.persentaseBagiHasil = parseInt(form.persentaseBagiHasil, 10)
      }
    } else {
      const newMitra: MitraKonsinyasi = {
        id: generateId('mitra'),
        nama: form.nama.trim(),
        noHp: form.noHp.trim(),
        alamat: form.alamat.trim(),
        persentaseBagiHasil: parseInt(form.persentaseBagiHasil, 10),
        produkIds: [],
        totalHutangKomisi: 0,
        isActive: true,
        createdAt: new Date().toISOString(),
      }
      db.mitraKonsinyasi.push(newMitra)
    }
    persistDb()
    setShowForm(false)
    setEditTarget(null)
    forceUpdate(n => n + 1)
  }

  function handleNonaktifkan() {
    if (!nonaktifTarget) return
    const m = db.mitraKonsinyasi.find(x => x.id === nonaktifTarget.id)
    if (m) m.isActive = false
    persistDb()
    setNonaktifTarget(null)
    forceUpdate(n => n + 1)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Mitra Konsinyasi</h2>
          <p className="text-xs text-gray-500 mt-0.5">Kelola mitra yang menitipkan produk ke outlet pesantren</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setEditTarget(null); setShowForm(true) }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
            <Plus className="w-4 h-4" />
            Tambah Mitra
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {mitraList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400">
            <Users className="w-10 h-10 text-gray-300" />
            <p className="text-sm">Belum ada mitra konsinyasi</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr className="text-left text-xs text-gray-500">
                <th className="px-4 py-3 font-medium">Nama Mitra</th>
                <th className="px-4 py-3 font-medium">Kontak</th>
                <th className="px-4 py-3 font-medium">Bagi Hasil</th>
                <th className="px-4 py-3 font-medium text-right">Hutang Komisi</th>
                <th className="px-4 py-3 font-medium text-center">Produk</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {mitraList.map(m => {
                const jumlahProduk = db.produk.filter(p => p.mitraId === m.id).length
                return (
                <tr key={m.id} className={`hover:bg-gray-50 ${!m.isActive ? 'opacity-50' : ''}`}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{m.nama}</p>
                    <p className="text-xs text-gray-400 truncate max-w-[180px]">{m.alamat}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{m.noHp}</td>
                  <td className="px-4 py-3 text-gray-700">{m.persentaseBagiHasil}%</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">
                    {formatRupiah(m.totalHutangKomisi)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => setViewProdukMitra(m)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700 hover:bg-purple-200 transition-colors">
                      <Package className="w-3 h-3" />
                      {jumlahProduk}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                      m.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {m.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSettlementTarget(m)}
                        title="Settlement Statement"
                        className="flex items-center gap-1 px-2 py-1 text-xs bg-purple-50 text-purple-700 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors">
                        <FileText className="w-3 h-3" /> Settlement
                      </button>
                      {m.isActive && (
                        <button
                          onClick={() => setPenerimaanTarget(m)}
                          title="Terima Stok"
                          className="flex items-center gap-1 px-2 py-1 text-xs bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 transition-colors">
                          <Download className="w-3 h-3" /> Terima Stok
                        </button>
                      )}
                      <button onClick={() => { setEditTarget(m); setShowForm(true) }}
                        className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {m.isActive && (
                        <button onClick={() => setNonaktifTarget(m)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                          <PowerOff className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {showForm && (
        <MitraFormModal
          initial={editTarget ?? undefined}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditTarget(null) }}
        />
      )}

      {nonaktifTarget && (
        <ConfirmNonaktif
          mitra={nonaktifTarget}
          onConfirm={handleNonaktifkan}
          onClose={() => setNonaktifTarget(null)}
        />
      )}

      {viewProdukMitra && (
        <ProdukMitraPanel
          mitra={viewProdukMitra}
          onClose={() => setViewProdukMitra(null)}
        />
      )}

      {settlementTarget && (
        <SettlementStatementModal
          mitra={settlementTarget}
          onClose={() => setSettlementTarget(null)}
        />
      )}

      {penerimaanTarget && (
        <PenerimaanKonsinyasiModal
          mitra={penerimaanTarget}
          onClose={() => { setPenerimaanTarget(null); forceUpdate(n => n + 1) }}
        />
      )}

      {/* Riwayat Penerimaan Stok */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-2">Riwayat Penerimaan Stok</h3>
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          {db.penerimaanKonsinyasi.length === 0 ? (
            <div className="flex items-center justify-center py-10 text-gray-400 text-sm">
              Belum ada riwayat penerimaan stok.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr className="text-left text-xs text-gray-500">
                  <th className="px-4 py-3 font-medium">Tanggal</th>
                  <th className="px-4 py-3 font-medium">Mitra</th>
                  <th className="px-4 py-3 font-medium">Item</th>
                  <th className="px-4 py-3 font-medium text-right">Total Qty</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {[...db.penerimaanKonsinyasi].reverse().map(pk => {
                  const mitra = db.mitraKonsinyasi.find(m => m.id === pk.mitraId)
                  return (
                    <tr key={pk.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-600">{formatTanggal(pk.tanggal)}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{mitra?.nama ?? pk.mitraId}</td>
                      <td className="px-4 py-3 text-gray-600 text-xs">
                        {pk.items.map(i => `${i.namaProduk} (${i.jumlah})`).join(', ')}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-900">
                        {pk.items.reduce((s, i) => s + i.jumlah, 0)} pcs
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          pk.status === 'SELESAI' ? 'bg-green-100 text-green-700'
                          : pk.status === 'DIBATALKAN' ? 'bg-red-100 text-red-700'
                          : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {pk.status}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
