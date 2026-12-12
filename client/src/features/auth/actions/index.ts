import { api } from '../../shared/actions/api'

// Requests to /api/auth. The hooks that use them are in queries.ts.

/** The signed-in person, as the server returns it. */
export interface User {
  id: number
  username: string
  email: string
  role: 'USER' | 'ADMIN'
}

/** What register and login return. The token goes on later requests (see shared/actions/token.ts). */
export interface AuthResponse {
  token: string
  tokenType: 'Bearer'
  /** Seconds until the token expires. */
  expiresIn: number
  user: User
}

export interface LoginInput {
  username: string
  password: string
}

export interface RegisterInput {
  username: string
  email: string
  password: string
}

export const login = (input: LoginInput) => api<AuthResponse>('/auth/login', { body: input })

export const register = (input: RegisterInput) => api<AuthResponse>('/auth/register', { body: input })

export const getMe = (signal?: AbortSignal) => api<User>('/auth/me', { signal })
