import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { eq, desc, and } from 'drizzle-orm'
import type { Context } from 'hono'
import { requireCtx } from '../middleware/auth'
import { resolveTenant } from '../middleware/resolveTenant'
import { requireRoleOrSuperAdmin } from '../middleware/rbac'
import { masterSantri, auditLogMaster, riwayatKelas } from '../db/schema/masterSantri'
import { nanoid } from 'nanoid'

const app = new Hono()

app.use('*', requireCtx('STAF'), resolveTenant)

// GET /api/master-santri
app.get('/', async (c: Context) => {
  const db = c.get('tenantDb')
  const search = c.req.query('search') ?? ''
  const status = c.req.query('status')
  const lembaga = c.req.query('lembaga')

  const rows = await db.select().from(masterSantri).orderBy(desc(masterSantri.createdAt))

  const filtered = rows.filter((s: typeof masterSantri.$inferSelect) => {
    if (search && !s.nama.toLowerCase().includes(search.toLowerCase()) && !s.nis?.includes(search)) return false
    if (status && s.status !== status) return false
    if (lembaga && s.lembaga !== lembaga) return false
    return true
  })

  return c.json({ data: filtered, total: filtered.length })
})

// GET /api/master-santri/:id
app.get('/:id', async (c: Context) => {
  const db = c.get('tenantDb')
  const id = c.req.param('id')
  if (!id) return c.json({ error: 'BAD_REQUEST' }, 400)

  const [santri] = await db.select().from(masterSantri).where(eq(masterSantri.id, id)).limit(1)
  if (!santri) return c.json({ error: 'NOT_FOUND', message: 'Santri tidak ditemukan' }, 404)

  const riwayat = await db.select().from(riwayatKelas).where(eq(riwayatKelas.santriId, id)).orderBy(desc(riwayatKelas.createdAt))
  const auditLog = await db.select().from(auditLogMaster)
    .where(and(eq(auditLogMaster.targetTipe, 'MASTER_SANTRI'), eq(auditLogMaster.targetId, id)))
    .orderBy(desc(auditLogMaster.createdAt))

  return c.json({ data: { ...santri, riwayatKelas: riwayat, auditLog } })
})

// PATCH /api/master-santri/:id
const updateSchema = z.object({
  namaPanggilan: z.string().optional(),
  fotoUrl: z.string().url().optional(),
  golonganDarah: z.string().optional(),
  alergi: z.string().optional(),
  riwayatPenyakit: z.string().optional(),
  kontakDarurat: z.array(z.object({ nama: z.string(), hubungan: z.string(), telepon: z.string() })).optional(),
  asramaId: z.string().optional(),
  kamarId: z.string().optional(),
})

app.patch(
  '/:id',
  requireRoleOrSuperAdmin('PANITIA_PPSB', 'KOORDINATOR_PPSB', 'KEPALA_ASRAMA', 'MUSYRIF'),
  zValidator('json', updateSchema),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const payload = c.get('jwtPayload')
    const id = c.req.param('id')
    if (!id) return c.json({ error: 'BAD_REQUEST' }, 400)
    const updates = c.req.valid('json' as never) as z.infer<typeof updateSchema>

    const [existing] = await db.select().from(masterSantri).where(eq(masterSantri.id, id)).limit(1)
    if (!existing) return c.json({ error: 'NOT_FOUND' }, 404)

    const filtered = Object.fromEntries(Object.entries(updates).filter(([, v]) => v !== undefined))
    await db.update(masterSantri).set({ ...filtered, updatedAt: new Date() }).where(eq(masterSantri.id, id))

    await db.insert(auditLogMaster).values({
      id: nanoid(),
      targetTipe: 'MASTER_SANTRI',
      targetId: id,
      aksi: 'UPDATE',
      stafId: payload.userId,
      sebelum: existing as Record<string, unknown>,
      sesudah: { ...existing, ...filtered } as Record<string, unknown>,
    })

    const [updated] = await db.select().from(masterSantri).where(eq(masterSantri.id, id)).limit(1)
    return c.json({ data: updated, message: 'Data santri berhasil diupdate' })
  }
)

// PATCH /api/master-santri/:id/status
const statusSchema = z.object({
  status: z.enum(['AKTIF', 'ALUMNI', 'PINDAH', 'DIKELUARKAN', 'LULUS']),
})

app.patch(
  '/:id/status',
  requireRoleOrSuperAdmin('KOORDINATOR_PPSB'),
  zValidator('json', statusSchema),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const payload = c.get('jwtPayload')
    const id = c.req.param('id')
    if (!id) return c.json({ error: 'BAD_REQUEST' }, 400)
    const { status } = c.req.valid('json' as never) as z.infer<typeof statusSchema>

    const [existing] = await db.select({ status: masterSantri.status }).from(masterSantri).where(eq(masterSantri.id, id)).limit(1)
    if (!existing) return c.json({ error: 'NOT_FOUND' }, 404)

    await db.update(masterSantri).set({ status, updatedAt: new Date() }).where(eq(masterSantri.id, id))

    await db.insert(auditLogMaster).values({
      id: nanoid(),
      targetTipe: 'MASTER_SANTRI',
      targetId: id,
      aksi: 'UBAH_STATUS',
      stafId: payload.userId,
      sebelum: { status: existing.status },
      sesudah: { status },
    })

    return c.json({ message: `Status santri berhasil diubah ke ${status}` })
  }
)

export default app
