'use client'

import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'

export function PortalStatus() {
  const { data, isLoading } = useQuery({
    queryKey: ['portal-status'],
    queryFn: () => apiClient.get<{ portal: string; contractConnected: boolean }>('/api/portal/status'),
  })

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
      <h2 className="font-semibold text-slate-800">Portal Status</h2>
      {isLoading ? (
        <div className="h-4 bg-slate-100 rounded animate-pulse w-1/2" />
      ) : (
        <div className="space-y-2">
          <StatusRow label="Portal" value={data?.portal ?? '—'} ok={data?.portal === 'active'} />
          <StatusRow
            label="Contract"
            value={data?.contractConnected ? 'Connected' : 'Not deployed'}
            ok={data?.contractConnected ?? false}
          />
        </div>
      )}
    </div>
  )
}

function StatusRow({ label, value, ok }: { label: string; value: string; ok: boolean }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate-500">{label}</span>
      <span className={`font-medium ${ok ? 'text-green-600' : 'text-amber-600'}`}>{value}</span>
    </div>
  )
}
