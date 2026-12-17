import { EmptyState } from '../components/common/EmptyState'
import { Button } from '../components/ui/Button'

/** Shown when a page crashes, in place of React Router's own error screen with its stack trace. */
export function CrashPage() {
  return (
    <main role="alert" className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center p-6">
      <title>Something went wrong | Task Manager</title>
      <EmptyState
        title="Something went wrong"
        description="This page could not be shown. Reload it, or go back to the dashboard."
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={() => window.location.reload()}>Reload page</Button>
            {/* A full page load, so that the app starts again from a clean state. */}
            <Button variant="secondary" onClick={() => window.location.assign('/')}>
              Go to dashboard
            </Button>
          </div>
        }
      />
    </main>
  )
}
