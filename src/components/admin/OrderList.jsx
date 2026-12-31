import { ArrowDownWideNarrow, ArrowUpNarrowWide, Ban, CheckCheck, Inbox } from 'lucide-react'
import Button from '../ui/Button.jsx'
import StatusPill from '../ui/StatusPill.jsx'
import { formatPhone } from '../../utils/phone.js'
import { formatMediumDate, formatTimeRange, isPast, utcToTashkent } from '../../utils/timeUtils.js'

function Actions({ booking, now, onComplete, onCancel }) {
  if (booking.status !== 'confirmed') return <span className="text-[13px] text-muted">No actions</span>
  const started = isPast(booking.startUtc, now)
  return (
    <div className="flex gap-1.5">
      <Button
        size="sm"
        variant="secondary"
        disabled={!started}
        title={started ? 'Mark as completed' : 'Available once the session starts'}
        onClick={() => onComplete(booking)}
      >
        <CheckCheck className="size-3.5" aria-hidden /> Complete
      </Button>
      <Button size="sm" variant="ghost" onClick={() => onCancel(booking)}>
        <Ban className="size-3.5" aria-hidden /> Cancel
      </Button>
    </div>
  )
}

const when = (booking) => ({
  date: formatMediumDate(utcToTashkent(booking.startUtc).dateKey),
  time: formatTimeRange(booking.startUtc, booking.endUtc),
})

export default function OrderList({ bookings, now, sort, onToggleSort, onComplete, onCancel }) {
  if (bookings.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-line p-10 text-center">
        <Inbox className="size-6 text-muted" aria-hidden />
        <p className="mt-2 text-sm font-medium">No orders match these filters</p>
        <p className="text-sm text-muted">Clear a filter to see more.</p>
      </div>
    )
  }

  const SortIcon = sort === 'desc' ? ArrowDownWideNarrow : ArrowUpNarrowWide
  const sortButton = (
    <button type="button" onClick={onToggleSort} className="inline-flex items-center gap-1.5 font-medium hover:text-ink">
      When (Tashkent) <SortIcon className="size-3.5" aria-hidden />
      <span className="sr-only">{sort === 'desc' ? 'latest first' : 'earliest first'}</span>
    </button>
  )

  return (
    <>
      <div className="hidden overflow-x-auto rounded-2xl border border-line bg-white lg:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-canvas/60 text-[13px] text-muted">
            <tr>
              <th className="px-4 py-3">{sortButton}</th>
              <th className="px-4 py-3 font-medium">Client</th>
              <th className="px-4 py-3 font-medium">Order</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {bookings.map((booking) => (
              <tr key={booking.id} data-booking={booking.id} className="transition-colors hover:bg-canvas/70">
                <td className="px-4 py-3 whitespace-nowrap">
                  <p className="font-semibold tabular-nums">{when(booking).time}</p>
                  <p className="text-[13px] text-muted">{when(booking).date}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="max-w-52 truncate font-medium" title={booking.name}>{booking.name}</p>
                  <p className="text-[13px] whitespace-nowrap text-muted tabular-nums">{formatPhone(booking.phone)}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-[13px] whitespace-nowrap tabular-nums">{booking.id}</p>
                  <p className="max-w-44 truncate text-[13px] text-muted" title={booking.note}>{booking.note}</p>
                </td>
                <td className="px-4 py-3"><StatusPill status={booking.status} /></td>
                <td className="px-4 py-3">
                  <Actions booking={booking} now={now} onComplete={onComplete} onCancel={onCancel} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="lg:hidden">
        <div className="mb-2 text-[13px] text-muted">{sortButton}</div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {bookings.map((booking) => (
            <li key={booking.id} data-booking={booking.id} className="min-w-0 rounded-xl border border-line bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold tabular-nums">{when(booking).time}</p>
                  <p className="text-[13px] text-muted">{when(booking).date}</p>
                </div>
                <StatusPill status={booking.status} />
              </div>
              <p className="mt-2 truncate text-sm font-medium">{booking.name}</p>
              <p className="text-[13px] text-muted tabular-nums">{formatPhone(booking.phone)}</p>
              <p className="text-[13px] text-muted tabular-nums">{booking.id}</p>
              {booking.note && <p className="mt-1 text-[13px] break-words text-muted">{booking.note}</p>}
              <div className="mt-3 border-t border-line pt-3">
                <Actions booking={booking} now={now} onComplete={onComplete} onCancel={onCancel} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
