import { useMemo, useState } from 'react'
import { findSlotHolder } from '../services/bookingStore.js'
import { bookingDateKeys, generateSlots, isPast } from '../utils/timeUtils.js'

/** Selected date and slot, plus the live status of every slot. */
export function useSchedule(bookings, now) {
  const [pickedDate, setPickedDate] = useState(null)
  const [pickedStart, setPickedStart] = useState(null)

  const dates = bookingDateKeys(now)

  const isFree = (slot) => !isPast(slot.startUtc, now) && !findSlotHolder(bookings, slot.startUtc)
  const freeCounts = Object.fromEntries(dates.map((d) => [d, generateSlots(d).filter(isFree).length]))

  // Open on the first day that can still be booked (today may be over).
  const [initialDate] = useState(() => dates.find((d) => freeCounts[d] > 0) ?? dates[0])
  const wanted = pickedDate ?? initialDate
  const selectedDate = dates.includes(wanted) ? wanted : dates[0]

  const slots = useMemo(
    () =>
      generateSlots(selectedDate).map((slot) => {
        let status = 'available'
        if (findSlotHolder(bookings, slot.startUtc)) status = 'booked'
        else if (isPast(slot.startUtc, now)) status = 'past'
        else if (slot.startUtc === pickedStart) status = 'selected'
        return { ...slot, status }
      }),
    [selectedDate, bookings, now, pickedStart],
  )

  return {
    dates,
    selectedDate,
    slots,
    freeCounts,
    // Only ever a slot that is still available.
    selectedSlot: slots.find((s) => s.status === 'selected') ?? null,
    selectDate(dateKey) {
      setPickedDate(dateKey)
      setPickedStart(null)
    },
    selectSlot: (slot) => setPickedStart(slot.startUtc),
    clearSlot: () => setPickedStart(null),
  }
}
