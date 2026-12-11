import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { Header } from './features/shared/ui/header'
import { Bookings } from './pages/bookings'
import { MapPage } from './pages/map'

function App() {
  const [status, setStatus] = useState<'checking' | 'up' | 'down'>('checking')

  useEffect(() => {
    fetch('/api/health')
      .then((res) => setStatus(res.ok ? 'up' : 'down'))
      .catch(() => setStatus('down'))
  }, [])

  return (
    <>
      <Header status={status} />
      <Routes>
        <Route path="/" element={<Navigate to="/map" replace />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/bookings" element={<Bookings />} />
      </Routes>
    </>
  )
}

export default App
