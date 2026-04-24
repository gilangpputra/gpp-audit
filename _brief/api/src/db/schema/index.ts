// Tenant schema — all tables live inside the tenant's PostgreSQL schema namespace
// Import via getTenantDb(pesantrenId) which sets search_path automatically

export * from './auth'
export * from './ppsb'
export * from './masterSantri'
export * from './finance'
export * from './commerce'
export * from './akademik'
export * from './boarding'
export * from './hr'
export * from './aset'
export * from './kds'
export * from './cms'
