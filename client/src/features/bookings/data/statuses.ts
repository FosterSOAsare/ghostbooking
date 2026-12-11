export type BookingStatus = 'BOOKED' | 'CHECKED_IN' | 'RELEASED' | 'ENDED'

export const statusBadge: Record<BookingStatus, { label: string; className: string }> = {
  BOOKED: { label: 'Booked', className: 'border border-primary/30 bg-primary/5 text-primary' },
  CHECKED_IN: { label: 'Checked in', className: 'bg-primary text-white' },
  RELEASED: { label: 'Released · no-show', className: 'border border-amber-500 bg-amber-50 text-amber-800' },
  ENDED: { label: 'Ended', className: 'border border-gray-200 bg-gray-50 text-gray-500' },
}
