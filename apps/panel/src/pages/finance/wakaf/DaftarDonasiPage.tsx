import { useState } from 'react'
import { Plus, Search, Heart } from 'lucide-react'
import { db, formatRupiah, generateId, persistDb } from '@shared/index'
import type { DonasiWakaf } from '@shared/types'

const METODE_OPTIONS: DonasiWakaf['metodeBayar'][] = ['Tunai', 'Transfer', 'QRIS']

const METODE_BADGE: Record<string, string> = {
  Tunai:    'bg-green-100 text-green-700',
  Transfer: 'bg-blue-100 text-blue-700',
  QRIS:     'bg-purple-100 text-purple-700',
}

function CatatDonasiModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [programId, setProgramId] = useState(db.programWakaf[0]?.id ?? '')
  const [namaDonatur, setNama]    = useState('')
  const [nominal, setNominal]     = useState(0)
  const [metode, setMetode]       = useState<DonasiWakaf['metodeBayar']>('Tunai')
  const [catatan, setCatatan]     = useState('')
  const [error, setError]         = useState('')

  function handleSimpan() {
    if (!namaDonatur.trim()) { setError('Nama donatur wajib diisi'); return }
    if (nominal <= 0) { setError('Nominal harus lebih dari 0'); return }
    if (!programId) { setError('Pilih program terlebih dahulu'); return }

    const donasi: DonasiWakaf = {
      id: generateId('don'),
      programId,
      namaDonatur: namaDonatur.trim(),
      nominal,
      tanggal: new Date().toISOString().slice(0, 10),
      metodeBayar: metode,
      catatan: catatan.trim() || undefined,
    }
    db.donasiWakaf.push(donasi)

    // Update terkumpul di program
    const prog = db.programWakaf.find(p => p.id === programId)
    if (prog) {
      prog.terkumpul += nominal
      if (prog.terkumpul >= prog.target) prog.status = 'selesai'
    }

    persistDb()
    onSuccess()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Catat Donasi Baru</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
        </div>

        {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

        <div className="space-y-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Program Wakaf</label>
            <select
              value={programId}
              onChange={e => setProgramId(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300">
              {db.programWakaf.filter(p => p.status === 'aktif').map(p => (
                <option key={p.id} value={p.id}>{p.nama}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Nama Donatur</label>
            <input
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
              placeholder="Nama lengkap donatur"
              value={namaDonatur}
              onChange={e => setNama(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Nominal (Rp)</label>
            <input
              type="number"
              min={0}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
              placeholder="0"
              value={nominal || ''}
              onChange={e => setNominal(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Metode Pembayaran</label>
            <div className="flex gap-2">
              {METODE_OPTIONS.map(m => (
                <button key={m} onClick={() => setMetode(m)}
                  className={`flex-1 py-1.5 text-xs rounded-lg border transition-colors ${
                    metode === m ? 'border-primary-500 bg-primary-50 text-primary-700 font-medium' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}>
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Catatan (opsional)</label>
            <textarea
              rows={2}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none"
              placeholder="Pesan dari donatur, referensi transfer, dll."
              value={catatan}
              onChange={e => setCatatan(e.target.value)}
            />
          </div>
        </div>

        <div className="flex gap-2 justify-end pt-2">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Batal</button>
          <button onClick={handleSimpan} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-xl hover:bg-primary-700">
            Simpan Donasi
          </button>
        </div>
      </div>
    </div>
  )
}

export function DaftarDonasiPage() {
  const [, forceUpdate]   = useState(0)
  const [search, setSearch] = useState('')
  const [filterProgram, setFilter] = useState('semua')
  const [showModal, setShowModal]  = useState(false)

  const donasi = db.donasiWakaf
    .filter(d => {
      const q = search.toLowerCase()
      const matchSearch = !q || d.namaDonatur.toLowerCase().includes(q) || d.catatan?.toLowerCase().includes(q)
      const matchProg   = filterProgram === 'semua' || d.programId === filterProgram
      return matchSearch && matchProg
    })
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))

  const totalDonasi = donasi.reduce((s, d) => s + d.nominal, 0)

  function handleSuccess() {
    forceUpdate(n => n + 1)
    setShowModal(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Pencatatan Donasi</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Semua donasi yang masuk — {db.donasiWakaf.length} transaksi
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 px-3 py-2 text-sm bg-primary-600 text-white rounded-xl hover:bg-primary-700">
          <Plus className="w-4 h-4" /> Catat Donasi
        </button>
      </div>

      {/* Summary */}
      <div className="bg-primary-50 rounded-xl px-4 py-3 flex items-center gap-3">
        <Heart className="w-5 h-5 text-primary-600 shrink-0" />
        <div>
          <p className="text-xs text-primary-500">Total Donasi (filter aktif)</p>
          <p className="text-lg font-bold text-primary-700">{formatRupiah(totalDonasi)}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 w-52"
            placeholder="Cari nama donatur…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          value={filterProgram}
          onChange={e => setFilter(e.target.value)}
          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300">
          <option value="semua">Semua Program</option>
          {db.programWakaf.map(p => (
            <option key={p.id} value={p.id}>{p.nama}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">Tanggal</th>
              <th className="px-4 py-3 text-left">Donatur</th>
              <th className="px-4 py-3 text-left">Program</th>
              <th className="px-4 py-3 text-right">Nominal</th>
              <th className="px-4 py-3 text-center">Metode</th>
              <th className="px-4 py-3 text-left">Catatan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {donasi.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-gray-400 text-sm">
                  Belum ada donasi yang sesuai filter.
                </td>
              </tr>
            ) : donasi.map(d => {
              const prog = db.programWakaf.find(p => p.id === d.programId)
              return (
                <tr key={d.id} className="bg-white hover:bg-gray-50">
                  <td className="px-4 py-2.5 text-gray-600 whitespace-nowrap">{d.tanggal}</td>
                  <td className="px-4 py-2.5 font-medium text-gray-900">{d.namaDonatur}</td>
                  <td className="px-4 py-2.5 text-gray-600 text-xs">{prog?.nama ?? '-'}</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-gray-900">{formatRupiah(d.nominal)}</td>
                  <td className="px-4 py-2.5 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${METODE_BADGE[d.metodeBayar]}`}>
                      {d.metodeBayar}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-gray-500 text-xs max-w-xs truncate">{d.catatan ?? '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <CatatDonasiModal
          onClose={() => setShowModal(false)}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  )
}
