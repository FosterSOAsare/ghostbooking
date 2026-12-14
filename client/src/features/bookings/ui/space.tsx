import type { FloorSpace } from '../../floor-plan/actions'
import { stateStyles } from '../../shared/data/states'

/** One space on the bookings page: what and where it is, its status now and when that changes. */
export function SpaceRow({ space, onBook }: { space: FloorSpace; onBook: (space: FloorSpace) => void }) {
  const style = stateStyles[space.status]
  const kind = space.type === 'ROOM' ? `Room · ${space.capacity} seats` : 'Desk'

  return (
    <li className="flex flex-col gap-4 border border-gray-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md md:flex-row md:items-center">
      <div className="flex-1">
        <p className="flex items-center gap-2 font-marcellus text-lg text-gray-900">
          {space.name}
          {!space.hasSensor && (
            <span className="border border-gray-400 px-0.5 font-sans text-[8px] font-bold tracking-widest text-gray-500">QR</span>
          )}
        </p>
        <p className="text-xs text-gray-500">
          {kind} · {space.building} · {space.floor}
        </p>
      </div>

      <p className="text-sm font-semibold text-gray-900">{space.description}</p>
      {space.status === 'AVAILABLE' ? (
        <button
          type="button"
          onClick={() => onBook(space)}
          className="cursor-pointer self-start bg-primary px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black md:self-center"
        >
          Book
        </button>
      ) : (
        <span className={`eyebrow self-start px-3 py-1.5 md:self-center ${style.className}`}>{style.label}</span>
      )}
    </li>
  )
}
