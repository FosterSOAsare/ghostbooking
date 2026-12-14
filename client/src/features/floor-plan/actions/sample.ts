import { buildings as sample, type Building as SampleBuilding, type BuildingKind } from '../../shared/data/buildings'
import type { Building } from '.'

/**
 * Until the floor's spaces come from the server: the server's buildings and floors, with the sample desks and
 * rooms of the floor with the same building and floor name.
 */
export function withSampleSpaces(buildings: Building[]): SampleBuilding[] {
  return buildings.map((building) => {
    const match = sample.find((s) => s.name === building.name)
    return {
      id: String(building.id),
      name: building.name,
      area: building.area,
      x: building.mapX,
      y: building.mapY,
      kind: building.kind.toLowerCase() as BuildingKind,
      floors: building.floors.map((floor) => {
        const sampleFloor = match?.floors.find((f) => f.name === floor.name)
        return { id: String(floor.id), name: floor.name, zones: sampleFloor?.zones ?? [], spaces: sampleFloor?.spaces ?? [] }
      }),
    }
  })
}
