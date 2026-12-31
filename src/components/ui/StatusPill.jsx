import { Ban, CheckCheck, Clock } from 'lucide-react'

const STYLES = {
  confirmed: { label: 'Confirmed', Icon: Clock, tone: 'border-blue-200 bg-blue-50 text-blue-800' },
  completed: { label: 'Completed', Icon: CheckCheck, tone: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
  cancelled: { label: 'Cancelled', Icon: Ban, tone: 'border-zinc-200 bg-zinc-100 text-zinc-600' },
}

export default function StatusPill({ status }) {
  const { label, Icon, tone } = STYLES[status]
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${tone}`}>
      <Icon className="size-3" aria-hidden />
      {label}
    </span>
  )
}
