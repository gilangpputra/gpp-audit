import { useState } from 'react'
import { Search, Lock, X } from 'lucide-react'
import { db, persistDb } from '@shared/index'
import type { ChartOfAccount } from '@shared/types'

type TipeFilter = 'Semua' | ChartOfAccount['tipe']

const TIPE_OPTIONS: TipeFilter[] = ['Semua', 'Aset', 'Kewajiban', 'Ekuitas', 'Pendapatan', 'Beban', 'Dana Khusus']

const TIPE_BADGE: Record<string, string> = {
  Aset:         'bg-blue-100 text-blue-700',
  Kewajiban:    'bg-red-100 text-red-700',
  Ekuitas:      'bg-purple-100 text-purple-700',
  Pendapatan:   'bg-green-100 text-green-700',
  Beban:        'bg-orange-100 text-orange-700',
  'Dana Khusus':'bg-teal-100 text-teal-700',
}

const SALDO_BADGE: Record<string, string> = {
  Debit:  'bg-gray-100 text-gray-600',
  Kredit: 'bg-indigo-100 text-indigo-700',
}

export function CoaPage() {
  const [search, setSearch]   = useState('')
  const [tipe, setTipe]       = useState<TipeFilter>('Semua')
  const [editCoa, setEditCoa] = useState<ChartOfAccount | null>(null)
  const [editNama, setEditNama] = useState('')

  function handleSaveEdit() {
    if (!editCoa || !editNama.trim()) return
    const target = db.chartOfAccounts.find(c => c.id === editCoa.id)
    if (target) { target.nama = editNama.trim(); persistDb() }
    setEditCoa(null)
  }

  const items = db.chartOfAccounts.filter(coa => {
    const matchTipe   = tipe === 'Semua' || coa.tipe === tipe
    const q           = search.toLowerCase()
    const matchSearch = !q || coa.kode.includes(q) || coa.nama.toLowerCase().includes(q)
    return matchTipe && matchSearch
  })

  const grouped = TIPE_OPTIONS.filter(t => t !== 'Semua').map(t => ({
    tipe: t,
    items: items.filter(c => c.tipe === t),
  })).filter(g => g.items.length > 0)

  const displayList = tipe !== 'Semua'
    ? [{ tipe, items }]
    : grouped

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-gray-900">Chart of Accounts</h2>
        <p className="text-xs text-gray-500 mt-0.5">
          Struktur akun standar pesantren — {db.chartOfAccounts.length} akun terdaftar
        </p>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 w-56"
            placeholder="Cari kode atau nama akun…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex rounded-xl border border-gray-200 overflow-hidden">
          {TIPE_OPTIONS.map(t => (
            <button key={t}
              onClick={() => setTipe(t)}
              className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                tipe === t ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="text-xs text-gray-400 flex items-center gap-1.5">
        <Lock className="w-3 h-3" />
        Akun default tidak dapat dihapus. Edit hanya tersedia untuk akun non-default.
      </div>

      {/* COA table grouped by tipe */}
      <div className="space-y-4">
        {displayList.map(group => (
          <div key={group.tipe} className="rounded-xl border border-gray-100 overflow-hidden">
            <div className={`px-4 py-2 text-xs font-bold uppercase tracking-wide ${TIPE_BADGE[group.tipe] ?? 'bg-gray-100 text-gray-600'}`}>
              {group.tipe}
            </div>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 border-b border-gray-100">
                <tr>
                  <th className="px-4 py-2 text-left w-24">Kode</th>
                  <th className="px-4 py-2 text-left">Nama Akun</th>
                  <th className="px-4 py-2 text-center w-24">Level</th>
                  <th className="px-4 py-2 text-center w-28">Saldo Normal</th>
                  <th className="px-4 py-2 text-center w-24">Default</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {group.items.map(coa => (
                  <tr key={coa.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2.5 font-mono text-gray-700 font-medium">{coa.kode}</td>
                    <td className="px-4 py-2.5 text-gray-900">{coa.nama}</td>
                    <td className="px-4 py-2.5 text-center">
                      <span className="text-xs text-gray-500">{coa.level}</span>
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${SALDO_BADGE[coa.saldoNormal]}`}>
                        {coa.saldoNormal}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      {coa.isDefault
                        ? <span title="Akun default"><Lock className="w-3.5 h-3.5 text-gray-300 mx-auto" /></span>
                        : <button onClick={() => { setEditCoa(coa); setEditNama(coa.nama) }}
                            className="text-xs text-primary-600 hover:underline">Edit</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

        {displayList.every(g => g.items.length === 0) && (
          <div className="text-center py-12 text-gray-400 text-sm">
            Tidak ada akun yang cocok dengan filter.
          </div>
        )}
      </div>

      {editCoa && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Edit Akun — {editCoa.kode}</h2>
              <button onClick={() => setEditCoa(null)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="px-5 py-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Nama Akun</label>
                <input value={editNama} onChange={e => setEditNama(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
              </div>
              <p className="text-xs text-gray-400">Tipe akun dan kode tidak dapat diubah.</p>
            </div>
            <div className="flex gap-2 px-5 py-4 border-t border-gray-100">
              <button onClick={() => setEditCoa(null)} className="flex-1 py-2 rounded-xl border border-gray-200 text-sm text-gray-600">Batal</button>
              <button onClick={handleSaveEdit} disabled={!editNama.trim()}
                className="flex-1 py-2 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 disabled:opacity-50">Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
