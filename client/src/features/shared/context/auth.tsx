import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { User } from '../../auth/actions'
import { useMe } from '../../auth/actions/queries'
import { AuthModal } from '../../auth/ui/modal'

export interface Auth {
  user: User | null
  isPending: boolean
  openSignIn: (reason?: string) => void
}

const AuthContext = createContext<Auth | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, isPending } = useMe()
  const user = data ?? null

  const [reason, setReason] = useState<string>()

  if (user && reason !== undefined) setReason(undefined)

  const openSignIn = useCallback((why = '') => setReason(why), [])
  const closeSignIn = useCallback(() => setReason(undefined), [])
  
  const value = useMemo(() => ({ user, isPending, openSignIn }), [user, isPending, openSignIn])

  return (
    <AuthContext.Provider value={value}>
      {children}
      <AuthModal open={reason !== undefined && !user} reason={reason || undefined} onClose={closeSignIn} />
    </AuthContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components
export function useAuth(): Auth {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be used inside <AuthProvider>')
  return auth
}
