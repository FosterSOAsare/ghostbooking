import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../shared/context/auth'
import { getBuildingSensors, getSensorCounts, sendUplink } from '.'

/** Every sensor in a building. Under 'spaces' so live updates and booking changes fetch it again too. */
export function useBuildingSensors(buildingId: number | null) {
  return useQuery({
    queryKey: ['spaces', 'sensors', buildingId],
    queryFn: ({ signal }) => getBuildingSensors(buildingId!, signal),
    enabled: buildingId !== null,
  })
}

/** How many sensors each building has. Only fetched for an admin, as the server refuses anyone else. */
export function useSensorCounts() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['sensor-counts'],
    queryFn: ({ signal }) => getSensorCounts(signal),
    enabled: user?.role === 'ADMIN',
    staleTime: Infinity,
  })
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
