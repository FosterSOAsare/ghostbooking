import type { SpaceState } from './states'

// Sample state at 10:20 until the spaces API exists.

export interface Space {
  id: string
  name: string
  type: 'DESK' | 'ROOM'
  /** 'ROOMS' for meeting rooms, otherwise the id of one of the floor's desk zones. */
  zone: string
  seats?: number
  state: SpaceState
  /** One line explaining the state, e.g. "Releases at 10:25 if nobody arrives". */
  detail?: string
  /** Today's bookings in time order. The first is the current or next one. */
  bookings?: { user: string; time: string; checkIn: string }[]
  /** Set when the space cannot be booked (state UNAVAILABLE). */
  unavailable?: { reason: 'Maintenance' | 'Issue'; period: string; note: string }
  /** Spaces without a sensor use QR check-in. */
  sensor?: { deviceId: string; lastSeen: string; battery: number; rssi: number }
}

const sensor = (deviceId: string, lastSeen: string, battery = 86, rssi = -97) => ({ deviceId, lastSeen, battery, rssi })

const floor3: Space[] = [
  // Meeting rooms
  { id: 'atlas', name: 'Atlas', type: 'ROOM', zone: 'ROOMS', seats: 8, state: 'OCCUPIED', bookings: [{ user: 'Inès B.', time: '10:00-11:00', checkIn: 'Sensor at 10:02' }, { user: 'Marc D.', time: '14:00-15:30', checkIn: 'Not yet' }], sensor: sensor('room-sensor-atlas', '10:18', 91, -88) },
  { id: 'boreal', name: 'Boreal', type: 'ROOM', zone: 'ROOMS', seats: 4, state: 'UNAVAILABLE', detail: 'Cannot be booked until 14:00', unavailable: { reason: 'Maintenance', period: 'Until 14:00', note: 'Screen and projector being replaced' }, sensor: sensor('room-sensor-boreal', '10:14', 77, -92) },
  { id: 'cedar', name: 'Cedar', type: 'ROOM', zone: 'ROOMS', seats: 6, state: 'BOOKED', bookings: [{ user: 'Lucas P.', time: '11:00-12:00', checkIn: 'Not yet' }, { user: 'Inès B.', time: '15:00-16:00', checkIn: 'Not yet' }], sensor: sensor('room-sensor-cedar', '10:16', 64, -101) },
  { id: 'delta', name: 'Delta', type: 'ROOM', zone: 'ROOMS', seats: 10, state: 'FREE', bookings: [{ user: 'Design review', time: '13:00-14:00', checkIn: 'Not yet' }], sensor: sensor('room-sensor-delta', '10:19', 88, -90) },

  // Zone A: desk sensors
  { id: 'D-01', name: 'D-01', type: 'DESK', zone: 'A', state: 'OCCUPIED', bookings: [{ user: 'Léa M.', time: '09:00-17:00', checkIn: 'Sensor at 09:04' }], sensor: sensor('desk-sensor-01', '10:17') },
  { id: 'D-02', name: 'D-02', type: 'DESK', zone: 'A', state: 'OCCUPIED', bookings: [{ user: 'Hugo R.', time: '09:30-12:30', checkIn: 'Sensor at 09:41' }, { user: 'Yanis K.', time: '14:00-17:00', checkIn: 'Not yet' }], sensor: sensor('desk-sensor-02', '10:12', 81) },
  { id: 'D-03', name: 'D-03', type: 'DESK', zone: 'A', state: 'FREE', detail: 'Released at 08:45 (no-show)', sensor: sensor('desk-sensor-03', '10:15', 93) },
  { id: 'D-04', name: 'D-04', type: 'DESK', zone: 'A', state: 'NO_SHOW', detail: 'Releases at 10:25 if nobody arrives', bookings: [{ user: 'Camille T.', time: '10:10-13:00', checkIn: 'Waiting (no presence yet)' }], sensor: sensor('desk-sensor-04', '10:16', 70) },
  { id: 'D-05', name: 'D-05', type: 'DESK', zone: 'A', state: 'BOOKED', bookings: [{ user: 'Lucas P.', time: '11:00-15:00', checkIn: 'Not yet' }], sensor: sensor('desk-sensor-05', '10:11', 12) },
  { id: 'D-06', name: 'D-06', type: 'DESK', zone: 'A', state: 'OCCUPIED', bookings: [{ user: 'Sarah L.', time: '08:30-18:00', checkIn: 'Sensor at 08:36' }], sensor: sensor('desk-sensor-06', '10:19', 84) },
  { id: 'D-07', name: 'D-07', type: 'DESK', zone: 'A', state: 'UNKNOWN', detail: 'No message for 38 min. Shown as offline, not free.', bookings: [{ user: 'Malik O.', time: '09:00-17:00', checkIn: 'Sensor at 09:07' }], sensor: sensor('desk-sensor-07', '09:42', 55) },
  { id: 'D-08', name: 'D-08', type: 'DESK', zone: 'A', state: 'FREE', detail: 'Ended at 09:50: sensor saw nobody for 30 min', sensor: sensor('desk-sensor-08', '10:13', 90) },
  { id: 'D-09', name: 'D-09', type: 'DESK', zone: 'A', state: 'OCCUPIED', bookings: [{ user: 'Emma G.', time: '09:15-12:00', checkIn: 'Sensor at 09:18' }], sensor: sensor('desk-sensor-09', '10:18', 79) },
  { id: 'D-10', name: 'D-10', type: 'DESK', zone: 'A', state: 'FREE', bookings: [{ user: 'Chloé F.', time: '14:00-18:00', checkIn: 'Not yet' }], sensor: sensor('desk-sensor-10', '10:10', 82, -118) },

  // Zone B: QR check-in
  { id: 'D-11', name: 'D-11', type: 'DESK', zone: 'B', state: 'OCCUPIED', bookings: [{ user: 'Nathan D.', time: '09:00-17:30', checkIn: 'QR at 09:06' }] },
  { id: 'D-12', name: 'D-12', type: 'DESK', zone: 'B', state: 'BOOKED', bookings: [{ user: 'Jade V.', time: '10:45-16:00', checkIn: 'Not yet' }] },
  { id: 'D-13', name: 'D-13', type: 'DESK', zone: 'B', state: 'FREE', detail: 'Released at 09:15: nobody scanned the QR code' },
  { id: 'D-14', name: 'D-14', type: 'DESK', zone: 'B', state: 'OCCUPIED', bookings: [{ user: 'Tom A.', time: '08:45-12:15', checkIn: 'QR at 08:51' }, { user: 'Sofia A.', time: '13:30-17:00', checkIn: 'Not yet' }] },
  { id: 'D-15', name: 'D-15', type: 'DESK', zone: 'B', state: 'UNAVAILABLE', detail: 'Cannot be booked today', unavailable: { reason: 'Issue', period: 'All day', note: 'Broken chair reported at 08:50' } },
  { id: 'D-16', name: 'D-16', type: 'DESK', zone: 'B', state: 'NO_SHOW', detail: 'Releases at 10:23 if nobody scans in', bookings: [{ user: 'Rayan S.', time: '10:08-14:00', checkIn: 'Waiting for QR scan' }] },
  { id: 'D-17', name: 'D-17', type: 'DESK', zone: 'B', state: 'FREE', bookings: [{ user: 'Hugo R.', time: '13:00-17:00', checkIn: 'Not yet' }] },
  { id: 'D-18', name: 'D-18', type: 'DESK', zone: 'B', state: 'OCCUPIED', bookings: [{ user: 'Manon C.', time: '09:30-18:00', checkIn: 'QR at 09:33' }] },
  { id: 'D-19', name: 'D-19', type: 'DESK', zone: 'B', state: 'FREE' },
  { id: 'D-20', name: 'D-20', type: 'DESK', zone: 'B', state: 'BOOKED', bookings: [{ user: 'Louis E.', time: '11:15-17:00', checkIn: 'Not yet' }] },
]

