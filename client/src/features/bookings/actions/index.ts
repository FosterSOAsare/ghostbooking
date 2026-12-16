import type { FloorSpace } from '../../floor-plan/actions'
import { api } from '../../shared/actions/api'
import type { SpaceState } from '../../shared/data/states'
import type { BookingStatus } from '../../shared/data/statuses'

export const pageSize = 20

/** One page of spaces with their status now. */
export interface SpacePage {
  spaces: FloorSpace[]
  /** Counts from 0. */
  page: number
  totalPages: number
  /** How many spaces match the filter. */
  total: number
}

/** How many spaces are in each status right now, across the whole site or among the user's own. */
export interface SpaceStats {
  all: number
  available: number
  booked: number
  checkedIn: number
}

/** page counts from 0; no status means every space. mine keeps only those the signed-in user has booked today. */
export function getSpacesWithStatus(status: SpaceState | null, page: number, mine: boolean, signal?: AbortSignal) {
  const params = new URLSearchParams({ page: String(page), size: String(pageSize) })
  if (status) params.set('status', status)
  if (mine) params.set('mine', 'true')
  return api<SpacePage>(`/spaces/status?${params}`, { signal })
}

export const getSpaceStats = (mine: boolean, signal?: AbortSignal) =>
  api<SpaceStats>(mine ? '/spaces/stats?mine=true' : '/spaces/stats', { signal })

/** One space with where it is and the times already booked today. Who booked is not sent. */
export interface SpaceDetail {
  id: number
  name: string
  type: 'DESK' | 'ROOM'
  capacity: number | null
  hasSensor: boolean
  status: SpaceState
  changesAt: string | null
  building: { id: number; name: string }
  floor: { id: number; name: string; level: number }
  taken: { startAt: string; endAt: string }[]
}

export const getSpace = (spaceId: number, signal?: AbortSignal) => api<SpaceDetail>(`/spaces/${spaceId}`, { signal })

/** What a QR code says, as in the link: the building's id, the floor's level (0 is the ground floor), the space's name. */
export interface ScannedSpace {
  buildingId: string
  level: string
  name: string
}

/** The space in a QR code, with your own booking on it today. Needs a signed-in user. */
export const getScannedSpace = ({ buildingId, level, name }: ScannedSpace, signal?: AbortSignal) =>
  api<FloorSpace>(`/check-in/${[buildingId, level, name].map(encodeURIComponent).join('/')}`, { signal })

export interface BookingRequest {
  spaceId: number
  startAt: string
  endAt: string
}

export interface Booking {
  id: number
  spaceId: number
  spaceName: string
  spaceType: 'DESK' | 'ROOM'
  building: string
  floor: string
  username: string
  startAt: string
  endAt: string
  status: BookingStatus | 'RELEASED' | 'ENDED'
  checkedInAt: string | null
  checkInSource: 'SENSOR' | 'QR' | null
  /** Since when the sensor has seen nobody there. After 15 minutes the booking ends. */
  awaySince: string | null
}

/** Still holds its space: not released or checked out. */
export type ActiveBooking = Booking & { status: BookingStatus }

/** Everyone's active bookings today, earliest first. Needs a signed-in admin. */
export const getBookings = (signal?: AbortSignal) => api<ActiveBooking[]>('/bookings', { signal })

/** Needs a signed-in user. A time someone else already has is refused with 409. */
export const createBooking = (request: BookingRequest) => api<Booking>('/bookings', { body: request })

/** Only your own, and only before you check in. */
export const cancelBooking = (bookingId: number) => api<void>(`/bookings/${bookingId}`, { method: 'DELETE' })

/** From the start until 15 minutes after; refused with 409 otherwise. */
export const checkIn = (bookingId: number) => api<Booking>(`/bookings/${bookingId}/check-in`, { method: 'POST' })

/** Ends the booking now and frees the space. */
export const checkOut = (bookingId: number) => api<Booking>(`/bookings/${bookingId}/check-out`, { method: 'POST' })
