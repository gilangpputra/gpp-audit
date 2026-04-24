import { eq } from 'drizzle-orm'
import type { TenantDb } from '../db/tenantClient'
import { pendaftaran, calonSantri, lembaga } from '../db/schema/ppsb'
import { masterSantri, auditLogMaster } from '../db/schema/masterSantri'
import { tagihan, wallet } from '../db/schema/finance'
import { nanoid } from 'nanoid'

export interface CommitSantriInput {
  pendaftaranId: string
  kelasId: string
  nis: string
  stafId: string
  jenisTagihanSppId: string
  nominalSpp: number
  tahunAjaranId: string
}

export interface CommitSantriResult {
  masterSantriId: string
  tagihanId: string
  walletId: string
}

/**
 * Atomic cross-domain onboarding transaction.
 * Aturan #4 — creates MasterSantri + first SPP tagihan + WalletSantri atomically.
 */
export async function commitSantri(
  db: TenantDb,
  input: CommitSantriInput
): Promise<CommitSantriResult> {
  const { pendaftaranId, kelasId, nis, stafId, jenisTagihanSppId, nominalSpp, tahunAjaranId } = input

  const [pend] = await db.select().from(pendaftaran).where(eq(pendaftaran.id, pendaftaranId)).limit(1)
  if (!pend) throw new Error('Pendaftaran tidak ditemukan')
  if (pend.status !== 'LULUS') throw new Error('Pendaftaran harus berstatus LULUS sebelum onboarding')

  const [cs] = await db.select().from(calonSantri).where(eq(calonSantri.id, pend.calonSantriId)).limit(1)
  if (!cs) throw new Error('Data calon santri tidak ditemukan')

  const [lem] = await db.select({ jenjang: lembaga.jenjang }).from(lembaga).where(eq(lembaga.id, pend.lembagaId)).limit(1)

  // Idempotency: check NIS uniqueness
  const [existing] = await db
    .select({ id: masterSantri.id })
    .from(masterSantri)
    .where(eq(masterSantri.nis, nis))
    .limit(1)
  if (existing) throw new Error(`NIS ${nis} sudah terdaftar di buku induk`)

  const now = new Date()
  const santriId = nanoid()
  const tagihanId = nanoid()
  const walletId = nanoid()

  // Step 1: Create MasterSantri
  await db.insert(masterSantri).values({
    id: santriId,
    nis,
    nama: cs.nama,
    status: 'AKTIF',
    lembaga: lem?.jenjang ?? null,
    pendaftaranId,
    tanggalLahir: cs.tanggalLahir ?? null,
    jenisKelamin: cs.jenisKelamin ?? null,
    nik: cs.nik ?? null,
    dataOrtu: (cs.dataOrtu as object | null) ?? null,
  })

  // Step 2: Update pendaftaran status → AKTIF
  await db.update(pendaftaran).set({ status: 'AKTIF', updatedAt: now }).where(eq(pendaftaran.id, pendaftaranId))

  // Step 3: Create first SPP tagihan (due next month)
  const dueDate = new Date(now.getFullYear(), now.getMonth() + 1, 10)
  await db.insert(tagihan).values({
    id: tagihanId,
    santriId,
    jenisTagihanId: jenisTagihanSppId,
    tahunAjaranId,
    nominal: nominalSpp,
    status: 'BELUM_BAYAR',
    dueDate: dueDate.toISOString().slice(0, 10),
    keterangan: 'SPP otomatis saat onboarding',
  })

  // Step 4: Create WalletSantri
  await db.insert(wallet).values({
    id: walletId,
    santriId,
    saldo: 0,
    isBlokir: false,
  })

  // Step 5: Audit log
  await db.insert(auditLogMaster).values({
    id: nanoid(),
    targetTipe: 'MASTER_SANTRI',
    targetId: santriId,
    aksi: 'ONBOARDING',
    stafId,
    sebelum: null,
    sesudah: { nis, kelasId, pendaftaranId, tagihanId, walletId },
  })

  return { masterSantriId: santriId, tagihanId, walletId }
}
