import { useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Button from '../ui/Button.jsx'
import { formatDayNumber, formatLongDate, formatMonth, formatWeekday } from '../../utils/timeUtils.js'

export default function DatePicker({ dates, selected, onSelect, freeCounts }) {
  const strip = useRef(null)

  // Keep the chosen day visible without scrolling the page itself.
  useEffect(() => {
    const container = strip.current
    const button = container?.querySelector('[aria-pressed="true"]')
    if (!button) return
    const left = button.offsetLeft - container.offsetLeft
    if (left < container.scrollLeft || left + button.offsetWidth > container.scrollLeft + container.clientWidth) {
      container.scrollTo({ left: left - 8, behavior: 'smooth' })
    }
  }, [selected])

  const scroll = (direction) => strip.current?.scrollBy({ left: direction * 320, behavior: 'smooth' })

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight">{formatLongDate(selected)}</h2>
        <div className="hidden gap-1 sm:flex">
          <Button size="sm" variant="secondary" onClick={() => scroll(-1)} aria-label="Earlier dates"><ChevronLeft className="size-4" /></Button>
          <Button size="sm" variant="secondary" onClick={() => scroll(1)} aria-label="Later dates"><ChevronRight className="size-4" /></Button>
        </div>
      </div>

      <div ref={strip} className="no-scrollbar flex snap-x gap-2 overflow-x-auto p-1 -m-1">
        {dates.map((dateKey, index) => {
          const active = dateKey === selected
          const free = freeCounts[dateKey]
          const showMonth = index === 0 || dateKey.endsWith('-01')
          return (
            <button
              key={dateKey}
              type="button"
              data-date={dateKey}
              aria-pressed={active}
              aria-label={`${formatLongDate(dateKey)}, ${free} free`}
              onClick={() => onSelect(dateKey)}
              className={`flex w-[4.5rem] shrink-0 snap-start flex-col items-center rounded-xl border py-2.5 transition-colors ${active ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink/40'}`}
            >
              <span className={`text-xs ${active ? 'text-white/70' : 'text-muted'}`}>
                {index === 0 ? 'Today' : formatWeekday(dateKey)}
              </span>
              <span className="text-xl font-semibold tabular-nums">{formatDayNumber(dateKey)}</span>
              <span className={`text-[11px] ${active ? 'text-white/70' : 'text-muted'}`}>
                {showMonth ? `${formatMonth(dateKey)}, ` : ''}{free ? `${free} free` : 'none'}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
