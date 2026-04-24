import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { eq, desc, and, sql, inArray } from 'drizzle-orm'
import type { Context } from 'hono'
import { requireCtx } from '../middleware/auth'
import { resolveTenant } from '../middleware/resolveTenant'
import { requireRoleOrSuperAdmin } from '../middleware/rbac'
import {
  pendaftaran,
  calonSantri,
  dokumenPendaftaran,
  hasilUjian,
  kelulusan,
  gelombang,
  lembaga,
  jalur,
  komponenUjian,
} from '../db/schema/ppsb'
import { kelas } from '../db/schema/akademik'
import { commitSantri } from '../services/onboarding'
import { nanoid } from 'nanoid'

const app = new Hono()

// All PPSB routes: staf only
app.use('*', requireCtx('STAF'), resolveTenant)

// GET /api/ppsb/pendaftaran — list with optional filters
app.get('/pendaftaran', async (c: Context) => {
  const db = c.get('tenantDb')
  const status = c.req.query('status')
  const gelombangId = c.req.query('gelombang_id')
  const search = c.req.query('search') ?? ''

  const docCounts = db
    .select({
      pendaftaranId: dokumenPendaftaran.pendaftaranId,
      totalDocs: sql<number>`count(*)::int`.as('total_docs'),
      verifiedDocs: sql<number>`count(*) filter (where status in ('DITERIMA', 'DITOLAK'))::int`.as('verified_docs'),
      approvedDocs: sql<number>`count(*) filter (where status = 'DITERIMA')::int`.as('approved_docs'),
    })
    .from(dokumenPendaftaran)
    .groupBy(dokumenPendaftaran.pendaftaranId)
    .as('doc_counts')

  const latestHasil = db
    .select({
      pendaftaranId: hasilUjian.pendaftaranId,
      nilaiTotal: hasilUjian.nilaiTotal,
    })
    .from(hasilUjian)
    .as('latest_hasil')

  const rows = await db
    .select({
      id: pendaftaran.id,
      nomorPendaftaran: pendaftaran.nomorPendaftaran,
      status: pendaftaran.status,
      lembagaId: pendaftaran.lembagaId,
      lembagaNama: lembaga.nama,
      createdAt: pendaftaran.createdAt,
      calonSantriId: pendaftaran.calonSantriId,
      gelombangId: pendaftaran.gelombangId,
      gelombangNama: gelombang.nama,
      gelombangTahun: gelombang.tahun,
      namaCalonSantri: calonSantri.nama,
      emailCalonSantri: calonSantri.email,
      jalurId: pendaftaran.jalurId,
      jalurNama: jalur.nama,
      jenisKelamin: calonSantri.jenisKelamin,
      asalSekolah: calonSantri.asalSekolah,
      nilaiTotal: latestHasil.nilaiTotal,
      kelasId: pendaftaran.kelasId,
      kelasNama: kelas.nama,
      dokumenCount: sql<number>`COALESCE(${docCounts.totalDocs}, 0)`.as('dokumen_count'),
      dokumenVerifiedCount: sql<number>`COALESCE(${docCounts.verifiedDocs}, 0)`.as('dokumen_verified_count'),
      dokumenApprovedCount: sql<number>`COALESCE(${docCounts.approvedDocs}, 0)`.as('dokumen_approved_count'),
    })
    .from(pendaftaran)
    .leftJoin(calonSantri, eq(pendaftaran.calonSantriId, calonSantri.id))
    .leftJoin(jalur, eq(pendaftaran.jalurId, jalur.id))
    .leftJoin(lembaga, eq(pendaftaran.lembagaId, lembaga.id))
    .leftJoin(gelombang, eq(pendaftaran.gelombangId, gelombang.id))
    .leftJoin(latestHasil, eq(pendaftaran.id, latestHasil.pendaftaranId))
    .leftJoin(kelas, eq(pendaftaran.kelasId, kelas.id))
    .leftJoin(docCounts, eq(pendaftaran.id, docCounts.pendaftaranId))
    .orderBy(desc(pendaftaran.createdAt))

  const filtered = rows.filter(r => {
    if (status && r.status !== status) return false
    if (gelombangId && r.gelombangId !== gelombangId) return false
    if (search && !r.namaCalonSantri?.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  // Synchronization: Populate missing nilaiTotal in background
  const missingTotal = filtered.filter(r => r.nilaiTotal === null)
  if (missingTotal.length > 0) {
    // Perform sync in background (non-blocking for this request)
    (async () => {
      try {
        const gelombangIds = [...new Set(missingTotal.map(r => r.gelombangId).filter(Boolean))] as string[]
        const allKomp = await db.select().from(komponenUjian).where(sql`gelombang_id IN (${sql.join(gelombangIds.map(id => sql`${id}`), sql`, `)})`)
        
        for (const item of missingTotal) {
          const [res] = await db.select().from(hasilUjian).where(eq(hasilUjian.pendaftaranId, item.id)).limit(1)
          if (res && res.nilaiPerKomponen) {
            const kompForGel = allKomp.filter(k => k.gelombangId === item.gelombangId)
            let total = 0
            const nilaiArr = res.nilaiPerKomponen as any[]
            nilaiArr.forEach(n => {
              const k = kompForGel.find(x => x.id === n.komponenId)
              if (k) total += (n.nilai as number) * k.bobot / 100
            })
            await db.update(hasilUjian).set({ nilaiTotal: total.toFixed(1) }).where(eq(hasilUjian.id, res.id))
          }
        }
      } catch (err) {
        console.error('Failed to sync ppsb scores:', err)
      }
    })()
  }

  return c.json({ data: filtered, total: filtered.length })
})

// GET /api/ppsb/pendaftaran/:id
app.get('/pendaftaran/:id', async (c: Context) => {
  const db = c.get('tenantDb')
  const id = c.req.param('id')!

  const [pend] = await db.select().from(pendaftaran).where(eq(pendaftaran.id, id)).limit(1)
  if (!pend) return c.json({ error: 'NOT_FOUND', message: 'Pendaftaran tidak ditemukan' }, 404)

  const [cs] = await db.select().from(calonSantri).where(eq(calonSantri.id, pend.calonSantriId)).limit(1)
  const dokumen = await db.select().from(dokumenPendaftaran).where(eq(dokumenPendaftaran.pendaftaranId, id))
  const ujian = await db.select().from(hasilUjian).where(eq(hasilUjian.pendaftaranId, id))
  const [lulus] = await db.select().from(kelulusan).where(eq(kelulusan.pendaftaranId, id)).limit(1)

  return c.json({ data: { ...pend, calonSantri: cs ?? null, dokumen, hasilUjian: ujian, kelulusan: lulus ?? null } })
})

// PATCH /api/ppsb/pendaftaran/:id/status
const statusSchema = z.object({
  status: z.enum(['DRAFT', 'SUBMITTED', 'VERIFIKASI_DOKUMEN', 'LULUS_ADMINISTRASI',
    'TERJADWAL_UJIAN', 'SELESAI_UJIAN', 'LULUS', 'TIDAK_LULUS', 'WAITING_LIST',
    'MENUNGGU_KONFIRMASI', 'DAFTAR_ULANG', 'AKTIF', 'DIBATALKAN']),
  catatan: z.string().optional(),
})

app.patch(
  '/pendaftaran/:id/status',
  requireRoleOrSuperAdmin('KOORDINATOR_PPSB', 'PANITIA_PPSB'),
  zValidator('json', statusSchema),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const id = c.req.param('id')!
    const body = c.req.valid('json' as never) as z.infer<typeof statusSchema>

    const [existing] = await db.select({ id: pendaftaran.id }).from(pendaftaran).where(eq(pendaftaran.id, id)).limit(1)
    if (!existing) return c.json({ error: 'NOT_FOUND' }, 404)

    await db.update(pendaftaran).set({ status: body.status, catatan: body.catatan ?? null, updatedAt: new Date() }).where(eq(pendaftaran.id, id))
    return c.json({ message: `Status berhasil diubah ke ${body.status}` })
  }
)

// POST /api/ppsb/dokumen — add dokumen to existing pendaftaran
const createDokumenSchema = z.object({
  pendaftaranId: z.string(),
  tipe: z.string(),
  url: z.string(),
})

app.post(
  '/dokumen',
  requireCtx('STAF'),
  resolveTenant,
  zValidator('json', createDokumenSchema),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const body = c.req.valid('json' as never) as z.infer<typeof createDokumenSchema>

    const [pend] = await db.select({ id: pendaftaran.id }).from(pendaftaran).where(eq(pendaftaran.id, body.pendaftaranId)).limit(1)
    if (!pend) return c.json({ message: 'Pendaftaran tidak ditemukan' }, 404)

    const [dok] = await db.insert(dokumenPendaftaran).values({
      id: nanoid(),
      pendaftaranId: body.pendaftaranId,
      tipe: body.tipe,
      url: body.url,
      status: 'MENUNGGU',
    }).returning()

    return c.json({ data: dok }, 201)
  }
)

// PATCH /api/ppsb/dokumen/:id — update document status
const dokumenStatusSchema = z.object({
  status: z.enum(['MENUNGGU', 'DITERIMA', 'DITOLAK', 'DISKUALIFIKASI']),
  catatan: z.string().optional(),
})

app.patch(
  '/dokumen/:id',
  requireRoleOrSuperAdmin('KOORDINATOR_PPSB', 'PANITIA_PPSB', 'TIM_VALIDASI'),
  zValidator('json', dokumenStatusSchema),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const id = c.req.param('id')!
    const body = c.req.valid('json' as never) as z.infer<typeof dokumenStatusSchema>

    await db.update(dokumenPendaftaran).set({ ...body, updatedAt: new Date() }).where(eq(dokumenPendaftaran.id, id))
    return c.json({ message: 'Status dokumen berhasil diupdate' })
  }
)

