import { NavLink } from 'react-router'

const tabs = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/bookings', label: 'Bookings', end: false },
  { to: '/admin/buildings', label: 'Buildings', end: false },
  { to: '/admin/sensors', label: 'Sensors', end: false },
]

/** Tabs between the admin pages; the active one is underlined. */
export function AdminTabs() {
  return (
    <nav aria-label="Admin" className="mt-4 flex justify-between sm:justify-start sm:gap-8 border-b border-gray-200">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) =>
            `eyebrow relative pb-3 transition-colors ${isActive ? 'text-primary' : 'text-gray-500 hover:text-primary'}`
          }
        >
          {({ isActive }) => (
            <>
              {tab.label}
              {isActive && <span className="absolute -bottom-px left-0 h-0.5 w-full bg-primary" />}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
