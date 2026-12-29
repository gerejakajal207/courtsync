// Returns a date like "2027-01-05", a number of days from today.
export function dateFromToday(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

// "00:00", "01:00" ... "23:00"
export const HOURS = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`)
// Straight-line distance between two places, in km.
export function distanceKm(lat1, lng1, lat2, lng2) {
  const rad = (d) => (d * Math.PI) / 180
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(a))
}

// The free slots in a row, beginning at startTime. Stops at the first one that is taken.
export function freeSlotsFrom(slots, startTime) {
  const first = slots.findIndex((s) => s.startTime === startTime)
  const free = []
  for (const slot of first < 0 ? [] : slots.slice(first)) {
    if (slot.status !== 'available') break
    if (free.length > 0 && free.at(-1).endTime !== slot.startTime) break
    free.push(slot)
  }
  return free
}
