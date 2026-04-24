import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthSantri } from '../../../store/authSantriStore'

const DEMO_ACCOUNTS = [
  { label: 'Ali Akbar', nis: '2026001' },
  { label: 'Umar Habibi', nis: '2026010' },
  { label: 'Zaid Mubarok', nis: '2026011' },
]

export function LoginSantriPage() {
  const navigate = useNavigate()
  const { login, isLoading, error, clearError } = useAuthSantri()
  const [nisOrEmail, setNisOrEmail] = useState('')
  const [password, setPassword] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const ok = await login(nisOrEmail, password)
    if (ok) navigate('/santri/dashboard', { replace: true })
  }

  function fillDemo(nis: string) {
    clearError()
    setNisOrEmail(nis)
    setPassword('123456')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
            <span className="text-white font-bold text-2xl">S</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900">Student Portal</h1>
          <p className="text-sm text-gray-500 mt-1">Pesantren Madinatunnajah</p>
        </div>

        {/* Demo chips */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Demo — Klik untuk login</p>
          <div className="flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map(acc => (
              <button
                key={acc.nis}
                onClick={() => fillDemo(acc.nis)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                  nisOrEmail === acc.nis
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                }`}
              >
                {acc.label} (NIS: {acc.nis})
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                NIS atau Email
              </label>
              <input
                type="text"
                value={nisOrEmail}
                onChange={e => { clearError(); setNisOrEmail(e.target.value) }}
                placeholder="Masukkan NIS atau email"
                required
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => { clearError(); setPassword(e.target.value) }}
                placeholder="Masukkan password"
                required
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-emerald-600 text-white py-2.5 rounded-lg font-semibold text-sm hover:bg-emerald-700 disabled:opacity-60 transition-colors"
            >
              {isLoading ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-gray-100 text-center">
            <Link to="/ortu/masuk" className="text-xs text-gray-500 hover:text-emerald-600 transition-colors">
              Login sebagai Orang Tua
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
