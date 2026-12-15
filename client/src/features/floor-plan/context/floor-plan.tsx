import type { UseQueryResult } from '@tanstack/react-query'
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import type { BuildingWithFloors, FloorSpace, FloorSummary } from '../actions'
import { useBuildingWithFloors, useFloorSpaces } from '../actions/queries'

export interface FloorPlan {
  buildingId: number | null
  buildingQuery: UseQueryResult<BuildingWithFloors>
  building: BuildingWithFloors | null
  /** From ?floor=, or the building's first floor. */
  floor: FloorSummary | null
  spacesQuery: UseQueryResult<FloorSpace[]>
  /** The space open in the drawer. */
  space: FloorSpace | null
  openBuilding: (id: number | null) => void
  openFloor: (id: number | null) => void
  openSpace: (id: number | null) => void
  book: (space: FloorSpace) => void
}

const FloorPlanContext = createContext<FloorPlan | null>(null)

/** The map page's state: building and floor in the URL (so a refresh keeps the view), the open space, and their fetches. */
export function FloorPlanProvider({ children }: { children: ReactNode }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [spaceId, setSpaceId] = useState<number | null>(null)
  const navigate = useNavigate()

  // fetch building together with the floors
  const buildingId = Number(searchParams.get('building')) || null
  const buildingQuery = useBuildingWithFloors(buildingId)
  const building = buildingQuery.data ?? null

  // find the floor in the URL, or the first floor and fetch the spaces for it
  const floorParam = Number(searchParams.get('floor'))
  const floor = building ? (building.floors.find((f) => f.id === floorParam) ?? building.floors[0] ?? null) : null
  const spacesQuery = useFloorSpaces(building?.id ?? null, floor?.id ?? null)
  const space = spacesQuery.data?.find((s) => s.id === spaceId) ?? null

  const openBuilding = useCallback(
    (id: number | null) => {
      setSearchParams(id ? { building: String(id) } : {})
      setSpaceId(null)
    },
    [setSearchParams],
  )

  const openFloor = useCallback(
    (id: number | null) => {
      if (!buildingId) return
      setSearchParams(id ? { building: String(buildingId), floor: String(id) } : { building: String(buildingId) })
      setSpaceId(null)
    },
    [buildingId, setSearchParams],
  )

  // Booking happens on the bookings page, which opens its modal from ?space=&building=&floor=
  const book = useCallback(
    (s: FloorSpace) => navigate(`/bookings?space=${s.id}&building=${s.buildingId}&floor=${s.floorId}`),
    [navigate],
  )

  const value = useMemo(
    () => ({
      buildingId,
      buildingQuery,
      building,
      floor,
      spacesQuery,
      space,
      openBuilding,
      openFloor,
      openSpace: setSpaceId,
      book,
    }),
    [buildingId, buildingQuery, building, floor, spacesQuery, space, openBuilding, openFloor, book],
  )

  return <FloorPlanContext.Provider value={value}>{children}</FloorPlanContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useFloorPlan(): FloorPlan {
  const floorPlan = useContext(FloorPlanContext)
  if (!floorPlan) throw new Error('useFloorPlan must be used inside <FloorPlanProvider>')
  return floorPlan
}
