import { FlaskConical, Phone, RotateCcw, Zap } from 'lucide-react'
import Button from '../ui/Button.jsx'

export default function TestBar({ onOpenPhones, onSimulate, onReset, canSimulate, simulating }) {
  return (
    <div className="border-b border-dashed border-line bg-amber-50/50">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-1.5 px-4 py-2">
        <p className="mr-auto flex w-full items-center gap-1.5 text-[13px] font-medium text-amber-900 sm:w-auto">
          <FlaskConical className="size-3.5" aria-hidden />
          Testing mode
          {!canSimulate && <span className="font-normal text-amber-900/70">(select a time to run the race test)</span>}
        </p>
        <Button size="sm" variant="secondary" onClick={onOpenPhones}>
          <Phone className="size-3.5" aria-hidden />
          <span className="sm:hidden">Test numbers</span>
          <span className="hidden sm:inline">Test phone numbers</span>
        </Button>
        <Button size="sm" variant="secondary" onClick={onSimulate} disabled={!canSimulate || simulating}>
          <Zap className="size-3.5" aria-hidden />
          <span className="sm:hidden">{simulating ? 'Running…' : 'Race test'}</span>
          <span className="hidden sm:inline">{simulating ? 'Running test…' : 'Simulate concurrent double-booking'}</span>
        </Button>
        <Button size="sm" variant="ghost" onClick={onReset}>
          <RotateCcw className="size-3.5" aria-hidden />
          <span className="sm:hidden">Reset</span>
          <span className="hidden sm:inline">Reset demo data</span>
        </Button>
      </div>
    </div>
  )
}
