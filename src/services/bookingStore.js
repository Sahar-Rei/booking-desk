/**
 * Booking service: the only code allowed to write bookings.
 *
 * Double-booking defence, in layers:
 *  1. UI: taken slots are disabled as soon as storage changes (any tab).
 *  2. Pre-check: reject early if the slot is already occupied.
 *  3. Transaction: take an exclusive lock, RE-READ storage, re-check the slot,
 *     then write with version + 1. No `await` happens between read and write.
 *
 * This protects one browser. A multi-user deployment must enforce the same rule
 * on a server, e.g. a unique index on start_utc WHERE status <> 'cancelled'.
 */
import {
  bookingDateKeys,
  generateSlots,
  isPast,
  utcToTashkent,
} from '../utils/timeUtils.js'
import { normalizePhone } from '../utils/phone.js'
import { createLock } from './lock.js'
import { buildSeedBookings } from './seedData.js'

export const STORAGE_KEY = 'booking-desk:v1'
export const NAME_MAX = 60
export const NOTE_MAX = 200

export const STATUS = Object.freeze({
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
})

export class BookingError extends Error {
  constructor(code, message, field) {
    super(message)
    this.name = 'BookingError'
    this.code = code
    this.field = field
  }
}

/** A cancelled booking frees its slot; every other status holds it. */
export const occupiesSlot = (booking) => booking.status !== STATUS.CANCELLED

export const findSlotHolder = (bookings, startUtc) =>
  bookings.find((b) => b.startUtc === startUtc && occupiesSlot(b))

function createMemoryStorage() {
  const map = new Map()
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
  }
}

/** localStorage can throw (private mode, blocked storage); fall back to memory. */
function createSafeStorage() {
  try {
    const probe = `${STORAGE_KEY}:probe`
    globalThis.localStorage.setItem(probe, '1')
    globalThis.localStorage.removeItem(probe)
    return globalThis.localStorage
  } catch {
    return createMemoryStorage()
  }
}

const isValidState = (state) =>
  Number.isInteger(state?.version) &&
  Array.isArray(state.bookings) &&
  state.bookings.every((b) => b && typeof b.id === 'string' && !Number.isNaN(Date.parse(b.startUtc)))

const randomCode = () => {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
  return Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) => alphabet[n % 32]).join('')
}

