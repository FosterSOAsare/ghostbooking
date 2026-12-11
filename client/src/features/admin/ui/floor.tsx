import type { Floor } from '../../shared/data/floors'

interface Props {
  floor: Floor
  onQr: (spaceId: string) => void
}

/** Every space on one floor and how people check in there. Spaces without a sensor need a QR code. */
export function FloorTable({ floor, onQr }: Props) {
  const needQr = floor.spaces.filter((s) => !s.sensor).length

  return (
    <section className="border border-gray-100 bg-white shadow-sm">
      <div className="flex items-baseline justify-between gap-4 border-b border-gray-100 px-6 py-4">
        <h3 className="text-xl">{floor.name}</h3>
        <p className="eyebrow text-gray-400">
          {floor.spaces.length} spaces
          {needQr > 0 && <span className="text-amber-700"> · {needQr} need a QR code</span>}
        </p>
      </div>

      <table className="w-full text-left text-sm">
        <thead>
          <tr className="eyebrow text-gray-400">
            <th className="px-6 py-3 font-bold">Space</th>
            <th className="px-6 py-3 font-bold">Type</th>
            <th className="px-6 py-3 font-bold">Check-in</th>
            <th className="px-6 py-3">
              <span className="sr-only">QR code</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {floor.spaces.map((space) => {
            const needsQr = !space.sensor
            return (
              <tr key={space.id} className="border-t border-gray-100">
                <td className="px-6 py-3 font-marcellus text-base text-gray-900">{space.name}</td>
                <td className="px-6 py-3 text-gray-600">
                  {space.type === 'ROOM' ? `Room · ${space.seats} seats` : `Desk · Zone ${space.zone}`}
                </td>
                <td className="px-6 py-3">
                  {needsQr ? (
                    <span className="eyebrow border border-amber-400 bg-amber-50 px-2 py-1 text-amber-900">Needs QR code</span>
                  ) : (
                    <span className="eyebrow border border-gray-200 px-2 py-1 text-gray-500">Sensor</span>
                  )}
                </td>
                <td className="px-6 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onQr(space.id)}
                    className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${
                      needsQr
                        ? 'bg-primary text-white hover:bg-black'
                        : 'border border-gray-300 text-gray-600 hover:border-primary hover:text-primary'
                    }`}
                  >
                    Create QR code
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
