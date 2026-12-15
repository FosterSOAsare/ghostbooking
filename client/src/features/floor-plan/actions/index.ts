import { api } from '../../shared/actions/api'
import type { SpaceState } from '../../shared/data/states'

interface BuildingBase {
  id: number
  name: string
  area: string
  /** Position on the site map, in % of its width and height. */
  mapX: number
  mapY: number
  kind: 'TOWER' | 'STATION' | 'WORKSHOP' | 'MILL' | 'LAB' | 'HOUSE'
}

/** A building on the site map. */
export interface Building extends BuildingBase {
  floors: number
  spaces: number
}

export interface FloorSummary {
  id: number
  name: string
  level: number
  rooms: number
  desks: number
}

/** An open building. */
export interface BuildingWithFloors extends BuildingBase {
  /** Lowest first. */
  floors: FloorSummary[]
}

/** A desk or room on a floor plan, with its status now. */
export interface FloorSpace {
  id: number
  name: string
  type: 'DESK' | 'ROOM'
  /** Seats, for rooms only. */
  capacity: number | null
  buildingId: number
  /** Building and floor names. */
  building: string
  floorId: number
  floor: string
  status: SpaceState
  /** When the status changes; null when the space is free for the rest of the day. */
  changesAt: string | null
  /** The same in words: "Until 14:00", "All day" or "Free from 11:00". */
  description: string
  /** Spaces without a sensor use QR check-in. */
  hasSensor: boolean
  /** Your own booking on it today. Only filled in on My spaces and the check-in page. */
  yourBooking: { id: number; startAt: string; endAt: string; status: 'BOOKED' | 'CHECKED_IN' } | null
}

export const getBuildings = (signal?: AbortSignal) => api<Building[]>('/buildings', { signal })

export const getBuildingWithFloors = (buildingId: number, signal?: AbortSignal) =>
  api<BuildingWithFloors>(`/buildings/${buildingId}`, { signal })

export const getFloorSpaces = (buildingId: number, floorId: number, signal?: AbortSignal) =>
  api<FloorSpace[]>(`/buildings/${buildingId}/floors/${floorId}/spaces`, { signal })
