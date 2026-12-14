import { motion } from 'motion/react'
import type { FloorSpace } from '../actions'
import { Tile } from './tile'

interface Props {
  spaces: FloorSpace[]
  selectedId: number | null
  onSelect: (id: number) => void
}

const wall = 'border-gray-300'

// Rooms and seats pop in one after another.
const stagger = {
  hidden: {},
  show: { transition: { delayChildren: 0.15, staggerChildren: 0.025 } },
}

/** Split desks into pods of 4 (two facing pairs around one table). */
function pods(desks: FloorSpace[]): FloorSpace[][] {
  const out: FloorSpace[][] = []
  for (let i = 0; i < desks.length; i += 4) out.push(desks.slice(i, i + 4))
  return out
}

export function Plan({ spaces, selectedId, onSelect }: Props) {
  const rooms = spaces.filter((s) => s.type === 'ROOM')
  const desks = spaces.filter((s) => s.type === 'DESK')

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className={`relative border-[3px] bg-white ${wall}`}>
      {/* Meeting rooms along the top wall, four to a row, each with a door onto the corridor */}
      <div className="grid grid-cols-4">
        {rooms.map((room, i) => (
          <div
            key={room.id}
            className={`relative h-36 border-b-[3px] p-2 ${wall} ${i % 4 < 3 ? 'border-r-[3px]' : ''}`}
          >
            <Tile space={room} selected={room.id === selectedId} onSelect={onSelect} />
            <span className="absolute -bottom-[3px] left-6 h-[3px] w-10 bg-white" aria-hidden="true" />
          </div>
        ))}
      </div>

      <p className="eyebrow px-6 py-3 text-gray-300">Corridor</p>

      {/* Open space: desks in pods of four */}
      <section className="px-6 pb-12">
        <p className="eyebrow text-gray-500">Open space</p>
        <div className="mt-4 flex flex-wrap gap-6">
          {pods(desks).map((pod) => (
            <div key={pod[0].id} className="grid w-48 grid-cols-2 gap-1.5 bg-gray-100 p-1.5">
              {pod.map((desk) => (
                <Tile key={desk.id} space={desk} selected={desk.id === selectedId} onSelect={onSelect} />
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Entrance: a gap in the bottom wall */}
      <span className="absolute -bottom-[3px] left-1/2 h-[3px] w-20 -translate-x-1/2 bg-page" aria-hidden="true" />
      <span className="eyebrow absolute -bottom-6 left-1/2 -translate-x-1/2 text-gray-400">Entrance</span>
    </motion.div>
  )
}
