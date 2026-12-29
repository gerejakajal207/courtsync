import { formatTime } from '../utils/bookings.js'

// The look of each kind of slot. The same key is used for players and owners.
const LOOKS = {
  available: 'border-turf-500 bg-white text-turf-700',
  booked: 'border-slate-200 bg-slate-200 text-slate-600',
  blocked: 'hatched border-amber-300 bg-amber-50 text-amber-900',
  past: 'border-line bg-slate-50 text-slate-500',
}

export function SlotLegend({ kinds }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
      {kinds.map((kind) => (
        <li key={kind} className="flex items-center gap-2 capitalize">
          <span className={`size-4 rounded border ${LOOKS[kind]}`} /> {kind}
        </li>
      ))}
    </ul>
  )
}

// One court and its slots. onChoose makes the free ones clickable (players);
// extra adds something under a slot, such as the owner's Unblock button.
export function CourtSlots({ court, info, onChoose, extra }) {
  return (
    <section className="border-t border-line py-5 first:border-t-0 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-bold">{court.courtName}</h3>
        {info && <p className="text-sm text-muted">{info}</p>}
      </div>
      <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(5.6rem,1fr))] gap-2">
        {court.slots.map((slot) => {
          const look = `flex min-h-14 flex-col items-center justify-center rounded-lg border px-1 py-2 text-center text-xs ${LOOKS[slot.status]}`
          const text = (
            <>
              <span className={`text-sm font-bold tabular-nums ${slot.status === 'past' ? 'line-through' : ''}`}>{formatTime(slot.startTime)}</span>
              <span className="capitalize">{slot.status}</span>
            </>
          )
          if (!onChoose) return <div key={slot.startTime} className={look}>{text}{extra?.(slot)}</div>
          return (
            <button key={slot.startTime} type="button" disabled={slot.status !== 'available'} onClick={() => onChoose(court, slot)}
              className={`${look} transition enabled:hover:-translate-y-0.5 enabled:hover:bg-turf-600 enabled:hover:text-white enabled:active:scale-95`}>
              {text}
            </button>
          )
        })}
      </div>
    </section>
  )
}
