import { createMiddleware } from 'hono/factory'
import { HTTPException } from 'hono/http-exception'

// The 25 official RoleStaf values matching the frontend
export type RoleStaf =
  | 'SUPER_ADMIN'
  | 'ADMIN_KEUANGAN'
  | 'BENDAHARA'
  | 'TELLER'
  | 'KEPALA_KEUANGAN'
  | 'KOORDINATOR_PPSB'
  | 'PANITIA_PPSB'
  | 'PENGUJI'
  | 'TIM_VALIDASI'
  | 'WALI_KELAS'
  | 'GURU'
  | 'ADMIN_AKADEMIK'
  | 'KEPALA_SEKOLAH'
  | 'PEMBINA_EKSKUL'
  | 'GURU_TAHFIDZ'
  | 'KEPALA_ASRAMA'
  | 'MUSYRIF'
  | 'PETUGAS_UKS'
  | 'SATPAM'
  | 'KASIR'
  | 'MANAJER_PRODUKSI'
  | 'KEPALA_UNIT_USAHA'
  | 'ADMIN_HR'
  | 'KEPALA_SDM'
  | 'PIMPINAN'

export function requireRole(...roles: RoleStaf[]) {
  return createMiddleware(async (c, next) => {
    const payload = c.get('jwtPayload')
    if (!payload) {
      throw new HTTPException(401, { message: 'Unauthorized' })
    }

    if (!roles.includes(payload.role as RoleStaf)) {
      throw new HTTPException(403, {
        message: `Akses ditolak. Role yang dibutuhkan: ${roles.join(' atau ')}`,
      })
    }

    await next()
  })
}

// Super admin bypass — SUPER_ADMIN can do everything
export function requireRoleOrSuperAdmin(...roles: RoleStaf[]) {
  return requireRole('SUPER_ADMIN', ...roles)
}
