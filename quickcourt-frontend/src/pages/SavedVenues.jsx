import { useEffect, useState } from 'react'
import { EmptyState, Notice, PageTitle, VenueSkeletons } from '../components/ui.jsx'
import VenueCard from '../components/VenueCard.jsx'
import { getVenues } from '../utils/api.js'

function SavedVenues({ savedIds, onToggleSave }) {
  const [venues, setVenues] = useState(null) // null = still loading
  const [error, setError] = useState('')

  useEffect(() => {
    getVenues().then(setVenues).catch((err) => setError(err.message))
  }, [])

  const saved = (venues || []).filter((v) => savedIds.includes(v.id))

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <PageTitle title="Saved Venues" />
      {error && <Notice tone="bad" className="mt-6">{error}</Notice>}
      {!venues && !error && <VenueSkeletons />}
      {venues && saved.length === 0 && (
        <EmptyState icon="heart" title="No saved venues yet">
          <a href="#home" className="btn btn-primary mt-4">Find a venue</a>
        </EmptyState>
      )}
      <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {saved.map((venue, i) => (
          <VenueCard key={venue.id} venue={venue} index={i} saved onToggleSave={onToggleSave} />
        ))}
      </ul>
    </main>
  )
}

export default SavedVenues
