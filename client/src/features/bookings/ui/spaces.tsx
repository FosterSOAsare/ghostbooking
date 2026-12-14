import { useSearchParams } from 'react-router'
import type { FloorSpace } from '../../floor-plan/actions'
import type { SpaceState } from '../../shared/data/states'
import { LoadError, Loading } from '../../shared/ui/loading'
import type { SpaceStats } from '../actions'
import { useSpacesWithStatus, useSpaceStats } from '../actions/queries'
import { SpaceRow } from './space'

// ?status= values, and the count each chip shows from the stats.
const filters: { value: string | null; status: SpaceState | null; label: string; count: (s: SpaceStats) => number }[] = [
  { value: null, status: null, label: 'All', count: (s) => s.all },
  { value: 'available', status: 'AVAILABLE', label: 'Currently free', count: (s) => s.available },
  { value: 'booked', status: 'BOOKED', label: 'Currently booked', count: (s) => s.booked },
  { value: 'checked-in', status: 'CHECKED_IN', label: 'Checked in', count: (s) => s.checkedIn },
]

const chip = (active: boolean) =>
  `flex cursor-pointer items-center gap-2 border px-3.5 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${
    active ? 'border-primary bg-primary text-white' : 'border-gray-200 bg-white text-gray-600 hover:border-primary hover:text-primary'
  }`
const countClass = (active: boolean) => `tabular-nums ${active ? 'text-white/70' : 'text-gray-400'}`
const pageButton =
  'cursor-pointer border border-gray-300 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-700 transition-colors hover:border-primary hover:text-primary disabled:cursor-default disabled:opacity-40 disabled:hover:border-gray-300 disabled:hover:text-gray-700'

/** Every space with its status now, a page at a time. ?status= and ?page= keep the view on a refresh. */
export function SpaceList({ onBook }: { onBook: (space: FloorSpace) => void }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const filter = filters.find((f) => f.value === searchParams.get('status')) ?? filters[0]
  // ?page= counts from 1 for people; the server counts from 0.
  const page = Math.max(Number(searchParams.get('page')) || 1, 1)

  const { data, error, refetch, isPlaceholderData } = useSpacesWithStatus(filter.status, page - 1)
  const { data: stats } = useSpaceStats()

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
    <section>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {filters.map((f) => {
          const active = f === filter
          return (
            <button
              key={f.label}
              type="button"
              aria-pressed={active}
              onClick={() => setParams(f.value, 1)}
              className={chip(active)}
            >
              {f.label}
              {stats && <span className={countClass(active)}>{f.count(stats)}</span>}
            </button>
          )
        })}
      </div>

      {!data ? (
        <div className="mt-6">
          {error ? (
            <LoadError message={error.message} onRetry={() => refetch()} />
          ) : (
            <Loading label="Loading spaces" />
          )}
        </div>
      ) : data.spaces.length === 0 ? (
        <div className="mt-6 border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
          No spaces match this filter.
        </div>
      ) : (
        <>
          <ul className={`mt-6 grid gap-3 transition-opacity md:grid-cols-2 ${isPlaceholderData ? 'opacity-60' : ''}`}>
            {data.spaces.map((space) => (
              <SpaceRow key={space.id} space={space} onBook={onBook} />
            ))}
          </ul>

          {data.totalPages > 1 && (
            <nav className="mt-6 flex items-center justify-between" aria-label="Pages">
              <button
                type="button"
                className={pageButton}
                disabled={page <= 1}
                onClick={() => setParams(filter.value, page - 1)}
              >
                Previous
              </button>
              <p className="eyebrow text-gray-400">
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
