import { useEffect, useState } from 'react'
import BookingCard from '../components/BookingCard.jsx'
import RefundSummary from '../components/RefundSummary.jsx'
import { EmptyState, Loader, Modal, Notice, PageTitle, Segmented } from '../components/ui.jsx'
import { cancelBooking, getMyBookings } from '../utils/api.js'
import { formatDate, formatMoney, formatTime, getStartDate, isPast } from '../utils/bookings.js'

const FILTERS = ['All', 'Confirmed', 'Cancelled']

function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [view, setView] = useState('loading') // loading, ready or error
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState(null) // booking waiting for "Yes, cancel"
  const [message, setMessage] = useState('')
  const [now, setNow] = useState(() => new Date())

  async function loadBookings() {
    try {
      setBookings(await getMyBookings())
      setView('ready')
    } catch (err) {
      setMessage(err.message) // if the login ended, App shows the login page
      setView('error')
    }
  }

  // Get the bookings from the backend when the page opens.
  useEffect(() => {
    loadBookings()
  }, [])

  // Refresh the current time every 30 seconds, so a slot becomes "past" on time.
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(timer)
  }, [])

  async function confirmCancel() {
    const booking = selected
    setSelected(null)
    try {
      const { refundAmount } = await cancelBooking(booking.id)
      setMessage(`Booking ${booking.id} has been cancelled. ${formatMoney(refundAmount)} refunded.`)
    } catch (err) {
      setMessage(err.message)
    }
    await loadBookings()
  }

  if (view === 'loading') return <Loader />
  if (view === 'error') {
    return <main className="mx-auto max-w-4xl px-4 py-10"><Notice tone="bad">{message}</Notice></main>
  }

  const visible = bookings.filter((b) => filter === 'All' || b.status === filter)
  const upcoming = visible
    .filter((b) => !isPast(b, now))
    .sort((a, b) => getStartDate(a) - getStartDate(b)) // soonest first
  const past = visible
    .filter((b) => isPast(b, now))
    .sort((a, b) => getStartDate(b) - getStartDate(a)) // newest first

  const sections = [
    { title: 'Upcoming bookings', list: upcoming },
    { title: 'Past bookings', list: past },
  ]

  const tabs = FILTERS.map((name) => ({
    id: name,
    label: name,
    count: bookings.filter((b) => name === 'All' || b.status === name).length,
  }))

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <PageTitle title="My Bookings" action={<Segmented options={tabs} value={filter} onChange={setFilter} />} />

      {message && <Notice className="mt-6">{message}</Notice>}
      {visible.length === 0 && <EmptyState icon="ticket" title="No bookings to show" />}

      {sections.map(
        (section) =>
          section.list.length > 0 && (
            <section key={section.title} className="mt-10">
              <h2 className="mb-4 text-xl font-bold">{section.title}</h2>
              <ul className="space-y-4">
                {section.list.map((booking, i) => (
                  <BookingCard key={booking.id} booking={booking} index={i} now={now} onCancel={setSelected} />
                ))}
              </ul>
            </section>
          ),
      )}

      {selected && (
        <Modal title="Cancel this booking?" onClose={() => setSelected(null)}>
          <p className="mt-2 text-muted">
            {selected.venue}, {selected.court}
            <br />
            {formatDate(selected)} at {formatTime(selected.startTime)}
          </p>
          <div className="mt-4"><RefundSummary amount={selected.amount} refund={selected.cancelRefund} /></div>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => setSelected(null)} className="btn btn-quiet">Keep booking</button>
            <button type="button" onClick={confirmCancel} className="btn btn-danger">Yes, cancel</button>
          </div>
        </Modal>
      )}
    </main>
  )
}

export default MyBookings
