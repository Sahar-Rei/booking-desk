import { useState } from 'react'
import { CalendarDays, Check, CheckCircle2, Clock, Copy, Loader2 } from 'lucide-react'
import Modal from '../ui/Modal.jsx'
import Button from '../ui/Button.jsx'
import PhoneInput from '../ui/PhoneInput.jsx'
import { bookingStore } from '../../services/index.js'
import { NAME_MAX, NOTE_MAX } from '../../services/bookingStore.js'
import { useToast } from '../../context/ToastContext.jsx'
import { formatLongDate, formatTimeRange } from '../../utils/timeUtils.js'
import { toLocalDigits } from '../../utils/phone.js'

const fieldClass =
  'w-full rounded-lg border bg-white px-3 text-base outline-none transition-colors focus:border-accent focus:ring-3 focus:ring-accent/15 sm:text-sm'

function When({ slot }) {
  return (
    <dl className="mb-5 space-y-1.5 rounded-xl bg-canvas p-3.5 text-sm">
      <div className="flex items-center gap-2">
        <CalendarDays className="size-4 text-muted" aria-hidden />
        <dt className="sr-only">Date</dt>
        <dd className="font-medium">{formatLongDate(slot.dateKey)}</dd>
      </div>
      <div className="flex items-center gap-2">
        <Clock className="size-4 text-muted" aria-hidden />
        <dt className="sr-only">Time</dt>
        <dd className="font-medium tabular-nums">{formatTimeRange(slot.startUtc, slot.endUtc)}</dd>
        <dd className="text-muted">Tashkent time (UTC+5)</dd>
      </div>
    </dl>
  )
}

export default function BookingModal({ slot, unavailable, prefill, onClose, onBooked, onViewBookings }) {
  const notify = useToast()
  const [phone, setPhone] = useState(() => toLocalDigits(prefill?.phone))
  const [name, setName] = useState(prefill?.name ?? '')
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [booking, setBooking] = useState(null)
  const [copied, setCopied] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return
    setErrors({})
    setSubmitting(true)
    try {
      const created = await bookingStore.createBooking({
        dateKey: slot.dateKey,
        time: slot.time,
        phone: `+998${phone}`,
        name,
        note,
      })
      setBooking(created)
      onBooked(created)
      notify('success', 'Booking confirmed', `Order ${created.id}`)
    } catch (error) {
      if (error.field) setErrors({ [error.field]: error.message })
      else setErrors({ form: error.message })
      const conflict = error.code === 'SLOT_CONFLICT'
      notify(conflict ? 'conflict' : 'error', conflict ? 'Time no longer available' : 'Could not book', error.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function copyId() {
    try {
      await navigator.clipboard.writeText(booking.id)
      setCopied(true)
    } catch {
      notify('error', 'Could not copy', 'Select the order ID and copy it manually.')
    }
  }

  if (booking) {
    return (
      <Modal key="done" title="You're booked" onClose={onClose}>
        <div className="mb-4 flex flex-col items-center text-center">
          <CheckCircle2 className="size-10 text-emerald-600" aria-hidden />
          <p className="mt-3 text-sm text-muted">Order ID</p>
          <div className="flex items-center gap-1">
            <p data-testid="order-id" className="text-xl font-semibold tracking-tight tabular-nums">{booking.id}</p>
            <Button size="sm" variant="ghost" onClick={copyId} aria-label="Copy order ID">
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            </Button>
          </div>
        </div>
        <When slot={slot} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => onViewBookings(booking.phone)}>View my bookings</Button>
          <Button onClick={onClose} data-autofocus>Done</Button>
        </div>
      </Modal>
    )
  }

  const takenWhileOpen = unavailable && !submitting

  return (
    <Modal title="Confirm your booking" onClose={onClose}>
      <When slot={slot} />
      {(takenWhileOpen || errors.form) && (
        <p role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">
          {errors.form ?? 'This time is no longer available. Close this window and pick another.'}
        </p>
      )}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <PhoneInput value={phone} onChange={setPhone} error={errors.phone} data-autofocus />
        <div>
          <label htmlFor="client-name" className="mb-1.5 block text-sm font-medium">Your name</label>
          <input
            id="client-name"
            value={name}
            maxLength={NAME_MAX}
            autoComplete="name"
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(errors.name)}
            className={`${fieldClass} h-11 ${errors.name ? 'border-rose-400' : 'border-line'}`}
          />
          {errors.name && <p className="mt-1.5 text-[13px] text-rose-700">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="client-note" className="mb-1.5 block text-sm font-medium">
            Service or note <span className="font-normal text-muted">(optional)</span>
          </label>
          <textarea
            id="client-note"
            rows={2}
            value={note}
            maxLength={NOTE_MAX}
            onChange={(e) => setNote(e.target.value)}
            className={`${fieldClass} resize-none border-line py-2.5`}
          />
        </div>
        <Button type="submit" className="w-full" disabled={submitting || takenWhileOpen}>
          {submitting && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {submitting ? 'Confirming…' : 'Confirm booking'}
        </Button>
      </form>
    </Modal>
  )
}
