import { stateStyles } from '../../shared/data/states'
import { hhmm, useClock } from '../../shared/utils/clock'
import type { Sensor } from '../actions'
import { bookingAt } from '../utils/reading'

const toTime = (at: string) => hhmm.format(new Date(at))

interface Props {
  floor: string
  sensors: Sensor[]
  onSimulate: (sensor: Sensor) => void
}

/** One floor's sensors: the space, its bookings today, and a button to simulate a reading if it is taken now. Two columns on phones. */
export function SensorTable({ floor, sensors, onSimulate }: Props) {
  const now = useClock()

  return (
    <section className="border border-gray-100 bg-white shadow-sm">
      <div className="flex items-baseline justify-between gap-4 border-b border-gray-100 px-6 py-4">
        <h3 className="text-xl">{floor}</h3>
        <p className="eyebrow text-gray-400">
          {sensors.length} {sensors.length === 1 ? 'sensor' : 'sensors'}
        </p>
      </div>

      <table className="block w-full text-left text-sm md:table">
        <thead className="hidden md:table-header-group">
          <tr className="eyebrow text-gray-400">
            <th className="px-6 py-3 font-bold">Sensor</th>
            <th className="px-6 py-3 font-bold">Space</th>
            <th className="px-6 py-3 font-bold">Bookings today</th>
            <th className="px-6 py-3 font-bold">Last reading</th>
            <th className="px-6 py-3">
              <span className="sr-only">Simulate a reading</span>
            </th>
          </tr>
        </thead>
        <tbody className="block md:table-row-group">
          {sensors.map((sensor) => {
            const current = bookingAt(sensor, now)
            const style = stateStyles[current?.status ?? 'AVAILABLE']
            return (
              <tr key={sensor.deviceId} className="grid grid-cols-2 border-t border-gray-100 py-3 align-top first:border-t-0 md:table-row md:py-0 md:first:border-t">
                <td className="block px-6 py-2 md:table-cell md:py-3">
                  <span className="block whitespace-nowrap font-mono text-xs text-gray-900">{sensor.deviceId}</span>
                  {sensor.battery !== null && (
                    <span className={`mt-1 block text-xs ${sensor.battery < 20 ? 'text-primary' : 'text-gray-500'}`}>
                      Battery {sensor.battery}%
                    </span>
                  )}
                </td>
                <td className="block px-6 py-2 md:table-cell md:py-3">
                  <span className="block whitespace-nowrap font-marcellus text-base text-gray-900">
                    {sensor.spaceType === 'ROOM' ? 'Room' : 'Desk'} {sensor.spaceName}
                  </span>
                  <span className={`eyebrow mt-1 inline-block whitespace-nowrap px-2 py-1 ${style.className}`}>{style.label}</span>
                </td>
                <td className="block space-y-2 px-6 py-2 text-gray-600 md:table-cell md:py-3">
                  {sensor.bookings.length === 0 && <span className="text-xs text-gray-400">No bookings</span>}
                  {sensor.bookings.map((booking) => (
                    <div key={booking.id}>
                      <span className="block text-gray-900">{booking.username}</span>
                      <span className="block text-xs">
                        {toTime(booking.startAt)}–{toTime(booking.endAt)} ·{' '}
                        {booking.checkedInAt
                          ? `Checked in by ${booking.checkInSource === 'SENSOR' ? 'sensor' : 'QR code'} at ${toTime(booking.checkedInAt)}`
                          : 'Not checked in'}
                      </span>
                      {booking.awaySince && (
                        <span className="block text-xs font-semibold text-primary">Away since {toTime(booking.awaySince)}</span>
                      )}
                    </div>
                  ))}
                </td>
                <td className="block px-6 py-2 text-xs md:table-cell md:py-3">
                  {sensor.lastSeenAt ? (
                    <>
                      <span className="block text-gray-900">{sensor.occupied ? 'Presence' : 'No presence'}</span>
                      <span className="mt-1 block text-gray-500">at {toTime(sensor.lastSeenAt)}</span>
                    </>
                  ) : (
                    <span className="text-gray-400">No reading yet</span>
                  )}
                </td>
                <td className={`col-span-2 px-6 py-2 md:table-cell md:py-3 md:text-right ${current ? 'block' : 'hidden'}`}>
                  {current && (
                    <button
                      type="button"
                      onClick={() => onSimulate(sensor)}
                      className="cursor-pointer whitespace-nowrap bg-primary px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black"
                    >
                      Simulate reading
                    </button>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
