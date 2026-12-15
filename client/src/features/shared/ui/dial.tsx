import type { ReactNode } from 'react'

interface Props {
  /** The stroke colour of each of the 60 ticks, clockwise from the top, e.g. "stroke-primary". */
  tick: (minute: number) => string
  /** The minute the hand points at. Left out when the dial isn't showing the clock. */
  hand?: number
  /** Sets the width; the height follows. */
  className: string
  children?: ReactNode
}

const at = (minute: number, radius: number) => {
  const angle = (minute / 60) * 2 * Math.PI
  return { x: 120 + radius * Math.sin(angle), y: 120 - radius * Math.cos(angle) }
}

/** A clock face with one tick per minute and something in the middle. */
export function Dial({ tick, hand, className, children }: Props) {
  const tip = hand === undefined ? null : at(hand, 78)

  return (
    <div className={`relative aspect-square ${className}`}>
      <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true">
        {Array.from({ length: 60 }, (_, i) => {
          const from = at(i, i % 15 === 0 ? 86 : 92)
          const to = at(i, 114)
          return (
            <line
              key={i}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              strokeWidth={5}
              className={tick(i)}
            />
          )
        })}
        {tip && <circle cx={tip.x} cy={tip.y} r={4.5} className="fill-charcoal" />}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  )
}
