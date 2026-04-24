import { create } from 'zustand'
import { db, persistDb, generateId } from '@shared/index'
import type { Artikel, PengumumanCMS, KategoriKonten, TagKonten, MenuNavigasi, SiteConfig, StatusKontenCMS, StatusPengumumanCMS, Album, FotoGaleri, Banner, HalamanStatis, Redirect, StatusAlbum, StatusBanner, StatusHalaman, TemplateHalaman } from '@shared/types'

function toSlug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-')
}

function uniqueSlug(base: string, existingSlugs: string[], excludeId?: string): string {
  const existing = db.artikel.filter(a => a.id !== excludeId).map(a => a.slug)
    .concat(db.pengumumanCMS.filter(p => p.id !== excludeId).map(() => ''))
  let slug = base
  let counter = 2
  while (existingSlugs.filter(s => s !== undefined).includes(slug)) {
    slug = `${base}-${counter++}`
  }
  return slug
}

interface CMSState {
  // Artikel
  createArtikel: (data: Omit<Artikel, 'id' | 'views' | 'created_at' | 'updated_at'>) => Artikel
  updateArtikel: (id: string, data: Partial<Artikel>) => void
  submitArtikelForApproval: (id: string, catatan?: string) => void
  approveArtikel: (id: string, catatan?: string) => void
  rejectArtikel: (id: string, catatan: string) => void
  archiveArtikel: (id: string) => void
  restoreArtikel: (id: string) => void
  incrementViews: (id: string) => void
  bulkArchiveArtikel: (ids: string[]) => void

  // Pengumuman
  createPengumuman: (data: Omit<PengumumanCMS, 'id' | 'created_at' | 'updated_at'>) => PengumumanCMS
  updatePengumuman: (id: string, data: Partial<PengumumanCMS>) => void
  submitPengumumanForApproval: (id: string, catatan?: string) => void
  approvePengumuman: (id: string, catatan?: string) => void
  rejectPengumuman: (id: string, catatan: string) => void
  runBatchExpiry: () => number
  archivePengumuman: (id: string) => void

  // Kategori
  createKategori: (nama: string, deskripsi?: string) => KategoriKonten
  updateKategori: (id: string, data: Partial<KategoriKonten>) => void
  toggleKategoriAktif: (id: string) => void

  // Tags
  createTag: (nama: string) => TagKonten
  updateTag: (id: string, nama: string) => void
  deleteTag: (id: string) => void

  // Media
  addMedia: (file: File, uploadedBy: string) => Promise<string>
  deleteMedia: (id: string) => void

  // Navigasi
  createNavItem: (data: Omit<MenuNavigasi, 'id' | 'created_at'>) => void
  updateNavItem: (id: string, data: Partial<MenuNavigasi>) => void
  deleteNavItem: (id: string) => void
  reorderNavItems: (ids: string[]) => void

  // Site Config
  updateSiteConfig: (data: Partial<SiteConfig>) => void

  // Galeri
  createAlbum: (data: Omit<Album, 'id' | 'created_at' | 'updated_at'>) => Album
  updateAlbum: (id: string, data: Partial<Album>) => void
  setAlbumStatus: (id: string, status: StatusAlbum) => void
  addFotoToAlbum: (albumId: string, file: File) => Promise<FotoGaleri>
  deleteFoto: (id: string) => void
  setCoverPhoto: (albumId: string, fotoId: string) => void

  // Banner
  createBanner: (data: Omit<Banner, 'id' | 'created_at' | 'updated_at'>) => Banner
  updateBanner: (id: string, data: Partial<Banner>) => void
  setBannerStatus: (id: string, status: StatusBanner) => void
  runBatchBannerActivation: () => number
  sinkronBannerPPDB: () => string

  // Halaman Statis
  createHalaman: (data: Omit<HalamanStatis, 'id' | 'created_at' | 'updated_at'>) => HalamanStatis
  updateHalaman: (id: string, data: Partial<HalamanStatis>, createRedirect?: boolean) => void
  publishHalaman: (id: string) => void
  unpublishHalaman: (id: string) => void
  archiveHalaman: (id: string) => void
  revertToRevisi: (revisiId: string) => void
}

