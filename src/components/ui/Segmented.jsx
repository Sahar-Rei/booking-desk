/** Small segmented control used for view, tab and status switching. */
export default function Segmented({ label, options, value, onChange, className = '' }) {
  return (
    <div role="group" aria-label={label} className={`inline-flex rounded-lg bg-ink/5 p-0.5 ${className}`}>
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 sm:px-3 text-[13px] font-medium whitespace-nowrap transition-all ${active ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'}`}
          >
            {option.icon && <option.icon className="size-3.5" aria-hidden />}
            {option.label}
            {option.count !== undefined && <span className="text-muted tabular-nums">{option.count}</span>}
          </button>
        )
      })}
    </div>
  )
}
