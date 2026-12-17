import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router'

interface StatCardProps {
  icon: LucideIcon
  label: string
  description: string
  /** Leave out while loading. The card keeps its size, so the page does not jump. */
  value?: number
  /** The page that lists what is counted. */
  to: string
}

export function StatCard({ icon: Icon, label, description, value, to }: StatCardProps) {
  return (
    <Link
      to={to}
      className="flex flex-col rounded-xl border border-line bg-surface p-5 transition-colors hover:border-brand"
    >
      <span className="flex items-start justify-between gap-3 font-medium">
        {label}
        <Icon aria-hidden className="size-5 shrink-0 text-brand" />
      </span>
      <span className="mt-auto flex h-16 items-end text-4xl font-semibold tabular-nums">
        {value === undefined ? (
          <span aria-hidden className="h-10 w-16 animate-pulse rounded-md bg-line motion-reduce:animate-none" />
        ) : (
          value.toLocaleString('en')
        )}
      </span>
      <span className="mt-2 text-sm text-muted">{description}</span>
    </Link>
  )
}