export const useCmsStore = create<CMSState>(() => ({
  // ─── Artikel ────────────────────────────────────────────────────────────────
  createArtikel: (data) => {
    const existingSlugs = db.artikel.map(a => a.slug)
    const baseSlug = toSlug(data.judul)
    const slug = data.slug || uniqueSlug(baseSlug, existingSlugs)
    const item: Artikel = {
      ...data,
      id: generateId('art'),
      slug,
      views: 0,
      created_at: new Date().toISOString().split('T')[0],
      updated_at: new Date().toISOString().split('T')[0],
    }
    db.artikel.push(item)
    persistDb()
    return item
  },

  updateArtikel: (id, data) => {
    const idx = db.artikel.findIndex(a => a.id === id)
    if (idx === -1) return
    if (data.judul && !data.slug) {
      const existingSlugs = db.artikel.filter(a => a.id !== id).map(a => a.slug)
      data.slug = uniqueSlug(toSlug(data.judul), existingSlugs, id)
    }
    db.artikel[idx] = { ...db.artikel[idx], ...data, updated_at: new Date().toISOString().split('T')[0] }
    persistDb()
  },

  submitArtikelForApproval: (id, catatan) => {
    const idx = db.artikel.findIndex(a => a.id === id)
    if (idx === -1) return
    db.artikel[idx].status = 'waiting_approval'
    if (catatan) db.artikel[idx].catatan_approval = catatan
    db.artikel[idx].updated_at = new Date().toISOString().split('T')[0]
    persistDb()
  },

  approveArtikel: (id, catatan) => {
    const idx = db.artikel.findIndex(a => a.id === id)
    if (idx === -1) return
    db.artikel[idx].status = 'published'
    db.artikel[idx].published_at = new Date().toISOString()
    if (catatan) db.artikel[idx].catatan_approval = catatan
    db.artikel[idx].updated_at = new Date().toISOString().split('T')[0]
    persistDb()
  },

  rejectArtikel: (id, catatan) => {
    const idx = db.artikel.findIndex(a => a.id === id)
    if (idx === -1) return
    db.artikel[idx].status = 'draft'
    db.artikel[idx].catatan_approval = catatan
    db.artikel[idx].updated_at = new Date().toISOString().split('T')[0]
    persistDb()
  },

  archiveArtikel: (id) => {
    const idx = db.artikel.findIndex(a => a.id === id)
    if (idx === -1) return
    db.artikel[idx].status = 'archived'
    db.artikel[idx].archived_at = new Date().toISOString().split('T')[0]
    db.artikel[idx].updated_at = new Date().toISOString().split('T')[0]
    persistDb()
  },

  restoreArtikel: (id) => {
    const idx = db.artikel.findIndex(a => a.id === id)
    if (idx === -1) return
    db.artikel[idx].status = 'draft'
    db.artikel[idx].archived_at = undefined
    db.artikel[idx].updated_at = new Date().toISOString().split('T')[0]
    persistDb()
  },

  incrementViews: (id) => {
    const idx = db.artikel.findIndex(a => a.id === id)
    if (idx === -1) return
    db.artikel[idx].views += 1
    persistDb()
  },

  bulkArchiveArtikel: (ids) => {
    ids.forEach(id => {
      const idx = db.artikel.findIndex(a => a.id === id)
      if (idx === -1) return
      if (db.artikel[idx].status !== 'published') {
        db.artikel[idx].status = 'archived'
        db.artikel[idx].archived_at = new Date().toISOString().split('T')[0]
        db.artikel[idx].updated_at = new Date().toISOString().split('T')[0]
      }
    })
    persistDb()
  },

  // ─── Pengumuman ─────────────────────────────────────────────────────────────
  createPengumuman: (data) => {
    const item: PengumumanCMS = {
      ...data,
      id: generateId('peng-cms'),
      created_at: new Date().toISOString().split('T')[0],
      updated_at: new Date().toISOString().split('T')[0],
    }
    db.pengumumanCMS.push(item)
    persistDb()
    return item
  },

  updatePengumuman: (id, data) => {
    const idx = db.pengumumanCMS.findIndex(p => p.id === id)
    if (idx === -1) return
    db.pengumumanCMS[idx] = { ...db.pengumumanCMS[idx], ...data, updated_at: new Date().toISOString().split('T')[0] }
    persistDb()
  },

  submitPengumumanForApproval: (id, catatan) => {
    const idx = db.pengumumanCMS.findIndex(p => p.id === id)
    if (idx === -1) return
    db.pengumumanCMS[idx].status = 'waiting_approval'
    if (catatan) db.pengumumanCMS[idx].catatan_approval = catatan
    db.pengumumanCMS[idx].updated_at = new Date().toISOString().split('T')[0]
    persistDb()
  },

  approvePengumuman: (id, catatan) => {
    const idx = db.pengumumanCMS.findIndex(p => p.id === id)
    if (idx === -1) return
    db.pengumumanCMS[idx].status = 'published'
    db.pengumumanCMS[idx].published_at = new Date().toISOString()
    if (catatan) db.pengumumanCMS[idx].catatan_approval = catatan
    db.pengumumanCMS[idx].updated_at = new Date().toISOString().split('T')[0]
    persistDb()
  },

  rejectPengumuman: (id, catatan) => {
    const idx = db.pengumumanCMS.findIndex(p => p.id === id)
    if (idx === -1) return
    db.pengumumanCMS[idx].status = 'draft'
    db.pengumumanCMS[idx].catatan_approval = catatan
    db.pengumumanCMS[idx].updated_at = new Date().toISOString().split('T')[0]
    persistDb()
  },

  runBatchExpiry: () => {
    const today = new Date().toISOString().split('T')[0]
    let count = 0
    db.pengumumanCMS.forEach((p, idx) => {
      if (p.status === 'published' && p.tanggal_berlaku && p.tanggal_berlaku < today) {
        db.pengumumanCMS[idx].status = 'expired'
        count++
      }
    })
    if (count > 0) persistDb()
    return count
  },

  archivePengumuman: (id) => {
    const idx = db.pengumumanCMS.findIndex(p => p.id === id)
    if (idx === -1) return
    db.pengumumanCMS[idx].status = 'archived'
    db.pengumumanCMS[idx].updated_at = new Date().toISOString().split('T')[0]
    persistDb()
  },

  // ─── Kategori ───────────────────────────────────────────────────────────────
  createKategori: (nama, deskripsi) => {
    const item: KategoriKonten = {
      id: generateId('kat-cms'),
      nama,
      slug: toSlug(nama),
      deskripsi,
      isAktif: true,
      created_at: new Date().toISOString().split('T')[0],
    }
    db.kategoriKonten.push(item)
    persistDb()
    return item
  },

  updateKategori: (id, data) => {
    const idx = db.kategoriKonten.findIndex(k => k.id === id)
    if (idx === -1) return
    if (data.nama) data.slug = toSlug(data.nama)
    db.kategoriKonten[idx] = { ...db.kategoriKonten[idx], ...data }
    persistDb()
  },

  toggleKategoriAktif: (id) => {
    const idx = db.kategoriKonten.findIndex(k => k.id === id)
    if (idx === -1) return
    db.kategoriKonten[idx].isAktif = !db.kategoriKonten[idx].isAktif
    persistDb()
  },

  // ─── Tags ───────────────────────────────────────────────────────────────────
  createTag: (nama) => {
    const item: TagKonten = {
      id: generateId('tag'),
      nama,
      slug: toSlug(nama),
      created_at: new Date().toISOString().split('T')[0],
    }
    db.tagKonten.push(item)
    persistDb()
    return item
  },

  updateTag: (id, nama) => {
    const idx = db.tagKonten.findIndex(t => t.id === id)
    if (idx === -1) return
    db.tagKonten[idx].nama = nama
    db.tagKonten[idx].slug = toSlug(nama)
    persistDb()
  },

  deleteTag: (id) => {
    const usedInArtikel = db.artikel.some(a => a.tag_ids.includes(id))
    if (usedInArtikel) throw new Error('Tag masih digunakan oleh artikel')
    const idx = db.tagKonten.findIndex(t => t.id === id)
    if (idx !== -1) { db.tagKonten.splice(idx, 1); persistDb() }
  },

  // ─── Media ──────────────────────────────────────────────────────────────────
  addMedia: async (file, uploadedBy) => {
    const url = URL.createObjectURL(file)
    const item = {
      id: generateId('med'),
      nama_file: file.name,
      url,
      tipe: (file.type.startsWith('image/') ? 'gambar' : 'dokumen') as 'gambar' | 'dokumen',
      ukuran_kb: Math.round(file.size / 1024),
      uploaded_by: uploadedBy,
      uploaded_at: new Date().toISOString().split('T')[0],
      used_by: [] as string[],
    }
    db.mediaLibrary.push(item)
    persistDb()
    return item.id
  },

  deleteMedia: (id) => {
    const item = db.mediaLibrary.find(m => m.id === id)
    if (!item) return
    const usedInPublished = item.used_by.some(cid => {
      const art = db.artikel.find(a => a.id === cid)
      return art && art.status === 'published'
    })
    if (usedInPublished) throw new Error('Media digunakan oleh konten yang sudah dipublikasi')
    const idx = db.mediaLibrary.findIndex(m => m.id === id)
    if (idx !== -1) { db.mediaLibrary.splice(idx, 1); persistDb() }
  },

  // ─── Navigasi ───────────────────────────────────────────────────────────────
  createNavItem: (data) => {
    const item: MenuNavigasi = {
      ...data,
      id: generateId('nav'),
      created_at: new Date().toISOString().split('T')[0],
    }
    db.menuNavigasi.push(item)
    persistDb()
  },

  updateNavItem: (id, data) => {
    const idx = db.menuNavigasi.findIndex(n => n.id === id)
    if (idx === -1) return
    db.menuNavigasi[idx] = { ...db.menuNavigasi[idx], ...data }
    persistDb()
  },

  deleteNavItem: (id) => {
    const hasChildren = db.menuNavigasi.some(n => n.parent_id === id)
    if (hasChildren) throw new Error('Item memiliki sub-menu. Hapus sub-menu terlebih dahulu.')
    const idx = db.menuNavigasi.findIndex(n => n.id === id)
    if (idx !== -1) { db.menuNavigasi.splice(idx, 1); persistDb() }
  },

  reorderNavItems: (ids) => {
    ids.forEach((id, index) => {
      const idx = db.menuNavigasi.findIndex(n => n.id === id)
      if (idx !== -1) db.menuNavigasi[idx].urutan = index + 1
    })
    persistDb()
  },

  // ─── Site Config ────────────────────────────────────────────────────────────
  updateSiteConfig: (data) => {
    if (db.siteConfig.length === 0) return
    db.siteConfig[0] = { ...db.siteConfig[0], ...data, updated_at: new Date().toISOString().split('T')[0] }
    persistDb()
  },

  // ─── Galeri ─────────────────────────────────────────────────────────────────
  createAlbum: (data) => {
    const item: Album = { ...data, id: generateId('alb'), created_at: new Date().toISOString().split('T')[0], updated_at: new Date().toISOString().split('T')[0] }
    db.albumGaleri.push(item)
    persistDb()
    return item
  },

  updateAlbum: (id, data) => {
    const idx = db.albumGaleri.findIndex(a => a.id === id)
    if (idx === -1) return
    db.albumGaleri[idx] = { ...db.albumGaleri[idx], ...data, updated_at: new Date().toISOString().split('T')[0] }
    persistDb()
  },

  setAlbumStatus: (id, status) => {
    const idx = db.albumGaleri.findIndex(a => a.id === id)
    if (idx === -1) return
    db.albumGaleri[idx].status = status
    db.albumGaleri[idx].updated_at = new Date().toISOString().split('T')[0]
    persistDb()
  },

  addFotoToAlbum: async (albumId, file) => {
    const url = URL.createObjectURL(file)
    const maxUrutan = db.fotoGaleri.filter(f => f.album_id === albumId && !f.deleted_at).reduce((m, f) => Math.max(m, f.urutan), 0)
    const item: FotoGaleri = { id: generateId('foto'), album_id: albumId, url, nama_file: file.name, urutan: maxUrutan + 1, uploaded_at: new Date().toISOString().split('T')[0] }
    db.fotoGaleri.push(item)
    persistDb()
    return item
  },

  deleteFoto: (id) => {
    const idx = db.fotoGaleri.findIndex(f => f.id === id)
    if (idx === -1) return
    db.fotoGaleri[idx].deleted_at = new Date().toISOString().split('T')[0]
    // if this was cover photo, clear it
    const foto = db.fotoGaleri[idx]
    const albumIdx = db.albumGaleri.findIndex(a => a.id === foto.album_id)
    if (albumIdx !== -1 && db.albumGaleri[albumIdx].cover_photo_id === id) {
      db.albumGaleri[albumIdx].cover_photo_id = undefined
    }
    persistDb()
  },

  setCoverPhoto: (albumId, fotoId) => {
    const albumIdx = db.albumGaleri.findIndex(a => a.id === albumId)
    if (albumIdx === -1) return
    db.albumGaleri[albumIdx].cover_photo_id = fotoId
    db.albumGaleri[albumIdx].updated_at = new Date().toISOString().split('T')[0]
    persistDb()
  },

  // ─── Banner ─────────────────────────────────────────────────────────────────
  createBanner: (data) => {
    const item: Banner = { ...data, id: generateId('bnr'), created_at: new Date().toISOString().split('T')[0], updated_at: new Date().toISOString().split('T')[0] }
    db.bannerCMS.push(item)
    persistDb()
    return item
  },

  updateBanner: (id, data) => {
    const idx = db.bannerCMS.findIndex(b => b.id === id)
    if (idx === -1) return
    db.bannerCMS[idx] = { ...db.bannerCMS[idx], ...data, updated_at: new Date().toISOString().split('T')[0] }
    persistDb()
  },

  setBannerStatus: (id, status) => {
    const idx = db.bannerCMS.findIndex(b => b.id === id)
    if (idx === -1) return
    db.bannerCMS[idx].status = status
    db.bannerCMS[idx].updated_at = new Date().toISOString().split('T')[0]
    persistDb()
  },

  runBatchBannerActivation: () => {
    const today = new Date().toISOString().split('T')[0]
    let count = 0
    db.bannerCMS.forEach((b, idx) => {
      if (b.status === 'scheduled' && b.tanggal_mulai && b.tanggal_mulai <= today) {
        db.bannerCMS[idx].status = 'active'; count++
      }
      if (b.status === 'active' && b.tanggal_selesai && b.tanggal_selesai < today) {
        db.bannerCMS[idx].status = 'inactive'; count++
      }
    })
    if (count > 0) persistDb()
    return count
  },

  sinkronBannerPPDB: () => {
    const gelombangAktif = db.gelombang.find(g => g.status === 'BUKA')
    const bannerPendaftaran = db.bannerCMS.filter(b => b.tipe === 'pendaftaran')
    if (bannerPendaftaran.length === 0) return 'Tidak ada banner pendaftaran'
    if (!gelombangAktif) {
      bannerPendaftaran.forEach((b, i) => {
        const idx = db.bannerCMS.findIndex(x => x.id === b.id)
        if (idx !== -1) db.bannerCMS[idx].status = 'inactive'
      })
      persistDb()
      return 'Gelombang tidak aktif — banner pendaftaran dinonaktifkan'
    }
    bannerPendaftaran.forEach(b => {
      const idx = db.bannerCMS.findIndex(x => x.id === b.id)
      if (idx !== -1 && db.bannerCMS[idx].status !== 'active') db.bannerCMS[idx].status = 'active'
    })
    persistDb()
    return `Gelombang "${gelombangAktif.nama}" aktif — ${bannerPendaftaran.length} banner pendaftaran diaktifkan`
  },

  // ─── Halaman Statis ──────────────────────────────────────────────────────────
  createHalaman: (data) => {
    const baseSlug = data.parent_id
      ? (() => { const parent = db.halamanStatis.find(h => h.id === data.parent_id); return parent ? `${parent.slug}/${toSlug(data.judul)}` : toSlug(data.judul) })()
      : toSlug(data.judul)
    const existingSlugs = db.halamanStatis.map(h => h.slug)
    let slug = data.slug || baseSlug
    let counter = 2
    while (existingSlugs.includes(slug)) { slug = `${baseSlug}-${counter++}` }
    const item: HalamanStatis = { ...data, slug, id: generateId('hal'), created_at: new Date().toISOString().split('T')[0], updated_at: new Date().toISOString().split('T')[0] }
    db.halamanStatis.push(item)
    persistDb()
    return item
  },

  updateHalaman: (id, data, createRedirect = false) => {
    const idx = db.halamanStatis.findIndex(h => h.id === id)
    if (idx === -1) return
    const oldSlug = db.halamanStatis[idx].slug
    if (createRedirect && data.slug && data.slug !== oldSlug) {
      const existing = db.redirectsCMS.find(r => r.from_url === `/halaman/${oldSlug}`)
      if (!existing) {
        const redirect: Redirect = { id: generateId('rdr'), from_url: `/halaman/${oldSlug}`, to_url: `/halaman/${data.slug}`, tipe: '301', created_at: new Date().toISOString().split('T')[0] }
        db.redirectsCMS.push(redirect)
      }
    }
    db.halamanStatis[idx] = { ...db.halamanStatis[idx], ...data, updated_at: new Date().toISOString().split('T')[0] }
    persistDb()
  },

  publishHalaman: (id) => {
    const idx = db.halamanStatis.findIndex(h => h.id === id)
    if (idx === -1) return
    const now = new Date().toISOString().split('T')[0]
    // save revision before publish
    if (db.halamanStatis[idx].status === 'published') {
      db.revisiHalaman.push({ id: generateId('rev'), halaman_id: id, konten: db.halamanStatis[idx].konten, created_by: 'staf-001', created_at: now, catatan: 'Auto-save sebelum update' })
    }
    db.halamanStatis[idx].status = 'published'
    db.halamanStatis[idx].published_at = now
    db.halamanStatis[idx].updated_at = now
    persistDb()
  },

  unpublishHalaman: (id) => {
    const idx = db.halamanStatis.findIndex(h => h.id === id)
    if (idx === -1) return
    db.halamanStatis[idx].status = 'draft'
    db.halamanStatis[idx].updated_at = new Date().toISOString().split('T')[0]
    persistDb()
  },

  archiveHalaman: (id) => {
    const idx = db.halamanStatis.findIndex(h => h.id === id)
    if (idx === -1) return
    if (db.halamanStatis[idx].status === 'published') throw new Error('Unpublish halaman terlebih dahulu sebelum arsipkan')
    db.halamanStatis[idx].status = 'archived'
    db.halamanStatis[idx].updated_at = new Date().toISOString().split('T')[0]
    persistDb()
  },

  revertToRevisi: (revisiId) => {
    const rev = db.revisiHalaman.find(r => r.id === revisiId)
    if (!rev) return
    const idx = db.halamanStatis.findIndex(h => h.id === rev.halaman_id)
    if (idx === -1) return
    db.halamanStatis[idx].konten = rev.konten
    db.halamanStatis[idx].status = 'draft'
    db.halamanStatis[idx].updated_at = new Date().toISOString().split('T')[0]
    persistDb()
  },
}))
