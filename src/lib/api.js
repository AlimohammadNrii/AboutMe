async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(data.message || 'Something went wrong. Please try again.')
    error.errors = data.errors || {}
    error.status = response.status
    throw error
  }

  return data
}

function toQuery(params = {}) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '' || value === false) return
    if (Array.isArray(value)) {
      if (value.length) search.set(key, value.join(','))
      return
    }
    search.set(key, String(value))
  })
  const query = search.toString()
  return query ? `?${query}` : ''
}

export const api = {
  me: () => request('/auth/me'),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request('/auth/logout', { method: 'POST' }),

  categories: () => request('/categories'),
  facets: () => request('/facets'),
  vehicles: (params) => request(`/vehicles${toQuery(params)}`),
  vehicle: (slug) => request(`/vehicles/${encodeURIComponent(slug)}`),

  createBooking: (body) => request('/bookings', { method: 'POST', body: JSON.stringify(body) }),
  myBookings: () => request('/bookings/mine'),

  contact: (body) => request('/contact', { method: 'POST', body: JSON.stringify(body) }),
  newsletter: (email) => request('/newsletter', { method: 'POST', body: JSON.stringify({ email }) }),
}
