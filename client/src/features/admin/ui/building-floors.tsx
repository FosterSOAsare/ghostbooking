import type { Building } from '../../floor-plan/actions'
import { useBuildingWithFloors } from '../../floor-plan/actions/queries'
import { LoadError, Loading } from '../../shared/ui/loading'
import { FloorTable } from './floor'

/** A building's floors, lowest first, each with its rooms and desks. */
export function BuildingFloors({ building, onQr }: { building: Building; onQr: (spaceId: number) => void }) {
  const { data, error, refetch } = useBuildingWithFloors(building.id)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl">{building.name}</h2>
        <p className="eyebrow mt-1 text-gray-400">{building.area}</p>
      </div>
      {data ? (
        data.floors.map((floor) => <FloorTable key={floor.id} buildingId={building.id} floor={floor} onQr={onQr} />)
      ) : error ? (
        <LoadError message={error.message} onRetry={() => refetch()} />
      ) : (
        <Loading label="Loading floors" />
      )}
    </div>
  )
}
