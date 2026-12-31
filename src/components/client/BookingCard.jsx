import { useState } from 'react'
import Button from '../ui/Button.jsx'
import StatusPill from '../ui/StatusPill.jsx'
import { formatMediumDate, formatTimeRange, utcToTashkent } from '../../utils/timeUtils.js'

export default function BookingCard({ booking, onCancel }) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)

  async function confirmCancel() {
    setBusy(true)
    await onCancel(booking)
    setBusy(false)
    setConfirming(false)
  }

  return (
    <li data-booking={booking.id} className="rounded-xl border border-line bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">
            {formatMediumDate(utcToTashkent(booking.startUtc).dateKey)}
          </p>
          <p className="text-lg font-semibold tracking-tight tabular-nums">
            {formatTimeRange(booking.startUtc, booking.endUtc)}
          </p>
        </div>
        <StatusPill status={booking.status} />
      </div>
      {booking.note && <p className="mt-1 text-sm break-words text-muted">{booking.note}</p>}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <p className="text-[13px] text-muted tabular-nums">{booking.id}</p>
        {onCancel && !confirming && (
          <Button size="sm" variant="secondary" onClick={() => setConfirming(true)}>Cancel booking</Button>
        )}
        {confirming && (
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>Keep it</Button>
            <Button size="sm" variant="danger" onClick={confirmCancel} disabled={busy}>Yes, cancel</Button>
          </div>
        )}
      </div>
    </li>
  )
}