// DELETE /api/ppsb/dokumen/:id — hard delete document record
app.delete(
  '/dokumen/:id',
  requireRoleOrSuperAdmin('KOORDINATOR_PPSB', 'PANITIA_PPSB'),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const id = c.req.param('id')!
    const [dok] = await db.select().from(dokumenPendaftaran).where(eq(dokumenPendaftaran.id, id)).limit(1)
    if (!dok) return c.json({ error: 'NOT_FOUND' }, 404)
    await db.delete(dokumenPendaftaran).where(eq(dokumenPendaftaran.id, id))
    return c.json({ message: 'Dokumen berhasil dihapus' })
  }
)

// POST /api/ppsb/nilai — input hasil ujian (stored in nilaiPerKomponen jsonb)
const nilaiSchema = z.object({
  pendaftaranId: z.string(),
  komponenId: z.string(),
  nilai: z.number().min(0).max(100),
  catatan: z.string().optional(),
})

app.post(
  '/nilai',
  requireRoleOrSuperAdmin('PENGUJI', 'PANITIA_PPSB'),
  zValidator('json', nilaiSchema),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const payload = c.get('jwtPayload')
    const body = c.req.valid('json' as never) as z.infer<typeof nilaiSchema>

    const [existing] = await db
      .select()
      .from(hasilUjian)
      .where(eq(hasilUjian.pendaftaranId, body.pendaftaranId))
      .limit(1)

    const nilaiEntry = { komponenId: body.komponenId, nilai: body.nilai, pengujiId: payload.userId, catatan: body.catatan ?? null }

    let finalNilaiPerKomponen: any[] = []
    if (existing) {
      const current = (existing.nilaiPerKomponen as Array<Record<string, unknown>>) ?? []
      const idx = current.findIndex(n => n['komponenId'] === body.komponenId)
      if (idx >= 0) {
        current[idx] = nilaiEntry
      } else {
        current.push(nilaiEntry)
      }
      finalNilaiPerKomponen = current
    } else {
      finalNilaiPerKomponen = [nilaiEntry]
    }

    // Hitung Nilai Total Tertimbang
    let nilaiTotal = '0'
    const [pend] = await db.select({ gelombangId: pendaftaran.gelombangId }).from(pendaftaran).where(eq(pendaftaran.id, body.pendaftaranId)).limit(1)
    if (pend) {
      const komponen = await db.select().from(komponenUjian).where(eq(komponenUjian.gelombangId, pend.gelombangId))
      let total = 0
      finalNilaiPerKomponen.forEach(item => {
        const k = komponen.find(x => x.id === item.komponenId)
        if (k) total += (item.nilai as number) * k.bobot / 100
      })
      nilaiTotal = total.toFixed(1)
    }

    if (existing) {
      await db.update(hasilUjian).set({ 
        nilaiPerKomponen: finalNilaiPerKomponen, 
        nilaiTotal,
        updatedAt: new Date() 
      }).where(eq(hasilUjian.id, existing.id))
    } else {
      await db.insert(hasilUjian).values({
        id: nanoid(),
        pendaftaranId: body.pendaftaranId,
        nilaiPerKomponen: finalNilaiPerKomponen,
        nilaiTotal,
      })
    }
    
    // Auto update pendaftaran status to SELESAI_UJIAN
    await db.update(pendaftaran).set({ status: 'SELESAI_UJIAN', updatedAt: new Date() })
      .where(and(
        eq(pendaftaran.id, body.pendaftaranId), 
        inArray(pendaftaran.status, ['VERIFIKASI_DOKUMEN', 'LULUS_ADMINISTRASI', 'TERJADWAL_UJIAN'])
      ))

    return c.json({ message: 'Nilai berhasil disimpan' })
  }
)

