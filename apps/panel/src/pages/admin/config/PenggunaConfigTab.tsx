import { useState } from 'react'
import { db, generateId, persistDb } from '@shared/index'
import type { RoleStaf, UserStaf } from '@shared/types'
import { Plus, UserX } from 'lucide-react'

const ALL_ROLES: RoleStaf[] = [
  'SUPER_ADMIN', 'PIMPINAN',
  'KOORDINATOR_PPSB', 'PANITIA_PPSB', 'TIM_VALIDASI', 'PENGUJI',
  'BENDAHARA', 'TELLER', 'AKUNTAN', 'ADMIN_KEUANGAN',
  'KASIR_POS', 'MANAJER_PRODUKSI', 'KEPALA_UNIT_USAHA',
  'GURU', 'WALI_KELAS', 'GURU_TAHFIDZ', 'ADMIN_AKADEMIK', 'KEPALA_SEKOLAH', 'PEMBINA_EKSKUL',
  'MUSYRIF', 'KEPALA_ASRAMA', 'SATPAM', 'PETUGAS_UKS',
  'ADMIN_HR', 'KEPALA_PESANTREN', 'HUMAS', 'ADMIN_CMS',
]

const ROLE_DESC: Record<RoleStaf, string> = {
  SUPER_ADMIN: 'Akses penuh ke semua modul', PIMPINAN: 'Lihat laporan eksekutif',
  KOORDINATOR_PPSB: 'Koordinasi proses PPSB', PANITIA_PPSB: 'Panitia verifikasi dokumen',
  TIM_VALIDASI: 'Validasi data pendaftar', PENGUJI: 'Input nilai ujian seleksi',
  BENDAHARA: 'Kelola keuangan pesantren', TELLER: 'Catat pembayaran',
  AKUNTAN: 'Jurnal & laporan akuntansi', ADMIN_KEUANGAN: 'Admin operasional keuangan',
  KASIR_POS: 'Operasikan POS', MANAJER_PRODUKSI: 'Kelola produksi unit usaha',
  KEPALA_UNIT_USAHA: 'Pimpin unit usaha pesantren',
  GURU: 'Input nilai & absensi', WALI_KELAS: 'Monitor kelas bimbingan',
  GURU_TAHFIDZ: 'Input setoran hafalan', ADMIN_AKADEMIK: 'Konfigurasi akademik',
  KEPALA_SEKOLAH: 'Approve kenaikan kelas', PEMBINA_EKSKUL: 'Kelola ekskul & nilai',
  MUSYRIF: 'Pembimbing santri di asrama', KEPALA_ASRAMA: 'Pimpin manajemen asrama',
  SATPAM: 'Keamanan & gate pass', PETUGAS_UKS: 'Layanan kesehatan santri',
  ADMIN_HR: 'Kelola data SDM & kepegawaian',
  KEPALA_PESANTREN: 'Approve konten CMS & kebijakan pesantren',
  HUMAS: 'Publikasi berita & pengumuman',
  ADMIN_CMS: 'Admin konten website pesantren',
}

const ROLE_COLOR: Partial<Record<RoleStaf, string>> = {
  SUPER_ADMIN: 'bg-red-100 text-red-700', PIMPINAN: 'bg-purple-100 text-purple-700',
  BENDAHARA: 'bg-green-100 text-green-700', KOORDINATOR_PPSB: 'bg-blue-100 text-blue-700',
  GURU: 'bg-amber-100 text-amber-700', KASIR_POS: 'bg-orange-100 text-orange-700',
}

