import type { Stats } from '../../features/admin/actions'
import { useStats } from '../../features/admin/actions/queries'
import { DayChart } from '../../features/admin/ui/day'
import { Donut } from '../../features/admin/ui/donut'
import { Meter } from '../../features/admin/ui/meter'
import { Stat } from '../../features/admin/ui/stat'
import { UsageChart } from '../../features/admin/ui/usage'
import { toMinutes } from '../../features/bookings/utils/time'
import { LoadError, Loading } from '../../features/shared/ui/loading'
import { useClock } from '../../features/shared/utils/clock'

/** "34%"; "<1%" rather than "0%" when there are some. */
function pct(part: number, whole: number) {
  const share = whole ? Math.round((part / whole) * 100) : 0
  return part > 0 && share === 0 ? '<1%' : `${share}%`
}

/** /admin: how the spaces are used now and through the day, overall and per building. */
export function AdminMetrics() {
  const now = useClock()
  const { data, error, refetch } = useStats()

  return (
    <>
      <h1 className="text-4xl leading-tight">Overview</h1>
      <p className="mt-3 text-sm text-gray-500">All sites, today at {now}.</p>
      {data ? (
        <Overview stats={data} now={now} />
      ) : (
        <div className="mt-8">
          {error ? <LoadError message={error.message} onRetry={() => refetch()} /> : <Loading label="Loading stats" />}
        </div>
      )}
    </>
  )
}

function Overview({ stats: { bookings, buildings, sensors, day }, now }: { stats: Stats; now: string }) {
  const sum = (key: 'available' | 'booked' | 'checkedIn') => buildings.reduce((n, b) => n + b[key], 0)
  const inUse = sum('checkedIn')
  const spaces = sum('available') + sum('booked') + inUse
  const all = bookings.checkedIn + bookings.released + bookings.waiting + bookings.later
  // Bookings still waiting or not started could go either way, so they don't count yet.
  const settled = bookings.checkedIn + bookings.released

  return (
    <>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="In use now" value={pct(inUse, spaces)} detail={`${inUse} of ${spaces} spaces have someone checked in`} />
        <Stat
          label="Check-in rate"
          value={settled ? pct(bookings.checkedIn, settled) : '–'}
          detail={
            settled
              ? `Someone came for ${bookings.checkedIn} of the ${settled} bookings checked in or released today`
              : 'No booking has been checked in or released today'
          }
        />
        <Stat
          label="Ghost bookings"
          value={String(bookings.released)}
          detail="Released today because nobody checked in within 15 minutes"
        />
        <Stat label="Bookings today" value={String(all)} detail="Desks and meeting rooms, across all sites" />
      </div>

      {/* Same colours as the building chart: red checked in, amber booked with nobody there, grey the rest */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Donut
          title="Spaces right now"
          center={{ value: pct(inUse, spaces), label: 'In use' }}
          parts={[
            { label: 'Checked in', value: inUse, color: '#941b1b' },
            { label: 'Booked, not checked in', value: sum('booked'), color: '#d97706' },
            { label: 'Available', value: sum('available'), color: '#e5e7eb' },
          ]}
        />
        <Donut
          title="Today's bookings"
          center={{ value: String(all), label: 'Bookings' }}
          parts={[
            { label: 'Checked in', value: bookings.checkedIn, color: '#941b1b' },
            { label: 'Waiting for check-in', value: bookings.waiting, color: '#d97706' },
            { label: 'Released, nobody came', value: bookings.released, color: '#2a2e33' },
            { label: 'Not started yet', value: bookings.later, color: '#e5e7eb' },
          ]}
        />
        <Meter
          title="How spaces check in"
          part={{ label: 'Spaces with a sensor', value: sensors }}
          rest={{ label: 'Spaces with a QR code', value: spaces - sensors }}
          note="Sensors check people in on their own. QR codes are printed from the Buildings tab."
        />
      </div>

      <section className="mt-6 border border-gray-100 bg-white p-6 shadow-sm md:p-8">
        <h2 className="text-2xl">Spaces booked through the day</h2>
        <p className="mt-1 text-xs text-gray-500">
          Counted at each quarter hour, until a booking ends or is released. Hover for the number at a time.
        </p>
        <div className="mt-4">
          <DayChart data={day.map((slot) => ({ minute: toMinutes(slot.time), booked: slot.spaces }))} now={toMinutes(now)} />
        </div>
      </section>

      <section className="mt-6 border border-gray-100 bg-white p-6 shadow-sm md:p-8">
        <h2 className="text-2xl">Spaces by building, now</h2>
        <p className="mb-4 mt-1 text-xs text-gray-500">Share of each building's spaces. Hover a building for the counts.</p>
        <UsageChart buildings={buildings} />
      </section>
    </>
  )
}
