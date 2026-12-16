import { Suspense } from 'react'
import { Outlet } from 'react-router'
import { AdminTabs } from '../../features/admin/ui/tabs'
import { RequireSignIn } from '../../features/auth/ui/protected'
import { Loading } from '../../features/shared/ui/loading'
import { NotFound } from '../../features/shared/ui/not-found'

/** Shared frame for the admin pages: the section name and its tabs. Only admins get in. */
export function AdminLayout() {
  return (
    <RequireSignIn reason="Sign in as an admin to open this page.">
      {(user) =>
        user.role === 'ADMIN' ? (
          <main className="mx-auto max-w-6xl p-4 sm:px-6 sm:py-12">
            <p className="eyebrow text-primary">Admin</p>
            <AdminTabs />
            <div className="mt-6 sm:mt-10">
              {/* The tabs stay while a page's code downloads */}
              <Suspense fallback={<Loading label="Loading page" />}>
                <Outlet />
              </Suspense>
            </div>
          </main>
        ) : (
          <NotFound
            figure="403"
            title="Admins only"
            text={`You are signed in as ${user.username}, which is not an admin account.`}
          />
        )
      }
    </RequireSignIn>
  )
}
