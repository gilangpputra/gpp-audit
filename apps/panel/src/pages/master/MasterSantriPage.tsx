import { useState } from 'react'
import { Search, BookOpen, Plus } from 'lucide-react'
import { db, formatTanggal } from '@shared/index'
import type { MasterSantri } from '@shared/types'
import { MasterSantriDetailModal } from './MasterSantriDetailModal'
import { TambahSantriModal } from './MasterSantriFormModals'

export const STATUS_COLOR: Record<string, string> = {
  AKTIF:        'bg-green-100 text-green-700',
  CUTI:         'bg-purple-50 text-purple-600',
  DISKORSING:   'bg-orange-50 text-orange-600',
  DITANGGUHKAN: 'bg-gray-100 text-gray-600',
  LULUS:        'bg-blue-50 text-blue-600',
  ALUMNI:       'bg-blue-50 text-blue-600',
  PINDAH:       'bg-amber-50 text-amber-600',
  DIKELUARKAN:  'bg-red-50 text-red-600',
}

export const STATUS_LABEL: Record<string, string> = {
  AKTIF: 'Aktif', CUTI: 'Cuti', DISKORSING: 'Diskorsing',
  DITANGGUHKAN: 'Ditangguhkan', LULUS: 'Lulus',
  ALUMNI: 'Alumni', PINDAH: 'Pindah', DIKELUARKAN: 'Dikeluarkan',
}

export function MasterSantriPage() {
  const [search, setSearch] = useState('')
  const [filterLembaga, setFilterLembaga] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [selected, setSelected] = useState<MasterSantri | null>(null)
  const [showTambah, setShowTambah] = useState(false)

  const rows = db.masterSantri.filter(s => {
    if (filterLembaga && s.lembaga_id !== filterLembaga) return false
    if (filterStatus && s.status !== filterStatus) return false
    if (search) {
      const q = search.toLowerCase()
      return (
        s.nama_lengkap.toLowerCase().includes(q) ||
        s.nis.includes(q) ||
        s.nik.includes(q)
      )
    }
    return true
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Buku Induk Santri</h1>
          <p className="text-sm text-gray-500">{rows.length} santri ditampilkan</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs bg-primary-50 text-primary-700 font-semibold px-3 py-1.5 rounded-full">
            <BookOpen className="w-3.5 h-3.5" />
            {db.masterSantri.filter(s => s.status === 'AKTIF').length} Aktif
          </div>
          <button
            onClick={() => setShowTambah(true)}
            className="flex items-center gap-1.5 text-xs bg-primary-600 text-white font-semibold px-3 py-1.5 rounded-full hover:bg-primary-700 transition-colors">
            <Plus className="w-3.5 h-3.5" />
            Tambah Santri
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari nama, NIS, NIK..."
            className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <select value={filterLembaga} onChange={e => setFilterLembaga(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">Semua Lembaga</option>
          {db.lembaga.map(l => <option key={l.id} value={l.id}>{l.singkatan}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">Semua Status</option>
          {Object.entries(STATUS_LABEL).map(([val, lbl]) => (
            <option key={val} value={val}>{lbl}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">NIS</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Nama Santri</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 hidden md:table-cell">Lembaga / Kelas</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 hidden lg:table-cell">Kamar</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3 hidden lg:table-cell">Masuk</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Kelengkapan</th>
                <th className="text-left text-xs text-gray-500 font-medium px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center text-gray-400 py-10 text-sm">
                    Belum ada data santri.
                  </td>
                </tr>
              ) : rows.map(s => {
                const lembaga = db.lembaga.find(l => l.id === s.lembaga_id)
                const fase2ok = !!(s.foto && s.akta_kelahiran && s.kartu_keluarga)
                const fase3ok = !!(s.golongan_darah && s.kontak_darurat)
                return (
                  <tr key={s.id}
                    className="hover:bg-gray-50 cursor-pointer"
                    onClick={() => setSelected(s)}>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{s.nis}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{s.nama_lengkap}</p>
                      <p className="text-xs text-gray-400">
                        {s.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'} · {s.tempat_lahir}
                      </p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <p className="font-medium text-gray-800">{lembaga?.singkatan}</p>
                      <p className="text-xs text-gray-400">Kelas {s.kelas}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs hidden lg:table-cell">
                      {s.kamar_asrama ?? '-'}
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs hidden lg:table-cell">
                      {formatTanggal(s.tanggal_masuk)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-0.5">
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded w-fit ${fase2ok ? 'bg-green-50 text-green-600' : 'bg-yellow-50 text-yellow-600'}`}>
                          {fase2ok ? '✓ Dok' : '⚠ Dok'}
                        </span>
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded w-fit ${fase3ok ? 'bg-green-50 text-green-600' : 'bg-yellow-50 text-yellow-600'}`}>
                          {fase3ok ? '✓ Kes' : '⚠ Kes'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_COLOR[s.status] ?? 'bg-gray-100 text-gray-600'}`}>
                        {STATUS_LABEL[s.status] ?? s.status}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <MasterSantriDetailModal
          santri={selected}
          onClose={() => setSelected(null)}
          onUpdated={setSelected}
        />
      )}
      {showTambah && (
        <TambahSantriModal
          onClose={() => setShowTambah(false)}
          onSaved={s => { setShowTambah(false); setSelected(s) }}
        />
      )}
    </div>
  )
}
