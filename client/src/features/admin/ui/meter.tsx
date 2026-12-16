interface Props {
  title: string
  /** The part being measured, e.g. spaces with a sensor. */
  part: { label: string; value: number }
  /** The rest of the whole, e.g. spaces that use a QR code. */
  rest: { label: string; value: number }
  note: string
}

/** One share of a whole as a single bar: clearer than a two-slice pie. */
export function Meter({ title, part, rest, note }: Props) {
  const total = part.value + rest.value
  const share = total ? Math.round((part.value / total) * 100) : 0

  return (
    <section className="border border-gray-100 bg-white p-4 sm:p-6 shadow-sm">
      <h2 className="text-xl">{title}</h2>
      <p className="mt-4 font-marcellus text-4xl tabular-nums text-gray-900">{share}%</p>
      <p className="mt-1 text-xs text-gray-500">{part.label}</p>
      <div
        className="mt-4 flex h-3 gap-0.5"
        role="img"
        aria-label={`${part.value} ${part.label.toLowerCase()}, ${rest.value} ${rest.label.toLowerCase()}`}
      >
        <div className="h-full rounded-l bg-charcoal" style={{ width: `${share}%` }} />
        <div className="h-full flex-1 rounded-r bg-gray-200" />
      </div>
      <ul className="mt-4 space-y-2 text-sm">
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-charcoal" />
          <span className="flex-1 text-gray-600">{part.label}</span>
          <span className="tabular-nums font-semibold text-gray-900">{part.value}</span>
        </li>
        <li className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-gray-200" />
          <span className="flex-1 text-gray-600">{rest.label}</span>
          <span className="tabular-nums font-semibold text-gray-900">{rest.value}</span>
        </li>
      </ul>
      <p className="mt-4 text-xs text-gray-500">{note}</p>
    </section>
  )
}
