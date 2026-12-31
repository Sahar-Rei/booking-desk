import { useState } from 'react'
import TopBar from './components/layout/TopBar.jsx'
import TestBar from './components/testing/TestBar.jsx'
import TestPhonesDrawer from './components/testing/TestPhonesDrawer.jsx'
import ConcurrencyReport from './components/testing/ConcurrencyReport.jsx'
import ClientView from './components/client/ClientView.jsx'
import BookingModal from './components/booking/BookingModal.jsx'
import AdminView from './components/admin/AdminView.jsx'
import { useBookings } from './hooks/useBookings.js'
import { useNow } from './hooks/useNow.js'
import { useSchedule } from './hooks/useSchedule.js'
import { useRaceTest } from './hooks/useRaceTest.js'
import { useToast } from './context/ToastContext.jsx'
import { bookingStore } from './services/index.js'
import { findSlotHolder } from './services/bookingStore.js'
import { isPast } from './utils/timeUtils.js'

export default function App() {
  const notify = useToast()
  const bookings = useBookings()
  const now = useNow()
  const schedule = useSchedule(bookings, now)
  const race = useRaceTest()

  const [view, setView] = useState('client')
  const [tab, setTab] = useState('book')
  const [lookupPhone, setLookupPhone] = useState('')
  const [prefill, setPrefill] = useState(null)
  const [modalSlot, setModalSlot] = useState(null)
  const [phonesOpen, setPhonesOpen] = useState(false)
  // Remounts views so their local form/filter state resets when needed.
  const [revision, setRevision] = useState(0)

  const showBookings = (phone) => {
    setLookupPhone(phone)
    setView('client')
    setTab('mine')
    setModalSlot(null)
    setPhonesOpen(false)
    setRevision((r) => r + 1)
  }

  const bookAs = (persona) => {
    setPrefill(persona)
    setView('client')
    setTab('book')
    setPhonesOpen(false)
    notify('success', `Booking as ${persona.name}`, 'Pick a time. The form is filled in for you.')
  }

  async function resetDemo() {
    try {
      await bookingStore.resetDemoData()
      schedule.clearSlot()
      setLookupPhone('')
      setPrefill(null)
      setRevision((r) => r + 1)
      notify('success', 'Demo data reset', 'All bookings are back to the starting set.')
    } catch (error) {
      notify('error', 'Could not reset', error.message)
    }
  }

  const canSimulate = view === 'client' && tab === 'book' && Boolean(schedule.selectedSlot)

  return (
    <div className="min-h-dvh pb-16">
      <TopBar view={view} onViewChange={setView} now={now} />
      <TestBar
        onOpenPhones={() => setPhonesOpen(true)}
        onSimulate={() => race.run(schedule.selectedSlot)}
        onReset={resetDemo}
        canSimulate={canSimulate}
        simulating={race.running}
      />

      <main className="mx-auto max-w-5xl px-4 pt-6">
        {view === 'client' ? (
          <ClientView
            tab={tab}
            onTabChange={setTab}
            calendar={{
              dates: schedule.dates,
              selectedDate: schedule.selectedDate,
              onSelectDate: schedule.selectDate,
              slots: schedule.slots,
              freeCounts: schedule.freeCounts,
              selectedSlot: schedule.selectedSlot,
              onSelectSlot: schedule.selectSlot,
              onContinue: () => setModalSlot(schedule.selectedSlot),
            }}
            orders={{ revision, bookings, phone: lookupPhone, onPhoneChange: setLookupPhone, now }}
          />
        ) : (
          <AdminView key={revision} bookings={bookings} now={now} />
        )}
      </main>

      {modalSlot && (
        <BookingModal
          slot={modalSlot}
          unavailable={Boolean(findSlotHolder(bookings, modalSlot.startUtc)) || isPast(modalSlot.startUtc, now)}
          prefill={prefill}
          onClose={() => setModalSlot(null)}
          onBooked={() => {
            schedule.clearSlot()
            setPrefill(null)
          }}
          onViewBookings={showBookings}
        />
      )}
      {phonesOpen && (
        <TestPhonesDrawer onClose={() => setPhonesOpen(false)} onLookup={(p) => showBookings(p.phone)} onBookAs={bookAs} />
      )}
      {race.report && <ConcurrencyReport report={race.report} onClose={race.close} onRelease={race.release} />}
    </div>
  )
}
