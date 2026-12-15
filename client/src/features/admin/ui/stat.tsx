/** One headline number on the admin overview, with a line saying what it counts. */
export function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="border border-gray-100 bg-white p-4 sm:p-6 shadow-sm">
      <p className="eyebrow text-gray-500">{label}</p>
      <p className="mt-2 font-marcellus text-3xl sm:mt-3 sm:text-4xl tabular-nums text-gray-900">{value}</p>
      <p className="mt-2 text-xs text-gray-500">{detail}</p>
    </div>
  )
}
