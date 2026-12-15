import { useLocation } from 'react-router'
import { Dial } from '../features/shared/ui/dial'
import { NotFound } from '../features/shared/ui/not-found'

/** Any address the app doesn't have. The 0 is the check-in clock, still looking. */
export function NotFoundPage() {
  const { pathname } = useLocation()
  return (
    <NotFound
      figure={
        <span role="img" aria-label="404" className="flex items-center justify-center gap-[0.08em]">
          4
          <Dial
            tick={(minute) => (minute < 15 ? 'stroke-primary' : 'stroke-gray-300')}
            className="w-[0.82em] animate-[spin_20s_linear_infinite] motion-reduce:animate-none"
          />
          4
        </span>
      }
      title="This page doesn't exist"
      text={
        <>
          There is nothing at <span className="break-all font-semibold text-gray-900">{pathname}</span>. The link may be
          old or mistyped.
        </>
      }
    />
  )
}
