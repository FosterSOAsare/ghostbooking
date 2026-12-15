import { AnimatePresence, motion } from 'motion/react'
import { LoadError, Loading } from '../../shared/ui/loading'
import { useBuildings } from '../actions/queries'
import { useFloorPlan } from '../context/floor-plan'
import { Site } from './site'

/** Every building on the site map, before one is open. */
export function Locations() {
  const { openBuilding } = useFloorPlan()
  const { data, error, refetch } = useBuildings()

  return (
    <AnimatePresence mode="wait" propagate>
      {!data ? (
        error ? (
          <LoadError key="error" message={error.message} onRetry={() => refetch()} />
        ) : (
          <Loading key="loading" label="Loading buildings" />
        )
      ) : (
        <motion.div
          key="site"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.25 }}
        >
          <Site buildings={data} onSelect={openBuilding} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
