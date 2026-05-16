import { PortalStatus } from '@/components/portal-status'
import { ContractConfig } from '@/components/contract-config'

export default function PortalDashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Portal Dashboard</h1>
        <p className="text-slate-500 mt-1">Manage your AuraHealth portal configuration</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <PortalStatus />
        <ContractConfig />
      </div>
    </div>
  )
}
