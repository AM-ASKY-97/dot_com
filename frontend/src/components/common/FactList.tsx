import type { ReactNode } from 'react'

interface FactListProps {
  facts: { label: string; value: ReactNode }[]
}

/** Labelled details of one record, such as a deadline or an assignee. */
export function FactList({ facts }: FactListProps) {
  return (
    <dl className="grid gap-5 rounded-xl border border-line bg-surface p-5 sm:grid-cols-3">
      {facts.map(({ label, value }) => (
        <div key={label} className="min-w-0">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="mt-1 font-medium wrap-break-word">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
