import pg from 'pg'
import { config } from 'dotenv'

config()

// Shared pg.Pool — one pool, all connections reuse it.
// Drizzle clients use this pool and switch schema via search_path.
export const pool = new pg.Pool({
  connectionString: process.env['DATABASE_URL'],
  max: 20,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
})

pool.on('error', (err) => {
  console.error('[DB] Unexpected pool error:', err.message)
})
