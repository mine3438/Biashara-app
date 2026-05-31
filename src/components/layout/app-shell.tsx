import { Link, Outlet, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'

const navItems = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/transactions', label: 'Transactions' },
  { path: '/debts', label: 'Debts' },
  { path: '/reports', label: 'Reports' },
  { path: '/sms-import', label: 'SMS Import' },
  { path: '/settings', label: 'Settings' },
  { path: '/logout', label: 'Logout' },
]

export function AppShell() {
  const location = useLocation()

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <p className="text-sm font-semibold">BiasharaBook AI</p>
          <p className="text-xs text-slate-500">Swahili + English</p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-4">
        <Outlet />
      </main>

      <nav
        aria-label="Primary navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-white md:static md:mx-auto md:max-w-6xl md:border-0 md:bg-transparent md:px-4 md:pb-4"
      >
        <ul className="flex gap-2 overflow-x-auto px-3 py-2 md:px-0">
          {navItems.map((item) => (
            <li key={item.path} className="shrink-0 md:flex-1">
              <Link
                className={cn(
                  'block min-w-24 rounded-md px-3 py-3 text-center text-xs text-slate-600 md:border md:bg-white',
                  location.pathname === item.path && 'font-semibold text-blue-700 md:border-blue-200 md:bg-blue-50',
                )}
                to={item.path}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
