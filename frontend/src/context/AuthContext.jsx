import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { get, post } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchProfile = useCallback(async () => {
    const res = await get('/auth/profile/')
    if (res.ok) {
      setUser(res.data)
    } else {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    const t = localStorage.getItem('access_token')
    if (t) fetchProfile()
    else setLoading(false)
  }, [fetchProfile])

  async function login(email, password) {
    const res = await post('/auth/login/', { email, password })
    if (!res.ok) {
      throw new Error(res.data?.non_field_errors?.[0] || 'Login failed')
    }
    localStorage.setItem('access_token', res.data.access)
    localStorage.setItem('refresh_token', res.data.refresh)
    setUser(res.data.user)
    return res.data
  }

  async function register(data) {
    const res = await post('/auth/register/', data)
    if (!res.ok) {
      const m = Object.values(res.data).flat().join(', ')
      throw new Error(m || 'Registration failed')
    }
    return res.data
  }

  function logout() {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, fetchProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const c = useContext(AuthContext)
  if (!c) throw new Error('useAuth must be used within AuthProvider')
  return c
}
