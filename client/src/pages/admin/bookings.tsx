import { BookingList } from '../../features/bookings/ui/list'

/** /admin/bookings: everyone's bookings today, with the same status filters as the bookings page. */
export function AdminBookings() {
  return (
    <>
      <h1 className="text-3xl leading-tight sm:text-4xl">Bookings</h1>
      <p className="mt-3 text-sm text-gray-500">Every booking now and later today, across all sites.</p>
      <div className="mt-6 sm:mt-8">
        <BookingList />
      </div>
    </>
  )
}
