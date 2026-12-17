import { useAuth } from '../hooks/useAuth'

/** Temporary page. The dashboard replaces it in the next phase. */
export function HomePage() {
  const { user } = useAuth()

  return (
    <>
      <title>Task Manager</title>
      <h1 className="text-2xl font-semibold wrap-break-word">Welcome, {user?.name}</h1>
      <p className="mt-2 text-muted">You are logged in as {user?.email}.</p>
    </>
  )
}
