import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { eq } from 'drizzle-orm'
import type { Context } from 'hono'
import { SignJWT } from 'jose'
import bcrypt from 'bcrypt'
import { registryDb } from '../../db/registryClient'
import { platformAdmin } from '../../db/schema/registry'
import { loginRateLimiter } from '../../middleware/rateLimiter'

const PLATFORM_SECRET = new TextEncoder().encode(
  process.env['JWT_SECRET_PLATFORM'] ?? 'platform-secret-change-in-production'
)
const JWT_EXPIRY = process.env['JWT_EXPIRY_PLATFORM'] ?? '8h'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

const app = new Hono()

app.post('/login', loginRateLimiter, zValidator('json', loginSchema), async (c: Context) => {
  const { email, password } = c.req.valid('json' as never) as z.infer<typeof loginSchema>

  const [admin] = await registryDb
    .select()
    .from(platformAdmin)
    .where(eq(platformAdmin.email, email))
    .limit(1)

  if (!admin || !admin.isActive) {
    return c.json({ error: 'INVALID_CREDENTIALS', message: 'Email atau password salah' }, 401)
  }

  const valid = await bcrypt.compare(password, admin.passwordHash)
  if (!valid) {
    return c.json({ error: 'INVALID_CREDENTIALS', message: 'Email atau password salah' }, 401)
  }

  const token = await new SignJWT({
    adminId: admin.id,
    email: admin.email,
    nama: admin.nama,
    type: 'PLATFORM_ADMIN',
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRY)
    .sign(PLATFORM_SECRET)

  await registryDb.update(platformAdmin).set({ updatedAt: new Date() }).where(eq(platformAdmin.id, admin.id))

  return c.json({
    token,
    admin: { id: admin.id, email: admin.email, nama: admin.nama },
  })
})

export default app
