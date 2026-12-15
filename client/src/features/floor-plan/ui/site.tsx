import { motion } from 'motion/react'
import type { Building as BuildingData } from '../actions'
import { parks, trees } from '../../shared/data/site'
import { Building } from './building'

interface Props {
  buildings: BuildingData[]
  onSelect: (id: number) => void
}

/** A curved walkway between two buildings, in the canvas's 0-100 coordinates. Each bends its own way. */
function pathBetween(a: BuildingData, b: BuildingData, i: number) {
  const bend = [14, -10, 18, -16, 9][i % 5]
  const cx = (a.mapX + b.mapX) / 2 + bend / 2
  const cy = (a.mapY + b.mapY) / 2 - bend
  return `M ${a.mapX} ${a.mapY} Q ${cx} ${cy} ${b.mapX} ${b.mapY}`
}

/** The buildings where they stand, between parks and paths. On phones there is no room for that, so two to a row. */
export function Site({ buildings, onSelect }: Props) {
  const paths = buildings.slice(1).map((b, i) => pathBetween(buildings[i], b, i))

  return (
    <div className="relative overflow-hidden sm:h-[46rem] border border-stone-200 bg-[#f7f5f1] shadow-sm">
      {/* Parks */}
      {parks.map((p, i) => (
        <motion.div
          key={i}
          className="absolute hidden bg-[#e3e8dc] sm:block"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.w}%`, height: `${p.h}%`, borderRadius: p.radius }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.05 * i, duration: 0.6 }}
        />
      ))}

      {/* Walkways, drawn in */}
      <svg className="absolute inset-0 hidden h-full w-full sm:block" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {paths.map((d, i) => (
          <motion.path
            key={d}
            d={d}
            fill="none"
            stroke="#ebe6de"
            strokeWidth={10}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, delay: 0.1 + i * 0.2, ease: 'easeInOut' }}
          />
        ))}
      </svg>

      {/* Trees */}
      {trees.map((t, i) => (
        <motion.span
          key={i}
          className="absolute hidden rounded-full bg-[#b7c4a8] sm:block shadow-[2px_3px_0_rgba(0,0,0,0.06)]"
          style={{ left: `${t.x}%`, top: `${t.y}%`, width: t.size, height: t.size }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3 + i * 0.04, type: 'spring', stiffness: 300, damping: 14 }}
        />
      ))}

      <div className="grid grid-cols-2 items-end gap-x-4 gap-y-8 p-4 sm:contents">
        {buildings.map((building, i) => (
          <Building key={building.id} building={building} index={i} onSelect={onSelect} />
        ))}
      </div>

      <p className="eyebrow p-4 text-center text-stone-400 sm:absolute sm:bottom-5 sm:left-6 sm:p-0">Select a building to see its floors</p>
    </div>
  )
}
