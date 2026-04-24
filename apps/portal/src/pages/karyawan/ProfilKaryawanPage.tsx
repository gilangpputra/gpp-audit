import { useAuthKaryawan } from '../../store/authKaryawanStore'
import { db } from '@shared/index'
import { useState } from 'react'

type Tab = 'profil' | 'riwayat' | 'pelatihan'

export function ProfilKaryawanPage() {
  const { session } = useAuthKaryawan()
  const [tab, setTab] = useState<Tab>('profil')
  const kar = session?.karyawan
  if (!kar) return null

  const riwayat = db.riwayatJabatan
    .filter(r => r.karyawanId === kar.id)
    .sort((a, b) => b.tanggalMulai.localeCompare(a.tanggalMulai))

  const pelatihan = db.pelatihanKaryawan
    .filter(p => p.karyawanId === kar.id)
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))

  const kontrakColor: Record<string, string> = {
    TETAP: 'bg-blue-100 text-blue-700',
    KONTRAK: 'bg-purple-100 text-purple-700',
    HONORER: 'bg-orange-100 text-orange-700',
    MAGANG: 'bg-teal-100 text-teal-700',
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: 'profil',    label: 'Data Diri' },
    { id: 'riwayat',  label: `Riwayat Jabatan (${riwayat.length})` },
    { id: 'pelatihan', label: `Pelatihan (${pelatihan.length})` },
  ]

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Profil Saya</h1>
        <p className="text-sm text-gray-500 mt-0.5">Informasi personal dan riwayat karir</p>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 py-1.5 px-2 rounded text-xs font-medium transition-colors ${
              tab === t.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Profil */}
      {tab === 'profil' && (
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {[
            { label: 'NIP', value: kar.nip },
            { label: 'Nama Lengkap', value: kar.nama },
            { label: 'Tempat Lahir', value: kar.tempatLahir },
            { label: 'Tanggal Lahir', value: kar.tanggalLahir },
            { label: 'Jenis Kelamin', value: kar.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan' },
            { label: 'Alamat', value: kar.alamat },
            { label: 'Nomor Telpon', value: kar.nomorTelpon },
            { label: 'Email', value: kar.email },
          ].map(row => (
            <div key={row.label} className="flex gap-3 px-4 py-3">
              <p className="text-xs text-gray-400 w-28 shrink-0 mt-0.5">{row.label}</p>
              <p className="text-sm text-gray-800">{row.value}</p>
            </div>
          ))}
          <div className="flex gap-3 px-4 py-3">
            <p className="text-xs text-gray-400 w-28 shrink-0 mt-0.5">Status Kontrak</p>
            <span className={`px-2 py-0.5 rounded text-xs font-medium ${kontrakColor[kar.statusKontrak]}`}>
              {kar.statusKontrak}
            </span>
          </div>
          <div className="flex gap-3 px-4 py-3">
            <p className="text-xs text-gray-400 w-28 shrink-0 mt-0.5">Tanggal Masuk</p>
            <p className="text-sm text-gray-800">{kar.tanggalMasuk}</p>
          </div>
          <div className="flex gap-3 px-4 py-3">
            <p className="text-xs text-gray-400 w-28 shrink-0 mt-0.5">Golongan</p>
            <p className="text-sm text-gray-800">Golongan {kar.golongan}</p>
          </div>
        </div>
      )}

      {/* Tab Riwayat Jabatan */}
      {tab === 'riwayat' && (
        <div className="space-y-3">
          {riwayat.length === 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400 text-sm">
              Belum ada riwayat jabatan
            </div>
          )}
          {riwayat.map(r => (
            <div key={r.id} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-gray-900">{r.jabatan}</p>
                  <p className="text-sm text-gray-500">{r.departemen} — {r.unitKerja}</p>
                </div>
                {!r.tanggalSelesai && (
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded shrink-0">
                    Aktif
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-2">
                {r.tanggalMulai}{r.tanggalSelesai ? ` — ${r.tanggalSelesai}` : ' — sekarang'}
              </p>
              {r.keterangan && (
                <p className="text-xs text-gray-500 mt-1 italic">{r.keterangan}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tab Pelatihan */}
      {tab === 'pelatihan' && (
        <div className="space-y-3">
          {pelatihan.length === 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400 text-sm">
              Belum ada data pelatihan
            </div>
          )}
          {pelatihan.map(p => (
            <div key={p.id} className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="font-semibold text-gray-900">{p.namaPelatihan}</p>
              <p className="text-sm text-gray-500 mt-0.5">{p.penyelenggara}</p>
              <div className="flex items-center gap-4 mt-2">
                <p className="text-xs text-gray-400">{p.tanggal}</p>
                <p className="text-xs text-gray-400">{p.durasi} hari</p>
                {p.sertifikat && (
                  <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded">
                    Sertifikat: {p.sertifikat}
                  </span>
                )}
              </div>
              {p.keterangan && (
                <p className="text-xs text-gray-500 mt-1 italic">{p.keterangan}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
