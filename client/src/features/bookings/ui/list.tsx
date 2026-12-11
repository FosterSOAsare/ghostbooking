import { sampleBookings } from '../../shared/data/bookings'
import { BookingItem } from './item'

export function BookingList() {
  return (
    <section>
      <div className="flex gap-6 border-b border-gray-200">
        <button className="eyebrow relative pb-3 text-primary">
          Active · 4
          <span className="absolute bottom-0 left-0 h-0.5 w-full bg-primary" />
        </button>
        <button className="eyebrow pb-3 text-gray-400 hover:text-primary">Past · 2</button>
      </div>

      <ul className="mt-6 space-y-3">
        {sampleBookings.map((booking) => (
          <BookingItem key={booking.space + booking.time} {...booking} />
        ))}
      </ul>
    </section>
  )
}
