import { createMiddleware } from 'hono/factory'
import { HTTPException } from 'hono/http-exception'
import { getTenantDb } from '../db/tenantClient'
import type { TenantDb } from '../db/tenantClient'

declare module 'hono' {
  interface ContextVariableMap {
    tenantDb: TenantDb
  }
}

// Extracts pesantrenId from JWT payload and provides scoped tenant DB client
export const resolveTenant = createMiddleware(async (c, next) => {
  const payload = c.get('jwtPayload')
  if (!payload?.pesantrenId) {
    throw new HTTPException(401, { message: 'Token tidak mengandung pesantren context' })
  }

  const db = await getTenantDb(payload.pesantrenId)
  c.set('tenantDb', db)
  await next()
})
