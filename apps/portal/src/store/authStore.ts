import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AkunCalonSantri, SessionCalonSantri } from '@shared/types'
import { db } from '@shared/index'

interface AuthPortalState {
  session: SessionCalonSantri | null
  isLoading: boolean
  error: string | null

  login: (email: string, password: string) => Promise<boolean>
  register: (data: { email: string; nama_lengkap: string; no_hp: string; password: string }) => Promise<boolean>
  logout: () => void
  clearError: () => void
}

export const useAuthPortal = create<AuthPortalState>()(
  persist(
    (set, get) => ({
      session: null,
      isLoading: false,
      error: null,

      login: async (email, _password) => {
        set({ isLoading: true, error: null })
        // Mock: cek dari db
        await new Promise(r => setTimeout(r, 600))
        const akun = db.akunCalonSantri.find(a => a.email === email)
        if (!akun) {
          set({ isLoading: false, error: 'Email tidak terdaftar.' })
          return false
        }
        // Mock: password apapun diterima di dev mode
        const session: SessionCalonSantri = {
          akun,
          token: `mock-token-${akun.id}`,
        }
        set({ session, isLoading: false })
        return true
      },

      register: async (data) => {
        set({ isLoading: true, error: null })
        await new Promise(r => setTimeout(r, 800))
        // Mock: cek duplikat email
        const existing = db.akunCalonSantri.find(a => a.email === data.email)
        if (existing) {
          set({ isLoading: false, error: 'Email sudah terdaftar. Silakan login.' })
          return false
        }
        const akun: AkunCalonSantri = {
          id: `akun-cs-${Date.now()}`,
          email: data.email,
          nama_lengkap: data.nama_lengkap,
          no_hp: data.no_hp,
          email_verified: false,
          created_at: new Date().toISOString(),
        }
        // Mock: push ke in-memory db (tidak persist ke file)
        db.akunCalonSantri.push(akun)
        const session: SessionCalonSantri = {
          akun,
          token: `mock-token-${akun.id}`,
        }
        set({ session, isLoading: false })
        return true
      },

      logout: () => set({ session: null }),
      clearError: () => set({ error: null }),
    }),
    { name: 'portal-auth' }
  )
)
