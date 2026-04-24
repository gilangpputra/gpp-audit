function getToken(): string | null {
  const raw = localStorage.getItem('panel-auth')
  if (!raw) return null
  try {
    return (JSON.parse(raw) as { state?: { session?: { token?: string } } })?.state?.session?.token ?? null
  } catch {
    return null
  }
}

async function ppsbFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getToken()
  const res = await fetch(`/api/ppsb${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error((body as { message?: string }).message ?? `HTTP ${res.status}`)
  }
  return res.json() as Promise<T>
}

export interface PendaftaranListItem {
  id: string
  nomorPendaftaran: string | null
  status: string
  lembagaId: string
  lembagaNama: string | null
  jalurId: string | null
  jalurNama: string | null
  gelombangId: string | null
  gelombangNama: string | null
  gelombangTahun: number | null
  createdAt: string
  calonSantriId: string
  namaCalonSantri: string | null
  emailCalonSantri: string | null
  jenisKelamin: 'L' | 'P' | null
  asalSekolah: string | null
  nilaiTotal: string | null
  kelasId: string | null
  kelasNama: string | null
  dokumenCount: number
  dokumenVerifiedCount: number
  dokumenApprovedCount: number
}

export interface PendaftaranDetail {
  id: string
  nomorPendaftaran: string | null
  status: string
  lembagaId: string
  jalurId: string | null
  gelombangId: string | null
  kelasId: string | null
  catatan: string | null
  createdAt: string
  updatedAt: string
  calonSantri: {
    id: string
    nama: string
    nik: string | null
    email: string | null
    telepon: string | null
    tanggalLahir: string | null
    jenisKelamin: 'L' | 'P' | null
    asalSekolah: string | null
    alamat: string | null
    dataOrtu: Record<string, unknown> | null
  } | null
  dokumen: Array<{
    id: string
    tipe: string
    url: string | null
    status: 'MENUNGGU' | 'DITERIMA' | 'DITOLAK' | 'DISKUALIFIKASI'
    catatan: string | null
    createdAt: string
  }>
  hasilUjian: Array<{
    id: string
    status: 'DRAFT' | 'FINAL' | 'TIDAK_HADIR'
    nilaiTotal: string | null
    nilaiPerKomponen: unknown
  }>
  kelulusan: {
    id: string
    status: 'LULUS' | 'LULUS_BERSYARAT' | 'TIDAK_LULUS'
    catatan: string | null
    diumumkanAt: string | null
  } | null
}

export interface GelombangItem {
  id: string
  nama: string
  tahun: number | null
  lembagaId: string
  kuota: number | null
  tanggalBuka: string | null
  tanggalTutup: string | null
  status: 'DRAFT' | 'BUKA' | 'TUTUP'
  komponen?: KomponenUjianItem[]
}

export interface LembagaItem {
  id: string
  nama: string
  kode: string
  jenjang: string
  isActive: boolean
}

export interface JalurItem {
  id: string
  nama: string
  kode: string
}

export interface KomponenUjianItem {
  id: string
  gelombangId: string
  nama: string
  bobot: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface KelasItem {
  id: string
  nama: string
  lembaga: string
  isActive: boolean
  tahunAjaranId: string
  createdAt: string
  updatedAt: string
}

export interface CreatePendaftaranBody {
  nama: string
  nik?: string
  email?: string
  telepon?: string
  tanggalLahir?: string
  jenisKelamin?: 'L' | 'P'
  asalSekolah?: string
  alamat?: string
  dataOrtu?: Record<string, unknown>
  gelombangId: string
  jalurId: string
  lembagaId: string
  kelasId?: string
  dokumen?: Array<{ tipe: string; url: string }>
}

export function listPendaftaran(filters?: { status?: string; gelombang_id?: string; search?: string }) {
  const params = new URLSearchParams()
  if (filters?.status) params.set('status', filters.status)
  if (filters?.gelombang_id) params.set('gelombang_id', filters.gelombang_id)
  if (filters?.search) params.set('search', filters.search)
  const qs = params.toString()
  return ppsbFetch<{ data: PendaftaranListItem[]; total: number }>(`/pendaftaran${qs ? `?${qs}` : ''}`)
}

export function getPendaftaran(id: string) {
  return ppsbFetch<{ data: PendaftaranDetail }>(`/pendaftaran/${id}`)
}

export function listGelombang() {
  return ppsbFetch<{ data: GelombangItem[] }>('/gelombang-all')
}

export function listLembaga() {
  return ppsbFetch<{ data: LembagaItem[] }>('/lembaga')
}

export function listJalur() {
  return ppsbFetch<{ data: JalurItem[] }>('/jalur')
}

export function listKomponenUjian(gelombangId?: string) {
  const qs = gelombangId ? `?gelombang_id=${gelombangId}` : ''
  return ppsbFetch<{ data: KomponenUjianItem[] }>(`/komponen-ujian${qs}`)
}

export function createKomponenUjian(body: { gelombangId: string; nama: string; bobot: number }) {
  return ppsbFetch<{ data: KomponenUjianItem }>('/komponen-ujian', {
    method: 'POST', body: JSON.stringify(body),
  })
}

export function updateKomponenUjian(id: string, body: { nama?: string; bobot?: number }) {
  return ppsbFetch<{ data: KomponenUjianItem }>(`/komponen-ujian/${id}`, {
    method: 'PATCH', body: JSON.stringify(body),
  })
}

export function toggleKomponenUjian(id: string) {
  return ppsbFetch<{ data: KomponenUjianItem }>(`/komponen-ujian/${id}/toggle`, { method: 'PATCH' })
}

export function deleteKomponenUjian(id: string) {
  return ppsbFetch<{ message: string }>(`/komponen-ujian/${id}`, { method: 'DELETE' })
}

export function createDokumen(body: { pendaftaranId: string; tipe: string; url: string }) {
  return ppsbFetch<{ data: { id: string; pendaftaranId: string; tipe: string; url: string; status: string } }>('/dokumen', {
    method: 'POST', body: JSON.stringify(body),
  })
}

export function updateDokumenStatus(id: string, status: 'MENUNGGU' | 'DITERIMA' | 'DITOLAK' | 'DISKUALIFIKASI', catatan?: string) {
  return ppsbFetch<{ message: string }>(`/dokumen/${id}`, {
    method: 'PATCH', body: JSON.stringify({ status, catatan }),
  })
}

export function deleteDokumen(id: string) {
  return ppsbFetch<{ message: string }>(`/dokumen/${id}`, { method: 'DELETE' })
}

export function createPendaftaran(body: CreatePendaftaranBody) {
  return ppsbFetch<{ data: { id: string; calonSantriId: string } }>('/pendaftaran', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function updatePendaftaran(id: string, body: Partial<CreatePendaftaranBody>) {
  return ppsbFetch<{ message: string }>(`/pendaftaran/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  })
}

