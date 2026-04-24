import { createMiddleware } from 'hono/factory'
import { HTTPException } from 'hono/http-exception'
import { jwtVerify } from 'jose'

export type UserContext = 'STAF' | 'CALON_SANTRI' | 'ORTU' | 'SANTRI' | 'KARYAWAN'

export interface TenantJwtPayload {
  pesantrenId: string
  pesantrenKode: string
  schema: string
  userId: string
  role: string
  ctx: UserContext
  iat: number
  exp: number
}

declare module 'hono' {
  interface ContextVariableMap {
    jwtPayload: TenantJwtPayload
  }
}

const SECRETS: Record<UserContext, string> = {
  STAF: process.env.JWT_SECRET_STAF ?? 'staf-secret',
  CALON_SANTRI: process.env.JWT_SECRET_CALON_SANTRI ?? 'calon-santri-secret',
  ORTU: process.env.JWT_SECRET_ORTU ?? 'ortu-secret',
  SANTRI: process.env.JWT_SECRET_SANTRI ?? 'santri-secret',
  KARYAWAN: process.env.JWT_SECRET_KARYAWAN ?? 'karyawan-secret',
}

export function getSecret(ctx: UserContext): Uint8Array {
  return new TextEncoder().encode(SECRETS[ctx])
}

// Generic auth middleware — verifies token, sets jwtPayload on context
export const requireAuth = createMiddleware(async (c, next) => {
  const authHeader = c.req.header('Authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    throw new HTTPException(401, { message: 'Missing authorization token' })
  }

  const token = authHeader.slice(7)
  let payload: TenantJwtPayload | null = null

  // Try each context secret until one validates
  for (const ctx of Object.keys(SECRETS) as UserContext[]) {
    try {
      const result = await jwtVerify(token, getSecret(ctx))
      payload = result.payload as unknown as TenantJwtPayload
      break
    } catch {
      // try next
    }
  }

  if (!payload) {
    throw new HTTPException(401, { message: 'Invalid or expired token' })
  }

  c.set('jwtPayload', payload)
  await next()
})

// Specific context middleware — only allows tokens issued for a given user type
export function requireCtx(...contexts: UserContext[]) {
  return createMiddleware(async (c, next) => {
    const authHeader = c.req.header('Authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      throw new HTTPException(401, { message: 'Missing authorization token' })
    }

    const token = authHeader.slice(7)
    let payload: TenantJwtPayload | null = null

    for (const ctx of contexts) {
      try {
        const result = await jwtVerify(token, getSecret(ctx))
        payload = result.payload as unknown as TenantJwtPayload
        break
      } catch {
        // try next
      }
    }

    if (!payload) {
      throw new HTTPException(401, { message: 'Invalid or expired token' })
    }

    c.set('jwtPayload', payload)
    await next()
  })
}
