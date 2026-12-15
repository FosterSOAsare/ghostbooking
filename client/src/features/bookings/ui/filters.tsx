interface Filter {
  /** The ?status= value; null shows everything. */
  value: string | null
  label: string
  count?: number
}

/** The status chips above a list, with how many each one shows. */
export function StatusFilters({
  filters,
  value,
  onChange,
}: {
  filters: Filter[]
  value: string | null
  onChange: (value: string | null) => void
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
      {filters.map((f) => {
        const active = f.value === value
        return (
          <button
            key={f.label}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(f.value)}
            className={`flex cursor-pointer items-center gap-2 border px-3.5 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${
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
