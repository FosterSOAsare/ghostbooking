import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import { BookingForm } from '../features/bookings/ui/form'
import { BookingList } from '../features/bookings/ui/list'
import { BookingModal, type BookableSpace } from '../features/bookings/ui/modal'
import { findSpace } from '../features/shared/data/buildings'

export function Bookings() {
  // /bookings?space=D-04 opens the booking modal for that space (the map's "Book this space" links here).
  const [searchParams, setSearchParams] = useSearchParams()
  const found = findSpace(searchParams.get('space') ?? '')
  const toBook: BookableSpace | null =
    found && found.space.state !== 'UNAVAILABLE'
      ? {
          name: found.space.name,
          type: found.space.type,
          seats: found.space.seats,
          location: `${found.building.name} · ${found.floor.name}`,
          taken: (found.space.bookings ?? []).map((b) => b.time),
        }
      : null

  const closeModal = useCallback(
    () =>
      setSearchParams(
        (params) => {
          params.delete('space')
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
          <p className="eyebrow text-primary">Bookings</p>
          <h1 className="mt-3 text-4xl leading-tight">Book a space</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-gray-500">
            Desks and meeting rooms for today. Check in within 15 minutes of the start time, by sensor or by
            scanning the QR code, or the space is released.
          </p>
        </div>
        <p className="eyebrow text-gray-400">Today · 10:20</p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <BookingForm />
        <div className="lg:col-span-2">
          <BookingList />
        </div>
      </div>

      <BookingModal space={toBook} onClose={closeModal} />
    </main>
  )
}
