import { CheckCircle2, ShieldAlert, XCircle } from 'lucide-react'
import Modal from '../ui/Modal.jsx'
import Button from '../ui/Button.jsx'
import { formatMediumDate } from '../../utils/timeUtils.js'

export default function ConcurrencyReport({ report, onClose, onRelease }) {
  const { dateKey, time, attempts } = report
  const winners = attempts.filter((a) => a.booking)
  const passed = winners.length === 1 && attempts.some((a) => a.errorCode === 'SLOT_CONFLICT')

  return (
    <Modal
      title="Concurrent double-booking test"
      description={`Two requests sent at the same moment for ${formatMediumDate(dateKey)} at ${time}.`}
      onClose={onClose}
    >
      <p
        data-testid="race-verdict"
        className={`flex items-start gap-2 rounded-lg border p-3 text-sm font-medium ${passed ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'}`}
      >
        <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
        {passed
          ? 'Passed: one request was booked and the other was rejected with a conflict.'
          : `Failed: ${winners.length} requests were booked.`}
      </p>

      <ol className="mt-4 space-y-3">
        {attempts.map((attempt) => (
          <li key={attempt.label} className="rounded-xl border border-line p-3.5">
            <p className="flex items-center gap-2 text-sm font-semibold">
              {attempt.booking
                ? <CheckCircle2 className="size-4 text-emerald-600" aria-hidden />
                : <XCircle className="size-4 text-rose-600" aria-hidden />}
              {attempt.label}: {attempt.booking ? 'booked' : 'rejected'}
            </p>
            <ul className="mt-2 space-y-1 text-[13px] text-muted">
              {attempt.steps.map((step) => <li key={step}>{step}</li>)}
              {attempt.error && <li className="font-medium text-rose-700">{attempt.errorCode}: {attempt.error}</li>}
            </ul>
          </li>
        ))}
      </ol>

      <div className="mt-5 flex justify-end gap-2">
        {winners.length > 0 && (
          <Button variant="secondary" onClick={() => onRelease(winners)}>Cancel the test booking</Button>
        )}
        <Button onClick={onClose}>Keep it booked</Button>
      </div>
    </Modal>
  )
}
