import { useEffect, useMemo, useState } from 'react'
import { getCurrentUser } from '../api/authApi'
import { AuthContext } from './AuthContextDefinition'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user')
    return storedUser ? JSON.parse(storedUser) : null
  })
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('token')))

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      return
    }

    getCurrentUser()
      .then(({ data }) => {
        setUser(data.data.user)
        localStorage.setItem('user', JSON.stringify(data.data.user))
      })
      .catch(() => {
        setUser(null)
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      })
      .finally(() => setLoading(false))
  }, [])

  const login = (token, authenticatedUser) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(authenticatedUser))
    setUser(authenticatedUser)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  const value = useMemo(
    () => ({ user, loading, login, logout, isAuthenticated: Boolean(user) }),
    [user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
