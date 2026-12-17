import { LogOut } from 'lucide-react'
import { useState } from 'react'
import { Link, Outlet } from 'react-router'
import { Button } from '../components/ui/Button'
import { useAuth } from '../hooks/useAuth'

export function AppLayout() {
  const { user, logout } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleLogout = () => {
    setIsLoggingOut(true)
    void logout()
  }

  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3">
          <Link to="/" className="rounded-sm font-semibold text-brand">
            Task Manager
          </Link>
          <p className="ml-auto min-w-0 truncate text-sm text-muted">{user?.name}</p>
          <Button variant="secondary" onClick={handleLogout} isLoading={isLoggingOut}>
            {!isLoggingOut && <LogOut aria-hidden className="size-4" />}
            Log out
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8">
        <Outlet />
      </main>
    </>
  )
}
