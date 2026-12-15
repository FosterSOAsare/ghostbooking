import { useCallback, useState } from 'react'
import type { Building } from '../../floor-plan/actions'
import { LoadError, Loading } from '../../shared/ui/loading'
import type { Sensor } from '../actions'
import { useBuildingSensors } from '../actions/queries'
import { ReadingModal } from './reading'
import { SensorTable } from './sensors'

/** Every sensor in a building, floor by floor, and the popup to simulate a reading. */
export function BuildingSensors({ building }: { building: Building }) {
  const { data, error, refetch } = useBuildingSensors(building.id)
  // A copy of the sensor as it was clicked, so the popup still shows the booking its reading ended.
  const [simulating, setSimulating] = useState<Sensor | null>(null)
  const closeReading = useCallback(() => setSimulating(null), [])

  // The server sends them floor by floor.
  const floors = [...new Set(data?.map((sensor) => sensor.floor))]

  return (
    <div className="mt-6 space-y-6 sm:mt-8">
      {!data ? (
        error ? (
          <LoadError message={error.message} onRetry={() => refetch()} />
        ) : (
          <Loading label="Loading sensors" />
        )
      ) : data.length === 0 ? (
        <p className="border border-gray-100 bg-white p-4 sm:px-6 sm:py-8 text-sm text-gray-500 shadow-sm">
          {building.name} has no sensors.
        </p>
      ) : (
        floors.map((floor) => (
          <SensorTable
            key={floor}
            floor={floor}
            sensors={data.filter((sensor) => sensor.floor === floor)}
            onSimulate={setSimulating}
          />
        ))
      )}

      <ReadingModal sensor={simulating} buildingId={building.id} onClose={closeReading} />
    </div>
  )
}
