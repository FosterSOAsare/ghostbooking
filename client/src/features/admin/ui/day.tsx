import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

interface Props {
  data: { minute: number; booked: number }[]
  /** Minutes since midnight for the "now" line. */
  now: number
}

const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const tick = { fontSize: 11, fill: '#6b7280' }

/** One series, so no legend: spaces booked at each quarter hour, with a line at the current time. */
export function DayChart({ data, now }: Props) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 16, right: 24, bottom: 0, left: -16 }} accessibilityLayer>
        <CartesianGrid vertical={false} stroke="#f3f4f6" />
        <XAxis
          dataKey="minute"
          type="number"
          domain={[data[0].minute, data[data.length - 1].minute]}
          ticks={data.filter((d) => d.minute % 120 === 0).map((d) => d.minute)}
          tickFormatter={clock}
          tick={tick}
          tickLine={false}
          axisLine={{ stroke: '#e5e7eb' }}
        />
        <YAxis tick={tick} tickLine={false} axisLine={false} allowDecimals={false} width={48} />
        <Tooltip
          cursor={{ stroke: '#2a2e33', strokeWidth: 1 }}
          content={({ active, payload }) =>
            active && payload?.length ? (
              <div className="bg-charcoal px-3 py-2 text-xs text-white shadow">
                <p className="font-semibold tabular-nums">{clock(payload[0].payload.minute)}</p>
                <p className="mt-0.5 tabular-nums">{payload[0].value} spaces booked</p>
              </div>
            ) : null
          }
        />
        <ReferenceLine
          x={now}
          stroke="#2a2e33"
          strokeDasharray="3 3"
          label={{ value: `Now ${clock(now)}`, position: 'top', fontSize: 11, fill: '#2a2e33' }}
        />
        <Area type="stepAfter" dataKey="booked" stroke="#941b1b" strokeWidth={2} fill="#941b1b" fillOpacity={0.08} activeDot={{ r: 4, stroke: '#fff', strokeWidth: 2 }} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
