import { useEffect, useState } from 'react'
import CourtArt from '../components/CourtArt.jsx'
import Icon from '../components/Icon.jsx'
import SearchBar from '../components/SearchBar.jsx'
import VenueCard from '../components/VenueCard.jsx'
import { EmptyState, Notice, VenueSkeletons } from '../components/ui.jsx'
import { sports } from '../data/venues.js'
import { getNearestArea, getSports, getVenues } from '../utils/api.js'
import { NO_FILTERS } from '../utils/filters.js'
import { distanceKm } from '../utils/rules.js'

const grid = 'mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4'
const NEARBY_KM = 25

function Home({ filters, setFilters, savedIds, onToggleSave }) {
  const [sportList, setSportList] = useState(null) // from the backend, has the IDs
  const [allVenues, setAllVenues] = useState([]) // used for the popular section
  const [results, setResults] = useState(null) // null = still loading
  const [error, setError] = useState('')
  const [place, setPlace] = useState(null) // the player's { lat, lng }
  const [placeNote, setPlaceNote] = useState(() =>
    navigator.geolocation ? 'Finding venues near you' : 'Your browser does not support location.',
  )

  // Detect the location as soon as the page opens.
  useEffect(() => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        setPlace({ lat: coords.latitude, lng: coords.longitude })
        try {
          const area = await getNearestArea(coords.latitude, coords.longitude)
          setPlaceNote(`Nearest venues first. Closest area: ${area.areaName}, ${area.cityName}`)
        } catch {
          setPlaceNote('Nearest venues first.')
        }
      },
      () => setPlaceNote('Allow location in your browser to see the nearest venues first.'),
      { timeout: 10000, maximumAge: 600000 },
    )
  }, [])

  // Once, when the page opens: sports and all venues.
  useEffect(() => {
    Promise.all([getSports(), getVenues()])
      .then(([sportData, all]) => {
        setSportList(sportData)
        setAllVenues(all)
      })
      .catch((err) => setError(err.message))
  }, [])

  // Search again when a filter changes, after a short pause in typing.
  useEffect(() => {
    if (!sportList) return
    let old = false // ignore a slow answer for filters that have since changed
    const timer = setTimeout(async () => {
      try {
        const data = await getVenues({
          search: filters.search.trim(),
          sportId: sportList.find((s) => s.sportName === filters.sport)?.sportId,
          maxPrice: filters.maxPrice < NO_FILTERS.maxPrice ? filters.maxPrice : null,
        })
        if (!old) {
          setResults(data)
          setError('')
        }
      } catch (err) {
        if (!old) setError(err.message)
      }
    }, 300)
    return () => {
      old = true
      clearTimeout(timer)
    }
  }, [filters, sportList])

  // Adds the distance to a venue, once we know where the player is.
  function withDistance(v) {
    if (!place || v.latitude == null || v.longitude == null) return { ...v, km: Infinity }
    const km = distanceKm(place.lat, place.lng, v.latitude, v.longitude)
    return { ...v, km, location: `${v.location} · ${km < 1 ? 'under 1' : Math.round(km)} km` }
  }

  const nearestFirst = (a, b) => (a.km === b.km ? 0 : a.km - b.km)

  const location = filters.location.trim().toLowerCase()
  const visible = (results || [])
    .filter((v) => v.location.toLowerCase().includes(location))
    .map(withDistance)
    .sort(nearestFirst)

  // Most booked venues nearby. If there are none, or no location, use all venues.
  const everyVenue = allVenues.map(withDistance)
  const nearby = everyVenue.filter((v) => v.km <= NEARBY_KM)
  const popular = (nearby.length > 0 ? nearby : everyVenue)
    .sort((a, b) => b.bookingCount - a.bookingCount || nearestFirst(a, b))
    .slice(0, 4)

  // Popular venues are shown only while nothing is being searched or filtered.
  const filtering = JSON.stringify(filters) !== JSON.stringify(NO_FILTERS)

  const card = (venue, index) => (
    <VenueCard key={venue.id} venue={venue} index={index} saved={savedIds.includes(venue.id)} onToggleSave={onToggleSave} />
  )

  return (
    <main>
      <section className="relative overflow-hidden bg-[#2660a6] text-white">
        <CourtArt viewBox="20 -120 300 240"
          className="absolute inset-y-0 right-0 h-full w-full opacity-40 [mask-image:linear-gradient(to_right,transparent,#000_70%)] md:w-3/5 md:opacity-100 md:[mask-image:linear-gradient(to_right,transparent,#000_35%)]" />
        <div className="relative mx-auto max-w-6xl px-4 pt-12 pb-24 sm:pt-20 sm:pb-32">
          <h1 className="max-w-lg text-4xl leading-[1.05] font-bold sm:text-5xl">Find a court and book your hour</h1>
          <p role="status" className="mt-4 flex max-w-md items-start gap-2 font-medium">
            <Icon name="pin" className="mt-0.5" /> {placeNote}
          </p>
        </div>
      </section>

      <div className="relative mx-auto -mt-14 max-w-6xl px-4 pb-14">
        <SearchBar filters={filters} onChange={setFilters} onReset={() => setFilters(NO_FILTERS)} />

        <h2 className="mt-10 text-xl font-bold">Popular sports</h2>
        <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3 lg:grid-cols-8">
          {sports.map((sport) => {
            const active = filters.sport === sport.name
            return (
              <button key={sport.name} type="button" aria-pressed={active}
                onClick={() => setFilters({ ...filters, sport: active ? '' : sport.name })}
                className={`flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl border px-1 text-xs font-semibold transition duration-200 sm:text-sm ${
                  active
                    ? 'border-court-600 bg-court-600 text-white'
                    : 'border-line bg-white hover:-translate-y-1 hover:border-court-300 hover:shadow-soft'
                }`}>
                <Icon name={sport.icon} className={`size-8 ${active ? '' : 'text-court-600'}`} />
                {sport.name}
              </button>
            )
          })}
        </div>

        {error && <Notice tone="bad" className="mt-10">{error}</Notice>}
        {!error && !results && <VenueSkeletons />}

        {!error && results && (
          <>
            {!filtering && popular.length > 0 && (
              <>
                <h2 className="mt-12 text-2xl font-bold">
                  {nearby.length > 0 ? 'Popular venues near you' : 'Popular venues'}
                </h2>
                <ul className={grid}>{popular.map(card)}</ul>
              </>
            )}

            <h2 className="mt-12 text-2xl font-bold">
              {filtering ? 'Search results' : 'All venues'}{' '}
              <span className="font-medium text-muted">({visible.length})</span>
            </h2>
            {visible.length > 0 ? (
              <ul className={grid}>{visible.map(card)}</ul>
            ) : (
              <EmptyState icon="search" title="No venues found">
                <p>Try a different search or filter.</p>
                <button type="button" onClick={() => setFilters(NO_FILTERS)} className="btn btn-primary mt-5">Clear filters</button>
              </EmptyState>
            )}
          </>
        )}
      </div>
    </main>
  )
}

export default Home
