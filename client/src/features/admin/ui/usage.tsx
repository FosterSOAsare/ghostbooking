import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { BuildingStats } from '../data/metrics'

// The two coloured series passed the colour-blind check; available is the grey remainder of each bar.
const series = [
  { key: 'checkedIn', label: 'Checked in', color: '#941b1b' },
  { key: 'booked', label: 'Booked, not checked in', color: '#d97706' },
  { key: 'available', label: 'Available', color: '#e5e7eb' },
] as const

const tick = { fontSize: 11, fill: '#6b7280' }

/** Each building's spaces right now as one 100% bar, so buildings of different sizes compare. */
export function UsageChart({ stats }: { stats: BuildingStats[] }) {
  const data = stats.map((b) => ({
    name: b.name,
    total: b.total,
    checkedIn: b.counts.CHECKED_IN,
    booked: b.counts.BOOKED,
    available: b.counts.AVAILABLE,
  }))

  return (
    <div>
      <ul className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Legend">
        {series.map((s) => (
          <li key={s.key} className="flex items-center gap-2 text-xs text-gray-600">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} />
            {s.label}
          </li>
        ))}
      </ul>
      <ResponsiveContainer width="100%" height={stats.length * 44 + 32}>
        <BarChart data={data} layout="vertical" stackOffset="expand" margin={{ top: 16, right: 8, bottom: 0, left: 0 }} barCategoryGap={14} accessibilityLayer>
          <XAxis type="number" tickFormatter={(v: number) => `${Math.round(v * 100)}%`} tick={tick} tickLine={false} axisLine={{ stroke: '#e5e7eb' }} />
          <YAxis type="category" dataKey="name" width={190} tick={{ ...tick, fill: '#111827', fontSize: 13 }} tickLine={false} axisLine={false} />
          <Tooltip
            cursor={{ fill: '#f9fafb' }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <div className="bg-charcoal px-3 py-2 text-xs text-white shadow">
                  <p className="font-semibold">
                    {payload[0].payload.name} · {payload[0].payload.total} spaces
                  </p>
                  {series.map((s) => (
                    <p key={s.key} className="mt-0.5 flex items-center gap-2 tabular-nums">
                      <span className="h-2 w-2 rounded-sm" style={{ background: s.color }} />
                      {s.label}: {payload[0].payload[s.key]}
                    </p>
                  ))}
                </div>
              ) : null
            }
          />
          {/* A 2px white stroke keeps a gap between the parts of each bar */}
          {series.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.label}
              stackId="spaces"
              fill={s.color}
              stroke="#ffffff"
              strokeWidth={2}
              radius={i === 0 ? [4, 0, 0, 4] : i === series.length - 1 ? [0, 4, 4, 0] : 0}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
