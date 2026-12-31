import { utcToTashkent } from '../../utils/timeUtils.js'

/** Status, Tashkent date, and free-text (phone / order ID / name) filtering. */
export function filterBookings(bookings, { status, date, query }) {
  const text = query.trim().toLowerCase()
  const digits = /^[+\d\s()-]+$/.test(text) ? text.replace(/\D/g, '') : ''

  return bookings.filter((booking) => {
    if (status !== 'all' && booking.status !== status) return false
    if (date && utcToTashkent(booking.startUtc).dateKey !== date) return false
    if (!text) return true
    return (
      booking.id.toLowerCase().includes(text) ||
      booking.name.toLowerCase().includes(text) ||
      (digits.length >= 2 && booking.phone.includes(digits))
    )
  })
}
