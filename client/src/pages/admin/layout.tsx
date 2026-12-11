import { Outlet } from 'react-router'
import { AdminTabs } from '../../features/admin/ui/tabs'

/** Shared frame for the admin pages: the section name and its tabs. */
export function AdminLayout() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <p className="eyebrow text-primary">Admin</p>
      <AdminTabs />
      <div className="mt-10">
        <Outlet />
      </div>
    </main>
  )
}
