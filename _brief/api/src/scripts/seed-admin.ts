/**
 * Seed a platform admin account.
 * Usage:
 *   npm run seed:admin
 *   npm run seed:admin -- --email bobby@kaabaverse.com --password secret123
 *
 * Falls back to PLATFORM_ADMIN_EMAIL + PLATFORM_ADMIN_PASSWORD from .env.
 * Idempotent — skips if email already exists.
 */
import 'dotenv/config'
import bcrypt from 'bcrypt'
import { eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { registryDb } from '../db/registryClient'
import { platformAdmin } from '../db/schema/registry'
import { pool } from '../db/pool'

const args = process.argv.slice(2)
function getArg(flag: string): string | undefined {
  const i = args.indexOf(flag)
  return i !== -1 ? args[i + 1] : undefined
}

const email = getArg('--email') ?? process.env['PLATFORM_ADMIN_EMAIL']
const password = getArg('--password') ?? process.env['PLATFORM_ADMIN_PASSWORD']
const nama = getArg('--nama') ?? 'Platform Admin'

if (!email || !password) {
  console.error(
    'Error: email and password are required.\n' +
    'Set PLATFORM_ADMIN_EMAIL + PLATFORM_ADMIN_PASSWORD in .env, or pass --email / --password flags.'
  )
  process.exit(1)
}

const [existing] = await registryDb
  .select({ id: platformAdmin.id })
  .from(platformAdmin)
  .where(eq(platformAdmin.email, email))
  .limit(1)

if (existing) {
  console.log(`✓ Admin ${email} already exists (id: ${existing.id}) — skipping`)
  await pool.end()
  process.exit(0)
}

const passwordHash = await bcrypt.hash(password, 12)
const id = nanoid()

await registryDb.insert(platformAdmin).values({
  id,
  nama,
  email,
  passwordHash,
  isActive: true,
})

console.log(`✓ Platform admin created`)
console.log(`  email: ${email}`)
console.log(`  id:    ${id}`)

await pool.end()
