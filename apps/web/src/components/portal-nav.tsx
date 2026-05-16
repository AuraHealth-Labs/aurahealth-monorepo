'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'

const links = [
  { href: '/portal', label: 'Dashboard' },
  { href: '/portal/settings', label: 'Settings' },
]

export function PortalNav() {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  return (
    <aside className="w-56 bg-white border-r border-slate-200 flex flex-col">
      <div className="px-6 py-5 border-b border-slate-100">
        <span className="font-bold text-aura-900 text-lg">AuraHealth</span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              pathname === href
                ? 'bg-aura-50 text-aura-900'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>

      {user && (
        <div className="px-4 py-4 border-t border-slate-100 space-y-2">
          <p className="text-xs text-slate-400 truncate font-mono">{user.sub}</p>
          <button
            onClick={logout}
            className="text-xs text-red-500 hover:text-red-700 transition-colors"
          >
            Disconnect
          </button>
        </div>
      )}
    </aside>
  )
}
