import { useQuery } from '@tanstack/react-query'
import { getBuildings } from '.'

export const buildingsKey = ['buildings'] as const

// Buildings and floors don't change during the day, so they are fetched once.
export function useBuildings() {
  return useQuery({ queryKey: buildingsKey, queryFn: ({ signal }) => getBuildings(signal), staleTime: Infinity })
}