// Floors 1 and 2 are smaller, mostly quiet floors.

const desk = (id: string, zone: string, state: Space['state'], extra: Partial<Space> = {}): Space => ({
  id, name: id, type: 'DESK', zone, state, ...extra,
})

const floor1: Space[] = [
  { id: 'agora', name: 'Agora', type: 'ROOM', zone: 'ROOMS', seats: 12, state: 'BOOKED', bookings: [{ user: 'Clara N.', time: '10:30-12:00', checkIn: 'Not yet' }], sensor: sensor('room-sensor-agora', '10:17', 90, -86) },
  { id: 'bloom', name: 'Bloom', type: 'ROOM', zone: 'ROOMS', seats: 6, state: 'FREE', sensor: sensor('room-sensor-bloom', '10:15', 83, -94) },
  desk('D-101', 'A', 'OCCUPIED', { bookings: [{ user: 'Paul B.', time: '09:00-17:00', checkIn: 'Sensor at 09:02' }], sensor: sensor('desk-sensor-101', '10:16') }),
  desk('D-102', 'A', 'FREE', { sensor: sensor('desk-sensor-102', '10:12') }),
  desk('D-103', 'A', 'FREE', { sensor: sensor('desk-sensor-103', '10:18') }),
  desk('D-104', 'A', 'OCCUPIED', { bookings: [{ user: 'Zoé H.', time: '08:45-12:30', checkIn: 'Sensor at 08:49' }], sensor: sensor('desk-sensor-104', '10:19') }),
  desk('D-105', 'A', 'FREE', { sensor: sensor('desk-sensor-105', '10:14') }),
  desk('D-106', 'A', 'BOOKED', { bookings: [{ user: 'Adam F.', time: '13:00-17:00', checkIn: 'Not yet' }], sensor: sensor('desk-sensor-106', '10:11') }),
  desk('D-107', 'A', 'FREE', { sensor: sensor('desk-sensor-107', '10:17') }),
  desk('D-108', 'A', 'FREE', { sensor: sensor('desk-sensor-108', '10:13', 14), detail: 'Sensor battery low' }),
]

