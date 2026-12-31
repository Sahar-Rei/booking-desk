import { useId } from 'react'
import { formatLocal, toLocalDigits } from '../../utils/phone.js'

/** Controlled input. `value` is the 9 digits after +998. */
export default function PhoneInput({ value, onChange, error, label = 'Phone number', ...props }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <div
        className={`flex h-11 items-center rounded-lg border bg-white transition-colors focus-within:border-accent focus-within:ring-3 focus-within:ring-accent/15 ${error ? 'border-rose-400' : 'border-line'}`}
      >
        <span className="border-r border-line px-3 text-sm text-muted tabular-nums">+998</span>
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="90 123 45 67"
          value={formatLocal(value)}
          onChange={(event) => onChange(toLocalDigits(event.target.value))}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="h-full w-full min-w-0 rounded-r-lg bg-transparent px-3 text-base tabular-nums outline-none placeholder:text-muted/50 sm:text-sm"
          {...props}
        />
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-[13px] text-rose-700">{error}</p>}
    </div>
  )
}
