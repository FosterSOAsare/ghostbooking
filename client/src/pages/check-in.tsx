import { Link, useParams } from 'react-router'
import type { User } from '../features/auth/ui/modal'
import { nextChange, now, stateOf } from '../features/shared/data/availability'
import { todaysBookings } from '../features/shared/data/bookings'
import { findSpace } from '../features/shared/data/buildings'
import { stateStyles } from '../features/shared/data/states'
import { checkIn, endBooking } from '../features/shared/data/store'

interface Props {
  user: User | null
  onSignIn: () => void
}

const primaryButton =
  'mt-6 block w-full bg-primary px-6 py-4 text-center text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black'
const secondaryButton =
  'mt-6 block w-full border border-gray-300 px-6 py-4 text-center text-[11px] font-bold uppercase tracking-widest text-gray-700 transition-colors hover:border-primary hover:text-primary'

/** Where the QR code on a desk or room leads: /check-in/D-13. Made for a phone. */
export function CheckIn({ user, onSignIn }: Props) {
  const { spaceId = '' } = useParams()
  const found = findSpace(spaceId)

  if (!found) {
    return (
      <main className="mx-auto max-w-md px-6 py-12">
        <p className="eyebrow text-primary">Check in</p>
        <h1 className="mt-3 text-3xl">Unknown space</h1>
        <p className="mt-3 text-sm text-gray-500">This QR code does not match a desk or room. Find the space on the map instead.</p>
        <Link to="/map" className={secondaryButton}>
          Open the map
        </Link>
      </main>
    )
  }

  const { building, floor, space } = found
  const yours = user ? todaysBookings().filter((b) => b.spaceId === space.id && b.user === user.username) : []
  const current = yours.find((b) => b.current)
  const later = yours.find((b) => !b.current && b.time.slice(0, 5) > now)
  const style = stateStyles[stateOf(space)]

  return (
    <main className="mx-auto max-w-md px-6 py-12">
      <p className="eyebrow text-primary">Check in · Now {now}</p>
      <h1 className="mt-3 text-4xl">{space.type === 'ROOM' ? `Room ${space.name}` : `Desk ${space.name}`}</h1>
      <p className="mt-2 text-sm text-gray-600">
        {building.name} · {floor.name}
        {space.type === 'ROOM' && ` · ${space.seats} seats`}
      </p>

      <section className="relative mt-8 border border-gray-100 bg-white p-6 shadow-sm">
        <span className="absolute left-0 top-0 h-1 w-full bg-primary" />

        {!user ? (
          <>
            <p className="font-marcellus text-xl text-gray-900">Sign in to check in</p>
            <p className="mt-2 text-sm text-gray-500">We need to know it is you who booked this space.</p>
            <button type="button" onClick={onSignIn} className={primaryButton}>
              Sign in
            </button>
          </>
        ) : current?.status === 'CHECKED_IN' ? (
          <>
            <p className="eyebrow text-gray-500">Your booking · {current.time}</p>
            <p className="mt-2 font-marcellus text-xl text-gray-900">You are checked in</p>
            <p className="mt-2 text-sm text-gray-500">When you leave, check out so someone else can use the space.</p>
            <button type="button" // No ended status: checking out ends the booking and frees the space.
            onClick={() => endBooking(space.id, current.time)} className={secondaryButton}>
              Check out
            </button>
          </>
        ) : current ? (
          <>
            <p className="eyebrow text-gray-500">Your booking · {current.time}</p>
            <p className="mt-2 font-marcellus text-xl text-gray-900">Are you at the space?</p>
            <p className="mt-2 text-sm text-gray-500">{current.note.split(' · ')[0]}, or it is released for someone else.</p>
            <button type="button" onClick={() => checkIn(space.id, current.time, 'QR')} className={primaryButton}>
              Check in
            </button>
          </>
        ) : later ? (
          <>
            <p className="eyebrow text-gray-500">Your booking · {later.time}</p>
            <p className="mt-2 font-marcellus text-xl text-gray-900">Starts at {later.time.slice(0, 5)}</p>
            <p className="mt-2 text-sm text-gray-500">
              Check-in opens when your booking starts. Scan the code again when you arrive.
            </p>
          </>
        ) : (
          <>
            <p className="font-marcellus text-xl text-gray-900">You have no booking here now</p>
            <p className="mt-3 flex items-center gap-3 text-sm">
              <span className={`eyebrow px-3 py-1.5 ${style.className}`}>{style.label}</span>
              <span className="font-semibold text-gray-900">{nextChange(space)}</span>
            </p>
            <Link to={`/bookings?space=${encodeURIComponent(space.id)}`} className={primaryButton}>
              Book this space
            </Link>
          </>
        )}
      </section>
    </main>
  )
}
