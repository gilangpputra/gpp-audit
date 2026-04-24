import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Loader2, Eye, EyeOff } from 'lucide-react'
import { useAuthPortal } from '../../store/authStore'

export function RegisterPage() {
  const navigate = useNavigate()
  const { register, isLoading, error, clearError } = useAuthPortal()
  const [form, setForm] = useState({ nama_lengkap: '', email: '', no_hp: '', password: '', confirm: '' })
  const [showPass, setShowPass] = useState(false)
  const [localError, setLocalError] = useState('')

  function update(field: string, val: string) {
    setForm(f => ({ ...f, [field]: val }))
    clearError()
    setLocalError('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (form.password !== form.confirm) {
      setLocalError('Password tidak sama.')
      return
    }
    if (form.password.length < 8) {
      setLocalError('Password minimal 8 karakter.')
      return
    }
    const ok = await register({ email: form.email, nama_lengkap: form.nama_lengkap, no_hp: form.no_hp, password: form.password })
    if (ok) navigate('/daftar')
  }

  const err = localError || error

  return (
    <div className="min-h-screen bg-sand-50 flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-primary-600 flex items-center justify-center mx-auto mb-3">
            <span className="text-white font-bold text-2xl">M</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900">Buat Akun Pendaftaran</h1>
          <p className="text-sm text-gray-500 mt-1">Pesantren Madinatunnajah</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          {err && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2 mb-4">
              {err}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Nama Lengkap Orang Tua / Wali</label>
              <input type="text" required value={form.nama_lengkap} onChange={e => update('nama_lengkap', e.target.value)}
                placeholder="Nama sesuai KTP"
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Email Aktif</label>
              <input type="email" required value={form.email} onChange={e => update('email', e.target.value)}
                placeholder="email@contoh.com"
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Nomor HP / WhatsApp</label>
              <input type="tel" required value={form.no_hp} onChange={e => update('no_hp', e.target.value)}
                placeholder="08xxxxxxxxxx"
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} required value={form.password} onChange={e => update('password', e.target.value)}
                  placeholder="Min. 8 karakter"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent pr-10" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Konfirmasi Password</label>
              <input type="password" required value={form.confirm} onChange={e => update('confirm', e.target.value)}
                placeholder="Ulangi password"
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
            </div>

            <button type="submit" disabled={isLoading}
              className="w-full bg-primary-600 text-white font-semibold py-2.5 rounded-lg hover:bg-primary-700 disabled:opacity-60 transition-colors flex items-center justify-center gap-2">
              {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Memproses...</> : 'Buat Akun'}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-gray-500">
            Sudah punya akun?{' '}
            <Link to="/masuk" className="text-primary-600 font-medium hover:underline">Masuk</Link>
          </p>
        </div>

        <Link to="/" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mt-4 justify-center">
          <ArrowLeft className="w-4 h-4" /> Kembali ke beranda
        </Link>
      </div>
    </div>
  )
}
