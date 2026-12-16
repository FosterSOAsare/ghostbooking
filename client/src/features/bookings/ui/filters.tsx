import { useEffect, useRef } from 'react'
import { backToStart } from '../../shared/utils/scroll'

interface Filter {
  /** The ?status= value; null shows everything. */
  value: string | null
  label: string
  count?: number
}

/**
 * The status chips above a list, with how many each one shows. On phones they are one row that scrolls sideways and
 * stays at the top while the list scrolls.
 */
export function StatusFilters({
  filters,
  value,
  onChange,
}: {
  filters: Filter[]
  value: string | null
  onChange: (value: string | null) => void
}) {
  const bar = useRef<HTMLDivElement>(null)

  // Keeps the chosen chip in view on phones. Again once the counts are in, as they make the chips wider.
  const counted = filters.some((f) => f.count !== undefined)
  useEffect(() => {
    const chosen = bar.current?.querySelector<HTMLElement>('[aria-pressed=true]')
    if (chosen) bar.current?.scrollTo({ left: chosen.offsetLeft - 16, behavior: 'smooth' })
  }, [value, counted])

  return (
    <div
      ref={bar}
      role="group"
      aria-label="Filter by status"
      className="flex gap-2 max-md:sticky max-md:top-0 max-md:z-10 max-md:-mx-4 max-md:-mt-3 max-md:overflow-x-auto max-md:border-b max-md:border-gray-200 max-md:bg-page max-md:px-4 max-md:py-3 max-md:[scrollbar-width:none] sm:max-md:-mx-6 sm:max-md:px-6 md:flex-wrap"
    >
      {filters.map((f) => {
        const active = f.value === value
        return (
          <button
            key={f.label}
            type="button"
            aria-pressed={active}
            onClick={() => {
              onChange(f.value)
              backToStart(bar.current)
            }}
            className={`flex shrink-0 cursor-pointer whitespace-nowrap items-center gap-2 border px-3.5 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${
              active ? 'border-primary bg-primary text-white' : 'border-gray-200 bg-white text-gray-600 hover:border-primary hover:text-primary'
            }`}
          >
            {f.label}
            {f.count !== undefined && (
              <span className={`tabular-nums ${active ? 'text-white/70' : 'text-gray-400'}`}>{f.count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
