import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AkunOrtu, SessionOrtu } from '@shared/types'
import { db } from '@shared/index'

interface AuthOrtuState {
  session: SessionOrtu | null
  isLoading: boolean
  error: string | null
  login: (email: string, _password: string) => Promise<boolean>
  logout: () => void
  clearError: () => void
}

export const useAuthOrtu = create<AuthOrtuState>()(
  persist(
    (set) => ({
      session: null,
      isLoading: false,
      error: null,

      login: async (email, _password) => {
        set({ isLoading: true, error: null })
        await new Promise(r => setTimeout(r, 600))
        const akun: AkunOrtu | undefined = db.akunOrtu.find(a => a.email === email && a.isAktif)
        if (!akun) {
          set({ isLoading: false, error: 'Email tidak terdaftar atau akun tidak aktif.' })
          return false
        }
        const session: SessionOrtu = { akun, token: `mock-ortu-${akun.id}` }
        set({ session, isLoading: false })
        return true
      },

      logout: () => set({ session: null }),
      clearError: () => set({ error: null }),
    }),
    { name: 'pesantren_os_ortu_session' }
  )
)
