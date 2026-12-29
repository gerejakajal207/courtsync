import { formatMoney } from '../utils/bookings.js'

// What a cancellation costs: the price paid, the charge kept and the refund.
// "refund" comes from the backend, which owns the 50% rule.
function RefundSummary({ amount, refund, done = false }) {
  const charge = Number(amount) - Number(refund)
  return (
    <dl className="rounded-xl bg-court-50 p-4 text-sm">
      <div className="flex justify-between gap-4">
        <dt className="text-muted">Amount paid</dt>
        <dd className="font-semibold tabular-nums">{formatMoney(amount)}</dd>
      </div>
      <div className="mt-2 flex justify-between gap-4">
        <dt className="text-muted">Cancellation charge ({Math.round((charge / Number(amount)) * 100) || 0}%)</dt>
        <dd className="font-semibold tabular-nums">- {formatMoney(charge)}</dd>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-4 border-t border-court-200 pt-3">
        <dt className="font-semibold">{done ? 'Refunded' : 'You get back'}</dt>
        <dd className="display text-xl font-bold text-turf-700 tabular-nums">{formatMoney(refund)}</dd>
      </div>
      <p className="mt-2 text-xs text-muted">This is a demo refund, so no money is moved.</p>
    </dl>
  )
}

export default RefundSummary
