import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import { BuildingFloors } from '../../features/admin/ui/building-floors'
import { BuildingPicker } from '../../features/admin/ui/buildings'
import { QrModal, type QrSpace } from '../../features/admin/ui/qr'
import { useSpace } from '../../features/bookings/actions/queries'
import { useBuildings } from '../../features/floor-plan/actions/queries'
import { LoadError, Loading } from '../../features/shared/ui/loading'

/**
 * /admin/buildings: every building, floor and space, and the QR codes for check-in. ?building= and ?qr= (the space
 * whose code is open) are ids and keep the view.
 */
export function AdminBuildings() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: buildings, error, refetch } = useBuildings()
  const building = buildings?.find((b) => b.id === Number(searchParams.get('building'))) ?? buildings?.[0]

  const { data: space, error: qrError } = useSpace(Number(searchParams.get('qr')) || null)
  const qr: QrSpace | null = space
    ? {
        buildingId: space.building.id,
        level: space.floor.level,
        name: space.name,
        label: `${space.type === 'ROOM' ? 'Room' : 'Desk'} ${space.name}`,
        location: `${space.building.name} · ${space.floor.name}`,
      }
    : null

  const setParam = useCallback(
    (key: string, value: number | null) =>
      setSearchParams(
        (params) => {
          if (value === null) params.delete(key)
          else params.set(key, String(value))
          return params
        },
        { replace: true },
      ),
    [setSearchParams],
  )
  const closeQr = useCallback(() => setParam('qr', null), [setParam])

  return (
    <>
      <h1 className="text-3xl leading-tight sm:text-4xl">Buildings and QR codes</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-gray-500">
        {buildings && `${buildings.length} buildings and ${buildings.reduce((n, b) => n + b.spaces, 0)} spaces. `}
        Spaces with a sensor check people in on their own. Those without one need a QR code on the desk or door, so
        people can check in by scanning it.
      </p>
      {qrError && <p className="mt-3 text-sm text-primary">The QR code can't be shown. {qrError.message}</p>}

      <div className="mt-6 sm:mt-10">
        {buildings && building ? (
          <div className="grid gap-8 lg:grid-cols-[16rem_1fr]">
            <BuildingPicker buildings={buildings} selectedId={building.id} onSelect={(id) => setParam('building', id)} />
            <BuildingFloors
              building={building}
              buildings={buildings}
              onSelect={(id) => setParam('building', id)}
              onQr={(id) => setParam('qr', id)}
            />
          </div>
        ) : error ? (
          <LoadError message={error.message} onRetry={() => refetch()} />
        ) : (
          <Loading label="Loading buildings" />
        )}
      </div>

      <QrModal space={qr} onClose={closeQr} />
    </>
  )
}
