import { useSyncExternalStore } from 'react'
import { bookingStore } from '../services/index.js'

export function useBookings() {
  return useSyncExternalStore(bookingStore.subscribe, bookingStore.getSnapshot).bookings
}
