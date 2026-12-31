/**
 * All scheduling is done on the Uzbekistan wall clock (Asia/Tashkent, UTC+5).
 *
 * Rules of this module:
 *  - Instants are stored and compared as UTC ISO-8601 strings / epoch ms.
 *  - A "dateKey" (YYYY-MM-DD) and a "time" (HH:mm) always mean Tashkent wall time.
 *  - Nothing here reads the browser's timezone (no getHours(), getDate(), etc.).
 *
 * Uzbekistan has no daylight saving time, so wall time -> UTC uses a fixed +05:00.
 */

export const TIME_ZONE = 'Asia/Tashkent'
export const UTC_OFFSET = '+05:00'

export const OPEN_TIME = '08:00'
export const CLOSE_TIME = '19:00'
export const BREAK_START = '14:00'
export const BREAK_END = '15:00'
export const SLOT_MINUTES = 30
/** Bookable days: today plus this many days ahead. */
export const BOOKING_WINDOW_DAYS = 14

const MINUTE_MS = 60_000
const DAY_MS = 86_400_000

const pad = (n) => String(n).padStart(2, '0')

export const toMinutes = (time) => {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

export const fromMinutes = (total) => `${pad(Math.floor(total / 60))}:${pad(total % 60)}`

/* ---------- UTC <-> Tashkent ---------- */

const partsFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** UTC instant (ISO string, Date or ms) -> { dateKey, time } in Tashkent. */
export function utcToTashkent(instant) {
  const parts = Object.fromEntries(
    partsFormatter.formatToParts(new Date(instant)).map((p) => [p.type, p.value]),
  )
  return {
    dateKey: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
  }
}

/** Tashkent wall time -> UTC ISO-8601 string. */
export function tashkentToUtcISO(dateKey, time) {
  const date = new Date(`${dateKey}T${time}:00${UTC_OFFSET}`)
  if (Number.isNaN(date.getTime())) throw new RangeError(`Invalid date/time: ${dateKey} ${time}`)
  return date.toISOString()
}

/* ---------- Calendar days ---------- */

export const todayKey = (now = new Date()) => utcToTashkent(now).dateKey

/** Pure calendar arithmetic on a dateKey (timezone independent). */
export function addDays(dateKey, amount) {
  const [y, m, d] = dateKey.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d) + amount * DAY_MS).toISOString().slice(0, 10)
}

export const bookingDateKeys = (now = new Date()) => {
  const today = todayKey(now)
  return Array.from({ length: BOOKING_WINDOW_DAYS + 1 }, (_, i) => addDays(today, i))
}

/* ---------- Slots ---------- */

export const isBreakTime = (time) =>
  toMinutes(time) >= toMinutes(BREAK_START) && toMinutes(time) < toMinutes(BREAK_END)

/** Every half hour from open to close, including the break (for display). */
export const DAY_TIMELINE = Array.from(
  { length: (toMinutes(CLOSE_TIME) - toMinutes(OPEN_TIME)) / SLOT_MINUTES },
  (_, i) => fromMinutes(toMinutes(OPEN_TIME) + i * SLOT_MINUTES),
)

/** Bookable start times: the timeline minus the lunch break. */
export const SLOT_TIMES = DAY_TIMELINE.filter((time) => !isBreakTime(time))

export function generateSlots(dateKey) {
  return SLOT_TIMES.map((time) => {
    const startUtc = tashkentToUtcISO(dateKey, time)
    const endUtc = new Date(Date.parse(startUtc) + SLOT_MINUTES * MINUTE_MS).toISOString()
    return {
      dateKey,
      time,
      endTime: fromMinutes(toMinutes(time) + SLOT_MINUTES),
      startUtc,
      endUtc,
      period: toMinutes(time) < toMinutes(BREAK_START) ? 'morning' : 'afternoon',
    }
  })
}

/** A slot can no longer be booked once its start time has arrived. */
export const isPast = (startUtc, now = new Date()) => Date.parse(startUtc) <= now.getTime()

/* ---------- Display (always Tashkent) ---------- */

const formatter = (options) => new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, ...options })
const noon = (dateKey) => new Date(`${dateKey}T12:00:00${UTC_OFFSET}`)

const weekdayShort = formatter({ weekday: 'short' })
const monthShort = formatter({ month: 'short' })
const longDate = formatter({ weekday: 'long', day: 'numeric', month: 'long' })
const mediumDate = formatter({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

export const formatWeekday = (dateKey) => weekdayShort.format(noon(dateKey))
export const formatMonth = (dateKey) => monthShort.format(noon(dateKey))
export const formatDayNumber = (dateKey) => Number(dateKey.slice(8))
export const formatLongDate = (dateKey) => longDate.format(noon(dateKey))
export const formatMediumDate = (dateKey) => mediumDate.format(noon(dateKey))
export const formatClock = (instant) => utcToTashkent(instant).time

export const formatTimeRange = (startUtc, endUtc) => `${formatClock(startUtc)}–${formatClock(endUtc)}`
