import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import { AuthModal } from '../features/auth/ui/modal'
import { BookingList } from '../features/bookings/ui/list'
import { BookingModal, type BookableSpace } from '../features/bookings/ui/modal'
import { useAuth } from '../features/shared/context/auth'
import { todaysBookings } from '../features/shared/data/bookings'
import { findSpace } from '../features/shared/data/buildings'
import { addBooking } from '../features/shared/data/store'
import { useClock } from '../features/shared/utils/clock'

export function Bookings() {
  const { user, openSignIn } = useAuth()
  const time = useClock()
  // ?space=D-04 opens the booking modal for that space (the map's "Book this space" links here).
  // An empty ?space= is "New booking": the modal opens and asks for a space first.
  const [searchParams, setSearchParams] = useSearchParams()
  const open = searchParams.has('space')
  const found = findSpace(searchParams.get('space') ?? '')
  const toBook: BookableSpace | null =
    found
      ? {
          id: found.space.id,
          name: found.space.name,
          type: found.space.type,
          seats: found.space.seats,
          location: `${found.building.name} · ${found.floor.name}`,
          taken: (found.space.bookings ?? []).map((b) => b.time),
        }
      : null

  const setSpace = useCallback(
    (id: string | null, replace = false) =>
      setSearchParams(
        (params) => {
          if (id === null) params.delete('space')
          else params.set('space', id)
          return params
        },
        { replace },
      ),
    [setSearchParams],
  )
  const closeModal = useCallback(() => setSpace(null, true), [setSpace])
  const pickSpace = useCallback((id: string) => setSpace(id, true), [setSpace])

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-col gap-6 border-b border-gray-200 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow text-primary">Bookings · Today</p>
          <h1 className="mt-3 text-4xl leading-tight">Who has which space today</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-gray-500">
            Every desk and meeting room booked today, across all sites. Check in within 15 minutes of your start
            time, by sensor or by scanning the QR code. If nobody checks in, the booking is released and the space
            goes back to the people who need it.
          </p>
        </div>
        <div className="flex items-center gap-6">
          <p className="eyebrow text-gray-400">Now · {time}</p>
          <button
            type="button"
            onClick={() => setSpace('')}
            className="bg-primary px-6 py-3.5 text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black"
          >
            New booking
          </button>
        </div>
      </div>

      <div className="mt-10">
        <BookingList
          bookings={todaysBookings()}
          user={user}
          onSignIn={() => openSignIn()}
        />
      </div>

      {/* Signed out: sign in first, then the booking modal opens (user is set by then) */}
      <AuthModal
        open={open && !user}
        reason={
          toBook
            ? `Sign in to book ${toBook.name}.`
            : 'Sign in to book a desk or room.'
        }
        onClose={closeModal}
      />
      <BookingModal
        open={open && !!user}
        space={toBook}
        onSpaceChange={pickSpace}
        onConfirm={({ start, end }) => {
          if (toBook && user) addBooking(toBook.id, `${start}-${end}`, user.username)
        }}
        onClose={closeModal}
      />
    </main>
  )
}
