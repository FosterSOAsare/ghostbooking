/** The periods the overview can show. `days` counts today. */
export const periods = [
  { days: 1, label: 'Today', inText: 'today' },
  { days: 7, label: '7 days', inText: 'in the last 7 days' },
  { days: 30, label: '30 days', inText: 'in the last 30 days' },
]

export type Period = (typeof periods)[number]
