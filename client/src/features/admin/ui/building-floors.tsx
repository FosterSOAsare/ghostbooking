import type { Building } from '../../floor-plan/actions'
import { useBuildingWithFloors } from '../../floor-plan/actions/queries'
import { LoadError, Loading } from '../../shared/ui/loading'
import { BuildingSelect } from './building-select'
import { FloorTable } from './floor'

interface Props {
  building: Building
  /** Every building, for the dropdown on phones. */
  buildings: Building[]
  onSelect: (id: number) => void
  onQr: (spaceId: number) => void
}

/** A building's floors, lowest first, each with its rooms and desks. */
export function BuildingFloors({ building, buildings, onSelect, onQr }: Props) {
  const { data, error, refetch } = useBuildingWithFloors(building.id)

  return (
    // At least a screen tall on phones, so there is room to scroll there while the new floors load.
    <div className="relative scroll-mt-24 space-y-6 max-md:min-h-dvh">
      <BuildingSelect buildings={buildings} selectedId={building.id} onSelect={onSelect} />
      <div className="max-md:sr-only">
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
