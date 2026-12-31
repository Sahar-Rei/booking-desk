import { useMemo } from 'react'
import Button from '../ui/Button.jsx'
import DatePicker from './DatePicker.jsx'
import DayRail from './DayRail.jsx'
import SlotGrid from './SlotGrid.jsx'
import { formatMediumDate } from '../../utils/timeUtils.js'

export default function BookingCalendar({ dates, selectedDate, onSelectDate, slots, freeCounts, selectedSlot, onSelectSlot, onContinue }) {
  const statusByTime = useMemo(() => Object.fromEntries(slots.map((s) => [s.time, s.status])), [slots])
  const nextFree = dates.find((d) => d > selectedDate && freeCounts[d] > 0)

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-line bg-white p-4 sm:p-6">
        <DatePicker dates={dates} selected={selectedDate} onSelect={onSelectDate} freeCounts={freeCounts} />
        <div className="my-5 border-t border-line pt-5">
          <DayRail statusByTime={statusByTime} />
        </div>
        {!freeCounts[selectedDate] && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-canvas p-3.5 text-sm">
            <p>No times left on this day.</p>
            {nextFree && (
              <Button size="sm" variant="secondary" onClick={() => onSelectDate(nextFree)}>
                Go to {formatMediumDate(nextFree)}
              </Button>
            )}
          </div>
        )}
        <SlotGrid slots={slots} onSelect={onSelectSlot} />
      </div>

      {selectedSlot && (
        <div className="animate-pop sticky bottom-3 z-30 flex items-center justify-between gap-3 rounded-xl border border-line bg-white p-3 pl-4 shadow-lg shadow-black/10">
          <p className="text-sm leading-tight">
            <span className="block font-semibold tabular-nums">{selectedSlot.time}–{selectedSlot.endTime}</span>
            <span className="text-muted">{formatMediumDate(selectedSlot.dateKey)}</span>
          </p>
          <Button onClick={onContinue}>Continue</Button>
        </div>
      )}
    </div>
  )
}
