import { currentBooking, isCheckedIn, now } from '../../shared/data/availability'
import { buildings } from '../../shared/data/buildings'
import type { Space } from '../../shared/data/floors'
import { checkIn, endBooking, touchSensor } from '../../shared/data/store'

// Simulated sensor readings. A real sensor would send these to the server; here the admin writes one in the
// Sensors tab and sends it, and it is matched to the space's booking at the current time.
// A booking nobody checks in to within 15 minutes is released by the booking rules, not by a sensor.

/**
 * An uplink as the LoRaWAN network server posts it to the back end (POST /uplinks). It names the device, not
 * the space: the back end looks up which space the sensor is on.
 */
export interface SensorMessage {
  deviceId: string
  /** Frame counter: goes up by one with each message. Device ID + fCnt is unique, so duplicates can be rejected. */
  fCnt: number
  /** The gateway that heard the message. */
  gatewayId: string
  receivedAt: string
  payload: { occupied: boolean; battery: number }
  /** Signal strength (dBm) and signal-to-noise ratio (dB), for the sensor health panel. */
  rssi: number
  snr: number
}

/** The sensor's space, building and floor, found from its device ID. */
function findByDevice(deviceId: string) {
  for (const building of buildings)
    for (const floor of building.floors)
      for (const space of floor.spaces) if (space.sensor?.deviceId === deviceId) return { building, floor, space }
  return null
}

// Each sensor's next frame counter. Starts at a made-up count, as if the sensor had been running for weeks.
const frameCounters = new Map<string, number>()
const nextFCnt = (deviceId: string) =>
  frameCounters.get(deviceId) ?? 1200 + [...deviceId].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 900, 0)

/** What the admin can make the sensor report, depending on the booking. */
export type ReadingChoice = 'arrived' | 'still-there' | 'left'

export const choiceLabels: Record<ReadingChoice, string> = {
  arrived: 'Person arrived',
  'still-there': 'Still there',
  left: 'Left',
}

export interface SimulatedReading {
  message: SensorMessage
  /** What the reading changed, in words. */
  result: string
  /** change: a booking was checked in or ended. none: nothing to do. */
  kind: 'change' | 'none'
}

// The last reading sent for each space, by space id.
const last = new Map<string, SimulatedReading>()

export const lastReading = (spaceId: string) => last.get(spaceId)

/**
 * Spaces with a sensor and a booking that has started: booked with nobody checked in first, then checked in.
 * Spaces with no booking now are left out, as a reading there changes nothing.
 */
export function sensorsWithBooking(spaces: Space[]) {
  const started = spaces.filter((s) => s.sensor && currentBooking(s))
  const waiting = (s: Space) => (isCheckedIn(currentBooking(s)!) ? 1 : 0)
  return started.sort((a, b) => waiting(a) - waiting(b))
}

/** Booked and waiting: the only reading is the person arriving. Checked in: still there, or gone. */
export function choicesFor(space: Space): ReadingChoice[] {
  const booking = currentBooking(space)
  if (!booking) return []
  return isCheckedIn(booking) ? ['still-there', 'left'] : ['arrived']
}

/** The message the space's sensor would send for a choice. */
export function messageFor(space: Space, choice: ReadingChoice): SensorMessage | null {
  const found = space.sensor && findByDevice(space.sensor.deviceId)
  if (!space.sensor || !found) return null
  const { deviceId, battery, rssi } = space.sensor
  // Today at the app's current time, sent in UTC as the network server would.
  const today = new Date().toISOString().slice(0, 10)
  return {
    deviceId,
    fCnt: nextFCnt(deviceId),
    gatewayId: `gw-${found.building.id}-${found.floor.id}`,
    receivedAt: new Date(`${today}T${now}:00`).toISOString().replace('.000', ''),
    payload: { occupied: choice !== 'left', battery },
    rssi,
    // Not in the sample data: worked out from rssi, so a weaker signal also has more noise.
    snr: Math.round((rssi + 105) * 0.9 * 10) / 10,
  }
}

/**
 * Applies a sensor message to the space's booking now: presence checks in a booking that is waiting;
 * no presence ends a checked-in booking, so the space is free again.
 */
export function sendReading(message: SensorMessage): SimulatedReading | null {
  const found = findByDevice(message.deviceId)
  if (!found) return null
  frameCounters.set(message.deviceId, message.fCnt + 1)
  const { space } = found
  const booking = currentBooking(space)

  let result = 'No booking now: nothing to change'
  let kind: SimulatedReading['kind'] = 'none'
  if (booking && message.payload.occupied && !isCheckedIn(booking)) {
    result = `Checked in ${booking.user}`
    kind = 'change'
    checkIn(space.id, booking.time, 'Sensor')
  } else if (booking && message.payload.occupied) {
    result = `${booking.user} is still there`
  } else if (booking && isCheckedIn(booking)) {
    result = `${booking.user} left: booking ended, the space is free`
    kind = 'change'
    endBooking(space.id, booking.time)
  } else if (booking) {
    result = `Nobody there yet: ${booking.user} is not checked in`
  }

  const reading = { message, result, kind }
  last.set(space.id, reading)
  touchSensor(space.id)
  return reading
}
