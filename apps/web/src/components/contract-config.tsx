'use client'

import { usePortalConfig } from '@/hooks/use-portal-config'

export function ContractConfig() {
  const { config, isLoading } = usePortalConfig()

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
      <h2 className="font-semibold text-slate-800">Contract Config</h2>
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-4 bg-slate-100 rounded animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-3 text-sm">
          <div>
            <span className="text-slate-400 text-xs uppercase tracking-wide">Network</span>
            <p className="font-medium text-slate-700 capitalize mt-0.5">{config?.network ?? '—'}</p>
          </div>
          <div>
            <span className="text-slate-400 text-xs uppercase tracking-wide">Version</span>
            <p className="font-medium text-slate-700 mt-0.5">
              {config?.config?.version ?? '—'}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
