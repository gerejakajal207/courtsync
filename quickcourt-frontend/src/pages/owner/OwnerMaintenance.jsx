import { useEffect, useState } from 'react'
import { CourtSlots, SlotLegend } from '../../components/SlotGrid.jsx'
import { button, card, input, label } from '../../components/owner/styles.js'
import { EmptyState, Notice, PageTitle } from '../../components/ui.jsx'
import { blockSlot, getOwnerSlots, getOwnerVenues, unblockSlot } from '../../utils/api.js'
import { dateFromToday, HOURS } from '../../utils/rules.js'

function OwnerMaintenance() {
  const [venues, setVenues] = useState([])
  const [venueId, setVenueId] = useState('')
  const [date, setDate] = useState(dateFromToday(1))
  const [grid, setGrid] = useState([])
  const [refresh, setRefresh] = useState(0) // add 1 to load the grid again
  const [form, setForm] = useState({ courtId: '', startTime: '10:00', endTime: '11:00', reason: '' })
  const [error, setError] = useState('')

  useEffect(() => {
    getOwnerVenues().then(setVenues).catch((err) => setError(err.message))
  }, [])

  useEffect(() => {
    if (!venueId || !date) return
    let old = false // ignore a slow answer for a venue or date we already left
    getOwnerSlots(venueId, date)
      .then((data) => { if (!old) setGrid(data) })
      .catch((err) => { if (!old) setError(err.message) })
    return () => { old = true }
  }, [venueId, date, refresh])

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  function changeVenue(e) {
    setVenueId(e.target.value)
    setGrid([])
    setForm({ ...form, courtId: '' })
    setError('')
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    try {
      const { courtId, ...times } = form
      await blockSlot(courtId, { date, ...times })
      setForm({ ...form, reason: '' })
      setRefresh(refresh + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  async function unblock(blockId) {
    setError('')
    try {
      await unblockSlot(blockId)
      setRefresh(refresh + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <PageTitle title="Slots &amp; Maintenance" />

      <form onSubmit={submit} className={`${card} mt-6 grid gap-4 sm:grid-cols-2`}>
        <label className={label}>Venue
          <select value={venueId} onChange={changeVenue} className={input} required>
            <option value="">Select a venue</option>
            {venues.map((v) => <option key={v.venueId} value={v.venueId}>{v.venueName}</option>)}
          </select>
        </label>
        <label className={label}>Date
          <input type="date" min={dateFromToday(0)} value={date} onChange={(e) => setDate(e.target.value)} className={input} required />
        </label>
        <label className={label}>Court
          <select name="courtId" value={form.courtId} onChange={change} className={input} required>
            <option value="">Select a court</option>
            {grid.map((c) => <option key={c.courtId} value={c.courtId}>{c.courtName}</option>)}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className={label}>From
            <select name="startTime" value={form.startTime} onChange={change} className={input}>
              {HOURS.map((h) => <option key={h}>{h}</option>)}
            </select>
          </label>
          <label className={label}>To
            <select name="endTime" value={form.endTime} onChange={change} className={input}>
              {HOURS.map((h) => <option key={h}>{h}</option>)}
            </select>
          </label>
        </div>
        <label className={`${label} sm:col-span-2`}>Reason
          <input name="reason" value={form.reason} onChange={change} placeholder="e.g. Floor repair" className={input} />
        </label>
        {error && <Notice tone="bad" className="sm:col-span-2">{error}</Notice>}
        <div><button type="submit" className={button}>Block slot</button></div>
      </form>

      {!venueId && <EmptyState icon="calendar" title="Select a venue to see its slots" />}

      {venueId && grid.length > 0 && (
        <section className={`${card} rise mt-5`}>
          <div className="mb-5 border-b border-line pb-4"><SlotLegend kinds={['available', 'booked', 'blocked']} /></div>
          <div>
          {grid.map((court) => (
            <CourtSlots key={court.courtId} court={court} extra={(slot) => slot.blockId && (
              <button type="button" onClick={() => unblock(slot.blockId)} className="mt-1 min-h-8 px-2 font-semibold underline">
                Unblock
              </button>
            )} />
          ))}
          </div>
        </section>
      )}
    </>
  )
}

export default OwnerMaintenance