// POST /api/ppsb/nilai/batch — input multiple hasil ujian
const nilaiBatchSchema = z.object({
  pendaftaranId: z.string(),
  scores: z.array(z.object({
    komponenId: z.string(),
    nilai: z.number().min(0).max(100),
    catatan: z.string().optional(),
  })),
})

app.post(
  '/nilai/batch',
  requireRoleOrSuperAdmin('PENGUJI', 'PANITIA_PPSB'),
  zValidator('json', nilaiBatchSchema),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const payload = c.get('jwtPayload')
    const body = c.req.valid('json' as never) as z.infer<typeof nilaiBatchSchema>

    const [existing] = await db
      .select()
      .from(hasilUjian)
      .where(eq(hasilUjian.pendaftaranId, body.pendaftaranId))
      .limit(1)

    let finalNilaiPerKomponen: any[] = existing ? ((existing.nilaiPerKomponen as any[]) || []) : []

    body.scores.forEach(s => {
      const entry = { komponenId: s.komponenId, nilai: s.nilai, pengujiId: payload.userId, catatan: s.catatan ?? null }
      const idx = finalNilaiPerKomponen.findIndex((n: any) => n.komponenId === s.komponenId)
      if (idx >= 0) {
        finalNilaiPerKomponen[idx] = entry
      } else {
        finalNilaiPerKomponen.push(entry)
      }
    })

    // Hitung Nilai Total Tertimbang
    let nilaiTotal = '0'
    const [pend] = await db.select({ gelombangId: pendaftaran.gelombangId }).from(pendaftaran).where(eq(pendaftaran.id, body.pendaftaranId)).limit(1)
    if (pend) {
      const komponen = await db.select().from(komponenUjian).where(eq(komponenUjian.gelombangId, pend.gelombangId))
      let total = 0
      finalNilaiPerKomponen.forEach(item => {
        const k = komponen.find(x => x.id === item.komponenId)
        if (k) total += (item.nilai as number) * k.bobot / 100
      })
      nilaiTotal = total.toFixed(1)
    }

    if (existing) {
      await db.update(hasilUjian).set({ 
        nilaiPerKomponen: finalNilaiPerKomponen, 
        nilaiTotal,
        updatedAt: new Date() 
      }).where(eq(hasilUjian.id, existing.id))
    } else {
      await db.insert(hasilUjian).values({
        id: nanoid(),
        pendaftaranId: body.pendaftaranId,
        nilaiPerKomponen: finalNilaiPerKomponen,
        nilaiTotal,
      })
    }

    // Auto update pendaftaran status to SELESAI_UJIAN
    await db.update(pendaftaran).set({ status: 'SELESAI_UJIAN', updatedAt: new Date() })
      .where(and(
        eq(pendaftaran.id, body.pendaftaranId), 
        inArray(pendaftaran.status, ['VERIFIKASI_DOKUMEN', 'LULUS_ADMINISTRASI', 'TERJADWAL_UJIAN'])
      ))

    return c.json({ message: 'Batch nilai berhasil disimpan' })
  }
)

