import { useSearchParams } from 'react-router'
import type { Stats } from '../../features/admin/actions'
import { useStats } from '../../features/admin/actions/queries'
import { DayChart } from '../../features/admin/ui/day'
import { Donut } from '../../features/admin/ui/donut'
import { Meter } from '../../features/admin/ui/meter'
import { PeriodFilter } from '../../features/admin/ui/period'
import { Stat } from '../../features/admin/ui/stat'
import { UsageChart } from '../../features/admin/ui/usage'
import { periods, type Period } from '../../features/admin/utils/period'
import { toMinutes } from '../../features/bookings/utils/time'
import { LoadError, Loading } from '../../features/shared/ui/loading'
import { useClock } from '../../features/shared/utils/clock'

/** "34%"; "<1%" rather than "0%" when there are some. */
function pct(part: number, whole: number) {
  const share = whole ? Math.round((part / whole) * 100) : 0
  return part > 0 && share === 0 ? '<1%' : `${share}%`
}

/** /admin: how the spaces are used now and today, and what happened to the bookings of the chosen period (?days=). */
export function AdminMetrics() {
  const now = useClock()
  const [searchParams, setSearchParams] = useSearchParams()
  const period = periods.find((p) => String(p.days) === searchParams.get('days')) ?? periods[0]
  const { data, error, refetch, isPlaceholderData } = useStats(period.days)

  const showPeriod = (next: Period) =>
    setSearchParams(next === periods[0] ? {} : { days: String(next.days) }, { replace: true })

  return (
    <>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl leading-tight sm:text-4xl">Overview</h1>
          <p className="mt-3 text-sm text-gray-500">All sites, today at {now}.</p>
        </div>
        <PeriodFilter value={period} onChange={showPeriod} />
      </div>
      {data ? (
        // Faded while the old period's numbers are still shown.
        <div className={`transition-opacity ${isPlaceholderData ? 'opacity-50' : ''}`}>
          <Overview stats={data} now={now} period={period} />
        </div>
      ) : (
        <div className="mt-8">
          {error ? <LoadError message={error.message} onRetry={() => refetch()} /> : <Loading label="Loading stats" />}
        </div>
      )}
    </>
  )
}

function Overview({
  stats: { bookings, buildings, sensors, day },
  now,
  period,
}: {
  stats: Stats
  now: string
  period: Period
}) {
  const sum = (key: 'available' | 'booked' | 'checkedIn') => buildings.reduce((n, b) => n + b[key], 0)
  const inUse = sum('checkedIn')
  const spaces = sum('available') + sum('booked') + inUse
  const all = bookings.checkedIn + bookings.released + bookings.waiting + bookings.later
  // Bookings still waiting or not started could go either way, so they don't count yet.
  const settled = bookings.checkedIn + bookings.released

  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 lg:grid-cols-4">
        <Stat label="In use now" value={pct(inUse, spaces)} detail={`${inUse} of ${spaces} spaces have someone checked in`} />
        <Stat
          label="Check-in rate"
          value={settled ? pct(bookings.checkedIn, settled) : '–'}
          detail={
            settled
              ? `Someone came for ${bookings.checkedIn} of the ${settled} bookings checked in or released ${period.inText}`
              : `No booking has been checked in or released ${period.inText}`
          }
        />
        <Stat
          label="Ghost bookings"
          value={String(bookings.released)}
          detail={`Released ${period.inText} because nobody checked in within 15 minutes`}
        />
        <Stat label="Bookings" value={String(all)} detail={`Desks and meeting rooms booked ${period.inText}`} />
      </div>

      {/* Same colours as the building chart: red checked in, amber booked with nobody there, grey the rest */}
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3 md:max-lg:[&>:last-child]:col-span-2">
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
          title={`Bookings ${period.inText}`}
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

      <section className="mt-6 border border-gray-100 bg-white p-4 shadow-sm sm:p-6 md:p-8">
        <h2 className="text-2xl">Spaces booked through today</h2>
        <p className="mt-1 text-xs text-gray-500">
          Counted at each quarter hour, until a booking ends or is released. Hover or tap for the number at a time.
        </p>
        <div className="mt-4">
          <DayChart data={day.map((slot) => ({ minute: toMinutes(slot.time), booked: slot.spaces }))} now={toMinutes(now)} />
        </div>
      </section>

      <section className="mt-6 border border-gray-100 bg-white p-4 shadow-sm sm:p-6 md:p-8">
        <h2 className="text-2xl">Spaces by building, now</h2>
        <p className="mb-4 mt-1 text-xs text-gray-500">Share of each building's spaces. Hover or tap a building for the counts.</p>
        <UsageChart buildings={buildings} />
      </section>
    </>
  )
}
