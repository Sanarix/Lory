import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutGrid, NotebookText, Plus, LineChart, User } from 'lucide-react'

const leftItems = [
  { to: '/dashboard', label: 'Overview', icon: LayoutGrid },
  { to: '/diary', label: 'Diary', icon: NotebookText },
]

const rightItems = [
  { to: '/progress', label: 'Progress', icon: LineChart },
  { to: '/profile', label: 'Profile', icon: User },
]

export function BottomNav() {
  const navigate = useNavigate()

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface md:hidden">
      <div className="grid grid-cols-5 items-end px-2 pb-[env(safe-area-inset-bottom)] pt-2">
        {leftItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 pb-1.5 text-[10px] ${
                isActive ? 'text-accent' : 'text-text-secondary'
              }`
            }
          >
            <span className="flex h-8 items-center justify-center">
              <Icon size={18} />
            </span>
            {label}
          </NavLink>
        ))}

        <div className="flex flex-col items-center gap-1 pb-1.5">
          <span className="flex h-8 items-center justify-center">
            <button
              type="button"
              onClick={() => navigate('/food/add')}
              className="flex h-8 w-12 items-center justify-center rounded-lg bg-accent text-white hover:bg-accent-hover"
              aria-label="Add food"
            >
              <Plus size={18} />
            </button>
          </span>
          <span className="text-[10px] text-accent">Add</span>
        </div>

        {rightItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 pb-1.5 text-[10px] ${
                isActive ? 'text-accent' : 'text-text-secondary'
              }`
            }
          >
            <span className="flex h-8 items-center justify-center">
              <Icon size={18} />
            </span>
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}