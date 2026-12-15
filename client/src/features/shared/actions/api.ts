import { getToken } from './token'

// Requests to the Spring server: /api on this site (Vite forwards it in development), or VITE_API_URL from .env.
export const base = import.meta.env.VITE_API_URL || '/api'

/** A failed request. The message is ready to show to the user. */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

interface Options {
  /** Defaults to GET, or POST when there is a body. */
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  /** Sent as JSON. */
  body?: unknown
  signal?: AbortSignal
}

/** Calls /api{path} and returns the JSON response. Throws ApiError with the server's message. */
export async function api<T>(path: string, { method, body, signal }: Options = {}): Promise<T> {
  const hasBody = body !== undefined
  const token = getToken()
  let res: Response
  try {
    res = await fetch(`${base}${path}`, {
      method: method ?? (hasBody ? 'POST' : 'GET'),
      headers: {
        Accept: 'application/json',
        ...(hasBody && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: hasBody ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new ApiError(0, 'Could not reach the server. Try again.')
  }

  if (!res.ok) {
    const data = await res.json().catch(() => null)
    throw new ApiError(res.status, data?.message ?? 'Something went wrong. Try again.')
  }
  return (res.status === 204 ? undefined : await res.json()) as T
}
