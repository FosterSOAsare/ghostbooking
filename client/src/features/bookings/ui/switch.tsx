const options = [
  { mine: false, label: 'All spaces' },
  { mine: true, label: 'My spaces' },
]

/** Every space, or only those the signed-in person has booked today. */
export function BookingSwitch({ mine, onChange }: { mine: boolean; onChange: (mine: boolean) => void }) {
  return (
    <div className="flex" role="group" aria-label="What to show">
      {options.map((option, i) => {
        const active = option.mine === mine
        return (
          <button
            key={option.label}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.mine)}
            className={`cursor-pointer border px-3.5 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${
              active
                ? 'relative z-10 border-primary bg-primary text-white'
                : 'border-gray-200 bg-white text-gray-600 hover:border-primary hover:text-primary'
            } ${i > 0 ? '-ml-px' : ''}`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