export function updateStatus(id: string, status: string, catatan?: string) {
  return ppsbFetch<{ message: string }>(`/pendaftaran/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, catatan }),
  })
}

export interface UploadMeta {
  modul?: string       // e.g. 'ppsb'
  namaSiswa?: string   // calon santri name
  tempId?: string      // session-scoped temp ID (nanoid, generated at modal open)
  tipeDokumen?: string // e.g. 'AKTA', 'FOTO'
}

export async function uploadFile(file: File, meta?: UploadMeta): Promise<{ url: string }> {
  const token = getToken()
  const form = new FormData()
  form.append('file', file)
  if (meta?.modul)       form.append('modul',       meta.modul)
  if (meta?.namaSiswa)   form.append('namaSiswa',   meta.namaSiswa)
  if (meta?.tempId)      form.append('tempId',      meta.tempId)
  if (meta?.tipeDokumen) form.append('tipeDokumen', meta.tipeDokumen)
  const res = await fetch('/api/ppsb/upload', {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`)
  }
  return res.json() as Promise<{ url: string }>
}

// ─── Master Data API ──────────────────────────────────────────────────────────

export function listLembagaAll() {
  return ppsbFetch<{ data: LembagaItem[] }>('/lembaga-all')
}

export function createLembaga(body: { nama: string; kode: string; jenjang: string }) {
  return ppsbFetch<{ data: LembagaItem }>('/lembaga', { method: 'POST', body: JSON.stringify(body) })
}

export function updateLembaga(id: string, body: Partial<{ nama: string; kode: string; jenjang: string }>) {
  return ppsbFetch<{ data: LembagaItem }>(`/lembaga/${id}`, { method: 'PATCH', body: JSON.stringify(body) })
}

export function toggleLembaga(id: string) {
  return ppsbFetch<{ data: LembagaItem }>(`/lembaga/${id}/toggle`, { method: 'PATCH' })
}

