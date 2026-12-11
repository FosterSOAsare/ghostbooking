import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router'
import { buildings } from '../features/shared/data/buildings'
import { BookingModal, type BookableSpace } from '../features/bookings/ui/modal'
import type { Space } from '../features/shared/data/floors'
import type { SpaceState } from '../features/shared/data/states'
import { Drawer } from '../features/floor-plan/ui/drawer'
import { Legend } from '../features/floor-plan/ui/legend'
import { Plan } from '../features/floor-plan/ui/plan'
import { Site } from '../features/floor-plan/ui/site'
import { Tower } from '../features/floor-plan/ui/tower'

function countStates(spaces: Space[]) {
  return spaces.reduce(
    (acc, s) => ({ ...acc, [s.state]: acc[s.state] + 1 }),
    { FREE: 0, BOOKED: 0, OCCUPIED: 0, NO_SHOW: 0, UNKNOWN: 0, UNAVAILABLE: 0 } as Record<SpaceState, number>,
  )
}

const crumb = 'eyebrow transition-colors hover:text-primary'

export function MapPage() {
  // Building and floor live in the URL (?building=vauban&floor=v1) so a refresh keeps the view.
  const [searchParams, setSearchParams] = useSearchParams()
  const [spaceId, setSpaceId] = useState<string | null>(null)
  const [booking, setBooking] = useState<BookableSpace | null>(null)

  const building = buildings.find((b) => b.id === searchParams.get('building')) ?? null
  // No floor in the URL (or an unknown one): show the building's first floor.
  const floor = building
    ? (building.floors.find((f) => f.id === searchParams.get('floor')) ?? building.floors[0])
    : null
  const space = floor?.spaces.find((s) => s.id === spaceId) ?? null

  function openBuilding(id: string | null) {
    setSearchParams(id ? { building: id } : {})
    setSpaceId(null)
  }

  function openFloor(id: string | null) {
    if (!building) return
    setSearchParams(id ? { building: building.id, floor: id } : { building: building.id })
    setSpaceId(null)
  }

  const closeDrawer = useCallback(() => setSpaceId(null), [])
  const closeBooking = useCallback(() => setBooking(null), [])

  // Booking replaces the drawer with the booking modal.
  function book(s: Space) {
    if (!building || !floor) return
    setBooking({ name: s.name, type: s.type, seats: s.seats, location: `${building.name} · ${floor.name}` })
    setSpaceId(null)
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex flex-col gap-6 border-b border-gray-200 pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            {/* Breadcrumb: Locations › building › floor */}
            <nav className="flex items-center gap-2 text-primary">
              {building ? (
                <button type="button" className={crumb} onClick={() => openBuilding(null)}>
                  Locations
                </button>
              ) : (
                <span className="eyebrow">Locations</span>
              )}
              {building && (
                <>
                  <span className="text-gray-300">›</span>
                  {floor ? (
                    <button type="button" className={crumb} onClick={() => openFloor(null)}>
                      {building.name}
                    </button>
                  ) : (
                    <span className="eyebrow">{building.name}</span>
                  )}
                </>
              )}
              {floor && (
                <>
                  <span className="text-gray-300">›</span>
                  <span className="eyebrow">{floor.name}</span>
                </>
              )}
            </nav>

            <AnimatePresence mode="wait">
              <motion.h1
                key={building?.id ?? 'all'}
                className="mt-3 text-4xl leading-tight"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                {building ? building.name : 'Our buildings'}
              </motion.h1>
            </AnimatePresence>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-gray-500">
              {building
                ? `${building.area}. Pick another floor to see its rooms and seats.`
                : 'Every site at a glance. Choose a building to see its floors, then a floor to see its rooms and seats live.'}
            </p>
          </div>
          <p className="eyebrow flex items-center gap-2 text-gray-400">
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            Live · 10:20
          </p>
        </div>

        <div className="mt-10">
          <AnimatePresence mode="wait">
            {!building ? (
              <motion.div
                key="site"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25 }}
              >
                <Site buildings={buildings} onSelect={openBuilding} />
              </motion.div>
            ) : (
              <motion.div
                key={building.id}
                className="grid items-start gap-10 lg:grid-cols-[16rem_1fr]"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                transition={{ duration: 0.3 }}
              >
                <Tower floors={building.floors} selectedId={floor?.id ?? null} onSelect={openFloor} />

                <AnimatePresence mode="wait">
                  {floor && (
                    <motion.div
                      key={floor.id}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -24 }}
                      transition={{ duration: 0.25 }}
                    >
                      <Legend counts={countStates(floor.spaces)} />
                      <div className="mt-6">
                        <Plan floor={floor} selectedId={spaceId} onSelect={setSpaceId} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <Drawer space={space} onClose={closeDrawer} onBook={book} />
        <BookingModal space={booking} onClose={closeBooking} />
      </main>
    </MotionConfig>
  )
}
