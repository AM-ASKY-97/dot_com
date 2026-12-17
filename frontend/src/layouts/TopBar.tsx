import { Menu } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { UserProfile } from './UserProfile'

interface TopBarProps {
  onOpenMenu: () => void
}

export function TopBar({ onOpenMenu }: TopBarProps) {
  const { user } = useAuth()

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-2 border-b border-line bg-surface px-3 sm:px-6">
      <button
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        onClick={onOpenMenu}
        className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md hover:bg-canvas lg:hidden"
      >
        <Menu aria-hidden className="size-5" />
      </button>
      <Link to="/" className="mr-auto shrink-0 rounded-sm font-semibold text-brand">
        Task Manager
      </Link>
      {user && <UserProfile user={user} />}
    </header>
  )
}
