import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router'
import { sensorsWithBooking } from '../../features/admin/data/sensors'
import { ReadingModal } from '../../features/admin/ui/reading'
import { SensorTable } from '../../features/admin/ui/sensors'
import { now } from '../../features/shared/data/availability'
import { buildings } from '../../features/shared/data/buildings'

/**
 * /admin/sensors: every sensor and the space it watches. Until real sensors send data, the admin sends a
 * reading and it changes the booking the same way a real one would. ?building= keeps the view.
 */
export function AdminSensors() {
  const [searchParams, setSearchParams] = useSearchParams()
  const building = buildings.find((b) => b.id === searchParams.get('building')) ?? buildings[0]
  // The space whose sensor reading is being written, in a popup.
  const [simulating, setSimulating] = useState<string | null>(null)
  const closeReading = useCallback(() => setSimulating(null), [])

  return (
    <>
      <h1 className="text-4xl leading-tight">Sensors</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-gray-500">
        Sensors on desks and rooms with a booking that has started: booked with nobody checked in yet, then
        checked in. Simulate a reading to see what happens to the booking at {now}: a person arriving checks in a booking,
        and a person leaving ends one that is checked in.
      </p>

      <nav aria-label="Buildings" className="mt-8 flex flex-wrap gap-2">
        {buildings.map((b) => {
          const active = b.id === building.id
          const count = sensorsWithBooking(b.floors.flatMap((f) => f.spaces)).length
          return (
            <button
              key={b.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSearchParams({ building: b.id }, { replace: true })}
              className={`eyebrow border px-4 py-2.5 transition-colors ${
                active ? 'border-primary bg-primary text-white' : 'border-gray-200 bg-white text-gray-600 hover:border-primary hover:text-primary'
              }`}
            >
              {b.name} · {count}
            </button>
          )
        })}
      </nav>

      <div className="mt-8 space-y-6">
        {sensorsWithBooking(building.floors.flatMap((f) => f.spaces)).length === 0 && (
          <p className="border border-gray-100 bg-white px-6 py-8 text-sm text-gray-500 shadow-sm">
            No bookings have started on a space with a sensor in {building.name}.
          </p>
        )}
        {building.floors.map((floor) => (
          <SensorTable key={floor.id} floor={floor} onSimulate={setSimulating} />
        ))}
      </div>

      <ReadingModal spaceId={simulating} onClose={closeReading} />
    </>
  )
}
