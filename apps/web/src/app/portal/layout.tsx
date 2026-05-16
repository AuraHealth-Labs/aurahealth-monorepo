import { PortalNav } from '@/components/portal-nav'

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 flex">
      <PortalNav />
      <main className="flex-1 p-8 overflow-auto">{children}</main>
    </div>
  )
}
