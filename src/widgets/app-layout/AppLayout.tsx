import { NavLink, Outlet } from 'react-router-dom'
import { LayoutGrid, NotebookText, LineChart, User, Plus } from 'lucide-react'
import { useAuthStore } from '@/entities/user'
import { BottomNav } from './BottomNav'

const navItems = [
  { to: '/dashboard', label: 'Overview', icon: LayoutGrid },
  { to: '/diary', label: 'Diary', icon: NotebookText },
  { to: '/progress', label: 'Progress', icon: LineChart },
  { to: '/profile', label: 'Profile', icon: User },
]

export function AppLayout() {
  const user = useAuthStore((s) => s.user)

  return (
    <div className="min-h-dvh bg-bg-page text-text-primary">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-white">
                ✦
              </span>
              <span className="font-serif text-2xl">Lory</span>
            </div>

            <nav className="hidden items-center gap-1 md:flex">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                      isActive
                        ? 'bg-accent-soft text-accent font-medium'
                        : 'text-text-secondary hover:text-text-primary'
                    }`
                  }
                >
                  <Icon size={16} />
                  {label}
                </NavLink>
              ))}
              <NavLink
                to="/food/add"
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-accent-soft text-accent font-medium'
                      : 'text-text-secondary hover:text-text-primary'
                  }`
                }
              >
                <Plus size={16} />
                Add food
              </NavLink>
            </nav>
          </div>

          <button
            type="button"
            className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm text-text-primary"
          >
            <User size={16} className="text-text-secondary" />
            {user?.name ?? 'Profile'}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-28 pt-8 md:pb-8">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}