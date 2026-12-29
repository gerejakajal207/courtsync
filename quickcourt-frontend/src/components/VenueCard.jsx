import { photosOf } from '../data/venues.js'
import { formatMoney } from '../utils/bookings.js'
import Icon from './Icon.jsx'

function VenueCard({ venue, saved, onToggleSave, index = 0 }) {
  return (
    <li style={{ '--i': Math.min(index, 8) }}
      className="rise panel group flex flex-col overflow-hidden transition-shadow duration-300 hover:shadow-lift">
      <div className="relative overflow-hidden">
        <a href={`#venue/${venue.id}`} tabIndex="-1" aria-hidden="true">
          <img src={photosOf(venue)[0]} alt="" loading="lazy" decoding="async"
            className="aspect-[4/3] w-full bg-court-100 object-cover transition duration-500 group-hover:scale-105" />
        </a>
        <button type="button" aria-pressed={saved}
          aria-label={saved ? `Remove ${venue.name} from saved` : `Save ${venue.name}`}
          onClick={() => onToggleSave(venue.id)}
          className={`absolute top-3 right-3 grid size-11 place-items-center rounded-full bg-white shadow-soft transition hover:scale-110 active:scale-90 ${
            saved ? 'text-red-600' : 'text-ink'
          }`}>
          <Icon name="heart" filled={saved} />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-base leading-snug font-bold">
          <a href={`#venue/${venue.id}`} className="hover:text-court-600">{venue.name}</a>
        </h3>
        <p className="mt-1.5 flex items-start gap-1.5 text-sm text-muted">
          <Icon name="pin" className="mt-0.5 size-4" /> {venue.location}
        </p>
        <p className="mt-1 text-sm text-muted">{venue.sport}</p>
        <div className="mt-auto flex items-center justify-between pt-4">
          <p className="text-sm text-muted">
            <span className="display text-xl font-bold text-ink">{formatMoney(venue.price)}</span> /hour
          </p>
          <a href={`#venue/${venue.id}`} aria-label={`Details of ${venue.name}`}
            className="grid size-11 place-items-center rounded-full bg-court-50 text-court-600 transition group-hover:bg-court-600 group-hover:text-white">
            <Icon name="arrow" />
          </a>
        </div>
      </div>
    </li>
  )
}

export default VenueCard
