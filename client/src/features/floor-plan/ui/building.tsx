import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import type { Building as BuildingData, BuildingKind } from '../../shared/data/buildings'

interface Props {
  building: BuildingData
  /** Position in the entrance sequence, for staggering. */
  index: number
  onSelect: (id: string) => void
}

// Proportions and materials for each kind of building.
// w: front width, d: depth, fh: storey height, roof: room above the box for the roof, cols: windows per storey.
const shapes: Record<
  BuildingKind,
  { w: number; d: number; fh: number; roof: number; cols: number; front: string; side: string; top: string; win: string }
> = {
  tower: { w: 62, d: 34, fh: 25, roof: 44, cols: 4, front: 'fill-[#f3f5f7]', side: 'fill-[#dde3e9]', top: 'fill-[#eef1f4]', win: 'fill-[#c3ccd6]' },
  station: { w: 156, d: 44, fh: 20, roof: 30, cols: 7, front: 'fill-[#faf8f5]', side: 'fill-[#ebe8e3]', top: 'fill-[#f3f1ed]', win: 'fill-[#d6d3d1]' },
  workshop: { w: 112, d: 56, fh: 23, roof: 20, cols: 5, front: 'fill-[#f2e7de]', side: 'fill-[#e0cfc0]', top: 'fill-[#ece2d8]', win: 'fill-[#8c6d58]' },
  mill: { w: 170, d: 42, fh: 20, roof: 76, cols: 9, front: 'fill-[#ead5c8]', side: 'fill-[#d8bba9]', top: 'fill-[#e4cdbf]', win: 'fill-[#9a6b55]' },
  lab: { w: 96, d: 70, fh: 22, roof: 22, cols: 1, front: 'fill-white', side: 'fill-[#e6e9ed]', top: 'fill-[#f4f5f7]', win: 'fill-[#cdd6e0]' },
  house: { w: 86, d: 50, fh: 25, roof: 42, cols: 3, front: 'fill-[#fbf6ef]', side: 'fill-[#ede3d6]', top: 'fill-[#f5eee5]', win: 'fill-[#b9a99a]' },
}

const outline = 'stroke-[#a8a29e]'
const glow = 'transition-colors duration-300 group-hover:fill-[#f3c9c4]'

