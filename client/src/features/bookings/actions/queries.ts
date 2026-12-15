import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import type { SpaceState } from '../../shared/data/states'
import { createBooking, getSpace, getSpacesWithStatus, getSpaceStats } from '.'

export const spacesWithStatusKey = (status: SpaceState | null, page: number) =>
  ['spaces', 'status', status, page] as const

export const spaceStatsKey = ['spaces', 'stats'] as const

/** A page of spaces with their status now. The last page stays on screen while the next one loads. */
export function useSpacesWithStatus(status: SpaceState | null, page: number) {
  return useQuery({
    queryKey: spacesWithStatusKey(status, page),
    queryFn: ({ signal }) => getSpacesWithStatus(status, page, signal),
    placeholderData: keepPreviousData,
  })
}

export function useSpaceStats() {
  return useQuery({ queryKey: spaceStatsKey, queryFn: ({ signal }) => getSpaceStats(signal) })
}

export const spaceKey = (spaceId: number) => ['spaces', spaceId] as const

/** One space for the booking modal. Nothing is fetched until a space is chosen. */
export function useSpace(spaceId: number | null) {
  return useQuery({
    queryKey: spaceKey(spaceId ?? 0),
    queryFn: ({ signal }) => getSpace(spaceId!, signal),
    enabled: spaceId !== null,
  })
}

export function useCreateBooking() {
  return useMutation({ mutationFn: createBooking })
}
