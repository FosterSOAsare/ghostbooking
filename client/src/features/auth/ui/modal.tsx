import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { LoginForm } from './login'
import { RegisterForm } from './register'

interface Props {
  open: boolean
  /** Why sign-in is needed, e.g. "Sign in to book Atlas." */
  reason?: string
  /** Signing in fills useMe(), so callers close this by checking the user, e.g. open={wanted && !user}. */
  onClose: () => void
}

/** Sign in or create an account, against the server (/api/auth/login and /register). */
export function AuthModal({ open, reason, onClose }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login')

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="auth-modal"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/40" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-title"
            className="relative max-h-full w-full max-w-md overflow-y-auto bg-white p-4 sm:p-8 shadow-xl md:p-10"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          >
            <span className="absolute left-0 top-0 h-1 w-full bg-primary" />
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-gray-500">{mode === 'login' ? 'Welcome back' : 'New here'}</p>
                <h2 id="auth-title" className="mt-2 text-3xl">
                  {mode === 'login' ? 'Sign in' : 'Create an account'}
                </h2>
              </div>
              <button type="button" onClick={onClose} className="eyebrow text-gray-400 hover:text-primary" aria-label="Close">
                ✕
              </button>
            </div>
            {reason && (
              <p className="mt-4 border-l-2 border-primary bg-primary/5 p-3 text-sm text-gray-700">{reason}</p>
            )}

            {mode === 'login' ? (
              <LoginForm onRegister={() => setMode('register')} />
            ) : (
              <RegisterForm onLogin={() => setMode('login')} />
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
