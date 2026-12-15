import type { ActiveBooking } from '../../bookings/actions'
import { api } from '../../shared/actions/api'

/** A sensor and the space it is on. The readings are null until its first message. */
export interface Sensor {
  deviceId: string
  spaceName: string
  spaceType: 'DESK' | 'ROOM'
  floor: string
  battery: number | null
  rssi: number | null
  snr: number | null
  lastSeenAt: string | null
  lastFCnt: number | null
  occupied: boolean | null
  /** The space's bookings now and later today, earliest first. */
  bookings: ActiveBooking[]
}

/** A sensor's message, as a LoRaWAN network server posts it. It names the device, not the space. */
export interface Uplink {
  deviceId: string
  /** Frame counter: goes up by one with each message, so the server can spot duplicates. */
  fCnt: number
  gatewayId: string
  receivedAt: string
  payload: { occupied: boolean; battery: number }
  /** Signal strength (dBm) and signal-to-noise ratio (dB). */
  rssi: number
  snr: number
}

export type UplinkResult =
  | 'CHECKED_IN'
  | 'ENDED'
  | 'STILL_THERE'
  | 'NOT_ARRIVED'
  | 'TOO_LATE'
  | 'NO_BOOKING'
  | 'DUPLICATE'
  | 'OUT_OF_ORDER'

/** A building's spaces in each status right now. */
export interface BuildingStats {
  id: number
  name: string
  available: number
  booked: number
  checkedIn: number
}

/** The dashboard's numbers. */
export interface Stats {
  /** Every booking that starts in the chosen period is in exactly one. Cancelled ones are not kept. */
  bookings: { checkedIn: number; released: number; waiting: number; later: number }
  buildings: BuildingStats[]
  /** How many spaces have a sensor. */
  sensors: number
  /** How many spaces are booked at each quarter hour of today, "08:00" to "20:00". */
  day: { time: string; spaces: number }[]
}

// All need a signed-in admin.

/** `days` counts today: 7 is today and the six days before it. */
export const getStats = (days: number, signal?: AbortSignal) => api<Stats>(`/admin/stats?days=${days}`, { signal })

export const getBuildingSensors = (buildingId: number, signal?: AbortSignal) =>
  api<Sensor[]>(`/admin/buildings/${buildingId}/sensors`, { signal })

/** How many sensors each building has, by building id. */
export const getSensorCounts = (signal?: AbortSignal) =>
  api<Record<number, number>>('/admin/sensors/counts', { signal })

export const sendUplink = (uplink: Uplink) => api<{ result: UplinkResult }>('/admin/uplinks', { body: uplink })
