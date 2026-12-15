import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { SpaceState } from '../../shared/data/states'
import {
  cancelBooking,
  checkIn,
  checkOut,
  createBooking,
  getBookings,
  getScannedSpace,
  getSpace,
  getSpacesWithStatus,
  getSpaceStats,
  type ScannedSpace,
  type SpacePage,
} from '.'

// username is whose spaces to list; null lists everyone's. It is in the keys so one person never sees another's.
export const spacesWithStatusKey = (username: string | null, status: SpaceState | null, page: number) =>
  ['spaces', 'status', username, status, page] as const

export const spaceStatsKey = (username: string | null) => ['spaces', 'stats', username] as const

/** A page of spaces with their status now. The last page stays on screen while the next one of that list loads. */
export function useSpacesWithStatus(username: string | null, status: SpaceState | null, page: number) {
  return useQuery({
    queryKey: spacesWithStatusKey(username, status, page),
    queryFn: ({ signal }) => getSpacesWithStatus(status, page, username !== null, signal),
    placeholderData: (previous, query) => (query?.queryKey[2] === username ? previous : undefined),
  })
}

const toYourBookings = (page: SpacePage) => new Map(page.spaces.map((s) => [s.id, s.yourBooking]))

/**
 * This person's bookings today by space id, to mark them in everyone's list, which doesn't say whose a booking is.
 * Shares My spaces' first page; nobody books more spaces than that in a day.
 */
export function useYourBookings(username: string | null) {
  return useQuery({
    queryKey: spacesWithStatusKey(username ?? '', null, 0),
    queryFn: ({ signal }) => getSpacesWithStatus(null, 0, true, signal),
    enabled: username !== null,
    select: toYourBookings,
  })
}

export function useSpaceStats(username: string | null) {
  return useQuery({
    queryKey: spaceStatsKey(username),
    queryFn: ({ signal }) => getSpaceStats(username !== null, signal),
  })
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

/** The space in a QR code, with this person's booking on it. */
export function useScannedSpace(username: string, scanned: ScannedSpace) {
  return useQuery({
    queryKey: ['spaces', 'scanned', username, scanned],
    queryFn: ({ signal }) => getScannedSpace(scanned, signal),
  })
}

/** Everyone's bookings today. Under 'spaces' so live updates and booking changes fetch it again too. */
export function useBookings() {
  return useQuery({
    queryKey: ['spaces', 'bookings'],
    queryFn: ({ signal }) => getBookings(signal),
  })
}

export function useCheckIn() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: checkIn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['spaces'] }),
  })
}

export function useCheckOut() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: checkOut,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['spaces'] }),
  })
}

/** Stays pending until the lists are fetched again, so the button doesn't come back before the booking goes. */
export function useCancelBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: cancelBooking,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['spaces'] }),
  })
}

/** A new booking changes the lists, their counts and the space's taken times, so all of them are fetched again. */
export function useCreateBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createBooking,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['spaces'] })
    },
  })
}
