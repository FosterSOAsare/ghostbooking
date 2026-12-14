import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { ApiError } from '../../shared/actions/api'
import { reconnect } from '../../shared/actions/socket'
import { clearToken, getToken, setToken } from '../../shared/actions/token'
import { getMe, login, register, type AuthResponse, type User } from '.'

export const meKey = ['auth', 'me'] as const

/**
 * Who is signed in, or null. Asks the server only when a token is stored, so a refresh keeps people signed in.
 * A token the server rejects (expired, or the account is gone) is removed.
 */
export function useMe() {
  return useQuery<User | null>({
    queryKey: meKey,
    queryFn: async ({ signal }) => {
      if (!getToken()) return null
      try {
        return await getMe(signal)
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          clearToken()
          return null
        }
        throw error
      }
    },
    staleTime: Infinity,
  })
}

// Returning the promise keeps the mutation pending until /me has refetched.
function signIn(queryClient: QueryClient, { token }: AuthResponse) {
  setToken(token)
  void reconnect()
  return queryClient.invalidateQueries({ queryKey: meKey })
}

export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn: login, onSuccess: (response) => signIn(queryClient, response) })
}

// Tokens are stateless, so signing out is only forgetting the token.
export function useLogout() {
  const queryClient = useQueryClient()
  return useCallback(() => {
    clearToken()
    queryClient.setQueryData(meKey, null)
    void reconnect()
  }, [queryClient])
}

export function useRegister() {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn: register, onSuccess: (response) => signIn(queryClient, response) })
}
