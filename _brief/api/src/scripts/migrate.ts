import 'dotenv/config'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { pool } from '../db/pool'

const db = drizzle(pool)

console.log('Running migrations...')
await migrate(db, { migrationsFolder: './migrations' })
console.log('✓ Migrations applied successfully')

await pool.end()
