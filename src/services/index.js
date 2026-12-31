import { createBookingStore } from './bookingStore.js'

/** The app-wide store instance (tests create their own). */
export const bookingStore = createBookingStore()
