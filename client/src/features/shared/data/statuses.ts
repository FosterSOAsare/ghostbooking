export type BookingStatus = 'BOOKED' | 'CHECKED_IN'

export const statusBadge: Record<BookingStatus, { label: string; className: string }> = {
  BOOKED: { label: 'Booked', className: 'border border-primary/30 bg-primary/5 text-primary' },
  CHECKED_IN: { label: 'Checked in', className: 'bg-primary text-white' },
}
