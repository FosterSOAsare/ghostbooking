// The sign-in token from the server, kept across page refreshes. api() sends it with every request.

const key = 'ghostbooking.token'

export const getToken = () => localStorage.getItem(key)
export const setToken = (token: string) => localStorage.setItem(key, token)
export const clearToken = () => localStorage.removeItem(key)
