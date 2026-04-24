import { createMiddleware } from 'hono/factory'
import { HTTPException } from 'hono/http-exception'
import { jwtVerify } from 'jose'

const PLATFORM_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET_PLATFORM ?? 'platform-secret-change-in-production'
)

export interface PlatformAdminPayload {
  adminId: string
  email: string
  nama: string
  type: 'PLATFORM_ADMIN'
}

declare module 'hono' {
  interface ContextVariableMap {
    platformAdmin: PlatformAdminPayload
  }
}

export const requirePlatformAuth = createMiddleware(async (c, next) => {
  const authHeader = c.req.header('Authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    throw new HTTPException(401, { message: 'Missing platform authorization token' })
  }

  const token = authHeader.slice(7)
  try {
    const { payload } = await jwtVerify(token, PLATFORM_SECRET)
    if (payload['type'] !== 'PLATFORM_ADMIN') {
      throw new HTTPException(403, { message: 'Not a platform admin token' })
    }
    c.set('platformAdmin', payload as unknown as PlatformAdminPayload)
  } catch {
    throw new HTTPException(401, { message: 'Invalid or expired platform token' })
  }

  await next()
})