// POST /api/ppsb/onboarding — atomic commitSantri
const onboardingSchema = z.object({
  pendaftaranId: z.string(),
  kelasId: z.string(),
  nis: z.string().min(1),
  jenisTagihanSppId: z.string(),
  nominalSpp: z.number().positive(),
  tahunAjaranId: z.string(),
})

app.post(
  '/onboarding',
  requireRoleOrSuperAdmin('KOORDINATOR_PPSB', 'PANITIA_PPSB'),
  zValidator('json', onboardingSchema),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const payload = c.get('jwtPayload')
    const body = c.req.valid('json' as never) as z.infer<typeof onboardingSchema>

    try {
      const result = await commitSantri(db, { ...body, stafId: payload.userId })
      return c.json({ data: result, message: 'Santri berhasil dimasukkan ke buku induk' }, 201)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Onboarding gagal'
      return c.json({ error: 'ONBOARDING_FAILED', message: msg }, 422)
    }
  }
)

// GET /api/ppsb/gelombang
app.get('/gelombang', async (c: Context) => {
  const db = c.get('tenantDb')
  const rows = await db.select().from(gelombang).orderBy(desc(gelombang.createdAt))
  return c.json({ data: rows })
})

// GET /api/ppsb/lembaga
app.get('/lembaga', async (c: Context) => {
  const db = c.get('tenantDb')
  const rows = await db.select().from(lembaga).where(eq(lembaga.isActive, true))
  return c.json({ data: rows })
})