export function createBookingStore({
  storage = createSafeStorage(),
  now = () => new Date(),
  latencyMs = 350,
  withLock = createLock(STORAGE_KEY),
} = {}) {
  const listeners = new Set()
  let cachedRaw = null
  let cachedState = { version: 0, bookings: [] }

  const emit = () => listeners.forEach((listener) => listener())

  /** Returns the same object until the stored string changes. */
  function read() {
    const raw = storage.getItem(STORAGE_KEY)
    if (raw === null || raw === cachedRaw) return cachedState
    try {
      const parsed = JSON.parse(raw)
      if (isValidState(parsed)) {
        cachedRaw = raw
        cachedState = parsed
      }
    } catch {
      // Corrupt JSON: keep the last good state; the next write repairs it.
    }
    return cachedState
  }

  function write(bookings, previousVersion) {
    const state = { version: previousVersion + 1, bookings }
    const raw = JSON.stringify(state)
    try {
      storage.setItem(STORAGE_KEY, raw)
    } catch {
      throw new BookingError('STORAGE', 'Could not save. Browser storage is full or blocked.')
    }
    cachedRaw = raw
    cachedState = state
    emit()
    return state
  }

  // First run (or unreadable data): seed the demo.
  if (storage.getItem(STORAGE_KEY) === null || read().version === 0) {
    write(buildSeedBookings(now()), 0)
  }

  const wait = () => new Promise((resolve) => setTimeout(resolve, latencyMs))

  function validate({ dateKey, time, phone, name, note }) {
    const normalized = normalizePhone(phone)
    if (!normalized) {
      throw new BookingError('INVALID_PHONE', 'Enter all 9 digits after +998.', 'phone')
    }
    const cleanName = String(name ?? '').trim()
    if (cleanName.length < 2) {
      throw new BookingError('INVALID_NAME', 'Enter your name (at least 2 characters).', 'name')
    }
    if (cleanName.length > NAME_MAX) {
      throw new BookingError('INVALID_NAME', `Keep the name under ${NAME_MAX} characters.`, 'name')
    }
    const cleanNote = String(note ?? '').trim()
    if (cleanNote.length > NOTE_MAX) {
      throw new BookingError('INVALID_NOTE', `Keep the note under ${NOTE_MAX} characters.`, 'note')
    }
    if (!bookingDateKeys(now()).includes(dateKey)) {
      throw new BookingError('OUT_OF_WINDOW', 'That date is outside the booking window.')
    }
    const slot = generateSlots(dateKey).find((s) => s.time === time)
    if (!slot) {
      throw new BookingError('NOT_A_SLOT', 'That time is not a bookable slot.')
    }
    return { slot, phone: normalized, name: cleanName, note: cleanNote }
  }

  function assertAvailable(bookings, slot) {
    if (isPast(slot.startUtc, now())) {
      throw new BookingError('PAST_SLOT', 'That time has already started. Pick a later one.')
    }
    if (findSlotHolder(bookings, slot.startUtc)) {
      throw new BookingError(
        'SLOT_CONFLICT',
        `${slot.time} was just booked by someone else. Pick another time.`,
      )
    }
  }

  /**
   * @param {{dateKey:string,time:string,phone:string,name:string,note?:string}} input
   * @param {{onStep?:(message:string)=>void}} [options] trace for the race test
   */
  async function createBooking(input, { onStep } = {}) {
    const { slot, phone, name, note } = validate(input)

    const snapshot = read()
    assertAvailable(snapshot.bookings, slot)
    onStep?.(`Pre-check passed: slot looks free at data version ${snapshot.version}.`)

    await wait() // simulated network latency: this is the race window

    return withLock(() => {
      const fresh = read()
      onStep?.(
        fresh.version === snapshot.version
          ? `Lock acquired. Data is still version ${fresh.version}.`
          : `Lock acquired. Data moved to version ${fresh.version}, so re-checking the slot.`,
      )
      assertAvailable(fresh.bookings, slot)

      let id
      do {
        id = `BK-${slot.dateKey.slice(2).replaceAll('-', '')}-${randomCode()}`
      } while (fresh.bookings.some((b) => b.id === id))

      const timestamp = now().toISOString()
      const booking = {
        id,
        startUtc: slot.startUtc,
        endUtc: slot.endUtc,
        phone,
        name,
        note,
        status: STATUS.CONFIRMED,
        createdAt: timestamp,
        updatedAt: timestamp,
      }
      const saved = write([...fresh.bookings, booking], fresh.version)
      onStep?.(`Committed ${id} as version ${saved.version}.`)
      return booking
    })
  }

  function transition(id, nextStatus, guard) {
    return withLock(() => {
      const fresh = read()
      const current = fresh.bookings.find((b) => b.id === id)
      if (!current) throw new BookingError('NOT_FOUND', 'That booking no longer exists.')
      if (current.status !== STATUS.CONFIRMED) {
        throw new BookingError('BAD_STATUS', `This booking is already ${current.status}.`)
      }
      guard?.(current)
      const updated = { ...current, status: nextStatus, updatedAt: now().toISOString() }
      write(fresh.bookings.map((b) => (b.id === id ? updated : b)), fresh.version)
      return updated
    })
  }

  return {
    getSnapshot: read,

    subscribe(listener) {
      listeners.add(listener)
      const onStorage = (event) => {
        if (event.key === STORAGE_KEY || event.key === null) listener()
      }
      globalThis.addEventListener?.('storage', onStorage)
      return () => {
        listeners.delete(listener)
        globalThis.removeEventListener?.('storage', onStorage)
      }
    },

    createBooking,

    /** Client cancellation: must own the booking, and it must not have started. */
    cancelAsClient(id, phone) {
      return transition(id, STATUS.CANCELLED, (booking) => {
        if (booking.phone !== normalizePhone(phone)) {
          throw new BookingError('NOT_OWNER', 'This booking belongs to another phone number.')
        }
        if (isPast(booking.startUtc, now())) {
          throw new BookingError('TOO_LATE', 'This session has already started.')
        }
      })
    },

    cancelAsAdmin: (id) => transition(id, STATUS.CANCELLED),

    complete(id) {
      return transition(id, STATUS.COMPLETED, (booking) => {
        if (!isPast(booking.startUtc, now())) {
          const { time } = utcToTashkent(booking.startUtc)
          throw new BookingError('TOO_EARLY', `It can be completed once it starts at ${time}.`)
        }
      })
    },

    resetDemoData: () =>
      withLock(() => {
        write(buildSeedBookings(now()), read().version)
      }),
  }
}
