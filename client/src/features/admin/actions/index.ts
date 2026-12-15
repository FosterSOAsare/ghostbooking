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

// All need a signed-in admin.

export const getBuildingSensors = (buildingId: number, signal?: AbortSignal) =>
  api<Sensor[]>(`/admin/buildings/${buildingId}/sensors`, { signal })

/** How many sensors each building has, by building id. */
export const getSensorCounts = (signal?: AbortSignal) =>
  api<Record<number, number>>('/admin/sensors/counts', { signal })

export const sendUplink = (uplink: Uplink) => api<{ result: UplinkResult }>('/admin/uplinks', { body: uplink })
