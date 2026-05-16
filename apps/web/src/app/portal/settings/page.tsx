'use client'

import { usePortalConfig } from '@/hooks/use-portal-config'

export default function SettingsPage() {
  const { config, isLoading, error } = usePortalConfig()

  if (isLoading) return <div className="text-slate-500">Loading configuration…</div>
  if (error) return <div className="text-red-500">Failed to load config: {error.message}</div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Portal Settings</h1>
        <p className="text-slate-500 mt-1">On-chain configuration managed via Soroban contract</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
        <div className="px-6 py-4">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">Contract ID</p>
          <p className="mt-1 font-mono text-sm text-slate-700 break-all">
            {config?.contractId ?? 'Not deployed'}
          </p>
        </div>
        <div className="px-6 py-4">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">Network</p>
          <p className="mt-1 text-sm text-slate-700 capitalize">{config?.network ?? '—'}</p>
        </div>
        <div className="px-6 py-4">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">
            Feature Flags
          </p>
          <pre className="mt-2 text-xs bg-slate-50 rounded-lg p-3 overflow-auto">
            {JSON.stringify(config?.config?.featureFlags ?? {}, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  )
}
