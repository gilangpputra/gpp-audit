import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Users, GraduationCap, Settings, Ban, CheckCircle, Shield, Eye, EyeOff } from 'lucide-react'
import { api, type PesantrenDetail, type PesantrenStats, type PesantrenSuperuser } from '../lib/api'
import PesantrenConfigPage from './PesantrenConfigPage'

const STATUS_COLORS: Record<string, string> = {
  AKTIF: 'text-green-400',
  TRIAL: 'text-blue-400',
  SUSPENDED: 'text-red-400',
}

export default function PesantrenDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [detail, setDetail] = useState<PesantrenDetail | null>(null)
  const [stats, setStats] = useState<PesantrenStats | null>(null)
  const [tab, setTab] = useState<'overview' | 'config' | 'superuser'>('overview')
  const [loading, setLoading] = useState(true)
  const [actionMsg, setActionMsg] = useState('')

  async function load() {
    if (!id) return
    setLoading(true)
    try {
      const [d, s] = await Promise.all([api.getPesantren(id), api.getStats(id)])
      setDetail(d.data)
      setStats(s.data)
    } catch {
      // stats might fail if schema not fully provisioned yet
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [id])

  async function handleSuspend() {
    if (!id || !detail) return
    try {
      await api.suspend(id)
      setActionMsg('Pesantren berhasil di-suspend')
      void load()
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : 'Gagal')
    }
  }

  async function handleActivate() {
    if (!id || !detail) return
    try {
      await api.activate(id)
      setActionMsg('Pesantren berhasil diaktifkan')
      void load()
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : 'Gagal')
    }
  }

  if (loading) return <div className="p-6 text-white/40">Memuat...</div>
  if (!detail) return <div className="p-6 text-red-400">Pesantren tidak ditemukan</div>

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <Link to="/pesantren" className="flex items-center gap-1 text-white/50 hover:text-white text-sm mb-6">
        <ArrowLeft size={14} /> Kembali ke daftar
      </Link>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-white">{detail.nama}</h1>
          <p className="text-white/40 text-sm font-mono mt-0.5">
            {detail.kode} · schema: {detail.schemaName}
          </p>
        </div>
        <div className="flex gap-2">
          {detail.status !== 'SUSPENDED' ? (
            <button
              onClick={() => void handleSuspend()}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/10"
            >
              <Ban size={14} /> Suspend
            </button>
          ) : (
            <button
              onClick={() => void handleActivate()}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-green-500/30 text-green-400 rounded-lg hover:bg-green-500/10"
            >
              <CheckCircle size={14} /> Aktifkan
            </button>
          )}
        </div>
      </div>

      {actionMsg && (
        <div className="bg-white/5 border border-white/10 text-white/70 text-sm rounded-lg px-4 py-2 mb-4">
          {actionMsg}
        </div>
      )}

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <StatCard label="Status" value={<span className={STATUS_COLORS[detail.status] ?? 'text-white'}>{detail.status}</span>} icon={<CheckCircle size={16} />} />
          <StatCard label="Staf Aktif" value={stats.stafAktif} icon={<Users size={16} />} />
          <StatCard label="Santri Aktif" value={stats.santriAktif} icon={<GraduationCap size={16} />} />
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-white/10">
        <button
          onClick={() => setTab('overview')}
          className={`px-4 py-2 text-sm border-b-2 transition -mb-px ${tab === 'overview' ? 'border-gold text-gold' : 'border-transparent text-white/50 hover:text-white'}`}
        >
          Overview
        </button>
        <button
          onClick={() => setTab('superuser')}
          className={`px-4 py-2 text-sm border-b-2 transition -mb-px flex items-center gap-1.5 ${tab === 'superuser' ? 'border-gold text-gold' : 'border-transparent text-white/50 hover:text-white'}`}
        >
          <Shield size={12} /> Superuser
        </button>
        <button
          onClick={() => setTab('config')}
          className={`px-4 py-2 text-sm border-b-2 transition -mb-px flex items-center gap-1.5 ${tab === 'config' ? 'border-gold text-gold' : 'border-transparent text-white/50 hover:text-white'}`}
        >
          <Settings size={12} /> White-label
        </button>
      </div>

      {tab === 'overview' && (
        <div className="space-y-4">
          <InfoRow label="ID" value={detail.id} mono />
          <InfoRow label="Plan" value={detail.planType} />
          <InfoRow label="Status" value={detail.status} />
          <InfoRow label="Trial berakhir" value={detail.trialEndsAt ? new Date(detail.trialEndsAt).toLocaleDateString('id-ID') : '—'} />
          <InfoRow label="Terdaftar" value={new Date(detail.createdAt).toLocaleString('id-ID')} />
          {detail.config && (
            <>
              <hr className="border-white/10" />
              <InfoRow label="Nama tampilan" value={detail.config.namaTampilan ?? '—'} />
              <InfoRow label="Tagline" value={detail.config.tagline ?? '—'} />
              <InfoRow label="Modul aktif" value={detail.config.activeModules?.join(', ') || '—'} />
            </>
          )}
        </div>
      )}

      {tab === 'superuser' && id && (
        <SuperuserTab pesantrenId={id} />
      )}

      {tab === 'config' && id && (
        <PesantrenConfigPage pesantrenId={id} initialConfig={detail.config ?? {}} onSaved={load} />
      )}
    </div>
  )
}

