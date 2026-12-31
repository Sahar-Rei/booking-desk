import { Search, X } from 'lucide-react'
import Button from '../ui/Button.jsx'
import Segmented from '../ui/Segmented.jsx'

const STATUSES = [
  ['all', 'All'],
  ['confirmed', 'Confirmed'],
  ['completed', 'Completed'],
  ['cancelled', 'Cancelled'],
]

const inputClass =
  'h-10 rounded-lg border border-line bg-white px-3 text-base outline-none focus:border-accent focus:ring-3 focus:ring-accent/15 sm:text-sm'

export default function OrderFilters({ filters, onChange, counts, today }) {
  const set = (patch) => onChange({ ...filters, ...patch })

  return (
    <div className="space-y-3">
      <div className="no-scrollbar overflow-x-auto">
        <Segmented
          label="Filter by status"
          value={filters.status}
          onChange={(status) => set({ status })}
          options={STATUSES.map(([value, label]) => ({ value, label, count: counts[value] }))}
        />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search by phone number, order ID or name</span>
          <Search className="pointer-events-none absolute top-3 left-3 size-4 text-muted" aria-hidden />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => set({ query: e.target.value })}
            placeholder="Search phone, order ID or name"
            className={`${inputClass} w-full pl-9`}
          />
        </label>
        <div className="flex gap-2">
          <label className="flex-1">
            <span className="sr-only">Filter by date (Tashkent)</span>
            <input type="date" value={filters.date} onChange={(e) => set({ date: e.target.value })} className={`${inputClass} w-full`} />
          </label>
          <Button variant="secondary" onClick={() => set({ date: today })}>Today</Button>
          {(filters.date || filters.query || filters.status !== 'all') && (
            <Button variant="ghost" onClick={() => onChange({ status: 'all', date: '', query: '' })}>
              <X className="size-4" aria-hidden /> Clear
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