// GET /api/ppsb/jalur
app.get('/jalur', async (c: Context) => {
  const db = c.get('tenantDb')
  const rows = await db.select().from(jalur).orderBy(jalur.nama)
  return c.json({ data: rows })
})

// POST /api/ppsb/pendaftaran — create calon_santri + pendaftaran (+ optional dokumen)
const createPendaftaranSchema = z.object({
  nama: z.string().min(1),
  nik: z.string().optional(),
  email: z.string().optional(),
  telepon: z.string().optional(),
  tanggalLahir: z.string().optional(),
  jenisKelamin: z.enum(['L', 'P']).optional(),
  asalSekolah: z.string().optional(),
  alamat: z.string().optional(),
  dataOrtu: z.record(z.unknown()).optional(),
  gelombangId: z.string().min(1),
  jalurId: z.string().min(1),
  lembagaId: z.string().min(1),
  kelasId: z.string().optional(),
  dokumen: z.array(z.object({ tipe: z.string(), url: z.string() })).optional(),
})

app.post(
  '/pendaftaran',
  requireRoleOrSuperAdmin('KOORDINATOR_PPSB', 'PANITIA_PPSB'),
  zValidator('json', createPendaftaranSchema),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const body = c.req.valid('json' as never) as z.infer<typeof createPendaftaranSchema>

    const csId = nanoid()
    const pendId = nanoid()

    // Generate nomor pendaftaran: PPSB-{tahun}-{gelombangNama}-{seq 4 digit}
    const [gel] = await db.select({ nama: gelombang.nama, tahun: gelombang.tahun })
      .from(gelombang).where(eq(gelombang.id, body.gelombangId)).limit(1)
    const tahun = gel?.tahun ?? new Date().getFullYear()
    const gelNama = (gel?.nama ?? 'GEL').replace(/\s+/g, '').toUpperCase()
    const countRows = await db.select({ id: pendaftaran.id }).from(pendaftaran)
      .where(eq(pendaftaran.gelombangId, body.gelombangId))
    const seq = String(countRows.length + 1).padStart(4, '0')
    const nomorPendaftaran = `PPSB-${tahun}-${gelNama}-${seq}`

    await db.transaction(async (tx) => {
      await tx.insert(calonSantri).values({
        id: csId,
        nama: body.nama,
        nik: body.nik ?? null,
        email: body.email ?? null,
        telepon: body.telepon ?? null,
        tanggalLahir: body.tanggalLahir ?? null,
        jenisKelamin: body.jenisKelamin ?? null,
        asalSekolah: body.asalSekolah ?? null,
        alamat: body.alamat ?? null,
        dataOrtu: body.dataOrtu ?? null,
      })
      await tx.insert(pendaftaran).values({
        id: pendId,
        nomorPendaftaran,
        calonSantriId: csId,
        gelombangId: body.gelombangId,
        jalurId: body.jalurId,
        lembagaId: body.lembagaId,
        kelasId: body.kelasId ?? null,
        status: 'VERIFIKASI_DOKUMEN',
      })
      const defaultTypes = ['FOTO', 'RAPORT', 'KK', 'SERTIFIKAT']
      const providedDoks = body.dokumen ?? []
      const finalDoks = [...providedDoks]

      // Ensure all default types exist
      for (const type of defaultTypes) {
        if (!finalDoks.some(d => d.tipe === type)) {
          finalDoks.push({ tipe: type, url: '' })
        }
      }

      await tx.insert(dokumenPendaftaran).values(
        finalDoks.map(d => ({
          id: nanoid(),
          pendaftaranId: pendId,
          tipe: d.tipe,
          url: d.url,
          status: 'MENUNGGU',
        }))
      )
    })

    return c.json({ data: { id: pendId, calonSantriId: csId, nomorPendaftaran } }, 201)
  }
)

