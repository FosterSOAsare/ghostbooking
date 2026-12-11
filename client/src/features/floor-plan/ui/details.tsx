import type { Space } from '../../shared/data/floors'
import { nextChange } from '../../shared/data/availability'
import { stateStyles } from '../../shared/data/states'

const rowLabel = 'eyebrow text-gray-400'

export function Details({ space, onBook }: { space: Space | null; onBook?: () => void }) {
  if (!space) {
    return (
      <aside className="border border-dashed border-gray-300 p-8 text-sm text-gray-500">
        Select a desk or room to see its booking and sensor.
      </aside>
    )
  }

  const style = stateStyles[space.state]
  // A free space may still be booked later today; only the booking happening now is shown here.
  const booking = space.state === 'FREE' ? undefined : space.bookings?.[0]
  const next = nextChange(space)
  const kind = space.type === 'ROOM' ? `Meeting room · ${space.seats} seats` : `Desk · Zone ${space.zone}`

  return (
    <aside className="border border-gray-100 bg-white p-8 shadow-sm">
      <p className="eyebrow text-gray-500">{kind}</p>
      <h2 className="mt-2 text-3xl">{space.name}</h2>

      {space.type === 'ROOM' && (
        <p className="mt-3 flex items-center gap-2 text-sm text-gray-700">
          <svg viewBox="0 0 24 24" className="h-4 w-4 text-primary" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" strokeLinecap="round" />
          </svg>
          <span>
            Capacity: <span className="font-semibold text-gray-900">{space.seats} seats</span>
          </span>
        </p>
      )}

      <p className="mt-4 flex flex-wrap items-center gap-3">
        <span className={`eyebrow inline-block px-3 py-1.5 ${style.className}`}>{style.label}</span>
        {next && <span className="text-sm font-semibold text-gray-900">{next}</span>}
      </p>
      {space.detail && <p className="mt-3 text-sm text-gray-600">{space.detail}</p>}

      {/* Unavailable: maintenance or a reported issue */}
      {space.unavailable && (
        <div className="mt-8 border-t border-gray-100 pt-6">
          <p className="eyebrow text-gray-500">Unavailable</p>
          <dl className="mt-4 grid grid-cols-[6rem_1fr] gap-y-3 text-sm">
            <dt className={rowLabel}>Reason</dt>
            <dd className="text-gray-900">{space.unavailable.reason}</dd>
            <dt className={rowLabel}>Period</dt>
            <dd className="text-gray-900">{space.unavailable.period}</dd>
            <dt className={rowLabel}>Note</dt>
            <dd className="text-gray-900">{space.unavailable.note}</dd>
          </dl>
        </div>
      )}

      {/* Booking */}
      <div className="mt-8 border-t border-gray-100 pt-6">
        <p className="eyebrow text-gray-500">Booking</p>
        {booking ? (
          <dl className="mt-4 grid grid-cols-[6rem_1fr] gap-y-3 text-sm">
            <dt className={rowLabel}>Who</dt>
            <dd className="text-gray-900">{booking.user}</dd>
            <dt className={rowLabel}>Time</dt>
            <dd className="tabular-nums text-gray-900">{booking.time}</dd>
            <dt className={rowLabel}>Check-in</dt>
            <dd className="text-gray-900">{booking.checkIn}</dd>
          </dl>
        ) : (
          <p className="mt-3 text-sm text-gray-500">No booking right now.</p>
        )}
      </div>

      {/* Sensor */}
      <div className="mt-8 border-t border-gray-100 pt-6">
        <p className="eyebrow text-gray-500">Sensor</p>
        {space.sensor ? (
          <dl className="mt-4 grid grid-cols-[6rem_1fr] gap-y-3 text-sm">
            <dt className={rowLabel}>Device</dt>
            <dd className="font-mono text-xs text-gray-900">{space.sensor.deviceId}</dd>
            <dt className={rowLabel}>Last message</dt>
            <dd className={space.state === 'UNKNOWN' ? 'font-semibold text-primary' : 'text-gray-900'}>
              {space.sensor.lastSeen}
              {space.state === 'UNKNOWN' && ' · offline'}
            </dd>
            <dt className={rowLabel}>Battery</dt>
            <dd className={space.sensor.battery < 15 ? 'font-semibold text-amber-800' : 'text-gray-900'}>
              {space.sensor.battery}%{space.sensor.battery < 15 && ' · low'}
            </dd>
            <dt className={rowLabel}>Signal</dt>
            <dd className={space.sensor.rssi < -115 ? 'font-semibold text-amber-800' : 'text-gray-900'}>
              {space.sensor.rssi} dBm{space.sensor.rssi < -115 && ' · weak'}
            </dd>
          </dl>
        ) : (
          <p className="mt-3 text-sm text-gray-500">No sensor. People check in by scanning the QR code on the desk.</p>
        )}
      </div>

      {space.unavailable ? (
        <p className="mt-8 border border-dashed border-gray-300 px-7 py-4 text-center text-[11px] font-bold uppercase tracking-widest text-gray-400">
          Not bookable
        </p>
      ) : (
        <button
          type="button"
          onClick={onBook}
          className="mt-8 block w-full bg-primary px-7 py-4 text-center text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black"
        >
          Book this space
        </button>
      )}
    </aside>
  )
}
