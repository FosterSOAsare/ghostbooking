import { bookedThroughDay, bookingSplit, buildingStats, checkInRate, siteStats } from '../../features/admin/data/metrics'
import { DayChart } from '../../features/admin/ui/day'
import { Donut } from '../../features/admin/ui/donut'
import { Meter } from '../../features/admin/ui/meter'
import { Stat } from '../../features/admin/ui/stat'
import { UsageChart } from '../../features/admin/ui/usage'
import { now } from '../../features/shared/data/availability'
import { todaysBookings } from '../../features/shared/data/bookings'

const nowMinutes = Number(now.slice(0, 2)) * 60 + Number(now.slice(3))

const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0)

/** /admin: how the spaces are used now and through the day, overall and per building. */
export function AdminMetrics() {
  const all = todaysBookings()
  const { started, checkedIn } = checkInRate(all)
  const { spaces, counts, sensors } = siteStats()
  const split = bookingSplit(all)

  return (
    <>
      <h1 className="text-4xl leading-tight">Overview</h1>
      <p className="mt-3 text-sm text-gray-500">All sites, today at {now}.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="In use now"
          value={`${pct(counts.CHECKED_IN, spaces)}%`}
          detail={`${counts.CHECKED_IN} of ${spaces} spaces have someone checked in`}
        />
        <Stat
          label="Check-in rate"
          value={`${pct(checkedIn, started)}%`}
          detail={`${checkedIn} of ${started} bookings that have started were checked in`}
        />
        <Stat
          label="Waiting for check-in"
          value={String(counts.BOOKED)}
          detail="Booked now with nobody there yet. Released if nobody checks in within 15 minutes."
        />
        <Stat label="Bookings today" value={String(all.length)} detail="Desks and meeting rooms, across all sites" />
      </div>

      {/* Same colours as the building chart: red checked in, amber booked with nobody there, grey the rest */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Donut
          title="Spaces right now"
          center={{ value: `${pct(counts.CHECKED_IN, spaces)}%`, label: 'In use' }}
          parts={[
            { label: 'Checked in', value: counts.CHECKED_IN, color: '#941b1b' },
            { label: 'Booked, not checked in', value: counts.BOOKED, color: '#d97706' },
            { label: 'Available', value: counts.AVAILABLE, color: '#e5e7eb' },
          ]}
        />
        <Donut
          title="Today's bookings"
          center={{ value: String(all.length), label: 'Bookings' }}
          parts={[
            { label: 'Checked in', value: split.checkedIn, color: '#941b1b' },
            { label: 'Waiting for check-in', value: split.waiting, color: '#d97706' },
            { label: 'Not started yet', value: split.later, color: '#e5e7eb' },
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
        <p className="mt-1 text-xs text-gray-500">Every booking today, counted at each quarter hour. Hover for the number at a time.</p>
        <div className="mt-4">
          <DayChart data={bookedThroughDay(all)} now={nowMinutes} />
        </div>
      </section>

      <section className="mt-6 border border-gray-100 bg-white p-6 shadow-sm md:p-8">
        <h2 className="text-2xl">Spaces by building, now</h2>
        <p className="mb-4 mt-1 text-xs text-gray-500">Share of each building's spaces. Hover a building for the counts.</p>
        <UsageChart stats={buildingStats()} />
      </section>
    </>
  )
}
