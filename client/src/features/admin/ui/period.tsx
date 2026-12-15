import { periods, type Period } from '../utils/period'

/** Which days the overview's booking numbers cover. */
export function PeriodFilter({ value, onChange }: { value: Period; onChange: (period: Period) => void }) {
  return (
    <div className="flex" role="group" aria-label="Period">
      {periods.map((period, i) => {
        const active = period === value
        return (
          <button
            key={period.days}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(period)}
            className={`cursor-pointer border px-3.5 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${
              active
                ? 'relative z-10 border-primary bg-primary text-white'
                : 'border-gray-200 bg-white text-gray-600 hover:border-primary hover:text-primary'
            } ${i > 0 ? '-ml-px' : ''}`}
          >
            {period.label}
          </button>
        )
      })}
    </div>
  )
}
