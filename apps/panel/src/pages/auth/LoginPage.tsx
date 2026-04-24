import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Loader2, ChevronDown, ChevronUp } from 'lucide-react'
import { useAuthPanel } from '../../store/authStore'

export function LoginPage() {
  const navigate = useNavigate()
  const { login, isLoading, error, clearError } = useAuthPanel()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pesantrenKode, setPesantrenKode] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const ok = await login(email, password, pesantrenKode || undefined)
    if (ok) navigate('/dashboard')
  }

  // Show kode field automatically if error mentions multiple tenants
  const isMultiTenant = error?.includes('beberapa pesantren')

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-primary-600 flex items-center justify-center mx-auto mb-3">
            <span className="text-white font-bold text-2xl">M</span>
          </div>
          <h1 className="text-xl font-bold text-white">Pesantren OS</h1>
          <p className="text-sm text-gray-400 mt-1">Panel Internal Staf</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-xl">
          <h2 className="font-semibold text-gray-900 mb-5">Masuk ke Panel</h2>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => { setEmail(e.target.value); clearError() }}
                placeholder="admin@pesantren.com"
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => { setPassword(e.target.value); clearError() }}
                  placeholder="••••••••"
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent pr-10"
                />
                <button type="button" onClick={() => setShowPass(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Pesantren kode — shown when multi-tenant or toggled */}
            {(showAdvanced || isMultiTenant) && (
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  Kode Pesantren <span className="text-gray-400 font-normal">(opsional)</span>
                </label>
                <input
                  type="text"
                  value={pesantrenKode}
                  onChange={e => { setPesantrenKode(e.target.value.toUpperCase()); clearError() }}
                  placeholder="contoh: MDTNJ"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-400 mt-1">Wajib diisi jika email terdaftar di lebih dari satu pesantren.</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary-600 text-white font-semibold py-2.5 rounded-lg hover:bg-primary-700 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Memproses...</> : 'Masuk'}
            </button>

            {!isMultiTenant && (
              <button
                type="button"
                onClick={() => setShowAdvanced(v => !v)}
                className="w-full text-xs text-gray-400 hover:text-gray-600 flex items-center justify-center gap-1 py-1"
              >
                {showAdvanced ? <><ChevronUp className="w-3 h-3" /> Sembunyikan kode pesantren</> : <><ChevronDown className="w-3 h-3" /> Punya banyak pesantren?</>}
              </button>
            )}
          </form>
        </div>

        <p className="text-center text-xs text-gray-500 mt-4">
          Gunakan akun yang dibuat saat mendaftarkan pesantren.
        </p>
      </div>
    </div>
  )
}
