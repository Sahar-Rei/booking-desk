import { Coffee, Lock, Sunrise, Sunset } from 'lucide-react'
import { BREAK_END, BREAK_START, CLOSE_TIME, OPEN_TIME } from '../../utils/timeUtils.js'

const STYLES = {
  available: 'border-line bg-white font-medium hover:border-ink',
  selected: 'border-accent bg-accent font-semibold text-white ring-3 ring-accent/20',
  booked: 'border-line bg-ink/[0.06] text-muted line-through decoration-ink/30',
  past: 'border-dashed border-line bg-transparent text-muted/55',
}

const DESCRIPTIONS = { available: 'available', selected: 'selected', booked: 'booked', past: 'time has passed' }

const GROUPS = [
  { period: 'morning', title: 'Morning', range: `${OPEN_TIME}–${BREAK_START}`, Icon: Sunrise },
  { period: 'afternoon', title: 'Afternoon', range: `${BREAK_END}–${CLOSE_TIME}`, Icon: Sunset },
]

function Slot({ slot, onSelect }) {
  const disabled = slot.status === 'booked' || slot.status === 'past'
  return (
    <button
      type="button"
      data-time={slot.time}
      data-status={slot.status}
      disabled={disabled}
      aria-pressed={slot.status === 'selected'}
      aria-label={`${slot.time} to ${slot.endTime}, ${DESCRIPTIONS[slot.status]}`}
      onClick={() => onSelect(slot)}
      className={`flex h-11 items-center justify-center gap-1.5 rounded-lg border text-sm tabular-nums transition-all disabled:cursor-not-allowed ${STYLES[slot.status]}`}
    >
      {slot.status === 'booked' && <Lock className="size-3" aria-hidden />}
      {slot.time}
    </button>
  )
}

function Group({ title, range, Icon, slots, onSelect }) {
  const free = slots.filter((s) => s.status === 'available' || s.status === 'selected').length
  return (
    <section aria-label={title}>
      <div className="mb-2.5 flex items-center gap-2 text-sm">
        <Icon className="size-4 text-muted" aria-hidden />
        <h3 className="font-semibold">{title}</h3>
        <span className="text-muted tabular-nums">{range}</span>
        <span className="ml-auto text-muted tabular-nums">{free} free</span>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {slots.map((slot) => <Slot key={slot.time} slot={slot} onSelect={onSelect} />)}
      </div>
    </section>
  )
}

export default function SlotGrid({ slots, onSelect }) {
  const [morning, afternoon] = GROUPS.map((group) => ({
    ...group,
    slots: slots.filter((s) => s.period === group.period),
  }))

  return (
    <div className="space-y-4">
      <Group {...morning} onSelect={onSelect} />
      <div className="hatched flex items-center justify-center gap-2 rounded-lg border border-line py-3 text-sm text-muted">
        <Coffee className="size-4" aria-hidden />
        Lunch break {BREAK_START}–{BREAK_END}, no sessions
      </div>
      <Group {...afternoon} onSelect={onSelect} />

      <ul aria-label="Legend" className="flex flex-wrap gap-x-4 gap-y-2 pt-1 text-xs text-muted">
        {[
          ['Available', 'border border-ink/25 bg-white'],
          ['Selected', 'bg-accent'],
          ['Booked', 'bg-ink'],
          ['Past', 'bg-ink/10'],
          ['Break', 'hatched border border-line'],
        ].map(([label, swatch]) => (
          <li key={label} className="flex items-center gap-1.5">
            <span className={`size-3 rounded-[3px] ${swatch}`} aria-hidden />
            {label}
          </li>
        ))}
      </ul>
    </div>
  )
}