function StatCard({ label, value, icon }: { label: string; value: React.ReactNode; icon: React.ReactNode }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-4">
      <div className="flex items-center gap-2 text-white/40 text-xs mb-2">
        {icon} {label}
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
    </div>
  )
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start gap-4">
      <span className="w-36 shrink-0 text-white/40 text-sm">{label}</span>
      <span className={`text-white text-sm ${mono ? 'font-mono text-xs' : ''}`}>{value}</span>
    </div>
  )
}

function SuperuserTab({ pesantrenId }: { pesantrenId: string }) {
  const [su, setSu] = useState<PesantrenSuperuser | null | undefined>(undefined)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [nama, setNama] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  async function load() {
    setLoading(true)
    try {
      const res = await api.getSuperuser(pesantrenId)
      setSu(res.data)
      if (res.data) {
        setNama(res.data.nama)
        setEmail(res.data.email)
      }
    } catch {
      setSu(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [pesantrenId])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMsg(null)
    try {
      const body: { nama?: string; email?: string; password?: string } = {}
      if (su && nama !== su.nama) body.nama = nama
      if (su && email !== su.email) body.email = email
      if (password) body.password = password
      if (Object.keys(body).length === 0) {
        setMsg({ type: 'err', text: 'Tidak ada perubahan' })
        return
      }
      await api.updateSuperuser(pesantrenId, body)
      setMsg({ type: 'ok', text: 'Superuser berhasil diupdate' })
      setPassword('')
      setEditing(false)
      void load()
    } catch (err) {
      setMsg({ type: 'err', text: err instanceof Error ? err.message : 'Gagal menyimpan' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="text-white/40 text-sm py-8 text-center">Memuat...</div>

  if (!su) {
    return (
      <div className="bg-white/3 border border-white/10 rounded-xl p-8 text-center">
        <Shield size={32} className="mx-auto text-white/20 mb-3" />
        <p className="text-white/40 text-sm">Belum ada superuser untuk pesantren ini.</p>
        <p className="text-white/25 text-xs mt-1">Tambahkan saat mendaftarkan pesantren, atau lewat API.</p>
      </div>
    )
  }

  return (
    <div className="max-w-lg">
      {msg && (
        <div className={`text-sm rounded-lg px-4 py-2 mb-4 border ${msg.type === 'ok' ? 'bg-green-500/10 border-green-500/20 text-green-300' : 'bg-red-500/10 border-red-500/20 text-red-300'}`}>
          {msg.text}
        </div>
      )}

      {/* Info display */}
      {!editing && (
        <div className="bg-white/3 border border-white/10 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-white/60 text-sm">
              <Shield size={14} /> Akun Superuser
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-full border ${su.isActive ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
              {su.isActive ? 'Aktif' : 'Nonaktif'}
            </span>
          </div>
          <InfoRow label="Nama" value={su.nama} />
          <InfoRow label="Email" value={su.email} />
          <InfoRow label="Role" value={su.role} />
          <InfoRow label="ID" value={su.id} mono />
          <InfoRow label="Dibuat" value={new Date(su.createdAt).toLocaleString('id-ID')} />
          <div className="pt-3 border-t border-white/10">
            <button
              onClick={() => { setEditing(true); setMsg(null) }}
              className="px-4 py-2 text-sm bg-gold text-primary font-semibold rounded-lg hover:bg-gold/90"
            >
              Edit Akun
            </button>
          </div>
        </div>
      )}

      {/* Edit form */}
      {editing && (
        <form onSubmit={handleSave} className="bg-white/3 border border-white/10 rounded-xl p-5 space-y-4">
          <p className="text-white/60 text-sm font-medium mb-2">Edit Superuser</p>

          <div>
            <label className="block text-white/50 text-xs mb-1">Nama</label>
            <input
              value={nama}
              onChange={e => setNama(e.target.value)}
              minLength={2}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/50"
            />
          </div>

          <div>
            <label className="block text-white/50 text-xs mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold/50"
            />
          </div>

          <div>
            <label className="block text-white/50 text-xs mb-1">Password baru <span className="text-white/30">(kosongkan jika tidak diganti)</span></label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                minLength={password ? 8 : undefined}
                placeholder="Min. 8 karakter"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 pr-10 text-white text-sm focus:outline-none focus:border-gold/50"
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

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => { setEditing(false); setMsg(null); setPassword(''); setNama(su.nama); setEmail(su.email) }}
              className="flex-1 py-2 rounded-lg border border-white/10 text-white/60 text-sm hover:bg-white/5"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2 rounded-lg bg-gold text-primary font-semibold text-sm hover:bg-gold/90 disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
