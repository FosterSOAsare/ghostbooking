import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

export interface DonutPart {
  label: string
  value: number
  color: string
}

interface Props {
  title: string
  parts: DonutPart[]
  /** The figure in the hole, e.g. "34%", and what it means. */
  center: { value: string; label: string }
}

const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0)

/** One whole split into a few parts. The list beside it names each part with its count, so colour is never the only key. */
export function Donut({ title, parts, center }: Props) {
  const total = parts.reduce((n, p) => n + p.value, 0)

  return (
    <section className="border border-gray-100 bg-white p-4 sm:p-6 shadow-sm">
      <h2 className="text-xl">{title}</h2>
      <div className="mt-4 flex flex-col items-center gap-5">
        <div className="relative h-40 w-40 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart accessibilityLayer>
              {/* A 2px white stroke keeps a gap between the slices */}
              <Pie
                data={parts}
                dataKey="value"
                nameKey="label"
                innerRadius="68%"
                outerRadius="100%"
                startAngle={90}
                endAngle={-270}
                stroke="#ffffff"
                strokeWidth={2}
                isAnimationActive
              >
                {parts.map((p) => (
                  <Cell key={p.label} fill={p.color} />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) =>
                  active && payload?.length ? (
                    <div className="bg-charcoal px-3 py-2 text-xs text-white shadow">
                      <p className="font-semibold">{payload[0].name}</p>
                      <p className="mt-0.5 tabular-nums">
                        {payload[0].value} · {pct(Number(payload[0].value), total)}%
                      </p>
                    </div>
                  ) : null
                }
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-marcellus text-2xl tabular-nums text-gray-900">{center.value}</span>
            <span className="eyebrow text-[9px] text-gray-400">{center.label}</span>
          </div>
        </div>

        <ul className="w-full space-y-2.5">
          {parts.map((p) => (
            <li key={p.label} className="flex items-center gap-2 text-sm">
              <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: p.color }} />
              <span className="flex-1 text-gray-600">{p.label}</span>
              <span className="tabular-nums font-semibold text-gray-900">{p.value}</span>
              <span className="w-9 text-right text-xs tabular-nums text-gray-400">{pct(p.value, total)}%</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
