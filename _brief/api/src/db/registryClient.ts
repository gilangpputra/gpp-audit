import { drizzle } from 'drizzle-orm/node-postgres'
import { pool } from './pool.js'
import * as registrySchema from './schema/registry.js'

// Drizzle client scoped to the public schema (platform registry).
// Used only for tenant lookup, platform admin auth, email index.
export const registryDb = drizzle(pool, {
  schema: registrySchema,
  logger: process.env['NODE_ENV'] === 'development',
})
