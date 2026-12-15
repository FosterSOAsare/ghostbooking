import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import type { User } from '../actions'
import { useAuth } from '../../shared/context/auth'
import { AuthModal } from './modal'

interface Props {
  /** Shown in the sign-in modal, e.g. "Sign in to check in." */
  reason: string
  children: (user: User) => ReactNode
}

/**
 * Shows a page only to signed-in people. Anyone else gets the sign-in modal; closing it goes back to the map.
 * Once signed in, the page shows with the user.
 */
export function RequireSignIn({ reason, children }: Props) {
  const { user, isPending } = useAuth()
  const navigate = useNavigate()

  if (isPending) {
    return <p className="eyebrow mx-auto max-w-md p-4 sm:px-6 sm:py-12 text-gray-400">Checking sign-in…</p>
  }
  if (!user) {
    return <AuthModal open reason={reason} onClose={() => navigate('/map')} />
  }
  return children(user)
}
