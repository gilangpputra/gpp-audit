import { useState, useMemo } from 'react'
import { AlertCircle } from 'lucide-react'
import { db } from '@shared/index'
import { useAuthSantri } from '../../store/authSantriStore'
import type { StatusAbsensi } from '@shared/types'

const STATUS_COLORS: Record<StatusAbsensi, string> = {
  HADIR:     'bg-emerald-100 text-emerald-700',
  SAKIT:     'bg-blue-100 text-blue-700',
  IZIN:      'bg-purple-100 text-purple-700',
  ALPHA:     'bg-red-100 text-red-700',
  TERLAMBAT: 'bg-amber-100 text-amber-700',
}

export function AbsensiSantriPage() {
  const { session } = useAuthSantri()
  const santri = session?.santri
  if (!santri) return null

  const today = new Date()
  const [selectedBulan, setSelectedBulan] = useState(today.getMonth() + 1)
  const [selectedTahun] = useState(today.getFullYear())

  const bulanOptions = useMemo(() => {
    const opts = []
    for (let i = 1; i <= 12; i++) opts.push(i)
    return opts
  }, [])

  const records = useMemo(() =>
    db.absensiRecord.filter(r => {
      if (r.santriId !== santri.id) return false
      const tgl = new Date(r.tanggal)
      return tgl.getMonth() + 1 === selectedBulan && tgl.getFullYear() === selectedTahun
    }).sort((a, b) => b.tanggal.localeCompare(a.tanggal)),
  [santri.id, selectedBulan, selectedTahun])

  const rekap = useMemo(() => {
    const r = { HADIR: 0, SAKIT: 0, IZIN: 0, ALPHA: 0, TERLAMBAT: 0 }
    records.forEach(rec => { r[rec.status]++ })
    return r
  }, [records])

  const totalHadir = rekap.HADIR + rekap.TERLAMBAT
  const persentase = records.length > 0 ? Math.round((totalHadir / records.length) * 100) : 0

  const bulanNama = new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(
    new Date(selectedTahun, selectedBulan - 1, 1)
  )

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-gray-900">Absensi</h1>
        <p className="text-sm text-gray-500">Rekap kehadiran {santri.nama_lengkap}</p>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3">
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide shrink-0">Bulan</label>
        <select
          value={selectedBulan}
          onChange={e => setSelectedBulan(Number(e.target.value))}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          {bulanOptions.map(b => (
            <option key={b} value={b}>
              {new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(new Date(selectedTahun, b - 1, 1))}
              {' '}{selectedTahun}
            </option>
          ))}
        </select>
      </div>

      {/* Alert jika < 80% */}
      {records.length > 0 && persentase < 80 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-700">Perhatian: Kehadiran Di Bawah 80%</p>
            <p className="text-xs text-red-600 mt-0.5">
              Kehadiran {bulanNama} saat ini {persentase}%. Harap tingkatkan kehadiran untuk menghindari sanksi akademik.
            </p>
          </div>
        </div>
      )}

      {/* Rekap cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {(['HADIR', 'SAKIT', 'IZIN', 'ALPHA', 'TERLAMBAT'] as StatusAbsensi[]).map(status => (
          <div key={status} className="bg-white rounded-xl border border-gray-100 p-3 text-center">
            <p className="text-2xl font-bold text-gray-800">{rekap[status]}</p>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[status]}`}>
              {status}
            </span>
          </div>
        ))}
      </div>

      {/* Persentase */}
      <div className="bg-white rounded-xl border border-gray-100 p-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-semibold text-gray-700">Persentase Kehadiran</p>
          <p className={`text-lg font-bold ${persentase >= 80 ? 'text-emerald-600' : persentase >= 60 ? 'text-amber-600' : 'text-red-600'}`}>
            {records.length > 0 ? `${persentase}%` : 'Belum ada data'}
          </p>
        </div>
        {records.length > 0 && (
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${persentase >= 80 ? 'bg-emerald-500' : persentase >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
              style={{ width: `${persentase}%` }}
            />
          </div>
        )}
      </div>

      {/* Tabel detail */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-700">Detail Absensi {bulanNama} {selectedTahun}</h2>
        </div>
        {records.length === 0 ? (
          <div className="py-10 text-center text-gray-400 text-sm">Tidak ada data absensi bulan ini.</div>
        ) : (
          <div className="divide-y divide-gray-50">
            {records.map(r => {
              const slot = db.slotJadwal.find(s => s.id === r.slotJadwalId)
              const pa = slot ? db.pengajaranAssignment.find(p => p.id === slot.pengajaranAssignmentId) : null
              const mapel = pa ? db.mataPelajaran.find(m => m.id === pa.mataPelajaranId) : null
              const tgl = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(new Date(r.tanggal))
              return (
                <div key={r.id} className="px-4 py-2.5 flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate">{mapel?.nama ?? 'Tidak diketahui'}</p>
                    <p className="text-xs text-gray-400">{tgl}{r.catatan ? ` — ${r.catatan}` : ''}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${STATUS_COLORS[r.status]}`}>
                    {r.status}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
