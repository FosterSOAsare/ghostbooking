import { BookingList } from '../../features/bookings/ui/list'
import { todaysBookings } from '../../features/shared/data/bookings'

/** /admin/bookings: everyone's bookings today, with the same status filters as the bookings page. */
export function AdminBookings() {
  return (
    <>
      <h1 className="text-4xl leading-tight">Bookings</h1>
      <p className="mt-3 text-sm text-gray-500">Every booking today, across all sites.</p>
      <div className="mt-8">
        <BookingList
          bookings={todaysBookings()}
          user={null}
          onSignIn={() => {}}
          showWhose={false}
        />
      </div>
    </>
  )
}
