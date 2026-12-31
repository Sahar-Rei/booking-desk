import { CalendarPlus, Ticket } from 'lucide-react'
import Segmented from '../ui/Segmented.jsx'
import BookingCalendar from '../booking/BookingCalendar.jsx'
import MyOrders from './MyOrders.jsx'

const TABS = [
  { value: 'book', label: 'Book a time', icon: CalendarPlus },
  { value: 'mine', label: 'My bookings', icon: Ticket },
]

export default function ClientView({ tab, onTabChange, calendar, orders }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            {tab === 'book' ? 'Book a 30-minute session' : 'My bookings'}
          </h1>
          <p className="text-sm text-muted">No account needed. Your phone number is enough.</p>
        </div>
        <Segmented label="Client pages" options={TABS} value={tab} onChange={onTabChange} className="w-full sm:w-auto" />
      </div>
      {tab === 'book' ? <BookingCalendar {...calendar} /> : <MyOrders key={orders.revision} {...orders} />}
    </div>
  )
}
