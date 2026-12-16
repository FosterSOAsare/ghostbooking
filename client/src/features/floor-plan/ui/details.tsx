import { stateStyles } from '../../shared/data/states'
import type { FloorSpace } from '../actions'

export function Details({ space, onBook }: { space: FloorSpace; onBook?: () => void }) {
  const style = stateStyles[space.status]
  const kind = space.type === 'ROOM' ? `Meeting room · ${space.capacity} seats` : 'Desk'

  return (
    <aside className="border border-gray-100 bg-white p-4 sm:p-8 shadow-sm">
      <p className="eyebrow text-gray-500">{kind}</p>
      <h2 className="mt-2 text-3xl">{space.name}</h2>

      {space.type === 'ROOM' && (
        <p className="mt-3 flex items-center gap-2 text-sm text-gray-700">
          <svg viewBox="0 0 24 24" className="h-4 w-4 text-primary" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" strokeLinecap="round" />
          </svg>
          <span>
            Capacity: <span className="font-semibold text-gray-900">{space.capacity} seats</span>
          </span>
        </p>
      )}

      <p className="mt-4 flex flex-wrap items-center gap-3">
        <span className={`eyebrow inline-block px-3 py-1.5 ${style.className}`}>{style.label}</span>
        <span className="text-sm font-semibold text-gray-900">{space.description}</span>
      </p>

      <div className="mt-8 border-t border-gray-100 pt-6">
        <p className="eyebrow text-gray-500">Check-in</p>
        <p className="mt-3 text-sm text-gray-500">
          {space.hasSensor
            ? 'A sensor checks people in when they sit down.'
            : 'No sensor. People check in by scanning the QR code on the desk.'}
        </p>
      </div>

      <button
        type="button"
        onClick={onBook}
        className="mt-8 block w-full bg-primary px-7 py-4 text-center text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black"
      >
        Book this space
      </button>
    </aside>
  )
}
