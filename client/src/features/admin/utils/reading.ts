import type { ActiveBooking } from '../../bookings/actions'
import { nextSlot } from '../../bookings/utils/time'
import { hhmm } from '../../shared/utils/clock'
import type { Sensor, Uplink, UplinkResult } from '../actions'

/** The booking that holds the space at that time: happening now, or starting by the next slot. */
export const bookingAt = (sensor: Sensor, now: string) =>
  sensor.bookings.find(
    (b) => hhmm.format(new Date(b.endAt)) > now && hhmm.format(new Date(b.startAt)) <= nextSlot(now),
  )

/** What the admin can make the sensor report, depending on the booking. */
export type ReadingChoice = 'arrived' | 'still-there' | 'left'

export const choiceLabels: Record<ReadingChoice, string> = {
  arrived: 'Person arrived',
  'still-there': 'Still there',
  left: 'Left',
}

export function choicesFor(booking?: ActiveBooking): ReadingChoice[] {
  if (!booking) return ['arrived', 'left']
  return booking.status === 'CHECKED_IN' ? ['still-there', 'left'] : ['arrived']
}

/** The message the sensor would send. Battery and signal are made up until it has sent one. */
export function toUplink(sensor: Sensor, buildingId: number, choice: ReadingChoice, receivedAt: string): Uplink {
  return {
    deviceId: sensor.deviceId,
    fCnt: (sensor.lastFCnt ?? 0) + 1,
    gatewayId: `gw-${buildingId}`,
    receivedAt,
    payload: { occupied: choice !== 'left', battery: sensor.battery ?? 90 },
    rssi: sensor.rssi ?? -85,
    snr: sensor.snr ?? 7.5,
  }
}

export const resultText: Record<UplinkResult, (username: string) => string> = {
  CHECKED_IN: (username) => `Checked in ${username}`,
  ENDED: (username) => `${username} left: booking ended, the space is free`,
  STILL_THERE: (username) => `${username} is still there`,
  NOT_ARRIVED: (username) => `Nobody there yet: ${username} is not checked in`,
  TOO_LATE: (username) => `Too late: check-in for ${username} has closed`,
  NO_BOOKING: () => 'No booking now: nothing to change',
  DUPLICATE: () => 'Duplicate message: ignored',
  OUT_OF_ORDER: () => 'Older than the last message: nothing to change',
}
