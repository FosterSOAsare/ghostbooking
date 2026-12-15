import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import { BuildingPicker } from '../../features/admin/ui/buildings'
import { FloorTable } from '../../features/admin/ui/floor'
import { QrModal, type QrSpace } from '../../features/admin/ui/qr'
import { useBuildings, useBuildingWithFloors } from '../../features/floor-plan/actions/queries'
import { buildings, findSpace } from '../../features/shared/data/buildings'

const spacesIn = (b: (typeof buildings)[number]) => b.floors.flatMap((f) => f.spaces)

/** /admin/buildings: every building, floor and space, and the QR codes for check-in. ?building= and ?qr= keep the view. */
export function AdminBuildings() {
  const [searchParams, setSearchParams] = useSearchParams()
  const building = buildings.find((b) => b.id === searchParams.get('building')) ?? buildings[0]

  const found = findSpace(searchParams.get('qr') ?? '')

  // This page still lists the sample data, so the building's id and the floor's level come from the server.
  const site = useBuildings()
  const buildingName = (found?.building ?? building).name
  const saved = useBuildingWithFloors(site.data?.find((b) => b.name === buildingName)?.id ?? null)
  const level = saved.data?.floors.find((f) => f.name === found?.floor.name)?.level
  const qrError = site.error ?? saved.error

  const qr: QrSpace | null = found && saved.data && level !== undefined
    ? {
        buildingId: saved.data.id,
        level,
        name: found.space.name,
        label: found.space.type === 'ROOM' ? `Room ${found.space.name}` : `Desk ${found.space.name}`,
        location: `${found.building.name} · ${found.floor.name}`,
      }
    : null

  const setParam = useCallback(
    (key: string, value: string | null) =>
      setSearchParams(
        (params) => {
          if (value === null) params.delete(key)
          else params.set(key, value)
          return params
        },
        { replace: true },
      ),
    [setSearchParams],
  )
  const closeQr = useCallback(() => setParam('qr', null), [setParam])

  const total = buildings.reduce((n, b) => n + spacesIn(b).length, 0)
  const needQr = buildings.reduce((n, b) => n + spacesIn(b).filter((s) => !s.sensor).length, 0)

  return (
    <>
      <div>
        <h1 className="text-4xl leading-tight">Buildings and QR codes</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-gray-500">
          {buildings.length} buildings and {total} spaces. Spaces with a sensor check people in on their own. The{' '}
          {needQr} without one need a QR code on the desk or door, so people can check in by scanning it.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[16rem_1fr]">
        <BuildingPicker selectedId={building.id} onSelect={(id) => setParam('building', id)} />

        {/* Floors of the selected building */}
        <div className="space-y-6">
          <div>
            <h2 className="text-3xl">{building.name}</h2>
            <p className="eyebrow mt-1 text-gray-400">{building.area}</p>
            {qrError && <p className="mt-3 text-sm text-primary">QR codes can't be created now. {qrError.message}</p>}
          </div>
          {building.floors.map((floor) => (
            <FloorTable key={floor.id} floor={floor} onQr={(id) => setParam('qr', id)} />
          ))}
        </div>
      </div>

      <QrModal space={qr} onClose={closeQr} />
    </>
  )
}
