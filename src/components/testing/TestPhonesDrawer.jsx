import Modal from '../ui/Modal.jsx'
import Button from '../ui/Button.jsx'
import { TEST_PERSONAS } from '../../services/seedData.js'
import { formatPhone } from '../../utils/phone.js'

export default function TestPhonesDrawer({ onClose, onLookup, onBookAs }) {
  return (
    <Modal side title="Test phone numbers" description="Fictional clients in the demo data." onClose={onClose}>
      <ul className="space-y-3">
        {TEST_PERSONAS.map((persona) => (
          <li key={persona.phone} className="rounded-xl border border-line p-3.5">
            <p className="text-sm font-semibold">{persona.name}</p>
            <p className="text-sm tabular-nums">{formatPhone(persona.phone)}</p>
            <p className="mt-0.5 text-[13px] text-muted">{persona.hint}</p>
            <div className="mt-3 flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => onLookup(persona)}>Open their bookings</Button>
              <Button size="sm" variant="ghost" onClick={() => onBookAs(persona)}>Book as them</Button>
            </div>
          </li>
        ))}
      </ul>
    </Modal>
  )
}
