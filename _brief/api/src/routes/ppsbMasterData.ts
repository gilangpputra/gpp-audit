/**
 * PPSB master-data CRUD: lembaga, gelombang, jalur + file upload.
 * Mounted at /api/ppsb alongside ppsb.ts.
 */
import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { eq, desc } from 'drizzle-orm'
import type { Context } from 'hono'
import fs from 'node:fs'
import path from 'node:path'
import { requireCtx } from '../middleware/auth'
import { resolveTenant } from '../middleware/resolveTenant'
import { requireRoleOrSuperAdmin } from '../middleware/rbac'
import { lembaga, gelombang, jalur, pendaftaran, komponenUjian, hasilUjian } from '../db/schema/ppsb'
import { nanoid } from 'nanoid'

const app = new Hono()

app.use('*', requireCtx('STAF'), resolveTenant)

// ─── LEMBAGA ─────────────────────────────────────────────────────────────────

app.get('/lembaga-all', async (c: Context) => {
  const db = c.get('tenantDb')
  const rows = await db.select().from(lembaga).orderBy(lembaga.nama)
  return c.json({ data: rows })
})

app.get('/gelombang-all', async (c: Context) => {
  const db = c.get('tenantDb')
  const rows = await db.select().from(gelombang).orderBy(desc(gelombang.createdAt))
  
  // Attach komponen for each gelombang
  const withKomponen = await Promise.all(rows.map(async (r) => {
    const komp = await db.select().from(komponenUjian).where(eq(komponenUjian.gelombangId, r.id)).orderBy(komponenUjian.bobot)
    return { ...r, komponen: komp }
  }))

  return c.json({ data: withKomponen })
})

app.get('/jalur-all', async (c: Context) => {
  const db = c.get('tenantDb')
  const rows = await db.select().from(jalur).orderBy(jalur.nama)
  return c.json({ data: rows })
})

const lembagaSchema = z.object({
  nama:    z.string().min(1),
  kode:    z.string().min(1).max(20),
  jenjang: z.string().min(1),
})

app.post('/lembaga', requireRoleOrSuperAdmin('KOORDINATOR_PPSB', 'PANITIA_PPSB'),
  zValidator('json', lembagaSchema),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const body = c.req.valid('json' as never) as z.infer<typeof lembagaSchema>
    const [row] = await db.insert(lembaga).values({ id: nanoid(), ...body }).returning()
    return c.json({ data: row }, 201)
  }
)

app.patch('/lembaga/:id', requireRoleOrSuperAdmin('KOORDINATOR_PPSB', 'PANITIA_PPSB'),
  zValidator('json', lembagaSchema.partial()),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const id = c.req.param('id')!
    const body = c.req.valid('json' as never) as Partial<z.infer<typeof lembagaSchema>>
    const [existing] = await db.select({ id: lembaga.id }).from(lembaga).where(eq(lembaga.id, id)).limit(1)
    if (!existing) return c.json({ error: 'NOT_FOUND' }, 404)
    const [row] = await db.update(lembaga).set({ ...body, updatedAt: new Date() }).where(eq(lembaga.id, id)).returning()
    return c.json({ data: row })
  }
)

app.patch('/lembaga/:id/toggle', requireRoleOrSuperAdmin('KOORDINATOR_PPSB', 'PANITIA_PPSB'),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const id = c.req.param('id')!
    const [existing] = await db.select().from(lembaga).where(eq(lembaga.id, id)).limit(1)
    if (!existing) return c.json({ error: 'NOT_FOUND' }, 404)
    const [row] = await db.update(lembaga)
      .set({ isActive: !existing.isActive, updatedAt: new Date() })
      .where(eq(lembaga.id, id)).returning()
    return c.json({ data: row })
  }
)

// ─── GELOMBANG ────────────────────────────────────────────────────────────────

const gelombangSchema = z.object({
  nama:          z.string().min(1),
  tahun:         z.number().int().min(2020),
  lembagaId:     z.string().min(1),
  kuota:         z.number().int().min(0).default(0),
  tanggalBuka:   z.string(),
  tanggalTutup:  z.string(),
  status:        z.enum(['DRAFT', 'BUKA', 'TUTUP']).default('DRAFT'),
  komponenUjian: z.array(z.object({
    nama: z.string().min(1),
    bobot: z.number().int().min(1).max(100)
  })).optional(),
})

