import { useSearchParams } from 'react-router'
import type { FloorSpace } from '../../floor-plan/actions'
import type { SpaceState } from '../../shared/data/states'
import { useAuth } from '../../shared/context/auth'
import { LoadError, Loading } from '../../shared/ui/loading'
import { hhmm, useClock } from '../../shared/utils/clock'
import type { SpaceStats } from '../actions'
import { useSpacesWithStatus, useSpaceStats, useYourBookings } from '../actions/queries'
import { StatusFilters } from './filters'
import { SpaceRow } from './space'

// ?status= values, and the count each chip shows from the stats.
const allFilters: { value: string | null; status: SpaceState | null; label: string; count: (s: SpaceStats) => number }[] = [
  { value: null, status: null, label: 'All', count: (s) => s.all },
  { value: 'available', status: 'AVAILABLE', label: 'Currently free', count: (s) => s.available },
  { value: 'booked', status: 'BOOKED', label: 'Currently booked', count: (s) => s.booked },
  { value: 'checked-in', status: 'CHECKED_IN', label: 'Checked in', count: (s) => s.checkedIn },
]

const pageButton =
  'cursor-pointer border border-gray-300 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-700 transition-colors hover:border-primary hover:text-primary disabled:cursor-default disabled:opacity-40 disabled:hover:border-gray-300 disabled:hover:text-gray-700'

interface Props {
  /** Lists only the spaces this person has booked today. */
  username?: string
  /** Shows a Book button on free spaces. */
  onBook?: (space: FloorSpace) => void
}

/** Spaces with their status now, a page at a time. ?status= and ?page= keep the view on a refresh. */
export function SpaceList({ username, onBook }: Props) {
  const [searchParams, setSearchParams] = useSearchParams()
  // My spaces are all booked by you, so "Currently free" makes no sense there.
  const filters = username ? allFilters.filter((f) => f.status !== 'AVAILABLE') : allFilters
  const filter = filters.find((f) => f.value === searchParams.get('status')) ?? filters[0]
  // ?page= counts from 1 for people; the server counts from 0.
  const page = Math.max(Number(searchParams.get('page')) || 1, 1)

  const { data, error, refetch, isPlaceholderData } = useSpacesWithStatus(
    username ?? null,
    filter.status,
    page - 1,
  )
  const { data: stats } = useSpaceStats(username ?? null)

  const { user } = useAuth()
  const { data: yourBookings } = useYourBookings(user?.username ?? null)
  const now = useClock()
  // In everyone's list, a space you booked gets your booking on it, until it is over.
  const withYours = (space: FloorSpace) => {
    const yours = username ? null : yourBookings?.get(space.id)
    return yours && hhmm.format(new Date(yours.endAt)) > now ? { ...space, yourBooking: yours } : space
  }

  const setParams = (status: string | null, nextPage: number) =>
    setSearchParams(
      (params) => {
        if (status === null) params.delete('status')
        else params.set('status', status)
        if (nextPage === 1) params.delete('page')
        else params.set('page', String(nextPage))
        return params
      },
      { replace: true },
    )

  return (
    // At least a screen tall on phones, so there is room to scroll back up to a shorter list.
    <section className="max-md:min-h-dvh">
      <StatusFilters
        filters={filters.map((f) => ({ value: f.value, label: f.label, count: stats && f.count(stats) }))}
        value={filter.value}
        onChange={(value) => setParams(value, 1)}
      />

      {!data ? (
        <div className="mt-6">
          {error ? (
            <LoadError message={error.message} onRetry={() => refetch()} />
          ) : (
            <Loading label="Loading spaces" />
          )}
        </div>
      ) : data.spaces.length === 0 ? (
        <div className="mt-6 border border-dashed border-gray-300 p-4 text-center sm:p-8 text-sm text-gray-500">
          {username && !filter.status
            ? 'You have no spaces booked today. Book a free one from All spaces or the map.'
            : 'No spaces match this filter.'}
        </div>
      ) : (
        <>
          <ul className={`mt-6 grid gap-3 transition-opacity md:grid-cols-2 ${isPlaceholderData ? 'opacity-60' : ''}`}>
            {data.spaces.map((space) => (
              <SpaceRow key={space.id} space={withYours(space)} onBook={onBook} />
            ))}
          </ul>

          {data.totalPages > 1 && (
            <nav className="mt-6 flex items-center justify-between gap-3" aria-label="Pages">
              <button
                type="button"
                className={pageButton}
                disabled={page <= 1}
                onClick={() => setParams(filter.value, page - 1)}
              >
                Previous
              </button>
              <p className="eyebrow text-center text-gray-400">
                Page {data.page + 1} of {data.totalPages} · {data.total} spaces
              </p>
              <button
                type="button"
                className={pageButton}
                disabled={page >= data.totalPages}
                onClick={() => setParams(filter.value, page + 1)}
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  )
}
