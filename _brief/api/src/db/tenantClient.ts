import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { eq } from 'drizzle-orm'
import { HTTPException } from 'hono/http-exception'
import { pool } from './pool'
import { registryDb } from './registryClient'
import { pesantrenRegistry } from './schema/registry'
import * as tenantSchema from './schema/index'

export type TenantDb = NodePgDatabase<typeof tenantSchema>

// Cache: schemaName → Drizzle client
// Drizzle does not natively support dynamic search_path per query,
// so we wrap each query with an explicit schema prefix via a pg client.
const clientCache = new Map<string, TenantDb>()

/**
 * Returns a Drizzle client whose queries are automatically prefixed
 * with the tenant's PostgreSQL schema name.
 *
 * Uses a cached client per schema to avoid reconnecting on every request.
 */
export async function getTenantDb(pesantrenId: string): Promise<TenantDb> {
  if (clientCache.has(pesantrenId)) {
    return clientCache.get(pesantrenId)!
  }

  const [tenant] = await registryDb
    .select({
      schemaName: pesantrenRegistry.schemaName,
      status: pesantrenRegistry.status,
    })
    .from(pesantrenRegistry)
    .where(eq(pesantrenRegistry.id, pesantrenId))
    .limit(1)

  if (!tenant) {
    throw new HTTPException(404, { message: 'Pesantren tidak ditemukan' })
  }
  if (tenant.status === 'SUSPENDED') {
    throw new HTTPException(403, { message: 'Akses pesantren ini ditangguhkan' })
  }

  // Create a schema-scoped client using a dedicated pg client connection.
  // We set search_path so all table references resolve to the tenant schema.
  const client = await pool.connect()
  await client.query(`SET search_path TO "${tenant.schemaName}", public`)

  const db = drizzle(client, {
    schema: tenantSchema,
    logger: process.env['NODE_ENV'] === 'development',
  })

  clientCache.set(pesantrenId, db)
  return db
}

/**
 * Invalidate cached client for a tenant (e.g., after suspension/rename).
 */
export function invalidateTenantCache(pesantrenId: string): void {
  clientCache.delete(pesantrenId)
}
