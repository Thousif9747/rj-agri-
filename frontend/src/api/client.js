const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

function getToken() {
  return localStorage.getItem('access_token')
}

async function request(endpoint, options = {}) {
  const token = getToken()
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData
  const headers = isFormData ? { ...options.headers } : { 'Content-Type': 'application/json', ...options.headers }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}${endpoint}`, { ...options, headers })

  if (res.status === 401 && !options._retry) {
    const refresh = localStorage.getItem('refresh_token')
    if (refresh) {
      const r = await fetch(`${BASE}/api/auth/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh }),
      })
      if (r.ok) {
        const d = await r.json()
        localStorage.setItem('access_token', d.access)
        return request(endpoint, { ...options, _retry: true })
      }
    }
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    window.location.href = '/login'
  }

  const text = await res.text()
  try {
    return { ok: res.ok, status: res.status, data: JSON.parse(text) }
  } catch {
    return { ok: res.ok, status: res.status, data: text }
  }
}

export function extractList(data) {
  if (Array.isArray(data)) return data
  return data?.results ?? []
}

export function get(endpoint, params) {
  const qs = params ? '?' + new URLSearchParams(params).toString() : ''
  return request(`/api${endpoint}${qs}`)
}

export function post(endpoint, body) {
  return request(`/api${endpoint}`, {
    method: 'POST',
    body: body instanceof FormData ? body : JSON.stringify(body),
  })
}

export function patch(endpoint, body) {
  return request(`/api${endpoint}`, {
    method: 'PATCH',
    body: body instanceof FormData ? body : JSON.stringify(body),
  })
}

export function del(endpoint) {
  return request(`/api${endpoint}`, { method: 'DELETE' })
}