export function PenggunaConfigTab() {
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ nama: '', email: '', roles: [] as RoleStaf[] })
  const [, forceUpdate] = useState(0)

  function toggleRole(r: RoleStaf) {
    setForm(f => ({ ...f, roles: f.roles.includes(r) ? f.roles.filter(x => x !== r) : [...f.roles, r] }))
  }

  function saveStaf() {
    if (!form.nama || !form.email || form.roles.length === 0) return alert('Isi semua field dan pilih minimal satu role')
    const item: UserStaf = { id: generateId('staf'), nama: form.nama, email: form.email, role: form.roles, lembaga_ids: ['MTs', 'MA'], aktif: true, created_at: new Date().toISOString() }
    db.staf.push(item); persistDb()
    setForm({ nama: '', email: '', roles: [] }); setShowAdd(false); forceUpdate(n => n + 1)
  }

  function nonaktifkan(s: UserStaf) {
    if (!confirm(`Nonaktifkan ${s.nama}?`)) return
    const idx = db.staf.findIndex(x => x.id === s.id)
    if (idx >= 0) { db.staf[idx].aktif = false; persistDb(); forceUpdate(n => n + 1) }
  }

  return (
    <div className="space-y-6">
      {/* Tabel Staf */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-800">Daftar Staf ({db.staf.length})</h3>
          <button onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 text-xs bg-primary-600 text-white px-3 py-1.5 rounded-lg hover:bg-primary-700"><Plus className="w-3 h-3" />Tambah Staf</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 text-xs text-gray-500 text-left">
              <th className="pb-2 pr-3">Nama</th><th className="pb-2 pr-3">Email</th><th className="pb-2 pr-3">Role</th><th className="pb-2 pr-3">Status</th><th className="pb-2">Aksi</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {db.staf.map(s => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="py-2.5 pr-3 font-medium">{s.nama}</td>
                  <td className="py-2.5 pr-3 text-gray-500 text-xs">{s.email}</td>
                  <td className="py-2.5 pr-3">
                    <div className="flex flex-wrap gap-1">
                      {s.role.map(r => <span key={r} className={`text-xs px-1.5 py-0.5 rounded font-medium ${ROLE_COLOR[r] ?? 'bg-gray-100 text-gray-600'}`}>{r.replace(/_/g, ' ')}</span>)}
                    </div>
                  </td>
                  <td className="py-2.5 pr-3"><span className={`text-xs px-2 py-0.5 rounded-full ${s.aktif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{s.aktif ? 'Aktif' : 'Nonaktif'}</span></td>
                  <td className="py-2.5">{s.aktif && <button onClick={() => nonaktifkan(s)} className="flex items-center gap-1 text-xs bg-red-50 text-red-600 px-2 py-1 rounded hover:bg-red-100"><UserX className="w-3 h-3" />Nonaktif</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Info Role */}
      <div>
        <h3 className="font-semibold text-gray-800 mb-3">Daftar Role & Akses</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {ALL_ROLES.map(r => {
            const count = db.staf.filter(s => s.aktif && s.role.includes(r)).length
            return (
              <div key={r} className="border border-gray-100 rounded-xl p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-xs px-2 py-0.5 rounded font-medium ${ROLE_COLOR[r] ?? 'bg-gray-100 text-gray-600'}`}>{r.replace(/_/g, ' ')}</span>
                  <span className="text-xs text-gray-400">{count} staf</span>
                </div>
                <p className="text-xs text-gray-500">{ROLE_DESC[r]}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Placeholder IAM */}
      <div className="border-2 border-dashed border-gray-200 rounded-xl p-5 text-center">
        <p className="text-sm font-medium text-gray-500">Manajemen Akses Lanjutan</p>
        <p className="text-xs text-gray-400 mt-1">Izin granular, 2FA, SSO</p>
        <span className="mt-2 inline-block text-xs bg-gray-100 text-gray-500 px-3 py-1 rounded-full">[D1 IAM — Segera]</span>
      </div>

      {/* Modal Tambah Staf */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-gray-900">Tambah Staf</h3>
            <div><label className="text-xs text-gray-500">Nama*</label><input className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))} /></div>
            <div><label className="text-xs text-gray-500">Email*</label><input type="email" className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></div>
            <div>
              <label className="text-xs text-gray-500">Role* (pilih satu atau lebih)</label>
              <div className="flex flex-wrap gap-2 mt-2">
                {ALL_ROLES.map(r => (
                  <label key={r} className={`text-xs px-2 py-1 rounded cursor-pointer border transition-colors ${form.roles.includes(r) ? 'bg-primary-100 border-primary-400 text-primary-700' : 'bg-gray-50 border-gray-200 text-gray-600'}`}>
                    <input type="checkbox" className="hidden" checked={form.roles.includes(r)} onChange={() => toggleRole(r)} />
                    {r.replace(/_/g, ' ')}
                  </label>
                ))}
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-2"><button onClick={() => setShowAdd(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Batal</button><button onClick={saveStaf} className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg">Simpan</button></div>
          </div>
        </div>
      )}
    </div>
  )
}
