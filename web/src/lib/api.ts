import type {
  ConsultationPayload,
  ConsultationRequest,
  Neighborhood,
  Project,
} from './types'

export class ApiError extends Error {
  status: number
  data: Record<string, unknown>

  constructor(message: string, status: number, data: Record<string, unknown> = {}) {
    super(message)
    this.status = status
    this.data = data
  }
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(url, {
    credentials: 'include',
    headers:
      options.body instanceof FormData
        ? undefined
        : { 'Content-Type': 'application/json', ...(options.headers ?? {}) },
    ...options,
  })

  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new ApiError(
      (data as { message?: string }).message ?? 'درخواست با خطا مواجه شد.',
      response.status,
      data as Record<string, unknown>
    )
  }

  return response.json() as Promise<T>
}

export const api = {
  projects: (neighborhood?: string) =>
    request<Project[]>(`/api/projects${neighborhood ? `?neighborhood=${encodeURIComponent(neighborhood)}` : ''}`),

  project: (slug: string) => request<{ project: Project; related: Project[] }>(`/api/projects/${slug}`),

  neighborhoods: () => request<Neighborhood[]>('/api/neighborhoods'),

  neighborhood: (slug: string) =>
    request<{ neighborhood: Neighborhood; projects: Project[] }>(`/api/neighborhoods/${slug}`),

  submitConsultation: (payload: ConsultationPayload) =>
    request<{ ok: true; id: number }>('/api/consultations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  admin: {
    status: () => request<{ hasAdmin: boolean }>('/api/admin/status'),
    setup: (password: string) =>
      request<{ ok: true }>('/api/admin/setup', { method: 'POST', body: JSON.stringify({ password }) }),
    login: (password: string) =>
      request<{ ok: true }>('/api/admin/login', { method: 'POST', body: JSON.stringify({ password }) }),
    logout: () => request<{ ok: true }>('/api/admin/logout', { method: 'POST' }),
    me: () => request<{ ok: true }>('/api/admin/me'),

    projects: () => request<Project[]>('/api/admin/projects'),
    project: (id: number) => request<Project>(`/api/admin/projects/${id}`),
    createProject: (payload: unknown) =>
      request<Project>('/api/admin/projects', { method: 'POST', body: JSON.stringify(payload) }),
    updateProject: (id: number, payload: unknown) =>
      request<Project>(`/api/admin/projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    deleteProject: (id: number) =>
      request<{ ok: true }>(`/api/admin/projects/${id}`, { method: 'DELETE' }),

    neighborhoods: () => request<Neighborhood[]>('/api/admin/neighborhoods'),
    createNeighborhood: (payload: unknown) =>
      request<Neighborhood>('/api/admin/neighborhoods', { method: 'POST', body: JSON.stringify(payload) }),
    updateNeighborhood: (id: number, payload: unknown) =>
      request<Neighborhood>(`/api/admin/neighborhoods/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    deleteNeighborhood: (id: number) =>
      request<{ ok: true }>(`/api/admin/neighborhoods/${id}`, { method: 'DELETE' }),

    consultations: () => request<ConsultationRequest[]>('/api/admin/consultations'),
    updateConsultation: (id: number, status: string) =>
      request<ConsultationRequest>(`/api/admin/consultations/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    deleteConsultation: (id: number) =>
      request<{ ok: true }>(`/api/admin/consultations/${id}`, { method: 'DELETE' }),

    upload: (file: File) => {
      const form = new FormData()
      form.append('file', file)
      return request<{ url: string }>('/api/admin/upload', { method: 'POST', body: form })
    },
  },
}