app.post('/gelombang', requireRoleOrSuperAdmin('KOORDINATOR_PPSB', 'PANITIA_PPSB'),
  zValidator('json', gelombangSchema),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const body = c.req.valid('json' as never) as z.infer<typeof gelombangSchema>
    const { komponenUjian: listKomp, ...gelFields } = body
    
    const gelId = nanoid()
    let row: any

    await db.transaction(async (tx) => {
      const [inserted] = await tx.insert(gelombang).values({ id: gelId, ...gelFields }).returning()
      row = inserted

      if (listKomp && listKomp.length > 0) {
        await tx.insert(komponenUjian).values(
          listKomp.map(k => ({
            id: nanoid(),
            gelombangId: gelId,
            nama: k.nama,
            bobot: k.bobot,
            isActive: true
          }))
        )
      }
    })

    return c.json({ data: row }, 201)
  }
)

app.patch('/gelombang/:id', requireRoleOrSuperAdmin('KOORDINATOR_PPSB', 'PANITIA_PPSB'),
  zValidator('json', gelombangSchema.partial()),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const id = c.req.param('id')!
    const body = c.req.valid('json' as never) as Partial<z.infer<typeof gelombangSchema>>
    const { komponenUjian: listKomp, ...gelFields } = body

    const [existing] = await db.select({ id: gelombang.id }).from(gelombang).where(eq(gelombang.id, id)).limit(1)
    if (!existing) return c.json({ error: 'NOT_FOUND' }, 404)
    
    let row: any
    await db.transaction(async (tx) => {
      const [updated] = await tx.update(gelombang).set({ ...gelFields, updatedAt: new Date() }).where(eq(gelombang.id, id)).returning()
      row = updated

      if (listKomp) {
        // Simple strategy: replace all components if provided
        // We could do a smarter merge, but this is simpler for this scale
        await tx.delete(komponenUjian).where(eq(komponenUjian.gelombangId, id))
        if (listKomp.length > 0) {
          await tx.insert(komponenUjian).values(
            listKomp.map(k => ({
              id: nanoid(),
              gelombangId: id,
              nama: k.nama,
              bobot: k.bobot,
              isActive: true
            }))
          )
        }
      }
    })

    return c.json({ data: row })
  }
)

app.delete('/gelombang/:id', requireRoleOrSuperAdmin('KOORDINATOR_PPSB'),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const id = c.req.param('id')!
    const [linked] = await db.select({ id: pendaftaran.id }).from(pendaftaran).where(eq(pendaftaran.gelombangId, id)).limit(1)
    if (linked) return c.json({ error: 'Gelombang sudah memiliki pendaftaran — tidak bisa dihapus' }, 409)
    await db.delete(gelombang).where(eq(gelombang.id, id))
    return c.json({ message: 'Gelombang dihapus' })
  }
)

// ─── JALUR ────────────────────────────────────────────────────────────────────

const jalurSchema = z.object({
  nama: z.string().min(1),
  kode: z.string().min(1).max(20),
})

app.post('/jalur', requireRoleOrSuperAdmin('KOORDINATOR_PPSB', 'PANITIA_PPSB'),
  zValidator('json', jalurSchema),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const body = c.req.valid('json' as never) as z.infer<typeof jalurSchema>
    const [row] = await db.insert(jalur).values({ id: nanoid(), ...body }).returning()
    return c.json({ data: row }, 201)
  }
)

app.patch('/jalur/:id', requireRoleOrSuperAdmin('KOORDINATOR_PPSB', 'PANITIA_PPSB'),
  zValidator('json', jalurSchema.partial()),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const id = c.req.param('id')!
    const body = c.req.valid('json' as never) as Partial<z.infer<typeof jalurSchema>>
    const [existing] = await db.select({ id: jalur.id }).from(jalur).where(eq(jalur.id, id)).limit(1)
    if (!existing) return c.json({ error: 'NOT_FOUND' }, 404)
    const [row] = await db.update(jalur).set(body).where(eq(jalur.id, id)).returning()
    return c.json({ data: row })
  }
)

