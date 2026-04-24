import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AdminSession {
  token: string
  admin: { id: string; email: string; nama: string }
}

interface AuthState {
  session: AdminSession | null
  login: (session: AdminSession) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      login: (session) => {
        localStorage.setItem('pesantren_os_platform_token', session.token)
        set({ session })
      },
      logout: () => {
        localStorage.removeItem('pesantren_os_platform_token')
        set({ session: null })
      },
    }),
    { name: 'pesantren_os_platform_session' }
  )
)
