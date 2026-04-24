import { useMemo } from 'react'
import { BookOpen, Wallet, CalendarCheck, Star, Clock } from 'lucide-react'
import { db, formatRupiah } from '@shared/index'
import { useAuthSantri } from '../../store/authSantriStore'

const HARI_MAP: Record<number, string> = {
  0: 'MINGGU', 1: 'SENIN', 2: 'SELASA', 3: 'RABU', 4: 'KAMIS', 5: 'JUMAT', 6: 'SABTU',
}

export function DashboardSantriPage() {
  const { session } = useAuthSantri()
  const santri = session?.santri
  if (!santri) return null

  const today = new Date()
  const todayHari = HARI_MAP[today.getDay()] as string
  const todayStr = today.toISOString().split('T')[0]
  const bulanIni = today.getMonth() + 1
  const tahunIni = today.getFullYear()

  // Find kelas ID
  const kelas = useMemo(() => db.kelas.find(k => k.nama === santri.kelas), [santri.kelas])

  // Jadwal hari ini
  const jadwalHariIni = useMemo(() => {
    if (!kelas) return null
    const slots = db.slotJadwal.filter(s => s.kelasId === kelas.id && s.hari === todayHari && s.isActive)
    if (slots.length === 0) return null
    const slot = slots.sort((a, b) => a.jamKe - b.jamKe)[0]
    const pa = db.pengajaranAssignment.find(p => p.id === slot.pengajaranAssignmentId)
    const mapel = pa ? db.mataPelajaran.find(m => m.id === pa.mataPelajaranId) : null
    return mapel ? `${mapel.nama} — Jam ${slot.jamKe} (${slot.jamMulai})` : null
  }, [kelas, todayHari])

  // Saldo wallet
  const walletSantri = useMemo(() => db.wallet.find(w => w.santri_id === santri.id), [santri.id])

  // Kehadiran bulan ini
  const kehadiran = useMemo(() => {
    const records = db.absensiRecord.filter(r => {
      if (r.santriId !== santri.id) return false
      const tgl = new Date(r.tanggal)
      return tgl.getMonth() + 1 === bulanIni && tgl.getFullYear() === tahunIni
    })
    const hadir = records.filter(r => r.status === 'HADIR' || r.status === 'TERLAMBAT').length
    return records.length > 0 ? Math.round((hadir / records.length) * 100) : null
  }, [santri.id, bulanIni, tahunIni])

  // Hafalan terbaru
  const hafalanTerbaru = useMemo(() => {
    const records = db.setoranHafalan
      .filter(s => s.santriId === santri.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    return records[0] ?? null
  }, [santri.id])

  const namaHari = new Intl.DateTimeFormat('id-ID', { weekday: 'long' }).format(today)
  const tglDisplay = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(today)

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl p-5 text-white">
        <p className="text-emerald-100 text-sm mb-1">{namaHari}, {tglDisplay}</p>
        <h1 className="text-xl font-bold">Assalamu'alaikum, {santri.nama_lengkap.split(' ')[0]}</h1>
        <div className="flex flex-wrap gap-3 mt-3">
          <span className="bg-white/20 px-2.5 py-1 rounded-lg text-xs font-medium">NIS: {santri.nis}</span>
          <span className="bg-white/20 px-2.5 py-1 rounded-lg text-xs font-medium">{santri.kelas}</span>
          <span className="bg-white/20 px-2.5 py-1 rounded-lg text-xs font-medium">{santri.lembaga_id}</span>
        </div>
      </div>

      {/* Widget cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Jadwal hari ini */}
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Jadwal Hari Ini</p>
          </div>
          {jadwalHariIni ? (
            <p className="text-sm font-medium text-gray-800">{jadwalHariIni}</p>
          ) : (
            <p className="text-sm text-gray-400">Tidak ada jadwal hari ini</p>
          )}
        </div>

        {/* Saldo wallet */}
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
              <Wallet className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Saldo Wallet</p>
          </div>
          <p className="text-xl font-bold text-emerald-700">
            {walletSantri ? formatRupiah(walletSantri.saldo) : 'Rp 0'}
          </p>
          {walletSantri && (
            <p className={`text-xs mt-1 ${walletSantri.status === 'AKTIF' ? 'text-gray-400' : 'text-red-500 font-medium'}`}>
              {walletSantri.status === 'AKTIF' ? 'Aktif' : 'Diblokir'}
            </p>
          )}
        </div>

        {/* Kehadiran bulan ini */}
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
              <CalendarCheck className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Kehadiran Bulan Ini</p>
          </div>
          {kehadiran !== null ? (
            <div>
              <p className="text-xl font-bold text-gray-800">{kehadiran}%</p>
              <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${kehadiran >= 80 ? 'bg-emerald-500' : kehadiran >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                  style={{ width: `${kehadiran}%` }}
                />
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-400">Belum ada data</p>
          )}
        </div>

        {/* Hafalan terbaru */}
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <Star className="w-4 h-4 text-purple-600" />
            </div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Hafalan Terbaru</p>
          </div>
          {hafalanTerbaru ? (
            <div>
              <p className="text-sm font-medium text-gray-800">{hafalanTerbaru.surah} (ayat {hafalanTerbaru.ayatMulai}–{hafalanTerbaru.ayatSelesai})</p>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium mt-1 inline-block ${
                hafalanTerbaru.status === 'DISETUJUI' ? 'bg-emerald-100 text-emerald-700' :
                hafalanTerbaru.status === 'DITOLAK'   ? 'bg-red-100 text-red-700' :
                'bg-amber-100 text-amber-700'
              }`}>
                {hafalanTerbaru.status}
              </span>
            </div>
          ) : (
            <p className="text-sm text-gray-400">Belum ada setoran</p>
          )}
        </div>
      </div>

      {/* Tugas & Ujian placeholder */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-gray-400" />
          <h2 className="text-sm font-semibold text-gray-700">Tugas & Ujian Mendatang</h2>
          <span className="ml-auto text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
            LMS — Segera Hadir
          </span>
        </div>
        <p className="text-sm text-gray-400 text-center py-4">
          Fitur tugas dan ujian online akan tersedia setelah LMS selesai diimplementasikan.
        </p>
      </div>

      {/* Pengumuman placeholder */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <div className="flex items-center gap-2 mb-3">
          <h2 className="text-sm font-semibold text-gray-700">Pengumuman Terbaru</h2>
          <span className="ml-auto text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full text-[10px]">
            CMS P3
          </span>
        </div>
        {['Pengumuman Libur Idul Fitri 1447H', 'Jadwal UTS Semester Genap 2025/2026', 'Kegiatan Pondok Ramadhan'].map((judul, i) => (
          <div key={i} className="py-2.5 border-b border-gray-50 last:border-0">
            <p className="text-sm font-medium text-gray-700">{judul}</p>
            <p className="text-xs text-gray-400 mt-0.5">Konten akan tersedia setelah CMS P3 selesai</p>
          </div>
        ))}
      </div>
    </div>
  )
}
