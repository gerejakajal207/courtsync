import { formatHours, formatMoney } from '../utils/bookings.js'

// One court in a list: name, sport, hours and price.
function CourtLine({ court, children }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
      <p className="min-w-40 flex-1">
        <span className="block font-semibold">{court.courtName}</span>
        <span className="text-muted">{court.sport}, {formatHours(court.openTime, court.closeTime)}</span>
      </p>
      <p className="font-semibold tabular-nums">{formatMoney(court.pricePerHour)}/hour</p>
      {children}
    </div>
  )
}

export default CourtLine
