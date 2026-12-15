import { Outlet } from 'react-router'
import { AdminTabs } from '../../features/admin/ui/tabs'
import { RequireSignIn } from '../../features/auth/ui/protected'
import { NotFound } from '../../features/shared/ui/not-found'

/** Shared frame for the admin pages: the section name and its tabs. Only admins get in. */
export function AdminLayout() {
  return (
    <RequireSignIn reason="Sign in as an admin to open this page.">
      {(user) =>
        user.role === 'ADMIN' ? (
          <main className="mx-auto max-w-6xl px-6 py-12">
            <p className="eyebrow text-primary">Admin</p>
            <AdminTabs />
            <div className="mt-10">
              <Outlet />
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
