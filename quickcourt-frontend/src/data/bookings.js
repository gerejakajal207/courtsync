// SAMPLE DATA. A real website would get this from a server/database.

// Returns a date like "2026-12-31", a number of days from today.
// (Using "days from today" means there are always past and future examples.)
function daysFromToday(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

export const sampleBookings = [
  { id: 'QC1001', venue: 'Smash Arena', court: 'Court 1', sport: 'Badminton',
    date: daysFromToday(2), startTime: '18:00', endTime: '19:00', amount: 500, status: 'Confirmed' },
  { id: 'QC1002', venue: 'Green Turf Hub', court: 'Turf A', sport: 'Football',
    date: daysFromToday(5), startTime: '07:00', endTime: '08:00', amount: 1200, status: 'Confirmed' },
  { id: 'QC1003', venue: 'City Sports Club', court: 'Court 3', sport: 'Tennis',
    date: daysFromToday(3), startTime: '16:00', endTime: '17:00', amount: 800, status: 'Cancelled' },
  { id: 'QC1004', venue: 'Smash Arena', court: 'Court 2', sport: 'Badminton',
    date: daysFromToday(-4), startTime: '19:00', endTime: '20:00', amount: 500, status: 'Confirmed' },
  { id: 'QC1005', venue: 'Hoop Zone', court: 'Court 1', sport: 'Basketball',
    date: daysFromToday(-10), startTime: '17:00', endTime: '18:00', amount: 600, status: 'Cancelled' },
]