const floor2: Space[] = [
  { id: 'cobalt', name: 'Cobalt', type: 'ROOM', zone: 'ROOMS', seats: 4, state: 'OCCUPIED', bookings: [{ user: 'Eva R.', time: '10:00-10:45', checkIn: 'Sensor at 10:01' }], sensor: sensor('room-sensor-cobalt', '10:19', 72, -99) },
  { id: 'dune', name: 'Dune', type: 'ROOM', zone: 'ROOMS', seats: 4, state: 'FREE', detail: 'Free until 14:00', sensor: sensor('room-sensor-dune', '10:16', 88, -91) },
  { id: 'ember', name: 'Ember', type: 'ROOM', zone: 'ROOMS', seats: 8, state: 'NO_SHOW', detail: 'Releases at 10:30 if nobody arrives', bookings: [{ user: 'Victor J.', time: '10:15-11:15', checkIn: 'Waiting (no presence yet)' }], sensor: sensor('room-sensor-ember', '10:18', 80, -95) },
  desk('D-201', 'A', 'OCCUPIED', { bookings: [{ user: 'Lina Z.', time: '09:00-18:00', checkIn: 'Sensor at 09:05' }], sensor: sensor('desk-sensor-201', '10:18') }),
  desk('D-202', 'A', 'OCCUPIED', { bookings: [{ user: 'Noah W.', time: '09:30-16:00', checkIn: 'Sensor at 09:34' }], sensor: sensor('desk-sensor-202', '10:15') }),
  desk('D-203', 'A', 'FREE', { sensor: sensor('desk-sensor-203', '10:12') }),
  desk('D-204', 'A', 'BOOKED', { bookings: [{ user: 'Alice Q.', time: '11:30-16:00', checkIn: 'Not yet' }], sensor: sensor('desk-sensor-204', '10:17') }),
  desk('D-205', 'A', 'FREE', { sensor: sensor('desk-sensor-205', '10:14') }),
  desk('D-206', 'A', 'OCCUPIED', { bookings: [{ user: 'Ethan M.', time: '08:30-17:00', checkIn: 'Sensor at 08:33' }], sensor: sensor('desk-sensor-206', '10:19') }),
  desk('D-207', 'A', 'UNAVAILABLE', { detail: 'Cannot be booked today', unavailable: { reason: 'Maintenance', period: 'All day', note: 'Desk being moved for new power sockets' }, sensor: sensor('desk-sensor-207', '10:10') }),
  desk('D-208', 'A', 'FREE', { sensor: sensor('desk-sensor-208', '10:16') }),
  desk('D-209', 'B', 'OCCUPIED', { bookings: [{ user: 'Rose K.', time: '09:00-13:00', checkIn: 'QR at 09:10' }] }),
  desk('D-210', 'B', 'FREE'),
  desk('D-211', 'B', 'FREE'),
  desk('D-212', 'B', 'BOOKED', { bookings: [{ user: 'Jules P.', time: '14:00-18:00', checkIn: 'Not yet' }] }),
]

export interface Floor {
  id: string
  name: string
  /** Desk zones on this floor, in display order. */
  zones: { id: string; label: string }[]
  spaces: Space[]
}

export const floors: Floor[] = [
  { id: '1', name: 'Floor 1', zones: [{ id: 'A', label: 'Zone A · desk sensors' }], spaces: floor1 },
  {
    id: '2',
    name: 'Floor 2',
    zones: [
      { id: 'A', label: 'Zone A · desk sensors' },
      { id: 'B', label: 'Zone B · QR check-in' },
    ],
    spaces: floor2,
  },
  {
    id: '3',
    name: 'Floor 3',
    zones: [
      { id: 'A', label: 'Zone A · desk sensors' },
      { id: 'B', label: 'Zone B · QR check-in' },
    ],
    spaces: floor3,
  },
]
