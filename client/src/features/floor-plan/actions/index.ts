import { api } from '../../shared/actions/api'

export interface FloorSummary {
  id: number
  name: string
  level: number
  spaces: number
}

export interface Building {
  id: number
  name: string
  area: string
  /** Position on the site map, in % of its width and height. */
  mapX: number
  mapY: number
  kind: 'TOWER' | 'STATION' | 'WORKSHOP' | 'MILL' | 'LAB' | 'HOUSE'
  /** Lowest first. */
  floors: FloorSummary[]
}

export const getBuildings = (signal?: AbortSignal) => api<Building[]>('/buildings', { signal })
