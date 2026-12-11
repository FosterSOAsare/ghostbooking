import { stateStyles, type SpaceState } from '../../shared/data/states'

const order: SpaceState[] = ['FREE', 'BOOKED', 'OCCUPIED', 'NO_SHOW', 'UNKNOWN', 'UNAVAILABLE']

export function Legend({ counts }: { counts: Record<SpaceState, number> }) {
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-3">
      {order.map((state) => (
        <li key={state} className="flex items-center gap-2">
          <span className={`h-3.5 w-3.5 ${stateStyles[state].className}`} />
          <span className="eyebrow text-gray-700">{stateStyles[state].label}</span>
          <span className="text-xs tabular-nums text-gray-400">{counts[state]}</span>
        </li>
      ))}
      <li className="flex items-center gap-2">
        <span className="border border-gray-500 px-0.5 text-[8px] font-bold tracking-widest text-gray-500">QR</span>
        <span className="eyebrow text-gray-700">No sensor · QR check-in</span>
      </li>
    </ul>
  )
}
