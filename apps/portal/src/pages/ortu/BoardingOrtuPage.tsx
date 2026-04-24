import { useState } from 'react'
import { Link } from 'react-router-dom'
import { db } from '@shared/index'
import { useAuthOrtu } from '../../store/authOrtuStore'
import { Home, Shield, Heart, Info } from 'lucide-react'

export function BoardingOrtuPage() {
  const { session } = useAuthOrtu()
  const [activeSantriId] = useState(session!.akun.santriIds[0] ?? '')
  const santri = db.masterSantri.find(s => s.id === activeSantriId)

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Info Boarding</h1>

      {/* Info Kamar */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Home className="w-5 h-5 text-primary-600" />
          <h3 className="font-semibold text-gray-900">Info Kamar / Asrama</h3>
        </div>
        {santri?.kamar_asrama ? (
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-gray-500">Asrama</p>
              <p className="font-medium text-gray-900">{santri.kamar_asrama.split('-')[0] ?? 'Asrama Putra'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Kamar</p>
              <p className="font-medium text-gray-900">{santri.kamar_asrama}</p>
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 rounded-lg p-4 text-center space-y-2">
            <Info className="w-8 h-8 text-gray-300 mx-auto" />
            <p className="text-sm text-gray-500">Data kamar belum tersedia</p>
            <p className="text-xs text-gray-400 bg-yellow-50 text-yellow-600 px-2 py-1 rounded inline-block">
              [DEPENDENCY: D5 Boarding P1]
            </p>
          </div>
        )}
      </div>

      {/* Izin Shortcut */}
      <Link to="/ortu/izin" className="block bg-white rounded-xl border border-gray-200 p-5 hover:border-primary-200 transition-colors">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Ajukan / Lihat Izin</p>
              <p className="text-sm text-gray-500">Kelola izin pulang dan kegiatan santri</p>
            </div>
          </div>
          <span className="text-gray-300 text-lg">→</span>
        </div>
      </Link>

      {/* Kesehatan */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-red-500" />
          <h3 className="font-semibold text-gray-900">Catatan Kesehatan</h3>
        </div>
        <div className="bg-gray-50 rounded-lg p-4 text-center space-y-2">
          <Heart className="w-8 h-8 text-gray-300 mx-auto" />
          <p className="text-sm text-gray-500">Catatan kesehatan santri akan tersedia setelah modul Boarding selesai</p>
          <p className="text-xs bg-yellow-50 text-yellow-600 px-2 py-1 rounded inline-block">
            [DEPENDENCY: D5 Boarding P1]
          </p>
        </div>
      </div>
    </div>
  )
}