// PATCH /api/ppsb/pendaftaran/:id — update calon_santri data + pendaftaran metadata
const updatePendaftaranSchema = z.object({
  nama: z.string().optional(),
  nik: z.string().optional(),
  email: z.string().optional(),
  telepon: z.string().optional(),
  tanggalLahir: z.string().optional(),
  jenisKelamin: z.enum(['L', 'P']).optional(),
  asalSekolah: z.string().optional(),
  alamat: z.string().optional(),
  dataOrtu: z.record(z.unknown()).optional(),
  gelombangId: z.string().optional(),
  jalurId: z.string().optional(),
  lembagaId: z.string().optional(),
  kelasId: z.string().optional(),
  catatan: z.string().optional(),
  dokumen: z.array(z.object({ tipe: z.string(), url: z.string() })).optional(),
})

app.patch(
  '/pendaftaran/:id',
  requireRoleOrSuperAdmin('KOORDINATOR_PPSB', 'PANITIA_PPSB'),
  zValidator('json', updatePendaftaranSchema),
  async (c: Context) => {
    const db = c.get('tenantDb')
    const id = c.req.param('id')!
    const body = c.req.valid('json' as never) as z.infer<typeof updatePendaftaranSchema>

    const [pend] = await db.select({ id: pendaftaran.id, calonSantriId: pendaftaran.calonSantriId })
      .from(pendaftaran).where(eq(pendaftaran.id, id)).limit(1)
    if (!pend) return c.json({ error: 'NOT_FOUND' }, 404)

    const { gelombangId, jalurId, lembagaId, kelasId, catatan, dataOrtu, dokumen: newDokumen, ...csFields } = body

    const csUpdate: Record<string, unknown> = {}
    if (csFields.nama !== undefined) csUpdate.nama = csFields.nama
    if (csFields.nik !== undefined) csUpdate.nik = csFields.nik
    if (csFields.email !== undefined) csUpdate.email = csFields.email
    if (csFields.telepon !== undefined) csUpdate.telepon = csFields.telepon
    if (csFields.tanggalLahir !== undefined) csUpdate.tanggalLahir = csFields.tanggalLahir
    if (csFields.jenisKelamin !== undefined) csUpdate.jenisKelamin = csFields.jenisKelamin
    if (csFields.asalSekolah !== undefined) csUpdate.asalSekolah = csFields.asalSekolah
    if (csFields.alamat !== undefined) csUpdate.alamat = csFields.alamat
    if (dataOrtu !== undefined) csUpdate.dataOrtu = dataOrtu

    const pendUpdate: Record<string, unknown> = { updatedAt: new Date() }
    if (gelombangId) pendUpdate.gelombangId = gelombangId
    if (jalurId) pendUpdate.jalurId = jalurId
    if (lembagaId) pendUpdate.lembagaId = lembagaId
    if (kelasId !== undefined) pendUpdate.kelasId = kelasId
    if (catatan !== undefined) pendUpdate.catatan = catatan

    await db.transaction(async (tx) => {
      if (Object.keys(csUpdate).length > 0) {
        csUpdate.updatedAt = new Date()
        await tx.update(calonSantri).set(csUpdate).where(eq(calonSantri.id, pend.calonSantriId))
      }
      await tx.update(pendaftaran).set(pendUpdate).where(eq(pendaftaran.id, id))
      if (newDokumen && newDokumen.length > 0) {
        await tx.insert(dokumenPendaftaran).values(
          newDokumen.map(d => ({ id: nanoid(), pendaftaranId: id, tipe: d.tipe, url: d.url, status: 'MENUNGGU' as const }))
        )
      }
    })

    return c.json({ message: 'Pendaftaran berhasil diupdate' })
  }
)

