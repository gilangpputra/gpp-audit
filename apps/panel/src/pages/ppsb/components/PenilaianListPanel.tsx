import { useState } from 'react'
import { Search } from 'lucide-react'
import { db, formatTanggalPendek } from '@shared/index'
import type { KomponenUjian } from '@shared/types'

type ValueBadge = 'belum' | 'draft' | 'final'

function getValueBadge(pendId: string, komponenIds: string[]): ValueBadge {
  const hasil = db.hasilUjian.find(h => h.pendaftaran_id === pendId)
  if (!hasil || !hasil.nilaiPerKomponen) return 'belum'
  const hasAny = komponenIds.some(id => hasil.nilaiPerKomponen![id] != null)
  if (!hasAny) return 'belum'
  if (hasil.status === 'FINAL') return 'final'
  return 'draft'
}

interface Props {
  mode: 'penguji' | 'panitia'
  komponenUser: KomponenUjian[] // komponen yang di-assign ke user ini (penguji mode)
  selectedId: string | null
  onSelect: (pendId: string) => void
}

export function PenilaianListPanel({ mode, komponenUser, selectedId, onSelect }: Props) {
  const [search, setSearch] = useState('')

  const komponenIds = komponenUser.map(k => k.id)
  const gelombangIds = [...new Set(komponenUser.map(k => k.gelombangId))]

  const rows = db.pendaftaran
    .filter(p => ['UJIAN_DIJADWALKAN', 'UJIAN_SELESAI'].includes(p.status))
    .filter(p => mode === 'penguji' ? gelombangIds.includes(p.gelombang_id) : true)
    .filter(p => {
      if (!search) return true
      const cs = db.calonSantri.find(c => c.id === p.calon_santri_id)
      return cs?.nama_lengkap.toLowerCase().includes(search.toLowerCase())
    })
    .map(p => ({
      p,
      cs: db.calonSantri.find(c => c.id === p.calon_santri_id),
      badge: getValueBadge(p.id, mode === 'penguji' ? komponenIds : db.komponenUjian.filter(k => k.gelombangId === p.gelombang_id).map(k => k.id)),
    }))

  return (
    <div className="flex flex-col h-full border-r border-gray-100">
      <div className="px-4 py-3 border-b border-gray-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari nama peserta..."
            className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {rows.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-10">Tidak ada peserta ujian.</p>
        ) : (
          rows.map(({ p, cs, badge }) => (
            <button
              key={p.id}
              onClick={() => onSelect(p.id)}
              className={`w-full text-left px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors ${selectedId === p.id ? 'bg-primary-50 border-l-2 border-l-primary-600' : ''}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{cs?.nama_lengkap ?? '-'}</p>
                  <p className="text-xs text-gray-400">{p.nomor_pendaftaran} · {formatTanggalPendek(p.tanggal_daftar)}</p>
                </div>
                <ValueBadgeChip badge={badge} />
              </div>
            </button>
          ))
        )}
      </div>
      <div className="px-4 py-2 border-t border-gray-100">
        <p className="text-xs text-gray-400">{rows.length} peserta</p>
      </div>
    </div>
  )
}

function ValueBadgeChip({ badge }: { badge: ValueBadge }) {
  if (badge === 'final') return (
    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-700 shrink-0">Final</span>
  )
  if (badge === 'draft') return (
    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 shrink-0">Draft</span>
  )
  return (
    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 shrink-0">Belum Dinilai</span>
  )
}
