// Online, the backend serves this site too, so the address is the same.
const BASE = import.meta.env.DEV ? 'http://localhost:8080/api' : '/api'

// App listens here, to react when the backend says "log in" (401) or "not allowed" (403).
let accessListener = null
export function onAccessError(listener) {
  accessListener = listener
  return () => { accessListener = null }
}

// Every request goes through here.
async function call(path, options = {}) {
  let res
  try {
    res = await fetch(BASE + path, { credentials: 'include', ...options })
  } catch {
    throw { status: 0, message: "Can't reach the server. Is the backend running?" }
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if ((res.status === 401 || res.status === 403) && !path.startsWith('/auth/')) accessListener?.(res.status)
  if (!res.ok) throw { status: res.status, message: data?.message || 'Something went wrong' }
  return data
}

const sendJson = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

// ---------- Login ----------
export const login = (email, password) =>
  call('/auth/login', { method: 'POST', body: new URLSearchParams({ email, password }) })
export const logout = () => call('/auth/logout', { method: 'POST' })
export const getMe = () => call('/auth/me')

// ---------- Dropdowns ----------
export const getCities = () => call('/cities')
export const getAreas = (cityId) => call(`/cities/${cityId}/areas`)
export const getSports = () => call('/sports')
export const getAmenities = () => call('/amenities')

// ---------- Player: My Bookings ----------
// Changes backend names into the names the My Bookings page uses.
function toBooking(b) {
  return {
    ...b,
    id: b.reservationId,
    venue: b.venueName,
    court: b.courtName,
    status: b.status === 'cancelled' ? 'Cancelled' : 'Confirmed',
  }
}

export async function getMyBookings() {
  const [confirmed, cancelled] = await Promise.all([
    call('/bookings/my?status=confirmed'),
    call('/bookings/my?status=cancelled'),
  ])
  return [...confirmed, ...cancelled].map(toBooking)
}

export const cancelBooking = (id) => call(`/bookings/${id}/cancel`, { method: 'POST' })

// ---------- Owner ----------
export const getOwnerVenues = () => call('/owner/venues')
export const getOwnerVenue = (id) => call(`/owner/venues/${id}`)
export const addVenue = (venue) => call('/owner/venues', sendJson('POST', venue))
export const addCourt = (venueId, court) =>
  call(`/owner/venues/${venueId}/courts`, sendJson('POST', court))

export const getOwnerSlots = (venueId, date) => call(`/owner/venues/${venueId}/slots?date=${date}`)
export const blockSlot = (courtId, block) =>
  call(`/owner/courts/${courtId}/blocks`, sendJson('POST', block))
export const unblockSlot = (blockId) => call(`/owner/blocks/${blockId}`, { method: 'DELETE' })

export function getOwnerBookings(venueId, date) {
  const params = new URLSearchParams()
  if (venueId) params.set('venueId', venueId)
  if (date) params.set('date', date)
  return call(`/owner/bookings?${params}`)
}
// ---------- Player: venues ----------
function toVenue(v) {
  return {
    ...v,
    id: String(v.venueId),
    name: v.venueName,
    location: `${v.area}, ${v.city}`,
    price: v.startingPrice,
    sport: v.sports,
    photos: v.photoUrl ? [v.photoUrl] : [],
  }
}

export async function getVenues({ search, sportId, maxPrice } = {}) {
  const params = new URLSearchParams()
  if (search) params.set('search', search)
  if (sportId) params.set('sportId', sportId)
  if (maxPrice) params.set('maxPrice', maxPrice)
  return (await call(`/venues?${params}`)).map(toVenue)
}
export const getVenue = (id) => call(`/venues/${id}`)
export const getSlots = (id, date) => call(`/venues/${id}/slots?date=${date}`)
export const holdSlot = (booking) => call('/bookings', sendJson('POST', booking))
export const payBooking = (id) => call(`/bookings/${id}/pay`, { method: 'POST' })

// ---------- Admin ----------
export const getAdminVenues = (status) => call(`/admin/venues?status=${status}`)
export const approveVenue = (id) => call(`/admin/venues/${id}/approve`, { method: 'POST' })
export const rejectVenue = (id, reason) => call(`/admin/venues/${id}/reject`, sendJson('POST', { reason }))

export const signup = (form) => call('/auth/signup', sendJson('POST', form))

export const getNearestArea = (lat, lng) => call(`/areas/nearest?lat=${lat}&lng=${lng}`)

// ---------- Saved venues ----------
export const getSavedIds = async () => (await call('/saved-venues')).map(String)
export const saveVenue = (id) => call(`/saved-venues/${id}`, { method: 'POST' })
export const unsaveVenue = (id) => call(`/saved-venues/${id}`, { method: 'DELETE' })

export const updateVenue = (id, venue) => call(`/owner/venues/${id}`, sendJson('PUT', venue))
export const updateCourt = (id, court) => call(`/owner/courts/${id}`, sendJson('PUT', court))
export const removeCourt = (id) => call(`/owner/courts/${id}`, { method: 'DELETE' })

export const getOwnerStats = () => call('/owner/stats')
export const getAdminStats = () => call('/admin/stats')

// ---------- Profile and passwords ----------
export const getProfile = () => call('/profile')
export const updateProfile = (profile) => call('/profile', sendJson('PUT', profile))
export const changePassword = (currentPassword, newPassword) =>
  call('/profile/password', sendJson('POST', { currentPassword, newPassword }))
export const sendResetCode = (email) => call('/auth/forgot-password', sendJson('POST', { email }))
export const resetPassword = (email, code, newPassword) =>
  call('/auth/reset-password', sendJson('POST', { email, code, newPassword }))
