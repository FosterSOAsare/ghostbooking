import { useCallback, useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { AuthModal, type User } from './features/auth/ui/modal'
import type { Booking } from './features/shared/data/bookings'
import { Header } from './features/shared/ui/header'
import { Bookings } from './pages/bookings'
import { MapPage } from './pages/map'

function App() {
  const [status, setStatus] = useState<'checking' | 'up' | 'down'>('checking')
  // Signed-in person, kept in memory until accounts exist on the server: a refresh signs out.
  const [user, setUser] = useState<User | null>(null)
  const [signInOpen, setSignInOpen] = useState(false)
  // Bookings made in this session, until the server saves them: a refresh loses them too.
  const [added, setAdded] = useState<Booking[]>([])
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
              added={added}
              onBooked={(booking) => setAdded((list) => [...list, booking])}
            />
          } />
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
