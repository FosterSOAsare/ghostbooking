import { floors as euralilleFloors, type Floor, type Space } from './floors'

// Sample buildings until the locations API exists.

/** Each building is drawn differently. */
export type BuildingKind = 'tower' | 'station' | 'workshop' | 'mill' | 'lab' | 'house'

export interface Building {
  id: string
  name: string
  area: string
  /** Position on the site canvas, in % of its width and height. */
  x: number
  y: number
  kind: BuildingKind
  floors: Floor[]
}

// Desk states as one letter each: F free, B booked, O occupied, N no-show, X unavailable, U offline sensor.
type Code = 'F' | 'B' | 'O' | 'N' | 'X' | 'U'

const names = [
  'Anaïs R.', 'Basile T.', 'Céline G.', 'Dylan M.', 'Elsa V.', 'Félix N.', 'Gaëlle P.', 'Hassan B.',
  'Iris L.', 'Jonas K.', 'Kenza D.', 'Léon S.', 'Maëlys C.', 'Nils F.', 'Océane J.', 'Pierre W.',
]

function desk(id: string, zone: string, code: Code, hasSensor: boolean, i: number): Space {
  const user = names[i % names.length]
  const base: Space = { id, name: id, type: 'DESK', zone, state: 'FREE' }
  if (hasSensor) {
    base.sensor = { deviceId: `desk-sensor-${id.toLowerCase()}`, lastSeen: code === 'U' ? '09:45' : '10:16', battery: 80, rssi: -96 }
  }
  switch (code) {
    case 'O':
      return { ...base, state: 'OCCUPIED', bookings: [{ user, time: '09:00-17:00', checkIn: hasSensor ? 'Sensor at 09:05' : 'QR at 09:05' }] }
    case 'B':
      return { ...base, state: 'BOOKED', bookings: [{ user, time: '11:00-15:00', checkIn: 'Not yet' }] }
    case 'N':
      return { ...base, state: 'NO_SHOW', detail: 'Releases at 10:25 if nobody arrives', bookings: [{ user, time: '10:10-13:00', checkIn: 'Waiting' }] }
    case 'X':
      return { ...base, state: 'UNAVAILABLE', detail: 'Cannot be booked today', unavailable: { reason: 'Maintenance', period: 'All day', note: 'Scheduled deep clean' } }
    case 'U':
      return { ...base, state: 'UNKNOWN', detail: 'No message for 35 min. Shown as offline, not free.' }
    default:
      // Some free desks are only free this morning.
      return i % 3 === 0 ? { ...base, bookings: [{ user, time: '14:00-18:00', checkIn: 'Not yet' }] } : base
  }
}

/** Desks for one zone from a pattern like "OOFBF": one letter per desk, numbered from `start`. */
function desks(prefix: string, start: number, zone: string, pattern: string, hasSensor: boolean): Space[] {
  return [...pattern].map((code, i) =>
    desk(`${prefix}-${String(start + i).padStart(3, '0')}`, zone, code as Code, hasSensor, start + i),
  )
}

// Free, booked and occupied rooms need no line: the map works out when they are next free or booked.
const roomDetail: Partial<Record<Space['state'], string>> = {
  NO_SHOW: 'Releases at 10:30 if nobody arrives',
  UNKNOWN: 'No message for 35 min. Shown as offline, not free.',
  UNAVAILABLE: 'Cannot be booked until 14:00',
}

function room(id: string, name: string, seats: number, state: Space['state']): Space {
  const now =
    state === 'OCCUPIED' || state === 'NO_SHOW'
      ? [{ user: 'Team meeting', time: '10:00-11:00', checkIn: state === 'OCCUPIED' ? 'Sensor at 10:02' : 'Waiting' }]
      : state === 'BOOKED'
        ? [{ user: 'Project review', time: '11:00-12:00', checkIn: 'Not yet' }]
        : []
  const bookable = state !== 'UNAVAILABLE' && state !== 'UNKNOWN'
  return {
    id,
    name,
    type: 'ROOM',
    zone: 'ROOMS',
    seats,
    state,
    detail: roomDetail[state],
    sensor: { deviceId: `room-sensor-${id}`, lastSeen: state === 'UNKNOWN' ? '09:45' : '10:17', battery: 85, rssi: -92 },
    ...(bookable && { bookings: [...now, { user: 'Client call', time: '15:00-16:00', checkIn: 'Not yet' }] }),
    ...(state === 'UNAVAILABLE' && {
      unavailable: { reason: 'Maintenance' as const, period: 'Until 14:00', note: 'Screen being replaced' },
    }),
  }
}

const sensorZone = { id: 'A', label: 'Zone A · desk sensors' }
const qrZone = { id: 'B', label: 'Zone B · QR check-in' }

/**
 * One floor. Zone A desks have sensors, zone B desks use QR check-in.
 * `a` and `b` are desk patterns; leave one empty for a single-zone floor.
 */
function floor(id: string, name: string, prefix: string, start: number, rooms: Space[], a: string, b = ''): Floor {
  return {
    id,
    name,
    zones: [...(a ? [sensorZone] : []), ...(b ? [qrZone] : [])],
    spaces: [...rooms, ...desks(prefix, start, 'A', a, true), ...desks(prefix, start + a.length, 'B', b, false)],
  }
}

