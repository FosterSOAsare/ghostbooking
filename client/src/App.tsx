import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { AuthModal, type User } from './features/auth/ui/modal'
import { getVersion, subscribe } from './features/shared/data/store'
import { Header } from './features/shared/ui/header'
import { AdminBookings } from './pages/admin/bookings'
import { AdminBuildings } from './pages/admin/buildings'
import { AdminLayout } from './pages/admin/layout'
import { AdminMetrics } from './pages/admin/metrics'
import { AdminSensors } from './pages/admin/sensors'
import { Bookings } from './pages/bookings'
import { CheckIn } from './pages/check-in'
import { MapPage } from './pages/map'

function App() {
  const [status, setStatus] = useState<'checking' | 'up' | 'down'>('checking')
  // Signed-in person, kept in memory until accounts exist on the server: a refresh signs out.
  const [user, setUser] = useState<User | null>(null)
  const [signInOpen, setSignInOpen] = useState(false)
  // Re-render whenever a booking is made, checked in or ended (see store.ts). A refresh loses those changes.
  useSyncExternalStore(subscribe, getVersion)
  const closeSignIn = useCallback(() => setSignInOpen(false), [])

  useEffect(() => {
    fetch('/api/health')
      .then((res) => setStatus(res.ok ? 'up' : 'down'))
      .catch(() => setStatus('down'))
  }, [])

  return (
    <>
      <Header status={status} user={user} onSignIn={() => setSignInOpen(true)} />
      <Routes>
        <Route path="/" element={<Navigate to="/map" replace />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/bookings" element={
            <Bookings
              user={user}
              onSignedIn={setUser}
              onSignIn={() => setSignInOpen(true)}
            />
          } />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminMetrics />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="buildings" element={<AdminBuildings />} />
          <Route path="sensors" element={<AdminSensors />} />
        </Route>
        {/* The QR code on each desk and room links here */}
        <Route
          path="/check-in/:spaceId"
          element={<CheckIn user={user} onSignIn={() => setSignInOpen(true)} />}
        />
      </Routes>
      <AuthModal
        open={signInOpen}
        onClose={closeSignIn}
        onSignedIn={(u) => {
          setUser(u)
          setSignInOpen(false)
        }}
      />
    </>
  )
}

export default App
