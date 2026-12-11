import { spaceOptions } from '../../shared/data/bookings'

const inputClass =
  'w-full border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 focus:border-primary focus:outline-none'

export function BookingForm() {
  return (
    <section className="border border-gray-100 bg-white p-8 shadow-sm">
      <p className="eyebrow text-gray-500">New booking</p>
      <h2 className="mt-2 text-2xl">Reserve</h2>

      <form className="mt-6 space-y-5" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor="space" className="eyebrow mb-2 block text-gray-400">
            Space
          </label>
          <select id="space" className={inputClass} defaultValue="D-08">
            {spaceOptions.map((group) => (
              <optgroup key={group.group} label={group.group}>
                {group.options.map((option) => (
                  <option key={option.value} value={option.value} disabled={option.disabled}>
                    {option.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="start" className="eyebrow mb-2 block text-gray-400">
              Start
            </label>
            <input id="start" type="time" defaultValue="11:00" className={inputClass} />
          </div>
          <div>
            <label htmlFor="end" className="eyebrow mb-2 block text-gray-400">
              End
            </label>
            <input id="end" type="time" defaultValue="13:00" className={inputClass} />
          </div>
        </div>

        <div>
          <label htmlFor="name" className="eyebrow mb-2 block text-gray-400">
            Your name
          </label>
          <input id="name" placeholder="e.g. Léa M." className={inputClass} />
        </div>

        {/* Conflict message (shown when the server answers 409) */}
        <div className="flex gap-3 border-l-2 border-primary bg-primary/5 p-4 text-sm">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center bg-primary text-[11px] font-bold text-white">
            !
          </span>
          <div>
            <p className="font-semibold text-gray-900">Desk D-04 was just taken</p>
            <p className="mt-1 text-gray-600">Someone booked 10:10-13:00 a moment before you. Pick another desk.</p>
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-primary px-7 py-4 text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black"
        >
          Book space
        </button>
      </form>
    </section>
  )
}
