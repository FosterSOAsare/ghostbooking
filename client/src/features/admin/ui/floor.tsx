import type { FloorSummary } from '../../floor-plan/actions'
import { useFloorSpaces } from '../../floor-plan/actions/queries'
import { LoadError, Loading } from '../../shared/ui/loading'

interface Props {
  buildingId: number
  floor: FloorSummary
  onQr: (spaceId: number) => void
}

/** Every room and desk on one floor and how people check in there. Two columns on phones. */
export function FloorTable({ buildingId, floor, onQr }: Props) {
  const { data: spaces, error, refetch } = useFloorSpaces(buildingId, floor.id)
  const needQr = spaces?.filter((s) => !s.hasSensor).length ?? 0

  return (
    <section className="border border-gray-100 bg-white shadow-sm">
      <div className="flex items-baseline justify-between gap-4 border-b border-gray-100 p-4 sm:px-6">
        <h3 className="whitespace-nowrap text-xl">{floor.name}</h3>
        <p className="eyebrow text-right text-gray-400">
          {floor.rooms} rooms · {floor.desks} desks
          {needQr > 0 && <span className="text-amber-700"> · {needQr} need a QR code</span>}
        </p>
      </div>

      {!spaces ? (
        error ? (
          <LoadError message={error.message} onRetry={() => refetch()} />
        ) : (
          <Loading label="Loading spaces" />
        )
      ) : (
        <table className="block w-full text-left text-sm md:table">
          <thead className="hidden md:table-header-group">
            <tr className="eyebrow text-gray-400">
              <th className="px-6 py-3 font-bold">Space</th>
              <th className="px-6 py-3 font-bold">Type</th>
              <th className="px-6 py-3 font-bold">Check-in</th>
              <th className="px-6 py-3">
                <span className="sr-only">QR code</span>
              </th>
            </tr>
          </thead>
          <tbody className="block md:table-row-group">
            {spaces.map((space) => (
              <tr
                key={space.id}
                className="grid grid-cols-2 items-center border-t border-gray-100 py-2 first:border-t-0 md:table-row md:py-0 md:first:border-t"
              >
                <td className="block px-4 py-1.5 sm:px-6 font-marcellus text-base text-gray-900 md:table-cell md:py-3">{space.name}</td>
                <td className="block px-4 py-1.5 sm:px-6 text-gray-600 md:table-cell md:py-3">
                  {space.type === 'ROOM' ? `Room · ${space.capacity} seats` : 'Desk'}
                </td>
                <td className="block px-4 py-1.5 sm:px-6 md:table-cell md:py-3">
                  {space.hasSensor ? (
                    <span className="eyebrow border border-gray-200 px-2 py-1 text-gray-500">Sensor</span>
                  ) : (
                    <span className="eyebrow whitespace-nowrap border border-amber-400 bg-amber-50 px-2 py-1 text-amber-900">Needs QR code</span>
                  )}
                </td>
                <td className="block px-4 py-1.5 sm:px-6 md:table-cell md:py-3 md:text-right">
                  <button
                    type="button"
                    onClick={() => onQr(space.id)}
                    className={`cursor-pointer whitespace-nowrap px-2.5 py-2 sm:px-4 text-[10px] font-bold uppercase tracking-widest transition-colors ${
                      space.hasSensor
                        ? 'border border-gray-300 text-gray-600 hover:border-primary hover:text-primary'
                        : 'bg-primary text-white hover:bg-black'
                    }`}
                  >
                    Create QR code
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