app.delete('/jalur/:id', requireRoleOrSuperAdmin('KOORDINATOR_PPSB'),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const id = c.req.param('id')!
    const [linked] = await db.select({ id: pendaftaran.id }).from(pendaftaran).where(eq(pendaftaran.jalurId, id)).limit(1)
    if (linked) return c.json({ error: 'Jalur sudah digunakan pendaftaran — tidak bisa dihapus' }, 409)
    await db.delete(jalur).where(eq(jalur.id, id))
    return c.json({ message: 'Jalur dihapus' })
  }
)

// ─── KOMPONEN UJIAN ───────────────────────────────────────────────────────────

app.get('/komponen-ujian', async (c: Context) => {
  const db = c.get('tenantDb')
  const gelombangId = c.req.query('gelombang_id')
  const rows = await db
    .select().from(komponenUjian)
    .where(gelombangId ? eq(komponenUjian.gelombangId, gelombangId) : undefined as any)
    .orderBy(komponenUjian.bobot)
  return c.json({ data: rows })
})

const komponenUjianSchema = z.object({
  gelombangId: z.string().min(1),
  nama:        z.string().min(1),
  bobot:       z.number().int().min(1).max(100),
})

app.post('/komponen-ujian', requireRoleOrSuperAdmin('KOORDINATOR_PPSB', 'PANITIA_PPSB'),
  zValidator('json', komponenUjianSchema),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const body = c.req.valid('json' as never) as z.infer<typeof komponenUjianSchema>
    // Validate total bobot will not exceed 100
    const existing = await db.select({ bobot: komponenUjian.bobot })
      .from(komponenUjian)
      .where(eq(komponenUjian.gelombangId, body.gelombangId))
    const totalBobot = existing.reduce((sum, r) => sum + r.bobot, 0)
    if (totalBobot + body.bobot > 100) {
      return c.json({ error: `Total bobot akan melebihi 100% (saat ini ${totalBobot}%)` }, 422)
    }
    const [row] = await db.insert(komponenUjian).values({ id: nanoid(), ...body }).returning()
    return c.json({ data: row }, 201)
  }
)

app.patch('/komponen-ujian/:id', requireRoleOrSuperAdmin('KOORDINATOR_PPSB', 'PANITIA_PPSB'),
  zValidator('json', komponenUjianSchema.partial().omit({ gelombangId: true })),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const id = c.req.param('id')!
    const body = c.req.valid('json' as never) as Partial<z.infer<typeof komponenUjianSchema>>
    const [existing] = await db.select().from(komponenUjian).where(eq(komponenUjian.id, id)).limit(1)
    if (!existing) return c.json({ error: 'NOT_FOUND' }, 404)
    // Validate bobot if changing
    if (body.bobot !== undefined && body.bobot !== existing.bobot) {
      const others = await db.select({ bobot: komponenUjian.bobot })
        .from(komponenUjian)
        .where(eq(komponenUjian.gelombangId, existing.gelombangId))
      const totalOthers = others.filter(r => r.bobot !== existing.bobot).reduce((s, r) => s + r.bobot, 0)
      if (totalOthers + body.bobot > 100) {
        return c.json({ error: `Total bobot akan melebihi 100% (lainnya ${totalOthers}%)` }, 422)
      }
    }
    const [row] = await db.update(komponenUjian)
      .set({ ...body, updatedAt: new Date() })
      .where(eq(komponenUjian.id, id)).returning()
    return c.json({ data: row })
  }
)

app.patch('/komponen-ujian/:id/toggle', requireRoleOrSuperAdmin('KOORDINATOR_PPSB', 'PANITIA_PPSB'),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const id = c.req.param('id')!
    const [existing] = await db.select().from(komponenUjian).where(eq(komponenUjian.id, id)).limit(1)
    if (!existing) return c.json({ error: 'NOT_FOUND' }, 404)
    const [row] = await db.update(komponenUjian)
      .set({ isActive: !existing.isActive, updatedAt: new Date() })
      .where(eq(komponenUjian.id, id)).returning()
    return c.json({ data: row })
  }
)

