import type { Building } from '../../floor-plan/actions'
import { useSensorCounts } from '../actions/queries'

interface Props {
  buildings: Building[]
  selectedId: number
  onSelect: (id: number) => void
}

/** Every building, with how many of its spaces have no sensor and so need a QR code. */
export function BuildingPicker({ buildings, selectedId, onSelect }: Props) {
  const { data: sensors } = useSensorCounts()

  return (
    <nav aria-label="Buildings" className="grid grid-cols-2 gap-2 self-start md:grid-cols-3 lg:grid-cols-1">
      {buildings.map((b) => {
        const active = b.id === selectedId
        const missing = sensors ? b.spaces - (sensors[b.id] ?? 0) : 0
        return (
          <button
            key={b.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(b.id)}
            className={`relative cursor-pointer border p-4 text-left sm:px-5 transition-colors ${
              active ? 'border-primary/40 bg-primary/5' : 'border-gray-200 bg-white hover:bg-gray-50'
            }`}
          >
            {active && <span className="absolute inset-y-0 left-0 w-1 bg-primary" />}
            <span className={`block font-marcellus text-lg ${active ? 'text-primary' : 'text-gray-900'}`}>{b.name}</span>
            <span className="eyebrow mt-1 block text-gray-400">
              {b.floors} floors · {b.spaces} spaces
            </span>
            {missing > 0 && <span className="mt-1 block text-xs text-amber-700">{missing} need a QR code</span>}
          </button>
        )
      })}
    </nav>
  )
}
