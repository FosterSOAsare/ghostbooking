import { useEffect, useState } from 'react'

type ServerStatus = 'checking' | 'up' | 'down'

function App() {
  const [status, setStatus] = useState<ServerStatus>('checking')

  useEffect(() => {
    fetch('/api/health')
      .then((res) => setStatus(res.ok ? 'up' : 'down'))
      .catch(() => setStatus('down'))
  }, [])

  return (
    <main style={{ padding: '2rem' }}>
      <h1>Ghost Booking</h1>
      <p>Server: {status}</p>
    </main>
  )
}

export default App
