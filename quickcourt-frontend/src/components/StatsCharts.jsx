import { useEffect, useState } from 'react'
import { formatMoney } from '../utils/bookings.js'
import { Loader, Notice } from './ui.jsx'

const sizeOf = (rows, r) => `${(Number(r.value) / Math.max(...rows.map((x) => Number(x.value)), 1)) * 100}%`

function Chart({ title, rows, children }) {
  return (
    <section className="panel p-5 sm:p-6">
      <h2 className="text-lg font-bold">{title}</h2>
      {rows.length === 0 ? <p className="mt-4 text-sm text-muted">No bookings yet.</p> : children}
    </section>
  )
}

// Upright bars, for days and hours.
function ColumnChart({ title, rows }) {
  return (
    <Chart title={title} rows={rows}>
      <div className="mt-5 overflow-x-auto">
        <ul className="flex min-w-full" style={{ width: `${rows.length * 2.9}rem` }}>
          {rows.map((r) => (
            <li key={r.label} title={`${r.label}: ${r.value}`} className="group flex min-w-0 flex-1 flex-col text-center">
              <span className="flex h-44 flex-col justify-end border-b border-slate-300 px-1.5">
                <span className="order-first mt-auto mb-1 text-sm font-semibold tabular-nums">{r.value}</span>
                <span className="grow-y mx-auto w-full max-w-9 shrink-0 rounded-t bg-court-500 transition-colors group-hover:bg-court-700"
                  style={{ height: `calc(${sizeOf(rows, r)} * 0.85)` }} />
              </span>
              <span className="mt-2 text-xs whitespace-nowrap text-muted">{r.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </Chart>
  )
}

// Bars lying down, for names.
function BarChart({ title, rows, format }) {
  return (
    <Chart title={title} rows={rows}>
      <ul className="mt-5 space-y-4">
        {rows.map((r) => (
          <li key={r.label} title={`${r.label}: ${format(r.value)}`} className="group text-sm">
            <span className="flex justify-between gap-3">
              <span className="truncate font-medium">{r.label}</span>
              <span className="font-semibold tabular-nums">{format(r.value)}</span>
            </span>
            <span className="mt-1.5 block h-3 rounded-r bg-slate-100">
              <span className="grow-x block h-3 rounded-r bg-court-500 transition-colors group-hover:bg-court-700"
                style={{ width: sizeOf(rows, r) }} />
            </span>
          </li>
        ))}
      </ul>
    </Chart>
  )
}

function StatsCharts({ load }) {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    load().then(setStats).catch((err) => setError(err.message))
  }, [load])

  if (error) return <Notice tone="bad" className="mt-6">{error}</Notice>
  if (!stats) return <Loader />

  const { summary } = stats
  const numbers = [
    ['Confirmed bookings', summary.bookings],
    ['Upcoming', summary.upcoming],
    ['Cancelled', summary.cancelled],
  ]

  return (
    <div className="rise mt-6 space-y-5">
      <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-line bg-line shadow-soft md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div className="col-span-3 bg-court-600 p-5 text-white md:col-span-1">
          <dt className="text-sm text-court-100">Revenue</dt>
          <dd className="display mt-1 text-4xl font-bold">{formatMoney(summary.revenue)}</dd>
        </div>
        {numbers.map(([label, value]) => (
          <div key={label} className="flex flex-col justify-between bg-white p-4 sm:p-5">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="display mt-1 text-3xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-5 md:grid-cols-2">
        <ColumnChart title="Bookings made in the last 7 days" rows={stats.trend} />
        <BarChart title="Top venues by revenue" rows={stats.revenueByVenue} format={formatMoney} />
      </div>
      <ColumnChart title="Peak hours" rows={stats.peakHours} />
    </div>
  )
}

export default StatsCharts
