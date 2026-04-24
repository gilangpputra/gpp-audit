import { pgTable, text, boolean, timestamp, jsonb } from 'drizzle-orm/pg-core'

// All tables live inside the tenant schema (e.g. madinatunnajah.staf).
// The search_path is set per-connection by getTenantDb().

export const staf = pgTable('staf', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull(), // RoleStaf enum
  pesantrenKode: text('pesantren_kode').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const akunCalonSantri = pgTable('akun_calon_santri', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  pesantrenKode: text('pesantren_kode').notNull(),
  pendaftaranId: text('pendaftaran_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const akunOrtu = pgTable('akun_ortu', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  nama: text('nama').notNull(),
  pesantrenKode: text('pesantren_kode').notNull(),
  santriIds: jsonb('santri_ids').notNull().default([]), // array of masterSantri.id
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const akunSantri = pgTable('akun_santri', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  pesantrenKode: text('pesantren_kode').notNull(),
  santriId: text('santri_id').notNull(),
  nis: text('nis').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const akunKaryawan = pgTable('akun_karyawan', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  pesantrenKode: text('pesantren_kode').notNull(),
  karyawanId: text('karyawan_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})
