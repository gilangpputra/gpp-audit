const BASE = '/platform'

function getToken(): string | null {
  return localStorage.getItem('pesantren_os_platform_token')
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error((body as { message?: string }).message ?? `HTTP ${res.status}`)
  }
  return res.json() as Promise<T>
}

export const api = {
  login: (email: string, password: string) =>
    request<{ token: string; admin: { id: string; email: string; nama: string } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  listPesantren: () =>
    request<{ data: PesantrenRow[]; total: number }>('/pesantren'),

  getPesantren: (id: string) =>
    request<{ data: PesantrenDetail }>(`/pesantren/${id}`),

  createPesantren: (body: {
    nama: string
    kode: string
    planType?: string
    superuser?: { nama: string; email: string; password: string }
  }) =>
    request<{ data: PesantrenRow; message: string }>('/pesantren', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  updateConfig: (id: string, body: Partial<PesantrenConfig>) =>
    request<{ data: PesantrenConfig; message: string }>(`/pesantren/${id}/config`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  suspend: (id: string) =>
    request<{ message: string }>(`/pesantren/${id}/suspend`, { method: 'POST' }),

  activate: (id: string) =>
    request<{ message: string }>(`/pesantren/${id}/activate`, { method: 'POST' }),

  getStats: (id: string) =>
    request<{ data: PesantrenStats }>(`/pesantren/${id}/stats`),

  getSuperuser: (id: string) =>
    request<{ data: PesantrenSuperuser | null }>(`/pesantren/${id}/superuser`),

  updateSuperuser: (id: string, body: { nama?: string; email?: string; password?: string }) =>
    request<{ message: string }>(`/pesantren/${id}/superuser`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
}

export interface PesantrenRow {
  id: string
  nama: string
  kode: string
  schemaName: string
  planType: string
  status: string
  trialEndsAt: string | null
  createdAt: string
}

export interface PesantrenConfig {
  logoUrl?: string
  primaryColor?: string
  secondaryColor?: string
  accentColor?: string
  namaTampilan?: string
  tagline?: string
  activeModules?: string[]
}

export interface PesantrenDetail extends PesantrenRow {
  config: PesantrenConfig | null
}

export interface PesantrenStats {
  pesantrenId: string
  status: string
  stafAktif: number
  santriAktif: number
}

export interface PesantrenSuperuser {
  id: string
  nama: string
  email: string
  role: string
  isActive: boolean
  createdAt: string
}
