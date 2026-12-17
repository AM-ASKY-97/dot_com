import { CircleCheck, X } from 'lucide-react'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { NotificationContext } from './NotificationContext'

const VISIBLE_MS = 6000

export function NotificationProvider({ children }: { children: ReactNode }) {
  // An object, so that showing the same text twice restarts the timer.
  const [notification, setNotification] = useState<{ message: string } | null>(null)

  const notify = useCallback((message: string) => setNotification({ message }), [])

  useEffect(() => {
    if (!notification) {
      return
    }

    const timer = setTimeout(() => setNotification(null), VISIBLE_MS)

    return () => clearTimeout(timer)
  }, [notification])

  return (
    <NotificationContext value={notify}>
      {children}
      {/* Always on the page, because screen readers only announce changes inside an existing region. */}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-20 flex justify-center sm:justify-end">
        {notification && (
          <div className="pointer-events-auto flex items-center gap-3 rounded-md bg-ink py-1 pr-1 pl-4 text-sm text-white shadow-lg">
            <CircleCheck aria-hidden className="size-5 shrink-0" />
            <p className="min-w-0 wrap-break-word">{notification.message}</p>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setNotification(null)}
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md hover:bg-white/10 focus-visible:-outline-offset-2 focus-visible:outline-white"
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>
        )}
      </div>
    </NotificationContext>
  )
}
