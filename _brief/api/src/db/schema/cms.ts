import { pgTable, text, boolean, timestamp, integer, jsonb, date } from 'drizzle-orm/pg-core'

export const kategoriKonten = pgTable('kategori_konten', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  slug: text('slug').notNull().unique(),
  parentId: text('parent_id'), // self-reference for nested categories
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const tagKonten = pgTable('tag_konten', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  slug: text('slug').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const mediaLibrary = pgTable('media_library', {
  id: text('id').primaryKey(),
  namaFile: text('nama_file').notNull(),
  url: text('url').notNull(),
  tipe: text('tipe').notNull(), // IMAGE | VIDEO | DOCUMENT | AUDIO
  ukuranBytes: integer('ukuran_bytes').notNull().default(0),
  altText: text('alt_text'),
  uploadedBy: text('uploaded_by').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const artikel = pgTable('artikel', {
  id: text('id').primaryKey(),
  judul: text('judul').notNull(),
  slug: text('slug').notNull().unique(),
  konten: text('konten').notNull(),
  ringkasan: text('ringkasan'),
  thumbnailId: text('thumbnail_id'), // FK → mediaLibrary
  kategoriId: text('kategori_id'),
  tagIds: jsonb('tag_ids').notNull().default([]),
  status: text('status').notNull().default('DRAFT'), // DRAFT | REVIEW | PUBLISHED | ARCHIVED
  authorId: text('author_id').notNull(),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const pengumumanCMS = pgTable('pengumuman_cms', {
  id: text('id').primaryKey(),
  judul: text('judul').notNull(),
  konten: text('konten').notNull(),
  tipe: text('tipe').notNull().default('UMUM'), // UMUM | AKADEMIK | KEUANGAN | BOARDING
  targetAudiens: jsonb('target_audiens').notNull().default([]), // ['SANTRI','ORTU','STAF','KARYAWAN']
  status: text('status').notNull().default('DRAFT'), // DRAFT | PUBLISHED | ARCHIVED
  publishedAt: timestamp('published_at', { withTimezone: true }),
  expiredAt: timestamp('expired_at', { withTimezone: true }),
  authorId: text('author_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const albumGaleri = pgTable('album_galeri', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  deskripsi: text('deskripsi'),
  coverMediaId: text('cover_media_id'),
  isPublished: boolean('is_published').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const fotoGaleri = pgTable('foto_galeri', {
  id: text('id').primaryKey(),
  albumId: text('album_id').notNull(),
  mediaId: text('media_id').notNull(),
  keterangan: text('keterangan'),
  urutan: integer('urutan').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const bannerCMS = pgTable('banner_cms', {
  id: text('id').primaryKey(),
  judul: text('judul').notNull(),
  mediaId: text('media_id').notNull(),
  linkUrl: text('link_url'),
  posisi: text('posisi').notNull().default('HOME'), // HOME | PORTAL_HEADER | PORTAL_FOOTER
  urutan: integer('urutan').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  startDate: date('start_date'),
  endDate: date('end_date'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const halamanStatis = pgTable('halaman_statis', {
  id: text('id').primaryKey(),
  judul: text('judul').notNull(),
  slug: text('slug').notNull().unique(),
  konten: text('konten').notNull(),
  metaDescription: text('meta_description'),
  isPublished: boolean('is_published').notNull().default(false),
  authorId: text('author_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const redirectsCMS = pgTable('redirects_cms', {
  id: text('id').primaryKey(),
  fromPath: text('from_path').notNull().unique(),
  toPath: text('to_path').notNull(),
  tipe: text('tipe').notNull().default('301'), // 301 | 302
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const revisiHalaman = pgTable('revisi_halaman', {
  id: text('id').primaryKey(),
  halamanId: text('halaman_id').notNull(),
  kontenLama: text('konten_lama').notNull(),
  kontenBaru: text('konten_baru').notNull(),
  authorId: text('author_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const menuNavigasi = pgTable('menu_navigasi', {
  id: text('id').primaryKey(),
  nama: text('nama').notNull(),
  lokasi: text('lokasi').notNull(), // PORTAL_HEADER | PORTAL_FOOTER | PORTAL_SIDEBAR
  items: jsonb('items').notNull().default([]), // [{label, url, target, children[]}]
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const siteConfig = pgTable('site_config', {
  id: text('id').primaryKey(),
  namaConfig: text('nama_config').notNull().unique(),
  nilai: text('nilai').notNull(),
  keterangan: text('keterangan'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const logAktivitasCMS = pgTable('log_aktivitas_cms', {
  id: text('id').primaryKey(),
  tipe: text('tipe').notNull(), // CREATE | UPDATE | PUBLISH | ARCHIVE | DELETE
  entitasTipe: text('entitas_tipe').notNull(), // ARTIKEL | PENGUMUMAN | HALAMAN | BANNER
  entitasId: text('entitas_id').notNull(),
  stafId: text('staf_id').notNull(),
  keterangan: text('keterangan'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
