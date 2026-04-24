import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthKaryawan } from '../../../store/authKaryawanStore'
import { db } from '@shared/index'

const DEMO_AKUN = [
  { label: 'Ustaz Hendra (Guru)', email: 'hendra.gunawan@madinatunnajah.ac.id' },
  { label: 'Ustaz Zainul (Kepala Asrama)', email: 'kepala.asrama@madinatunnajah.ac.id' },
  { label: 'Bu Dina (Staff HR)', email: 'hr@madinatunnajah.ac.id' },
  { label: 'Pak Slamet (Satpam)', email: 'satpam@madinatunnajah.ac.id' },
]

export function LoginKaryawanPage() {
  const navigate = useNavigate()
  const { login, isLoading, error, clearError } = useAuthKaryawan()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('demo1234')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    clearError()
    const ok = await login(email, password)
    if (ok) navigate('/karyawan/dashboard')
  }

  function pickDemo(demoEmail: string) {
    clearError()
    setEmail(demoEmail)
  }

  // check if already have valid akun
  const validEmails = db.akunKaryawan.filter(a => a.isAktif).map(a => a.email)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="bg-blue-700 px-6 py-8 text-center">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mx-auto mb-3">
              <span className="text-white font-bold text-xl">K</span>
            </div>
            <h1 className="text-xl font-bold text-white">Portal Karyawan</h1>
            <p className="text-blue-200 text-sm mt-1">Pesantren Madinatunnajah</p>
          </div>

          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="email@madinatunnajah.ac.id"
                  required
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {error && <p className="text-red-500 text-xs">{error}</p>}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-700 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-800 disabled:opacity-50 transition-colors"
              >
                {isLoading ? 'Memproses...' : 'Masuk'}
              </button>
            </form>

            <div className="mt-5">
              <p className="text-xs text-gray-400 text-center mb-2">— Demo Akun —</p>
              <div className="grid grid-cols-1 gap-1.5">
                {DEMO_AKUN.filter(d => validEmails.includes(d.email)).map(d => (
                  <button
                    key={d.email}
                    onClick={() => pickDemo(d.email)}
                    className={`text-left px-3 py-2 rounded-lg text-xs transition-colors border ${
                      email === d.email
                        ? 'bg-blue-50 border-blue-300 text-blue-700 font-medium'
                        : 'bg-gray-50 border-gray-100 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-400 text-center mt-2">Password: demo1234 (apapun diterima)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
