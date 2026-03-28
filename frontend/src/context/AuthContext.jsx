import { createContext, useState, useEffect, useCallback } from 'react'
import { login as loginApi, getMe } from '../api/auth'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('dw_token'))
  const [loading, setLoading] = useState(true)

  // Restore session on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('dw_token')
    if (storedToken) {
      getMe()
        .then((res) => {
          setUser(res.data.data)
        })
        .catch(() => {
          localStorage.removeItem('dw_token')
          localStorage.removeItem('dw_user')
          setToken(null)
          setUser(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const res = await loginApi(credentials)
    const { token: newToken, user: userData } = res.data.data

    localStorage.setItem('dw_token', newToken)
    localStorage.setItem('dw_user', JSON.stringify(userData))
    setToken(newToken)
    setUser(userData)
    return userData
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('dw_token')
    localStorage.removeItem('dw_user')
    setToken(null)
    setUser(null)
  }, [])

  const hasFeature = useCallback(
    (key) => {
      if (!user) return false
      if (user.role === 'super_admin' || user.is_super_admin) return true
      const features = user.features || []
      return features.includes(key)
    },
    [user]
  )

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token && !!user,
    login,
    logout,
    hasFeature,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
