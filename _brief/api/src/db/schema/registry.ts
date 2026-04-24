import { pgTable, text, boolean, timestamp, jsonb } from 'drizzle-orm/pg-core'

// ── Platform Admin ────────────────────────────────────────────────────────────
export const platformAdmin = pgTable('platform_admin', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

// ── Pesantren Registry ────────────────────────────────────────────────────────
export const pesantrenRegistry = pgTable('pesantren_registry', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  kode: text('kode').notNull().unique(),          // "MDTNJ" — used at login + JWT
  schemaName: text('schema_name').notNull().unique(), // PostgreSQL schema name
  domain: text('domain'),                         // custom domain (future)
  planType: text('plan_type').notNull().default('TRIAL'), // TRIAL | BASIC | PRO | ENTERPRISE
  status: text('status').notNull().default('TRIAL'),      // AKTIF | SUSPENDED | TRIAL
  trialEndsAt: timestamp('trial_ends_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

// ── Pesantren White-label Config ──────────────────────────────────────────────
export const pesantrenConfig = pgTable('pesantren_config', {
  id: text('id').primaryKey(),
  pesantrenId: text('pesantren_id').notNull().references(() => pesantrenRegistry.id),
  logoUrl: text('logo_url'),
  primaryColor: text('primary_color').notNull().default('#2563EB'),
  secondaryColor: text('secondary_color').notNull().default('#7C3AED'),
  accentColor: text('accent_color').notNull().default('#F59E0B'),
  namaTampilan: text('nama_tampilan').notNull(),
  tagline: text('tagline'),
  // Array of module keys: ["finance","akademik","boarding","kds",...]
  activeModules: jsonb('active_modules').notNull().default([
    'ppsb', 'finance', 'akademik', 'boarding',
    'commerce', 'hr', 'aset', 'kds',
  ]),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

// ── Global Email Index ────────────────────────────────────────────────────────
// Enables login with just email + password (no pesantren_kode field at login).
// Populated automatically when any user account is created.
export const userEmailIndex = pgTable('user_email_index', {
  id: text('id').primaryKey(),
  email: text('email').notNull(),
  pesantrenId: text('pesantren_id').notNull().references(() => pesantrenRegistry.id),
  pesantrenKode: text('pesantren_kode').notNull(),
  schemaName: text('schema_name').notNull(),
  // STAF | CALON_SANTRI | ORTU | SANTRI | KARYAWAN
  userType: text('user_type').notNull(),
  userId: text('user_id').notNull(),  // id in the tenant schema
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