export function Building({ building, index, onSelect }: Props) {
  const { kind } = building
  const s = shapes[kind]
  const floors = building.floors.length
  const spaces = building.floors.flatMap((f) => f.spaces)
  const free = spaces.filter((sp) => sp.state === 'FREE').length

  // Oblique 3D: the side and top faces are pushed back by (dx, dy).
  const dx = Math.round(s.d * 0.75)
  const dy = Math.round(s.d * 0.45)
  const pad = 12
  const x0 = pad
  const x1 = pad + s.w
  const yt = s.roof + dy // top of the front face
  const yb = yt + floors * s.fh // ground line
  const width = s.w + dx + pad * 2
  const height = yb + 16
  const delay = 0.2 + index * 0.15
  const roofDelay = delay + 0.35 + floors * 0.08

  /** Windows for one storey (0 = ground floor). */
  function storey(f: number): ReactNode {
    const top = yb - (f + 1) * s.fh
    const m = 8
    const gap = kind === 'mill' ? 5 : 6
    const winW = (s.w - 2 * m - (s.cols - 1) * gap) / s.cols
    const cells = Array.from({ length: s.cols }, (_, c) => x0 + m + c * (winW + gap))

    if (kind === 'house' && f === 0) {
      // Front door between two windows
      return (
        <>
          <rect x={x0 + 10} y={top + 7} width={16} height={11} className={`${s.win} ${glow}`} />
          <rect x={x1 - 26} y={top + 7} width={16} height={11} className={`${s.win} ${glow}`} />
          <rect x={x0 + s.w / 2 - 8} y={top + 6} width={16} height={s.fh - 6} rx={2} className="fill-primary" />
        </>
      )
    }
    if (kind === 'station' && f === 0) {
      // Arched main entrance with windows either side
      const cx = x0 + s.w / 2
      return (
        <>
          {cells.filter((_, c) => c < 2 || c > 4).map((x) => (
            <rect key={x} x={x} y={top + 6} width={winW} height={9} className={`${s.win} ${glow}`} />
          ))}
          <path d={`M ${cx - 18} ${yb} V ${top + 10} A 18 8 0 0 1 ${cx + 18} ${top + 10} V ${yb} Z`} className="fill-[#8c6d58]" />
        </>
      )
    }
    if (kind === 'lab') {
      // One continuous glass band per storey
      return <rect x={x0 + 6} y={top + 5} width={s.w - 12} height={s.fh - 10} className={`${s.win} ${glow}`} />
    }
    if (kind === 'workshop') {
      // Tall arched windows
      const r = winW / 2
      const h = s.fh - 7
      return cells.map((x) => (
        <path
          key={x}
          d={`M ${x} ${top + 4 + h} V ${top + 4 + r} A ${r} ${r} 0 0 1 ${x + winW} ${top + 4 + r} V ${top + 4 + h} Z`}
          className={`${s.win} ${glow}`}
        />
      ))
    }
    const tall = kind === 'tower'
    return cells.map((x) => (
      <rect
        key={x}
        x={x}
        y={top + (tall ? 3 : 6)}
        width={winW}
        height={tall ? s.fh - 6 : s.fh - 12}
        className={`${s.win} ${glow}`}
      />
    ))
  }

  /** The roof, different for every kind. */
  function roof(): ReactNode {
    const midX = x0 + s.w / 2 + dx / 2
    const midY = yt - dy / 2
    switch (kind) {
      case 'tower': {
        // Stepped crown, antenna and a blinking beacon
        const cw = s.w * 0.55
        const cx = x0 + (s.w - cw) / 2 + dx * 0.35
        const cy = yt - dy * 0.35
        const ch = 14
        const ddx = dx * 0.45
        const ddy = dy * 0.45
        return (
          <>
            <polygon points={`${cx + cw},${cy - ch} ${cx + cw + ddx},${cy - ch - ddy} ${cx + cw + ddx},${cy - ddy} ${cx + cw},${cy}`} className={`${s.side} ${outline}`} />
            <rect x={cx} y={cy - ch} width={cw} height={ch} className={`${s.front} ${outline}`} />
            <polygon points={`${cx},${cy - ch} ${cx + ddx},${cy - ch - ddy} ${cx + cw + ddx},${cy - ch - ddy} ${cx + cw},${cy - ch}`} className={`${s.top} ${outline}`} />
            <line x1={cx + cw / 2 + ddx / 2} y1={cy - ch - ddy / 2} x2={cx + cw / 2 + ddx / 2} y2={cy - ch - ddy / 2 - 20} className="stroke-[#78716c]" strokeWidth={1.5} />
            <motion.circle
              cx={cx + cw / 2 + ddx / 2}
              cy={cy - ch - ddy / 2 - 21}
              r={2.5}
              className="fill-primary"
              animate={{ opacity: [1, 0.15, 1] }}
              transition={{ duration: 1.6, repeat: Infinity }}
            />
          </>
        )
      }
      case 'station': {
        // Barrel-vault roof with a clock
        const rise = 30
        const back = `M ${x0 + dx} ${yt - dy} Q ${x0 + s.w / 2 + dx} ${yt - dy - rise} ${x1 + dx} ${yt - dy}`
        const front = `M ${x0} ${yt} Q ${x0 + s.w / 2} ${yt - rise} ${x1} ${yt}`
        return (
          <>
            <path d={`${back} L ${x1} ${yt} L ${x0} ${yt} Z`} className="fill-[#c97a74]" />
            <path d={`${front} Z`} className="fill-primary" />
            <circle cx={x0 + s.w / 2} cy={yt - 8} r={5.5} className="fill-white stroke-[#62412e]" />
            <line x1={x0 + s.w / 2} y1={yt - 8} x2={x0 + s.w / 2} y2={yt - 12} className="stroke-[#62412e]" />
            <line x1={x0 + s.w / 2} y1={yt - 8} x2={x0 + s.w / 2 + 3} y2={yt - 8} className="stroke-[#62412e]" />
          </>
        )
      }
      case 'workshop':
        // Rooftop garden and a skylight
        return (
          <>
            <polygon points={`${x0 + 14},${yt - 6} ${x0 + 14 + 12},${yt - 13} ${x0 + 44},${yt - 13} ${x0 + 32},${yt - 6}`} className="fill-[#cdd6e0] stroke-[#a8a29e]" />
            {[0.55, 0.7, 0.85].map((k, i) => (
              <circle key={k} cx={x0 + s.w * k + dx * 0.4} cy={midY + (i % 2) * 4} r={i === 1 ? 7 : 5.5} className="fill-[#a9b89c]" />
            ))}
          </>
        )
      case 'mill': {
        // Sawtooth roof and a smoking chimney
        const teeth = 6
        const tw = s.w / teeth
        const ox = dx * 0.35
        const oy = -dy * 0.35
        const chX = x1 + dx * 0.55 - 7
        const chTop = midY - 62
        return (
          <>
            {Array.from({ length: teeth }, (_, i) => {
              const tx = x0 + i * tw + ox
              const ty = yt + oy
              return (
                <g key={i}>
                  <polygon points={`${tx},${ty} ${tx},${ty - 15} ${tx + tw},${ty}`} className="fill-[#62412e]" />
                  <polygon points={`${tx},${ty - 15} ${tx + 4},${ty - 12} ${tx + 4},${ty}`} className="fill-[#cdd6e0]" />
                </g>
              )
            })}
            <rect x={chX} y={chTop} width={12} height={midY - chTop} className="fill-[#b45a3c] stroke-[#8a4a33]" />
            <rect x={chX} y={chTop + 6} width={12} height={4} className="fill-primary" />
            {[0, 1, 2].map((i) => (
              <motion.circle
                key={i}
                cx={chX + 6}
                cy={chTop - 4}
                r={4 + i}
                className="fill-[#d6d3d1]"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.7, 0], y: [0, -22], x: [0, 6 + i * 3] }}
                transition={{ duration: 3, repeat: Infinity, delay: i, ease: 'easeOut' }}
              />
            ))}
          </>
        )
      }
      case 'lab':
        // Solar panels and a dome
        return (
          <>
            {[0, 1, 2].map((i) => {
              const px = x0 + 10 + i * 18 + dx * 0.2
              const py = yt - dy * 0.2
              return <polygon key={i} points={`${px},${py} ${px + 8},${py - 9} ${px + 22},${py - 9} ${px + 14},${py}`} className="fill-[#3f4a5a]" />
            })}
            <path d={`M ${midX + 4} ${midY} A 16 13 0 0 1 ${midX + 36} ${midY} Z`} className={`fill-white ${outline}`} />
          </>
        )
      case 'house': {
        // Gabled roof with a chimney
        const ridge = 28
        const apexX = x0 + s.w / 2
        return (
          <>
            <rect x={x0 + s.w * 0.68 + dx * 0.5} y={yt - dy * 0.5 - ridge} width={9} height={ridge} className="fill-[#b45a3c]" />
            <polygon points={`${apexX},${yt - ridge} ${apexX + dx},${yt - ridge - dy} ${x1 + dx},${yt - dy} ${x1},${yt}`} className="fill-[#7a1616]" />
            <polygon points={`${x0 - 4},${yt + 1} ${apexX},${yt - ridge} ${x1 + 4},${yt + 1}`} className="fill-primary" />
          </>
        )
      }
    }
  }

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(building.id)}
      style={{ left: `${building.x}%`, top: `${building.y}%` }}
      className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, type: 'spring', stiffness: 160, damping: 18 }}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.97 }}
    >
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible" aria-hidden="true">
        {/* Ground shadow */}
        <polygon
          points={`${x0 - 6},${yb + 4} ${x1 + 8},${yb + 4} ${x1 + dx + 10},${yb - dy + 4} ${x0 + dx - 2},${yb - dy + 4}`}
          className="fill-black/[0.06]"
        />

        {/* The box rises from the ground */}
        <motion.g
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          style={{ originY: 1 }}
          transition={{ delay: delay + 0.1, duration: 0.5, ease: 'easeOut' }}
        >
          <polygon points={`${x1},${yt} ${x1 + dx},${yt - dy} ${x1 + dx},${yb - dy} ${x1},${yb}`} className={`${s.side} ${outline}`} />
          <rect x={x0} y={yt} width={s.w} height={yb - yt} className={`${s.front} ${outline}`} />
          {kind !== 'house' && (
            <polygon points={`${x0},${yt} ${x0 + dx},${yt - dy} ${x1 + dx},${yt - dy} ${x1},${yt}`} className={`${s.top} ${outline}`} />
          )}
          {/* Floor lines on the side */}
          {Array.from({ length: floors - 1 }, (_, f) => {
            const y = yb - (f + 1) * s.fh
            return <line key={f} x1={x1} y1={y} x2={x1 + dx} y2={y - dy} className="stroke-black/10" />
          })}
        </motion.g>

        {/* Windows light up storey by storey, ground floor first */}
        {Array.from({ length: floors }, (_, f) => (
          <motion.g
            key={f}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: delay + 0.35 + f * 0.08 }}
          >
            {storey(f)}
          </motion.g>
        ))}

        {/* Then the roof lands */}
        <motion.g
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: roofDelay, type: 'spring', stiffness: 260, damping: 16 }}
        >
          {roof()}
        </motion.g>
      </svg>

      <span className="mt-1 flex flex-col items-center text-center">
        <span className="font-marcellus text-lg text-gray-900 transition-colors group-hover:text-primary">
          {building.name}
        </span>
        <span className="eyebrow text-gray-400">{building.area}</span>
        <span className="mt-1.5 flex items-center gap-2 text-xs text-gray-500">
          <span className="bg-primary px-1.5 py-0.5 text-[10px] font-bold text-white">{free} free</span>
          {floors} floors · {spaces.length} spaces
        </span>
      </span>
    </motion.button>
  )
}
