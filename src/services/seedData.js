import { addDays, tashkentToUtcISO, todayKey, isPast, SLOT_MINUTES } from '../utils/timeUtils.js'

/** Fictional people used by the "Test phone numbers" helper. */
export const TEST_PERSONAS = [
  { phone: '+998900000001', name: 'Aziza Karimova', hint: 'Upcoming and past bookings' },
  { phone: '+998910000002', name: 'Bobur Aliyev', hint: 'One upcoming, one cancelled' },
  { phone: '+998930000003', name: 'Dilnoza Yusupova', hint: 'Past bookings only' },
  { phone: '+998940000004', name: 'Eldor Rashidov', hint: 'New client, no bookings yet' },
]

const [AZIZA, BOBUR, DILNOZA] = TEST_PERSONAS
const person = (name, suffix) => ({ name, phone: `+9989500000${suffix}` })
const FARRUKH = person('Farrukh Nazarov', '05')
const GULNORA = person('Gulnora Saidova', '06')
const JASUR = person('Jasur Tursunov', '07')

// [day offset from today, Tashkent time, person, service, forced status]
const PLAN = [
  [-3, '09:00', DILNOZA, 'Consultation'],
  [-2, '11:30', AZIZA, 'Follow-up'],
  [-2, '16:00', JASUR, '', 'cancelled'],
  [-1, '10:00', DILNOZA, 'Follow-up'],
  [-1, '15:30', AZIZA, 'Consultation', 'confirmed'],
  [-1, '17:00', GULNORA, ''],
  [0, '09:30', FARRUKH, 'Consultation', 'confirmed'],
  [0, '11:00', GULNORA, ''],
  [0, '16:30', JASUR, 'First visit'],
  [1, '08:30', FARRUKH, 'Follow-up'],
  [1, '10:00', AZIZA, 'Consultation'],
  [1, '10:30', GULNORA, ''],
  [1, '12:00', BOBUR, 'First visit'],
  [1, '15:00', JASUR, ''],
  [1, '17:30', FARRUKH, '', 'cancelled'],
  [2, '09:00', JASUR, 'Follow-up'],
  [2, '13:30', GULNORA, 'Consultation'],
  [3, '15:30', AZIZA, 'Follow-up'],
  [4, '11:00', BOBUR, '', 'cancelled'],
  [5, '18:30', FARRUKH, ''],
]

export function buildSeedBookings(now = new Date()) {
  const today = todayKey(now)
  const createdAt = new Date(now.getTime() - 4 * 86_400_000).toISOString()

  return PLAN.map(([offset, time, who, note, forced], index) => {
    const dateKey = addDays(today, offset)
    const startUtc = tashkentToUtcISO(dateKey, time)
    const past = isPast(startUtc, now)
    let status = forced ?? (past ? 'completed' : 'confirmed')
    if (status === 'completed' && !past) status = 'confirmed'

    return {
      id: `BK-${dateKey.slice(2).replaceAll('-', '')}-S${String(index + 1).padStart(3, '0')}`,
      startUtc,
      endUtc: new Date(Date.parse(startUtc) + SLOT_MINUTES * 60_000).toISOString(),
      phone: who.phone,
      name: who.name,
      note,
      status,
      createdAt,
      updatedAt: createdAt,
    }
  })
}
