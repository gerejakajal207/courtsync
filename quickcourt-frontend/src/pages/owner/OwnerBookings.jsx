import { useEffect, useState } from 'react'
import { EmptyState, Loader, Notice, PageTitle, Segmented, StatusBadge } from '../../components/ui.jsx'
import { getOwnerBookings } from '../../utils/api.js'
import { formatDate, formatHours, formatMoney } from '../../utils/bookings.js'

const FILTERS = [['all', 'All'], ['confirmed', 'Confirmed'], ['cancelled', 'Cancelled']]
const columns = 'md:grid md:grid-cols-[1.2fr_1.4fr_1.3fr_7rem_7rem] md:items-center md:gap-4'

function OwnerBookings() {
  const [bookings, setBookings] = useState(null) // null = still loading
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState('')

  useEffect(() => {
    getOwnerBookings().then(setBookings).catch((err) => setError(err.message))
  }, [])

  const list = bookings || []
  const visible = list.filter((b) => filter === 'all' || b.status === filter)
  const tabs = FILTERS.map(([id, label]) => ({
    id, label, count: list.filter((b) => id === 'all' || b.status === id).length,
  }))

  return (
    <>
      <PageTitle title="Incoming Bookings" action={<Segmented options={tabs} value={filter} onChange={setFilter} />} />

      {error && <Notice tone="bad" className="mt-6">{error}</Notice>}
      {!bookings && !error && <Loader />}
      {bookings && visible.length === 0 && <EmptyState icon="ticket" title="No bookings to show" />}

      {visible.length > 0 && (
        <div className="panel rise mt-6 overflow-hidden">
          <div aria-hidden="true" className={`hidden border-b border-line bg-court-50 px-5 py-3 text-sm font-semibold text-muted ${columns}`}>
            <span>Player</span><span>Court</span><span>Slot</span><span>Amount</span><span>Status</span>
          </div>
          <ul className="divide-y divide-line">
            {visible.map((b) => (
              <li key={b.reservationId} className={`relative space-y-2 px-5 py-4 text-sm transition hover:bg-court-50/50 md:space-y-0 ${columns}`}>
                <div className="pr-28 md:pr-0">
                  <h2 className="text-base font-bold">{b.playerName}</h2>
                  <p className="text-xs text-muted">Booking ID: {b.reservationId}</p>
                </div>
                <p>
                  <span className="font-semibold">{b.venueName}</span>
                  <span className="block text-muted">{b.courtName}</span>
                </p>
                <p>
                  {formatDate(b)}
                  <span className="block text-muted">{formatHours(b.startTime, b.endTime)}</span>
                </p>
                <p className="font-bold tabular-nums">
                  {formatMoney(b.amount)}
                  {b.refundAmount != null && (
                    <span className="block text-xs font-normal text-muted">{formatMoney(b.refundAmount)} refunded</span>
                  )}
                </p>
                <span className="absolute top-3 right-5 md:static"><StatusBadge status={b.status} /></span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}

export default OwnerBookings
