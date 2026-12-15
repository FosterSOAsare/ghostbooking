import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getBuildingSensors, getSensorCounts, sendUplink } from '.'

/** Every sensor in a building. Under 'spaces' so live updates and booking changes fetch it again too. */
export function useBuildingSensors(buildingId: number | null) {
  return useQuery({
    queryKey: ['spaces', 'sensors', buildingId],
    queryFn: ({ signal }) => getBuildingSensors(buildingId!, signal),
    enabled: buildingId !== null,
  })
}

export function useSensorCounts() {
  return useQuery({ queryKey: ['sensor-counts'], queryFn: ({ signal }) => getSensorCounts(signal), staleTime: Infinity })
}

export function useSendUplink() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: sendUplink,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['spaces'] })
    },
  })
}
