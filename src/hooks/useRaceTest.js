import { useState } from 'react'
import { bookingStore } from '../services/index.js'
import { TEST_PERSONAS } from '../services/seedData.js'
import { useToast } from '../context/ToastContext.jsx'

/** Fires two bookings for one slot at the same time and records what happened. */
export function useRaceTest() {
  const notify = useToast()
  const [report, setReport] = useState(null)
  const [running, setRunning] = useState(false)

  async function run(slot) {
    setRunning(true)
    const attempts = await Promise.all(
      TEST_PERSONAS.slice(0, 2).map(async (persona, index) => {
        const attempt = { label: `Request ${index === 0 ? 'A' : 'B'} (${persona.name})`, steps: [] }
        try {
          attempt.booking = await bookingStore.createBooking(
            { dateKey: slot.dateKey, time: slot.time, phone: persona.phone, name: persona.name, note: 'Race test' },
            { onStep: (step) => attempt.steps.push(step) },
          )
        } catch (error) {
          attempt.error = error.message
          attempt.errorCode = error.code
        }
        return attempt
      }),
    )
    setRunning(false)
    setReport({ dateKey: slot.dateKey, time: slot.time, attempts })

    const rejected = attempts.find((a) => a.errorCode === 'SLOT_CONFLICT')
    if (rejected) notify('conflict', 'Double-booking blocked', rejected.error)
  }

  async function release(winners) {
    setReport(null)
    try {
      await Promise.all(winners.map((w) => bookingStore.cancelAsAdmin(w.booking.id)))
      notify('success', 'Test booking cancelled', 'The time is free again.')
    } catch (error) {
      notify('error', 'Could not cancel', error.message)
    }
  }

  return { report, running, run, release, close: () => setReport(null) }
}