app.delete('/komponen-ujian/:id', requireRoleOrSuperAdmin('KOORDINATOR_PPSB'),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const id = c.req.param('id')!
    // Block if any hasil_ujian references this component
    const allHasil = await db.select({ nilai: hasilUjian.nilaiPerKomponen }).from(hasilUjian)
    const used = allHasil.some(h => {
      const arr = h.nilai as Array<{ komponenId: string }> | null
      return Array.isArray(arr) && arr.some(n => n.komponenId === id)
    })
    if (used) return c.json({ error: 'Komponen sudah memiliki nilai — tidak bisa dihapus' }, 409)
    await db.delete(komponenUjian).where(eq(komponenUjian.id, id))
    return c.json({ message: 'Komponen ujian dihapus' })
  }
)

// ─── FILE UPLOAD ──────────────────────────────────────────────────────────────

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
const MAX_SIZE = 10 * 1024 * 1024 // 10 MB

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads')
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true })

/** Sanitize string for use in file/folder names */
function sanitizeName(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')   // strip diacritics
    .replace(/\s+/g, '-')              // spaces → dash
    .replace(/[^a-z0-9\-_.]/g, '')    // remove unsafe chars
    .replace(/-{2,}/g, '-')           // collapse multiple dashes
    .replace(/^-|-$/g, '')            // trim leading/trailing dash
    || 'file'
}

app.post('/upload', async (c: Context) => {
  const payload = c.get('jwtPayload')

  let formData: FormData
  try {
    formData = await c.req.formData()
  } catch {
    return c.json({ error: 'Invalid multipart form data' }, 400)
  }

  const file = formData.get('file') as File | null
  if (!file || !file.name) return c.json({ error: 'Field "file" tidak ditemukan' }, 400)
  if (!ALLOWED_TYPES.includes(file.type)) {
    return c.json({ error: 'Tipe file tidak didukung. Gunakan JPG, PNG, WebP, GIF, atau PDF.' }, 400)
  }
  if (file.size > MAX_SIZE) {
    return c.json({ error: 'Ukuran file maksimal 10 MB' }, 400)
  }

  // ── Optional metadata from FE ────────────────────────────────────────────────
  const modul       = sanitizeName((formData.get('modul')       as string | null) ?? '')
  const namaSiswa   = sanitizeName((formData.get('namaSiswa')   as string | null) ?? '')
  const tempId      = sanitizeName((formData.get('tempId')      as string | null) ?? '')
  const tipeDokumen = sanitizeName((formData.get('tipeDokumen') as string | null) ?? '')

  // ── Build folder path ────────────────────────────────────────────────────────
  const kode = sanitizeName(payload.pesantrenKode ?? 'unknown')
  const ext  = path.extname(file.name).toLowerCase() || '.bin'
  const baseName = sanitizeName(path.basename(file.name, path.extname(file.name)))

  let targetDir: string
  let fileName: string

  if (modul && namaSiswa && tempId) {
    // Structured path: uploads/{kode}/{modul}/{namaSiswa}-{kode}{tempId}/
    const siswaDir = `${namaSiswa}-${kode}${tempId}`
    targetDir = path.join(UPLOADS_DIR, kode, modul, siswaDir)

    // Filename: {tipeDokumen}_{namaSiswa}_{originalBaseName}.ext
    const prefix = tipeDokumen ? `${tipeDokumen}_${namaSiswa}` : namaSiswa
    fileName = `${prefix}_${baseName}${ext}`
  } else {
    // Fallback: flat uploads/{kode}/ (no siswa context)
    targetDir = path.join(UPLOADS_DIR, kode)
    fileName = `${nanoid()}_${baseName}${ext}`
  }

  fs.mkdirSync(targetDir, { recursive: true })

  // Ensure no filename collision
  let finalName = fileName
  let counter = 1
  while (fs.existsSync(path.join(targetDir, finalName))) {
    finalName = `${fileName.replace(ext, '')}-${counter}${ext}`
    counter++
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  fs.writeFileSync(path.join(targetDir, finalName), buffer)

  // Return relative URL accessible via /uploads/*
  const relativePath = path.relative(UPLOADS_DIR, path.join(targetDir, finalName)).replace(/\\/g, '/')
  return c.json({ url: `/uploads/${relativePath}` }, 201)
})

export default app