// --- Kelas CRUD ---

// GET /api/ppsb/kelas — list all classes
app.get('/kelas', async (c: Context) => {
  const db = c.get('tenantDb')
  const rows = await db.select().from(kelas).orderBy(desc(kelas.createdAt))
  return c.json({ data: rows })
})

// POST /api/ppsb/kelas — create new class
const createKelasSchema = z.object({
  nama: z.string().min(1),
  lembaga: z.string().min(1),
  tahunAjaranId: z.string().min(1),
})

app.post('/kelas', zValidator('json', createKelasSchema), async (c: Context) => {
  const db = c.get('tenantDb')
  const body = c.req.valid('json' as never) as z.infer<typeof createKelasSchema>
  const id = nanoid()
  await db.insert(kelas).values({
    id,
    nama: body.nama,
    lembaga: body.lembaga,
    tahunAjaranId: body.tahunAjaranId,
    isActive: true,
  })
  return c.json({ data: { id, ...body } }, 201)
})

// PATCH /api/ppsb/kelas/:id — update class
const updateKelasSchema = z.object({
  nama: z.string().optional(),
  lembaga: z.string().optional(),
  tahunAjaranId: z.string().optional(),
  isActive: z.boolean().optional(),
})

app.patch('/kelas/:id', zValidator('json', updateKelasSchema), async (c: Context) => {
  const db = c.get('tenantDb')
  const id = c.req.param('id')!
  const body = c.req.valid('json' as never) as z.infer<typeof updateKelasSchema>
  await db.update(kelas).set({ ...body, updatedAt: new Date() }).where(eq(kelas.id, id))
  return c.json({ message: 'Kelas berhasil diupdate' })
})

// DELETE /api/ppsb/kelas/:id — delete class
app.delete('/kelas/:id', async (c: Context) => {
  const db = c.get('tenantDb')
  const id = c.req.param('id')!
  await db.delete(kelas).where(eq(kelas.id, id))
  return c.json({ message: 'Kelas berhasil dihapus' })
})

export default app
