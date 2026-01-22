import { createSignal, createRoot } from 'solid-js'

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: 'ADMIN' | 'ORGANIZER' | 'JURY'
}

function createAuthStore() {
  const [user, setUser] = createSignal<User | null>(null)
  const [token, setToken] = createSignal<string | null>(localStorage.getItem('token'))

  const login = (accessToken: string, userData: User) => {
    localStorage.setItem('token', accessToken)
    setToken(accessToken)
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }

  const isAuthenticated = () => !!token()

  const hasRole = (...roles: User['role'][]) => {
    const currentUser = user()
    return currentUser ? roles.includes(currentUser.role) : false
  }

  return { user, token, login, logout, isAuthenticated, hasRole, setUser }
}

export const authStore = createRoot(createAuthStore)
