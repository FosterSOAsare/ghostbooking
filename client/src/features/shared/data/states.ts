// What is happening at a space right now. Worked out from its bookings (see stateOf in availability.ts).
export type SpaceState = 'AVAILABLE' | 'BOOKED' | 'CHECKED_IN'

export const stateStyles: Record<SpaceState, { label: string; className: string }> = {
  AVAILABLE: { label: 'Available', className: 'border border-gray-200 bg-white text-gray-600' },
  // Booked but nobody checked in yet: the ones to watch, as they are released if nobody arrives.
  BOOKED: { label: 'Booked', className: 'border border-amber-400 bg-amber-50 text-amber-900' },
  CHECKED_IN: { label: 'Checked in', className: 'border border-stone-300 bg-[#ebe8e3] text-stone-700' },
}
