import { useState } from 'react'
import { useBoardingStore } from '../../../store/boardingStore'
import { db } from '@shared/index'
import { Users, CheckCircle, XCircle, Clock } from 'lucide-react'
import type { PresensiKegiatan } from '@shared/types'

const STATUS_COLOR: Record<PresensiKegiatan['status'], string> = {
  HADIR: 'bg-green-100 text-green-700',
  TIDAK_HADIR: 'bg-red-100 text-red-700',
  IZIN: 'bg-yellow-100 text-yellow-700',
}
const STATUS_ICON: Record<PresensiKegiatan['status'], React.ElementType> = {
  HADIR: CheckCircle,
  TIDAK_HADIR: XCircle,
  IZIN: Clock,
}

export function PresensiKegiatanPage() {
  const { getKegiatanByAsrama, getPresensiByKegiatan, bulkUpsertPresensi } = useBoardingStore()
  const [filterAsrama, setFilterAsrama] = useState(db.asrama[0]?.id ?? '')
  const [selectedKeg, setSelectedKeg] = useState<string | null>(null)
  const [, forceUpdate] = useState(0)

  const kegiatanList = getKegiatanByAsrama(filterAsrama).filter(k => k.status === 'BERLANGSUNG' || k.status === 'SELESAI')
  const kegiatan = kegiatanList.find(k => k.id === selectedKeg)

  const santriAsrama = db.alokasiKamar
    .filter(a => a.asramaId === filterAsrama && a.status === 'AKTIF')
    .map(a => db.masterSantri.find(s => s.id === a.santriId))
    .filter(Boolean)

  const presensiList = selectedKeg ? getPresensiByKegiatan(selectedKeg) : []

  function getStatusSantri(santriId: string): PresensiKegiatan['status'] {
    return presensiList.find(p => p.santriId === santriId)?.status ?? 'TIDAK_HADIR'
  }

  function handleToggle(santriId: string) {
    if (!selectedKeg) return
    const current = getStatusSantri(santriId)
    const next: PresensiKegiatan['status'] = current === 'HADIR' ? 'TIDAK_HADIR' : current === 'TIDAK_HADIR' ? 'IZIN' : 'HADIR'
    bulkUpsertPresensi(selectedKeg, [{ santriId, status: next }])
    forceUpdate(n => n + 1)
  }

  function handleHadirSemua() {
    if (!selectedKeg) return
    const entries = santriAsrama.map(s => s && ({ santriId: s.id, status: 'HADIR' as const })).filter(Boolean) as { santriId: string; status: 'HADIR' }[]
    bulkUpsertPresensi(selectedKeg, entries)
    forceUpdate(n => n + 1)
  }

  const hadirCount = presensiList.filter(p => p.status === 'HADIR').length
  const izinCount = presensiList.filter(p => p.status === 'IZIN').length
  const tidakHadirCount = santriAsrama.length - hadirCount - izinCount

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Presensi Kegiatan</h1>
        <p className="text-sm text-gray-500">Input kehadiran santri dalam kegiatan asrama</p>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-600">Asrama:</label>
          <select value={filterAsrama} onChange={e => { setFilterAsrama(e.target.value); setSelectedKeg(null) }}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm">
            {db.asrama.filter(a => a.isAktif).map(a => <option key={a.id} value={a.id}>{a.nama}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-600">Kegiatan:</label>
          <select value={selectedKeg ?? ''} onChange={e => setSelectedKeg(e.target.value || null)}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm min-w-48">
            <option value="">-- Pilih Kegiatan --</option>
            {kegiatanList.map(k => <option key={k.id} value={k.id}>{k.nama} ({k.tanggal})</option>)}
          </select>
        </div>
      </div>

      {selectedKeg && kegiatan && (
        <>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Hadir', value: hadirCount, color: 'text-green-600', bg: 'bg-green-50' },
              { label: 'Izin', value: izinCount, color: 'text-yellow-600', bg: 'bg-yellow-50' },
              { label: 'Tidak Hadir', value: tidakHadirCount, color: 'text-red-600', bg: 'bg-red-50' },
            ].map(card => (
              <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-3 text-center">
                <p className="text-xs text-gray-500 mb-1">{card.label}</p>
                <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-gray-200">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-semibold text-gray-700">{santriAsrama.length} santri</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-500">
                <span>Klik nama untuk toggle: Hadir → Tidak Hadir → Izin</span>
                <button onClick={handleHadirSemua} className="text-xs text-primary-600 hover:underline font-medium">Hadir Semua</button>
              </div>
            </div>
            <div className="divide-y divide-gray-50">
              {santriAsrama.map(s => {
                if (!s) return null
                const status = getStatusSantri(s.id)
                const Icon = STATUS_ICON[status]
                return (
                  <button key={s.id} onClick={() => handleToggle(s.id)}
                    className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 text-left">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{s.nama_lengkap}</p>
                      <p className="text-xs text-gray-400">{s.kelas}</p>
                    </div>
                    <span className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLOR[status]}`}>
                      <Icon className="w-3.5 h-3.5" />
                      {status.replace('_', ' ')}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </>
      )}

      {!selectedKeg && (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
          <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">Pilih kegiatan untuk input presensi</p>
          {kegiatanList.length === 0 && <p className="text-xs mt-1">Belum ada kegiatan berlangsung atau selesai di asrama ini</p>}
        </div>
      )}
    </div>
  )
}
