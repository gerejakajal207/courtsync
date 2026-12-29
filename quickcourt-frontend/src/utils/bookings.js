// Small helper functions. They contain the rules and formatting, no screen layout.

// Joins the date and start time into one JavaScript Date (in your local time).
export function getStartDate(booking) {
  return new Date(`${booking.date}T${booking.startTime}:00`)
}

// A slot is "past" once its start time has been reached.
export function isPast(booking, now) {
  return getStartDate(booking) <= now
}

// Only confirmed bookings that have not started yet can be cancelled.
export function canCancel(booking, now) {
  return booking.status === 'Confirmed' && !isPast(booking, now)
}

// "2026-12-31" -> "Thu, 31 Dec 2026"
export function formatDate(booking) {
  return getStartDate(booking).toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  })
}

// "18:00" -> "6:00 pm"
export function formatTime(time) {
  return new Date(`2000-01-01T${time}:00`).toLocaleTimeString('en-IN', {
    hour: 'numeric', minute: '2-digit', hour12: true,
  })
}

// 1200 -> "₹1,200"
export function formatMoney(amount) {
  return `₹${Number(amount).toLocaleString('en-IN', { minimumFractionDigits: amount % 1 ? 2 : 0 })}`
}

// "06:00" and "22:00" -> "6:00 am to 10:00 pm"
export function formatHours(from, to) {
  return `${formatTime(from)} to ${formatTime(to)}`
}
