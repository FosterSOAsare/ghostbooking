import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import { AuthModal } from '../features/auth/ui/modal'
import { SpaceList } from '../features/bookings/ui/spaces'
import type { FloorSpace } from '../features/floor-plan/actions'
import { BookingModal, type BookableSpace } from '../features/bookings/ui/modal'
import { useAuth } from '../features/shared/context/auth'
import { findSpace } from '../features/shared/data/buildings'
import { addBooking } from '../features/shared/data/store'
import { useClock } from '../features/shared/utils/clock'

export function Bookings() {
  const { user } = useAuth()
  const time = useClock()
  // ?space=&building=&floor= opens the booking modal for that space (the map's "Book this space" links here).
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

  const book = useCallback(
    (space: FloorSpace) =>
      setSearchParams((params) => {
        params.set('space', String(space.id)); params.set('building', String(space.buildingId)); params.set('floor', String(space.floorId))
        return params
      }),
    [setSearchParams],
  )

  const closeModal = useCallback(
    () =>
      setSearchParams(
        (params) => {
          params.delete('space');  params.delete('building');  params.delete('floor')
          return params
        },
        { replace: true },
      ),
    [setSearchParams],
  )
  
  const pickSpace = useCallback(
    (id: string) =>
      setSearchParams(
        (params) => {
          params.set('space', id)
          return params
        },
        { replace: true },
      ),
    [setSearchParams],
  )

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
        <p className="eyebrow text-gray-400">Now · {time}</p>
      </div>

      <div className="mt-10">
        <SpaceList onBook={book} />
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
