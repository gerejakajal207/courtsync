import { canCancel, formatDate, formatHours, formatMoney, getStartDate, isPast } from '../utils/bookings.js'
import { StatusBadge } from './ui.jsx'

// Shows ONE booking as a ticket. The page gives it the booking through "props".
function BookingCard({ booking, now, onCancel, index = 0 }) {
  const past = isPast(booking, now)
  const cancelled = booking.status === 'Cancelled'
  const start = getStartDate(booking)

  const details = [
    ['Court', booking.court],
    ['Sport', booking.sport],
    ['Date', formatDate(booking)],
    ['Time', formatHours(booking.startTime, booking.endTime)],
  ]

  return (
    <li style={{ '--i': Math.min(index, 8) }} className="rise panel flex overflow-hidden">
      <div aria-hidden="true"
        className={`flex w-20 shrink-0 flex-col items-center justify-center border-r-2 border-dashed text-center sm:w-28 ${
          past || cancelled ? 'border-slate-300 bg-slate-100 text-muted' : 'border-white/60 bg-court-600 text-white'
        }`}>
        <span className="text-sm font-semibold">{start.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
        <span className="display text-4xl leading-none font-extrabold sm:text-5xl">{start.getDate()}</span>
        <span className="mt-1 text-sm font-semibold">{start.toLocaleDateString('en-IN', { month: 'short' })}</span>
      </div>

      <div className="min-w-0 flex-1 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-lg leading-tight font-bold">{booking.venue}</h3>
            <p className="mt-1 text-xs text-muted">Booking ID: {booking.id}</p>
          </div>
          <StatusBadge status={booking.status} />
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 lg:grid-cols-4">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="text-sm font-semibold">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <p>
            <span className="sr-only">Amount </span>
            <span className="display text-xl font-bold">{formatMoney(booking.amount)}</span>
          </p>
          {canCancel(booking, now) ? (
            <button type="button" onClick={() => onCancel(booking)} className="btn btn-danger-quiet">Cancel booking</button>
          ) : (
            <p className="text-sm text-muted">
              {cancelled
                ? booking.refundAmount == null
                  ? 'This booking was cancelled'
                  : `${formatMoney(booking.refundAmount)} refunded, ${formatMoney(booking.amount - booking.refundAmount)} cancellation charge`
                : past ? 'Past booking, cannot be cancelled' : ''}
            </p>
          )}
        </div>
      </div>
    </li>
  )
}

export default BookingCard