export const buildings: Building[] = [
  {
    id: 'euralille',
    name: 'Euralille Tower',
    area: 'Euralille · Lille',
    x: 17,
    y: 33,
    kind: 'tower',
    floors: [
      ...euralilleFloors,
      floor('4', 'Floor 4', 'D', 401, [room('summit', 'Summit', 12, 'OCCUPIED'), room('ridge', 'Ridge', 6, 'FREE'), room('crest', 'Crest', 4, 'BOOKED')], 'OOFBOFNFOOFB'),
      floor('5', 'Floor 5', 'D', 501, [room('skyline', 'Skyline', 20, 'BOOKED'), room('horizon', 'Horizon', 8, 'FREE')], 'FOFOBFFO', 'OFXF'),
    ],
  },
  {
    id: 'saint-sauveur',
    name: 'Gare Saint-Sauveur Hub',
    area: 'Lille centre',
    x: 46,
    y: 22,
    kind: 'station',
    floors: [
      floor('g0', 'Ground floor', 'G', 1, [room('platform', 'Platform', 16, 'FREE'), room('signal', 'Signal', 4, 'OCCUPIED')], '', 'OFOFFBOF'),
      floor('g1', 'Floor 1', 'G', 101, [room('rail', 'Rail', 6, 'BOOKED'), room('ticket', 'Ticket', 4, 'FREE'), room('depot', 'Depot', 10, 'OCCUPIED')], 'OOFNOFBFOOFF', 'FOOF'),
      floor('g2', 'Floor 2', 'G', 201, [room('junction', 'Junction', 8, 'UNAVAILABLE'), room('relay', 'Relay', 4, 'FREE')], 'FFOBFOFUFOFF'),
    ],
  },
  {
    id: 'vauban',
    name: 'Atelier Vauban',
    area: 'Vauban · Lille',
    x: 80,
    y: 30,
    kind: 'workshop',
    floors: [
      floor('v0', 'Ground floor', 'V', 1, [room('forge', 'Forge', 12, 'OCCUPIED'), room('loom', 'Loom', 6, 'FREE')], 'OOFBFOFF'),
      floor('v1', 'Floor 1', 'V', 101, [room('kiln', 'Kiln', 4, 'BOOKED'), room('anvil', 'Anvil', 8, 'FREE'), room('lathe', 'Lathe', 4, 'UNAVAILABLE')], 'OFNFOOBF', 'FOFX'),
      floor('v2', 'Floor 2', 'V', 201, [room('chisel', 'Chisel', 6, 'FREE'), room('easel', 'Easel', 4, 'OCCUPIED'), room('press', 'Press', 10, 'BOOKED')], 'FOOFBFOFFOOB', 'OFFO'),
      floor('v3', 'Floor 3', 'V', 301, [room('atelier', 'Atelier', 14, 'NO_SHOW'), room('studio', 'Studio', 6, 'FREE')], 'FFOFBOFF'),
    ],
  },

  {
    id: 'roubaix',
    name: 'Roubaix Mill',
    area: 'Roubaix',
    x: 74,
    y: 76,
    kind: 'mill',
    floors: [
      floor('r0', 'Ground floor', 'R', 1, [room('spindle', 'Spindle', 12, 'BOOKED'), room('bobbin', 'Bobbin', 6, 'FREE'), room('weave', 'Weave', 8, 'OCCUPIED')], 'OOFFBOFF', 'FOFFOOXF'),
      floor('r1', 'Floor 1', 'R', 101, [room('thread', 'Thread', 4, 'FREE'), room('needle', 'Needle', 4, 'FREE')], 'OFOOFBFNOFFO', 'FOOF'),
      floor('r2', 'Floor 2', 'R', 201, [room('cotton', 'Cotton', 10, 'OCCUPIED'), room('linen', 'Linen', 6, 'UNAVAILABLE'), room('silk', 'Silk', 4, 'BOOKED'), room('wool', 'Wool', 8, 'FREE')], 'FFOBOFOFFUOF'),
      floor('r3', 'Floor 3', 'R', 301, [room('chimney', 'Chimney', 16, 'FREE'), room('loft', 'Loft', 6, 'OCCUPIED')], 'OFFOBFFOFOFF', 'OOFFBFFO'),
    ],
  },
  {
    id: 'haute-borne',
    name: 'Haute-Borne Lab',
    area: "Villeneuve-d'Ascq",
    x: 44,
    y: 68,
    kind: 'lab',
    floors: [
      floor('h0', 'Ground floor', 'H', 1, [room('orbit', 'Orbit', 10, 'FREE'), room('pulse', 'Pulse', 4, 'OCCUPIED')], '', 'OFFBOFFF'),
      floor('h1', 'Floor 1', 'H', 101, [room('prism', 'Prism', 6, 'OCCUPIED'), room('vector', 'Vector', 4, 'BOOKED')], 'OOUFBFOF'),
      floor('h2', 'Floor 2', 'H', 201, [room('quantum', 'Quantum', 12, 'FREE'), room('photon', 'Photon', 6, 'NO_SHOW'), room('ion', 'Ion', 4, 'FREE')], 'FOOBFFOFOFNF', 'OFFB'),
    ],
  },
  {
    id: 'citadelle',
    name: 'Citadelle House',
    area: 'Lambersart',
    x: 15,
    y: 76,
    kind: 'house',
    floors: [
      floor('c0', 'Ground floor', 'C', 1, [room('bastion', 'Bastion', 6, 'FREE'), room('moat', 'Moat', 4, 'BOOKED')], '', 'OFFOBFFO'),
      floor('c1', 'Floor 1', 'C', 101, [room('rampart', 'Rampart', 8, 'OCCUPIED'), room('tower', 'Tower', 4, 'FREE')], 'OFOFNFFO'),
    ],
  },
]

/** Finds a space anywhere on the site, with the building and floor it is on. */
export function findSpace(id: string): { building: Building; floor: Floor; space: Space } | null {
  for (const building of buildings) {
    for (const floor of building.floors) {
      const space = floor.spaces.find((s) => s.id === id)
      if (space) return { building, floor, space }
    }
  }
  return null
}
