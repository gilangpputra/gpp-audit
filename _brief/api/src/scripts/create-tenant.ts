/**
 * CLI: create a new tenant (schema + registry) for local development.
 * Usage: npx tsx src/scripts/create-tenant.ts --nama "..." --kode "..." [--plan TRIAL]
 */
import { pool } from '../db/pool'
import { registryDb } from '../db/registryClient'
import { pesantrenRegistry } from '../db/schema/registry'
import { provisionTenantSchema } from '../services/tenantProvisioner'
import { eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'

const args = process.argv.slice(2)
function getArg(flag: string): string | undefined {
  const i = args.indexOf(flag)
  return i !== -1 ? args[i + 1] : undefined
}

const nama = getArg('--nama')
const kode = getArg('--kode')
const planType = getArg('--plan') ?? 'TRIAL'

if (!nama || !kode) {
  console.error('Usage: npx tsx src/scripts/create-tenant.ts --nama "Pesantren X" --kode "PSX" [--plan TRIAL|BASIC|PRO|ENTERPRISE]')
  process.exit(1)
}

const schemaName = kode.toLowerCase().replace(/[^a-z0-9_]/g, '_')

async function main() {
  const [existing] = await registryDb
    .select({ id: pesantrenRegistry.id })
    .from(pesantrenRegistry)
    .where(eq(pesantrenRegistry.kode, kode!))
    .limit(1)

  if (existing) {
    console.error(`Kode ${kode} sudah terdaftar (id: ${existing.id})`)
    process.exit(1)
  }

  const id = nanoid()
  console.log(`Provisioning tenant: ${nama} (${kode}) → schema: ${schemaName}`)
  await provisionTenantSchema({ id, nama: nama!, kode: kode!, schemaName, planType })
  console.log(`✓ Tenant berhasil dibuat. ID: ${id}`)
  await pool.end()
}

main().catch(err => {
  console.error('Error:', err)
  process.exit(1)
})
