import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { RequireSignIn } from './features/auth/ui/protected'
import { FloorPlanProvider } from './features/floor-plan/context/floor-plan'
import { useLiveUpdates } from './features/floor-plan/actions/live'
import { Header } from './features/shared/ui/header'
import { AdminLayout } from './pages/admin/layout'
import { Bookings } from './pages/bookings'
import { CheckIn } from './pages/check-in'
import { MapPage } from './pages/map'
import { NotFoundPage } from './pages/not-found'

// Only admins need these, and the charts are large, so each is downloaded when it is opened.
const AdminMetrics = lazy(() => import('./pages/admin/metrics').then((m) => ({ default: m.AdminMetrics })))
const AdminBookings = lazy(() => import('./pages/admin/bookings').then((m) => ({ default: m.AdminBookings })))
const AdminBuildings = lazy(() => import('./pages/admin/buildings').then((m) => ({ default: m.AdminBuildings })))
const AdminSensors = lazy(() => import('./pages/admin/sensors').then((m) => ({ default: m.AdminSensors })))

function App() {
  useLiveUpdates()

  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Navigate to="/map" replace />} />
        <Route
          path="/map"
          element={<FloorPlanProvider><MapPage /></FloorPlanProvider>}
        />
        <Route path="/bookings" element={<Bookings />} />
        <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminMetrics />} />
            <Route path="bookings" element={<AdminBookings />} />
            <Route path="buildings" element={<AdminBuildings />} />
            <Route path="sensors" element={<AdminSensors />} />
        </Route>
        
        <Route
          path="/check-in/:buildingId/:level/:name"
          element={<RequireSignIn reason="Sign in to check in.">
            {(user) => <CheckIn user={user} />}
            </RequireSignIn>}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}

export default App
