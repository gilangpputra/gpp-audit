import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { UserStaf, SessionStaf, RoleStaf } from '@shared/types'

interface AuthPanelState {
  session: SessionStaf | null
  isLoading: boolean
  error: string | null

  login: (email: string, password: string, pesantrenKode?: string) => Promise<boolean>
  logout: () => void
  clearError: () => void
  hasRole: (role: RoleStaf) => boolean
  hasAnyRole: (roles: RoleStaf[]) => boolean
}

export const useAuthPanel = create<AuthPanelState>()(
  persist(
    (set, get) => ({
      session: null,
      isLoading: false,
      error: null,

      login: async (email, password, pesantrenKode) => {
        set({ isLoading: true, error: null })
        try {
          const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, ...(pesantrenKode ? { pesantrenKode } : {}) }),
          })

          const body = await res.json() as {
            token?: string
            user?: { id: string; nama: string; email: string; role: string; ctx: string; pesantrenKode: string }
            error?: string
            message?: string
            tenants?: Array<{ kode: string }>
          }

          if (res.status === 300 && body.tenants) {
            set({ isLoading: false, error: `Email terdaftar di beberapa pesantren. Masukkan kode pesantren: ${body.tenants.map(t => t.kode).join(', ')}` })
            return false
          }

          if (!res.ok || !body.token || !body.user) {
            set({ isLoading: false, error: body.message ?? 'Email atau password salah' })
            return false
          }

          const user: UserStaf = {
            id: body.user.id,
            nama: body.user.nama,
            email: body.user.email,
            role: [body.user.role as RoleStaf],
            lembaga_ids: [],
            aktif: true,
            created_at: new Date().toISOString(),
          }

          const session: SessionStaf = {
            user,
            token: body.token,
            expires_at: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
          }

          set({ session, isLoading: false })
          return true
        } catch {
          set({ isLoading: false, error: 'Tidak dapat terhubung ke server. Pastikan API berjalan.' })
          return false
        }
      },

      logout: () => set({ session: null }),
      clearError: () => set({ error: null }),

      hasRole: (role) => {
        const { session } = get()
        return session?.user.role.includes(role) ?? false
      },

      hasAnyRole: (roles) => {
        const { session } = get()
        if (!session) return false
        return roles.some(r => session.user.role.includes(r))
      },
    }),
    { name: 'panel-auth' }
  )
)
