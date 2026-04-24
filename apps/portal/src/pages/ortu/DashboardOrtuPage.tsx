import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { db, formatRupiah } from '@shared/index'
import type { MasterSantri } from '@shared/types'
import { useAuthOrtu } from '../../store/authOrtuStore'
import { CreditCard, Wallet, Calendar, Shield, Bell, ChevronRight } from 'lucide-react'

function fase2Lengkap(s: MasterSantri) {
  return !!(s.foto && s.akta_kelahiran && s.kartu_keluarga)
}

const ANNOUNCEMENTS = [
  { id: 1, judul: 'Pengumuman Libur Idul Fitri', isi: 'Pesantren libur 28 Maret - 5 April 2026. Santri dijemput paling lambat 28 Maret pkl 12.00.', tanggal: '2026-03-15' },
  { id: 2, judul: 'Jadwal UTS Semester Genap', isi: 'UTS Semester Genap akan dilaksanakan 20-25 Maret 2026. Santri wajib hadir tepat waktu.', tanggal: '2026-03-10' },
]

export function DashboardOrtuPage() {
  const { session } = useAuthOrtu()
  const akun = session!.akun
  const [activeSantriId, setActiveSantriId] = useState(akun.santriIds[0] ?? '')

  const santri = useMemo(() =>
    db.masterSantri.find(s => s.id === activeSantriId), [activeSantriId])

  const tagihanStats = useMemo(() => {
    if (!activeSantriId) return { pending: 0, total: 0 }
    const pending = db.tagihan.filter(t => t.santri_id === activeSantriId && (t.status === 'UNPAID' || t.status === 'OVERDUE'))
    return { pending: pending.length, total: pending.reduce((s, t) => s + (t.nominal - t.nominal_dibayar), 0) }
  }, [activeSantriId])

  const walletSaldo = useMemo(() => {
    return db.wallet.find(w => w.santri_id === activeSantriId)?.saldo ?? 0
  }, [activeSantriId])

  const absensiRekap = useMemo(() => {
    const records = db.absensiRecord.filter(a => a.santriId === activeSantriId)
    const hadir = records.filter(r => r.status === 'HADIR').length
    return records.length > 0 ? Math.round((hadir / records.length) * 100) : 0
  }, [activeSantriId])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500">Selamat datang,</p>
          <h1 className="text-2xl font-bold text-gray-900">{akun.namaLengkap}</h1>
        </div>
        {akun.santriIds.length > 1 && (
          <select value={activeSantriId} onChange={e => setActiveSantriId(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none">
            {akun.santriIds.map(id => {
              const s = db.masterSantri.find(ms => ms.id === id)
              return <option key={id} value={id}>{s?.nama_lengkap ?? id}</option>
            })}
          </select>
        )}
      </div>

      {/* Santri info card */}
      {santri && (
        <div className="bg-primary-600 text-white rounded-xl p-4">
          <p className="text-primary-200 text-xs mb-1">Santri Aktif</p>
          <p className="text-lg font-bold">{santri.nama_lengkap}</p>
          <p className="text-primary-200 text-sm">{santri.kelas} · {santri.lembaga_id} · NIS: {santri.nis}</p>
        </div>
      )}

      {/* Banner fase 2 belum lengkap */}
      {santri && !fase2Lengkap(santri) && (
        <div className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="text-amber-500 text-lg">⚠</span>
            <div>
              <p className="text-sm font-semibold text-amber-800">Berkas belum lengkap</p>
              <p className="text-xs text-amber-600">Foto, akta, atau KK santri belum diupload.</p>
            </div>
          </div>
          <Link to="/ortu/daftar-ulang"
            className="text-xs font-semibold text-amber-700 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap">
            Lengkapi →
          </Link>
        </div>
      )}

      {/* Widget cards */}
      <div className="grid grid-cols-2 gap-4">
        <Link to="/ortu/tagihan" className="bg-white rounded-xl border border-gray-200 p-4 hover:border-primary-200 transition-colors">
          <div className="flex items-center justify-between mb-2">
            <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-red-500" />
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300" />
          </div>
          <p className="text-xs text-gray-500">Tagihan Pending</p>
          <p className="text-lg font-bold text-gray-900">{tagihanStats.pending} tagihan</p>
          {tagihanStats.total > 0 && <p className="text-xs text-red-600 mt-0.5">{formatRupiah(tagihanStats.total)}</p>}
        </Link>

        <Link to="/ortu/wallet" className="bg-white rounded-xl border border-gray-200 p-4 hover:border-primary-200 transition-colors">
          <div className="flex items-center justify-between mb-2">
            <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
              <Wallet className="w-4 h-4 text-green-500" />
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300" />
          </div>
          <p className="text-xs text-gray-500">Saldo Wallet</p>
          <p className="text-lg font-bold text-gray-900">{formatRupiah(walletSaldo)}</p>
        </Link>

        <Link to="/ortu/akademik" className="bg-white rounded-xl border border-gray-200 p-4 hover:border-primary-200 transition-colors">
          <div className="flex items-center justify-between mb-2">
            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
              <Calendar className="w-4 h-4 text-blue-500" />
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300" />
          </div>
          <p className="text-xs text-gray-500">Kehadiran</p>
          <p className="text-lg font-bold text-gray-900">{absensiRekap}%</p>
          <p className="text-xs text-gray-400 mt-0.5">semester ini</p>
        </Link>

        <Link to="/ortu/izin" className="bg-white rounded-xl border border-gray-200 p-4 hover:border-primary-200 transition-colors">
          <div className="flex items-center justify-between mb-2">
            <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-purple-500" />
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300" />
          </div>
          <p className="text-xs text-gray-500">Izin Aktif</p>
          <p className="text-lg font-bold text-gray-900">0</p>
          <p className="text-xs text-gray-400 mt-0.5">saat ini</p>
        </Link>
      </div>

      {/* Pengumuman */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-primary-600" />
          <h3 className="font-semibold text-gray-900">Pengumuman</h3>
          <span className="ml-auto text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">Demo</span>
        </div>
        <p className="text-xs text-gray-400">[DEPENDENCY: CMS P3] — Data pengumuman di bawah adalah dummy statis</p>
        {ANNOUNCEMENTS.map(a => (
          <div key={a.id} className="border-l-2 border-primary-200 pl-3 py-1">
            <p className="text-sm font-medium text-gray-900">{a.judul}</p>
            <p className="text-xs text-gray-500 mt-0.5">{a.isi}</p>
            <p className="text-xs text-gray-400 mt-1">{a.tanggal}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
