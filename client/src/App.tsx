import { useEffect, useState } from 'react'

type ServerStatus = 'checking' | 'up' | 'down'

const statusStyles: Record<ServerStatus, string> = {
  checking: 'bg-gray-100 text-gray-600',
  up: 'bg-green-100 text-green-800',
  down: 'bg-red-100 text-red-800',
}

function App() {
  const [status, setStatus] = useState<ServerStatus>('checking')

  useEffect(() => {
    fetch('/api/health')
      .then((res) => setStatus(res.ok ? 'up' : 'down'))
      .catch(() => setStatus('down'))
  }, [])

  return (
    <main className="min-h-screen bg-gray-50 p-8 text-gray-900">
      <h1 className="text-2xl font-semibold">Ghost Booking</h1>
      <p className="mt-4">
        Server:{' '}
        <span className={`rounded px-2 py-0.5 text-sm font-medium ${statusStyles[status]}`}>
          {status}
        </span>
      </p>
    </main>
  )
}

export default App
