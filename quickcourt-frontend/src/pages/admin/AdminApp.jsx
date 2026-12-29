import { useEffect, useState } from 'react'
import CourtLine from '../../components/CourtLine.jsx'
import Icon from '../../components/Icon.jsx'
import { StaffShell } from '../../components/Navigation.jsx'
import StatsCharts from '../../components/StatsCharts.jsx'
import { button, card, input, label, plainButton } from '../../components/owner/styles.js'
import { EmptyState, Loader, Modal, Notice, PageTitle, Segmented, StatusBadge } from '../../components/ui.jsx'
import Profile from '../Profile.jsx'
import { approveVenue, getAdminStats, getAdminVenues, rejectVenue } from '../../utils/api.js'

const LINKS = [
  { id: 'admin/approvals', label: 'Approvals', icon: 'shield' },
  { id: 'admin/analytics', label: 'Analytics', icon: 'chart' },
  { id: 'admin/profile', label: 'Profile', icon: 'user' },
]
const TABS = [
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
]

function AdminApp({ page, onLogout }) {
  const [status, setStatus] = useState('pending')
  const [venues, setVenues] = useState(null) // null = still loading
  const [refresh, setRefresh] = useState(0) // add 1 to load the list again
  const [rejecting, setRejecting] = useState(null) // venue waiting for a reason
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let old = false // ignore a slow answer for a tab we already left
    getAdminVenues(status)
      .then((data) => { if (!old) setVenues(data) })
      .catch((err) => { if (!old) setError(err.message) })
    return () => { old = true }
  }, [status, refresh])

  function changeTab(name) {
    if (name === status) return
    setStatus(name)
    setVenues(null)
    setMessage('')
    setError('')
  }

  async function approve(venue) {
    setBusy(true)
    setMessage('')
    setError('')
    try {
      await approveVenue(venue.venueId)
      setMessage(`${venue.venueName} is approved and now visible to players.`)
    } catch (err) {
      setError(err.message)
    }
    setRefresh((n) => n + 1)
    setBusy(false)
  }

  async function reject(e) {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    setError('')
    try {
      await rejectVenue(rejecting.venueId, reason)
      setMessage(`${rejecting.venueName} is rejected. The owner can see your reason.`)
    } catch (err) {
      setError(err.message)
    }
    setRejecting(null)
    setReason('')
    setRefresh((n) => n + 1)
    setBusy(false)
  }

  function closeReject() {
    setRejecting(null)
    setReason('')
  }

  return (
    <StaffShell area="Admin" links={LINKS} page={page} onLogout={onLogout}>
      {page === 'admin/profile' && <Profile />}
      {page === 'admin/analytics' && (
        <>
          <PageTitle title="Platform analytics" />
          <StatsCharts load={getAdminStats} />
        </>
      )}

      {page === 'admin/approvals' && (
        <>
          <PageTitle title="Venue approvals" action={<Segmented options={TABS} value={status} onChange={changeTab} />} />

          {message && <Notice tone="good" className="mt-6">{message}</Notice>}
          {error && <Notice tone="bad" className="mt-6">{error}</Notice>}
          {!venues && !error && <Loader />}
          {venues?.length === 0 && <EmptyState icon="shield" title={`No ${status} venues`} />}

          <ul className="mt-6 space-y-5">
            {venues?.map((venue, i) => (
              <li key={venue.venueId} style={{ '--i': Math.min(i, 8) }} className={`${card} rise sm:p-6`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 basis-64">
                    <h2 className="text-xl font-bold">{venue.venueName}</h2>
                    <p className="mt-1 flex items-start gap-1.5 text-sm text-muted">
                      <Icon name="pin" className="mt-0.5 size-4" /> {venue.address}, {venue.area}, {venue.city}
                    </p>
                    <p className="mt-1 flex items-start gap-1.5 text-sm text-muted">
                      <Icon name="user" className="mt-0.5 size-4" />
                      <span>Owner: {venue.ownerName}{venue.businessName && `, ${venue.businessName}`}. Submitted {venue.submittedOn}</span>
                    </p>
                  </div>
                  <StatusBadge status={status} />
                </div>
                {venue.rejectionReason && <Notice tone="bad" className="mt-4">Reason: {venue.rejectionReason}</Notice>}
                {venue.description && <p className="mt-4 text-sm">{venue.description}</p>}

                {venue.photoUrls.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {venue.photoUrls.map((url) => (
                      <img key={url} src={url} alt={venue.venueName} className="h-28 w-40 rounded-xl bg-court-100 object-cover" />
                    ))}
                  </div>
                )}

                <div className="mt-5 grid gap-5 border-t border-line pt-4 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                  <div>
                    <h3 className="font-bold">Courts</h3>
                    {venue.courts.length === 0 && <p className="mt-1 text-sm text-amber-800">No courts added yet.</p>}
                    <ul className="divide-y divide-line">
                      {venue.courts.map((c) => <li key={c.courtId} className="py-2.5"><CourtLine court={c} /></li>)}
                    </ul>
                  </div>
                  {venue.amenities.length > 0 && (
                    <div>
                      <h3 className="font-bold">Amenities</h3>
                      <ul className="mt-2 space-y-1.5 text-sm">
                        {venue.amenities.map((a) => (
                          <li key={a} className="flex items-center gap-2"><Icon name="check" className="size-4 text-turf-600" /> {a}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {status === 'pending' && (
                  <div className="mt-5 flex justify-end gap-2 border-t border-line pt-4">
                    <button type="button" disabled={busy} onClick={() => setRejecting(venue)} className="btn btn-danger-quiet">
                      <Icon name="close" /> Reject
                    </button>
                    <button type="button" disabled={busy} onClick={() => approve(venue)} className={button}>
                      <Icon name="check" /> Approve
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {rejecting && (
        <Modal title={`Reject ${rejecting.venueName}?`} onClose={closeReject} locked={busy}>
          <form onSubmit={reject}>
            <label className={`${label} mt-4`}>
              Reason
              <input value={reason} onChange={(e) => setReason(e.target.value)} required autoFocus
                placeholder="e.g. Photos are missing" className={input} />
            </label>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={closeReject} className={plainButton}>Go back</button>
              <button type="submit" disabled={busy} className="btn btn-danger">Reject venue</button>
            </div>
          </form>
        </Modal>
      )}
    </StaffShell>
  )
}

export default AdminApp
