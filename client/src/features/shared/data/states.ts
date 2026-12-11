export type SpaceState = 'FREE' | 'BOOKED' | 'OCCUPIED' | 'NO_SHOW' | 'UNKNOWN' | 'UNAVAILABLE'

// Quiet colours for normal states; only the two problems (no-show, offline) stand out.
// Unavailable (maintenance or a reported issue) is muted and dashed: out of service, not an alarm.
export const stateStyles: Record<SpaceState, { label: string; className: string }> = {
  FREE: { label: 'Free', className: 'border border-gray-200 bg-white text-gray-600' },
  BOOKED: { label: 'Booked', className: 'border border-gray-300 bg-gray-50 text-gray-700' },
  OCCUPIED: { label: 'Occupied', className: 'border border-stone-300 bg-[#ebe8e3] text-stone-700' },
  NO_SHOW: { label: 'No-show', className: 'border border-amber-500 bg-amber-50 text-amber-900' },
  UNKNOWN: {
    label: 'Offline',
    className:
      'border border-primary bg-[repeating-linear-gradient(45deg,#fff_0_5px,#f5e8e8_5px_10px)] text-primary',
  },
  UNAVAILABLE: { label: 'Unavailable', className: 'border border-dashed border-gray-400 bg-gray-100 text-gray-400' },
}
