import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'

const FOCUSABLE = 'button:not(:disabled), input:not(:disabled), textarea, select, a[href]'

/**
 * Accessible dialog: focus trap, Escape to close, scroll lock, focus restore.
 * Bottom sheet on phones; centred card or right-hand drawer on larger screens.
 */
export default function Modal({ title, description, onClose, children, side = false }) {
  const panel = useRef(null)
  const titleId = useId()
  const closeRef = useRef(onClose)

  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const previous = document.activeElement
    const node = panel.current
    const preferred = node.querySelector('[data-autofocus]')
    ;(preferred ?? node).focus()
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeRef.current()
      if (event.key !== 'Tab') return
      const items = [...node.querySelectorAll(FOCUSABLE)]
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && (document.activeElement === first || document.activeElement === node)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
      previous?.focus?.()
    }
  }, [])

  return (
    <div className={`fixed inset-0 z-50 flex items-end justify-center ${side ? 'sm:items-stretch sm:justify-end' : 'sm:items-center sm:p-6'}`}>
      <div className="absolute inset-0 bg-ink/35" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`animate-pop relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl outline-none ${side ? 'sm:max-h-none sm:max-w-sm sm:rounded-none' : 'sm:max-w-md sm:rounded-2xl'}`}
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h2 id={titleId} className="text-base font-semibold tracking-tight">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-1 rounded-md p-1 text-muted hover:bg-ink/5 hover:text-ink">
            <X className="size-5" />
          </button>
        </header>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  )
}
