import { FolderKanban, LayoutDashboard, ListChecks, LogOut, Tags } from 'lucide-react'
import { useState } from 'react'
import { NavLink } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { classNames } from '../utils/classNames'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/my-tasks', label: 'My Tasks', icon: ListChecks },
  { to: '/tags', label: 'Tags', icon: Tags },
]

const ITEM_CLASS = 'flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors'
const IDLE_CLASS = 'text-muted hover:bg-canvas hover:text-ink'

/** The links shown in both the desktop sidebar and the mobile menu. */
export function SidebarNav() {
  const { logout } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleLogout = () => {
    setIsLoggingOut(true)
    void logout()
  }

  return (
    <div className="flex flex-1 flex-col justify-between gap-6 overflow-y-auto p-3">
      <nav aria-label="Main">
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  classNames(ITEM_CLASS, isActive ? 'bg-brand text-white' : IDLE_CLASS)
                }
              >
                <Icon aria-hidden className="size-5 shrink-0" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoggingOut}
        className={classNames(ITEM_CLASS, IDLE_CLASS, 'cursor-pointer disabled:cursor-not-allowed')}
      >
        <LogOut aria-hidden className="size-5 shrink-0" />
        {isLoggingOut ? 'Logging out…' : 'Logout'}
      </button>
    </div>
  )
}
