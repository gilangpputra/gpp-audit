import { useState } from 'react'
import { Home, Activity, AlertTriangle, Heart, Clock } from 'lucide-react'
import { useAuthSantri } from '../../store/authSantriStore'

const TABS = ['Kamar Saya', 'Kegiatan', 'Disiplin', 'Kesehatan'] as const
type TabType = typeof TABS[number]

function DependencyBadge({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 mt-3">
      <Clock className="w-3.5 h-3.5 text-amber-500" />
      <span className="text-xs bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full font-medium">{label}</span>
    </div>
  )
}

function EmptyCard({ icon: Icon, title, desc }: { icon: React.ElementType; title: string; desc: string }) {
  return (
    <div className="text-center py-8">
      <Icon className="w-10 h-10 text-gray-200 mx-auto mb-2" />
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">{desc}</p>
      <DependencyBadge label="D5 Boarding P1 — Segera hadir" />
    </div>
  )
}

export function BoardingSantriPage() {
  const { session } = useAuthSantri()
  const santri = session?.santri
  if (!santri) return null

  const [activeTab, setActiveTab] = useState<TabType>('Kamar Saya')

  // D5 data doesn't exist yet — use optional chaining + fallback
  // db.alokasiKamar, db.kegiatanAsrama, db.presensiKegiatan, dll belum ada
  const asramaInfo = santri.kamar_asrama ?? null

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-gray-900">Boarding</h1>
        <p className="text-sm text-gray-500">Informasi asrama, kegiatan, dan kesehatan</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 overflow-x-auto">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
              activeTab === tab
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab: Kamar Saya */}
      {activeTab === 'Kamar Saya' && (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          {asramaInfo ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <Home className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">Kamar: {asramaInfo}</p>
                  <p className="text-xs text-gray-500">Data dari buku induk</p>
                </div>
              </div>
              <div className="bg-amber-50 border border-amber-100 rounded-lg p-3">
                <p className="text-xs text-amber-700">
                  Detail kamar lengkap (fasilitas, teman sekamar, dll) akan tersedia setelah modul Boarding selesai.
                </p>
                <DependencyBadge label="D5 Boarding P1 — Segera hadir" />
              </div>
            </div>
          ) : (
            <EmptyCard
              icon={Home}
              title="Data Kamar Belum Tersedia"
              desc="Informasi penempatan kamar asrama akan muncul setelah modul D5 Boarding selesai."
            />
          )}
        </div>
      )}

      {/* Tab: Kegiatan */}
      {activeTab === 'Kegiatan' && (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <EmptyCard
            icon={Activity}
            title="Kegiatan Asrama"
            desc="Jadwal kegiatan asrama dan rekap presensi kegiatan akan tersedia di sini."
          />
        </div>
      )}

      {/* Tab: Disiplin */}
      {activeTab === 'Disiplin' && (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-gray-700">Rekap Poin</h2>
            <p className="text-xs text-gray-400 mt-0.5">Poin pelanggaran dan reward</p>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-red-50 rounded-xl p-3 text-center border border-red-100">
              <p className="text-2xl font-bold text-red-600">0</p>
              <p className="text-xs text-red-500 font-medium">Poin Pelanggaran</p>
            </div>
            <div className="bg-emerald-50 rounded-xl p-3 text-center border border-emerald-100">
              <p className="text-2xl font-bold text-emerald-600">0</p>
              <p className="text-xs text-emerald-500 font-medium">Poin Reward</p>
            </div>
          </div>

          <div className="text-center py-4">
            <AlertTriangle className="w-8 h-8 text-gray-200 mx-auto mb-2" />
            <p className="text-xs text-gray-400">Riwayat pelanggaran dan reward akan tersedia setelah modul Boarding selesai.</p>
            <DependencyBadge label="D5 Boarding P1 — Segera hadir" />
          </div>

          <button
            disabled
            className="mt-4 w-full border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-400 cursor-not-allowed"
          >
            Ajukan Keberatan — Segera Hadir
          </button>
        </div>
      )}

      {/* Tab: Kesehatan */}
      {activeTab === 'Kesehatan' && (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <EmptyCard
            icon={Heart}
            title="Data Kesehatan"
            desc="Riwayat kunjungan UKS, data kesehatan dasar, dan informasi medis akan tersedia di sini."
          />
        </div>
      )}
    </div>
  )
}
