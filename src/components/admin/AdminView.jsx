import { useState } from 'react'
import Button from '../ui/Button.jsx'
import Modal from '../ui/Modal.jsx'
import OrderFilters from './OrderFilters.jsx'
import OrderList from './OrderList.jsx'
import { filterBookings } from './filterBookings.js'
import { bookingStore } from '../../services/index.js'
import { useToast } from '../../context/ToastContext.jsx'
import { formatMediumDate, formatTimeRange, todayKey, utcToTashkent } from '../../utils/timeUtils.js'

export default function AdminView({ bookings, now }) {
  const notify = useToast()
  const [filters, setFilters] = useState({ status: 'all', date: '', query: '' })
  const [sort, setSort] = useState('desc')
  const [pendingCancel, setPendingCancel] = useState(null)

  // Status counts respect the date and search filters, so they match the list.
  const scoped = filterBookings(bookings, { ...filters, status: 'all' })
  const counts = scoped.reduce(
    (acc, b) => ({ ...acc, [b.status]: acc[b.status] + 1 }),
    { all: scoped.length, confirmed: 0, completed: 0, cancelled: 0 },
  )
  const visible = filterBookings(bookings, filters).sort((a, b) =>
    sort === 'desc' ? b.startUtc.localeCompare(a.startUtc) : a.startUtc.localeCompare(b.startUtc),
  )

  async function run(action, successTitle, message) {
    try {
      await action()
      notify('success', successTitle, message)
    } catch (error) {
      notify('error', 'Could not update the order', error.message)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Order list</h1>
        <p className="text-sm text-muted">All bookings, shown in Tashkent time.</p>
      </div>
      <OrderFilters filters={filters} onChange={setFilters} counts={counts} today={todayKey(now)} />
      <OrderList
        bookings={visible}
        now={now}
        sort={sort}
        onToggleSort={() => setSort((s) => (s === 'desc' ? 'asc' : 'desc'))}
        onComplete={(b) => run(() => bookingStore.complete(b.id), 'Marked as completed', b.id)}
        onCancel={setPendingCancel}
      />

      {pendingCancel && (
        <Modal
          title="Cancel this order?"
          description={`${pendingCancel.name}, ${formatMediumDate(utcToTashkent(pendingCancel.startUtc).dateKey)}, ${formatTimeRange(pendingCancel.startUtc, pendingCancel.endUtc)}`}
          onClose={() => setPendingCancel(null)}
        >
          <p className="text-sm text-muted">The time will be open for booking again.</p>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setPendingCancel(null)} data-autofocus>Keep order</Button>
            <Button
              variant="danger"
              onClick={() => {
                const { id } = pendingCancel
                setPendingCancel(null)
                run(() => bookingStore.cancelAsAdmin(id), 'Order cancelled', `${id}. The time is free again.`)
              }}
            >
              Cancel order
            </Button>
          </div>
        </Modal>
      )}
    </div>
  )
}
