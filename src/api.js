// Talks to the Trip Tune backend. Set VITE_API_URL to the backend address (no /api at the end).
const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '') + '/api'

export const getToken = () => localStorage.getItem('tt_token')
export const getUser = () => {
  try { return JSON.parse(localStorage.getItem('tt_user')) } catch { return null }
}
export const saveSession = (token, user) => {
  localStorage.setItem('tt_token', token)
  localStorage.setItem('tt_user', JSON.stringify(user))
  window.dispatchEvent(new Event('tt-auth'))
}
export const logout = () => {
  localStorage.removeItem('tt_token')
  localStorage.removeItem('tt_user')
  window.dispatchEvent(new Event('tt-auth'))
}
// Update the cached user after the server returns a fresh copy.
export const saveUser = (user) => {
  localStorage.setItem('tt_user', JSON.stringify(user))
  window.dispatchEvent(new Event('tt-auth'))
}

// Quiz result of a guest, kept until they sign up or log in.
const PENDING_PERSONA_KEY = 'tt_pending_persona'
export const getPendingPersona = () => localStorage.getItem(PENDING_PERSONA_KEY) || ''
export const setPendingPersona = (vibe) => localStorage.setItem(PENDING_PERSONA_KEY, vibe)
export const clearPendingPersona = () => localStorage.removeItem(PENDING_PERSONA_KEY)

async function request(path, { method = 'GET', body, query } = {}) {
  const qs = query
    ? '?' + new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== '')).toString()
    : ''
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  let res
  try {
    res = await fetch(`${BASE}${path}${qs}`, { method, headers, body: body ? JSON.stringify(body) : undefined })
  } catch {
    throw new Error('Cannot reach the server, try again later')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const detail = Array.isArray(data.details) ? data.details.map(d => (d.field ? `${d.field}: ` : '') + d.message).join(', ') : ''
    throw new Error(detail || data.message || data.error || `Request failed (${res.status})`)
  }
  return data
}

// The backend uses title/about/mapLink; the existing cards and modals use name/description/map.
const toPlace = p => ({ ...p, id: p._id, name: p.title, description: p.about, map: p.mapLink })
const toHotel = h => ({
  ...h,
  id: h._id,
  description: h.about,
  facilities: Array.isArray(h.facilities) ? h.facilities.join(', ') : h.facilities,
  price: h.priceText,
})

export const api = {
  register: body => request('/auth/register', { method: 'POST', body }),
  verify: body => request('/auth/verify', { method: 'POST', body }),
  resendCode: body => request('/auth/resend-code', { method: 'POST', body }),
  login: body => request('/auth/login', { method: 'POST', body }),
  forgotPassword: body => request('/auth/forgot-password', { method: 'POST', body }),
  resetPassword: body => request('/auth/reset-password', { method: 'POST', body }),
  places: async query => (await request('/places', { query: { limit: 100, ...query } })).items.map(toPlace),
  hotels: async query => (await request('/hotels', { query: { limit: 100, ...query } })).items.map(toHotel),
  counts: async () => {
    const [p, h, c] = await Promise.all([request('/places', { query: { limit: 1 } }), request('/hotels', { query: { limit: 1 } }), request('/plans/cities')])
    return { places: p.total, hotels: h.total, cities: c.cities.length }
  },
  me: () => request('/users/me'),
  updateMe: patch => request('/users/me', { method: 'PATCH', body: patch }),
  admin: {
    stats: () => request('/admin/stats'),
    createPlace: body => request('/admin/places', { method: 'POST', body }),
    updatePlace: (id, body) => request(`/admin/places/${id}`, { method: 'PATCH', body }),
    deletePlace: id => request(`/admin/places/${id}`, { method: 'DELETE' }),
    createHotel: body => request('/admin/hotels', { method: 'POST', body }),
    updateHotel: (id, body) => request(`/admin/hotels/${id}`, { method: 'PATCH', body }),
    deleteHotel: id => request(`/admin/hotels/${id}`, { method: 'DELETE' }),
  },
  planCities: async () => (await request('/plans/cities')).cities,
  generatePlan: body => request('/plans/generate', { method: 'POST', body }),
  savePlan: body => request('/plans', { method: 'POST', body }),
  previewPlan: body => request('/plans/preview', { method: 'POST', body }),
  updatePlan: (id, body) => request(`/plans/${id}`, { method: 'PATCH', body }),
}
