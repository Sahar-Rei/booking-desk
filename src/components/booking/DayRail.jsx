import { DAY_TIMELINE, isBreakTime } from '../../utils/timeUtils.js'

const TONES = {
  available: 'bg-white ring-1 ring-inset ring-ink/15',
  selected: 'bg-accent',
  booked: 'bg-ink',
  past: 'bg-ink/10',
}

// The last value aligns each label so that 14:00 and 15:00 never collide.
const LABELS = [
  ['08:00', ''],
  ['11:00', '-translate-x-1/2'],
  ['14:00', '-translate-x-full'],
  ['15:00', ''],
  ['19:00', '-translate-x-full'],
]
const position = (time) => {
  const [h, m] = time.split(':').map(Number)
  return ((h + m / 60 - 8) / 11) * 100
}

/** The whole working day at a glance. Decorative: the grid below is the control. */
export default function DayRail({ statusByTime }) {
  return (
    <div aria-hidden className="select-none">
      <div className="flex h-7 gap-px">
        {DAY_TIMELINE.map((time) => (
          <span
            key={time}
            className={`flex-1 rounded-[3px] transition-colors ${isBreakTime(time) ? 'hatched bg-canvas' : TONES[statusByTime[time]]}`}
          />
        ))}
      </div>
      <div className="relative mt-1 h-4 text-[11px] text-muted tabular-nums">
        {LABELS.map(([time, align]) => (
          <span
            key={time}
            className={`absolute ${align}`}
            style={{ left: `${position(time)}%` }}
          >
            {time}
          </span>
        ))}
      </div>
    </div>
  )
}
