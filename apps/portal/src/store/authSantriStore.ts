import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AkunSantri, SessionSantri } from '@shared/types'
import { db } from '@shared/index'

interface AuthSantriState {
  session: SessionSantri | null
  isLoading: boolean
  error: string | null
  login: (nisOrEmail: string, _password: string) => Promise<boolean>
  logout: () => void
  clearError: () => void
}

export const useAuthSantri = create<AuthSantriState>()(
  persist(
    (set) => ({
      session: null,
      isLoading: false,
      error: null,

      login: async (nisOrEmail, _password) => {
        set({ isLoading: true, error: null })
        await new Promise(r => setTimeout(r, 600))
        const akun: AkunSantri | undefined = db.akunSantri.find(
          a => (a.nis === nisOrEmail || a.email === nisOrEmail) && a.isAktif
        )
        if (!akun) {
          set({ isLoading: false, error: 'NIS/email tidak terdaftar atau akun tidak aktif.' })
          return false
        }
        const santri = db.masterSantri.find(s => s.id === akun.santriId)
        if (!santri) {
          set({ isLoading: false, error: 'Data santri tidak ditemukan.' })
          return false
        }
        const session: SessionSantri = { akun, santri, token: `mock-santri-${akun.id}` }
        set({ session, isLoading: false })
        return true
      },

      logout: () => set({ session: null }),
      clearError: () => set({ error: null }),
    }),
    { name: 'pesantren_os_santri_session' }
  )
)
