'use client'

import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { getPublicKey, isConnected, signTransaction } from '@stellar/freighter-api'
import { apiClient } from '@/lib/api-client'

interface AuthUser {
  sub: string
  role: string
}

interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  isLoading: boolean
  error: string | null
  login: () => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Restore session from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('aura_token')
    if (stored) {
      try {
        const payload = JSON.parse(atob(stored.split('.')[1]))
        if (payload.exp * 1000 > Date.now()) {
          setToken(stored)
          setUser({ sub: payload.sub, role: payload.role })
        } else {
          localStorage.removeItem('aura_token')
        }
      } catch {
        localStorage.removeItem('aura_token')
      }
    }
  }, [])

  const login = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const connected = await isConnected()
      if (!connected) throw new Error('Freighter wallet not found. Please install the extension.')

      const walletAddress = await getPublicKey()
      const message = `AuraHealth login: ${Date.now()}`

      // Sign the message with Freighter
      const { signedTxXdr } = await signTransaction(message, {
        networkPassphrase: 'Test SDF Network ; September 2015',
      })

      const { token: jwt } = await apiClient.post<{ token: string }>('/api/auth/login', {
        walletAddress,
        signature: signedTxXdr,
        message,
      })

      localStorage.setItem('aura_token', jwt)
      const payload = JSON.parse(atob(jwt.split('.')[1]))
      setToken(jwt)
      setUser({ sub: payload.sub, role: payload.role })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('aura_token')
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, isLoading, error, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuthContext() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuthContext must be used within AuthProvider')
  return ctx
}
