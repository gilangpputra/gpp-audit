import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthOrtu } from '../../../store/authOrtuStore'
import { db } from '@shared/index'

const DEMO_ACCOUNTS = [
  { email: 'ortu.ali@gmail.com', nama: 'Ahmad Hasan', santri: 'Ali Akbar (VII-A)' },
  { email: 'hasan.maulana@gmail.com', nama: 'Hasan Maulana', santri: 'Siti Aisyah (VII-B)' },
  { email: 'rahmat.hidayah@gmail.com', nama: 'Rahmat Hidayah', santri: 'Ahmad Fauzi (VIII-A)' },
]

export function LoginOrtuPage() {
  const navigate = useNavigate()
  const { login, isLoading, error, clearError } = useAuthOrtu()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const ok = await login(email, password)
    if (ok) navigate('/ortu/dashboard')
  }

  // Sync akunOrtu from db to ensure fresh data
  const demoAccounts = DEMO_ACCOUNTS.filter(d => db.akunOrtu.find(a => a.email === d.email))

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center mx-auto mb-3">
            <span className="text-white font-bold text-xl">M</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Portal Orang Tua</h1>
          <p className="text-gray-500 text-sm mt-1">Masuk untuk memantau perkembangan santri</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-sm text-red-700 flex items-center justify-between">
              <span>{error}</span>
              <button type="button" onClick={clearError} className="text-red-400">✕</button>
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500"
              placeholder="email@gmail.com" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500"
              placeholder="Password apapun (demo)" />
          </div>
          <button type="submit" disabled={isLoading}
            className="w-full py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-50">
            {isLoading ? 'Masuk...' : 'Masuk'}
          </button>
        </form>

        {/* Demo accounts */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
          <p className="text-xs font-semibold text-gray-500 uppercase">Akun Demo</p>
          <div className="space-y-2">
            {demoAccounts.map(acc => (
              <button key={acc.email} onClick={() => { setEmail(acc.email); setPassword('demo123'); clearError() }}
                className={`w-full text-left p-2.5 rounded-lg border text-sm transition-colors ${email === acc.email ? 'border-primary-300 bg-primary-50' : 'border-gray-100 hover:bg-gray-50'}`}>
                <p className="font-medium text-gray-900">{acc.nama}</p>
                <p className="text-xs text-gray-500">{acc.santri} · {acc.email}</p>
              </button>
            ))}
          </div>
        </div>

        <p className="text-center text-sm text-gray-500">
          <Link to="/" className="text-primary-600 hover:underline">← Kembali ke Portal Calon Santri</Link>
        </p>
      </div>
    </div>
  )
}
