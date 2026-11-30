import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import api, { TOKEN_KEY } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      setLoading(false)
      return
    }
    let active = true
    api
      .get('/api/v1/auth/me')
      .then((res) => {
        if (active) setUser(res.data)
      })
      .catch(() => {
        if (active) logout()
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [logout])

  useEffect(() => {
    const onUnauthorized = () => logout()
    window.addEventListener('auth:unauthorized', onUnauthorized)
    return () => window.removeEventListener('auth:unauthorized', onUnauthorized)
  }, [logout])

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/api/v1/auth/login', { email, password })
    localStorage.setItem(TOKEN_KEY, data.access_token)
    const me = await api.get('/api/v1/auth/me')
    setUser(me.data)
    return me.data
  }, [])

  const register = useCallback(
    async (payload) => {
      await api.post('/api/v1/auth/register', payload)
      return login(payload.email, payload.password)
    },
    [login],
  )

  const updateProfile = useCallback(async (payload) => {
    const { data } = await api.patch('/api/v1/users/me', payload)
    setUser(data)
    return data
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
      updateProfile,
      isAdmin: user?.role === 'admin',
      isStaff: user?.role === 'staff',
      canAccessPortal: user?.role === 'admin' || user?.role === 'staff',
      isCustomer: user?.role === 'customer',
    }),
    [user, loading, login, register, logout, updateProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
