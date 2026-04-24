import { defineConfig } from 'drizzle-kit'
import { config } from 'dotenv'

config()

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema/registry.ts',
  out: './migrations',
  dbCredentials: {
    url: process.env['DATABASE_URL']!,
  },
  // Generate migrations for public schema (registry tables)
  // Tenant schemas are provisioned programmatically via tenantProvisioner.ts
  schemaFilter: ['public'],
  verbose: true,
  strict: true,
})
