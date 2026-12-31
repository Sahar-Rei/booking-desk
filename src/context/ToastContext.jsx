import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, ShieldAlert, X } from 'lucide-react'

const ToastContext = createContext(null)

const VARIANTS = {
  success: { Icon: CheckCircle2, color: 'text-emerald-600' },
  error: { Icon: AlertTriangle, color: 'text-amber-600' },
  conflict: { Icon: ShieldAlert, color: 'text-rose-600' },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), [])

  const notify = useCallback(
    (type, title, message) => {
      const id = ++nextId.current
      setToasts((list) => [...list.slice(-2), { id, type, title, message }])
      setTimeout(() => dismiss(id), type === 'success' ? 4000 : 6500)
    },
    [dismiss],
  )

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-3 z-[70] flex flex-col items-center gap-2 px-3 sm:inset-x-auto sm:right-4 sm:items-end"
      >
        {toasts.map(({ id, type, title, message }) => {
          const { Icon, color } = VARIANTS[type]
          return (
            <div
              key={id}
              role={type === 'success' ? 'status' : 'alert'}
              className="animate-pop pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-line bg-white p-3.5 shadow-lg shadow-black/5"
            >
              <Icon className={`mt-0.5 size-4.5 shrink-0 ${color}`} aria-hidden />
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-semibold">{title}</p>
                {message && <p className="mt-0.5 text-muted">{message}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismiss(id)}
                aria-label="Dismiss notification"
                className="rounded p-0.5 text-muted hover:text-ink"
              >
                <X className="size-4" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const notify = useContext(ToastContext)
  if (!notify) throw new Error('useToast must be used inside <ToastProvider>')
  return notify
}
