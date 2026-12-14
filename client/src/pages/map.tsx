import { AnimatePresence, MotionConfig } from 'motion/react'
import { useFloorPlan } from '../features/floor-plan/context/floor-plan'
import { Drawer } from '../features/floor-plan/ui/drawer'
import { Floors } from '../features/floor-plan/ui/floors'
import { Heading } from '../features/floor-plan/ui/heading'
import { Locations } from '../features/floor-plan/ui/locations'
import { LoadError, Loading } from '../features/shared/ui/loading'


export function MapPage() {
  const { buildingId, buildingQuery, building } = useFloorPlan()

  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-auto max-w-7xl px-6 py-12">
        <Heading />
        <div className="mt-10">
          {/* The site map, or the open building once it has loaded */}
          <AnimatePresence mode="wait">
            {!buildingId ? (
              <Locations key="locations" />
            ) : !building ? (
              buildingQuery.error ? (
                <LoadError key="error" message={buildingQuery.error.message} onRetry={() => buildingQuery.refetch()} />
              ) : (
                <Loading key="loading" label="Loading floors" />
              )
            ) : (
              <Floors key={building.id} building={building} />
            )}
          </AnimatePresence>
        </div>
        <Drawer />
      </main>
    </MotionConfig>
  )
}
