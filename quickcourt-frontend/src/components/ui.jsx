import { useEffect, useRef } from 'react'
import Icon from './Icon.jsx'

// Small building blocks used on every page.

export function Brand({ area, light = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <img src="/favicon.svg" alt="" className={`size-9 rounded-lg ${light ? 'ring-1 ring-white/40' : ''}`} />
      <span className="leading-tight">
        <span className={`display block text-lg font-bold ${light ? 'text-white' : 'text-court-800'}`}>CourtSync</span>
        {area && <span className={`block text-xs font-medium ${light ? 'text-court-100' : 'text-muted'}`}>{area}</span>}
      </span>
    </span>
  )
}

export function PageTitle({ title, children, action }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
        {children && <p className="mt-2 max-w-xl text-muted">{children}</p>}
      </div>
      {action}
    </div>
  )
}

const TONES = {
  good: ['border-turf-200 bg-turf-50 text-turf-700', 'check'],
  bad: ['border-red-200 bg-red-50 text-red-800', 'alert'],
  info: ['border-court-200 bg-court-50 text-court-800', 'help'],
}

export function Notice({ tone = 'info', children, className = '' }) {
  const [colors, icon] = TONES[tone]
  return (
    <div role={tone === 'bad' ? 'alert' : 'status'}
      className={`rise flex items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${colors} ${className}`}>
      <Icon name={icon} className="mt-px size-5" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

const STATUS = {
  confirmed: ['border-turf-200 bg-turf-50 text-turf-700', 'check'],
  approved: ['border-turf-200 bg-turf-50 text-turf-700', 'check'],
  pending: ['border-amber-300 bg-amber-50 text-amber-800', 'clock'],
  cancelled: ['border-red-200 bg-red-50 text-red-700', 'close'],
  rejected: ['border-red-200 bg-red-50 text-red-700', 'close'],
}

export function StatusBadge({ status }) {
  const [colors, icon] = STATUS[status.toLowerCase()] || STATUS.pending
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border py-0.5 pr-2.5 pl-1.5 text-xs font-semibold capitalize ${colors}`}>
      <Icon name={icon} className="size-3.5" />
      {status}
    </span>
  )
}

export function EmptyState({ icon, title, children }) {
  return (
    <div className="rise mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-court-50 text-court-600">
        <Icon name={icon} className="size-7" />
      </span>
      <p className="mt-4 text-lg font-semibold">{title}</p>
      <div className="mt-1 text-sm text-muted">{children}</div>
    </div>
  )
}

// A row of buttons where one is chosen. options: [{ id, label, count }]
export function Segmented({ options, value, onChange }) {
  return (
    <div className="inline-flex max-w-full gap-1 overflow-x-auto rounded-xl border border-line bg-white p-1">
      {options.map(({ id, label, count }) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}
          className={`flex min-h-10 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold whitespace-nowrap transition ${
            value === id ? 'bg-court-600 text-white' : 'text-muted hover:bg-court-50 hover:text-ink'
          }`}>
          {label}
          {count != null && (
            <span className={`rounded-full px-1.5 text-xs tabular-nums ${value === id ? 'bg-white/20' : 'bg-slate-100'}`}>{count}</span>
          )}
        </button>
      ))}
    </div>
  )
}

export function Loader({ text = 'Loading...' }) {
  return (
    <p role="status" className="flex items-center justify-center gap-3 py-20 text-muted">
      <span className="size-5 animate-spin rounded-full border-2 border-court-200 border-t-court-600" />
      {text}
    </p>
  )
}

export function VenueSkeletons({ count = 4 }) {
  return (
    <div role="status" aria-label="Loading venues" className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="panel animate-pulse overflow-hidden">
          <div className="aspect-[4/3] bg-slate-200" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-2/3 rounded bg-slate-200" />
            <div className="h-3 w-full rounded bg-slate-100" />
            <div className="h-8 w-1/2 rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  )
}

// A popup over the page. The Escape key does the same as its close button.
export function Modal({ title, onClose, locked = false, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog ref={ref} aria-labelledby="modal-title"
      onCancel={(e) => { e.preventDefault(); if (!locked) onClose() }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-6 text-ink shadow-lift">
      <h2 id="modal-title" className="display text-xl font-bold">{title}</h2>
      {children}
    </dialog>
  )
}
