import { db } from '@shared/index'
import { CheckCircle2, Clock } from 'lucide-react'

const DB_ARRAYS: { domain: string; key: keyof typeof db; label: string }[] = [
  { domain: 'Auth', key: 'staf', label: 'Staf' },
  { domain: 'PPSB', key: 'pendaftaran', label: 'Pendaftaran' },
  { domain: 'PPSB', key: 'calonSantri', label: 'Calon Santri' },
  { domain: 'PPSB', key: 'dokumenPendaftaran', label: 'Dokumen' },
  { domain: 'Master', key: 'masterSantri', label: 'Master Santri' },
  { domain: 'Finance', key: 'tagihan', label: 'Tagihan' },
  { domain: 'Finance', key: 'pembayaran', label: 'Pembayaran' },
  { domain: 'Finance', key: 'wallet', label: 'Wallet Santri' },
  { domain: 'Finance', key: 'jenisTagihan', label: 'Jenis Tagihan' },
  { domain: 'Finance', key: 'chartOfAccounts', label: 'Chart of Accounts' },
  { domain: 'Finance', key: 'jurnalManual', label: 'Jurnal Manual' },
  { domain: 'Finance', key: 'piutangNonSantri', label: 'Piutang Non-Santri' },
  { domain: 'Finance', key: 'dendaTagihan', label: 'Denda Tagihan' },
  { domain: 'Finance', key: 'jadwalLaporan', label: 'Jadwal Laporan' },
  { domain: 'Commerce', key: 'produk', label: 'Produk' },
  { domain: 'Commerce', key: 'transaksiPOS', label: 'Transaksi POS' },
  { domain: 'Commerce', key: 'outlet', label: 'Outlet' },
  { domain: 'Akademik', key: 'mataPelajaran', label: 'Mata Pelajaran' },
  { domain: 'Akademik', key: 'absensiRecord', label: 'Absensi Record' },
  { domain: 'Akademik', key: 'nilaiSantri', label: 'Nilai Santri' },
  { domain: 'Akademik', key: 'setoranHafalan', label: 'Setoran Hafalan' },
  { domain: 'Procurement', key: 'supplier', label: 'Supplier' },
  { domain: 'Procurement', key: 'purchaseOrder', label: 'Purchase Order' },
  { domain: 'Procurement', key: 'hutangDagang', label: 'Hutang Dagang' },
  { domain: 'Portal', key: 'akunOrtu', label: 'Akun Orang Tua' },
  { domain: 'Portal', key: 'akunSantri', label: 'Akun Santri' },
  { domain: 'PG', key: 'transaksiPG', label: 'Transaksi PG' },
]

const ROADMAP = [
  { label: 'PPSB (D2)', status: 'done' }, { label: 'Finance (D3)', status: 'done' },
  { label: 'Commerce (D6)', status: 'done' }, { label: 'Akademik (D4)', status: 'done' },
  { label: 'Procurement', status: 'done' }, { label: 'Payment Gateway', status: 'done' },
  { label: 'Portal Ortu (D9)', status: 'done' },
  { label: 'Boarding (D5)', status: 'pending' }, { label: 'Student Portal', status: 'pending' },
  { label: 'HR/SDM (D6)', status: 'pending' }, { label: 'Executive Dashboard', status: 'pending' },
  { label: 'D1 IAM', status: 'pending' }, { label: 'CMS', status: 'pending' },
  { label: 'Library', status: 'pending' }, { label: 'Manajemen Aset', status: 'pending' },
  { label: 'Backend (Supabase)', status: 'backend' },
]

export function SistemInfoTab() {
  const totalArrays = Object.keys(db).length
  const totalRecords = Object.values(db).reduce((s, arr) => s + (Array.isArray(arr) ? arr.length : 0), 0)

  return (
    <div className="space-y-6">
      {/* Versi & Status */}
      <div className="bg-gray-50 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-bold text-gray-900">Pesantren OS v2.0</p>
            <p className="text-xs text-gray-500">React + TypeScript + Vite + Zustand + Tailwind</p>
          </div>
          <span className="text-xs bg-amber-100 text-amber-700 px-3 py-1.5 rounded-full font-medium">Mock DB Mode</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-lg p-3 text-center border border-gray-100">
            <p className="text-2xl font-bold text-primary-600">{totalArrays}</p>
            <p className="text-xs text-gray-500">Array di DB</p>
          </div>
          <div className="bg-white rounded-lg p-3 text-center border border-gray-100">
            <p className="text-2xl font-bold text-green-600">{totalRecords}</p>
            <p className="text-xs text-gray-500">Total Records</p>
          </div>
          <div className="bg-white rounded-lg p-3 text-center border border-gray-100">
            <p className="text-sm font-bold text-amber-600">Menunggu</p>
            <p className="text-xs text-gray-500">Status Backend</p>
          </div>
        </div>
      </div>

      {/* Statistik DB */}
      <div>
        <h3 className="font-semibold text-gray-800 mb-3">Statistik Database</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 text-xs text-gray-500 text-left">
              <th className="pb-2 pr-3">Domain</th><th className="pb-2 pr-3">Array</th><th className="pb-2 text-right">Records</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {DB_ARRAYS.map(({ domain, key, label }) => {
                const arr = db[key]
                const count = Array.isArray(arr) ? arr.length : 0
                return (
                  <tr key={key} className="hover:bg-gray-50">
                    <td className="py-2 pr-3 text-gray-400 text-xs">{domain}</td>
                    <td className="py-2 pr-3 font-mono text-xs text-gray-700">{label}</td>
                    <td className="py-2 text-right font-medium">{count}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Roadmap */}
      <div>
        <h3 className="font-semibold text-gray-800 mb-3">Status Implementasi</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {ROADMAP.map(r => (
            <div key={r.label} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${r.status === 'done' ? 'bg-green-50' : r.status === 'backend' ? 'bg-amber-50' : 'bg-gray-50'}`}>
              {r.status === 'done'
                ? <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                : <Clock className="w-4 h-4 text-gray-400 shrink-0" />}
              <span className={r.status === 'done' ? 'text-green-700' : r.status === 'backend' ? 'text-amber-700' : 'text-gray-500'}>{r.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Reset Button */}
      <div className="border-2 border-dashed border-red-200 rounded-xl p-5">
        <p className="font-medium text-red-700 text-sm">Reset Demo Data</p>
        <p className="text-xs text-red-500 mt-1">Semua perubahan demo akan hilang dan data kembali ke default seed.</p>
        <button onClick={() => { if (window.confirm('Semua perubahan demo akan hilang dan data kembali ke default.')) { localStorage.removeItem('pesantren_os_db'); window.location.reload() } }} className="mt-3 text-xs bg-red-100 text-red-700 px-4 py-2 rounded-lg hover:bg-red-200 font-medium">
          Reset Sekarang
        </button>
      </div>
    </div>
  )
}
