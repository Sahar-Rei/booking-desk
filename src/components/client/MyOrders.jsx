import { useState } from 'react'
import { CalendarX2, Search } from 'lucide-react'
import Button from '../ui/Button.jsx'
import PhoneInput from '../ui/PhoneInput.jsx'
import BookingCard from './BookingCard.jsx'
import { bookingStore } from '../../services/index.js'
import { useToast } from '../../context/ToastContext.jsx'
import { formatPhone, normalizePhone, toLocalDigits } from '../../utils/phone.js'
import { isPast } from '../../utils/timeUtils.js'

function List({ title, empty, bookings, onCancel, now }) {
  return (
    <section>
      <h3 className="mb-2.5 text-sm font-semibold">
        {title} <span className="font-normal text-muted tabular-nums">{bookings.length}</span>
      </h3>
      {bookings.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line p-4 text-sm text-muted">{empty}</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={onCancel && !isPast(booking.startUtc, now) ? onCancel : undefined}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

export default function MyOrders({ bookings, phone, onPhoneChange, now }) {
  const notify = useToast()
  // `phone` is the number whose results are shown; `digits` is what is being typed.
  const [digits, setDigits] = useState(() => toLocalDigits(phone))
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const normalized = normalizePhone(`+998${digits}`)
    if (!normalized) {
      setError('Enter all 9 digits after +998.')
      notify('error', 'Check the phone number', 'Enter all 9 digits after +998.')
      return
    }
    setError('')
    onPhoneChange(normalized)
  }

  async function cancel(booking) {
    try {
      await bookingStore.cancelAsClient(booking.id, phone)
      notify('success', 'Booking cancelled', 'The time is open for booking again.')
    } catch (err) {
      notify('error', 'Could not cancel', err.message)
    }
  }

  const mine = bookings.filter((b) => b.phone === phone)
  const isUpcoming = (b) => b.status === 'confirmed' && Date.parse(b.endUtc) > now.getTime()
  const upcoming = mine.filter(isUpcoming).sort((a, b) => a.startUtc.localeCompare(b.startUtc))
  const past = mine.filter((b) => !isUpcoming(b)).sort((a, b) => b.startUtc.localeCompare(a.startUtc))

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} noValidate className="rounded-2xl border border-line bg-white p-4 sm:p-6">
        <h2 className="text-lg font-semibold tracking-tight">Find your bookings</h2>
        <p className="mb-4 text-sm text-muted">Enter the phone number you booked with.</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="sm:w-72">
            <PhoneInput value={digits} onChange={(v) => { setDigits(v); setError('') }} error={error} />
          </div>
          <Button type="submit" className="h-11 sm:mt-[1.625rem]">
            <Search className="size-4" aria-hidden /> Show bookings
          </Button>
        </div>
      </form>

      {phone && mine.length === 0 && (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-line p-8 text-center">
          <CalendarX2 className="size-6 text-muted" aria-hidden />
          <p className="mt-2 text-sm font-medium">No bookings for {formatPhone(phone)}</p>
          <p className="text-sm text-muted">Check the number, or book a time.</p>
        </div>
      )}

      {phone && mine.length > 0 && (
        <>
          <p className="text-sm text-muted">
            Showing bookings for <span className="font-medium text-ink tabular-nums">{formatPhone(phone)}</span>
          </p>
          <List title="Upcoming" empty="No upcoming bookings." bookings={upcoming} onCancel={cancel} now={now} />
          <List title="Past and cancelled" empty="Nothing here yet." bookings={past} now={now} />
        </>
      )}
    </div>
  )
}
