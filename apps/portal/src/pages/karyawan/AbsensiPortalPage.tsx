import { useState, useMemo } from 'react'
import { useAuthKaryawan } from '../../store/authKaryawanStore'
import { db } from '@shared/index'
import { generateId, persistDb } from '@shared/index'
import type { AbsensiKaryawan } from '@shared/types'
import { Clock, LogIn, LogOut } from 'lucide-react'

const STATUS_COLOR: Record<string, string> = {
  HADIR: 'bg-green-100 text-green-700',
  TERLAMBAT: 'bg-amber-100 text-amber-700',
  TIDAK_HADIR: 'bg-red-100 text-red-600',
  IZIN: 'bg-blue-100 text-blue-700',
  SAKIT: 'bg-purple-100 text-purple-700',
  CUTI: 'bg-gray-100 text-gray-600',
}

export function AbsensiPortalPage() {
  const { session } = useAuthKaryawan()
  const kar = session?.karyawan
  const [absensi, setAbsensi] = useState(db.absensiKaryawan)
  const [feedback, setFeedback] = useState('')

  const today = new Date().toISOString().slice(0, 10)
  const nowTime = new Date().toTimeString().slice(0, 5)

  const myAbsensi = useMemo(() =>
    absensi.filter(a => a.karyawanId === kar?.id)
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal)),
    [absensi, kar?.id]
  )

  const todayAbsensi = myAbsensi.find(a => a.tanggal === today)

  function handleCheckIn() {
    if (!kar || todayAbsensi) return
    const jam = nowTime
    const status = jam > '07:30' ? 'TERLAMBAT' : 'HADIR'
    const baru: AbsensiKaryawan = {
      id: generateId('abs-kar'),
      karyawanId: kar.id,
      tanggal: today,
      jamMasuk: jam,
      status,
      keterangan: status === 'TERLAMBAT' ? `Terlambat masuk jam ${jam}` : undefined,
      dicatatOleh: kar.id,
      createdAt: new Date().toISOString(),
    }
    db.absensiKaryawan.push(baru)
    persistDb()
    setAbsensi([...db.absensiKaryawan])
    setFeedback(`Check-in berhasil pukul ${jam} — Status: ${status}`)
    setTimeout(() => setFeedback(''), 3000)
  }

  function handleCheckOut() {
    if (!kar || !todayAbsensi || todayAbsensi.jamKeluar) return
    const idx = db.absensiKaryawan.findIndex(a => a.id === todayAbsensi.id)
    if (idx === -1) return
    db.absensiKaryawan[idx] = { ...db.absensiKaryawan[idx], jamKeluar: nowTime }
    persistDb()
    setAbsensi([...db.absensiKaryawan])
    setFeedback(`Check-out berhasil pukul ${nowTime}`)
    setTimeout(() => setFeedback(''), 3000)
  }

  if (!kar) return null

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Absensi Saya</h1>
        <p className="text-sm text-gray-500 mt-0.5">Rekam kehadiran dan riwayat absensi</p>
      </div>

      {/* Check In/Out Card */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-semibold text-gray-700">Hari ini — {today}</span>
        </div>
        {todayAbsensi ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${STATUS_COLOR[todayAbsensi.status]}`}>
                {todayAbsensi.status}
              </span>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                {todayAbsensi.jamMasuk && <span>Masuk: <strong>{todayAbsensi.jamMasuk}</strong></span>}
                {todayAbsensi.jamKeluar && <span>Keluar: <strong>{todayAbsensi.jamKeluar}</strong></span>}
              </div>
            </div>
            {!todayAbsensi.jamKeluar && (
              <button onClick={handleCheckOut}
                className="flex items-center gap-2 bg-red-100 text-red-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-200">
                <LogOut className="w-4 h-4" /> Check-Out Sekarang
              </button>
            )}
          </div>
        ) : (
          <button onClick={handleCheckIn}
            className="flex items-center gap-2 bg-green-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-green-700">
            <LogIn className="w-4 h-4" /> Check-In Sekarang
          </button>
        )}
        {feedback && (
          <p className="mt-3 text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">{feedback}</p>
        )}
        <p className="text-xs text-gray-400 mt-3">Waktu saat ini: {nowTime} (Simulasi)</p>
      </div>

      {/* Riwayat */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
          <h2 className="text-sm font-semibold text-gray-700">Riwayat Absensi</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {myAbsensi.slice(0, 20).map(a => (
            <div key={a.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-sm font-medium text-gray-800">{a.tanggal}</p>
                <p className="text-xs text-gray-400">
                  {a.jamMasuk ? `Masuk ${a.jamMasuk}` : ''}
                  {a.jamKeluar ? ` · Keluar ${a.jamKeluar}` : ''}
                  {!a.jamMasuk && !a.jamKeluar ? 'Tidak ada catatan waktu' : ''}
                </p>
              </div>
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLOR[a.status]}`}>
                {a.status}
              </span>
            </div>
          ))}
          {myAbsensi.length === 0 && (
            <div className="text-center py-8 text-gray-400 text-sm">Belum ada riwayat absensi</div>
          )}
        </div>
      </div>
    </div>
  )
}
