import { describe, expect, it } from 'vitest'
import { createBookingStore, findSlotHolder, STORAGE_KEY } from '../src/services/bookingStore.js'
import { createLock } from '../src/services/lock.js'
import { tashkentToUtcISO } from '../src/utils/timeUtils.js'

const NOW = new Date('2026-12-26T05:00:00Z') // 10:00 in Tashkent
const memory = () => {
  const map = new Map()
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
    removeItem: (k) => map.delete(k),
  }
}
const setup = (options = {}) => {
  const storage = options.storage ?? memory()
  const clock = { value: NOW }
  const store = createBookingStore({ storage, now: () => clock.value, latencyMs: 5, ...options })
  return { store, storage, clock }
}
// 2026-12-28 12:00 is empty in the seed data.
const input = { dateKey: '2026-12-28', time: '12:00', phone: '+998901112233', name: 'Test Client' }
const at = (store) => store.getSnapshot().bookings.filter((b) => b.startUtc === tashkentToUtcISO(input.dateKey, input.time))

describe('booking store', () => {
  it('stores UTC timestamps and persists them', async () => {
    const { store, storage } = setup()
    const booking = await store.createBooking(input)
    expect(booking.startUtc).toBe('2026-12-28T07:00:00.000Z')
    expect(booking.id).toMatch(/^BK-261228-[2-9A-Z]{4}$/)
    expect(storage.getItem(STORAGE_KEY)).toContain(booking.id)
  })

  it('books exactly one of two simultaneous requests', async () => {
    const { store } = setup()
    const results = await Promise.allSettled([store.createBooking(input), store.createBooking(input)])
    expect(results.map((r) => r.status).sort()).toEqual(['fulfilled', 'rejected'])
    expect(results.find((r) => r.status === 'rejected').reason.code).toBe('SLOT_CONFLICT')
    expect(at(store)).toHaveLength(1)
  })

  it('books one of 20 requests spread across two store instances sharing storage', async () => {
    const storage = memory()
    const withLock = createLock('shared')
    const a = setup({ storage, withLock }).store
    const b = setup({ storage, withLock }).store
    const results = await Promise.allSettled(
      Array.from({ length: 20 }, (_, i) => (i % 2 ? a : b).createBooking(input)),
    )
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1)
    expect(at(a)).toHaveLength(1)
  })

  it('does not lose either booking when two different slots race', async () => {
    const { store } = setup()
    const before = store.getSnapshot().bookings.length
    await Promise.all([store.createBooking(input), store.createBooking({ ...input, time: '12:30' })])
    expect(store.getSnapshot().bookings).toHaveLength(before + 2)
  })

  it.each([
    [{ time: '14:00' }, 'NOT_A_SLOT'],
    [{ time: '14:30' }, 'NOT_A_SLOT'],
    [{ time: '19:00' }, 'NOT_A_SLOT'],
    [{ time: '12:15' }, 'NOT_A_SLOT'],
    [{ dateKey: '2026-12-26', time: '10:00' }, 'PAST_SLOT'],
    [{ dateKey: '2026-12-25' }, 'OUT_OF_WINDOW'],
    [{ dateKey: '2027-01-10' }, 'OUT_OF_WINDOW'],
    [{ phone: '+99890111' }, 'INVALID_PHONE'],
    [{ name: ' ' }, 'INVALID_NAME'],
  ])('rejects %o with %s', async (patch, code) => {
    const { store } = setup()
    await expect(store.createBooking({ ...input, ...patch })).rejects.toMatchObject({ code })
  })

  it('releases the slot on cancel, and only for the owner', async () => {
    const { store } = setup()
    const booking = await store.createBooking(input)
    await expect(store.cancelAsClient(booking.id, '+998900000000')).rejects.toMatchObject({ code: 'NOT_OWNER' })
    await store.cancelAsClient(booking.id, input.phone)
    expect(findSlotHolder(store.getSnapshot().bookings, booking.startUtc)).toBeUndefined()
    await expect(store.createBooking(input)).resolves.toBeTruthy()
  })

  it('completes only after the start time, and keeps the slot held', async () => {
    const { store, clock } = setup()
    const booking = await store.createBooking(input)
    await expect(store.complete(booking.id)).rejects.toMatchObject({ code: 'TOO_EARLY' })
    clock.value = new Date(booking.startUtc)
    await expect(store.cancelAsClient(booking.id, input.phone)).rejects.toMatchObject({ code: 'TOO_LATE' })
    await store.complete(booking.id)
    expect(findSlotHolder(store.getSnapshot().bookings, booking.startUtc)).toBeTruthy()
    await expect(store.cancelAsAdmin(booking.id)).rejects.toMatchObject({ code: 'BAD_STATUS' })
  })

  it('resets demo data and recovers from corrupt storage', async () => {
    const storage = memory()
    storage.setItem(STORAGE_KEY, '{not json')
    const { store } = setup({ storage })
    const seeded = store.getSnapshot().bookings.length
    expect(seeded).toBeGreaterThan(0)
    await store.createBooking(input)
    await store.resetDemoData()
    expect(store.getSnapshot().bookings).toHaveLength(seeded)
  })

  it('seeds no two active bookings in one slot', () => {
    const { store } = setup()
    const active = store.getSnapshot().bookings.filter((b) => b.status !== 'cancelled')
    expect(new Set(active.map((b) => b.startUtc)).size).toBe(active.length)
  })
})
