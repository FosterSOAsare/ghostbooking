import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { useCallback, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useBuildings } from '../features/floor-plan/actions/queries'
import { withSampleSpaces } from '../features/floor-plan/actions/sample'
import { Drawer } from '../features/floor-plan/ui/drawer'
import { Floors } from '../features/floor-plan/ui/floors'
import { Heading } from '../features/floor-plan/ui/heading'
import { Site } from '../features/floor-plan/ui/site'
import type { Space } from '../features/shared/data/floors'
import { LoadError, Loading } from '../features/shared/ui/loading'

export function MapPage() {
  const { data, error, refetch } = useBuildings()
  const buildings = useMemo(() => (data ? withSampleSpaces(data) : []), [data])

  // Building and floor live in the URL (?building=3&floor=12) so a refresh keeps the view.
  const [searchParams, setSearchParams] = useSearchParams()
  const [spaceId, setSpaceId] = useState<string | null>(null)
  const navigate = useNavigate()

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

  // Booking happens on the bookings page, which opens its modal from ?space=
  function book(s: Space) {
    navigate(`/bookings?space=${encodeURIComponent(s.id)}`)
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-auto max-w-7xl px-6 py-12">
        <Heading
          building={building}
          floor={floor}
          onLocations={() => openBuilding(null)}
          onBuilding={() => openFloor(null)}
        />

        <div className="mt-10">
          <AnimatePresence mode="wait">
            {!data ? (
              error ? (
                <LoadError key="error" message={error.message} onRetry={() => refetch()} />
              ) : (
                <Loading key="loading" label="Loading buildings" />
              )
            ) : !building ? (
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
              <Floors
                key={building.id}
                building={building}
                floor={floor}
                spaceId={spaceId}
                onFloor={openFloor}
                onSpace={setSpaceId}
              />
            )}
          </AnimatePresence>
        </div>

        <Drawer space={space} onClose={closeDrawer} onBook={book} />
      </main>
    </MotionConfig>
  )
}