export interface GelombangCreateBody {
  nama: string; tahun: number; lembagaId: string; kuota: number;
  tanggalBuka: string; tanggalTutup: string; status: 'DRAFT' | 'BUKA' | 'TUTUP';
  komponenUjian?: Array<{ nama: string; bobot: number }>;
}

export function createGelombang(body: GelombangCreateBody) {
  return ppsbFetch<{ data: GelombangItem }>('/gelombang', { method: 'POST', body: JSON.stringify(body) })
}

export function updateGelombang(id: string, body: Partial<GelombangCreateBody>) {
  return ppsbFetch<{ data: GelombangItem }>(`/gelombang/${id}`, { method: 'PATCH', body: JSON.stringify(body) })
}

export function deleteGelombang(id: string) {
  return ppsbFetch<{ message: string }>(`/gelombang/${id}`, { method: 'DELETE' })
}

export function createJalur(body: { nama: string; kode: string }) {
  return ppsbFetch<{ data: JalurItem }>('/jalur', { method: 'POST', body: JSON.stringify(body) })
}

export function updateJalur(id: string, body: Partial<{ nama: string; kode: string }>) {
  return ppsbFetch<{ data: JalurItem }>(`/jalur/${id}`, { method: 'PATCH', body: JSON.stringify(body) })
}

export function deleteJalur(id: string) {
  return ppsbFetch<{ message: string }>(`/jalur/${id}`, { method: 'DELETE' })
}

// ─── Dokumen Pendukung API ────────────────────────────────────────────────────

export interface DokumenPendukungItem {
  id: string
  kategori: string
  keterangan: string | null
  namaFile: string | null
  ukuranFile: number | null
  url: string | null
  status: 'MENUNGGU' | 'DITERIMA' | 'DITOLAK' | 'DISKUALIFIKASI'
  createdAt: string
  updatedAt: string
}

export function listDokumenPendukung(filters?: { kategori?: string; status?: string }) {
  const params = new URLSearchParams()
  if (filters?.kategori) params.set('kategori', filters.kategori)
  if (filters?.status) params.set('status', filters.status)
  const qs = params.toString()
  return ppsbFetch<{ data: DokumenPendukungItem[] }>(`/dokumen-pendukung${qs ? `?${qs}` : ''}`)
}

export async function uploadDokumenPendukung(payload: {
  file: File
  kategori: string
  keterangan?: string
}): Promise<{ data: DokumenPendukungItem }> {
  const token = getToken()
  const form = new FormData()
  form.append('file', payload.file)
  form.append('kategori', payload.kategori)
  if (payload.keterangan) form.append('keterangan', payload.keterangan)
  const res = await fetch('/api/ppsb/dokumen-pendukung', {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error((body as { message?: string; error?: string }).message ?? `HTTP ${res.status}`)
  }
  return res.json() as Promise<{ data: DokumenPendukungItem }>
}

export function deleteDokumenPendukung(id: string) {
  return ppsbFetch<{ message: string }>(`/dokumen-pendukung/${id}`, { method: 'DELETE' })
}

// ─── Nilai / Scoring API ─────────────────────────────────────────────────────

export interface SubmitNilaiBody {
  pendaftaranId: string
  komponenId: string
  nilai: number
  catatan?: string
}

export function submitNilai(body: SubmitNilaiBody) {
  return ppsbFetch<{ message: string }>('/nilai', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export interface SubmitNilaiBatchBody {
  pendaftaranId: string
  scores: Array<{
    komponenId: string
    nilai: number
    catatan?: string
  }>
}

export function submitNilaiBatch(body: SubmitNilaiBatchBody) {
  return ppsbFetch<{ message: string }>('/nilai/batch', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

// ─── Kelas CRUD API ─────────────────────────────────────────────────────────

export function listKelas() {
  return ppsbFetch<{ data: KelasItem[] }>('/kelas')
}

export function createKelas(body: { nama: string; lembaga: string; tahunAjaranId: string }) {
  return ppsbFetch<{ data: KelasItem }>('/kelas', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function updateKelas(id: string, body: Partial<{ nama: string; lembaga: string; tahunAjaranId: string; isActive: boolean }>) {
  return ppsbFetch<{ data: KelasItem }>(`/kelas/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  })
}

export function deleteKelas(id: string) {
  return ppsbFetch<{ message: string }>(`/kelas/${id}`, { method: 'DELETE' })
}
