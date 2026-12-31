import { CalendarClock, LayoutList, User } from 'lucide-react'
import Segmented from '../ui/Segmented.jsx'
import { formatClock, formatMediumDate, todayKey } from '../../utils/timeUtils.js'

const VIEWS = [
  { value: 'client', label: 'Client view', icon: User },
  { value: 'admin', label: 'Admin / Order list', icon: LayoutList },
]

export default function TopBar({ view, onViewChange, now }) {
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-lg bg-ink text-white">
            <CalendarClock className="size-4.5" aria-hidden />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight">Booking Desk</p>
            <p className="text-xs text-muted tabular-nums">
              {formatMediumDate(todayKey(now))}, {formatClock(now)} in Tashkent
            </p>
          </div>
        </div>
        <Segmented label="Switch view" options={VIEWS} value={view} onChange={onViewChange} className="w-full sm:w-auto" />
      </div>
    </header>
  )
}
