import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'

interface PortalConfig {
  contractId: string | null
  network: string
  config: {
    featureFlags: Record<string, boolean>
    version: string
  }
}

export function usePortalConfig() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['portal-config'],
    queryFn: () => apiClient.get<PortalConfig>('/api/portal/config'),
  })

  return { config: data, isLoading, error: error as Error | null }
}
