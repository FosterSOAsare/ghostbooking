import { useSearchParams } from 'react-router'
import { useSensorCounts } from '../../features/admin/actions/queries'
import { BuildingSelect } from '../../features/admin/ui/building-select'
import { BuildingSensors } from '../../features/admin/ui/building-sensors'
import { useBuildings } from '../../features/floor-plan/actions/queries'
import { LoadError, Loading } from '../../features/shared/ui/loading'

/**
 * /admin/sensors: every sensor with its space's bookings, one building at a time. Until real sensors send data, the
 * admin sends a reading and it changes the booking the same way a real one would. ?building= is its id.
 */
export function AdminSensors() {
  return (
    <>
      <h1 className="text-3xl leading-tight sm:text-4xl">Sensors</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-gray-500">
        Every sensor, the desk or room it is on, and its bookings today. Simulate a reading to see what it does: a
        person arriving checks in a booking, and a person leaving ends one that is checked in.
      </p>
      <Buildings />
    </>
  )
}

function Buildings() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: buildings, error, refetch } = useBuildings()
  const { data: counts } = useSensorCounts()

  if (!buildings) {
    return (
      <div className="mt-8">
        {error ? <LoadError message={error.message} onRetry={() => refetch()} /> : <Loading label="Loading buildings" />}
      </div>
    )
  }
  const choose = (id: number) => setSearchParams({ building: String(id) }, { replace: true })
  const building = buildings.find((b) => b.id === Number(searchParams.get('building'))) ?? buildings[0]

  return (
    <>
      <nav aria-label="Buildings" className="mt-6 flex flex-wrap gap-2 sm:mt-8">
        {buildings.map((b) => {
          const active = b.id === building.id
          return (
            <button
              key={b.id}
              type="button"
              aria-pressed={active}
              onClick={() => choose(b.id)}
              className={`eyebrow cursor-pointer border px-4 py-2.5 transition-colors ${
                active ? 'border-primary bg-primary text-white' : 'border-gray-200 bg-white text-gray-600 hover:border-primary hover:text-primary'
              }`}
            >
              {b.name}
              {counts && ` · ${counts[b.id] ?? 0}`}
            </button>
          )
        })}
      </nav>
      {/* At least a screen tall on phones, so there is room to scroll back up while the new sensors load */}
      <div className="relative scroll-mt-24 max-md:min-h-dvh">
        <BuildingSelect buildings={buildings} selectedId={building.id} onSelect={choose} />
        <BuildingSensors key={building.id} building={building} />
      </div>
    </>
  )
}
