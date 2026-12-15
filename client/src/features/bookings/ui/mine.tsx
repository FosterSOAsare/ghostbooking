import { useAuth } from '../../shared/context/auth'
import { Loading } from '../../shared/ui/loading'
import { SpaceList } from './spaces'

/** The spaces the signed-in person has booked today. */
export function MySpaces() {
  const { user, isPending, openSignIn } = useAuth()

  if (user) return <SpaceList username={user.username} />
  if (isPending) return <Loading label="Loading your spaces" />
  return (
    <div className="border border-dashed border-gray-300 p-4 text-center sm:p-8 text-sm text-gray-500">
      <p>Sign in to see your spaces.</p>
      <button
        type="button"
        onClick={() => openSignIn('Sign in to see your spaces.')}
        className="mt-4 cursor-pointer bg-primary px-6 py-3 text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black"
      >
        Sign in
      </button>
    </div>
  )
}
