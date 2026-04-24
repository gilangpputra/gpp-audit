import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, RefreshCw, Eye, EyeOff } from 'lucide-react'
import { api, type PesantrenRow } from '../lib/api'

const STATUS_BADGE: Record<string, string> = {
  AKTIF: 'bg-green-500/10 text-green-400 border-green-500/20',
  TRIAL: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  SUSPENDED: 'bg-red-500/10 text-red-400 border-red-500/20',
}

const PLAN_BADGE: Record<string, string> = {
  TRIAL: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  BASIC: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  PRO: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  ENTERPRISE: 'bg-gold/10 text-gold border-gold/20',
}

export default function PesantrenListPage() {
  const [rows, setRows] = useState<PesantrenRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showCreate, setShowCreate] = useState(false)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await api.listPesantren()
      setRows(res.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-white">Daftar Pesantren</h1>
          <p className="text-sm text-white/50 mt-0.5">{rows.length} tenant terdaftar</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => void load()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-white/10 text-white/70 rounded-lg hover:bg-white/5"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-gold text-primary font-semibold rounded-lg hover:bg-gold/90"
          >
            <Plus size={14} />
            Daftar Pesantren
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-300 text-sm rounded-lg px-4 py-3 mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-white/40 text-sm py-12 text-center">Memuat...</div>
      ) : (
        <div className="border border-white/10 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/3">
                <th className="text-left px-4 py-3 text-white/50 font-medium">Nama</th>
                <th className="text-left px-4 py-3 text-white/50 font-medium">Kode</th>
                <th className="text-left px-4 py-3 text-white/50 font-medium">Schema</th>
                <th className="text-left px-4 py-3 text-white/50 font-medium">Plan</th>
                <th className="text-left px-4 py-3 text-white/50 font-medium">Status</th>
                <th className="text-left px-4 py-3 text-white/50 font-medium">Terdaftar</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center text-white/30 py-10">
                    Belum ada pesantren terdaftar
                  </td>
                </tr>
              )}
              {rows.map(r => (
                <tr key={r.id} className="border-b border-white/5 hover:bg-white/3 transition">
                  <td className="px-4 py-3 text-white font-medium">{r.nama}</td>
                  <td className="px-4 py-3 text-white/70 font-mono">{r.kode}</td>
                  <td className="px-4 py-3 text-white/50 font-mono text-xs">{r.schemaName}</td>
                  <td className="px-4 py-3">
                    <span className={`border text-xs px-2 py-0.5 rounded-full ${PLAN_BADGE[r.planType] ?? 'bg-white/5 text-white/50 border-white/10'}`}>
                      {r.planType}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`border text-xs px-2 py-0.5 rounded-full ${STATUS_BADGE[r.status] ?? 'bg-white/5 text-white/50 border-white/10'}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white/40 text-xs">
                    {new Date(r.createdAt).toLocaleDateString('id-ID')}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/pesantren/${r.id}`}
                      className="text-gold hover:underline text-xs"
                    >
                      Detail →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && <CreatePesantrenModal onClose={() => { setShowCreate(false); void load() }} />}
    </div>
  )
}

function CreatePesantrenModal({ onClose }: { onClose: () => void }) {
  const [nama, setNama] = useState('')
  const [kode, setKode] = useState('')
  const [planType, setPlanType] = useState('TRIAL')
  const [suNama, setSuNama] = useState('')
  const [suEmail, setSuEmail] = useState('')
  const [suPassword, setSuPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const superuser = suEmail && suPassword && suNama
        ? { nama: suNama, email: suEmail, password: suPassword }
        : undefined
      await api.createPesantren({ nama, kode: kode.toUpperCase(), planType, superuser })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mendaftarkan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-[#0f1c30] border border-white/10 rounded-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-white font-semibold mb-4">Daftarkan Pesantren Baru</h2>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-300 text-sm rounded-lg px-3 py-2 mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Pesantren Info */}
          <div>
            <label className="block text-white/60 text-sm mb-1">Nama Pesantren</label>
            <input
              value={nama}
              onChange={e => setNama(e.target.value)}
              required
              minLength={3}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/50"
              placeholder="Pesantren Madinatunnajah"
            />
          </div>

          <div>
            <label className="block text-white/60 text-sm mb-1">Kode Unik</label>
            <input
              value={kode}
              onChange={e => setKode(e.target.value.toUpperCase())}
              required
              minLength={2}
              maxLength={20}
              pattern="[A-Z0-9_]+"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-gold/50"
              placeholder="MDTNJ"
            />
            <p className="text-white/30 text-xs mt-1">Huruf kapital, angka, underscore. Tidak bisa diubah.</p>
          </div>

          <div>
            <label className="block text-white/60 text-sm mb-1">Plan</label>
            <select
              value={planType}
              onChange={e => setPlanType(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/50"
            >
              {['TRIAL', 'BASIC', 'PRO', 'ENTERPRISE'].map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          {/* Superuser Section */}
          <div className="border-t border-white/10 pt-4">
            <p className="text-white/70 text-sm font-medium mb-3">Akun Superuser Pesantren</p>
            <p className="text-white/30 text-xs mb-3">Root account dengan akses penuh ke semua modul. Opsional — bisa dibuat belakangan.</p>

            <div className="space-y-3">
              <div>
                <label className="block text-white/60 text-xs mb-1">Nama Admin</label>
                <input
                  value={suNama}
                  onChange={e => setSuNama(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/50"
                  placeholder="Nama lengkap"
                />
              </div>

              <div>
                <label className="block text-white/60 text-xs mb-1">Email</label>
                <input
                  type="email"
                  value={suEmail}
                  onChange={e => setSuEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/50"
                  placeholder="admin@pesantren.com"
                />
              </div>

              <div>
                <label className="block text-white/60 text-xs mb-1">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={suPassword}
                    onChange={e => setSuPassword(e.target.value)}
                    minLength={suEmail ? 8 : undefined}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 pr-10 text-white text-sm focus:outline-none focus:border-gold/50"
                    placeholder="Min. 8 karakter"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg border border-white/10 text-white/60 text-sm hover:bg-white/5"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2 rounded-lg bg-gold text-primary font-semibold text-sm hover:bg-gold/90 disabled:opacity-50"
            >
              {loading ? 'Memproses...' : 'Daftarkan & Provision'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
