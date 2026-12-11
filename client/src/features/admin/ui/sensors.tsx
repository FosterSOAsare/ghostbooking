import { currentBooking, isCheckedIn, stateOf } from '../../shared/data/availability'
import type { Floor } from '../../shared/data/floors'
import { stateStyles } from '../../shared/data/states'
import { lastReading, sensorsWithBooking } from '../data/sensors'

interface Props {
  floor: Floor
  onSimulate: (spaceId: string) => void
}

/** The sensors on one floor whose space has a booking now: the space, the booking, and a button to simulate a reading. */
export function SensorTable({ floor, onSimulate }: Props) {
  const withSensor = sensorsWithBooking(floor.spaces)
  if (withSensor.length === 0) return null

  return (
    <section className="border border-gray-100 bg-white shadow-sm">
      <div className="flex items-baseline justify-between gap-4 border-b border-gray-100 px-6 py-4">
        <h3 className="text-xl">{floor.name}</h3>
        <p className="eyebrow text-gray-400">{withSensor.length} sensors</p>
      </div>

      <table className="w-full text-left text-sm">
        <thead>
          <tr className="eyebrow text-gray-400">
            <th className="px-6 py-3 font-bold">Sensor</th>
            <th className="px-6 py-3 font-bold">Space</th>
            <th className="px-6 py-3 font-bold">Booking now</th>
            <th className="px-6 py-3 font-bold">Last reading</th>
            <th className="px-6 py-3">
              <span className="sr-only">Simulate a reading</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {withSensor.map((space) => {
            const sensor = space.sensor!
            const booking = currentBooking(space)
            const style = stateStyles[stateOf(space)]
            const reading = lastReading(space.id)
            return (
              <tr key={space.id} className="border-t border-gray-100 align-top">
                <td className="px-6 py-3">
                  <span className="block whitespace-nowrap font-mono text-xs text-gray-900">{sensor.deviceId}</span>
                  <span className={`mt-1 block text-xs ${sensor.battery < 20 ? 'text-amber-700' : 'text-gray-500'}`}>
                    Battery {sensor.battery}%
                  </span>
                  <span className="block text-xs text-gray-500">Last message {sensor.lastSeen}
                  </span>
                </td>
                <td className="px-6 py-3">
                  <span className="block whitespace-nowrap font-marcellus text-base text-gray-900">
                    {space.type === 'ROOM' ? `Room ${space.name}` : `Desk ${space.name}`}
                  </span>
                  <span className={`eyebrow mt-1 inline-block whitespace-nowrap border px-2 py-1 ${style.className}`}>{style.label}</span>
                </td>
                <td className="px-6 py-3 text-gray-600">
                  {booking ? (
                    <>
                      <span className="block text-gray-900">{booking.user}</span>
                      <span className="block text-xs">
                        {booking.time} · {isCheckedIn(booking) ? `Checked in by ${booking.checkIn.replace('Sensor', 'sensor')}` : 'Not checked in'}
                      </span>
                    </>
                  ) : (
                    <span className="text-gray-400">No booking now</span>
                  )}
                </td>
                <td className="px-6 py-3 text-xs">
                  {reading ? (
                    <>
                      <span className="block text-gray-500">{reading.message.payload.occupied ? 'Presence' : 'No presence'}</span>
                      <span className={`mt-1 block ${reading.kind === 'change' ? 'font-semibold text-primary' : 'text-gray-900'}`}>
                        {reading.result}
                      </span>
                    </>
                  ) : (
                    <span className="text-gray-400">None yet</span>
                  )}
                </td>
                <td className="px-6 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onSimulate(space.id)}
                    className="whitespace-nowrap bg-primary px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black"
                  >
                    Simulate reading
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
