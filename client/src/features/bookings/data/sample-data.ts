import type { BookingStatus } from './statuses'

// Sample data until the booking API exists.

export interface Booking {
  time: string
  space: string
  zone: string
  user: string
  status: BookingStatus
  note: string
}

export const sampleBookings: Booking[] = [
  { time: '10:10–13:00', space: 'Desk D-04', zone: 'Zone A · sensor', user: 'Léa M.', status: 'BOOKED', note: 'Releases at 10:25 if nobody arrives' },
  { time: '09:00–17:30', space: 'Desk D-11', zone: 'Zone B · QR', user: 'Nathan D.', status: 'CHECKED_IN', note: 'Checked in by QR at 09:06' },
  { time: '10:00–11:00', space: 'Room Atlas', zone: '8 seats · sensor', user: 'Inès B.', status: 'CHECKED_IN', note: 'Checked in by sensor at 10:02' },
  { time: '11:00–15:00', space: 'Desk D-05', zone: 'Zone A · sensor', user: 'Lucas P.', status: 'BOOKED', note: 'Starts in 40 min' },
  { time: '08:30–10:00', space: 'Desk D-03', zone: 'Zone A · sensor', user: 'Chloé F.', status: 'RELEASED', note: 'No presence by 08:45' },
  { time: '09:00–10:00', space: 'Room Boreal', zone: '4 seats · sensor', user: 'Yanis K.', status: 'ENDED', note: 'Sensor saw nobody for 30 min' },
]

export const spaceOptions: { group: string; options: { value: string; label: string; disabled?: boolean }[] }[] = [
  {
    group: 'Meeting rooms',
    options: [
      { value: 'atlas', label: 'Atlas · 8 seats' },
      { value: 'boreal', label: 'Boreal · unavailable until 14:00', disabled: true },
      { value: 'cedar', label: 'Cedar · 6 seats' },
      { value: 'delta', label: 'Delta · 10 seats' },
    ],
  },
  {
    group: 'Desks',
    options: [
      { value: 'D-08', label: 'Desk D-08 · Zone A' },
      { value: 'D-13', label: 'Desk D-13 · Zone B (QR)' },
      { value: 'D-15', label: 'Desk D-15 · unavailable today', disabled: true },
    ],
  },
]
