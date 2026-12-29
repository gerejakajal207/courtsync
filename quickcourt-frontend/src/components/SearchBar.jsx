import { useState } from 'react'
import { sports } from '../data/venues.js'
import { NO_FILTERS } from '../utils/filters.js'
import { formatMoney } from '../utils/bookings.js'
import Icon from './Icon.jsx'

// Search box, plus the button that opens the filters.
function SearchBar({ filters, onChange, onReset }) {
  const [open, setOpen] = useState(false)
  const update = (name, value) => onChange({ ...filters, [name]: value })
  const active = ['sport', 'maxPrice', 'location'].filter((name) => filters[name] !== NO_FILTERS[name]).length

  return (
    <div className="panel p-3 shadow-lift sm:p-4">
      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted" />
          <input type="search" aria-label="Search venues" placeholder="Search venue" value={filters.search}
            onChange={(e) => update('search', e.target.value)}
            className="input mt-0 min-h-12 pl-11 sm:text-base" />
        </div>
        <button type="button" aria-label="Filters" aria-expanded={open} onClick={() => setOpen(!open)}
          className={`btn min-h-12 ${open || active ? 'border border-court-600 bg-court-50 text-court-700' : 'btn-quiet'}`}>
          <Icon name="sliders" />
          <span className="hidden sm:inline">Filters</span>
          {active > 0 && <span className="grid size-5 place-items-center rounded-full bg-court-600 text-xs text-white">{active}</span>}
        </button>
      </div>

      {open && (
        <div className="rise mt-4 grid items-end gap-4 border-t border-line pt-4 sm:grid-cols-3">
          <label className="label">
            Sports
            <select value={filters.sport} onChange={(e) => update('sport', e.target.value)} className="input">
              <option value="">All sports</option>
              {sports.map((sport) => <option key={sport.name}>{sport.name}</option>)}
            </select>
          </label>
          <label className="label">
            Location
            <input type="text" placeholder="e.g. Andheri" value={filters.location}
              onChange={(e) => update('location', e.target.value)} className="input" />
          </label>
          <label className="label">
            Price: up to {formatMoney(filters.maxPrice)}
            <input type="range" min="200" max="2000" step="100" value={filters.maxPrice}
              onChange={(e) => update('maxPrice', Number(e.target.value))}
              className="mt-2 block w-full accent-court-600" />
            <span className="mt-1 flex justify-between text-xs font-normal text-muted">
              <span>₹200</span>
              <span>₹2,000</span>
            </span>
          </label>
          <button type="button" onClick={onReset} className="link justify-self-start text-sm sm:col-span-3">Clear filters</button>
        </div>
      )}
    </div>
  )
}

export default SearchBar
