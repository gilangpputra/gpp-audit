import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { eq } from 'drizzle-orm'
import type { Context } from 'hono'
import { SignJWT } from 'jose'
import bcrypt from 'bcrypt'
import { registryDb } from '../db/registryClient'
import { pesantrenRegistry, pesantrenConfig, userEmailIndex } from '../db/schema/registry'
import { getTenantDb } from '../db/tenantClient'
import { staf, akunCalonSantri, akunOrtu, akunSantri, akunKaryawan } from '../db/schema/auth'
import { loginRateLimiter } from '../middleware/rateLimiter'
import { requireAuth, getSecret } from '../middleware/auth'
import { resolveTenant } from '../middleware/resolveTenant'
import type { UserContext } from '../middleware/auth'
import { nanoid } from 'nanoid'

const JWT_EXPIRY = process.env['JWT_EXPIRY'] ?? '24h'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  pesantrenKode: z.string().optional(),
})

const USER_CONTEXT_ORDER: UserContext[] = ['STAF', 'CALON_SANTRI', 'ORTU', 'SANTRI', 'KARYAWAN']

// Maps ctx to its account table
function getAccountTable(ctx: UserContext) {
  switch (ctx) {
    case 'STAF': return staf
    case 'CALON_SANTRI': return akunCalonSantri
    case 'ORTU': return akunOrtu
    case 'SANTRI': return akunSantri
    case 'KARYAWAN': return akunKaryawan
  }
}

async function findUserInTenant(
  pesantrenId: string,
  email: string
): Promise<{ user: Record<string, unknown>; ctx: UserContext } | null> {
  const db = await getTenantDb(pesantrenId)
  for (const ctx of USER_CONTEXT_ORDER) {
    const table = getAccountTable(ctx)
    const rows = await db.select().from(table as typeof staf).where(eq((table as typeof staf).email, email)).limit(1)
    const user = rows[0]
    if (user && (user as Record<string, unknown>)['isActive']) {
      return { user: user as Record<string, unknown>, ctx }
    }
  }
  return null
}

async function issueToken(
  user: Record<string, unknown>,
  ctx: UserContext,
  pesantrenId: string,
  pesantrenKode: string,
  schemaName: string
): Promise<string> {
  return new SignJWT({
    pesantrenId,
    pesantrenKode,
    schema: schemaName,
    userId: user['id'] as string,
    role: (user['role'] as string | undefined) ?? ctx,
    ctx,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRY)
    .sign(getSecret(ctx))
}

const app = new Hono()

// POST /api/auth/login — unified login
app.post('/login', loginRateLimiter, zValidator('json', loginSchema), async (c: Context) => {
  const { email, password, pesantrenKode } = c.req.valid('json' as never) as z.infer<typeof loginSchema>

  let targets: Array<{ pesantrenId: string; pesantrenKode: string; schemaName: string }> = []

  if (pesantrenKode) {
    const [registry] = await registryDb
      .select({ id: pesantrenRegistry.id, kode: pesantrenRegistry.kode, schemaName: pesantrenRegistry.schemaName, status: pesantrenRegistry.status })
      .from(pesantrenRegistry)
      .where(eq(pesantrenRegistry.kode, pesantrenKode))
      .limit(1)

    if (!registry || registry.status !== 'AKTIF') {
      return c.json({ error: 'TENANT_NOT_FOUND', message: 'Pesantren tidak ditemukan atau tidak aktif' }, 404)
    }
    targets = [{ pesantrenId: registry.id, pesantrenKode: registry.kode, schemaName: registry.schemaName }]
  } else {
    const rows = await registryDb
      .select({ pesantrenId: userEmailIndex.pesantrenId, pesantrenKode: userEmailIndex.pesantrenKode, schemaName: userEmailIndex.schemaName })
      .from(userEmailIndex)
      .where(eq(userEmailIndex.email, email))

    if (rows.length === 0) {
      return c.json({ error: 'INVALID_CREDENTIALS', message: 'Email atau password salah' }, 401)
    }
    targets = rows
  }

  // Multiple tenants → return picker
  if (targets.length > 1) {
    return c.json({
      error: 'MULTIPLE_TENANTS',
      message: 'Email terdaftar di lebih dari satu pesantren. Pilih pesantren Anda.',
      tenants: targets.map(t => ({ kode: t.pesantrenKode })),
    }, 300)
  }

  const target = targets[0]
  if (!target) return c.json({ error: 'INVALID_CREDENTIALS', message: 'Email atau password salah' }, 401)

  const found = await findUserInTenant(target.pesantrenId, email)
  if (!found) return c.json({ error: 'INVALID_CREDENTIALS', message: 'Email atau password salah' }, 401)

  const valid = await bcrypt.compare(password, found.user['passwordHash'] as string)
  if (!valid) return c.json({ error: 'INVALID_CREDENTIALS', message: 'Email atau password salah' }, 401)

  const token = await issueToken(found.user, found.ctx, target.pesantrenId, target.pesantrenKode, target.schemaName)

  return c.json({
    token,
    user: {
      id: found.user['id'],
      nama: found.user['nama'],
      email: found.user['email'],
      role: (found.user['role'] as string | undefined) ?? found.ctx,
      ctx: found.ctx,
      pesantrenKode: target.pesantrenKode,
    },
  })
})

// GET /api/auth/config — public, no auth
app.get('/config', async (c: Context) => {
  const kode = c.req.query('kode')
  const host = c.req.header('host') ?? ''

  let registry: typeof pesantrenRegistry.$inferSelect | null = null

  if (kode) {
    const [row] = await registryDb.select().from(pesantrenRegistry).where(eq(pesantrenRegistry.kode, kode)).limit(1)
    registry = row ?? null
  } else if (host) {
    // Try subdomain slug first
    const subdomain = host.split('.')[0] ?? ''
    const [bySubdomain] = await registryDb.select().from(pesantrenRegistry).where(eq(pesantrenRegistry.schemaName, subdomain)).limit(1)
    if (bySubdomain) {
      registry = bySubdomain
    } else {
      // Try custom domain (domain column is nullable; only query when host looks like a custom domain)
      const [byDomain] = await registryDb.select().from(pesantrenRegistry).where(eq(pesantrenRegistry.domain, host)).limit(1)
      registry = byDomain ?? null
    }
  }

  if (!registry) return c.json({ error: 'NOT_FOUND', message: 'Pesantren tidak ditemukan' }, 404)

  const [config] = await registryDb.select().from(pesantrenConfig).where(eq(pesantrenConfig.pesantrenId, registry.id)).limit(1)

  return c.json({
    pesantren: { id: registry.id, kode: registry.kode, nama: registry.nama, status: registry.status },
    config: config ?? { primaryColor: '#2563EB', secondaryColor: '#7C3AED', accentColor: '#F59E0B', namaTampilan: registry.nama, activeModules: [] },
  })
})

// GET /api/auth/me
app.get('/me', requireAuth, resolveTenant, (c: Context) => c.json({ data: c.get('jwtPayload') }))

// POST /api/auth/logout
app.post('/logout', (c: Context) => c.json({ message: 'Logout berhasil' }))

export default app
