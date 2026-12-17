import type { User } from '../types'

const initials = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => [...word][0])
    .join('')
    .toUpperCase()

export function UserProfile({ user }: { user: User }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="sr-only text-right text-sm sm:not-sr-only sm:min-w-0">
        <p className="truncate font-medium">{user.name}</p>
        <p className="truncate text-muted">{user.email}</p>
      </div>
      <span
        aria-hidden
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white"
      >
        {initials(user.name)}
      </span>
    </div>
  )
}
