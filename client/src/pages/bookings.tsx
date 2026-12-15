import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import { AuthModal } from '../features/auth/ui/modal'
import { MySpaces } from '../features/bookings/ui/mine'
import { SpaceList } from '../features/bookings/ui/spaces'
import { BookingSwitch } from '../features/bookings/ui/switch'
import type { FloorSpace } from '../features/floor-plan/actions'
import { BookingModal } from '../features/bookings/ui/modal'
import { useAuth } from '../features/shared/context/auth'
import { useClock } from '../features/shared/utils/clock'

export function Bookings() {
  const { user } = useAuth()
  const time = useClock()
  // ?space=&building=&floor= opens the booking modal for that space (the map's "Book this space" links here).
  const [searchParams, setSearchParams] = useSearchParams()
  const open = searchParams.has('space')
  const mine = searchParams.get('mine') === 'true'
  const idParam = (name: string) => {
    const id = Number(searchParams.get(name))
    return id > 0 ? id : null
  }
  const spaceId = idParam('space')
  const buildingId = idParam('building')
  const floorId = idParam('floor')

  // Both lists have the same status filters, so the chosen one stays; the page starts over.
  const showMine = (next: boolean) =>
    setSearchParams(
      (params) => {
        if (next) params.set('mine', 'true')
        else params.delete('mine')
        params.delete('page')
        return params
      },
      { replace: true },
    )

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

  return (
    <main className="mx-auto max-w-6xl p-4 sm:px-6 sm:py-12">
      <div className="flex flex-col gap-4 border-b border-gray-200 pb-6 sm:gap-6 sm:pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow text-primary">Bookings · Today</p>
          <h1 className="mt-3 text-3xl leading-tight sm:text-4xl">Who has which space today</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-gray-500">
            Every desk and meeting room booked today, across all sites. Check in within 15 minutes of your start
            time, by sensor or by scanning the QR code. If nobody checks in, the booking is released and the space
            goes back to the people who need it.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-6">
          <p className="eyebrow text-gray-400">Now · {time}</p>
          <BookingSwitch mine={mine} onChange={showMine} />
        </div>
      </div>

      <div className="mt-6 sm:mt-10">
        {mine ? <MySpaces /> : <SpaceList onBook={book} />}
      </div>

      {/* Signed out: sign in first, then the booking modal opens (user is set by then) */}
      <AuthModal
        open={open && !user}
        reason="Sign in to book a desk or room."
        onClose={closeModal}
      />
      <BookingModal
        open={open && !!user}
        spaceId={spaceId}
        buildingId={buildingId}
        floorId={floorId}
        onClose={closeModal}
      />
    </main>
  )
}
