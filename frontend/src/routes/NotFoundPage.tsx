import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <>
      <title>Page not found | Task Manager</title>
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-muted">The address may be wrong, or the page may have been removed.</p>
      <Link to="/" className="mt-4 inline-block rounded-sm font-medium text-brand underline">
        Go to the home page
      </Link>
    </>
  )
}
