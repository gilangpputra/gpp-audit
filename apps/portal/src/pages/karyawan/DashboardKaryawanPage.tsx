import { useAuthKaryawan } from '../../store/authKaryawanStore'
import { db } from '@shared/index'
import { User, FileText, BookOpen, AlertCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export function DashboardKaryawanPage() {
  const { session } = useAuthKaryawan()
  const navigate = useNavigate()
  const kar = session?.karyawan
  if (!kar) return null

  const dokumen = db.dokumenKaryawan.filter(d => d.karyawanId === kar.id)
  const pelatihan = db.pelatihanKaryawan.filter(p => p.karyawanId === kar.id)
  const riwayat = db.riwayatJabatan.filter(r => r.karyawanId === kar.id)
  const dokumenPending = dokumen.filter(d => d.status === 'MENUNGGU').length

  const tahunMasuk = new Date(kar.tanggalMasuk).getFullYear()
  const tahunSekarang = new Date().getFullYear()
  const masaKerja = tahunSekarang - tahunMasuk

  const statusWarna: Record<string, string> = {
    AKTIF: 'bg-green-100 text-green-700',
    NONAKTIF: 'bg-gray-100 text-gray-500',
    CUTI_PANJANG: 'bg-amber-100 text-amber-700',
    RESIGN: 'bg-red-100 text-red-600',
  }
  const kontrakWarna: Record<string, string> = {
    TETAP: 'bg-blue-100 text-blue-700',
    KONTRAK: 'bg-purple-100 text-purple-700',
    HONORER: 'bg-orange-100 text-orange-700',
    MAGANG: 'bg-teal-100 text-teal-700',
  }

  return (
    <div className="space-y-5">
      {/* Welcome card */}
      <div className="bg-blue-700 rounded-xl p-5 text-white">
        <p className="text-blue-200 text-sm mb-1">Selamat datang,</p>
        <h1 className="text-xl font-bold">{kar.nama}</h1>
        <div className="flex items-center gap-2 mt-2">
          <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusWarna[kar.statusKaryawan]}`}>
            {kar.statusKaryawan}
          </span>
          <span className={`px-2 py-0.5 rounded text-xs font-medium ${kontrakWarna[kar.statusKontrak]}`}>
            {kar.statusKontrak}
          </span>
        </div>
        <p className="text-blue-200 text-xs mt-2">NIP: {kar.nip}</p>
      </div>

      {/* Notifikasi */}
      {dokumenPending > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-800">Dokumen Menunggu Verifikasi</p>
            <p className="text-xs text-amber-600 mt-0.5">
              {dokumenPending} dokumen sedang diproses HRD.
            </p>
          </div>
        </div>
      )}

      {/* Info Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-500">Masa Kerja</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{masaKerja}</p>
          <p className="text-xs text-gray-400">tahun</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-500">Pelatihan</p>
          <p className="text-2xl font-bold text-primary-600 mt-1">{pelatihan.length}</p>
          <p className="text-xs text-gray-400">tercatat</p>
        </div>
      </div>

      {/* Info Jabatan */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">Informasi Jabatan</h2>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-xs text-gray-400">Jabatan</p>
            <p className="font-medium text-gray-800">{kar.jabatan}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400">Departemen</p>
            <p className="font-medium text-gray-800">{kar.departemen}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400">Unit Kerja</p>
            <p className="font-medium text-gray-800">{kar.unitKerja}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400">Golongan</p>
            <p className="font-medium text-gray-800">Gol. {kar.golongan}</p>
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: User,     label: 'Profil Saya', to: '/karyawan/profil' },
          { icon: FileText, label: 'Dokumen',      to: '/karyawan/dokumen' },
          { icon: BookOpen, label: 'Riwayat',      to: '/karyawan/profil', sub: `${riwayat.length} jabatan` },
        ].map(item => (
          <button
            key={item.to + item.label}
            onClick={() => navigate(item.to)}
            className="bg-white border border-gray-200 rounded-xl p-3 flex flex-col items-center gap-1.5 hover:bg-gray-50 transition-colors"
          >
            <item.icon className="w-5 h-5 text-blue-600" />
            <p className="text-xs font-medium text-gray-700">{item.label}</p>
            {item.sub && <p className="text-xs text-gray-400">{item.sub}</p>}
          </button>
        ))}
      </div>
    </div>
  )
}
