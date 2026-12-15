import { useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import type { SpacePage } from '../../bookings/actions'
import { base } from '../../shared/actions/api'
import type { FloorSpace } from '.'
import { floorSpacesKey } from './queries'

/** Puts a changed space into the floor plan and the list of every space, if they are loaded. */
function updateSpace(queryClient: QueryClient, space: FloorSpace) {
  const replace = (spaces: FloorSpace[]) => spaces.map((s) => (s.id === space.id ? space : s))
  
  queryClient.setQueryData<FloorSpace[]>(floorSpacesKey(space.buildingId, space.floorId), (old) => old && replace(old))
  queryClient.setQueriesData<SpacePage>(
    { queryKey: ['spaces', 'status', null, null] },
    (old) => old && { ...old, spaces: replace(old.spaces) },
  )

  // The rest are fetched again: the space may enter or leave a filtered list, the counts change, and My spaces and
  // the check-in page need your booking, which is never sent here. Other spaces' own data stays.
  void queryClient.invalidateQueries({
    queryKey: ['spaces'],
    predicate: ({ queryKey: [, kind, username, status] }) =>
      typeof kind === 'number' ? kind === space.id : !(kind === 'status' && username === null && status === null),
  })
}

/** Fetches every status on screen again: the lists, and the floor plan, whose key ends in 'spaces'. */
function refreshAll(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ predicate: ({ queryKey }) => queryKey.includes('spaces') })
}

/** Keeps spaces up to date while the app is open, from the server's event stream. Called once, in App. */
export function useLiveUpdates() {
  const queryClient = useQueryClient()

  useEffect(() => {
    let source: EventSource
    let retry: ReturnType<typeof setTimeout>
    let connectedBefore = false

    function connect() {
      source = new EventSource(`${base}/stream`)
      source.onopen = () => {
        // Changes were missed while it was disconnected.
        if (connectedBefore) refreshAll(queryClient)
        connectedBefore = true
      }
      source.addEventListener('space', (e) => updateSpace(queryClient, JSON.parse(e.data)))
      source.addEventListener('slot', () => refreshAll(queryClient))
      source.onerror = () => {
        // The browser reconnects by itself after a dropped connection, but gives up on an error response.
        if (source.readyState === EventSource.CLOSED) retry = setTimeout(connect, 5000)
      }
    }

    connect()
    return () => {
      clearTimeout(retry)
      source.close()
    }
  }, [queryClient])
}
