import Icon from '../components/Icon.jsx'
import { PageTitle } from '../components/ui.jsx'

const QUESTIONS = [
  ['How do I cancel a booking?', 'Open My Bookings and press "Cancel booking" on an upcoming slot.'],
  ['How much do I get back if I cancel?', 'Cancelling before the start time refunds 50% of the price. The other 50% is a cancellation charge.'],
  ['Can I cancel a past booking?', 'No. Past bookings cannot be cancelled.'],
  ['How do I save a venue?', 'Press the heart on the venue card.'],
]

function Help() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <PageTitle title="Contact Us / Help" />
      <div className="mt-6 grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="panel divide-y divide-line">
          {QUESTIONS.map(([question, answer]) => (
            <details key={question} className="group px-5">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 font-semibold hover:text-court-600 [&::-webkit-details-marker]:hidden">
                {question}
                <Icon name="chevron" className="size-5 text-court-600 transition group-open:rotate-180" />
              </summary>
              <p className="rise pb-5 text-muted">{answer}</p>
            </details>
          ))}
        </div>
        <div className="rounded-2xl bg-court-600 p-6 text-white">
          <Icon name="mail" className="size-8" />
          <p className="mt-3 text-lg font-bold">Still stuck?</p>
          {/* Replace with your real contact details. */}
          <p className="mt-1 text-sm text-court-100">Email: support@example.com</p>
        </div>
      </div>
    </main>
  )
}

export default Help
