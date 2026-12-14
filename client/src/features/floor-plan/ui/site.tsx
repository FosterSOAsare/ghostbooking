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

export function Site({ buildings, onSelect }: Props) {
  const paths = buildings.slice(1).map((b, i) => pathBetween(buildings[i], b, i))

  return (
    <div className="relative h-[46rem] overflow-hidden border border-stone-200 bg-[#f7f5f1] shadow-sm">
      {/* Parks */}
      {parks.map((p, i) => (
        <motion.div
          key={i}
          className="absolute bg-[#e3e8dc]"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.w}%`, height: `${p.h}%`, borderRadius: p.radius }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.05 * i, duration: 0.6 }}
        />
      ))}

      {/* Walkways, drawn in */}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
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
          className="absolute rounded-full bg-[#b7c4a8] shadow-[2px_3px_0_rgba(0,0,0,0.06)]"
          style={{ left: `${t.x}%`, top: `${t.y}%`, width: t.size, height: t.size }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3 + i * 0.04, type: 'spring', stiffness: 300, damping: 14 }}
        />
      ))}

      {buildings.map((building, i) => (
        <Building key={building.id} building={building} index={i} onSelect={onSelect} />
      ))}

      <p className="eyebrow absolute bottom-5 left-6 text-stone-400">Select a building to see its floors</p>
    </div>
  )
}
