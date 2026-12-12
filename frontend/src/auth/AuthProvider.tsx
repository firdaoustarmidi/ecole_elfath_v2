import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { api } from '../api/client'
import type { AppRole, User } from '../api/types'

interface Auth {
  user: User | null
  ready: boolean
  login: (email: string, password: string) => Promise<User>
  logout: () => Promise<void>
}
const Ctx = createContext<Auth | null>(null)

export const homeFor = (role: AppRole) => ({ admin: '/espace/admin', professeur: '/espace/prof', etudiant: '/espace/eleve', parent: '/espace/parent' })[role]

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => { api.get<User>('/api/me').then(setUser).catch(() => setUser(null)).finally(() => setReady(true)) }, [])
  const login = async (email: string, password: string) => { const u = await api.post<User>('/api/login', { email, password }); setUser(u); return u }
  const logout = async () => { await api.post('/api/logout').catch(() => {}); setUser(null) }
  return <Ctx.Provider value={{ user, ready, login, logout }}>{children}</Ctx.Provider>
}

export function useAuth() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useAuth doit être utilisé dans <AuthProvider>')
  return c
}

export function RequireRole({ roles, children }: { roles?: AppRole[]; children: ReactNode }) {
  const { user, ready } = useAuth()
  const loc = useLocation()
  if (!ready) return null
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />
  return <>{children}</>
}
