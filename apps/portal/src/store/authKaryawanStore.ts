import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AkunKaryawan, SessionKaryawan } from '@shared/types'
import { db } from '@shared/index'

interface AuthKaryawanState {
  session: SessionKaryawan | null
  isLoading: boolean
  error: string | null
  login: (email: string, _password: string) => Promise<boolean>
  logout: () => void
  clearError: () => void
}

export const useAuthKaryawan = create<AuthKaryawanState>()(
  persist(
    (set) => ({
      session: null,
      isLoading: false,
      error: null,

      login: async (email, _password) => {
        set({ isLoading: true, error: null })
        await new Promise(r => setTimeout(r, 600))
        const akun: AkunKaryawan | undefined = db.akunKaryawan.find(
          a => a.email === email && a.isAktif
        )
        if (!akun) {
          set({ isLoading: false, error: 'Email tidak terdaftar atau akun tidak aktif.' })
          return false
        }
        const karyawan = db.karyawan.find(k => k.id === akun.karyawanId)
        if (!karyawan) {
          set({ isLoading: false, error: 'Data karyawan tidak ditemukan.' })
          return false
        }
        const session: SessionKaryawan = { akun, karyawan, token: `mock-karyawan-${akun.id}` }
        set({ session, isLoading: false })
        return true
      },

      logout: () => set({ session: null }),
      clearError: () => set({ error: null }),
    }),
    { name: 'pesantren_os_karyawan_session' }
  )
)
