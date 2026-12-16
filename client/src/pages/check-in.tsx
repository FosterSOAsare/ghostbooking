import { MotionConfig } from 'motion/react'
import { useParams } from 'react-router'
import type { User } from '../features/auth/actions'
import { useScannedSpace } from '../features/bookings/actions/queries'
import { CheckInCard } from '../features/bookings/ui/check-in'
import { ApiError } from '../features/shared/actions/api'
import { LoadError, Loading } from '../features/shared/ui/loading'
import { NotFound } from '../features/shared/ui/not-found'

interface Props {
  /** Always signed in: the route is wrapped in RequireSignIn. */
  user: User
}

/** Where the QR code on a desk or room leads: /check-in/1/2/D-204. Scanned on a phone, but works on any screen. */
export function CheckIn({ user }: Props) {
  const { buildingId = '', level = '', name = '' } = useParams()
  const { data: space, error, refetch } = useScannedSpace(user.username, { buildingId, level, name })

  if (!space) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
      return (
        <NotFound
          figure={<span className="break-all text-gray-300">{name}</span>}
          title="This space doesn't exist"
          text="The QR code doesn't match a desk or room. It may be an old sticker. Find the space on the map instead."
        />
      )
    }
    return (
      <main className="mx-auto max-w-md p-4 sm:px-6 sm:py-12">
        {error ? <LoadError message={error.message} onRetry={() => refetch()} /> : <Loading label="Loading space" />}
      </main>
    )
  }

  return (
    <MotionConfig reducedMotion="user">
      {/* Fills a phone's screen below the header; a centred panel on anything wider */}
      <main className="mx-auto flex min-h-[calc(100dvh-4.375rem)] max-w-5xl flex-col md:justify-center md:p-6">
        <CheckInCard space={space} />
      </main>
    </MotionConfig>
  )
}
