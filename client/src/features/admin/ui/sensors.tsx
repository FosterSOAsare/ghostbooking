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

/**
 * One floor's sensors: the space, its bookings today, and a button to simulate a reading if it is taken now. A card for
 * each sensor on phones, four columns on tablets, a table on wider screens.
 */
export function SensorTable({ floor, sensors, onSimulate }: Props) {
  const now = useClock()

  return (
    <section className="md:border md:border-gray-100 md:bg-white md:shadow-sm">
      <div className="flex items-baseline justify-between gap-4 pb-3 md:border-b md:border-gray-100 md:px-6 md:py-4">
        <h3 className="text-xl">{floor}</h3>
        <p className="eyebrow text-gray-400">
          {sensors.length} {sensors.length === 1 ? 'sensor' : 'sensors'}
        </p>
      </div>

      <table className="block w-full text-left text-sm lg:table">
        <thead className="hidden lg:table-header-group">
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
        <tbody className="block space-y-3 md:space-y-0 lg:table-row-group">
          {sensors.map((sensor) => {
            const current = bookingAt(sensor, now)
            const style = stateStyles[current?.status ?? 'AVAILABLE']
            return (
              <tr key={sensor.deviceId} className="flex flex-col gap-3 border border-gray-100 bg-white p-4 align-top shadow-sm md:grid md:grid-cols-4 md:gap-0 md:border-x-0 md:border-b-0 md:px-0 md:py-3 md:shadow-none md:first:border-t-0 lg:table-row lg:first:border-t">
                <td className="flex items-baseline justify-between gap-3 md:block md:px-6 md:py-2 lg:table-cell lg:py-3">
                  <span className="block whitespace-nowrap font-mono text-xs text-gray-900">{sensor.deviceId}</span>
                  {sensor.battery !== null && (
                    <span className={`block text-xs md:mt-1 ${sensor.battery < 20 ? 'text-primary' : 'text-gray-500'}`}>
                      Battery {sensor.battery}%
                    </span>
                  )}
                </td>
                {/* First on a phone's card, with the status on the right */}
                <td className="flex items-center justify-between gap-3 max-md:order-first md:block md:px-6 md:py-2 lg:table-cell lg:py-3">
                  <span className="block whitespace-nowrap font-marcellus text-xl text-gray-900 md:text-base">
                    {sensor.spaceType === 'ROOM' ? 'Room' : 'Desk'} {sensor.spaceName}
                  </span>
                  <span className={`eyebrow inline-block whitespace-nowrap px-2 py-1 md:mt-1 ${style.className}`}>{style.label}</span>
                </td>
                <td
                  className={`space-y-3 text-gray-600 md:block md:space-y-2 md:px-6 md:py-2 lg:table-cell lg:py-3 ${sensor.bookings.length ? 'block' : 'hidden'}`}
                >
                  {sensor.bookings.length === 0 && <span className="text-xs text-gray-400">No bookings</span>}
                  {sensor.bookings.map((booking) => (
                    <div
                      key={booking.id}
                      className={`border-l-2 pl-3 md:border-l-0 md:pl-0 ${booking.id === current?.id ? 'border-primary' : 'border-gray-200'}`}
                    >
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
                <td className="flex items-baseline gap-1 text-xs max-md:border-t max-md:border-gray-100 max-md:pt-3 md:block md:px-6 md:py-2 lg:table-cell lg:py-3">
                  <span className="mr-auto text-gray-500 md:hidden">Last reading</span>
                  {sensor.lastSeenAt ? (
                    <>
                      <span className="block text-gray-900">{sensor.occupied ? 'Presence' : 'No presence'}</span>
                      <span className="block text-gray-500 md:mt-1">at {toTime(sensor.lastSeenAt)}</span>
                    </>
                  ) : (
                    <span className="text-gray-400">No reading yet</span>
                  )}
                </td>
                <td className={`md:col-span-4 md:px-6 md:py-2 lg:table-cell lg:py-3 lg:text-right ${current ? 'block' : 'hidden'}`}>
                  {current && (
                    <button
                      type="button"
                      onClick={() => onSimulate(sensor)}
                      className="w-full cursor-pointer whitespace-nowrap bg-primary px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black md:w-auto md:py-2"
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
