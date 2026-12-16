import { AnimatePresence, motion } from 'motion/react'
import { useClock } from '../../shared/utils/clock'
import { useFloorPlan } from '../context/floor-plan'

const crumb = 'eyebrow cursor-pointer transition-colors hover:text-primary'

/** Breadcrumb (Locations › building › floor), title and intro of the map. */
export function Heading() {
  const { building, floor, openBuilding, openFloor } = useFloorPlan()
  const onLocations = () => openBuilding(null)
  const onBuilding = () => openFloor(null)
  const time = useClock()

  return (
    <div className="flex flex-col gap-4 border-b border-gray-200 pb-6 sm:gap-6 sm:pb-8 md:flex-row md:items-end md:justify-between">
      <div>
        <nav className="flex flex-wrap items-center gap-2 text-primary">
          {building ? (
            <button type="button" className={crumb} onClick={onLocations}>
              Locations
            </button>
          ) : (
            <span className="eyebrow">Locations</span>
          )}
          {building && (
            <>
              <span className="text-gray-300">&gt;</span>
              {floor ? (
                <button type="button" className={crumb} onClick={onBuilding}>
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
            className="mt-3 text-3xl leading-tight sm:text-4xl"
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
        Live · {time}
      </p>
    </div>
  )
}
