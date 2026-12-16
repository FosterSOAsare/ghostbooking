import { ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Building } from '../../floor-plan/actions'

interface Props {
  buildings: Building[]
  selectedId: number
  onSelect: (id: number) => void
}

/**
 * Phones only: stays at the top while its parent scrolls, so another building is always one tap away. Hidden while
 * the building buttons are still on screen. The parent needs `relative`, and `scroll-mt-24` to clear the bar.
 */
export function BuildingSelect({ buildings, selectedId, onSelect }: Props) {
  const start = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    if (!start.current) return
    // The margin counts everything below the screen as visible, so only scrolling past the start shows the bar.
    const observer = new IntersectionObserver(([entry]) => setShown(!entry.isIntersecting), {
      rootMargin: '0px 0px 100000px 0px',
    })
    observer.observe(start.current)
    return () => observer.disconnect()
  }, [])

  return (
    // Starts above the parent, where the bar covers what is left of the buttons and not the parent's first lines.
    <div className="pointer-events-none absolute inset-x-0 -top-26 bottom-0 z-10 md:hidden">
      <div ref={start} className="-mb-px h-px" />
      <div
        className={`sticky top-0 -mx-4 border-b border-gray-200 bg-page px-4 py-3 transition-[translate,visibility] duration-200 sm:-mx-6 sm:px-6 ${
          shown ? 'pointer-events-auto' : 'invisible -translate-y-full'
        }`}
      >
        <select
          aria-label="Building"
          value={selectedId}
          onChange={(e) => {
            onSelect(Number(e.target.value))
            // Or the new building would open as far down as the old one was scrolled.
            start.current?.parentElement?.parentElement?.scrollIntoView()
          }}
          className="w-full cursor-pointer appearance-none border border-gray-200 bg-white py-3 pl-4 pr-10 font-marcellus text-lg text-gray-900 focus:border-primary focus:outline-none"
        >
          {buildings.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-8 top-1/2 h-4 w-4 -translate-y-1/2 text-primary sm:right-10" aria-hidden="true" />
      </div>
    </div>
  )
}
