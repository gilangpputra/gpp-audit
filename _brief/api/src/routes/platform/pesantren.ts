import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { eq, desc } from 'drizzle-orm'
import type { Context } from 'hono'
import bcrypt from 'bcrypt'
import { registryDb } from '../../db/registryClient'
import { pesantrenRegistry, pesantrenConfig, userEmailIndex } from '../../db/schema/registry'
import { requirePlatformAuth } from '../../middleware/platformAuth'
import { provisionTenantSchema, suspendTenant, activateTenant } from '../../services/tenantProvisioner'
import { invalidateTenantCache } from '../../db/tenantClient'
import { pool } from '../../db/pool'
import { nanoid } from 'nanoid'

const createSchema = z.object({
  nama: z.string().min(3).max(200),
  kode: z.string().min(2).max(20).regex(/^[A-Z0-9_]+$/, 'Kode harus huruf kapital, angka, atau underscore'),
  planType: z.enum(['TRIAL', 'BASIC', 'PRO', 'ENTERPRISE']).default('TRIAL'),
  superuser: z.object({
    nama: z.string().min(2).max(100),
    email: z.string().email(),
    password: z.string().min(8),
  }).optional(),
})

const configSchema = z.object({
  logoUrl: z.string().url().optional(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  namaTampilan: z.string().min(1).max(200).optional(),
  tagline: z.string().max(500).optional(),
  activeModules: z.array(z.string()).optional(),
})

function toSchemaName(kode: string): string {
  return kode.toLowerCase().replace(/[^a-z0-9_]/g, '_')
}

const app = new Hono()

app.use('*', requirePlatformAuth)

// GET /platform/pesantren
app.get('/', async (c: Context) => {
  const rows = await registryDb
    .select({
      id: pesantrenRegistry.id,
      nama: pesantrenRegistry.nama,
      kode: pesantrenRegistry.kode,
      schemaName: pesantrenRegistry.schemaName,
      planType: pesantrenRegistry.planType,
      status: pesantrenRegistry.status,
      trialEndsAt: pesantrenRegistry.trialEndsAt,
      createdAt: pesantrenRegistry.createdAt,
    })
    .from(pesantrenRegistry)
    .orderBy(desc(pesantrenRegistry.createdAt))

  return c.json({ data: rows, total: rows.length })
})

// POST /platform/pesantren
app.post('/', zValidator('json', createSchema), async (c: Context) => {
  const { nama, kode, planType, superuser } = c.req.valid('json' as never) as z.infer<typeof createSchema>
  const schemaName = toSchemaName(kode)

  const [existing] = await registryDb
    .select({ id: pesantrenRegistry.id })
    .from(pesantrenRegistry)
    .where(eq(pesantrenRegistry.kode, kode))
    .limit(1)

  if (existing) {
    return c.json({ error: 'KODE_EXISTS', message: `Kode ${kode} sudah digunakan` }, 409)
  }

  const id = nanoid()

  try {
    await provisionTenantSchema({ id, nama, kode, schemaName, planType })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error'
    return c.json({ error: 'PROVISION_FAILED', message: `Gagal menyiapkan database: ${msg}` }, 500)
  }

  // Create superuser (SUPER_ADMIN) in tenant schema
  if (superuser) {
    const staffId = nanoid()
    const passwordHash = await bcrypt.hash(superuser.password, 12)
    const client = await pool.connect()
    try {
      await client.query(`SET search_path TO "${schemaName}", public`)
      await client.query(
        `INSERT INTO staf (id, nama, email, password_hash, role, pesantren_kode, is_active)
         VALUES ($1, $2, $3, $4, 'SUPER_ADMIN', $5, true)`,
        [staffId, superuser.nama, superuser.email, passwordHash, kode]
      )
    } finally {
      client.release()
    }
    await registryDb.insert(userEmailIndex).values({
      id: nanoid(),
      email: superuser.email,
      pesantrenId: id,
      pesantrenKode: kode,
      schemaName,
      userType: 'STAF',
      userId: staffId,
    })
  }

  const [created] = await registryDb.select().from(pesantrenRegistry).where(eq(pesantrenRegistry.id, id)).limit(1)
  const message = superuser
    ? `Pesantren ${nama} berhasil didaftarkan dengan akun superuser ${superuser.email}`
    : `Pesantren ${nama} berhasil didaftarkan`
  return c.json({ data: created, message }, 201)
})

// GET /platform/pesantren/:id
app.get('/:id', async (c: Context) => {
  const id = c.req.param('id')!

  const [registry] = await registryDb.select().from(pesantrenRegistry).where(eq(pesantrenRegistry.id, id)).limit(1)
  if (!registry) return c.json({ error: 'NOT_FOUND', message: 'Pesantren tidak ditemukan' }, 404)

  const [config] = await registryDb.select().from(pesantrenConfig).where(eq(pesantrenConfig.pesantrenId, id)).limit(1)
  return c.json({ data: { ...registry, config: config ?? null } })
})

// PATCH /platform/pesantren/:id/config
app.patch('/:id/config', zValidator('json', configSchema), async (c: Context) => {
  const id = c.req.param('id')!
  const updates = c.req.valid('json' as never) as z.infer<typeof configSchema>

  const [registry] = await registryDb.select({ id: pesantrenRegistry.id }).from(pesantrenRegistry).where(eq(pesantrenRegistry.id, id)).limit(1)
  if (!registry) return c.json({ error: 'NOT_FOUND' }, 404)

  const filtered = Object.fromEntries(Object.entries(updates).filter(([, v]) => v !== undefined))
  await registryDb.update(pesantrenConfig).set({ ...filtered, updatedAt: new Date() }).where(eq(pesantrenConfig.pesantrenId, id))

  const [updated] = await registryDb.select().from(pesantrenConfig).where(eq(pesantrenConfig.pesantrenId, id)).limit(1)
  return c.json({ data: updated, message: 'Konfigurasi berhasil diupdate' })
})

// POST /platform/pesantren/:id/suspend
app.post('/:id/suspend', async (c: Context) => {
  const id = c.req.param('id')!
  await suspendTenant(id)
  invalidateTenantCache(id)
  return c.json({ message: 'Pesantren berhasil di-suspend' })
})

// POST /platform/pesantren/:id/activate
app.post('/:id/activate', async (c: Context) => {
  const id = c.req.param('id')!
  await activateTenant(id)
  return c.json({ message: 'Pesantren berhasil diaktifkan' })
})

// GET /platform/pesantren/:id/superuser
app.get('/:id/superuser', async (c: Context) => {
  const id = c.req.param('id')!
  const [registry] = await registryDb
    .select({ schemaName: pesantrenRegistry.schemaName, kode: pesantrenRegistry.kode })
    .from(pesantrenRegistry)
    .where(eq(pesantrenRegistry.id, id))
    .limit(1)
  if (!registry) return c.json({ error: 'NOT_FOUND' }, 404)

  const client = await pool.connect()
  try {
    await client.query(`SET search_path TO "${registry.schemaName}", public`)
    const result = await client.query(
      `SELECT id, nama, email, role, is_active, created_at FROM staf WHERE role = 'SUPER_ADMIN' LIMIT 1`
    )
    if (result.rows.length === 0) return c.json({ data: null })
    const row = result.rows[0] as { id: string; nama: string; email: string; role: string; is_active: boolean; created_at: string }
    return c.json({ data: { id: row.id, nama: row.nama, email: row.email, role: row.role, isActive: row.is_active, createdAt: row.created_at } })
  } finally {
    client.release()
  }
})

// PATCH /platform/pesantren/:id/superuser
app.patch('/:id/superuser', zValidator('json', z.object({
  nama: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  password: z.string().min(8).optional(),
})), async (c: Context) => {
  const id = c.req.param('id')!
  const updates = c.req.valid('json' as never) as { nama?: string; email?: string; password?: string }

  if (!updates.nama && !updates.email && !updates.password) {
    return c.json({ error: 'NOTHING_TO_UPDATE', message: 'Tidak ada field yang diupdate' }, 400)
  }

  const [registry] = await registryDb
    .select({ schemaName: pesantrenRegistry.schemaName, kode: pesantrenRegistry.kode })
    .from(pesantrenRegistry)
    .where(eq(pesantrenRegistry.id, id))
    .limit(1)
  if (!registry) return c.json({ error: 'NOT_FOUND' }, 404)

  const client = await pool.connect()
  try {
    await client.query(`SET search_path TO "${registry.schemaName}", public`)
    const existing = await client.query(`SELECT id, email FROM staf WHERE role = 'SUPER_ADMIN' LIMIT 1`)
    if (existing.rows.length === 0) return c.json({ error: 'NO_SUPERUSER', message: 'Belum ada superuser untuk pesantren ini' }, 404)

    const su = existing.rows[0] as { id: string; email: string }
    const setClauses: string[] = ['updated_at = NOW()']
    const params: unknown[] = []

    if (updates.nama) { params.push(updates.nama); setClauses.push(`nama = $${params.length}`) }
    if (updates.email) { params.push(updates.email); setClauses.push(`email = $${params.length}`) }
    if (updates.password) {
      const hash = await bcrypt.hash(updates.password, 12)
      params.push(hash); setClauses.push(`password_hash = $${params.length}`)
    }
    params.push(su.id)
    await client.query(`UPDATE staf SET ${setClauses.join(', ')} WHERE id = $${params.length}`, params)

    // Sync email change to user_email_index
    if (updates.email && updates.email !== su.email) {
      await registryDb
        .update(userEmailIndex)
        .set({ email: updates.email })
        .where(eq(userEmailIndex.userId, su.id))
    }

    return c.json({ message: 'Superuser berhasil diupdate' })
  } finally {
    client.release()
  }
})

// GET /platform/pesantren/:id/stats
app.get('/:id/stats', async (c: Context) => {
  const id = c.req.param('id')!

  const [registry] = await registryDb
    .select({ schemaName: pesantrenRegistry.schemaName, status: pesantrenRegistry.status })
    .from(pesantrenRegistry)
    .where(eq(pesantrenRegistry.id, id))
    .limit(1)

  if (!registry) return c.json({ error: 'NOT_FOUND' }, 404)

  const client = await pool.connect()
  try {
    await client.query(`SET search_path TO "${registry.schemaName}", public`)
    const [stafCount, santriCount] = await Promise.all([
      client.query('SELECT COUNT(*) FROM staf WHERE is_active = true'),
      client.query("SELECT COUNT(*) FROM master_santri WHERE status = 'AKTIF'"),
    ])
    return c.json({
      data: {
        pesantrenId: id,
        status: registry.status,
        stafAktif: Number((stafCount.rows[0] as { count: string }).count),
        santriAktif: Number((santriCount.rows[0] as { count: string }).count),
      },
    })
  } finally {
    client.release()
  }
})

export default app
