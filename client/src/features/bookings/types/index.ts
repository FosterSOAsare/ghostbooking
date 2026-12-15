export interface BookableSpace {
  id: number
  name: string
  type: 'DESK' | 'ROOM'
  seats?: number
  /** Where it is, e.g. "Euralille Tower · Floor 3". */
  location: string
  /** Times already booked today, e.g. "10:00-11:00". */
  taken: string[]
}

export interface BookingModalProps {
  open: boolean
  /** The space being booked, from ?space=&building=&floor= */
  spaceId: number | null
  buildingId: number | null
  floorId: number | null
  onClose: () => void
}
