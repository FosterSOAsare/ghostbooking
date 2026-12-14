import { Client } from '@stomp/stompjs'
import { useEffect } from 'react'
import { getToken } from './token'

// One STOMP connection for the whole app: /ws on this site (Vite forwards it in development), or VITE_WS_URL from .env.
export const socket = new Client({
  brokerURL: import.meta.env.VITE_WS_URL || `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`,
  reconnectDelay: 5000,
  beforeConnect: () => {
    const token = getToken()
    socket.connectHeaders = token ? { Authorization: `Bearer ${token}` } : {}
  },
})

/** Opens the connection when the app starts and closes it when it unmounts. */
export function useSocket() {
  useEffect(() => {
    socket.activate()
    return () => {
      void socket.deactivate()
    }
  }, [])
}

/** After sign-in or sign-out: the server reads the token only when connecting, so connect again with the new one. */
export async function reconnect() {
  if (!socket.active) return
  await socket.deactivate()
  socket.activate()
}
