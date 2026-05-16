'use client'

import { useState } from 'react'
import { useAuth } from '@/hooks/use-auth'

export default function LoginPage() {
  const { login, isLoading, error } = useAuth()
  const [connecting, setConnecting] = useState(false)

  async function handleConnect() {
    setConnecting(true)
    try {
      await login()
    } finally {
      setConnecting(false)
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-aura-50 to-slate-100">
      <div className="bg-white rounded-2xl shadow-xl p-10 w-full max-w-md text-center space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-aura-900">AuraHealth Portal</h1>
          <p className="text-slate-500 text-sm">Connect your Stellar wallet to continue</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
            {error}
          </div>
        )}

        <button
          onClick={handleConnect}
          disabled={connecting || isLoading}
          className="w-full bg-aura-500 hover:bg-aura-900 text-white font-semibold py-3 px-6 rounded-xl transition-colors disabled:opacity-50"
        >
          {connecting ? 'Connecting…' : 'Connect Freighter Wallet'}
        </button>

        <p className="text-xs text-slate-400">
          Requires{' '}
          <a
            href="https://freighter.app"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            Freighter
          </a>{' '}
          browser extension
        </p>
      </div>
    </main>
  )
}
