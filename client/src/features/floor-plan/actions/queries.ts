import { useQuery } from '@tanstack/react-query'
import { getBuildings, getBuildingWithFloors, getFloorSpaces } from '.'

export const buildingsKey = ['buildings'] as const

export const buildingKey = (buildingId: number) => ['buildings', buildingId] as const

export const floorSpacesKey = (buildingId: number, floorId: number) =>
  ['buildings', buildingId, 'floors', floorId, 'spaces'] as const

// Buildings and floors don't change during the day, so they are fetched once.
export function useBuildings() {
  return useQuery({ queryKey: buildingsKey, queryFn: ({ signal }) => getBuildings(signal), staleTime: Infinity })
}

/** The open building with its floors. Nothing is fetched until a building is open. */
export function useBuildingWithFloors(buildingId: number | null) {
  return useQuery({
    queryKey: buildingKey(buildingId ?? 0),
    queryFn: ({ signal }) => getBuildingWithFloors(buildingId!, signal),
    enabled: buildingId !== null,
    staleTime: Infinity,
  })
}

/** The open floor's spaces with their status now. Nothing is fetched until a floor is open. */
export function useFloorSpaces(buildingId: number | null, floorId: number | null) {
  return useQuery({
    queryKey: floorSpacesKey(buildingId ?? 0, floorId ?? 0),
    queryFn: ({ signal }) => getFloorSpaces(buildingId!, floorId!, signal),
    enabled: buildingId !== null && floorId !== null,
  })
}
