import { describe, expect, it } from 'vitest'
import {
  SLOT_TIMES,
  addDays,
  bookingDateKeys,
  generateSlots,
  isPast,
  tashkentToUtcISO,
  todayKey,
  utcToTashkent,
} from '../src/utils/timeUtils.js'
import { normalizePhone, toLocalDigits, formatPhone } from '../src/utils/phone.js'

describe('Tashkent time', () => {
  it('converts both directions at UTC+5', () => {
    expect(tashkentToUtcISO('2026-12-27', '08:00')).toBe('2026-12-27T03:00:00.000Z')
    expect(utcToTashkent('2026-12-31T19:00:00Z')).toEqual({ dateKey: '2027-01-01', time: '00:00' })
  })

  it('takes "today" from Tashkent, not from UTC or the browser', () => {
    expect(todayKey(new Date('2026-12-26T18:59:59Z'))).toBe('2026-12-26')
    expect(todayKey(new Date('2026-12-26T19:00:00Z'))).toBe('2026-12-27')
  })

  it('offers today plus 14 days across a year boundary', () => {
    const keys = bookingDateKeys(new Date('2026-12-26T17:20:00Z'))
    expect(keys).toHaveLength(15)
    expect(keys[0]).toBe('2026-12-26')
    expect(keys.at(-1)).toBe('2027-01-09')
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
  })
})

describe('slots', () => {
  it('has 20 half-hour sessions: 08:00–14:00 and 15:00–19:00', () => {
    expect(SLOT_TIMES).toHaveLength(20)
    expect(SLOT_TIMES[0]).toBe('08:00')
    expect(SLOT_TIMES.at(-1)).toBe('18:30')
    expect(SLOT_TIMES).toContain('13:30')
    expect(SLOT_TIMES).toContain('15:00')
    expect(SLOT_TIMES).not.toContain('14:00')
    expect(SLOT_TIMES).not.toContain('14:30')
    const slots = generateSlots('2026-12-27')
    expect(slots.filter((s) => s.period === 'morning')).toHaveLength(12)
    expect(slots.filter((s) => s.period === 'afternoon')).toHaveLength(8)
  })

  it('closes a slot the moment it starts', () => {
    const start = tashkentToUtcISO('2026-12-27', '10:00')
    expect(isPast(start, new Date(Date.parse(start) - 1))).toBe(false)
    expect(isPast(start, new Date(start))).toBe(true)
  })
})

describe('phone', () => {
  it('normalizes and formats Uzbek numbers', () => {
    expect(normalizePhone('+998 90 123 45 67')).toBe('+998901234567')
    expect(normalizePhone('901234567')).toBe('+998901234567')
    expect(formatPhone('+998901234567')).toBe('+998 90 123 45 67')
  })

  it('rejects wrong lengths, other countries and letters', () => {
    for (const bad of ['', '+998 90 123', '+7 901 234 56 78', '90123456a', '+9989012345678']) {
      expect(normalizePhone(bad)).toBeNull()
    }
  })

  it('strips a pasted country code but keeps local numbers starting 998', () => {
    expect(toLocalDigits('+998 90 123-45-67')).toBe('901234567')
    expect(toLocalDigits('998901234567')).toBe('901234567')
    expect(toLocalDigits('998901234')).toBe('998901234')
  })
})
