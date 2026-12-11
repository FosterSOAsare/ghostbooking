import { buildings } from '../../shared/data/buildings'

interface Props {
  selectedId: string
  onSelect: (id: string) => void
}

const spacesIn = (b: (typeof buildings)[number]) => b.floors.flatMap((f) => f.spaces)

/** Every building, with how many of its spaces still need a QR code. */
export function BuildingPicker({ selectedId, onSelect }: Props) {
  return (
    <nav aria-label="Buildings" className="flex flex-col gap-2 self-start">
      {buildings.map((b) => {
        const active = b.id === selectedId
        const missing = spacesIn(b).filter((s) => !s.sensor).length
        return (
          <button
            key={b.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(b.id)}
            className={`relative border px-5 py-4 text-left transition-colors ${
              active ? 'border-primary/40 bg-primary/5' : 'border-gray-200 bg-white hover:bg-gray-50'
            }`}
          >
            {active && <span className="absolute inset-y-0 left-0 w-1 bg-primary" />}
            <span className={`block font-marcellus text-lg ${active ? 'text-primary' : 'text-gray-900'}`}>{b.name}</span>
            <span className="eyebrow mt-1 block text-gray-400">
              {b.floors.length} floors · {spacesIn(b).length} spaces
            </span>
            {missing > 0 && <span className="mt-1 block text-xs text-amber-700">{missing} need a QR code</span>}
          </button>
        )
      })}
    </nav>
  )
}
