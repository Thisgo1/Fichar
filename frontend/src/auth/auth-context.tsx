import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { apiFetch } from '../lib/api'
import { clearToken, getToken, setToken } from './token-storage'

export interface PublicUser {
  id: string
  name: string
  email: string
  emailVerified?: boolean
  createdAt: string
}

interface AuthResult {
  user: PublicUser
  token: string
}

interface AuthContextValue {
  user: PublicUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>
  updateProfile: (name: string) => Promise<PublicUser>
  logoutAll: () => Promise<void>
  resendVerification: () => Promise<{ alreadyVerified: boolean }>
  deleteAccount: (password: string) => Promise<void>
  refreshUser: () => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!getToken()) {
      setLoading(false)
      return
    }

    apiFetch<PublicUser>('/auth/me')
      .then(setUser)
      .catch(() => clearToken())
      .finally(() => setLoading(false))
  }, [])

  async function login(email: string, password: string): Promise<void> {
    const result = await apiFetch<AuthResult>('/auth/login', {
      method: 'POST',
      body: { email, password },
    })
    setToken(result.token)
    setUser(result.user)
  }

  async function register(name: string, email: string, password: string): Promise<void> {
    const result = await apiFetch<AuthResult>('/auth/register', {
      method: 'POST',
      body: { name, email, password },
    })
    setToken(result.token)
    setUser(result.user)
  }

  async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await apiFetch<void>('/auth/password', {
      method: 'PATCH',
      body: { currentPassword, newPassword },
    })
  }

  async function updateProfile(name: string): Promise<PublicUser> {
    const updated = await apiFetch<PublicUser>('/auth/me', {
      method: 'PATCH',
      body: { name },
    })
    setUser(updated)
    return updated
  }

  async function logoutAll(): Promise<void> {
    await apiFetch<void>('/auth/logout-all', { method: 'POST' })
    clearToken()
    setUser(null)
  }

  async function resendVerification(): Promise<{ alreadyVerified: boolean }> {
    return apiFetch<{ alreadyVerified: boolean }>('/auth/verify-email/resend', {
      method: 'POST',
    })
  }

  async function deleteAccount(password: string): Promise<void> {
    await apiFetch<void>('/auth/me', {
      method: 'DELETE',
      body: { password },
    })
    clearToken()
    setUser(null)
  }

  async function refreshUser(): Promise<void> {
    if (!getToken()) return
    const fresh = await apiFetch<PublicUser>('/auth/me')
    setUser(fresh)
  }

  function logout(): void {
    clearToken()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        changePassword,
        updateProfile,
        logoutAll,
        resendVerification,
        deleteAccount,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de <AuthProvider>')
  }
  return context
}
